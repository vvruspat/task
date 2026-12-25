"""Fixture for the Nest integration test. Serve the real adapter with a deterministic model."""
import json
import os
import shutil
import sys
import tempfile
from pathlib import Path
from threading import Thread


def tool(name, args):
    return {"role": "assistant", "content": None, "tool_calls": [
        {"index": 0, "id": "test-call", "type": "function",
         "function": {"name": "mcp__task__" + name, "arguments": json.dumps(args)}}]}


def respond(body):
    messages = body["messages"]
    content = json.dumps(messages, ensure_ascii=False)
    assert os.environ["HERMES_MONITOR_SECRET"] not in content and "turn-" not in content
    if body["model"] == "local-attention":
        assert not body.get("tools") and "mcp__task" not in content
        user = next(m["content"] for m in messages if m["role"] == "user")
        assert set(json.loads(user)) == {"text", "assistantName"}
        text = json.loads(user)["text"]
        assert text in {"SILENT", "SILENT_PREFIXED", "SMALL_TALK", "Буду звать тебя Лирой", "🙄 Лира!", "ЛИРА, как тебя зовут?"}
        # Ambiguous and malformed decisions must still reach the main agent.
        decision = {"SMALL_TALK": "SKIP", "SILENT_PREFIXED": "uncertain"}.get(text, "HANDLE")
        return {"role": "assistant", "content": decision}
    assert body["model"] == "local-test"
    if not body.get("tools"):
        assert "🙄 Лира!" in content or "@t_ask_me_bot привет" in content
        assert '"assistantName": "Лира"' in str(messages) and "mcp__task" not in content
        return {"role": "assistant", "content": "Слушаю!"}
    names = {item["function"]["name"] for item in body["tools"]}
    if "mcp__task__chat_schedule_post" in names:
        assert "mcp__task__task_create" in names and "mcp__task__chat_rule_save" in names
        assert "response_format" not in body
        assert any(m["role"] == "user" and '"addressed":' not in str(m["content"]) for m in messages)
        if "Буду звать тебя Лирой" in content:
            assert "mcp__task__assistant_set_name" in names and '"addressed": false' in str(messages)
            if messages[-1]["role"] != "tool":
                return tool("assistant_set_name", {"name": "Лира"})
            assert "Теперь я Лира" in str(messages[-1])
            reply = "Теперь я Лира"
        elif "ЛИРА, как тебя зовут?" in content:
            assert "mcp__task__assistant_set_name" not in names
            assert '"assistantName": "Лира"' in str(messages) and '"addressed": false' in str(messages)
            reply = "Я Лира"
        elif any(m["role"] == "user" and "SILENT" in str(m["content"]) for m in messages):
            assert '"addressed": false' in str(messages)
            reply = "Hermes NO_REPLY" if "SILENT_PREFIXED" in content else "NO_REPLY"
        elif "покажи правила" in content:
            reply = "Через Hermes"
        elif messages[-1]["role"] == "tool":
            assert "Следующий запуск" in content
            reply = "Готово\n\nNO_REPLY"
        else:
            assert "FUTURE" in content
            return tool("chat_schedule_post", {"weekdays": [5], "time": "09:00", "zone": "Etc/GMT-1",
                                               "instruction": "FUTURE. Покажи названия проектов."})
        return {"role": "assistant", "content": reply}
    else:
        assert "FUTURE" in content
        assert names == {"mcp__task__" + name for name in
                         ["project_list", "task_list", "status_list", "member_list", "task_lookup"]}
        if messages[-1]["role"] != "tool":
            return tool("project_list", {})
        assert "North" in content and "South" not in content
        reply = "North"
    return {"role": "assistant", "content": json.dumps({"reply": reply})}


def main(home):
    os.environ["HERMES_HOME"] = str(home)
    shutil.copyfile(Path(__file__).with_name("config.example.yaml"), home / "config.yaml")
    (home / "models_dev_cache.json").write_text('{"local":{"id":"local","env":[],"models":{}}}')
    from install import install
    from test_monitor import Handler, ThreadingHTTPServer, list_jobs, run_job

    install()
    sys.path.insert(0, str(home / "scripts"))
    from task_chat import TurnHandler

    with (ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server,
          ThreadingHTTPServer(("127.0.0.1", 0), TurnHandler) as adapter):
        server.calls = []
        server.decision = respond
        os.environ.update(TASK_ATTENTION_MODEL="local-attention", TASK_MONITOR_MODEL="local-test", TASK_MONITOR_MODEL_KEY="loopback-only",
                          TASK_MONITOR_MODEL_URL=f"http://127.0.0.1:{server.server_port}/v1")
        for listener in (adapter, server):
            Thread(target=listener.serve_forever, daemon=True).start()
        print(f"http://127.0.0.1:{adapter.server_port}", flush=True)
        if sys.stdin.readline().strip() == "tick":
            job, = list_jobs(include_disabled=True, include_paused=True)
            success, _, _, error = run_job(dict(job))
            assert success, error
            assert sum(c["model"] == "local-attention" for c in server.calls) == 7
            assert len(server.calls) == 19, len(server.calls)
        for listener in (adapter, server):
            listener.shutdown()


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as directory:
        main(Path(directory))
