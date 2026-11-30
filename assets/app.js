/* =========================================================
   PEMBIAYAAN PEMERINTAH LAB — mesin aplikasi
   ---------------------------------------------------------
   Tidak perlu diubah saat menambah pertemuan. Konten ada di:
   - data/mahasiswa.js  : daftar peserta (login)
   - data/pertemuan.js  : jadwal 14 pertemuan + helper
   - data/tmXX.js       : materi & bank soal per pertemuan
   ========================================================= */
(function(){
'use strict';

/* ---------- A. ACAK DETERMINISTIK ---------- */
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hashStr(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function shuffle(arr,r){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

/* ---------- B. KONSTANTA ---------- */
const PKGS = [
  {name:'Paket A',focus:'Fondasi konsep dan klasifikasi'},
  {name:'Paket B',focus:'Penerapan pada kasus dan hitungan'},
  {name:'Paket C',focus:'Evaluasi argumen dan kebijakan'},
  {name:'Paket D',focus:'Campuran setara ujian'},
  {name:'Paket E',focus:'Simulasi ujian akhir'}
];
const NPKG = PKGS.length;
const Q_TIME = 120;            // detik per soal
const W_ACC = 90, W_SPD = 10;  // bobot akurasi & kecepatan
const KEY = {user:'ppl.user',token:'ppl.token',pending:'ppl.pending',attempts:'ppl.attempts',notif:'ppl.notif.',learn:'ppl.learn.',role:'ppl.role',seen:'ppl.seenTm.'};
/* Admin: satu-satunya akun yang merekam poin aktivitas; masuk dengan kata sandi (dicek di server) */
const ADMIN_NIM = String(window.PP_ADMIN_NIM||'');
const ROSTER = (window.PP_MAHASISWA||[]);
const KELAS = window.PP_KELAS||'';
const LETTERS = 'ABCDEF';

/* Daftar pertemuan: gabungan jadwal + data yang tersedia */
const TMS = (window.PP_JADWAL||[]).map(j=>{
  const id='tm'+String(j.no).padStart(2,'0'), d=(window.PP&&PP.data[id])||null;
  return d ? {...d,id,no:j.no,ready:true,judul:d.judul||j.judul}
           : {id,no:j.no,ready:false,judul:j.judul||'Materi menyusul',color:'#6b768a',icon:'lock'};
});
const READY = TMS.filter(t=>t.ready);
const tmById = id => TMS.find(t=>t.id===id);
const nSoal = tm => {const k=tm.komposisi||{konsep:10,kasus:5,hitung:5}; return k.konsep+k.kasus+k.hitung};

/* ---------- C. PENYUSUN PAKET SOAL ---------- */
function buildQuiz(tmId,pkg){
  const d=tmById(tmId), r=mulberry32(hashStr(tmId)+pkg*7919+13);
  const k=d.komposisi||{konsep:10,kasus:5,hitung:5};
  const pick=(list,count)=>{
    const own=list.filter((_,i)=>i%NPKG===pkg), rest=shuffle(list.filter((_,i)=>i%NPKG!==pkg),r);
    return shuffle(own,r).concat(rest).slice(0,count);
  };
  const concept=d.concept||[], cls=d.cls||[], gens=d.gen||[];
  const clsItems=[]; cls.forEach(pool=>pool.items.forEach(it=>clsItems.push({pool,it})));
  let nGen=gens.length?k.hitung:0, nCls=Math.min(clsItems.length,k.kasus), nCon=Math.min(concept.length,k.konsep+(k.hitung-nGen)+(k.kasus-nCls));
  const out=[];
  pick(concept,nCon).forEach(c=>out.push({q:c[0],opts:c[1],steps:c[2],type:'Konseptual'}));
  pick(clsItems,nCls).forEach(({pool,it})=>{
    const labels=pool.labels; let opts;
    if(labels.length>4){ const others=shuffle(labels.filter((_,i)=>i!==it[1]),r).slice(0,3); opts=[labels[it[1]],...others]; }
    else opts=[labels[it[1]],...labels.filter((_,i)=>i!==it[1])];
    out.push({q:pool.stem.replace('{x}',it[0]),opts,steps:[pool.note,it[2],'Kesimpulan: '+labels[it[1]]+'.'],type:'Analisis kasus'});
  });
  const order=shuffle(gens.map((_,i)=>i),r);
  for(let i=0;i<nGen;i++){
    const g=gens[order[i%order.length]]; let res,tries=0;
    do{res=g(r);tries++}while((new Set(res[1]).size<res[1].length||out.some(o=>o.q===res[0]))&&tries<12);
    out.push({q:res[0],opts:res[1],steps:res[2],type:'Hitungan'});
  }
  return shuffle(out,r).map(item=>{
    const idx=shuffle(item.opts.map((_,i)=>i),r);
    return {...item,opts:idx.map(i=>item.opts[i]),ans:idx.indexOf(0)};
  });
}

/* ---------- D. IKON ---------- */
const ICONS = {
  book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M8 7.5h8M8 11h6"/>',
  logo:'<path d="M3.5 9.5L12 4l8.5 5.5"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8"/><path d="M3.5 20h17"/>',
  grid:'<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8M9.5 17h5"/>',
  clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  back:'<path d="M19 12H5M11 18l-6-6 6-6"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',
  alert:'<circle cx="12" cy="12" r="8.5"/><path d="M12 8v5M12 16h.01"/>',
  play:'<path d="M8 5.5v13l11-6.5z"/>',
  info:'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
  map:'<path d="M9 4.5L3.5 6.5v13L9 17.5l6 2 5.5-2v-13L15 6.5z"/><path d="M9 4.5v13M15 6.5v13"/>',
  coin:'<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7"/><path d="M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/>',
  chart:'<path d="M4 19h16"/><path d="M5 15l4-4 3 3 6-7"/><path d="M15 7h3v3"/>',
  scale:'<path d="M12 4v16M6 20h12M5 8h14"/><path d="M7.5 8L4.5 14a3 3 0 0 0 6 0zM16.5 8l-3 6a3 3 0 0 0 6 0z"/>',
  doc:'<path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10.5a.5.5 0 0 1-.5-.5V4a.5.5 0 0 1 .5-.5z"/><path d="M14 3.5V8h4M9 12h6M9 15.5h6"/>',
  lock:'<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  users:'<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5a6 6 0 0 1 12 0"/><path d="M15.5 5.6a3 3 0 0 1 0 5.8M17.5 14a5.5 5.5 0 0 1 3.5 5.5"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  download:'<path d="M12 4v11M7 10.5l5 5 5-5"/><path d="M5 19.5h14"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  pencil:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  trash:'<path d="M4.5 7h15M10 11v6M14 11v6"/><path d="M6 7l1 12.5h10L18 7M9 7V4.5h6V7"/>',
  spark:'<path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/>'
};
const icon = (k,cls='') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k]||ICONS.doc}</svg>`;

/* ---------- E. PREDIKAT + EMBLEM ---------- */
const TIERS = [
  {key:'t1',min:86,max:100,title:'Arsitek Fiskal',msg:'Pemahamanmu matang. Pertahankan dan bantu teman sekelas.'},
  {key:'t2',min:80,max:85,title:'Analis Andal',msg:'Analisis tajam. Sedikit lagi menuju puncak.'},
  {key:'t3',min:75,max:79,title:'Perencana Muda',msg:'Cukup baik, tetapi masih ada konsep yang perlu dipertajam.'},
  {key:'t4',min:0,max:74,title:'Coba Lagi',msg:'Baca pembahasan dan ringkasan materi, lalu ulangi paket ini.'}
];
const tierOf = s => TIERS.find(t=>s>=t.min) || TIERS[3];
function emblem(key){
  const id='e'+Math.random().toString(36).slice(2,7);
  const G={t1:['#9cc4ff','#2a5fc4','#0f2357'],t2:['#f3d08f','#b57d24','#3f2708'],t3:['#9fe0dc','#2a8a8a','#0d3a40'],t4:['#f0b3c3','#b4506c','#4a1626']}[key];
  const inner={
    t1:`<path d="M44 70L80 46l36 24" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M52 74v34M68 74v34M92 74v34M108 74v34" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M44 116h72" stroke="#fff" stroke-width="7" stroke-linecap="round"/><circle cx="80" cy="34" r="6" fill="#ffd56b"/>`,
    t2:`<path d="M42 112h76" stroke="#fff" stroke-width="6" stroke-linecap="round"/><rect x="50" y="86" width="14" height="22" rx="3" fill="#fff"/><rect x="73" y="70" width="14" height="38" rx="3" fill="#fff"/><rect x="96" y="52" width="14" height="56" rx="3" fill="#fff"/><path d="M48 70l26-18 14 10 24-20" fill="none" stroke="#ffe7b0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
    t3:`<path d="M54 46h40l14 14v56H54z" fill="#fff"/><path d="M94 46v14h14" fill="none" stroke="#2a8a8a" stroke-width="4"/><path d="M64 76h34M64 88h34M64 100h22" stroke="#2a8a8a" stroke-width="5" stroke-linecap="round"/>`,
    t4:`<path d="M80 40a40 40 0 1 1-34 19" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M40 44l7 16 16-6" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`
  }[key];
  return `<svg viewBox="0 0 160 160" role="img" aria-label="Emblem predikat"><defs><radialGradient id="${id}" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="${G[0]}"/><stop offset=".6" stop-color="${G[1]}"/><stop offset="1" stop-color="${G[2]}"/></radialGradient></defs><circle cx="80" cy="80" r="74" fill="url(#${id})"/><circle cx="80" cy="80" r="62" fill="none" stroke="#fff" stroke-opacity=".28" stroke-dasharray="2 7" stroke-width="2"/>${inner}</svg>`;
}

/* ---------- F. UTILITAS ---------- */
const $ = (s,el=document)=>el.querySelector(s);
const $$ = (s,el=document)=>[...el.querySelectorAll(s)];
const store = {
  get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
};
const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const initials = n => n.trim().split(/\s+/).filter(w=>!/\.$/.test(w)).slice(0,2).map(w=>w[0]).join('').toUpperCase();
const fmt1 = x => x.toLocaleString('id-ID',{minimumFractionDigits:1,maximumFractionDigits:1});
const mmss = s => {s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const fmtDur = s => {s=Math.round(s);const m=Math.floor(s/60);return m?`${m} mnt ${s%60} dtk`:`${s} dtk`};
const fmtDate = t => new Date(t).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'});
const relTime = t => {const d=(Date.now()-t)/1000; if(d<60)return'baru saja'; if(d<3600)return Math.floor(d/60)+' menit lalu'; if(d<86400)return Math.floor(d/3600)+' jam lalu'; return fmtDate(t)};
const tmLabel = t => 'Pertemuan '+t.no;
const tierLabel = t => t.title;

/* ---------- F2. API & DATA BERSAMA ----------
   Mode ONLINE  : website dibuka dari Vercel dan /api/health menjawab → semua data
                  (nilai, progres baca, aktivitas) disimpan di database Neon.
   Mode OFFLINE : dibuka sebagai file atau dari hosting tanpa API → latihan tetap
                  jalan, data disimpan di browser (localStorage).                */
const API = {
  online:false,
  token:store.get(KEY.token,null),
  /** Panggil endpoint; melempar Error berisi pesan dari server bila gagal */
  async call(path,{method='GET',body}={}){
    const res=await fetch('api/'+path,{method,headers:{'Content-Type':'application/json',...(this.token?{Authorization:'Bearer '+this.token}:{})},body:body?JSON.stringify(body):undefined});
    let data={}; try{ data=await res.json() }catch(e){}
    if(!res.ok){ const err=new Error(data.error||('Gagal menghubungi server ('+res.status+')')); err.status=res.status; throw err; }
    return data;
  },
  /** Cek apakah API tersedia (hanya bila dibuka lewat http/https) */
  async detect(){
    if(!/^https?:$/.test(location.protocol)) return this.online=false;
    try{ const ctl=new AbortController(); setTimeout(()=>ctl.abort(),6000);
      const r=await fetch('api/health',{signal:ctl.signal,cache:'no-store'}); this.online=r.ok&&(await r.json()).ok===true;
    }catch(e){ this.online=false }
    return this.online;
  },
  setToken(t){ this.token=t; store.set(KEY.token,t) }
};
/** Salinan data server di memori; diisi oleh sync() */
const REMOTE = {attempts:[], progress:[], akt:[], last:0, loaded:false};
/** Ambil ulang data dari server (dibatasi tiap 10 detik kecuali dipaksa) */
async function sync(force){
  if(!API.online||!API.token) return;
  if(!force&&REMOTE.loaded&&Date.now()-REMOTE.last<10000) return;
  await flushPending();
  const [a,p,k]=await Promise.all([API.call('attempts'),API.call('progress'),API.call('aktivitas')]);
  REMOTE.attempts=a.items; REMOTE.progress=p.items; REMOTE.akt=k.items; REMOTE.last=Date.now(); REMOTE.loaded=true;
}
/** Hasil paket yang gagal terkirim disimpan dulu, lalu dikirim ulang saat sync */
async function flushPending(){
  const q=store.get(KEY.pending,[]); if(!q.length) return;
  const left=[];
  for(const att of q){ try{ await API.call('attempts',{method:'POST',body:att}) }catch(e){ if(e.status!==400) left.push(att) } }
  store.set(KEY.pending,left);
  if(q.length>left.length) pushNotif(`${q.length-left.length} hasil paket yang tertunda berhasil disimpan ke server.`,'info');
}
/** Tangani sesi kedaluwarsa: kembali ke halaman masuk */
function handleApiError(e,ctx){
  if(e&&e.status===401){ forceRelogin('Sesi berakhir. Silakan masuk lagi.'); return true }
  toast((ctx?ctx+': ':'')+(e&&e.message||'Gagal terhubung ke server.'));
  return false;
}
/** Pesan singkat di pojok layar */
function toast(msg){
  let t=$('#toast'); if(!t){ t=document.createElement('div'); t.id='toast'; t.className='toast'; t.setAttribute('role','status'); document.body.appendChild(t) }
  t.textContent=msg; t.classList.add('show'); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove('show'),4200);
}

/* ---------- G. STATE ---------- */
let saved=store.get(KEY.user,null);
if(saved && !ROSTER.some(m=>m.nim===saved.nim)) saved=null; // peserta sudah tidak terdaftar
const S = { user:saved, role:saved?store.get(KEY.role,'mahasiswa'):'mahasiswa', tab:'home', view:{name:'home'}, quiz:null, board:{mode:'all',tm:(READY[0]||TMS[0]||{}).id,pkg:0}, lastAttempt:null, reader:null };
const userKey = () => S.user.nim;
const isAdmin = () => !!(S.user && S.user.admin && S.user.nim===ADMIN_NIM && API.online);

/* ---------- H. PENILAIAN ----------
   Nilai = 90 × (benar / jumlah soal) + 10 × rata-rata poin kecepatan
   Poin kecepatan (hanya jawaban benar): ≤15 dtk = 1, turun linear hingga 0 pada 120 dtk. */
function speedFrac(t){ if(t>Q_TIME) return 0; if(t<=15) return 1; return (Q_TIME-t)/(Q_TIME-15); }
function scoreOf(answers,n){
  const correct=answers.filter(a=>a&&a.correct).length;
  const acc=W_ACC*correct/n, spd=W_SPD*answers.reduce((s,a)=>s+(a?a.spd:0),0)/n;
  return {correct,acc,spd,raw:acc+spd,score:Math.round(acc+spd)};
}

/* ---------- I. NOTIFIKASI ---------- */
const notifKey = () => KEY.notif+userKey();
const getNotifs = () => store.get(notifKey(),[]);
function pushNotif(text,type='info'){ const list=getNotifs(); list.unshift({text,type,t:Date.now(),read:false}); store.set(notifKey(),list.slice(0,30)); renderBell(true); }
function renderBell(animate){
  const unread=getNotifs().filter(n=>!n.read).length, b=$('#bellBadge');
  b.hidden=!unread; b.textContent=unread>9?'9+':unread;
  if(animate){const bell=$('#bellBtn');bell.classList.remove('ring');void bell.offsetWidth;bell.classList.add('ring')}
}
function renderNotifList(){
  const list=getNotifs();
  $('#notifList').innerHTML = list.length ? list.map(n=>`<li class="notif-item ${n.type} ${n.read?'':'unread'}"><span class="notif-ico">${icon(n.type==='trophy'?'trophy':n.type==='play'?'check':'info')}</span><div><p>${esc(n.text)}</p><time>${relTime(n.t)}</time></div></li>`).join('') : `<li class="notif-empty">Belum ada notifikasi.</li>`;
}
function toggleNotif(force){
  const p=$('#notifPanel'); if(!p) return; const open=force!==undefined?force:p.hidden;
  p.hidden=!open; $('#bellBtn').setAttribute('aria-expanded',open);
  if(open){ renderNotifList(); store.set(notifKey(),getNotifs().map(n=>({...n,read:true}))); renderBell(); }
}

/* ---------- J. JAM ---------- */
function tickClock(){
  const d=new Date();
  $('#clockDate').textContent=d.toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  $('#clockTime').textContent=d.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit',second:'2-digit'}).replace(/\./g,':');
}

/* ---------- K. DATA HASIL & LEADERBOARD ---------- */
/* Percobaan dalam peran Tutor ditandai `tutor:true` dan tidak ikut leaderboard kelas */
const allAttempts = () => (API.online?REMOTE.attempts:store.get(KEY.attempts,[])).filter(a=>tmById(a.tm));
const attempts = () => allAttempts().filter(a=>!a.tutor);
const myAttempts = () => allAttempts().filter(a=>a.user.key===userKey());
function bestFor(list,tm,pkg){ const f=list.filter(a=>a.tm===tm&&a.pkg===pkg); return f.length?f.reduce((b,a)=>a.raw>b.raw?a:b):null }
function boardPkg(tm,pkg){
  const by={}; attempts().filter(a=>a.tm===tm&&a.pkg===pkg).forEach(a=>{const b=by[a.user.key]; if(!b||a.raw>b.raw||(a.raw===b.raw&&a.time<b.time)) by[a.user.key]=a;});
  return Object.values(by).map(a=>({user:a.user,score:a.score,raw:a.raw,detail:`${a.correct}/${a.n} benar · ${fmtDur(a.time)}`,date:a.date})).sort((x,y)=>y.raw-x.raw);
}
/** Per pertemuan: rata-rata nilai terbaik tiap paket yang dikerjakan. */
function tmScores(tm){
  const by={}; attempts().filter(a=>a.tm===tm).forEach(a=>{
    const u=by[a.user.key]||(by[a.user.key]={user:a.user,pk:{},date:0});
    if(!u.pk[a.pkg]||a.raw>u.pk[a.pkg]) u.pk[a.pkg]=a.raw; u.date=Math.max(u.date,a.date);
  });
  return Object.values(by).map(u=>{const v=Object.values(u.pk),avg=v.reduce((s,x)=>s+x,0)/v.length; return {user:u.user,raw:avg,count:v.length,date:u.date}});
}
function boardTm(tm){
  return tmScores(tm).map(u=>({...u,score:Math.round(u.raw),detail:`${u.count} dari ${NPKG} paket`})).sort((x,y)=>y.raw-x.raw||y.count-x.count);
}
/** Keseluruhan: rata-rata nilai pertemuan yang dikerjakan. */
function boardAll(){
  const by={}; READY.forEach(t=>tmScores(t.id).forEach(u=>{
    const b=by[u.user.key]||(by[u.user.key]={user:u.user,v:[],pk:0,date:0}); b.v.push(u.raw); b.pk+=u.count; b.date=Math.max(b.date,u.date);
  }));
  return Object.values(by).map(b=>{const avg=b.v.reduce((s,x)=>s+x,0)/b.v.length; return {user:b.user,raw:avg,score:Math.round(avg),count:b.v.length,detail:`${b.v.length} pertemuan · ${b.pk} paket`,date:b.date}})
    .sort((x,y)=>y.raw-x.raw||y.count-x.count);
}
function participantsOf(tm){ return new Set(attempts().filter(a=>a.tm===tm).map(a=>a.user.key)).size }

/* ---------- L. PROFIL ---------- */
function profileHTML(){
  const u=S.user, mine=myAttempts();
  const avg=mine.length?mine.reduce((s,a)=>s+a.raw,0)/mine.length:0, best=mine.length?Math.max(...mine.map(a=>a.score)):0, t=mine.length?tierOf(best):null;
  return `<article class="profile" aria-label="Profil mahasiswa">
    <div class="profile-top"><span class="avatar">${esc(initials(u.nama))}</span>
      <div style="min-width:0"><p class="profile-name">${esc(u.nama)}</p><p class="profile-sub">${isAdmin()?'<span class="admin-badge">Admin</span> ':''}${esc(u.nim)}${KELAS?' · '+esc(KELAS):''}</p></div></div>
    <div class="profile-stats">
      <div class="pstat"><b>${mine.length}</b><span>Percobaan</span></div>
      <div class="pstat"><b>${mine.length?Math.round(avg):'–'}</b><span>Rata-rata</span></div>
      <div class="pstat"><b>${mine.length?best:'–'}</b><span>Terbaik</span></div>
    </div>
    <p class="conn ${API.online?'on':''}" title="${API.online?'Data tersimpan di database dan sama di semua perangkat':'Data hanya tersimpan di browser ini'}"><i></i>${API.online?'Online · tersimpan di database':'Offline · tersimpan di browser ini'}</p>
    <div class="role-switch" role="group" aria-label="Peran">
      <button type="button" data-role="mahasiswa" aria-pressed="${S.role==='mahasiswa'}">Mahasiswa</button>
      <button type="button" data-role="tutor" aria-pressed="${S.role==='tutor'}">Tutor</button>
    </div>
    <div class="profile-foot">${S.role==='tutor'?`<span class="role-badge">${icon('users')}Mode tutor</span>`:t?`<span class="chip tier-chip tier-${t.key}">${esc(tierLabel(t))}</span>`:`<span class="chip">Belum ada nilai</span>`}
      <button class="link-btn" data-act="logout">Keluar</button></div>
  </article>`;
}
function renderProfile(){ $('#profileSide').innerHTML=profileHTML(); const m=$('#profileHome'); if(m) m.innerHTML=profileHTML(); renderRoleNav(); }
/** Tampilkan menu khusus peran (mis. Rekap Kelas hanya untuk Tutor) */
function renderRoleNav(){ $$('[data-role-only]').forEach(b=>b.hidden=b.dataset.roleOnly!==S.role); }
/** Ganti peran. Ke Tutor wajib PIN (bila PIN diisi di data/mahasiswa.js). */
function switchRole(role){
  if(role===S.role) return;
  if(S.quiz&&!leaveQuizOk()) return;
  if(role==='tutor'){
    if(!API.online){ toast('Mode Tutor hanya tersedia di versi online (Vercel).'); return; }
    const d=$('#pinDlg'); $('#pinIn').value=''; $('#pinErr').textContent=''; d.showModal(); setTimeout(()=>$('#pinIn').focus(),30); return;
  }
  if(API.online) API.call('role',{method:'POST',body:{role:'mahasiswa'}}).then(r=>API.setToken(r.token)).catch(e=>handleApiError(e));
  applyRole(role);
}
function applyRole(role){
  S.role=role; store.set(KEY.role,role);
  pushNotif(role==='tutor'?'Mode Tutor aktif. Menu Rekap Kelas sekarang tersedia.':'Kembali ke mode Mahasiswa.','info');
  renderProfile(); setTab(role==='tutor'?'rekap':'home');
}

/* ---------- M. VIEW ---------- */
function setCrumb(html){ $('#crumb').innerHTML=html }
function mount(html){ const c=$('#content'); c.innerHTML=`<div class="view">${html}</div>`; window.scrollTo({top:0,behavior:'smooth'}); }
function setNav(tab){ S.tab=tab; $$('[data-tab]').forEach(b=>b.setAttribute('aria-current',b.dataset.tab===tab?'page':'false')) }
function lockedGrid(){
  const rest=TMS.filter(t=>!t.ready); if(!rest.length) return '';
  return `<p class="section-label">Pertemuan berikutnya</p><div class="locked-grid">${rest.map(t=>`<div class="cat-card locked" style="--c:${t.color};padding:16px;gap:10px;animation:none" aria-disabled="true">
      <div class="cat-top"><span class="tm-no">TM ${t.no}</span>${icon('lock','')}</div><h2>${esc(t.judul)}</h2></div>`).join('')}</div>`;
}

/* M1. Beranda: dashboard ringkas + daftar pertemuan */
const greeting = () => { const h=new Date().getHours(); return h<11?'Selamat pagi':h<15?'Selamat siang':h<18?'Selamat sore':'Selamat malam' };
/** Ringkasan kemajuan pengguna untuk kartu KPI */
function myStats(){
  const mine=myAttempts(), prog=learnGet();
  const totalSlides=READY.reduce((s,t)=>s+(t.materi||[]).length,0);
  const readSlides=READY.reduce((s,t)=>s+Math.min((t.materi||[]).length,(prog[t.id]??-1)+1),0);
  const bests=[]; READY.forEach(t=>PKGS.forEach((_,p)=>{const b=bestFor(mine,t.id,p); if(b) bests.push(b)}));
  const avg=bests.length?bests.reduce((s,a)=>s+a.raw,0)/bests.length:null;
  const board=boardAll(), rank=board.findIndex(r=>r.user.key===userKey())+1;
  return {mine,totalSlides,readSlides,done:bests.length,totalPkg:READY.length*NPKG,avg,rank,ranked:board.length};
}
function ringSVG(frac){ const c=2*Math.PI*21; return `<svg class="ring" viewBox="0 0 52 52" aria-hidden="true"><circle class="trk" cx="26" cy="26" r="21"/><circle class="val" cx="26" cy="26" r="21" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${c.toFixed(1)}" data-off="${(c*(1-frac)).toFixed(1)}"/></svg>` }
/** Saran langkah berikutnya: materi belum dibaca, paket belum dicoba, paket dengan nilai terendah */
function nextSteps(st){
  const out=[], prog=learnGet();
  const unread=READY.find(t=>(prog[t.id]??-1)+1<(t.materi||[]).length);
  if(unread) out.push({t:`Lanjutkan ringkasan TM ${unread.no}`,a:`data-learn="${unread.id}" data-li="${Math.max(0,(prog[unread.id]??-1)+1)}"`,b:'Baca'});
  for(const t of READY){ const p=PKGS.findIndex((_,i)=>!bestFor(st.mine,t.id,i)); if(p>=0){ out.push({t:`Kerjakan TM ${t.no} · ${PKGS[p].name}`,a:`data-start="${t.id}:${p}"`,b:'Mulai'}); break; } }
  const low=READY.flatMap(t=>PKGS.map((_,i)=>bestFor(st.mine,t.id,i))).filter(x=>x&&x.score<75).sort((x,y)=>x.score-y.score)[0];
  if(low) out.push({t:`Ulangi TM ${tmById(low.tm).no} · ${PKGS[low.pkg].name} (nilai ${low.score})`,a:`data-start="${low.tm}:${low.pkg}"`,b:'Ulangi'});
  if(!out.length) out.push({t:'Semua paket sudah dikerjakan. Cek peringkatmu.',a:'data-tab="board"',b:'Lihat'});
  return out.slice(0,3);
}
function viewHome(){
  setCrumb('<b>Latihan Soal</b>');
  const st=myStats(), mine=st.mine, first=S.user.nama.split(/\s+/)[0];
  const recent=mine.slice(-8), tAvg=st.avg!==null?tierOf(Math.round(st.avg)):null;
  mount(`
  <header class="page-head"><div>
    <p class="eyebrow">Dashboard · ${esc(window.PP_MATKUL||'')}${S.role==='tutor'?' · Mode Tutor':''}</p>
    <h1>${greeting()}, ${esc(first)}.</h1>
    <p class="lead">Pantau kemajuanmu, lalu pilih pertemuan. Setiap pertemuan berisi ${NPKG} paket soal pilihan ganda dengan pembahasan langsung.</p>
  </div></header>
  <div class="mobile-only" id="profileHome">${profileHTML()}</div>
  <section class="kpis" aria-label="Ringkasan kemajuan">
    <div class="kpi" style="animation-delay:0ms">${ringSVG(st.totalSlides?st.readSlides/st.totalSlides:0)}<div><b>${st.totalSlides?Math.round(st.readSlides/st.totalSlides*100):0}%</b><span>Materi dibaca · ${st.readSlides}/${st.totalSlides} bahasan</span></div></div>
    <div class="kpi" style="animation-delay:60ms">${ringSVG(st.totalPkg?st.done/st.totalPkg:0)}<div><b>${st.done}/${st.totalPkg}</b><span>Paket selesai</span></div></div>
    <div class="kpi" style="animation-delay:120ms"><span class="kpi-ico">${icon('chart')}</span><div><b>${st.avg!==null?fmt1(st.avg):'–'}</b><span>${tAvg?'Rata-rata terbaik · '+esc(tAvg.title):'Rata-rata nilai terbaik'}</span></div></div>
    <div class="kpi" style="animation-delay:180ms"><span class="kpi-ico">${icon('trophy')}</span><div><b>${st.rank?'#'+st.rank:'–'}</b><span>${st.rank?'dari '+st.ranked+' mahasiswa aktif':S.role==='tutor'?'Mode tutor tidak diperingkat':'Belum masuk peringkat'}</span></div></div>
  </section>
  <section class="dash-row">
    <div class="panel" style="animation-delay:120ms">
      <div class="panel-head"><h3>Nilai percobaan terakhir</h3><span>${recent.length?recent.length+' terakhir':'Belum ada data'}</span></div>
      ${recent.length?`<div class="sparkbars" role="img" aria-label="Grafik nilai ${recent.length} percobaan terakhir">${recent.map(a=>`<div class="sb" title="TM ${tmById(a.tm).no} · ${PKGS[a.pkg].name}: ${a.score}"><small>${a.score}</small><i data-h="${Math.max(4,a.score)}"></i><small>${tmById(a.tm).no}${LETTERS[a.pkg]}</small></div>`).join('')}</div>`
      :`<div class="sb-empty">Kerjakan paket pertama untuk melihat grafik nilaimu di sini.</div>`}
    </div>
    <div class="panel" style="animation-delay:180ms">
      <div class="panel-head"><h3>Langkah berikutnya</h3>${icon('spark')}</div>
      <ul class="mini-list">${nextSteps(st).map(x=>`<li><span>${esc(x.t)}</span><button class="btn btn-ghost" style="height:34px;padding:0 12px;font-size:13px" ${x.a}>${x.b}</button></li>`).join('')}</ul>
    </div>
  </section>
  <section class="rules" aria-label="Aturan penilaian">
    <div class="rule"><span class="rule-val">90%</span><div><h3>Akurasi</h3><p>Proporsi jawaban benar dalam satu paket.</p></div></div>
    <div class="rule"><span class="rule-val">10%</span><div><h3>Kecepatan</h3><p>Hanya untuk jawaban benar. ≤15 dtk penuh, turun hingga 0 di menit ke-2.</p></div></div>
    <div class="rule"><span class="rule-val">2:00</span><div><h3>Waktu per soal</h3><p>Lewat 2 menit tetap boleh menjawab, poin kecepatan soal itu 0.</p></div></div>
  </section>
  <p class="section-label" style="margin-top:0">Pertemuan tersedia</p>
  <section class="cat-grid" aria-label="Pertemuan tersedia" style="margin-top:12px">
    ${READY.map((c,i)=>{
      const bests=PKGS.map((_,p)=>bestFor(mine,c.id,p)), done=bests.filter(Boolean);
      const avg=done.length?Math.round(done.reduce((s,a)=>s+a.raw,0)/done.length):null;
      return `<button class="cat-card" style="--c:${c.color};animation-delay:${i*60}ms" data-tm="${c.id}">
        <div class="cat-top"><span class="cat-ico">${icon(c.icon)}</span><span class="tm-no">TM ${c.no}</span></div>
        <div><h2>${esc(c.judul)}</h2><p class="full">${esc(tmLabel(c))} · ${nSoal(c)} soal per paket</p></div>
        <p class="desc">${esc(c.desc||'')}</p>
        <div class="cat-foot">
          <div><div class="pkg-dots" aria-label="${done.length} dari ${NPKG} paket dikerjakan">${bests.map(b=>`<span class="pkg-dot ${b?'done':''}"></span>`).join('')}</div>
          <span class="go" style="margin-top:12px">Buka ${NPKG} paket ${icon('arrow')}</span></div>
          <p class="cat-score">${avg!==null?`<b>${avg}</b>rata-rata terbaik`:`<b>–</b>belum dikerjakan`}</p>
        </div>
      </button>`}).join('')}
  </section>
  ${lockedGrid()}`);
  animateDash();
}
/** Jalankan animasi cincin & batang setelah elemen dipasang */
function animateDash(){
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    $$('.ring .val').forEach(c=>c.style.strokeDashoffset=c.dataset.off);
    $$('.sb i').forEach(b=>b.style.height=b.dataset.h+'%');
  }));
}

/* M1b. Rekap kelas (khusus peran Tutor) */
function rekapRows(){
  return ROSTER.map(m=>{
    const list=attempts().filter(a=>a.user.key===m.nim);
    const per=READY.map(t=>{const u=tmScores(t.id).find(x=>x.user.key===m.nim); return u?{raw:u.raw,count:u.count}:null});
    const prog=progressOf(m.nim);
    const read=READY.reduce((s,t)=>s+Math.min((t.materi||[]).length,(prog[t.id]??-1)+1),0);
    const vals=per.filter(Boolean).map(x=>x.raw);
    return {m,per,tries:list.length,pk:per.reduce((s,x)=>s+(x?x.count:0),0),read,avg:vals.length?vals.reduce((a,b)=>a+b,0)/vals.length:null,last:list.length?Math.max(...list.map(a=>a.date)):null};
  });
}
const heatCls = v => v==null?'h0':v<60?'h1':v<75?'h2':v<86?'h3':'h4';
function viewRekap(){
  setCrumb('<b>Rekap Kelas</b>');
  const rows=rekapRows(), active=rows.filter(r=>r.tries), vals=active.filter(r=>r.avg!=null).map(r=>r.avg);
  const classAvg=vals.length?vals.reduce((a,b)=>a+b,0)/vals.length:null, totalTries=rows.reduce((s,r)=>s+r.tries,0);
  const totalSlides=READY.reduce((s,t)=>s+(t.materi||[]).length,0);
  rows.sort((a,b)=>(b.avg??-1)-(a.avg??-1)||a.m.nama.localeCompare(b.m.nama,'id'));
  mount(`
  <header class="page-head"><div>
    <p class="eyebrow">Mode Tutor · Kelas ${esc(KELAS)}</p>
    <h1>Rekap kelas</h1>
    <p class="lead">Nilai setiap mahasiswa per pertemuan (rata-rata nilai terbaik tiap paket). ${API.online?'Data diambil langsung dari database kelas.':'Mode offline: hanya memuat pengerjaan di browser perangkat ini.'}</p>
  </div><button class="btn btn-ghost" data-act="csv">${icon('download')}Unduh CSV</button></header>
  <section class="kpis" aria-label="Ringkasan kelas">
    <div class="kpi">${ringSVG(ROSTER.length?active.length/ROSTER.length:0)}<div><b>${active.length}/${ROSTER.length}</b><span>Mahasiswa aktif</span></div></div>
    <div class="kpi"><span class="kpi-ico">${icon('chart')}</span><div><b>${classAvg!=null?fmt1(classAvg):'–'}</b><span>Rata-rata kelas</span></div></div>
    <div class="kpi"><span class="kpi-ico">${icon('play')}</span><div><b>${totalTries}</b><span>Total percobaan</span></div></div>
    <div class="kpi"><span class="kpi-ico">${icon('book')}</span><div><b>${READY.length}/${TMS.length}</b><span>Pertemuan tersedia</span></div></div>
  </section>
  <div class="table-wrap"><table>
    <thead><tr><th>#</th><th>Mahasiswa</th>${READY.map(t=>`<th title="${esc(t.judul)}">TM ${t.no}</th>`).join('')}<th>Rata-rata</th><th>Paket</th><th>Materi</th><th>Terakhir</th></tr></thead>
    <tbody>${rows.map((r,i)=>`<tr>
      <td class="rank">${i+1}</td>
      <td><div class="who"><span class="avatar">${esc(initials(r.m.nama))}</span><div>${esc(r.m.nama)}<small>${esc(r.m.nim)}</small></div></div></td>
      ${r.per.map(x=>`<td><span class="heat ${heatCls(x&&x.raw)}">${x?fmt1(x.raw):'–'}</span></td>`).join('')}
      <td><span class="heat ${heatCls(r.avg)}">${r.avg!=null?fmt1(r.avg):'–'}</span></td>
      <td class="num">${r.pk}/${READY.length*NPKG}</td>
      <td class="num">${r.read}/${totalSlides}</td>
      <td>${r.last?fmtDate(r.last):'<span style="color:var(--ink-3)">Belum</span>'}</td></tr>`).join('')}</tbody>
  </table></div>
  <p class="rekap-legend"><span><i class="dot-st" style="background:var(--ok)"></i>86–100</span><span><i class="dot-st" style="background:var(--accent)"></i>75–85</span><span><i class="dot-st" style="background:var(--warn)"></i>60–74</span><span><i class="dot-st" style="background:var(--bad)"></i>&lt;60</span><span>Percobaan mode Tutor tidak dihitung.</span></p>`);
  animateDash();
}
/** Unduh rekap sebagai CSV (dibuka di Excel/Sheets) */
function downloadCSV(){
  const rows=rekapRows(), q=v=>`"${String(v??'').replace(/"/g,'""')}"`;
  const head=['No','Nama','NIM',...READY.map(t=>'TM '+t.no),'Rata-rata','Paket dikerjakan','Bahasan dibaca','Terakhir'];
  const body=rows.map((r,i)=>[i+1,r.m.nama,"'"+r.m.nim,...r.per.map(x=>x?x.raw.toFixed(1):''),r.avg!=null?r.avg.toFixed(1):'',r.pk,r.read,r.last?new Date(r.last).toISOString().slice(0,10):''].map(q).join(';'));
  const blob=new Blob(['﻿'+[head.map(q).join(';'),...body].join('\r\n')],{type:'text/csv;charset=utf-8'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=`rekap_${KELAS.replace(/\s+/g,'_')}_${new Date().toISOString().slice(0,10)}.csv`;
  document.body.appendChild(a); a.click(); setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
}

/* M2. Detail pertemuan: paket */
function viewTm(tmId){
  const c=tmById(tmId), mine=myAttempts(), n=nSoal(c), part=participantsOf(c.id);
  S.view={name:'tm',tm:tmId};
  setCrumb(`Latihan Soal / <b>${esc(tmLabel(c))}</b>`);
  mount(`
  <button class="btn-text back" data-act="home">${icon('back')}Semua pertemuan</button>
  <header class="cat-hero" style="--c:${c.color}">
    <span class="cat-ico">${icon(c.icon)}</span>
    <div><p class="eyebrow" style="color:${c.color};margin-bottom:6px">${esc(tmLabel(c))}${c.sumber?' · '+esc(c.sumber):''}</p><h1 style="font-size:clamp(26px,3vw,34px)">${esc(c.judul)}</h1><p class="lead" style="margin-top:6px">${esc(c.desc||'')}</p><button class="btn btn-ghost" style="margin-top:14px" data-learn="${c.id}" data-li="0">${icon('book')}Baca ringkasan materi</button></div>
  </header>
  <div class="class-meter">${icon('users')}<span>${part} dari ${ROSTER.length} mahasiswa sudah mengerjakan di perangkat ini</span><div class="learn-bar"><span style="width:${ROSTER.length?part/ROSTER.length*100:0}%"></span></div></div>
  <section class="pkg-grid" aria-label="Paket soal">
    ${PKGS.map((p,i)=>{
      const best=bestFor(mine,c.id,i), cnt=mine.filter(a=>a.tm===c.id&&a.pkg===i).length, t=best?tierOf(best.score):null;
      return `<article class="pkg" style="animation-delay:${i*70}ms">
        <div class="pkg-head"><span class="pkg-letter" style="color:${c.color}">${LETTERS[i]}</span>${t?`<span class="chip tier-chip tier-${t.key}">${esc(tierLabel(t))}</span>`:''}</div>
        <div><h3>${p.name}</h3><p class="pkg-focus">${p.focus}</p></div>
        <div class="pkg-meta"><span><b>${n}</b> soal</span><span>Terbaik <b>${best?best.score:'–'}</b></span><span>Dicoba <b>${cnt}×</b></span></div>
        <button class="btn ${best?'btn-ghost':'btn-primary'}" data-start="${c.id}:${i}">${icon('play')}${best?'Ulangi paket':'Mulai paket'}</button>
      </article>`}).join('')}
  </section>`);
}

/* M3. Kuis */
let timerId=null;
function startQuiz(tm,pkg){
  stopTimer();
  const qs=buildQuiz(tm,pkg);
  S.quiz={tm,pkg,qs,i:0,answers:new Array(qs.length).fill(null),qStart:Date.now(),timedOutShown:false};
  S.view={name:'quiz',tm}; viewQuiz();
}
function viewQuiz(){
  const Q=S.quiz, c=tmById(Q.tm);
  setCrumb(`${esc(tmLabel(c))} / <b>${PKGS[Q.pkg].name}</b>`);
  mount(`<section class="quiz" aria-label="Pengerjaan soal">
    <div class="quiz-top">
      <button class="btn-text" data-act="quit">${icon('back')}Keluar</button>
      <div class="quiz-title"><span class="chip chip-dot" style="--c:${c.color}">TM ${c.no} · ${esc(c.singkat||c.judul)}</span><span>${PKGS[Q.pkg].name}</span></div>
      <div class="timer" id="timer" aria-label="Sisa waktu soal">
        <svg viewBox="0 0 40 40"><circle class="trk" cx="20" cy="20" r="16" fill="none" stroke-width="4"/><circle class="val" id="timerRing" cx="20" cy="20" r="16" fill="none" stroke-width="4" stroke-linecap="round" stroke-dasharray="100.53" stroke-dashoffset="0"/></svg>
        <span class="timer-text" id="timerText">2:00</span>
      </div>
    </div>
    <div class="progress"><div id="progBar"></div></div>
    <div class="qdots" id="qdots"></div>
    <div id="qslot"></div>
  </section>`);
  renderQuestion();
}
function renderDots(){
  const Q=S.quiz;
  $('#qdots').innerHTML=Q.qs.map((_,i)=>{const a=Q.answers[i];return `<span class="qdot ${i===Q.i?'cur':''} ${a?(a.correct?'ok':'bad'):''}">${i+1}</span>`}).join('');
  $('#progBar').style.width=(Q.answers.filter(Boolean).length/Q.qs.length*100)+'%';
}
function renderQuestion(){
  const Q=S.quiz, q=Q.qs[Q.i], a=Q.answers[Q.i], last=Q.i===Q.qs.length-1;
  Q.timedOutShown=false;
  $('#qslot').innerHTML=`
    <div id="toBanner"></div>
    <article class="qcard" aria-live="polite">
      <div class="qmeta"><span class="num">Soal ${Q.i+1} dari ${Q.qs.length}</span><span class="chip">${q.type}</span></div>
      <h2 class="qtext">${esc(q.q)}</h2>
      <div class="opts" role="group" aria-label="Pilihan jawaban">
        ${q.opts.map((o,k)=>`<button class="opt" data-opt="${k}" style="animation-delay:${80+k*50}ms"><span class="opt-key">${LETTERS[k]}</span><span class="opt-txt">${esc(o)}</span></button>`).join('')}
      </div>
      <div id="feedback"></div>
    </article>
    <div class="quiz-actions">
      <p class="live" id="live"></p>
      <span class="kbd-hint">Pintasan: <span class="kbd">A</span>–<span class="kbd">${LETTERS[q.opts.length-1]}</span> memilih, <span class="kbd">Enter</span> lanjut</span>
      <button class="btn btn-primary" id="nextBtn" ${a?'':'disabled'}>${last?'Lihat hasil':'Soal berikutnya'} ${icon('arrow')}</button>
    </div>`;
  renderDots(); updateLive();
  if(a){ paintAnswer(); } else { Q.qStart=Date.now(); startTimer(); }
}
function updateLive(){ const Q=S.quiz, s=scoreOf(Q.answers,Q.qs.length); $('#live').innerHTML=`Benar <b>${s.correct}</b> · Akurasi <b>${fmt1(s.acc)}</b> · Kecepatan <b>${fmt1(s.spd)}</b>`; }
function startTimer(){ stopTimer(); tickTimer(); timerId=setInterval(tickTimer,200) }
function stopTimer(){ if(timerId){clearInterval(timerId);timerId=null} }
function tickTimer(){
  const Q=S.quiz; if(!Q||!$('#timer')) return stopTimer();
  const rem=Q_TIME-(Date.now()-Q.qStart)/1000, t=$('#timer');
  $('#timerText').textContent=rem>0?mmss(rem):'0:00';
  $('#timerRing').style.strokeDashoffset=100.53*(1-Math.max(0,rem)/Q_TIME);
  t.classList.toggle('warn',rem<=30&&rem>0); t.classList.toggle('out',rem<=0);
  if(rem<=0&&!Q.timedOutShown){ Q.timedOutShown=true; $('#toBanner').innerHTML=`<div class="timeout-banner" role="status">${icon('alert')}Waktu habis. Kamu tetap bisa menjawab, tetapi poin kecepatan soal ini 0.</div>`; }
}
function choose(k){
  const Q=S.quiz; if(!Q||Q.answers[Q.i]) return;
  const q=Q.qs[Q.i]; if(k>=q.opts.length) return;
  const t=(Date.now()-Q.qStart)/1000, correct=k===q.ans;
  Q.answers[Q.i]={chosen:k,correct,time:t,timedOut:t>Q_TIME,spd:correct?speedFrac(t):0};
  stopTimer(); $('#timer').classList.add('paused');
  paintAnswer(); renderDots(); updateLive();
  $('#nextBtn').disabled=false; $('#nextBtn').focus({preventScroll:true});
}
function paintAnswer(){
  const Q=S.quiz, q=Q.qs[Q.i], a=Q.answers[Q.i];
  $$('.opt').forEach((b,k)=>{ b.disabled=true; if(k===q.ans) b.classList.add('right'); else if(k===a.chosen) b.classList.add('wrong'); else b.classList.add('dim'); });
  const pts=W_ACC/Q.qs.length*(a.correct?1:0)+W_SPD/Q.qs.length*a.spd;
  $('#feedback').innerHTML=`
    <p class="verdict ${a.correct?'ok':'bad'}">${icon(a.correct?'check':'x')}${a.correct?'Jawaban benar':'Jawaban kurang tepat'}
      <span class="pts">${fmt1(a.time)} dtk${a.timedOut?' · waktu habis':''} · +${fmt1(pts)} poin</span></p>
    <section class="explain" aria-label="Pembahasan">
      <h4>Pembahasan sistematis</h4>
      <p class="key">Jawaban benar: ${LETTERS[q.ans]}. ${esc(q.opts[q.ans])}</p>
      <ol class="steps">${q.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>
    </section>`;
  if($('#timer')){ $('#timerText').textContent=a.timedOut?'0:00':mmss(Q_TIME-a.time); $('#timer').classList.add('paused') }
}
function nextQ(){
  const Q=S.quiz; if(!Q||!Q.answers[Q.i]) return;
  if(Q.i<Q.qs.length-1){ Q.i++; $('#timer').className='timer'; renderQuestion(); window.scrollTo({top:0,behavior:'smooth'}) }
  else finishQuiz();
}

/* M4. Hasil */
function finishQuiz(){
  stopTimer();
  const Q=S.quiz, s=scoreOf(Q.answers,Q.qs.length), c=tmById(Q.tm);
  const att={id:Date.now(),user:{key:userKey(),name:S.user.nama,nim:S.user.nim},tm:Q.tm,pkg:Q.pkg,
    score:s.score,raw:s.raw,acc:s.acc,spd:s.spd,correct:s.correct,n:Q.qs.length,time:Q.answers.reduce((x,a)=>x+a.time,0),date:Date.now(),tutor:S.role==='tutor'};
  if(API.online){
    // Tampil langsung (optimistis), lalu kirim ke server; bila gagal, antrekan
    REMOTE.attempts.push(att);
    API.call('attempts',{method:'POST',body:att}).then(r=>{ Object.assign(att,r.item) })
      .catch(e=>{ if(e.status===401) return handleApiError(e); const q=store.get(KEY.pending,[]); q.push(att); store.set(KEY.pending,q); toast('Hasil belum tersimpan ke server. Akan dicoba lagi otomatis.') });
  } else { const all=store.get(KEY.attempts,[]); all.push(att); store.set(KEY.attempts,all); }
  const t=tierOf(att.score);
  pushNotif(`Kamu menyelesaikan ${tmLabel(c)} · ${PKGS[Q.pkg].name} dengan nilai ${att.score} (${tierLabel(t)}).`,'play');
  const rank=boardPkg(Q.tm,Q.pkg).findIndex(r=>r.user.key===att.user.key)+1;
  if(rank===1) pushNotif(`Selamat! Kamu memuncaki leaderboard ${tmLabel(c)} · ${PKGS[Q.pkg].name}.`,'trophy');
  else if(rank>1&&rank<=3) pushNotif(`Kamu masuk 3 besar leaderboard ${tmLabel(c)} · ${PKGS[Q.pkg].name} (peringkat ${rank}).`,'trophy');
  S.lastAttempt={att,quiz:Q,rank}; S.quiz=null; S.view={name:'result',tm:Q.tm};
  renderProfile(); viewResult();
}
function viewResult(){
  const {att,quiz:Q,rank}=S.lastAttempt, c=tmById(att.tm), t=tierOf(att.score);
  setCrumb(`${esc(tmLabel(c))} / ${PKGS[att.pkg].name} / <b>Hasil</b>`);
  const avgT=att.time/att.n, fast=Q.answers.filter(a=>a.correct&&a.time<=15).length, late=Q.answers.filter(a=>a.timedOut).length;
  mount(`
  <section class="result" aria-label="Hasil akhir">
    <div class="result-hero tier-${t.key}">
      <div class="emblem">${emblem(t.key)}</div>
      <p class="tier-name">${esc(t.title)}</p>
      <p class="tier-who">Rentang nilai ${t.min}–${t.max}</p>
      <p class="big num">${att.score}<small>/100</small></p>
      <p class="range">${esc(t.msg)}</p>
    </div>
    <div class="result-panel">
      <div><p class="eyebrow" style="color:${c.color}">${esc(tmLabel(c))} · ${PKGS[att.pkg].name}</p><h2 style="font-size:24px">Rincian nilai</h2></div>
      <div class="bars">
        <div class="bar-row"><div class="bar-label"><span>Akurasi (bobot 90%)</span><span>${fmt1(att.acc)} / 90</span></div><div class="bar"><div data-w="${att.acc/90*100}"></div></div></div>
        <div class="bar-row"><div class="bar-label"><span>Kecepatan (bobot 10%)</span><span>${fmt1(att.spd)} / 10</span></div><div class="bar spd"><div data-w="${att.spd/10*100}"></div></div></div>
      </div>
      <p class="formula">${fmt1(att.acc)} + ${fmt1(att.spd)} = ${fmt1(att.raw)} → dibulatkan ${att.score}</p>
      <div class="stats">
        <div class="stat"><b>${att.correct}/${att.n}</b><span>Jawaban benar</span></div>
        <div class="stat"><b>${fmt1(avgT)}s</b><span>Rata-rata waktu</span></div>
        <div class="stat"><b>${rank?'#'+rank:'–'}</b><span>Peringkat paket</span></div>
        <div class="stat"><b>${fast}</b><span>Benar ≤ 15 dtk</span></div>
        <div class="stat"><b>${late}</b><span>Lewat 2 menit</span></div>
        <div class="stat"><b>${fmtDur(att.time)}</b><span>Total waktu</span></div>
      </div>
      <div class="tier-scale" aria-label="Skala predikat">${TIERS.map(x=>`<div class="tier-${x.key} ${x.key===t.key?'on':''}"><b>${x.min}–${x.max}</b>${esc(tierLabel(x))}</div>`).join('')}</div>
      <div class="actions">
        <button class="btn btn-primary" data-start="${att.tm}:${att.pkg}">${icon('play')}Ulangi paket</button>
        <button class="btn btn-ghost" data-act="review">Lihat pembahasan</button>
        <button class="btn btn-ghost" data-board="${att.tm}:${att.pkg}">${icon('trophy')}Leaderboard</button>
        <button class="btn-text" data-tm="${att.tm}">Kembali ke paket</button>
      </div>
    </div>
  </section>
  <section class="review" id="review" hidden aria-label="Pembahasan seluruh soal">
    <h2 style="font-size:22px;margin-top:8px">Pembahasan seluruh soal</h2>
    ${Q.qs.map((q,i)=>{const a=Q.answers[i];return `<details class="rv">
      <summary><span class="rv-n ${a.correct?'ok':'bad'}">${i+1}</span><span class="rv-q">${esc(q.q)}</span></summary>
      <div class="rv-body">
        ${a.correct?'':`<p class="rv-ans bad"><b>Jawabanmu:</b> ${esc(q.opts[a.chosen])}</p>`}
        <p class="rv-ans ok"><b>Jawaban benar:</b> ${esc(q.opts[q.ans])}</p>
        <ol class="steps">${q.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>
        <p class="rv-time">Waktu: ${fmt1(a.time)} detik${a.timedOut?' (lewat batas, poin kecepatan 0)':''}</p>
      </div></details>`}).join('')}
  </section>`);
  requestAnimationFrame(()=>requestAnimationFrame(()=>$$('.bar > div').forEach(b=>b.style.width=b.dataset.w+'%')));
}

/* M5. Leaderboard */
function viewBoard(){
  setCrumb('<b>Leaderboard</b>');
  const B=S.board, c=tmById(B.tm), me=userKey();
  const rows=B.mode==='all'?boardAll():B.mode==='tm'?boardTm(B.tm):boardPkg(B.tm,B.pkg);
  const scope=B.mode==='all'?'keseluruhan':B.mode==='tm'?tmLabel(c):`${tmLabel(c)} · ${PKGS[B.pkg].name}`;
  const top=rows.slice(0,3), podOrder=[1,0,2].filter(i=>top[i]);
  const lead={all:'Diurutkan berdasarkan rata-rata nilai setiap pertemuan yang dikerjakan.',tm:'Diurutkan berdasarkan rata-rata nilai terbaik setiap paket yang dikerjakan pada pertemuan ini.',pkg:'Diurutkan berdasarkan nilai terbaik setiap mahasiswa pada paket ini.'}[B.mode];
  mount(`
  <header class="page-head"><div>
    <p class="eyebrow">Leaderboard · Kelas ${esc(KELAS)}</p>
    <h1>Peringkat ${esc(scope)}</h1>
    <p class="lead">${lead}</p>
  </div>
  <div class="seg" role="group" aria-label="Jenis leaderboard">
    <button data-mode="all" aria-pressed="${B.mode==='all'}">Keseluruhan</button>
    <button data-mode="tm" aria-pressed="${B.mode==='tm'}">Per pertemuan</button>
    <button data-mode="pkg" aria-pressed="${B.mode==='pkg'}">Per paket</button>
  </div></header>
  ${B.mode!=='all'?`<div class="filters">
    <div class="chips" role="group" aria-label="Pertemuan">${READY.map(x=>`<button class="fchip" style="--c:${x.color}" data-btm="${x.id}" aria-pressed="${x.id===B.tm}">TM ${x.no} · ${esc(x.singkat||x.judul)}</button>`).join('')}</div>
    ${B.mode==='pkg'?`<div class="chips" role="group" aria-label="Paket">${PKGS.map((p,i)=>`<button class="fchip nodot" data-bpkg="${i}" aria-pressed="${i===B.pkg}">${p.name}</button>`).join('')}</div>`:''}
  </div>`:''}
  ${rows.length?`
  <section class="podium" aria-label="Tiga besar">${podOrder.map(i=>{const r=top[i],t=tierOf(r.score);return `
    <div class="pod ${i===0?'p1':''}" style="animation-delay:${i*80}ms">
      <span class="pod-rank">#${i+1}</span><span class="avatar">${esc(initials(r.user.name))}</span>
      <span class="pod-name">${esc(r.user.name)}</span><span class="pod-score">${r.score}</span>
      <span class="chip tier-chip tier-${t.key}">${esc(tierLabel(t))}</span></div>`}).join('')}</section>
  <div class="table-wrap"><table>
    <thead><tr><th>#</th><th>Mahasiswa</th><th>Nilai</th><th>Predikat</th><th>${B.mode==='pkg'?'Detail':'Cakupan'}</th><th>Terakhir</th></tr></thead>
    <tbody>${rows.map((r,i)=>{const t=tierOf(r.score);return `<tr class="${r.user.key===me?'me':''}">
      <td class="rank">${i+1}</td>
      <td><div class="who"><span class="avatar">${esc(initials(r.user.name))}</span><div>${esc(r.user.name)}${r.user.key===me?' <span class="chip" style="height:20px;font-size:11px">Kamu</span>':''}<small>${esc(r.user.nim||'—')}</small></div></div></td>
      <td class="score-cell">${B.mode==='pkg'?r.score:fmt1(r.raw)}</td>
      <td><span class="chip tier-chip tier-${t.key}">${esc(tierLabel(t))}</span></td>
      <td>${esc(r.detail)}</td><td>${fmtDate(r.date)}</td></tr>`}).join('')}</tbody>
  </table></div>`:`
  <div class="empty">${icon('trophy')}<p>Belum ada pengerjaan untuk <b>${esc(scope)}</b>.</p>
    ${READY.length?`<button class="btn btn-primary" data-start="${B.mode==='all'?READY[0].id:B.tm}:${B.mode==='pkg'?B.pkg:0}">${icon('play')}Jadi yang pertama</button>`:''}</div>`}
  <p class="board-note">Leaderboard memuat ${rows.length} dari ${ROSTER.length} mahasiswa kelas ${esc(KELAS)} yang ${API.online?'sudah mengerjakan':'mengerjakan di browser ini'}.</p>`);
}

/* M6. Ringkasan materi */
function figHTML(f){
  if(!f) return '';
  if(f.t==='flow') return `<div class="fig-flow">${f.items.map((x,i)=>`${i?'<span class="fig-arrow" aria-hidden="true"></span>':''}<div class="fig-node" style="animation-delay:${i*90}ms"><b>${esc(x[0])}</b>${x[1]?`<small>${esc(x[1])}</small>`:''}</div>`).join('')}</div>`;
  if(f.t==='cols') return `<div class="fig-cols" style="--n:${f.cols.length}">${f.cols.map((c,i)=>`<div class="fig-col" style="animation-delay:${i*110}ms"><h4>${esc(c.h)}</h4><ul>${c.items.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>`;
  if(f.t==='stack') return `<div class="fig-stack">${f.items.map((x,i)=>`<div class="fig-layer" style="--w:${60+i*40/Math.max(1,f.items.length-1)}%;animation-delay:${i*100}ms"><b>${esc(x[0])}</b><small>${esc(x[1])}</small></div>`).join('')}</div>`;
  if(f.t==='hub') return `<div class="fig-hub"><div class="fig-center">${esc(f.c)}</div><div class="fig-sats">${f.items.map((x,i)=>`<span class="fig-sat" style="animation-delay:${i*80}ms">${esc(x)}</span>`).join('')}</div></div>`;
  if(f.t==='quad') return `<div class="fig-quad"><span class="qy">${esc(f.y[1])} ↑</span><div class="qgrid">${f.cells.map((x,i)=>`<div class="qcell ${x?'on':''}" style="animation-delay:${i*80}ms">${esc(x)}</div>`).join('')}</div><span class="qy">${esc(f.y[0])}</span><div class="qx"><span>← ${esc(f.x[0])}</span><span>${esc(f.x[1])} →</span></div></div>`;
  if(f.t==='eq') return `<div class="fig-eq"><div class="eq-row">${f.parts.map((x,i)=>/^[−+×=→÷]$/.test(x)?`<span class="eq-op">${x}</span>`:`<span class="eq-term" style="animation-delay:${i*70}ms">${esc(x)}</span>`).join('')}</div>${f.note?`<p class="eq-note">${esc(f.note)}</p>`:''}</div>`;
  return '';
}
const learnKey=()=>KEY.learn+userKey();
/** Progres baca seorang mahasiswa: {tm01: indeks bahasan terakhir, ...} */
function progressOf(nim){
  if(!API.online) return store.get(KEY.learn+nim,{});
  const o={}; REMOTE.progress.filter(r=>r.nim===nim).forEach(r=>o[r.tm]=r.slide); return o;
}
const learnGet=()=>progressOf(userKey());
function learnMark(tm,i){
  const cur=learnGet()[tm]??-1; if(i<=cur) return;
  if(API.online){
    const row=REMOTE.progress.find(r=>r.nim===userKey()&&r.tm===tm);
    if(row) row.slide=i; else REMOTE.progress.push({nim:userKey(),tm,slide:i});
    API.call('progress',{method:'POST',body:{tm,slide:i}}).catch(e=>{ if(e.status===401) handleApiError(e) });
  } else { const p=store.get(learnKey(),{}); p[tm]=i; store.set(learnKey(),p) }
}
function viewLearn(){
  S.reader=null; setCrumb('<b>Ringkasan Materi</b>');
  const prog=learnGet();
  mount(`<header class="page-head"><div>
    <p class="eyebrow">Ringkasan Materi · per pertemuan</p>
    <h1>Pelajari dulu, lalu latihan.</h1>
    <p class="lead">Materi setiap pertemuan dibagi per bahasan. Baca satu bahasan, tekan Lanjut, dan ulangi sampai selesai. Tombol panah ← → di keyboard juga bisa dipakai.</p>
  </div></header>
  <section class="cat-grid" aria-label="Materi per pertemuan">
    ${READY.map((c,i)=>{const n=(c.materi||[]).length, r=Math.min(n,(prog[c.id]??-1)+1);
      return `<button class="cat-card learn-card" style="--c:${c.color};animation-delay:${i*60}ms;min-height:0" data-learn="${c.id}" data-li="${r>=n?0:r}">
        <div class="cat-top"><span class="cat-ico">${icon(c.icon)}</span><span class="tm-no">TM ${c.no}</span></div>
        <div><h2>${esc(c.judul)}</h2><p class="full">${n} bahasan${c.sumber?' · '+esc(c.sumber):''}</p></div>
        <div class="learn-bar" aria-label="${r} dari ${n} bahasan dibaca"><span style="width:${n?r/n*100:0}%"></span></div>
        <div class="cat-foot"><span class="go">${r===0?'Mulai baca':r>=n?'Baca ulang':'Lanjutkan'} ${icon('arrow')}</span><p class="cat-score"><b>${r}/${n}</b>dibaca</p></div>
      </button>`}).join('')}
  </section>
  ${lockedGrid()}`);
}
function openReader(tm,i){ S.reader={tm,i:0,dir:1}; gotoSlide(i||0) }
function gotoSlide(i){
  const R=S.reader, c=tmById(R.tm), list=c.materi||[]; if(!list.length) return;
  i=Math.max(0,Math.min(list.length-1,i)); R.dir=i>=R.i?1:-1; R.i=i; learnMark(R.tm,i);
  const s=list[i], last=i===list.length-1;
  setCrumb(`Ringkasan Materi / <b>${esc(tmLabel(c))}</b>`);
  mount(`<section class="reader" id="reader" style="--c:${c.color}" aria-label="Ringkasan ${esc(c.judul)}">
    <div class="reader-top">
      <button class="btn-text" data-tab="learn">${icon('back')}Semua materi</button>
      <span class="chip chip-dot" style="--c:${c.color}">TM ${c.no} · ${esc(c.singkat||c.judul)}</span>
      <span class="reader-count num">${i+1} / ${list.length}</span>
    </div>
    <div class="reader-steps">${list.map((x,k)=>`<button class="rstep ${k===i?'cur':''} ${k<i?'done':''}" data-lgo="${k}" title="${esc(x.h)}" aria-label="Bahasan ${k+1}: ${esc(x.h)}"></button>`).join('')}</div>
    <article class="rcard ${R.dir<0?'back':''}">
      <div class="rtext">
        <p class="eyebrow" style="color:${c.color}">Bahasan ${i+1}</p>
        <h1>${esc(s.h)}</h1>
        <p class="rlead">${esc(s.lead)}</p>
        <ul class="rpts">${s.pts.map((p,k)=>`<li style="animation-delay:${120+k*70}ms">${esc(p)}</li>`).join('')}</ul>
      </div>
      <figure class="rfig"><div class="fig">${figHTML(s.fig)}</div>${s.key?`<figcaption><span>Ingat</span>${esc(s.key)}</figcaption>`:''}</figure>
    </article>
    <nav class="reader-nav" aria-label="Navigasi bahasan">
      <button class="btn btn-ghost" data-lnav="-1" ${i===0?'disabled':''}>${icon('back')}Sebelumnya</button>
      ${last?`<button class="btn btn-primary" data-tm="${c.id}">Mulai latihan soal ${icon('arrow')}</button>`:`<button class="btn btn-primary" data-lnav="1">Lanjut ${icon('arrow')}</button>`}
    </nav>
  </section>`);
}
function stepReader(d){ if(S.reader) gotoSlide(S.reader.i+d) }

/* M7. AKTIVITAS — poin keaktifan per pertemuan (satu rekaman bisa berisi beberapa poin)
   ---------------------------------------------------------
   • Data disimpan di database (tabel `aktivitas`) lewat /api/aktivitas.
   • Semua mahasiswa melihat leaderboard; hanya admin yang bisa rekam/ubah/hapus
     (diperiksa juga di server).
   • Mode offline: leaderboard aktivitas tidak tersedia.
   --------------------------------------------------------- */
S.akt = {tm:'all', edit:null, busy:false};
const aktData = () => API.online ? REMOTE.akt : [];
const aktName = nim => (ROSTER.find(m=>m.nim===nim)||{nama:nim}).nama;
const fmtPoin = x => (x>0?'+':'')+x.toLocaleString('id-ID');

/** Rekap per mahasiswa: total & rincian per pertemuan */
function aktBoard(tmFilter){
  const by={};
  aktData().filter(r=>tmFilter==='all'||String(r.tm)===String(tmFilter)).forEach(r=>{
    const u=by[r.nim]||(by[r.nim]={nim:r.nim,nama:aktName(r.nim),total:0,per:{},items:[],last:0});
    const pt=r.poin||1; u.total+=pt; u.per[r.tm]=(u.per[r.tm]||0)+pt; u.items.push(r); u.last=Math.max(u.last,r.t||0);
  });
  return Object.values(by).sort((a,b)=>b.total-a.total||a.nama.localeCompare(b.nama,'id'));
}

function aktFormHTML(){
  const ed=S.akt.edit?aktData().find(r=>r.id===S.akt.edit):null;
  const tms=(window.PP_JADWAL||[]).map(j=>{const t=tmById('tm'+String(j.no).padStart(2,'0')); return {no:j.no,judul:t&&t.ready?t.judul:(j.judul||'')}});
  const defTm=ed?ed.tm:(S.akt.tm!=='all'?+S.akt.tm:(READY.length?Math.max(...READY.map(t=>t.no)):1));
  return `<form class="panel akt-form" id="aktForm" autocomplete="off">
    <div class="panel-head"><h3>${ed?'Ubah rekaman':'Rekam aktivitas'}</h3><span>${ed?'Mengubah rekaman '+esc(aktName(ed.nim)):'Hanya admin yang dapat merekam'}</span></div>
    <div class="akt-grid">
      <div class="field"><label for="aktNim">Nama mahasiswa</label>
        <select id="aktNim" required><option value="">Pilih mahasiswa…</option>${ROSTER.slice().sort((a,b)=>a.nama.localeCompare(b.nama,'id')).map(m=>`<option value="${esc(m.nim)}" ${ed&&ed.nim===m.nim?'selected':''}>${esc(m.nama)}</option>`).join('')}</select></div>
      <div class="field"><label for="aktPoin">Jumlah poin</label>
        <input id="aktPoin" type="number" inputmode="numeric" min="1" max="100" step="1" required value="${ed?ed.poin:1}"></div>
      <div class="field"><label for="aktTm">Pertemuan</label>
        <select id="aktTm" required>${tms.map(t=>`<option value="${t.no}" ${t.no===defTm?'selected':''}>Pertemuan ${t.no}${t.judul?' · '+esc(t.judul):''}</option>`).join('')}</select></div>
      <div class="field akt-ket"><label for="aktKet">Keterangan <span class="opt-lbl">(opsional)</span></label>
        <input id="aktKet" maxlength="120" value="${ed?esc(ed.ket||''):''}" placeholder="mis. Menjawab pertanyaan dosen"></div>
    </div>
    <p class="field-err" id="aktErr" role="alert"></p>
    <div class="akt-actions">
      ${ed?`<button class="btn btn-ghost" type="button" data-act="akt-cancel">Batal</button>`:''}
      <button class="btn btn-primary" type="submit">${icon(ed?'check':'plus')}${ed?'Simpan perubahan':'Rekam poin'}</button>
    </div>
  </form>`;
}
function viewAkt(){
  setCrumb('<b>Aktivitas</b>');
  const all=aktData(), tmsWith=[...new Set(all.map(r=>r.tm))].sort((a,b)=>a-b);
  if(S.akt.tm!=='all'&&!tmsWith.includes(+S.akt.tm)) S.akt.tm='all';
  const f=S.akt.tm, rows=aktBoard(f), me=userKey(), cols=f==='all'?tmsWith:[+f];
  const top=rows.slice(0,3), podOrder=[1,0,2].filter(i=>top[i]);
  const totalPts=rows.reduce((s,r)=>s+r.total,0);
  const hist=all.filter(r=>f==='all'||String(r.tm)===String(f)).slice().sort((a,b)=>(b.t||0)-(a.t||0));
  mount(`
  <header class="page-head"><div>
    <p class="eyebrow">Poin Aktivitas · Kelas ${esc(KELAS)}${isAdmin()?' · Admin':''}</p>
    <h1>Leaderboard aktivitas</h1>
    <p class="lead">Poin keaktifan di kelas yang direkam per pertemuan. Ketuk nama untuk melihat rincian aktivitasnya.</p>
  </div></header>
  ${!API.online?`<div class="akt-status info">${icon('info')}<div><b>Leaderboard aktivitas tersedia di versi online.</b><p>Buka website lewat alamat Vercel agar data aktivitas dari database bisa ditampilkan.</p></div></div>`:''}
  ${isAdmin()?aktFormHTML():''}
  ${tmsWith.length?`<div class="filters"><div class="chips" role="group" aria-label="Pertemuan">
    <button class="fchip nodot" data-akt-tm="all" aria-pressed="${f==='all'}">Semua pertemuan</button>
    ${tmsWith.map(n=>`<button class="fchip nodot" data-akt-tm="${n}" aria-pressed="${String(f)===String(n)}">TM ${n}</button>`).join('')}
  </div></div>`:''}
  ${rows.length?`
  <section class="podium" aria-label="Tiga besar aktivitas">${podOrder.map(i=>{const r=top[i];return `
    <div class="pod ${i===0?'p1':''}" style="animation-delay:${i*80}ms">
      <span class="pod-rank">#${i+1}</span><span class="avatar">${esc(initials(r.nama))}</span>
      <span class="pod-name">${esc(r.nama)}</span><span class="pod-score">${r.total.toLocaleString('id-ID')}</span>
      <span class="chip">poin</span></div>`}).join('')}</section>
  <div class="table-wrap"><table class="akt-table">
    <thead><tr><th>#</th><th>Mahasiswa</th>${cols.map(n=>`<th class="c tmcol">TM ${n}</th>`).join('')}<th class="c">Total</th></tr></thead>
    <tbody>${rows.map((r,i)=>`
      <tr class="${r.nim===me?'me':''}"><td class="rank">${i+1}</td>
        <td><button class="akt-who" data-akt-row="${esc(r.nim)}" aria-expanded="false"><span class="avatar">${esc(initials(r.nama))}</span><span>${esc(r.nama)}${r.nim===me?' <span class="chip" style="height:20px;font-size:11px">Kamu</span>':''}<small>Terakhir ${r.last?fmtDate(r.last):'–'}</small></span>${icon('arrow','akt-caret')}</button></td>
        ${cols.map(n=>`<td class="c tmcol">${r.per[n]!=null?`<span class="pts-pill">${r.per[n].toLocaleString('id-ID')}</span>`:'<span class="muted">–</span>'}</td>`).join('')}
        <td class="c score-cell">${r.total.toLocaleString('id-ID')}</td></tr>
      <tr class="akt-detail" data-akt-detail="${esc(r.nim)}" hidden><td></td><td colspan="${cols.length+2}">
        ${cols.filter(n=>r.per[n]!=null).map(n=>`<div class="akt-tmblock"><p class="akt-tmhead"><b>Pertemuan ${n}</b><span>${r.per[n].toLocaleString('id-ID')} poin</span></p><ul>${r.items.filter(x=>x.tm===n).sort((a,b)=>(a.t||0)-(b.t||0)).map(x=>`<li><span class="pts-pill">+${x.poin||1}</span><span>${esc(x.ket||'Aktivitas kelas')}</span><time>${x.t?fmtDate(x.t):''}</time></li>`).join('')}</ul></div>`).join('')}
      </td></tr>`).join('')}</tbody>
  </table></div>
  <p class="board-note">${rows.length} dari ${ROSTER.length} mahasiswa memiliki poin · total ${totalPts.toLocaleString('id-ID')} poin · data langsung dari database.</p>`
  :(API.online?`<div class="empty">${icon('spark')}<p>${isAdmin()?'Belum ada rekaman. Mulai rekam poin lewat formulir di atas.':'Belum ada poin aktivitas yang direkam.'}</p></div>`:'')}
  ${isAdmin()&&hist.length?`<section class="panel" style="margin-top:22px">
    <div class="panel-head"><h3>Riwayat rekaman</h3><span>${hist.length} rekaman${f!=='all'?' · TM '+f:''}</span></div>
    <div class="table-wrap" style="box-shadow:none"><table>
      <thead><tr><th>Waktu</th><th>Mahasiswa</th><th class="c">TM</th><th class="c">Poin</th><th>Keterangan</th><th class="c">Aksi</th></tr></thead>
      <tbody>${hist.map(x=>`<tr class="${S.akt.edit===x.id?'me':''}"><td>${x.t?fmtDate(x.t):'–'}</td><td>${esc(aktName(x.nim))}</td><td class="c">${x.tm}</td><td class="c"><span class="pts-pill">+${x.poin||1}</span></td><td>${esc(x.ket||'–')}</td>
        <td class="c"><div class="row-act"><button class="icon-btn" data-akt-edit="${x.id}" aria-label="Ubah rekaman ${esc(aktName(x.nim))}">${icon('pencil')}</button><button class="icon-btn danger" data-akt-del="${x.id}" aria-label="Hapus rekaman ${esc(aktName(x.nim))}">${icon('trash')}</button></div></td></tr>`).join('')}</tbody>
    </table></div></section>`:''}`);
}
/** Simpan dari formulir: tambah baru (POST) atau perbarui rekaman yang sedang diubah (PUT) */
async function aktSubmit(){
  if(!isAdmin()||S.akt.busy) return;
  const nim=$('#aktNim').value, poin=Number($('#aktPoin').value), tm=+$('#aktTm').value, ket=$('#aktKet').value.trim();
  const err=m=>{$('#aktErr').textContent=m};
  if(!nim) return err('Pilih nama mahasiswa.');
  if(!Number.isInteger(poin)||poin<1||poin>100) return err('Jumlah poin harus bilangan bulat 1–100.');
  if(!(tm>=1&&tm<=14)) return err('Pilih pertemuan.');
  S.akt.busy=true; const btn=$('#aktForm button[type=submit]'); btn.disabled=true; btn.classList.add('is-busy');
  try{
    if(S.akt.edit){
      const r=await API.call('aktivitas',{method:'PUT',body:{id:S.akt.edit,nim,tm,poin,ket}});
      const i=REMOTE.akt.findIndex(x=>x.id===r.item.id); if(i>=0) REMOTE.akt[i]=r.item;
      toast(`Rekaman ${aktName(nim)} diperbarui.`);
    } else {
      const r=await API.call('aktivitas',{method:'POST',body:{nim,tm,poin,ket}});
      REMOTE.akt.push(r.item);
      toast(`+${poin} poin untuk ${aktName(nim)} · Pertemuan ${tm}.`);
    }
    S.akt.edit=null; S.akt.tm=String(tm); viewAkt();
    const sel=$('#aktNim'); if(sel) sel.focus();
  }catch(e){ if(!handleApiError(e)) err(e.message) }
  finally{ S.akt.busy=false; const b2=$('#aktForm button[type=submit]'); if(b2){ b2.disabled=false; b2.classList.remove('is-busy') } }
}
async function aktDelete(id){
  const r=REMOTE.akt.find(x=>x.id===id); if(!r) return;
  if(!confirm(`Hapus rekaman ${r.poin||1} poin ${aktName(r.nim)} (Pertemuan ${r.tm})${r.ket?' · '+r.ket:''}?`)) return;
  try{
    await API.call('aktivitas?id='+encodeURIComponent(id),{method:'DELETE'});
    REMOTE.akt=REMOTE.akt.filter(x=>x.id!==id); if(S.akt.edit===id) S.akt.edit=null;
    toast(`Rekaman ${aktName(r.nim)} dihapus.`); viewAkt();
  }catch(e){ handleApiError(e) }
}
document.addEventListener('submit',e=>{ if(e.target.id==='aktForm'){ e.preventDefault(); aktSubmit(); } });

/* ---------- N. ROUTING & EVENT ---------- */
function leaveQuizOk(){
  if(!S.quiz) return true;
  if(!confirm('Keluar dari pengerjaan? Progres paket ini tidak disimpan.')) return false;
  stopTimer(); S.quiz=null; return true;
}
function setTab(tab){
  if(!leaveQuizOk()) return;
  // Mode online: ambil data terbaru dulu untuk halaman yang memakai data kelas
  if(API.online&&['home','board','rekap','akt'].includes(tab)&&(!REMOTE.loaded||Date.now()-REMOTE.last>10000)){
    setNav(tab); mount(`<div class="loading">${icon('clock')}Memuat data kelas…</div>`);
    sync().then(()=>{ renderProfile(); renderTab(tab) }).catch(e=>{ if(!handleApiError(e,'Gagal memuat data')) renderTab(tab) });
    return;
  }
  renderTab(tab);
}
function renderTab(tab){
  setNav(tab); S.reader=null;
  if(tab==='rekap'&&S.role!=='tutor') tab='home';
  setNav(tab);
  ({home:viewHome,learn:viewLearn,board:viewBoard,rekap:viewRekap,akt:viewAkt})[tab]();
}
document.addEventListener('click',e=>{
  const el=e.target.closest('button,[data-act]');
  if(!el){ if(!e.target.closest('#notifPanel')&&!e.target.closest('#bellBtn')) toggleNotif(false); return; }
  if(!el.closest('#notifPanel')&&el.id!=='bellBtn') toggleNotif(false);
  const d=el.dataset;
  // Navigasi halaman depan ⇄ gerbang masuk
  if(d.go==='gate') return showGate();
  if(d.go==='landing') return showLanding();
  if(el.closest('#gate,#landing,#pinDlg')) return;
  if(d.role) return switchRole(d.role);
  // Menu Aktivitas
  if(d.aktTm){ S.akt.tm=d.aktTm; return viewAkt() }
  if(d.aktRow){ const r=$(`[data-akt-detail="${d.aktRow}"]`); if(r){ r.hidden=!r.hidden; el.setAttribute('aria-expanded',!r.hidden) } return }
  if(d.aktEdit&&isAdmin()){ S.akt.edit=d.aktEdit; viewAkt(); setTimeout(()=>{const f=$('#aktForm'); f&&f.scrollIntoView({behavior:'smooth',block:'center'})},50); return }
  if(d.aktDel&&isAdmin()) return aktDelete(d.aktDel);
  if(d.tab) return setTab(d.tab);
  if(d.learn){ if(!leaveQuizOk()) return; setNav('learn'); return openReader(d.learn,+(d.li||0)) }
  if(d.lnav) return stepReader(+d.lnav);
  if(d.lgo!==undefined) return gotoSlide(+d.lgo);
  if(d.tm){ if(!leaveQuizOk()) return; S.reader=null; setNav('home'); return viewTm(d.tm) }
  if(d.start){ const [c,p]=d.start.split(':'); if(S.quiz&&!leaveQuizOk()) return; setNav('home'); return startQuiz(c,+p) }
  if(d.opt!==undefined) return choose(+d.opt);
  if(d.mode){ S.board.mode=d.mode; return viewBoard() }
  if(d.btm){ S.board.tm=d.btm; return viewBoard() }
  if(d.bpkg){ S.board.pkg=+d.bpkg; return viewBoard() }
  if(d.board){ const [c,p]=d.board.split(':'); S.board={mode:'pkg',tm:c,pkg:+p}; return setTab('board') }
  if(el.id==='nextBtn') return nextQ();
  if(el.id==='bellBtn') return toggleNotif();
  if(el.id==='notifClear'){ store.set(notifKey(),[]); renderNotifList(); renderBell(); return }
  switch(d.act){
    case 'home': return viewHome();
    case 'quit': if(leaveQuizOk()) viewTm(S.view.tm||READY[0].id); return;
    case 'csv': return downloadCSV();
    case 'akt-cancel': S.akt.edit=null; return viewAkt();
    case 'review': { const r=$('#review'); r.hidden=false; window.scrollTo({top:r.offsetTop-80,behavior:'smooth'}); return }
    case 'logout': if(!leaveQuizOk()) return; return forceRelogin();
  }
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape') toggleNotif(false);
  if(e.target.matches('input,textarea,select')) return;
  if(S.reader&&$('#reader')){ if(e.key==='ArrowRight'){stepReader(1);return} if(e.key==='ArrowLeft'){stepReader(-1);return} }
  if(!S.quiz) return;
  const k=e.key.toUpperCase(), i=LETTERS.indexOf(k), n='123456'.indexOf(k);
  if(i>=0&&k.length===1) choose(i); else if(n>=0) choose(n);
  else if(e.key==='Enter'&&S.quiz.answers[S.quiz.i]){ e.preventDefault(); nextQ() }
});

/* ---------- O. LOGIN (nama + NIM dari daftar kelas) ---------- */
function setupGate(){
  $('#gateCats').innerHTML=READY.map(c=>`<span>TM ${c.no} · ${esc(c.singkat||c.judul)}</span>`).join('')||'<span>Materi menyusul</span>';
  $('#gateRoster').textContent=`${ROSTER.length} mahasiswa terdaftar · Kelas ${KELAS}`;
  const sel=$('#inName');
  sel.innerHTML='<option value="">Pilih namamu…</option>'+ROSTER.slice().sort((a,b)=>a.nama.localeCompare(b.nama,'id')).map(m=>`<option value="${esc(m.nim)}">${esc(m.nama)}</option>`).join('');
}
/** Akun admin memakai kata sandi; akun lain memakai NIM */
function syncGateField(){
  const adm=$('#inName').value===ADMIN_NIM, inp=$('#inNim');
  $('label[for=inNim]').textContent=adm?'Kata sandi admin':'NIM';
  inp.type=adm?'password':'text'; inp.inputMode=adm?'text':'numeric';
  inp.maxLength=adm?64:12; inp.placeholder=adm?'Kata sandi':'10 digit NIM';
  $('#gateErr').textContent='';
}
$('#inName').addEventListener('change',()=>{ $('#inNim').value=''; syncGateField(); });
$('#gateForm').addEventListener('submit',async e=>{
  e.preventDefault();
  const pickNim=$('#inName').value, raw=$('#inNim').value, adm=pickNim===ADMIN_NIM;
  const err=m=>{$('#gateErr').textContent=m};
  if(!pickNim){ err('Pilih namamu dari daftar kelas.'); $('#inName').focus(); return }
  if(!raw){ err(adm?'Masukkan kata sandi admin.':'Masukkan NIM untuk konfirmasi.'); $('#inNim').focus(); return }
  const m=ROSTER.find(x=>x.nim===pickNim);
  if(!m){ err('Nama tidak terdaftar.'); return }
  const btn=$('#gateForm button[type=submit]');
  if(API.online){
    // Mode online: NIM / kata sandi diperiksa server, hasilnya token login
    btn.disabled=true; err('');
    try{ const r=await API.call('login',{method:'POST',body:{nim:m.nim,secret:raw}}); API.setToken(r.token); S.user=r.user; }
    catch(e2){ err(e2.message); $('#inNim').select(); return }
    finally{ btn.disabled=false }
  } else {
    if(adm){ err('Akun admin hanya bisa masuk di versi online (Vercel).'); return }
    if(m.nim!==raw.replace(/\D/g,'')){ err('NIM tidak cocok dengan nama yang dipilih.'); $('#inNim').focus(); return }
    S.user={nim:m.nim,nama:m.nama,admin:false};
  }
  store.set(KEY.user,S.user); S.role='mahasiswa'; store.set(KEY.role,'mahasiswa');
  if(!getNotifs().length) pushNotifSilent(`Selamat datang, ${m.nama.split(' ')[0]}! Pilih pertemuan di menu Latihan Soal untuk memulai.`);
  boot();
});
function pushNotifSilent(text){ const list=getNotifs(); list.unshift({text,type:'info',t:Date.now(),read:false}); store.set(notifKey(),list) }

/* ---------- O2. DIALOG PIN TUTOR ---------- */
$('#pinForm').addEventListener('submit',async e=>{
  e.preventDefault();
  const btn=$('#pinForm button[type=submit]'); btn.disabled=true;
  try{
    const r=await API.call('role',{method:'POST',body:{role:'tutor',pin:$('#pinIn').value.trim()}});
    API.setToken(r.token); await sync(true); $('#pinDlg').close(); applyRole('tutor');
  }catch(err){ if(err.status===401&&/Sesi/.test(err.message)){ $('#pinDlg').close(); return handleApiError(err) } $('#pinErr').textContent=err.message; $('#pinIn').select(); }
  finally{ btn.disabled=false }
});
$('#pinCancel').addEventListener('click',()=>$('#pinDlg').close());

/* ---------- O3. HALAMAN DEPAN ⇄ GERBANG ---------- */
function showLanding(){ $('#app').hidden=true; $('#gate').hidden=true; $('#landing').hidden=false; window.scrollTo(0,0); window.dispatchEvent(new Event('scroll')); }
function showGate(){ $('#landing').hidden=true; $('#app').hidden=true; $('#gate').hidden=false; setupGate(); syncGateField(); $('#inNim').value=''; $('#gateErr').textContent=''; window.scrollTo(0,0); setTimeout(()=>$('#inName').focus(),60); }

/** Beri notifikasi bila ada pertemuan baru sejak kunjungan terakhir pengguna ini */
function notifyNewTm(){
  const k=KEY.seen+userKey(), seen=store.get(k,null), ids=READY.map(t=>t.id);
  if(seen) READY.filter(t=>!seen.includes(t.id)).forEach(t=>pushNotif(`Materi baru: ${tmLabel(t)} · ${t.judul} sudah tersedia.`,'info'));
  store.set(k,ids);
}

/* ---------- P. BOOT ---------- */
let clockId=null;
/** Keluar: hapus sesi lalu kembali ke halaman depan / gerbang */
function forceRelogin(msg){
  stopTimer(); S.quiz=null; store.set(KEY.user,null); store.set(KEY.role,'mahasiswa'); API.setToken(null);
  S.user=null; S.role='mahasiswa'; REMOTE.loaded=false; toggleNotif(false);
  if(msg){ showGate(); $('#gateErr').textContent=msg } else boot();
}
function boot(){
  if(!S.user){ showLanding(); return; }
  if(API.online&&!API.token){ forceRelogin('Silakan masuk lagi untuk menyambungkan akunmu ke database.'); return; }
  if(!API.online&&S.user.admin){ S.user={...S.user,admin:false} }
  $('#gate').hidden=true; $('#landing').hidden=true; $('#app').hidden=false;
  notifyNewTm(); renderProfile(); renderBell();
  tickClock(); if(!clockId) clockId=setInterval(tickClock,1000);
  setTab('home');
}
function hydrateIcons(root=document){ $$('[data-icon]',root).forEach(el=>{el.outerHTML=icon(el.dataset.icon,el.className)}) }
window.PPApp={buildQuiz,TMS,API}; // untuk pemeriksaan
hydrateIcons();
API.detect().then(()=>{ document.documentElement.dataset.mode=API.online?'online':'offline'; boot(); });
})();
