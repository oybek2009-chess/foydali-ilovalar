/* ====== Shaxmat soati — Fischer, Bronstein, kechikish; yuzma-yuz rejim, o‘yinlar tarixi ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,today,num,pnum,uid,fdate,toast,modal,confirmBox,copy}=FI;
const K='shaxmat';
const PRESETS=[[1,0],[3,0],[3,2],[5,0],[5,3],[10,0],[15,10],[30,0],[90,30]];
const MODES={fischer:'Fischer (har yurishdan keyin qo‘shiladi)',bronstein:'Bronstein (sarflangan vaqtgacha qaytariladi)',delay:'Oddiy kechikish (delay)'};
const MODE_S={fischer:'',bronstein:' Bronstein',delay:' delay'};

/* ================= sof mantiq (vaqt — ms, now tashqaridan) ================= */
const mkCtl=(b0,b1,i0,i1,mode,stN,stAdd)=>({base:[b0,b1],inc:[i0,i1],mode:MODES[mode]?mode:'fischer',st:stN>0&&stAdd>0?{n:stN,add:stAdd}:null});
const ctlLabel=c=>{const f=(b,i)=>{const m=b/60000;return(m>=1&&Number.isInteger(m)?m:Math.round(b/1000)+'s')+'+'+Math.round(i/1000)};const a=f(c.base[0],c.inc[0]),b=f(c.base[1],c.inc[1]);return(a==b?a:a+' / '+b)+MODE_S[c.mode]+(c.st?' · '+c.st.n+'-yurishdan so‘ng +'+Math.round(c.st.add/60000)+' daq':'')};
const newGame=ctl=>({ctl,t:[ctl.base[0],ctl.base[1]],act:-1,acc:0,t0:0,run:false,mv:[0,0],flag:-1,end:false,first:-1,log:[]});
const used=(g,now)=>g.acc+(g.run?Math.max(0,now-g.t0):0);
function left(g,p,now){if(p!==g.act)return g.t[p];const e=used(g,now);return g.ctl.mode=='delay'?g.t[p]-Math.max(0,e-g.ctl.inc[p]):g.t[p]-e}
const delayLeft=(g,now)=>g.ctl.mode=='delay'&&g.act>=0?Math.max(0,g.ctl.inc[g.act]-used(g,now)):0;
function check(g,now){if(g.act<0||g.end||!g.run)return g;if(left(g,g.act,now)<=0){const t=g.t.slice();t[g.act]=0;return Object.assign({},g,{t,run:false,acc:0,flag:g.act,end:true})}return g}
/* p — o‘z yurishini tugatgan o‘yinchi */
function press(g,p,now){if(g.end)return g;
 if(g.act<0)return Object.assign({},g,{act:1-p,first:1-p,acc:0,t0:now,run:true});
 if(p!==g.act||!g.run)return g;
 const c=check(g,now);if(c.end)return c;
 const e=used(g,now),inc=g.ctl.inc[p];let x=g.t[p];
 if(g.ctl.mode=='fischer')x=x-e+inc;else if(g.ctl.mode=='bronstein')x=x-e+Math.min(e,inc);else x=x-Math.max(0,e-inc);
 const mv=g.mv.slice();mv[p]++;if(g.ctl.st&&mv[p]===g.ctl.st.n)x+=g.ctl.st.add;
 const t=g.t.slice();t[p]=x;return Object.assign({},g,{t,mv,act:1-p,acc:0,t0:now,log:(g.log||[]).concat([[p,Math.round(e)]])})}
const avgMove=(g,p)=>{const L=(g.log||[]).filter(x=>x[0]===p);return L.length?L.reduce((a,x)=>a+x[1],0)/L.length:0};
const lastMove=(g,p)=>{const L=(g.log||[]).filter(x=>x[0]===p);return L.length?L[L.length-1][1]:null};
const fmtS=ms=>{const s=Math.round(ms/100)/10;return s<60?num(s,1)+' s':Math.floor(s/60)+':'+pad(Math.round(s%60))};
const pause=(g,now)=>g.run?Object.assign({},g,{acc:used(g,now),run:false}):g;
const resume=(g,now)=>!g.run&&g.act>=0&&!g.end?Object.assign({},g,{t0:now,run:true}):g;
function fmt(ms){ms=Math.max(0,ms);if(ms<20000){const ds_=Math.floor(ms/100);return Math.floor(ds_/600)+':'+pad(Math.floor(ds_/10)%60)+','+(ds_%10)}const s=Math.ceil(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?h+':'+pad(m)+':'+pad(s%60):m+':'+pad(s%60)}

/* ================= holat ================= */
function seed(){const d=new Date();return{ctl:mkCtl(300000,300000,3000,3000,'fischer'),snd:true,warn:true,rot:true,names:['1-o‘yinchi','2-o‘yinchi'],game:null,
 hist:[{id:uid(),at:new Date(d.getTime()-864e5).toISOString(),ctl:'3+2',res:1,how:'flag',mv:[38,38],names:['1-o‘yinchi','2-o‘yinchi'],first:1},{id:uid(),at:new Date(d.getTime()-2*864e5).toISOString(),ctl:'10+0',res:-1,how:'draw',mv:[52,52],names:['1-o‘yinchi','2-o‘yinchi'],first:0}]}}
function load(){let s=S.get(K,null);if(!s||typeof s!='object')s=seed();s=Object.assign(seed(),s);const c=s.ctl;
 if(!c||!Array.isArray(c.base)||!Array.isArray(c.inc))s.ctl=seed().ctl;s.ctl.mode=MODES[s.ctl.mode]?s.ctl.mode:'fischer';
 if(!Array.isArray(s.hist))s.hist=[];if(!Array.isArray(s.names)||s.names.length!=2)s.names=seed().names;
 if(s.game&&(!Array.isArray(s.game.t)||!s.game.ctl))s.game=null;if(s.game){s.game.run=false;s.game.t0=0}return s}
let st=null,g=null,el=null,vis=false,raf=0,wake=null,ac=null,lastSec=[-1,-1],full=false,prev=[];
const P=()=>performance.now();
function save(){st.game=g&&(g.act>=0&&!g.end)?Object.assign({},g,{acc:used(g,P()),run:false,t0:0}):null;S.set(K,st)}

/* ================= ovoz va ekran ================= */
function audio(){try{if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ac=new A()}if(ac.state=='suspended')ac.resume();return ac}catch(e){return null}}
function tone(f,d,v,delay){if(!st.snd)return;const a=audio();if(!a)return;try{const t=a.currentTime+0.01+(delay||0),o=a.createOscillator(),gn=a.createGain();o.type='square';o.frequency.value=f;gn.gain.setValueAtTime(0.0001,t);gn.gain.exponentialRampToValueAtTime(v,t+0.01);gn.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(gn);gn.connect(a.destination);o.start(t);o.stop(t+d+0.05)}catch(e){}}
async function wakeOn(){try{if(!wake&&navigator.wakeLock&&!document.hidden){wake=await navigator.wakeLock.request('screen');wake.addEventListener('release',()=>{wake=null})}}catch(e){wake=null}}
function wakeOff(){if(wake){try{wake.release()}catch(e){}wake=null}}

/* ================= UI ================= */
const CSS=`<style>
#shaxmat .sx-clock{display:flex;flex-direction:column;gap:8px;user-select:none;-webkit-user-select:none}
#shaxmat .sx-h{position:relative;min-height:clamp(170px,32vh,320px);border-radius:18px;border:0;padding:16px;background:var(--soft);color:var(--ink);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;touch-action:manipulation;-webkit-tap-highlight-color:transparent;white-space:normal;width:100%}
#shaxmat .sx-h:hover{background:var(--soft2)}
#shaxmat .sx-h.rot{transform:rotate(180deg)}
#shaxmat .sx-h.on{background:var(--accb,var(--acc));color:#fff}
#shaxmat .sx-h.on:hover{background:var(--acc2)}
#shaxmat .sx-h.low{background:var(--bad);color:#fff}
#shaxmat .sx-h.low.on{animation:sxBl 1s steps(2) infinite}
@keyframes sxBl{50%{background:color-mix(in srgb,var(--bad) 70%,#000)}}
#shaxmat .sx-h.flag{background:var(--bad);color:#fff}
#shaxmat .sx-h.win{outline:3px solid var(--ok);outline-offset:-3px}
#shaxmat .sx-t{font:700 clamp(56px,16vw,120px)/1 Geist,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:-.03em}
#shaxmat .sx-m{display:flex;gap:12px;font-size:15px;font-weight:600;opacity:.85;flex-wrap:wrap;justify-content:center}
#shaxmat .sx-m span{background:color-mix(in srgb,currentColor 12%,transparent);border-radius:20px;padding:1px 10px}
#shaxmat .sx-d{font-size:14px;font-weight:600;min-height:20px}
#shaxmat .sx-bar{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;align-items:center}
#shaxmat .sx-bar button{min-width:52px}
#shaxmat .sx-info{text-align:center;font-weight:600;font-size:15px}
#shaxmat.sx-full .sx-clock{position:fixed;inset:0;z-index:40;background:var(--bg);padding:8px;gap:6px}
#shaxmat.sx-full .sx-h{flex:1;min-height:0}
#shaxmat.sx-full .sx-t{font-size:clamp(64px,20vmin,200px)}
#shaxmat .sx-cus{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:10px}
html.nomotion #shaxmat .sx-h.low.on{animation:none}
@media(min-width:760px) and (orientation:landscape){#shaxmat .sx-clock{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:stretch}#shaxmat .sx-h.rot{transform:none}#shaxmat .sx-bar{flex-direction:column;justify-content:center}#shaxmat .sx-h{min-height:clamp(220px,46vh,420px)}}
</style>`;
function init(sec){el=sec;st=load();g=st.game?Object.assign({},st.game):newGame(st.ctl);
 el.innerHTML=CSS+`<div class="head"><div><h2>Shaxmat soati</h2><p class="sub">O‘z tomoningizni bosib yurishni tugating. Telefonni stol ustiga qo‘ying — yuqori yarmi raqib uchun teskari aylangan.</p></div></div>
 <div class="sx-clock" id="sx-clock">
  <button type="button" class="sx-h" id="sx-h0" data-p="0"></button>
  <div class="sx-bar"><span class="sx-info" id="sx-info"></span><button type="button" class="ghost" data-a="pause" id="sx-pause" aria-label="Pauza (P)">❚❚</button><button type="button" class="ghost" data-a="undo" id="sx-undo" aria-label="Oxirgi yurishni bekor qilish">↶</button><button type="button" class="ghost" data-a="adj" aria-label="Vaqtni tuzatish">±</button><button type="button" class="ghost" data-a="reset" aria-label="Qayta boshlash">↺</button><button type="button" class="ghost" data-a="end" aria-label="O‘yinni natija bilan yakunlash">½</button><button type="button" class="ghost" data-a="full" id="sx-fb" aria-label="Katta ekran (F)">⛶</button></div>
  <button type="button" class="sx-h" id="sx-h1" data-p="1"></button></div>
 <p class="muted tiny" style="text-align:center;margin:8px 0 0">Klaviatura: <kbd>A</kbd> yoki chap <kbd>Shift</kbd> — 1-o‘yinchi, <kbd>L</kbd> yoki o‘ng <kbd>Shift</kbd> — 2-o‘yinchi, <kbd>Space</kbd> — navbatdagi yurishni tugatish, <kbd>P</kbd> — pauza, <kbd>F</kbd> — katta ekran.</p>
 <div id="sx-set"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('change',onChange);
 /* tezroq javob uchun bosish pointerdown’da */
 $$('.sx-h',el).forEach(b=>b.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();tap(+b.dataset.p)}));
 document.addEventListener('keydown',onKey);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&vis&&g&&g.run)wakeOn()});
 renderSet();draw()}
function tap(p){const now=P();const wasStart=g.act<0;
 if(g.end){toast('O‘yin tugagan — ↺ bilan qayta boshlang');return}
 if(g.act>=0&&!g.run){if(p===g.act){g=resume(g,now);tone(880,0.06,0.15);loop();wakeOn();draw()}return}
 if(!wasStart&&p!==g.act)return;
 const before=g;g=press(g,p,now);if(g.end){onFlag();return}if(!wasStart&&g!==before){prev.push(Object.assign({},before,{acc:used(before,now),run:false}));if(prev.length>300)prev.shift()}tone(wasStart?660:1000,0.04,0.12);if(navigator.vibrate)try{navigator.vibrate(15)}catch(e){}
 lastSec=[-1,-1];if(wasStart){wakeOn();save()}loop();draw();if(!wasStart&&(g.mv[0]+g.mv[1])%10==0)save()}
function loop(){cancelAnimationFrame(raf);const f=()=>{raf=0;if(!g.run||!vis)return;const c=check(g,P());if(c.end){g=c;onFlag();return}draw();raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
function onFlag(){cancelAnimationFrame(raf);raf=0;wakeOff();tone(440,1.2,0.25);tone(330,1.2,0.2,0.3);if(navigator.vibrate)try{navigator.vibrate([300,100,300])}catch(e){}
 record(1-g.flag,'flag');toast(st.names[g.flag]+': vaqt tugadi! '+st.names[1-g.flag]+' yutdi',{ms:6000});draw()}
function record(res,how){prev=[];st.hist.unshift({id:uid(),at:new Date().toISOString(),ctl:ctlLabel(g.ctl),res,how,mv:g.mv.slice(),avg:[Math.round(avgMove(g,0)),Math.round(avgMove(g,1))],names:st.names.slice(),first:g.first,left:[Math.round(left(g,0,P())),Math.round(left(g,1,P()))]});st.hist=st.hist.slice(0,200);g=Object.assign({},g,{end:true,run:false,res});save();renderSet()}
function draw(){if(!el)return;const now=P();
 for(let p=0;p<2;p++){const b=$('sx-h'+p);const L=left(g,p,now);const on=g.act===p&&!g.end;const low=st.warn&&L<10000&&!g.end&&(g.act>=0);
  b.className='sx-h'+(p==0&&st.rot?' rot':'')+(on&&g.run?' on':'')+(low?' low':'')+(g.flag===p?' flag':'')+(g.end&&g.res===p?' win':'');
  const col=g.first<0?'':(g.first===p?'Oq':'Qora');const dl=on?delayLeft(g,now):0;
  b.innerHTML=`<span class="sx-t">${fmt(L)}</span><span class="sx-m"><span>${esc(st.names[p])}</span>${col?`<span>${col}</span>`:''}<span>${g.mv[p]} yurish</span>${lastMove(g,p)!=null?'<span>oxirgi '+fmtS(lastMove(g,p))+'</span>':''}</span><span class="sx-d">${g.flag===p?'VAQT TUGADI':g.end&&g.res===p?'G‘olib':g.end&&g.res===-1?'Durang':dl>0?'kechikish '+(dl/1000).toFixed(1)+' s':on&&!g.run?'pauza — davom etish uchun bosing':g.act<0?(p==0?'Boshlash uchun raqib tomonni bosing':'Bosing — raqib soati yuradi'):''}</span>`;
  b.setAttribute('aria-label',`${st.names[p]}: ${fmt(L)}, ${g.mv[p]} yurish${on?', navbat':''}`);
  if(low&&on&&g.run){const s=Math.ceil(L/1000);if(s!==lastSec[p]){lastSec[p]=s;if(s<=10&&s>0)tone(s<=3?1320:990,0.07,0.12)}}}
 $('sx-info').textContent=g.end?'Tugadi':g.act<0?ctlLabel(g.ctl):g.run?(g.mv[0]+g.mv[1]+1)+'-yurish':'Pauza';
 const pb=$('sx-pause');pb.textContent=g.run?'❚❚':'▶';pb.setAttribute('aria-label',g.run?'Pauza (P)':'Davom etish (P)');pb.disabled=g.act<0||g.end;$('sx-undo').disabled=!prev.length||g.end;
 if(vis&&g.run&&g.act>=0)document.title=fmt(left(g,g.act,now))+' · Shaxmat soati'}
function doPause(){if(!g.run)return;g=pause(g,P());cancelAnimationFrame(raf);raf=0;wakeOff();save();draw()}
function doResume(){if(g.run||g.act<0||g.end)return;g=resume(g,P());wakeOn();loop();draw()}
async function doReset(force){if(!force&&g.act>=0&&!g.end){const was=g.run;doPause();if(!await confirmBox('Joriy o‘yin to‘xtatilib, soat boshidan boshlansinmi? Natija tarixga yozilmaydi.','Qayta boshlash',true)){if(was)doResume();return}}
 cancelAnimationFrame(raf);raf=0;wakeOff();g=newGame(st.ctl);prev=[];lastSec=[-1,-1];save();draw()}
function undoMove(){if(g.end||!prev.length){toast('Bekor qiladigan yurish yo‘q');return}const was=g.run;const s=prev.pop();g=Object.assign({},s,{run:false});if(was){g=resume(g,P());loop()}lastSec=[-1,-1];save();draw();toast(st.names[g.act]+' yurishi bekor qilindi — navbat yana unda')}
async function adjust(){if(g.end){toast('O‘yin tugagan');return}const was=g.run;doPause();const T=g.t.slice();if(g.act>=0)T[g.act]=left(g,g.act,P());
 const view=()=>[0,1].map(p=>'<div class="row between" style="padding:6px 0;border-bottom:1px solid var(--line)"><b>'+esc(st.names[p])+': <span class="mono" data-tv="'+p+'">'+fmt(T[p])+'</span></b><span class="row tight">'+[-60,-10,10,60,120].map(s=>'<button type="button" class="ghost sm" data-adj="'+p+','+s+'">'+(s>0?'+':'−')+(Math.abs(s)>=60?Math.abs(s)/60+' daq':Math.abs(s)+' s')+'</button>').join('')+'</span></div>').join('');
 const ok=await modal('Vaqtni tuzatish','<p class="muted small" style="margin-top:0">Masalan, noqonuniy yurish uchun raqibga +2 daqiqa (FIDE qoidasi) yoki soat noto‘g‘ri bosilganda.</p><div id="sx-adjb">'+view()+'</div>',[{label:'Bekor qilish',value:false,cls:'ghost'},{label:'Saqlash',value:true}],{onOpen(m){m.querySelector('#sx-adjb').onclick=e=>{const b=e.target.closest('[data-adj]');if(!b)return;const[p,s]=b.dataset.adj.split(',').map(Number);T[p]=Math.max(1000,T[p]+s*1000);m.querySelector('[data-tv="'+p+'"]').textContent=fmt(T[p])}}});
 if(ok){const t=T.slice();if(g.act>=0){/* faol o‘yinchi: ko‘rsatilgan qoldiqni saqlab, joriy yurish hisobini noldan boshlash */g=Object.assign({},g,{acc:0});if(g.ctl.mode=='delay')t[g.act]=T[g.act]}g=Object.assign({},g,{t});save();toast('Vaqt tuzatildi')}
 if(was)doResume();else draw()}
function setFull(on){full=on;el.classList.toggle('sx-full',on);if(on){try{const r=document.documentElement;if(r.requestFullscreen&&!document.fullscreenElement)r.requestFullscreen().catch(()=>{})}catch(e){}}else{try{if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>{})}catch(e){}}}
/* ---- sozlamalar va tarix ---- */
const msTo=(ms)=>({m:Math.floor(ms/60000),s:Math.round(ms%60000/1000)});
function renderSet(){const c=st.ctl;const cur=ctlLabel(c);const a=msTo(c.base[0]),b=msTo(c.base[1]);const H=st.hist;
 const wins=[0,1].map(p=>H.filter(h=>h.res===p).length),dr=H.filter(h=>h.res===-1).length;
 $('sx-set').innerHTML=`<h3>Vaqt nazorati</h3><div class="chips" role="group" aria-label="Tayyor variantlar">${PRESETS.map(([m,i])=>{const l=m+'+'+i;return`<button type="button" class="chip${cur==l?' on':''}" data-pre="${m},${i}">${l}</button>`}).join('')}</div>
 <details class="box" style="margin-top:12px;border-top:1px solid var(--line)"><summary>O‘z nazoratingiz (har o‘yinchiga alohida vaqt — gandikap)</summary><div class="stack" style="padding-bottom:6px">
  <div class="sx-cus">${[0,1].map(p=>{const x=p?b:a;return`<label class="f">${esc(st.names[p])}: daqiqa<input type="number" id="sx-m${p}" min="0" max="600" value="${x.m}"></label><label class="f">soniya<input type="number" id="sx-s${p}" min="0" max="59" value="${x.s}"></label><label class="f">qo‘shimcha, s<input type="number" id="sx-i${p}" min="0" max="600" value="${Math.round(c.inc[p]/1000)}"></label>`}).join('')}</div>
  <div class="sx-cus"><label class="f">Bosqich: necha yurishdan so‘ng<input type="number" id="sx-stn" min="0" max="200" value="${c.st?c.st.n:0}"></label><label class="f">qo‘shiladigan daqiqa<input type="number" id="sx-sta" min="0" max="180" value="${c.st?Math.round(c.st.add/60000):0}"></label></div><span class="muted small">Masalan, klassik FIDE: 90 daq + 30 s, 40-yurishdan so‘ng +30 daq. Kerak bo‘lmasa 0 qoldiring.</span>
  <label class="f">Qo‘shimcha vaqt turi<select id="sx-mode">${Object.entries(MODES).map(([k,t])=>`<option value="${k}"${c.mode==k?' selected':''}>${t}</option>`).join('')}</select></label>
  <div class="row"><button type="button" data-a="cus">Qo‘llash</button><span class="muted small">Joriy: <b>${esc(cur)}</b></span></div></div></details>
 <div class="grid g2" style="margin-top:14px"><div class="box stack"><b>Sozlamalar</b>
  <label class="ck"><input type="checkbox" data-f="snd" ${st.snd?'checked':''}> Ovoz (bosish, kam vaqt, vaqt tugashi)</label>
  <label class="ck"><input type="checkbox" data-f="warn" ${st.warn?'checked':''}> 10 soniyadan kam qolganda qizil ogohlantirish</label>
  <label class="ck"><input type="checkbox" data-f="rot" ${st.rot?'checked':''}> Yuqori tomonni teskari aylantirish (yuzma-yuz)</label></div>
 <div class="box stack"><b>O‘yinchilar</b>${[0,1].map(p=>`<label class="f">${p?'Pastki / o‘ng tomon':'Yuqori / chap tomon'}<input id="sx-n${p}" value="${esc(st.names[p])}" maxlength="24"></label>`).join('')}<button type="button" class="ghost sm" data-a="swap" style="align-self:flex-start">Ismlarni almashtirish</button></div></div>
 <h3>O‘yinlar tarixi</h3>${H.length?`<div class="grid" style="margin-bottom:10px"><div class="stat"><small>${esc(st.names[0])} g‘alabalari</small><b>${wins[0]}</b></div><div class="stat"><small>${esc(st.names[1])} g‘alabalari</small><b>${wins[1]}</b></div><div class="stat"><small>Durang</small><b>${dr}</b></div><div class="stat"><small>Jami o‘yin</small><b>${H.length}</b></div></div>
 <div class="scroll"><table><thead><tr><th>Sana</th><th>Nazorat</th><th>Natija</th><th class="n">Yurish</th><th class="n">O‘rtacha</th><th></th></tr></thead><tbody>${H.slice(0,50).map(h=>{const d=new Date(h.at);const nm=h.names||st.names;
  const r=h.res===-1?'Durang':esc(nm[h.res])+' yutdi'+(h.how=='flag'?` <span class="muted tiny">(${esc(nm[1-h.res])} vaqti tugadi)</span>`:h.how=='resign'?' <span class="muted tiny">(taslim)</span>':h.how=='mate'?' <span class="muted tiny">(mot)</span>':'');
  return`<tr><td>${fdate(d)}<br><span class="muted tiny">${pad(d.getHours())}:${pad(d.getMinutes())}</span></td><td>${esc(h.ctl)}</td><td>${r}</td><td class="n">${Math.max(h.mv[0],h.mv[1])}</td><td class="n tiny">${h.avg?fmtS(h.avg[0])+'<br>'+fmtS(h.avg[1]):'—'}</td><td><button type="button" class="x" data-hdel="${h.id}" aria-label="Yozuvni o‘chirish">×</button></td></tr>`}).join('')}</tbody></table></div>
 <div class="row" style="margin-top:10px"><button type="button" class="ghost sm" data-a="hcopy">Nusxa olish</button><button type="button" class="danger sm" data-a="hclr">Tarixni tozalash</button></div>`:'<div class="empty">Hali yakunlangan o‘yin yo‘q</div>'}`}
async function applyCtl(c){if(g.act>=0&&!g.end){const was=g.run;doPause();if(!await confirmBox('O‘yin davom etmoqda. Yangi vaqt nazorati bilan soat qayta boshlansinmi?','Qayta boshlash',true)){if(was)doResume();return}}
 st.ctl=c;g=newGame(c);save();renderSet();draw();toast('Vaqt nazorati: '+ctlLabel(c))}
async function onClick(e){const b=e.target.closest('button');if(!b||!el.contains(b))return;
 if(b.classList.contains('sx-h')){if(e.detail===0)tap(+b.dataset.p);return}/* sichqoncha/barmoq — pointerdown’da, Enter — shu yerda */const a=b.dataset.a,d=b.dataset;
 if(a=='pause'){g.run?doPause():doResume()}
 else if(a=='reset')doReset();
 else if(a=='undo')undoMove();else if(a=='adj')adjust();
 else if(a=='full')setFull(!full);
 else if(a=='end'){if(g.act<0){toast('O‘yin hali boshlanmagan');return}if(g.end){toast('O‘yin allaqachon tugagan');return}const was=g.run;doPause();
  const v=await modal('O‘yin natijasi',`<p class="muted">Natijani tanlang — o‘yin tarixga yoziladi.</p>`,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Durang',value:'d',cls:'ghost'},{label:st.names[0]+' yutdi',value:'0',cls:'ghost'},{label:st.names[1]+' yutdi',value:'1'}]);
  if(v==null){if(was)doResume();return}record(v=='d'?-1:+v,v=='d'?'draw':'resign');draw();toast('Natija saqlandi')}
 else if(d.pre){const[m,i]=d.pre.split(',').map(Number);applyCtl(mkCtl(m*60000,m*60000,i*1000,i*1000,'fischer'))}
 else if(a=='cus'){const v=id=>Math.max(0,pnum($(id).value)||0);const b0=(Math.min(600,v('sx-m0'))*60+Math.min(59,v('sx-s0')))*1000,b1=(Math.min(600,v('sx-m1'))*60+Math.min(59,v('sx-s1')))*1000;
  if(b0<1000||b1<1000){toast('Har bir o‘yinchiga kamida 1 soniya bering');return}applyCtl(mkCtl(b0,b1,Math.min(600,v('sx-i0'))*1000,Math.min(600,v('sx-i1'))*1000,$('sx-mode').value,Math.round(Math.min(200,v('sx-stn'))),Math.min(180,v('sx-sta'))*60000))}
 else if(a=='swap'){st.names=[st.names[1],st.names[0]];save();renderSet();draw()}
 else if(d.hdel){const i=st.hist.findIndex(h=>h.id==d.hdel);if(i<0)return;const[h]=st.hist.splice(i,1);save();renderSet();toast('Yozuv o‘chirildi',{undo(){st.hist.splice(i,0,h);save();renderSet()}})}
 else if(a=='hclr'){if(!await confirmBox('Barcha o‘yinlar tarixi o‘chirilsinmi?','Tozalash',true))return;const o=st.hist;st.hist=[];save();renderSet();toast('Tarix tozalandi',{undo(){st.hist=o;save();renderSet()}})}
 else if(a=='hcopy')copy(st.hist.map(h=>{const nm=h.names||st.names;return`${h.at.slice(0,10)} · ${h.ctl} · ${h.res===-1?'durang':nm[h.res]+' yutdi'}${h.how=='flag'?' (vaqt)':''} · ${Math.max(h.mv[0],h.mv[1])} yurish`}).join('\n'),b)}
function onChange(e){const t=e.target;if(t.dataset.f){st[t.dataset.f]=t.checked;save();draw()}
 else if(t.id=='sx-n0'||t.id=='sx-n1'){st.names[+t.id.slice(-1)]=t.value.trim().slice(0,24)||(t.id=='sx-n0'?'1-o‘yinchi':'2-o‘yinchi');save();renderSet();draw()}}
function onKey(e){if(!vis||!el||el.hidden||document.querySelector('.modal'))return;const tg=e.target;if(/INPUT|TEXTAREA|SELECT/.test(tg.tagName||'')||tg.isContentEditable)return;if(e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.key.toLowerCase();
 if(e.code=='ShiftLeft'||k=='a'||k=='ф'){e.preventDefault();if(!e.repeat)tap(0)}
 else if(e.code=='ShiftRight'||k=='l'||k=='д'){e.preventDefault();if(!e.repeat)tap(1)}
 else if(k==' '){if(/^(BUTTON|SUMMARY|A|LABEL)$/.test(tg.tagName||''))return;e.preventDefault();if(e.repeat)return;if(g.act>=0&&!g.end)tap(g.act);else if(g.act<0)tap(1)}
 else if(k=='p'||k=='з'){e.preventDefault();g.run?doPause():doResume()}
 else if(k=='f'||k=='а'){e.preventDefault();setFull(!full)}
 else if(k=='escape'&&full){setFull(false)}}

FI.app('shaxmat',{init,
 onShow(){vis=true;draw();if(g&&g.run){wakeOn();loop()}},
 onHide(){vis=false;if(g&&g.run){g=pause(g,P());toast('Shaxmat soati pauzaga qo‘yildi')}cancelAnimationFrame(raf);raf=0;wakeOff();if(full)setFull(false);if(st)save();if(ac){try{ac.close()}catch(e){}ac=null}},
 summary(){const s=st||load();const G=g||s.game;if(G&&G.act>=0&&!G.end){const now=P();return{value:fmt(left(G,0,now))+' · '+fmt(left(G,1,now)),label:(G.run?'o‘yin davom etmoqda':'pauzada')+' · '+ctlLabel(G.ctl)}}
  const h=s.hist[0];return{value:ctlLabel(s.ctl),label:h?s.hist.length+' ta o‘yin · oxirgisi: '+(h.res===-1?'durang':(h.names||s.names)[h.res]+' yutdi'):'tayyor — boshlash uchun bosing'}},
 _t:{avgMove,lastMove,mkCtl,ctlLabel,newGame,used,left,delayLeft,check,press,pause,resume,fmt}});
})();
