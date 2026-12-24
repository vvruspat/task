"""Hermes cron pre-check. Run inside a dedicated, tool-free profile."""
import json
import os
import sys
from http.client import HTTPException
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def strings(values, count, length) -> bool:
    return (isinstance(values, list) and len(values) <= count
            and all(isinstance(value, str) and len(value) <= length for value in values))


def validate_context(context) -> None:
    if type(context) is not dict or set(context) != {"fileName", "caption", "replies", "projects"}:
        raise ValueError("Invalid context")
    if (not strings([context["fileName"], context["caption"]], 2, 512)
            or not context["fileName"].strip() or not strings(context["replies"], 6, 384)):
        raise ValueError("Invalid message")
    projects = context["projects"]
    if not isinstance(projects, list) or not 1 <= len(projects) <= 8:
        raise ValueError("Invalid project scope")
    for project in projects:
        if (type(project) is not dict or set(project) != {"title", "tasks"}
                or not strings([project["title"]], 1, 128)
                or not strings(project["tasks"], 30, 128)):
            raise ValueError("Invalid project")


def poll() -> dict:
    url = os.environ["TASK_API_URL"].rstrip("/")
    target = urlsplit(url)
    local = target.scheme == "http" and target.hostname in {"localhost", "127.0.0.1", "::1"}
    if not local and target.scheme != "https":
        raise ValueError("An HTTPS API origin is required")
    if target.username or target.password or target.query or target.fragment or target.path:
        raise ValueError("Expected an origin")
    request = Request(
        url + "/internal/telegram/monitor/poll",
        method="POST",
        headers={"x-task-monitor-secret": os.environ["HERMES_MONITOR_SECRET"]},
    )
    with build_opener(NoRedirect()).open(request, timeout=10) as response:
        payload = json.loads(response.read(256 * 1024))
    if type(payload) is not dict or set(payload) != {"wakeAgent", "context"}:
        raise ValueError("Invalid poll response")
    if payload["wakeAgent"] is False and payload["context"] is None:
        return {"wakeAgent": False}
    if payload["wakeAgent"] is not True:
        raise ValueError("Invalid wake decision")
    context = payload["context"]
    validate_context(context)
    if (context["fileName"] == "audio" and not context["caption"].strip()
            and not any(reply.strip() for reply in context["replies"])):
        return {"wakeAgent": False}
    return payload


if __name__ == "__main__":
    try:
        # A single JSON line prevents captions from injecting a separate wake decision.
        line = json.dumps(poll(), separators=(",", ":"), ensure_ascii=False)
        for separator in ("\x85", "\u2028", "\u2029"):
            line = line.replace(separator, f"\\u{ord(separator):04x}")
        print(line)
    except (OSError, HTTPException, KeyError, ValueError, TypeError, RecursionError) as error:
        print("tAsk monitor unavailable (" + type(error).__name__ + ")", file=sys.stderr)
        print('{"wakeAgent":false}')
        # Hermes may ask the model to explain failed scripts. A successful false gate avoids this.
