<p align="center">
  <img src="Logo.png" width="120" alt="TamsChord Logo" />
</p>

<h1 align="center">🎵 TamsChord</h1>

<p align="center">
  Music player untuk Android, Wear OS, Android TV, dan desktop/web.<br/>
  AutoMix, Karaoke, Listen Together, Android Auto, dan Connect untuk mengendalikan pemutar desktop dari HP.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Kotlin-multiplatform-purple?logo=kotlin" alt="Kotlin" />
  <img src="https://img.shields.io/badge/Android-API%2026+-green?logo=android" alt="Android" />
  <img src="https://img.shields.io/badge/Jetpack%20Compose-Material3-blue?logo=jetpackcompose" alt="Compose" />
  <a href="https://github.com/el-pablos/tamschord/actions/workflows/check.yml"><img src="https://github.com/el-pablos/tamschord/actions/workflows/check.yml/badge.svg?branch=main" alt="Status tes di main" /></a>
  <img src="https://img.shields.io/badge/license-GPL--3.0-red" alt="license" />
</p>

<p align="center">
  <strong>Versi kode 1.11.0</strong> · versionCode 48 · Min SDK 26 · compileSdk 37 · AGP 8.10.1
</p>

<p align="center">
  <a href="https://github.com/el-pablos/tamschord/releases/latest"><img src="https://img.shields.io/github/v/release/el-pablos/tamschord?style=for-the-badge&labelColor=0d1117" alt="Latest release" /></a>
  <a href="https://github.com/el-pablos/tamschord/releases"><img src="https://img.shields.io/github/downloads/el-pablos/tamschord/total?style=for-the-badge&labelColor=0d1117" alt="Downloads" /></a>
</p>

---

## 📖 Tentang Projek

TamsChord adalah pemutar musik open source untuk HP Android, Wear OS, Android TV, web dan desktop. Lu bisa pakai aplikasi ini buat dengerin koleksi lokal, mengatur antrean saat berkendara, latihan nyanyi, atau berbagi sesi dengar bareng teman. Satu repository menyimpan kode aplikasi, backend Party, ekstensi dan alat build. Versi yang sudah bisa diunduh selalu tercantum di [GitHub Releases](https://github.com/el-pablos/tamschord/releases/latest).

Aplikasi Android memakai Kotlin dan Jetpack Compose. Mesin audio menggabungkan Media3, kode native C++ dan ONNX Runtime. Pemisahan vokal diproses di perangkat. Akses katalog, akun, lirik dan impor playlist tetap bergantung pada layanan yang lu pilih dan hak akses yang tersedia.

Fitur unik yang jarang ada di player lain:
- 🎤 **Karaoke** — pisah lagu jadi 4 stem (vocals, drums, bass, other) on-device pakai SCNet model
- 🎧 **Listen Together** — dengerin bareng temen real-time lewat WebSocket
- 🎚️ **AutoMix** — transisi otomatis antar lagu dengan beat matching, key matching, dan energy matching
- 🚗 **Android Auto** — full support dengan Party mode, QR invite, dan voice search
- 📶 **Bit-perfect audio** — bypass Android mixer, langsung ke USB DAC buat lossless
- 🔒 **Proxy support** — HTTP/SOCKS5 dengan per-source override
- 🔄 **Auto-updater** — resume download, SHA-256 verification, Range request

Aplikasi ini gratis dan tanpa iklan bawaan. Layanan pihak ketiga punya kebijakan sendiri. Lu nggak perlu login untuk membuka koleksi lokal.

## Perubahan di 1.11.0

Kalau lu pernah download lagu dari katalog, ikon hati sekarang tetap mengikuti akun selama lu login. File musik lokal, salinan dari WebDAV atau SMB, dan unduhan dari sumber eksternal tetap memakai daftar suka di perangkat. Saat logout, lagu katalog yang tersimpan lokal bisa memakai daftar perangkat. Perubahan ini menentukan daftar mana yang dibaca, bukan memindahkan isi daftar atau menyinkronkan semua lagu lokal ke akun.

Pada pemutaran direct, tautan audio kadang nggak punya ekstensi. Player perlu membedakan file audio biasa dari manifest HLS atau DASH sebelum membuka stream. Kalau jenisnya sudah diketahui, pemutar menyiapkan ulang sumber dengan MIME yang sesuai dan mempertahankan posisi. Penanda pada URI mencegah pemutaran berulang kali masuk ke jalur pemulihan yang sama. Pergantian kualitas juga memakai jenis stream ketika menguji kandidat audio berikutnya.

Di pemutar layar penuh, lu bisa memilih sampul potret saat artwork memenuhi layar. Pilihan **Sampul 4:3** mengatur tinggi gambar menjadi empat per tiga dari lebarnya; gambar persegi bisa terpotong di sisi kiri dan kanan. Opsi ini mati secara default. Ikon antrean juga menampilkan status shuffle, repeat dan AutoPlay tanpa harus membuka daftar lagu. Untuk bahasa Persia, antarmuka memakai Vazirmatn supaya huruf sambung tidak terpisah karena jarak antarhuruf.

### Connect atau Listen Together?

Pakai **Connect** kalau lu mau memindahkan playback ke komputer di rumah. Pakai **Listen Together** buat mendengarkan musik bersama orang lain, termasuk teman yang berada di jaringan berbeda. Connect memakai jaringan lokal dan perlu aplikasi desktop yang mendukung protokol yang sama. Tab browser biasa tidak menggantikan aplikasi desktop. Daftar APK di GitHub juga bukan installer desktop.

```mermaid
flowchart LR
    HP[Ponsel] <-->|Pairing dan kontrol LAN| PC[Desktop]
    HP -->|Sinkronisasi Party| Server[Server Party]
    Server <-->|Status dan antrean| Teman[Peserta lain]
    HP -->|Pilih output| L[Speaker lokal, Cast atau Wear]
```

1. Hubungkan HP dan komputer ke jaringan pribadi yang sama. Buka pengaturan **Hubungkan ke PC** dan aktifkan visibilitas HP saat diperlukan. Fitur ini mati secara default dan tidak mengaktifkan penerima Connect di TV.
2. Aktifkan Connect pada aplikasi desktop yang kompatibel. Pilih ponsel yang benar dan cocokkan enam digit di kedua layar. Tolak permintaan kalau nama perangkat tidak lu kenal atau kodenya berbeda.
3. Pilih komputer sebagai output dan putar lagu katalog yang tersedia di kedua perangkat. Saat ganti output, cek indikator pemutar aktif sebelum mengatur volume. Sambungan yang putus bisa membuat aplikasi perlu menyamakan kembali posisi lagu.
4. Kalau komputer dipakai bersama, lupakan perangkat setelah selesai. Mematikan visibilitas menghentikan koneksi, sedangkan melupakan pasangan mencabut izin untuk tersambung kembali. Setelah pindah HP, lakukan pairing dari awal.

Connect mengirim informasi pemutaran dan sebagian antrean, bukan menyalin seluruh pustaka lu. Desktop perlu bisa membuka lagu dengan identitas katalog yang sama. File lokal, tautan penyimpanan pribadi dan trek yang khusus tersedia lewat addon tidak otomatis bisa berpindah ke PC. Ponsel tidak membagikan daftar URL addon saat pairing. Kunci pasangan disimpan secara terenkripsi; kalau penyimpanan aman di HP tidak tersedia, Connect tidak diaktifkan.

## ✨ Fitur Lengkap

### Streaming & Playback
- Multi-source: YouTube Music, JioSaavn, Apple Music, Spotify, local files
- Audio quality otomatis sampai lossless FLAC/ALAC 24-bit
- Output langsung ke USB DAC pada Android yang mendukungnya. Ini berbeda dari mode eksklusif Windows.
- DSD/DST native playback tanpa konversi PCM
- Exclusive audio mode buat latency terendah
- LoopMix — loop seamless section lagu
- PO Token WebView untuk YouTube Music anti-bot bypass
- Bluetooth auto-play setting — otomatis play saat BT device tersambung
- Keep screen on setting
- Codec settings untuk Bluetooth audio

### Karaoke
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

### Android Auto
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

### Proxy & Networking
- HTTP dan SOCKS5 proxy support
- Per-source proxy override
- Proxy config: host, port, username, password
- Credentials redacted dari logs
- Fail-closed: proxy mati → request gagal, bukan leak ke direct
- Pakai HTTPS untuk server publik. Koneksi perangkat lokal dan addon tertentu punya kebutuhan jaringan yang berbeda.
- Addon URL codec: base64 sharing format (obfuscation, bukan encryption)

### Desktop dan antrean offline

Di desktop, buka halaman unduhan untuk memilih lagu yang sudah tersimpan. Folder, izin sumber, dan keberadaan file menentukan apakah sebuah trek bisa diputar tanpa internet. Kalau file dipindah lewat file manager, periksa ulang lokasi penyimpanan sebelum mengunduh lagi. Untuk addon yang melarang penyimpanan, aplikasi tidak menawarkan unduhan dari sumber tersebut. Label lagu, lirik pendamping dan artwork punya jalur penyimpanan terpisah. Kalau audio bisa diputar tapi lirik belum muncul, periksa file pendamping dan format waktunya.

Kontrol tray bisa dipakai selama aplikasi desktop masih berjalan. Saat masuk ke sesi Party, Crossfade dan AutoMix ditahan agar perpindahan lagu mengikuti waktu server. Pilihan pribadi tetap tersimpan dan berlaku lagi setelah keluar. Connect perlu dua aplikasi yang mendukung versi protokol yang sama. Mencampur trek katalog dan file pribadi di satu antrean tidak membuat file pribadi ikut dikirim ke perangkat lain.

### In-App Updater

- Saat aplikasi dibuka dari kondisi benar-benar tertutup, HP memeriksa rilis stabil terbaru. Rilis tanpa APK HP tidak ditawarkan sebagai pembaruan ponsel.
- TV memilih versi APK kompatibel tertinggi dari maksimal 30 rilis terakhir. Rilis khusus HP, draft dan prerelease dilewati. Versi TV dibaca dari nama file karena satu rilis bisa memuat build TV yang berbeda.
- Tombol unduhan hanya muncul untuk aset yang dapat digunakan. Kalau pengguna harus membuka halaman rilis, tombolnya menyebut halaman rilis, bukan menjanjikan unduhan di aplikasi.
- Resume download: HTTP Range request, 206/416 handling
- Retry dengan growing delay untuk transient errors
- Download tetap berjalan saat activity dibuat ulang
- Verify ukuran + SHA-256 setelah download selesai
- Package guard: blok APK dengan package name berbeda
- Universal APK fallback: benar saat tidak ada ABI match
- Selalu periksa URL dan penerbit sebelum mengizinkan Android memasang pembaruan. Pilih APK yang sesuai perangkat, bukan APK debug.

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

### Home Customization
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

### Bahasa antarmuka (20 pilihan)
English, Indonesia, Deutsch, Español, فارسی, Français, עברית, हिन्दी, Italiano, 日本語, 한국어, Polski, Português, Русский, Svenska, ไทย, Türkçe, Tiếng Việt, 中文 (简体), 中文 (繁體).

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
└── build.gradle.kts        # Versi bersama untuk HP, TV dan Wear OS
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
5. Build `assembleProdRelease`: tiga ABI dan satu universal untuk HP, tiga ABI dan satu universal untuk TV, serta satu Wear OS.
6. Verify signature tiap APK dengan apksigner (SHA-256 certificate check)
7. Periksa ID paket, versi, library native, domain undangan dan kesamaan APK Wear. Upload artefak ke Actions. Tahap ini belum menerbitkan release publik.

Signing secrets:
- `KEYSTORE_BASE64` — keystore dalam base64
- `KEYSTORE_PASSWORD` — password keystore
- `KEY_ALIAS` — alias key
- `KEY_PASSWORD` — password key

Untuk Party, `LISTEN_TOGETHER_SERVER` adalah konfigurasi build, bukan kunci signing. Workflow memakai `VITE_PARTY_SERVER_URL` atau alamat default proyek. Jangan menaruh password, token ataupun file keystore di Git.

### Build Lokal

```bash
git clone https://github.com/el-pablos/tamschord.git
cd tamschord
# Set ANDROID_HOME ke SDK lokal. Isi local.properties hanya bila dibutuhkan.
export LISTEN_TOGETHER_SERVER=https://your-party-server
chmod +x gradlew

# Test
LIVE_TESTS=1 ./gradlew testDevDebugUnitTest testProdReleaseUnitTest :shared:jvmTest :sharedUi:jvmTest --no-parallel --max-workers=1 --continue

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
go vet ./...
go test -count=1 ./...
go test -race -count=1 ./...
go run .  # PORT default 8000, dengarkan hanya di lingkungan pengembangan yang aman
```

### Web

```bash
cd web
pnpm install --frozen-lockfile
pnpm test
pnpm typecheck
pnpm build:site
pnpm --filter @tamschord/desktop build:app
```

## 🧪 Testing

Jalankan tes dari akar repository dengan JDK 17 dan SDK yang sesuai. Perintah di bagian build mencakup dua varian Android, shared dan sharedUi. Gunakan `LIVE_TESTS=1`: pengujian lirik menghubungi layanan Genius sungguhan. Kalau hasilnya HTTP 403, periksa XML kasus pengujian dan koneksi runner; jangan mengubah assertion atau menganggap tes yang dilewati sebagai kelulusan.

- **Ponsel, TV dan Wear:** jalankan `testDevDebugUnitTest` dan `testProdReleaseUnitTest`. Cek jumlah testcase, error, failure dan skipped di `build/test-results` masing-masing modul. `UP-TO-DATE` tanpa laporan yang sesuai bukan bukti tes baru.
- **Shared dan UI:** jalankan `:shared:jvmTest` serta `:sharedUi:jvmTest`. Vektor `web/fixtures/karaoke-vectors.json` dipakai bersama. Jangan menyalin hanya folder Android saat menyiapkan workspace untuk tes JVM.
- **Perangkat Android:** `app/src/androidTest` berisi tes media session, Android Auto, artwork, antrean dan benchmark. Jalankan terpisah dari unit test. Beberapa skenario Auto butuh akun uji dengan riwayat dan setidaknya dua lagu yang disukai. Pengukuran Karaoke memerlukan model lokal serta berkas audio yang bisa didekode sepanjang minimal 45 detik. Jangan memakai akun produksi di runner publik.
- **Backend:** jalankan build, vet, pengujian biasa dan race detector. Untuk diagnosis tambahan, `backend/tools/jam_probe.py` mencoba mengisi antrean sampai penuh dan mengirim perintah saat hanya host yang boleh mengontrol. Kode `queue_full` dan `host_only` berarti server menolak permintaan tersebut. Periksa antrean sesudahnya; server tidak boleh membuang lagu lama atau mengizinkan peserta mengambil alih sesi terkunci.
- **Web dan desktop:** install dengan lockfile yang sama, jalankan typecheck dan tes, baru build. Tes browser, proses utama Electron dan ekstensi punya cakupan berbeda. Periksa origin yang diizinkan, unduhan ekstensi dan perilaku saat server Party belum diatur.

Sebelum menerbitkan APK, bandingkan ID paket, versi, ABI dan sertifikat dengan rilis sebelumnya. Uji pemilihan aset untuk Android lama memakai nama persis yang akan tampil di GitHub, termasuk APK universal tanpa akhiran ABI. Simpan dulu semua file sebagai draft. Periksa checksum dan ketersediaan tiga model audio, baru ubah release menjadi publik. Pengguna bisa melihat versi baru segera setelah status publik berubah, jadi jangan menerbitkan halaman kosong sambil menunggu upload selesai.

## 📊 Statistik repo

[![Status build Android](https://github.com/el-pablos/tamschord/actions/workflows/android.yml/badge.svg?branch=main)](https://github.com/el-pablos/tamschord/actions/workflows/android.yml)
[![Status web](https://github.com/el-pablos/tamschord/actions/workflows/web.yml/badge.svg?branch=main)](https://github.com/el-pablos/tamschord/actions/workflows/web.yml)
![Ukuran repo](https://img.shields.io/github/repo-size/el-pablos/tamschord)
![Commit terbaru](https://img.shields.io/github/last-commit/el-pablos/tamschord)

Lihat [aktivitas pengembangan](https://github.com/el-pablos/tamschord/commits/main/), [statistik bahasa](https://api.github.com/repos/el-pablos/tamschord/languages) dan [hasil workflow](https://github.com/el-pablos/tamschord/actions). Status setiap build berlaku untuk commit yang tercantum di run tersebut. Untuk membandingkan rilis, gunakan commit tag masing-masing alih-alih mengandalkan angka dari branch yang sudah bergerak.

## 📥 Download

[**Unduh rilis stabil terbaru**](https://github.com/el-pablos/tamschord/releases/latest) · [Riwayat rilis](https://github.com/el-pablos/tamschord/releases)

**Kalau lu masih pakai v1.10.4 atau v1.10.5**, jangan uninstall dan jangan hapus data. Saat rilis baru sudah terbit, tutup dan buka lagi aplikasi agar updater memeriksa rilis. Pilih **Unduh Sekarang**, tunggu verifikasi, lalu **Pasang Sekarang**. Android tetap meminta persetujuan. Kalau diminta izin pemasangan dari TamsChord, beri izin dan kembali ke aplikasi. Instalasi bukan proses diam-diam.

Kalau aplikasi lama membuka browser, cek daftar aset di halaman rilis. Jangan pasang APK TV di HP atau sebaliknya. Kalau Android menolak tanda tangan atau versi, hentikan proses dan periksa sumber instalasi sebelumnya. Menghapus aplikasi untuk memaksa pemasangan bisa ikut menghapus koleksi unduhan dan pengaturan.

### HP dan Android TV

Pilih satu APK. `vX.Y.Z` di tabel adalah nomor versi pada [rilis stabil](https://github.com/el-pablos/tamschord/releases/latest). Untuk kebanyakan HP modern pilih ARM64; kalau tidak yakin, pakai Universal. HP dan TV memakai ID paket berbeda.

| Perangkat | Arsitektur | Nama file di daftar aset |
|---|---|---|
| HP | ARM 64-bit | `TamsChord-vX.Y.Z_arm64-v8a.apk` |
| HP | ARM 32-bit | `TamsChord-vX.Y.Z_armeabi-v7a.apk` |
| HP | x86_64 | `TamsChord-vX.Y.Z_x86_64.apk` |
| HP | Universal | `TamsChord-vX.Y.Z.apk` |
| Android TV | ARM 64-bit | `TamsChordTV-vX.Y.Z_arm64-v8a.apk` |
| Android TV | ARM 32-bit | `TamsChordTV-vX.Y.Z_armeabi-v7a.apk` |
| Android TV | x86_64 | `TamsChordTV-vX.Y.Z_x86_64.apk` |
| Android TV | Universal | `TamsChordTV-vX.Y.Z.apk` |

### Wear OS

Cari `TamsChordWear-vX.Y.Z.apk` di [daftar aset](https://github.com/el-pablos/tamschord/releases/latest). Build rilis ponsel juga menyertakan pendamping Wear dan checksum. Versi, ID paket dan penandatangan harus sesuai agar jam dan HP bisa berkomunikasi.

### Model audio

Aplikasi mengunduh model yang diperlukan dari GitHub saat fitur dipakai. Kalau unduhan sempat gagal, coba lagi dari pengaturan fitur. Model yang sudah tersimpan nggak perlu diunduh ulang.

- [`model_beat_this_final0_q8.onnx`](https://github.com/el-pablos/tamschord/releases/latest/download/model_beat_this_final0_q8.onnx) (22,1 MiB) — AutoMix: deteksi ketukan.
- [`model_vocals_umxhq_int8.onnx`](https://github.com/el-pablos/tamschord/releases/latest/download/model_vocals_umxhq_int8.onnx) (8,6 MiB) — AutoMix: deteksi vokal.
- [`model_stems_scnet_q8.onnx`](https://github.com/el-pablos/tamschord/releases/latest/download/model_stems_scnet_q8.onnx) (25,6 MiB) — Karaoke: pisahkan vokal dan instrumen dengan SCNet.

## 📸 Screenshots

### Web / Desktop

Galeri berikut merekam tampilan web pada versi 1.10.5. Beberapa tampilan diambil tanpa login atau saat offline. Ini bukan bukti uji aplikasi Android atau hasil pengujian perangkat untuk versi berikutnya.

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

<details>
<summary>Riwayat, rekomendasi, halaman offline dan diagnostik</summary>

![Tampilan 404](docs/screenshots/404.png)

![Tampilan album offline](docs/screenshots/album-offline.png)

![Tampilan artist offline](docs/screenshots/artist-offline.png)

![Tampilan debug](docs/screenshots/debug.png)

![Tampilan library made for you](docs/screenshots/library-made-for-you.png)

![Tampilan library recent](docs/screenshots/library-recent.png)

![Tampilan playlist offline](docs/screenshots/playlist-offline.png)

![Tampilan spotify playlist offline](docs/screenshots/spotify-playlist-offline.png)

</details>

### HP, Android Auto, Wear OS dan TV

Pilih APK sesuai perangkat lewat [halaman rilis](https://github.com/el-pablos/tamschord/releases/latest). Tampilan dan pilihan output bergantung pada perangkat, izin serta sumber musik.

## 📈 Versi

| Versi | Code | Highlights |
|-------|------|------------|
| v1.10.1 | 43 | Initial fork dari BitChord |
| v1.10.2 | 44 | TV app, Wear OS, backend Party |
| v1.10.3 | 45 | CI/CD signing, upstream sync 06b6585 |
| v1.10.4 | 46 | Karaoke, Android Auto, proxy, updater, upstream sync 84e796c |
| v1.10.5 | 47 | Perbaikan menyeluruh: Party sync, Last.fm scrobble, WebDAV, Genius lyrics, CI split tes/build |
| v1.11.0 | 48 | Perbaikan stream DASH/HLS, like, sampul potret, bahasa Persia dan Connect |

## 🔒 Privasi

Lu bisa membuka koleksi lokal tanpa login. Kalau memilih layanan online, permintaan katalog, login, pemutaran, lirik, scrobbling dan impor akan dikirim ke layanan yang dipilih. Saat mengikuti Party, nama tampilan, antrean dan status pemutaran perlu dibagikan ke server dan peserta. Jangan memasukkan identitas sensitif ke nickname atau membagikan tautan undangan secara terbuka.

Kredensial login dan data pairing bukan bagian dari source code. File pengaturan Connect serta kunci pasangan dikecualikan dari backup Android dan transfer perangkat. Sebelum menyerahkan komputer atau ponsel ke orang lain, putuskan koneksi dan hapus pasangan dari pengaturan. Mengganti nama perangkat saja tidak mencabut akses. Jangan sertakan cookie, URL privat, kunci API, bearer token maupun kode pairing di laporan bug.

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
Backend Go dapat dijalankan secara lokal atau di VPS. Set `JAM_PUBLIC_ORIGIN` ke alamat HTTPS yang lu kelola. Aktifkan `JAM_TRUST_PROXY` hanya bila layanan memang berada di balik reverse proxy tepercaya yang mengatur ulang header IP dan backend tidak bisa diakses langsung dari internet.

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

Atribusi dan lisensi upstream tetap dipertahankan. Font Vazirmatn disertakan sesuai [SIL Open Font License](licenses/Vazirmatn-OFL.txt).

---

<div align="center">

**TamsChord** — *Gratis, open source, tanpa drama* 🎵

Simpan data login dan kunci signing hanya di lingkungan milik lu.

[Download](https://github.com/el-pablos/tamschord/releases/latest) · [Releases](https://github.com/el-pablos/tamschord/releases) · [Issues](https://github.com/el-pablos/tamschord/issues)

</div>
