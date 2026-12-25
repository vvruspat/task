"""Host-side updater for the private tAsk Hermes profile. Run via systemd, never from the checkout."""
import ast
import fcntl
import json
import os
import re
import subprocess
import sys
import time
from hashlib import sha256
from pathlib import Path
from urllib.request import HTTPRedirectHandler, build_opener


ROOT = Path("/opt/task-hermes")
STATE = ROOT / "deploy-state"
LIVE = ROOT / "home/.hermes/scripts"
FILES = ("task_chat.py", "task_monitor.py", "prompt.txt")
REPO = "vvruspat/task"
API = f"https://api.github.com/repos/{REPO}"
CONTAINER = "task-hermes"


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def fetch(url):
    with build_opener(NoRedirect()).open(url, timeout=15) as result:
        payload = result.read(1024 * 1024 + 1)
    if not 0 < len(payload) <= 1024 * 1024:
        raise ValueError("Invalid response size")
    return payload


def main_sha():
    sha = json.loads(fetch(f"{API}/git/ref/heads/main"))["object"]["sha"]
    if not re.fullmatch("[0-9a-f]{40}", sha):
        raise ValueError("Invalid revision")
    return sha


def passed(sha):
    runs = json.loads(fetch(f"{API}/actions/workflows/ci.yml/runs?branch=main&event=push&head_sha={sha}&per_page=1"))["workflow_runs"]
    if not runs:
        return False
    run = runs[0]
    return (run["head_sha"] == sha and run["head_branch"] == "main" and run["event"] == "push"
            and run["head_repository"]["full_name"] == REPO and run["status"] == "completed"
            and run["conclusion"] == "success")


def download(sha):
    result = {}
    for name in FILES:
        content = fetch(f"https://raw.githubusercontent.com/{REPO}/{sha}/deploy/hermes/{name}")
        if name.endswith(".py"):
            ast.parse(content.decode("utf-8"), filename=name)
        result[name] = content
    return result


def hashes(files):
    return {key: sha256(value).hexdigest() for key, value in files.items()}


def validate_path():
    for path in (ROOT, STATE, LIVE.parent.parent, LIVE.parent, LIVE):
        if path.is_symlink() or not path.is_dir():
            raise RuntimeError("Unexpected deployment path")
    if set(p.name for p in LIVE.iterdir()) != set(FILES):
        raise RuntimeError("Dedicated scripts directory has unexpected contents")
    for name in FILES:
        p = LIVE / name
        if p.is_symlink() or not p.is_file() or p.stat().st_size > 1024 * 1024:
            raise RuntimeError("Unexpected script type")


def installed():
    validate_path()
    return hashes({name: (LIVE / name).read_bytes() for name in FILES})


def docker(*args):
    return subprocess.check_output(["docker", *args], timeout=45, stderr=subprocess.STDOUT)


def healthy():
    docker("exec", CONTAINER, "python", "/opt/monitor-health.py")
    # Verify both the reloaded chat adapter and the authenticated gateway.
    docker("exec", CONTAINER, "python", "-c", """
import json, http.client
from hermes_cli.config import read_raw_config_readonly
settings = read_raw_config_readonly().get("webapp", {})
if settings.get("enabled"):
    conn = http.client.HTTPConnection(settings["host"], settings["port"], timeout=4)
    conn.request("GET", "/api/status")
    response = conn.getresponse()
    assert response.status == 200 and json.load(response)["auth_required"]
    conn.close()
    conn.request("GET", "/api/config")
    assert conn.getresponse().status == 401
    conn.close()
""")


def wait_ready():
    for _ in range(75):
        try:
            healthy()
            return
        except subprocess.CalledProcessError:
            time.sleep(2)
    raise RuntimeError("Hermes did not recover")


def save(name, value):
    pending = STATE / "writing"
    pending.write_text(json.dumps(value))
    pending.replace(STATE / name)


def stage(files):
    target = STATE / "next"
    target.mkdir(mode=0o700, exist_ok=True)
    for name in FILES:
        path = target / name
        path.write_bytes(files[name])
        path.chmod(0o600)
        os.chown(path, 16721, 16721)
    os.chown(target, 16721, 16721)
    return target


def recover():
    # A previous invocation may have been interrupted with the worker stopped.
    journal = STATE / "transaction"
    if not journal.exists():
        return
    tx = json.loads(journal.read_text())
    previous = STATE / "previous"
    docker("stop", "--time", "25", CONTAINER)
    if previous.exists():
        if LIVE.exists():
            LIVE.rename(STATE / "rejected")
        previous.rename(LIVE)
    docker("start", CONTAINER)
    wait_ready()
    save("current", tx["before"])
    save("failed", tx["sha"])
    journal.unlink()
    print("Rolled back", tx["sha"])


def deploy(sha, files, current):
    desired = {"sha": sha, "files": hashes(files)}
    if current["files"] == desired["files"]:
        save("current", desired)
        print("Profile already matches", sha)
        return
    healthy()
    processes = docker("top", CONTAINER, "-eo", "pid,args")
    if b"--turn" in processes or b"task_monitor.py" in processes:
        print("Worker busy, retry later")
        return
    target = stage(files)
    # Backups never share the directory mounted into the worker.
    for name in ("previous", "rejected"):
        path = STATE / name
        if path.exists():
            path.rename(STATE / f"{name}-{time.time_ns()}")
    save("transaction", {"before": current, "sha": sha})
    try:
        docker("stop", "--time", "25", CONTAINER)
        if installed() != current["files"]:
            raise RuntimeError("Live files changed during deployment")
        LIVE.rename(STATE / "previous")
        target.rename(LIVE)
        docker("start", CONTAINER)
        wait_ready()
        if installed() != desired["files"]:
            raise RuntimeError("Profile verification failed")
        save("current", desired)
        (STATE / "transaction").unlink()
        print("Activated", sha)
    except Exception:
        recover()
        raise


def sync():
    recover()
    record = STATE / "current"
    sha = main_sha()
    current = json.loads(record.read_text()) if record.exists() else None
    local = installed()
    if current and current["files"] != local:
        raise RuntimeError("Unmanaged live change, refusing to overwrite it")
    if current and current["sha"] == sha:
        return
    failed = STATE / "failed"
    if failed.exists() and json.loads(failed.read_text()) == sha:
        raise RuntimeError("Revision rolled back, waiting for a fix")
    if not passed(sha):
        print("Waiting for successful main CI", sha)
        return
    files = download(sha)
    if main_sha() != sha:
        print("Superseded", sha)
        return
    if current is None:
        if local != hashes(files):
            raise RuntimeError("Initial registration requires identical deployed files")
        current = {"sha": sha, "files": local}
    deploy(sha, files, current)


if __name__ == "__main__":
    os.umask(0o077)
    STATE.mkdir(mode=0o700, exist_ok=True)
    with (STATE / "lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        try:
            sync()
        except Exception as error:
            print("Hermes deployment failed:", type(error).__name__,
                  str(error) if isinstance(error, RuntimeError) else "", file=sys.stderr)
            sys.exit(1)
