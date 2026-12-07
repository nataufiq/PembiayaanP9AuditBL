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
data/video.js           link video rekaman YouTube per pertemuan
materi/                 file materi inti per pertemuan (opsional)
data/tm01.js            Pertemuan 1: materi + bank soal
data/_template_tmXX.js  cetakan untuk pertemuan baru
api/                    fungsi server Vercel (login, nilai, progres, aktivitas, peran, tugas, pengumpulan, unggah lampiran)
api/_lib.js             koneksi database, token login, pembuatan tabel otomatis
package.json            daftar paket server (@neondatabase/serverless, @vercel/blob)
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
| `DOSEN_PASSWORD` | kata sandi akun dosen |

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

- **tautan** (materi inti): daftar link yang tampil di setiap bahasan Ringkasan Materi (di bawah isi bahasan), dibuka di tab baru. Contoh:
  ```js
  tautan:[
    {judul:'Slide TM1: Perencanaan Pembangunan', url:'materi/tm01/TM1_Perencanaan_Pembangunan.pdf', ket:'Bahan tayang dosen'},
    {judul:'Rekaman kelas', url:'https://drive.google.com/...'},
  ],
  ```
  `url` boleh berupa file di repositori (unggah ke folder `materi/tm01/` di GitHub) atau alamat web lengkap. Ikon dan jenisnya (PDF, PowerPoint, Word, Excel, Video, Google Drive) dikenali otomatis. Biarkan `tautan:[]` bila belum ada; bagian Materi inti otomatis tersembunyi.

- **materi**: `{h, lead, pts:[...], fig, key}` per bahasan. Jenis gambar `fig.t`: `flow`, `cols`, `stack`, `hub`, `quad`, `eq` (contoh lengkap ada di `tm01.js`).
- **concept**: `[pertanyaan, [JAWABAN BENAR, pengecoh1, pengecoh2, pengecoh3], [langkah pembahasan]]`. Jawaban benar **selalu di posisi pertama**; aplikasi mengacak urutannya.
- **cls** (analisis kasus): satu set label (3–4 pilihan) + daftar kasus `[teks kasus, indeks label benar, alasan]`.
- **gen** (hitungan): fungsi `r => [pertanyaan, [benar, pengecoh...], [langkah]]`. Angka berbeda tiap paket tetapi tetap sama setiap kali paket yang sama dibuka.
- **komposisi**: jumlah soal per paket, default `{konsep:10, kasus:5, hitung:5}` = 20 soal. Kalau tidak ada generator hitungan, kuota hitungan dialihkan ke soal konsep.

Agar kelima paket bervariasi, siapkan minimal sekitar 30 soal konsep dan 20 kasus per pertemuan. Soal ke-1, 6, 11, … diprioritaskan untuk Paket A, soal ke-2, 7, 12, … untuk Paket B, dan seterusnya.

## Mengelola video & materi inti dari website (admin)

Masuk sebagai admin, lalu:
- **Video Rekaman** → panel **Kelola video rekaman**: pilih pertemuan, isi judul, tempel link YouTube, keterangan (opsional) → **Tambahkan**.
- **Ringkasan Materi** → panel **Kelola materi inti**: pilih pertemuan, isi judul, tempel link (Google Drive, PDF, situs lain) → **Tambahkan**. Link tampil di setiap bahasan Ringkasan Materi pertemuan itu.

Setiap baris bisa diubah (pensil) atau dihapus (tempat sampah). Perubahan langsung terlihat semua mahasiswa; tidak perlu menyentuh GitHub. Yang disimpan di database hanya link, bukan file. Panel ini hanya tersedia di versi online.

Cara lewat file (`data/video.js` dan `tautan:[...]` di `data/tmXX.js`) tetap bisa dipakai; isi dari file dan dari panel admin digabung.

## Bahan kuliah dari Google Drive (admin)

Menu **Bahan Kuliah** menampilkan slide, modul, atau dokumen per pertemuan langsung di dalam aplikasi (tersemat), tampilannya mirip menu Video Rekaman.

1. Unggah file ke Google Drive. File PDF, PowerPoint, Word, Google Slides/Docs/Sheets, atau satu folder Drive bisa dipakai.
2. Klik kanan → **Bagikan** → Akses umum: **Siapa saja yang memiliki link** (Pelihat) → **Salin link**.
3. Di website, masuk sebagai admin → menu **Bahan Kuliah** → pilih pertemuan, isi judul, tempel link, lalu **Tambahkan**.

**Mode slide:** file **PDF** di Drive ditampilkan per halaman seperti kanvas PowerPoint, dengan tombol panah, tombol ← → di keyboard, atau usap di HP (tanpa scroll). Simpan slide sebagai PDF (PowerPoint → File → Save As → PDF) lalu unggah ke Drive. Link **Google Slides** juga tampil per slide dengan panah bawaan Google. Jenis file lain (Word, folder, dsb.) tetap memakai pratinjau Google Drive biasa. Pengolah PDF (pdf.js, lisensi Apache 2.0) ada di `assets/vendor/pdfjs/`, dan file PDF diambilkan oleh `api/drivepdf.js`.

Semua pengguna (termasuk dosen) mendapat notifikasi dan bisa membaca bahan tersebut, dengan tombol **Layar penuh**, **Unduh**, dan **Buka di Google Drive**.

Tombol **Unduh** juga ada di lampiran tugas dan di pengumpulan mahasiswa: file Drive diunduh langsung, Google Docs/Slides/Sheets diunduh sebagai Word/PowerPoint/Excel, dan folder Drive dibuka agar bisa diunduh sebagai ZIP. Unduhan hanya berhasil bila file dibagikan "Siapa saja yang memiliki link". Bahan bisa diubah atau dihapus dari tabel di panel yang sama. Hanya link yang disimpan, jadi tidak memakan kuota database atau Vercel.

## Notifikasi dari admin

Notifikasi disimpan di server, jadi muncul di perangkat mana pun mahasiswa masuk:
- **Ke semua mahasiswa:** setiap admin menambah video rekaman atau link materi inti.
- **Ke mahasiswa yang bersangkutan saja:** setiap admin merekam poin aktivitas (mis. "Kamu mendapat +3 poin aktivitas di Pertemuan 1: Presentasi."). Bila rekaman diubah, teks notifikasinya ikut diperbarui; bila dihapus, notifikasinya ikut hilang.

Lonceng diperbarui saat halaman dibuka, saat pindah menu, dan otomatis setiap 90 detik selama website terbuka. Notifikasi bisa diklik untuk langsung membuka video, ringkasan materi, atau leaderboard aktivitas.

## Video rekaman (YouTube)

Menu **Video Rekaman** menampilkan rekaman per pertemuan. Video tidak disimpan di website maupun database, cukup link YouTube-nya. Cara termudah: lewat panel admin di atas. Cara lewat file:

1. Unggah video ke YouTube. Pilih *Unlisted* (tidak publik) agar hanya bisa ditonton lewat link.
2. Buka `data/video.js`, lalu tambahkan baris di nomor pertemuannya:
   ```js
   1: [
     {judul:'Rekaman kelas TM1: Perencanaan Pembangunan', url:'https://youtu.be/XXXXXXXXXXX', ket:'Sesi 30 November 2026'},
   ],
   ```
3. Commit ke GitHub; Vercel memperbarui website dalam 1–2 menit.

Bentuk link yang diterima: `youtube.com/watch?v=…`, `youtu.be/…`, `youtube.com/live/…`, `youtube.com/shorts/…`, dan playlist (`?list=…`). Tambahkan `&t=90` atau `?t=1m30s` agar video mulai dari detik tertentu. Pertemuan yang punya rekaman juga menampilkan tombol **Tonton rekaman** di halaman paket soalnya. Video yang disetel *Private* di YouTube tidak bisa diputar di website.

## Akun admin & poin aktivitas

Di halaman masuk, semua akun memilih nama lalu mengisi kolom **Password**. Password mahasiswa adalah **NIM** masing-masing; bila salah, pesan yang muncul hanya "Password salah."

**Admin** adalah Nur Achmad Taufiq (`PP_ADMIN_NIM` di `data/mahasiswa.js`). Password-nya diambil dari `ADMIN_PASSWORD`, bukan NIM.

Menu **Aktivitas**:
- **Semua mahasiswa** melihat leaderboard poin keaktifan: total poin, poin per pertemuan, dan rincian tiap aktivitas (ketuk nama).
- **Hanya admin** yang melihat formulir *Rekam aktivitas* (nama mahasiswa, pertemuan, keterangan opsional) (nama mahasiswa, jumlah poin, pertemuan, keterangan opsional) dan tabel *Riwayat rekaman* dengan tombol ubah dan hapus. Satu rekaman bisa berisi beberapa poin.
- Rekaman langsung tersimpan di database dan langsung terlihat semua mahasiswa.

## Tugas & Monitoring

Menu **Tugas** berisi tugas individu dan tugas kelompok. Bila admin mencentang **Terima pengumpulan di website**, mahasiswa mengumpulkan tugas lewat link Google Drive (lihat bagian Pengumpulan di bawah).

**Admin** (Nur Achmad Taufiq) mengisi formulir di menu Tugas:
- Jenis (individu/kelompok), judul, pertemuan (opsional), deskripsi, link petunjuk/pengumpulan (opsional).
- Deadline berupa tanggal dan jam, selalu dalam **WIB**.
- Untuk tugas kelompok: susunan kelompok dibuat per tugas. Tambah kelompok lalu pilih anggota dari daftar mahasiswa, atau pakai **Acak** untuk membagi semua mahasiswa ke N kelompok. Daftar "Belum berkelompok" membantu memastikan tidak ada yang terlewat.
- Lampiran (maks. 10 per tugas): unggah file PDF/Word/Excel/PowerPoint/CSV/TXT/ZIP/gambar maks. **4 MB** per file, atau tambahkan link (Google Drive, dsb.) untuk file yang lebih besar.
- Tugas bisa diubah dan dihapus. Lampiran file ikut terhapus bila dilepas dari tugas atau tugasnya dihapus.

Setiap tugas baru dan setiap perubahan deadline mengirim notifikasi ke semua pengguna. Mahasiswa melihat hitung mundur deadline dan kelompoknya sendiri ("Kelompokmu").

Menu **Monitoring** muncul untuk akun dosen (dan admin): ringkasan jumlah tugas, yang berjalan, yang deadline-nya ≤ 48 jam, dan yang sudah lewat, beserta rincian kelompok dan lampiran per tugas. Dosen tidak melihat menu Tugas versi mahasiswa dan tidak bisa mengubah tugas.

### Pengumpulan tugas (link Google Drive)

- File tidak disimpan di website; mahasiswa mengunggah file ke Google Drive miliknya, mengatur **Bagikan → Siapa saja yang memiliki link (Pelihat)**, lalu menempel link-nya di kartu tugas.
- Mahasiswa memilih jenis dokumen: **PDF** (harus link file, bukan folder) atau **Selain PDF** (Word, Excel, ZIP, folder Drive, Google Docs, dll.).
- Pengumpulan bisa **diganti/ditimpa** kapan saja, atau dibatalkan. Untuk tugas kelompok satu kelompok punya satu pengumpulan; anggota mana pun bisa mengirim atau menimpa, dan anggota lain mendapat notifikasi.
- Kiriman sesudah deadline tetap diterima tetapi ditandai **terlambat** (berdasarkan waktu kiriman terakhir).
- Di **Monitoring**, dosen melihat siapa yang sudah/belum mengumpulkan. PDF dibuka langsung di website (pratinjau Google Drive); format lain membuka Google Drive untuk diunduh.
- Mahasiswa hanya melihat pengumpulannya sendiri (atau kelompoknya).

### Memasang penyimpanan lampiran (Vercel Blob, sekali saja)

Lampiran file disimpan di **Vercel Blob** (gratis di paket Hobby). Tanpa langkah ini, tugas tetap bisa dibuat dan lampiran berupa link tetap bisa dipakai; hanya tombol **Unggah file** yang menampilkan pesan bahwa penyimpanan belum dipasang.

1. Di dashboard Vercel, buka proyek → tab **Storage** → **Create Database** → pilih **Blob** → **Continue**.
2. Beri nama (mis. `pp-lab-lampiran`), pilih akses **Public**, lalu **Create**.
3. Hubungkan ke proyek ini (**Connect Project**) untuk semua environment. Pastikan Vercel menambahkan environment variable `BLOB_READ_WRITE_TOKEN` (cek di Settings → Environment Variables).
4. **Deployments** → titik tiga pada deployment terbaru → **Redeploy**.

Catatan: file lampiran bersifat publik bagi siapa pun yang memegang link-nya (link berisi kode acak dan hanya tampil untuk pengguna yang sudah masuk). Jangan unggah dokumen rahasia.

## Akun dosen (lihat-saja)

Akun dosen diatur di `data/mahasiswa.js` (`PP_DOSEN`; ubah `nama` sesuai dosen pengampu, bisa lebih dari satu akun) dan masuk dengan kata sandi `DOSEN_PASSWORD` dari Environment Variables Vercel. Di halaman masuk, akun dosen tampil di kelompok **Dosen** pada daftar nama.

Dosen dapat membuka **Beranda** (materi, rekaman, tugas terdekat, dan keaktifan kelas), **Ringkasan Materi**, **Video Rekaman**, **Aktivitas**, dan **Monitoring** tugas. Semua yang berkaitan dengan latihan soal (paket soal, nilai, Leaderboard nilai, Rekap Kelas) tidak ditampilkan, dan server juga tidak mengirim data nilai ke akun dosen. Dosen tidak bisa merekam poin atau mengelola konten. Akun dosen hanya tersedia di versi online.

## Keamanan

- Kata sandi admin, PIN tutor, token Blob, dan kunci database hanya ada di environment variable Vercel, tidak di kode.
- Setelah masuk, browser menerima token bertanda tangan (berlaku 30 hari). Server hanya menyimpan nilai atas NIM pemilik token, dan hanya token admin yang bisa mengubah aktivitas.
- Server memeriksa kewajaran setiap nilai (rentang, konsistensi akurasi + kecepatan). Penilaian tetap dihitung di browser, jadi mahasiswa yang sangat paham teknis masih bisa mengirim nilai buatan atas namanya sendiri. Untuk latihan kelas risiko ini wajar; bila perlu, cek kejanggalan lewat Rekap Kelas atau SQL Editor Neon.
- Login mahasiswa memakai NIM, yang bukan rahasia. Siapa pun yang tahu NIM temannya bisa masuk sebagai temannya.

## Biaya

Vercel paket **Hobby** (termasuk Blob untuk lampiran) dan Neon paket **Free** cukup untuk satu kelas dan tidak memerlukan kartu kredit. Bila batas pemakaian gratis tercapai, layanan berhenti sementara sampai periode berikutnya, tidak ditagih otomatis.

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
