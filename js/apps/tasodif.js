/* ====== Tasodifiy tanlov — g‘ildirak, tanga va zar, raqam, ro‘yxatdan, jamoalar ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,num,pnum,uid,cap,PAL,debounce,toast,modal,confirmBox,promptBox,copy}=FI;
const KEY='tasodif';
const TABS=[['wheel','G‘ildirak'],['coin','Tanga va zar'],['num','Raqam'],['list','Ro‘yxatdan'],['teams','Jamoalar']];

/* ================= sof mantiq: kriptografik tasodif ================= */
function rnd32(){const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]}
const TWO32=4294967296,TWO53=9007199254740992;
/* [0, n) oralig‘ida tekis taqsimlangan butun son — rad etish usuli (modulo og‘ishisiz) */
function randBelow(n){n=Math.floor(n);if(!(n>=1)||n>TWO53)throw new Error('Oraliq noto‘g‘ri');if(n===1)return 0;
 if(n<=TWO32){const lim=TWO32-(TWO32%n);let x;do{x=rnd32()}while(x>=lim);return x%n}
 const lim=TWO53-(TWO53%n);let x;do{x=(rnd32()&0x1fffff)*TWO32+rnd32()}while(x>=lim);return x%n}
const randInt=(a,b)=>a+randBelow(b-a+1);
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=randBelow(i+1);const t=a[i];a[i]=a[j];a[j]=t}return a}
/* N ta (0..N-1) dan k ta tanlash */
function pickIdx(N,k,uniq){if(!uniq){const r=[];for(let i=0;i<k;i++)r.push(randBelow(N));return r}
 if(k>N)throw new Error('Takrorsiz '+k+' ta son uchun oraliq yetarli emas');
 if(N<=200000){const a=Array.from({length:N},(_,i)=>i);for(let i=0;i<k;i++){const j=i+randBelow(N-i);const t=a[i];a[i]=a[j];a[j]=t}return a.slice(0,k)}
 const s=new Set();const r=[];while(r.length<k){const x=randBelow(N);if(!s.has(x)){s.add(x);r.push(x)}}return r}
function genNums(o){const dec=Math.max(0,Math.min(4,o.dec|0)),sc=Math.pow(10,dec);const a=Math.ceil(Math.round(o.min*sc*1e6)/1e6),b=Math.floor(Math.round(o.max*sc*1e6)/1e6);
 if(!isFinite(a)||!isFinite(b))throw new Error('Chegaralarni kiriting');if(a>b)throw new Error('Eng kichik son eng kattasidan oshmasin');
 const N=b-a+1;if(N>TWO53)throw new Error('Oraliq juda katta');const k=Math.max(1,Math.min(10000,o.count|0));
 let r=pickIdx(N,k,!!o.uniq).map(i=>(a+i)/sc);if(o.sort=='asc')r.sort((x,y)=>x-y);else if(o.sort=='desc')r.sort((x,y)=>y-x);return r}
/* jamoalar */
function parseSkill(line){const m=String(line).match(/^(.*?\S)\s*(?:[-–:*|]\s*|\s+)(\d+(?:[.,]\d+)?)\s*$/);return m?{n:m[1].trim(),s:parseFloat(m[2].replace(',','.'))}:{n:String(line).trim(),s:0}}
function sizesFor(N,T){const b=Math.floor(N/T),x=N%T;return Array.from({length:T},(_,i)=>b+(i<x?1:0))}
function makeTeams(people,T,skill){/* people: [{n,s}] */const N=people.length;T=Math.max(1,Math.min(N,T|0));const sz=shuffle(sizesFor(N,T));const teams=sz.map(()=>({m:[],s:0}));
 let order=shuffle(people);
 if(!skill){let k=0;teams.forEach((t,i)=>{for(let j=0;j<sz[i];j++)t.m.push(order[k++])})}
 else{order=order.map((p,i)=>({p,i})).sort((a,b)=>b.p.s-a.p.s||a.i-b.i).map(x=>x.p);
  for(const p of order){let best=-1;const cand=[];teams.forEach((t,i)=>{if(t.m.length<sz[i])cand.push(i)});
   let minS=Infinity;for(const i of cand){const t=teams[i];if(t.s<minS-1e-9||(Math.abs(t.s-minS)<1e-9&&best>=0&&t.m.length<teams[best].m.length)){minS=t.s;best=i}}
   const ties=cand.filter(i=>Math.abs(teams[i].s-minS)<1e-9&&teams[i].m.length==teams[best].m.length);best=ties[randBelow(ties.length)];
   teams[best].m.push(p);teams[best].s+=p.s}}
 teams.forEach(t=>{t.s=t.m.reduce((a,p)=>a+p.s,0)});return teams}
/* g‘ildirak: qaysi bo‘lak ko‘rsatkich ostida (yuqorida) */
function segAt(rot,n){const s=360/n;const a=((360-(rot%360))%360+360)%360;return Math.min(n-1,Math.floor(a/s))}
function targetRot(cur,w,n,spins,frac){const s=360/n;const want=((360-(w+frac)*s)%360+360)%360;let base=cur-(((cur%360)+360)%360)+spins*360+want;while(base<cur+spins*360-360)base+=360;return base}
function segColor(i,n){let c=PAL[i%PAL.length];if(n>1&&i==n-1&&i%PAL.length===0)c=PAL[5];return c}
function parseLines(t,max){return String(t||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean).slice(0,max||1000)}

/* ================= holat ================= */
const TCOL=['Qizil','Ko‘k','Yashil','Sariq','Binafsha','To‘q sariq','Pushti','Firuza','Kulrang','Jigarrang','Oq','Qora'];
const TCOLV=['#c62828','#1d6fb8','#1f8a4c','#b7791f','#8e44ad','#ff4f00','#d63384','#0f8a8a','#6b7280','#8d5a3b','#9ca2aa','#111214'];
const NAMES='Aziza\nBobur\nDilnoza\nJasur\nKamola\nMalika\nNodir\nOdil\nSardor\nShahzoda\nUlug‘bek\nZarina';
function sampleWheels(){return[{id:uid(),name:'Bugun nima yeymiz?',items:['Osh','Lag‘mon','Manti','Shashlik','Somsa','Norin','Chuchvara','Dimlama']},{id:uid(),name:'Kim navbatchi?',items:['Aziza','Bobur','Dilnoza','Jasur','Kamola','Sardor']},{id:uid(),name:'Ha yoki yo‘q',items:['Ha','Yo‘q']}]}
function load(){let s=S.get(KEY,null);if(!s||typeof s!='object')s={};
 s=Object.assign({tab:'wheel',wheels:null,wid:'',rmWin:false,spinSec:5,sound:true,wHist:[],coin:null,dice:null,num:null,numHist:[],list:null,teams:null},s);
 if(!Array.isArray(s.wheels)||!s.wheels.length)s.wheels=sampleWheels();s.wheels.forEach(w=>{if(!Array.isArray(w.items))w.items=[]});if(!s.wheels.some(w=>w.id==s.wid))s.wid=s.wheels[0].id;
 if(!Array.isArray(s.wHist))s.wHist=[];if(!Array.isArray(s.numHist))s.numHist=[];
 s.coin=Object.assign({n:1,h:0,t:0,hist:[]},s.coin||{});s.dice=Object.assign({n:2,sides:6,mod:0,hist:[]},s.dice||{});
 s.num=Object.assign({min:'1',max:'100',count:'1',uniq:true,sort:'none',dec:'0',sep:'comma'},s.num||{});
 s.list=Object.assign({text:NAMES,n:'1',dedupe:true,noRep:false,used:[],res:[],resT:''},s.list||{});
 s.teams=Object.assign({text:'Aziza - 7\nBobur - 5\nDilnoza - 8\nJasur - 6\nKamola - 4\nMalika - 9\nNodir - 5\nOdil - 7\nSardor - 6\nShahzoda - 8',mode:'n',n:'2',k:'3',skill:true,cap:false,nm:'col',res:null},s.teams||{});
 if(!TABS.some(t=>t[0]==s.tab))s.tab='wheel';return s}

/* ================= ovoz ================= */
let ac=null;
function ensureAC(){try{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ac=new C()}if(ac.state=='suspended')ac.resume()}catch(e){return null}return ac}
function tone(f,t0,dur,type,g){const o=ac.createOscillator(),gn=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t0);gn.gain.setValueAtTime(0.0001,t0);gn.gain.exponentialRampToValueAtTime(Math.max(0.0002,g),t0+0.008);gn.gain.exponentialRampToValueAtTime(0.0001,t0+dur);o.connect(gn);gn.connect(ac.destination);o.start(t0);o.stop(t0+dur+0.05)}
function snd(kind){if(!st||!st.sound||!ac||ac.state!='running')return;const t=ac.currentTime+0.01;
 try{if(kind=='tick')tone(1500,t,0.03,'square',0.04);else if(kind=='win')[523.3,659.3,784,1046.5].forEach((f,i)=>tone(f,t+i*0.12,0.6,'triangle',0.2));else if(kind=='coin'){tone(2200,t,0.08,'sine',0.12);tone(3100,t+0.05,0.12,'sine',0.08)}else if(kind=='dice'){for(let i=0;i<4;i++)tone(300+i*80,t+i*0.05,0.04,'triangle',0.1)}}catch(e){}}
const RM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ================= UI ================= */
let st=null,el=null,visible=false;
const save=()=>S.set(KEY,st);const saveSoon=debounce(save,400);
function css(){return`<style>
#tasodif .ts-tabs{margin:0 0 18px}
#tasodif .ts-wrap{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:24px;align-items:start}
#tasodif .ts-wheelw{position:relative;width:min(100%,440px);margin:0 auto;aspect-ratio:1}
#tasodif .ts-wheelw #ts-wsvg{width:100%;height:100%;display:block}
#tasodif #ts-wsvg{cursor:pointer;border-radius:50%}
#tasodif #ts-wsvg:focus-visible{outline:3px solid var(--acc);outline-offset:4px}
#tasodif .ts-wheelw svg.ts-ptr{position:absolute;left:50%;top:-6px;transform:translateX(-50%);width:34px;height:40px;pointer-events:none;filter:drop-shadow(0 2px 2px #0004)}
#tasodif .ts-hub{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:22%;aspect-ratio:1;border-radius:50%;background:var(--card);border:3px solid var(--ink);display:grid;place-items:center;font-weight:700;font-size:clamp(10px,2.6vw,13px);pointer-events:none;text-align:center;line-height:1.1}
#tasodif .ts-res{min-height:48px;text-align:center;font:700 clamp(22px,5vw,32px)/1.2 Geist,sans-serif;overflow-wrap:anywhere;margin-top:10px}
#tasodif .ts-items{min-height:200px;font-size:16px}
#tasodif .ts-hist{list-style:none;padding:0;margin:0;max-height:260px;overflow:auto}
#tasodif .ts-hist li{display:flex;gap:8px;justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0;font-size:14px}
#tasodif .ts-hist li b{overflow-wrap:anywhere}
#tasodif .ts-cz{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:20px;align-items:start}
#tasodif .ts-coins{display:flex;flex-wrap:wrap;gap:14px;justify-content:center;min-height:150px;align-items:center;perspective:800px;padding:10px 0}
#tasodif .ts-coin{width:120px;height:120px;position:relative;transform-style:preserve-3d;transition:transform 1.1s cubic-bezier(.2,.7,.2,1)}
#tasodif .ts-coins.many .ts-coin{width:64px;height:64px}
#tasodif .ts-face{position:absolute;inset:0;border-radius:50%;backface-visibility:hidden;-webkit-backface-visibility:hidden;display:grid;place-items:center;font-weight:700;color:#3b2a06;background:radial-gradient(circle at 35% 30%,#ffe9a8,#e0b44c 55%,#b8862a);border:4px solid #c99a3a;box-shadow:inset 0 0 0 3px #f6d98a}
#tasodif .ts-face.r{transform:rotateY(180deg);background:radial-gradient(circle at 35% 30%,#f2f3f5,#c3c7cd 55%,#8d939b);border-color:#a6abb2;box-shadow:inset 0 0 0 3px #e3e5e8;color:#2b2e33}
#tasodif .ts-face span{font-size:13px;letter-spacing:.08em}
#tasodif .ts-coins.many .ts-face span{font-size:9px}
#tasodif .ts-face svg{width:46%;height:46%}
#tasodif .ts-dice{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;min-height:90px;align-items:center;padding:8px 0}
#tasodif .ts-die{width:68px;height:68px;display:grid;place-items:center;position:relative}
#tasodif .ts-die svg{width:100%;height:100%;position:absolute;inset:0}
#tasodif .ts-die b{position:relative;font-size:24px;font-variant-numeric:tabular-nums}
#tasodif .ts-dice.roll .ts-die{animation:ts-sh .12s linear infinite}
@keyframes ts-sh{0%{transform:rotate(-8deg)}50%{transform:rotate(8deg)}100%{transform:rotate(-8deg)}}
#tasodif .ts-sum{font:700 clamp(30px,7vw,44px)/1 Geist,sans-serif;text-align:center;font-variant-numeric:tabular-nums}
#tasodif .ts-hs{display:flex;flex-wrap:wrap;gap:4px}
#tasodif .ts-hs i{font-style:normal;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:700}
#tasodif .ts-hs i.g{background:#e0b44c;color:#3b2a06}#tasodif .ts-hs i.r{background:#c3c7cd;color:#2b2e33}
#tasodif .ts-nums{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding:10px 0;max-height:360px;overflow:auto}
#tasodif .ts-nums span{background:var(--soft);border-radius:10px;padding:6px 12px;font:700 22px/1.2 Geist,sans-serif;font-variant-numeric:tabular-nums}
#tasodif .ts-nums.one span{font-size:clamp(56px,14vw,96px);padding:10px 28px;background:var(--accs);color:var(--acc2)}
#tasodif .ts-ol{margin:0;padding-left:28px}
#tasodif .ts-ol li{padding:4px 0;font-size:17px;overflow-wrap:anywhere}
#tasodif .ts-ol.win li{font-weight:700;font-size:20px}
#tasodif .ts-flash{font:700 clamp(28px,7vw,44px)/1.2 Geist,sans-serif;text-align:center;min-height:60px;overflow-wrap:anywhere;color:var(--acc2)}
#tasodif .ts-teams{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,210px),1fr));gap:12px}
#tasodif .ts-team{border:1px solid var(--line);border-radius:var(--r);padding:12px;border-top:6px solid var(--c)}
#tasodif .ts-team h4{margin:0 0 6px;display:flex;justify-content:space-between;gap:8px;font-size:16px}
#tasodif .ts-team ol{margin:0;padding-left:22px}
#tasodif .ts-team li{padding:2px 0;overflow-wrap:anywhere}
#tasodif .ts-f3{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,120px),1fr));gap:10px;align-items:end}
@media(max-width:900px){#tasodif .ts-wrap{grid-template-columns:minmax(0,1fr)}}
@media(prefers-reduced-motion:reduce){#tasodif .ts-coin{transition:none}#tasodif .ts-dice.roll .ts-die{animation:none}}
.ts-winm{text-align:center;padding:8px 0}.ts-winm b{display:block;font:700 clamp(32px,8vw,52px)/1.15 Geist,sans-serif;color:var(--acc2);overflow-wrap:anywhere;margin:6px 0}
</style>`}

/* ---------------- g‘ildirak ---------------- */
const wheel=()=>st.wheels.find(w=>w.id==st.wid)||st.wheels[0];
let rot=0,spinning=false,spinRaf=0,spinEnd=null;
function panelWheel(){return`<div id="ts-p-wheel" role="tabpanel">
 <div class="ts-wrap"><div>
  <div class="ts-wheelw"><svg id="ts-wsvg" viewBox="-110 -110 220 220" role="button" tabindex="0" aria-label="G‘ildirakni aylantirish"><g id="ts-wg"></g></svg>
   <svg class="ts-ptr" viewBox="0 0 34 40" aria-hidden="true"><path d="M17 38 L3 6 Q17 -2 31 6 Z" style="fill:var(--acc);stroke:var(--card);stroke-width:2"/></svg><div class="ts-hub" id="ts-hub">Aylantir</div></div>
  <div class="ts-res" id="ts-wres" aria-live="polite"></div>
  <div class="row" style="justify-content:center"><button type="button" id="ts-spin" style="min-width:180px;min-height:52px;font-size:18px">Aylantirish</button></div>
  <div class="row" style="justify-content:center;margin-top:8px"><label class="ck small"><input type="checkbox" id="ts-rmw">G‘olibni avtomatik olib tashlash</label><label class="ck small"><input type="checkbox" id="ts-snd">Ovoz</label>
   <label class="f small" style="flex-direction:row;align-items:center;gap:8px">Davomiyligi<select id="ts-ssec" style="width:auto">${[2,3,5,7,10].map(n=>`<option value="${n}">${n} soniya</option>`).join('')}</select></label></div>
  <p class="muted tiny" style="text-align:center;margin:6px 0 0">G‘ildirakni bosing yoki <kbd>Probel</kbd>/<kbd>Enter</kbd>. G‘olib oldindan kriptografik tasodif bilan teng ehtimolda tanlanadi.</p>
 </div>
 <div class="stack">
  <div class="row"><select id="ts-wsel" aria-label="Saqlangan g‘ildiraklar" style="flex:1 1 180px;width:auto"></select><button class="ghost sm" type="button" id="ts-wnew">Yangi</button></div>
  <div class="row tight"><button class="ghost sm" type="button" id="ts-wren">Nomini o‘zgartirish</button><button class="ghost sm" type="button" id="ts-wdup">Nusxa</button><button class="danger sm" type="button" id="ts-wdel">O‘chirish</button></div>
  <label class="f"><span class="row between"><span>Variantlar (har qatorda bittasi)</span><span class="tiny" id="ts-wcnt"></span></span><textarea id="ts-items" class="ts-items" spellcheck="false"></textarea></label>
  <div class="row tight"><button class="ghost sm" type="button" id="ts-wshuf">Aralashtirish</button><button class="ghost sm" type="button" id="ts-wsort">Alifbo bo‘yicha</button><button class="ghost sm" type="button" id="ts-wdedup">Takrorlarni olib tashlash</button><button class="ghost sm" type="button" id="ts-wclr">Tozalash</button></div>
  <div class="row between"><b>Natijalar tarixi</b><button class="ghost sm" type="button" id="ts-whclr">Tozalash</button></div>
  <ul class="ts-hist" id="ts-whist"></ul>
 </div></div>
</div>`}
function drawWheel(){const w=wheel();const items=w.items;const n=items.length;const g=$('ts-wg');
 if(!n){g.innerHTML='<circle r="100" style="fill:var(--soft2)"/><text y="4" text-anchor="middle" style="fill:var(--mut);font-size:11px">Variant qo‘shing</text>';applyRot();return}
 if(n==1){g.innerHTML=`<circle r="100" style="fill:${PAL[0]}"/><text x="0" y="-55" text-anchor="middle" style="fill:#fff;font-size:13px;font-weight:600">${esc(items[0].slice(0,18))}</text>`;applyRot();return}
 const s=360/n,R=100;const fs=n<=8?12.5:n<=14?10.5:n<=24?8.5:n<=40?6.5:5;const mc=n<=8?16:n<=14?18:n<=24?20:24;let h='';
 for(let i=0;i<n;i++){const a0=(i*s-90)*Math.PI/180,a1=((i+1)*s-90)*Math.PI/180;const x0=R*Math.cos(a0),y0=R*Math.sin(a0),x1=R*Math.cos(a1),y1=R*Math.sin(a1);
  h+=`<path d="M0,0 L${x0.toFixed(3)},${y0.toFixed(3)} A${R},${R} 0 ${s>180?1:0} 1 ${x1.toFixed(3)},${y1.toFixed(3)} Z" style="fill:${segColor(i,n)};stroke:var(--card);stroke-width:${n>40?0.4:1}"/>`;
  const c=(i+0.5)*s;const t=items[i].length>mc?items[i].slice(0,mc-1)+'…':items[i];
  h+=`<text x="${R-8}" y="0" text-anchor="end" dominant-baseline="central" transform="rotate(${(c-90).toFixed(3)})" style="fill:#fff;font-size:${fs}px;font-weight:600">${esc(t)}</text>`}
 h+=`<circle r="${R}" style="fill:none;stroke:var(--ink);stroke-width:2"/>`;g.innerHTML=h;applyRot()}
function applyRot(){const g=$('ts-wg');if(g)g.setAttribute('transform',`rotate(${(rot%360).toFixed(3)})`)}
function renderWheelSide(){const w=wheel();$('ts-wsel').innerHTML=st.wheels.map(x=>`<option value="${esc(x.id)}"${x.id==w.id?' selected':''}>${esc(x.name)} (${x.items.length})</option>`).join('');
 if(document.activeElement!=$('ts-items'))$('ts-items').value=w.items.join('\n');$('ts-wcnt').textContent=w.items.length+' ta'+(w.items.length>=100?' (ko‘pi bilan 100)':'');
 $('ts-rmw').checked=!!st.rmWin;$('ts-snd').checked=!!st.sound;$('ts-ssec').value=String(st.spinSec);$('ts-wdel').disabled=st.wheels.length<2;renderWHist()}
function renderWHist(){$('ts-whist').innerHTML=st.wHist.length?st.wHist.map(h=>{const d=new Date(h.t);return`<li><span><b>${esc(h.v)}</b> <span class="muted tiny">· ${esc(h.w)}</span></span><span class="muted tiny">${pad(d.getHours())}:${pad(d.getMinutes())}${ds(d)!=today()?' · '+d.getDate()+'.'+pad(d.getMonth()+1):''}</span></li>`}).join(''):'<li class="muted">Hali aylantirilmagan.</li>'}
function itemsFromText(){const w=wheel();w.items=parseLines($('ts-items').value,100).map(x=>x.slice(0,60));$('ts-wcnt').textContent=w.items.length+' ta'+(w.items.length>=100?' (ko‘pi bilan 100)':'');save();drawWheel();const o=$('ts-wsel').selectedOptions[0];if(o)o.textContent=w.name+' ('+w.items.length+')'}
function spin(){if(spinning)return;const w=wheel();const n=w.items.length;if(n<2){toast(n?'Kamida ikkita variant kerak':'Avval variantlarni yozing');$('ts-items').focus();return}
 ensureAC();const win=randBelow(n);const frac=0.15+randBelow(7001)/10000;const dur=RM()?0:st.spinSec*1000;const spins=RM()?1:Math.max(3,Math.round(st.spinSec*1.4))+randBelow(3);
 const from=rot,to=targetRot(rot,win,n,spins,frac);spinning=true;$('ts-spin').disabled=true;$('ts-wres').textContent='';$('ts-hub').textContent='…';
 const wid=w.id,label=w.items[win];spinEnd=()=>{cancelAnimationFrame(spinRaf);spinRaf=0;rot=to%360;applyRot();spinning=false;spinEnd=null;$('ts-spin').disabled=false;$('ts-hub').textContent='Aylantir';done(wid,win,label)};
 if(!dur){spinEnd();return}
 const t0=performance.now();let last=segAt(from,n);const ease=x=>1-Math.pow(1-x,4);
 const f=now=>{const p=Math.min(1,(now-t0)/dur);rot=from+(to-from)*ease(p);applyRot();const sg=segAt(rot,n);if(sg!==last){last=sg;snd('tick')}if(p<1)spinRaf=requestAnimationFrame(f);else spinEnd()};spinRaf=requestAnimationFrame(f)}
async function done(wid,idx,label){const w=st.wheels.find(x=>x.id==wid);st.wHist.unshift({v:label,w:w?w.name:'',t:Date.now()});st.wHist=st.wHist.slice(0,30);save();renderWHist();
 $('ts-wres').innerHTML='G‘olib: <span class="acc">'+esc(label)+'</span>';snd('win');
 const removeIt=()=>{if(!w)return;const i=w.items.indexOf(label);if(i<0)return;w.items.splice(i,1);save();if(w.id==st.wid){$('ts-items').value=w.items.join('\n');renderWheelSide();drawWheel()}
  toast(`«${label}» g‘ildirakdan olib tashlandi`,{undo(){w.items.splice(Math.min(i,w.items.length),0,label);save();if(w.id==st.wid){$('ts-items').value=w.items.join('\n');renderWheelSide();drawWheel()}}})};
 if(!visible){toast('G‘ildirak natijasi: '+label);if(st.rmWin)removeIt();return}
 const r=await modal('G‘olib',`<div class="ts-winm"><span class="muted">${esc(w?w.name:'')}</span><b>${esc(label)}</b></div>`,[{label:'Yopish',value:null,cls:'ghost'},...(st.rmWin?[]:[{label:'Olib tashlash',value:'rm',cls:'ghost'}]),{label:'Yana aylantirish',value:'again'}]);
 if(st.rmWin||r=='rm')removeIt();if(r=='again')setTimeout(spin,50)}

/* ---------------- tanga va zar ---------------- */
let coinRot=[],rolling=null;
const EMB='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3 L24.5 14.5 L37 15 L27 22.5 L30.5 35 L20 27.5 L9.5 35 L13 22.5 L3 15 L15.5 14.5 Z" style="fill:currentColor;opacity:.75"/></svg>';
function panelCoin(){return`<div id="ts-p-coin" role="tabpanel" hidden><div class="ts-cz">
 <div class="box stack"><div class="row between"><b>Tanga</b><label class="f small" style="flex-direction:row;align-items:center;gap:8px">Soni<select id="ts-cn" style="width:auto">${[1,2,3,4,5,6,8,10].map(n=>`<option value="${n}">${n} ta</option>`).join('')}</select></label></div>
  <div class="ts-coins" id="ts-coins"></div><div class="ts-res" id="ts-cres" aria-live="polite"></div>
  <div class="row" style="justify-content:center"><button type="button" id="ts-flip" style="min-width:170px;min-height:52px;font-size:18px">Tashlash</button></div>
  <div class="grid" id="ts-cst" style="grid-template-columns:repeat(auto-fit,minmax(90px,1fr))"></div>
  <div class="track" aria-hidden="true"><i id="ts-cbar" style="background:#e0b44c"></i></div>
  <div class="row between"><span class="small muted">So‘nggi natijalar (G — gerb, R — raqam)</span><button class="ghost sm" type="button" id="ts-cclr">Statistikani tozalash</button></div>
  <div class="ts-hs" id="ts-chist"></div></div>
 <div class="box stack"><div class="row between"><b>Zar</b><span class="muted small" id="ts-dinfo"></span></div>
  <div class="ts-f3"><label class="f">Zarlar soni<select id="ts-dn">${[1,2,3,4,5,6,7,8,9,10].map(n=>`<option value="${n}">${n}</option>`).join('')}</select></label><label class="f">Qo‘shimcha (±)<input type="number" inputmode="numeric" id="ts-dmod" min="-100" max="100"></label></div>
  <div class="chips" id="ts-dsides">${[4,6,8,10,12,20,100].map(n=>`<button type="button" class="chip" data-sides="${n}">d${n}</button>`).join('')}</div>
  <div class="ts-dice" id="ts-dice"></div><div class="ts-sum" id="ts-dsum" aria-live="polite"></div>
  <div class="row" style="justify-content:center"><button type="button" id="ts-roll" style="min-width:170px;min-height:52px;font-size:18px">Zar tashlash</button></div>
  <div class="row between"><span class="small muted">Tarix</span><button class="ghost sm" type="button" id="ts-dclr">Tozalash</button></div>
  <ul class="ts-hist" id="ts-dhist"></ul></div>
</div></div>`}
function coinHTML(i,many){return`<div class="ts-coin" id="ts-coin${i}" style="transform:rotateY(${coinRot[i]||0}deg)"><div class="ts-face">${EMB}<span>GERB</span></div><div class="ts-face r"><span style="font-size:${many?22:44}px;letter-spacing:0">1</span><span>RAQAM</span></div></div>`}
function renderCoins(){const n=st.coin.n;const many=n>1;$('ts-coins').className='ts-coins'+(many?' many':'');$('ts-coins').innerHTML=Array.from({length:n},(_,i)=>coinHTML(i,many)).join('');$('ts-cn').value=String(n);renderCoinStats()}
function renderCoinStats(){const c=st.coin,T=c.h+c.t;const ph=T?c.h/T*100:50;
 let cur=0,curV='',best=0,run=0,prev='';for(const x of c.hist.slice().reverse()){run=x==prev?run+1:1;prev=x;best=Math.max(best,run)}if(c.hist.length){curV=c.hist[0];for(const x of c.hist){if(x==curV)cur++;else break}}
 $('ts-cst').innerHTML=`<div class="stat"><small>Gerb</small><b>${c.h}</b><small>${T?Math.round(ph*10)/10:0}%</small></div><div class="stat"><small>Raqam</small><b>${c.t}</b><small>${T?Math.round((100-ph)*10)/10:0}%</small></div><div class="stat"><small>Jami</small><b>${T}</b><small>tashlash</small></div><div class="stat"><small>Ketma-ket</small><b>${cur}</b><small>${curV?(curV=='G'?'gerb':'raqam')+' · rekord '+best:'—'}</small></div>`;
 $('ts-cbar').style.width=ph+'%';$('ts-chist').innerHTML=c.hist.slice(0,60).map(x=>`<i class="${x=='G'?'g':'r'}" title="${x=='G'?'Gerb':'Raqam'}">${x}</i>`).join('')||'<span class="muted small">Hali tashlanmagan</span>'}
function flip(){ensureAC();const n=st.coin.n;const res=[];for(let i=0;i<n;i++)res.push(randBelow(2)?'R':'G');
 res.forEach((r,i)=>{const cur=coinRot[i]||0;const base=cur-(((cur%360)+360)%360);coinRot[i]=base+(RM()?360:1800+360*randBelow(2))+(r=='R'?180:0);const c=$('ts-coin'+i);if(c)c.style.transform=`rotateY(${coinRot[i]}deg)`});
 snd('coin');$('ts-flip').disabled=true;$('ts-cres').textContent='';
 const fin=()=>{$('ts-flip').disabled=false;const g=res.filter(x=>x=='G').length;st.coin.h+=g;st.coin.t+=n-g;st.coin.hist=res.slice().reverse().concat(st.coin.hist).slice(0,200);save();
  $('ts-cres').textContent=n==1?(res[0]=='G'?'Gerb':'Raqam'):`${g} ta gerb, ${n-g} ta raqam`;renderCoinStats()};
 if(RM())fin();else setTimeout(fin,1100)}
const PIPS={1:[[50,50]],2:[[28,28],[72,72]],3:[[28,28],[50,50],[72,72]],4:[[28,28],[72,28],[28,72],[72,72]],5:[[28,28],[72,28],[50,50],[28,72],[72,72]],6:[[28,26],[72,26],[28,50],[72,50],[28,74],[72,74]]};
const DSH={4:'M50 6 L94 88 L6 88 Z',8:'M50 4 L94 50 L50 96 L6 50 Z',10:'M50 4 L92 40 L76 94 L24 94 L8 40 Z',12:'M50 4 L90 30 L90 72 L50 96 L10 72 L10 30 Z',20:'M50 3 L92 27 L92 73 L50 97 L8 73 L8 27 Z',100:'M50 4 A46 46 0 1 1 49.9 4 Z'};
function dieHTML(v,sides){if(sides==6&&v>=1&&v<=6)return`<div class="ts-die" role="img" aria-label="${v}"><svg viewBox="0 0 100 100"><rect x="4" y="4" width="92" height="92" rx="16" style="fill:var(--card);stroke:var(--ink);stroke-width:4"/>${PIPS[v].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" style="fill:${v==1?'var(--acc)':'var(--ink)'}"/>`).join('')}</svg></div>`;
 return`<div class="ts-die" role="img" aria-label="${v}"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="${DSH[sides]||DSH[20]}" style="fill:var(--accs);stroke:var(--acc2);stroke-width:4;stroke-linejoin:round"/></svg><b style="${sides==4?'margin-top:20px':''}">${v}</b></div>`}
function renderDiceSet(){const d=st.dice;$('ts-dn').value=String(d.n);if(document.activeElement!=$('ts-dmod'))$('ts-dmod').value=d.mod||0;$$('#ts-dsides .chip',el).forEach(b=>b.classList.toggle('on',+b.dataset.sides==d.sides));
 const mn=d.n+(+d.mod||0),mx=d.n*d.sides+(+d.mod||0),avg=d.n*(d.sides+1)/2+(+d.mod||0);$('ts-dinfo').textContent=`${d.n}d${d.sides}${d.mod?(d.mod>0?'+':'−')+Math.abs(d.mod):''} · ${mn}–${mx}, o‘rtacha ${String(avg).replace('.',',')}`;
 const last=d.hist[0];if(!rolling){if(last&&last.sides==d.sides&&last.r.length==d.n){$('ts-dice').innerHTML=last.r.map(v=>dieHTML(v,d.sides)).join('');$('ts-dsum').textContent=d.n>1||last.mod?'Yig‘indi: '+last.sum:''}else{$('ts-dice').innerHTML=Array.from({length:d.n},()=>dieHTML(d.sides==6?6:d.sides,d.sides)).join('');$('ts-dsum').textContent=''}}
 $('ts-dhist').innerHTML=d.hist.length?d.hist.slice(0,30).map(h=>{const t=new Date(h.t);return`<li><span>${h.r.length}d${h.sides}${h.mod?(h.mod>0?'+':'−')+Math.abs(h.mod):''}: <span class="muted">${h.r.join(' + ')}${h.mod?(h.mod>0?' + ':' − ')+Math.abs(h.mod):''}</span> = <b>${h.sum}</b></span><span class="muted tiny">${pad(t.getHours())}:${pad(t.getMinutes())}:${pad(t.getSeconds())}</span></li>`}).join(''):'<li class="muted">Hali tashlanmagan</li>'}
function roll(){if(rolling)return;ensureAC();const d=st.dice;const r=Array.from({length:d.n},()=>1+randBelow(d.sides));const mod=+d.mod||0;const sum=r.reduce((a,x)=>a+x,0)+mod;
 const fin=()=>{clearInterval(rolling&&rolling.iv);rolling=null;$('ts-dice').classList.remove('roll');$('ts-roll').disabled=false;d.hist.unshift({r,sides:d.sides,mod,sum,t:Date.now()});d.hist=d.hist.slice(0,50);save();renderDiceSet();
  $('ts-dsum').textContent=(d.n>1||mod?'Yig‘indi: ':'')+sum};
 snd('dice');if(RM()){fin();return}$('ts-roll').disabled=true;$('ts-dice').classList.add('roll');
 const iv=setInterval(()=>{$('ts-dice').innerHTML=Array.from({length:d.n},()=>dieHTML(1+randBelow(d.sides),d.sides)).join('')},70);rolling={iv,fin};setTimeout(()=>{if(rolling&&rolling.iv===iv)fin()},650)}

/* ---------------- raqam ---------------- */
function panelNum(){return`<div id="ts-p-num" role="tabpanel" hidden><div class="ts-wrap">
 <div class="stack">
  <div class="chips" id="ts-npre"><button type="button" class="chip" data-np="1,6,1,0">Zar 1–6</button><button type="button" class="chip" data-np="1,10,1,0">1–10</button><button type="button" class="chip" data-np="1,100,1,0">1–100</button><button type="button" class="chip" data-np="1,1000,1,0">1–1000</button><button type="button" class="chip" data-np="1,49,6,1">Lotereya 6 / 49</button><button type="button" class="chip" data-np="1,36,5,1">5 / 36</button><button type="button" class="chip" data-np="0,1,1,0">0 yoki 1</button></div>
  <div class="ts-f3"><label class="f">Eng kichik<input inputmode="decimal" id="ts-nmin" data-n="min" autocomplete="off"></label><label class="f">Eng katta<input inputmode="decimal" id="ts-nmax" data-n="max" autocomplete="off"></label><label class="f">Nechta son<input type="number" inputmode="numeric" id="ts-ncount" data-n="count" min="1" max="10000"></label></div>
  <div class="ts-f3"><label class="f">Kasr xonalari<select id="ts-ndec" data-n="dec"><option value="0">Butun son</option><option value="1">1 xona</option><option value="2">2 xona</option><option value="3">3 xona</option></select></label>
   <label class="f">Tartib<select id="ts-nsort" data-n="sort"><option value="none">Tasodifiy tartibda</option><option value="asc">O‘sish bo‘yicha</option><option value="desc">Kamayish bo‘yicha</option></select></label>
   <label class="f">Nusxa ajratgichi<select id="ts-nsep" data-n="sep"><option value="comma">Vergul</option><option value="line">Har biri yangi qatorda</option><option value="space">Bo‘sh joy</option></select></label></div>
  <label class="ck"><input type="checkbox" id="ts-nuniq">Takrorlanmasin (har bir son bir marta)</label>
  <div class="row"><button type="button" id="ts-ngo" style="min-width:170px;min-height:52px;font-size:18px">Yaratish</button><button class="ghost" type="button" id="ts-ncopy">Nusxa olish</button></div>
  <p class="muted tiny" style="margin:0">Kriptografik tasodifiy sonlar (crypto.getRandomValues), modulo og‘ishisiz. <kbd>Enter</kbd> — yangi son.</p>
 </div>
 <div class="stack"><div class="ts-nums" id="ts-nres" aria-live="polite"></div><div class="muted small" id="ts-ninfo" style="text-align:center"></div>
  <div class="row between"><b>Oldingi natijalar</b><button class="ghost sm" type="button" id="ts-nhclr">Tozalash</button></div><ul class="ts-hist" id="ts-nhist"></ul></div>
</div></div>`}
const nFmt=(v,dec)=>{const s=(+v).toFixed(dec|0);return s.replace('.',',').replace('-','−')};
function renderNumSet(){const o=st.num;['min','max','count'].forEach(k=>{const i=$('ts-n'+k);if(document.activeElement!=i)i.value=o[k]});$('ts-ndec').value=o.dec;$('ts-nsort').value=o.sort;$('ts-nsep').value=o.sep;$('ts-nuniq').checked=!!o.uniq;
 $$('#ts-npre .chip',el).forEach(b=>{const[a,c,k,u]=b.dataset.np.split(',');b.classList.toggle('on',pnum(o.min)==+a&&pnum(o.max)==+c&&+o.count==+k&&(!!o.uniq)==!!+u&&o.dec=='0')})}
function renderNumRes(){const h=st.numHist[0];const r=$('ts-nres');if(!h){r.className='ts-nums';r.innerHTML='<span class="muted" style="background:none;font-size:16px;font-weight:400">«Yaratish» tugmasini bosing</span>';$('ts-ninfo').textContent='';}
 else{r.className='ts-nums'+(h.v.length==1?' one':'');r.innerHTML=h.v.map(x=>`<span>${esc(nFmt(x,h.dec))}</span>`).join('');$('ts-ninfo').textContent=`${h.v.length} ta son · ${nFmt(h.min,h.dec)} … ${nFmt(h.max,h.dec)}${h.u?' · takrorsiz':''}${h.v.length>1?' · yig‘indi '+nFmt(h.v.reduce((a,x)=>a+x,0),h.dec):''}`}
 $('ts-nhist').innerHTML=st.numHist.slice(1,15).map(x=>{const t=new Date(x.t);return`<li><span style="overflow-wrap:anywhere">${esc(x.v.slice(0,20).map(v=>nFmt(v,x.dec)).join(', '))}${x.v.length>20?' …':''}</span><span class="muted tiny">${pad(t.getHours())}:${pad(t.getMinutes())}</span></li>`}).join('')||'<li class="muted">—</li>'}
function genNum(){const o=st.num;try{const v=genNums({min:pnum(o.min),max:pnum(o.max),count:+o.count||1,uniq:o.uniq,sort:o.sort,dec:+o.dec});st.numHist.unshift({v,dec:+o.dec,min:pnum(o.min),max:pnum(o.max),u:!!o.uniq,t:Date.now()});st.numHist=st.numHist.slice(0,15);
  /* juda katta natijani saqlashda cheklash */if(st.numHist[0].v.length>2000)st.numHist=[st.numHist[0]];save();renderNumRes();
  const r=$('ts-nres');if(r.animate&&!RM())r.animate([{opacity:.2,transform:'scale(.96)'},{opacity:1,transform:'scale(1)'}],{duration:220})}
 catch(e){toast(e.message)}}
function numText(){const h=st.numHist[0];if(!h)return'';const sep=st.num.sep=='line'?'\n':st.num.sep=='space'?' ':', ';return h.v.map(x=>nFmt(x,h.dec).replace('−','-')).join(sep)}

/* ---------------- ro‘yxatdan ---------------- */
let reveal=null;
function panelList(){return`<div id="ts-p-list" role="tabpanel" hidden><div class="ts-wrap">
 <div class="stack">
  <label class="f"><span class="row between"><span>Ro‘yxat (har qatorda bitta)</span><span class="tiny" id="ts-lcnt"></span></span><textarea id="ts-ltext" spellcheck="false" style="min-height:220px"></textarea></label>
  <div class="ts-f3"><label class="f">Nechta g‘olib<input type="number" inputmode="numeric" id="ts-ln" min="1" max="1000"></label></div>
  <label class="ck"><input type="checkbox" id="ts-ldd">Bir xil qatorlarni bitta deb hisoblash</label>
  <label class="ck"><input type="checkbox" id="ts-lnr">Oldin tanlanganlar qayta chiqmasin</label>
  <div class="row"><button type="button" id="ts-lgo" style="min-width:170px;min-height:52px;font-size:18px">G‘olib tanlash</button><button class="ghost" type="button" id="ts-lshuf">Butun ro‘yxatni aralashtirish</button></div>
  <div class="row tight"><button class="ghost sm" type="button" id="ts-lrm">Tanlanganlarni ro‘yxatdan olib tashlash</button><button class="ghost sm" type="button" id="ts-lreset">Tanlanganlarni unutish</button></div>
 </div>
 <div class="stack"><div class="ts-flash" id="ts-lflash" aria-live="polite"></div><div class="row between"><b id="ts-lrt">Natija</b><button class="ghost sm" type="button" id="ts-lcopy">Nusxa olish</button></div><ol class="ts-ol" id="ts-lres"></ol><p class="muted small" id="ts-lused" style="margin:0"></p></div>
</div></div>`}
function listItems(){const l=st.list;let a=parseLines(l.text,5000);if(l.dedupe){const s=new Set();a=a.filter(x=>{const k=x.toLowerCase();if(s.has(k))return false;s.add(k);return true})}return a}
function eligible(){const a=listItems();if(!st.list.noRep)return a;const u=new Set(st.list.used);return a.filter(x=>!u.has(x))}
function renderListSet(){const l=st.list;if(document.activeElement!=$('ts-ltext'))$('ts-ltext').value=l.text;if(document.activeElement!=$('ts-ln'))$('ts-ln').value=l.n;$('ts-ldd').checked=!!l.dedupe;$('ts-lnr').checked=!!l.noRep;
 const a=listItems(),e=eligible();$('ts-lcnt').textContent=a.length+' ta'+(l.noRep&&e.length!=a.length?` · tanlash mumkin: ${e.length}`:'');
 $('ts-lused').textContent=l.noRep&&l.used.length?`Oldin tanlanganlar (${l.used.length}): ${l.used.slice(-12).join(', ')}${l.used.length>12?' …':''}`:'';$('ts-lreset').disabled=!l.used.length}
function renderListRes(){const l=st.list;$('ts-lrt').textContent=l.resT=='shuf'?'Aralashtirilgan ro‘yxat':l.resT=='win'?'G‘oliblar':'Natija';$('ts-lres').className='ts-ol'+(l.resT=='win'?' win':'');
 $('ts-lres').innerHTML=l.res.length?l.res.map(x=>`<li>${esc(x)}</li>`).join(''):'<li class="muted" style="list-style:none;margin-left:-28px">Hali tanlanmagan</li>';$('ts-lrm').disabled=!(l.resT=='win'&&l.res.length)}
function pickWinners(){if(reveal)return;ensureAC();const l=st.list;const e=eligible();const k=Math.max(1,Math.min(1000,parseInt(l.n)||1));
 if(!e.length){toast(listItems().length?'Hamma allaqachon tanlangan — «Tanlanganlarni unutish»ni bosing':'Ro‘yxat bo‘sh');return}
 if(k>e.length)toast(`Faqat ${e.length} ta nomzod bor — hammasi tanlandi`);
 const w=pickIdx(e.length,Math.min(k,e.length),true).map(i=>e[i]);
 const fin=()=>{if(reveal){clearInterval(reveal.iv);reveal=null}l.res=w;l.resT='win';if(l.noRep)l.used=l.used.concat(w);save();$('ts-lflash').textContent=w.length==1?w[0]:w.length+' ta g‘olib';renderListRes();renderListSet();$('ts-lgo').disabled=false;snd('win')};
 if(RM()||e.length<2){fin();return}$('ts-lgo').disabled=true;const iv=setInterval(()=>{$('ts-lflash').textContent=e[randBelow(e.length)]},70);reveal={iv,fin};setTimeout(()=>{if(reveal&&reveal.iv===iv)fin()},900)}

/* ---------------- jamoalar ---------------- */
function panelTeams(){return`<div id="ts-p-teams" role="tabpanel" hidden><div class="ts-wrap">
 <div class="stack">
  <label class="f"><span class="row between"><span>Ishtirokchilar (har qatorda bittasi)</span><span class="tiny" id="ts-tcnt"></span></span><textarea id="ts-ttext" spellcheck="false" style="min-height:220px"></textarea></label>
  <div class="seg" id="ts-tmode" role="group" aria-label="Bo‘lish usuli"><button type="button" data-tm="n">Jamoalar soni</button><button type="button" data-tm="k">Jamoadagi odam soni</button></div>
  <div class="ts-f3"><label class="f" id="ts-tnl">Jamoalar soni<input type="number" inputmode="numeric" id="ts-tn" min="1" max="100"></label>
   <label class="f">Jamoa nomlari<select id="ts-tnm"><option value="col">Ranglar (Qizil, Ko‘k…)</option><option value="num">Raqamli (1-jamoa…)</option></select></label></div>
  <label class="ck"><input type="checkbox" id="ts-tsk">Kuch darajasi bo‘yicha muvozanatlash</label>
  <p class="muted tiny" style="margin:-6px 0 0">Daraja ism oxirida yoziladi: «Aziza - 7» yoki «Bobur 5». Kuchlilar jamoalarga teng taqsimlanadi.</p>
  <label class="ck"><input type="checkbox" id="ts-tcap">Har jamoaga sardor tayinlash</label>
  <div class="row"><button type="button" id="ts-tgo" style="min-width:170px;min-height:52px;font-size:18px">Jamoalarga bo‘lish</button><button class="ghost" type="button" id="ts-tcopy">Nusxa olish</button></div>
 </div>
 <div class="stack"><div class="muted small" id="ts-tinfo"></div><div class="ts-teams" id="ts-tres"></div></div>
</div></div>`}
function people(){const t=st.teams;return parseLines(t.text,1000).map(l=>t.skill?parseSkill(l):{n:l,s:0})}
function teamName(i){return st.teams.nm=='num'?(i+1)+'-jamoa':(TCOL[i]||((i+1)+'-jamoa'))}
function renderTeamSet(){const t=st.teams;if(document.activeElement!=$('ts-ttext'))$('ts-ttext').value=t.text;$$('#ts-tmode button',el).forEach(b=>b.classList.toggle('on',b.dataset.tm==t.mode));
 $('ts-tnl').firstChild.textContent=t.mode=='n'?'Jamoalar soni':'Jamoada nechta odam';if(document.activeElement!=$('ts-tn'))$('ts-tn').value=t.mode=='n'?t.n:t.k;$('ts-tnm').value=t.nm;$('ts-tsk').checked=!!t.skill;$('ts-tcap').checked=!!t.cap;
 const p=people();const T=teamCount(p.length);$('ts-tcnt').textContent=p.length+' kishi'+(p.length?` → ${T} ta jamoa`:'')}
function teamCount(N){const t=st.teams;if(!N)return 0;if(t.mode=='n')return Math.max(1,Math.min(N,parseInt(t.n)||2));const k=Math.max(1,parseInt(t.k)||1);return Math.max(1,Math.min(N,Math.ceil(N/k)))}
function renderTeamRes(){const r=st.teams.res;if(!r||!r.teams.length){$('ts-tres').innerHTML='<div class="empty" style="grid-column:1 / -1">Ismlarni kiriting va «Jamoalarga bo‘lish»ni bosing.</div>';$('ts-tinfo').textContent='';return}
 const sk=r.skill;const sums=r.teams.map(t=>t.s);$('ts-tinfo').textContent=`${r.teams.length} ta jamoa · ${r.teams.reduce((a,t)=>a+t.m.length,0)} kishi`+(sk?` · kuch farqi: ${Math.round((Math.max(...sums)-Math.min(...sums))*10)/10}`:'');
 $('ts-tres').innerHTML=r.teams.map((t,i)=>`<div class="ts-team" style="--c:${st.teams.nm=='num'?PAL[i%PAL.length]:(TCOLV[i]||PAL[i%PAL.length])}"><h4><span>${esc(r.names[i])}</span><span class="muted small">${t.m.length} kishi${sk?' · '+Math.round(t.s*10)/10:''}</span></h4><ol>${t.m.map((p,j)=>`<li>${esc(p.n)}${r.cap&&j==0?' <span class="tag acc">sardor</span>':''}${sk&&p.s?` <span class="muted tiny">(${p.s})</span>`:''}</li>`).join('')}</ol></div>`).join('')}
function splitTeams(){const p=people();if(p.length<2){toast('Kamida ikki kishi kiriting');return}const T=teamCount(p.length);const t=st.teams;
 let teams=makeTeams(p,T,!!t.skill);if(t.cap)teams=teams.map(x=>{if(!x.m.length)return x;const j=randBelow(x.m.length);const m=x.m.slice();const c=m.splice(j,1)[0];return Object.assign({},x,{m:[c].concat(m)})});
 t.res={teams,names:teams.map((_,i)=>teamName(i)),skill:!!t.skill,cap:!!t.cap};save();renderTeamRes();snd('win');
 const r=$('ts-tres');if(r.animate&&!RM())r.animate([{opacity:.3},{opacity:1}],{duration:250})}
function teamText(){const r=st.teams.res;if(!r)return'';return r.teams.map((t,i)=>`${r.names[i]} (${t.m.length}):\n`+t.m.map((p,j)=>`${j+1}. ${p.n}${r.cap&&j==0?' (sardor)':''}`).join('\n')).join('\n\n')}

/* ================= umumiy ================= */
function setTab(k){st.tab=k;save();$$('#ts-tabs button',el).forEach(b=>{const on=b.dataset.tab==k;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});TABS.forEach(([t])=>$('ts-p-'+t).hidden=t!=k);
 if(k=='wheel'){drawWheel();renderWheelSide()}if(k=='coin'){renderCoins();renderDiceSet()}if(k=='num'){renderNumSet();renderNumRes()}if(k=='list'){renderListSet();renderListRes()}if(k=='teams'){renderTeamSet();renderTeamRes()}}
const itemsDeb=debounce(()=>itemsFromText(),300);

function init(root){el=root;st=load();
 el.innerHTML=css()+`<div class="head"><div><h2>Tasodifiy tanlov</h2><p class="sub">G‘ildirak, tanga, zar, tasodifiy son, ro‘yxatdan g‘olib va jamoalarga bo‘lish — halol tasodif bilan.</p></div></div>
 <div class="seg ts-tabs" role="tablist" id="ts-tabs" aria-label="Bo‘limlar">${TABS.map(([k,n])=>`<button type="button" role="tab" data-tab="${k}">${n}</button>`).join('')}</div>
 ${panelWheel()}${panelCoin()}${panelNum()}${panelList()}${panelTeams()}`;
 setTab(st.tab);

 el.addEventListener('click',async e=>{if(e.target.closest('#ts-wsvg')){spin();return}const b=e.target.closest('button');if(!b||!el.contains(b))return;const id=b.id,d=b.dataset;
  if(d.tab){setTab(d.tab);return}
  /* g‘ildirak */
  if(id=='ts-spin')spin();
  else if(id=='ts-wnew'){const v=await promptBox('Yangi g‘ildirak nomi','','Masalan: Dam olish kuni rejasi');if(v==null||!v.trim())return;const w={id:uid(),name:v.trim().slice(0,40),items:['1-variant','2-variant','3-variant']};st.wheels.push(w);st.wid=w.id;save();drawWheel();renderWheelSide();$('ts-items').focus();$('ts-items').select()}
  else if(id=='ts-wren'){const w=wheel();const v=await promptBox('G‘ildirak nomi',w.name);if(v==null||!v.trim())return;w.name=v.trim().slice(0,40);save();renderWheelSide()}
  else if(id=='ts-wdup'){const w=wheel();const c={id:uid(),name:(w.name+' (nusxa)').slice(0,40),items:w.items.slice()};st.wheels.push(c);st.wid=c.id;save();drawWheel();renderWheelSide();toast('Nusxa yaratildi')}
  else if(id=='ts-wdel'){if(st.wheels.length<2)return;const i=st.wheels.findIndex(x=>x.id==st.wid);const[w]=st.wheels.splice(i,1);st.wid=st.wheels[Math.max(0,i-1)].id;save();drawWheel();renderWheelSide();toast(`«${w.name}» o‘chirildi`,{undo(){st.wheels.splice(i,0,w);st.wid=w.id;save();drawWheel();renderWheelSide()}})}
  else if(id=='ts-wshuf'||id=='ts-wsort'||id=='ts-wdedup'||id=='ts-wclr'){const w=wheel();const old=w.items.slice();if(!old.length)return;
   if(id=='ts-wshuf')w.items=shuffle(w.items);else if(id=='ts-wsort'){let co;try{co=new Intl.Collator('uz',{numeric:true,sensitivity:'base'})}catch(x){co=new Intl.Collator(undefined,{numeric:true})}w.items.sort(co.compare)}
   else if(id=='ts-wdedup'){const s=new Set();w.items=w.items.filter(x=>{const k=x.toLowerCase();if(s.has(k))return false;s.add(k);return true});if(w.items.length==old.length){toast('Takrorlar yo‘q');return}}
   else w.items=[];
   $('ts-items').value=w.items.join('\n');save();drawWheel();renderWheelSide();
   if(id=='ts-wclr'||id=='ts-wdedup')toast(id=='ts-wclr'?'Variantlar tozalandi':(old.length-w.items.length)+' ta takror olib tashlandi',{undo(){w.items=old;$('ts-items').value=old.join('\n');save();drawWheel();renderWheelSide()}})}
  else if(id=='ts-whclr'){if(!st.wHist.length)return;const old=st.wHist;st.wHist=[];save();renderWHist();toast('Tarix tozalandi',{undo(){st.wHist=old;save();renderWHist()}})}
  /* tanga va zar */
  else if(id=='ts-flip')flip();
  else if(id=='ts-cclr'){const old=JSON.parse(JSON.stringify(st.coin));if(!old.h&&!old.t)return;st.coin.h=0;st.coin.t=0;st.coin.hist=[];save();renderCoinStats();$('ts-cres').textContent='';toast('Statistika tozalandi',{undo(){st.coin=Object.assign(old,{n:st.coin.n});save();renderCoinStats()}})}
  else if(d.sides){st.dice.sides=+d.sides;save();renderDiceSet()}
  else if(id=='ts-roll')roll();
  else if(id=='ts-dclr'){if(!st.dice.hist.length)return;const old=st.dice.hist;st.dice.hist=[];save();renderDiceSet();toast('Zar tarixi tozalandi',{undo(){st.dice.hist=old;save();renderDiceSet()}})}
  /* raqam */
  else if(d.np){const[a,c,k,u]=d.np.split(',');Object.assign(st.num,{min:a,max:c,count:k,uniq:!!+u,dec:'0'});if(+u)st.num.sort='asc';save();renderNumSet();genNum()}
  else if(id=='ts-ngo')genNum();
  else if(id=='ts-ncopy'){const t=numText();if(t)copy(t,b);else toast('Avval son yarating')}
  else if(id=='ts-nhclr'){if(!st.numHist.length)return;const old=st.numHist;st.numHist=[];save();renderNumRes();toast('Natijalar tozalandi',{undo(){st.numHist=old;save();renderNumRes()}})}
  /* ro‘yxat */
  else if(id=='ts-lgo')pickWinners();
  else if(id=='ts-lshuf'){const a=listItems();if(!a.length){toast('Ro‘yxat bo‘sh');return}st.list.res=shuffle(a);st.list.resT='shuf';save();$('ts-lflash').textContent='';renderListRes()}
  else if(id=='ts-lcopy'){const l=st.list;if(!l.res.length){toast('Natija yo‘q');return}copy(l.res.map((x,i)=>(i+1)+'. '+x).join('\n'),b)}
  else if(id=='ts-lrm'){const l=st.list;if(l.resT!='win'||!l.res.length)return;const old=l.text;const rm=new Set(l.res);const lines=String(l.text).split(/\r?\n/);const kept=lines.filter(x=>!rm.has(x.trim()));l.text=kept.join('\n');save();renderListSet();toast(`${lines.length-kept.length} ta qator olib tashlandi`,{undo(){l.text=old;save();renderListSet()}})}
  else if(id=='ts-lreset'){const l=st.list;if(!l.used.length)return;const old=l.used;l.used=[];save();renderListSet();toast('Tanlanganlar ro‘yxati tozalandi',{undo(){l.used=old;save();renderListSet()}})}
  /* jamoalar */
  else if(d.tm){st.teams.mode=d.tm;save();renderTeamSet()}
  else if(id=='ts-tgo')splitTeams();
  else if(id=='ts-tcopy'){const t=teamText();if(t)copy(t,b);else toast('Avval jamoalarga bo‘ling')}});
 el.addEventListener('keydown',e=>{const t=e.target;
  if(t.id=='ts-wsvg'&&(e.key==' '||e.key=='Enter')){e.preventDefault();spin()}
  else if(e.key=='Enter'&&/^ts-n(min|max|count)$/.test(t.id)){e.preventDefault();st.num[t.dataset.n]=t.value;genNum()}
  else if(e.key=='Enter'&&t.id=='ts-ln'){e.preventDefault();pickWinners()}
  else if(e.key=='Enter'&&t.id=='ts-tn'){e.preventDefault();splitTeams()}});
 el.addEventListener('input',e=>{const t=e.target;
  if(t.id=='ts-items')itemsDeb();
  else if(t.dataset.n&&t.tagName=='INPUT'){st.num[t.dataset.n]=t.value;saveSoon();renderNumSet()}
  else if(t.id=='ts-dmod'){const v=Math.round(pnum(t.value));st.dice.mod=isFinite(v)?Math.max(-100,Math.min(100,v)):0;save();renderDiceSet()}
  else if(t.id=='ts-ltext'){st.list.text=t.value;saveSoon();renderListSet()}
  else if(t.id=='ts-ln'){st.list.n=t.value;saveSoon()}
  else if(t.id=='ts-ttext'){st.teams.text=t.value;saveSoon();renderTeamSet()}
  else if(t.id=='ts-tn'){st.teams[st.teams.mode=='n'?'n':'k']=t.value;saveSoon();renderTeamSet()}});
 el.addEventListener('change',e=>{const t=e.target;
  if(t.id=='ts-items')itemsFromText();
  else if(t.id=='ts-wsel'){st.wid=t.value;rot=0;save();$('ts-wres').textContent='';$('ts-items').value=wheel().items.join('\n');drawWheel();renderWheelSide()}
  else if(t.id=='ts-rmw'){st.rmWin=t.checked;save()}else if(t.id=='ts-snd'){st.sound=t.checked;save();if(t.checked){ensureAC();snd('tick')}}else if(t.id=='ts-ssec'){st.spinSec=+t.value;save()}
  else if(t.id=='ts-cn'){st.coin.n=+t.value;coinRot=[];save();renderCoins();$('ts-cres').textContent=''}
  else if(t.id=='ts-dn'){st.dice.n=+t.value;save();renderDiceSet()}
  else if(t.dataset.n&&t.tagName=='SELECT'){st.num[t.dataset.n]=t.value;save();renderNumSet()}
  else if(t.id=='ts-nuniq'){st.num.uniq=t.checked;save();renderNumSet()}
  else if(t.id=='ts-ldd'){st.list.dedupe=t.checked;save();renderListSet()}else if(t.id=='ts-lnr'){st.list.noRep=t.checked;save();renderListSet()}
  else if(t.id=='ts-tnm'){st.teams.nm=t.value;if(st.teams.res)st.teams.res.names=st.teams.res.teams.map((_,i)=>teamName(i));save();renderTeamRes()}
  else if(t.id=='ts-tsk'){st.teams.skill=t.checked;save();renderTeamSet()}else if(t.id=='ts-tcap'){st.teams.cap=t.checked;save()}});
 document.addEventListener('keydown',e=>{if(!visible||el.hidden||document.querySelector('.modal,.pal'))return;if(e.ctrlKey||e.metaKey||e.altKey)return;const tg=e.target;
  if(/INPUT|TEXTAREA|SELECT/.test(tg.tagName||'')||tg.isContentEditable||/BUTTON|A|SUMMARY/.test(tg.tagName||''))return;if(tg.id=='ts-wsvg')return;
  if(e.key==' '||e.code=='Space'){const f={wheel:spin,coin:flip,num:genNum,list:pickWinners,teams:splitTeams}[st.tab];if(f){e.preventDefault();f()}}
  else if(st.tab=='coin'&&(e.key=='d'||e.key=='D')){e.preventDefault();roll()}});
}

FI.app('tasodif',{init,
 onShow(){visible=true;if(st&&st.tab=='wheel'&&el)drawWheel()},
 onHide(){visible=false;if(spinEnd)spinEnd();if(rolling)rolling.fin();if(reveal)reveal.fin()},
 summary(){const s=st||S.get(KEY,null);if(s&&Array.isArray(s.wHist)&&s.wHist.length){const h=s.wHist[0];const v=String(h.v);return{value:v.length>16?v.slice(0,15)+'…':v,label:'g‘ildirak: '+h.w}}
  if(s&&s.coin&&(s.coin.h||s.coin.t))return{value:s.coin.h+' : '+s.coin.t,label:'gerb : raqam'};
  const n=s&&Array.isArray(s.wheels)?s.wheels.length:3;return{value:n+' ta',label:'saqlangan g‘ildirak'}},
 _t:{randBelow,randInt,shuffle,pickIdx,genNums,parseSkill,sizesFor,makeTeams,segAt,targetRot,segColor,parseLines}});
})();
