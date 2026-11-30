# Pembiayaan Pemerintah Lab

Website latihan soal per pertemuan untuk mata kuliah **Pembiayaan Pemerintah** (Kelas 9 Audit BL), PKN STAN.

Website ini berjalan dalam dua mode:

| | **Online (Vercel + Neon)** | **Offline** (file / GitHub Pages) |
|---|---|---|
| Latihan soal & ringkasan materi | ✓ | ✓ |
| Nilai, progres baca | tersimpan di **database**, sama di semua perangkat | tersimpan di browser perangkat itu saja |
| Leaderboard & Rekap Kelas | satu kelas | hanya pengerjaan di browser itu |
| Login admin, mode Tutor, rekam aktivitas | ✓ | – |

Website mendeteksi mode secara otomatis: bila `/api/health` menjawab, mode online aktif.

## Isi folder

```
index.html              kerangka halaman: intro, halaman depan, login, dashboard
assets/                 tampilan (style.css, landing.css) dan skrip (app.js, landing.js)
data/mahasiswa.js       daftar peserta (nama + NIM) dan NIM admin
data/pertemuan.js       jadwal 14 pertemuan + helper soal hitungan
data/tm01.js            Pertemuan 1: materi + bank soal
data/_template_tmXX.js  cetakan untuk pertemuan baru
api/                    fungsi server Vercel (login, nilai, progres, aktivitas, peran)
api/_lib.js             koneksi database, token login, pembuatan tabel otomatis
package.json            daftar paket server (@neondatabase/serverless)
vercel.json             pengaturan Vercel
schema.sql              struktur tabel (referensi; tabel dibuat otomatis)
.env.example            daftar environment variable yang harus diisi di Vercel
tools/build_offline.py  pembuat versi satu file (opsional)
.nojekyll               untuk GitHub Pages (jangan dihapus)
```

## Pemasangan online: GitHub + Vercel + Neon (sekali saja)

**1. Unggah ke GitHub.** Buat repositori (boleh *Private*), lalu unggah seluruh isi folder ini, termasuk folder `api` dan file berawalan titik (`.gitignore`, `.nojekyll`).

**2. Impor ke Vercel.** Masuk ke [vercel.com](https://vercel.com) dengan akun GitHub → *Add New… → Project* → pilih repositori → Framework Preset: **Other** → **Deploy**. Untuk sementara website tampil dalam mode offline.

**3. Pasang database Neon.** Di proyek Vercel: tab **Storage** → *Create Database* / *Browse Marketplace* → pilih **Neon** → paket **Free** → hubungkan ke proyek ini. `DATABASE_URL` terisi otomatis.

**4. Isi environment variable.** *Settings → Environment Variables*, tambahkan (centang Production, Preview, Development):

| Nama | Isi |
|---|---|
| `TOKEN_SECRET` | teks acak panjang (min. 32 karakter), mis. hasil pengelola kata sandi |
| `ADMIN_PASSWORD` | kata sandi admin (Nur Achmad Taufiq) |
| `TUTOR_PIN` | PIN untuk peran Tutor |

**5. Deploy ulang.** *Deployments* → titik tiga pada deployment teratas → **Redeploy**. Buka website: kartu profil menunjukkan *Online · tersimpan di database*. Tabel database dibuat otomatis saat pertama dipakai.

Setelah itu, setiap perubahan yang di-*commit* ke GitHub (mis. menambah `tm02.js`) otomatis tayang di Vercel dalam 1–2 menit. Isi database tidak terpengaruh oleh deploy ulang.

**Mengganti kata sandi admin / PIN tutor:** ubah nilainya di Environment Variables lalu Redeploy. Mengganti `TOKEN_SECRET` membuat semua orang harus masuk ulang.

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

## Akun admin & poin aktivitas

**Admin** adalah Nur Achmad Taufiq (`PP_ADMIN_NIM` di `data/mahasiswa.js`). Akun ini masuk dengan **kata sandi** (`ADMIN_PASSWORD`), bukan NIM; mahasiswa lain masuk dengan NIM.

Menu **Aktivitas**:
- **Semua mahasiswa** melihat leaderboard poin keaktifan: total poin, poin per pertemuan, dan rincian tiap aktivitas (ketuk nama).
- **Hanya admin** yang melihat formulir *Rekam aktivitas* (nama mahasiswa, pertemuan, keterangan opsional) dan tabel *Riwayat rekaman* dengan tombol ubah dan hapus. **Setiap aktivitas = 1 poin.**
- Rekaman langsung tersimpan di database dan langsung terlihat semua mahasiswa.

## Keamanan

- Kata sandi admin, PIN tutor, dan kunci database hanya ada di environment variable Vercel, tidak di kode.
- Setelah masuk, browser menerima token bertanda tangan (berlaku 30 hari). Server hanya menyimpan nilai atas NIM pemilik token, dan hanya token admin yang bisa mengubah aktivitas.
- Server memeriksa kewajaran setiap nilai (rentang, konsistensi akurasi + kecepatan). Penilaian tetap dihitung di browser, jadi mahasiswa yang sangat paham teknis masih bisa mengirim nilai buatan atas namanya sendiri. Untuk latihan kelas risiko ini wajar; bila perlu, cek kejanggalan lewat Rekap Kelas atau SQL Editor Neon.
- Login mahasiswa memakai NIM, yang bukan rahasia. Siapa pun yang tahu NIM temannya bisa masuk sebagai temannya.

## Biaya

Vercel paket **Hobby** dan Neon paket **Free** cukup untuk satu kelas dan tidak memerlukan kartu kredit. Bila batas pemakaian gratis tercapai, layanan berhenti sementara sampai periode berikutnya, tidak ditagih otomatis.

## Versi satu file (offline)

Untuk dibagikan lewat grup kelas tanpa internet (Python 3):

```
python3 tools/build_offline.py . Pembiayaan_Pemerintah_Lab_offline.html
```

Versi ini selalu berjalan dalam mode offline.

## Fitur tampilan

- **Intro (±2,6 detik)**: logo pilar tergambar, kata berganti, hitungan 0–100%, lalu tirai naik. Bisa dilewati dengan klik atau tombol apa saja. Untuk perangkat dengan pengaturan "kurangi gerakan", intro dipersingkat otomatis.
- **Halaman depan**: dodecahedron 3D berputar (CSS 3D murni) yang membesar saat digulir, chip istilah melayang mengikuti kursor, ticker berjalan, angka statistik menghitung naik, kartu dengan sorotan kursor, dan linimasa 14 pertemuan.
- **Tema gelap/terang**: tombol matahari/bulan di halaman depan, login, dan dashboard. Pilihan tersimpan; awalnya mengikuti pengaturan perangkat.
- **Dashboard**: sapaan sesuai jam, kartu kemajuan (materi dibaca, paket selesai, rata-rata, peringkat), grafik nilai terakhir, dan saran langkah berikutnya.
- **Ganti peran**: di kartu profil ada pilihan Mahasiswa / Tutor. Tutor membuka menu **Rekap Kelas** (nilai semua mahasiswa per pertemuan + unduh CSV). Masuk ke Tutor memakai PIN dari environment variable `TUTOR_PIN` (hanya di versi online). Percobaan dalam mode Tutor tidak dihitung di leaderboard.
- **Status koneksi**: kartu profil menampilkan *Online · tersimpan di database* atau *Offline · tersimpan di browser ini*.
- **Notifikasi**: hasil paket, masuk 3 besar, pergantian peran, dan pemberitahuan otomatis saat ada pertemuan baru.
