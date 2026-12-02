/* =========================================================
   DAFTAR MAHASISWA — Kelas 9 Audit (Blended Learning)
   Sumber: Daftar_Mahasiswa_9_Audit_BL.xlsx (19 mahasiswa)
   Untuk menambah/mengubah peserta, cukup edit daftar di bawah.
   Login memakai pasangan nama + NIM yang tercantum di sini.
   ========================================================= */
window.PP_KELAS = "9 Audit BL";
window.PP_MAHASISWA = [
  {no:1, nim:"4213250127", nama:"Ariella Dina Arasani"},
  {no:2, nim:"4213250135", nama:"Atahilah Restu Ilahi"},
  {no:3, nim:"4213250129", nama:"Ayodhya Agti Firdausa"},
  {no:4, nim:"4213250126", nama:"Ayu Mila Dewati"},
  {no:5, nim:"4213250130", nama:"Clementine Theresia Skania Pasaribu"},
  {no:6, nim:"4213250138", nama:"Dary Rasyadi Mufid"},
  {no:7, nim:"4213250133", nama:"Hamzah Akbar Silalahi"},
  {no:8, nim:"4213250137", nama:"Intan Cahya Oktaviana"},
  {no:9, nim:"4213250131", nama:"Kana Satyarani"},
  {no:10, nim:"4213250151", nama:"Kelvin Febriansyah Pratama"},
  {no:11, nim:"4213250148", nama:"Lutfiya Tussifah"},
  {no:12, nim:"4213250136", nama:"M. Ocryan Barokah"},
  {no:13, nim:"4213250152", nama:"Muhammad Ilham Darmawan"},
  {no:14, nim:"4213250150", nama:"Nur Achmad Taufiq"},
  {no:15, nim:"4213250134", nama:"Prita Uli Tobing"},
  {no:16, nim:"4213250141", nama:"Purborani Sofika Ramadhani"},
  {no:17, nim:"4213250146", nama:"Putra Jaya Bukit"},
  {no:18, nim:"4213250143", nama:"Riski Paulina"},
  {no:19, nim:"4213250142", nama:"Rival Toga Sitorus"}
];


/* ADMIN — satu-satunya akun yang dapat merekam, mengubah, dan menghapus
   poin aktivitas. Akun ini masuk memakai KATA SANDI, bukan NIM.
   Kata sandi admin dan PIN Tutor TIDAK ditulis di sini; keduanya disimpan
   sebagai environment variable di Vercel (ADMIN_PASSWORD dan TUTOR_PIN). */
window.PP_ADMIN_NIM = "4213250150";   // Nur Achmad Taufiq

/* DOSEN — akun lihat-saja: bisa membuka Ringkasan Materi, Video Rekaman,
   dan Aktivitas. Semua yang berkaitan dengan latihan soal (soal, nilai,
   leaderboard nilai, rekap kelas) tidak ditampilkan. Masuk dengan kata sandi dari environment variable
   DOSEN_PASSWORD di Vercel (hanya versi online). Ubah nama sesuai dosen. */
window.PP_DOSEN = [
  {id:"dosen", nama:"Pak Akhmad Zaenudin"}
];
