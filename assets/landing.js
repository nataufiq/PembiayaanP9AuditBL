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
    if(el.classList.contains('timeline')) placeRunner(el);
    if(el.id==='apbnFlow') flowPlay(true);
  }),{threshold:.18});
  $$('.reveal,.watch',land).forEach(el=>io.observe(el));
  // Aliran titik di diagram APBN hanya bergerak saat diagram terlihat (hemat baterai)
  const flowEl=$('#apbnFlow',land);
  if(flowEl) new IntersectionObserver(es=>es.forEach(en=>flowPlay(en.isIntersecting&&flowEl.classList.contains('shown'))),{threshold:0}).observe(flowEl);
  window.addEventListener('resize',()=>{ const t=$('#lTimeline'); if(t&&t.classList.contains('shown')) placeRunner(t,true) });
}
function countUp(el){
  const to=+el.dataset.count, sup=el.querySelector('sup'), dur=reduce?1:1400, t0=performance.now();
  (function f(now){ const p=Math.min(1,(now-t0)/dur), v=Math.round((1-Math.pow(1-p,4))*to);
    el.firstChild.nodeValue=v.toLocaleString('id-ID'); if(p<1) requestAnimationFrame(f); })(t0);
  if(sup) el.appendChild(sup);
}

/* ---------- 5b. LINIMASA: garis terisi & penanda berjalan ke pertemuan terakhir yang tersedia ---------- */
function placeRunner(tl,instant){
  const dots=$$('.tl',tl), ready=dots.filter(d=>d.classList.contains('ready')), last=ready[ready.length-1];
  if(!last) return;
  // offsetLeft/offsetTop dipakai (bukan getBoundingClientRect) agar tidak terpengaruh animasi translate
  const x=last.offsetLeft+last.offsetWidth/2, y=last.offsetTop-19;   // pusat titik (25px di atas label)
  tl.style.setProperty('--done-px',x+'px'); tl.style.setProperty('--run-y',y+'px');
  if(instant) tl.classList.add('ran'); else setTimeout(()=>tl.classList.add('ran'),reduce?0:1500);
}

/* ---------- 5c. DIAGRAM ALUR PEMBIAYAAN APBN (SVG) ----------
   Dua tata letak: lebar (desktop) dan tegak (HP). Titik-titik mengalir di sepanjang
   garis memakai <animateMotion>, dijeda bila diagram tidak terlihat. */
const FLOW = {
  wide:{vb:'0 0 1000 450', nodes:[
    {id:'in', x:30, y:40, w:250,h:150,t:'Pendapatan negara',l:['Perpajakan','PNBP','Hibah'],k:'blue'},
    {id:'apbn',cx:500,cy:115,r:72,t:'APBN',l:['Anggaran negara'],k:'hub'},
    {id:'out',x:720,y:40, w:250,h:150,t:'Belanja negara',l:['Belanja pemerintah pusat','Transfer ke daerah'],k:'blue'},
    {id:'def',x:720,y:290,w:250,h:120,t:'Defisit',l:['Belanja > pendapatan'],k:'red'},
    {id:'fin',x:375,y:290,w:250,h:120,t:'Pembiayaan anggaran',l:['Menutup defisit'],k:'amber'},
    {id:'ins',x:30, y:290,w:250,h:120,t:'Instrumen utama',l:['SBN (SUN & SBSN)','Pinjaman DN & LN'],k:'amber'}],
   edges:[
    {d:'M280 115 L428 115',lab:'dihimpun',lx:354,ly:102,c:'blue',dur:2.4},
    {d:'M572 115 L720 115',lab:'dibelanjakan',lx:646,ly:102,c:'blue',dur:2.4},
    {d:'M845 190 L845 290',lab:'bila kurang',lx:858,ly:244,c:'red',dur:1.8,anchor:'start'},
    {d:'M720 350 L625 350',lab:'ditutup',lx:672,ly:337,c:'amber',dur:1.8},
    {d:'M280 350 L375 350',lab:'diterbitkan',lx:327,ly:337,c:'amber',dur:1.8},
    {d:'M500 290 L500 187',lab:'masuk ke APBN',lx:512,ly:244,c:'amber',dur:1.8,anchor:'start'}]},
  tall:{vb:'0 0 380 860', nodes:[
    {id:'in', x:40,y:20, w:280,h:120,t:'Pendapatan negara',l:['Perpajakan · PNBP · Hibah'],k:'blue'},
    {id:'apbn',cx:180,cy:250,r:62,t:'APBN',l:['Anggaran negara'],k:'hub'},
    {id:'out',x:40,y:360,w:280,h:110,t:'Belanja negara',l:['Pemerintah pusat · TKD'],k:'blue'},
    {id:'def',x:40,y:520,w:280,h:90,t:'Defisit',l:['Belanja > pendapatan'],k:'red'},
    {id:'fin',x:40,y:660,w:280,h:90,t:'Pembiayaan anggaran',l:['Menutup defisit'],k:'amber'},
    {id:'ins',x:40,y:790,w:280,h:60,t:'SBN · Pinjaman',l:[],k:'amber'}],
   edges:[
    {d:'M180 140 L180 188',c:'blue',dur:1.4},
    {d:'M180 312 L180 360',c:'blue',dur:1.4},
    {d:'M180 470 L180 520',c:'red',dur:1.4},
    {d:'M180 610 L180 660',c:'amber',dur:1.4},
    {d:'M180 790 L180 750',c:'amber',dur:1.2},
    {d:'M320 705 C372 705 372 250 242 250',lab:'masuk ke APBN',lx:346,ly:560,c:'amber',dur:2.6,anchor:'middle',rot:true}]}
};
function flowSVG(L,tag){
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const nodes=L.nodes.map((n,i)=>{
    const d=`style="--d:${(i*0.14).toFixed(2)}s"`;
    if(n.k==='hub') return `<g class="fn hub" ${d}><circle class="hub-ring" cx="${n.cx}" cy="${n.cy}" r="${n.r+14}"/><circle class="hub-core" cx="${n.cx}" cy="${n.cy}" r="${n.r}"/>
      <text x="${n.cx}" y="${n.cy+2}" class="ft hub-t">${esc(n.t)}</text><text x="${n.cx}" y="${n.cy+24}" class="fl hub-l">${esc(n.l[0])}</text></g>`;
    const cx=n.x+n.w/2, top=n.y+(n.l.length?34:n.h/2+6);
    return `<g class="fn ${n.k}" ${d}><rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="18"/><rect class="fbar" x="${n.x}" y="${n.y}" width="6" height="${n.h}" rx="3"/>
      <text x="${cx}" y="${top}" class="ft">${esc(n.t)}</text>${n.l.map((t,j)=>`<text x="${cx}" y="${top+26+j*22}" class="fl">${esc(t)}</text>`).join('')}</g>`;
  }).join('');
  const edges=L.edges.map((e,i)=>{
    const id=`fe-${tag}-${i}`, begin=(0.9+i*0.18).toFixed(2);
    const dots=[0,1,2].map(k=>`<circle r="4.5" class="fdot ${e.c}" visibility="hidden"><set attributeName="visibility" to="visible" begin="${(+begin+k*e.dur/3).toFixed(2)}s"/><animateMotion dur="${e.dur}s" begin="${(+begin+k*e.dur/3).toFixed(2)}s" repeatCount="indefinite" rotate="auto"><mpath href="#${id}"/></animateMotion></circle>`).join('');
    const lab=e.lab?`<text x="${e.lx}" y="${e.ly}" class="flab" text-anchor="${e.anchor||'middle'}" ${e.rot?`transform="rotate(-90 ${e.lx} ${e.ly})"`:''}>${esc(e.lab)}</text>`:'';
    return `<g class="fe ${e.c}" style="--d:${(0.5+i*0.15).toFixed(2)}s"><path id="${id}" d="${e.d}" pathLength="100"/>${lab}${dots}</g>`;
  }).join('');
  return `<svg class="flow-svg ${tag}" viewBox="${L.vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${edges}${nodes}</svg>`;
}
function buildFlow(){
  const el=$('#apbnFlow'); if(!el) return;
  el.innerHTML=flowSVG(FLOW.wide,'wide')+flowSVG(FLOW.tall,'tall');
  $$('svg',el).forEach(s=>{ try{ s.pauseAnimations(); s.setCurrentTime(0) }catch(e){} });
}
let flowOn=false;
function flowPlay(on){
  if(reduce) on=false;
  if(on===flowOn) return; flowOn=on;
  $$('#apbnFlow svg').forEach(s=>{ try{ on?s.unpauseAnimations():s.pauseAnimations() }catch(e){} });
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
    tl.innerHTML=jadwal.map((j,i)=>{const d=data['tm'+String(j.no).padStart(2,'0')];
      return `<div class="tl ${d?'ready':''}" style="--i:${i}"><b>TM ${j.no}</b><span>${d?(d.singkat||d.judul):'Menyusul'}</span></div>`}).join('')+'<span class="tl-runner" aria-hidden="true"></span>';
    tl.dataset.done=(jadwal.length>1?(ready.length? (Math.max(...ready.map(r=>r.no))-1)/(jadwal.length-1)*100:0):0)+'%';
  }
  const tmList=$('#heroTm'); if(tmList) tmList.textContent=ready.length+' dari '+jadwal.length;
}

/* ---------- MULAI ---------- */
document.addEventListener('click',e=>{ if(e.target.closest('[data-theme-toggle]')) PPTheme.toggle(); });
document.addEventListener('pp:intro-done',()=>{ const l=$('#landing'); if(l) requestAnimationFrame(()=>l.classList.add('is-in')); });
fillData(); buildFlow(); initLanding(); runIntro();
})();
