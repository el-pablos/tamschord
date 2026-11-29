<div align="center">

# 🎵 TamsChord

### Music player Android — alternatif Spotify yang gratis dan open source

Player musik Android dengan streaming YouTube Music, lyrics real-time, stem separation, party mode, Wear OS, Android TV, bit-perfect audio, dan automix. Dibangun pakai Kotlin + Jetpack Compose + native C++. 100% gratis, tanpa iklan, tanpa tracking.

![Kotlin](https://img.shields.io/badge/Kotlin-multiplatform-purple?logo=kotlin)
![Android](https://img.shields.io/badge/Android-API%2026+-green?logo=android)
![Compose](https://img.shields.io/badge/Jetpack%20Compose-Material3-blue?logo=jetpackcompose)
![License](https://img.shields.io/badge/License-GPL--3.0-red)

**Versi 1.9.1** · Min SDK 26 · Target SDK 36 · compileSdk 36

</div>

---

## 📖 Tentang Projek

TamsChord itu music player Android yang gw bikin dari nol karena gw cape bayar langganan Spotify Premium tiap bulan. Mending bikin app sendiri yang gratis tapi fiturnya ga kalah — bahkan lebih lengkap di beberapa hal.

App ini stream musik dari YouTube Music (gratis), plus JioSaavn, Apple Music catalogue, Spotify import, dan file lokal. Gw tambahin fitur yang app musik lain pada ga punya:

- 🎤 **Stem separation real-time** — pisah vokal dari instrumental pakai ONNX ML model. Bisa denger cuma musiknya atau cuma vokalnya.
- 🎧 **Listen Together** — dengar musik bareng teman secara sinkron. Play/pause/skip ke semua orang.
- 🎚️ **Automix** — transisi otomatis antar lagu dengan beat matching dan key matching.
- 📝 **Lyrics dari 12+ sumber** — word-sync yang akurat, bukan cuma line-sync.
- 📶 **Bit-perfect audio** — bypass Android mixer, langsung ke USB DAC untuk lossless.
- ⌚ **Wear OS** — kontrol dari jam tangan.
- 📺 **Android TV** — denger di TV dengan UI khusus.
- 📥 **Download offline** — simpan buat denger tanpa internet.
- 🎮 **Discord Rich Presence** — tampilkan lagu yang lagi diputar.
- 📊 **Last.fm scrobbling** — track listening history.

Semua gratis. Tanpa akun berbayar. Tanpa iklan. Tanpa tracking.

---

## ✨ Fitur Lengkap

### Streaming & Playback
- Multi-source: YouTube Music, JioSaavn, Apple Music, Spotify, local files
- Audio quality otomatis sampai lossless FLAC/ALAC 24-bit
- Bit-perfect USB DAC output (bypass Android audio mixer)
- DSD/DST native playback tanpa konversi PCM
- Automix dengan beat grid + Camelot key matching + energy matching
- Exclusive audio mode buat latency terendah
- LoopMix — loop seamless section lagu

### Stem Separation & Analysis
- Vocal separation: ONNX model real-time, pisah vokal dari instrumental
- Beat detection: ONNX model, detect BPM dan beat grid
- Mel spectrogram: visualisasi spektrum audio native C++
- Track analysis: energy, danceability, key, BPM untuk automix

### UI/UX
- Material 3 dark theme dengan glassmorphism dan blur effects
- Home: quick picks, mood & genre, lagu terpopuler, playlist rekomendasi
- Search: cari lagu, artis, album dengan filter real-time
- Library: playlist, lagu, artis, album dengan sort options
- Full screen player: album art, seek bar, queue, lyrics, stem toggle
- Mini player bar dengan kontrol cepat
- Media notification dengan kontrol full
- Home screen widget

### Listen Together / Party Mode
- Create/join party room, share invite link
- Sync playback ke semua member
- Party queue yang bisa di-edit bareng
- SPAKE2 encryption antar device
- Preview party sebelum join

### Lyrics
- 12+ sumber: YouTube, Musixmatch, Genius, LRCLib, Kugou, Megalobiz, BiniLyrics, SimpMusic, PaxSenix, Unison, BetterLyrics, LyricsPlus
- Word sync (per kata, bukan per baris)
- Translation multi-bahasa
- Background vocals detection
- Embedded lyrics dari file tag

### Platform Support
- Android Phone (min SDK 26)
- Wear OS smartwatch
- Android TV dengan D-pad navigation
- Android Auto
- Web app + browser extension

### Account & Integrations
- YouTube Music login (Personal + Brand account)
- Spotify import (playlist + library)
- Apple Music artist photos
- Discord Rich Presence
- Last.fm scrobbling
- WebDAV cloud sync

---

## 🏗️ Arsitektur Projek

```
tamschord/
├── app/                    # Main Android app (Kotlin + Compose)
│   ├── src/main/java/      # App logic, UI, player, playback
│   ├── src/main/res/       # Resources, strings (15+ bahasa), themes
│   └── build.gradle.kts    # App module config
├── shared/                 # Shared Kotlin multiplatform module
│   ├── commonMain/         # Data models, party protocol, settings
│   ├── jvmSharedMain/      # Innertube API, lyrics, sources, playback
│   └── commonTest/         # Unit tests
├── sharedUi/               # Shared UI components (Compose Multiplatform)
│   ├── commonMain/         # Icons, theme, resources, fonts
│   ├── androidMain/        # Android-specific UI
│   └── jvmMain/            # Desktop-specific UI
├── native/                 # Native C/C++ code
│   ├── analyzer/           # Audio analysis (mel spectrogram, tempo, vocal)
│   ├── loopmix/            # Loop mix renderer
│   ├── ffmpeg/             # FFmpeg JNI wrapper
│   └── third_party/        # signalsmith-stretch, signalsmith-linear
├── wearos/                 # Wear OS app
├── tv/                     # Android TV app
├── backend/                # Go server untuk Listen Together
├── web/                    # Web app + browser extension
├── gradle/                 # Gradle wrapper
└── build.gradle.kts        # Root build config
```

### Flow Diagram

```mermaid
graph TD
    A[User buka app] --> B[Home Screen]
    B --> C{Login YouTube Music?}
    C -- Ya --> D[Fetch library + quick picks]
    C -- Ga --> E[Guest mode browse]
    D --> F[Tampil lagu, playlist, shelf]
    E --> F
    F --> G[Klik lagu untuk play]
    G --> H[Player Service mulai]
    H --> I[Stream Resolver]
    I --> J{Pilih source}
    J -- YouTube --> K[Innertube API]
    J -- JioSaavn --> L[JioSaavn API]
    J -- Local --> M[Baca file]
    J -- Spotify --> N[Spotify API]
    K --> O[Audio stream]
    L --> O
    M --> O
    N --> O
    O --> P[ExoPlayer playback]
    P --> Q{Stem separation aktif?}
    Q -- Ya --> R[ONNX vocal model proses]
    Q -- Ga --> S[Langsung output]
    R --> T[Audio diproses]
    S --> T
    T --> U[Output ke speaker/DAC]
    H --> V[Fetch lyrics]
    V --> W[12+ lyrics sources]
    W --> X[Word-sync display]
    H --> Y{Party mode?}
    Y -- Ya --> Z[WebSocket sync]
    Z --> AA[Multi-device playback sync]
    Y -- Ga --> AB[Single device]
```

### Tech Stack Detail

```
┌───────────────────────────────────────────────────────┐
│                  TAMSCHORD TECH STACK                   │
├───────────────────────────────────────────────────────┤
│  Bahasa:                                              │
│  ├── Kotlin — app, shared, sharedUi, wearos, tv       │
│  ├── C++ — native audio processing                    │
│  ├── Go — backend party server                        │
│  └── TypeScript — web app + extension                 │
├───────────────────────────────────────────────────────┤
│  UI:                                                  │
│  ├── Jetpack Compose (Material 3)                     │
│  ├── Compose Multiplatform (shared UI)                │
│  ├── Haze blur + glassmorphism                        │
│  └── Custom animations (spring physics)               │
├───────────────────────────────────────────────────────┤
│  Audio Engine:                                        │
│  ├── Media3/ExoPlayer (playback core)                 │
│  ├── ONNX Runtime (stem separation + beat detection)  │
│  ├── FFmpeg (format conversion, DSD/DST)              │
│  ├── Native C++ (mel spectrogram, analysis)           │
│  └── Bit-perfect USB DAC output                       │
├───────────────────────────────────────────────────────┤
│  Music Sources:                                       │
│  ├── YouTube Music (Innertube + InnerTubeX + PO Token)│
│  ├── JioSaavn API                                     │
│  ├── Apple Music catalogue + artist photos            │
│  ├── Spotify (import + canvas + artwork)              │
│  └── Local files (FLAC, ALAC, DSD, MP3, OGG, WAV)     │
├───────────────────────────────────────────────────────┤
│  Lyrics Sources (12+):                                │
│  YouTube, Musixmatch, Genius, LRCLib, Kugou,          │
│  Megalobiz, BiniLyrics, SimpMusic, PaxSenix,          │
│  Unison, BetterLyrics, LyricsPlus                     │
├───────────────────────────────────────────────────────┤
│  Backend:                                             │
│  Go + WebSocket + SPAKE2 encryption + Redis           │
├───────────────────────────────────────────────────────┤
│  Platform:                                            │
│  Phone + Wear OS + Android TV + Android Auto + Web    │
├───────────────────────────────────────────────────────┤
│  Build: Gradle 8.11.1, AGP 8.2.1, NDK 27, CMake 3.22 │
│  Test: JUnit + Kotlin test                            │
│  License: GPL-3.0                                     │
└───────────────────────────────────────────────────────┘
```

---

## 🎨 Design System

### Color Palette
Material 3 dark theme dengan purple primary dan green accent. Background deep dark dengan subtle tint berdasarkan album art yang lagi diputar.

### Typography
- Roboto — primary font untuk semua text
- Vazirmatn — multilingual support (Arabic, Indonesian, dll)
- SF Pro Display — Wear OS dan TV

### Visual Effects
- **Haze blur**: Frosted glass backdrop di player dan navbar
- **Mesh gradient**: Background dinamis dari album art colors
- **Spring animations**: Player slide up/down dengan physics
- **Word sync**: Lyrics highlight per kata dengan scale transition
- **Animated cover**: Looping video untuk release yang support

### Multi-language (15+ bahasa)
English, Indonesia, Deutsch, Español, Français, עברית, हिन्दी, Italiano, 日本語, 한국어, Polski, Português, Русский, ไทย, Tiếng Việt, 中文

---

## 🚀 Build dari Source

### Prasyarat
- JDK 21
- Android SDK (platform android-36, build-tools 37.0.0)
- NDK 27 + CMake 3.22
- Minimal 8GB RAM (recommended 16GB)

### Build Steps

```bash
git clone https://github.com/el-pablos/tamschord.git
cd tamschord
echo "sdk.dir=/path/to/android-sdk" > local.properties
chmod +x gradlew
./gradlew :app:assembleProdRelease --no-daemon
```

Output: `app/build/outputs/apk/prod/release/app-prod-*-release-unsigned.apk`

### Sign APK

```bash
# Buat keystore
keytool -genkey -v -keystore release.jks \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias tamschord \
  -dname "CN=TamsChord, O=Tams, L=Jakarta, C=ID"

# Zipalign
zipalign -f -p 4 app-prod-arm64-v8a-release-unsigned.apk aligned.apk

# Sign
apksigner sign --ks release.jks --out signed.apk aligned.apk

# Verify
apksigner verify --verbose signed.apk
```

### Run Tests

```bash
./gradlew test
```

---

## 📦 Build Output Variants

| Variant | Size | Architecture | Target |
|---------|------|-------------|--------|
| `arm64-v8a` | ~86MB | 64-bit ARM | HP modern (recommended) |
| `armeabi-v7a` | ~76MB | 32-bit ARM | HP lama |
| `x86_64` | ~92MB | x86_64 | Emulator, ChromeOS |
| `universal` | ~187MB | Semua | Universal |

---

## 🔧 Troubleshooting

### Build gagal: compileSdk tidak ditemukan
Dependency InnerTubeX butuh compileSdk 37. Kalau SDK 37 ga tersedia, install android-36 dan set `compileSdk = 36` di `app/build.gradle.kts`. Fix AAR metadata dengan ubah `minCompileSdk=37` ke `36` di file AAR yang ada di Gradle cache.

### Build OOM (Out of Memory)
Project ini butuh minimal 8GB RAM. Kalau crash, kurangi Gradle heap di `gradle.properties`:
```
org.gradle.jvmargs=-Xmx2048m
```
Build dengan `--max-workers=1 --no-daemon`.

### APK tidak bisa install
Kalau ada app versi lama dengan signature berbeda, uninstall dulu. TamsChord pakai package `com.tams.chord` — beda dari app lain, jadi ga akan konflik.

### YouTube Music tidak bisa stream
Login di Settings → Account → Hubungkan YouTube Music. Guest mode bisa browse tapi ga bisa stream. Kalau PO token error, update ke versi terbaru.

### Stem separation lag
Matikan di Settings → Audio → Stem Separation. ONNX model butuh minimal Android 10+ untuk performa baik.

### Wear OS tidak connect
Pastikan HP dan jam di jaringan sama. Wear app di-bundle sebagai asset di APK utama.

### Party mode tidak sync
Pastikan backend server running. Default: server Listen Together. Host sendiri lihat `backend/` directory.

---

## 📁 Project Modules

| Module | Deskripsi | Bahasa | Baris Code |
|--------|-----------|--------|-----------|
| `app` | Main Android app | Kotlin | ~50,000+ |
| `shared` | Data models, API, lyrics | Kotlin | ~28,000+ |
| `sharedUi` | UI components, icons | Kotlin | ~33,000+ |
| `native` | Audio processing | C++ | ~11,000+ |
| `wearos` | Wear OS app | Kotlin | ~3,800+ |
| `tv` | Android TV app | Kotlin | ~13,000+ |
| `backend` | Party server | Go | ~5,200+ |
| `web` | Web + extension | TypeScript | ~255,000+ |

---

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
```

---

## 📈 Repo Statistics

```
Modul:             8 (app, shared, sharedUi, native, wearos, tv, backend, web)
Bahasa:            4 (Kotlin, C++, Go, TypeScript)
ONNX models:       2 (beat detection + vocal separation)
Lyrics sources:    12+
Music sources:     5 (YouTube, JioSaavn, Apple, Spotify, local)
UI translations:   15+ bahasa
Native libraries:  6 (analysis, dsd, dst, exclusive, loopmix, usb)
Min SDK:           26 (Android 8.0)
Target SDK:        36
License:           GPL-3.0
```

---

## 🛠️ Customization

### Tambah Music Source
Edit `shared/src/jvmSharedMain/kotlin/com/music/tams/chord/data/sources/` — implement `SourceResolver` interface.

### Tambah Lyrics Provider
Edit `shared/src/jvmSharedMain/kotlin/com/music/tams/chord/data/lyrics/` — implement `LyricsSource` interface.

### Ganti Theme
Edit `app/src/main/res/values/themes.xml` dan `sharedUi/src/commonMain/` untuk ganti color scheme.

### Tambah ONNX Model
Taruh model di `app/src/main/assets/`, load pakai ONNX Runtime di playback layer.

---

## 🤝 Contributing

Mau kontribusi? Open issue atau pull request. Pastikan code clean, test pass, dan ga ada breaking changes.

---

## 📝 License

GPL-3.0 — bebas pakai, modify, distribute. Lihat file `LICENSE` untuk detail lengkap.

---

<div align="center">

**TamsChord** — *Gratis, open source, tanpa drama* 🎵

Dibuat dengan ❤️ untuk semua yang cape bayar langganan musik bulanan. Open source, gratis selamanya, dan akan terus dikembangkan oleh komunitas.

</div>
