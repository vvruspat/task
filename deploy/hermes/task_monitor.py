"""One Hermes cron tick. The batch receipt and both credentials stay outside the prompt."""
import json
import os
import sys
from contextlib import redirect_stdout, redirect_stderr
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener
from uuid import UUID


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def endpoint(name, *, origin=False):
    url = os.environ[name].rstrip("/")
    target = urlsplit(url)
    local = target.scheme == "http" and target.hostname in {"localhost", "127.0.0.1", "::1"}
    if not target.hostname or (not local and target.scheme != "https"):
        raise ValueError("An HTTPS endpoint is required")
    if target.username or target.password or target.query or target.fragment or (origin and target.path):
        raise ValueError("Invalid endpoint")
    return url


def post(action, body=None):
    request = Request(
        endpoint("TASK_API_URL", origin=True) + "/internal/telegram/monitor/" + action,
        method="POST",
        data=None if body is None else json.dumps(body).encode(),
        headers={"x-task-monitor-secret": os.environ["HERMES_MONITOR_SECRET"],
                 **({"Content-Type": "application/json"} if body else {})},
    )
    with build_opener(NoRedirect()).open(request, timeout=15) as response:
        return json.loads(response.read(384 * 1024))


def check_context(context):
    if type(context) is not dict or set(context) != {"instruction", "messages", "projects"}:
        raise ValueError("Invalid context")
    instruction, messages, projects = context["instruction"], context["messages"], context["projects"]
    if not isinstance(instruction, str) or not instruction.strip() or len(instruction) > 1000:
        raise ValueError("Invalid rule")
    if (not isinstance(projects, list) or len(projects) > 8
            or not all(isinstance(item, str) and len(item) <= 128 for item in projects)):
        raise ValueError("Invalid projects")
    if not isinstance(messages, list) or not 1 <= len(messages) <= 20:
        raise ValueError("Invalid batch")
    for item in messages:
        if type(item) is not dict or set(item) != {"text", "attachment"}:
            raise ValueError("Invalid message")
        text, attachment = item["text"], item["attachment"]
        if (not isinstance(text, str) or len(text) > 2000 or not (text.strip() or attachment)
                or (attachment is not None and (not isinstance(attachment, str) or len(attachment) > 512))):
            raise ValueError("Invalid message content")


def evaluate(context):
    # A cron child must never inherit a different default Hermes profile.
    os.environ["HERMES_HOME"] = str(Path(__file__).resolve().parents[1])
    if os.environ.get("TASK_HERMES_SOURCE"):
        sys.path.insert(0, os.environ["TASK_HERMES_SOURCE"])
    from run_agent import AIAgent
    prompt = Path(__file__).with_name("prompt.txt").read_text(encoding="utf-8")
    agent = AIAgent(
        provider="custom", model=os.environ["TASK_MONITOR_MODEL"],
        base_url=endpoint("TASK_MONITOR_MODEL_URL"), api_key=os.environ["TASK_MONITOR_MODEL_KEY"],
        quiet_mode=True, enabled_toolsets=[], skip_memory=True, skip_context_files=True,
        skip_background_review=True, platform="cron", max_iterations=1, run_budget_seconds=60,
        ephemeral_system_prompt=prompt,
    )
    try:
        result = agent.run_conversation(json.dumps(context, ensure_ascii=False))
        if result.get("error"):
            raise RuntimeError("Model error")
        return json.loads(result["final_response"])
    finally:
        agent.close()


def tick():
    batch = post("poll")
    if type(batch) is not dict or set(batch) != {"wakeAgent", "batchId", "context"}:
        raise ValueError("Invalid poll")
    if batch["wakeAgent"] is False and batch["context"] is None and batch["batchId"] is None:
        return {"wakeAgent": False}
    if batch["wakeAgent"] is not True or str(UUID(batch["batchId"])) != batch["batchId"]:
        raise ValueError("Invalid receipt")
    context = batch["context"]
    check_context(context)
    decision = evaluate(context)
    if type(decision) is not dict or set(decision) != {"reply", "messageIndex"}:
        raise ValueError("Invalid decision")
    index, reply = decision["messageIndex"], decision["reply"]
    if index is not None or reply is not None:
        if (type(index) is not int or not 0 <= index < len(context["messages"])
                or not isinstance(reply, str) or not reply.strip() or len(reply) > 1500):
            raise ValueError("Invalid reply")
    result = post("complete", {"batchId": batch["batchId"], **decision})
    if type(result) is not dict or result.get("status") not in {"ignored", "sent", "stale", "preview"}:
        raise ValueError("Invalid completion")
    summary = {"status": result["status"]}
    if result["status"] == "preview":
        summary["preview"] = reply
    return summary


if __name__ == "__main__":
    try:
        with open(os.devnull, "w") as quiet, redirect_stdout(quiet), redirect_stderr(quiet):
            outcome = tick()
        print(json.dumps(outcome, ensure_ascii=False))
    except Exception as error:
        # Never pass provider exceptions, credentials or message text to the cron log.
        print("tAsk monitor error (" + type(error).__name__ + ")", file=sys.stderr)
        sys.exit(1)
