import os
from pathlib import Path
import runpy
import tempfile
import unittest

os.environ.setdefault('ANDROID_HOME', '.')
checks = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'scripts/verify_android_artifacts.py'))


class AndroidGates(unittest.TestCase):
    def test_public_origin(self):
        origin = checks['production_origin']
        self.assertEqual(origin('https://party.music.org'), 'party.music.org')
        for bad in ('', 'https://example.com', 'http://music.org', 'https://foo.example.org',
                    'https://localhost', 'https://a@music.org', 'https://music.org/path',
                    'https://party.music.org:443', 'https://a b.org', 'https://127.0.0.1'):
            with self.subTest(bad=bad), self.assertRaises(SystemExit):
                origin(bad)

    def test_suite_is_present_and_complete(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            check = checks['check_reports']
            with self.assertRaises(SystemExit):
                check(root)
            for module in ('app', 'tv', 'wearos', 'shared', 'sharedUi'):
                suite = 'jvmTest' if module.startswith('shared') else 'testProdReleaseUnitTest'
                xml = root / module / 'build/test-results' / suite / 'TEST-probe.xml'
                xml.parent.mkdir(parents=True)
                xml.write_text('<testsuite tests="1"><testcase/></testsuite>')
            self.assertEqual(check(root), 5)
            for item in ('skipped', 'failure', 'error'):
                xml.write_text(f'<testsuite tests="1"><testcase><{item}/></testcase></testsuite>')
                with self.assertRaises(SystemExit):
                    check(root)
            xml.write_text('<testsuite tests="2"><testcase/></testsuite>')
            with self.assertRaises(SystemExit):
                check(root)


if __name__ == '__main__':
    unittest.main()
