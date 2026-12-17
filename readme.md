<p align="center"><img src="Logo.png" width="104" alt="Logo TamsChord"></p>
<h1 align="center">TamsChord</h1>
<p align="center"><strong>Musik di HP, komputer, jam tangan, TV, dan mobil.</strong><br>Atur antrean, latihan vokal, atau dengarkan satu playlist bareng teman.</p>
<p align="center">
  <a href="https://github.com/el-pablos/tamschord/releases/latest"><img alt="Rilis stabil terbaru" src="https://img.shields.io/github/v/release/el-pablos/tamschord?label=rilis%20stabil&color=15795c"></a>
  <a href="https://github.com/el-pablos/tamschord/releases"><img alt="Jumlah unduhan aset GitHub" src="https://img.shields.io/github/downloads/el-pablos/tamschord/total?label=unduhan"></a>
  <a href="https://github.com/el-pablos/tamschord/actions/workflows/check.yml"><img alt="Status workflow Check di main" src="https://github.com/el-pablos/tamschord/actions/workflows/check.yml/badge.svg?branch=main"></a>
  <a href="LICENSE"><img alt="Lisensi GPL versi 3" src="https://img.shields.io/badge/lisensi-GPL--3.0-354358"></a>
</p>

[Unduh aplikasi](#unduh) · [Perangkat](#perangkat) · [Pemutaran](#pemutaran) · [Connect](#connect) · [Party](#protokol-party) · [Galeri](#galeri) · [Arsitektur](#arsitektur) · [Build](#build) · [Tes](#pengujian) · [Keamanan](#keamanan)

**Versi kode: 1.10.6 · Android 48.** Untuk instalasi, ikuti versi yang tertera di [rilis stabil](https://github.com/el-pablos/tamschord/releases/latest). Nomor di source bisa lebih baru dari APK yang sudah diterbitkan.

## Mulai dari satu lagu

TamsChord adalah pemutar musik sumber terbuka. Lu bisa mulai dari file di HP tanpa login. Buka koleksi lokal, izinkan akses ke musik yang mau lu putar, lalu pilih satu lagu. Coba pindah ke lagu berikutnya, balik lagi, dan lihat apakah judul serta sampulnya sesuai. Kalau semuanya beres, lu punya titik awal yang jelas buat ngetes sumber lain.

Misalnya lu punya rekaman latihan band dan satu versi album dari katalog. Dua lagu itu mungkin punya judul yang sama, tapi cara mencarinya lagi beda. Rekaman latihan tetap ada di penyimpanan lu. Versi katalog punya identitas sendiri di layanan musik. TamsChord membedakan sumbernya supaya tindakan seperti menekan ikon hati nggak mengubah daftar yang salah.

Untuk mendengar album berurutan, matikan shuffle dan cek isi antrean sebelum mulai. Kalau lu suka perpindahan lagu yang lebih halus, coba AutoMix di dua lagu dengan tempo mirip. Kalau tujuannya latihan nyanyi, buka lirik dan atur vokal lewat Karaoke. Buat dengar bareng, tentukan dulu siapa yang butuh mengendalikan musik dan suara bakal keluar dari mana. Jawabannya menentukan apakah lu butuh Connect, pilihan output biasa, atau Listen Together.

## Yang berubah di 1.10.6

Kalau lu pernah download lagu dari katalog, ikon hati sekarang tetap mengikuti akun selama lu login. File musik lokal, salinan dari WebDAV atau SMB, dan unduhan dari sumber eksternal tetap memakai daftar suka di perangkat. Saat logout, lagu katalog yang tersimpan lokal bisa memakai daftar perangkat. Perubahan ini menentukan daftar mana yang dibaca, bukan memindahkan isi daftar atau menyinkronkan semua lagu lokal ke akun.

Pada pemutaran direct, tautan audio kadang nggak punya ekstensi. Player perlu membedakan file audio biasa dari manifest HLS atau DASH sebelum membuka stream. Kalau jenisnya sudah diketahui, pemutar menyiapkan ulang sumber dengan MIME yang sesuai dan mempertahankan posisi. Penanda pada URI mencegah pemutaran berulang kali masuk ke jalur pemulihan yang sama. Pergantian kualitas juga memakai jenis stream ketika menguji kandidat audio berikutnya.

Di pemutar layar penuh, lu bisa memilih sampul potret saat artwork memenuhi layar. Pilihan **Sampul 4:3** mengatur tinggi gambar menjadi empat per tiga dari lebarnya; gambar persegi bisa terpotong di sisi kiri dan kanan. Opsi ini mati secara default. Ikon antrean juga menampilkan status shuffle, repeat dan AutoPlay tanpa harus membuka daftar lagu. Untuk bahasa Persia, antarmuka memakai Vazirmatn supaya huruf sambung tidak terpisah karena jarak antarhuruf.

Saat permintaan audio ditolak, aplikasi bisa mencoba jalur lain. Pilihan IPv4 dipelajari per jaringan untuk host yang relevan, bukan dipaksakan ke semua situs. Jadi kalau lu pindah dari Wi-Fi ke jaringan seluler, hasil percobaan di jaringan lama nggak otomatis berlaku di tempat baru. Saat pengaturan proxy berubah, pembersihan koneksi lama berjalan di luar thread antarmuka. Menutup satu klien jaringan juga nggak seharusnya menghentikan antrean pekerjaan milik klien lain.

Ada dua perubahan yang gampang dicoba dari layar pemutar. Pertama, video yang gagal didapat lewat satu sumber bisa dicari lewat sumber alternatif bila jenis kegagalannya mendukung. Lagu yang memang nggak punya video tetap bisa tampil sebagai audio. Kedua, baris vokal latar dengan penanda `[bg:]` di berkas LRC mengikuti baris utama. Penanda waktu di awal dan akhir suku kata nggak semestinya membelah satu kata jadi dua.

## Unduh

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

## Perangkat

**HP Android.** Versi minimum untuk aplikasi ponsel adalah Android 8, API 26. Koleksi lokal bergantung pada izin baca serta lokasi file. Kalau lu memindahkan folder musik, cek lagi izin dan hasil pemindaian sebelum menghapus entri lama. Metadata bisa tersimpan meskipun berkas aslinya sudah pindah. Menghapus data aplikasi sebagai langkah pertama justru bikin masalah lebih sulit dilacak.

**Android TV dan Google TV.** Versi TV punya ID paket `com.tams.chord.tv`, sedangkan HP memakai `com.tams.chord`. Layar TV dirancang untuk navigasi arah. Dari beranda, gunakan tombol arah untuk memilih kartu, tombol tengah untuk membuka, dan Back untuk kembali. Kalau lu menguji perubahan antarmuka, cek juga posisi fokus setelah keluar dari detail album. Halaman yang terlihat benar belum tentu bisa dijangkau lewat remote.

**Wear OS.** Modul jam menargetkan perangkat mulai API 30. HP memegang antrean, sementara jam bisa menampilkan lagu aktif, mengubah volume, memilih lagu berikutnya, atau berfungsi sebagai penerima audio. Saat jam dipilih sebagai speaker, sumber audio tetap berasal dari ponsel lewat kanal Wearable. Ada batasnya: trek yang dikirim HP sebagai manifest DASH belum bisa diputar langsung oleh jam. Kembalikan output ke HP kalau menemui kondisi itu.

**Android Auto.** Siapkan akun, koleksi dan unduhan sebelum berkendara. Di layar mobil, gunakan kategori seperti Library dan Recent untuk masuk ke musik yang sudah dikenal. Saat memeriksa masalah, pisahkan gejalanya: daftar kosong, artwork gagal tampil, dan tombol play yang nggak merespons melibatkan komponen berbeda. Lakukan pemeriksaan saat kendaraan berhenti. Jangan pakai layar mobil untuk memasukkan kredensial atau mencari masalah sambil mengemudi.

**Browser dan desktop.** Browser membuka pemutar web. Aplikasi desktop memakai Electron untuk menambahkan kemampuan seperti tray, akses file, dan koneksi perangkat lokal. Fitur tertentu membutuhkan ekstensi atau izin tambahan di browser. Halaman pengaturan yang muncul di kedua tempat belum tentu menandakan keduanya punya akses yang sama ke sistem operasi.

## Pemutaran

### Sumber, antrean, dan unduhan

Buka halaman detail sebelum mengunduh kalau ada beberapa lagu dengan nama sama. Periksa artis, durasi, dan versi album. Saat lu memilih lagu dari playlist, cek juga posisi lagu di antrean. Sebuah playlist boleh memuat lagu yang sama lebih dari sekali. Nomor posisi membantu membedakan pengulangan yang memang lu pilih dari rekomendasi otomatis yang kebetulan sama.

Di browser, pemutar memakai satu elemen audio untuk lagu aktif. Permintaan baru menggantikan pekerjaan pemuatan sebelumnya. Saat sumber mengembalikan URL langsung, pemutar bisa menggunakannya lewat Shaka. Jalur lain bisa memakai SABR. Kalau lu cepat menekan next beberapa kali, perhatikan tiga hal: judul yang tampil, posisi antrean, dan audio yang terdengar. Ketiganya perlu mengarah ke lagu terakhir yang lu pilih.

Di desktop, coba putar hasil unduhan saat koneksi internet diputus. Masuk lewat Downloads supaya jelas file mana yang sedang dibaca. Lagu yang muncul di riwayat belum tentu sudah tersimpan. Kalau sebuah trek hilang setelah lu mengganti folder, periksa lokasi dan izin folder tersebut sebelum mengulang seluruh unduhan. Untuk file jaringan seperti WebDAV dan SMB, bedakan akses jarak jauh dengan salinan yang memang sudah tersedia secara lokal.

### Kualitas, USB, dan AutoMix

Pilihan kualitas menunjukkan apa yang diminta dari sumber musik. Hasil akhirnya bergantung pada format yang tersedia, proses decoding, pengaturan efek, dan jalur keluaran. Label lossless di album nggak membuktikan sinyal yang diterima DAC sama persis dengan berkas aslinya. Kalau mau membandingkan dua jalur, gunakan file yang sama, samakan volume secara aman, lalu ganti satu pengaturan setiap kali mencoba.

Untuk USB DAC, sambungkan perangkat dan periksa izin USB sebelum berpindah output. Mulai dari volume rendah. Kalau pemutaran putus, coba kembali ke speaker HP tanpa mengubah file. Bila speaker normal, langkah berikutnya adalah mengecek kabel, daya, format yang didukung DAC, dan jalur USB. Kalau keduanya gagal, cek decoder dan sumber terlebih dahulu. Untuk DSD, proyek punya jalur pemrosesan native serta decoder DST. Cara sinyal keluar tetap bergantung pada perangkat.

AutoMix menganalisis ketukan, karakter vokal dan bagian lagu untuk menentukan kapan transisi dimulai. Musik dengan intro panjang, rekaman konser, atau tempo bebas bisa memberi hasil yang berbeda. Kalau ada perpindahan terasa terlalu cepat, simpan judul dua lagu beserta urutannya. Ulangi dari titik yang sama dengan AutoMix mati. Perbandingan ini lebih membantu daripada sekadar melaporkan bahwa satu playlist terdengar aneh.

### Lirik, terjemahan, dan Karaoke

Lirik biasa, lirik tersinkron per baris, dan lirik per kata punya tingkat ketelitian yang berbeda. Cek dulu teks aslinya. Kalau seluruh baris selalu terlambat dengan selisih yang sama, kemungkinan versi rekamannya berbeda atau ada jeda pembuka. Kalau hanya satu kata yang salah, catat baris dan waktunya. Bila terjemahan aktif, bandingkan dengan teks asli supaya masalah pemetaan waktu nggak tertukar dengan masalah terjemahan.

Pada Android yang mendukung, Karaoke menggunakan model SCNet untuk memisahkan vokal, drum, bass dan instrumen lain. Coba turunkan vokal sedikit dulu sambil mendengarkan bagian refrein. Pada rekaman dengan banyak harmoni, sebagian suara latar bisa tetap terdengar. Hasil pemisahan dipengaruhi campuran lagu, jadi posisi slider yang sama belum tentu cocok untuk setiap album. Pastikan ruang penyimpanan cukup saat model pertama kali diunduh.

Kalau tombol Karaoke nggak tersedia, periksa kemampuan perangkat dan status model. Pemrosesan berlangsung di perangkat dan butuh waktu komputasi. Perhatikan suhu HP, terutama kalau lu mendengarkan sambil mengisi daya. Jangan menonaktifkan perlindungan suhu demi memaksa fitur berjalan. Implementasi web menggunakan Worker dan AudioWorklet dengan pendekatan berbeda. Hasil satu platform nggak bisa dipakai untuk menilai performa platform lain.

### Akun dan layanan luar

Hubungkan layanan hanya kalau lu memerlukannya. Akses katalog YouTube Music, impor dari Spotify, foto artis, status Discord dan pencatatan Last.fm bergantung pada layanan masing-masing. Berhasil masuk ke satu layanan bukan bukti akses ke yang lain. Saat mengimpor playlist besar, uji beberapa lagu dulu. Cek apakah versi live, remix, atau lagu dengan judul kembar cocok sebelum lu melanjutkan.

Kalau jumlah pemutaran di Last.fm berbeda, catat lagu, waktu mulai, lama mendengarkan, serta apakah lu melakukan seek atau berpindah output. Periksa juga apakah ada aplikasi lain yang ikut mencatat lagu itu. Untuk Discord, cek informasi yang bakal terlihat orang lain sebelum mengaktifkan status. Menutup jendela desktop bisa membiarkan aplikasi berjalan di tray, bergantung pada pengaturan yang lu pilih.

## Connect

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

Kalau ponsel nggak ditemukan, pastikan dua perangkat memang bisa saling menjangkau. Sebagian jaringan tamu memisahkan tiap klien meskipun nama Wi-Fi sama. Coba jaringan pribadi yang lu kendalikan. Hindari membuka port ke internet untuk menyelesaikan masalah pencarian perangkat di rumah. Kalau nama dua HP sama, ubah salah satunya sebelum mengulangi proses pemasangan.

## Protokol Party

Di Listen Together, setiap peserta memutar lagu melalui perangkatnya sendiri. Server Go menyimpan keadaan sesi di memori. Ia membagikan informasi lagu, antrean, posisi serta waktu acuan, bukan mengirim salinan musik ke seluruh peserta. Itu sebabnya dua teman bisa melihat judul yang sama sementara salah satunya belum mendengar suara. Cek apakah lagu tersebut dapat diputar sendiri oleh peserta yang bermasalah.

Bayangkan host memutar lagu pada detik ke-42. Peserta pertama menerima kabar setelah 40 milidetik, peserta kedua setelah 300 milidetik. Kalau keduanya hanya menerima perintah untuk mulai sekarang, mereka sudah berbeda waktu sejak awal. Server mengirim `positionMs` bersama `anchorMs`. Ketika lagu sedang berjalan, klien menghitung posisi yang seharusnya berdasarkan waktu server. Ketika dijeda, posisi tetap. Sampel waktu membantu mengurangi pengaruh selisih jam antarperangkat.

```mermaid
sequenceDiagram
    participant A as Host
    participant S as Server Party
    participant B as Peserta
    A->>S: POST /api/parties
    S-->>A: Kode dan akses host
    B->>S: POST /api/parties/{code}/join
    S-->>B: Akses peserta dan keadaan sesi
    A->>S: Perubahan pemutaran melalui WebSocket
    S-->>A: Posisi dan waktu acuan
    S-->>B: Posisi dan waktu acuan
    B->>S: syncQueue bila antrean tertinggal
```

Pemeriksaan kesehatan memakai `GET /healthz`. Klien bisa mengambil sampel jam lewat `GET /api/time`. Setelah membuat atau bergabung ke ruangan, perangkat membuka `/ws/parties/{code}`. Simpan akses sesi hanya pada klien yang menerimanya. Jangan taruh token di URL. Browser juga perlu origin yang diizinkan server. Kalau browser gagal tetapi aplikasi native berhasil, periksa `JAM_ALLOWED_ORIGINS`, konfigurasi TLS, dan dukungan WebSocket di reverse proxy.

Nama bidang memakai camelCase. Perubahan perlu dicocokkan di [protokol Go](backend/protocol/protocol.go), [model web](web/app/src/party/models.ts) dan [model Kotlin](shared/src/commonMain/kotlin/com/music/tams/chord/data/listentogether/PartyModels.kt). Untuk perubahan urutan, operasi seperti `queueMove` bisa menyertakan identitas lagu supaya perpindahan yang datang terlambat nggak memindahkan lagu lain. Kalau salinan antrean tertinggal, klien dapat meminta antrean lagi tanpa membuat ruangan baru.

Konfigurasi bawaan membatasi ruangan sampai lima perangkat dan 25 lagu berikutnya. Koneksi yang terputus punya masa tenggang 45 detik. Ruangan kosong punya batas waktu sendiri. Operator bisa mengubah angka ini lewat [konfigurasi server](backend/config/config.go). Karena keadaan tersimpan di memori, restart server dapat mengakhiri sesi. Menyalakan dua proses di belakang penyeimbang beban tanpa mengatur penempatan koneksi juga bisa memisahkan peserta yang seharusnya berada di ruangan yang sama.

## Arsitektur

Kalau lu mau mengubah cara pemutar bekerja, mulai dari tindakan yang terlihat. Misalnya tombol putar di TV nggak memilih lagu yang sama dengan HP. Lihat dulu identitas lagu yang dikirim kedua layar. Kalau sama, lanjut ke pemilihan sumber di modul bersama. Kalau berbeda, periksa cara masing-masing layar membentuk antrean. Menelusuri alur ini biasanya lebih cepat daripada mengubah konfigurasi jaringan di awal.

```mermaid
flowchart TD
    HP[HP dan Android Auto] --> APP[app]
    TV[Remote TV] --> T[tv]
    JAM[wearos] <-->|Wearable Data Layer| APP
    APP --> UI[sharedUi]
    T --> UI
    UI --> CORE[shared]
    CORE --> DATA[Katalog, file dan lirik]
    APP --> OUT[Media3 dan mesin audio native]
    T --> OUT
    WEB[Web React] --> BR[Bridge ekstensi]
    PC[Desktop Electron] --> WEB
    PC <-->|Connect di LAN| APP
    APP <-->|WebSocket| GO[Backend Party]
    WEB <-->|WebSocket| GO
```

| Bagian | Tempat mulai | Yang perlu diperiksa |
|:--|:--|:--|
| HP dan mobil | [app](app) | Navigasi, layanan pemutar, Android Auto, koneksi perangkat dan pembaruan |
| TV | [tv](tv) | Fokus remote, tata letak, sumber yang dipakai bersama HP |
| Jam | [wearos](wearos) | Data Layer, protokol kontrol dan penerima audio |
| Logika bersama | [shared](shared) | Pemilihan stream, koneksi, pemetaan metadata, lirik dan model Party |
| Komponen UI | [sharedUi](sharedUi) | Tampilan bersama dan sumber daya bahasa |
| Audio | [CMake](app/src/main/cpp/CMakeLists.txt) dan [native](native) | Pemrosesan audio, decoder, keluaran USB dan dependensi |
| Web | [web/app](web/app) dan [web/shared](web/shared) | Halaman, state pemutar dan kontrak komunikasi |
| Pendamping | [extension](web/extension) dan [desktop](web/desktop) | Izin browser, proses utama Electron, preload dan tray |
| Party | [backend](backend) | Identitas sesi, sinkronisasi, batas ruangan dan antrean |

### Batas antarmodul

TV memakai sebagian sumber aplikasi ponsel. Kelas pengganti di modul TV bisa mengambil alih fungsi yang khusus ada di HP. Kalau lu menambah dependensi ke kode yang dibagikan, jalankan build TV juga. Untuk jam, perubahan nama perintah harus cocok di pengirim dan penerima. Lihat [WearProtocol](wearos/protocol/com/music/tams/chord/wear/WearProtocol.kt) sebelum mengganti jalur pesan.

Untuk pembaruan aplikasi, ponsel membaca rilis stabil terbaru. TV mencari APK yang kompatibel dari daftar rilis terkini karena nggak semua rilis punya paket TV. Versi APK TV bisa berbeda dari tag yang menaunginya. Pemilih aset harus memperhatikan awalan nama, arsitektur CPU dan versi. Aset universal menjadi pilihan saat nggak ada paket arsitektur yang cocok. Lihat [kode updater](app/src/main/java/com/music/tams/chord/data/AppUpdateChecker.kt) untuk membedakan kapan aplikasi mengunduh langsung dan kapan pengguna diarahkan ke halaman rilis.

### Jaringan dan privasi

Kalau lu memakai proxy HTTP atau SOCKS5, cek dulu aturan sumber yang bermasalah. Pengaturan khusus sumber bisa berbeda dari pengaturan umum. Uji dengan satu lagu yang sama sebelum dan setelah mengganti jaringan. Jangan membagikan konfigurasi berisi nama pengguna dan sandi. Menyandikan nilai sebagai Base64 hanya mengubah bentuk teks, bukan melindungi isinya.

Lu bisa membuka koleksi lokal tanpa login. Kalau memilih layanan online, permintaan katalog, login, pemutaran, lirik, scrobbling dan impor akan dikirim ke layanan yang dipilih. Saat mengikuti Party, nama tampilan, antrean dan status pemutaran perlu dibagikan ke server dan peserta. Jangan memasukkan identitas sensitif ke nickname atau membagikan tautan undangan secara terbuka.

Kredensial login dan data pairing bukan bagian dari source code. File pengaturan Connect serta kunci pasangan dikecualikan dari backup Android dan transfer perangkat. Sebelum menyerahkan komputer atau ponsel ke orang lain, putuskan koneksi dan hapus pasangan dari pengaturan. Mengganti nama perangkat saja tidak mencabut akses. Jangan sertakan cookie, URL privat, kunci API, bearer token maupun kode pairing di laporan bug.

## Antarmuka web

Halaman terdaftar di [pageRegistry.tsx](web/app/src/pageRegistry.tsx). Menu samping mengarahkan lu ke beranda, koleksi dan area pengaturan. Halaman detail album, artis dan playlist memakai parameter ID, jadi mendukung satu pola rute belum menjamin semua jenis data akan tersedia. Saat menjalankan situs sendiri, atur server agar URL aplikasi yang dibuka langsung tetap mengembalikan halaman awal. Permintaan JavaScript, gambar, CSS dan unduhan harus tetap dilayani sebagai file aslinya.

Font utama web adalah DM Sans. Pilihan warna dan ukuran ada di [tokens.css](web/app/src/styles/tokens.css). Kalau mengganti lebar sidebar, periksa ukuran area isi dan posisi bar pemutar saat jendela dipersempit. Cek kartu paling kanan dan lagu paling bawah setelah menggulir. Pada layar kecil, judul panjang dan tombol putar harus tetap bisa dibedakan. Pengujian tampilan perlu mencakup sesi tanpa login, kondisi kosong, dan halaman yang berisi data.

Ekstensi browser menangani fungsi yang nggak tersedia bagi halaman biasa. Batasi izinnya ke situs yang lu pakai. Perubahan pada asal situs perlu dicocokkan dengan konfigurasi ekstensi serta izin di backend. Untuk Electron, proses utama menangani akses sistem dan preload mengekspos fungsi ke renderer. Hindari menaruh rahasia di variabel yang ikut dikirim ke browser. Anggap semua isi bundle bisa dibaca pengguna.

## Galeri

Berikut **31 tampilan web** dari Chromium pada ukuran 1440 × 884. Klik gambar untuk melihat ukuran aslinya. Tujuh halaman katalog memakai respons anonim yang sudah tersimpan di [fixture](web/fixtures), dimuat dalam salinan aplikasi khusus dokumentasi. Gambar ini menunjukkan satu area layar, bukan isi lengkap seluruh halaman atau bukti bahwa pemutaran live berhasil.

<details open><summary><strong>Katalog · data uji</strong></summary>

Home berisi contoh rekomendasi. Search menampilkan kategori sebelum ada pencarian. Halaman artis memperlihatkan permintaan izin. Sebagian artwork di New terbatas, dan data Browse hanya punya satu hasil.

**Beranda** · `/home`

[![Beranda — TamsChord web](docs/screenshots/home.png)](docs/screenshots/home.png)

**Rilis baru, sebagian artwork terbatas** · `/new`

[![Rilis baru, sebagian artwork terbatas — TamsChord web](docs/screenshots/new.png)](docs/screenshots/new.png)

**Kategori pencarian** · `/search`

[![Kategori pencarian — TamsChord web](docs/screenshots/search.png)](docs/screenshots/search.png)

**Album** · `/album/:id`

[![Album — TamsChord web](docs/screenshots/album.png)](docs/screenshots/album.png)

**Artis dan permintaan izin artwork** · `/artist/:id`

[![Artis dan permintaan izin artwork — TamsChord web](docs/screenshots/artist.png)](docs/screenshots/artist.png)

**Daftar putar** · `/playlist/:id`

[![Daftar putar — TamsChord web](docs/screenshots/playlist.png)](docs/screenshots/playlist.png)

**Jelajah dengan satu hasil** · `/browse/:id`

[![Jelajah dengan satu hasil — TamsChord web](docs/screenshots/browse.png)](docs/screenshots/browse.png)

</details>

<details><summary><strong>Library dan unduhan · belum login</strong></summary>

Enam bagian koleksi meminta login. Downloads menampilkan penyimpanan yang masih kosong.

**Riwayat** · `/library/recent`

[![Riwayat — TamsChord web](docs/screenshots/library-recent.png)](docs/screenshots/library-recent.png)

**Artis tersimpan** · `/library/artists`

[![Artis tersimpan — TamsChord web](docs/screenshots/library-artists.png)](docs/screenshots/library-artists.png)

**Album tersimpan** · `/library/albums`

[![Album tersimpan — TamsChord web](docs/screenshots/library-albums.png)](docs/screenshots/library-albums.png)

**Lagu tersimpan** · `/library/songs`

[![Lagu tersimpan — TamsChord web](docs/screenshots/library-songs.png)](docs/screenshots/library-songs.png)

**Dibuat untuk lu** · `/library/made-for-you`

[![Dibuat untuk lu — TamsChord web](docs/screenshots/library-made-for-you.png)](docs/screenshots/library-made-for-you.png)

**Semua playlist** · `/library/playlists`

[![Semua playlist — TamsChord web](docs/screenshots/library-playlists.png)](docs/screenshots/library-playlists.png)

**Unduhan lokal kosong** · `/downloads`

[![Unduhan lokal kosong — TamsChord web](docs/screenshots/downloads.png)](docs/screenshots/downloads.png)

</details>

<details><summary><strong>Akun, Spotify dan pengaturan</strong></summary>

Spotify dan Discord belum terhubung. Opsi desktop dan addon tetap ditampilkan sesuai kemampuan lingkungan web.

**Spotify tanpa sesi** · `/spotify`

[![Spotify tanpa sesi — TamsChord web](docs/screenshots/spotify.png)](docs/screenshots/spotify.png)

**Playlist Spotify tanpa sesi** · `/spotify/playlist/:id`

[![Playlist Spotify tanpa sesi — TamsChord web](docs/screenshots/spotify-playlist.png)](docs/screenshots/spotify-playlist.png)

**Pengaturan utama** · `/settings`

[![Pengaturan utama — TamsChord web](docs/screenshots/settings.png)](docs/screenshots/settings.png)

**Akun dan integrasi** · `/settings/account`

[![Akun dan integrasi — TamsChord web](docs/screenshots/settings-account.png)](docs/screenshots/settings-account.png)

**Pengaturan unduhan** · `/settings/downloads`

[![Pengaturan unduhan — TamsChord web](docs/screenshots/settings-downloads.png)](docs/screenshots/settings-downloads.png)

**Pemutaran** · `/settings/playback`

[![Pemutaran — TamsChord web](docs/screenshots/settings-playback.png)](docs/screenshots/settings-playback.png)

**Preferensi konten** · `/settings/content`

[![Preferensi konten — TamsChord web](docs/screenshots/settings-content.png)](docs/screenshots/settings-content.png)

**Tampilan** · `/settings/appearance`

[![Tampilan — TamsChord web](docs/screenshots/settings-appearance.png)](docs/screenshots/settings-appearance.png)

**Desktop dan tray** · `/settings/desktop`

[![Desktop dan tray — TamsChord web](docs/screenshots/settings-desktop.png)](docs/screenshots/settings-desktop.png)

**Addon** · `/settings/addons`

[![Addon — TamsChord web](docs/screenshots/settings-addons.png)](docs/screenshots/settings-addons.png)

**Discord belum terhubung** · `/settings/discord`

[![Discord belum terhubung — TamsChord web](docs/screenshots/settings-discord.png)](docs/screenshots/settings-discord.png)

</details>

<details><summary><strong>Perangkat, Party dan bantuan</strong></summary>

Connect menampilkan pengaturan pencarian perangkat. Undangan memakai kode contoh saat server nggak terjangkau. Ekstensi pengembangan terpasang. Halaman debug dan 404 ikut disertakan.

**Connect ke ponsel** · `/settings/connect`

[![Connect ke ponsel — TamsChord web](docs/screenshots/settings-connect.png)](docs/screenshots/settings-connect.png)

**Listen Together** · `/settings/listen-together`

[![Listen Together — TamsChord web](docs/screenshots/settings-listen-together.png)](docs/screenshots/settings-listen-together.png)

**Undangan contoh saat offline** · `/invite/:code`

[![Undangan contoh saat offline — TamsChord web](docs/screenshots/invite.png)](docs/screenshots/invite.png)

**Status ekstensi terpasang** · `/extension`

[![Status ekstensi terpasang — TamsChord web](docs/screenshots/extension.png)](docs/screenshots/extension.png)

**Panel debug** · `/debug`

[![Panel debug — TamsChord web](docs/screenshots/debug.png)](docs/screenshots/debug.png)

**Halaman tidak ditemukan** · `/404`

[![Halaman tidak ditemukan — TamsChord web](docs/screenshots/404.png)](docs/screenshots/404.png)

</details>

Galeri ini hanya merekam web. Layar native HP, Wear OS, Android TV dan Android Auto punya navigasi sendiri. Gunakan perangkat yang sesuai untuk mengecek tampilan, input, serta jalur keluaran audio.

## Build

Mulai dari checkout Git yang bersih. Catat commit sebelum mengubah sesuatu, terutama kalau lu mau membandingkan perilaku dua versi. Gunakan wrapper Gradle yang ada di repo. Untuk build Android, siapkan JDK 17, Android SDK 36 dan 37.0, Build Tools 35.0.0, NDK 27.0.12077973 dan CMake 3.22.1. Samakan lokasi SDK dengan `ANDROID_HOME`. Detail konfigurasi ada di [workflow Android](.github/workflows/android.yml).

```bash
git clone https://github.com/el-pablos/tamschord.git
cd tamschord
git rev-parse HEAD
./gradlew projects
./gradlew :app:assembleProdDebug :tv:assembleProdDebug :wearos:assembleProdDebug
```

Gunakan perangkat uji untuk varian debug. Nama paket yang sama dengan versi rilis bisa menyebabkan Android menolak pemasangan karena sertifikat berbeda. Jangan hapus aplikasi utama demi menjalankan debug. Untuk distribusi, gunakan varian `assembleProdRelease` dan lingkungan signing yang dipercaya. Build rilis perlu mempertahankan sertifikat lama. Simpan kunci privat di luar checkout dan jangan menyalinnya ke mesin khusus unit test.

### Server Party

Pakai versi Go sesuai [go.mod](backend/go.mod). Perintah berikut dijalankan dari root. Untuk pengembangan, jalankan server di jaringan terisolasi, lalu buka terminal lain dan panggil `curl http://127.0.0.1:8000/healthz`. Port bawaan bisa diganti melalui `PORT`. Untuk penggunaan publik, siapkan HTTPS dan dukungan upgrade WebSocket. `JAM_PUBLIC_ORIGIN` mengatur asal tautan undangan. `JAM_WEB_ORIGIN` dan daftar izin browser harus sesuai dengan alamat situs yang lu kelola.

```bash
(cd backend && go build ./... && go vet ./...)
(cd backend && go test -count=1 ./... && go test -race -count=1 ./...)
(cd backend && go run .)
```

### Web, ekstensi, dan desktop

Gunakan Node yang mendukung eksekusi TypeScript pada skrip proyek. Node 24 dan pnpm sesuai `packageManager` di [web/package.json](web/package.json) adalah titik awal yang praktis. Jalankan perintah dari folder `web`. Instal lewat lockfile supaya paket di mesin lu cocok dengan yang diuji. Kalau ada masalah di tahap ini, simpan pesan pertama dari package manager sebelum menghapus cache atau mengubah versi dependensi.

```bash
cd web
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
TAMSCHORD_LOCAL_BUILD=1 pnpm build:site
TAMSCHORD_LOCAL_BUILD=1 pnpm --filter @tamschord/desktop build:app
```

Untuk melihat perubahan secara interaktif, jalankan `pnpm dev`. Ekstensi pengembangan punya perintah `pnpm dev:ext` dan `pnpm dev:ext:firefox`. Build lokal tanpa alamat autentikasi bisa menonaktifkan addon yang perlu verifikasi. Jangan menyamakan kondisi itu dengan situs produksi. Konfigurasi produksi memerlukan origin yang valid, termasuk `VITE_PARTY_SERVER_URL`, `TAMSCHORD_SITE_ORIGINS` dan alamat autentikasi untuk paket desktop. Versi desktop yang dikemas harus cocok dengan `web/desktop/package.json`.

Saat membuat paket dari arsip tanpa `.git`, berikan `TAMSCHORD_SOURCE_SHA` sesuai commit penuh yang menghasilkan arsip. Di checkout biasa, skrip membandingkannya dengan HEAD. Jangan menebak hash atau mengisi dari branch lain. Pemberitahuan lisensi di situs dan arsip ekstensi mengarah ke kode yang bersesuaian. Kalau lu mendistribusikan modifikasi, pastikan penerima benar-benar bisa mengakses sumber yang tepat.

## Pengujian

Untuk Android, jalankan semua modul yang ikut berubah. Contoh berikut mengaktifkan tes yang membutuhkan jaringan. Sebagian kasus menghubungi layanan luar. Kalau server menolak permintaan, pisahkan kegagalan transport dari kegagalan parser. Jangan mengganti tes live dengan contoh tersimpan lalu menyebut hasilnya setara. Lihat isi laporan setiap modul di `build/test-results`, termasuk jumlah kegagalan, error dan kasus yang dilewati.

```bash
LIVE_TESTS=1 ./gradlew --no-parallel --max-workers=2 --continue \
  :app:testDevDebugUnitTest :app:testProdReleaseUnitTest \
  :tv:testDevDebugUnitTest :tv:testProdReleaseUnitTest \
  :wearos:testDevDebugUnitTest :wearos:testProdReleaseUnitTest \
  :shared:jvmTest :sharedUi:jvmTest
python3 -m unittest discover -s .github/tests -v
```

`--continue` memberi modul independen kesempatan menyelesaikan pekerjaannya saat modul lain gagal. Ia nggak mengubah kegagalan jadi sukses. Cocokkan daftar kelas dan nama kasus dengan varian yang diminta. Hasil satu kelas yang dijalankan ulang nggak menggantikan seluruh suite. Simpan laporan sebelum menjalankan tes ulang, karena Gradle bisa menimpa hasil dari percobaan sebelumnya.

Untuk web, tes parser menggunakan respons yang sudah direkam tanpa akun. Ketersediaan data itu membantu mengulang masalah ketika jaringan berubah. Misalnya, respons preflight lintas origin bisa berbeda dari permintaan biasa. Periksa apakah permintaan benar-benar sampai, jenis respons yang diterima, dan apakah mapper bisa membacanya. File [vektor Karaoke](web/fixtures/karaoke-vectors.json) juga dibaca tes JVM. Kalau lu menyalin hanya folder Android ke mesin build, sertakan file itu pada jalur yang sama.

Dua tes native bisa dijalankan di host dengan compiler C++17. Perintah ini memakai direktori build supaya hasil kompilasi nggak masuk Git. Tes memeriksa logika paket dan pembagian data. Tes tersebut nggak mengukur kualitas suara DAC fisik.

```bash
mkdir -p build
cpp=app/src/main/cpp
g++ -std=c++17 -I"$cpp/bitperfect" "$cpp/bitperfect/tests/usb_stream_test.cpp" -o build/usb-test && build/usb-test
g++ -std=c++17 -I"$cpp" "$cpp/tests/iso_packet_policy_test.cpp" -o build/iso-test && build/iso-test
```

Terakhir, uji jalur yang benar-benar dilalui pengguna. Mulai dari perangkat uji berisi versi sebelumnya, simpan beberapa pilihan, lalu lakukan pembaruan tanpa menghapus data. Cek ulang unduhan, akun, antrean, kontrol dari notifikasi, dan perpindahan output. Untuk Android Auto, pastikan daftar dan artwork bisa dibuka lewat host yang sesuai. Untuk jam, cek koneksi setelah layar mati lalu menyala. Untuk TV, jalankan alur dengan remote, bukan mouse.

## Statistik repo

Pada versi kode ini ada **909 file Kotlin**, **106 file TSX**, dan **19 file Go** yang dilacak Git, termasuk tes. Angka tersebut menghitung file, bukan jumlah fitur atau ukuran aplikasi. Matriks APK Android produksi terdiri dari empat paket HP, empat TV dan satu Wear OS. Jumlah unduhan dan rilis stabil pada badge di atas berasal dari GitHub, jadi nilainya bisa berubah tanpa perubahan kode.

```bash
git ls-files '*.kt' | wc -l
git ls-files '*.tsx' | wc -l
git ls-files '*.go' | wc -l
```

## Kontribusi

Sebelum mengajukan perubahan, cek branch pengembangan yang aktif dan pastikan belum ada perbaikan yang sama. Buat branch terpisah. Tulis masalahnya, langkah untuk mengulang, hasil yang diharapkan, perubahan yang dilakukan dan cara lu mengujinya. Kalau menyentuh layar, sertakan gambar sebelum serta sesudah pada ukuran dan tema yang sama. Kalau menyentuh audio, sebutkan sumber, jalur output, perangkat dan cara pengukuran. Bedakan informasi dari decoder dengan hasil pengukuran di perangkat fisik.

Pertahankan diskusi yang sopan. Bahas kode dan perilaku aplikasi, jangan menyerang orang yang melaporkan masalah. Hindari pelecehan, diskriminasi, spam dan penyebaran data pribadi. Sampaikan masalah perilaku secara privat kepada pengelola. Pengelola bisa menyunting atau menghapus konten yang melanggar aturan dan membatasi akses pelanggar. Kontribusi perlu ditinjau sebelum digabungkan. Pertimbangkan ukuran paket, lisensi dan beban perawatan setiap dependensi baru.

## Keamanan

Untuk masalah keamanan, gunakan jalur privat **Security → Report a vulnerability** di GitHub bila tersedia. Jangan membuka issue publik yang memuat detail celah atau data pengguna. Cantumkan versi terdampak, platform, dampak, dan cara mereproduksi secara aman dengan akun uji milik lu. Hapus cookie, kunci, URL privat dan informasi identitas dari lampiran. Perbaikan keamanan diprioritaskan untuk rilis stabil terbaru. Dukungan build beta serta pengembangan diberikan sejauh memungkinkan.

Ruang lingkup mencakup kode aplikasi, ekstensi dan server proyek. Masalah layanan pihak ketiga perlu disampaikan ke pemilik layanan. Jangan menguji dengan membanjiri server publik, mengakses data orang lain atau mengganggu sesi aktif. Pengelola menargetkan balasan awal dalam tujuh hari dan keputusan penerimaan dalam empat belas hari. Sepakati waktu pengungkapan dan kredit dengan pengelola. Perlindungan bagi laporan beritikad baik serta batas ruang lingkup dijelaskan dalam [kebijakan keamanan sebelumnya](https://github.com/el-pablos/tamschord/blob/d2b9ad88c0677846b636e837d8d739ce41387795/SECURITY.md).

## Lisensi dan kredit

TamsChord dikembangkan dari BitChord. Hak cipta Kushagra Singh, Tamas dan kontributor terkait tetap berlaku. Kode proyek memakai [GNU GPL v3](LICENSE). Bagian AutoMix karya David Finnegan tetap mengikuti [GNU AGPL v3](web/app/src/playback/automix/LICENSE); baca [catatan AutoMix](web/app/src/playback/automix/NOTICE) sebelum mendistribusikan versi modifikasi. Ada juga [catatan decoder DST](app/src/main/cpp/dsd/dst/NOTICE), [komponen audio native](native/third_party/NOTICE) dan [lisensi font Vazirmatn](licenses/Vazirmatn-OFL.txt). Hak atas musik dan artwork tetap milik pemegangnya.

<details><summary>Referensi teknis terdahulu</summary>

Panduan aktif ada di halaman ini. Untuk menelusuri keputusan desain atau detail versi lama, tautan berikut mengarah ke snapshot Git sebelum panduan digabung. Jika ada perbedaan, cocokkan dengan implementasi dan pengujian pada versi yang sedang lu pakai.

- **Perangkat dan server:** [tv](https://github.com/el-pablos/tamschord/blob/d2b9ad88c0677846b636e837d8d739ce41387795/tv/README.md) · [wearos](https://github.com/el-pablos/tamschord/blob/d2b9ad88c0677846b636e837d8d739ce41387795/wearos/README.md) · [backend](https://github.com/el-pablos/tamschord/blob/d2b9ad88c0677846b636e837d8d739ce41387795/backend/README.md) · [proxy](https://github.com/el-pablos/tamschord/blob/d2b9ad88c0677846b636e837d8d739ce41387795/docs/PROXY.md) · [lyrics translation](https://github.com/el-pablos/tamschord/blob/d2b9ad88c0677846b636e837d8d739ce41387795/docs/LYRICS_TRANSLATION.md)
- **Web dan desktop:** [web](https://github.com/el-pablos/tamschord/blob/d2b9ad88c0677846b636e837d8d739ce41387795/web/README.md) · [desktop](https://github.com/el-pablos/tamschord/blob/d2b9ad88c0677846b636e837d8d739ce41387795/web/desktop/README.md) · [fixtures](https://github.com/el-pablos/tamschord/blob/d2b9ad88c0677846b636e837d8d739ce41387795/web/fixtures/README.md) · [apple-music-dom](https://github.com/el-pablos/tamschord/blob/d2b9ad88c0677846b636e837d8d739ce41387795/web/docs/apple-music-dom.md) · [automix](https://github.com/el-pablos/tamschord/blob/d2b9ad88c0677846b636e837d8d739ce41387795/web/docs/automix.md) · [kira-notes](https://github.com/el-pablos/tamschord/blob/d2b9ad88c0677846b636e837d8d739ce41387795/web/docs/kira-notes.md) · [lyrics](https://github.com/el-pablos/tamschord/blob/d2b9ad88c0677846b636e837d8d739ce41387795/web/docs/lyrics.md) · [queue-and-player](https://github.com/el-pablos/tamschord/blob/d2b9ad88c0677846b636e837d8d739ce41387795/web/docs/queue-and-player.md) · [spotify-and-discord](https://github.com/el-pablos/tamschord/blob/d2b9ad88c0677846b636e837d8d739ce41387795/web/docs/spotify-and-discord.md) · [youtube-playback](https://github.com/el-pablos/tamschord/blob/d2b9ad88c0677846b636e837d8d739ce41387795/web/docs/youtube-playback.md) · [youtube-signin](https://github.com/el-pablos/tamschord/blob/d2b9ad88c0677846b636e837d8d739ce41387795/web/docs/youtube-signin.md)
- **Kontribusi:** [contributing](https://github.com/el-pablos/tamschord/blob/d2b9ad88c0677846b636e837d8d739ce41387795/CONTRIBUTING.md) · [code of conduct](https://github.com/el-pablos/tamschord/blob/d2b9ad88c0677846b636e837d8d739ce41387795/CODE_OF_CONDUCT.md) · [maintainers](https://github.com/el-pablos/tamschord/blob/d2b9ad88c0677846b636e837d8d739ce41387795/MAINTAINERS.md)

</details>
