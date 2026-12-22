/* =============================================================
   DATA UNDANGAN — cukup ubah file ini saja.
   Semua desain (desain-1, desain-2, desain-3) membaca data dari sini.
   ============================================================= */
window.UNDANGAN = {
  // ---- Data anak ----
  namaPanggilan: "Elvan",
  namaLengkap: "Ahmad Elvan Syahreza",
  anakKe: "Putra pertama dari",
  foto: "assets/Elvan.jpeg",              // kosongkan ("") untuk menampilkan inisial

  // ---- Orang tua ----
  ayah: "Bapak Rahmat Ibrahim, S.E.",
  ibu: "Ibu Siti Rohimah",

  // ---- Acara (boleh lebih dari satu) ----
  // Format tanggal: "YYYY-MM-DDTHH:MM:SS+07:00"  (+07:00 = WIB, +08:00 = WITA, +09:00 = WIT)
  // "selesai" boleh dikosongkan ("") -> akan tertulis "s.d. Selesai"
  acara: [
    {
      judul: "Tasyakuran Khitanan",
      mulai: "2027-01-03T09:00:00+07:00",
      selesai: "2027-01-03T17:00:00+07:00",
      tempat: "Jl. Semangka III No. 2C",
      alamat: "Jalan Semangka III No. 2C, RT.16/RW.9, Kel. Jatipulo, Kec. Palmerah, Jakarta Barat 11430",
      maps: "https://www.google.com/maps/search/?api=1&query=Jl.+Semangka+III+No.+2C+Jatipulo+Palmerah+Jakarta+Barat+11430"   // ganti dengan link share location jika ada
    }
  ],
  zonaWaktu: "Asia/Jakarta",              // Asia/Jakarta (WIB), Asia/Makassar (WITA), Asia/Jayapura (WIT)
  labelZona: "WIB",
  tanggalHijriah: "",                     // opsional, isi manual jika hasil otomatis kurang tepat. Contoh: "8 Rajab 1448 H"

  // ---- Konfirmasi kehadiran (RSVP) lewat WhatsApp ----
  // Format internasional tanpa "+" dan tanpa spasi. Kosongkan ("") untuk menyembunyikan bagian RSVP.
  whatsapp: "62895332936522",

  // ---- Amplop digital (opsional) ----
  // Kosongkan array ( rekening: [] ) untuk menyembunyikan bagian ini.
  rekening: [
    { bank: "Bank Mandiri", nomor: "1210010476459", nama: "Rahmat Ibrahim" }
  ],

  // ---- Alamat kirim kado fisik (opsional, kosongkan "" untuk menyembunyikan) ----
  alamatKado: "Jalan Semangka III No. 2C, RT.16/RW.9, Kel. Jatipulo, Kec. Palmerah, Jakarta Barat 11430",
  penerimaKado: "Rahmat Ibrahim",

  // ---- Musik latar ----
  // Per desain:  "otomatis" = instrumental orisinal bawaan (tanpa file)
  //              "assets/nama-lagu.mp3" = lagu pilihan sendiri (taruh mp3 di folder assets)
  //              "" = tanpa musik
  musik: {
    "desain-1-islami": "otomatis",      // nuansa Timur Tengah: oud + rebana
    "desain-2-minimalis": "otomatis",   // piano tenang
    "desain-3-ceria": "otomatis"        // marimba & ukulele riang
  },

  // ---- Teks ----
  kutipan: {
    teks: "“Berkhitanlah, sesungguhnya khitan itu dapat menjadikan wajah lebih cerah dan menambah kebahagiaan dalam keluarga.”",
    sumber: "HR. Ummu ‘Athiyah"
  },
  doa: "Semoga Allah SWT menjadikannya anak yang shalih, berbakti kepada orang tua, serta berguna bagi agama, nusa, dan bangsa. Aamiin."
};
