# Laporan Unslop — Mann'zz Portfolio & Tools

> **Status:** tampilan memakai arah baru **Kertas & Tinta** — kanvas kertas hangat, tinta gelap, huruf editorial, garis tipis, sudut tajam, aksen berani. Verifikasi lokal: 9 halaman · desktop 1440×900 & mobile 390×844 · nol overflow · nol error JS · 6 tema × terang/gelap lolos.

## Perubahan terakhir

**Beranda**
- Hero baru: identitas, kicker, judul besar, lede, aksi, 3 statistik, dan terminal hidup dengan animasi baris + kursor.
- Intro + komunitas jadi dua kartu sejajar; judul proyek diberi indeks `01`–`04` dan tag asli.
- Proyek **02 dan 03 sejajar**: kartu lebar sama, tinggi sama, tag rata bawah. Di layar ≤760 px keduanya jadi satu kolom penuh (sebelumnya dua kolom timpang 142 px vs 176 px).

**Semua permukaan**
- Panel masuk jadi sheet modal terpusat: kicker, judul, deskripsi, tab segmen, pembatas "atau", tombol provider, penutup layar.
- Pemutar musik jadi kartu pemutar: cover persegi, meta display, progress mono, kontrol bundar; mini-player ikut dirapikan.
- Tab game/alat/sosial jadi katalog berindeks (`01`, `02`, …) dengan label file mono; header section memakai garis tipis.
- Game page: nav segmen, papan & kontrol seragam; teks remaining diterjemahkan (Mudah/Sedang/Sulit, Kamu menang, Bot menang, Waktu, dll.).
- Editor, temp mail, downloader, amfind, amprem, chat, reactch memakai satu sistem kartu, input, dan tipografi yang sama. Halaman terkunci mendapat kartu gate "Akses terbatas" yang rapi.
- `clean.css` memakai cache-buster `?v=14` di semua halaman.

## Tema terang / gelap — lebih jelas

| Token | Terang | Gelap |
| --- | --- | --- |
| Kanvas | `#e7ecf3` | `#080a10` |
| Permukaan | `#ffffff` | `#1b2130` |
| Permukaan timbul | `#e4eaf2` | `#262e3d` |
| Garis | `#c5cedb` | `#434e60` |
| Teks utama | `#0f172a` | `#f4f6fa` |
| Teks sekunder | `#3c4656` | `#bac3d2` |

- Kontras kanvas ↔ permukaan naik dari 1.13 menjadi **1.19** (terang) dan dari 1.14 menjadi **1.23** (gelap), jadi batas kartu/header terlihat tanpa bayangan tebal.
- Kontras teks ↔ permukaan: **17.85** (terang) dan **14.85** (gelap) — jauh di atas batas 4.5 WCAG AA.
- Tombol tema di header kini menampilkan label **Terang / Gelap** (desktop) selain ikon; di mobile tetap ringkas ikon saja.
- Enam aksen (`mono`, `biru`, `hijau`, `kuning`, `pink`, `oranye`) dan `on-accent` tetap berfungsi di kedua mode.

## Verifikasi akhir

| Pemeriksaan | Hasil |
| --- | --- |
| 9 halaman × desktop & mobile | `docW` sama dengan viewport, 0 overflow |
| Error JS | 0 di semua halaman |
| Beranda desktop / mobile | 0 bold, 0 uppercase, tinggi 2296 / 3064 px |
| Proyek 02 & 03 desktop | lebar 317 px each, tag sejajar di `y=1461` |
| Proyek 02 & 03 mobile | lebar 334 px each, satu kolom |
| 6 aksen × 2 mode | lolos, kontras teks ≥ 14.8 |
| Halaman terkunci | kartu gate tampil rapi di desktop & mobile |

## Putaran terakhir (preview → push)
- **Game**: panel `.ocean-view` ternyata tetap `display:none` karena JS hanya mencabut `hidden`, tidak menambah `.active`. Diperbaiki dengan `.ocean-view:not([hidden]) { display:block }`; 10 game sekarang benar-benar tampil.
- **Pengaturan**: `.profile-card` mewarisi `grid-column:span 8` dari beranda sehingga grid pecah. Dinetralkan di `#tab-pengaturan`; tema + font jadi 2 kolom, gaya judul penuh lebar, preview font disingkat.
- **Tab Game & Alat**: 2 kolom lebih lega, deskripsi dibatasi 2 baris, tinggi kartu seragam.
- **Profil**: kartu dipusatkan maks. 880 px; avatar, identitas, dan aksi berjejer rapi.
- **Chat mobile**: header yang meluber 442 px diperbaiki; 0 overflow.
- **Regresi profil**: `#tab-profil` dulu diberi `display:flex` tanpa `.active`, sehingga kartu profil muncul di bawah semua tab. Sekarang hanya tampil saat tab aktif, `flex-direction:column`.
- **Lencana**: kartu sebelumnya flex horizontal (ikon + judul + deskripsi sebaris) sehingga himpit ~156 px. Sekarang kartu vertikal: ikon di atas, teks di bawah; desktop 3 kolom, mobile 1 kolom. 0 overflow.

## Putaran III (tombol kembali, alat, banner)
- **Kembali**: `games.html` dan halaman alat mendapat tautan **← Beranda** di header. Tombol **Kembali** pada overlay game/alat diperbesar dari 81×24 menjadi ~106×39 px.
- **Alat**: kartu jadi grid ikon + isi dengan tinggi seragam (136 px desktop / 139 px mobile), nomor indeks tidak menimpa judul, label file rata bawah. Navigasi `amprem.html` di mobile kini membungkus (tidak meluber 440 px).
- **Banner profil**: gambar/video kini `position:absolute` + `object-fit:cover` di dalam bingkai 132 px, tidak lagi turun ke bawah; tombol ganti banner di kanan atas. Preset banner (Senja, Laut, Hutan, dll.) akhirnya punya gradasi dan terlihat, termasuk di swatch pemilih.
- Verifikasi: 5 tab utama, 10 game, 6 halaman alat, banner custom/preset — desktop 1440 & mobile 390, nol overflow, nol error JS.

## Putaran IV (profil ala WhatsApp)
- Identitas profil terpusat: avatar 96 px menggantung di banner, nama/handle/bio di tengah, tombol aksi di bawah.
- Statistik Hari/Lencana/Profil jadi tiga kotak bersekat; tab **Tentang / Lencana** memakai garis bawah, bukan pil segmen.
- Akar teks yang hilang: `.pf-prog` mewarisi `height:8px; overflow:hidden` dari aturan progress bar sehingga seluruh isinya terpotong. Sekarang `height:auto; overflow:visible`, dan teks "Lengkapi: …" tampil penuh di desktop & mobile.
- Header overlay game/alat kini menampilkan tulisan **Mann'zz** di sebelah tombol Kembali.

## Putaran V (perbaikan arah WhatsApp)
- Profil tetap ala WhatsApp tapi lebih rapi: ada judul **Profil**, banner melengkung dengan batas 1 px, avatar 84 px, kartu ber-padding 16 px, bio dibatasi 48 ch, statistik + tab diperketat. Teks progres tetap tampil penuh.
- Tombol **← Beranda** dipindah ke **kiri header** di `games.html` dan semua halaman alat (sebelumnya di kanan/overlay sehingga kurang terlihat).
- Chat Global mendapat tombol **← Beranda** di header kiri; tombol lama `#gc-back` yang tersembunyi dinonaktifkan agar tidak dobel.
- Verifikasi desktop 1440 & mobile 390: 5 tab, 10 game, 6 halaman alat, chat — 0 overflow, 0 error JS.

## Putaran VI (Kertas & Tinta)
- **Arah visual baru**: kanvas `#f1eadf`, permukaan `#fbf7ef`, tinta `#17130e`, aksen oranye `#c2410c` (default baru). Mode gelap `#100e0b` / `#191612` / `#241f19`.
- **Tipografi**: Bricolage Grotesque untuk judul, Instrument Sans untuk isi, JetBrains Mono untuk label. Font dimuat di 10 halaman, bukan cuma beranda.
- **Masthead**: monogram `M`, wordmark Mann'zz / Studio, dan label section yang ikut berubah saat tab diganti.
- **Header alat & game**: sebelumnya 105 px bertumpuk tiga baris; sekarang satu baris flex 68 px (mobile 60 px). Brand panjang dipotong rapi di layar sempit, label sekunder disembunyikan.
- **Sidebar**: jadi daftar isi bernomor `01`–`06`; tombol tutup `×` hanya muncul di mobile; overlay gelap berfungsi.
- **Komponen**: tombol blok tinta dengan bayangan aksen, tab garis bawah, input persegi, kartu tipis, proyek editorial, chip keahlian mono, kontak dua kolom, footer kolofon.
- **Hero beranda**: terminal palsu diganti lembar spesifikasi; kolom kanan diisi kartu komunitas + status "Sekarang".
- **Pembersihan**: tab **Feed** yang hanya berisi placeholder dihapus; tab **Sosial** kini berisi Chat Global + Komunitas WhatsApp; tombol `#gc-back` ganda di chat dihapus.
- **Bug yang ditemukan saat audit**: tombol Tempel di downloader melebar penuh, label `.btn-label` membawa latar oranye di dalam tombol, kartu bertumpuk di tempmail/amfind/amprem, kontak hanya 7/12 kanvas, header amprem pecah di ponsel, dan aksen **mono** di 9 halaman selain beranda jatuh ke oranye. Semua sudah diperbaiki.
- **Verifikasi**: 9 halaman × desktop/mobile, tab Beranda/Profil/Sosial/Game/Alat/Pengaturan, menu mobile, chat, editor — 0 overflow, 0 error JS; 6 aksen × 2 mode tetap jalan.

## Deploy
- Putaran VI di-push sebagai commit `4acf44d` ke `origin/main`.
- Vercel auto-deploy: **https://privat-project.vercel.app/** (`clean.css?v=15`).
- Cek produksi setelah deploy: 9 halaman × desktop 1440 & mobile 390 status 200, `docW` = viewport, nol error JS, tema Kertas & Tinta aktif, 6 aksen × terang/gelap.

## Catatan
- File `fix*.py`, backup `index.html.before-*`, dan perubahan user yang belum di-commit tidak dihapus.
- Sisa bold di `games.html` (45) dan `editor.html` (72) adalah teks tombol/syntax editor yang memang perlu penekanan, bukan dekorasi.
