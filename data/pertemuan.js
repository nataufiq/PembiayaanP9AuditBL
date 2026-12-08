/* =========================================================
   REGISTRI PERTEMUAN — Pembiayaan Pemerintah
   ---------------------------------------------------------
   - PP_JADWAL: daftar 14 pertemuan.
     · judul     : opsional, tampil sebelum materi siap
     · tersedia  : true bila file data/tmXX.js sudah diunggah
                   (hanya pertemuan bertanda ini yang dimuat)
   - Setiap file data/tmXX.js memanggil PP.register({...}).
   ========================================================= */
window.PP_MATKUL = "Pembiayaan Pemerintah";
window.PP_JADWAL = [
  {no:1,  judul:"Perencanaan Pembangunan dan Penganggaran", tersedia:true},
  {no:2,  judul:"Implementasi & Sinkronisasi Perencanaan dan Penganggaran", tersedia:true},
  {no:3},  {no:4},  {no:5},  {no:6},  {no:7},
  {no:8},  {no:9},  {no:10}, {no:11}, {no:12}, {no:13}, {no:14}
];

/* Helper untuk generator soal hitungan (dipakai file tmXX.js) */
window.H = {
  ri:(r,a,b)=>a+Math.floor(r()*(b-a+1)),
  rs:(r,a,b,s)=>a+s*Math.floor(r()*(Math.floor((b-a)/s)+1)),
  pk:(r,arr)=>arr[Math.floor(r()*arr.length)],
  n:(x,d=0)=>Number(x).toLocaleString('id-ID',{minimumFractionDigits:d,maximumFractionDigits:d}),
  rp:x=>'Rp'+Number(Math.round(x)).toLocaleString('id-ID'),
  pc:(x,d=1)=>(x*100).toLocaleString('id-ID',{minimumFractionDigits:d,maximumFractionDigits:d})+'%',
  pemda:r=>H.pk(r,['Pemerintah Provinsi Arunika','Pemerintah Kota Bentala','Pemerintah Kabupaten Cakrawala','Pemerintah Provinsi Dirgantara','Pemerintah Kota Embun','Pemerintah Kabupaten Halimun'])
};

window.PP = {
  data: {},
  /** Dipanggil oleh setiap file data/tmXX.js */
  register(tm){
    if(!tm || !tm.id){ console.warn('[PP] data pertemuan tanpa id diabaikan'); return; }
    this.data[tm.id] = tm;
  }
};
