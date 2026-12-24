"""Optional PostgreSQL test child. Exercise real Hermes against the local Nest MCP server."""
import json
import os
import re
import shutil
import tempfile
from pathlib import Path
from threading import Thread


def main(home):
    os.environ["HERMES_HOME"] = str(home)
    shutil.copyfile(Path(__file__).with_name("config.example.yaml"), home / "config.yaml")
    (home / "models_dev_cache.json").write_text('{"local":{"id":"local","env":[],"models":{}}}')
    from install import install
    from test_monitor import Handler, ThreadingHTTPServer, list_jobs, run_job

    install()
    job, = list_jobs(include_disabled=True, include_paused=True)
    with ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server:
        server.calls = []
        server.decision = lambda body: respond(body, len(server.calls))
        Thread(target=server.serve_forever, daemon=True).start()
        os.environ.update(TASK_MONITOR_MODEL="local-test", TASK_MONITOR_MODEL_KEY="loopback-only",
                          TASK_MONITOR_MODEL_URL=f"http://127.0.0.1:{server.server_port}/v1")
        try:
            success, _, _, error = run_job(dict(job))
            assert success, (len(server.calls), error)
            gate, plan, first, second, result = server.calls
            assert not gate.get("tools") and not plan.get("tools")
            assert "CHATTEXT" in str(gate) and "CHATTEXT" not in str(plan)
            for request in [first, second, result]:
                assert "CHATTEXT" in str(request) and "UNRELATED" not in str(request)
                assert {item["function"]["name"] for item in request["tools"]} == {
                    "mcp__task__project_list", "mcp__task__task_create"}
            assert os.environ["HERMES_MONITOR_SECRET"] not in str(server.calls)
            assert "Bearer " not in str(server.calls)
            assert "Hermes end to end" in str(result["messages"][-1])
        finally:
            server.shutdown()


def respond(body, step):
    if step in (3, 4):
        name = "project_list" if step == 3 else "task_create"
        args = {}
        if step == 4:
            listing = body["messages"][-1]
            assert listing["role"] == "tool" and "North" in str(listing) and "South" not in str(listing)
            project_id, = re.findall(r"[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}", str(listing))
            args = {"title": "Hermes end to end", "projectId": project_id}
        return {"role": "assistant", "content": None, "tool_calls": [
            {"index": 0, "id": f"call_{step}", "type": "function",
             "function": {"name": "mcp__task__" + name, "arguments": json.dumps(args)}}]}
    content = {1: {"matches": [1]}, 2: {"tools": ["project_list", "task_create"], "allowReply": False}}.get(step, {"reply": "BLOCKED"})
    return {"role": "assistant", "content": json.dumps(content)}


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as directory:
        main(Path(directory))
