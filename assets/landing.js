/* =========================================================
   LANDING.JS — intro (splash) + animasi halaman depan
   ---------------------------------------------------------
   Tanpa library eksternal agar tetap ringan & bisa offline.
   Bagian:
   1. Tema gelap/terang (dipakai juga oleh app.js)
   2. Intro: logo tergambar, kata berganti, hitungan 0→100, tirai
   3. Dodecahedron 3D (CSS 3D, 12 sisi pentagon)
   4. Efek scroll: objek membesar & memudar, navbar berubah
   5. Parallax kursor, sorotan kartu, reveal, hitung naik
   6. Isi dinamis dari data (statistik, linimasa)
   ========================================================= */
(function(){
'use strict';
const $ = (s,el=document)=>el.querySelector(s);
const $$ = (s,el=document)=>[...el.querySelectorAll(s)];
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 1. TEMA ---------- */
const THEME_KEY='ppl.theme';
const PPTheme = window.PPTheme = {
  get(){ return document.documentElement.dataset.theme==='dark'?'dark':'light' },
  set(t){
    document.documentElement.dataset.theme=t;
    try{localStorage.setItem(THEME_KEY,t)}catch(e){}
    $$('[data-theme-toggle]').forEach(b=>b.setAttribute('aria-label',t==='dark'?'Ganti ke tema terang':'Ganti ke tema gelap'));
  },
  toggle(){ this.set(this.get()==='dark'?'light':'dark') }
};
PPTheme.set(PPTheme.get()); // sinkronkan label tombol

/* ---------- 2. INTRO / SPLASH ---------- */
const intro=$('#intro');
function finishIntro(){
  if(!intro||intro.dataset.done) return;
  intro.dataset.done='1';
  document.dispatchEvent(new CustomEvent('pp:intro-done'));
  if(reduce){ intro.hidden=true; return; }
  intro.classList.add('leaving');
  intro.addEventListener('animationend',()=>{ intro.hidden=true; },{once:true});
}
function runIntro(){
  if(!intro) return document.dispatchEvent(new CustomEvent('pp:intro-done'));
  const words=$$('.intro-words span',intro), count=$('#introCount'), bar=$('.intro-bar i',intro);
  const DUR = reduce ? 300 : 2600;              // lama intro (ms)
  const t0=performance.now();
  // Kata berganti setiap ~620 ms
  let wi=0; words[0]&&words[0].classList.add('in');
  const wordTimer=setInterval(()=>{
    if(wi>=words.length-1) return clearInterval(wordTimer);
    words[wi].classList.replace('in','out'); wi++; words[wi].classList.add('in');
  }, reduce?80:620);
  // Hitungan 0→100 dengan easing
  const ease=t=>1-Math.pow(1-t,3);
  (function tick(now){
    const p=Math.min(1,(now-t0)/DUR), v=Math.round(ease(p)*100);
    if(count) count.firstChild.nodeValue=v;
    if(bar) bar.style.width=v+'%';
    if(p<1 && !intro.dataset.done) requestAnimationFrame(tick); else setTimeout(finishIntro, reduce?0:180);
  })(t0);
  // Lewati: tombol, klik di mana saja, atau tombol keyboard
  const skip=()=>{ clearInterval(wordTimer); finishIntro(); };
  intro.addEventListener('click',skip);
  document.addEventListener('keydown',function k(e){ if(!intro.dataset.done){ skip(); } document.removeEventListener('keydown',k); });
}

/* ---------- 3. DODECAHEDRON 3D ----------
   Titik sudut dodecahedron: (±1,±1,±1), (0,±1/φ,±φ), (±1/φ,±φ,0), (±φ,0,±1/φ).
   Tiap sisi (pentagon) = 5 titik sudut dengan proyeksi terbesar pada arah normalnya.
   Sisi ditempatkan dengan matrix3d: sumbu-x menuju satu titik sudut, sumbu-z = normal. */
function buildDodeca(el,size){
  if(!el) return;
  const P=(1+Math.sqrt(5))/2, iP=1/P, V=[];
  for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])V.push([x,y,z]);
  for(const a of [-1,1])for(const b of [-1,1]){V.push([0,a*iP,b*P]);V.push([a*iP,b*P,0]);V.push([a*P,0,b*iP]);}
  // Normal sisi = titik sudut ikosahedron dual: (0,±φ,±1), (±φ,±1,0), (±1,0,±φ)
  const N=[]; for(const a of [-1,1])for(const b of [-1,1]){N.push([0,a*P,b]);N.push([a*P,b,0]);N.push([a,0,b*P]);}
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const nrm=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)}, cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const S=size/(2*Math.sqrt(3));                    // skala: jari-jari luar = √3 → diameter = size px
  const R=1.0515*S;                                 // jari-jari pentagon (unit edge 2/φ)
  const pts=k=>[0,1,2,3,4].map(i=>{const a=i*2*Math.PI/5;return (R*k*Math.cos(a)).toFixed(1)+','+(R*k*Math.sin(a)).toFixed(1)}).join(' ');
  const svg=`<svg width="${2*R}" height="${2*R}" viewBox="${-R} ${-R} ${2*R} ${2*R}" style="left:${-R}px;top:${-R}px"><polygon class="pent" points="${pts(1)}"/><polygon class="pent-in" points="${pts(.55)}"/></svg>`;
  el.innerHTML=N.map(n0=>{
    const n=nrm(n0), vs=V.map(v=>[v,dot(v,n)]).sort((a,b)=>b[1]-a[1]).slice(0,5).map(x=>x[0]);
    const c=vs.reduce((s,v)=>[s[0]+v[0]/5,s[1]+v[1]/5,s[2]+v[2]/5],[0,0,0]);
    const u=nrm(sub(vs[0],c)), w=cross(n,u);
    const m=[u[0],u[1],u[2],0, w[0],w[1],w[2],0, n[0],n[1],n[2],0, c[0]*S,c[1]*S,c[2]*S,1].map(x=>+x.toFixed(4));
    return `<div class="face" style="transform:matrix3d(${m.join(',')})">${svg}</div>`;
  }).join('');
}

/* ---------- 4–5. INTERAKSI HALAMAN DEPAN ---------- */
function initLanding(){
  const land=$('#landing'); if(!land) return;
  const wrap=$('.dodeca-wrap',land), nav=$('.l-nav',land), hero=$('.hero',land);
  buildDodeca($('.dodeca',land), window.innerWidth<860?190:300);

  // Scroll: navbar padat + objek 3D membesar & memudar (mirip efek ScrollTrigger)
  let mx=0,my=0,sc=1,op=1;
  const apply=()=>{ if(wrap){ wrap.style.transform=`rotateX(${-my*14}deg) rotateY(${mx*18}deg) scale(${sc})`; wrap.style.opacity=op; } };
  const onScroll=()=>{
    if(land.hidden) return;
    const y=window.scrollY, h=hero?hero.offsetHeight:800, p=Math.min(1,y/h);
    nav&&nav.classList.toggle('scrolled',y>30);
    if(!reduce){ sc=1+p*1.6; op=1-p*.9; apply(); }
  };
  window.addEventListener('scroll',onScroll,{passive:true}); onScroll();

  // Parallax kursor pada hero
  if(hero && !reduce) hero.addEventListener('pointermove',e=>{
    const r=hero.getBoundingClientRect(); mx=(e.clientX-r.left)/r.width-.5; my=(e.clientY-r.top)/r.height-.5; apply();
    $$('.chip-float',hero).forEach((c,i)=>c.style.transform=`translate(${mx*(10+i*6)}px,${my*(10+i*6)}px)`);
  });

  // Sorotan kartu fitur mengikuti kursor
  $$('.feat',land).forEach(card=>card.addEventListener('pointermove',e=>{
    const r=card.getBoundingClientRect(); card.style.setProperty('--mx',(e.clientX-r.left)+'px'); card.style.setProperty('--my',(e.clientY-r.top)+'px');
  }));

  // Reveal saat elemen masuk layar + hitung naik untuk angka statistik
  const io=new IntersectionObserver(es=>es.forEach(en=>{
    if(!en.isIntersecting) return;
    const el=en.target; el.classList.add('shown'); io.unobserve(el);
    $$('[data-count]',el).forEach(countUp);
    if(el.classList.contains('timeline')) el.style.setProperty('--done',el.dataset.done||'0%');
  }),{threshold:.18});
  $$('.reveal',land).forEach(el=>io.observe(el));
}
function countUp(el){
  const to=+el.dataset.count, sup=el.querySelector('sup'), dur=reduce?1:1400, t0=performance.now();
  (function f(now){ const p=Math.min(1,(now-t0)/dur), v=Math.round((1-Math.pow(1-p,4))*to);
    el.firstChild.nodeValue=v.toLocaleString('id-ID'); if(p<1) requestAnimationFrame(f); })(t0);
  if(sup) el.appendChild(sup);
}

/* ---------- 6. ISI DINAMIS ---------- */
function fillData(){
  const jadwal=window.PP_JADWAL||[], data=(window.PP&&PP.data)||{};
  const ready=jadwal.filter(j=>data['tm'+String(j.no).padStart(2,'0')]);
  let soal=0; ready.forEach(j=>{const d=data['tm'+String(j.no).padStart(2,'0')]; soal+=(d.concept||[]).length+(d.cls||[]).reduce((s,p)=>s+p.items.length,0)});
  const set=(id,v)=>{const el=document.getElementById(id); if(el) el.dataset.count=v};
  set('stTm',jadwal.length); set('stReady',ready.length); set('stSoal',soal); set('stMhs',(window.PP_MAHASISWA||[]).length);
  const tl=$('#lTimeline');
  if(tl){
    tl.innerHTML=jadwal.map(j=>{const d=data['tm'+String(j.no).padStart(2,'0')];
      return `<div class="tl ${d?'ready':''}"><b>TM ${j.no}</b><span>${d?(d.singkat||d.judul):'Menyusul'}</span></div>`}).join('');
    tl.dataset.done=(jadwal.length>1?(ready.length? (Math.max(...ready.map(r=>r.no))-1)/(jadwal.length-1)*100:0):0)+'%';
  }
  const tmList=$('#heroTm'); if(tmList) tmList.textContent=ready.length+' dari '+jadwal.length;
}

/* ---------- MULAI ---------- */
document.addEventListener('click',e=>{ if(e.target.closest('[data-theme-toggle]')) PPTheme.toggle(); });
document.addEventListener('pp:intro-done',()=>{ const l=$('#landing'); if(l) requestAnimationFrame(()=>l.classList.add('is-in')); });
fillData(); initLanding(); runIntro();
})();
