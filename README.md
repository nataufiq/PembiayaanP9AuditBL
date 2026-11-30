# Pembiayaan Pemerintah Lab

Website latihan soal per pertemuan untuk mata kuliah **Pembiayaan Pemerintah** (Kelas 9 Audit BL). Cukup buka `index.html` di browser. Tidak perlu server atau internet.

## Isi folder

```
index.html              kerangka halaman: intro, halaman depan, login, dashboard
assets/style.css        tampilan dashboard, kuis, materi, leaderboard
assets/landing.css      intro, halaman depan, tema gelap
assets/app.js           mesin aplikasi (tidak perlu diubah)
assets/landing.js       animasi intro & halaman depan (tanpa library)
data/mahasiswa.js       daftar peserta (nama + NIM) dan PIN Tutor
data/pertemuan.js       jadwal 14 pertemuan + helper soal hitungan
data/tm01.js            Pertemuan 1: materi + bank soal
data/_template_tmXX.js  cetakan untuk pertemuan baru
assets/favicon.svg      ikon tab browser
tools/build_offline.py  pembuat versi satu file (opsional)
vercel.json             pengaturan Vercel: data selalu versi terbaru
.nojekyll               wajib untuk GitHub Pages (jangan dihapus)
```

## Menambah pertemuan baru (mis. Pertemuan 2)

1. Salin `data/_template_tmXX.js` menjadi `data/tm02.js`.
2. Ubah `id:'tm02'` dan `no:2`, lalu isi judul, materi, dan soal.
3. Di `data/pertemuan.js`, ubah baris pertemuan 2 menjadi `{no:2, judul:"…", tersedia:true},`. Tanpa `tersedia:true`, file tidak dimuat.
4. Buka ulang `index.html`. Pertemuan 2 otomatis muncul di menu Latihan Soal, Ringkasan Materi, dan Leaderboard.

Di GitHub cukup dua perubahan: unggah `data/tm02.js` dan sunting satu baris di `data/pertemuan.js` (ikon pensil → *Commit changes*).

## Format konten pertemuan

- **materi**: `{h, lead, pts:[...], fig, key}` per bahasan. Jenis gambar `fig.t`: `flow`, `cols`, `stack`, `hub`, `quad`, `eq` (contoh lengkap ada di `tm01.js`).
- **concept**: `[pertanyaan, [JAWABAN BENAR, pengecoh1, pengecoh2, pengecoh3], [langkah pembahasan]]`. Jawaban benar **selalu di posisi pertama**; aplikasi mengacak urutannya.
- **cls** (analisis kasus): satu set label (3–4 pilihan) + daftar kasus `[teks kasus, indeks label benar, alasan]`.
- **gen** (hitungan): fungsi `r => [pertanyaan, [benar, pengecoh...], [langkah]]`. Angka berbeda tiap paket tetapi tetap sama setiap kali paket yang sama dibuka.
- **komposisi**: jumlah soal per paket, default `{konsep:10, kasus:5, hitung:5}` = 20 soal. Kalau tidak ada generator hitungan, kuota hitungan dialihkan ke soal konsep.

Agar kelima paket bervariasi, siapkan minimal sekitar 30 soal konsep dan 20 kasus per pertemuan. Soal ke-1, 6, 11, … diprioritaskan untuk Paket A, soal ke-2, 7, 12, … untuk Paket B, dan seterusnya.

## Login dan data nilai

- Mahasiswa memilih nama lalu mengetik NIM; keduanya harus cocok dengan `data/mahasiswa.js`.
- Nilai, progres baca, dan leaderboard tersimpan di **localStorage browser** perangkat yang dipakai. Leaderboard hanya memuat pengerjaan di browser yang sama. Untuk leaderboard bersama satu kelas, perlu backend (mis. Supabase/Google Sheets).

## Versi satu file

Versi satu file praktis untuk dibagikan lewat grup kelas. Jalankan dari folder repositori (butuh Python 3):

```
python3 tools/build_offline.py . Pembiayaan_Pemerintah_Lab_offline.html
```

File hasilnya sengaja tidak ikut di-commit (lihat `.gitignore`).

## Fitur tampilan

- **Intro (±2,6 detik)**: logo pilar tergambar, kata berganti, hitungan 0–100%, lalu tirai naik. Bisa dilewati dengan klik atau tombol apa saja. Untuk perangkat dengan pengaturan "kurangi gerakan", intro dipersingkat otomatis.
- **Halaman depan**: dodecahedron 3D berputar (CSS 3D murni) yang membesar saat digulir, chip istilah melayang mengikuti kursor, ticker berjalan, angka statistik menghitung naik, kartu dengan sorotan kursor, dan linimasa 14 pertemuan.
- **Tema gelap/terang**: tombol matahari/bulan di halaman depan, login, dan dashboard. Pilihan tersimpan; awalnya mengikuti pengaturan perangkat.
- **Dashboard**: sapaan sesuai jam, kartu kemajuan (materi dibaca, paket selesai, rata-rata, peringkat), grafik nilai terakhir, dan saran langkah berikutnya.
- **Ganti peran**: di kartu profil ada pilihan Mahasiswa / Tutor. Tutor membuka menu **Rekap Kelas** (nilai semua mahasiswa per pertemuan + unduh CSV). Masuk ke Tutor memakai PIN di `data/mahasiswa.js` (`PP_PIN_TUTOR`, bawaan `2026`, **ganti sebelum dibagikan**). Percobaan dalam mode Tutor tidak dihitung di leaderboard.
- **Notifikasi**: hasil paket, masuk 3 besar, pergantian peran, dan pemberitahuan otomatis saat ada pertemuan baru.

## Menayangkan di web (gratis)

Pilihan A, **GitHub Pages**:
1. Buat repositori baru di GitHub (mis. `pembiayaan-pemerintah-lab`, visibilitas *Public*). Pilih *uploading an existing file*, lalu seret **seluruh isi** folder ini (`index.html`, `assets`, `data`, `tools`, `README.md`, `.nojekyll`, `.gitignore`, `vercel.json`) ke halaman unggah → *Commit changes*. File berawalan titik tersembunyi di beberapa komputer; kalau tidak terlihat, buat `.nojekyll` kosong lewat *Add file → Create new file*.
2. Settings → Pages → Source: *Deploy from a branch*, Branch: `main`, folder `/ (root)` → Save.
3. Setelah 1–2 menit, website tayang di `https://<username>.github.io/pembiayaan-pemerintah-lab/`.

Pilihan B, **Vercel**: masuk ke vercel.com dengan akun GitHub → *Add New Project* → pilih repositori tadi → Framework: *Other* → Deploy. Setiap kali kamu mengunggah `tm02.js` dan seterusnya ke GitHub, website diperbarui otomatis dan semua orang memakai satu link yang sama.

Catatan: di web, nilai tetap tersimpan di browser masing-masing. Untuk leaderboard bersama satu kelas perlu database (mis. Supabase).
