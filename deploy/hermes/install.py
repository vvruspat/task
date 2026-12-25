"""Install a paused, local-only monitor job with the Hermes Python environment."""
import os
from pathlib import Path

from cron.jobs import create_job, list_jobs
from hermes_constants import get_hermes_home
from hermes_cli.config import load_config_readonly


def install() -> None:
    if not os.environ.get("HERMES_HOME"):
        raise SystemExit("Set HERMES_HOME to the dedicated monitor profile")
    home = get_hermes_home()
    cfg = load_config_readonly()
    if (cfg["memory"]["memory_enabled"] or cfg["memory"]["user_profile_enabled"]
            or cfg["auxiliary"]["background_review"]["enabled"]
            or cfg["tools"]["tool_search"]["enabled"] != "off"
            or cfg.get("mcp_servers") or cfg["memory"].get("provider")):
        raise SystemExit("Use the dedicated monitor configuration")
    source = Path(__file__).resolve().parent
    name = "tAsk chat rules"
    if any(job.get("name") == name for job in list_jobs(include_disabled=True, include_paused=True)):
        raise SystemExit("Monitor already installed")
    scripts = home / "scripts"
    scripts.mkdir(mode=0o700, parents=True, exist_ok=True)
    for filename in ("task_monitor.py", "task_chat.py", "prompt.txt"):
        path = scripts / filename
        content = (source / filename).read_bytes()
        if path.exists():
            if path.read_bytes() != content:
                raise SystemExit("Use a fresh dedicated profile for this version")
        else:
            with path.open("xb") as target:
                target.write(content)
    job = create_job(
        name=name, schedule="* * * * *", deliver="local", enabled_toolsets=[],
        # The script itself starts restricted Hermes agents only for a valid batch.
        script="task_monitor.py", prompt=None, no_agent=True,
        catch_up=False, paused=True, paused_reason="Verify tAsk workspace and model setup",
    )
    print("Created paused tAsk monitor", job["id"])


if __name__ == "__main__":
    install()
