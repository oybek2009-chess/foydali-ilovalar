/* ====== O‘lchov asboblari ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,num,uid,fdate,debounce,toast,modal,confirmBox,promptBox,copy}=FI;
const K='asboblar';
const DEF_PPM=96/25.4;/* CSS standarti: 1 dyuym = 96 px */
const CARD=[85.6,53.98];/* ISO/IEC 7810 ID-1 bank kartasi, mm */
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const raf=f=>(window.requestAnimationFrame?window.requestAnimationFrame(f):setTimeout(f,16));
const caf=id=>{if(window.cancelAnimationFrame)window.cancelAnimationFrame(id);else clearTimeout(id)};
const n1=x=>num(x,1),n2=x=>num(x,2);
const sgn=x=>(x>0?'+':x<0?'−':'')+num(Math.abs(x),1);

/* ---------- sof funksiyalar ---------- */
const DIRS=['Shimol','Shimoli-sharq','Sharq','Janubi-sharq','Janub','Janubi-g‘arb','G‘arb','Shimoli-g‘arb'];
const DIRS_S=['Sh','ShSq','Sq','JSq','J','JG‘','G‘','ShG‘'];
const norm360=a=>((a%360)+360)%360;
const dirName=a=>DIRS[Math.round(norm360(a)/45)%8];
const dirShort=a=>DIRS_S[Math.round(norm360(a)/45)%8];
const angDiff=(a,b)=>((b-a)%360+540)%360-180;/* a dan b gacha eng qisqa burilish (−180…180) */
function headingFrom(e,screenAngle){let h=null;if(e&&typeof e.webkitCompassHeading=='number'&&!isNaN(e.webkitCompassHeading))h=e.webkitCompassHeading;
 else if(e&&e.alpha!=null&&(e.absolute||e.type=='deviceorientationabsolute'))h=360-e.alpha;if(h==null)return null;return norm360(h+(screenAngle||0))}
/* RMS → taxminiy dB SPL */
function rmsOf(buf){let s=0;for(let i=0;i<buf.length;i++)s+=buf[i]*buf[i];return Math.sqrt(s/(buf.length||1))}
function dbFromRms(rms,off){const fs=20*Math.log10(Math.max(rms,1e-7));return clamp(fs+90+(+off||0),0,140)}
function leq(arr){if(!arr.length)return NaN;let s=0;for(const x of arr)s+=Math.pow(10,x/10);return 10*Math.log10(s/arr.length)}
const REF=[[0,'Eshitish chegarasi'],[10,'Nafas olish'],[20,'Barglar shitirlashi'],[30,'Pichirlash'],[40,'Tinch kutubxona'],[50,'Tinch ofis, yomg‘ir'],[60,'Oddiy suhbat'],[70,'Changyutgich, gavjum restoran'],[80,'Ko‘cha harakati'],[90,'Mototsikl, maishiy blender'],[100,'Metro, perforator'],[110,'Konsert, avtomobil signali yaqinda'],[120,'Momaqaldiroq, sirena'],[130,'Og‘riq chegarasi']];
const refOf=db=>{let r=REF[0];for(const x of REF)if(db>=x[0]-5)r=x;return r};
const dbColor=db=>db<55?'var(--ok)':db<75?'var(--warn)':db<85?'var(--acc)':'var(--bad)';
/* daraja: qiyalik va pufak siljishi */
function bubble(x,y,max){const r=Math.hypot(x,y);const k=r>max?max/r:1;return{bx:-x/max*k,by:-y/max*k,tilt:r}}
const edgeAngle=(ax,ay)=>Math.atan2(ax,ay)*180/Math.PI;
const nearestDev=a=>{const n=Math.round(a/90)*90;return a-n};
/* kalibrlash */
const ppmFromCard=(px,mm)=>px/mm;
const ppmFromDiag=(wpx,hpx,inch)=>Math.hypot(wpx,hpx)/(inch*25.4);
/* chizg‘ich bo‘linmalari */
function ticksCm(lenPx,ppm){const out=[];const n=Math.floor(lenPx/ppm);for(let i=0;i<=n;i++)out.push({p:i*ppm,k:i%10==0?2:i%5==0?1:0,lab:i%10==0?String(i/10):''});return out}
function ticksIn(lenPx,ppm){const st=ppm*25.4/16;const out=[];const n=Math.floor(lenPx/st);for(let i=0;i<=n;i++)out.push({p:i*st,k:i%16==0?4:i%8==0?3:i%4==0?2:i%2==0?1:0,lab:i%16==0?String(i/16):''});return out}
/* burchak */
const ptAngle=(x,y,cx,cy)=>norm360(Math.atan2(cy-y,x-cx)*180/Math.PI);

/* ---------- ma’lumot ---------- */
function base(){return{v:1,ui:{tab:'chiz'},cal:{ppm:null,side:'auto',at:''},rul:{unit:'both',ori:'auto'},lvl:{ox:0,oy:0,oe:0,mode:'flat',snd:false},kom:{dec:0,target:null},snd:{off:0,log:[]},ang:{a:60,b:0,full:false,both:false,snap:1,real:false}}}
function seed(){const s=base();s.snd.log=[{id:uid(),t:Date.now()-2*864e5,min:31,avg:38,max:52,dur:45,note:'Yotoqxona, kechqurun'},{id:uid(),t:Date.now()-864e5,min:58,avg:71,max:84,dur:60,note:'Ko‘cha bo‘yi, tushlik payti'}];return s}
function fix(s){const b=base();if(!s||typeof s!='object')return seed();['ui','cal','rul','lvl','kom','snd','ang'].forEach(k=>{s[k]=Object.assign(b[k],s[k]||{})});
 if(!(+s.cal.ppm>0.5&&+s.cal.ppm<40))s.cal.ppm=null;if(!Array.isArray(s.snd.log))s.snd.log=[];s.snd.off=clamp(+s.snd.off||0,-30,30);s.ang.a=clamp(+s.ang.a||0,0,360);s.ang.b=clamp(+s.ang.b||0,0,360);return s}
function load(){const s=S.get(K,null);return s&&s.v?fix(s):seed()}

/* ---------- UI ---------- */
const CSS=`<style>
#asboblar .ab-tabs{margin-bottom:16px}
#asboblar .ab-msg{border-radius:var(--r);padding:12px 14px;background:var(--soft);font-size:15px;margin:10px 0}
#asboblar .ab-msg.bad{background:var(--accs);color:var(--acc2)}
#asboblar .ab-msg.ok{background:color-mix(in srgb,var(--ok) 14%,transparent)}
#asboblar .ab-rw{position:relative;margin:0 0 12px;touch-action:none;user-select:none;-webkit-user-select:none}
#asboblar .ab-rw svg{display:block;cursor:crosshair}
#asboblar .ab-rw.v{display:flex;gap:14px;align-items:flex-start}
#asboblar .ab-ru{fill:light-dark(#fff7d6,#2a2618);stroke:none}
#asboblar .ab-tk{stroke:var(--ink);stroke-width:1;shape-rendering:crispEdges}
#asboblar .ab-tl{fill:var(--ink);font:600 12px Geist,system-ui,sans-serif}
#asboblar .ab-mk{stroke:var(--acc);stroke-width:2}
#asboblar .ab-read{font:700 clamp(26px,5vw,40px)/1.1 Geist,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:-.01em}
#asboblar .ab-card{border-radius:12px;background:linear-gradient(135deg,#1d6fb8,#0f8a8a 60%,#1f8a4c);position:relative;box-shadow:0 0 0 2px var(--acc);margin:6px 0}
#asboblar .ab-card::after{content:'';position:absolute;left:9%;top:36%;width:14%;height:20%;border-radius:4px;background:linear-gradient(135deg,#f6d77a,#c9a227)}
#asboblar .ab-crow{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:8px;align-items:center}
#asboblar .ab-lv{width:min(300px,82vw);aspect-ratio:1;margin:0 auto;position:relative;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--ok) 20%,var(--soft)) 0 60%,var(--soft) 61%);border:2px solid var(--line)}
#asboblar .ab-lv::before,#asboblar .ab-lv::after{content:'';position:absolute;background:var(--line)}
#asboblar .ab-lv::before{left:50%;top:6%;bottom:6%;width:1px}
#asboblar .ab-lv::after{top:50%;left:6%;right:6%;height:1px}
#asboblar .ab-ring{position:absolute;left:50%;top:50%;width:22%;height:22%;transform:translate(-50%,-50%);border-radius:50%;border:2px solid var(--mut);z-index:1}
#asboblar .ab-bub{position:absolute;left:50%;top:50%;width:18%;height:18%;margin:-9% 0 0 -9%;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#b9f3c5 30%,var(--ok));box-shadow:0 2px 8px #0004;z-index:2;transition:transform .08s linear}
#asboblar .ab-lv.on .ab-bub{background:radial-gradient(circle at 35% 30%,#fff,#ffe1a8 30%,var(--acc))}
#asboblar .ab-bar{position:relative;height:64px;border-radius:32px;background:var(--soft);border:2px solid var(--line);overflow:hidden;max-width:520px;margin:0 auto}
#asboblar .ab-bar::before,#asboblar .ab-bar::after{content:'';position:absolute;top:0;bottom:0;width:2px;background:var(--mut)}
#asboblar .ab-bar::before{left:calc(50% - 30px)}#asboblar .ab-bar::after{left:calc(50% + 28px)}
#asboblar .ab-bar .ab-bub{width:52px;height:52px;margin:-26px 0 0 -26px;top:50%}
#asboblar .ab-dial{width:min(300px,82vw);aspect-ratio:1;margin:0 auto;position:relative}
#asboblar .ab-dial svg{width:100%;height:100%;display:block}
#asboblar .ab-rose{transform-origin:50% 50%;transition:transform .2s ease-out}
#asboblar .ab-db{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
#asboblar .ab-db b{font:700 clamp(56px,12vw,96px)/1 Geist,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:-.03em}
#asboblar .ab-mt{height:18px;border-radius:9px;background:linear-gradient(90deg,var(--ok) 0 38%,var(--warn) 38% 58%,var(--acc) 58% 72%,var(--bad) 72%);position:relative;opacity:.9}
#asboblar .ab-mt i{position:absolute;top:-4px;bottom:-4px;width:4px;border-radius:2px;background:var(--ink);left:0;transition:left .1s linear}
#asboblar .ab-mt b{position:absolute;top:-4px;bottom:-4px;width:2px;background:var(--ink);opacity:.45;left:0}
#asboblar .ab-sc{display:flex;justify-content:space-between;font-size:12px;color:var(--mut);margin-top:4px}
#asboblar .ab-gr{width:100%;height:110px;display:block;background:var(--soft);border-radius:10px}
#asboblar .ab-ref tr.on td{background:var(--accs);font-weight:600}
#asboblar .ab-pr{width:100%;max-width:640px;display:block;margin:0 auto;touch-action:none;cursor:pointer;border-radius:10px}
#asboblar .ab-pr:focus-visible{outline:3px solid var(--acc);outline-offset:4px}
#asboblar .ab-pr .bd{fill:color-mix(in srgb,var(--info) 9%,transparent);stroke:var(--info);stroke-width:1.5}
#asboblar .ab-pr .tk{stroke:var(--ink);stroke-width:1}
#asboblar .ab-pr .tl{fill:var(--ink);font:600 11px Geist,system-ui,sans-serif}
#asboblar .ab-pr .tl2{fill:var(--mut);font:500 9px Geist,system-ui,sans-serif}
#asboblar .ab-pr .arm{stroke:var(--acc);stroke-width:4;stroke-linecap:round}
#asboblar .ab-pr .arm0{stroke:var(--ink);stroke-width:3;stroke-linecap:round}
#asboblar .ab-pr .arc{fill:color-mix(in srgb,var(--acc) 22%,transparent);stroke:var(--acc);stroke-width:1.5}
#asboblar .ab-pr .hd{fill:var(--acc);stroke:#fff;stroke-width:2}
#asboblar .ab-pr .hd0{fill:var(--ink);stroke:#fff;stroke-width:2}
html.nomotion #asboblar .ab-bub,html.nomotion #asboblar .ab-rose,html.nomotion #asboblar .ab-mt i{transition:none}
@media(max-width:600px){#asboblar .ab-crow{grid-template-columns:minmax(0,1fr) auto auto}#asboblar .ab-crow input[type=range]{grid-column:1/-1;order:-1}}
</style>`;
let st=null,el=null,vis=false;
const save=()=>S.set(K,st);
const saveD=debounce(save,400);
const PPM=()=>st.cal.ppm||DEF_PPM;
const TABS=[['chiz','Chizg‘ich'],['lvl','Daraja'],['kom','Kompas'],['snd','Shovqin'],['ang','Burchak']];
const secure=()=>window.isSecureContext!==false;

function init(sec){el=sec;st=load();save();
 el.innerHTML=CSS+`<div class="head"><div><h2>O‘lchov asboblari</h2><p class="sub">Ekrandagi chizg‘ich, pufakli daraja (uroven), kompas, shovqin o‘lchagich va burchak o‘lchagich. Sensorlar faqat siz tugmani bosganingizda yoqiladi.</p></div></div>
 <div class="seg ab-tabs" role="tablist" aria-label="Asboblar">${TABS.map(([k,t])=>`<button type="button" role="tab" data-tab="${k}">${t}</button>`).join('')}</div>
 <div id="ab-body"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('input',onInput);el.addEventListener('change',onChange);
 el.addEventListener('pointerdown',onPDown);el.addEventListener('keydown',onKey);
 addEventListener('resize',debounce(()=>{if(vis&&st.ui.tab=='chiz')drawRuler()},200));
 render()}
function render(){stopAll();$$('.ab-tabs button',el).forEach(b=>{const on=b.dataset.tab==st.ui.tab;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
 const b=$('ab-body');if(!b)return;const t=st.ui.tab;
 b.innerHTML=t=='lvl'?vLvl():t=='kom'?vKom():t=='snd'?vSnd():t=='ang'?vAng():vChiz();
 if(t=='chiz'){drawRuler();drawCal()}if(t=='ang')drawPr();if(t=='snd')drawSndLog()}
function stopAll(){stopLvl();stopKom();stopMic(true)}

/* ================= Chizg‘ich ================= */
let mk=null,calPx=null;
const vertical=()=>st.rul.ori=='v'||(st.rul.ori=='auto'&&(window.innerWidth||1000)<600);
function vChiz(){const r=st.rul;
 return`<div class="row" style="margin-bottom:10px"><div class="seg" role="group" aria-label="Birlik">${[['both','sm + dyuym'],['cm','sm'],['in','dyuym']].map(([k,t])=>`<button type="button" data-a="unit" data-k="${k}" class="${r.unit==k?'on':''}">${t}</button>`).join('')}</div>
  <div class="seg" role="group" aria-label="Yo‘nalish">${[['auto','Avto'],['h','Gorizontal'],['v','Vertikal']].map(([k,t])=>`<button type="button" data-a="ori" data-k="${k}" class="${r.ori==k?'on':''}">${t}</button>`).join('')}</div></div>
 <div class="ab-msg ${st.cal.ppm?'ok':''}">${st.cal.ppm?`Kalibrlangan: 1 mm = ${n2(st.cal.ppm)} px${st.cal.at?` · ${esc(st.cal.at)}`:''}.`:`Hali kalibrlanmagan — o‘lchamlar taxminiy. Aniq natija uchun pastda bank kartasi bilan bir marta kalibrlang.`} Narsani chizg‘ichning <b>0</b> chizig‘iga taqab qo‘ying; ekranni bossangiz yoki sudrasangiz, belgi masofani ko‘rsatadi.</div>
 <div class="ab-rw" id="ab-rw"></div>
 <div class="row"><div><div class="muted small">Belgigacha masofa</div><div class="ab-read" id="ab-rd" aria-live="polite">—</div></div><button type="button" class="ghost sm" data-a="mkclr">Belgini olib tashlash</button><button type="button" class="ghost sm" data-a="mkcopy">Nusxa</button></div>
 <details ${st.cal.ppm?'':'open'} id="ab-cald"><summary>Kalibrlash (bank kartasi bilan)</summary><div id="ab-cal" class="stack" style="padding-bottom:10px"></div></details>`}
function drawRuler(){const w=$('ab-rw');if(!w)return;const ppm=PPM(),u=st.rul.unit,V=vertical();
 const both=u=='both';const thick=both?96:60;
 const len=V?Math.max(300,Math.round((window.innerHeight||800)-140)):Math.max(200,Math.floor(w.clientWidth||((window.innerWidth||1000)-80)));
 const line=(p,h,side)=>V?(side?`<line class="ab-tk" x1="${thick}" y1="${p}" x2="${thick-h}" y2="${p}"/>`:`<line class="ab-tk" x1="0" y1="${p}" x2="${h}" y2="${p}"/>`):(side?`<line class="ab-tk" x1="${p}" y1="${thick}" x2="${p}" y2="${thick-h}"/>`:`<line class="ab-tk" x1="${p}" y1="0" x2="${p}" y2="${h}"/>`);
 const lab=(p,t,side)=>V?`<text class="ab-tl" x="${side?thick-26:24}" y="${p+4}" ${side?'text-anchor="end"':''}>${t}</text>`:`<text class="ab-tl" x="${p+3}" y="${side?thick-30:32}">${t}</text>`;
 let g='';
 if(u!='in'){const H=[7,12,20];ticksCm(len,ppm).forEach(t=>{const p=+(t.p+.5).toFixed(2);g+=line(p,H[t.k],false);if(t.lab&&t.p>0)g+=lab(p,t.lab,false)});g+=V?`<text class="ab-tl" x="24" y="14">sm</text>`:`<text class="ab-tl" x="4" y="32">sm</text>`}
 if(u!='cm'){const H=[5,8,11,15,22];const side=u=='both';ticksIn(len,ppm).forEach(t=>{const p=+(t.p+.5).toFixed(2);g+=line(p,H[t.k],side);if(t.lab&&t.p>0)g+=lab(p,t.lab,side)});g+=V?`<text class="ab-tl" x="${side?thick-26:24}" y="14" ${side?'text-anchor="end"':''}>dy</text>`:`<text class="ab-tl" x="4" y="${side?thick-30:32}">dy</text>`}
 let m='';if(mk!=null&&mk<=len)m=V?`<line class="ab-mk" x1="0" y1="${mk}" x2="${thick}" y2="${mk}"/><circle cx="${thick/2}" cy="${mk}" r="5" fill="var(--acc)"/>`:`<line class="ab-mk" x1="${mk}" y1="0" x2="${mk}" y2="${thick}"/><circle cx="${mk}" cy="${thick/2}" r="5" fill="var(--acc)"/>`;
 const W=V?thick:len,H=V?len:thick;
 w.className='ab-rw'+(V?' v':'');
 w.innerHTML=`<svg id="ab-rsvg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Chizg‘ich, ${V?'vertikal':'gorizontal'}"><rect class="ab-ru" x="0" y="0" width="${W}" height="${H}"/>${g}${m}</svg>${V?`<div class="muted small" style="max-width:200px">Vertikal rejim: telefonni tik tuting, narsani yuqori chetdagi <b>0</b> ga taqang.</div>`:''}`;
 w._len=len;readMk()}
function readMk(){const r=$('ab-rd');if(!r)return;if(mk==null){r.textContent='—';return}const mm=mk/PPM();r.textContent=`${n1(mm/10)} sm · ${n2(mm/25.4)} dy · ${Math.round(mm)} mm`}
function mkFromEvent(e){const s=$('ab-rsvg');if(!s||!s.getBoundingClientRect)return;const b=s.getBoundingClientRect();const V=vertical();const p=V?e.clientY-b.top:e.clientX-b.left;mk=clamp(p,0,(V?b.height:b.width)||1e4);drawRuler()}
function drawCal(){const box=$('ab-cal');if(!box)return;const wide=(box.clientWidth||((window.innerWidth||1000)-60))>=560;const side=st.cal.side=='auto'?(wide?'long':'short'):st.cal.side;
 const mm=side=='long'?CARD[0]:CARD[1],other=side=='long'?CARD[1]:CARD[0];if(calPx==null)calPx=PPM()*mm;const ppm=calPx/mm;
 box.innerHTML=`<p class="muted small" style="margin:6px 0 0">Istalgan bank yoki plastik kartani (85,6 × 54 mm) ekranga yopishtirib qo‘ying va ramka <b>${side=='long'?'uzun':'qisqa'}</b> tomoni kartaga teng bo‘lguncha surgichni suring. Ekran masshtabi (zoom) o‘zgarsa, qayta kalibrlang.</p>
  <div class="seg" role="group" aria-label="Kartaning tomoni">${[['auto','Avto'],['long','Uzun tomoni 85,6 mm'],['short','Qisqa tomoni 54 mm']].map(([k,t])=>`<button type="button" data-a="cside" data-k="${k}" class="${st.cal.side==k?'on':''}">${t}</button>`).join('')}</div>
  <div class="scroll"><div class="ab-card" id="ab-cardb" style="width:${(side=='long'?calPx:ppm*other).toFixed(1)}px;height:${(side=='long'?ppm*other:calPx).toFixed(1)}px" aria-hidden="true"></div></div>
  <div class="ab-crow"><button type="button" class="ghost sm" data-a="cstep" data-d="-1" aria-label="Kichraytirish">−</button><input type="range" id="ab-cr" min="80" max="1000" step="0.5" value="${calPx.toFixed(1)}" aria-label="Ramka o‘lchami"><button type="button" class="ghost sm" data-a="cstep" data-d="1" aria-label="Kattalashtirish">+</button></div>
  <div class="muted small" id="ab-cinfo">${n1(calPx)} px = ${num(mm,2)} mm → 1 mm = ${n2(ppm)} px (≈ ${Math.round(ppm*25.4*(window.devicePixelRatio||1))} nuqta/dyuym)</div>
  <div class="row"><button type="button" data-a="csave">Saqlash</button><button type="button" class="ghost" data-a="creset">Standartga qaytarish</button></div>
  <div class="row"><span class="muted small">Karta yo‘qmi? Ekran diagonali (dyuym):</span><input id="ab-diag" type="number" step="0.1" min="3" max="100" inputmode="decimal" placeholder="masalan: 15,6" style="max-width:140px"><button type="button" class="ghost sm" data-a="cdiag">Hisoblash</button></div>`}

/* ================= Daraja ================= */
let lvOn=false,lvRaw={x:null,y:null,e:null},lvHold=false,lvT=0,lvRaf=0,lvGot=false;
function vLvl(){const m=st.lvl.mode;
 return`<div class="row" style="margin-bottom:12px"><div class="seg" role="group" aria-label="Rejim"><button type="button" data-a="lmode" data-k="flat" class="${m=='flat'?'on':''}">Tekis yuza</button><button type="button" data-a="lmode" data-k="edge" class="${m=='edge'?'on':''}">Qirra (tik)</button></div>
  <button type="button" data-a="lvon" id="ab-lvb">Darajani yoqish</button></div>
 <div id="ab-lm" class="ab-msg" aria-live="polite">${secure()?'Telefonni tekshiriladigan yuzaga '+(m=='flat'?'orqasi bilan yotqizib':'uzun qirrasi bilan tik qo‘yib')+' qo‘ying va “Darajani yoqish”ni bosing. iPhone’da ruxsat so‘raladi.':'Sahifa xavfsiz (https) ulanishda ochilmagan — brauzer sensorlarni bermasligi mumkin.'}</div>
 ${m=='flat'?`<div class="ab-lv" id="ab-lv"><div class="ab-ring"></div><div class="ab-bub" id="ab-bub"></div></div>`:`<div class="ab-bar" id="ab-lv"><div class="ab-bub" id="ab-bub"></div></div>`}
 <div class="grid" style="margin-top:16px">${m=='flat'?`<div class="stat"><small>Chap–o‘ng (X)</small><b id="ab-lx">—</b></div><div class="stat"><small>Old–orqa (Y)</small><b id="ab-ly">—</b></div>`:`<div class="stat"><small>Gorizontaldan og‘ish</small><b id="ab-lx">—</b></div><div class="stat"><small>Burchak</small><b id="ab-ly">—</b></div>`}<div class="stat hi"><small>Holat</small><b id="ab-ls">—</b></div></div>
 <div class="row" style="margin-top:12px"><button type="button" class="ghost" data-a="lzero">Nolga sozlash</button><button type="button" class="ghost" data-a="lzr">Sozlashni bekor qilish</button><button type="button" class="ghost" data-a="lhold" aria-pressed="false" id="ab-lh">Qotirish</button><label class="ck small"><input type="checkbox" id="ab-lsnd" ${st.lvl.snd?'checked':''}> Tekis bo‘lganda tebranish</label></div>
 <p class="muted small">Nolga sozlash: telefon g‘ilofi yoki kamera bo‘rtig‘i tufayli qiyshiqlik bo‘lsa, telefonni ma’lum tekis yuzaga qo‘yib bosing. <b id="ab-lnote">${lvNote()}</b></p>`}
const lvNote=()=>st.lvl.ox||st.lvl.oy||st.lvl.oe?`Hozir tuzatish bor: X ${sgn(st.lvl.ox)}°, Y ${sgn(st.lvl.oy)}°, qirra ${sgn(st.lvl.oe)}°.`:'';
const lvNoteUpd=()=>{const n=$('ab-lnote');if(n)n.textContent=lvNote()};
const lvMsg=(t,c)=>{const m=$('ab-lm');if(m){m.className='ab-msg'+(c?' '+c:'');m.innerHTML=t}};
async function startLvl(){if(lvOn){stopLvl();lvMsg('Daraja to‘xtatildi.');return}
 const hasO='DeviceOrientationEvent' in window,hasM='DeviceMotionEvent' in window;
 if(!hasO&&!hasM){lvMsg('Bu brauzer yoki qurilmada harakat sensorlari yo‘q. Daraja telefon yoki planshetda ishlaydi.','bad');return}
 try{if(hasO&&typeof DeviceOrientationEvent.requestPermission=='function'){const r=await DeviceOrientationEvent.requestPermission();if(r!='granted'){lvMsg('Sensorlarga ruxsat berilmadi. Safari sozlamalarida “Harakat va yo‘nalish” ruxsatini yoqing.','bad');return}}
  if(hasM&&typeof DeviceMotionEvent.requestPermission=='function'){try{await DeviceMotionEvent.requestPermission()}catch(e){}}}catch(e){lvMsg('Sensorlarga ruxsat olinmadi: '+esc(e.message||'xato'),'bad');return}
 addEventListener('deviceorientation',onOri);addEventListener('devicemotion',onMot);lvOn=true;lvGot=false;lvRaw={x:null,y:null,e:null};
 const b=$('ab-lvb');if(b)b.textContent='To‘xtatish';lvMsg('Sensor ma’lumoti kutilmoqda…');
 clearTimeout(lvT);lvT=setTimeout(()=>{if(lvOn&&!lvGot){stopLvl();lvMsg('Sensor ma’lumoti kelmadi. Kompyuterlarda odatda giroskop yo‘q — daraja telefon yoki planshetda ishlaydi.','bad')}},3500)}
function stopLvl(){if(!lvOn)return;removeEventListener('deviceorientation',onOri);removeEventListener('devicemotion',onMot);lvOn=false;clearTimeout(lvT);caf(lvRaf);lvRaf=0;const b=$('ab-lvb');if(b)b.textContent='Darajani yoqish'}
function onOri(e){if(e.beta==null&&e.gamma==null)return;lvRaw.x=+e.gamma||0;lvRaw.y=+e.beta||0;if(lvRaw.e==null&&!lvRaw.m)lvRaw.eo=+e.gamma||0;gotLv()}
function onMot(e){const g=e.accelerationIncludingGravity;if(!g||g.x==null||g.y==null)return;lvRaw.m=true;lvRaw.e=edgeAngle(+g.x,+g.y);gotLv()}
function gotLv(){if(!lvGot){lvGot=true;lvMsg('Daraja ishlamoqda. '+(st.lvl.mode=='flat'?'Pufak markazdagi doiraga tushsa — yuza tekis.':'Pufak o‘rtadagi chiziqlar orasida bo‘lsa — qirra gorizontal.'),'ok')}if(!lvRaf)lvRaf=raf(drawLvl)}
let lastBuzz=0;
function drawLvl(){lvRaf=0;if(lvHold)return;const bub=$('ab-bub'),lv=$('ab-lv');if(!bub)return;const L=st.lvl;let level=false;
 if(L.mode=='flat'){if(lvRaw.x==null)return;const x=lvRaw.x-L.ox,y=lvRaw.y-L.oy;const b=bubble(x,y,20);const R=(lv&&lv.clientWidth?lv.clientWidth:300)*.41;
  bub.style.transform=`translate(${(b.bx*R).toFixed(1)}px,${(b.by*R).toFixed(1)}px)`;$('ab-lx').textContent=sgn(x)+'°';$('ab-ly').textContent=sgn(y)+'°';level=b.tilt<.5;$('ab-ls').textContent=level?'Tekis':n1(b.tilt)+'° qiya'}
 else{let a=lvRaw.e!=null?lvRaw.e:lvRaw.eo;if(a==null)return;const dev=nearestDev(a)-L.oe;const R=(lv&&lv.clientWidth?lv.clientWidth:400)/2-30;bub.style.transform=`translate(${(-clamp(dev/15,-1,1)*R).toFixed(1)}px,0)`;
  $('ab-lx').textContent=sgn(dev)+'°';$('ab-ly').textContent=n1(norm360(a))+'°';level=Math.abs(dev)<.5;$('ab-ls').textContent=level?'Gorizontal':n1(Math.abs(dev))+'° qiya'}
 if(lv)lv.classList.toggle('on',!level);
 if(level&&L.snd&&navigator.vibrate&&Date.now()-lastBuzz>1500){lastBuzz=Date.now();try{navigator.vibrate(60)}catch(e){}}}

/* ================= Kompas ================= */
let kOn=false,kHead=null,kSm=null,kT=0,kEv='',kRaf=0;
function vKom(){const k=st.kom;let ticks='';for(let a=0;a<360;a+=5){const L=a%45==0?16:a%15==0?10:6;ticks+=`<line x1="100" y1="${12}" x2="100" y2="${12+L}" stroke="currentColor" stroke-width="${a%45==0?2:1}" transform="rotate(${a} 100 100)"/>`}
 const labs=[['Sh',0,'var(--bad)'],['Sq',90],['J',180],['G‘',270]].map(([t,a,c])=>`<text x="100" y="46" text-anchor="middle" font-size="16" font-weight="700" fill="${c||'var(--ink)'}" transform="rotate(${a} 100 100)">${t}</text>`).join('')+[30,60,120,150,210,240,300,330].map(a=>`<text x="100" y="42" text-anchor="middle" font-size="9" fill="var(--mut)" transform="rotate(${a} 100 100)">${a}</text>`).join('');
 return`<div class="row" style="margin-bottom:10px"><button type="button" data-a="kon" id="ab-kb">Kompasni yoqish</button><button type="button" class="ghost" data-a="ktgt" id="ab-kt">${k.target!=null?'Belgilashni bekor qilish':'Shu yo‘nalishni belgilash'}</button></div>
 <div id="ab-km" class="ab-msg" aria-live="polite">${secure()?'Kompas telefon yoki planshetning magnit sensori orqali ishlaydi. Telefonni gorizontal ushlang va “Kompasni yoqish”ni bosing.':'Sahifa xavfsiz (https) ulanishda ochilmagan — brauzer sensorlarni bermasligi mumkin.'}</div>
 <div class="grid g2" style="align-items:center"><div class="ab-dial"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="96" fill="var(--soft)" stroke="var(--line)" stroke-width="2"/><g class="ab-rose" id="ab-rose" style="color:var(--mut)">${ticks}${labs}${k.target!=null?`<line x1="100" y1="100" x2="100" y2="22" stroke="var(--info)" stroke-width="3" stroke-dasharray="5 4" transform="rotate(${k.target} 100 100)"/>`:''}</g><path d="M100 18 L108 36 L92 36 Z" fill="var(--acc)"/><line x1="100" y1="36" x2="100" y2="100" stroke="var(--acc)" stroke-width="3" stroke-linecap="round"/><circle cx="100" cy="100" r="5" fill="var(--ink)"/></svg></div>
 <div class="stack"><div><div class="muted small">Yo‘nalish</div><div class="ab-read" id="ab-kh" style="font-size:clamp(44px,9vw,64px)">—</div><div style="font-size:20px;font-weight:600" id="ab-kn">&nbsp;</div><div class="muted small" id="ab-kd"></div></div>
  <label class="f">Magnit og‘ishi (deklinatsiya), °<input type="number" id="ab-kdec" step="0.5" min="-30" max="30" value="${k.dec}" inputmode="decimal"><span class="hint">Haqiqiy (geografik) shimol uchun. O‘zbekistonda taxminan +4…+6° (sharqqa). 0 — magnit shimol.</span></label></div></div>
 <p class="muted small">Aniqlik uchun: metall buyumlar, magnitli g‘iloflar va elektr asboblardan uzoqroq turing; kompas noto‘g‘ri ko‘rsatsa, telefonni havoda “8” shaklida bir necha marta aylantiring.</p>`}
const kMsg=(t,c)=>{const m=$('ab-km');if(m){m.className='ab-msg'+(c?' '+c:'');m.innerHTML=t}};
async function startKom(){if(kOn){stopKom();kMsg('Kompas to‘xtatildi.');return}
 if(!('DeviceOrientationEvent' in window)){kMsg('Bu brauzer yoki qurilmada yo‘nalish sensori yo‘q. Kompas telefon yoki planshetda ishlaydi.','bad');return}
 try{if(typeof DeviceOrientationEvent.requestPermission=='function'){const r=await DeviceOrientationEvent.requestPermission();if(r!='granted'){kMsg('Kompasga ruxsat berilmadi. Safari sozlamalarida “Harakat va yo‘nalish” ruxsatini yoqing.','bad');return}}}catch(e){kMsg('Kompasga ruxsat olinmadi: '+esc(e.message||'xato'),'bad');return}
 kEv=('ondeviceorientationabsolute' in window)?'deviceorientationabsolute':'deviceorientation';addEventListener(kEv,onKom);kOn=true;kHead=null;kSm=null;
 const b=$('ab-kb');if(b)b.textContent='To‘xtatish';kMsg('Kompas ma’lumoti kutilmoqda…');
 clearTimeout(kT);kT=setTimeout(()=>{if(kOn&&kHead==null){stopKom();kMsg('Kompas ma’lumoti kelmadi: qurilmada magnit sensori yo‘q yoki brauzer mutlaq yo‘nalishni bermaydi (kompyuterlarda odatda shunday).','bad')}},4000)}
function stopKom(){if(!kOn)return;removeEventListener(kEv,onKom);kOn=false;clearTimeout(kT);caf(kRaf);kRaf=0;const b=$('ab-kb');if(b)b.textContent='Kompasni yoqish'}
function onKom(e){const sa=(window.screen&&screen.orientation&&+screen.orientation.angle)||(+window.orientation||0);const h=headingFrom(e,sa);if(h==null)return;
 if(kHead==null)kMsg('Kompas ishlamoqda.','ok');kHead=h;kSm=kSm==null?h:norm360(kSm+angDiff(kSm,h)*.25);if(!kRaf)kRaf=raf(drawKom)}
function drawKom(){kRaf=0;if(kSm==null)return;const H=norm360(kSm+(+st.kom.dec||0));const r=$('ab-rose');if(r)r.style.transform=`rotate(${(-H).toFixed(1)}deg)`;
 const h=$('ab-kh');if(h)h.textContent=Math.round(H)+'°';const n=$('ab-kn');if(n)n.textContent=dirName(H)+' ('+dirShort(H)+')';
 const d=$('ab-kd');if(d){if(st.kom.target!=null){const df=angDiff(H,st.kom.target);d.textContent=Math.abs(df)<3?'Belgilangan yo‘nalishdasiz':`Belgilangan ${Math.round(st.kom.target)}° gacha: ${df>0?'o‘ngga':'chapga'} ${Math.round(Math.abs(df))}°`}else d.textContent=st.kom.dec?`Haqiqiy shimolga nisbatan (og‘ish ${sgn(+st.kom.dec)}°)`:'Magnit shimolga nisbatan'}}

/* ================= Shovqin ================= */
let mic=null,dbHist=[],dbAll=[],dbSm=null,dbMin=null,dbMax=null,dbT0=0,dbRaf=0,dbLast=0;
function vSnd(){return`<div class="row" style="margin-bottom:10px"><button type="button" data-a="mic" id="ab-mb">Boshlash</button><button type="button" class="ghost" data-a="mreset">Qayta boshlash</button><button type="button" class="ghost" data-a="msave">Natijani saqlash</button></div>
 <div id="ab-mm" class="ab-msg" aria-live="polite">${navigator.mediaDevices&&navigator.mediaDevices.getUserMedia?'“Boshlash”ni bosing — brauzer mikrofonga ruxsat so‘raydi. Ovoz yozilmaydi va hech qayerga yuborilmaydi.':'Bu brauzer mikrofonga kirishni qo‘llamaydi'+(secure()?'.':' yoki sahifa xavfsiz (https) ulanishda ochilmagan.')}</div>
 <div class="grid g2" style="align-items:center"><div><div class="ab-db"><b id="ab-dv">—</b><span style="font-size:24px;font-weight:600">dB</span><span class="tag acc">taxminiy</span></div><div class="muted" id="ab-dd" style="min-height:1.5em"></div></div>
 <div><div class="ab-mt" aria-hidden="true"><b id="ab-dpk"></b><i id="ab-dm"></i></div><div class="ab-sc"><span>30</span><span>50</span><span>70</span><span>90</span><span>110</span><span>130</span></div></div></div>
 <div class="grid" style="margin-top:14px"><div class="stat"><small>Minimal</small><b id="ab-dmin">—</b></div><div class="stat"><small>O‘rtacha (Leq)</small><b id="ab-davg">—</b></div><div class="stat"><small>Maksimal</small><b id="ab-dmax">—</b></div><div class="stat"><small>Davomiyligi</small><b id="ab-dt">0:00</b></div></div>
 <svg class="ab-gr" id="ab-dg" viewBox="0 0 300 110" preserveAspectRatio="none" aria-label="So‘nggi 30 soniya grafigi" style="margin-top:12px"></svg>
 <div class="row" style="margin-top:10px"><label class="f grow">Tuzatish (kalibrlash): <b id="ab-offv">${sgn(st.snd.off)} dB</b><input type="range" id="ab-off" min="-30" max="30" step="1" value="${st.snd.off}"><span class="hint">Aniq shovqin o‘lchagichingiz bo‘lsa, ikkala natija teng bo‘lguncha suring.</span></label></div>
 <div class="grid g2" style="margin-top:6px"><div><h3>Taqqoslash jadvali</h3><div class="scroll"><table class="ab-ref" id="ab-ref">${REF.map(([d,t])=>`<tr data-db="${d}"><td class="n"><b>${d}</b> dB</td><td>${t}</td></tr>`).join('')}</table></div><p class="muted small">85 dB dan baland shovqinda uzoq (8 soatdan ortiq) bo‘lish eshitishga zarar yetkazishi mumkin; har +3 dB da xavfsiz vaqt ikki baravar qisqaradi.</p></div>
 <div><h3>Saqlangan o‘lchovlar</h3><div id="ab-dlog"></div></div></div>
 <p class="muted small"><b>Muhim:</b> telefon va noutbuk mikrofonlari professional shovqin o‘lchagich emas. Natija qurilmaga qarab ±5–10 dB farq qilishi mumkin va A-tortilishsiz hisoblanadi — faqat taxminiy taqqoslash uchun.</p>`}
const mMsg=(t,c)=>{const m=$('ab-mm');if(m){m.className='ab-msg'+(c?' '+c:'');m.innerHTML=t}};
async function startMic(){if(mic){stopMic();mMsg('O‘lchash to‘xtatildi. Natijani saqlashingiz mumkin.');return}
 const md=navigator.mediaDevices;if(!md||!md.getUserMedia){mMsg('Bu brauzer mikrofonga kirishni qo‘llamaydi'+(secure()?'.':' yoki sahifa xavfsiz (https) ulanishda ochilmagan.'),'bad');return}
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC){mMsg('Brauzer ovozni tahlil qilishni (Web Audio) qo‘llamaydi.','bad');return}
 mMsg('Mikrofonga ruxsat kutilmoqda…');let stream;
 try{stream=await md.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}
 catch(e){const n=e&&e.name;mMsg(n=='NotAllowedError'||n=='SecurityError'?'Mikrofonga ruxsat berilmadi. Brauzer manzil satridagi qulf belgisidan ruxsatni yoqib, qayta urinib ko‘ring.':n=='NotFoundError'||n=='OverconstrainedError'?'Mikrofon topilmadi. Qurilmaga mikrofon ulanganini tekshiring.':n=='NotReadableError'?'Mikrofon boshqa dastur tomonidan band qilingan.':'Mikrofonni ochib bo‘lmadi'+(e&&e.message?': '+esc(e.message):'.'),'bad');return}
 if(!vis||st.ui.tab!='snd'){stream.getTracks().forEach(t=>t.stop());return}
 try{const ac=new AC();if(ac.state=='suspended')await ac.resume();const src=ac.createMediaStreamSource(stream);const an=ac.createAnalyser();an.fftSize=2048;an.smoothingTimeConstant=0;src.connect(an);
  mic={stream,ac,an,buf:new Float32Array(an.fftSize)};}catch(e){stream.getTracks().forEach(t=>t.stop());mMsg('Ovozni tahlil qilib bo‘lmadi: '+esc(e.message||'xato'),'bad');return}
 if(!dbT0)dbT0=Date.now();const b=$('ab-mb');if(b)b.textContent='To‘xtatish';mMsg('O‘lchanmoqda… Telefonni shovqin manbaiga qaratib, qo‘lda qimirlatmay ushlang.','ok');loop()}
function stopMic(silent){caf(dbRaf);dbRaf=0;if(!mic)return;try{mic.stream.getTracks().forEach(t=>t.stop())}catch(e){}try{mic.ac.close()}catch(e){}mic=null;const b=$('ab-mb');if(b)b.textContent='Boshlash'}
function loop(){if(!mic)return;dbRaf=raf(loop);const an=mic.an;if(an.getFloatTimeDomainData)an.getFloatTimeDomainData(mic.buf);else{const u=new Uint8Array(an.fftSize);an.getByteTimeDomainData(u);for(let i=0;i<u.length;i++)mic.buf[i]=(u[i]-128)/128}
 const db=dbFromRms(rmsOf(mic.buf),st.snd.off);dbSm=dbSm==null?db:dbSm*.8+db*.2;const now=Date.now();if(now-dbLast<100)return;dbLast=now;addSample(dbSm);paintDb()}
function addSample(db){dbAll.push(db);if(dbAll.length>36000)dbAll.shift();dbHist.push(db);if(dbHist.length>300)dbHist.shift();dbMin=dbMin==null?db:Math.min(dbMin,db);dbMax=dbMax==null?db:Math.max(dbMax,db)}
function paintDb(){const db=dbSm;if(db==null)return;const v=$('ab-dv');if(!v)return;v.textContent=Math.round(db);v.style.color=dbColor(db);const r=refOf(db);$('ab-dd').textContent='≈ '+r[1].toLowerCase();
 const pos=x=>clamp((x-30)/100*100,0,100).toFixed(1)+'%';$('ab-dm').style.left=pos(db);if(dbMax!=null)$('ab-dpk').style.left=pos(dbMax);
 $('ab-dmin').textContent=dbMin==null?'—':Math.round(dbMin)+' dB';$('ab-dmax').textContent=dbMax==null?'—':Math.round(dbMax)+' dB';$('ab-davg').textContent=dbAll.length?Math.round(leq(dbAll))+' dB':'—';
 const s=Math.round((Date.now()-dbT0)/1000);$('ab-dt').textContent=Math.floor(s/60)+':'+pad(s%60);
 $$('#ab-ref tr',el).forEach(t=>t.classList.toggle('on',+t.dataset.db==r[0]));
 const g=$('ab-dg');if(g){const n=dbHist.length;const pts=dbHist.map((x,i)=>`${(300*(i+300-n)/299).toFixed(1)},${(110-clamp((x-20)/110*110,0,110)).toFixed(1)}`).join(' ');
  g.innerHTML=[40,60,80,100].map(y=>`<line x1="0" x2="300" y1="${110-(y-20)}" y2="${110-(y-20)}" stroke="var(--line)" stroke-width="1" vector-effect="non-scaling-stroke"/><text x="2" y="${108-(y-20)}" font-size="8" fill="var(--mut)">${y}</text>`).join('')+`<polyline points="${pts}" fill="none" stroke="var(--acc)" stroke-width="2" vector-effect="non-scaling-stroke"/>`}}
function resetDb(){dbHist=[];dbAll=[];dbSm=null;dbMin=null;dbMax=null;dbT0=mic?Date.now():0;['ab-dmin','ab-davg','ab-dmax'].forEach(i=>{const x=$(i);if(x)x.textContent='—'});const t=$('ab-dt');if(t)t.textContent='0:00';const g=$('ab-dg');if(g)g.innerHTML='';const v=$('ab-dv');if(v)v.textContent='—'}
function drawSndLog(){const b=$('ab-dlog');if(!b)return;const L=st.snd.log;
 b.innerHTML=L.length?`<div class="scroll"><table><tr><th>Sana</th><th class="n">Min</th><th class="n">O‘rt.</th><th class="n">Maks</th><th></th></tr>${L.map(x=>{const d=new Date(x.t);return`<tr><td>${fdate(d).replace(/ \d{4}$/,'')}, ${pad(d.getHours())}:${pad(d.getMinutes())}${x.note?`<br><span class="muted tiny">${esc(x.note)}</span>`:''}</td><td class="n">${Math.round(x.min)}</td><td class="n"><b style="color:${dbColor(x.avg)}">${Math.round(x.avg)}</b></td><td class="n">${Math.round(x.max)}</td><td><button type="button" class="x" data-a="mdel" data-id="${x.id}" aria-label="O‘chirish">×</button></td></tr>`}).join('')}</table></div>`:'<div class="empty">Hali saqlangan o‘lchov yo‘q.</div>'}

/* ================= Burchak ================= */
let drag=null;
function vAng(){const g=st.ang;
 return`<div class="row" style="margin-bottom:10px"><div class="seg" role="group" aria-label="Shkala"><button type="button" data-a="afull" data-v="0" class="${g.full?'':'on'}">Yarim doira 180°</button><button type="button" data-a="afull" data-v="1" class="${g.full?'on':''}">To‘liq 360°</button></div>
  <label class="ck small"><input type="checkbox" id="ab-aboth" ${g.both?'checked':''}> Ikkala qo‘lni surish</label>
  <select id="ab-asnap" style="width:auto" aria-label="Qadam">${[[0.5,'0,5° qadam'],[1,'1° qadam'],[5,'5° qadam'],[15,'15° qadam']].map(([v,t])=>`<option value="${v}" ${g.snap==v?'selected':''}>${t}</option>`).join('')}</select>
  <label class="ck small"><input type="checkbox" id="ab-areal" ${g.real?'checked':''}> Haqiqiy o‘lchamda (radius 6 sm)</label></div>
 <div class="scroll" id="ab-pw"></div>
 <div class="grid" style="margin-top:14px"><div class="stat hi"><small>Burchak</small><b id="ab-av">—</b></div><div class="stat"><small>To‘ldiruvchi (90° gacha)</small><b id="ab-ac">—</b></div><div class="stat"><small>Qo‘shni (180° gacha)</small><b id="ab-as">—</b></div><div class="stat"><small>Radianda</small><b id="ab-ar">—</b></div></div>
 <div class="row" style="margin-top:12px"><label class="f" style="max-width:200px">Burchakni yozing, °<input type="number" id="ab-ain" step="0.5" min="0" max="${g.full?360:180}" inputmode="decimal" value="${num(Math.abs(angVal()),1).replace(',','.').replace(/\s/g,'')}"></label>${[30,45,60,90,120,135].map(a=>`<button type="button" class="chip" data-a="aset" data-v="${a}">${a}°</button>`).join('')}<button type="button" class="ghost sm" data-a="acopy">Nusxa</button></div>
 <p class="muted small">Qizil qo‘lni barmoq yoki sichqoncha bilan suring; o‘lchagich tanlangan bo‘lsa, <kbd>←</kbd> <kbd>→</kbd> — 1°, <kbd>Shift</kbd> bilan — 10°. Burchakni qog‘ozda o‘lchash uchun “haqiqiy o‘lcham”ni yoqing (chizg‘ich kalibrlangan bo‘lsa aniq bo‘ladi), uchini markazga qo‘ying.</p>`}
function angVal(){const g=st.ang;let d=norm360(g.a-g.b);if(!g.full&&d>180)d=360-d;return d}
function drawPr(){const w=$('ab-pw');if(!w)return;const g=st.ang,full=g.full;const R=150,cx=170,cy=full?170:166;const W=340,H=full?340:186;
 let t='';const max=full?360:180;for(let a=0;a<=max;a++){if(full&&a==360)break;const L=a%10==0?14:a%5==0?9:5;const r1=R-L,rad=a*Math.PI/180;
  t+=`<line class="tk" x1="${(cx+R*Math.cos(rad)).toFixed(2)}" y1="${(cy-R*Math.sin(rad)).toFixed(2)}" x2="${(cx+r1*Math.cos(rad)).toFixed(2)}" y2="${(cy-r1*Math.sin(rad)).toFixed(2)}"/>`;
  if(a%10==0){const rl=R-26,rl2=R-42;t+=`<text class="tl" x="${(cx+rl*Math.cos(rad)).toFixed(1)}" y="${(cy-rl*Math.sin(rad)+4).toFixed(1)}" text-anchor="middle">${a}</text>`;if(!full&&a%30==0)t+=`<text class="tl2" x="${(cx+rl2*Math.cos(rad)).toFixed(1)}" y="${(cy-rl2*Math.sin(rad)+3).toFixed(1)}" text-anchor="middle">${180-a}</text>`}}
 const P=(a,r)=>[(cx+r*Math.cos(a*Math.PI/180)).toFixed(2),(cy-r*Math.sin(a*Math.PI/180)).toFixed(2)];
 const d=angVal();let a0=g.b,a1=g.a;if(norm360(a1-a0)>180&&!full){[a0,a1]=[a1,a0]}const sweep=norm360(a1-a0);const ar=46;const [sx,sy]=P(a0,ar),[ex,ey]=P(a1,ar);
 const arc=sweep>0.01?`<path class="arc" d="M${cx} ${cy} L${sx} ${sy} A${ar} ${ar} 0 ${sweep>180?1:0} 0 ${ex} ${ey} Z"/>`:'';
 const [bx,by]=P(g.b,R+6),[ax,ay]=P(g.a,R+6);const [bhx,bhy]=P(g.b,R-58),[ahx,ahy]=P(g.a,R-58);
 const body=full?`<circle class="bd" cx="${cx}" cy="${cy}" r="${R}"/>`:`<path class="bd" d="M${cx-R} ${cy} A${R} ${R} 0 0 1 ${cx+R} ${cy} Z"/>`;
 const sizeAttr=g.real?`width="${(W/R*60*PPM()).toFixed(1)}" height="${(H/R*60*PPM()).toFixed(1)}" style="max-width:none;width:${(W/R*60*PPM()).toFixed(1)}px"`:'';
 w.innerHTML=`<svg class="ab-pr" id="ab-pr" viewBox="0 0 ${W} ${H}" ${sizeAttr} tabindex="0" role="slider" aria-label="Burchak o‘lchagich" aria-valuemin="0" aria-valuemax="${full?360:180}" aria-valuenow="${d.toFixed(1)}" aria-valuetext="${num(d,1)} daraja">${body}${t}${arc}
  <line class="arm0" x1="${cx}" y1="${cy}" x2="${bx}" y2="${by}"/><line class="arm" x1="${cx}" y1="${cy}" x2="${ax}" y2="${ay}"/>
  ${g.both?`<circle class="hd0" cx="${bhx}" cy="${bhy}" r="11"/>`:''}<circle class="hd" cx="${ahx}" cy="${ahy}" r="13"/><circle cx="${cx}" cy="${cy}" r="4" fill="var(--ink)"/>
  <text x="${cx}" y="${cy-(full?20:14)}" text-anchor="middle" font-size="22" font-weight="700" fill="var(--acc)">${num(d,1)}°</text></svg>`;
 w._geo={cx,cy,W,H};paintAng()}
function paintAng(){const d=angVal();const s=(i,v)=>{const x=$(i);if(x)x.textContent=v};s('ab-av',num(d,1)+'°');s('ab-ac',d<=90?num(90-d,1)+'°':'—');s('ab-as',d<=180?num(180-d,1)+'°':'—');s('ab-ar',num(d*Math.PI/180,3))}
function setArm(which,deg){const g=st.ang;const sn=+g.snap||1;deg=Math.round(deg/sn)*sn;if(!g.full){deg=deg>270?0:clamp(deg,0,180)}else deg=norm360(deg);g[which]=deg;saveD();drawPr();const i=$('ab-ain');if(i&&document.activeElement!==i)i.value=String(+angVal().toFixed(1))}
function prPoint(e){const s=$('ab-pr'),w=$('ab-pw');if(!s||!w||!w._geo||!s.getBoundingClientRect)return null;const b=s.getBoundingClientRect();const G=w._geo;const x=(e.clientX-b.left)/b.width*G.W,y=(e.clientY-b.top)/b.height*G.H;return ptAngle(x,y,G.cx,G.cy)}

/* --- hodisalar --- */
function onPDown(e){const rs=e.target.closest&&e.target.closest('#ab-rsvg');
 if(rs){e.preventDefault();mkFromEvent(e);const mv=ev=>mkFromEvent(ev);const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up)};addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up);return}
 const pr=e.target.closest&&e.target.closest('#ab-pr');
 if(pr){e.preventDefault();const a=prPoint(e);if(a==null)return;const g=st.ang;drag=g.both&&Math.abs(angDiff(a,g.b))<Math.abs(angDiff(a,g.a))?'b':'a';setArm(drag,a);
  const mv=ev=>{const x=prPoint(ev);if(x!=null)setArm(drag,x)};const up=()=>{drag=null;save();removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);const p=$('ab-pr');if(p&&p.focus)p.focus()};addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)}}
function onKey(e){if(e.target.id!='ab-pr')return;const k=e.key;if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(k))return;e.preventDefault();const g=st.ang;const step=e.shiftKey?10:1;
 if(k=='Home')setArm('a',g.b);else if(k=='End')setArm('a',g.full?norm360(g.b+359):180);else setArm('a',g.a+((k=='ArrowLeft'||k=='ArrowUp')?step:-step));save();const p=$('ab-pr');if(p&&p.focus)p.focus()}
async function onClick(e){const tb=e.target.closest('[data-tab]');if(tb){st.ui.tab=tb.dataset.tab;save();render();return}
 const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
 if(a=='unit'){st.rul.unit=b.dataset.k;save();render()}
 else if(a=='ori'){st.rul.ori=b.dataset.k;save();render()}
 else if(a=='mkclr'){mk=null;drawRuler()}
 else if(a=='mkcopy'){const r=$('ab-rd');if(mk!=null&&r)copy(r.textContent,b);else toast('Avval chizg‘ichda belgi qo‘ying')}
 else if(a=='cside'){st.cal.side=b.dataset.k;calPx=null;save();drawCal()}
 else if(a=='cstep'){calPx=clamp((calPx||PPM()*CARD[0])+(+b.dataset.d)*(e.shiftKey?5:.5),80,1000);drawCal()}
 else if(a=='csave'){const box=$('ab-cal');const wide=(box&&box.clientWidth||((window.innerWidth||1000)-60))>=560;const side=st.cal.side=='auto'?(wide?'long':'short'):st.cal.side;const mm=side=='long'?CARD[0]:CARD[1];
  st.cal.ppm=ppmFromCard(calPx,mm);st.cal.at='karta bo‘yicha, '+fdate(new Date());save();calPx=null;render();toast('Kalibrlash saqlandi')}
 else if(a=='creset'){const old=st.cal.ppm;st.cal.ppm=null;st.cal.at='';calPx=null;save();render();toast('Standart o‘lchamga qaytarildi',{undo:()=>{st.cal.ppm=old;save();render()}})}
 else if(a=='cdiag'){const i=$('ab-diag');const inch=parseFloat(String(i&&i.value||'').replace(',','.'));if(!(inch>=3&&inch<=100)){toast('Diagonalni dyuymda kiriting (masalan, 15,6)');return}
  const sw=window.screen&&screen.width,sh=window.screen&&screen.height;if(!sw||!sh){toast('Ekran o‘lchamini aniqlab bo‘lmadi');return}st.cal.ppm=ppmFromDiag(sw,sh,inch);st.cal.at=`diagonal ${num(inch,1)}″ bo‘yicha (taxminiy)`;save();calPx=null;render();toast('Saqlandi: 1 mm = '+n2(st.cal.ppm)+' px')}
 else if(a=='lmode'){st.lvl.mode=b.dataset.k;save();render()}
 else if(a=='lvon')startLvl();
 else if(a=='lzero'){if(!lvOn||!lvGot){toast('Avval darajani yoqing');return}if(st.lvl.mode=='flat'){st.lvl.ox=+lvRaw.x.toFixed(2);st.lvl.oy=+lvRaw.y.toFixed(2)}else{const a2=lvRaw.e!=null?lvRaw.e:lvRaw.eo;st.lvl.oe=+nearestDev(a2).toFixed(2)}save();lvNoteUpd();toast('Joriy holat nol deb belgilandi')}
 else if(a=='lzr'){st.lvl.ox=0;st.lvl.oy=0;st.lvl.oe=0;save();lvNoteUpd();toast('Tuzatish olib tashlandi')}
 else if(a=='lhold'){lvHold=!lvHold;b.setAttribute('aria-pressed',lvHold);b.textContent=lvHold?'Davom ettirish':'Qotirish';if(!lvHold&&lvOn&&!lvRaf)lvRaf=raf(drawLvl)}
 else if(a=='kon')startKom();
 else if(a=='ktgt'){if(st.kom.target!=null){st.kom.target=null;save();render();return}if(kSm==null){toast('Avval kompasni yoqing');return}st.kom.target=Math.round(norm360(kSm+(+st.kom.dec||0)));save();const keep=kOn;stopKom();render();if(keep)startKom();toast('Yo‘nalish belgilandi: '+st.kom.target+'°')}
 else if(a=='mic')startMic();
 else if(a=='mreset')resetDb();
 else if(a=='msave'){if(!dbAll.length){toast('Avval o‘lchang');return}const note=await promptBox('Joy yoki izoh (ixtiyoriy)','','masalan: yotoqxona, kechasi');if(note==null)return;
  st.snd.log.unshift({id:uid(),t:Date.now(),min:dbMin,avg:leq(dbAll),max:dbMax,dur:Math.round((Date.now()-dbT0)/1000),note:note.trim()});if(st.snd.log.length>50)st.snd.log.length=50;save();drawSndLog();toast('O‘lchov saqlandi')}
 else if(a=='mdel'){const i=st.snd.log.findIndex(x=>x.id==b.dataset.id);if(i<0)return;const[x]=st.snd.log.splice(i,1);save();drawSndLog();toast('O‘chirildi',{undo:()=>{st.snd.log.splice(i,0,x);save();drawSndLog()}})}
 else if(a=='afull'){st.ang.full=b.dataset.v=='1';if(!st.ang.full){st.ang.b=0;if(st.ang.a>180)st.ang.a=180}save();render()}
 else if(a=='aset'){st.ang.a=norm360(st.ang.b+(+b.dataset.v));if(!st.ang.full&&st.ang.a>180){st.ang.b=0;st.ang.a=+b.dataset.v}save();render()}
 else if(a=='acopy')copy(num(angVal(),1)+'°',b)}
function onInput(e){const t=e.target;
 if(t.id=='ab-cr'){calPx=+t.value;const c=$('ab-cardb');const box=$('ab-cal');const wide=(box&&box.clientWidth||1000)>=560;const side=st.cal.side=='auto'?(wide?'long':'short'):st.cal.side;const mm=side=='long'?CARD[0]:CARD[1],other=side=='long'?CARD[1]:CARD[0];const ppm=calPx/mm;
  if(c){c.style.width=(side=='long'?calPx:ppm*other).toFixed(1)+'px';c.style.height=(side=='long'?ppm*other:calPx).toFixed(1)+'px'}const i=$('ab-cinfo');if(i)i.textContent=`${n1(calPx)} px = ${num(mm,2)} mm → 1 mm = ${n2(ppm)} px (≈ ${Math.round(ppm*25.4*(window.devicePixelRatio||1))} nuqta/dyuym)`}
 else if(t.id=='ab-off'){st.snd.off=+t.value;saveD();const o=$('ab-offv');if(o)o.textContent=sgn(st.snd.off)+' dB'}
 else if(t.id=='ab-kdec'){const v=parseFloat(String(t.value).replace(',','.'));st.kom.dec=isNaN(v)?0:clamp(v,-30,30);saveD();if(kSm!=null)drawKom()}
 else if(t.id=='ab-ain'){const v=parseFloat(String(t.value).replace(',','.'));if(isNaN(v))return;const g=st.ang;const mx=g.full?360:180;const d=clamp(v,0,mx);g.a=norm360(g.b+d);if(!g.full&&g.a>180){g.b=0;g.a=d}saveD();drawPr()}}
function onChange(e){const t=e.target;
 if(t.id=='ab-lsnd'){st.lvl.snd=t.checked;save()}
 else if(t.id=='ab-aboth'){st.ang.both=t.checked;if(!t.checked&&!st.ang.full){const d=angVal();st.ang.b=0;st.ang.a=d}save();drawPr()}
 else if(t.id=='ab-asnap'){st.ang.snap=+t.value||1;save()}
 else if(t.id=='ab-areal'){st.ang.real=t.checked;save();drawPr()}}

FI.app('asboblar',{
 init(sec){init(sec)},
 onShow(){vis=true;if(!el)return;st=load();mk=null;calPx=null;render()},
 onHide(){vis=false;stopAll();lvHold=false},
 summary(){const s=load();const L=s.snd.log[0];if(L)return{value:Math.round(L.avg)+' dB',label:'oxirgi shovqin o‘lchovi (taxminiy)'+(s.cal.ppm?' · chizg‘ich kalibrlangan':'')};return{value:'5 ta',label:'chizg‘ich, daraja, kompas, shovqin, burchak'}},
 _t:{dirName,dirShort,angDiff,headingFrom,rmsOf,dbFromRms,leq,refOf,bubble,edgeAngle,nearestDev,ppmFromCard,ppmFromDiag,ticksCm,ticksIn,ptAngle,norm360,REF,DEF_PPM,CARD,seed,load}
});
})();
