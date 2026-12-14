/* ====== Uyqu ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,dayDiff,num,pnum,uid,OYLAR,HK,HKs,cap,fdate,fshort,debounce,toast,modal,confirmBox}=FI;
const K='uyqu';
const CYC=90;
const TAGS=['kofe','sport','ekran','stress','kechki ovqat','kunduzgi uyqu','kasallik','sayr'];
const QL=['','Juda yomon','Yomon','O‘rtacha','Yaxshi','A’lo'];
const AGE=[[0,.25,'Yangi tug‘ilgan (0–3 oy)',14,17],[.25,1,'Chaqaloq (4–11 oy)',12,15],[1,3,'Kichkintoy (1–2 yosh)',11,14],[3,6,'Maktabgacha (3–5 yosh)',10,13],[6,14,'Maktab yoshi (6–13 yosh)',9,11],[14,18,'O‘smir (14–17 yosh)',8,10],[18,26,'Yosh kattalar (18–25 yosh)',7,9],[26,65,'Kattalar (26–64 yosh)',7,9],[65,200,'Keksalar (65 yoshdan)',7,8]];
const NOISE={oq:'Oq shovqin',pushti:'Pushti shovqin',jigar:'Jigarrang shovqin',yomgir:'Yomg‘ir',tolqin:'Dengiz to‘lqini'};

/* ---------- vaqt mantig‘i ---------- */
const t2m=t=>{const m=String(t||'').match(/^(\d{1,2}):(\d{2})$/);return m&&+m[1]<24&&+m[2]<60?+m[1]*60+ +m[2]:null};
const m2t=m=>{m=((Math.round(m)%1440)+1440)%1440;return pad(Math.floor(m/60))+':'+pad(m%60)};
/* yarim tundan o‘tsa ham to‘g‘ri: 23:30 → 07:00 = 450 daqiqa */
const durMin=(bed,wake)=>{const a=t2m(bed),b=t2m(wake);if(a==null||b==null)return 0;return((b-a)%1440+1440)%1440};
const fmtDur=m=>{m=Math.round(Math.abs(m));const h=Math.floor(m/60),r=m%60;return h?h+' soat'+(r?' '+r+' daq':''):r+' daq'};
const hm=m=>Math.floor(m/60)+':'+pad(Math.round(m%60));
function bedtimes(wake,fall,cycles){const w=t2m(wake);if(w==null)return[];return(cycles||[6,5,4,3]).map(c=>({c,t:m2t(w-fall-c*CYC),sleep:c*CYC}))}
function wakeTimes(bedM,fall,cycles){return(cycles||[1,2,3,4,5,6]).map(c=>({c,t:m2t(bedM+fall+c*CYC),sleep:c*CYC}))}
const bedNorm=t=>{const m=t2m(t);return m<720?m+1440:m};/* tushdan keyingi vaqt shkalasi: 23:00=1380, 01:00=1500 */
const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const sd=a=>{if(a.length<2)return 0;const m=mean(a);return Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/a.length)};
const consTxt=s=>s<=30?['Juda barqaror','ok']:s<=45?['Barqaror','ok']:s<=75?['O‘rtacha','warn']:['Notekis','bad'];
function inPeriod(log,n,ref){const from=ds(addD(pd(ref),-(n-1)));return log.filter(e=>e.d>=from&&e.d<=ref)}
function stats(log,n,goal,ref){const E=inPeriod(log,n,ref);const D=E.map(e=>durMin(e.bed,e.wake)),Q=E.map(e=>+e.q||0).filter(Boolean),B=E.map(e=>bedNorm(e.bed)),W=E.map(e=>t2m(e.wake));
 const debt=E.reduce((a,e)=>a+goal*60-durMin(e.bed,e.wake),0);
 const rank=E.slice().sort((a,b)=>(b.q-a.q)||(durMin(b.bed,b.wake)-durMin(a.bed,a.wake)));
 const tags={};E.forEach(e=>(e.tags||[]).forEach(t=>tags[t]=1));
 const eff=Object.keys(tags).map(t=>{const w=E.filter(e=>(e.tags||[]).includes(t)),o=E.filter(e=>!(e.tags||[]).includes(t));return{t,n:w.length,q:mean(w.map(e=>+e.q)),q0:mean(o.map(e=>+e.q)),d:mean(w.map(e=>durMin(e.bed,e.wake))),d0:mean(o.map(e=>durMin(e.bed,e.wake)))}}).sort((a,b)=>b.n-a.n);
 return{n:E.length,avg:mean(D),q:mean(Q),sd:sd(B),bed:B.length?m2t(mean(B)):null,wake:W.length?m2t(mean(W)):null,debt,best:rank[0]||null,worst:rank.length>1?rank[rank.length-1]:null,eff,under:D.filter(d=>d<goal*60-30).length}}
const ageRow=a=>AGE.find(r=>a>=r[0]&&a<r[1])||null;

/* ---------- ma’lumot ---------- */
function base(){return{v:1,log:[],goal:8,fall:14,rem:{on:false,t:'22:30'},noise:{type:'yomgir',vol:40,tm:30},ui:{tab:'calc',wake:'07:00',per:7,age:'',other:''}}}
function seed(){const st=base(),t=pd(today());let s=11;const R=()=>(s=(s*9301+49297)%233280)/233280;
 for(let i=20;i>=0;i--){const d=addD(t,-i),we=[0,6].includes(d.getDay());const bed=(we?1410:1365)+Math.round((R()-.4)*80),wake=(we?495:420)+Math.round((R()-.5)*40);
  const tags=TAGS.filter((x,k)=>k<4&&R()<.22);const dur=((wake-bed)%1440+1440)%1440;let q=Math.round(2.4+(dur-360)/60*.9+(R()-.5)*1.2-(tags.includes('kofe')?.8:0)-(tags.includes('ekran')?.6:0)+(tags.includes('sport')?.5:0));q=Math.max(1,Math.min(5,q));
  st.log.push({id:uid(),d:ds(d),bed:m2t(bed),wake:m2t(wake),q,tags,note:i==3?'Kech qoldim, film ko‘rdim':''})}
 return st}
function fix(st){const b=base();if(!Array.isArray(st.log))st.log=[];st.rem=Object.assign(b.rem,st.rem||{});st.noise=Object.assign(b.noise,st.noise||{});st.ui=Object.assign(b.ui,st.ui||{});
 st.goal=Math.max(4,Math.min(12,+st.goal||8));st.fall=Math.max(0,Math.min(90,st.fall==null?14:+st.fall||0));st.log=st.log.filter(e=>e&&t2m(e.bed)!=null&&t2m(e.wake)!=null&&e.d);st.log.sort((a,b)=>a.d.localeCompare(b.d));return st}
function load(){const s=S.get(K,null);if(s&&s.v==1)return fix(s);const n=seed();S.set(K,n);return n}

/* ---------- holat ---------- */
let st,el,clockT=null,remFired='',edId=null;
const save=()=>S.set(K,st);
const nowM=()=>{const n=new Date();return n.getHours()*60+n.getMinutes()};

/* ---------- shovqin generatori (WebAudio) ---------- */
let ac=null,nz=null;/* {src,lfo,master,end,tick} */
function noiseBuf(ctx,type){const sr=ctx.sampleRate,len=sr*4,b=ctx.createBuffer(2,len,sr);
 for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0,last=0;
  for(let i=0;i<len;i++){const w=Math.random()*2-1;
   if(type=='oq')d[i]=w*.5;
   else if(type=='jigar'||type=='tolqin'){last=(last+.02*w)/1.02;d[i]=last*3.5}
   else{b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898;d[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.11;b6=w*.115926}}
  /* halqa chegarasida chirsillamasligi uchun qisqa yumshatish */
  const f=Math.min(2000,len/4);for(let i=0;i<f;i++){const k=i/f;d[i]*=k;d[len-1-i]*=k}}
 return b}
const volG=v=>Math.pow(v/100,2)*.9;
function noiseStart(){try{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C){toast('Brauzer ovoz yaratishni qo‘llamaydi');return}ac=new C()}if(ac.state=='suspended')ac.resume()}catch(e){toast('Ovozni ishga tushirib bo‘lmadi');return}
 noiseStop(true);const n=st.noise,type=n.type;const src=ac.createBufferSource();src.buffer=noiseBuf(ac,type);src.loop=true;
 const master=ac.createGain();master.gain.setValueAtTime(.0001,ac.currentTime);master.gain.exponentialRampToValueAtTime(Math.max(.0002,volG(n.vol)),ac.currentTime+1.5);
 let node=src,lfo=null;
 if(type=='yomgir'){const hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=400;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=6500;node.connect(hp);hp.connect(lp);node=lp}
 if(type=='tolqin'){const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;const mod=ac.createGain();mod.gain.value=.55;lfo=ac.createOscillator();lfo.frequency.value=.09;const dep=ac.createGain();dep.gain.value=.45;lfo.connect(dep);dep.connect(mod.gain);node.connect(lp);lp.connect(mod);node=mod;lfo.start()}
 node.connect(master);master.connect(ac.destination);src.start();
 nz={src,lfo,master,end:n.tm>0?Date.now()+n.tm*6e4:0,fading:false,tick:setInterval(noiseTick,1000)};noiseUI()}
function noiseStop(quiet){if(!nz)return;clearInterval(nz.tick);try{nz.src.stop()}catch(e){}try{nz.lfo&&nz.lfo.stop()}catch(e){}try{nz.master.disconnect()}catch(e){}nz=null;if(!quiet)noiseUI()}
function noiseTick(){if(!nz)return;if(nz.end){const left=nz.end-Date.now();
 if(left<=15000&&!nz.fading&&ac){nz.fading=true;try{nz.master.gain.cancelScheduledValues(ac.currentTime);nz.master.gain.setValueAtTime(Math.max(.0002,volG(st.noise.vol)),ac.currentTime);nz.master.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+Math.max(1,left/1000))}catch(e){}}
 if(left<=0){noiseStop();toast('Shovqin taymeri tugadi');return}}noiseUI()}
function noiseUI(){const b=$('uq-np'),s=$('uq-ns');if(!b)return;b.textContent=nz?'To‘xtatish':'Boshlash';b.classList.toggle('ghost',!!nz);b.setAttribute('aria-pressed',!!nz);
 s.textContent=nz?(nz.end?'O‘chishiga '+mmss((nz.end-Date.now())/1000)+' qoldi':'Taymersiz ijro etilmoqda'):'To‘xtatilgan'}
const mmss=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+pad(s%60)};

const CSS=`<style>
#uyqu .uq-ban{border-radius:12px;padding:12px 16px;margin-bottom:14px;background:color-mix(in srgb,var(--info) 15%,transparent);display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between}
#uyqu .uq-ban b{color:var(--info)}
#uyqu .uq-res{list-style:none;padding:0;margin:10px 0 0;display:flex;flex-direction:column;gap:6px}
#uyqu .uq-res li{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 12px;align-items:center;padding:8px 12px;border-radius:10px;background:var(--soft)}
#uyqu .uq-res li.rec{background:var(--accs);outline:1px solid color-mix(in srgb,var(--acc) 35%,transparent)}
#uyqu .uq-res .t{font:700 26px/1.1 'Geist Mono',ui-monospace,monospace;font-variant-numeric:tabular-nums}
#uyqu .uq-res small{color:var(--mut);font-size:13px}
#uyqu .uq-now{font:600 clamp(28px,5vw,40px)/1 'Geist Mono',ui-monospace,monospace;font-variant-numeric:tabular-nums}
#uyqu .uq-q{display:flex;gap:4px;flex-wrap:wrap}
#uyqu .uq-q label{position:relative;display:flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;border-radius:10px;background:var(--soft);cursor:pointer;font-weight:600;padding:0 8px}
#uyqu .uq-q input{position:absolute;opacity:0;width:1px;height:1px}
#uyqu .uq-q input:checked+span{color:var(--acc2)}
#uyqu .uq-q label:has(input:checked){background:var(--ink);color:var(--bg)}
#uyqu .uq-q label:has(input:focus-visible){outline:3px solid var(--acc);outline-offset:2px}
#uyqu .uq-e{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;padding:10px 4px;border-bottom:1px solid var(--line);align-items:center}
#uyqu .uq-e b{font-variant-numeric:tabular-nums}
#uyqu .uq-e small{color:var(--mut);font-size:13px}
#uyqu .uq-qd{display:inline-flex;gap:2px;vertical-align:middle}
#uyqu .uq-qd i{width:8px;height:8px;border-radius:50%;background:var(--line)}
#uyqu .uq-qd i.on{background:var(--acc)}
#uyqu .uq-st{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin:12px 0}
#uyqu .uq-ch{position:relative;display:flex;align-items:flex-end;gap:6px;height:180px;padding:0 2px;border-bottom:1px solid var(--line);margin-top:8px}
#uyqu .uq-ch>div{flex:1 1 0;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:3px;font-size:11px;color:var(--mut);min-width:0}
#uyqu .uq-ch i{display:block;width:80%;max-width:40px;border-radius:5px 5px 0 0;background:var(--acc);min-height:2px}
#uyqu .uq-ch i.lo{background:var(--warn)}#uyqu .uq-ch i.no{background:var(--soft2)}
#uyqu .uq-gl{position:absolute;left:0;right:0;border-top:2px dashed var(--ok);pointer-events:none}
#uyqu .uq-gl span{position:absolute;right:0;top:-18px;font-size:11px;color:var(--ok);background:var(--card);padding:0 4px}
#uyqu .uq-xl{display:flex;gap:6px;padding:4px 2px 0}#uyqu .uq-xl span{flex:1 1 0;text-align:center;font-size:11px;color:var(--mut);min-width:0;overflow:hidden}
#uyqu tr.me td{background:var(--accs);font-weight:600}
#uyqu .uq-nz{display:grid;gap:14px}
@media(max-width:520px){#uyqu .uq-res .t{font-size:22px}#uyqu .uq-ch{gap:3px}#uyqu .uq-xl{gap:3px}}
</style>`;

function init(sec){el=sec;st=load();
 el.innerHTML=CSS+`<div class="head"><div><h2>Uyqu</h2><p class="sub">Uyqu sikllari hisoblagichi, uyqu jurnali, statistika va tinchlantiruvchi shovqin.</p></div></div>
 <div id="uq-ban"></div>
 <div class="seg" id="uq-tabs" role="tablist" aria-label="Bo‘limlar" style="margin-bottom:14px">${[['calc','Hisoblagich'],['log','Jurnal'],['stat','Statistika'],['shov','Shovqin'],['mas','Tavsiyalar']].map(([k,l])=>`<button type="button" role="tab" data-tab="${k}">${l}</button>`).join('')}</div>
 <div id="uq-body"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('change',onChange);el.addEventListener('input',onInput);
 el.addEventListener('submit',e=>{if(e.target.id=='uq-f'){e.preventDefault();saveEntry()}});
 render()}
function render(){if(!el)return;$$('#uq-tabs button').forEach(b=>{const on=b.dataset.tab==st.ui.tab;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});rBan();rBody()}
function rBody(){$('uq-body').innerHTML=({calc:vCalc,log:vLog,stat:vStat,shov:vNoise,mas:vMas}[st.ui.tab]||vCalc)();if(st.ui.tab=='shov')noiseUI()}
function rBan(){const b=$('uq-ban');if(!b)return;const r=st.rem;if(!r.on){b.innerHTML='';return}const t=t2m(r.t),n=nowM();let diff=((n-t)%1440+1440)%1440;if(diff>720)diff-=1440;/* −: hali, +: o‘tdi */
 if(diff>=-30&&diff<=120){b.innerHTML=`<div class="uq-ban" role="status"><span>${diff<0?`<b>Uxlash vaqti yaqinlashmoqda</b> — ${r.t} gacha ${fmtDur(-diff)} qoldi.`:`<b>Uxlash vaqti keldi</b> (${r.t}). Ekranni o‘chirib, dam oling — ertaga ${m2t(t+st.fall+5*CYC)} yoki ${m2t(t+st.fall+6*CYC)} da tetik turasiz.`}</span><button type="button" class="ghost sm" data-a="shov">Shovqin yoqish</button></div>`;
  const k=today()+r.t;if(diff>=0&&remFired!=k){remFired=k;toast('Uxlash vaqti keldi: '+r.t,{ms:6000})}}else b.innerHTML=''}

function bedList(){const B=bedtimes(st.ui.wake,st.fall);return B.map(x=>`<li class="${x.c>=5?'rec':''}"><span class="t">${x.t}</span><span><b>${x.c} sikl</b><br><small>${fmtDur(x.sleep)} uyqu${x.c>=5?' · tavsiya':x.c==3?' · juda kam':''}</small></span><button type="button" class="ghost sm" data-a="setrem" data-t="${x.t}" aria-label="${x.t} ni eslatma qilib qo‘yish">Eslatma</button></li>`).join('')}
function wakeList(){const ot=t2m(st.ui.other),W=wakeTimes(ot!=null?ot:nowM(),st.fall);return W.slice().reverse().map(x=>`<li class="${x.c>=4&&x.c<=6?'rec':''}"><span class="t">${x.t}</span><span><b>${x.c} sikl</b><br><small>${fmtDur(x.sleep)} uyqu${x.c>=5?' · tavsiya':''}</small></span><span></span></li>`).join('')}
function rCalc(){const a=$('uq-bl'),b=$('uq-wl'),c=$('uq-clk'),f=$('uq-fn');if(a)a.innerHTML=bedList();if(b)b.innerHTML=wakeList();if(c)c.textContent=m2t(nowM());if(f)f.textContent=st.fall}
function vCalc(){const u=st.ui,f=st.fall;
 return`<div class="grid g2"><div class="box"><h3 style="margin-top:0">Qachon yotsam bo‘ladi?</h3><label class="f">Turish vaqti<input type="time" id="uq-wk" value="${u.wake}"></label>
 <ul class="uq-res" id="uq-bl" aria-live="polite">${bedList()}</ul>
 <p class="muted small">Yotgandan keyin uxlab qolish uchun <span id="uq-fn">${f}</span> daqiqa qo‘shilgan. Sikl (~90 daqiqa) oxirida uyg‘onish yengilroq bo‘ladi.</p></div>
 <div class="box"><h3 style="margin-top:0">Hozir yotsam qachon turaman?</h3><div class="row between"><span class="uq-now" id="uq-clk">${m2t(nowM())}</span><button type="button" class="ghost sm" data-a="now">Hozirgi vaqt</button></div>
 <label class="f" style="margin-top:8px">Yoki boshqa vaqtda yotsam<input type="time" id="uq-ot" value="${esc(u.other)}"></label>
 <ul class="uq-res" id="uq-wl" aria-live="polite">${wakeList()}</ul></div></div>
 <div class="grid g2" style="margin-top:14px"><div class="box"><label class="f">Uxlab qolish uchun ketadigan vaqt: <b id="uq-fv">${f} daqiqa</b><input type="range" id="uq-fall" min="0" max="60" step="1" value="${f}" aria-label="Uxlab qolish vaqti, daqiqa"></label><p class="muted small" style="margin:0">O‘rtacha odam 10–20 daqiqada uxlab qoladi.</p></div>
 <div class="box stack"><b>“Uxlash vaqti” eslatmasi</b><div class="row"><label class="ck"><input type="checkbox" id="uq-ron" ${st.rem.on?'checked':''}> Yoqish</label><input type="time" id="uq-rt" value="${st.rem.t}" aria-label="Eslatma vaqti" style="flex:0 1 150px"></div><p class="muted small" style="margin:0">Banner va xabar faqat shu sahifa ochiq turganda ko‘rinadi.</p></div></div>`}
function qDots(q){return`<span class="uq-qd" aria-label="Sifat ${q}/5">${[1,2,3,4,5].map(i=>`<i class="${i<=q?'on':''}"></i>`).join('')}</span>`}
function vLog(){const e=edId?st.log.find(x=>x.id==edId):null,last=st.log[st.log.length-1];const v=e||{d:today(),bed:last?last.bed:'23:00',wake:last?last.wake:'07:00',q:4,tags:[],note:''};
 const L=st.log.slice().reverse().slice(0,st.ui.more?400:30);
 return`<form class="box stack" id="uq-f" autocomplete="off"><b>${e?'Yozuvni tahrirlash':'Kechagi uyquni yozish'}</b>
 <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(120px,1fr))"><label class="f">Uyg‘ongan sana<input type="date" id="uq-d" value="${v.d}" max="${today()}"></label><label class="f">Yotgan vaqt<input type="time" id="uq-b" value="${v.bed}" required></label><label class="f">Turgan vaqt<input type="time" id="uq-w" value="${v.wake}" required></label><div class="stat"><small>Davomiyligi</small><b id="uq-dur">${fmtDur(durMin(v.bed,v.wake))}</b></div></div>
 <div><span class="muted small" id="uq-ql">Sifat</span><div class="uq-q" role="radiogroup" aria-labelledby="uq-ql">${[1,2,3,4,5].map(i=>`<label title="${QL[i]}"><input type="radio" name="uq-q" value="${i}" ${v.q==i?'checked':''} aria-label="${i} — ${QL[i]}"><span>${i}</span></label>`).join('')}<span class="muted small" style="align-self:center" id="uq-qt">${QL[v.q]||''}</span></div></div>
 <div class="chips" role="group" aria-label="Teglar">${TAGS.map(t=>`<label class="chip"><input type="checkbox" data-tag="${t}" ${(v.tags||[]).includes(t)?'checked':''}> ${t}</label>`).join('')}</div>
 <input id="uq-n" placeholder="Izoh (ixtiyoriy)" value="${esc(v.note||'')}" aria-label="Izoh">
 <div class="row"><button type="submit">${e?'Saqlash':'Yozish'}</button>${e?'<button type="button" class="ghost" data-a="cancel">Bekor qilish</button>':''}</div></form>
 <h3>Yozuvlar <span class="muted small">${st.log.length} ta</span></h3>
 ${L.length?L.map(x=>{const dm=durMin(x.bed,x.wake);return`<div class="uq-e"><div><b>${fdate(pd(x.d))}</b> <small>${HK[pd(x.d).getDay()].toLowerCase()}</small><br><span class="mono">${x.bed} → ${x.wake}</span> · <b class="${dm<st.goal*60-30?'warn':''}">${fmtDur(dm)}</b> ${qDots(x.q)}${x.tags&&x.tags.length?' <small>'+x.tags.map(esc).join(', ')+'</small>':''}${x.note?`<br><small>${esc(x.note)}</small>`:''}</div>
 <div class="row tight"><button type="button" class="ghost sm" data-a="ed" data-id="${x.id}">Tahrirlash</button><button type="button" class="x" data-a="del" data-id="${x.id}" aria-label="O‘chirish">×</button></div></div>`}).join('')+(st.log.length>30&&!st.ui.more?'<div class="row" style="margin-top:10px"><button type="button" class="ghost sm" data-a="more">Hammasini ko‘rsatish</button></div>':''):'<div class="empty">Hali yozuv yo‘q.</div>'}`}
function vStat(){const u=st.ui,g=st.goal,ref=today(),s=stats(st.log,u.per,g,ref),s7=stats(st.log,7,g,ref),ct=consTxt(s.sd);
 const days=[];for(let i=u.per-1;i>=0;i--)days.push(ds(addD(pd(ref),-i)));const byD={};st.log.forEach(e=>byD[e.d]=e);
 const mx=Math.max(g*60+120,...days.map(d=>byD[d]?durMin(byD[d].bed,byD[d].wake):0));
 const bars=days.map(d=>{const e=byD[d],m=e?durMin(e.bed,e.wake):0;return`<div title="${fshort(pd(d))}: ${e?fmtDur(m):'yozuv yo‘q'}">${e&&u.per<=14?`<span>${hm(m)}</span>`:''}<i class="${!e?'no':m<g*60-30?'lo':''}" style="height:${e?m/mx*100:2}%"></i></div>`}).join('');
 const xl=days.map(d=>`<span>${u.per<=7?HKs[pd(d).getDay()]:pd(d).getDate()}</span>`).join('');
 return`<div class="row between"><div class="seg" role="group" aria-label="Davr">${[7,14,30].map(n=>`<button type="button" data-a="per" data-n="${n}" class="${u.per==n?'on':''}">${n} kun</button>`).join('')}</div>
 <label class="row tight small">Maqsad, soat <input type="number" id="uq-goal" min="4" max="12" step="0.5" value="${g}" style="width:90px" aria-label="Uyqu maqsadi, soat"></label></div>
 ${s.n?`<div class="uq-st"><div class="stat hi"><small>O‘rtacha uyqu</small><b>${fmtDur(s.avg)}</b><small>maqsad ${num(g)} soat</small></div>
 <div class="stat"><small>O‘rtacha sifat</small><b>${num(s.q,1)} / 5</b><small>${QL[Math.round(s.q)]||''}</small></div>
 <div class="stat"><small>Barqarorlik</small><b class="${ct[1]}">${ct[0]}</b><small>yotish vaqti ±${Math.round(s.sd)} daq</small></div>
 <div class="stat"><small>7 kunlik uyqu qarzi</small><b class="${s7.debt>60?'bad':s7.debt>0?'warn':'ok'}">${s7.debt>0?fmtDur(s7.debt):'yo‘q'}</b><small>${s7.debt<0?'ortiqcha '+fmtDur(-s7.debt):s7.n+' ta yozuv bo‘yicha'}</small></div>
 <div class="stat"><small>O‘rtacha yotish</small><b>${s.bed}</b><small>turish ${s.wake}</small></div>
 <div class="stat"><small>Kam uxlagan kunlar</small><b>${s.under}</b><small>${s.n} kundan</small></div></div>
 <h3>Uyqu davomiyligi</h3><div class="uq-ch" role="img" aria-label="So‘nggi ${u.per} kunlik uyqu davomiyligi">${bars}<div class="uq-gl" style="bottom:${g*60/mx*100}%"><span>${num(g)} soat</span></div></div><div class="uq-xl" aria-hidden="true">${xl}</div>
 <div class="grid g2" style="margin-top:16px">${s.best?`<div class="card"><small class="muted">Eng yaxshi kun</small><br><b>${fdate(pd(s.best.d),true)}</b><br>${s.best.bed} → ${s.best.wake} · ${fmtDur(durMin(s.best.bed,s.best.wake))} ${qDots(s.best.q)}</div>`:''}
 ${s.worst?`<div class="card"><small class="muted">Eng yomon kun</small><br><b>${fdate(pd(s.worst.d),true)}</b><br>${s.worst.bed} → ${s.worst.wake} · ${fmtDur(durMin(s.worst.bed,s.worst.wake))} ${qDots(s.worst.q)}${s.worst.tags&&s.worst.tags.length?'<br><small class="muted">'+s.worst.tags.map(esc).join(', ')+'</small>':''}</div>`:''}</div>
 ${s.eff.length?`<h3>Teglar ta’siri</h3><div class="scroll"><table><tr><th>Teg</th><th class="n">Kunlar</th><th class="n">Sifat (teg bilan)</th><th class="n">Sifat (tegsiz)</th><th class="n">Uyqu</th></tr>${s.eff.map(x=>`<tr><td>${esc(x.t)}</td><td class="n">${x.n}</td><td class="n ${x.q0!=null&&x.q<x.q0-.3?'bad':x.q0!=null&&x.q>x.q0+.3?'ok':''}">${num(x.q,1)}</td><td class="n">${x.q0==null?'—':num(x.q0,1)}</td><td class="n">${fmtDur(x.d)}</td></tr>`).join('')}</table></div>`:''}`:'<div class="empty" style="margin-top:12px">Bu davrda yozuv yo‘q. “Jurnal” bo‘limida uyquni yozing.</div>'}`}
function vNoise(){const n=st.noise;return`<div class="box uq-nz"><p class="muted small" style="margin:0">Yumshoq shovqin tashqi tovushlarni bosib, tezroq uxlab qolishga yordam beradi. Ovozni past qiling; shovqin boshqa bo‘limga o‘tganda to‘xtaydi.</p>
 <div class="seg" role="group" aria-label="Shovqin turi">${Object.entries(NOISE).map(([k,v])=>`<button type="button" data-a="nt" data-k="${k}" class="${n.type==k?'on':''}" aria-pressed="${n.type==k}">${v}</button>`).join('')}</div>
 <label class="f">Ovoz balandligi: <b id="uq-vv">${n.vol}%</b><input type="range" id="uq-vol" min="0" max="100" value="${n.vol}" aria-label="Ovoz balandligi"></label>
 <label class="f">Uyqu taymeri<select id="uq-tm">${[[0,'Taymersiz'],[10,'10 daqiqa'],[15,'15 daqiqa'],[30,'30 daqiqa'],[45,'45 daqiqa'],[60,'1 soat'],[90,'1,5 soat'],[120,'2 soat']].map(([v,l])=>`<option value="${v}"${n.tm==v?' selected':''}>${l}</option>`).join('')}</select></label>
 <div class="row"><button type="button" id="uq-np" data-a="play" style="min-width:140px">Boshlash</button><span class="muted" id="uq-ns" aria-live="polite"></span></div>
 <p class="muted small" style="margin:0">Taymer tugashidan 15 soniya oldin ovoz asta-sekin pasayadi.</p></div>`}
function vMas(){const a=pnum(st.ui.age),row=a>=0?ageRow(a):null;
 return`<label class="f" style="max-width:260px">Yoshingiz<input type="number" id="uq-age" min="0" max="120" step="1" value="${esc(st.ui.age)}" inputmode="numeric" placeholder="masalan, 30"></label>
 ${row?`<p>Sizning yoshingiz uchun tavsiya: <b>${row[3]}–${row[4]} soat</b>. <button type="button" class="link" data-a="goal" data-v="${(row[3]+row[4])/2}">Maqsad sifatida ${num((row[3]+row[4])/2)} soat qo‘yish</button></p>`:''}
 <div class="scroll"><table><tr><th>Yosh guruhi</th><th class="n">Tavsiya etilgan uyqu</th></tr>${AGE.map(r=>`<tr class="${row==r?'me':''}"><td>${r[2]}</td><td class="n">${r[3]}–${r[4]} soat</td></tr>`).join('')}</table></div>
 <p class="muted small">Manba: AQSh Milliy Uyqu Jamg‘armasining umumiy tavsiyalari. Uyqu bilan bog‘liq jiddiy muammolarda shifokorga murojaat qiling.</p>
 <h3>Yaxshi uyqu uchun maslahatlar</h3><ul class="small"><li>Har kuni bir vaqtda yoting va turing — dam olish kunlari ham.</li><li>Yotishdan 6 soat oldin kofe va kuchli choy ichmang.</li><li>Yotishdan 1 soat oldin telefon va kompyuter ekranidan uzoqlashing.</li><li>Xona salqin (18–20 °C), qorong‘i va tinch bo‘lsin.</li><li>Kechki ovqatni yotishdan 2–3 soat oldin yeng.</li><li>Kunduzgi uyqu 20–30 daqiqadan oshmasin.</li><li>Jismoniy faollik uyquni yaxshilaydi, lekin yotishdan oldin og‘ir mashq qilmang.</li></ul>`}

/* ---------- hodisalar ---------- */
function formVals(){const tags=$$('#uq-f [data-tag]:checked').map(c=>c.dataset.tag),q=(el.querySelector('input[name=uq-q]:checked')||{}).value;return{d:$('uq-d').value,bed:$('uq-b').value,wake:$('uq-w').value,q:+q||3,tags,note:$('uq-n').value.trim()}}
function saveEntry(){const v=formVals();if(!v.d||t2m(v.bed)==null||t2m(v.wake)==null){toast('Sana va vaqtlarni to‘liq kiriting');return}
 if(v.d>today()){toast('Kelajak sanasini yozib bo‘lmaydi');return}const dm=durMin(v.bed,v.wake);if(dm<30){toast('Uyqu juda qisqa — vaqtlarni tekshiring');return}
 if(edId){Object.assign(st.log.find(x=>x.id==edId)||{},v);edId=null;toast('Saqlandi')}
 else{const ex=st.log.find(x=>x.d==v.d);if(ex){Object.assign(ex,v);toast('Shu kungi yozuv yangilandi')}else{st.log.push(Object.assign({id:uid()},v));toast(`Yozildi: ${fmtDur(dm)}`)}}
 st.log.sort((a,b)=>a.d.localeCompare(b.d));save();rBody()}
async function onClick(e){const u=st.ui;const tb=e.target.closest('#uq-tabs [data-tab]');if(tb){u.tab=tb.dataset.tab;edId=null;save();render();return}
 const b=e.target.closest('[data-a]');if(!b||b.tagName=='INPUT')return;const a=b.dataset.a;
 if(a=='setrem'){st.rem={on:true,t:b.dataset.t};save();rBan();rBody();toast(`Eslatma ${b.dataset.t} ga qo‘yildi`);return}
 if(a=='now'){u.other='';const o=$('uq-ot');if(o)o.value='';rCalc();return}
 if(a=='shov'){u.tab='shov';save();render();if(!nz)noiseStart();return}
 if(a=='ed'){edId=b.dataset.id;rBody();el.scrollIntoView({block:'start'});return}
 if(a=='cancel'){edId=null;rBody();return}
 if(a=='more'){u.more=true;rBody();return}
 if(a=='del'){const x=st.log.find(y=>y.id==b.dataset.id);if(!x)return;const i=st.log.indexOf(x);st.log.splice(i,1);save();rBody();toast('O‘chirildi',{undo:()=>{st.log.splice(i,0,x);save();rBody()}});return}
 if(a=='per'){u.per=+b.dataset.n;save();rBody();return}
 if(a=='nt'){st.noise.type=b.dataset.k;save();const was=!!nz;rBody();if(was)noiseStart();return}
 if(a=='play'){nz?noiseStop():noiseStart();return}
 if(a=='goal'){st.goal=+b.dataset.v;save();toast(`Maqsad: ${num(st.goal)} soat`);return}}
function onChange(e){const T=e.target,u=st.ui;
 if(T.id=='uq-wk'&&t2m(T.value)!=null){u.wake=T.value;save();rCalc()}
 else if(T.id=='uq-ot'){u.other=T.value;rCalc()}
 else if(T.id=='uq-ron'){st.rem.on=T.checked;save();rBan()}
 else if(T.id=='uq-rt'&&t2m(T.value)!=null){st.rem.t=T.value;save();rBan()}
 else if(T.id=='uq-goal'){const g=pnum(T.value);if(g>=4&&g<=12){st.goal=g;save();rBody()}else toast('Maqsad 4–12 soat oralig‘ida bo‘lsin')}
 else if(T.id=='uq-tm'){st.noise.tm=+T.value;save();if(nz){nz.end=st.noise.tm>0?Date.now()+st.noise.tm*6e4:0;nz.fading=false;try{nz.master.gain.cancelScheduledValues(ac.currentTime);nz.master.gain.setValueAtTime(volG(st.noise.vol)||.0001,ac.currentTime)}catch(_){}noiseUI()}}
 else if(T.id=='uq-fall'||T.id=='uq-vol'){save()}
 else if(T.name=='uq-q'){const q=$('uq-qt');if(q)q.textContent=QL[+T.value]}}
function onInput(e){const T=e.target;
 if(T.id=='uq-fall'){st.fall=+T.value;$('uq-fv').textContent=T.value+' daqiqa';laterCalc()}
 else if(T.id=='uq-vol'){st.noise.vol=+T.value;$('uq-vv').textContent=T.value+'%';if(nz&&ac&&!nz.fading)try{nz.master.gain.cancelScheduledValues(ac.currentTime);nz.master.gain.setTargetAtTime(Math.max(.0002,volG(st.noise.vol)),ac.currentTime,.05)}catch(_){}}
 else if(T.id=='uq-b'||T.id=='uq-w'){const d=$('uq-dur');if(d)d.textContent=fmtDur(durMin($('uq-b').value,$('uq-w').value))}
 else if(T.id=='uq-age'){st.ui.age=T.value;save();laterMas()}}
const laterCalc=debounce(()=>{save();rCalc()},60);
const laterMas=debounce(()=>{const p=document.activeElement&&document.activeElement.id=='uq-age';rBody();if(p){const i=$('uq-age');i.focus();const n=i.value.length;try{i.setSelectionRange(n,n)}catch(_){}}},300);
function tickClock(){const c=$('uq-clk');if(c&&c.textContent!=m2t(nowM()))rCalc();rBan()}

FI.app('uyqu',{
 init(sec){init(sec)},
 onShow(){if(!el)return;st=load();render();clearInterval(clockT);clockT=setInterval(tickClock,30000)},
 /* boshqa bo‘limga o‘tilganda: shovqin to‘xtaydi, soat/eslatma takti to‘xtaydi */
 onHide(){clearInterval(clockT);clockT=null;noiseStop(true)},
 summary(){const s=load(),e=s.log[s.log.length-1];
  if(e&&dayDiff(pd(e.d),pd(today()))<=1)return{value:fmtDur(durMin(e.bed,e.wake)),label:`${e.d==today()?'kechagi uyqu':'oldingi kecha'} · sifat ${e.q}/5`};
  const b=bedtimes(s.ui.wake,s.fall,[5])[0];return{value:b?b.t:'—',label:`${s.ui.wake} da turish uchun yotish vaqti`}},
 _t:{t2m,m2t,durMin,fmtDur,bedtimes,wakeTimes,bedNorm,stats,consTxt,ageRow,seed,fix,sd}
});
})();
