/* ====== Pianino — ekrandagi klaviatura, WebAudio sintez, yozib olish, o‘rganish, akkordlar, MIDI ====== */
(function(){'use strict';
const {S,$,$$,esc,num,uid,fshort,toast,confirmBox,promptBox,copy}=FI;
const KEY='pianino';
const TABS=[['chal','Chalish'],['org','O‘rganish'],['akk','Akkordlar'],['yoz','Yozuvlar'],['soz','Sozlamalar']];
const NOTE=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const NOTE_A=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const SOLF=['Do','Do♯','Re','Re♯','Mi','Fa','Fa♯','Sol','Sol♯','Lya','Lya♯','Si'];
const BLACK=[1,3,6,8,10];
const isBlack=m=>BLACK.includes(((m%12)+12)%12);
const TIMBRES=[['pianino','Pianino','Bolg‘acha zarbi, garmonikalar, asta so‘nish'],['organ','Organ','Uzluksiz, quvurli ovoz'],['sintez','Sintez','Arra to‘lqin va filtr — zamonaviy'],['qongiroq','Qo‘ng‘iroq','Metall jarangi, uzoq so‘nish'],['marimba','Marimba','Yog‘och, qisqa va yumshoq']];
const OPT_DEF={timbre:'pianino',vol:0.75,rev:0.18,oct:2,start:4,kw:'auto',names:'harf',keys:true,dyn:true,sus:'hold',tr:0,octIgnore:false,mode:'kutish',showNext:true};

/* ---------- nazariya ---------- */
const freq=m=>440*Math.pow(2,(m-69)/12);
const octOf=m=>Math.floor(m/12)-1;
function noteName(m,sys){const n=((m%12)+12)%12;if(sys=='solf')return SOLF[n]+octOf(m);return NOTE[n]+octOf(m)}
function parseNote(s){const x=/^([A-Ga-g])(#|♯|b|♭)?(-?\d)$/.exec(String(s).trim());if(!x)return null;let n=NOTE_A.indexOf(x[1].toUpperCase());if(x[2]=='#'||x[2]=='♯')n++;if(x[2]=='b'||x[2]=='♭')n--;return(+x[3]+1)*12+n}
/* klaviatura: ikki qator (kod — tugma o‘rni, tartib bo‘yicha emas, shuning uchun kirill tartibida ham ishlaydi) */
const KMAP={KeyZ:0,KeyS:1,KeyX:2,KeyD:3,KeyC:4,KeyV:5,KeyG:6,KeyB:7,KeyH:8,KeyN:9,KeyJ:10,KeyM:11,Comma:12,KeyL:13,Period:14,Semicolon:15,Slash:16,
 KeyQ:12,Digit2:13,KeyW:14,Digit3:15,KeyE:16,KeyR:17,Digit5:18,KeyT:19,Digit6:20,KeyY:21,Digit7:22,KeyU:23,KeyI:24,Digit9:25,KeyO:26,Digit0:27,KeyP:28,BracketLeft:29,Equal:30,BracketRight:31};
const CODE_LBL={Comma:',',Period:'.',Semicolon:';',Slash:'/',BracketLeft:'[',BracketRight:']',Equal:'='};
const codeLabel=c=>CODE_LBL[c]||c.replace(/^Key|^Digit/,'');
/* har bir nota uchun bitta (afzal) tugma: yuqori qator ustun */
function keyLabels(base){const o={};for(const[c,off]of Object.entries(KMAP)){const m=base+off;if(!o[m]||/^Key[QWERTYUIOP]|^Digit|^Bracket|^Equal/.test(c))o[m]=codeLabel(c)}return o}
const CHORDS=[['maj','Major','',[0,4,7]],['min','Minor','m',[0,3,7]],['7','Septakkord','7',[0,4,7,10]],['maj7','Katta septakkord','maj7',[0,4,7,11]],['m7','Minor septakkord','m7',[0,3,7,10]],['dim','Kamaytirilgan','dim',[0,3,6]],['aug','Orttirilgan','aug',[0,4,8]],['sus2','Sus2','sus2',[0,2,7]],['sus4','Sus4','sus4',[0,5,7]]];
function chordNotes(root,type,inv){const c=CHORDS.find(x=>x[0]==type)||CHORDS[0];const ns=c[3].map(i=>root+i);for(let k=0;k<(inv||0)%ns.length;k++)ns.push(ns.shift()+12);return ns}
function identifyChord(ms){const pcs=[...new Set(ms.map(m=>((m%12)+12)%12))].sort((a,b)=>a-b);if(pcs.length<3)return null;const bass=((Math.min(...ms)%12)+12)%12;
 const order=[bass].concat(pcs.filter(p=>p!=bass));
 for(const r of order)for(const c of CHORDS){const set=c[3].map(i=>(r+i)%12).sort((a,b)=>a-b);if(set.length==pcs.length&&set.every((x,i)=>x==pcs[i]))return{root:r,type:c[0],name:NOTE[r]+c[2],inv:r!=bass}}
 return null}
/* yozuv: tugma bosilishi va qo‘yib yuborilishi vaqtlari (ms) */
function recNew(t0){return{t0,on:{},notes:[]}}
function recOn(r,m,t,v){if(r.on[m])recOff(r,m,t);r.on[m]={t:t-r.t0,v:v==null?0.8:v}}
function recOff(r,m,t){const o=r.on[m];if(!o)return;delete r.on[m];r.notes.push({m,t:o.t,d:Math.max(30,t-r.t0-o.t),v:o.v})}
function recEnd(r,t){for(const m of Object.keys(r.on))recOff(r,+m,t);r.notes.sort((a,b)=>a.t-b.t||a.m-b.m);const dur=r.notes.reduce((x,n)=>Math.max(x,n.t+n.d),0);return{notes:r.notes,dur}}
/* ijro jadvali: tempo (1 = asl) bo‘yicha */
function schedule(notes,tempo){tempo=tempo>0?tempo:1;const ev=[];for(const n of notes){ev.push({at:n.t/tempo,on:true,m:n.m,v:n.v});ev.push({at:(n.t+n.d)/tempo,on:false,m:n.m})}return ev.sort((a,b)=>a.at-b.at||(a.on?1:-1))}
const fmtMs=ms=>{const s=Math.round(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
/* kuylar: "nota:davomiylik(chorak)" — xalq og‘zaki ijodi / mualliflik huquqi muddati tugagan yoki shu ilova uchun yozilgan */
const SONGS=[
 ['gamma','Do major gammasi','Mashq · barmoqlarni qizdirish',100,'C4 D4 E4 F4 G4 A4 B4 C5 C5 B4 A4 G4 F4 E4 D4 C4:2'],
 ['lyamin','Lya minor gammasi','Mashq · garmonik minor',100,'A3 B3 C4 D4 E4 F4 G#4 A4 A4 G#4 F4 E4 D4 C4 B3 A3:2'],
 ['yulduz','Yulduzcha','Fransuz xalq kuyi (XVIII asr)',100,'C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2 G4 G4 F4 F4 E4 E4 D4:2 G4 G4 F4 F4 E4 E4 D4:2 C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2'],
 ['qasida','Quvonch qasidasi','L. van Betxoven, 9-simfoniya (1824)',110,'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:0.5 D4:2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:0.5 C4:2'],
 ['jak','Aka Jak','Fransuz xalq kuyi “Frère Jacques”',110,'C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4:2 E4 F4 G4:2 G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4 C4 G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4 C4 C4 G3 C4:2 C4 G3 C4:2'],
 ['qozi','Kichkina qo‘zichoq','Amerika bolalar qo‘shig‘i (XIX asr)',110,'E4 D4 C4 D4 E4 E4 E4:2 D4 D4 D4:2 E4 G4 G4:2 E4 D4 C4 D4 E4 E4 E4 E4 D4 D4 E4 D4 C4:4'],
 ['qongiroq','Qo‘ng‘iroqchalar','J. Pierpont, 1857',120,'E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:0.5 E4:4 F4 F4 F4:1.5 F4:0.5 F4 E4 E4 E4:0.5 E4:0.5 E4 D4 D4 E4 D4:2 G4:2'],
 ['bahor','Bahor kuyi','Shu ilova uchun yozilgan mashq · pentatonika',96,'C4 D4 E4 G4 A4:2 G4 E4 D4:2 E4 G4 A4 C5 A4:2 G4:2 E4 D4 C4 D4 E4:2 D4 C4 C4:4'],
 ['dutor','Dutor mashqi','Shu ilova uchun yozilgan · sharqona ohang',92,'D4:0.5 E4:0.5 F4 E4:0.5 D4:0.5 C#4 D4:2 F4:0.5 G4:0.5 A4 G4:0.5 F4:0.5 E4 D4:2 A4 A#4:0.5 A4:0.5 G4 F4 E4:0.5 F4:0.5 E4:0.5 D4:0.5 C#4 D4:3'],
 ['arpedjio','Arpedjio mashqi','Shu ilova uchun yozilgan · C–F–G–C',104,'C4 E4 G4 C5 G4 E4 F4 A4 C5 F5 C5 A4 G4 B4 D5 G5 D5 B4 C4 E4 G4 C5:3'],
 ['qadam','Qadam-baqadam','Shu ilova uchun yozilgan · qo‘shni notalar',90,'C4 D4 C4 D4 E4:2 D4 E4 F4 E4 D4:2 E4 F4 G4 F4 E4 D4 C4:4']];
function parseSong(str){return String(str).trim().split(/\s+/).map(tok=>{const[n,b]=tok.split(':');const m=parseNote(n);return{m,b:b?+b:1}}).filter(x=>x.m!=null&&x.b>0)}
const songById=id=>SONGS.find(s=>s[0]==id)||SONGS[0];
function stars(acc,errs){return acc>=0.97&&errs<=1?3:acc>=0.85?2:1}

/* ---------- audio ---------- */
let AC=null,master=null,bus=null,wet=null,comp=null,waves={};const voices=new Map();let susOn=false;const sustained=new Set();const holds=new Map();
function audio(){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
 if(!AC){try{AC=new C({latencyHint:'interactive'})}catch(e){try{AC=new C()}catch(_){return null}}
  comp=AC.createDynamicsCompressor();try{comp.threshold.value=-14;comp.ratio.value=5;comp.attack.value=0.003;comp.release.value=0.2}catch(e){}
  master=AC.createGain();master.gain.value=O().vol;master.connect(comp);comp.connect(AC.destination);
  bus=AC.createGain();bus.connect(master);
  try{const cv=AC.createConvolver();const len=Math.floor(AC.sampleRate*2.2)||1;const buf=AC.createBuffer(2,len,AC.sampleRate||44100);for(let ch=0;ch<2;ch++){const d=buf.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2)}cv.buffer=buf;wet=AC.createGain();wet.gain.value=O().rev;bus.connect(cv);cv.connect(wet);wet.connect(master)}catch(e){wet=null}
  waves={}}
 if(AC.state=='suspended'&&AC.resume)AC.resume().catch(()=>{});return AC}
function wave(k){if(waves[k])return waves[k];const N=24,re=new Float32Array(N),im=new Float32Array(N);
 if(k=='pn'){for(let n=1;n<N;n++)im[n]=(n==1?1:0.55/Math.pow(n,1.35))*(n%7==0?0.3:1)}
 else if(k=='org'){const dr={1:1,2:0.75,3:0.55,4:0.5,6:0.3,8:0.25,10:0.12,12:0.08,16:0.05};for(const n in dr)im[n]=dr[n]}
 try{waves[k]=AC.createPeriodicWave(re,im)}catch(e){waves[k]=null}return waves[k]}
const ramp=(p,v,t)=>{try{p.setValueAtTime(v,t)}catch(e){p.value=v}};
function mkVoice(m,vel){const A=AC;const t=A.currentTime;const f=freq(m+O().tr);const tb=O().timbre;
 const g=A.createGain();g.gain.value=0;g.connect(bus);const nodes=[];let rel=0.12,end=0;
 const osc=(type,fr,det,dest,w)=>{const o=A.createOscillator();if(w&&o.setPeriodicWave)o.setPeriodicWave(w);else o.type=type||'sine';o.frequency.value=fr;if(det&&o.detune)o.detune.value=det;o.connect(dest);o.start(t);nodes.push(o);return o};
 const env=(peak,a,d,s,dec)=>{const p=g.gain;ramp(p,0,t);p.linearRampToValueAtTime(peak,t+a);if(dec){p.exponentialRampToValueAtTime(Math.max(peak*s,0.0002),t+a+d);p.exponentialRampToValueAtTime(0.0001,t+dec)}else p.setTargetAtTime(peak*s,t+a,d/3)};
 const pk=0.26*vel;
 if(tb=='pianino'){const lp=A.createBiquadFilter();lp.type='lowpass';ramp(lp.frequency,Math.min(15000,f*16),t);lp.frequency.exponentialRampToValueAtTime(Math.max(f*2.2,350),t+1.4);lp.connect(g);nodes.push(lp);
  const w=wave('pn');osc('triangle',f,-3,lp,w);osc('triangle',f,3.5,lp,w);
  const dec=Math.max(0.8,4.2-(m-48)*0.06);env(pk*1.15,0.004,0.22,0.38,dec);end=t+dec+0.05;rel=0.16}
 else if(tb=='organ'){const w=wave('org');osc('sine',f,0,g,w);osc('sine',f,5,g,w);env(pk*0.7,0.018,0.05,0.92,0);rel=0.07}
 else if(tb=='sintez'){const lp=A.createBiquadFilter();lp.type='lowpass';try{lp.Q.value=7}catch(e){}ramp(lp.frequency,Math.min(12000,f*10),t);lp.frequency.setTargetAtTime(Math.max(f*2,500),t+0.02,0.25);lp.connect(g);nodes.push(lp);
  osc('sawtooth',f,-8,lp);osc('sawtooth',f,8,lp);osc('square',f/2,0,lp);env(pk*0.55,0.012,0.3,0.65,0);rel=0.28}
 else if(tb=='qongiroq'){const P=[[1,1,1],[2.76,0.55,0.55],[5.4,0.35,0.35],[8.93,0.22,0.22],[2,0.3,0.8]];const dec=Math.max(1.2,5-(m-60)*0.05);
  for(const[r,a,dr]of P){const gg=A.createGain();ramp(gg.gain,a,t);gg.gain.exponentialRampToValueAtTime(0.0001,t+dec*dr);gg.connect(g);nodes.push(gg);osc('sine',f*r,0,gg)}
  env(pk*0.9,0.002,0.1,0.8,dec);end=t+dec+0.05;rel=0.5}
 else{const dec=Math.max(0.35,1.1-(m-60)*0.012);const gg=A.createGain();ramp(gg.gain,0.5,t);gg.gain.exponentialRampToValueAtTime(0.0001,t+0.09);gg.connect(g);nodes.push(gg);
  osc('sine',f,0,g);osc('sine',f*3.93,0,gg);osc('sine',f*10,0,gg);env(pk*1.1,0.003,0.12,0.4,dec);end=t+dec+0.05;rel=0.08}
 if(end)for(const n of nodes)if(n.stop)try{n.stop(end)}catch(e){}
 return{g,nodes,rel,end,m,t0:t}}
function killVoice(v,fast){if(!v||!AC)return;const t=AC.currentTime;const r=fast?0.03:v.rel;const p=v.g.gain;
 try{if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(t);else{p.cancelScheduledValues(t);ramp(p,p.value,t)}p.setTargetAtTime(0,t,r/3)}catch(e){}
 for(const n of v.nodes)if(n.stop)try{n.stop(t+r*3+0.05)}catch(e){}
 setTimeout(()=>{try{v.g.disconnect()}catch(e){}},(r*3+0.2)*1000)}
/* nota boshlash/tugatish (src — kim bosdi: ko‘rsatkich, klaviatura, MIDI, ijro) */
function noteOn(m,vel,src){if(m<12||m>120)return;const A=audio();
 const h=holds.get(m)||0;holds.set(m,h+1);sustained.delete(m);
 if(A){const old=voices.get(m);if(old)killVoice(old,true);if(voices.size>=28){const first=voices.keys().next().value;killVoice(voices.get(first),true);voices.delete(first)}
  try{voices.set(m,mkVoice(m,vel==null?0.8:vel))}catch(e){}}
 keyVis(m,true);lastNote=m;showNow();
 if(rec&&src!='play')recOn(rec,m,performance.now(),vel);
 if(src!='play'&&src!='demo')learnHit(m);if(st&&st.ui.tab=='akk'&&src!='play')showDetect()}
function noteOff(m,src){const h=(holds.get(m)||0)-1;if(h>0){holds.set(m,h);return}holds.delete(m);
 if(rec&&src!='play')recOff(rec,m,performance.now());
 if(susOn&&src!='play'&&src!='demo'){sustained.add(m);keyVis(m,false);return}
 const v=voices.get(m);if(v){killVoice(v);voices.delete(m)}keyVis(m,false);if(st&&st.ui.tab=='akk')showDetect()}
function setSus(on){susOn=on;if(!on){for(const m of sustained)if(!holds.get(m)){const v=voices.get(m);if(v){killVoice(v);voices.delete(m)}}sustained.clear()}const b=$('pn-sus');if(b){b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}}
function allOff(){for(const v of voices.values())killVoice(v,true);voices.clear();holds.clear();sustained.clear();ptr.clear();kdown.clear();$$('#pn-kb .on',el).forEach(k=>k.classList.remove('on'))}
function keyVis(m,on){const k=el&&el.querySelector(`#pn-kb [data-m="${m}"]`);if(k)k.classList.toggle('on',on)}

/* ---------- holat ---------- */
let st=null,el=null,visible=false,keyOn=false,rec=null,recT=null,lastNote=-1,player=null,L=null,demoT=[],midi=null;
const ptr=new Map(),kdown=new Map();
const O=()=>(st||{opt:OPT_DEF}).opt;
function load(){let s=S.get(KEY,null);if(!s||typeof s!='object')s={};s.opt=Object.assign({},OPT_DEF,s.opt||{});const o=s.opt;
 if(!TIMBRES.some(t=>t[0]==o.timbre))o.timbre='pianino';o.vol=Math.min(1,Math.max(0,+o.vol||0));o.rev=Math.min(0.6,Math.max(0,+o.rev||0));
 if(![2,3,4].includes(o.oct))o.oct=2;o.start=Math.min(6,Math.max(1,o.start|0||4));if(!['auto','tor','keng'].includes(o.kw))o.kw='auto';if(!['harf','solf','yoq'].includes(o.names))o.names='harf';
 o.tr=Math.max(-12,Math.min(12,o.tr|0));if(!['hold','toggle'].includes(o.sus))o.sus='hold';
 s.recs=Array.isArray(s.recs)?s.recs.filter(r=>r&&Array.isArray(r.n)):[];s.best=s.best&&typeof s.best=='object'?s.best:{};
 s.ui=Object.assign({tab:'chal',song:'gamma',root:0,ct:'maj',inv:0,tempo:1},s.ui||{});if(!TABS.some(t=>t[0]==s.ui.tab))s.ui.tab='chal';
 s.plays=s.plays|0;return s}
const save=()=>{if(st)S.set(KEY,st)};
const base=()=>(O().start+1)*12;
const range=()=>{const b=base();return[b,b+O().oct*12]};

/* ---------- ko‘rinish ---------- */
const CSS=`<style>
#pianino .pn-tabs{margin-bottom:14px}
#pianino .pn-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px}
#pianino .pn-bar .seg button{min-height:36px;padding:4px 10px}
#pianino .pn-now{display:flex;align-items:baseline;gap:10px;min-height:34px;margin:0 0 8px}
#pianino .pn-now b{font:700 26px/1 'Geist Mono',ui-monospace,monospace}
#pianino .pn-sc{position:relative;border-radius:12px;background:var(--ink);padding:10px 8px 8px;overscroll-behavior-x:contain}
#pianino .pn-kb{position:relative;display:flex;height:var(--kh,190px);width:max(100%,calc(var(--nw)*var(--kmin)));user-select:none;-webkit-user-select:none;touch-action:none}
#pianino .pk{position:relative;border:0;padding:0;margin:0;min-height:0;min-width:0;border-radius:0 0 7px 7px;cursor:pointer;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:2px;padding-bottom:8px;font:600 11px/1.1 'Geist Mono',ui-monospace,monospace;-webkit-tap-highlight-color:transparent}
#pianino .pk.w{flex:1 1 0;background:linear-gradient(#f4f4f2,#fff 70%,#e9e9e6);color:#555;box-shadow:inset 0 -6px 0 #d8d8d4,inset -1px 0 0 #bbb;z-index:1}
#pianino .pk.b{position:absolute;top:0;height:62%;background:linear-gradient(#3a3b3f,#151618 80%);color:#ccc;z-index:2;box-shadow:inset 0 -5px 0 #000,0 2px 3px #0006;border-radius:0 0 5px 5px;font-size:10px;padding-bottom:6px}
#pianino .pk.w:hover{background:linear-gradient(#ececea,#f8f8f6)}
#pianino .pk.b:hover{background:linear-gradient(#45464b,#1e1f22)}
#pianino .pk.on.w{background:linear-gradient(color-mix(in srgb,var(--acc) 40%,#fff),color-mix(in srgb,var(--acc) 25%,#fff));box-shadow:inset 0 -2px 0 #d8d8d4}
#pianino .pk.on.b{background:linear-gradient(var(--acc),color-mix(in srgb,var(--acc) 60%,#000));box-shadow:inset 0 -2px 0 #000}
#pianino .pk.nx.w{background:linear-gradient(#fff,color-mix(in srgb,#2ecc71 45%,#fff))}
#pianino .pk.nx.b{background:linear-gradient(#1f6f43,#2ecc71)}
#pianino .pk.ch.w{background:linear-gradient(#fff,color-mix(in srgb,var(--info) 40%,#fff))}
#pianino .pk.ch.b{background:linear-gradient(#123,var(--info))}
#pianino .pk .kl{opacity:.55;font-weight:500}
#pianino .pk.c0 .nn{color:var(--acc2)}
#pianino .pk:focus-visible{outline:3px solid var(--acc);outline-offset:-3px}
#pianino .pn-nav{display:flex;gap:8px;align-items:center;margin-top:8px}
#pianino .pn-nav input{flex:1}
#pianino .pn-ctl{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px}
#pianino .pn-ctl button.on{background:var(--ink);color:var(--bg)}
#pianino .pn-ctl .rec.on{background:var(--bad);color:#fff}
#pianino .pn-dot{display:inline-block;width:10px;height:10px;border-radius:50%;background:currentColor;margin-right:6px;vertical-align:-1px}
#pianino .rec.on .pn-dot{animation:pnBl 1s steps(2) infinite}
#pianino .pn-song{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}
#pianino .pn-song button{background:var(--soft);color:var(--ink);text-align:left;white-space:normal;display:flex;flex-direction:column;align-items:flex-start;gap:2px;border:2px solid transparent;font-weight:600;min-height:64px}
#pianino .pn-song button.on{border-color:var(--acc)}
#pianino .pn-song small{font-weight:400;color:var(--mut);font-size:12px}
#pianino .pn-song .stz{color:var(--warn);font-size:13px}
#pianino .pn-roll{display:flex;gap:4px;overflow:hidden;padding:6px 0;min-height:44px;align-items:center}
#pianino .pn-roll span{flex:none;border-radius:8px;padding:4px 8px;background:var(--soft);font:600 14px/1.2 'Geist Mono',monospace;color:var(--mut)}
#pianino .pn-roll span.ok{background:color-mix(in srgb,var(--ok) 20%,var(--card));color:var(--ok)}
#pianino .pn-roll span.cur{background:var(--accb,var(--acc));color:#fff;transform:scale(1.12)}
#pianino .pn-prog{height:8px;border-radius:5px;background:var(--soft2);overflow:hidden}
#pianino .pn-prog i{display:block;height:100%;background:var(--ok);transition:width .2s}
#pianino .pn-cg{display:flex;flex-wrap:wrap;gap:6px}
#pianino .pn-cg button{min-width:52px}
#pianino .pn-big{font:700 clamp(30px,6vw,46px)/1.05 'Geist Mono',ui-monospace,monospace}
#pianino .pn-set .lbl{font-size:13px;color:var(--mut);margin:14px 0 5px;display:block}
#pianino .pn-set .lbl:first-child{margin-top:0}
#pianino .pn-set .seg{display:flex}#pianino .pn-set .seg button{flex:1 1 auto;padding:6px 10px}
#pianino .pn-rng{display:flex;align-items:center;gap:10px}#pianino .pn-rng input{flex:1}#pianino .pn-rng output{min-width:52px;text-align:right;font-variant-numeric:tabular-nums}
#pianino .pn-rl li{flex-wrap:wrap}
#pianino .pn-rl .grow{min-width:150px}
@keyframes pnBl{50%{opacity:.2}}
html.nomotion #pianino .rec.on .pn-dot{animation:none}html.nomotion #pianino .pn-prog i{transition:none}
@media(max-width:520px){#pianino .pn-kb{--kh:160px}#pianino .pk{font-size:10px}#pianino .pk.b{font-size:9px}#pianino .pn-song{grid-template-columns:1fr}}
</style>`;
function render(){if(!el)return;el.innerHTML=CSS+`<div class="head"><div><h2>Pianino</h2><p class="sub">Ekrandagi yoki kompyuter klaviaturasida chaling: 5 xil tembr, pedal, akkordlar, kuylarni o‘rganish va yozib olish.</p></div></div>
 <div class="seg pn-tabs" role="tablist" id="pn-tabs" aria-label="Pianino bo‘limlari">${TABS.map(([k,l])=>`<button type="button" role="tab" data-a="tab" data-t="${k}" class="${st.ui.tab==k?'on':''}" aria-selected="${st.ui.tab==k}">${l}</button>`).join('')}</div><div id="pn-body" role="tabpanel"></div>`;draw()}
function draw(){const B=$('pn-body');if(!B)return;({chal:drawPlay,org:drawLearn,akk:drawChords,yoz:drawRecs,soz:drawOpts})[st.ui.tab](B);hiliteAll()}
function setTab(t){if(!TABS.some(x=>x[0]==t))return;stopDemo();if(t!='org')L=null;allOff();st.ui.tab=t;save();render()}
function kbHtml(){const o=O();const[lo,hi]=range();const labels=o.keys?keyLabels(base()):{};const whites=[];for(let m=lo;m<=hi;m++)if(!isBlack(m))whites.push(m);const nw=whites.length;
 const kmin=o.kw=='tor'?26:o.kw=='keng'?48:34;const wpc=100/nw;let h='',wi=0;
 for(let m=lo;m<=hi;m++){const nm=o.names=='yoq'?'':esc(noteName(m,o.names=='solf'?'solf':'harf'));const kl=labels[m]?`<span class="kl">${esc(labels[m])}</span>`:'';const al=`${noteName(m,'harf')}${o.names=='solf'?' ('+noteName(m,'solf')+')':''}${labels[m]?', tugma '+labels[m]:''}`;
  if(isBlack(m)){const left=wi*wpc-wpc*0.31;h+=`<button type="button" class="pk b" data-m="${m}" style="left:${left.toFixed(3)}%;width:${(wpc*0.62).toFixed(3)}%" aria-label="${esc(al)}" tabindex="-1">${kl}<span class="nn">${o.names=='yoq'?'':esc(o.names=='solf'?SOLF[m%12]:NOTE[m%12])}</span></button>`}
  else{h+=`<button type="button" class="pk w${m%12==0?' c0':''}" data-m="${m}" aria-label="${esc(al)}" tabindex="-1">${kl}<span class="nn">${nm}</span></button>`;wi++}}
 return`<div class="scroll pn-sc" id="pn-sc"><div class="pn-kb" id="pn-kb" style="--nw:${nw};--kmin:${kmin}px" role="group" aria-label="Klaviatura: ${esc(noteName(lo,'harf'))} dan ${esc(noteName(hi,'harf'))} gacha">${h}</div></div>`}
function barHtml(){const o=O();return`<div class="pn-bar"><div class="seg" role="radiogroup" aria-label="Tembr">${TIMBRES.map(t=>`<button type="button" role="radio" aria-checked="${o.timbre==t[0]}" data-a="opt" data-k="timbre" data-v="${t[0]}" class="${o.timbre==t[0]?'on':''}" title="${esc(t[2])}">${t[1]}</button>`).join('')}</div>
 <div class="row tight"><button type="button" class="ghost sm" data-a="oct" data-d="-1" aria-label="Oktavani pasaytirish" title="Oktava pastga (←)">−</button><span class="small" style="min-width:86px;text-align:center">Oktava <b>${o.start}</b>–<b>${o.start+o.oct-1}</b></span><button type="button" class="ghost sm" data-a="oct" data-d="1" aria-label="Oktavani ko‘tarish" title="Oktava yuqoriga (→)">+</button></div>
 <button type="button" class="ghost sm${susOn?' on':''}" id="pn-sus" data-a="sus" aria-pressed="${susOn}" title="Pedal (Probel)">Pedal</button></div>`}
function nowHtml(){return`<div class="pn-now" aria-live="off"><b id="pn-nn">${lastNote>=0?esc(noteName(lastNote,O().names=='solf'?'solf':'harf')):'—'}</b><span class="muted small" id="pn-nf">${lastNote>=0?num(freq(lastNote+O().tr),1)+' Hz':'Klavishni bosing'}</span><span class="muted small" id="pn-rt"></span></div>`}
function showNow(){const a=$('pn-nn'),b=$('pn-nf');if(!a||lastNote<0)return;a.textContent=noteName(lastNote,O().names=='solf'?'solf':'harf');b.textContent=num(freq(lastNote+O().tr),1)+' Hz'+(O().tr?' (transpozitsiya '+(O().tr>0?'+':'')+O().tr+')':'')}
const navHtml=()=>`<div class="pn-nav" id="pn-navw"><span class="muted tiny">Surish</span><input type="range" id="pn-nav" min="0" max="100" value="0" aria-label="Klaviaturani surish"></div>`;
function drawPlay(B){const o=O();B.innerHTML=barHtml()+nowHtml()+kbHtml()+navHtml()+`
 <div class="pn-ctl"><button type="button" class="ghost rec${rec?' on':''}" data-a="rec" aria-pressed="${!!rec}"><span class="pn-dot"></span>${rec?'Yozuvni to‘xtatish':'Yozib olish'}</button><span class="muted small" id="pn-rec">${rec?'Yozilmoqda…':''}</span>
 <span class="grow"></span><label class="small row tight">Ovoz <input type="range" min="0" max="100" value="${Math.round(o.vol*100)}" data-k="vol" aria-label="Ovoz balandligi" style="width:110px"></label></div>
 <div class="row tight" style="margin-top:10px"><button type="button" class="ghost sm" data-a="midi">${midi?'MIDI ulangan':'MIDI qurilmani ulash'}</button><button type="button" class="ghost sm" data-a="tab" data-t="soz">Sozlamalar</button></div>
 <p class="muted tiny">Kompyuterda: pastki qator <kbd>Z</kbd>…<kbd>/</kbd> va yuqori qator <kbd>Q</kbd>…<kbd>]</kbd> (raqamlar — qora klavishlar), <kbd>Probel</kbd> — pedal, <kbd>←</kbd> <kbd>→</kbd> — oktava. Bir nechta barmoq bilan akkord chalish mumkin.</p>`;navInit()}
function navInit(){const sc=$('pn-sc'),nv=$('pn-nav'),w=$('pn-navw');if(!sc||!nv||!w)return;const over=(sc.scrollWidth||0)>(sc.clientWidth||0)+4;w.hidden=!over;nv.value=0}
function drawLearn(B){const o=O();const s=songById(st.ui.song);const notes=parseSong(s[4]);const bst=st.best[s[0]];
 B.innerHTML=`<div class="pn-song" role="listbox" aria-label="Kuylar">${SONGS.map(x=>{const b=st.best[x[0]];return`<button type="button" role="option" aria-selected="${x[0]==s[0]}" data-a="song" data-id="${x[0]}" class="${x[0]==s[0]?'on':''}">${esc(x[1])}<small>${esc(x[2])}</small>${b?`<span class="stz">${'★'.repeat(b.stars)}${'☆'.repeat(3-b.stars)} · ${Math.round(b.acc*100)} %</span>`:''}</button>`}).join('')}</div>
 <div class="box" style="margin-top:12px"><div class="row between"><div><b>${esc(s[1])}</b> <span class="muted small">· ${notes.length} nota · ${s[3]} zarba/daq</span></div>${bst?`<span class="muted small">Eng yaxshi: ${Math.round(bst.acc*100)} %, ${fmtMs(bst.ms)}</span>`:''}</div>
 <div class="seg" style="margin-top:8px" role="radiogroup" aria-label="Rejim">${[['kutish','To‘g‘ri notani kutish'],['erkin','Erkin (xato hisoblanmaydi)']].map(([k,l])=>`<button type="button" role="radio" aria-checked="${o.mode==k}" data-a="opt" data-k="mode" data-v="${k}" class="${o.mode==k?'on':''}">${l}</button>`).join('')}</div>
 <div class="pn-roll" id="pn-roll" aria-live="polite"></div><div class="pn-prog"><i id="pn-pg" style="width:0%"></i></div>
 <div class="row" style="margin-top:10px"><button type="button" data-a="lstart">${L&&!L.done?'Qaytadan':'Boshlash'}</button><button type="button" class="ghost" data-a="demo">${demoT.length?'Namoyishni to‘xtatish':'Eshitib ko‘rish'}</button><span class="muted small" id="pn-ls"></span></div></div>
 ${barHtml()}${kbHtml()}${navHtml()}
 <label class="ck"><input type="checkbox" data-k="octIgnore" ${o.octIgnore?'checked':''}>Oktavani hisobga olmaslik (istalgan “Do” to‘g‘ri)</label>`;
 navInit();drawRoll()}
function drawRoll(){const R=$('pn-roll');if(!R)return;const s=songById(st.ui.song);const notes=parseSong(s[4]);const i=L?L.i:0;const sys=O().names=='solf'?'solf':'harf';
 const from=Math.max(0,i-2),to=Math.min(notes.length,from+10);let h='';for(let k=from;k<to;k++)h+=`<span class="${k<i?'ok':k==i&&L&&!L.done?'cur':''}">${esc(noteName(notes[k].m,sys))}</span>`;
 R.innerHTML=h||'<span>—</span>';const pg=$('pn-pg');if(pg)pg.style.width=(notes.length?Math.round(i/notes.length*100):0)+'%';
 const ls=$('pn-ls');if(ls){if(!L)ls.textContent='Boshlash tugmasini bosing — keyingi klavish yashil bo‘ladi';else if(L.done)ls.textContent='Tayyor!';else ls.textContent=`${L.i} / ${notes.length} · xato: ${L.bad}`}}
function learnStart(){stopDemo();const s=songById(st.ui.song);const notes=parseSong(s[4]);fitRange(notes.map(n=>n.m));L={id:s[0],notes,i:0,bad:0,ok:0,t0:0,done:false};draw()}
function fitRange(ms){const o=O();const lo=Math.min(...ms),hi=Math.max(...ms);const[a,b]=range();if(lo>=a&&hi<=b)return;let start=octOf(lo);let oct=Math.max(o.oct,octOf(hi)-start+1);o.start=Math.max(1,Math.min(6,start));o.oct=Math.min(4,oct);save()}
function learnHit(m){if(!L||L.done||st.ui.tab!='org')return;const exp=L.notes[L.i].m;const good=m==exp||(O().octIgnore&&(m-exp)%12==0);
 if(!L.t0)L.t0=Date.now();
 if(good){L.i++;L.ok++;if(L.i>=L.notes.length){L.done=true;const ms=Date.now()-L.t0;const acc=L.ok/(L.ok+L.bad);const sz=stars(acc,L.bad);const prev=st.best[L.id];
   if(!prev||acc>prev.acc||(acc==prev.acc&&ms<prev.ms))st.best[L.id]={acc,ms,stars:sz,at:Date.now()};st.plays++;save();
   toast(`Barakalla! ${'★'.repeat(sz)} · aniqlik ${Math.round(acc*100)} % · ${fmtMs(ms)}`);setTimeout(()=>{if(st.ui.tab=='org')draw()},50)}}
 else if(O().mode=='kutish')L.bad++;
 drawRoll();hiliteAll()}
function demo(){if(demoT.length){stopDemo();draw();return}const s=songById(st.ui.song);const notes=parseSong(s[4]);fitRange(notes.map(n=>n.m));const beat=60000/s[3];let t=0;draw();
 notes.forEach((n,k)=>{const at=t,d=n.b*beat;demoT.push(setTimeout(()=>noteOn(n.m,0.8,'demo'),at));demoT.push(setTimeout(()=>noteOff(n.m,'demo'),at+d*0.9));t+=d});
 demoT.push(setTimeout(()=>{demoT=[];if(st.ui.tab=='org')draw()},t+50));const b=el.querySelector('[data-a="demo"]');if(b)b.textContent='Namoyishni to‘xtatish'}
function stopDemo(){if(!demoT.length)return;demoT.forEach(clearTimeout);demoT=[];allOff()}
function hiliteAll(){if(!el)return;$$('#pn-kb .nx,#pn-kb .ch',el).forEach(k=>k.classList.remove('nx','ch'));
 if(st.ui.tab=='org'&&L&&!L.done&&O().showNext){const k=el.querySelector(`#pn-kb [data-m="${L.notes[L.i].m}"]`);if(k)k.classList.add('nx')}
 if(st.ui.tab=='akk')for(const m of curChord()){const k=el.querySelector(`#pn-kb [data-m="${m}"]`);if(k)k.classList.add('ch')}}
function curChord(){const[lo]=range();let root=lo+st.ui.root;return chordNotes(root,st.ui.ct,st.ui.inv)}
function drawChords(B){const u=st.ui;const c=CHORDS.find(x=>x[0]==u.ct)||CHORDS[0];const ns=curChord();const sys=O().names=='solf'?'solf':'harf';
 B.innerHTML=`<div class="grid g2"><div class="box stack"><div class="pn-big">${esc(NOTE[u.root]+c[2])}</div><div class="muted small">${esc(c[1])} · ${ns.map(m=>esc(noteName(m,sys))).join(' – ')}</div>
  <span class="muted tiny">Asosiy nota</span><div class="pn-cg">${NOTE.map((n,i)=>`<button type="button" class="${u.root==i?'':'ghost '}sm" data-a="root" data-v="${i}" aria-pressed="${u.root==i}">${esc(O().names=='solf'?SOLF[i]:n)}</button>`).join('')}</div>
  <span class="muted tiny">Turi</span><div class="pn-cg">${CHORDS.map(x=>`<button type="button" class="${u.ct==x[0]?'':'ghost '}sm" data-a="ct" data-v="${x[0]}" aria-pressed="${u.ct==x[0]}" title="${esc(x[1])}">${esc(x[2]||'maj')}</button>`).join('')}</div>
  <span class="muted tiny">Aylanma (obrashenie)</span><div class="seg">${[0,1,2].map(i=>`<button type="button" data-a="inv" data-v="${i}" class="${u.inv==i?'on':''}">${i?i+'-aylanma':'Asosiy'}</button>`).join('')}</div>
  <div class="row"><button type="button" data-a="cplay" data-v="blok">Birga chalish</button><button type="button" class="ghost" data-a="cplay" data-v="arp">Arpedjio</button></div></div>
 <div class="box"><b>Akkordni aniqlash</b><p class="muted small">3–4 klavishni birga bosing (yoki pedal bilan) — ilova akkord nomini aytadi.</p><div class="pn-big" id="pn-det">—</div>
  <p class="muted tiny" style="margin-bottom:0">Formula: major 1–3–5, minor 1–♭3–5, septakkord 1–3–5–♭7. Raqamlar — asosiy notadan yarim tonlar: ${esc(c[3].join(', '))}.</p></div></div>
 ${barHtml()}${kbHtml()}${navHtml()}`;navInit()}
function showDetect(){const E=$('pn-det');if(!E)return;const ms=[...new Set([...holds.keys()].concat([...sustained]))];const r=identifyChord(ms);E.textContent=r?r.name+(r.inv?' (aylanma)':''):ms.length?ms.sort((a,b)=>a-b).map(m=>noteName(m,'harf')).join(' '):'—'}
function playChord(kind){stopDemo();const ns=curChord();if(kind=='blok'){ns.forEach(m=>noteOn(m,0.75,'demo'));demoT.push(setTimeout(()=>{ns.forEach(m=>noteOff(m,'demo'));demoT=[];hiliteAll()},1300))}
 else{ns.concat([ns[0]+12]).forEach((m,i)=>{demoT.push(setTimeout(()=>noteOn(m,0.75,'demo'),i*190));demoT.push(setTimeout(()=>noteOff(m,'demo'),i*190+600))});demoT.push(setTimeout(()=>{demoT=[];hiliteAll()},(ns.length+1)*190+700))}}
function drawRecs(B){const rs=st.recs.slice().reverse();const tp=st.ui.tempo;
 B.innerHTML=`<div class="row between"><p class="muted small" style="margin:0">Chalish bo‘limida “Yozib olish” tugmasini bosing. Yozuvlar shu brauzerda saqlanadi (eng ko‘pi 30 ta).</p><button type="button" class="ghost sm" data-a="tab" data-t="chal">Chalishga o‘tish</button></div>
 <div class="box" style="margin:12px 0"><div class="pn-rng"><span class="small">Tempo</span><input type="range" min="50" max="200" step="5" value="${Math.round(tp*100)}" data-k="tempo" aria-label="Ijro tempi"><output id="pn-tpo">${Math.round(tp*100)} %</output></div></div>
 ${rs.length?`<ul class="list pn-rl">${rs.map(r=>`<li><div class="grow"><b>${esc(r.name)}</b><br><span class="muted tiny">${esc(fshort(new Date(r.at)))} · ${r.n.length} nota · ${fmtMs(r.dur)} · ${esc((TIMBRES.find(t=>t[0]==r.tb)||TIMBRES[0])[1])}</span></div>
  <button type="button" class="${player&&player.id==r.id?'':'ghost '}sm" data-a="rplay" data-id="${r.id}">${player&&player.id==r.id?'To‘xtatish':'Ijro'}</button><button type="button" class="ghost sm" data-a="rren" data-id="${r.id}">Nomi</button><button type="button" class="ghost sm" data-a="rcopy" data-id="${r.id}">Nusxa</button><button type="button" class="x" data-a="rdel" data-id="${r.id}" aria-label="O‘chirish">×</button></li>`).join('')}</ul>`:'<div class="empty">Hali yozuv yo‘q</div>'}
 <div class="row" style="margin-top:12px"><button type="button" class="ghost sm" data-a="rimp">Matndan qo‘shish</button></div>`}
function drawOpts(B){const o=O();const seg=(k,opts,v)=>`<div class="seg" role="radiogroup">${opts.map(([val,l])=>`<button type="button" role="radio" aria-checked="${String(val)==String(v)}" data-a="opt" data-k="${k}" data-v="${val}" class="${String(val)==String(v)?'on':''}">${esc(l)}</button>`).join('')}</div>`;
 B.innerHTML=`<div class="grid g2 pn-set"><div class="box">
  <span class="lbl">Tembr</span>${seg('timbre',TIMBRES.map(t=>[t[0],t[1]]),o.timbre)}<p class="muted small" style="margin:6px 0 0">${esc(TIMBRES.find(t=>t[0]==o.timbre)[2])}</p>
  <span class="lbl">Ovoz balandligi</span><div class="pn-rng"><input type="range" min="0" max="100" value="${Math.round(o.vol*100)}" data-k="vol" aria-label="Ovoz balandligi"><output id="pn-vo">${Math.round(o.vol*100)} %</output></div>
  <span class="lbl">Aks-sado (zal)</span><div class="pn-rng"><input type="range" min="0" max="60" value="${Math.round(o.rev*100)}" data-k="rev" aria-label="Aks-sado"><output id="pn-ro">${Math.round(o.rev*100)} %</output></div>
  <span class="lbl">Transpozitsiya (yarim ton)</span><div class="pn-rng"><input type="range" min="-12" max="12" value="${o.tr}" data-k="tr" aria-label="Transpozitsiya"><output id="pn-to">${o.tr>0?'+':''}${o.tr}</output></div>
  <label class="ck"><input type="checkbox" data-k="dyn" ${o.dyn?'checked':''}>Dinamika: klavishning pastrog‘ini bossangiz — balandroq</label>
 </div><div class="box">
  <span class="lbl">Oktavalar soni</span>${seg('oct',[[2,'2'],[3,'3'],[4,'4']],o.oct)}
  <span class="lbl">Boshlanish oktavasi</span>${seg('start',[[2,'2'],[3,'3'],[4,'4'],[5,'5']],o.start)}
  <span class="lbl">Klavish kengligi</span>${seg('kw',[['tor','Tor'],['auto','O‘rta'],['keng','Keng']],o.kw)}
  <span class="lbl">Nota nomlari</span>${seg('names',[['harf','C D E'],['solf','Do Re Mi'],['yoq','Ko‘rsatmaslik']],o.names)}
  <label class="ck"><input type="checkbox" data-k="keys" ${o.keys?'checked':''}>Kompyuter tugmalarini klavishlarda ko‘rsatish</label>
  <label class="ck"><input type="checkbox" data-k="showNext" ${o.showNext?'checked':''}>O‘rganishda keyingi klavishni yoritish</label>
  <span class="lbl">Pedal (Probel)</span>${seg('sus',[['hold','Bosib turilganda'],['toggle','Yoqish/o‘chirish']],o.sus)}
 </div><div class="box"><b>MIDI klaviatura</b><p class="muted small">USB yoki Bluetooth MIDI klaviaturani ulang va tugmani bosing. Brauzer ruxsat so‘rashi mumkin.</p><button type="button" class="ghost" data-a="midi">${midi?'MIDI ulangan':'MIDI qurilmani ulash'}</button></div>
 <div class="box"><b>Statistika</b><p class="muted small">${st.recs.length} ta yozuv · ${Object.keys(st.best).length} ta kuy o‘rganilgan · ${st.plays} marta yakunlangan</p><button type="button" class="danger sm" data-a="reset">O‘rganish natijalarini tozalash</button></div></div>`}

/* ---------- hodisalar ---------- */
function velFrom(e,k){if(!O().dyn||!k.getBoundingClientRect)return 0.8;const r=k.getBoundingClientRect();if(!r.height)return 0.8;const y=(e.clientY-r.top)/r.height;return Math.max(0.35,Math.min(1,0.4+y*0.65))}
function keyAt(e){let t=e.target;if(e.type!='pointerdown'&&document.elementFromPoint){t=document.elementFromPoint(e.clientX,e.clientY)}return t&&t.closest?t.closest('#pn-kb [data-m]'):null}
function onPDown(e){const k=e.target.closest&&e.target.closest('#pn-kb [data-m]');if(!k)return;e.preventDefault();const m=+k.dataset.m;ptr.set(e.pointerId,m);const kb=$('pn-kb');try{if(kb&&kb.setPointerCapture)kb.setPointerCapture(e.pointerId)}catch(_){}noteOn(m,velFrom(e,k),'ptr')}
function onPMove(e){if(!ptr.has(e.pointerId))return;const k=keyAt(e);const m=k?+k.dataset.m:null;const old=ptr.get(e.pointerId);if(m===old)return;if(old!=null)noteOff(old,'ptr');if(m!=null){ptr.set(e.pointerId,m);noteOn(m,velFrom(e,k),'ptr')}else ptr.set(e.pointerId,null)}
function onPUp(e){if(!ptr.has(e.pointerId))return;const m=ptr.get(e.pointerId);ptr.delete(e.pointerId);if(m!=null)noteOff(m,'ptr')}
function toggleRec(){if(rec){const r=recEnd(rec,performance.now());rec=null;clearInterval(recT);recT=null;
  if(!r.notes.length){toast('Hech narsa chalinmadi — yozuv saqlanmadi');draw();return}
  const n=r.notes.slice(0,3000).map(x=>[x.m,Math.round(x.t),Math.round(x.d),Math.round(x.v*100)/100]);
  st.recs.push({id:uid(),name:'Yozuv '+(st.recs.length+1),at:Date.now(),tb:O().timbre,dur:Math.round(r.dur),n});if(st.recs.length>30)st.recs=st.recs.slice(-30);
  if(!save())toast('Xotira to‘ldi — eski yozuvlarni o‘chiring');else toast('Yozuv saqlandi: '+r.notes.length+' nota, '+fmtMs(r.dur));draw();return}
 audio();rec=recNew(performance.now());const t0=Date.now();recT=setInterval(()=>{const x=$('pn-rec');if(x)x.textContent='Yozilmoqda… '+fmtMs(Date.now()-t0)},500);draw()}
function playRec(id){if(player){const same=player.id==id;stopPlayer();if(same){draw();return}}const r=st.recs.find(x=>x.id==id);if(!r)return;audio();
 const notes=r.n.map(([m,t,d,v])=>({m,t,d,v}));const ev=schedule(notes,st.ui.tempo);const tb=O().timbre;if(r.tb&&r.tb!=tb){st.opt.timbre=r.tb}
 player={id,timers:[],tb};for(const e of ev)player.timers.push(setTimeout(()=>e.on?noteOn(e.m,e.v,'play'):noteOff(e.m,'play'),e.at));
 player.timers.push(setTimeout(()=>{stopPlayer();if(st.ui.tab=='yoz')draw()},(ev.length?ev[ev.length-1].at:0)+200));draw()}
function stopPlayer(){if(!player)return;player.timers.forEach(clearTimeout);const tb=player.tb;player=null;st.opt.timbre=tb;allOff()}
async function midiConnect(){if(midi){toast('MIDI allaqachon ulangan');return}if(!navigator.requestMIDIAccess){toast('Bu brauzer MIDI ni qo‘llab-quvvatlamaydi');return}
 try{const acc=await navigator.requestMIDIAccess();midi=acc;let n=0;const bind=()=>{n=0;acc.inputs.forEach(inp=>{inp.onmidimessage=onMidi;n++})};bind();acc.onstatechange=bind;toast(n?'MIDI ulandi: '+n+' ta qurilma':'MIDI ruxsat berildi, lekin qurilma topilmadi');draw()}catch(e){toast('MIDI ga ruxsat berilmadi')}}
function onMidi(ev){if(!visible)return;const[s,a,b]=ev.data||[];const c=s&0xf0;if(c==0x90&&b>0)noteOn(a,Math.max(0.25,b/127),'midi');else if(c==0x80||(c==0x90&&b==0))noteOff(a,'midi');else if(c==0xb0&&a==64)setSus(b>=64)}
function onClick(e){const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
 if(a=='tab')return setTab(b.dataset.t);
 if(a=='opt'){const k=b.dataset.k;let v=b.dataset.v;if(['oct','start'].includes(k))v=+v;stopDemo();allOff();st.opt[k]=v;save();draw();return}
 if(a=='oct')return shiftOct(+b.dataset.d);
 if(a=='sus')return setSus(!susOn);
 if(a=='rec')return toggleRec();
 if(a=='midi')return midiConnect();
 if(a=='song'){st.ui.song=b.dataset.id;L=null;stopDemo();save();draw();return}
 if(a=='lstart')return learnStart();
 if(a=='demo')return demo();
 if(a=='root'){st.ui.root=+b.dataset.v;save();draw();return}
 if(a=='ct'){st.ui.ct=b.dataset.v;save();draw();return}
 if(a=='inv'){st.ui.inv=+b.dataset.v;save();draw();return}
 if(a=='cplay')return playChord(b.dataset.v);
 if(a=='rplay')return playRec(b.dataset.id);
 if(a=='rren')return(async()=>{const r=st.recs.find(x=>x.id==b.dataset.id);if(!r)return;const v=await promptBox('Yozuv nomi',r.name,'Masalan: Kechki kuy');if(v&&v.trim()){r.name=v.trim().slice(0,40);save();draw()}})();
 if(a=='rcopy'){const r=st.recs.find(x=>x.id==b.dataset.id);if(r)copy(recText(r),b);return}
 if(a=='rdel')return(async()=>{const i=st.recs.findIndex(x=>x.id==b.dataset.id);if(i<0)return;if(player&&player.id==b.dataset.id)stopPlayer();const r=st.recs[i];st.recs.splice(i,1);save();draw();toast('Yozuv o‘chirildi',{undo:()=>{st.recs.splice(i,0,r);save();draw()}})})();
 if(a=='rimp')return(async()=>{const v=await promptBox('Notalarni yozing (masalan: C4 D4 E4:2 — ikki nuqtadan keyin chorak soni)','','C4 E4 G4 C5:2');if(!v)return;const ns=parseSong(v);if(!ns.length){toast('Notalar tanilmadi');return}
   let t=0;const beat=500;const n=ns.map(x=>{const r=[x.m,t,Math.round(x.b*beat*0.92),0.8];t+=x.b*beat;return r});st.recs.push({id:uid(),name:'Matndan '+(st.recs.length+1),at:Date.now(),tb:O().timbre,dur:t,n});if(st.recs.length>30)st.recs=st.recs.slice(-30);save();draw();toast(ns.length+' nota qo‘shildi')})();
 if(a=='reset')return(async()=>{if(!await confirmBox('O‘rganish natijalari (yulduzchalar) o‘chirilsinmi?','O‘chirish',true))return;const old=st.best;st.best={};st.plays=0;save();draw();toast('Tozalandi',{undo:()=>{st.best=old;save();draw()}})})()}
function recText(r){return r.name+'\n'+r.n.map(([m,t,d])=>noteName(m,'harf').replace('♯','#')+'@'+(t/1000).toFixed(2)+'s/'+(d/1000).toFixed(2)+'s').join(' ')}
function shiftOct(d){const o=O();const v=Math.max(1,Math.min(7-o.oct+1,o.start+d));if(v==o.start){toast('Chegara: boshqa oktava yo‘q');return}allOff();o.start=v;save();draw()}
function onInput(e){const t=e.target;const k=t.dataset&&t.dataset.k;
 if(t.id=='pn-nav'){const sc=$('pn-sc');if(sc)sc.scrollLeft=(sc.scrollWidth-sc.clientWidth)*t.value/100;return}
 if(k=='vol'){st.opt.vol=t.value/100;if(master&&AC)try{master.gain.setTargetAtTime(st.opt.vol,AC.currentTime,0.02)}catch(e){}const x=$('pn-vo');if(x)x.textContent=t.value+' %';save();return}
 if(k=='rev'){st.opt.rev=t.value/100;if(wet&&AC)try{wet.gain.setTargetAtTime(st.opt.rev,AC.currentTime,0.05)}catch(e){}const x=$('pn-ro');if(x)x.textContent=t.value+' %';save();return}
 if(k=='tr'){st.opt.tr=+t.value;const x=$('pn-to');if(x)x.textContent=(t.value>0?'+':'')+t.value;save();return}
 if(k=='tempo'){st.ui.tempo=t.value/100;const x=$('pn-tpo');if(x)x.textContent=t.value+' %';save()}}
function onChange(e){const t=e.target;const k=t.dataset&&t.dataset.k;if(!k||t.type!='checkbox')return;st.opt[k]=t.checked;save();if(k!='dyn')draw()}
function typing(e){const tg=e.target&&e.target.tagName||'';return/INPUT|TEXTAREA|SELECT/.test(tg)&&!(tg=='INPUT'&&e.target.type=='range')||(e.target&&e.target.isContentEditable)}
const kbTab=()=>['chal','org','akk'].includes(st.ui.tab);
function onKey(e){if(!visible||!el||el.hidden||!kbTab())return;if(document.querySelector('.modal,.pal'))return;if(typing(e)||e.ctrlKey||e.metaKey||e.altKey)return;
 const c=e.code;
 if(c=='Space'){e.preventDefault();if(e.repeat)return;if(O().sus=='toggle')setSus(!susOn);else setSus(true);return}
 if(e.key=='ArrowLeft'||e.key=='ArrowRight'){e.preventDefault();shiftOct(e.key=='ArrowLeft'?-1:1);return}
 if(c in KMAP){e.preventDefault();if(e.repeat||kdown.has(c))return;const m=base()+KMAP[c];kdown.set(c,m);noteOn(m,0.8,'kbd')}}
function onKeyUp(e){if(!visible)return;const c=e.code;if(c=='Space'&&O().sus=='hold'&&susOn){setSus(false);return}if(kdown.has(c)){const m=kdown.get(c);kdown.delete(c);noteOff(m,'kbd')}}
function onBlur(){if(!visible)return;for(const[c,m]of kdown)noteOff(m,'kbd');kdown.clear();for(const[id,m]of ptr)if(m!=null)noteOff(m,'ptr');ptr.clear();if(O().sus=='hold'&&susOn)setSus(false)}
function stopAll(){stopDemo();stopPlayer();if(rec)toggleRec();allOff();setSus(false)}

FI.app('pianino',{
 init(sec){el=sec;st=load();render();el.addEventListener('click',onClick);el.addEventListener('input',onInput);el.addEventListener('change',onChange);
  el.addEventListener('pointerdown',onPDown);el.addEventListener('pointermove',onPMove);el.addEventListener('pointerup',onPUp);el.addEventListener('pointercancel',onPUp);el.addEventListener('lostpointercapture',onPUp);
  el.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('#pn-kb'))e.preventDefault()});
  el.addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('#pn-tabs')&&(e.key=='ArrowRight'||e.key=='ArrowLeft')){e.stopPropagation();const ks=TABS.map(x=>x[0]);const i=(ks.indexOf(st.ui.tab)+(e.key=='ArrowRight'?1:ks.length-1))%ks.length;setTab(ks[i]);const bs=$$('#pn-tabs button',el);bs[i]&&bs[i].focus()}})},
 onShow(){visible=true;if(!el)return;if(!keyOn){document.addEventListener('keydown',onKey);document.addEventListener('keyup',onKeyUp);window.addEventListener('blur',onBlur);keyOn=true}render()},
 onHide(){visible=false;if(keyOn){document.removeEventListener('keydown',onKey);document.removeEventListener('keyup',onKeyUp);window.removeEventListener('blur',onBlur);keyOn=false}stopAll();L=null;
  if(AC&&AC.suspend)try{AC.suspend()}catch(e){}save()},
 summary(){const s=st||load();const n=Object.keys(s.best||{}).length;if(n)return{value:n+' / '+SONGS.length,label:'kuy o‘rganilgan'+(s.recs.length?' · '+s.recs.length+' yozuv':'')};if(s.recs.length)return{value:String(s.recs.length),label:'saqlangan yozuv'};return{value:TIMBRES.length+' tembr',label:'2–4 oktava, akkordlar, MIDI'}},
 _t:{freq,noteName,parseNote,KMAP,keyLabels,codeLabel,chordNotes,identifyChord,recNew,recOn,recOff,recEnd,schedule,parseSong,SONGS,stars,isBlack,load,fmtMs}
});
})();
