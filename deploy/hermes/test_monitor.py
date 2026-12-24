"""Run a real Hermes cron script and agent against loopback-only API and model fixtures."""
import json
import os
import secrets
import unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from unittest.mock import patch
from uuid import uuid4

from cron.jobs import list_jobs
from cron.scheduler import run_job


TOKEN = secrets.token_hex(32)
BATCH = str(uuid4())
RULE = "Если заметишь перенос срока, спроси о новой дате."
DECISION = {"messageIndex": 0, "reply": "Какая новая дата?"}


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or "{}")
        if self.path.startswith("/internal/telegram/monitor/"):
            if self.headers.get("x-task-monitor-secret") != TOKEN:
                self.send_error(401)
                return
            if self.path.endswith("/poll"):
                self.respond(self.server.payload)
            elif self.path.endswith("/complete"):
                self.server.receipts.append(body)
                self.respond({"status": "sent"})
            else:
                self.send_error(404)
        elif self.path == "/v1/chat/completions":
            self.server.calls.append(body)
            msg = (self.server.decision(body) if callable(self.server.decision) else
                   {"role": "assistant", "content": json.dumps(self.server.decision, ensure_ascii=False)})
            streaming = body.get("stream")
            choice = {"index": 0, "finish_reason": "tool_calls" if "tool_calls" in msg else "stop",
                      "delta" if streaming else "message": msg}
            self.respond({"id": "test", "model": "local-test", "choices": [choice],
                          "usage": {"prompt_tokens": 10, "completion_tokens": 9, "total_tokens": 19}}, streaming)
        else:
            self.send_error(404)

    def respond(self, obj, streaming=False):
        data = json.dumps(obj).encode()
        if streaming:
            data = b"data: " + data + b"\n\ndata: [DONE]\n\n"
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream" if streaming else "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


class MonitorTest(unittest.TestCase):
    def test_gate_and_delivery(self):
        home = Path(os.environ["HERMES_HOME"])
        for filename in ("task_monitor.py", "prompt.txt"):
            self.assertEqual((home / "scripts" / filename).read_bytes(), Path(__file__).with_name(filename).read_bytes())
        job, = list_jobs(include_disabled=True, include_paused=True)
        self.assertEqual((job["state"], job["script"], job["deliver"], job["no_agent"]),
                         ("paused", "task_monitor.py", "local", True))
        server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.addCleanup(server.server_close)
        Thread(target=server.serve_forever, daemon=True).start()
        self.addCleanup(server.shutdown)
        server.calls, server.receipts, server.decision = [], [], DECISION
        url = f"http://127.0.0.1:{server.server_port}"

        def run(token=TOKEN):
            env = {"TASK_API_URL": url, "HERMES_MONITOR_SECRET": token,
                   "TASK_HERMES_SOURCE": os.environ["HERMES_SOURCE"],
                   "TASK_MONITOR_MODEL": "local-test", "TASK_MONITOR_MODEL_KEY": "loopback-only",
                   "TASK_MONITOR_MODEL_URL": url + "/v1"}
            with patch.dict(os.environ, env):
                return run_job(dict(job))

        server.payload = {"wakeAgent": False, "batchId": None, "context": None}
        self.assertTrue(run()[0])
        self.assertFalse(run("wrong")[0])
        server.payload = {"wakeAgent": True, "batchId": BATCH, "context": {}}
        self.assertFalse(run()[0])
        self.assertEqual(server.calls, [])
        context = {"instruction": RULE, "projects": [],
                   "messages": [{"text": "Переносим запуск", "attachment": None}]}
        server.payload["context"] = context
        success, _, _, error = run()
        self.assertTrue(success, error)
        self.assertEqual(len(server.calls), 1)
        self.assertFalse(server.calls[0].get("tools"))
        prompt = json.dumps(server.calls, ensure_ascii=False)
        self.assertIn(RULE, prompt)
        self.assertIn("Переносим запуск", prompt)
        self.assertNotIn(TOKEN, prompt)
        self.assertNotIn(BATCH, prompt)
        self.assertEqual(server.receipts, [{"batchId": BATCH, **DECISION}])
        server.decision = {**DECISION, "messageIndex": 5}
        self.assertFalse(run()[0])
        self.assertEqual(len(server.receipts), 1)
        server.payload["automation"] = True
        server.decision = {"matches": []}
        success, _, _, error = run()
        self.assertTrue(success, error)
        self.assertFalse(server.calls[-1].get("tools"))
        self.assertEqual(server.receipts[-1], {"batchId": BATCH, "reply": None, "messageIndex": None})


if __name__ == "__main__":
    unittest.main()
