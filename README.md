# PixelVault

PixelVault adalah aplikasi berbasis web untuk menyembunyikan pesan rahasia di dalam gambar menggunakan teknik Steganografi Least Significant Bit (LSB).

Aplikasi ini memungkinkan pengguna menyisipkan pesan rahasia ke dalam gambar dengan PIN, mengunduh hasil gambar dalam format PNG, dan mengekstrak kembali pesan menggunakan PIN yang sesuai.

## Teknologi yang Digunakan

- HTML5
- CSS3
- JavaScript
- HTML Canvas API

## Fitur Aplikasi

1. Galeri gambar bawaan.
2. Upload gambar sendiri.
3. Menyisipkan pesan rahasia ke dalam gambar.
4. Penggunaan PIN untuk proses penyisipan dan ekstraksi.
5. Mengunduh gambar hasil steganografi dalam format PNG.
6. Mengekstrak pesan rahasia dari gambar PNG.
7. Memeriksa integritas pesan hasil ekstraksi.

## Metode

PixelVault menggunakan metode Steganografi Least Significant Bit (LSB), yaitu teknik menyembunyikan informasi dengan memodifikasi bit paling rendah pada nilai warna piksel gambar.

## Struktur Proyek

```text
pixelvault/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Cara Menjalankan Aplikasi

1. Clone atau download repository PixelVault.
2. Ekstrak file jika diunduh dalam format ZIP.
3. Buka folder proyek.
4. Jalankan file `index.html` menggunakan browser.
5. Aplikasi dapat digunakan tanpa instalasi database.

## Database

Aplikasi PixelVault tidak menggunakan database SQL seperti MySQL. Seluruh proses penyisipan dan ekstraksi pesan dilakukan secara langsung di browser menggunakan JavaScript.

## Deployment

Proyek dipublikasikan menggunakan GitHub Pages.

## Pengembang

Nama: Aufa Sascha Muhammad(24670050), Moch Afrizal Ferlindo(24670107), Shaktar Marchiano Gyanendra(24670129)
Program Studi: Informatika
