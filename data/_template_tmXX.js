/* =========================================================
   CETAKAN PERTEMUAN BARU
   Salin file ini menjadi data/tm02.js (atau tm03.js, dst.),
   lalu ganti id, no, dan isinya. Lihat tm01.js untuk contoh lengkap.
   JANGAN LUPA: tandai `tersedia:true` untuk pertemuan ini di data/pertemuan.js.
   ========================================================= */
PP.register({
id:'tm02', no:2,                       // WAJIB: sesuaikan dengan nama file
judul:'Judul Pertemuan 2',
singkat:'Judul singkat',               // dipakai di chip & filter leaderboard
desc:'Satu kalimat ringkasan topik pertemuan.',
sumber:'TM2 Week 2 · Nama file materi',
color:'#2f7d6d',                        // warna kartu pertemuan
icon:'coin',                            // map | coin | chart | scale | doc | book
komposisi:{konsep:10, kasus:5, hitung:5},

/* ---------------------------------------------------------
   MATERI INTI (tautan) — tampil sebagai daftar link di setiap
   bahasan Ringkasan Materi. Biarkan kosong [] bila belum ada.
   · url  : file di repositori (mis. 'materi/tm02/slide.pdf') atau
            alamat web lengkap (Google Drive, YouTube, dll.)
   · judul: teks link   · ket: keterangan singkat (opsional)
   --------------------------------------------------------- */
tautan:[
  // {judul:'Slide TM2', url:'materi/tm02/TM2_Materi.pdf', ket:'Bahan tayang dosen'},
  // {judul:'Rekaman kelas', url:'https://drive.google.com/...', ket:'Google Drive'},
],

materi:[
{h:'Judul bahasan 1',
 lead:'Kalimat pembuka bahasan.',
 pts:['Poin pertama.','Poin kedua.','Poin ketiga.'],
 fig:{t:'flow',items:[['Langkah 1','keterangan'],['Langkah 2','keterangan'],['Langkah 3','keterangan']]},
 key:'Satu kalimat yang harus diingat.'}
],

concept:[
["Teks pertanyaan…",
 ["JAWABAN BENAR","Pengecoh 1","Pengecoh 2","Pengecoh 3"],
 ["Langkah pembahasan 1.","Langkah pembahasan 2.","Langkah pembahasan 3."]]
],

cls:[
{stem:'Kasus berikut paling tepat digolongkan sebagai apa? {x}',
 labels:['Label A','Label B','Label C'],
 note:'Penjelasan singkat perbedaan label.',
 items:[
  ['Teks kasus 1.',0,'Alasan mengapa label A.'],
  ['Teks kasus 2.',1,'Alasan mengapa label B.']
 ]}
],

gen:[
// Contoh generator: r adalah pengacak; H berisi helper (H.ri, H.rs, H.pk, H.n, H.rp, H.pc)
r=>{
  const a=H.rs(r,100,500,50), b=H.pk(r,[5,10,15])/100, hasil=a*(1+b);
  const f=x=>'Rp'+H.n(x,1)+' miliar';
  return [`Contoh: nilai awal Rp${H.n(a,0)} miliar naik ${H.n(b*100,0)}%. Nilai akhirnya adalah…`,
    [f(hasil),f(a*b),f(a),f(a*(1+2*b))],
    [`Nilai akhir = nilai awal × (1 + kenaikan).`,`Rp${H.n(a,0)} × ${H.n(1+b,2)} = ${f(hasil)}.`]];
}
]
});
