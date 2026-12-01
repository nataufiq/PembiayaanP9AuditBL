/* =========================================================
   PERTEMUAN 1 — Perencanaan Pembangunan dan Penganggaran
   Sumber materi: TM1 Week 1. Perencanaan Pembangunan.pptx
   (Pembiayaan Infrastruktur, 2022)
   ---------------------------------------------------------
   Struktur (sama untuk setiap pertemuan):
   - materi  : ringkasan per bahasan {h, lead, pts[], fig, key}
               fig.t = flow | cols | stack | hub | quad | eq
   - concept : soal konseptual [pertanyaan, [BENAR, pengecoh1..3], [langkah pembahasan]]
   - cls     : analisis kasus {stem, labels[], note, items:[[kasus, indeksLabelBenar, alasan]]}
   - gen     : generator soal hitungan r => [pertanyaan, [BENAR, pengecoh1..3], [langkah]]
   Jawaban benar selalu ditulis di posisi pertama; aplikasi mengacaknya.
   ========================================================= */
PP.register({
id:'tm01', no:1,
judul:'Perencanaan Pembangunan dan Penganggaran',
singkat:'Perencanaan & Penganggaran',
desc:'Urgensi perencanaan, kerangka dan model dasar, keterkaitan perencanaan–penganggaran, fungsi pemerintah, KPJM dalam UU 17/2003.',
sumber:'TM1 Week 1 · Perencanaan Pembangunan',
color:'#1c5fb0', icon:'map',
komposisi:{konsep:10, kasus:5, hitung:5},

/* ---------------------------------------------------------
   MATERI INTI (tautan) — tampil sebagai daftar link di setiap
   bahasan Ringkasan Materi. Biarkan kosong [] bila belum ada.
   · url  : file di repositori (mis. 'materi/tm01/slide.pdf') atau
            alamat web lengkap (Google Drive, YouTube, dll.)
   · judul: teks link   · ket: keterangan singkat (opsional)
   --------------------------------------------------------- */
tautan:[
  // {judul:'Slide TM1: Perencanaan Pembangunan', url:'materi/tm01/TM1_Perencanaan_Pembangunan.pdf', ket:'Bahan tayang dosen'},
  // {judul:'Rekaman kelas', url:'https://drive.google.com/...', ket:'Google Drive'},
],

/* ---------------------------------------------------------
   RINGKASAN MATERI
   --------------------------------------------------------- */
materi:[
{h:'Apa itu perencanaan pembangunan',
 lead:'Todaro (1971) mendefinisikan perencanaan sebagai upaya sadar organisasi pusat untuk memengaruhi, mengarahkan, bahkan mengendalikan perubahan variabel ekonomi utama demi tujuan yang ditetapkan sebelumnya.',
 pts:['Pelakunya organisasi pusat (pemerintah) dan dilakukan secara sadar, bukan kebetulan.','Intensitasnya bertingkat: memengaruhi, mengarahkan, hingga mengendalikan.','Sasarannya variabel ekonomi utama: PDB, konsumsi, investasi, tabungan.','Berlaku untuk negara atau wilayah tertentu, dalam jangka waktu tertentu, menuju tujuan yang sudah ditetapkan.'],
 fig:{t:'flow',items:[['Organisasi pusat','Upaya sadar'],['Memengaruhi · mengarahkan · mengendalikan',''],['Variabel ekonomi utama','PDB, konsumsi, investasi, tabungan'],['Tujuan yang ditetapkan','Dalam jangka waktu tertentu']]},
 key:'Rencana tanpa sasaran variabel ekonomi dan tenggat waktu belum memenuhi definisi perencanaan.'},
{h:'Mitos: mengapa perencanaan dianggap penting',
 lead:'Pascaperang dunia kedua, negara kaya meyakinkan negara berkembang bahwa perencanaan nasional menyeluruh diperlukan untuk mengejar ketertinggalan pertumbuhan.',
 pts:['Kegagalan pasar: struktur dan operasi pasar tidak sempurna.','Mobilisasi dan alokasi sumber daya: sumber daya yang langka harus dipakai seproduktif mungkin.','Dampak sikap atau psikologis: rencana mengurangi risiko fragmentasi dan menyediakan insentif.','Bantuan luar negeri: dana lebih mudah diakses bila ada rencana pemanfaatannya.'],
 fig:{t:'hub',c:'Urgensi perencanaan',items:['Kegagalan pasar','Mobilisasi & alokasi sumber daya','Dampak sikap/psikologis','Akses bantuan luar negeri']},
 key:'Empat argumen Todaro & Smith (2011): pasar, sumber daya, psikologis, bantuan luar negeri.'},
{h:'Gagal: kekecewaan 1970–1980',
 lead:'Negara berkembang mulai mempertanyakan kecocokan perumusan dan penerapan perencanaan pembangunan nasional.',
 pts:['Gibson (2005): perencanaan bisa menguntungkan perencana dan kliennya, memicu rent-seeking, dan menimbulkan masalah principal–agent.','Penyebab kegagalan: kurangnya dukungan politik serta terbatasnya data dan kapasitas perencanaan pemerintah.','Perencana dinilai mendistorsi anggaran karena terlalu fokus pada investasi dibanding biaya.','Teori ekonomi lalu menekankan peran negara sebagai koordinator upaya dan investasi pembangunan.'],
 fig:{t:'cols',cols:[{h:'Kritik (Gibson, 2005)',items:['Menguntungkan perencana & klien','Rent-seeking','Principal–agent problem']},{h:'Penyebab kegagalan',items:['Dukungan politik lemah','Data & kapasitas terbatas','Fokus investasi, abaikan biaya']}]},
 key:'Kegagalan bersumber dari politik, data, dan kapasitas, bukan semata dari ide perencanaan.'},
{h:'Kemunculan kembali: apakah lebih baik?',
 lead:'Penyusunan rencana kembali menguat seiring tujuan bersama Agenda 2030 (SDGs), dengan paradigma yang berbeda (Chimhowu et al., 2019).',
 pts:['Dokumen perencanaan menjadi bagian proses komunikasi dan negosiasi cita-cita pembangunan kepada masyarakat.','Paradigma rasionalitas kolaboratif atau instrumental menggantikan rasionalitas linier.','Muncul kembali paradigma state-led development planning.','Isu sebenarnya adalah eksekusi: kapasitas menyusun perencanaan biaya dan sumber pembiayaan masih rendah, akses ke pembiayaan pembangunan terbatas.'],
 fig:{t:'flow',items:[['Pascaperang','Perencanaan nasional menyeluruh'],['1970–1980','Kekecewaan'],['Agenda 2030','SDGs memicu rencana baru'],['Tantangan kini','Biaya & sumber pembiayaan']]},
 key:'Kini masalahnya bukan ada atau tidaknya rencana, melainkan biaya dan pembiayaannya.'},
{h:'Kerangka perencanaan (World Bank)',
 lead:'Kerangka perencanaan bertujuan menyeimbangkan visi yang jelas dengan proses yang dinamis.',
 pts:['Framework plan: rencana strategis atau visi jangka panjang, menjelaskan mengapa penting, memuat tujuan menyeluruh, dan data secukupnya untuk mendukung visi, membangun konsensus, serta memotivasi tindakan.','Planning process: inklusif, jelas, objektif; mengatur mekanisme interaksi sektor publik, swasta, dan komunitas; terms of engagement; batas otoritas partisipasi; struktur persetujuan proyek.','Planning regulations: regulasi spesifik yang membingkai proses perencanaan.'],
 fig:{t:'cols',cols:[{h:'Framework plan',items:['Visi jangka panjang','Tujuan menyeluruh','Data secukupnya']},{h:'Planning process',items:['Inklusif & objektif','Terms of engagement','Persetujuan proyek']},{h:'Planning regulations',items:['Aturan spesifik','Membingkai proses']}]},
 key:'Visi memberi arah, proses memberi kelenturan, regulasi memberi kepastian.'},
{h:'Model dasar perencanaan',
 lead:'Model dasar membantu pembuat kebijakan menyusun estimasi kuantitatif atas trade-off dalam kebijakan pembangunan (Chowdury & Kirkpatrick, 1994; Todaro & Smith, 2011).',
 pts:['Model pertumbuhan agregat: variabel makro (tabungan, investasi, stok modal, ekspor, impor, pinjaman luar negeri); praktis untuk ramalan 3–5 tahun, tetapi hanya perkiraan kasar.','Model sektor utama dan multisektor (input-output): menelusuri aliran input dan output antarindustri serta dampak langsung dan tidak langsungnya.','Penilaian proyek dan social cost-benefit analysis (SCBA): menilai kelayakan relatif investasi dana publik atau swasta pada alternatif proyek, dari sudut pandang masyarakat.'],
 fig:{t:'stack',items:[['Pertumbuhan agregat','Seluruh perekonomian, 3–5 tahun'],['Input-output / multisektor','Aliran antarindustri'],['Penilaian proyek & SCBA','Kelayakan proyek tertentu']]},
 key:'Dari makro ke mikro: perekonomian, sektor, lalu proyek.'},
{h:'Dari model ke angka (pengayaan)',
 lead:'Tiga hitungan sederhana yang menerapkan model dasar dan KPJM. Bagian ini pengayaan untuk soal hitungan, bukan kutipan slide.',
 pts:['Model agregat Harrod-Domar: g = s ÷ k. Kebutuhan investasi (s, % PDB) = target pertumbuhan (g) × ICOR (k).','Kesenjangan pembiayaan = kebutuhan investasi − tabungan domestik; selisihnya ditutup keuangan asing atau pembiayaan lain.','SCBA: NPV = −biaya awal + Σ manfaat bersih ÷ (1 + r)ᵗ. Proyek layak bila NPV > 0.','KPJM: prakiraan maju = baseline × (1 + inflasi) × (1 + perubahan volume), diulang setiap tahun.'],
 fig:{t:'eq',parts:['Target g','×','ICOR k','=','Investasi s (% PDB)'],note:'Contoh: g 5% dan ICOR 6 → investasi 30% dari PDB.'},
 key:'Selisih investasi yang dibutuhkan dan tabungan domestik adalah kebutuhan pembiayaan.'},
{h:'Keterkaitan perencanaan dan penganggaran',
 lead:'World Bank (1998): lemahnya keterkaitan antara kebijakan, perencanaan, dan penganggaran akan menghasilkan kinerja yang buruk.',
 pts:['Penganggaran yang baik butuh data terkini, relevan, dan mudah diakses, dengan trade-off biaya dan waktu penyediaannya.','Kelemahan biasanya berawal dari data pengeluaran dan biaya yang tidak tepat waktu dan tidak andal.','Idealnya sistem akuntansi pemerintah terintegrasi dengan perencanaan, penganggaran, manajemen kas dan utang, serta audit.','Informasi non-kas (aset, kewajiban, SDM) penting tetapi jarang tersedia; perlu manajemen informasi yang mengintegrasikan biaya, pengeluaran, output, dan outcome.','Diperlukan kerangka kelembagaan dan insentif yang berimbang: fleksibel dilaksanakan, tetap transparan dan akuntabel.'],
 fig:{t:'hub',c:'Sistem akuntansi pemerintah',items:['Perencanaan','Penganggaran','Manajemen kas & utang','Audit','Aset, kewajiban, SDM']},
 key:'Data biaya yang andal adalah jembatan antara rencana dan anggaran.'},
{h:'Teori: perencanaan dalam ekonomi campuran',
 lead:'Todaro & Smith (2011) menyebut dua komponen pokok perencanaan pembangunan dalam sistem ekonomi campuran.',
 pts:['Pertama: pemerintah memakai tabungan domestik dan keuangan asing untuk proyek investasi publik pada infrastruktur ekonomi yang bermanfaat jangka panjang.','Kedua: kebijakan ekonomi (pajak, tarif, kuota, upah, tingkat bunga) untuk merangsang, mengarahkan, bahkan mengendalikan sektor swasta.','Tujuannya harmonisasi sektor publik (tujuan sosial) dan swasta (operator).','Teori keuangan publik: tujuan sistem ekonomi adalah kesejahteraan individu atau rumah tangga; peran pemerintah terbagi tiga cabang (Musgrave & Peacock, 1967).'],
 fig:{t:'cols',cols:[{h:'Alokasi',items:['Efisiensi','Mengoreksi kegagalan pasar']},{h:'Distribusi',items:['Keadilan','Redistribusi melalui APBN']},{h:'Stabilisasi',items:['Stabilitas makro','Bunga, inflasi, lapangan kerja']}]},
 key:'Alokasi untuk efisiensi, distribusi untuk keadilan, stabilisasi untuk kestabilan makro.'},
{h:'Konteks Indonesia: UU 17/2003 dan KPJM',
 lead:'UU 17/2003 tentang Keuangan Negara menerapkan tiga pendekatan agar perencanaan dan penganggaran makin terkait.',
 pts:['Kerangka pengeluaran jangka menengah (KPJM/MTEF), penganggaran terpadu (unified budget), dan penganggaran berbasis kinerja.','Tantangannya mengelola tarikan antara kebutuhan dan ketersediaan sumber daya.','KPJM memperpanjang kerangka anggaran dari 1 menjadi 3–4 tahun, memproyeksikan biaya masa datang atas perubahan program dan kebijakan, dan memungkinkan restrukturisasi anggaran (Sherwood, 2015; Schick, 2012).','Kerangka tahunan pada hakikatnya tidak cukup untuk menghasilkan perubahan yang signifikan.'],
 fig:{t:'flow',items:[['Anggaran 1 tahun','Horizon pendek'],['KPJM 3–4 tahun','Prakiraan maju'],['Restrukturisasi','Fokus inisiatif kebijakan']]},
 key:'KPJM memperpanjang horizon keputusan melampaui kalender anggaran tahunan.'},
{h:'MTBF: manfaat, hambatan, prasyarat',
 lead:'Sebanyak 132 negara (dua pertiga dunia) telah menerapkan MTBF dengan tingkat keberhasilan berbeda (World Bank, 2008).',
 pts:['Manfaat (Endel, 2017): disiplin fiskal, menghindari overspending dan underspending, mengelola proyek investasi, menyesuaikan prioritas strategis, meramalkan biaya.','Hambatan (Schiavo-Campo, 2009): rasa kepemilikan rendah, masalah dasar anggaran, kapasitas SDM rendah.','Faktor kritis (le Houerou & Taliercio, 2002): MTBF tidak dapat memperbaiki manajemen keuangan publik di negara yang masih lemah pada aspek dasar manajemen anggaran.'],
 fig:{t:'cols',cols:[{h:'Manfaat (+)',items:['Disiplin fiskal','Cegah over/underspending','Ramalan biaya']},{h:'Hambatan (−)',items:['Kepemilikan rendah','Masalah dasar anggaran','Kapasitas SDM']},{h:'Prasyarat (!)',items:['Dasar manajemen anggaran kuat']}]},
 key:'MTBF memperkuat sistem yang sehat, tetapi tidak menyembuhkan dasar yang lemah.'},
{h:'Kesimpulan',
 lead:'Dokumen perencanaan bukan lagi tujuan pembangunan itu sendiri, melainkan bagian dari proses komunikasi dan negosiasi cita-cita pembangunan.',
 pts:['Perencanaan memberi kerangka kebijakan menyeluruh untuk mempercepat pertumbuhan, mengentaskan kemiskinan, dan mencapai sasaran pembangunan manusia.','Perencanaan dan penganggaran harus sinkron; tanpa itu kendala sumber daya dan prioritas tidak terlihat.','Akibatnya muncul mismatch antara janji pemerintah dan kapasitas sesungguhnya.','Anggaran tahunan lalu hanya menjaga keadaan tetap bertahan, bukan mengalokasikan sumber daya berdasarkan pilihan kebijakan yang jelas.'],
 fig:{t:'flow',items:[['Rencana','Komunikasi & negosiasi'],['Sinkron dengan anggaran','Kendala terlihat'],['Alokasi berbasis pilihan','Tujuan strategis tercapai']]},
 key:'Rencana yang tidak tersambung ke anggaran berujung pada janji yang tidak terbiayai.'}
],

/* ---------------------------------------------------------
   SOAL KONSEPTUAL
   --------------------------------------------------------- */
concept:[
["Sebuah kementerian menyebut dokumennya “rencana pembangunan”, padahal isinya hanya daftar kegiatan rapat tanpa target dan tenggat. Menurut definisi Todaro (1971), mengapa dokumen ini belum dapat disebut perencanaan?",
["Perencanaan menuntut upaya sadar memengaruhi atau mengarahkan variabel ekonomi utama menuju tujuan yang ditetapkan dalam jangka waktu tertentu","Perencanaan hanya sah bila disusun oleh lembaga internasional","Perencanaan harus mengendalikan seluruh harga barang secara langsung","Perencanaan cukup berupa daftar kegiatan asalkan disahkan menteri"],
["Todaro (1971): perencanaan adalah upaya sadar organisasi pusat untuk memengaruhi, mengarahkan, atau mengendalikan perubahan variabel ekonomi utama.","Unsur kuncinya: sasaran variabel ekonomi (PDB, konsumsi, investasi, tabungan), tujuan yang ditetapkan, dan jangka waktu.","Daftar rapat tanpa target dan tenggat tidak memuat unsur-unsur itu; pengendalian harga hanyalah salah satu intensitas, bukan syarat."]],
["Dalam definisi Todaro (1971), frasa “memengaruhi, mengarahkan, dan dalam beberapa kasus bahkan mengendalikan” paling tepat dimaknai sebagai…",
["Tingkat intervensi pemerintah yang bertingkat, dari ringan hingga kuat, sesuai kebutuhan","Tiga tahap wajib yang harus dilalui berurutan setiap tahun","Tiga lembaga berbeda yang menyusun rencana","Pengendalian penuh selalu menjadi tujuan akhir perencanaan"],
["Definisi menyebut kata kerja dengan intensitas berbeda.","Pemerintah dapat sekadar memengaruhi (insentif), mengarahkan (kebijakan), atau mengendalikan (kasus tertentu).","Frasa “dalam beberapa kasus” menunjukkan pengendalian bukan tujuan umum."]],
["Mengapa adanya rencana pembangunan nasional dipandang memudahkan negara berkembang mengakses bantuan luar negeri (Todaro & Smith, 2011)?",
["Donor lebih bersedia menyalurkan dana bila ada rencana pemanfaatan dana yang jelas","Rencana nasional menghapus kewajiban membayar kembali pinjaman","Bantuan luar negeri hanya boleh dipakai untuk belanja rutin","Donor mensyaratkan seluruh perencanaan diserahkan kepada swasta"],
["Salah satu argumen urgensi perencanaan adalah akses bantuan luar negeri.","Pemberi bantuan menilai apakah dana akan dipakai untuk tujuan yang jelas; rencana menyediakan dasar penilaian itu.","Rencana tidak menghapus kewajiban pinjaman dan tidak membatasi bantuan hanya untuk belanja rutin."]],
["Argumen “dampak sikap atau psikologis” dalam urgensi perencanaan paling tepat dijelaskan sebagai…",
["Rencana nasional menyatukan arah dan menyediakan insentif sehingga mengurangi risiko fragmentasi upaya pembangunan","Rencana membuat masyarakat tidak perlu bekerja karena semua diatur pemerintah","Rencana menurunkan inflasi secara otomatis","Rencana menghilangkan seluruh kegagalan pasar"],
["Materi menyebut dampak sikap/psikologis berkaitan dengan risiko fragmentasi dan penyediaan insentif.","Rencana yang dikomunikasikan memberi arah bersama sehingga pelaku tidak bergerak sendiri-sendiri.","Inflasi dan kegagalan pasar adalah isu berbeda; rencana juga tidak menggantikan kerja masyarakat."]],
["Menurut materi, penyebab paling mendasar kegagalan perencanaan nasional pada 1970–1980 adalah…",
["Kurangnya dukungan politik serta terbatasnya data dan kapasitas perencanaan di pihak pemerintah","Data yang terlalu melimpah sehingga perencana kebingungan","Pasar yang bekerja sempurna sehingga rencana tidak lagi dibutuhkan","Larangan internasional atas penyusunan rencana nasional"],
["Materi menegaskan kegagalan disebabkan kurangnya dukungan politik dan terbatasnya data serta kapasitas.","Masalahnya justru kekurangan data, bukan kelebihan.","Tidak ada larangan internasional; pasar pun tidak sempurna (itu salah satu alasan perencanaan)."]],
["Konsultan perencana merekomendasikan proyek besar yang menguntungkan kliennya, meski manfaat sosialnya rendah. Kritik Gibson (2005) yang paling relevan adalah…",
["Perencanaan dapat menguntungkan perencana dan kliennya serta membuka perilaku rent-seeking","Ini contoh kegagalan pasar yang harus dikoreksi dengan perencanaan","Ini contoh fungsi distribusi pemerintah","Perencanaan selalu menghasilkan alokasi paling efisien"],
["Gibson (2005) mengkritik bahwa perencanaan bisa menguntungkan perencana dan kliennya.","Rent-seeking adalah upaya memperoleh keuntungan dari pengaruh atas keputusan alokasi, bukan dari penciptaan nilai.","Kasus ini adalah kegagalan pemerintah/perencana, bukan kegagalan pasar atau fungsi distribusi."]],
["Dalam kritik principal–agent atas perencanaan (Gibson, 2005), pihak yang berperan sebagai principal dan agent adalah…",
["Masyarakat melalui pemerintah sebagai principal; perencana sebagai agent yang kepentingannya dapat menyimpang","Perencana sebagai principal; masyarakat sebagai agent","Donor sebagai agent; pemerintah sebagai principal dengan kepentingan yang selalu sama","Tidak ada hubungan keagenan karena perencana bekerja sukarela"],
["Principal memberi amanah, agent menjalankannya.","Masyarakat (diwakili pemerintah) mengamanahkan penyusunan rencana kepada perencana.","Masalah muncul karena informasi asimetris dan kepentingan agent yang bisa berbeda dari principal."]],
["Kritik bahwa perencana “mendistorsi anggaran pemerintah” paling tepat dicontohkan oleh…",
["Rencana menumpuk proyek investasi baru tanpa memperhitungkan biaya operasi dan pemeliharaan sesudahnya","Penganggaran yang memasukkan biaya pemeliharaan jangka panjang","Penerapan KPJM tiga tahun dengan prakiraan maju","Pemangkasan proyek yang tidak layak berdasarkan SCBA"],
["Materi menyebut perencana dinilai terlalu fokus pada investasi dibandingkan biaya.","Proyek baru menimbulkan biaya berulang (operasi, pemeliharaan) yang membebani anggaran tahun berikutnya.","Opsi lain justru praktik yang memperbaiki keterkaitan rencana dan anggaran."]],
["Menurut Chimhowu et al. (2019), faktor yang mendorong kembalinya penyusunan rencana pembangunan adalah…",
["Munculnya tujuan bersama Agenda 2030 (SDGs)","Keberhasilan mutlak perencanaan terpusat pada 1970-an","Penghapusan peran negara dalam pembangunan","Runtuhnya seluruh lembaga keuangan internasional"],
["Materi: producing plans has gained momentum with the emerging common goals of the 2030 agenda.","SDGs memberi sasaran bersama yang perlu diterjemahkan ke rencana nasional.","Era 1970-an justru periode kekecewaan; peran negara malah menguat (state-led)."]],
["Pada era baru, dokumen perencanaan dipandang sebagai bagian dari proses komunikasi dan negosiasi dengan masyarakat. Paradigma ini disebut…",
["Rasionalitas kolaboratif atau instrumental, berbeda dari rasionalitas linier","Rasionalitas linier: rencana disusun pusat lalu dijalankan tanpa umpan balik","Laissez-faire murni tanpa rencana","Perencanaan komando terpusat"],
["Chimhowu et al. (2019) membandingkan collaborative/instrumental rationality dengan linear rationality.","Rasionalitas linier menganggap rencana mengalir satu arah dari perencana ke pelaksana.","Paradigma baru menekankan dialog dan negosiasi cita-cita pembangunan."]],
["Chimhowu et al. (2019) menilai isu utama perencanaan masa kini bukan lagi ada atau tidaknya dokumen rencana. Isu sebenarnya adalah…",
["Eksekusi: rendahnya kapasitas menyusun perencanaan biaya dan sumber pembiayaan serta terbatasnya akses ke pembiayaan pembangunan","Jumlah halaman dokumen rencana yang terlalu sedikit","Tidak adanya tujuan pembangunan global bersama","Partisipasi publik yang terlalu luas"],
["Materi: isu sebenarnya adalah cara mengeksekusi perencanaan pembangunan.","Hambatannya kapasitas costing, sumber pembiayaan, dan akses pembiayaan.","Inilah yang menghubungkan perencanaan dengan mata kuliah Pembiayaan Pemerintah."]],
["Sebuah pemerintah daerah memiliki RPJMD yang ambisius, tetapi tidak memuat perkiraan biaya maupun sumber pembiayaannya. Risiko terbesar menurut pandangan Chimhowu et al. (2019) adalah…",
["Rencana sulit dieksekusi karena target tidak terhubung dengan biaya dan sumber pembiayaannya","Rencana pasti berhasil karena visinya jelas","Rencana melanggar prinsip rasionalitas kolaboratif","Rencana otomatis memperoleh bantuan luar negeri"],
["Visi yang jelas belum cukup; eksekusi bergantung pada perhitungan biaya dan sumber dana.","Tanpa costing, tidak terlihat kesenjangan antara kebutuhan dan ketersediaan.","Bantuan luar negeri justru mensyaratkan rencana pemanfaatan dana yang jelas."]],
["Kerangka perencanaan World Bank bertujuan “to balance clear vision and dynamic process”. Makna yang paling tepat adalah…",
["Rencana memiliki visi jangka panjang yang jelas, sementara prosesnya tetap lentur dan dapat menyesuaikan diri melalui partisipasi","Visi harus diubah setiap tahun mengikuti anggaran","Proses harus dibekukan agar visi tidak berubah","Regulasi saja sudah cukup tanpa visi"],
["Framework plan menyediakan visi; planning process menyediakan dinamika.","Keseimbangan berarti arah tetap, tetapi cara mencapainya dapat disesuaikan.","Visi yang berubah tiap tahun kehilangan fungsi arah; proses yang beku kehilangan kelenturan."]],
["Framework plan memuat data “hanya secukupnya untuk mendukung visi, membangun konsensus, dan memotivasi tindakan”. Implikasinya bagi penyusun rencana adalah…",
["Tidak perlu memuat seluruh data teknis; yang dimuat adalah data relevan yang menguatkan visi dan konsensus","Wajib memuat seluruh data teknis setiap proyek secara rinci","Data tidak diperlukan sama sekali dalam dokumen visi","Data hanya boleh berasal dari sektor swasta"],
["Framework plan bersifat strategis dan jangka panjang.","Rincian teknis menjadi bagian dokumen turunan; data di framework plan berfungsi meyakinkan dan menyatukan.","Data tetap diperlukan, tetapi selektif."]],
["Mengapa batas otoritas mekanisme partisipasi perlu didefinisikan dengan cermat dalam planning process?",
["Agar jelas sejauh mana masukan publik, swasta, dan komunitas mengikat keputusan, sehingga partisipasi tidak menjadi formalitas atau malah menghambat persetujuan proyek","Agar masyarakat tidak dapat memberi masukan apa pun","Agar seluruh keputusan diserahkan kepada komunitas","Agar proses perencanaan tidak memerlukan regulasi"],
["Materi: the level of authority of the participation mechanisms must be carefully defined.","Tanpa batas yang jelas, partisipasi bisa simbolik atau justru menimbulkan kebuntuan.","Struktur persetujuan proyek yang jelas tetap diperlukan."]],
["Model dasar perencanaan (Chowdury & Kirkpatrick, 1994; Todaro & Smith, 2011) terutama berguna karena…",
["Memungkinkan pembuat kebijakan menyusun estimasi kuantitatif atas trade-off kebijakan pembangunan","Menghilangkan kebutuhan pertimbangan politik","Menjamin ramalan ekonomi yang pasti benar","Hanya dipakai untuk menyusun laporan keuangan pemerintah"],
["Materi: allow policy makers to form quantitative estimates of various trade-offs.","Model menyederhanakan realitas; hasilnya alat bantu keputusan, bukan kepastian.","Pertimbangan politik tetap diperlukan dalam memilih trade-off."]],
["Model pertumbuhan agregat praktis untuk meramal output 3–5 tahun. Keterbatasan utamanya adalah…",
["Hanya memberi perkiraan awal yang kasar tentang arah perekonomian, belum merinci sektor atau proyek","Tidak memuat variabel tabungan dan investasi","Hanya dapat dipakai untuk satu industri","Selalu menghasilkan rencana yang konsisten antarsektor"],
["Model agregat memakai sekumpulan variabel makro: tabungan, investasi, stok modal, ekspor, impor, pinjaman luar negeri.","Materi menyebut model ini hanya memberi perkiraan awal yang kasar.","Konsistensi antarsektor adalah keunggulan model input-output."]],
["Pemerintah berencana menaikkan permintaan semen untuk pembangunan bendungan. Keunggulan model input-output untuk menilai rencana ini adalah…",
["Dapat menelusuri dampak langsung dan tidak langsung terhadap output, lapangan kerja, dan impor seluruh industri lain","Langsung menghitung NPV bendungan","Hanya melihat pertumbuhan PDB agregat","Menilai kepuasan masyarakat terhadap bendungan"],
["Model input-output menelusuri aliran pembelian (input) dan penjualan (output) antarindustri.","Kenaikan permintaan semen memicu permintaan energi, transportasi, dan bahan baku industri lain.","NPV proyek adalah ranah penilaian proyek/SCBA, bukan input-output."]],
["Untuk proyek publik, mengapa dipakai social cost-benefit analysis (SCBA), bukan sekadar kelayakan finansial?",
["Nilai proyek publik ditentukan oleh manfaat dan biaya bagi masyarakat secara keseluruhan, termasuk yang tidak tercermin dalam arus kas penerimaan","Karena proyek publik tidak memiliki biaya","Karena SCBA tidak memerlukan tingkat diskonto","Karena kelayakan finansial selalu lebih tinggi dari SCBA"],
["Materi: untuk proyek dengan pengeluaran publik, penting dilakukan analisis manfaat dan biaya bagi masyarakat secara keseluruhan.","Manfaat seperti waktu tempuh yang lebih singkat atau kesehatan tidak selalu menjadi penerimaan proyek.","SCBA tetap memakai diskonto dan memperhitungkan biaya."]],
["Kementerian A menetapkan prioritas nasional baru, tetapi alokasi anggarannya tetap mengikuti pola tahun lalu. Konsekuensi yang diprediksi World Bank (1998) adalah…",
["Kinerja yang buruk karena kebijakan dan rencana tidak tercermin dalam alokasi sumber daya","Kinerja otomatis membaik karena prioritas sudah ditetapkan","Defisit anggaran pasti hilang","Tidak ada konsekuensi karena anggaran bersifat tahunan"],
["World Bank (1998): lemahnya keterkaitan kebijakan, perencanaan, dan penganggaran menghasilkan kinerja buruk.","Prioritas yang tidak didanai tidak akan terlaksana.","Kesimpulan materi juga menyebut mismatch antara janji dan kapasitas."]],
["Menurut materi, kelemahan penganggaran biasanya bermula dari…",
["Data pengeluaran dan biaya yang tidak tepat waktu dan tidak dapat diandalkan","Terlalu banyaknya pegawai di unit anggaran","Penerapan penganggaran berbasis kinerja","Keberadaan sistem audit"],
["Materi menyebut kelemahan dimulai dari data pengeluaran dan biaya yang tidak tepat waktu dan tidak andal.","Data itu penting untuk keputusan dan pengendalian pengeluaran yang efektif.","Penganggaran berbasis kinerja dan audit justru bagian dari sistem yang baik."]],
["Secara ideal, sistem akuntansi pemerintah seharusnya terintegrasi dengan…",
["Perencanaan, penganggaran, manajemen kas dan utang, serta sistem audit","Hanya pelaporan keuangan akhir tahun","Sistem penggajian perusahaan swasta","Hanya modul penerimaan pajak"],
["Materi: sistem akuntansi seharusnya terintegrasi dengan perencanaan, penganggaran, manajemen kas dan utang, serta audit.","Integrasi membuat data biaya tersedia sejak perencanaan hingga pemeriksaan.","Di banyak negara sistem akuntansi belum dimanfaatkan optimal untuk fungsi itu."]],
["Pemerintah daerah membangun gedung puskesmas baru tanpa mengetahui bahwa gedung lama masih layak dan baru direnovasi. Kelemahan informasi yang paling tergambar adalah…",
["Tidak tersedianya informasi sumber daya non-kas seperti aset","Kelebihan informasi tentang kas","Penerapan KPJM yang terlalu panjang","Kegagalan fungsi distribusi"],
["Materi: informasi sumber daya non-kas (aset, kewajiban, SDM) penting tetapi jarang tersedia secara ideal.","Tanpa data aset, keputusan investasi bisa duplikatif.","Ini masalah informasi untuk perencanaan, bukan fungsi distribusi."]],
["Manajemen informasi yang perlu dikembangkan menurut materi adalah yang mengintegrasikan…",
["Biaya, pengeluaran, keluaran (output), dan hasil (outcome)","Hanya realisasi pengeluaran kas","Hanya target outcome tanpa biaya","Jumlah dokumen perencanaan yang diterbitkan"],
["Materi: manajemen informasi perlu mengintegrasikan biaya, pengeluaran, output, dan outcome.","Integrasi ini memungkinkan penilaian berapa biaya untuk menghasilkan suatu hasil.","Data pengeluaran saja tidak menunjukkan kinerja."]],
["Kerangka pengaturan kelembagaan dan insentif yang “berimbang” menurut materi berarti…",
["Cukup fleksibel untuk dilaksanakan, tetapi tetap mengusung transparansi dan akuntabilitas","Sekaku mungkin agar tidak ada diskresi","Sebebas mungkin tanpa pertanggungjawaban","Hanya berisi insentif finansial bagi pegawai"],
["Materi menekankan keseimbangan antara fleksibilitas pelaksanaan dan transparansi-akuntabilitas.","Aturan terlalu kaku sulit dijalankan; terlalu longgar membuka penyimpangan.","Insentif hanyalah salah satu unsur kerangka kelembagaan."]],
["Dalam sistem ekonomi campuran, dua komponen pokok perencanaan pembangunan (Todaro & Smith, 2011) adalah…",
["Investasi publik yang dibiayai tabungan domestik dan keuangan asing, serta kebijakan ekonomi untuk mengarahkan sektor swasta","Nasionalisasi seluruh perusahaan dan penghapusan pasar","Penyerahan seluruh investasi kepada swasta tanpa kebijakan","Penerbitan uang baru dan pengendalian seluruh harga"],
["Komponen pertama: pemerintah memobilisasi tabungan domestik dan keuangan asing untuk proyek investasi publik.","Komponen kedua: kebijakan pajak, tarif, kuota, upah, dan tingkat bunga untuk merangsang dan mengarahkan swasta.","Ekonomi campuran tidak menghapus pasar maupun menyerahkannya sepenuhnya kepada swasta."]],
["Pemerintah menerbitkan Surat Berharga Negara dan menarik pinjaman luar negeri untuk membangun pelabuhan. Dalam kerangka Todaro & Smith (2011), tindakan ini termasuk komponen…",
["Penggunaan tabungan domestik dan keuangan asing untuk investasi publik pada infrastruktur ekonomi jangka panjang","Kebijakan kuota untuk mengendalikan sektor swasta","Fungsi stabilisasi moneter","Redistribusi kekayaan secara langsung"],
["SBN menghimpun tabungan domestik; pinjaman luar negeri adalah keuangan asing.","Dana dipakai untuk economic infrastructure yang manfaatnya jangka panjang.","Inilah titik temu perencanaan dengan pembiayaan pemerintah."]],
["Pemerintah memberi insentif pajak dan mengatur tarif agar badan usaha swasta mau menjadi operator jalan tol. Tujuan akhir komponen kebijakan ini menurut Todaro & Smith (2011) adalah…",
["Harmonisasi tujuan sosial sektor publik dengan peran sektor swasta sebagai operator","Menggantikan seluruh peran swasta dengan BUMN","Menaikkan penerimaan pajak setinggi-tingginya","Menghapus regulasi tarif jalan tol"],
["Komponen kedua perencanaan memakai instrumen kebijakan untuk merangsang dan mengarahkan swasta.","Materi: tujuannya harmonisasi antara sektor publik (tujuan sosial) dan swasta (operator).","Insentif pajak justru mengurangi penerimaan jangka pendek demi tujuan sosial."]],
["Teori keuangan publik mendasarkan peran pemerintah pada gagasan bahwa tujuan sistem ekonomi adalah…",
["Meningkatkan kesejahteraan individu atau rumah tangga","Memaksimalkan ukuran birokrasi","Menyeimbangkan anggaran setiap tahun apa pun kondisinya","Memaksimalkan laba BUMN"],
["Materi: tujuan sistem ekonomi dan peran pemerintah adalah meningkatkan kesejahteraan individu atau rumah tangga.","Dari tujuan itu diturunkan tiga cabang: alokasi, distribusi, stabilisasi.","Anggaran berimbang dan laba BUMN adalah instrumen atau sasaran antara, bukan tujuan dasar."]],
["Menurut materi, pemerintah mengambil peran alokasi ketika…",
["Terjadi kegagalan pasar dan mekanisme pasar tidak bekerja","Inflasi melebihi target","Ketimpangan pendapatan meningkat","Anggaran sedang surplus"],
["Fungsi alokasi mengoreksi sumber inefisiensi dalam sistem ekonomi.","Materi: peran alokasi diambil ketika terjadi kegagalan pasar.","Inflasi terkait stabilisasi; ketimpangan terkait distribusi."]],
["UU 17/2003 tentang Keuangan Negara memperkenalkan tiga pendekatan penganggaran, yaitu…",
["Kerangka pengeluaran jangka menengah, penganggaran terpadu, dan penganggaran berbasis kinerja","Line-item, incremental, dan zero-based budgeting","Anggaran berimbang, dinamis, dan defisit","Basis kas, akrual, dan kas menuju akrual"],
["Materi: MTEF/KPJM, unified budget, dan performance budget.","Ketiganya diarahkan untuk memperkuat keterkaitan perencanaan dan penganggaran.","Opsi lain adalah jenis anggaran atau basis akuntansi, bukan pendekatan dalam UU 17/2003."]],
["Mengapa kerangka anggaran tahunan dinilai tidak cukup sehingga diperlukan KPJM?",
["Perubahan program dan kebijakan yang signifikan butuh horizon lebih dari setahun; KPJM memperpanjangnya menjadi 3–4 tahun dan memproyeksikan biaya masa datang","Karena anggaran tahunan dilarang undang-undang","Karena KPJM menghapus kebutuhan anggaran tahunan","Karena KPJM hanya mencatat realisasi tahun lalu"],
["Materi: kerangka tahunan pada hakikatnya tidak cukup untuk menghasilkan perubahan signifikan.","KPJM memperpanjang horizon keputusan melampaui kalender anggaran tahunan.","Anggaran tahunan tetap ada; KPJM menambahkan prakiraan maju."]],
["“Tantangannya adalah secara efektif mengelola tarikan antara kebutuhan dan ketersediaan.” Dalam konteks KPJM, “ketersediaan” paling tepat merujuk pada…",
["Sumber daya atau ruang fiskal yang tersedia dalam kerangka waktu KPJM","Jumlah usulan program dari kementerian","Ketersediaan pegawai perencana","Ketersediaan dokumen RPJMN"],
["Kebutuhan adalah tuntutan program dan kebijakan.","Ketersediaan adalah sumber daya yang dapat dibiayai pada periode KPJM.","KPJM memungkinkan pemerintah bertindak berdasarkan sumber daya yang tersedia."]],
["Satuan kerja sering menumpuk realisasi belanja di akhir tahun, sementara proyek multitahun kekurangan dana di tahun kedua. Manfaat MTBF yang paling relevan (Endel, 2017) adalah…",
["Menghindari overspending dan underspending serta mengelola proyek investasi melalui peramalan biaya","Menghapus kewajiban pelaporan realisasi","Menaikkan pagu anggaran setiap tahun","Mengganti audit dengan perencanaan"],
["Endel (2017) mencatat manfaat MTBF: disiplin fiskal, menghindari over/underspending, mengelola proyek investasi, meramalkan biaya.","Prakiraan maju membuat kebutuhan tahun kedua proyek sudah terlihat sejak awal.","MTBF tidak menghapus pelaporan atau audit."]],
["Kementerian menerapkan MTBF hanya karena diwajibkan, tanpa keterlibatan unit teknis, dan pegawainya belum mampu menyusun prakiraan maju. Hambatan menurut Schiavo-Campo (2009) yang tergambar adalah…",
["Rasa kepemilikan yang rendah dan rendahnya kapasitas SDM","Disiplin fiskal yang terlalu tinggi","Peramalan biaya yang terlalu akurat","Terlalu banyaknya prioritas strategis"],
["Schiavo-Campo (2009): hambatan MTBF meliputi kepemilikan rendah, masalah dasar anggaran, kapasitas SDM rendah.","Penerapan karena kewajiban tanpa keterlibatan mencerminkan kepemilikan rendah.","Ketidakmampuan menyusun prakiraan maju mencerminkan kapasitas SDM."]],
["Negara X belum memiliki pencatatan belanja yang andal dan anggaran tahunannya sering direvisi besar, tetapi ingin langsung menerapkan MTBF. Menurut le Houerou & Taliercio (2002), sikap yang tepat adalah…",
["Membenahi aspek dasar manajemen anggaran terlebih dahulu, karena MTBF tidak akan memperbaiki PFM yang masih lemah di aspek dasar","Menerapkan MTBF segera karena MTBF akan memperbaiki semua kelemahan","Menghapus anggaran tahunan dan hanya memakai MTBF","Menunda seluruh penganggaran sampai data sempurna"],
["Faktor kritis keberhasilan: aspek-aspek dasar manajemen anggaran negara bersangkutan.","MTBF dibangun di atas anggaran tahunan yang kredibel; jika dasarnya lemah, prakiraan maju tidak bermakna.","Menunda seluruh penganggaran juga tidak realistis."]],
["Sekitar 132 negara (dua pertiga dunia) telah menerapkan MTBF (World Bank, 2008). Kesimpulan yang paling tepat dari fakta ini adalah…",
["Penerapan yang luas tidak menjamin keberhasilan; tingkat keberhasilannya berbeda antarnegara","MTBF pasti berhasil di semua negara","MTBF hanya diterapkan negara maju","MTBF sudah ditinggalkan karena gagal"],
["Materi menyebut 132 negara menerapkan MTBF dengan tingkat keberhasilan berbeda.","Keberhasilan bergantung pada faktor kritis seperti dasar manajemen anggaran.","Dua pertiga dunia mencakup banyak negara berkembang."]],
["Menurut kesimpulan materi, apa akibat bila kebijakan perencanaan tidak tersambung dengan penganggaran?",
["Muncul mismatch antara janji pemerintah dan kapasitas sesungguhnya, dan anggaran tahunan hanya menjaga keadaan tetap bertahan","Anggaran tahunan otomatis mengikuti prioritas strategis","Pertumbuhan ekonomi pasti meningkat","Kebutuhan pembiayaan hilang"],
["Tanpa sambungan, kendala sumber daya dan prioritas strategis tidak terlihat dalam keputusan.","Akibatnya janji tidak sesuai kapasitas.","Penganggaran berubah menjadi upaya bertahan, bukan alokasi berdasarkan pilihan kebijakan."]]
],

/* ---------------------------------------------------------
   ANALISIS KASUS (klasifikasi)
   --------------------------------------------------------- */
cls:[
{stem:'Menurut tiga cabang peran pemerintah (Musgrave & Peacock, 1967), kebijakan berikut paling tepat digolongkan sebagai fungsi apa? {x}',
 labels:['Alokasi','Distribusi','Stabilisasi'],
 note:'Alokasi mengoreksi inefisiensi/kegagalan pasar, distribusi meredistribusi kekayaan secara lebih merata, stabilisasi menjaga bunga, inflasi, dan lapangan kerja.',
 items:[
  ['Pemerintah membangun jalan desa yang manfaatnya dinikmati semua warga, padahal swasta tidak tertarik membangunnya.',0,'Jalan desa bersifat barang publik; pasar tidak menyediakannya sehingga pemerintah mengoreksi kegagalan pasar.'],
  ['Bantuan sosial tunai bagi keluarga miskin yang dibiayai APBN.',1,'Bantuan tunai memindahkan sumber daya kepada kelompok berpendapatan rendah.'],
  ['Menambah belanja padat karya saat resesi untuk menahan kenaikan pengangguran.',2,'Tujuannya meredam siklus ekonomi dan menjaga lapangan kerja.'],
  ['Mengenakan cukai pada produk yang mencemari lingkungan.',0,'Cukai mengoreksi eksternalitas negatif agar harga mencerminkan biaya sosial.'],
  ['Menerapkan tarif pajak penghasilan orang pribadi yang progresif.',1,'Tarif progresif membebankan porsi lebih besar kepada yang berpenghasilan tinggi.'],
  ['Menahan belanja dan mengurangi defisit ketika inflasi melonjak.',2,'Pengetatan fiskal meredam permintaan agregat untuk menjaga stabilitas harga.'],
  ['Menyubsidi imunisasi karena manfaatnya juga dirasakan orang yang tidak divaksin.',0,'Imunisasi menghasilkan eksternalitas positif yang kurang disediakan pasar.'],
  ['Transfer ke daerah untuk menyamakan kemampuan keuangan daerah kaya dan miskin.',1,'Transfer pemerataan meredistribusi sumber daya antarwilayah.'],
  ['Koordinasi kebijakan fiskal dengan bank sentral untuk menjaga inflasi dan suku bunga.',2,'Bunga dan inflasi adalah sasaran fungsi stabilisasi makroekonomi.'],
  ['Penyediaan pertahanan negara.',0,'Pertahanan adalah barang publik murni yang tidak dapat disediakan pasar secara efisien.'],
  ['Beasiswa pendidikan khusus bagi siswa dari keluarga tidak mampu.',1,'Sasarannya kelompok tertentu berdasarkan kemampuan ekonomi, sehingga bersifat redistributif.'],
  ['Penerimaan pajak yang otomatis turun saat ekonomi melemah sehingga beban rumah tangga berkurang.',2,'Ini automatic stabilizer yang meredam guncangan siklus ekonomi.']
 ]},
{stem:'Kebutuhan analisis perencana berikut paling tepat dijawab dengan model dasar apa? {x}',
 labels:['Model pertumbuhan agregat','Model input-output (multisektor)','Penilaian proyek dan SCBA'],
 note:'Model agregat untuk gambaran makro 3–5 tahun, input-output untuk keterkaitan antarindustri, penilaian proyek/SCBA untuk kelayakan alternatif proyek tertentu.',
 items:[
  ['Memperkirakan laju pertumbuhan PDB lima tahun ke depan dari proyeksi tabungan dan investasi nasional.',0,'Variabelnya makro (tabungan, investasi, output nasional) untuk horizon 3–5 tahun.'],
  ['Mengetahui berapa tambahan impor baja dan tenaga kerja jika produksi galangan kapal digandakan.',1,'Perlu menelusuri kebutuhan input antarindustri serta dampaknya pada impor dan tenaga kerja.'],
  ['Memilih antara membangun bendungan A atau B dengan memperhitungkan manfaat irigasi bagi petani.',2,'Membandingkan kelayakan alternatif proyek dari sudut manfaat dan biaya sosial.'],
  ['Menilai berapa pinjaman luar negeri yang dibutuhkan agar target pertumbuhan nasional tercapai.',0,'Pinjaman luar negeri adalah salah satu variabel makro dalam model agregat.'],
  ['Menghitung dampak berantai kenaikan permintaan sektor pertanian terhadap sektor pupuk dan mesin.',1,'Pertanian memakai input dari manufaktur; dampak berantai ditelusuri lewat tabel input-output.'],
  ['Menentukan apakah jalan tol yang tarifnya rendah tetap layak karena menghemat waktu tempuh masyarakat.',2,'Manfaat penghematan waktu adalah manfaat sosial yang dinilai dalam SCBA.'],
  ['Menyusun rencana produksi yang konsisten antara kebutuhan bahan, tenaga kerja, dan modal setiap sektor.',1,'Secara teoretis model input-output menghasilkan rencana dengan tingkat produksi dan kebutuhan sumber daya yang konsisten.'],
  ['Mendapatkan gambaran awal yang kasar tentang arah perekonomian sebelum menyusun rencana rinci.',0,'Model agregat memberikan perkiraan awal yang kasar mengenai arah perekonomian.'],
  ['Menguji kelayakan relatif investasi dana publik pada rumah sakit daerah dibanding sekolah kejuruan.',2,'Penilaian proyek menganalisis kelayakan relatif alternatif investasi.']
 ]},
{stem:'Dalam kerangka perencanaan World Bank, unsur berikut paling tepat termasuk komponen apa? {x}',
 labels:['Framework plan','Planning process','Planning regulations'],
 note:'Framework plan = visi strategis jangka panjang; planning process = mekanisme interaksi, partisipasi, dan persetujuan; planning regulations = aturan spesifik yang membingkai proses.',
 items:[
  ['Dokumen visi 20 tahun yang menjelaskan mengapa pembangunan kawasan pesisir penting.',0,'Visi jangka panjang dan alasannya adalah isi framework plan.'],
  ['Aturan tentang siapa yang wajib diundang dalam konsultasi publik dan sejauh mana masukannya mengikat.',1,'Ini terms of engagement dan batas otoritas partisipasi dalam planning process.'],
  ['Peraturan daerah tentang tata cara penyusunan dokumen perencanaan.',2,'Regulasi spesifik yang membingkai proses perencanaan.'],
  ['Tujuan menyeluruh pembangunan yang dirumuskan untuk membangun konsensus pemangku kepentingan.',0,'Tujuan menyeluruh dan data pendukung konsensus termasuk framework plan.'],
  ['Struktur yang jelas untuk menyetujui usulan proyek investasi.',1,'Materi: clear structures are necessary for project approvals, bagian planning process.'],
  ['Mekanisme interaksi sektor publik, swasta, dan komunitas dalam penyusunan dan pelaksanaan rencana.',1,'Ini inti planning process yang inklusif, jelas, dan objektif.'],
  ['Ketentuan hukum yang menetapkan jangka waktu dan hierarki dokumen rencana.',2,'Ketentuan hukum spesifik termasuk planning regulations.'],
  ['Data ringkas yang dipilih untuk memotivasi tindakan dan mendukung visi.',0,'Framework plan memuat data secukupnya untuk mendukung visi dan memotivasi aksi.']
 ]},
{stem:'Pernyataan berikut paling tepat mewakili argumen urgensi perencanaan yang mana (Todaro & Smith, 2011)? {x}',
 labels:['Kegagalan pasar','Mobilisasi dan alokasi sumber daya','Dampak sikap atau psikologis','Bantuan luar negeri'],
 note:'Empat argumen: ketidaksempurnaan pasar, penggunaan sumber daya langka seproduktif mungkin, pengurangan fragmentasi dan penyediaan insentif, serta akses dana donor melalui rencana pemanfaatan.',
 items:[
  ['Harga di pasar lokal tidak mencerminkan kelangkaan karena informasi terbatas dan pelaku sedikit.',0,'Ini ketidaksempurnaan struktur dan operasi pasar.'],
  ['Modal yang terbatas harus diarahkan ke sektor dengan imbal hasil sosial tertinggi.',1,'Inti argumen mobilisasi dan alokasi: sumber daya dipakai seproduktif mungkin.'],
  ['Rencana nasional yang dikampanyekan membuat daerah dan swasta bergerak ke arah yang sama.',2,'Rencana mengurangi fragmentasi dan memberi insentif bersama.'],
  ['Lembaga multilateral meminta dokumen rencana sebelum menyetujui pinjaman program.',3,'Bantuan dapat diakses bila ada rencana pemanfaatan dana.'],
  ['Investor swasta enggan membangun pembangkit listrik di daerah terpencil meski dibutuhkan.',0,'Pasar gagal menyediakan investasi yang dibutuhkan masyarakat.'],
  ['Tabungan masyarakat dihimpun lalu disalurkan ke proyek infrastruktur prioritas.',1,'Penghimpunan dan penyaluran sumber daya ke penggunaan produktif.'],
  ['Target pembangunan bersama menumbuhkan rasa memiliki dan motivasi pelaku pembangunan.',2,'Ini aspek sikap atau psikologis dari perencanaan.'],
  ['Donor bilateral bersedia membiayai program sanitasi karena negara penerima punya rencana sektor yang jelas.',3,'Rencana pemanfaatan dana membuka akses bantuan luar negeri.']
 ]}
],

/* ---------------------------------------------------------
   GENERATOR SOAL HITUNGAN (angka berbeda tiap paket)
   --------------------------------------------------------- */
gen:[
// 1. Harrod-Domar: kebutuhan investasi
r=>{
  const g=H.pk(r,[4.5,5,5.5,6,6.5,7]), k=H.pk(r,[4,4.5,5,5.5,6,6.5]), s=g*k;
  const f=x=>H.n(x,1)+'% dari PDB';
  return [`Bappenas menargetkan pertumbuhan ekonomi ${H.n(g,1)}% per tahun. Dengan ICOR sebesar ${H.n(k,1)}, model pertumbuhan agregat Harrod-Domar (g = s ÷ k) menunjukkan kebutuhan investasi sebesar…`,
    [f(s),f(g*(k-1)),f(g*(k+1)),f(g+k)],
    [`Harrod-Domar: g = s ÷ k, sehingga s = g × k.`,`s = ${H.n(g,1)}% × ${H.n(k,1)} = ${H.n(s,1)}% dari PDB.`,`Makin besar ICOR (makin boros modal), makin besar investasi yang dibutuhkan untuk target pertumbuhan yang sama.`]];
},
// 2. Kesenjangan pembiayaan
r=>{
  const Y=H.rs(r,18000,24000,500), g=H.pk(r,[5,5.5,6]), k=H.pk(r,[5,5.5,6]), s=g*k;
  const sd=H.rs(r,20,Math.floor(s)-3,1), gap=(s-sd)/100*Y;
  const f=x=>'Rp'+H.n(x,0)+' triliun';
  return [`PDB nominal diperkirakan ${f(Y)}. Pemerintah menargetkan pertumbuhan ${H.n(g,1)}% dengan ICOR ${H.n(k,1)}, sedangkan tabungan domestik hanya ${H.n(sd,0)}% dari PDB. Berapa kesenjangan pembiayaan (financing gap) yang harus ditutup dari keuangan asing atau sumber lain?`,
    [f(gap),f(s/100*Y),f(sd/100*Y),f(gap*(1+g/100))],
    [`Kebutuhan investasi s = g × k = ${H.n(g,1)}% × ${H.n(k,1)} = ${H.n(s,1)}% dari PDB.`,`Kesenjangan = s − tabungan domestik = ${H.n(s,1)}% − ${H.n(sd,0)}% = ${H.n(s-sd,1)}% dari PDB.`,`${H.n(s-sd,1)}% × ${f(Y)} = ${f(gap)}. Inilah porsi yang dibiayai keuangan asing atau pembiayaan lain (komponen pertama perencanaan menurut Todaro & Smith).`]];
},
// 3. SCBA: NPV proyek publik
r=>{
  const C=H.rs(r,400,1200,50), B=H.rs(r,90,260,10), n=H.ri(r,5,10), rr=H.pk(r,[6,7,8,9,10,12])/100;
  const ann=(1-Math.pow(1+rr,-n))/rr, npv=-C+B*ann, und=B*n-C, end=B*n/Math.pow(1+rr,n)-C, simple=B*n/(1+rr)-C;
  const f=x=>`NPV ${x<0?'−':''}Rp${H.n(Math.abs(x),1)} miliar → ${x>0?'layak':'tidak layak'}`;
  return [`Proyek irigasi butuh biaya awal Rp${H.n(C,0)} miliar dan diperkirakan memberi manfaat sosial bersih Rp${H.n(B,0)} miliar per tahun selama ${n} tahun. Dengan tingkat diskonto sosial ${H.n(rr*100,0)}%, hasil social cost-benefit analysis adalah…`,
    [f(npv),f(und),f(end),f(simple)],
    [`NPV = −biaya awal + manfaat × faktor anuitas; faktor anuitas = [1 − (1 + r)^−n] ÷ r = ${H.n(ann,4)}.`,`PV manfaat = Rp${H.n(B,0)} miliar × ${H.n(ann,4)} = Rp${H.n(B*ann,1)} miliar.`,`NPV = Rp${H.n(B*ann,1)} − Rp${H.n(C,0)} = ${npv<0?'−':''}Rp${H.n(Math.abs(npv),1)} miliar, sehingga proyek ${npv>0?'layak (NPV > 0)':'tidak layak (NPV ≤ 0)'}. Menjumlah manfaat tanpa diskonto mengabaikan nilai waktu uang.`]];
},
// 4. KPJM: prakiraan maju
r=>{
  const B=H.rs(r,1200,4800,100), pi=H.pk(r,[2.5,3,3.5,4,4.5])/100, v=H.pk(r,[2,3,4,5,6])/100, th=H.pk(r,[2027,2028]);
  const t1=B*(1+pi)*(1+v), t2=t1*(1+pi)*(1+v);
  const f=x=>'Rp'+H.n(x,1)+' miliar';
  return [`Baseline program pada RAPBN ${th} sebesar Rp${H.n(B,0)} miliar. Asumsi KPJM: inflasi ${H.n(pi*100,1)}% per tahun dan kenaikan volume keluaran ${H.n(v*100,0)}% per tahun. Prakiraan maju untuk tahun ${th+2} adalah…`,
    [f(t2),f(t1),f(B*Math.pow(1+pi,2)),f(B*(1+2*(pi+v)))],
    [`Prakiraan maju tahun berikutnya = baseline × (1 + inflasi) × (1 + perubahan volume).`,`Tahun ${th+1}: Rp${H.n(B,0)} × ${H.n(1+pi,3)} × ${H.n(1+v,2)} = ${f(t1)}.`,`Tahun ${th+2}: ${f(t1)} × ${H.n(1+pi,3)} × ${H.n(1+v,2)} = ${f(t2)}. KPJM memproyeksikan biaya masa datang agar komitmen program terlihat sejak awal.`]];
}
]
});
