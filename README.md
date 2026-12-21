# Undangan Digital — Tasyakuran Khitanan Ahmad Elvan Syahreza

Undangan digital statis (HTML/CSS/JS murni, tanpa build) yang siap dipasang di **GitHub Pages**.

## Isi proyek

| Path | Keterangan |
|---|---|
| `index.html` | Halaman untuk pengirim: pratinjau 3 desain + pembuat link per tamu + tombol kirim WhatsApp |
| `desain-1-islami/` | Desain 1 — Islami Zamrud (hijau & emas) |
| `desain-2-minimalis/` | Desain 2 — Minimalis Sage (krem & hijau sage) |
| `desain-3-ceria/` | Desain 3 — Ceria Petualang (biru langit, ramah anak) |
| `config.js` | **Semua data undangan** (nama, tanggal, lokasi, rekening, WA). Cukup ubah file ini. |
| `shared.js` | Logika bersama (nama tamu, hitung mundur, RSVP, salin rekening, musik) |
| `musik.js` | Instrumental orisinal per desain, dimainkan browser (tanpa file mp3) |
| `assets/` | Tempat foto & musik (opsional) |

## Fitur

- Nama tamu otomatis dari link: `.../desain-1-islami/?to=Bapak%20Budi`
- Cover "Buka Undangan", animasi saat scroll, hitung mundur
- Tombol Google Maps & simpan ke Google Calendar
- Konfirmasi kehadiran (RSVP) langsung ke WhatsApp tuan rumah
- Amplop digital + alamat kirim kado, dengan tombol salin
- Foto anak & musik latar berbeda di tiap desain (instrumental orisinal, bisa diganti mp3 sendiri)

## Mengubah data

Buka `config.js`, ganti nilainya, simpan. Semua desain ikut berubah.

- **Foto**: taruh file di `assets/` lalu isi `foto: "assets/Elvan.jpeg"`
- **Musik**: di bagian `musik`, tiap desain bisa diisi `"otomatis"` (instrumental bawaan),
  `"assets/nama-lagu.mp3"` (lagu sendiri, taruh di `assets/`), atau `""` (tanpa musik).
  Musik mulai saat tamu menekan "Buka Undangan" dan otomatis dijeda saat tamu pindah aplikasi.
- **Lokasi**: ganti `maps` dengan link "Bagikan" dari Google Maps

## Setelah mengubah file

GitHub Pages membuat browser menyimpan file `.js` hingga 10 menit. Setiap kali mengubah
`config.js`, `shared.js`, atau `musik.js`, naikkan angka `?v=` pada tag `<script>` di
`index.html` dan ketiga `desain-*/index.html` (misalnya `?v=2` menjadi `?v=3`) agar tamu
langsung mendapat versi terbaru.

## Publikasi ke GitHub Pages

1. Buat repository baru di GitHub (Public), misalnya `undangan-elvan`.
2. Upload semua file di folder ini (atau `git push`).
3. Buka **Settings → Pages**, pilih **Source: Deploy from a branch**, branch `main`, folder `/ (root)`, lalu **Save**.
4. Tunggu 1–2 menit. Situs tersedia di `https://<username>.github.io/undangan-elvan/`.
5. Buka alamat itu, pilih desain, ketik nama tamu, lalu klik **Kirim WA** atau **Salin pesan**.

> Link untuk tamu: `https://<username>.github.io/undangan-elvan/desain-1-islami/?to=Nama%20Tamu`
>
> Repository publik berarti isi `config.js` (termasuk nomor rekening & alamat) dapat dilihat siapa saja. Ini sama halnya dengan isi undangan yang memang dibagikan ke tamu.

## Coba di komputer

Cukup klik dua kali `index.html`, atau jalankan server lokal:

```bash
python -m http.server 8000
# buka http://localhost:8000
```
