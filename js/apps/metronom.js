/* ====== Metronom va tyuner ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,num,pnum,uid,HKs,fshort,debounce,toast,modal,confirmBox,promptBox}=FI;
const K='metronom';
const BMIN=20,BMAX=300;
const clampB=b=>Math.max(BMIN,Math.min(BMAX,Math.round(b)));

/* ---------- sof funksiyalar: metronom ---------- */
const TEMPI=[[20,'Grave','juda sekin, salobatli'],[40,'Largo','keng, juda sekin'],[60,'Larghetto','biroz keng'],[66,'Adagio','sekin, osoyishta'],[76,'Andante','sokin qadam bilan'],[108,'Moderato','o‘rtacha'],[120,'Allegro','tez, quvnoq'],[156,'Vivace','jonli, shiddatli'],[176,'Presto','juda tez'],[200,'Prestissimo','imkon qadar tez']];
function tempoName(b){let r=TEMPI[0];for(const t of TEMPI)if(b>=t[0])r=t;return{it:r[1],uz:r[2],min:r[0]}}
/* tap: vaqtlar (ms) → BPM (oxirgi 8 ta oraliq o‘rtachasi) */
function tapBpm(times){if(!times||times.length<2)return null;const t=times.slice(-9);const iv=[];for(let i=1;i<t.length;i++)iv.push(t[i]-t[i-1]);const avg=iv.reduce((a,b)=>a+b,0)/iv.length;return avg>0?clampB(60000/avg):null}
const SIGS=['2/4','3/4','4/4','5/4','6/8','7/8','12/8'];
function defAcc(n,d){if(d==8&&n%3==0&&n>3)return Array.from({length:n},(_,i)=>i%3==0?2:1);
 if(n==7)return[2,1,2,1,2,1,1];if(n==5)return[2,1,1,2,1];return Array.from({length:n},(_,i)=>i==0?2:1)}
/* tezlik mashqi: har `every` taktda `step` BPM qo‘shiladi, `max` dan oshmaydi */
function trainerBpm(base,tr,bars){if(!tr||!tr.on)return base;const v=base+(+tr.step||0)*Math.floor(bars/Math.max(1,+tr.every||1));return clampB(tr.step>=0?Math.min(v,Math.max(base,tr.max||BMAX)):Math.max(v,Math.min(base,tr.max||BMIN)))}
/* ovozsiz takt mashqi: play ta takt chalinadi, mute ta takt jim */
const gapMuted=(gap,bar)=>!!(gap&&gap.on&&gap.mute>0&&bar%((+gap.play||1)+(+gap.mute))>=(+gap.play||1));
/* bitta zarbni hisoblash va holatni oldinga surish. cfg:{bpm,n,sub,acc}, s:{tick,bar,next} */
function stepTick(cfg,s){const sub=Math.max(1,cfg.sub|0),n=Math.max(1,cfg.n|0);if(s.tick>=n*sub)s.tick=0;
 const beat=Math.floor(s.tick/sub),sb=s.tick%sub,a=cfg.acc[beat]==null?1:cfg.acc[beat];
 const lvl=a==0?0:sb==0?(a==2?(beat==0?3:2):1):-1;/* 3 — birinchi kuchli, 2 — kuchli, 1 — oddiy, -1 — bo‘linish, 0 — jim */
 const note={t:s.next,beat,sub:sb,bar:s.bar,lvl};s.next+=60/cfg.bpm/sub;s.tick++;if(s.tick>=n*sub){s.tick=0;s.bar++}return note}
function planTicks(cfg,s,until){const out=[];let g=0;while(s.next<until&&g++<5000)out.push(stepTick(cfg,s));return out}

/* ---------- sof funksiyalar: tyuner ---------- */
const NM=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const SOL=['Do','Do♯','Re','Re♯','Mi','Fa','Fa♯','Sol','Sol♯','La','La♯','Si'];
const midiF=(m,a4)=>(a4||440)*Math.pow(2,(m-69)/12);
const cents=(f,ref)=>1200*Math.log2(f/ref);
function noteInfo(f,a4){a4=a4||440;const m=69+12*Math.log2(f/a4),n=Math.round(m);return{midi:n,i:((n%12)+12)%12,oct:Math.floor(n/12)-1,cents:(m-n)*100,target:midiF(n,a4)}}
function parseNote(s){const m=String(s||'').trim().match(/^([A-Ga-g])\s*(#|♯|b|♭)?\s*(-?\d)$/);if(!m)return null;const base={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1].toUpperCase()];const acc=m[2]=='#'||m[2]=='♯'?1:m[2]?-1:0;return(+m[3]+1)*12+base+acc}
const noteName=(midi,sol)=>(sol?SOL:NM)[((midi%12)+12)%12]+(Math.floor(midi/12)-1);
/* YIN usulida asosiy chastotani topish */
function yin(buf,sr,o){o=o||{};const N=buf.length,thr=o.thr||0.12;let rms=0;for(let i=0;i<N;i++)rms+=buf[i]*buf[i];rms=Math.sqrt(rms/N);
 if(rms<(o.gate==null?0.008:o.gate))return{f:null,rms,clar:0};
 const maxT=Math.min(Math.floor(sr/(o.minF||45)),Math.floor(N/2)),minT=Math.max(2,Math.floor(sr/(o.maxF||2200))),W=N-maxT;
 const d=new Float32Array(maxT+2);for(let t=1;t<=maxT+1&&t<N-W+1;t++){let s=0;for(let i=0;i<W;i++){const x=buf[i]-buf[i+t];s+=x*x}d[t]=s}
 const c=new Float32Array(maxT+2);c[0]=1;let run=0;for(let t=1;t<=maxT;t++){run+=d[t];c[t]=run?d[t]*t/run:1}
 let tau=-1;for(let t=minT;t<=maxT;t++){if(c[t]<thr){while(t+1<=maxT&&c[t+1]<c[t])t++;tau=t;break}}
 if(tau<0){let m=9;for(let t=minT;t<=maxT;t++)if(c[t]<m){m=c[t];tau=t}if(m>0.3)return{f:null,rms,clar:1-m}}
 let bt=tau;if(tau>1&&tau<maxT){const a=d[tau-1],b=d[tau],cc=d[tau+1],den=a+cc-2*b;if(den>0)bt=tau+(a-cc)/(2*den)}
 return{f:sr/bt,rms,clar:1-c[tau]}}
const median=a=>{const s=a.slice().sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};
const INST={chrom:['Xromatik (istalgan nota)',[]],gitara:['Gitara (standart)',['E2','A2','D3','G3','B3','E4']],dropd:['Gitara (Drop D)',['D2','A2','D3','G3','B3','E4']],
 bas:['Bas gitara',['E1','A1','D2','G2']],ukulele:['Ukulele',['G4','C4','E4','A4']],skripka:['Skripka',['G3','D4','A4','E5']],alt:['Alt',['C3','G3','D4','A4']],
 cello:['Violonchel',['C2','G2','D3','A3']],mandolina:['Mandolina',['G3','D4','A4','E5']],custom:['O‘zingiz (dutor, rubob, tanbur…)',[]]};
function instStrings(key,custom){if(key=='custom')return String(custom||'').split(/[\s,;]+/).map(parseNote).filter(x=>x!=null).slice(0,12);return(INST[key]||INST.chrom)[1].map(parseNote)}
function nearestString(f,strs,a4){let best=-1,bd=1e9;strs.forEach((m,i)=>{const d=Math.abs(cents(f,midiF(m,a4)));if(d<bd){bd=d;best=i}});return best}

/* ---------- ma’lumot ---------- */
function base(){return{v:1,bpm:100,n:4,d:4,sub:1,acc:[2,1,1,1],snd:'klik',vol:.8,svol:.45,flash:false,tr:{on:false,step:5,every:4,max:160},gap:{on:false,play:3,mute:1},tgt:0,
 presets:[{id:'p1',name:'Sekin mashq',bpm:60,n:4,d:4,sub:2,acc:[2,1,1,1],snd:'yogoch'},{id:'p2',name:'Vals',bpm:90,n:3,d:4,sub:1,acc:[2,1,1],snd:'klik'},{id:'p3',name:'Marsh',bpm:112,n:2,d:4,sub:1,acc:[2,1],snd:'elektron'},{id:'p4',name:'6/8 ballada',bpm:132,n:6,d:8,sub:1,acc:[2,1,1,2,1,1],snd:'yogoch'}],
 log:[],tun:{a4:440,inst:'gitara',custom:'',sol:false,str:-1,wave:'sine',rv:.3,rn:'A4'},ui:{tab:'met',adv:true}}}
function fix(s){const b=base();const o=Object.assign(b,s||{});o.tr=Object.assign(base().tr,o.tr||{});o.gap=Object.assign(base().gap,o.gap||{});o.tun=Object.assign(base().tun,o.tun||{});o.ui=Object.assign(base().ui,o.ui||{});
 o.bpm=clampB(+o.bpm||100);o.n=Math.max(1,Math.min(16,o.n|0||4));if(![2,4,8,16].includes(+o.d))o.d=4;if(![1,2,3,4].includes(+o.sub))o.sub=1;
 if(!Array.isArray(o.acc)||o.acc.length!=o.n)o.acc=defAcc(o.n,o.d);if(!Array.isArray(o.presets))o.presets=[];if(!Array.isArray(o.log))o.log=[];
 o.tun.a4=Math.max(430,Math.min(450,+o.tun.a4||440));return o}
const load=()=>fix(S.get(K,null));

/* ---------- holat ---------- */
let st=null,el=null,vis=false,ac=null,master=null;
const save=()=>S.set(K,st);const saveD=debounce(save,300);
let playing=false,schedT=null,sstate=null,queue=[],raf=0,live=0,baseBpm=0,lastBar=-1,sess=null,taps=[],tgtDone=false,curNote=null;
function ensureAC(){try{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ac=new C();master=ac.createGain();master.connect(ac.destination)}if(ac.state=='suspended')ac.resume()}catch(e){return null}return ac}

const CSS=`<style>
#metronom .mt-tabs{margin-bottom:14px}
#metronom .mt-main{position:relative;border:1px solid var(--line);border-radius:var(--r);padding:16px;text-align:center;overflow:hidden;margin-bottom:14px}
#metronom .mt-flash{position:absolute;inset:0;pointer-events:none;background:var(--acc);opacity:0;transition:opacity .12s}
#metronom .mt-flash.on{opacity:.22;transition:none}#metronom .mt-flash.on.dn{opacity:.4}
#metronom .mt-brow{display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:nowrap}
#metronom .mt-brow button{min-width:44px;padding:6px 8px}
#metronom .mt-bpm{font:700 clamp(54px,15vw,96px)/1 Geist,ui-monospace,monospace;font-variant-numeric:tabular-nums;letter-spacing:-.04em;min-width:3.2ch;border:0;background:transparent;text-align:center;color:var(--ink);padding:0;width:3.4ch}
#metronom .mt-bpm:focus{outline:2px solid var(--acc);border-radius:10px}
#metronom .mt-tn{font-size:15px;margin:4px 0 8px}
#metronom .mt-tn b{color:var(--acc2)}
#metronom input[type=range].mt-sl{width:100%;max-width:520px}
#metronom .mt-dots{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin:14px 0 6px}
#metronom .mt-dot{width:42px;height:42px;min-height:42px;padding:0;border-radius:50%;border:2px solid var(--line);background:var(--soft);color:var(--mut);font-weight:700;font-size:14px;display:inline-flex;align-items:center;justify-content:center;position:relative}
#metronom .mt-dot.l2{background:var(--accs);border-color:var(--acc);color:var(--acc2)}
#metronom .mt-dot.l0{opacity:.45;border-style:dashed;background:transparent}
#metronom .mt-dot.cur{transform:scale(1.15);background:var(--accb,var(--acc));color:#fff;border-color:var(--acc)}
#metronom .mt-dot.l0.cur{background:var(--soft2);color:var(--mut);opacity:.8}
html:not(.nomotion) #metronom .mt-dot{transition:transform .08s,background .08s}
#metronom .mt-subs{display:flex;justify-content:center;gap:4px;height:8px;margin-bottom:10px}
#metronom .mt-subs i{width:8px;height:8px;border-radius:50%;background:var(--soft2)}
#metronom .mt-subs i.on{background:var(--acc)}
#metronom .mt-go{min-width:160px;min-height:56px;font-size:18px}
#metronom .mt-info{display:flex;gap:6px 14px;justify-content:center;flex-wrap:wrap;font-size:14px;color:var(--mut);margin-top:10px}
#metronom .mt-info b{color:var(--ink);font-variant-numeric:tabular-nums}
#metronom .mt-cfg{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:12px}
#metronom .mt-cfg .box{display:flex;flex-direction:column;gap:8px}
#metronom .mt-cfg h3{margin:0;font-size:16px}
#metronom .mt-r{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
#metronom .mt-r input[type=number]{width:76px}
#metronom .mt-r input[type=range]{flex:1 1 120px}
#metronom .mt-tempi{display:flex;flex-wrap:wrap;gap:6px}
#metronom .mt-tempi .chip.on{background:var(--accb,var(--acc));color:#fff}
#metronom .mt-pre{display:flex;flex-wrap:wrap;gap:6px}
#metronom .mt-tu{border:1px solid var(--line);border-radius:var(--r);padding:16px;text-align:center;margin-bottom:14px}
#metronom .mt-note{font:700 clamp(64px,18vw,110px)/1 Geist,sans-serif;letter-spacing:-.03em}
#metronom .mt-note sub{font-size:.35em;vertical-align:baseline;color:var(--mut);font-weight:600;margin-left:2px}
#metronom .mt-note.ok{color:var(--ok)}#metronom .mt-note.near{color:var(--warn)}#metronom .mt-note.far{color:var(--bad)}
#metronom .mt-gauge{width:100%;max-width:340px;display:block;margin:0 auto}
#metronom .mt-gauge .nd{transform-origin:150px 150px;transform:rotate(var(--a,0deg))}
html:not(.nomotion) #metronom .mt-gauge .nd{transition:transform .12s}
#metronom .mt-hint{min-height:24px;font-weight:600}
#metronom .mt-strs{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:10px 0}
#metronom .mt-strs .chip.hit{background:var(--ok);color:#fff}
#metronom .mt-lvl{height:6px;background:var(--soft2);border-radius:3px;overflow:hidden;max-width:340px;margin:6px auto}
#metronom .mt-lvl i{display:block;height:100%;background:var(--ok);width:0}
#metronom .mt-msg{padding:10px 12px;border-radius:10px;background:var(--soft);font-size:14px;margin:8px 0}
#metronom .mt-msg.bad{background:var(--accs);color:var(--acc2)}
#metronom .mt-log li{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:8px;align-items:center}
#metronom .mt-wk{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;align-items:end;height:120px;margin:10px 0 4px}
#metronom .mt-wk div{display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;font-size:12px;color:var(--mut);gap:3px}
#metronom .mt-wk i{display:block;width:70%;background:var(--acc);border-radius:4px 4px 0 0;min-height:2px}
#metronom .mt-wk div.td{color:var(--ink);font-weight:700}
@media(max-width:420px){#metronom .mt-brow button{min-width:38px;padding:4px 6px;font-size:14px}#metronom .mt-dot{width:36px;height:36px;min-height:36px}}
html.nomotion #metronom .mt-flash{transition:none}
</style>`;
const TABS=[['met','Metronom'],['tun','Tyuner'],['log','Presetlar va jurnal']];
const SUBS=[[1,'Chorak','♩'],[2,'8-lik','♪♪'],[3,'Triplet','3'],[4,'16-lik','♬♬']];
const SNDS=[['klik','Klik'],['yogoch','Yog‘och'],['elektron','Elektron'],['qongiroq','Qo‘ng‘iroq']];

function init(sec){el=sec;st=load();
 el.innerHTML=CSS+`<div class="head"><div><h2>Metronom va tyuner</h2><p class="sub">Aniq metronom (WebAudio rejalashtirish), urg‘ular, bo‘linishlar, tezlik mashqi va mashq jurnali. Tyuner mikrofon orqali notani aniqlaydi — faqat siz tugmani bosganingizda.</p></div></div>
 <div class="seg mt-tabs" role="tablist" aria-label="Bo‘limlar">${TABS.map(([k,t])=>`<button type="button" role="tab" data-tab="${k}">${t}</button>`).join('')}</div>
 <div id="mt-body"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('input',onInput);el.addEventListener('change',onChange);
 el.addEventListener('keydown',e=>{if(e.target.id=='mt-bpm'&&e.key=='Enter'){e.preventDefault();e.target.blur()}});
 render()}
function render(){if(!el)return;$$('.mt-tabs button',el).forEach(b=>{const on=b.dataset.tab==st.ui.tab;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
 const b=$('mt-body');if(!b)return;const t=st.ui.tab;if(t!='tun')stopMic();
 b.innerHTML=t=='tun'?vTun():t=='log'?vLog():vMet();if(t=='met')paintBeat()}

/* ================= Metronom ================= */
const curBpm=()=>playing&&live?live:st.bpm;
function vMet(){const b=curBpm(),tn=tempoName(b),sig=st.n+'/'+st.d,isStd=SIGS.includes(sig)&&!st.ui.cu;
 return`<div class="mt-main"><div class="mt-flash" id="mt-fl"></div>
  <div class="mt-brow"><button type="button" class="ghost" data-a="b" data-v="-5" aria-label="5 ga kamaytirish">−5</button><button type="button" class="ghost" data-a="b" data-v="-1" aria-label="1 ga kamaytirish">−1</button>
   <input class="mt-bpm" id="mt-bpm" inputmode="numeric" value="${b}" aria-label="Tezlik, zarb daqiqasiga (BPM)" autocomplete="off">
   <button type="button" class="ghost" data-a="b" data-v="1" aria-label="1 ga oshirish">+1</button><button type="button" class="ghost" data-a="b" data-v="5" aria-label="5 ga oshirish">+5</button></div>
  <div class="muted tiny">zarb / daqiqa (BPM)${st.d==8?' · zarb = 8-lik nota':''}</div>
  <div class="mt-tn" id="mt-tn"><b>${tn.it}</b> — ${tn.uz}</div>
  <input type="range" class="mt-sl" id="mt-sl" min="${BMIN}" max="${BMAX}" value="${b}" aria-label="Tezlik">
  <div class="mt-dots" id="mt-dots" aria-label="Zarblar: bosib urg‘uni o‘zgartiring">${st.acc.map((a,i)=>`<button type="button" class="mt-dot l${a}" data-a="acc" data-i="${i}" aria-label="${i+1}-zarb: ${a==2?'kuchli':a==1?'oddiy':'jim'}" title="Bosing: kuchli → oddiy → jim">${i+1}</button>`).join('')}</div>
  <div class="mt-subs" id="mt-subs" aria-hidden="true">${st.sub>1?Array.from({length:st.sub},(_,i)=>`<i data-s="${i}"></i>`).join(''):''}</div>
  <div class="row" style="justify-content:center"><button type="button" class="mt-go${playing?' danger':''}" data-a="play" id="mt-go" aria-pressed="${playing}">${playing?'■ To‘xtatish':'▶ Boshlash'}</button><button type="button" class="ghost mt-go" style="min-width:110px" data-a="tap" title="Ritmga mos bosing (T)">Tap</button></div>
  <div class="mt-info" aria-live="polite"><span>Takt: <b id="mt-bar">${playing&&curNote?curNote.bar+1:'—'}</b></span><span>Mashq: <b id="mt-ss">${sess?fmtS((Date.now()-sess.t0)/1000):'0:00'}</b>${st.tgt?' / '+st.tgt+':00':''}</span>${st.tr.on?`<span>Tezlik mashqi: <b>${st.bpm} → ${st.tr.step>=0?Math.max(st.bpm,st.tr.max):st.tr.max}</b></span>`:''}${st.gap.on?`<span>Jim taktlar: <b>${st.gap.play}+${st.gap.mute}</b></span>`:''}</div>
  <p class="muted tiny" style="margin:8px 0 0"><kbd>Space</kbd> — boshlash/to‘xtatish · <kbd>T</kbd> — tap · <kbd>↑</kbd>/<kbd>↓</kbd> — ±1 (Shift bilan ±5)</p></div>
 <div class="mt-cfg">
  <div class="box"><h3>O‘lcham</h3><div class="seg" role="group" aria-label="O‘lcham">${SIGS.map(s=>`<button type="button" data-a="sig" data-v="${s}" class="${s==sig&&isStd?'on':''}">${s}</button>`).join('')}<button type="button" data-a="sig" data-v="cu" class="${isStd?'':'on'}">Boshqa</button></div>
   ${isStd?'':`<div class="mt-r"><label class="f">Zarblar soni<input type="number" id="mt-n" min="1" max="16" value="${st.n}"></label><label class="f">Nota<select id="mt-d">${[2,4,8,16].map(d=>`<option value="${d}"${d==st.d?' selected':''}>${d}</option>`).join('')}</select></label></div>`}
   <h3>Bo‘linish</h3><div class="seg" role="group" aria-label="Bo‘linish">${SUBS.map(([v,t,ic])=>`<button type="button" data-a="sub" data-v="${v}" class="${st.sub==v?'on':''}" title="${t}">${t} <span class="muted">${ic}</span></button>`).join('')}</div>
   <div class="row tight"><button type="button" class="ghost sm" data-a="accreset">Urg‘ularni tiklash</button><button type="button" class="ghost sm" data-a="accall" data-v="1">Hammasi oddiy</button><button type="button" class="ghost sm" data-a="accall" data-v="2">Hammasi kuchli</button></div></div>
  <div class="box"><h3>Ovoz</h3><div class="seg" role="group" aria-label="Ovoz turi">${SNDS.map(([k,t])=>`<button type="button" data-a="snd" data-v="${k}" class="${st.snd==k?'on':''}">${t}</button>`).join('')}</div>
   <label class="mt-r"><span style="min-width:96px">Balandlik</span><input type="range" id="mt-vol" min="0" max="1" step="0.05" value="${st.vol}" aria-label="Ovoz balandligi"><b class="mono" id="mt-volv">${Math.round(st.vol*100)} %</b></label>
   <label class="mt-r"><span style="min-width:96px">Bo‘linish ovozi</span><input type="range" id="mt-svol" min="0" max="1" step="0.05" value="${st.svol}" aria-label="Bo‘linish ovozi balandligi"><b class="mono" id="mt-svolv">${Math.round(st.svol*100)} %</b></label>
   <label class="ck"><input type="checkbox" id="mt-flc" ${st.flash?'checked':''}>Ekran zarb bilan yonib-o‘chsin</label>
   <button type="button" class="ghost sm" data-a="test" style="align-self:flex-start">Ovozni sinash</button></div>
  <div class="box"><h3>Tezlik mashqi</h3><label class="ck"><input type="checkbox" id="mt-tron" ${st.tr.on?'checked':''}>Yoqilgan</label>
   <div class="mt-r"><span>Har</span><input type="number" id="mt-trev" min="1" max="64" value="${st.tr.every}" aria-label="Necha taktda"><span>taktda</span><input type="number" id="mt-trst" min="-20" max="40" value="${st.tr.step}" aria-label="Necha BPM"><span>BPM</span></div>
   <div class="mt-r"><span>Chegara</span><input type="number" id="mt-trmx" min="${BMIN}" max="${BMAX}" value="${st.tr.max}" aria-label="Chegaraviy BPM"><span>BPM gacha</span></div>
   <p class="muted tiny" style="margin:0">Boshlang‘ich tezlik — yuqoridagi BPM. Manfiy qadam sekinlashtiradi.</p></div>
  <div class="box"><h3>Ichki ritm mashqi</h3><label class="ck"><input type="checkbox" id="mt-gpon" ${st.gap.on?'checked':''}>Ba’zi taktlar jim bo‘lsin</label>
   <div class="mt-r"><input type="number" id="mt-gpp" min="1" max="16" value="${st.gap.play}" aria-label="Chalinadigan taktlar"><span>takt chalinadi,</span><input type="number" id="mt-gpm" min="1" max="16" value="${st.gap.mute}" aria-label="Jim taktlar"><span>takt jim</span></div>
   <h3>Mashq vaqti</h3><div class="mt-r"><span>Maqsad</span><select id="mt-tgt" aria-label="Mashq maqsadi" style="width:auto">${[0,5,10,15,20,30,45,60].map(m=>`<option value="${m}"${m==st.tgt?' selected':''}>${m?m+' daqiqa':'yo‘q'}</option>`).join('')}</select></div>
   <p class="muted tiny" style="margin:0">Maqsadga yetganda qo‘ng‘iroq chalinadi. 10 soniyadan uzun har bir mashq jurnalga yoziladi.</p></div>
 </div>
 <h3>Presetlar</h3><div class="mt-pre">${st.presets.map(p=>`<button type="button" class="chip" data-a="pre" data-id="${p.id}" title="${p.n}/${p.d}, ${p.bpm} BPM">${esc(p.name)} · ${p.bpm}</button>`).join('')}<button type="button" class="chip" data-a="presave">+ Hozirgisini saqlash</button></div>
 <h3>Tempo nomlari</h3><div class="mt-tempi">${TEMPI.map((t,i)=>{const nx=TEMPI[i+1],mid=nx?Math.round((t[0]+nx[0]-1)/2):Math.min(BMAX,t[0]+20);return`<button type="button" class="chip${tn.it==t[1]?' on':''}" data-a="tempo" data-v="${mid}" title="${esc(t[2])}">${t[1]} <span class="tiny">${t[0]}${nx?'–'+(nx[0]-1):'+'}</span></button>`}).join('')}</div>
 <p class="muted tiny">${TEMPI.map(t=>t[1]+' — '+t[2]).join(' · ')}</p>`}
const fmtS=s=>{s=Math.max(0,Math.floor(s));const h=Math.floor(s/3600);return(h?h+':'+pad(Math.floor(s%3600/60)):Math.floor(s/60))+':'+pad(s%60)};

/* ovozlar */
function voice(t,lvl){if(!ac||lvl==0)return;const snd=st.snd,v=st.vol*(lvl==-1?st.svol*.8:lvl==1?.75:1);if(v<=0.001)return;
 const F={klik:[2400,1800,1300,1000],yogoch:[1300,1050,820,620],elektron:[1760,1320,880,660],qongiroq:[1600,1200,900,700]}[snd]||[2000,1600,1200,900];
 const f=F[lvl==3?0:lvl==2?1:lvl==1?2:3];
 const g=ac.createGain();g.connect(master);const o=ac.createOscillator();o.connect(g);
 if(snd=='klik'){o.type='square';g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v*.5,t+0.001);g.gain.exponentialRampToValueAtTime(0.0001,t+0.03);o.frequency.setValueAtTime(f,t);o.start(t);o.stop(t+0.04)}
 else if(snd=='yogoch'){o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.62,t+0.04);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+0.002);g.gain.exponentialRampToValueAtTime(0.0001,t+0.07);o.start(t);o.stop(t+0.08)}
 else if(snd=='elektron'){o.type='sawtooth';const fl=ac.createBiquadFilter();fl.type='lowpass';fl.frequency.value=f*2;o.disconnect();o.connect(fl);fl.connect(g);o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v*.45,t+0.002);g.gain.setValueAtTime(v*.45,t+0.03);g.gain.exponentialRampToValueAtTime(0.0001,t+0.08);o.start(t);o.stop(t+0.09)}
 else{o.type='sine';o.frequency.setValueAtTime(f,t);const o2=ac.createOscillator();o2.type='sine';o2.frequency.setValueAtTime(f*2.76,t);const g2=ac.createGain();g2.gain.value=.35;o2.connect(g2);g2.connect(g);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v*.8,t+0.003);g.gain.exponentialRampToValueAtTime(0.0001,t+(lvl>=2?.45:.25));o.start(t);o.stop(t+.5);o2.start(t);o2.stop(t+.5)}}
function chime(){if(!ensureAC())return;const t=ac.currentTime+.05;[880,1108.7,1318.5].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f;o.connect(g);g.connect(master);g.gain.setValueAtTime(0.0001,t+i*.15);g.gain.exponentialRampToValueAtTime(.4,t+i*.15+.01);g.gain.exponentialRampToValueAtTime(0.0001,t+i*.15+.6);o.start(t+i*.15);o.stop(t+i*.15+.7)})}

/* rejalashtiruvchi */
function sched(){if(!playing||!ac)return;const ahead=document.hidden?1.5:0.12;
 while(sstate.next<ac.currentTime+ahead){
  if(sstate.tick==0&&sstate.bar!=lastBar){lastBar=sstate.bar;const nb=trainerBpm(baseBpm,st.tr,sstate.bar);if(nb!=live){live=nb}}
  const n=stepTick({bpm:live,n:st.n,sub:st.sub,acc:st.acc},sstate);if(gapMuted(st.gap,n.bar))n.mute=true;
  if(!n.mute)voice(n.t,n.lvl);queue.push(n);if(queue.length>400)queue.splice(0,200)}}
function start(){if(!ensureAC()){toast('Brauzer ovoz yaratishni qo‘llamaydi');return}
 master.gain.value=1;playing=true;baseBpm=st.bpm;live=st.bpm;lastBar=-1;queue=[];curNote=null;tgtDone=false;
 sstate={tick:0,bar:0,next:ac.currentTime+0.08};sess={t0:Date.now(),b0:st.bpm,sig:st.n+'/'+st.d};
 clearInterval(schedT);schedT=setInterval(sched,25);sched();cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);render()}
function stop(silent){if(!playing)return;playing=false;clearInterval(schedT);schedT=null;cancelAnimationFrame(raf);
 if(master&&ac){try{master.gain.cancelScheduledValues(ac.currentTime);master.gain.setValueAtTime(0,ac.currentTime);setTimeout(()=>{if(!playing&&master)master.gain.value=1},250)}catch(e){}}
 queue=[];const s=sess;sess=null;const fl=$('mt-fl');if(fl)fl.className='mt-flash';
 if(s){const sec=(Date.now()-s.t0)/1000;if(sec>=10){st.log.unshift({id:uid(),d:today(),at:s.t0,sec:Math.round(sec),b0:s.b0,b1:live||s.b0,sig:s.sig});st.log=st.log.slice(0,500);save();if(!silent)toast('Mashq yozildi: '+fmtS(sec))}}
 live=0;curNote=null;if(!silent)render()}
const toggle=()=>playing?stop():start();
let lastSS=-1;
function frame(){if(!playing)return;raf=requestAnimationFrame(frame);if(!ac)return;const now=ac.currentTime;let nn=null;
 while(queue.length&&queue[0].t<=now)nn=queue.shift();
 if(nn){curNote=nn;paintBeat(nn)}
 if(sess){const s=Math.floor((Date.now()-sess.t0)/1000);if(s!=lastSS){lastSS=s;const e=$('mt-ss');if(e)e.textContent=fmtS(s);if(st.tgt&&!tgtDone&&s>=st.tgt*60){tgtDone=true;chime();toast('Maqsad bajarildi: '+st.tgt+' daqiqa mashq!')}}}}
function paintBeat(n){if(!vis||st.ui.tab!='met')return;
 $$('.mt-dot',el).forEach((d,i)=>d.classList.toggle('cur',!!(n&&playing&&!n.mute&&i==n.beat)));
 $$('#mt-subs i',el).forEach((d,i)=>d.classList.toggle('on',!!(n&&playing&&i==n.sub)));
 if(n){const bb=$('mt-bar');if(bb)bb.textContent=(n.bar+1)+(n.mute?' (jim)':'');
  const bi=$('mt-bpm');if(bi&&document.activeElement!==bi&&+bi.value!=live&&live){bi.value=live;const sl=$('mt-sl');if(sl)sl.value=live;const tn=tempoName(live),te=$('mt-tn');if(te)te.innerHTML=`<b>${tn.it}</b> — ${tn.uz}`}
  const fl=$('mt-fl');if(fl&&st.flash&&n.sub==0&&n.lvl>0&&!n.mute){fl.className='mt-flash on'+(n.lvl==3?' dn':'');setTimeout(()=>{if(fl)fl.className='mt-flash'},90)}}}
function setBpm(b,noRender){st.bpm=clampB(b);if(playing){baseBpm=st.bpm;live=st.bpm;if(sstate){if(st.tr.on)sstate.bar=0;/* mashq shu tezlikdan qayta boshlanadi */lastBar=sstate.bar}}
 saveD();if(noRender){const bi=$('mt-bpm'),sl=$('mt-sl'),te=$('mt-tn');if(bi&&document.activeElement!==bi)bi.value=st.bpm;if(sl)sl.value=st.bpm;if(te){const tn=tempoName(st.bpm);te.innerHTML=`<b>${tn.it}</b> — ${tn.uz}`}$$('.mt-tempi .chip',el).forEach(c=>c.classList.toggle('on',c.textContent.trim().startsWith(tempoName(st.bpm).it+' ')))}else render()}
function tap(){const n=performance.now();if(taps.length&&n-taps[taps.length-1]>2000)taps=[];taps.push(n);if(taps.length>9)taps.shift();const b=tapBpm(taps);if(b){setBpm(b,true);toast('Tap: '+b+' BPM ('+(taps.length-1)+' ta oraliq)')}else toast('Yana bosing…')}
function setSig(n,d){st.n=Math.max(1,Math.min(16,n|0));st.d=d;st.acc=defAcc(st.n,st.d);if(sstate&&sstate.tick>=st.n*st.sub)sstate.tick=0;save();render()}

/* ================= Tyuner ================= */
let mic=null,an=null,srcN=null,tBuf=null,tT=null,hist=[],lastHit=0,refO=null,refG=null,tunMsg='';
function vTun(){const t=st.tun,strs=instStrings(t.inst,t.custom);
 const md=navigator.mediaDevices,can=!!(md&&md.getUserMedia);const sec=window.isSecureContext!==false;
 return`<div class="mt-tu" aria-live="off">
  <div class="mt-note" id="mt-note">—</div>
  <div class="muted" id="mt-freq">${mic?'Cholg‘uni chaling…':'Mikrofon o‘chiq'}</div>
  <svg class="mt-gauge" viewBox="0 0 300 175" role="img" aria-label="Sent ko‘rsatkichi" id="mt-gauge">
   <path d="M30 150 A120 120 0 0 1 270 150" fill="none" stroke="var(--soft2)" stroke-width="14" stroke-linecap="round"/>
   <path d="M136.6 30.7 A120 120 0 0 1 163.4 30.7" fill="none" stroke="var(--ok)" stroke-width="14"/>
   ${[-50,-25,0,25,50].map(c=>{const a=(c*0.9-90)*Math.PI/180,x1=150+104*Math.cos(a),y1=150+104*Math.sin(a),x2=150+94*Math.cos(a),y2=150+94*Math.sin(a),xt=150+80*Math.cos(a),yt=150+80*Math.sin(a)+4;return`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="var(--mut)" stroke-width="2"/><text x="${xt.toFixed(1)}" y="${yt.toFixed(1)}" font-size="12" text-anchor="middle" fill="var(--mut)">${c>0?'+'+c:c}</text>`}).join('')}
   <g class="nd" id="mt-nd" style="--a:0deg"><line x1="150" y1="150" x2="150" y2="40" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/></g><circle cx="150" cy="150" r="7" fill="var(--ink)"/>
   <text x="150" y="172" text-anchor="middle" font-size="14" fill="var(--mut)" id="mt-ct">0 sent</text></svg>
  <div class="mt-hint" id="mt-hint"></div>
  <div class="mt-lvl" aria-hidden="true"><i id="mt-lv"></i></div>
  ${strs.length?`<div class="mt-strs" role="group" aria-label="Torlar">${t.inst=='chrom'?'':`<button type="button" class="chip${t.str<0?' on':''}" data-a="str" data-v="-1">Avto</button>`}${strs.map((m,i)=>`<button type="button" class="chip${t.str==i?' on':''}" data-a="str" data-v="${i}" id="mt-s${i}" title="${num(midiF(m,t.a4),2)} Hz">${esc(noteName(m,t.sol))}</button>`).join('')}</div>`:''}
  <div class="row" style="justify-content:center;margin-top:8px"><button type="button" class="mt-go${mic?' danger':''}" data-a="mic">${mic?'■ Mikrofonni o‘chirish':'🎙 Mikrofonni yoqish'}</button></div>
  <div class="mt-msg${tunMsg&&/bad/.test(tunMsg)?' bad':''}" id="mt-tmsg" ${tunMsg?'':'hidden'}>${esc(tunMsg.replace(/^bad:/,''))}</div>
  ${can?'':`<div class="mt-msg bad">Bu brauzer mikrofonga kirishni qo‘llamaydi${sec?'':' yoki sahifa xavfsiz (https) ulanishda ochilmagan'}. Namuna ohangdan foydalanishingiz mumkin.</div>`}
 </div>
 <div class="mt-cfg">
  <div class="box"><h3>Cholg‘u</h3><select id="mt-inst" aria-label="Cholg‘u">${Object.keys(INST).map(k=>`<option value="${k}"${k==t.inst?' selected':''}>${INST[k][0]}${INST[k][1].length?' — '+INST[k][1].join(' '):''}</option>`).join('')}</select>
   ${t.inst=='custom'?`<label class="f">Torlar (pastdan yuqoriga, masalan: E3 A3 D4)<input id="mt-cust" value="${esc(t.custom)}" placeholder="E3 A3" autocomplete="off"></label><p class="muted tiny" style="margin:0">Milliy cholg‘ularda sozlash ijrochi va asarga qarab farq qiladi — ustozingiz aytgan notalarni yozing. ♯ uchun # dan foydalaning: F#3.</p>`:''}
   <div class="seg" role="group" aria-label="Nota nomlari">${[[false,'C D E'],[true,'Do Re Mi']].map(([v,l])=>`<button type="button" data-a="sol" data-v="${v?1:0}" class="${!!t.sol==v?'on':''}">${l}</button>`).join('')}</div></div>
  <div class="box"><h3>Diapazon: A4 = <span id="mt-a4v">${t.a4}</span> Hz</h3><input type="range" id="mt-a4" min="430" max="450" step="1" value="${t.a4}" aria-label="A4 chastotasi">
   <div class="row tight">${[432,440,442,443].map(f=>`<button type="button" class="ghost sm" data-a="a4" data-v="${f}">${f}</button>`).join('')}</div>
   <p class="muted tiny" style="margin:0">Odatda 440 Hz. Ba’zi orkestrlar 442–443 Hz ishlatadi.</p></div>
  <div class="box"><h3>Namuna ohang</h3><div class="mt-r"><select id="mt-rn" aria-label="Nota" style="flex:1 1 100px">${Array.from({length:61},(_,i)=>i+24).map(m=>`<option value="${noteName(m,false)}"${noteName(m,false)==t.rn?' selected':''}>${noteName(m,t.sol)} · ${num(midiF(m,t.a4),1)} Hz</option>`).join('')}</select>
   <button type="button" class="${refO?'danger':''}" data-a="ref" id="mt-refb">${refO?'■ To‘xtatish':'▶ Chalish'}</button></div>
   <div class="seg" role="group" aria-label="To‘lqin shakli">${[['sine','Sinus'],['triangle','Uchburchak'],['sawtooth','Arra']].map(([k,l])=>`<button type="button" data-a="wave" data-v="${k}" class="${t.wave==k?'on':''}">${l}</button>`).join('')}</div>
   <label class="mt-r"><span>Balandlik</span><input type="range" id="mt-rv" min="0" max="1" step="0.05" value="${t.rv}" aria-label="Namuna ohang balandligi"></label>
   ${strs.length?'<p class="muted tiny" style="margin:0">Tor tugmasini ikki marta bossangiz, uning ohangi chalinadi.</p>':''}</div>
 </div>`}
async function startMic(){const md=navigator.mediaDevices;if(!md||!md.getUserMedia){tunMsg='bad:Bu brauzer mikrofonga kirishni qo‘llamaydi'+(window.isSecureContext===false?' yoki sahifa xavfsiz (https) ulanishda ochilmagan.':'.');render();return}
 if(!ensureAC()){tunMsg='bad:Brauzer ovoz bilan ishlashni qo‘llamaydi.';render();return}
 tunMsg='Ruxsat so‘ralmoqda…';render();
 try{mic=await md.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}
 catch(e){mic=null;const n=e&&e.name;tunMsg='bad:'+(n=='NotAllowedError'||n=='SecurityError'?'Mikrofonga ruxsat berilmadi. Manzil satridagi qulf belgisidan ruxsatni yoqing. Ichki oynada (iframe) ochilgan bo‘lsa, ilovani alohida sahifada oching.':n=='NotFoundError'||n=='OverconstrainedError'?'Mikrofon topilmadi. Qurilmaga mikrofon ulanganini tekshiring.':n=='NotReadableError'?'Mikrofon boshqa dastur tomonidan band qilingan.':'Mikrofonni ochib bo‘lmadi.');render();return}
 if(!vis||st.ui.tab!='tun'){stopMic();return}
 try{srcN=ac.createMediaStreamSource(mic);an=ac.createAnalyser();an.fftSize=4096;srcN.connect(an);tBuf=new Float32Array(an.fftSize)}catch(e){stopMic();tunMsg='bad:Ovoz tahlilini boshlab bo‘lmadi.';render();return}
 tunMsg='';hist=[];render();clearInterval(tT);tT=setInterval(detect,60)}
function stopMic(){clearInterval(tT);tT=null;if(srcN){try{srcN.disconnect()}catch(e){}}srcN=null;an=null;if(mic){mic.getTracks().forEach(t=>t.stop());mic=null}}
function detect(){if(!an||!vis)return;an.getFloatTimeDomainData(tBuf);const t=st.tun,strs=instStrings(t.inst,t.custom);
 const lo=strs.length?Math.min(...strs):40,hi=strs.length?Math.max(...strs):96;
 const r=yin(tBuf,ac.sampleRate,{minF:Math.max(25,midiF(lo-5,t.a4)*.9),maxF:Math.min(4200,midiF(hi+7,t.a4)*1.1)});
 const lv=$('mt-lv');if(lv)lv.style.width=Math.min(100,r.rms*400).toFixed(0)+'%';
 const now=Date.now();
 if(!r.f||r.clar<0.75){if(now-lastHit>1200){hist=[];showTun(null)}return}
 lastHit=now;hist.push(r.f);if(hist.length>5)hist.shift();
 /* katta sakrash — tarixni yangilash */
 if(hist.length>1&&Math.abs(cents(r.f,hist[hist.length-2]))>80)hist=[r.f];
 showTun(median(hist))}
function showTun(f){const n=$('mt-note'),fr=$('mt-freq'),nd=$('mt-nd'),ct=$('mt-ct'),hn=$('mt-hint');if(!n)return;const t=st.tun;
 if(!f){n.textContent='—';n.className='mt-note';if(fr)fr.textContent=mic?'Cholg‘uni chaling…':'Mikrofon o‘chiq';if(nd)nd.style.setProperty('--a','0deg');if(ct)ct.textContent='0 sent';if(hn)hn.textContent='';$$('.mt-strs .chip',el).forEach(c=>c.classList.remove('hit'));return}
 const strs=instStrings(t.inst,t.custom);let tgtM,c;
 if(strs.length&&t.inst!='chrom'){const i=t.str>=0&&t.str<strs.length?t.str:nearestString(f,strs,t.a4);tgtM=strs[i];c=cents(f,midiF(tgtM,t.a4));$$('.mt-strs .chip',el).forEach(ch=>ch.classList.toggle('hit',ch.id=='mt-s'+i))}
 else{const ni=noteInfo(f,t.a4);tgtM=ni.midi;c=ni.cents}
 const cc=Math.max(-50,Math.min(50,c));const ac2=Math.abs(c);
 n.innerHTML=esc((t.sol?SOL:NM)[((tgtM%12)+12)%12])+'<sub>'+(Math.floor(tgtM/12)-1)+'</sub>';n.className='mt-note '+(ac2<=3?'ok':ac2<=12?'near':'far');
 if(fr)fr.textContent=num(f,2)+' Hz · maqsad '+num(midiF(tgtM,t.a4),2)+' Hz';if(nd)nd.style.setProperty('--a',(cc*0.9).toFixed(1)+'deg');
 if(ct)ct.textContent=(c>0?'+':'')+num(c,0)+' sent';
 if(hn)hn.textContent=ac2<=3?'Sozlangan ✓':ac2>60?'Juda uzoq — boshqa notaga yaqinroq':c<0?'Past — tortib balandlating ↑':'Baland — bo‘shatib pasaytiring ↓'}
function refPlay(midi){if(!ensureAC())return;refStop();const t=st.tun;const f=midiF(midi,t.a4);
 refO=ac.createOscillator();refG=ac.createGain();refO.type=t.wave;refO.frequency.value=f;refO.connect(refG);refG.connect(ac.destination);
 refG.gain.setValueAtTime(0.0001,ac.currentTime);refG.gain.exponentialRampToValueAtTime(Math.max(0.001,t.rv*.5),ac.currentTime+0.05);refO.start();
 const b=$('mt-refb');if(b){b.textContent='■ To‘xtatish';b.className='danger'}}
function refStop(){if(refO){try{refG.gain.setTargetAtTime(0.0001,ac.currentTime,0.03);const o=refO;setTimeout(()=>{try{o.stop()}catch(e){}},200)}catch(e){}}refO=null;refG=null;const b=$('mt-refb');if(b){b.textContent='▶ Chalish';b.className=''}}

/* ================= Presetlar va jurnal ================= */
function vLog(){const t0=pd(today());const days=[];for(let i=6;i>=0;i--){const d=ds(addD(t0,-i));days.push({d,sec:st.log.filter(l=>l.d==d).reduce((a,l)=>a+l.sec,0)})}
 const mx=Math.max(60,...days.map(x=>x.sec));const tot7=days.reduce((a,x)=>a+x.sec,0);const todayS=days[6].sec;
 let streak=0;for(let i=0;i<400;i++){const d=ds(addD(t0,-i));if(st.log.some(l=>l.d==d))streak++;else if(i>0)break}
 const all=st.log.reduce((a,l)=>a+l.sec,0);
 return`<div class="mt-cfg" style="margin-bottom:14px"><div class="stat hi"><small>Bugun</small><b>${fmtS(todayS)}</b></div><div class="stat"><small>Oxirgi 7 kun</small><b>${fmtS(tot7)}</b></div><div class="stat"><small>Ketma-ket kunlar</small><b>${streak}</b></div><div class="stat"><small>Jami (${st.log.length} ta mashq)</small><b>${fmtS(all)}</b></div></div>
 <div class="mt-wk" role="img" aria-label="Oxirgi 7 kun mashq vaqti">${days.map((x,i)=>`<div class="${i==6?'td':''}" title="${x.d}: ${fmtS(x.sec)}"><span>${x.sec?Math.round(x.sec/60):''}</span><i style="height:${(x.sec/mx*80).toFixed(1)}%"></i>${HKs[pd(x.d).getDay()]}</div>`).join('')}</div><p class="muted tiny" style="text-align:center;margin:0 0 12px">daqiqalarda</p>
 <h3>Presetlar</h3>${st.presets.length?`<ul class="list">${st.presets.map(p=>`<li><span class="grow"><b>${esc(p.name)}</b> <span class="muted small">${p.bpm} BPM · ${p.n}/${p.d} · ${(SUBS.find(s=>s[0]==p.sub)||SUBS[0])[1]} · ${(SNDS.find(s=>s[0]==p.snd)||SNDS[0])[1]}</span></span><button type="button" class="ghost sm" data-a="pre" data-id="${p.id}">Qo‘llash</button><button type="button" class="ghost sm" data-a="pren" data-id="${p.id}">Nomi</button><button type="button" class="x" data-a="predel" data-id="${p.id}" aria-label="Presetni o‘chirish">×</button></li>`).join('')}</ul>`:'<div class="empty">Preset yo‘q. Metronom bo‘limida “+ Hozirgisini saqlash”ni bosing.</div>'}
 <h3>Mashqlar jurnali</h3>${st.log.length?`<ul class="list mt-log">${st.log.slice(0,60).map(l=>`<li><span>${esc(fshort(pd(l.d)))} ${(()=>{const d=new Date(l.at);return pad(d.getHours())+':'+pad(d.getMinutes())})()} <span class="muted small">· ${esc(l.sig)} · ${l.b0==l.b1?l.b0:l.b0+' → '+l.b1} BPM</span></span><b class="mono">${fmtS(l.sec)}</b><button type="button" class="x" data-a="logdel" data-id="${l.id}" aria-label="Yozuvni o‘chirish">×</button></li>`).join('')}</ul>
  <div class="row" style="margin-top:10px"><button type="button" class="danger sm" data-a="logclr">Jurnalni tozalash</button></div>`:'<div class="empty">Hali mashq yozilmagan. Metronomni 10 soniyadan ko‘proq ishlating.</div>'}`}

/* ================= Hodisalar ================= */
async function onClick(e){const tb=e.target.closest('[data-tab]');if(tb){st.ui.tab=tb.dataset.tab;save();render();return}
 const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,v=b.dataset.v,id=b.dataset.id;
 switch(a){
  case'play':toggle();break;case'tap':tap();break;
  case'b':setBpm(curBpm()+(+v),true);break;
  case'tempo':setBpm(+v,true);break;
  case'acc':{const i=+b.dataset.i;st.acc[i]=st.acc[i]==2?1:st.acc[i]==1?0:2;save();b.className='mt-dot l'+st.acc[i];b.setAttribute('aria-label',(i+1)+'-zarb: '+(st.acc[i]==2?'kuchli':st.acc[i]==1?'oddiy':'jim'));break}
  case'accreset':st.acc=defAcc(st.n,st.d);save();render();break;
  case'accall':st.acc=st.acc.map((x,i)=>v=='2'?2:i==0?2:1);save();render();break;
  case'sig':if(v=='cu'){st.ui.cu=true;save();render()}else{st.ui.cu=false;const[n,d]=v.split('/').map(Number);setSig(n,d)}break;
  case'sub':{const old=st.sub;st.sub=+v;if(sstate)sstate.tick=Math.floor(sstate.tick/old)*st.sub;save();render();break}
  case'snd':st.snd=v;save();render();if(ensureAC()){voice(ac.currentTime+.03,3)}break;
  case'test':if(ensureAC()){const t=ac.currentTime+.05;voice(t,3);voice(t+.35,1);voice(t+.7,-1);voice(t+.85,1)}break;
  case'pre':{const p=st.presets.find(x=>x.id==id);if(!p)break;Object.assign(st,{bpm:clampB(p.bpm),n:p.n,d:p.d,sub:p.sub||1,acc:(p.acc&&p.acc.length==p.n?p.acc.slice():defAcc(p.n,p.d)),snd:p.snd||st.snd});if(playing){baseBpm=st.bpm;live=st.bpm}if(sstate&&sstate.tick>=st.n*st.sub)sstate.tick=0;st.ui.tab='met';save();render();toast('Preset: '+p.name);break}
  case'presave':{const nm=await promptBox('Preset nomi','',st.bpm+' BPM, '+st.n+'/'+st.d);if(nm==null)break;const name=nm.trim()||(st.bpm+' BPM, '+st.n+'/'+st.d);st.presets.push({id:uid(),name:name.slice(0,40),bpm:st.bpm,n:st.n,d:st.d,sub:st.sub,acc:st.acc.slice(),snd:st.snd});save();render();toast('Preset saqlandi');break}
  case'pren':{const p=st.presets.find(x=>x.id==id);if(!p)break;const nm=await promptBox('Preset nomi',p.name);if(nm&&nm.trim()){p.name=nm.trim().slice(0,40);save();render()}break}
  case'predel':{const i=st.presets.findIndex(x=>x.id==id);if(i<0)break;const p=st.presets.splice(i,1)[0];save();render();toast('Preset o‘chirildi',{undo:()=>{st.presets.splice(i,0,p);save();render()}});break}
  case'logdel':{const i=st.log.findIndex(x=>x.id==id);if(i<0)break;const l=st.log.splice(i,1)[0];save();render();toast('O‘chirildi',{undo:()=>{st.log.splice(i,0,l);save();render()}});break}
  case'logclr':{if(!await confirmBox('Mashqlar jurnali tozalansinmi?','Tozalash',true))break;const old=st.log;st.log=[];save();render();toast('Jurnal tozalandi',{undo:()=>{st.log=old;save();render()}});break}
  case'mic':if(mic){stopMic();tunMsg='';render()}else startMic();break;
  case'str':{const i=+v;const now=Date.now();st.tun.str=i;save();
   if(i>=0&&lastStr.i==i&&now-lastStr.t<500){const m=instStrings(st.tun.inst,st.tun.custom)[i];if(m!=null){st.tun.rn=noteName(m,false);refPlay(m)}}lastStr={i,t:now};
   $$('.mt-strs .chip',el).forEach(c=>c.classList.toggle('on',c.dataset.v==String(i)));break}
  case'sol':st.tun.sol=v=='1';save();render();break;
  case'a4':st.tun.a4=+v;save();render();break;
  case'wave':st.tun.wave=v;save();if(refO)refO.type=v;$$('[data-a=wave]',el).forEach(x=>x.classList.toggle('on',x.dataset.v==v));break;
  case'ref':if(refO)refStop();else{const m=parseNote(st.tun.rn);if(m!=null)refPlay(m)}break;
 }}
let lastStr={i:-9,t:0};
function onInput(e){const t=e.target,id=t.id;
 if(id=='mt-sl'){setBpm(+t.value,true);return}
 if(id=='mt-vol'){st.vol=+t.value;const v=$('mt-volv');if(v)v.textContent=Math.round(st.vol*100)+' %';saveD();return}
 if(id=='mt-svol'){st.svol=+t.value;const v=$('mt-svolv');if(v)v.textContent=Math.round(st.svol*100)+' %';saveD();return}
 if(id=='mt-a4'){st.tun.a4=+t.value;const v=$('mt-a4v');if(v)v.textContent=st.tun.a4;if(refO&&ac){const m=parseNote(st.tun.rn);if(m!=null)refO.frequency.setTargetAtTime(midiF(m,st.tun.a4),ac.currentTime,0.02)}saveD();return}
 if(id=='mt-rv'){st.tun.rv=+t.value;if(refG&&ac)refG.gain.setTargetAtTime(Math.max(0.0001,st.tun.rv*.5),ac.currentTime,0.03);saveD();return}}
function onChange(e){const t=e.target,id=t.id;const n=v=>{const x=pnum(v);return isNaN(x)?null:x};
 if(id=='mt-bpm'){const v=n(t.value);if(v==null){t.value=st.bpm;toast(BMIN+'–'+BMAX+' oralig‘ida son kiriting');return}setBpm(v,false);return}
 if(id=='mt-n'){const v=n(t.value);if(v!=null)setSig(Math.max(1,Math.min(16,v)),st.d);return}
 if(id=='mt-d'){setSig(st.n,+t.value);return}
 if(id=='mt-flc'){st.flash=t.checked;save();return}
 if(id=='mt-tron'){st.tr.on=t.checked;if(playing&&sstate){baseBpm=st.bpm;sstate.bar=0;lastBar=-1}save();render();return}
 if(id=='mt-trev'){const v=n(t.value);if(v!=null&&v>=1){st.tr.every=Math.min(64,Math.round(v));save();render()}return}
 if(id=='mt-trst'){const v=n(t.value);if(v!=null){st.tr.step=Math.max(-20,Math.min(40,Math.round(v)));save();render()}return}
 if(id=='mt-trmx'){const v=n(t.value);if(v!=null){st.tr.max=clampB(v);save();render()}return}
 if(id=='mt-gpon'){st.gap.on=t.checked;save();render();return}
 if(id=='mt-gpp'){const v=n(t.value);if(v!=null&&v>=1){st.gap.play=Math.min(16,Math.round(v));save();render()}return}
 if(id=='mt-gpm'){const v=n(t.value);if(v!=null&&v>=1){st.gap.mute=Math.min(16,Math.round(v));save();render()}return}
 if(id=='mt-tgt'){st.tgt=+t.value||0;tgtDone=false;save();render();return}
 if(id=='mt-inst'){st.tun.inst=t.value;st.tun.str=-1;hist=[];save();render();return}
 if(id=='mt-cust'){st.tun.custom=t.value.trim();const ok=instStrings('custom',st.tun.custom).length;st.tun.str=-1;save();render();if(st.tun.custom&&!ok)toast('Notalarni E3 A3 D4 ko‘rinishida yozing');return}
 if(id=='mt-rn'){st.tun.rn=t.value;save();if(refO){const m=parseNote(t.value);if(m!=null)refPlay(m)}return}
 if(id=='mt-a4'){save();render();return}}
function onKey(e){if(!vis||!el||el.hidden||document.querySelector('.modal,.pal'))return;const tg=e.target||{},tag=String(tg.tagName||'').toUpperCase();
 if(/^(INPUT|TEXTAREA|SELECT)$/.test(tag))return;if(/^(BUTTON|A|SUMMARY)$/.test(tag)&&(e.key==' '||e.key=='Enter'))return;if(tg.isContentEditable||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==' '||e.code=='Space'){if(e.repeat)return;e.preventDefault();toggle();return}
 if(st.ui.tab!='met')return;const k=(e.key||'').toLowerCase();
 if(k=='t'){e.preventDefault();tap()}else if(e.key=='ArrowUp'||e.key=='ArrowDown'){e.preventDefault();setBpm(curBpm()+(e.key=='ArrowUp'?1:-1)*(e.shiftKey?5:1),true)}}

FI.app('metronom',{
 init,
 onShow(){vis=true;if(!el)return;render();document.addEventListener('keydown',onKey)},
 onHide(){vis=false;document.removeEventListener('keydown',onKey);stop(true);stopMic();refStop();if(ac&&ac.state=='running'){try{ac.suspend()}catch(e){}}},
 summary(){const s=load(),td=today();const sec=s.log.filter(l=>l.d==td).reduce((a,l)=>a+l.sec,0);
  if(playing)return{value:(live||s.bpm)+' BPM',label:'metronom ishlayapti · '+s.n+'/'+s.d};
  return{value:sec?fmtS(sec):s.bpm+' BPM',label:sec?'bugun mashq qilindi':'oxirgi tezlik · '+s.n+'/'+s.d+(s.log.length?' · '+s.log.length+' ta mashq':'')}},
 _t:{tempoName,tapBpm,defAcc,trainerBpm,gapMuted,stepTick,planTicks,yin,noteInfo,parseNote,noteName,cents,midiF,nearestString,instStrings,median,fix,fmtS}
});
})();
