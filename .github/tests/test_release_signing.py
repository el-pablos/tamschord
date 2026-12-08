import base64
import os
from pathlib import Path
import subprocess
import tempfile
import unittest


SCRIPT = Path(__file__).resolve().parents[1] / 'scripts' / 'PrepareReleaseSigning.java'


class ReleaseSigningTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with tempfile.TemporaryDirectory() as d:
            store = Path(d) / 'fixture.jks'
            subprocess.run(['keytool', '-genkeypair', '-keystore', str(store), '-storetype', 'JKS',
                            '-alias', 'phone', '-keyalg', 'RSA', '-dname', 'CN=fixture',
                            '-storepass', 'fixture-store', '-keypass', 'fixture-key'],
                           check=True, capture_output=True)
            cls.fixture = dict(KEYSTORE_BASE64=base64.b64encode(store.read_bytes()).decode(),
                               KEYSTORE_PASSWORD='fixture-store', KEY_ALIAS='phone', KEY_PASSWORD='fixture-key')

    def prepare(self, directory, **overrides):
        return subprocess.run(['java', str(SCRIPT)], cwd=directory,
                              env={**os.environ, **self.fixture, **overrides}, capture_output=True, text=True)

    def test_valid_signing_config(self):
        with tempfile.TemporaryDirectory() as d:
            run = self.prepare(d)
            self.assertEqual(run.returncode, 0, run.stderr)
            self.assertEqual((Path(d) / 'tamschord-release.jks').read_bytes(),
                             base64.b64decode(self.fixture['KEYSTORE_BASE64']))
            props = (Path(d) / 'keystore.properties').read_text()
            for setting in ['storeFile=tamschord-release.jks', 'keyAlias=phone',
                            'storePassword=fixture-store', 'keyPassword=fixture-key']:
                self.assertIn(setting, props.splitlines())

    def test_invalid_secrets_leave_no_signing_config(self):
        cases = [{k: ''} for k in self.fixture] + [dict(KEYSTORE_BASE64='!!!'),
                 dict(KEYSTORE_BASE64='d29ybmc='), dict(KEY_ALIAS='missing'),
                 dict(KEYSTORE_PASSWORD='wrong-store'), dict(KEY_PASSWORD='wrong-key')]
        for case in cases:
            with self.subTest(field=next(iter(case))), tempfile.TemporaryDirectory() as d:
                run = self.prepare(d, **case)
                self.assertNotEqual(run.returncode, 0)
                if '' in case.values():
                    self.assertIn('Missing ' + next(iter(case)), run.stderr)
                self.assertEqual(list(Path(d).iterdir()), [])
                for secret in ['fixture-store', 'fixture-key', self.fixture['KEYSTORE_BASE64']]:
                    self.assertNotIn(secret, run.stdout + run.stderr)


if __name__ == '__main__':
    unittest.main()
