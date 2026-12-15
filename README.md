<p align="center">
  <img src="Logo.png" width="120" alt="TamsChord Logo" />
</p>

<h1 align="center">🎵 TamsChord</h1>

<p align="center">
  Music player untuk Android, Wear OS, Android TV, dan desktop/web.<br/>
  AutoMix DJ engine, Karaoke stem separation, Listen Together Party, Android Auto, dan bit-perfect audio.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Kotlin-multiplatform-purple?logo=kotlin" alt="Kotlin" />
  <img src="https://img.shields.io/badge/Android-API%2026+-green?logo=android" alt="Android" />
  <img src="https://img.shields.io/badge/Jetpack%20Compose-Material3-blue?logo=jetpackcompose" alt="Compose" />
  <img src="https://img.shields.io/badge/tests-3829%20passed-brightgreen" alt="tests" />
  <img src="https://img.shields.io/badge/license-GPL--3.0-red" alt="license" />
</p>

<p align="center">
  <strong>Versi 1.10.5</strong> · versionCode 47 · Min SDK 26 · compileSdk 37 · AGP 8.10.1
</p>

<p align="center">
  <a href="https://github.com/el-pablos/tamschord/releases/latest"><img src="https://img.shields.io/github/v/release/el-pablos/tamschord?style=for-the-badge&labelColor=0d1117" alt="Latest release" /></a>
  <a href="https://github.com/el-pablos/tamschord/releases"><img src="https://img.shields.io/github/downloads/el-pablos/tamschord/total?style=for-the-badge&labelColor=0d1117" alt="Downloads" /></a>
</p>

---

## 📖 Tentang Projek

TamsChord itu music player Android yang dibangun dari nol karena capek bayar langganan Spotify Premium tiap bulan. Mending bikin app sendiri yang gratis tapi fiturnya nggak kalah — bahkan lebih lengkap di beberapa hal.

App ini stream musik dari YouTube Music (gratis), plus JioSaavn, Apple Music catalogue, Spotify import, dan file lokal. Dibangun pakai Kotlin + Jetpack Compose + native C++ + ONNX Runtime untuk AI audio processing di perangkat.

Fitur unik yang jarang ada di player lain:
- 🎤 **Karaoke** — pisah lagu jadi 4 stem (vocals, drums, bass, other) on-device pakai SCNet model
- 🎧 **Listen Together** — dengerin bareng temen real-time lewat WebSocket
- 🎚️ **AutoMix** — transisi otomatis antar lagu dengan beat matching, key matching, dan energy matching
- 🚗 **Android Auto** — full support dengan Party mode, QR invite, dan voice search
- 📶 **Bit-perfect audio** — bypass Android mixer, langsung ke USB DAC buat lossless
- 🔒 **Proxy support** — HTTP/SOCKS5 dengan per-source override
- 🔄 **Auto-updater** — resume download, SHA-256 verification, Range request

100% gratis. Tanpa akun berbayar. Tanpa iklan. Tanpa tracking.

## ✨ Fitur Lengkap

### Streaming & Playback
- Multi-source: YouTube Music, JioSaavn, Apple Music, Spotify, local files
- Audio quality otomatis sampai lossless FLAC/ALAC 24-bit
- Bit-perfect USB DAC output (bypass Android audio mixer)
- DSD/DST native playback tanpa konversi PCM
- Exclusive audio mode buat latency terendah
- LoopMix — loop seamless section lagu
- PO Token WebView untuk YouTube Music anti-bot bypass
- Bluetooth auto-play setting — otomatis play saat BT device tersambung
- Keep screen on setting
- Codec settings untuk Bluetooth audio

### Karaoke (BARU di v1.10.4)
- On-device stem separation: pisah lagu jadi vocals, drums, bass, other
- Pakai SCNet ONNX model (`model_stems_scnet_q8.onnx`, 26 MB)
- 4 slider independent buat tiap stem
- Hardware gate: minimal 7 GB RAM, 8 core, ABI 64-bit
- Benchmark otomatis: cek kecepatan processing (minimal 1.8x realtime)
- Thermal guard: auto-pause kalau perangkat kepanasan
- Saat Karaoke aktif, AutoMix di-pause (resource sharing)
- DSP chain: KaraokeProcessor di awal chain, fixed latency
- Web version: AudioWorklet + Worker, vocalMask approach (berbeda dari Android SCNet)

### AutoMix
- Beat tracker model: `beat_this_final0_q8.onnx` (23 MB) — detect BPM + beat grid
- Vocal tracker model: `model_vocals_umxhq_int8.onnx` (9 MB) — analisis struktur lagu
- Stem separator model: `model_stems_scnet_q8.onnx` (26 MB) — Karaoke stem separation
- Model di-download on-demand dari GitHub Releases, verify SHA-256 sebelum dipakai
- Beat matching + Camelot key matching + energy matching
- Art transition: blend cover art antar lagu
- Skip silence: trim gap lebih dari 1 detik
- Fade out before pausing
- Spatial audio: widen stereo tracks
- Thermal monitoring: auto-cool saat perangkat overheating

### Android Auto (BARU di v1.10.4)
- Empat tab utama: Library, Liked, Quick Picks, Recent
- Voice search dan playback resumption
- Artwork yang dioptimasi buat layar mobil (CarArtwork provider)
- QR code party langsung di layar Auto
- Listen Together dari mobil: create/join/leave party
- Offline playback dan pencarian lagu lokal
- Per-account home feed
- Shuffle playlist dan browse mood/genre
- Guest lock: guest yang party dikunci nggak bisa kontrol

### Listen Together / Party Mode
- Create/join party room, share invite link atau QR code
- Sync playback ke semua member (play/pause/skip/seek)
- Party queue yang bisa di-edit bareng
- Rejoin token (Keystore-backed) — reconnect tanpa kehilangan host status
- Backend fix: anggota keluar → socket ditutup, frame ditolak
- Backend fix: antrean duplikat → hapus/gesar menyasar salinan upcoming yang benar
- Custom scheme `tamschord://party/<CODE>` + HTTPS invite link
- App Links autoVerify dengan `assetlinks.json`
- Backend Go + WebSocket, in-memory (no database needed)

### Proxy & Networking (BARU di v1.10.4)
- HTTP dan SOCKS5 proxy support
- Per-source proxy override
- Proxy config: host, port, username, password
- Credentials redacted dari logs
- Fail-closed: proxy mati → request gagal, bukan leak ke direct
- Cleartext policy: HTTP lokal diizinkan via kode, bukan manifest global
- Addon URL codec: base64 sharing format (obfuscation, bukan encryption)

### In-App Updater (IMPROVED di v1.10.4)
- Cek GitHub Releases terbaru saat cold launch
- Resume download: HTTP Range request, 206/416 handling
- Retry dengan growing delay untuk transient errors
- Download tetap berjalan saat activity dibuat ulang
- Verify ukuran + SHA-256 setelah download selesai
- Package guard: blok APK dengan package name berbeda
- Universal APK fallback: benar saat tidak ada ABI match
- Semua URL point ke `github.com/el-pablos/tamschord`

### Lirik
- 12+ sumber: YouTube, Musixmatch, Genius, LRCLib, Kugou, Megalobiz, BiniLyrics, SimpMusic, PaxSenix, Unison, BetterLyrics, LyricsPlus
- Word sync (per kata, bukan per baris)
- Translation multi-bahasa
- Background vocals detection
- Embedded lyrics dari file tag
- Lyrics share card dan video

### Account & Integrations
- YouTube Music login (Personal + Brand account)
- Spotify import dengan deduplikasi batch 50 lagu
- Spotify sign-in: client hints + X-Requested-With fix
- Apple Music artist photos
- Discord Rich Presence dengan button label truncation
- Last.fm scrobbling dengan auth.getMobileSession
- Resonance scrobble client (alternatif)
- WebDAV cloud sync
- Google Drive backup

### Home Customization (BARU di v1.10.4)
- Custom Home layout (HomeLayoutDialog)
- Speed Dial shelf
- Hide/show chips, moods, top picks, home videos
- Artist picker untuk lagu multi-artist
- Disable artist looping video toggle
- Pull to refresh + shuffle mood

### Platform Support
- Android Phone (min SDK 26)
- Wear OS smartwatch dengan haptic feedback
- Android TV dengan D-pad navigation + Explore screen
- Android Auto
- Web app + browser extension
- Desktop (Electron)

### Multi-language (18 bahasa)
English, Indonesia, Deutsch, Español, Français, עברית, हिन्दी, Italiano, 日本語, 한국어, Polski, Português, Русский, Svenska (BARU), ไทย, Tiếng Việt, 中文 (简体), 中文 (繁體)

## 🏗️ Arsitektur Projek

```
tamschord/
├── app/                    # Main Android app (Kotlin + Compose)
│   ├── src/main/java/      # App logic, UI, player, playback, karaoke
│   ├── src/main/assets/    # ONNX models (beat + vocal)
│   ├── src/main/res/       # Resources, strings (18 bahasa), themes
│   ├── src/main/cpp/       # Native C++ (FFmpeg, DAC, DSD, analysis)
│   ├── src/main/baselineProfiles/  # Android Auto baseline profile
│   ├── src/test/           # Unit tests (1800+)
│   ├── src/androidTest/    # Instrumentation tests
│   └── build.gradle.kts    # App module config
├── shared/                 # Shared Kotlin multiplatform module
│   ├── commonMain/         # Data models, party protocol, home layout
│   ├── jvmSharedMain/      # Innertube, lyrics, sources, proxy, karaoke DSP
│   └── jvmTest/            # Unit tests (200+)
├── sharedUi/               # Shared UI components (Compose Multiplatform)
│   ├── commonMain/         # Icons, theme, resources, karaoke control
│   └── jvmSharedMain/      # Player UI, queue motion, speed dial
├── native/                 # Native C/C++ code
│   ├── analyzer/           # Audio analysis (mel, tempo, vocal)
│   ├── loopmix/            # Loop mix renderer
│   ├── ffmpeg/             # FFmpeg JNI wrapper
│   └── onnxruntime/        # ONNX build scripts + operator config
├── wearos/                 # Wear OS app dengan haptic feedback
├── tv/                     # Android TV app
├── backend/                # Go server untuk Listen Together
│   ├── main.go             # HTTP + WebSocket handler
│   ├── party/              # Party state machine + queue management
│   ├── hub/                # Connection hub, heartbeat
│   └── deploy/             # systemd service + deploy script
├── web/                    # Web app + browser extension (TypeScript)
│   ├── app/                # React app, karaoke worker, automix engine
│   ├── desktop/            # Electron wrapper
│   ├── extension/          # Browser extension (Discord RPC)
│   └── shared/             # Shared web code (bridge)
├── .github/                # CI/CD workflows + signing helper + tests
│   ├── workflows/          # android.yml, check.yml, web.yml, tv.yml, desktop.yml
│   ├── scripts/            # PrepareReleaseSigning.java
│   └── tests/              # test_release_signing.py
├── docs/                   # PROXY.md, web-app-build-prompt.md
└── build.gradle.kts        # Root build config (version 46/1.10.4)
```

### Arsitektur Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        TamsChord Architecture                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                    │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────────┐ │
│  │  Android  │  │  Wear OS │  │ Android  │  │  Web / Desktop   │ │
│  │  Phone    │  │  (Watch) │  │  TV      │  │  (Electron +     │ │
│  │           │  │          │  │          │  │   React)         │ │
│  └─────┬─────┘  └─────┬────┘  └─────┬────┘  └────────┬─────────┘ │
│        │              │             │                │           │
│        └──────────┬───┴─────────────┘                │           │
│                   │                                  │           │
│          ┌────────▼─────────┐              ┌─────────▼─────────┐ │
│          │  shared (KMP)    │              │  web/app (React)  │ │
│          │  - Models        │              │  - Player         │ │
│          │  - Http client   │              │  - Karaoke worker │ │
│          │  - Innertube     │              │  - AutoMix engine │ │
│          │  - Proxy router  │              │  - Party client   │ │
│          │  - Karaoke DSP   │              └───────────────────┘ │
│          │  - Stem separator│                                    │
│          └────────┬─────────┘                                    │
│                   │                                               │
│          ┌────────▼─────────┐                                    │
│          │  sharedUi (KMP)  │                                    │
│          │  - Player UI     │                                    │
│          │  - Karaoke UI    │                                    │
│          │  - Haptics       │                                    │
│          │  - Queue motion  │                                    │
│          └──────────────────┘                                    │
│                                                                    │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                    Backend (Go)                           │   │
│  │  ┌────────────┐  ┌──────────────┐  ┌──────────────────┐  │   │
│  │  │ HTTP mux   │  │ WebSocket    │  │ Party state      │  │   │
│  │  │ /healthz   │  │ /ws/parties  │  │ - Queue mgmt     │  │   │
│  │  │ /api/time  │  │ /invite/{id} │  │ - Member control │  │   │
│  │  │ /assetlinks│  │              │  │ - Leave cleanup  │  │   │
│  │  └────────────┘  └──────────────┘  └──────────────────┘  │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                    │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                    ONNX Models (3)                        │   │
│  │  beat_this_final0_q8.onnx  ── AutoMix beat tracker (23MB) │   │
│  │  vocals_umxhq_int8.onnx   ── AutoMix vocal tracker (9MB)  │   │
│  │  stems_scnet_q8.onnx      ── Karaoke stem separator (26MB)│   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                    │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                    Native (C/C++)                         │   │
│  │  - FFmpeg decoder (audio formats)                        │   │
│  │  - Bit-perfect USB DAC output (exclusive mode)           │   │
│  │  - DSD/DST decimator                                     │   │
│  │  - Audio analysis (mel spectrogram, tempo, vocal)        │   │
│  │  - Loop mix renderer                                     │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                    │
└─────────────────────────────────────────────────────────────────┘
```

### Flow AutoMix

```
Lagu diputar
    │
    ▼
┌──────────────┐     ┌──────────────────┐     ┌─────────────────┐
│ AudioDecoder │ ──► │ BeatTracker ONNX │ ──► │ VocalTracker    │
│ (PCM 44.1k)  │     │ (beat grid)      │     │ ONNX (vocal)    │
└──────────────┘     └──────────────────┘     └────────┬────────┘
                                                       │
                                              ┌────────▼────────┐
                                              │ TrackAnalyzer   │
                                              │ - features      │
                                              │ - thermal guard │
                                              └────────┬────────┘
                                                       │
                                              ┌────────▼────────┐
                                              │ TransitionPlanner│
                                              │ - beat match    │
                                              │ - harmonic mix  │
                                              │ - crossfade     │
                                              └────────┬────────┘
                                                       │
                                              ┌────────▼────────┐
                                              │ ExoPlayer       │
                                              │ (gapless play)  │
                                              └─────────────────┘
```

### Flow Karaoke

```
User aktifkan Karaoke
    │
    ▼
┌──────────────┐     ┌──────────────────┐     ┌─────────────────┐
│ KaraokeDevice│ ──► │ StemSeparator    │ ──► │ KaraokeMasks    │
│ - cek RAM ≥7G│     │ ONNX SCNet       │     │ - vocal mask    │
│ - cek core ≥8│     │ (4 stems)        │     │ - per-window    │
│ - benchmark  │     └──────────────────┘     └────────┬────────┘
│   ≥1.8x rt   │                                      │
└──────────────┘                              ┌───────▼─────────┐
                                              │ KaraokeProcessor │
                                              │ - DSP chain      │
                                              │ - stem levels    │
                                              │ - fixed latency  │
                                              └───────┬─────────┘
                                                      │
                                              ┌───────▼─────────┐
                                              │ AudioSink        │
                                              │ (mixed output)   │
                                              └─────────────────┘
```

### Flow Listen Together (Party)

```
Host create party
    │
    ▼
┌──────────────┐     ┌──────────────────┐     ┌─────────────────┐
│ Phone app    │ ──► │ Backend HTTP     │ ──► │ Party state     │
│ create code  │     │ POST /parties    │     │ - code generated│
└──────────────┘     └──────────────────┘     └────────┬────────┘
                                                       │
          ┌────────▼─────────┐                        │
          │ WebSocket conn   │◄───────────────────────┘
          │ /ws/parties/CODE │
          └────────┬─────────┘
                   │
        ┌──────────┼──────────┐
        │          │          │
   ┌────▼───┐ ┌───▼────┐ ┌──▼───────┐
   │ Host   │ │ Guest1 │ │ Guest2   │
   │ control│ │ listen │ │ +queue   │
   └────────┘ └────────┘ └──────────┘

Leave flow (v1.10.4 fix):
  Member leave ──► socket close ──► member removed from party
                              ──► no further frames accepted from socket
                              ──► queue: remove/move targets upcoming copy, not history
```

### ERD Backend Party

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│    Party        │     │     Member       │     │    Track        │
├─────────────────┤     ├──────────────────┤     ├─────────────────┤
│ code (PK)       │◄───►│ id (PK)          │◄───►│ videoId         │
│ hostId          │     │ memberId         │     │ title           │
│ queue []Track   │     │ partyCode (FK)   │     │ duration        │
│ currentIndex    │     │ socket *SafeConn │     │ thumbnail       │
│ playing         │     │ isHost bool      │     │ by              │
│ position        │     │ joinedAt time    │     │                 │
└────────┬────────┘     └────────┬─────────┘     └─────────────────┘
         │                       │
         ▼                       ▼
┌─────────────────┐     ┌──────────────────┐
│ PlaybackState   │     │ SafeConn         │
├─────────────────┤     ├──────────────────┤
│ repeatMode      │     │ conn *websocket  │
│ shuffle bool    │     │ sendMu sync.Mutex│
│ RemoveUpcoming()│     │ closed bool      │
│ MoveUpcoming()  │     │ CloseMember()    │
└─────────────────┘     └──────────────────┘
```

## 🚀 Build & Deploy

### Build APK via GitHub Actions

CI pipeline ada di `.github/workflows/android.yml`. Trigger: push ke `main` atau `workflow_dispatch`.

Langkah CI:
1. Setup JDK 17 + Android SDK (platforms 36, 37.0, build-tools 35, NDK 27, CMake 3.22)
2. Test signing setup (validasi keystore + secrets via Java helper)
3. Unit test: `testProdReleaseUnitTest :shared:jvmTest :sharedUi:jvmTest`
4. Prepare keystore dari GitHub secrets
5. Build: `assembleProdRelease` (4 ABI Phone + 4 ABI TV + Wear)
6. Verify signature tiap APK dengan apksigner (SHA-256 certificate check)
7. Upload artefak

Signing secrets:
- `KEYSTORE_BASE64` — keystore dalam base64
- `KEYSTORE_PASSWORD` — password keystore
- `KEY_ALIAS` — alias key
- `KEY_PASSWORD` — password key
- `LISTEN_TOGETHER_SERVER` — URL backend Party

### Build Lokal

```bash
git clone https://github.com/el-pablos/tamschord.git
cd tamschord
echo "sdk.dir=/path/to/android-sdk" > local.properties
echo "LISTEN_TOGETHER_SERVER=https://your-party-server" >> local.properties
chmod +x gradlew

# Test
./gradlew testProdReleaseUnitTest :shared:jvmTest :sharedUi:jvmTest

# Build
./gradlew assembleProdRelease

# Output:
# app/build/outputs/apk/prod/release/*.apk
# wearos/build/outputs/apk/prod/release/*.apk
# tv/build/outputs/apk/prod/release/*.apk
```

### Backend Party

```bash
cd backend
go build ./...
go test ./...
go run .  # listens on :1933
```

### Web

```bash
cd web
pnpm install
pnpm -r test      # 282 test passed
pnpm -r typecheck # 4 workspace OK
pnpm -r build
```

## 🧪 Testing

CI menjalankan **2.080 unit test** dengan **0 failure**:

| Module | Tests | Coverage |
|--------|-------|----------|
| Android app | 1.800+ | playback, karaoke, proxy, playlist, android auto, queue, update |
| Shared | 200+ | innertube, proxy, karaoke DSP, stem cut, vocal cut, model |
| Shared UI | 20+ | haptics, player platform |
| Web app | 268 | karaoke DSP, masks, discord button, addons, party |
| Web desktop | 10 | electron |
| Web shared | 4 | bridge |
| Backend Go | 15+ | party state, queue management, leave cleanup |

1 test di-skip: `GeniusTest.live` (butuh akses jaringan ke Genius API).

## 📊 Statistik Repo

```
Commits:        31
Files:          1.758
Kotlin:         888 file / 258.659 baris
TypeScript:     288 file
XML:            173 file
C/C++:          42 file
Go:             18 file
Gradle:         7 file
Java:           3 file
Python:         6 file
Shell:          6 file
Total size:     135 MB
Tags:           v1.10.1, v1.10.2, v1.10.3, v1.10.4
License:        GPL-3.0
```

### Distribusi Bahasa

```
Kotlin      ████████████████████████████████  888 file
TypeScript  ██████████                       288 file
XML         ██████                           173 file
C/C++       ██                                42 file
Go          █                                 18 file
Gradle      █                                  7 file
Python      █                                  6 file
Shell       █                                  6 file
Java        █                                  3 file
```

## 📥 Download

[**TamsChord v1.10.5**](https://github.com/el-pablos/tamschord/releases/tag/v1.10.5) · `versionCode 47`

**Sudah pakai v1.10.4?** Kalau **Download Now** tadi malah membuka GitHub, tutup aplikasi sepenuhnya lalu buka lagi. Kalau perlu, pilih **Paksa berhenti** di info aplikasi Android. Jangan hapus data. Pilih **Unduh Sekarang**, tunggu unduhan selesai, lalu pilih **Pasang Sekarang** dan konfirmasi di Android. Kalau Android meminta izin instalasi dari TamsChord, beri izin, kembali ke aplikasi, lalu pilih **Pasang Sekarang** lagi.

**Sudah pakai v1.10.5?** File APK tetap sama. Yang berubah cuma nama file di GitHub Releases dan ketersediaan model audio. Nggak perlu instal ulang.

### HP dan Android TV

Pilih satu APK untuk perangkat lu. Kalau belum tahu arsitekturnya, pakai **Universal**. Untuk kebanyakan HP Android modern, pilih ARM64. APK TV dan HP beda paket.

| Perangkat | Arsitektur | APK | Ukuran |
|---|---|---|---:|
| HP | ARM 64-bit | [`TamsChord-v1.10.5_arm64-v8a.apk`](https://github.com/el-pablos/tamschord/releases/download/v1.10.5/TamsChord-v1.10.5_arm64-v8a.apk) | 46,4 MiB |
| HP | ARM 32-bit | [`TamsChord-v1.10.5_armeabi-v7a.apk`](https://github.com/el-pablos/tamschord/releases/download/v1.10.5/TamsChord-v1.10.5_armeabi-v7a.apk) | 40,0 MiB |
| HP | x86_64 | [`TamsChord-v1.10.5_x86_64.apk`](https://github.com/el-pablos/tamschord/releases/download/v1.10.5/TamsChord-v1.10.5_x86_64.apk) | 48,8 MiB |
| HP | Universal | [`TamsChord-v1.10.5.apk`](https://github.com/el-pablos/tamschord/releases/download/v1.10.5/TamsChord-v1.10.5.apk) | 82,3 MiB |
| Android TV | ARM 64-bit | [`TamsChordTV-v1.10.5_arm64-v8a.apk`](https://github.com/el-pablos/tamschord/releases/download/v1.10.5/TamsChordTV-v1.10.5_arm64-v8a.apk) | 36,3 MiB |
| Android TV | ARM 32-bit | [`TamsChordTV-v1.10.5_armeabi-v7a.apk`](https://github.com/el-pablos/tamschord/releases/download/v1.10.5/TamsChordTV-v1.10.5_armeabi-v7a.apk) | 30,7 MiB |
| Android TV | x86_64 | [`TamsChordTV-v1.10.5_x86_64.apk`](https://github.com/el-pablos/tamschord/releases/download/v1.10.5/TamsChordTV-v1.10.5_x86_64.apk) | 38,3 MiB |
| Android TV | Universal | [`TamsChordTV-v1.10.5.apk`](https://github.com/el-pablos/tamschord/releases/download/v1.10.5/TamsChordTV-v1.10.5.apk) | 68,5 MiB |

### Wear OS

[`TamsChordWear-v1.10.5.apk`](https://github.com/el-pablos/tamschord/releases/download/v1.10.5/TamsChordWear-v1.10.5.apk) (4,3 MiB). Aplikasi HP juga sudah menyertakan APK jam yang sama.

### Model audio

Aplikasi mengunduh model yang diperlukan dari GitHub saat fitur dipakai. Kalau unduhan sempat gagal, coba lagi dari pengaturan fitur. Model yang sudah tersimpan nggak perlu diunduh ulang.

- [`model_beat_this_final0_q8.onnx`](https://github.com/el-pablos/tamschord/releases/download/v1.10.5/model_beat_this_final0_q8.onnx) (22,1 MiB) — AutoMix: deteksi ketukan.
- [`model_vocals_umxhq_int8.onnx`](https://github.com/el-pablos/tamschord/releases/download/v1.10.5/model_vocals_umxhq_int8.onnx) (8,6 MiB) — AutoMix: deteksi vokal.
- [`model_stems_scnet_q8.onnx`](https://github.com/el-pablos/tamschord/releases/download/v1.10.5/model_stems_scnet_q8.onnx) (25,6 MiB) — Karaoke: pisahkan vokal dan instrumen dengan SCNet.

## 📸 Screenshots

### Web / Desktop

| Home | Search | Library |
|------|--------|---------|
| ![Home](docs/screenshots/home.png) | ![Search](docs/screenshots/search.png) | ![Library Albums](docs/screenshots/library-albums.png) |

| Library Artists | Library Playlists | Library Songs |
|-----------------|-------------------|---------------|
| ![Artists](docs/screenshots/library-artists.png) | ![Playlists](docs/screenshots/library-playlists.png) | ![Songs](docs/screenshots/library-songs.png) |

| Spotify Import | New Releases | Browse |
|----------------|---------------|--------|
| ![Spotify](docs/screenshots/spotify.png) | ![New](docs/screenshots/new.png) | ![Browse](docs/screenshots/browse-offline.png) |

### Settings (Web)

| General | Playback | Appearance |
|---------|----------|------------|
| ![Settings](docs/screenshots/settings.png) | ![Playback](docs/screenshots/settings-playback.png) | ![Appearance](docs/screenshots/settings-appearance.png) |

| Downloads | Listen Together | Discord |
|-----------|-----------------|---------|
| ![Downloads](docs/screenshots/settings-downloads.png) | ![Party](docs/screenshots/settings-listen-together.png) | ![Discord](docs/screenshots/settings-discord.png) |

| Account | Addons | Content |
|---------|--------|---------|
| ![Account](docs/screenshots/settings-account.png) | ![Addons](docs/screenshots/settings-addons.png) | ![Content](docs/screenshots/settings-content.png) |

### Party / Listen Together

| Invite Link | Desktop Settings | Extension |
|-------------|-----------------|-----------|
| ![Invite](docs/screenshots/invite-ABC123.png) | ![Desktop](docs/screenshots/settings-desktop.png) | ![Extension](docs/screenshots/extension.png) |

### Phone / Android Auto / Wear OS / TV

> Screenshot Android native menyusul. Download APK dari [Releases](https://github.com/el-pablos/tamschord/releases/latest) buat lihat langsung.

## 📈 Versi

| Versi | Code | Highlights |
|-------|------|------------|
| v1.10.1 | 43 | Initial fork dari BitChord |
| v1.10.2 | 44 | TV app, Wear OS, backend Party |
| v1.10.3 | 45 | CI/CD signing, upstream sync 06b6585 |
| v1.10.4 | 46 | Karaoke, Android Auto, proxy, updater, upstream sync 84e796c |
| v1.10.5 | 47 | Perbaikan menyeluruh: Party sync, Last.fm scrobble, WebDAV, Genius lyrics, CI split tes/build |

## 🔒 Privacy

```
❌ No ads
❌ No tracking / analytics
❌ No data collection
❌ No account required (guest mode available)

✅ Open source (GPL-3.0)
✅ All data stays on device
✅ Login opsional
✅ Self-hostable backend
✅ Party pseudonyms untuk privacy
✅ Rejoin token di Keystore (ga di plaintext)
✅ Proxy credentials redacted dari logs
```

## 🛠️ Customization

### Tambah Music Source
Edit `shared/src/jvmSharedMain/kotlin/com/music/tams/chord/data/sources/` — implement `SourceResolver` interface.

### Tambah Lyrics Provider
Edit `shared/src/jvmSharedMain/kotlin/com/music/tams/chord/data/lyrics/` — implement `LyricsSource` interface.

### Ganti Theme
Edit `app/src/main/res/values/themes.xml` dan `sharedUi/src/commonMain/` buat ganti color scheme.

### Tambah ONNX Model
Taruh model di `app/src/main/assets/`, load pakai ONNX Runtime di playback layer. Upload model ke GitHub Release dengan prefix `model_`.

### Deploy Party Server
Backend Go bisa di-deploy ke VPS atau lokal. Set env vars: `JAM_TRUST_PROXY=true`, `JAM_PUBLIC_ORIGIN=https://your-domain`.

## 🔧 Troubleshooting

### Build gagal: compileSdk tidak ditemukan
Dependency InnerTubeX butuh compileSdk 37. Install `platforms;android-37.0` via sdkmanager. CI workflow sudah handle ini otomatis.

### Build OOM
Project butuh minimal 8 GB RAM. Kalau crash lokal, kurangi Gradle heap: `org.gradle.jvmargs=-Xmx2048m`. Build dengan `--max-workers=1 --no-daemon`. Atau pakai GitHub Actions (gratis, 7 GB runner).

### Karaoke nggak muncul
Cek Settings → Audio → Karaoke. Fitur butuh minimal 7 GB RAM, 8 core, ABI 64-bit. Model SCNet diunduh on-demand dari Releases.

### AutoMix model gagal download
Model di-download dari GitHub Releases. Pastikan koneksi internet stabil. Tap Retry di Settings → Audio → AutoMix.

### Party mode tidak sync
Pastikan backend server running dan `LISTEN_TOGETHER_SERVER` di-set. Cek `/healthz` endpoint buat verify server alive.

### YouTube Music tidak bisa stream
Login di Settings → Account → Hubungkan YouTube Music. Guest mode bisa browse tapi ga bisa stream.

## 🤝 Contributing

Lihat [CONTRIBUTING.md](CONTRIBUTING.md) untuk panduan kontribusi.

## 🔒 Security

Lihat [SECURITY.md](SECURITY.md) untuk cara report vulnerability.

## 📝 License

GPL-3.0 — bebas pakai, modify, distribute. Lihat file `LICENSE` untuk detail lengkap.

AutoMix engine di-port dari AutoMix project yang memakai essentia.js (AGPL-3.0).
ONNX models di-build dari source terbuka dengan lisensi masing-masing.

## Credits

Project ini di-derive dari BitChord dengan modifikasi signifikan:
- Rebrand lengkap ke TamsChord
- CI/CD pipeline dengan signing verification
- Backend Party self-hosted
- Custom update channel
- Versi dan rilis independen

Attribusi upstream tetap dipertahankan sesuai lisensi GPL-3.0.

---

<div align="center">

**TamsChord** — *Gratis, open source, tanpa drama* 🎵

Dibuat untuk semua yang capek bayar langganan musik bulanan.

[Download](https://github.com/el-pablos/tamschord/releases/latest) · [Releases](https://github.com/el-pablos/tamschord/releases) · [Issues](https://github.com/el-pablos/tamschord/issues)

</div>
