import importlib.util
import json
import unittest
from contextlib import ExitStack
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

script = Path(__file__).resolve().parents[2] / 'scripts' / 'publish_tips.py'
spec = importlib.util.spec_from_file_location('publish_tips', script)
tips = importlib.util.module_from_spec(spec)
spec.loader.exec_module(tips)


class LocalSftp:
    def open(self, path, mode):
        return open(path, mode)

    def putfo(self, source, path):
        Path(path).write_bytes(source.read())

    def posix_rename(self, src, dst):
        Path(src).replace(dst)

    def chmod(self, path, mode):
        Path(path).chmod(mode)

    def remove(self, path):
        Path(path).unlink()


def catalog(title):
    return json.dumps({'articles': [{'heading': title}], 'vendors': {}, 'next': {}}).encode()


class TipsPublishTest(unittest.TestCase):
    def setUp(self):
        stack = ExitStack()
        self.addCleanup(stack.close)
        self.release = stack.enter_context(TemporaryDirectory())
        self.path = Path(self.release) / 'tips.json'
        stack.enter_context(patch.object(tips, 'read_catalog', side_effect=lambda _, rev: catalog(rev)))
        self.validate = stack.enter_context(patch.object(tips, 'validate_catalog'))
        self.verify = stack.enter_context(patch.object(tips, 'verify_catalog'))

    def remote(self, cmd):
        if cmd.startswith('sha256sum '):
            return sha256(Path(self.release, 'tips.json.incoming').read_bytes()).hexdigest()
        if cmd.startswith('systemctl show'):
            return 'MainPID=1234'
        self.assertTrue(cmd.startswith(('install -m 0600 -o root -g root ', 'chown root:haomeile ')))

    def publish(self, target='new', verify=False):
        return tips.publish(None, LocalSftp(), self.remote, self.release, 'base', target, verify)

    def test_success_idempotence_and_revert_to_embedded_content(self):
        self.assertTrue(self.publish()['changed'])
        self.assertEqual(self.path.read_bytes(), catalog('new'))
        self.assertFalse(self.publish()['changed'])
        self.verify.assert_called_once()
        self.assertTrue(self.publish('base')['changed'])
        self.assertEqual(self.path.read_bytes(), catalog('base'))

    def test_failed_public_check_restores_file_or_embedded_content(self):
        self.verify.side_effect = RuntimeError('bad bilingual response')
        for previous in [None, catalog('previous')]:
            if previous:
                self.path.write_bytes(previous)
            with self.assertRaisesRegex(RuntimeError, 'bad bilingual response'):
                self.publish()
            if previous:
                self.assertEqual(self.path.read_bytes(), previous)
            else:
                self.assertFalse(self.path.exists())

    def test_explicit_proof_exercises_file_even_when_baseline_matches(self):
        self.assertTrue(self.publish('base', verify=True)['publicVerified'])
        self.assertEqual(self.path.read_bytes(), catalog('base'))
        self.assertFalse(self.publish('base', verify=True)['changed'])
        self.assertEqual(self.verify.call_count, 2)

    def test_reject_invalid_before_any_write(self):
        self.validate.side_effect = ValueError('bad catalog')
        with self.assertRaisesRegex(ValueError, 'bad catalog'):
            self.publish()
        self.assertFalse(self.path.exists())


if __name__ == '__main__':
    unittest.main()
