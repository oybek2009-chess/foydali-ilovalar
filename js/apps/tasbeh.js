/* ====== Tasbeh va sanagich — zikr sanash, namozdan keyingi tasbeh, ko‘p sanagich, statistika ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,num,pnum,uid,fshort,toast,modal,confirmBox,promptBox,copy}=FI;
const HKs=FI.HKs||['Ya','Du','Se','Ch','Pa','Ju','Sh'];
const K='tasbeh';
const PRESETS=[['subh','Subhanalloh','Alloh barcha nuqsonlardan pokdir'],['hamd','Alhamdulillah','Allohga hamd bo‘lsin'],['akbar','Allohu akbar','Alloh eng buyukdir'],['tahlil','La ilaha illalloh','Allohdan o‘zga iloh yo‘q'],['istig','Astag‘firulloh','Allohdan mag‘firat so‘rayman'],['salav','Allohumma solli ’ala Muhammad','Payg‘ambarimizga salovat']];
const TABS=[['t','Tasbeh'],['q','Namozdan keyin'],['m','Sanagichlar'],['s','Statistika']];

/* ================= sof mantiq ================= */
function seqSteps(last34){return[{z:'subh',n:33},{z:'hamd',n:33},{z:'akbar',n:last34?34:33}].concat(last34?[]:[{z:'tahlil',n:1}])}
/* sanash: holatni yangilaydi, hodisani qaytaradi: 'tap' | 'round' | 'seqstep' | 'seqdone' */
function tapT(t){/* t:{cnt,tgt,laps} */const c=(t.tgt>0&&t.cnt>=t.tgt?0:t.cnt)+1;const r={cnt:c,tgt:t.tgt,laps:t.laps};if(t.tgt>0&&c==t.tgt){r.laps=t.laps+1;return[r,'round']}return[r,'tap']}
function tapQ(q,steps){/* q:{i,c,done} */if(q.i>=steps.length)q={i:0,c:0,done:q.done};const st=steps[q.i];const c=q.c+1;
 if(c>=st.n){if(q.i+1>=steps.length)return[{i:steps.length,c:0,done:q.done+1},'seqdone'];return[{i:q.i+1,c:0,done:q.done},'seqstep']}return[{i:q.i,c,done:q.done},'tap']}
function lastDays(days,n,end){const r=[];const e=end||new Date();for(let i=n-1;i>=0;i--){const d=addD(e,-i);r.push({d,k:ds(d),v:days[ds(d)]||0})}return r}
function streak(days,end){let n=0;let d=end||new Date();if(!days[ds(d)])d=addD(d,-1);while(days[ds(d)]){n++;d=addD(d,-1)}return n}

/* ================= holat ================= */
function seed(){return{tab:'t',zikrs:PRESETS.map(([id,n,m])=>({id,n,m,pre:1})),cur:'subh',cnt:0,tgt:33,laps:0,snd:true,tick:false,vib:true,days:{},byZ:{},q:{i:0,c:0,done:0},q34:true,qDays:{},
 counters:[{id:uid(),n:'Mehmonlar',v:12,step:1},{id:uid(),n:'Choynak',v:3,step:1}],mstep:1,goal:300,wl:false}}
function load(){let s=S.get(K,null);const fresh=!s||typeof s!='object';if(fresh){s=seed();const d=new Date();[[1,231],[2,99],[3,0],[4,330],[5,165],[6,99]].forEach(([o,v])=>{if(v)s.days[ds(addD(d,-o))]=v});s.byZ={subh:400,hamd:300,akbar:224}}
 s=Object.assign(seed(),s);if(!Array.isArray(s.zikrs)||!s.zikrs.length)s.zikrs=seed().zikrs;if(!Array.isArray(s.counters))s.counters=[];
 if(!s.zikrs.some(z=>z.id==s.cur))s.cur=s.zikrs[0].id;if(!TABS.some(t=>t[0]==s.tab))s.tab='t';s.tgt=Math.max(0,s.tgt|0);return s}
let st=null,el=null,vis=false,undo=[],ac=null,wake=null;
async function wakeOn(){try{if(!wake&&navigator.wakeLock&&!document.hidden){wake=await navigator.wakeLock.request('screen');wake.addEventListener('release',()=>{wake=null})}}catch(e){wake=null}}
function wakeOff(){if(wake){try{wake.release()}catch(e){}wake=null}}
const save=()=>S.set(K,st);
const zk=id=>st.zikrs.find(z=>z.id==id)||{n:id,m:''};
const zName=id=>(st.zikrs.find(z=>z.id==id)||PRESETS.find(p=>p[0]==id)&&{n:PRESETS.find(p=>p[0]==id)[1]}||{n:id}).n;

/* ================= ovoz va tebranish ================= */
function audio(){try{if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ac=new A()}if(ac.state=='suspended')ac.resume();return ac}catch(e){return null}}
function tone(f,d,v,delay){const a=audio();if(!a)return;try{const t=a.currentTime+0.01+(delay||0),o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+0.05)}catch(e){}}
function feedback(ev){const vib=p=>{if(st.vib&&navigator.vibrate)try{navigator.vibrate(p)}catch(e){}};
 if(ev=='tap'){vib(12);if(st.tick)tone(1200,0.04,0.08)}
 else if(ev=='round'||ev=='seqstep'){vib([70,50,70]);if(st.snd){tone(660,0.5,0.22);tone(880,0.6,0.18,0.15)}}
 else if(ev=='seqdone'){vib([100,60,100,60,200]);if(st.snd)[523.3,659.3,784,1046.5].forEach((f,i)=>tone(f,0.7,0.2,i*0.16))}}

/* ================= UI ================= */
const CSS=`<style>
#tasbeh .tb-tabs{margin-bottom:16px}
#tasbeh .tb-wrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,300px);gap:20px;align-items:start}
#tasbeh .tb-main{display:flex;flex-direction:column;align-items:center;gap:12px}
#tasbeh .tb-z{text-align:center}
#tasbeh .tb-z b{font-size:clamp(22px,4.5vw,30px);letter-spacing:-.01em;display:block;line-height:1.2}
#tasbeh .tb-z span{color:var(--mut);font-size:14px}
#tasbeh .tb-btn{position:relative;width:min(300px,78vw);aspect-ratio:1;height:auto;border-radius:50%;padding:0;background:var(--soft);color:var(--ink);border:0;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;display:grid;place-items:center}
#tasbeh .tb-btn:hover{background:var(--soft2)}
#tasbeh .tb-btn svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}
#tasbeh .tb-btn circle{fill:none;stroke-width:6}
#tasbeh .tb-btn .tb-bg{stroke:var(--line)}
#tasbeh .tb-btn .tb-fg{stroke:var(--acc);stroke-linecap:round;transition:stroke-dashoffset .15s}
#tasbeh .tb-btn.full .tb-fg{stroke:var(--ok)}
#tasbeh .tb-in{display:flex;flex-direction:column;align-items:center;gap:2px;position:relative}
#tasbeh .tb-n{font:700 clamp(64px,17vw,104px)/1 Geist,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:-.03em}
#tasbeh .tb-of{color:var(--mut);font-size:16px;font-weight:500}
#tasbeh .tb-btn.pop .tb-in{animation:tbPop .14s ease-out}
@keyframes tbPop{50%{transform:scale(.94)}}
html.nomotion #tasbeh .tb-btn.pop .tb-in{animation:none}
html.nomotion #tasbeh .tb-fg{transition:none}
#tasbeh .tb-ctl{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
#tasbeh .tb-side{display:flex;flex-direction:column;gap:12px}
#tasbeh .tb-zl .chip{max-width:100%;white-space:normal;text-align:left}
#tasbeh .tb-zl .chip .x{width:24px;min-height:24px;font-size:16px;margin-right:-6px}
#tasbeh .tb-steps{display:flex;flex-direction:column;gap:6px;width:100%;max-width:420px}
#tasbeh .tb-step{display:grid;grid-template-columns:28px minmax(0,1fr) auto;gap:10px;align-items:center;padding:8px 12px;border-radius:10px;background:var(--soft)}
#tasbeh .tb-step i{width:24px;height:24px;border-radius:50%;border:2px solid var(--line);display:grid;place-items:center;font-style:normal;font-size:13px;font-weight:700}
#tasbeh .tb-step.ok i{background:var(--ok);border-color:var(--ok);color:#fff}
#tasbeh .tb-step.on{background:var(--accs);outline:2px solid var(--acc)}
#tasbeh .tb-step.on i{border-color:var(--acc);color:var(--acc2)}
#tasbeh .tb-mc{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:12px}
#tasbeh .tb-c{border:1px solid var(--line);border-radius:var(--r);padding:12px;display:flex;flex-direction:column;gap:8px}
#tasbeh .tb-c .tb-cv{font:700 48px/1 Geist,sans-serif;font-variant-numeric:tabular-nums;text-align:center;letter-spacing:-.02em}
#tasbeh .tb-c .tb-pm{display:grid;grid-template-columns:1fr 2fr;gap:8px}
#tasbeh .tb-c .tb-pm button{min-height:60px;font-size:28px;touch-action:manipulation}
#tasbeh .tb-c .tb-cn{background:none;color:var(--ink);padding:0;min-height:32px;font-weight:600;text-align:left;white-space:normal;overflow-wrap:anywhere}
#tasbeh .tb-c .tb-cn:hover{background:none;color:var(--acc2)}
#tasbeh .tb-ch{display:flex;align-items:flex-end;gap:4px;height:160px;padding-top:18px;border-bottom:1px solid var(--line)}
#tasbeh .tb-ch>div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:3px;min-width:0}
#tasbeh .tb-ch i{display:block;width:100%;max-width:28px;background:var(--acc);border-radius:4px 4px 0 0;min-height:2px}
#tasbeh .tb-ch i.z{background:var(--line)}
#tasbeh .tb-ch .tb-today i{background:var(--ok)}
#tasbeh .tb-ch small{font-size:10px;color:var(--mut);white-space:nowrap}
#tasbeh .tb-ch b{font-size:10px;font-weight:600;color:var(--mut);font-variant-numeric:tabular-nums}
#tasbeh .tb-lbl{display:flex;gap:4px}#tasbeh .tb-lbl span{flex:1;text-align:center;font-size:11px;color:var(--mut);min-width:0;overflow:hidden}
@media(max-width:760px){#tasbeh .tb-wrap{grid-template-columns:minmax(0,1fr)}}
</style>`;
function init(sec){el=sec;st=load();save();
 el.innerHTML=CSS+`<div class="head"><div><h2>Tasbeh va sanagich</h2><p class="sub">Zikrlarni sanang, namozdan keyingi tasbehni bajaring yoki istalgan narsani sanash uchun bir nechta hisoblagich yuriting.</p></div></div>
 <div class="seg tb-tabs" role="tablist" aria-label="Bo‘limlar">${TABS.map(([k,t])=>`<button type="button" role="tab" data-tab="${k}">${t}</button>`).join('')}</div><div id="tb-body"></div>`;
 el.querySelector('.tb-tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(b){st.tab=b.dataset.tab;save();render()}};
 el.addEventListener('click',onClick);el.addEventListener('change',onChange);
 document.addEventListener('keydown',onKey)}
function render(){if(!el)return;$$('.tb-tabs [data-tab]',el).forEach(b=>{b.classList.toggle('on',b.dataset.tab==st.tab);b.setAttribute('aria-selected',b.dataset.tab==st.tab)});
 const B=$('tb-body');B.innerHTML=st.tab=='t'?vT():st.tab=='q'?vQ():st.tab=='m'?vM():vS();if(st.tab=='t'||st.tab=='q')upd()}
const ring=()=>`<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="tb-bg" cx="50" cy="50" r="46"/><circle class="tb-fg" id="tb-fg" cx="50" cy="50" r="46" stroke-dasharray="289.03" stroke-dashoffset="289.03"/></svg>`;
const bigBtn=()=>`<button type="button" class="tb-btn" id="tb-btn" data-a="tap" aria-label="Sanash (Space yoki Enter)">${ring()}<span class="tb-in"><span class="tb-n" id="tb-n" aria-live="polite">0</span><span class="tb-of" id="tb-of"></span></span></button>`;
const toggles=()=>`<div class="row tight" style="justify-content:center"><label class="ck"><input type="checkbox" data-f="snd" ${st.snd?'checked':''}> Maqsadda ovoz</label><label class="ck"><input type="checkbox" data-f="tick" ${st.tick?'checked':''}> Har bosishda chertish</label><label class="ck"><input type="checkbox" data-f="vib" ${st.vib?'checked':''}> Tebranish</label><label class="ck"><input type="checkbox" data-f="wl" ${st.wl?'checked':''}> Ekran o‘chmasin</label></div>`;
function vT(){const z=zk(st.cur);const td=st.days[today()]||0;
 return`<div class="tb-wrap"><div class="tb-main"><div class="tb-z"><b>${esc(z.n)}</b><span>${esc(z.m||'')}</span></div>${bigBtn()}
  <div class="tb-ctl"><button type="button" class="ghost" data-a="undo" aria-label="Oxirgisini bekor qilish">↶ Bekor qilish</button><button type="button" class="ghost" data-a="reset">Nolga qaytarish</button></div>
  <div class="row tight" style="justify-content:center"><span class="muted small">Maqsad:</span><div class="seg" role="group" aria-label="Maqsad">${[[33,'33'],[99,'99'],[100,'100'],[0,'∞']].map(([v,t])=>`<button type="button" data-tgt="${v}" class="${st.tgt==v?'on':''}" aria-label="${v?'Maqsad '+v:'Maqsadsiz'}">${t}</button>`).join('')}<button type="button" data-a="tgtc" class="${[0,33,99,100].includes(st.tgt)?'':'on'}">${[0,33,99,100].includes(st.tgt)?'Boshqa':st.tgt}</button></div></div>
  ${toggles()}<p class="muted tiny" style="margin:0;text-align:center"><kbd>Space</kbd> / <kbd>Enter</kbd> — sanash · <kbd>Backspace</kbd> — bekor qilish</p></div>
 <div class="tb-side"><div class="grid" style="grid-template-columns:1fr 1fr"><div class="stat hi"><small>Bugun jami</small><b id="tb-td">${num(td)}</b></div><div class="stat"><small>Davralar</small><b id="tb-lp">${st.laps}</b></div></div>
  <div class="box"><div class="row between"><span class="small">Kunlik maqsad: <b id="tb-gl"></b></span><button type="button" class="link small" data-a="goal">o‘zgartirish</button></div><div class="track" style="margin-top:8px" aria-hidden="true"><i id="tb-gi"></i></div></div>
  <div class="box"><div class="row between" style="margin-bottom:8px"><b>Zikrlar</b><button type="button" class="ghost sm" data-a="zadd">+ Qo‘shish</button></div>
  <div class="chips tb-zl" role="group" aria-label="Zikr tanlash">${st.zikrs.map(z=>`<span class="chip${z.id==st.cur?' on':''}" style="padding-right:${z.pre?12:4}px"><button type="button" class="link" style="color:inherit;min-height:30px;padding:0" data-z="${z.id}">${esc(z.n)}</button>${z.pre?'':`<button type="button" class="x" data-zdel="${z.id}" aria-label="${esc(z.n)} zikrini o‘chirish" style="color:inherit">×</button>`}</span>`).join('')}</div>
  <p class="muted tiny" style="margin:8px 0 0">Zikr almashtirilsa, sanoq noldan boshlanadi; bugungi jami saqlanadi.</p></div></div></div>`}
function vQ(){const steps=seqSteps(st.q34);const q=st.q;const tdn=st.qDays[today()]||0;
 return`<div class="tb-wrap"><div class="tb-main"><div class="tb-z"><b id="tb-qz"></b><span id="tb-qm"></span></div>${bigBtn()}
  <div class="tb-ctl"><button type="button" class="ghost" data-a="undo">↶ Bekor qilish</button><button type="button" class="ghost" data-a="qreset">Boshidan</button></div>${toggles()}</div>
 <div class="tb-side"><div class="tb-steps" id="tb-steps">${steps.map((s,i)=>`<div class="tb-step${i<q.i?' ok':''}${i==q.i?' on':''}"><i>${i<q.i?'✓':i+1}</i><span>${esc(zName(s.z))}</span><b class="mono">${i==q.i?q.c:i<q.i?s.n:0}/${s.n}</b></div>`).join('')}</div>
  <div class="seg" role="group" aria-label="Oxirgi qadam"><button type="button" data-q34="1" class="${st.q34?'on':''}">33 + 33 + 34</button><button type="button" data-q34="0" class="${st.q34?'':'on'}">33 + 33 + 33 + 1</button></div>
  <p class="muted small" style="margin:0">${st.q34?'Oxirgi Allohu akbar 34 marta aytiladi (jami 100).':'Uch marta 33 dan so‘ng bir marta “La ilaha illallohu vahdahu la sharika lah…” aytiladi (jami 100).'}</p>
  <div class="stat"><small>Bugun bajarilgan to‘liq tasbehlar</small><b>${tdn}</b></div></div></div>`}
function upd(){const n=$('tb-n'),of=$('tb-of'),fg=$('tb-fg'),btn=$('tb-btn');if(!n)return;let c,t;
 if(st.tab=='q'){const steps=seqSteps(st.q34),q=st.q;if(q.i>=steps.length){c=steps.reduce((a,s)=>a+s.n,0);t=c;$('tb-qz').textContent='Tasbeh tugadi';$('tb-qm').textContent='Alloh qabul qilsin! Yana bosing — qaytadan boshlanadi.'}
  else{const s=steps[q.i];c=q.c;t=s.n;$('tb-qz').textContent=zName(s.z);$('tb-qm').textContent=(q.i+1)+'-qadam, '+steps.length+' tadan'}}
 else{c=st.cnt;t=st.tgt}
 n.textContent=c;of.textContent=t?'/ '+t:'maqsadsiz';const p=t?Math.min(1,c/t):(c%100)/100;fg.style.strokeDashoffset=(289.03*(1-p)).toFixed(2);btn.classList.toggle('full',!!t&&c>=t);
 const td=$('tb-td');if(td)td.textContent=num(st.days[today()]||0);const lp=$('tb-lp');if(lp)lp.textContent=st.laps;
 const gl=$('tb-gl');if(gl){const v=st.days[today()]||0;gl.textContent=st.goal?num(v)+' / '+num(st.goal)+(v>=st.goal?' ✓':''):'belgilanmagan';$('tb-gi').style.width=(st.goal?Math.min(100,v/st.goal*100):0).toFixed(1)+'%';$('tb-gi').style.background=st.goal&&v>=st.goal?'var(--ok)':''}}
function count(){const d=today();let ev,snap={cnt:st.cnt,laps:st.laps,q:Object.assign({},st.q),day:d,qd:st.qDays[d]||0};
 if(st.tab=='q'){const steps=seqSteps(st.q34);const z=st.q.i<steps.length?steps[st.q.i].z:steps[0].z;const r=tapQ(st.q,steps);st.q=r[0];ev=r[1];snap.z=z;st.byZ[z]=(st.byZ[z]||0)+1;if(ev=='seqdone'){st.qDays[d]=(st.qDays[d]||0)+1;toast('Namozdan keyingi tasbeh tugadi')}}
 else{const r=tapT({cnt:st.cnt,tgt:st.tgt,laps:st.laps});st.cnt=r[0].cnt;st.laps=r[0].laps;ev=r[1];snap.z=st.cur;st.byZ[st.cur]=(st.byZ[st.cur]||0)+1;if(ev=='round')toast(st.tgt+' marta — davra tugadi ('+st.laps+')')}
 st.days[d]=(st.days[d]||0)+1;if(st.goal&&st.days[d]===st.goal){toast('Kunlik maqsad bajarildi: '+st.goal+' ta zikr');if(ev=='tap')ev='seqdone'}undo.push(snap);if(undo.length>200)undo.shift();save();feedback(ev);
 if(st.tab=='q'&&(ev=='seqstep'||ev=='seqdone'))render();else upd();
 const b=$('tb-btn');if(b){b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}}
function undoLast(){const u=undo.pop();if(!u){toast('Bekor qiladigan amal yo‘q');return}
 st.cnt=u.cnt;st.laps=u.laps;const qi=st.q.i;st.q=u.q;st.qDays[u.day]=u.qd;if(st.days[u.day])st.days[u.day]--;if(st.byZ[u.z])st.byZ[u.z]--;save();if(st.tab=='q'&&qi!=u.q.i)render();else upd()}
/* ---- sanagichlar ---- */
function vM(){const tot=st.counters.reduce((a,c)=>a+c.v,0);
 return`<div class="row" style="margin-bottom:12px"><button type="button" data-a="cadd">+ Sanagich qo‘shish</button><span class="grow"></span><span class="muted small">Jami: <b>${num(tot)}</b></span><button type="button" class="ghost sm" data-a="ccopy">Nusxa olish</button><button type="button" class="ghost sm" data-a="c0all" ${st.counters.length?'':'disabled'}>Hammasini nolga</button></div>
 ${st.counters.length?`<div class="tb-mc">${st.counters.map(c=>`<div class="tb-c"><div class="row between"><button type="button" class="tb-cn" data-cren="${c.id}" title="Nomini o‘zgartirish">${esc(c.n)}</button><button type="button" class="x" data-cdel="${c.id}" aria-label="${esc(c.n)} sanagichini o‘chirish">×</button></div>
  <div class="tb-cv" aria-live="polite" id="tb-cv-${c.id}">${num(c.v)}</div>
  <div class="tb-pm"><button type="button" class="ghost" data-cm="${c.id}" aria-label="${esc(c.n)}: ayirish">−</button><button type="button" data-cp="${c.id}" aria-label="${esc(c.n)}: qo‘shish">+${c.step>1?c.step:''}</button></div>
  <div class="row between"><label class="row tight small muted">Qadam <select data-cstep="${c.id}" aria-label="Qadam" style="width:auto;min-height:36px;padding:4px 8px">${[1,2,5,10,100].map(v=>`<option${c.step==v?' selected':''}>${v}</option>`).join('')}</select></label><button type="button" class="ghost sm" data-c0="${c.id}">Nolga</button></div></div>`).join('')}</div>`:`<div class="empty">Sanagich yo‘q. Masalan, “Mehmonlar”, “Qutilar” yoki “Takrorlar” qo‘shing.</div>`}
 <p class="muted small">Har bir sanagich alohida saqlanadi — odamlar, buyumlar, mashqlar yoki istalgan narsani sanang.</p>`}
const cById=id=>st.counters.find(c=>c.id==id);
/* ---- statistika ---- */
function vS(){const L=lastDays(st.days,14);const mx=Math.max(1,...L.map(x=>x.v));const all=Object.values(st.days).reduce((a,v)=>a+v,0);const w=L.slice(-7).reduce((a,x)=>a+x.v,0);
 const best=Object.entries(st.days).sort((a,b)=>b[1]-a[1])[0];const zz=Object.entries(st.byZ).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);const zm=Math.max(1,...zz.map(x=>x[1]));
 return`<div class="grid" style="margin-bottom:16px"><div class="stat hi"><small>Bugun</small><b>${num(st.days[today()]||0)}</b></div><div class="stat"><small>Oxirgi 7 kun</small><b>${num(w)}</b></div><div class="stat"><small>Jami</small><b>${num(all)}</b></div><div class="stat"><small>Ketma-ket kunlar</small><b>${streak(st.days)}</b></div>${st.goal?`<div class="stat"><small>Maqsad bajarilgan kunlar (14 kun)</small><b>${L.filter(x=>x.v>=st.goal).length}</b></div>`:''}<div class="stat"><small>Eng faol kun</small><b>${best?num(best[1]):'—'}</b><small>${best?fshort(pd(best[0])):''}</small></div></div>
 <h3>Oxirgi 14 kun</h3><div class="tb-ch" role="img" aria-label="Oxirgi 14 kunlik zikrlar diagrammasi">${L.map(x=>`<div class="${x.k==today()?'tb-today':''}" title="${fshort(x.d)}: ${x.v}"><b>${x.v?x.v>=1000?(x.v/1000).toFixed(1)+'k':x.v:''}</b><i class="${x.v?'':'z'}" style="height:${(x.v/mx*100).toFixed(1)}%"></i></div>`).join('')}</div>
 <div class="tb-lbl">${L.map(x=>`<span>${x.d.getDate()}<br>${HKs[x.d.getDay()]}</span>`).join('')}</div>
 <h3>Zikrlar bo‘yicha</h3>${zz.length?`<div class="bars">${zz.map(([z,v])=>`<div class="bar"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(zName(z))}</span><div><i style="width:${(v/zm*100).toFixed(1)}%"></i></div><b>${num(v)}</b></div>`).join('')}</div>`:'<div class="empty">Hali zikr sanalmagan</div>'}
 <div class="row" style="margin-top:16px"><button type="button" class="ghost sm" data-a="scopy">Hisobotni nusxalash</button><button type="button" class="danger sm" data-a="sclr">Tarixni tozalash</button></div>`}
/* ---- hodisalar ---- */
async function onClick(e){const b=e.target.closest('button');if(!b||!el.contains(b))return;const a=b.dataset.a,d=b.dataset;
 if(a=='tap'){count();if(e.detail>0)b.blur()}
 else if(a=='undo')undoLast();
 else if(a=='goal'){const v=await promptBox('Kunlik maqsad (0 — maqsadsiz)',st.goal||0,'Masalan: 300');if(v==null)return;const n=Math.round(pnum(v));if(!(n>=0&&n<=1000000)){toast('0 dan 1 000 000 gacha son kiriting');return}st.goal=n;save();upd()}
 else if(a=='reset'){if(st.cnt==0&&st.laps==0)return;if(!await confirmBox('Joriy sanoq ('+st.cnt+') va davralar ('+st.laps+') nolga qaytarilsinmi? Bugungi jami o‘zgarmaydi.','Nolga'))return;const o={cnt:st.cnt,laps:st.laps};st.cnt=0;st.laps=0;save();upd();toast('Sanoq nolga qaytarildi',{undo(){st.cnt=o.cnt;st.laps=o.laps;save();upd()}})}
 else if(a=='qreset'){st.q={i:0,c:0,done:st.q.done};save();render()}
 else if(d.tgt!=null){st.tgt=+d.tgt;if(st.tgt&&st.cnt>st.tgt)st.cnt=0;save();render()}
 else if(a=='tgtc'){const v=await promptBox('Maqsad (necha marta)',st.tgt||'','Masalan: 500');if(v==null)return;const n=Math.round(pnum(v));if(!(n>0&&n<=100000)){toast('1 dan 100 000 gacha son kiriting');return}st.tgt=n;if(st.cnt>n)st.cnt=0;save();render()}
 else if(d.z){if(d.z==st.cur)return;st.cur=d.z;st.cnt=0;st.laps=0;undo=[];save();render()}
 else if(a=='zadd'){const v=await promptBox('Yangi zikr','', 'Masalan: Subhanallohi va bihamdihi');if(!v||!v.trim())return;const z={id:uid(),n:v.trim().slice(0,80),m:''};st.zikrs.push(z);st.cur=z.id;st.cnt=0;st.laps=0;save();render();toast('Zikr qo‘shildi')}
 else if(d.zdel){const i=st.zikrs.findIndex(z=>z.id==d.zdel);if(i<0)return;const z=st.zikrs[i];if(!await confirmBox('“'+z.n+'” zikri ro‘yxatdan o‘chirilsinmi? Statistikasi saqlanadi.','O‘chirish',true))return;st.zikrs.splice(i,1);if(st.cur==z.id){st.cur=st.zikrs[0].id;st.cnt=0;st.laps=0}save();render()}
 else if(d.q34!=null){st.q34=d.q34=='1';st.q={i:0,c:0,done:st.q.done};save();render()}
 else if(a=='cadd'){const v=await promptBox('Sanagich nomi','Sanagich '+(st.counters.length+1),'Masalan: Mehmonlar');if(v==null)return;st.counters.push({id:uid(),n:(v.trim()||'Sanagich').slice(0,40),v:0,step:1});save();render()}
 else if(d.cp||d.cm){const c=cById(d.cp||d.cm);if(!c)return;c.v=Math.max(d.cp?-1e9:0,c.v+(d.cp?c.step:-c.step));if(!d.cp&&c.v<0)c.v=0;save();const x=$('tb-cv-'+c.id);if(x)x.textContent=num(c.v);if(st.vib&&navigator.vibrate)try{navigator.vibrate(10)}catch(_){};const tot=el.querySelector('.row .muted.small b');if(tot)tot.textContent=num(st.counters.reduce((a,c)=>a+c.v,0))}
 else if(d.c0){const c=cById(d.c0);if(!c||!c.v)return;const o=c.v;c.v=0;save();render();toast('“'+c.n+'” nolga qaytdi',{undo(){c.v=o;save();render()}})}
 else if(d.cren){const c=cById(d.cren);if(!c)return;const v=await promptBox('Sanagich nomi',c.n);if(v==null||!v.trim())return;c.n=v.trim().slice(0,40);save();render()}
 else if(d.cdel){const i=st.counters.findIndex(c=>c.id==d.cdel);if(i<0)return;const[c]=st.counters.splice(i,1);save();render();toast('“'+c.n+'” o‘chirildi',{undo(){st.counters.splice(i,0,c);save();render()}})}
 else if(a=='c0all'){if(!await confirmBox('Barcha sanagichlar nolga qaytarilsinmi?','Nolga'))return;const o=st.counters.map(c=>c.v);st.counters.forEach(c=>c.v=0);save();render();toast('Hammasi nolga qaytdi',{undo(){st.counters.forEach((c,i)=>c.v=o[i]||0);save();render()}})}
 else if(a=='ccopy')copy(st.counters.map(c=>c.n+': '+c.v).join('\n')+'\nJami: '+st.counters.reduce((a,c)=>a+c.v,0),b);
 else if(a=='scopy'){const L=lastDays(st.days,14);copy('Zikrlar — oxirgi 14 kun\n'+L.map(x=>fshort(x.d)+': '+x.v).join('\n')+'\n\nZikrlar bo‘yicha:\n'+Object.entries(st.byZ).filter(x=>x[1]>0).map(([z,v])=>zName(z)+': '+v).join('\n'),b)}
 else if(a=='sclr'){if(!await confirmBox('Kunlik va zikrlar bo‘yicha barcha statistika o‘chirilsinmi?','Tozalash',true))return;const o={days:st.days,byZ:st.byZ,qDays:st.qDays};st.days={};st.byZ={};st.qDays={};save();render();toast('Tarix tozalandi',{undo(){Object.assign(st,o);save();render()}})}}
function onChange(e){const t=e.target;if(t.dataset.f){st[t.dataset.f]=t.checked;save();if(t.dataset.f=='snd'&&t.checked)feedback('round');if(t.dataset.f=='wl'){if(t.checked){wakeOn();if(!navigator.wakeLock)toast('Bu brauzer ekranni yoqiq tutishni qo‘llab-quvvatlamaydi')}else wakeOff()}}
 else if(t.dataset.cstep){const c=cById(t.dataset.cstep);if(c){c.step=+t.value||1;save();render()}}}
function onKey(e){if(!vis||!el||el.hidden||document.querySelector('.modal'))return;if(st.tab!='t'&&st.tab!='q')return;if(e.ctrlKey||e.metaKey||e.altKey)return;
 const tg=e.target;if(/INPUT|TEXTAREA|SELECT/.test(tg.tagName||'')||tg.isContentEditable)return;
 if(e.key==' '||e.key=='Enter'){if(/^(BUTTON|A|SUMMARY|LABEL)$/.test(tg.tagName||''))return;/* fokusdagi tugmani brauzer o‘zi bosadi */e.preventDefault();if(!e.repeat)count()}
 else if(e.key=='Backspace'||e.key.toLowerCase()=='z'){e.preventDefault();undoLast()}}

FI.app('tasbeh',{init,
 onShow(){vis=true;st=load();render();if(st.wl)wakeOn()},
 onHide(){vis=false;wakeOff();if(ac){try{ac.close()}catch(e){}ac=null}},
 summary(){const s=load();const td=s.days[today()]||0;return{value:num(td)+(s.goal?' / '+num(s.goal):''),label:td?'bugungi zikrlar · '+(s.zikrs.find(z=>z.id==s.cur)||{n:''}).n:'bugun hali zikr sanalmadi'}},
 _t:{tapT,tapQ,seqSteps,lastDays,streak,seed}});
})();
