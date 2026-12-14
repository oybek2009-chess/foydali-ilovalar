/* ====== Og‘zaki hisob — mashq, sprint, test, xatolar, ko‘paytirish jadvali, tanlov ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,num,pnum,uid,cap,fdate,fshort,PAL,debounce,toast,modal,confirmBox,promptBox,copy}=FI;
const KEY='matematika';
const OPS=[['+','+','Qo‘shish'],['-','−','Ayirish'],['*','×','Ko‘paytirish'],['/','÷','Bo‘lish']];
const sym=o=>(OPS.find(x=>x[0]==o)||OPS[0])[1];
const MODES=[['mashq','Mashq','Vaqt cheklanmagan, xohlagancha yeching'],['sprint','60 soniya','Bir daqiqada iloji boricha ko‘p misol'],['test','10 ta misol','Tez va aniq: natija va vaqt'],['xato','Xatolar ustida','Oldin xato qilingan misollar qayta'],['jadval','Ko‘paytirish jadvali','2–9 jadvallarini yodlash'],['tanlov','Tanlash (kichiklar uchun)','4 ta javobdan to‘g‘risini bosing']];
const modeN=k=>(MODES.find(m=>m[0]==k)||MODES[0])[1];
/* darajalar: add=[a0,a1,b0,b1], mul=[a0,a1,b0,b1], div=[bo‘luvchi0,bo‘luvchi1,javob0,javob1] */
const LV=[{n:'1',d:'10 gacha',add:[0,10,0,10],mul:[1,5,1,10],div:[1,5,1,10]},{n:'2',d:'20 gacha',add:[1,20,1,20],mul:[2,10,2,10],div:[2,10,1,10]},
 {n:'3',d:'100 gacha',add:[10,100,1,100],mul:[2,20,2,12],div:[2,12,2,20]},{n:'4',d:'1000 gacha',add:[100,1000,10,1000],mul:[11,99,2,20],div:[2,20,11,99]},{n:'O‘zim',d:'o‘z oralig‘im'}];
const ODEF={ops:['+','-'],lvl:1,rng:{a0:1,a1:50,b0:1,b1:10},neg:false,snd:true,auto:true,mode:'mashq',tables:[2,3,4,5],sprint:60,tn:10};

/* ---------- sof funksiyalar ---------- */
function rng(seed){let s=seed>>>0||1;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const ri=(r,lo,hi)=>{lo=Math.ceil(lo);hi=Math.floor(hi);if(hi<lo)[lo,hi]=[hi,lo];return lo+Math.floor(r()*(hi-lo+1))};
function make(op,o,r){const L=o.lvl|0,C=o.rng||ODEF.rng,cust=L>=4;let a,b;
 if(op=='+'||op=='-'){const R=cust?[C.a0,C.a1,C.b0,C.b1]:LV[L].add;a=ri(r,R[0],R[1]);b=ri(r,R[2],R[3]);if(op=='-'&&!o.neg&&b>a)[a,b]=[b,a];return{a,op,b,ans:op=='+'?a+b:a-b}}
 if(op=='*'){const R=cust?[C.a0,C.a1,C.b0,C.b1]:LV[L].mul;a=ri(r,R[0],R[1]);b=ri(r,R[2],R[3]);if(!cust&&r()<.5)[a,b]=[b,a];return{a,op,b,ans:a*b}}
 /* bo‘lish: har doim butun javob — bo‘linuvchi = bo‘luvchi × javob */
 if(!cust){const R=LV[L].div;const d=ri(r,R[0],R[1]),q=ri(r,R[2],R[3]);return{a:d*q,op:'/',b:d,ans:q}}
 const b0=Math.max(1,Math.min(C.b0,C.b1)),b1=Math.max(1,C.b0,C.b1),a0=Math.max(0,Math.min(C.a0,C.a1)),a1=Math.max(0,C.a0,C.a1);
 for(let k=0;k<40;k++){const d=ri(r,b0,b1);const q0=Math.ceil(a0/d),q1=Math.floor(a1/d);if(q0<=q1){const q=ri(r,q0,q1);return{a:d*q,op:'/',b:d,ans:q}}}
 for(let d=b0;d<=b1&&d<=b0+1000;d++){const q0=Math.ceil(a0/d),q1=Math.floor(a1/d);if(q0<=q1){const q=ri(r,q0,q1);return{a:d*q,op:'/',b:d,ans:q}}}
 const d=b0,q=Math.max(0,Math.floor(a1/d));return{a:d*q,op:'/',b:d,ans:q}}
const pkey=p=>p.a+p.op+p.b;
function gen(o,r,prev){const ops=(o.ops&&o.ops.length?o.ops:['+']);let p;for(let k=0;k<8;k++){p=make(ops[Math.floor(r()*ops.length)],o,r);if(!prev||pkey(p)!=pkey(prev))break}return p}
/* ko‘paytirish jadvali: kam o‘zlashtirilgan misollar ko‘proq chiqadi */
const fkey=(a,b)=>a+'x'+b;
const mastered=f=>!!f&&f.st>=3;
function genTable(tables,facts,r,prev){const L=[];(tables.length?tables:[2]).forEach(a=>{for(let b=1;b<=10;b++){const f=facts[fkey(a,b)];const w=mastered(f)?1:f&&f.bad>f.ok?6:f?3:4;L.push([a,b,w])}});
 let p;for(let k=0;k<6;k++){let tot=L.reduce((s,x)=>s+x[2],0),x=r()*tot,i=0;while(x>=L[i][2]){x-=L[i][2];i++}const [a,b]=L[i];p=r()<.5&&b>1&&b<10?{a:b,op:'*',b:a,ans:a*b,t:a}:{a,op:'*',b,ans:a*b,t:a};if(!prev||pkey(p)!=pkey(prev))break}return p}
function choices(p,r,neg,n){n=n||4;const s=new Set([p.ans]);const c=[p.ans+1,p.ans-1,p.ans+2,p.ans-2,p.ans+10,p.ans-10,p.op=='*'?p.a+p.b:p.a*p.b,p.op=='*'?p.ans+p.a:p.ans+3,p.op=='*'?p.ans-p.b:p.ans-3,p.ans+5];
 for(let k=c.length-1;k>0;k--){const j=Math.floor(r()*(k+1));[c[k],c[j]]=[c[j],c[k]]}
 for(const x of c){if(s.size>=n)break;if((neg||x>=0)&&Number.isInteger(x))s.add(x)}let e=1;while(s.size<n){s.add(p.ans+n+e++)}
 const a=[...s];for(let k=a.length-1;k>0;k--){const j=Math.floor(r()*(k+1));[a[k],a[j]]=[a[j],a[k]]}return a}
function sesStats(list){const n=list.length,ok=list.filter(x=>x.ok).length;const ms=n?list.reduce((s,x)=>s+Math.min(60000,x.ms||0),0)/n:0;let bs=0,run=0;list.forEach(x=>{run=x.ok?run+1:0;bs=Math.max(bs,run)});return{n,ok,acc:n?ok/n*100:0,ms,streak:bs}}
/* rekord: sprint — to‘g‘ri javoblar; test — to‘g‘ri, teng bo‘lsa tezroq; qolganlari — eng uzun seriya */
const scoreOf=h=>h.mode=='sprint'?h.ok:h.mode=='test'?h.ok*1e6-Math.min(999999,Math.round(h.dur||0)):h.streak;
function bestOf(hist,mode){let b=null;hist.forEach(h=>{if(h.mode==mode&&(!b||scoreOf(h)>scoreOf(b)))b=h});return b}

/* ---------- holat ---------- */
let st,el=null,visible=false,keyOn=false,G=null,tickT=null,lock=false,ac=null,R=rng(Date.now());
function pdOf(pid){const s=st;if(!s.pd[pid])s.pd[pid]={hist:[],wrong:[],facts:{},ops:{},day:{d:'',n:0,ok:0}};return s.pd[pid]}
function seed(){const p1={id:uid(),n:'Men',col:PAL[0]},p2={id:uid(),n:'Aziza',col:PAL[8]};const now=Date.now(),D=864e5;
 const h=(back,mode,n,ok,ms,streak,lvl,ops)=>({at:now-back*D,mode,n,ok,ms,streak,dur:Math.round(n*ms/1000),lvl,ops});
 const facts={};[[2,1,4],[2,2,4],[2,3,3],[2,5,3],[3,3,3],[3,4,2],[5,5,4],[6,7,1],[7,8,0],[6,9,0],[9,9,3]].forEach(([a,b,s])=>facts[fkey(a,b)]={ok:s+1,bad:s?0:2,st:s,ms:2500});
 return{players:[p1,p2],cur:p1.id,o:Object.assign({},ODEF,{rng:Object.assign({},ODEF.rng)}),ui:{tab:'play'},
  pd:{[p1.id]:{hist:[h(6,'sprint',24,21,2700,9,1,['+','-']),h(4,'test',10,9,3100,6,1,['+','-']),h(3,'sprint',27,25,2300,14,1,['+','-']),h(1,'jadval',30,26,2900,11,1,['*'])],
    wrong:[{a:7,op:'*',b:8,ans:56,c:2},{a:6,op:'*',b:9,ans:54,c:1},{a:54,op:'/',b:6,ans:9,c:1},{a:13,op:'-',b:8,ans:5,c:1}],facts,ops:{'+':{n:40,ok:38,ms:2400},'-':{n:30,ok:26,ms:3100},'*':{n:30,ok:26,ms:2900}},day:{d:'',n:0,ok:0}},
   [p2.id]:{hist:[h(2,'tanlov',15,14,3800,10,0,['+']),h(1,'mashq',12,10,4200,6,0,['+','-'])],wrong:[{a:7,op:'+',b:5,ans:12,c:1}],facts:{},ops:{'+':{n:20,ok:19,ms:3600},'-':{n:7,ok:5,ms:4800}},day:{d:'',n:0,ok:0}}}}}
function load(){let s=S.get(KEY,null);if(!s||typeof s!='object'||!Array.isArray(s.players)||!s.players.length)s=seed();
 s.o=Object.assign({},ODEF,s.o||{});s.o.rng=Object.assign({},ODEF.rng,s.o.rng||{});if(!Array.isArray(s.o.ops)||!s.o.ops.length)s.o.ops=['+'];if(!Array.isArray(s.o.tables))s.o.tables=[2,3];
 s.pd=s.pd||{};s.ui=Object.assign({tab:'play'},s.ui||{});if(!s.players.some(p=>p.id==s.cur))s.cur=s.players[0].id;return s}
const save=()=>S.set(KEY,st);
const me=()=>st.players.find(p=>p.id==st.cur)||st.players[0];

/* ---------- ovoz ---------- */
function ensureAC(){try{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ac=new C()}if(ac.state=='suspended')ac.resume()}catch(e){return null}return ac}
function tone(f,t0,d,g,type){const o=ac.createOscillator(),gn=ac.createGain();o.type=type||'sine';o.frequency.value=f;gn.gain.setValueAtTime(.0001,t0);gn.gain.exponentialRampToValueAtTime(g,t0+.01);gn.gain.exponentialRampToValueAtTime(.0001,t0+d);o.connect(gn);gn.connect(ac.destination);o.start(t0);o.stop(t0+d+.05)}
function snd(k){if(!st.o.snd||!ac||ac.state!='running')return;const t=ac.currentTime+.01;try{if(k=='ok'){tone(660,t,.12,.18);tone(990,t+.09,.18,.18)}else if(k=='bad')tone(196,t,.3,.2,'triangle');else{[523,659,784,1047].forEach((f,i)=>tone(f,t+i*.12,.3,.18))}}catch(e){}}

/* ---------- CSS ---------- */
const CSS=`<style>
#matematika .mt-tabs{margin-bottom:16px}
#matematika .mt-modes{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px}
#matematika .mt-modes button{background:var(--soft);color:var(--ink);text-align:left;white-space:normal;display:flex;flex-direction:column;align-items:flex-start;gap:2px;font-weight:600;border:2px solid transparent;min-height:72px}
#matematika .mt-modes button span{font-weight:400;font-size:13px;color:var(--mut)}
#matematika .mt-modes button.on{border-color:var(--acc);background:var(--accs)}
#matematika .mt-pl .chip{font-size:15px}
#matematika .mt-pl .chip i{width:10px;height:10px;border-radius:50%;display:inline-block}
#matematika .mt-game{max-width:560px;margin:0 auto;text-align:center}
#matematika .mt-top{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center;font-variant-numeric:tabular-nums}
#matematika .mt-top b{font-size:20px}
#matematika .mt-q{font:700 clamp(30px,8.5vw,60px)/1.15 Geist,system-ui,sans-serif;letter-spacing:-.02em;margin:22px 0 8px;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:.25em .3em;font-variant-numeric:tabular-nums}
#matematika .mt-in{min-width:2.4em;padding:0 .2em;border-bottom:4px solid var(--acc);color:var(--acc2);text-align:center;min-height:1.15em;border-radius:4px}
#matematika .mt-in:empty::after{content:'?';color:var(--line)}
#matematika .mt-q.ok .mt-in{color:var(--ok);border-color:var(--ok);animation:mtPop .3s}
#matematika .mt-q.bad .mt-in{color:var(--bad);border-color:var(--bad);animation:mtShake .35s}
@keyframes mtPop{50%{transform:scale(1.15)}}
@keyframes mtShake{20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}
#matematika .mt-fb{min-height:28px;font-weight:600}
#matematika .mt-kp{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;max-width:360px;margin:12px auto 0}
#matematika .mt-kp button{min-height:62px;font-size:28px;background:var(--soft);color:var(--ink);border:1px solid var(--line);font-variant-numeric:tabular-nums}
#matematika .mt-kp button:hover{background:var(--soft2)}
#matematika .mt-kp button:active{transform:scale(.96)}
#matematika .mt-kp button.go{background:var(--accb,var(--acc));color:#fff;border-color:var(--acc)}
#matematika .mt-kp button.wide{grid-column:1/-1;min-height:48px;font-size:20px}
#matematika .mt-mc{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;max-width:420px;margin:14px auto 0}
#matematika .mt-mc button{min-height:88px;font-size:36px;background:var(--soft);color:var(--ink);border:2px solid var(--line);border-radius:16px}
#matematika .mt-mc button.ok{background:var(--ok);color:#fff;border-color:var(--ok)}
#matematika .mt-mc button.bad{background:var(--bad);color:#fff;border-color:var(--bad)}
#matematika .mt-mc button small{display:block;font-size:12px;color:var(--mut)}
#matematika .mt-time{height:8px;background:var(--soft2);border-radius:4px;overflow:hidden;margin-top:8px}
#matematika .mt-time i{display:block;height:100%;background:var(--acc)}
#matematika .mt-grid{display:grid;grid-template-columns:28px repeat(10,minmax(0,1fr));gap:3px;font-variant-numeric:tabular-nums}
#matematika .mt-grid span{display:grid;place-items:center;font-size:12px;color:var(--mut)}
#matematika .mt-grid div{border-radius:6px;background:var(--soft);display:grid;place-items:center;min-height:32px;font-size:13px;font-weight:600}
#matematika .mt-grid div.m{background:var(--ok);color:#fff}
#matematika .mt-grid div.l{background:color-mix(in srgb,var(--warn) 40%,var(--soft))}
#matematika .mt-grid div.w{background:color-mix(in srgb,var(--bad) 35%,var(--soft))}
#matematika .mt-grid div.off{opacity:.35}
#matematika .mt-leg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px;color:var(--mut);margin-top:8px}
#matematika .mt-leg i{width:12px;height:12px;border-radius:3px;display:inline-block;vertical-align:-1px;margin-right:4px}
#matematika .mt-rec{display:inline-block;background:var(--accb,var(--acc));color:#fff;border-radius:20px;padding:3px 14px;font-weight:700}
@media(max-width:420px){#matematika .mt-kp button{min-height:56px;font-size:24px}#matematika .mt-grid{grid-template-columns:22px repeat(10,minmax(0,1fr));gap:2px}#matematika .mt-grid div{min-height:28px;font-size:11px}}
</style>`;

/* ---------- asosiy ---------- */
const TABS=[['play','O‘ynash'],['table','Jadval'],['stats','Natijalar']];
function render(){if(!el)return;el.innerHTML=CSS+`<div class="head"><div><h2>Og‘zaki hisob</h2><p class="sub">Bolalar va kattalar uchun tez hisoblash mashqi: sprint, test, xatolar ustida ishlash va ko‘paytirish jadvali.</p></div></div>
 <div class="seg mt-tabs" role="tablist" id="mt-tabs">${TABS.map(([k,l])=>`<button type="button" role="tab" data-tab="${k}" class="${st.ui.tab==k?'on':''}" aria-selected="${st.ui.tab==k}">${l}</button>`).join('')}</div><div id="mt-p"></div>`;draw()}
function draw(){if(st.ui.tab=='play'){if(G&&!G.end)drawGame();else if(G&&G.end)drawResult();else drawSetup()}else if(st.ui.tab=='table')drawTable();else drawStats()}
function setTab(t){if(G&&!G.end&&t!='play'){finish(true)}st.ui.tab=t;save();$$('#mt-tabs button',el).forEach(b=>{const on=b.dataset.tab==t;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});draw()}
const playersHTML=()=>`<div class="row mt-pl" style="margin-bottom:14px"><span class="muted small">O‘yinchi:</span><div class="chips">${st.players.map(p=>`<button type="button" class="chip${p.id==st.cur?' on':''}" data-pl="${p.id}" aria-pressed="${p.id==st.cur}"><i style="background:${esc(p.col)}"></i>${esc(p.n)}</button>`).join('')}<button type="button" class="chip" id="mt-padd" aria-label="Yangi o‘yinchi qo‘shish">+ Qo‘shish</button></div><button type="button" class="link small" id="mt-pren">Nomini o‘zgartirish</button>${st.players.length>1?'<button type="button" class="link small" id="mt-pdel">O‘chirish</button>':''}</div>`;
function drawSetup(){const P=$('mt-p'),o=st.o,d=pdOf(st.cur);const tbl=o.mode=='jadval';
 P.innerHTML=playersHTML()+`<h3 style="margin-top:0">Rejim</h3><div class="mt-modes" role="radiogroup" aria-label="Rejim">${MODES.map(([k,l,s])=>`<button type="button" role="radio" data-mode="${k}" class="${o.mode==k?'on':''}" aria-checked="${o.mode==k}">${l}<span>${s}${k=='xato'?' · '+d.wrong.length+' ta':''}${bestOf(d.hist,k)&&k!='xato'?' · rekord: '+recTxt(bestOf(d.hist,k)):''}</span></button>`).join('')}</div>
 ${tbl?`<h3>Jadvallar</h3><div class="chips" id="mt-tbls">${[2,3,4,5,6,7,8,9].map(n=>`<button type="button" class="chip${o.tables.includes(n)?' on':''}" data-tb="${n}" aria-pressed="${o.tables.includes(n)}">${n} ×</button>`).join('')}<button type="button" class="chip" data-tb="all">Hammasi</button></div>${gridHTML(d.facts,o.tables)}`:`
 <h3>Amallar</h3><div class="chips">${OPS.map(([k,s,l])=>`<button type="button" class="chip${o.ops.includes(k)?' on':''}" data-op="${k}" aria-pressed="${o.ops.includes(k)}" aria-label="${l}"><b style="font-size:18px">${s}</b> ${l}</button>`).join('')}</div><p class="muted tiny" style="margin:6px 0 0">Bir nechtasini tanlasangiz — aralash misollar. Bo‘lishda javob doim butun son.</p>
 <h3>Daraja</h3><div class="seg" role="group" aria-label="Daraja">${LV.map((l,i)=>`<button type="button" data-lv="${i}" class="${o.lvl==i?'on':''}">${i<4?l.n+'-daraja':l.n} <span class="muted tiny">${l.d}</span></button>`).join('')}</div>
 ${o.lvl==4?`<div class="grid" style="margin-top:10px"><label class="f">Birinchi son: dan<input inputmode="numeric" data-rg="a0" value="${o.rng.a0}"></label><label class="f">gacha<input inputmode="numeric" data-rg="a1" value="${o.rng.a1}"></label><label class="f">Ikkinchi son: dan<input inputmode="numeric" data-rg="b0" value="${o.rng.b0}"></label><label class="f">gacha<input inputmode="numeric" data-rg="b1" value="${o.rng.b1}"></label></div><p class="muted tiny">Bo‘lishda: bo‘linuvchi birinchi oraliqdan, bo‘luvchi ikkinchi oraliqdan olinadi.</p>`:''}`}
 <h3>Sozlamalar</h3><div class="chips">${[['auto','Avtomatik tekshirish'],['snd','Ovoz'],['neg','Manfiy javoblar']].map(([k,l])=>`<button type="button" class="chip${o[k]?' on':''}" data-tg="${k}" aria-pressed="${!!o[k]}">${l}</button>`).join('')}</div>
 ${o.mode=='sprint'?`<div class="seg" style="margin-top:10px" role="group" aria-label="Sprint davomiyligi">${[30,60,120].map(v=>`<button type="button" data-spr="${v}" class="${o.sprint==v?'on':''}">${v} soniya</button>`).join('')}</div>`:''}
 ${o.mode=='test'?`<div class="seg" style="margin-top:10px" role="group" aria-label="Misollar soni">${[10,20,30].map(v=>`<button type="button" data-tn="${v}" class="${o.tn==v?'on':''}">${v} ta</button>`).join('')}</div>`:''}
 <div class="row" style="margin-top:20px"><button type="button" id="mt-go" style="min-height:56px;font-size:18px;padding:10px 28px">Boshlash</button><span class="muted small">Bugun: ${d.day.d==today()?d.day.n:0} ta misol · klaviatura: raqamlar, <kbd>Enter</kbd>, <kbd>Backspace</kbd></span></div>`}
function recTxt(h){if(!h)return'—';if(h.mode=='sprint')return h.ok+' ta';if(h.mode=='test')return h.ok+'/'+h.n+' · '+Math.round(h.dur||0)+' s';return h.streak+' seriya'}
function gridHTML(facts,tables){let h='<div class="mt-grid" role="table" aria-label="Ko‘paytirish jadvali o‘zlashtirilishi"><span></span>'+Array.from({length:10},(_,i)=>`<span>${i+1}</span>`).join('');
 for(let a=2;a<=9;a++){h+=`<span>${a}</span>`;for(let b=1;b<=10;b++){const f=facts[fkey(a,b)];const c=mastered(f)?'m':f&&f.bad>f.ok?'w':f?'l':'';h+=`<div class="${c}${tables&&!tables.includes(a)?' off':''}" title="${a} × ${b} = ${a*b}" aria-label="${a} × ${b} = ${a*b}${c=='m'?', o‘zlashtirilgan':c=='w'?', ko‘p xato':c=='l'?', o‘rganilmoqda':''}">${a*b}</div>`}}
 return h+'</div><div class="mt-leg"><span><i style="background:var(--ok)"></i>o‘zlashtirilgan (3 marta ketma-ket to‘g‘ri)</span><span><i style="background:color-mix(in srgb,var(--warn) 40%,var(--soft))"></i>o‘rganilmoqda</span><span><i style="background:color-mix(in srgb,var(--bad) 35%,var(--soft))"></i>ko‘p xato</span><span><i style="background:var(--soft)"></i>hali uchramagan</span></div>'}

/* ---------- o‘yin ---------- */
function start(){const o=st.o,d=pdOf(st.cur);ensureAC();
 if(o.mode=='xato'&&!d.wrong.length){toast('Xatolar ro‘yxati bo‘sh — zo‘r! Avval boshqa rejimda mashq qiling.');return}
 if(o.mode=='jadval'&&!o.tables.length){toast('Kamida bitta jadvalni tanlang');return}
 if(o.mode!='jadval'&&!o.ops.length){toast('Kamida bitta amalni tanlang');return}
 G={mode:o.mode,lvl:o.lvl,ops:o.mode=='jadval'?['*']:o.ops.slice(),list:[],inp:'',start:Date.now(),end:0,run:0,limit:o.mode=='sprint'?o.sprint:0,count:o.mode=='test'?o.tn:0,queue:null,cur:null,opts:null};
 if(o.mode=='xato'){G.queue=d.wrong.map(w=>({a:w.a,op:w.op,b:w.b,ans:w.ans}));for(let k=G.queue.length-1;k>0;k--){const j=Math.floor(R()*(k+1));[G.queue[k],G.queue[j]]=[G.queue[j],G.queue[k]]}G.count=G.queue.length}
 next();drawGame();startTick()}
function next(){const o=st.o,d=pdOf(st.cur);let p;
 if(G.mode=='xato'){p=G.queue.shift();if(!p){finish(true);return}}
 else if(G.mode=='jadval')p=genTable(o.tables,d.facts,R,G.cur);
 else p=gen(o,R,G.cur);
 G.cur=p;G.inp='';G.t0=Date.now();G.opts=G.mode=='tanlov'?choices(p,R,o.neg,4):null;lock=false}
function drawGame(){const P=$('mt-p');const p=G.cur;if(!p)return;
 P.innerHTML=`<div class="mt-game"><div class="mt-top"><span class="muted small">${esc(me().n)} · ${modeN(G.mode)}</span><span id="mt-stat"></span><button type="button" class="ghost sm" id="mt-stop">Tugatish</button></div>
 ${G.limit?'<div class="mt-time" aria-hidden="true"><i id="mt-tbar"></i></div>':''}
 <div class="mt-q" id="mt-q" aria-live="assertive"><span id="mt-pq"></span><span>=</span><span class="mt-in" id="mt-in" role="status" aria-label="Javobingiz"></span></div><div class="mt-fb" id="mt-fb" aria-live="polite"></div>
 ${G.opts?`<div class="mt-mc" id="mt-mc"></div>`:`<div class="mt-kp" id="mt-kp" aria-label="Raqamlar">${[1,2,3,4,5,6,7,8,9].map(n=>`<button type="button" data-k="${n}">${n}</button>`).join('')}<button type="button" data-k="bs" aria-label="O‘chirish">⌫</button><button type="button" data-k="0">0</button><button type="button" data-k="ok" class="go" aria-label="Tekshirish">✓</button>${st.o.neg?'<button type="button" data-k="neg" class="wide" aria-label="Ishorani almashtirish">± ishora</button>':''}</div>`}</div>`;
 upd()}
function upd(fb){if(!G||!G.cur||!$('mt-pq'))return;const p=G.cur;$('mt-pq').textContent=`${p.a} ${sym(p.op)} ${p.b}`;$('mt-in').textContent=G.inp.replace('-','−');
 const s=sesStats(G.list);const left=G.limit?Math.max(0,G.limit-(Date.now()-G.start)/1000):0;
 $('mt-stat').innerHTML=(G.limit?`<b>${Math.ceil(left)}</b> s · `:G.count?`<b>${Math.min(G.list.length+1,G.count)}</b>/${G.count} · `:'')+`<span class="ok">✓ ${s.ok}</span> <span class="bad">✗ ${s.n-s.ok}</span>${G.run>=3?` · seriya ${G.run}`:''}`;
 if(G.opts){const mc=$('mt-mc');if(mc&&!fb)mc.innerHTML=G.opts.map((v,i)=>`<button type="button" data-ch="${i}">${String(v).replace('-','−')}<small>${i+1}</small></button>`).join('')}}
function tick(){if(!G||G.end||!visible)return;if(G.limit){const left=G.limit-(Date.now()-G.start)/1000;const b=$('mt-tbar');if(b)b.style.width=Math.max(0,left/G.limit*100)+'%';if(left<=0){finish(true);return}const s=$('mt-stat');if(s&&s.firstChild)s.firstChild.textContent=Math.ceil(left)}}
function startTick(){stopTick();if(G&&G.limit)tickT=setInterval(tick,100)}
function stopTick(){if(tickT){clearInterval(tickT);tickT=null}}
function press(k){if(!G||G.end||lock||G.opts)return;
 if(k=='bs'){G.inp=G.inp.slice(0,-1);upd();return}
 if(k=='neg'){if(!st.o.neg)return;G.inp=G.inp[0]=='-'?G.inp.slice(1):'-'+G.inp;upd();return}
 if(k=='ok'){if(G.inp&&G.inp!='-')answer(+G.inp);return}
 if(/^\d$/.test(k)){if(G.inp.replace('-','').length>=7)return;G.inp=(G.inp=='0'?'':G.inp=='-0'?'-':G.inp)+k;upd();
  if(st.o.auto){const A=String(G.cur.ans);if(G.inp.length>=A.length&&(G.inp.length==A.length||+G.inp!==G.cur.ans))answer(+G.inp)}}}
function answer(v){const p=G.cur,d=pdOf(st.cur);const ok=v===p.ans;const ms=Date.now()-G.t0;lock=true;G.list.push({a:p.a,op:p.op,b:p.b,ans:p.ans,given:v,ok,ms});G.run=ok?G.run+1:0;
 /* statistika: amal, kun, jadval faktlari, xatolar */
 const os=d.ops[p.op]||(d.ops[p.op]={n:0,ok:0,ms:0});os.ms=(os.ms*os.n+Math.min(ms,60000))/(os.n+1);os.n++;if(ok)os.ok++;
 if(d.day.d!=today())d.day={d:today(),n:0,ok:0};d.day.n++;if(ok)d.day.ok++;
 if(p.op=='*'){const[a,b]=p.t?[p.t,p.a==p.t?p.b:p.a]:p.a>=2&&p.a<=9&&p.b<=10?[p.a,p.b]:p.b>=2&&p.b<=9&&p.a<=10?[p.b,p.a]:[0,0];if(a){const k=fkey(a,b);const f=d.facts[k]||(d.facts[k]={ok:0,bad:0,st:0,ms:0});f.ms=f.ok+f.bad?(f.ms*(f.ok+f.bad)+ms)/(f.ok+f.bad+1):ms;if(ok){f.ok++;f.st++}else{f.bad++;f.st=0}}}
 const wi=d.wrong.findIndex(w=>w.a==p.a&&w.op==p.op&&w.b==p.b);
 if(ok){if(wi>=0){d.wrong[wi].c--;if(d.wrong[wi].c<=0)d.wrong.splice(wi,1)}}else{if(wi>=0)d.wrong[wi].c=Math.min(3,d.wrong[wi].c+1);else d.wrong.push({a:p.a,op:p.op,b:p.b,ans:p.ans,c:2});if(d.wrong.length>60)d.wrong.shift();if(G.mode=='xato'&&!p.re){G.queue.push(Object.assign({re:1},p));G.count++}}
 save();
 const q=$('mt-q'),fb=$('mt-fb');if(q){q.classList.remove('ok','bad');void q.offsetWidth;q.classList.add(ok?'ok':'bad')}
 if(G.opts){const bs=$$('#mt-mc button',el);bs.forEach((b,i)=>{if(G.opts[i]===p.ans)b.classList.add('ok');else if(G.opts[i]===v)b.classList.add('bad')})}
 if(fb)fb.innerHTML=ok?`<span class="ok">${['To‘g‘ri!','Barakalla!','Zo‘r!','Ajoyib!','Davom eting!'][G.run%5]}${G.run>=5?' '+G.run+' ta ketma-ket':''}</span>`:`<span class="bad">To‘g‘ri javob: ${String(p.ans).replace('-','−')}</span>`;
 if(!G.opts)$('mt-in').textContent=String(v).replace('-','−');
 snd(ok?'ok':'bad');upd(true);
 const wait=ok?(G.mode=='sprint'?180:420):(G.mode=='sprint'?700:1400);
 setTimeout(()=>{if(!G||G.end)return;if(q)q.classList.remove('ok','bad');if(fb)fb.innerHTML='';
  if(G.count&&G.mode!='xato'&&G.list.length>=G.count){finish(true);return}next();if(!G.end){if(G.opts)drawGame();else upd()}},wait)}
function finish(record){stopTick();if(!G)return;G.end=Date.now();const s=sesStats(G.list);const d=pdOf(st.cur);G.newRec=false;
 if(record!==false&&s.n){const h={at:Date.now(),mode:G.mode,n:s.n,ok:s.ok,ms:Math.round(s.ms),streak:s.streak,dur:Math.round((G.end-G.start)/1000),lvl:G.lvl,ops:G.ops};
  if(G.mode=='test'&&s.n<G.count)h.mode='mashq';const prev=bestOf(d.hist,h.mode);d.hist.push(h);if(d.hist.length>300)d.hist.splice(0,d.hist.length-300);G.newRec=!!prev&&scoreOf(h)>scoreOf(prev);G.h=h;save();if(G.newRec)snd('rec')}
 if(!s.n){G=null}if(st.ui.tab=='play'&&el&&!el.hidden)draw()}
function drawResult(){const P=$('mt-p');const s=sesStats(G.list);const bad=G.list.filter(x=>!x.ok);const d=pdOf(st.cur);const best=G.h?bestOf(d.hist,G.h.mode):null;
 P.innerHTML=`<div class="mt-game"><h3 style="margin-top:0">${modeN(G.mode)} — natija</h3>${G.newRec?'<p><span class="mt-rec">Yangi rekord!</span></p>':''}
 <div class="grid" style="text-align:left"><div class="stat hi"><small>To‘g‘ri javoblar</small><b>${s.ok} / ${s.n}</b></div><div class="stat"><small>Aniqlik</small><b>${Math.round(s.acc)}%</b></div><div class="stat"><small>O‘rtacha vaqt</small><b>${num(s.ms/1000,1)} s</b><small>bir misolga</small></div><div class="stat"><small>Eng uzun seriya</small><b>${s.streak}</b></div></div>
 ${best?`<p class="muted small">Shu rejimdagi rekord: ${recTxt(best)}</p>`:''}
 ${bad.length?`<h3>Xatolar (${bad.length})</h3><ul class="list" style="text-align:left">${bad.map(x=>`<li><span class="grow mono">${x.a} ${sym(x.op)} ${x.b} = <b class="ok">${x.ans}</b></span><span class="bad small">sizniki: ${String(x.given).replace('-','−')}</span></li>`).join('')}</ul><p class="muted tiny">Bu misollar “Xatolar ustida” rejimiga qo‘shildi.</p>`:'<p class="ok"><b>Birorta ham xato yo‘q!</b></p>'}
 <div class="row" style="justify-content:center;margin-top:16px"><button type="button" class="ghost" id="mt-back">Sozlamalar</button><button type="button" id="mt-again" style="min-height:52px;padding:8px 26px">Yana bir bor</button></div></div>`;const a=$('mt-again');a&&a.focus&&a.focus()}

/* ---------- jadval va natijalar ---------- */
function drawTable(){const P=$('mt-p');const d=pdOf(st.cur);let m=0,l=0,w=0;for(let a=2;a<=9;a++)for(let b=1;b<=10;b++){const f=d.facts[fkey(a,b)];if(mastered(f))m++;else if(f&&f.bad>f.ok)w++;else if(f)l++}
 const hard=Object.entries(d.facts).filter(([k,f])=>f.bad).sort((a,b)=>(b[1].bad-b[1].ok)-(a[1].bad-a[1].ok)).slice(0,8);
 P.innerHTML=playersHTML()+`<div class="grid" style="margin-bottom:14px"><div class="stat hi"><small>O‘zlashtirilgan</small><b>${m} / 80</b></div><div class="stat"><small>O‘rganilmoqda</small><b>${l}</b></div><div class="stat"><small>Ko‘p xato</small><b>${w}</b></div></div>
 <div class="track" style="margin-bottom:14px" role="progressbar" aria-valuenow="${Math.round(m/80*100)}" aria-valuemin="0" aria-valuemax="100" aria-label="Jadval o‘zlashtirilishi"><i style="width:${m/80*100}%;background:var(--ok)"></i></div>
 ${gridHTML(d.facts,null)}
 ${hard.length?`<h3>Qiyin misollar</h3><div class="chips">${hard.map(([k,f])=>{const[a,b]=k.split('x');return`<span class="chip">${a} × ${b} = ${a*b} <span class="bad">✗${f.bad}</span></span>`}).join('')}</div>`:''}
 <div class="row" style="margin-top:16px"><button type="button" id="mt-tlearn">Jadvalni mashq qilish</button><button type="button" class="ghost" id="mt-freset">Jadval natijalarini tozalash</button></div>`}
function drawStats(){const P=$('mt-p');const d=pdOf(st.cur);const H=d.hist.slice().reverse();const all=d.hist.reduce((a,h)=>({n:a.n+h.n,ok:a.ok+h.ok}),{n:0,ok:0});
 P.innerHTML=playersHTML()+`<div class="grid" style="margin-bottom:14px"><div class="stat hi"><small>Jami yechilgan</small><b>${num(all.n)}</b></div><div class="stat"><small>Umumiy aniqlik</small><b>${all.n?Math.round(all.ok/all.n*100)+'%':'—'}</b></div><div class="stat"><small>Bugun</small><b>${d.day.d==today()?d.day.n:0} ta</b></div><div class="stat"><small>Xatolar ro‘yxatida</small><b>${d.wrong.length} ta</b></div></div>
 <h3>Rekordlar</h3><div class="grid">${MODES.filter(m=>m[0]!='xato').map(([k,l])=>{const b=bestOf(d.hist,k);return`<div class="stat"><small>${l}</small><b>${recTxt(b)}</b><small>${b?fshort(new Date(b.at)):'hali o‘ynalmagan'}</small></div>`}).join('')}</div>
 <h3>Amallar bo‘yicha</h3><div class="bars">${OPS.map(([k,s,l])=>{const o=d.ops[k];return`<div class="bar"><span>${s} ${l}</span><div><i style="width:${o&&o.n?o.ok/o.n*100:0}%;background:${o&&o.n&&o.ok/o.n<.8?'var(--warn)':'var(--ok)'}"></i></div><span class="tiny">${o&&o.n?Math.round(o.ok/o.n*100)+'% · '+num(o.ms/1000,1)+' s':'—'}</span></div>`}).join('')}</div>
 <h3>Tarix</h3>${H.length?`<div class="scroll"><table><tr><th>Sana</th><th>Rejim</th><th class="n">Natija</th><th class="n">Aniqlik</th><th class="n">O‘rt. vaqt</th></tr>${H.slice(0,30).map(h=>`<tr><td>${fshort(new Date(h.at))}</td><td>${modeN(h.mode)} <span class="muted tiny">${(h.ops||[]).map(sym).join(' ')}</span></td><td class="n">${h.ok}/${h.n}</td><td class="n">${Math.round(h.ok/Math.max(1,h.n)*100)}%</td><td class="n">${num((h.ms||0)/1000,1)} s</td></tr>`).join('')}</table></div>`:'<div class="empty">Hali o‘yin yo‘q.</div>'}
 ${d.wrong.length?`<h3>Xatolar ro‘yxati</h3><div class="chips">${d.wrong.map(w=>`<span class="chip mono">${w.a} ${sym(w.op)} ${w.b} = ${w.ans}</span>`).join('')}</div>`:''}
 <div class="row" style="margin-top:16px"><button type="button" class="ghost sm" id="mt-copy">Natijalarni nusxalash</button><button type="button" class="danger sm" id="mt-hclr">Tarixni tozalash</button></div>`}

/* ---------- hodisalar ---------- */
async function onClick(e){const t=e.target.closest('button');if(!t||!el.contains(t))return;const dd=t.dataset,o=st.o;
 if(dd.tab){setTab(dd.tab);return}
 if(dd.k){press(dd.k);return}
 if(dd.ch!=null){if(!G||G.end||lock)return;answer(G.opts[+dd.ch]);return}
 if(t.id=='mt-stop'){finish(true);return}
 if(t.id=='mt-again'){G=null;start();return}
 if(t.id=='mt-back'){G=null;draw();return}
 if(t.id=='mt-go'){start();return}
 if(dd.pl){st.cur=dd.pl;save();draw();return}
 if(t.id=='mt-padd'){const n=await promptBox('Yangi o‘yinchi ismi','','Masalan: Bobur');if(n&&n.trim()){const p={id:uid(),n:n.trim().slice(0,30),col:PAL[st.players.length%PAL.length]};st.players.push(p);st.cur=p.id;save();draw();toast(p.n+' qo‘shildi')}return}
 if(t.id=='mt-pren'){const p=me();const n=await promptBox('O‘yinchi ismi',p.n);if(n&&n.trim()){p.n=n.trim().slice(0,30);save();draw()}return}
 if(t.id=='mt-pdel'){const p=me();if(!await confirmBox(`“${p.n}” va uning barcha natijalari o‘chirilsinmi?`,'O‘chirish',true))return;st.players=st.players.filter(x=>x!==p);delete st.pd[p.id];st.cur=st.players[0].id;save();draw();return}
 if(dd.mode){o.mode=dd.mode;save();drawSetup();return}
 if(dd.op){const i=o.ops.indexOf(dd.op);if(i>=0){if(o.ops.length==1){toast('Kamida bitta amal tanlangan bo‘lishi kerak');return}o.ops.splice(i,1)}else o.ops.push(dd.op);o.ops.sort((a,b)=>'+-*/'.indexOf(a)-'+-*/'.indexOf(b));save();drawSetup();return}
 if(dd.lv!=null){o.lvl=+dd.lv;save();drawSetup();return}
 if(dd.tg){o[dd.tg]=!o[dd.tg];save();drawSetup();if(dd.tg=='snd'&&o.snd){ensureAC();setTimeout(()=>snd('ok'),40)}return}
 if(dd.spr){o.sprint=+dd.spr;save();drawSetup();return}
 if(dd.tn){o.tn=+dd.tn;save();drawSetup();return}
 if(dd.tb){if(dd.tb=='all')o.tables=o.tables.length==8?[2]:[2,3,4,5,6,7,8,9];else{const n=+dd.tb,i=o.tables.indexOf(n);if(i>=0)o.tables.splice(i,1);else o.tables.push(n);o.tables.sort((a,b)=>a-b)}save();drawSetup();return}
 if(t.id=='mt-tlearn'){o.mode='jadval';save();setTab('play');return}
 if(t.id=='mt-freset'){if(await confirmBox('Ko‘paytirish jadvali bo‘yicha o‘zlashtirish ma’lumotlari tozalansinmi?','Tozalash',true)){const d=pdOf(st.cur);const old=d.facts;d.facts={};save();drawTable();toast('Tozalandi',{undo:()=>{d.facts=old;save();drawTable()}})}return}
 if(t.id=='mt-hclr'){if(await confirmBox(me().n+' tarixi va rekordlari tozalansinmi?','Tozalash',true)){const d=pdOf(st.cur);const old=d.hist;d.hist=[];save();drawStats();toast('Tarix tozalandi',{undo:()=>{d.hist=old;save();drawStats()}})}return}
 if(t.id=='mt-copy'){const d=pdOf(st.cur);const txt=`Og‘zaki hisob — ${me().n}\n`+MODES.filter(m=>m[0]!='xato').map(([k,l])=>`${l}: ${recTxt(bestOf(d.hist,k))}`).join('\n')+'\n\nSo‘nggi o‘yinlar:\n'+d.hist.slice(-10).reverse().map(h=>`${fshort(new Date(h.at))} · ${modeN(h.mode)} · ${h.ok}/${h.n} · ${num((h.ms||0)/1000,1)} s`).join('\n');copy(txt,t)}}
function onChange(e){const t=e.target;if(t.dataset&&t.dataset.rg){const v=Math.max(0,Math.min(1e6,Math.round(pnum(t.value)||0)));st.o.rng[t.dataset.rg]=v;t.value=v;save()}}
function onKey(e){if(!visible||!el||el.hidden||!G||G.end||st.ui.tab!='play')return;if(document.querySelector('.modal,.pal'))return;
 const tg=e.target.tagName||'';if(/INPUT|TEXTAREA|SELECT/.test(tg)||e.target.isContentEditable||e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.key;
 if(G.opts){if(/^[1-4]$/.test(k)){e.preventDefault();if(!lock)answer(G.opts[+k-1])}return}
 if(/^\d$/.test(k)){e.preventDefault();press(k)}else if(k=='Backspace'){e.preventDefault();press('bs')}else if(k=='Enter'){if(e.target.closest&&e.target.closest('button')&&!e.target.closest('#mt-kp'))return;e.preventDefault();press('ok')}else if(k=='-'||k=='Subtract'){e.preventDefault();press('neg')}}

FI.app('matematika',{
 init(sec){el=sec;st=load();save();render();el.addEventListener('click',onClick);el.addEventListener('change',onChange);
  el.addEventListener('keydown',e=>{if(e.target.dataset&&e.target.dataset.rg&&e.key=='Enter'){onChange(e)}if(e.target.closest&&e.target.closest('#mt-tabs')&&(e.key=='ArrowRight'||e.key=='ArrowLeft')){const ks=TABS.map(x=>x[0]);const i=(ks.indexOf(st.ui.tab)+(e.key=='ArrowRight'?1:ks.length-1))%ks.length;setTab(ks[i]);$$('#mt-tabs button',el)[i].focus()}})},
 onShow(){visible=true;if(!el)return;if(!G||G.end)st=load();if(!keyOn){document.addEventListener('keydown',onKey);keyOn=true}render();if(G&&!G.end){if(G.cur)G.t0=Date.now();startTick()}},
 onHide(){visible=false;if(keyOn){document.removeEventListener('keydown',onKey);keyOn=false}if(G&&!G.end&&G.limit)finish(true);stopTick();if(st)save()},
 summary(){const s=st||load();const p=s.players.find(x=>x.id==s.cur)||s.players[0];const d=(s.pd||{})[p.id]||{hist:[],day:{}};const n=d.day&&d.day.d==today()?d.day.n:0;const b=bestOf(d.hist||[],'sprint');
  return{value:n+' ta',label:'bugun yechilgan ('+p.n+')'+(b?' · sprint rekordi '+b.ok:'')}},
 _t:{make,gen,genTable,choices,sesStats,scoreOf,bestOf,rng,LV,fkey,mastered,start,press,answer,finish,game:()=>G}
});
})();
