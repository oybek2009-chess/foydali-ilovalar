/* ====== Sekundomer va taymer — sekundomer, bir nechta taymer, interval (HIIT), dunyo soati ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,num,pnum,uid,cap,PAL,debounce,toast,modal,confirmBox,promptBox,copy}=FI;
const KEY='sekund';
const TABS=[['sw','Sekundomer'],['tm','Taymerlar'],['hiit','Interval (HIIT)'],['world','Dunyo soati']];
const OY=FI.OYLAR||['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'];
const HK=FI.HK||['Yakshanba','Dushanba','Seshanba','Chorshanba','Payshanba','Juma','Shanba'];

/* ================= sof mantiq ================= */
/* --- vaqt formatlari --- */
function fmtSW(ms){ms=Math.max(0,Math.floor(ms));const cs=Math.floor(ms/10)%100,s=Math.floor(ms/1000)%60,m=Math.floor(ms/60000)%60,h=Math.floor(ms/3600000);return(h?h+':'+pad(m):pad(m))+':'+pad(s)+','+pad(cs)}
function fmtHMS(sec,up){sec=up?Math.floor(sec):Math.ceil(sec-1e-9);sec=Math.max(0,sec);const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;return(h?h+':'+pad(m):String(m))+':'+pad(s)}
function fmtDur(sec){sec=Math.round(sec);const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;const a=[];if(h)a.push(h+' soat');if(m)a.push(m+' daq');if(s||!a.length)a.push(s+' son');return a.join(' ')}
/* --- sekundomer --- */
const swNew=()=>({run:false,st:0,acc:0,laps:[]});
const swEl=(w,now)=>w.acc+(w.run?Math.max(0,now-w.st):0);
const swStart=(w,now)=>w.run?w:Object.assign({},w,{run:true,st:now});
const swPause=(w,now)=>!w.run?w:Object.assign({},w,{run:false,acc:swEl(w,now),st:0});
const swLap=(w,now)=>Object.assign({},w,{laps:w.laps.concat([swEl(w,now)])});
function lapStats(laps){const t=laps.map((x,i)=>x-(i?laps[i-1]:0));if(t.length<2)return{t,best:-1,worst:-1,avg:t[0]||0};let b=0,w=0;t.forEach((x,i)=>{if(x<t[b])b=i;if(x>t[w])w=i});return{t,best:b,worst:w,avg:t.reduce((a,x)=>a+x,0)/t.length}}
/* --- taymerlar --- */
function tLeft(t,now){return t.status=='run'?Math.max(0,t.end-now):t.status=='done'?0:t.left}
function tStart(t,now){if(t.status=='run')return t;const left=t.status=='done'?t.dur:t.left;return Object.assign({},t,{status:'run',end:now+left,left})}
function tPause(t,now){if(t.status!='run')return t;return Object.assign({},t,{status:'pause',left:Math.max(0,t.end-now)})}
function tReset(t){return Object.assign({},t,{status:'idle',dur:t.base,left:t.base,end:0,doneAt:0})}
function tAdd(t,ms,now){if(t.status=='done')return Object.assign({},t,{status:'run',dur:ms,left:ms,end:now+ms,doneAt:0});
 if(t.status=='run')return Object.assign({},t,{end:t.end+ms,dur:t.dur+ms});return Object.assign({},t,{left:t.left+ms,dur:Math.max(t.dur,t.left+ms)})}
function tNew(name,ms){return{id:uid(),name,base:ms,dur:ms,left:ms,end:0,status:'idle',doneAt:0}}
/* --- interval --- */
const PH={prep:{n:'Tayyorlaning',c:'#b7791f'},work:{n:'Ish',c:'#ff4f00'},rest:{n:'Dam olish',c:'#1f8a4c'},setrest:{n:'To‘plamlar orasi',c:'#1d6fb8'},cool:{n:'Sovish',c:'#0f8a8a'}};
function phases(c){const L=[];const R=Math.max(1,c.rounds|0),Sx=Math.max(1,c.sets|0);if(c.prep>0)L.push({k:'prep',d:c.prep,r:0,s:1});
 for(let s=1;s<=Sx;s++){for(let r=1;r<=R;r++){if(c.work>0)L.push({k:'work',d:c.work,r,s});if(r<R&&c.rest>0)L.push({k:'rest',d:c.rest,r,s})}
  if(s<Sx){if(c.setRest>0)L.push({k:'setrest',d:c.setRest,r:R,s});else if(c.rest>0)L.push({k:'rest',d:c.rest,r:R,s})}}
 if(c.cool>0)L.push({k:'cool',d:c.cool,r:R,s:Sx});let t=0;L.forEach(p=>{p.t0=t;t+=p.d});return L}
const total=L=>L.reduce((a,p)=>a+p.d,0);
function locate(L,el){/* el — soniyada */let i=L.findIndex(p=>el<p.t0+p.d);if(i<0)return{i:L.length,done:true};const p=L[i];return{i,p,left:p.t0+p.d-el,into:el-p.t0}}
const hEl=(r,now)=>r?r.acc+(r.status=='run'?Math.max(0,now-r.t0):0):0;
/* --- dunyo soati --- */
const CITIES=[['Toshkent','Asia/Tashkent'],['Samarqand','Asia/Samarkand'],['Moskva','Europe/Moscow'],['Istanbul','Europe/Istanbul'],['Dubay','Asia/Dubai'],['London','Europe/London'],['Nyu-York','America/New_York'],['Seul','Asia/Seoul'],['Tokio','Asia/Tokyo'],['Pekin','Asia/Shanghai'],['Berlin','Europe/Berlin'],
 ['Olmaota','Asia/Almaty'],['Astana','Asia/Almaty'],['Bishkek','Asia/Bishkek'],['Dushanbe','Asia/Dushanbe'],['Ashxobod','Asia/Ashgabat'],['Boku','Asia/Baku'],['Tbilisi','Asia/Tbilisi'],['Yerevan','Asia/Yerevan'],['Minsk','Europe/Minsk'],['Kiyev','Europe/Kyiv'],['Varshava','Europe/Warsaw'],
 ['Parij','Europe/Paris'],['Rim','Europe/Rome'],['Madrid','Europe/Madrid'],['Amsterdam','Europe/Amsterdam'],['Praga','Europe/Prague'],['Vena','Europe/Vienna'],['Afina','Europe/Athens'],['Qohira','Africa/Cairo'],['Riyod','Asia/Riyadh'],['Makka','Asia/Riyadh'],['Doha','Asia/Qatar'],['Tehron','Asia/Tehran'],
 ['Qobul','Asia/Kabul'],['Islomobod','Asia/Karachi'],['Dehli','Asia/Kolkata'],['Dakka','Asia/Dhaka'],['Bangkok','Asia/Bangkok'],['Jakarta','Asia/Jakarta'],['Singapur','Asia/Singapore'],['Kuala-Lumpur','Asia/Kuala_Lumpur'],['Gonkong','Asia/Hong_Kong'],['Ulan-Bator','Asia/Ulaanbaatar'],
 ['Yekaterinburg','Asia/Yekaterinburg'],['Novosibirsk','Asia/Novosibirsk'],['Vladivostok','Asia/Vladivostok'],['Sidney','Australia/Sydney'],['Oklend','Pacific/Auckland'],['Los-Anjeles','America/Los_Angeles'],['Chikago','America/Chicago'],['Toronto','America/Toronto'],['Mexiko','America/Mexico_City'],
 ['San-Paulu','America/Sao_Paulo'],['Buenos-Ayres','America/Argentina/Buenos_Aires'],['Yohannesburg','Africa/Johannesburg'],['Lagos','Africa/Lagos'],['Nayrobi','Africa/Nairobi'],['Kasablanka','Africa/Casablanca'],['Gonolulu','Pacific/Honolulu'],['Reykyavik','Atlantic/Reykjavik']];
const TZ={};CITIES.forEach(([n,z])=>TZ[n]=z);
const DTF={};
function dtf(tz){if(!DTF[tz]){try{DTF[tz]=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric',weekday:'short'})}catch(e){DTF[tz]=tz=='Europe/Kyiv'?dtf('Europe/Kiev'):null}}return DTF[tz]}
const WD={Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6};
function parts(tz,ms){const f=dtf(tz);if(!f)return null;const o={};for(const p of f.formatToParts(new Date(ms)))o[p.type]=p.value;const h=+o.hour%24;return{y:+o.year,mo:+o.month,d:+o.day,h,mi:+o.minute,s:+o.second,wd:WD[o.weekday]}}
function offMin(tz,ms){const p=parts(tz,ms);if(!p)return 0;const t=Math.floor(ms/1000)*1000;return Math.round((Date.UTC(p.y,p.mo-1,p.d,p.h,p.mi,p.s)-t)/60000)}
function wallToUtc(tz,y,mo,d,h,mi){const g=Date.UTC(y,mo-1,d,h,mi);const o1=offMin(tz,g);let t=g-o1*60000;const o2=offMin(tz,t);if(o2!==o1)t=g-o2*60000;return t}
function fmtOff(min){if(!min)return'bir xil vaqt';const s=min>0?'+':'−';min=Math.abs(min);const h=Math.floor(min/60),m=min%60;return s+(h?h+' soat':'')+(m?(h?' ':'')+m+' daq':'')}
function fmtUtc(min){const s=min<0?'−':'+';min=Math.abs(min);return'UTC'+s+Math.floor(min/60)+(min%60?':'+pad(min%60):'')}
function dayRel(a,b){/* a, b — parts; a ning b ga nisbatan kuni */const x=Date.UTC(a.y,a.mo-1,a.d),y=Date.UTC(b.y,b.mo-1,b.d);return Math.round((x-y)/864e5)}

/* ================= holat ================= */
const PRESETS=[['Tuxum',7*60],['Yumshoq tuxum',4*60],['Choy',3*60],['Osh',40*60],['Makaron',10*60],['Guruch',20*60],['Pitsa',15*60],['Dam olish',5*60],['Qisqa uyqu',20*60],['Plank',60]];
const HPRE=[['Tabata 20/10 × 8',{prep:10,work:20,rest:10,rounds:8,sets:1,setRest:60,cool:0}],['30/30 × 10',{prep:10,work:30,rest:30,rounds:10,sets:1,setRest:60,cool:0}],['40/20 × 8',{prep:10,work:40,rest:20,rounds:8,sets:1,setRest:60,cool:0}],
 ['45/15 × 6 × 3',{prep:10,work:45,rest:15,rounds:6,sets:3,setRest:90,cool:0}],['EMOM 10 daqiqa',{prep:10,work:60,rest:0,rounds:10,sets:1,setRest:0,cool:0}],['Boshlovchi 20/40 × 6',{prep:15,work:20,rest:40,rounds:6,sets:1,setRest:60,cool:60}]];
const HKEYS=[['prep','Tayyorgarlik',0,600],['work','Ish',1,3600],['rest','Dam olish',0,3600],['rounds','Raundlar',1,99],['sets','To‘plamlar',1,20],['setRest','To‘plamlar orasidagi dam',0,1800],['cool','Sovish (oxirida)',0,1800]];
const DEFCITIES=['Toshkent','Moskva','Istanbul','Dubay','London','Nyu-York','Seul','Tokio'];
function load(){let s=S.get(KEY,null);const fresh=!s||typeof s!='object';if(fresh)s={};
 s=Object.assign({tab:'sw',sw:swNew(),timers:null,snd:{sound:'qongiroq',vol:70,rep:3},hiit:null,hrun:null,hmy:[],cities:DEFCITIES.slice(),base:'Toshkent',conv:null,secs:true},s);
 if(!s.sw||!Array.isArray(s.sw.laps))s.sw=swNew();
 if(!Array.isArray(s.timers))s.timers=[tNew('Choy',3*60000),tNew('Osh',40*60000)];
 s.timers=s.timers.filter(t=>t&&t.id&&isFinite(t.dur));
 s.hiit=Object.assign({},HPRE[0][1],s.hiit||{});s.snd=Object.assign({sound:'qongiroq',vol:70,rep:3},s.snd||{});
 if(!Array.isArray(s.hmy))s.hmy=[];if(!Array.isArray(s.cities))s.cities=DEFCITIES.slice();s.cities=s.cities.filter(n=>TZ[n]&&dtf(TZ[n]));if(!TZ[s.base])s.base='Toshkent';
 if(!s.conv)s.conv={from:'Toshkent',date:today(),time:'09:00'};if(!TABS.some(t=>t[0]==s.tab))s.tab='sw';return s}

/* ================= ovoz ================= */
let ac=null,alarmG=null;
function ensureAC(){try{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ac=new C()}if(ac.state=='suspended')ac.resume()}catch(e){return null}return ac}
function tone(f,t0,dur,type,g,dest){const o=ac.createOscillator(),gn=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t0);gn.gain.setValueAtTime(0.0001,t0);gn.gain.exponentialRampToValueAtTime(Math.max(0.0002,g),t0+0.012);gn.gain.exponentialRampToValueAtTime(0.0001,t0+dur);o.connect(gn);gn.connect(dest||ac.destination);o.start(t0);o.stop(t0+dur+0.05)}
const SOUNDS={
 qongiroq:{n:'Qo‘ng‘iroq',len:1.6,p(t,v,d){[0,0.5,1].forEach(x=>{tone(880,t+x,1.2,'sine',v,d);tone(1760,t+x,0.6,'sine',v*0.35,d)})}},
 signal:{n:'Signal',len:1.2,p(t,v,d){for(let i=0;i<4;i++)tone(1000,t+i*0.25,0.15,'square',v*0.35,d)}},
 kuy:{n:'Yumshoq kuy',len:1.4,p(t,v,d){[523.3,659.3,784,1046.5].forEach((f,i)=>tone(f,t+i*0.18,0.8,'triangle',v*0.7,d))}},
 gong:{n:'Gong',len:2.6,p(t,v,d){tone(196,t,2.6,'sine',v,d);tone(293.7,t,2,'sine',v*0.5,d);tone(392,t,1.4,'sine',v*0.3,d)}}};
const volOf=p=>Math.pow((p==null?70:p)/100,2)*0.5;
function playAlarm(){if(!st||!ensureAC())return;const s=SOUNDS[st.snd.sound]||SOUNDS.qongiroq;const v=volOf(st.snd.vol);if(v<=0)return;
 try{if(!alarmG){alarmG=ac.createGain();alarmG.connect(ac.destination)}const n=Math.max(1,Math.min(10,st.snd.rep|0));for(let i=0;i<n;i++)s.p(ac.currentTime+0.03+i*(s.len+0.3),v,alarmG)}catch(e){}}
function stopAlarm(){if(alarmG){try{alarmG.disconnect()}catch(e){}alarmG=null}}
function beep(kind){if(!ac||ac.state!='running'||!st)return;const v=volOf(st.snd.vol);if(v<=0)return;const t=ac.currentTime+0.01;
 try{if(kind=='count')tone(660,t,0.12,'square',v*0.3);else if(kind=='work'){tone(880,t,0.5,'square',v*0.35);tone(1320,t,0.35,'sine',v*0.3)}
  else if(kind=='rest'){tone(523,t,0.25,'sine',v*0.6);tone(392,t+0.28,0.4,'sine',v*0.6)}
  else if(kind=='done'){[523.3,659.3,784,1046.5].forEach((f,i)=>tone(f,t+i*0.16,0.7,'triangle',v*0.8))}}catch(e){}}

/* ================= sarlavha miltillashi ================= */
let flashT=null,flashOrig='';
function flash(msg){stopFlash();flashOrig=document.title;let on=false;flashT=setInterval(()=>{on=!on;document.title=on?msg:flashOrig},900);document.title=msg;on=true}
function stopFlash(){if(flashT){clearInterval(flashT);flashT=null;document.title=flashOrig;setTitle()}stopAlarm()}
['pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,()=>{if(flashT||alarmG)stopFlash()},true));

/* ================= umumiy taktlagich (yashirin bo‘lsa ham ishlaydi) ================= */
let st=null,el=null,visible=false,ticker=null,raf=0,hLast={i:-1,sec:-1},wTimer=null;
const save=()=>S.set(KEY,st);
function needTicker(){return st&&(st.timers.some(t=>t.status=='run')||(st.hrun&&st.hrun.status=='run'))}
function ensureTicker(){if(needTicker()){if(!ticker)ticker=setInterval(tick,200)}else if(ticker){clearInterval(ticker);ticker=null}}
function tick(){const now=Date.now();let changed=false;
 for(let k=0;k<st.timers.length;k++){const t=st.timers[k];if(t.status=='run'&&t.end<=now){st.timers[k]=Object.assign({},t,{status:'done',left:0,doneAt:t.end});changed=true;finished(st.timers[k],false)}}
 if(changed){save();if(el)renderTimers()}
 hiitTick(now);
 if(visible&&el){if(st.tab=='tm')updTimers(now);if(st.tab=='hiit')updHiit(now)}
 setTitle();ensureTicker()}
function finished(t,away){if(away){toast(`«${t.name}» taymeri siz yo‘qligingizda tugadi (${hhmm(t.doneAt)})`,{ms:7000});return}
 playAlarm();flash('Tugadi: '+t.name);toast(`«${t.name}» taymeri tugadi`,{ms:9000,undo(){const i=st.timers.findIndex(x=>x.id==t.id);if(i<0)return;st.timers[i]=tAdd(st.timers[i],60000,Date.now());save();renderTimers();ensureTicker()},undoLabel:'+1 daqiqa'})}
const hhmm=ms=>{const d=new Date(ms);return pad(d.getHours())+':'+pad(d.getMinutes())};
function setTitle(){if(!visible||flashT)return;const now=Date.now();
 if(st.tab=='hiit'&&st.hrun&&st.hrun.status=='run'){const L=phases(st.hiit);const x=locate(L,hEl(st.hrun,now)/1000);if(!x.done){document.title=fmtHMS(x.left)+' · '+PH[x.p.k].n;return}}
 if(st.tab=='sw'&&st.sw.run){document.title=fmtSW(swEl(st.sw,now)).slice(0,-3)+' · Sekundomer';return}
 const run=st.timers.filter(t=>t.status=='run').sort((a,b)=>a.end-b.end)[0];
 document.title=run?fmtHMS((run.end-now)/1000)+' · '+run.name:'Sekundomer va taymer · Foydali ilovalar'}

/* ================= UI: CSS ================= */
function css(){return`<style>
#sekundomer .sk-tabs{margin:0 0 18px}
#sekundomer .sk-big{font:700 clamp(46px,13vw,96px)/1 Geist,sans-serif;letter-spacing:-.03em;font-variant-numeric:tabular-nums;text-align:center;overflow-wrap:anywhere}
#sekundomer .sk-sub{font:600 clamp(18px,4vw,24px)/1.2 Geist,sans-serif;font-variant-numeric:tabular-nums;color:var(--mut);text-align:center}
#sekundomer .sk-swbox{display:flex;flex-direction:column;gap:14px;align-items:center;padding:24px 12px}
#sekundomer .sk-ctl{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
#sekundomer .sk-ctl button{min-width:110px;min-height:52px;font-size:17px}
#sekundomer .sk-laps td{font-variant-numeric:tabular-nums}
#sekundomer .sk-laps tr.sk-best td{color:var(--ok);font-weight:600}
#sekundomer .sk-laps tr.sk-worst td{color:var(--bad);font-weight:600}
#sekundomer .sk-laps tr.sk-cur td{color:var(--mut);font-style:italic}
#sekundomer .sk-wrap{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:20px;align-items:start}
#sekundomer .sk-tl{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr))}
#sekundomer .sk-tc{border:1px solid var(--line);border-radius:var(--r);padding:12px;display:grid;grid-template-columns:72px minmax(0,1fr);gap:8px 12px;align-items:center}
#sekundomer .sk-tc.done{border-color:var(--acc);background:var(--accs)}
#sekundomer .sk-tc.done .sk-tt{color:var(--acc2)}
#sekundomer .sk-tc.done.sk-blink{animation:sk-bl 1s steps(2) infinite}
@keyframes sk-bl{50%{border-color:var(--line)}}
#sekundomer .sk-ring{width:72px;height:72px;position:relative}
#sekundomer .sk-ring svg{width:100%;height:100%;transform:rotate(-90deg)}
#sekundomer .sk-ring span{position:absolute;inset:0;display:grid;place-items:center;font-size:13px;font-weight:600;color:var(--mut)}
#sekundomer .sk-tn{background:none;color:var(--ink);padding:0;min-height:32px;font-weight:600;font-size:16px;text-align:left;max-width:100%;overflow:hidden;text-overflow:ellipsis;display:block}
#sekundomer .sk-tn:hover{color:var(--acc2);background:none}
#sekundomer .sk-tt{font:700 30px/1.1 Geist,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:-.01em}
#sekundomer .sk-tc .sk-row{grid-column:1 / -1;display:flex;gap:6px;flex-wrap:wrap}
#sekundomer .sk-tc{position:relative}
#sekundomer .sk-tc .sk-row button{flex:1 1 0;padding-left:6px;padding-right:6px}
#sekundomer .sk-tc .sk-row button.x{position:absolute;top:4px;right:4px;flex:none}
#sekundomer .sk-tc .sk-nm{padding-right:34px}
#sekundomer .sk-hms{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
#sekundomer .sk-hms input{text-align:center}
#sekundomer .sk-hb{border-radius:18px;padding:22px 16px;color:#fff;text-align:center;display:flex;flex-direction:column;gap:6px;align-items:center;transition:background .3s}
#sekundomer .sk-hb .sk-ph{font:700 clamp(22px,5vw,34px)/1.1 Geist,sans-serif;text-transform:uppercase;letter-spacing:.04em}
#sekundomer .sk-hb .sk-big{color:#fff}
#sekundomer .sk-hb .sk-hi{font-size:16px;opacity:.92;font-weight:500}
#sekundomer .sk-hb.idle{background:var(--soft);color:var(--ink)}#sekundomer .sk-hb.idle .sk-big{color:var(--ink)}
#sekundomer .sk-hb.fin{background:var(--ink);color:var(--bg)}#sekundomer .sk-hb.fin .sk-big{color:var(--bg)}
#sekundomer .sk-tlbar{display:flex;height:14px;border-radius:7px;overflow:hidden;position:relative;background:var(--soft2)}
#sekundomer .sk-tlbar i{display:block;height:100%;border-right:1px solid var(--card)}
#sekundomer .sk-tlbar b{position:absolute;top:-3px;bottom:-3px;width:3px;background:var(--ink);border-radius:2px;left:0}
#sekundomer .sk-hset{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}
#sekundomer.sk-full .sk-hb{position:fixed;inset:0;z-index:40;border-radius:0;justify-content:center}
#sekundomer.sk-full .sk-hb .sk-big{font-size:clamp(80px,26vmin,260px)}
#sekundomer.sk-full .sk-hb .sk-ph{font-size:clamp(30px,7vmin,64px)}
#sekundomer .sk-fx{display:none}#sekundomer.sk-full .sk-fx{display:flex}
#sekundomer .sk-fx button{background:#fff3;color:#fff;border:1px solid #fff6}
#sekundomer .sk-cl{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:10px}
#sekundomer .sk-cc{border:1px solid var(--line);border-radius:var(--r);padding:12px;display:grid;grid-template-columns:56px minmax(0,1fr) auto;gap:4px 12px;align-items:center}
#sekundomer .sk-cc.base{border-color:var(--acc)}
#sekundomer .sk-cc .sk-ct{font:700 26px/1.1 Geist,sans-serif;font-variant-numeric:tabular-nums}
#sekundomer .sk-cc .sk-cn{font-weight:600;display:flex;gap:6px;align-items:center;flex-wrap:wrap}
#sekundomer .sk-cc .sk-ca{display:flex;flex-direction:column;gap:2px}
#sekundomer .sk-cc .sk-ca button{min-height:32px;width:36px;font-size:16px}
#sekundomer .sk-ana{width:56px;height:56px}
#sekundomer .sk-conv td{font-variant-numeric:tabular-nums}
#sekundomer .sk-conv tr.work td:nth-child(2){color:var(--ok);font-weight:600}
#sekundomer .sk-conv tr.night td:nth-child(2){color:var(--mut)}
@media(max-width:420px){#sekundomer .sk-ctl button{min-width:92px;flex:1 1 auto}#sekundomer .sk-tt{font-size:26px}}
@media(prefers-reduced-motion:reduce){#sekundomer .sk-hb{transition:none}#sekundomer .sk-tc.done.sk-blink{animation:none}}
</style>`}

/* ================= UI: sekundomer ================= */
function panelSw(){return`<div id="sk-p-sw" role="tabpanel">
 <div class="sk-wrap"><div class="box sk-swbox"><div class="sk-big" id="sk-swt" aria-live="off">00:00,00</div><div class="sk-sub" id="sk-swl">Davra: 00:00,00</div>
  <div class="sk-ctl"><button type="button" id="sk-swgo">Boshlash</button><button class="ghost" type="button" id="sk-swlap">Davra</button><button class="ghost" type="button" id="sk-swrst">Qayta</button></div>
  <p class="muted tiny" style="margin:0;text-align:center">Tugmalar: <kbd>Probel</kbd> boshlash/pauza · <kbd>L</kbd> davra · <kbd>R</kbd> qayta. Sahifani yopib ochsangiz ham vaqt to‘g‘ri hisoblanadi.</p></div>
  <div class="stack"><div class="grid" id="sk-swst" style="grid-template-columns:repeat(auto-fit,minmax(120px,1fr))"></div>
   <div class="row between"><b>Davralar</b><span class="row tight"><button class="ghost sm" type="button" id="sk-swcopy">Nusxa olish</button></span></div>
   <div class="scroll" style="max-height:440px;overflow:auto"><table class="sk-laps" id="sk-laps"></table></div></div></div>
</div>`}
function renderSw(){const w=st.sw;$('sk-swgo').textContent=w.run?'Pauza':swEl(w,Date.now())>0?'Davom etish':'Boshlash';$('sk-swgo').classList.toggle('dark',w.run);
 $('sk-swlap').disabled=!w.run;$('sk-swrst').disabled=w.run||!(w.acc>0||w.laps.length);
 const L=lapStats(w.laps);const n=w.laps.length;
 $('sk-swst').innerHTML=n?`<div class="stat"><small>Davralar</small><b>${n}</b></div><div class="stat"><small>Eng yaxshi</small><b class="ok">${fmtSW(L.t[L.best<0?0:L.best])}</b></div><div class="stat"><small>Eng sekin</small><b class="bad">${fmtSW(L.t[L.worst<0?0:L.worst])}</b></div><div class="stat"><small>O‘rtacha</small><b>${fmtSW(L.avg)}</b></div>`:'';
 let rows='';for(let i=n-1;i>=0;i--){const c=i==L.best?'sk-best':i==L.worst?'sk-worst':'';const d=L.t[i]-L.avg;rows+=`<tr class="${c}"><td>${i+1}${c=='sk-best'?' <span class="tag">eng tez</span>':c=='sk-worst'?' <span class="tag">eng sekin</span>':''}</td><td class="n">${fmtSW(L.t[i])}</td><td class="n muted">${n>1?(d>=0?'+':'−')+fmtSW(Math.abs(d)).replace(/^00:/,''):''}</td><td class="n">${fmtSW(w.laps[i])}</td></tr>`}
 $('sk-laps').innerHTML=n||w.run?`<tr><th>№</th><th class="n">Davra vaqti</th><th class="n">O‘rtachadan</th><th class="n">Umumiy</th></tr><tr class="sk-cur" id="sk-curlap"${w.run||swEl(w,Date.now())>0?'':' hidden'}><td>${n+1}</td><td class="n" id="sk-curt"></td><td></td><td class="n" id="sk-curtot"></td></tr>${rows}`:'<tr><td class="muted" style="border:0">«Boshlash», keyin «Davra» tugmasini bosing — har bir davra shu yerda chiqadi.</td></tr>';
 updSw()}
function updSw(){const now=Date.now(),w=st.sw,e=swEl(w,now);const last=w.laps.length?w.laps[w.laps.length-1]:0;$('sk-swt').textContent=fmtSW(e);$('sk-swl').textContent='Davra '+(w.laps.length+1)+': '+fmtSW(e-last);
 const c=$('sk-curt');if(c){c.textContent=fmtSW(e-last);$('sk-curtot').textContent=fmtSW(e)}}
function loopSw(){cancelAnimationFrame(raf);raf=0;if(!visible||st.tab!='sw'||!st.sw.run)return;const f=()=>{updSw();if(st.sw.run&&visible&&st.tab=='sw')raf=requestAnimationFrame(f);else raf=0};raf=requestAnimationFrame(f)}
let swTitleT=null;
function swTitleLoop(){clearInterval(swTitleT);swTitleT=null;if(visible&&st.sw.run)swTitleT=setInterval(setTitle,500)}
function swToggle(){ensureAC();const now=Date.now();st.sw=st.sw.run?swPause(st.sw,now):swStart(st.sw,now);save();renderSw();loopSw();swTitleLoop();setTitle()}
function swDoLap(){if(!st.sw.run)return;if(st.sw.laps.length>=999){toast('Ko‘pi bilan 999 ta davra');return}st.sw=swLap(st.sw,Date.now());save();renderSw()}
function swReset(){if(st.sw.run)return;const old=st.sw;if(!(old.acc>0||old.laps.length))return;st.sw=swNew();save();renderSw();setTitle();toast('Sekundomer nolga qaytdi',{undo(){if(st.sw.run||st.sw.acc>0)return;st.sw=old;save();renderSw()}})}
function swCopy(b){const w=st.sw;if(!w.laps.length){toast('Hali davralar yo‘q');return}const L=lapStats(w.laps);copy(['№\tDavra\tUmumiy'].concat(w.laps.map((x,i)=>`${i+1}\t${fmtSW(L.t[i])}\t${fmtSW(x)}`)).join('\n')+`\nJami: ${fmtSW(swEl(w,Date.now()))}`,b)}

/* ================= UI: taymerlar ================= */
const RR=30,RC=2*Math.PI*RR;
function panelTm(){return`<div id="sk-p-tm" role="tabpanel" hidden>
 <div class="box stack"><b>Yangi taymer</b>
  <div class="chips" id="sk-pre">${PRESETS.map(([n,s],i)=>`<button type="button" class="chip" data-pre="${i}">${esc(n)} · ${fmtDur(s)}</button>`).join('')}</div>
  <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));align-items:end">
   <label class="f">Nomi<input id="sk-tname" maxlength="40" placeholder="Masalan: Non pishirish" autocomplete="off"></label>
   <div class="sk-hms"><label class="f">Soat<input type="number" inputmode="numeric" id="sk-th" min="0" max="99" value="0"></label><label class="f">Daqiqa<input type="number" inputmode="numeric" id="sk-tm" min="0" max="59" value="5"></label><label class="f">Soniya<input type="number" inputmode="numeric" id="sk-ts" min="0" max="59" value="0"></label></div>
  </div>
  <div class="row"><button type="button" id="sk-tadd">Qo‘shish va boshlash</button><button class="ghost" type="button" id="sk-tadd2">Faqat qo‘shish</button></div>
 </div>
 <div class="row between" style="margin:18px 0 10px"><h3 style="margin:0">Taymerlar <span class="muted small" id="sk-tcount"></span></h3><span class="row tight"><button class="ghost sm" type="button" id="sk-tpall">Hammasini to‘xtatish</button><button class="ghost sm" type="button" id="sk-tclr">Tugaganlarni olib tashlash</button></span></div>
 <div class="sk-tl" id="sk-tl"></div>
 <details><summary>Ovoz sozlamalari</summary><div class="stack" style="padding-bottom:12px">
  <div class="row"><label class="f grow" style="flex:1 1 160px">Signal ovozi<select id="sk-snd">${Object.entries(SOUNDS).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join('')}</select></label>
   <label class="f grow" style="flex:1 1 120px">Necha marta<select id="sk-rep">${[1,2,3,5,8].map(n=>`<option value="${n}">${n} marta</option>`).join('')}</select></label>
   <label class="f grow" style="flex:1 1 160px">Balandlik: <span id="sk-volv"></span><input type="range" id="sk-vol" min="0" max="100" step="5"></label>
   <button class="ghost" type="button" id="sk-test" style="align-self:flex-end">Sinash</button></div>
  <p class="muted tiny" style="margin:0">Taymerlar tugash vaqtini eslab qoladi: boshqa ilovaga o‘tsangiz yoki sahifani yangilasangiz ham to‘g‘ri sanaydi. Ovoz brauzer talabiga ko‘ra sahifada biror tugma bosilgandan keyin ishlaydi; signalni to‘xtatish uchun istalgan joyni bosing.</p></div></details>
</div>`}
function renderTimers(){if(!el)return;const now=Date.now();const T=st.timers;const run=T.filter(t=>t.status=='run').length;
 $('sk-tcount').textContent=T.length?`· ${T.length} ta${run?', '+run+' tasi ishlayapti':''}`:'';
 $('sk-tl').innerHTML=T.length?T.map(t=>{const dn=t.status=='done';return`<div class="sk-tc${dn?' done sk-blink':''}" data-id="${esc(t.id)}">
  <div class="sk-ring"><svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="${RR}" style="fill:none;stroke:var(--soft2);stroke-width:7"/><circle class="sk-arc" cx="36" cy="36" r="${RR}" style="fill:none;stroke:${dn?'var(--acc)':'var(--info)'};stroke-width:7;stroke-linecap:round;stroke-dasharray:${RC.toFixed(2)};stroke-dashoffset:${RC.toFixed(2)}"/></svg><span class="sk-pct"></span></div>
  <div class="sk-nm"><button type="button" class="sk-tn" data-ren="${esc(t.id)}" title="Nomini o‘zgartirish">${esc(t.name)}</button><div class="sk-tt" aria-live="off"></div><div class="muted tiny sk-te"></div></div>
  <div class="sk-row">${dn?`<button type="button" class="sm" data-tgo="${esc(t.id)}">Yana</button>`:`<button type="button" class="sm${t.status=='run'?' dark':''}" data-tgo="${esc(t.id)}">${t.status=='run'?'Pauza':t.status=='pause'?'Davom':'Boshlash'}</button>`}<button type="button" class="ghost sm" data-tadd="${esc(t.id)}">+1 daq</button><button type="button" class="ghost sm" data-trst="${esc(t.id)}"${t.status=='idle'&&t.dur==t.base?' disabled':''}>Qayta</button><button type="button" class="x" data-tdel="${esc(t.id)}" aria-label="«${esc(t.name)}» taymerini o‘chirish">×</button></div></div>`}).join(''):'<div class="empty">Taymer yo‘q. Yuqoridagi tayyor variantlardan birini bosing yoki vaqtni kiriting.</div>';
 updTimers(now)}
function updTimers(now){for(const c of $$('#sk-tl .sk-tc',el)){const t=st.timers.find(x=>x.id==c.dataset.id);if(!t)continue;const left=tLeft(t,now);const fr=t.dur?Math.min(1,Math.max(0,1-left/t.dur)):1;
 const arc=c.querySelector('.sk-arc');arc.style.strokeDashoffset=String(RC*(1-fr));arc.style.opacity=fr>0.002?1:0;c.querySelector('.sk-pct').textContent=Math.floor(fr*100)+'%';
 c.querySelector('.sk-tt').textContent=t.status=='done'?'0:00':fmtHMS(left/1000);
 c.querySelector('.sk-te').textContent=t.status=='run'?'Tugaydi: '+hhmm(t.end)+' · jami '+fmtDur(t.dur/1000):t.status=='pause'?'To‘xtatilgan · jami '+fmtDur(t.dur/1000):t.status=='done'?'Tugadi: '+hhmm(t.doneAt||now):'Tayyor · '+fmtDur(t.dur/1000)}}
function addTimer(name,ms,start){if(!(ms>=1000)){toast('Vaqtni kiriting');return}if(st.timers.length>=30){toast('Ko‘pi bilan 30 ta taymer');return}ensureAC();let t=tNew(name||'Taymer',Math.min(ms,99*3600e3+59*60e3+59e3));if(start)t=tStart(t,Date.now());st.timers.unshift(t);save();renderTimers();ensureTicker();setTitle()}
function tUpd(id,fn){const i=st.timers.findIndex(x=>x.id==id);if(i<0)return;st.timers[i]=fn(st.timers[i]);save();renderTimers();ensureTicker();setTitle()}

/* ================= UI: interval ================= */
function panelHiit(){return`<div id="sk-p-hiit" role="tabpanel" hidden>
 <div class="sk-wrap"><div class="stack">
  <div class="sk-hb idle" id="sk-hb"><div class="sk-ph" id="sk-hph">Tayyor</div><div class="sk-big" id="sk-ht">0:00</div><div class="sk-hi" id="sk-hinfo"></div><div class="sk-hi" id="sk-hnext"></div>
   <div class="sk-ctl sk-fx"><button type="button" data-hc="go" class="sk-hgo">Pauza</button><button type="button" data-hc="skip">O‘tkazish</button><button type="button" data-hc="exit">Chiqish</button></div></div>
  <div class="sk-tlbar" id="sk-htl" aria-hidden="true"></div>
  <div class="row between small"><span id="sk-hel" class="muted"></span><span id="sk-hrem" class="muted"></span></div>
  <div class="sk-ctl"><button type="button" data-hc="go" class="sk-hgo" id="sk-hgo">Boshlash</button><button class="ghost" type="button" data-hc="back">Orqaga</button><button class="ghost" type="button" data-hc="skip">O‘tkazish</button><button class="ghost" type="button" data-hc="reset">Qayta</button><button class="dark" type="button" data-hc="full">To‘liq ekran</button></div>
  <p class="muted tiny" style="margin:0;text-align:center"><kbd>Probel</kbd> boshlash/pauza · <kbd>N</kbd> keyingi bosqich · <kbd>R</kbd> qayta · <kbd>F</kbd> to‘liq ekran. Bosqich almashganda va oxirgi 3 soniyada ovozli signal.</p>
 </div>
 <div class="stack">
  <div class="row"><span class="small muted">Tayyor dasturlar:</span><div class="chips" id="sk-hpre">${HPRE.map(([n],i)=>`<button type="button" class="chip" data-hp="${i}">${esc(n)}</button>`).join('')}</div></div>
  <div class="chips" id="sk-hmy"></div>
  <div class="sk-hset">${HKEYS.map(([k,n,a,b])=>`<label class="f">${esc(n)}${k=='rounds'||k=='sets'?'':' (son.)'}<input type="number" inputmode="numeric" id="sk-h-${k}" data-h="${k}" min="${a}" max="${b}"></label>`).join('')}</div>
  <div class="stat"><small>Mashg‘ulot davomiyligi</small><b id="sk-htot"></b><small id="sk-htot2"></small></div>
  <div class="row"><button class="ghost sm" type="button" id="sk-hsave">Dastur sifatida saqlash</button><label class="ck small"><input type="checkbox" id="sk-hbeep">Ovozli signallar</label></div>
 </div></div>
</div>`}
function hiitCfgOk(){const c=st.hiit;return c.work>0&&c.rounds>0}
function renderHiitSet(){HKEYS.forEach(([k])=>{const i=$('sk-h-'+k);if(i&&document.activeElement!=i)i.value=st.hiit[k]});$('sk-hbeep').checked=st.hiit.beep!==false;
 const L=phases(st.hiit),T=total(L);$('sk-htot').textContent=fmtHMS(T,true);const w=L.filter(p=>p.k=='work').length;$('sk-htot2').textContent=`${w} ta ish bosqichi · ${fmtDur(w*st.hiit.work)} faol mashq`;
 $$('#sk-hpre .chip',el).forEach((b,i)=>{const p=HPRE[i][1];b.classList.toggle('on',Object.keys(p).every(k=>+st.hiit[k]==p[k]))});
 $('sk-hmy').innerHTML=st.hmy.map((p,i)=>`<span class="chip" style="padding:0 0 0 2px;gap:0"><button type="button" data-hmy="${i}" style="background:none;color:inherit;min-height:34px;padding:4px 8px;font-weight:500;font-size:14px">${esc(p.n)}</button><button type="button" data-hmyx="${i}" aria-label="«${esc(p.n)}» dasturini o‘chirish" style="background:none;color:var(--mut);min-height:34px;padding:4px 10px 4px 2px">×</button></span>`).join('');
 const tl=$('sk-htl');tl.innerHTML=T?L.map(p=>`<i style="width:${p.d/T*100}%;background:${PH[p.k].c}" title="${esc(PH[p.k].n)} ${p.d} son"></i>`).join('')+'<b id="sk-hcur"></b>':'';updHiit(Date.now())}
function updHiit(now){if(!el)return;const r=st.hrun,L=phases(st.hiit),T=total(L);const hb=$('sk-hb');
 const e=hEl(r,now)/1000;const x=locate(L,e);
 const go=st.hrun&&st.hrun.status=='run';$$('.sk-hgo',el).forEach(b=>{b.textContent=go?'Pauza':r&&r.status=='pause'?'Davom etish':'Boshlash'});$('sk-hgo').classList.toggle('dark',go);
 if(!r){hb.className='sk-hb idle';hb.style.background='';$('sk-hph').textContent='Tayyor';$('sk-ht').textContent=fmtHMS(T,true);$('sk-hinfo').textContent=`${st.hiit.rounds} raund × ${st.hiit.sets} to‘plam`;$('sk-hnext').textContent=L[0]?'Birinchi: '+PH[L[0].k].n+' '+fmtHMS(L[0].d,true):'';}
 else if(x.done||r.status=='done'){hb.className='sk-hb fin';hb.style.background='';$('sk-hph').textContent='Tugadi';$('sk-ht').textContent=fmtHMS(T,true);$('sk-hinfo').textContent='Barakalla! Mashg‘ulot yakunlandi.';$('sk-hnext').textContent=''}
 else{hb.className='sk-hb';hb.style.background=PH[x.p.k].c;$('sk-hph').textContent=PH[x.p.k].n+(r.status=='pause'?' · pauza':'');$('sk-ht').textContent=fmtHMS(x.left);
  $('sk-hinfo').textContent=x.p.k=='prep'?'Boshlanishiga tayyorlaning':`Raund ${x.p.r} / ${st.hiit.rounds}`+(st.hiit.sets>1?` · To‘plam ${x.p.s} / ${st.hiit.sets}`:'');
  const nx=L[x.i+1];$('sk-hnext').textContent=nx?'Keyingi: '+PH[nx.k].n+' '+fmtHMS(nx.d,true):'Keyingi: yakun'}
 const el2=Math.min(T,e);$('sk-hel').textContent='O‘tdi: '+fmtHMS(el2,true);$('sk-hrem').textContent='Qoldi: '+fmtHMS(Math.max(0,T-el2));
 const cur=$('sk-hcur');if(cur)cur.style.left=`calc(${T?Math.min(100,el2/T*100):0}% - 1px)`;setTitle()}
function hiitTick(now){const r=st.hrun;if(!r||r.status!='run')return;const L=phases(st.hiit),T=total(L);const e=hEl(r,now)/1000;const x=locate(L,e);const beepOn=st.hiit.beep!==false;
 if(x.done){st.hrun=Object.assign({},r,{status:'done',acc:T*1000,t0:0});save();if(beepOn)beep('done');hLast={i:-1,sec:-1};if(!visible)toast('Interval mashg‘uloti tugadi');if(el)updHiit(now);return}
 const sec=Math.ceil(x.left);
 if(x.i!==hLast.i){if(hLast.i!==-1&&beepOn)beep(x.p.k=='work'?'work':'rest');hLast={i:x.i,sec}}
 else if(sec!==hLast.sec){if(beepOn&&sec<=3&&sec>=1)beep('count');hLast.sec=sec}}
function hiitGo(){ensureAC();const now=Date.now();const r=st.hrun;if(!hiitCfgOk()){toast('Ish vaqti va raundlar sonini kiriting');return}
 if(!r||r.status=='done'){st.hrun={status:'run',t0:now,acc:0};hLast={i:-1,sec:-1};const L=phases(st.hiit);if(st.hiit.beep!==false)beep(L[0]&&L[0].k=='work'?'work':'count')}
 else if(r.status=='run')st.hrun={status:'pause',t0:0,acc:hEl(r,now)};else st.hrun={status:'run',t0:now,acc:r.acc};
 save();ensureTicker();updHiit(now)}
function hiitJump(dir){const r=st.hrun;if(!r||r.status=='done')return;const now=Date.now();const L=phases(st.hiit);const e=hEl(r,now)/1000;const x=locate(L,e);if(x.done)return;
 let tgt;if(dir>0)tgt=x.p.t0+x.p.d;else tgt=x.into>2||x.i==0?x.p.t0:L[x.i-1].t0;
 const acc=Math.max(0,tgt*1000+(dir>0?1:0));st.hrun=r.status=='run'?{status:'run',t0:now,acc}:{status:'pause',t0:0,acc};hLast={i:-1,sec:-1};save();tick()}
function hiitReset(){if(!st.hrun)return;const old=st.hrun;st.hrun=null;hLast={i:-1,sec:-1};save();setFull(false);ensureTicker();updHiit(Date.now());if(old.status!='done')toast('Mashg‘ulot qayta boshlandi',{undo(){if(st.hrun)return;st.hrun=old.status=='run'?{status:'pause',t0:0,acc:hEl(old,Date.now())}:old;save();updHiit(Date.now())}})}
function setFull(on){el.classList.toggle('sk-full',on)}

/* ================= UI: dunyo soati ================= */
function panelWorld(){return`<div id="sk-p-world" role="tabpanel" hidden>
 <div class="row" style="margin-bottom:12px"><select id="sk-cadd" style="flex:1 1 200px;width:auto" aria-label="Shahar tanlash"></select><button type="button" id="sk-caddb">Shahar qo‘shish</button><label class="ck small"><input type="checkbox" id="sk-csec">Soniyalar</label></div>
 <div class="sk-cl" id="sk-cl"></div>
 <h3>Vaqt konvertori</h3>
 <div class="box stack"><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));align-items:end">
  <label class="f">Shahar<select id="sk-cvf"></select></label><label class="f">Sana<input type="date" id="sk-cvd"></label><label class="f">Vaqt<input type="time" id="sk-cvt"></label><button class="ghost" type="button" id="sk-cvnow">Hozirgi vaqt</button></div>
  <p class="muted small" id="sk-cvh" style="margin:0"></p>
  <div class="scroll"><table class="sk-conv" id="sk-cvtab"></table></div>
  <p class="muted tiny" style="margin:0">Yashil — odatiy ish vaqti (9:00–18:00), kulrang — tun (22:00–7:00). Yozgi vaqtga o‘tish avtomatik hisobga olinadi.</p></div>
</div>`}
function clockSvg(p){const ha=((p.h%12)+p.mi/60)*30,ma=(p.mi+p.s/60)*6,sa=p.s*6;const night=p.h<6||p.h>=20;
 return`<svg class="sk-ana" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="26" style="fill:${night?'var(--ink)':'var(--soft)'};stroke:var(--line)"/>${[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>{const a=i*Math.PI/6;return`<line x1="${(28+21*Math.sin(a)).toFixed(1)}" y1="${(28-21*Math.cos(a)).toFixed(1)}" x2="${(28+24*Math.sin(a)).toFixed(1)}" y2="${(28-24*Math.cos(a)).toFixed(1)}" style="stroke:${night?'var(--bg)':'var(--mut)'};stroke-width:${i%3?1:2}"/>`}).join('')}
 <line x1="28" y1="28" x2="28" y2="14" transform="rotate(${ha.toFixed(1)} 28 28)" style="stroke:${night?'var(--bg)':'var(--ink)'};stroke-width:3;stroke-linecap:round"/><line x1="28" y1="28" x2="28" y2="8" transform="rotate(${ma.toFixed(1)} 28 28)" style="stroke:${night?'var(--bg)':'var(--ink)'};stroke-width:2;stroke-linecap:round"/>${st.secs?`<line x1="28" y1="31" x2="28" y2="7" transform="rotate(${sa} 28 28)" style="stroke:var(--acc);stroke-width:1"/>`:''}<circle cx="28" cy="28" r="2" style="fill:var(--acc)"/></svg>`}
function cityInfo(n,now,bp,bo){const z=TZ[n];const p=parts(z,now);if(!p)return null;const o=offMin(z,now);const rel=dayRel(p,bp);const isB=n==st.base;
 return{svg:clockSvg(p),info:`<div class="sk-cn">${esc(n)}${isB?' <span class="tag acc">asosiy</span>':''}</div><div class="sk-ct">${pad(p.h)}:${pad(p.mi)}${st.secs?`<span class="muted" style="font-size:16px">:${pad(p.s)}</span>`:''}</div>
   <div class="muted tiny">${p.d}-${OY[p.mo-1]}, ${HK[p.wd].toLowerCase()}${rel?` · <b>${rel>0?'ertaga':'kecha'}</b>`:''}</div><div class="tiny">${isB?esc(fmtUtc(o)):`<span class="${o-bo>0?'acc':''}">${esc(fmtOff(o-bo))}</span> <span class="muted">· ${esc(fmtUtc(o))}</span>`}</div>`}}
function renderWorld(){if(!el)return;const now=Date.now();
 $('sk-cl').innerHTML=st.cities.map((n,i)=>{const isB=n==st.base;
  return`<div class="sk-cc${isB?' base':''}" data-city="${esc(n)}"><div class="sk-d1"></div><div class="sk-d2"></div>
   <div class="sk-ca"><button type="button" class="x" data-cup="${i}" aria-label="${esc(n)} — yuqoriga"${i?'':' disabled'}>↑</button>${isB?'':`<button type="button" class="x" data-cbase="${esc(n)}" aria-label="${esc(n)} — asosiy shahar qilish" title="Asosiy qilish">⌂</button>`}<button type="button" class="x" data-cdel="${i}" aria-label="${esc(n)} — olib tashlash">×</button></div></div>`}).join('')||'<div class="empty">Shahar qo‘shing.</div>';
 const avail=CITIES.filter(([n,z])=>!st.cities.includes(n)&&dtf(z));$('sk-cadd').innerHTML=avail.map(([n,z])=>`<option value="${esc(n)}">${esc(n)} (${esc(fmtUtc(offMin(z,now)))})</option>`).join('');$('sk-caddb').disabled=!avail.length;$('sk-csec').checked=!!st.secs;updWorld()}
function updWorld(){if(!el)return;const now=Date.now();const bz=TZ[st.base];const bp=parts(bz,now),bo=offMin(bz,now);
 for(const c of $$('#sk-cl .sk-cc',el)){const x=cityInfo(c.dataset.city,now,bp,bo);if(!x)continue;c.querySelector('.sk-d1').innerHTML=x.svg;c.querySelector('.sk-d2').innerHTML=x.info}}
function renderConv(){const c=st.conv;const sel=$('sk-cvf');if(!sel.options.length)sel.innerHTML=CITIES.filter(([n,z])=>dtf(z)).map(([n])=>`<option>${esc(n)}</option>`).join('');
 sel.value=c.from;if(document.activeElement!=$('sk-cvd'))$('sk-cvd').value=c.date;if(document.activeElement!=$('sk-cvt'))$('sk-cvt').value=c.time;
 const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(c.date),tm=/^(\d{1,2}):(\d{2})/.exec(c.time);if(!m||!tm||!TZ[c.from]){$('sk-cvtab').innerHTML='';$('sk-cvh').textContent='Sana va vaqtni kiriting';return}
 const t=wallToUtc(TZ[c.from],+m[1],+m[2],+m[3],+tm[1],+tm[2]);const fp=parts(TZ[c.from],t);
 $('sk-cvh').textContent=`${c.from}: ${fp.d}-${OY[fp.mo-1]} ${fp.y}, ${pad(fp.h)}:${pad(fp.mi)} bo‘lganda:`;
 const list=[...new Set([c.from].concat(st.cities))];
 $('sk-cvtab').innerHTML=`<tr><th>Shahar</th><th class="n">Vaqt</th><th>Sana</th><th class="n">Farq</th></tr>`+list.map(n=>{const p=parts(TZ[n],t);if(!p)return'';const rel=dayRel(p,fp);const o=offMin(TZ[n],t)-offMin(TZ[c.from],t);const cls=p.h>=9&&p.h<18?'work':(p.h>=22||p.h<7)?'night':'';
  return`<tr class="${cls}"><td>${esc(n)}${n==c.from?' <span class="tag acc">manba</span>':''}</td><td class="n"><b>${pad(p.h)}:${pad(p.mi)}</b></td><td class="small">${p.d}-${OY[p.mo-1]}${rel?` <span class="tag">${rel>0?'+':'−'}${Math.abs(rel)} kun</span>`:''}</td><td class="n small muted">${n==c.from?'—':esc(fmtOff(o))}</td></tr>`}).join('')}
function worldLoop(){clearInterval(wTimer);wTimer=null;if(visible&&st.tab=='world'){renderWorld();const ms=1000-Date.now()%1000;wTimer=setTimeout(()=>{updWorld();wTimer=setInterval(updWorld,1000)},ms+10)}}

/* ================= umumiy ================= */
function setTab(k){st.tab=k;save();$$('#sk-tabs button',el).forEach(b=>{const on=b.dataset.tab==k;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});TABS.forEach(([t])=>$('sk-p-'+t).hidden=t!=k);
 if(k!='hiit')setFull(false);
 if(k=='sw')renderSw();if(k=='tm')renderTimers();if(k=='hiit')renderHiitSet();if(k=='world'){renderConv()}
 loopSw();swTitleLoop();worldLoop();setTitle()}
function renderSnd(){$('sk-snd').value=st.snd.sound;$('sk-rep').value=String(st.snd.rep);$('sk-vol').value=st.snd.vol;$('sk-volv').textContent=st.snd.vol+'%'}

function init(root){el=root;
 el.innerHTML=css()+`<div class="head"><div><h2>Sekundomer va taymer</h2><p class="sub">Aniq sekundomer, bir vaqtda bir nechta taymer, interval mashg‘ulotlari va dunyo soati.</p></div></div>
 <div class="seg sk-tabs" role="tablist" id="sk-tabs" aria-label="Bo‘limlar">${TABS.map(([k,n])=>`<button type="button" role="tab" data-tab="${k}">${n}</button>`).join('')}</div>
 ${panelSw()}${panelTm()}${panelHiit()}${panelWorld()}`;
 renderSnd();setTab(st.tab);renderTimers();

 el.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||!el.contains(b))return;const id=b.id,d=b.dataset;
  if(d.tab){setTab(d.tab);return}
  if(id=='sk-swgo')swToggle();else if(id=='sk-swlap')swDoLap();else if(id=='sk-swrst')swReset();else if(id=='sk-swcopy')swCopy(b);
  else if(d.pre){const[n,s]=PRESETS[+d.pre];addTimer(n,s*1000,true);toast(`«${n}» taymeri boshlandi: ${fmtDur(s)}`)}
  else if(id=='sk-tadd'||id=='sk-tadd2'){const h=Math.max(0,pnum($('sk-th').value)||0),m=Math.max(0,pnum($('sk-tm').value)||0),s=Math.max(0,pnum($('sk-ts').value)||0);const ms=Math.round((h*3600+m*60+s)*1000);const nm=$('sk-tname').value.trim().slice(0,40);addTimer(nm||('Taymer '+fmtDur(ms/1000)),ms,id=='sk-tadd');if(ms>=1000)$('sk-tname').value=''}
  else if(d.tgo){ensureAC();tUpd(d.tgo,t=>t.status=='run'?tPause(t,Date.now()):tStart(t,Date.now()))}
  else if(d.tadd){tUpd(d.tadd,t=>tAdd(t,60000,Date.now()))}
  else if(d.trst){tUpd(d.trst,tReset)}
  else if(d.tdel){const i=st.timers.findIndex(x=>x.id==d.tdel);if(i<0)return;const[t]=st.timers.splice(i,1);save();renderTimers();ensureTicker();setTitle();toast(`«${t.name}» o‘chirildi`,{undo(){st.timers.splice(Math.min(i,st.timers.length),0,t);if(t.status=='run'&&t.end<=Date.now()){t.status='done';t.left=0;t.doneAt=t.end}save();renderTimers();ensureTicker()}})}
  else if(d.ren){const t=st.timers.find(x=>x.id==d.ren);if(!t)return;const v=await promptBox('Taymer nomi',t.name,'Masalan: Choy');if(v==null)return;const nm=v.trim().slice(0,40);if(!nm)return;tUpd(t.id,x=>Object.assign({},x,{name:nm}))}
  else if(id=='sk-tpall'){const now=Date.now();let n=0;st.timers=st.timers.map(t=>{if(t.status=='run'){n++;return tPause(t,now)}return t});save();renderTimers();ensureTicker();setTitle();toast(n?n+' ta taymer to‘xtatildi':'Ishlayotgan taymer yo‘q')}
  else if(id=='sk-tclr'){const old=st.timers.slice();const keep=st.timers.filter(t=>t.status!='done');if(keep.length==old.length){toast('Tugagan taymer yo‘q');return}st.timers=keep;save();renderTimers();toast((old.length-keep.length)+' ta taymer olib tashlandi',{undo(){const ids=new Set(st.timers.map(t=>t.id));st.timers=old.filter(t=>t.status=='done'&&!ids.has(t.id)).concat(st.timers);save();renderTimers()}})}
  else if(id=='sk-test'){ensureAC();stopAlarm();const s=SOUNDS[st.snd.sound]||SOUNDS.qongiroq;if(ac){try{s.p(ac.currentTime+0.03,volOf(st.snd.vol||50))}catch(e){}}}
  else if(d.hc){const c=d.hc;if(c=='go')hiitGo();else if(c=='skip')hiitJump(1);else if(c=='back')hiitJump(-1);else if(c=='reset')hiitReset();else if(c=='full'){setFull(true);if(!st.hrun||st.hrun.status!='run')hiitGo()}else if(c=='exit')setFull(false)}
  else if(d.hp){if(st.hrun&&st.hrun.status=='run'&&!(await confirmBox('Mashg‘ulot davom etmoqda. Dastur almashtirilsa, u qayta boshlanadi.','Almashtirish')))return;st.hiit=Object.assign({},st.hiit,HPRE[+d.hp][1]);st.hrun=null;save();ensureTicker();renderHiitSet()}
  else if(d.hmy){const p=st.hmy[+d.hmy];if(!p)return;if(st.hrun&&st.hrun.status=='run'&&!(await confirmBox('Mashg‘ulot davom etmoqda. Dastur almashtirilsa, u qayta boshlanadi.','Almashtirish')))return;st.hiit=Object.assign({},st.hiit,p.c);st.hrun=null;save();ensureTicker();renderHiitSet()}
  else if(d.hmyx){const i=+d.hmyx;const p=st.hmy[i];if(!p)return;st.hmy.splice(i,1);save();renderHiitSet();toast(`«${p.n}» o‘chirildi`,{undo(){st.hmy.splice(i,0,p);save();renderHiitSet()}})}
  else if(id=='sk-hsave'){const c=st.hiit;const v=await promptBox('Dastur nomi',`${c.work}/${c.rest} × ${c.rounds}${c.sets>1?' × '+c.sets:''}`,'Masalan: Ertalabki mashq');if(v==null||!v.trim())return;const cfg={};HKEYS.forEach(([k])=>cfg[k]=c[k]);st.hmy.push({n:v.trim().slice(0,30),c:cfg});st.hmy=st.hmy.slice(-12);save();renderHiitSet();toast('Dastur saqlandi')}
  else if(id=='sk-caddb'){const n=$('sk-cadd').value;if(!n||st.cities.includes(n))return;st.cities.push(n);save();renderWorld();renderConv();toast(n+' qo‘shildi')}
  else if(d.cdel!=null&&d.cdel!==undefined&&b.hasAttribute('data-cdel')){const i=+d.cdel;const n=st.cities[i];st.cities.splice(i,1);if(st.base==n)st.base=st.cities[0]||'Toshkent';save();renderWorld();renderConv();toast(n+' olib tashlandi',{undo(){if(!st.cities.includes(n))st.cities.splice(Math.min(i,st.cities.length),0,n);save();renderWorld();renderConv()}})}
  else if(b.hasAttribute('data-cup')){const i=+d.cup;if(i<1)return;[st.cities[i-1],st.cities[i]]=[st.cities[i],st.cities[i-1]];save();renderWorld();renderConv()}
  else if(d.cbase){st.base=d.cbase;save();renderWorld();toast(d.cbase+' asosiy shahar qilindi')}
  else if(id=='sk-cvnow'){const p=parts(TZ[st.conv.from],Date.now());st.conv.date=p.y+'-'+pad(p.mo)+'-'+pad(p.d);st.conv.time=pad(p.h)+':'+pad(p.mi);$('sk-cvd').value=st.conv.date;$('sk-cvt').value=st.conv.time;save();renderConv()}});
 el.addEventListener('input',e=>{const t=e.target;
  if(t.dataset.h){const k=t.dataset.h,def=HKEYS.find(x=>x[0]==k);const v=Math.round(pnum(t.value));if(!isFinite(v))return;st.hiit[k]=Math.min(def[3],Math.max(def[2],v));if(st.hrun&&st.hrun.status!='run')st.hrun=null;save();renderHiitSet()}
  else if(t.id=='sk-vol'){st.snd.vol=+t.value;$('sk-volv').textContent=t.value+'%';save()}
  else if(t.id=='sk-cvd'||t.id=='sk-cvt'){st.conv[t.id=='sk-cvd'?'date':'time']=t.value;save();renderConv()}});
 el.addEventListener('change',e=>{const t=e.target;
  if(t.dataset.h)renderHiitSet();
  else if(t.id=='sk-snd'){st.snd.sound=t.value;save();ensureAC();stopAlarm();const s=SOUNDS[t.value];if(ac&&s)try{s.p(ac.currentTime+0.03,volOf(st.snd.vol))}catch(x){}}
  else if(t.id=='sk-rep'){st.snd.rep=+t.value;save()}
  else if(t.id=='sk-hbeep'){st.hiit.beep=t.checked;save()}
  else if(t.id=='sk-csec'){st.secs=t.checked;save();renderWorld()}
  else if(t.id=='sk-cvf'){st.conv.from=t.value;save();renderConv()}});
 el.addEventListener('keydown',e=>{if(e.target.id=='sk-tname'&&e.key=='Enter'){e.preventDefault();$('sk-tadd').click()}});
 document.addEventListener('keydown',e=>{if(!visible||el.hidden||document.querySelector('.modal,.pal'))return;
  if(e.key=='Escape'&&el.classList.contains('sk-full')){setFull(false);return}
  if(e.ctrlKey||e.metaKey||e.altKey)return;const tg=e.target;if(/INPUT|TEXTAREA|SELECT/.test(tg.tagName||'')||tg.isContentEditable)return;
  const k=e.key.toLowerCase(),sp=e.key==' '||e.code=='Space';
  if(st.tab=='sw'){if(sp){if(/BUTTON|A|SUMMARY/.test(tg.tagName||'')&&tg.id!='sk-swgo')return;e.preventDefault();swToggle();if(tg.id=='sk-swgo')tg.blur()}else if(k=='l'||k=='д'){e.preventDefault();swDoLap()}else if(k=='r'||k=='к'){e.preventDefault();swReset()}}
  else if(st.tab=='hiit'){if(sp){if(/BUTTON|A|SUMMARY/.test(tg.tagName||'')&&!tg.classList.contains('sk-hgo'))return;e.preventDefault();hiitGo();if(tg.classList&&tg.classList.contains('sk-hgo'))tg.blur()}else if(k=='n'||k=='т'){e.preventDefault();hiitJump(1)}else if(k=='r'||k=='к'){e.preventDefault();hiitReset()}else if(k=='f'||k=='а'){e.preventDefault();setFull(!el.classList.contains('sk-full'))}}
  else if(st.tab=='tm'&&k=='n'){e.preventDefault();$('sk-tname').focus()}});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&st){tick();if(visible&&st.tab=='world')renderWorld()}});
}

/* ---- yuklanganda: qayta yuklashdan oldin tugagan taymerlarni belgilash va taktlagichni yoqish ---- */
st=load();
(function boot(){const now=Date.now();let ch=false;st.timers=st.timers.map(t=>{if(t.status=='run'&&t.end<=now){ch=true;const x=Object.assign({},t,{status:'done',left:0,doneAt:t.end});setTimeout(()=>finished(x,true),1200);return x}return t});
 if(st.hrun&&st.hrun.status=='run'){const L=phases(st.hiit);if(hEl(st.hrun,now)/1000>=total(L)){st.hrun={status:'done',t0:0,acc:total(L)*1000};ch=true}else{const x=locate(L,hEl(st.hrun,now)/1000);hLast={i:x.i,sec:Math.ceil(x.left)}}}
 if(ch)save();ensureTicker()})();

FI.app('sekundomer',{init,
 onShow(){visible=true;if(!el)return;if(st.tab=='sw')renderSw();if(st.tab=='tm')renderTimers();if(st.tab=='hiit')updHiit(Date.now());loopSw();swTitleLoop();worldLoop();setTitle()},
 onHide(){visible=false;cancelAnimationFrame(raf);raf=0;clearInterval(swTitleT);swTitleT=null;clearInterval(wTimer);clearTimeout(wTimer);wTimer=null;if(el)setFull(false)},
 summary(){const s=st||load();const now=Date.now();
  const run=s.timers.filter(t=>t.status=='run'&&t.end>now).sort((a,b)=>a.end-b.end)[0];
  if(run)return{value:fmtHMS((run.end-now)/1000),label:`«${run.name}» taymeri`+(s.timers.filter(t=>t.status=='run').length>1?` · yana ${s.timers.filter(t=>t.status=='run').length-1} ta`:'')};
  if(s.hrun&&s.hrun.status=='run'){const L=phases(s.hiit);const x=locate(L,hEl(s.hrun,now)/1000);if(!x.done)return{value:fmtHMS(x.left),label:'interval: '+PH[x.p.k].n.toLowerCase()}}
  if(s.sw&&(s.sw.run||s.sw.acc>0))return{value:fmtSW(swEl(s.sw,now)).slice(0,-3),label:s.sw.run?'sekundomer ishlayapti':'sekundomer to‘xtatilgan'};
  const p=parts('Asia/Tashkent',now);return{value:p?pad(p.h)+':'+pad(p.mi):'—',label:'Toshkentda hozir · '+s.cities.length+' ta shahar'}},
 _t:{fmtSW,fmtHMS,fmtDur,swNew,swEl,swStart,swPause,swLap,lapStats,tLeft,tStart,tPause,tReset,tAdd,tNew,phases,total,locate,hEl,parts,offMin,wallToUtc,fmtOff,fmtUtc,dayRel,CITIES}});
})();
