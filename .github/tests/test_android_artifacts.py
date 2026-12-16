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

    def test_dev_debug_rejects_missing_and_failed_reports(self):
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
            # Skipped tests (assumeTrue) are acceptable — external conditions may not be met in CI
            self.assertEqual(check(root, dev=True), 3)
            xml.unlink()
            with self.assertRaises(SystemExit):
                check(root, dev=True)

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
            for item in ('failure', 'error'):
                xml.write_text(f'<testsuite tests="1"><testcase><{item}/></testcase></testsuite>')
                with self.assertRaises(SystemExit):
                    check(root)
            # Skipped tests (assumeTrue) are acceptable — external conditions may not be met in CI
            xml.write_text('<testsuite tests="1"><testcase><skipped/></testcase></testsuite>')
            self.assertEqual(check(root), 5)
            xml.write_text('<testsuite tests="2"><testcase/></testsuite>')
            with self.assertRaises(SystemExit):
                check(root)


if __name__ == '__main__':
    unittest.main()
