import importlib.util
import subprocess
import unittest
from concurrent.futures import ThreadPoolExecutor
from contextlib import ExitStack, contextmanager
from pathlib import Path
from threading import Barrier, Lock
from unittest.mock import Mock, patch

script = Path(__file__).resolve().parents[2] / 'scripts' / 'deploy-server.py'
spec = importlib.util.spec_from_file_location('haomeile_deploy', script)
deploy = importlib.util.module_from_spec(spec)
spec.loader.exec_module(deploy)

OLD = 'a' * 40
NEW = 'b' * 40


def release(revision):
    return '/opt/haomeile/releases/20261130100000-' + revision[:7]


class DeploymentTest(unittest.TestCase):
    def setUp(self):
        self.stack = ExitStack()
        self.addCleanup(self.stack.close)
        self.mutex = Lock()
        self.live = release(OLD)
        self.target = NEW
        self.replace('release_lock', self.server_lock)
        self.replace('execute', lambda client, cmd: self.live)
        self.replace('require_published_revision', self.published_revision)
        self.replace('git', self.git)
        self.health = self.replace('healthy_release', Mock(return_value=True))
        self.install = self.replace('install_app', Mock(side_effect=self.install_release))
        self.tips = self.replace('reconcile_tips', Mock(return_value={'changed': False}))
        self.files = self.stack.enter_context(patch.object(subprocess, 'check_output', return_value='["src/server/index.ts"]'))

    def replace(self, name, value):
        return self.stack.enter_context(patch.object(deploy, name, value))

    @contextmanager
    def server_lock(self, client):
        with self.mutex:
            yield

    def published_revision(self, revision):
        self.assertTrue(self.mutex.locked())
        if not self.target.startswith(revision):
            raise RuntimeError('The checkout and release must both match the current origin/main')
        return self.target

    def git(self, command, *args):
        if command == 'merge-base':
            return OLD if OLD in args else NEW
        self.assertEqual(command, 'rev-parse')
        return OLD if args[-1].startswith(OLD[:7]) else NEW

    def install_release(self, client, sftp, package, metadata):
        self.assertTrue(self.mutex.locked())
        self.live = release(self.target)
        return {'release': Path(self.live).name}

    def apply(self, revision):
        return deploy.deploy_app(None, None, None, {'revision': revision[:7]})

    def test_two_deployers_install_once(self):
        at_lock = Barrier(2)
        @contextmanager
        def simultaneous_arrival(client):
            at_lock.wait(timeout=5)
            with self.mutex:
                yield
        with patch.object(deploy, 'release_lock', simultaneous_arrival), ThreadPoolExecutor(2) as pool:
            results = list(pool.map(self.apply, [NEW, NEW]))
        self.install.assert_called_once()
        self.assertCountEqual([r.get('skipped', False) for r in results], [True, False])
        self.health.assert_called_once_with(None, release(NEW))

    def test_old_target_after_wait_cannot_replace_newer_release(self):
        self.live = release(NEW)
        with self.assertRaisesRegex(RuntimeError, 'origin/main'):
            self.apply(OLD)
        self.install.assert_not_called()

    def test_rewound_main_cannot_replace_newer_production(self):
        self.live = release(NEW)
        self.target = OLD
        with self.assertRaisesRegex(RuntimeError, 'not an ancestor'):
            self.apply(OLD)
        self.install.assert_not_called()

    def test_docs_only_keeps_actual_serving_revision(self):
        self.files.return_value = '[]'
        result = self.apply(NEW)
        self.assertEqual(result['reason'], 'no-application-changes')
        self.assertEqual(result['release'], Path(release(OLD)).name)
        self.assertEqual(result['targetRevision'], NEW)
        self.files.assert_called_once_with(['node', 'scripts/release-changes.mjs', OLD, NEW],
                                          cwd=deploy.ROOT, text=True)
        self.install.assert_not_called()

    def test_tip_phase_never_installs_pending_application_code(self):
        with self.assertRaisesRegex(RuntimeError, 'application changes'):
            deploy.deploy_app(None, None, None, {'revision': NEW[:7]}, tips_only=True)
        self.install.assert_not_called()
        self.tips.assert_not_called()

    def test_tip_phase_checks_overlay_even_when_git_revision_is_unchanged(self):
        self.live = release(NEW)
        deploy.deploy_app(None, None, None, {'revision': NEW[:7]}, tips_only=True, verify_tips=True)
        self.tips.assert_called_once_with(None, None, self.live, NEW, NEW, True)
        self.install.assert_not_called()

    def test_unhealthy_instance_is_never_reported_as_current(self):
        self.live = release(NEW)
        self.health.return_value = False
        with self.assertRaisesRegex(RuntimeError, 'unhealthy'):
            self.apply(NEW)
        self.install.assert_not_called()

    def test_initial_install(self):
        self.live = ''
        self.assertEqual(self.apply(NEW)['release'], Path(release(NEW)).name)
        self.install.assert_called_once()


class ReleaseFilesTest(unittest.TestCase):
    def test_extracted_release_is_readable_by_the_service(self):
        command = deploy.extract_command('/opt/haomeile/releases/20261130100000-abcdef1', '/tmp/r.tar.gz')
        self.assertIn('tar --no-same-owner --no-same-permissions -xzf', command)
        self.assertIn('chown -R root:root /opt/haomeile/releases/20261130100000-abcdef1', command)
        self.assertIn('chmod -R u=rwX,go=rX /opt/haomeile/releases/20261130100000-abcdef1', command)
        self.assertTrue(command.endswith('chmod 0755 /opt/haomeile/releases/20261130100000-abcdef1/haomeile-server'))

    def test_prune_keeps_newest_current_and_rollback(self):
        versions = ['202611%02d000000-%07x' % (day, day) for day in range(1, 16)]
        names = versions + [v + '.tar.gz' for v in versions] + ['notes.txt', 'tmp']
        oldest = versions[0]
        stale = deploy.stale_releases(names, ['/opt/haomeile/releases/' + oldest, ''], keep=10)
        self.assertEqual(stale, versions[1:5])
        self.assertEqual(deploy.stale_releases(versions[:3], [], keep=10), [])

    def test_prune_failure_never_fails_a_deployment(self):
        with patch.object(deploy, 'execute', side_effect=RuntimeError('ssh dropped')):
            self.assertEqual(deploy.prune_releases(None, []), {'skipped': True})

    def test_prune_removes_each_stale_directory_and_archive(self):
        versions = ['202611%02d000000-%07x' % (day, day) for day in range(1, 13)]
        commands = []

        def remote(client, command):
            commands.append(command)
            return '\n'.join(versions) if command.startswith('ls ') else ''

        with patch.object(deploy, 'execute', side_effect=remote):
            self.assertEqual(deploy.prune_releases(None, ['/opt/haomeile/releases/' + versions[-1]]), 2)
        self.assertEqual(commands[1:], [
            'rm -rf -- /opt/haomeile/releases/%s /opt/haomeile/releases/%s.tar.gz' % (v, v) for v in versions[:2]])


class LockTest(unittest.TestCase):
    def test_lock_failure_or_body_error_releases_ssh_channel(self):
        for marker, expected in [(b'', 'release lock'), (b'locked\n', 'during deployment')]:
            with self.subTest(marker=marker):
                stdin = Mock()
                stdout = Mock()
                stdout.read.return_value = marker
                client = Mock()
                client.exec_command.return_value = (stdin, stdout, None)
                with self.assertRaisesRegex(RuntimeError, expected):
                    with deploy.release_lock(client):
                        raise RuntimeError('during deployment')
                self.assertIn('flock --exclusive', client.exec_command.call_args.args[0])
                stdin.close.assert_called_once()
                stdout.channel.close.assert_called_once()


if __name__ == '__main__':
    unittest.main()
