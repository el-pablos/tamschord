"""Check minified release APKs, not the intermediate Gradle configuration."""
import hashlib
import os
import sys
import xml.etree.ElementTree as ET
import re
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit
from zipfile import ZipFile

TOOLS = Path(os.environ['ANDROID_HOME']) / 'build-tools/35.0.0'
ABIS = {'arm64-v8a', 'armeabi-v7a', 'x86_64'}
BINDINGS = {
    'analysis': ('smart_TrackFeatures', 'smart_MelSpectrogram', 'smart_VocalSpectrogram'),
    'loopmix': ('loopmix_LoopMixRenderer',),
    'dsd': ('dsd_DsdBlockDecoder',),
    'dst': ('dsd_DstDecoder',),
    'usb': ('audio_bitperfect_usb_UsbDirectNative',),
    'exclusive': ('audio_bitperfect_ExclusiveNative',),
}


def require(ok, message):
    if not ok:
        raise SystemExit(message)


def native_methods(dex):
    # dexdump emits modified UTF-8 for unrelated strings. JNI class/method names here are ASCII.
    result = set()
    cls = method = ''
    with subprocess.Popen([TOOLS / 'dexdump', dex], stdout=subprocess.PIPE) as proc:
        assert proc.stdout is not None
        for line in proc.stdout:
            if b'Class descriptor' in line:
                cls = line.split(b"'")[1].decode(errors='replace')
            elif b'name          :' in line:
                method = line.split(b"'")[1].decode(errors='replace')
            elif b'access' in line and b'NATIVE' in line and cls.startswith('Lcom/tams/chord/playback/'):
                # These bindings use the JNI short form, without overloads or dynamic registration.
                symbol = 'Java_' + cls[1:-1].replace('/', '_') + '_' + method
                require(symbol not in result, f'{dex}: overloaded JNI method {symbol}')
                result.add(symbol)
    require(proc.returncode == 0, f'{dex}: unable to enumerate native declarations')
    return result


def match_bindings(required, exports):
    unmatched = required.copy()
    for lib, classes in BINDINGS.items():
        for cls in classes:
            prefix = f'Java_com_tams_chord_playback_{cls}_'
            methods = {symbol for symbol in required if symbol.startswith(prefix)}
            require(methods, f'Missing native declarations: {cls}')
            missing = methods - exports.get(lib, set())
            require(not missing, f'{lib}: missing JNI methods {sorted(missing)}')
            unmatched -= methods
    require(not unmatched, f'Unmapped JNI methods: {sorted(unmatched)}')


def verify_jni(apk, abis):
    with ZipFile(apk) as z, TemporaryDirectory() as tmp:
        dexes = [name for name in z.namelist() if re.fullmatch(r'classes\d*\.dex', name)]
        require('classes.dex' in dexes and len(set(dexes)) == len(dexes), f'{apk}: invalid DEX inventory')
        required = set()
        for name in dexes:
            dex = Path(tmp) / name
            dex.write_bytes(z.read(name))
            methods = native_methods(dex)
            require(not required.intersection(methods), f'{apk}: duplicate JNI declaration in {name}')
            required.update(methods)
        library = Path(tmp) / 'audio.so'
        actual = {p.split('/')[1] for p in z.namelist() if p.startswith('lib/') and p.endswith('.so')}
        require(actual == abis, f'{apk}: unexpected ABIs {actual}')
        for abi in sorted(abis):
            exported = {}
            for name in BINDINGS:
                library.write_bytes(z.read(f'lib/{abi}/libtamschord_{name}.so'))
                symbols = subprocess.check_output(['nm', '-D', '--defined-only', library], text=True)
                exported[name] = {line.split()[-1] for line in symbols.splitlines() if 'Java_' in line}
            match_bindings(required, exported)
            print(f'{apk.name}/{abi}: {len(dexes)} DEX, {len(required)} JNI bindings matched by library')


def metadata(apk, pkg, version, code):
    header = subprocess.check_output([TOOLS / 'aapt2', 'dump', 'badging', apk], text=True).splitlines()[0]
    attrs = dict(re.findall(r"(\w+)='([^']*)'", header))
    require((attrs['name'], attrs['versionName'], attrs['versionCode']) == (pkg, version, code),
            f'{apk}: package/version mismatch: {header}')


def production_origin(url):
    parsed = urlsplit(url)
    host = parsed.hostname or ''
    require(url == 'https://' + host and len(host) <= 253 and
            re.fullmatch(r'(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}', host) and
            not set(host.split('.')) & {'example', 'localhost', 'local', 'invalid', 'test', 'placeholder'},
            'Expected a public HTTPS origin without path, credentials or port')
    return host


def check_reports(root, *, dev=False):
    total = 0
    modules = ('app', 'tv', 'wearos')
    if not dev:
        modules += ('shared', 'sharedUi')
    for module in modules:
        suite = 'testDevDebugUnitTest' if dev else 'testProdReleaseUnitTest'
        if module.startswith('shared'):
            suite = 'jvmTest'
        count = 0
        for file in (root / module / 'build/test-results' / suite).glob('TEST-*.xml'):
            result = ET.parse(file).getroot()
            cases = result.findall('testcase')
            require(len(cases) == int(result.attrib['tests']), f'{file}: incomplete report')
            # A skipped test (assumeTrue) is not a failure: the external condition was not met.
            for tag, attr in [('error', 'errors'), ('failure', 'failures')]:
                require(not int(result.get(attr, 0)) and result.find('.//' + tag) is None,
                        f'{file}: {tag}')
            count += len(cases)
        require(count, f'{module}: no unit tests')
        total += count
    return total


def main():
    config = Path('build.gradle.kts').read_text()
    version = re.findall(r'extra\["tamschordVersionName"\] = "(\d+\.\d+\.\d+)"', config)[0]
    code = re.findall(r'extra\["tamschordVersionCode"\] = (\d+)', config)[0]
    origin = os.environ['LISTEN_TOGETHER_SERVER'].removesuffix('/')
    host = production_origin(origin)
    folders = {mod: Path(mod) / 'build/outputs/apk/prod/release' for mod in ('app', 'tv', 'wearos')}
    wear, = folders['wearos'].glob('*.apk')
    metadata(wear, 'com.tams.chord', version, code)
    wear_bytes = wear.read_bytes()
    digest = hashlib.sha256(wear_bytes).hexdigest().encode()
    for mod, pkg in (('app', 'com.tams.chord'), ('tv', 'com.tams.chord.tv')):
        files = {abi: folders[mod] / f'{mod}-prod-{abi}-release.apk' for abi in ABIS | {'universal'}}
        require(set(files.values()) == set(folders[mod].glob('*.apk')), f'{mod}: missing or extra APK')
        for abi, apk in sorted(files.items()):
            metadata(apk, pkg, version, code)
            manifest = subprocess.check_output([TOOLS / 'aapt2', 'dump', 'xmltree', '--file', 'AndroidManifest.xml', apk], text=True)
            require(any(f'="{host}"' in node and '/invite/......' in node and '="https"' in node
                        for node in re.findall(r'E: data\b[^\n]*\n(?:\s*A: [^\n]*\n)+', manifest)),
                    f'{apk.name}: invitation host mismatch')
            with ZipFile(apk) as z:
                require(any(origin.encode() in z.read(p) for p in z.namelist() if re.fullmatch(r'classes\d*\.dex', p)),
                        f'{apk.name}: missing Party origin in DEX')
                if mod == 'app':
                    require(z.read('assets/wear/TamsChordWear.apk') == wear_bytes and
                            z.read('assets/wear/TamsChordWear.sha256').strip() == digest,
                            f'{apk.name}: stale Wear APK or digest')
            verify_jni(apk, ABIS if abi == 'universal' else {abi})
    print(f'Validated 9 APKs for {version} ({code})')


if __name__ == '__main__':
    if sys.argv[1:] in (['--tests'], ['--dev-tests']):
        total = check_reports(Path.cwd(), dev=sys.argv[1] == '--dev-tests')
        print(f'{total} tests passed')
    else:
        main()
