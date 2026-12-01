# Folder materi

Simpan file materi inti per pertemuan di subfolder `tmXX`, misalnya:

```
materi/tm01/TM1_Perencanaan_Pembangunan.pdf
materi/tm02/TM2_....pptx
```

Lalu tambahkan tautannya di `data/tm01.js` pada bagian `tautan:[...]`:

```js
{judul:'Slide TM1: Perencanaan Pembangunan', url:'materi/tm01/TM1_Perencanaan_Pembangunan.pdf', ket:'Bahan tayang dosen'},
```

Catatan:
- Gunakan nama file tanpa spasi (pakai `_` atau `-`) agar link tidak rusak.
- Unggah lewat browser GitHub dibatasi 25 MB per file. File lebih besar (mis. video) sebaiknya disimpan di Google Drive/YouTube lalu ditautkan alamatnya.
- File di folder ini bisa diunduh siapa saja yang membuka website.
