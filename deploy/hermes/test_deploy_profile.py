"""Deployment tests use only temporary files and a simulated container."""
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

import deploy_profile as updater


class ProfileTest(unittest.TestCase):
    def test_scripts_compile(self):
        for path in Path(__file__).parent.glob("*.py"):
            with self.subTest(script=path.name):
                compile(path.read_bytes(), str(path), "exec")


class DeployTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        root = Path(tmp.name)
        self.live = root / "home/.hermes/scripts"
        self.live.mkdir(parents=True)
        self.state = root / "state"
        self.state.mkdir()
        self.files = {name: b"# before" for name in updater.FILES}
        for name, value in self.files.items():
            (self.live / name).write_bytes(value)
        self.enterContext(patch.multiple(updater, ROOT=root, LIVE=self.live, STATE=self.state))
        self.enterContext(patch.object(updater.os, "chown"))
        self.rev = self.enterContext(patch.object(updater, "main_sha", return_value="a" * 40))
        self.ci = self.enterContext(patch.object(updater, "passed", return_value=True))
        self.fetch = self.enterContext(patch.object(updater, "download", return_value=self.files))
        self.docker = self.enterContext(patch.object(updater, "docker", return_value=b""))
        updater.sync()
        self.docker.assert_not_called()
        self.fetch.reset_mock()
        self.rev.return_value = "b" * 40
        self.updated = dict(self.files, **{"task_chat.py": b"# new"})
        self.fetch.return_value = self.updated

    def test_wait_for_ci_and_ignore_unrelated_change(self):
        self.ci.return_value = False
        updater.sync()
        self.fetch.assert_not_called()
        self.ci.return_value = True
        self.fetch.return_value = self.files
        updater.sync()
        self.docker.assert_not_called()
        self.assertEqual(json.loads((self.state / "current").read_text())["sha"], "b" * 40)

    def test_superseded_revision_and_active_request_wait(self):
        self.rev.side_effect = ["b" * 40, "c" * 40]
        updater.sync()
        self.docker.assert_not_called()
        self.rev.side_effect = None
        self.docker.return_value = b"task_chat.py --turn"
        updater.sync()
        self.assertEqual(updater.installed(), updater.hashes(self.files))

    def test_deploy_once(self):
        updater.sync()
        self.assertEqual(updater.installed(), updater.hashes(self.updated))
        self.docker.assert_any_call("start", updater.CONTAINER)
        self.docker.reset_mock()
        updater.sync()
        self.docker.assert_not_called()

    def test_health_failure_restores_old_profile_and_pauses_bad_commit(self):
        with patch.object(updater, "wait_ready", side_effect=[RuntimeError("test"), None]):
            with self.assertRaises(RuntimeError):
                updater.sync()
        self.assertEqual(updater.installed(), updater.hashes(self.files))
        self.docker.reset_mock()
        with self.assertRaisesRegex(RuntimeError, "rolled back"):
            updater.sync()
        self.docker.assert_not_called()

    def test_external_change_blocks_deployment(self):
        (self.live / "task_chat.py").write_text("# local")
        with self.assertRaisesRegex(RuntimeError, "Unmanaged"):
            updater.sync()
        self.docker.assert_not_called()

    def test_ci_must_match_repo_revision_and_push_to_main(self):
        run = dict(head_sha="a" * 40, head_branch="main", event="push",
                   head_repository={"full_name": updater.REPO}, status="completed", conclusion="success")
        with patch.object(updater, "fetch", return_value=json.dumps({"workflow_runs": [run]})):
            self.assertTrue(self.ci_original("a" * 40))
            self.assertFalse(self.ci_original("b" * 40))

    ci_original = staticmethod(updater.passed)


if __name__ == "__main__":
    unittest.main()
