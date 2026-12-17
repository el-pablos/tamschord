import os
from pathlib import Path
import runpy
import tempfile
import unittest

os.environ.setdefault('ANDROID_HOME', '.')
checks = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'scripts/verify_android_artifacts.py'))


class AndroidGates(unittest.TestCase):
    def test_jni_checks_each_library_and_rejects_an_incomplete_dex_scan(self):
        prefix = 'Java_com_tams_chord_playback_'
        exports = {lib: {prefix + cls + '_probe' for cls in classes} for lib, classes in {
            'analysis': ['smart_TrackFeatures', 'smart_MelSpectrogram', 'smart_VocalSpectrogram'],
            'loopmix': ['loopmix_LoopMixRenderer'], 'dsd': ['dsd_DsdBlockDecoder'],
            'dst': ['dsd_DstDecoder'], 'usb': ['audio_bitperfect_usb_UsbDirectNative'],
            'exclusive': ['audio_bitperfect_ExclusiveNative'],
        }.items()}
        required = set.union(*exports.values())
        verify = checks['match_bindings']
        verify(required, exports)
        with self.assertRaises(SystemExit):
            verify(required - exports['analysis'], exports)
        with self.assertRaises(SystemExit):
            verify(required, {**exports, 'usb': {'wrong_name'}})
        with self.assertRaises(SystemExit):
            verify(required, {**exports, 'dsd': exports['dst'], 'dst': exports['dsd']})

    def test_public_origin(self):
        origin = checks['production_origin']
        self.assertEqual(origin('https://party.music.org'), 'party.music.org')
        for bad in ('', 'https://example.com', 'http://music.org', 'https://foo.example.org',
                    'https://localhost', 'https://a@music.org', 'https://music.org/path',
                    'https://party.music.org:443', 'https://a b.org', 'https://127.0.0.1'):
            with self.subTest(bad=bad), self.assertRaises(SystemExit):
                origin(bad)

    def test_dev_debug_rejects_missing_and_skipped_reports(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            check = checks['check_reports']
            for module in ('app', 'tv', 'wearos'):
                xml = root / module / 'build/test-results/testDevDebugUnitTest/TEST-probe.xml'
                xml.parent.mkdir(parents=True)
                xml.write_text('<testsuite tests="1"><testcase/></testsuite>')
            self.assertEqual(check(root, dev=True), 3)
            with self.assertRaises(SystemExit):
                check(root)
            xml.write_text('<testsuite tests="1"><testcase><skipped/></testcase></testsuite>')
            with self.assertRaises(SystemExit):
                check(root, dev=True)
            xml.unlink()
            with self.assertRaises(SystemExit):
                check(root, dev=True)

    def test_only_live_genius_challenge_can_be_nonblocking(self):
        from unittest.mock import patch
        import hashlib

        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            cfg = root / 'build.gradle.kts'
            version = 'extra["tamschordVersionName"] = "1.10.6"\nextra["tamschordVersionCode"] = 48\n'
            cfg.write_text(version)
            log = root / 'gradle.log'
            suite = 'testDevDebugUnitTest'
            failure = ('FAILURE: Build failed with an exception.\n'
                       "Execution failed for task ':app:testDevDebugUnitTest'.\n"
                       '> There were failing tests. See the report at: file:///test/index.html\n')
            log.write_text(failure)
            ids = []
            for module in ('tv', 'wearos', 'app'):
                cls = 'com.tams.chord.GeniusTest' if module == 'app' else 'Probe'
                name = 'live genius search and scraping test with noisy titles' if module == 'app' else 'probe'
                ids.append('\t'.join((module, suite, cls, name)))
                xml = root / module / 'build/test-results' / suite / f'TEST-{cls}.xml'
                xml.parent.mkdir(parents=True)
                case = f'<testcase classname="{cls}" name="{name}">'
                xml.write_text(f'<testsuite tests="1">{case}</testcase></testsuite>')
            ok = xml.read_text()
            bad = ok.replace('tests="1"', 'tests="1" failures="1"').replace(
                '</testcase>', '<failure type="java.io.IOException" '
                'message="java.io.IOException: Genius challenge: HTTP 403"/></testcase>')
            xml.write_text(bad)
            check = checks['check_reports']
            with self.assertRaises(SystemExit):
                check(root, dev=True)
            with self.assertRaises(SystemExit):
                check(root, dev=True, failed_log=log)  # partial inventory
            digest = hashlib.sha256('\n'.join(sorted(ids)).encode()).hexdigest()
            with patch.dict(checks['RELEASE_106_CASES'], {suite: digest}), patch('builtins.print') as warning:
                self.assertEqual(check(root, dev=True, failed_log=log), 2)
                self.assertIn('::warning', warning.call_args.args[0])
                self.assertEqual(xml.read_text(), bad)
                for broken in (ok, bad.replace('403', '429'), bad.replace('IOException', 'AssertionError'),
                               bad.replace('noisy', 'wrong'), bad.replace('GeniusTest', 'OtherTest'),
                               bad.replace('</testcase>', '<skipped/></testcase>'),
                               bad.replace('</testcase>', '<error/></testcase>'),
                               bad.replace('failures="1"', 'failures="2"')):
                    xml.write_text(broken)
                    with self.subTest(broken=broken), self.assertRaises(SystemExit):
                        check(root, dev=True, failed_log=log)
                xml.write_text(bad)
                cfg.write_text(version.replace('1.10.6', '1.10.7'))
                with self.assertRaises(SystemExit):
                    check(root, dev=True, failed_log=log)
                cfg.write_text(version)
                log.write_text(failure + "Execution failed for task ':tv:compile'.\n")
                with self.assertRaises(SystemExit):
                    check(root, dev=True, failed_log=log)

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
