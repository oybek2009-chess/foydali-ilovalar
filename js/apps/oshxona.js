/* ====== Oshxona yordamchisi ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,num,uid,PAL,toast,modal,confirmBox,promptBox,copy}=FI;
const K='oshxona';
/* tayyor vaqtlar: nomi, soniya, izoh */
const PRESETS=[['Tuxum — yumshoq',300,'Qaynagan suvga solgandan keyin; sarig‘i suyuq'],['Tuxum — o‘rtacha',420,'Sarig‘i yarim qattiq'],['Tuxum — qattiq',600,'Keyin sovuq suvga soling — po‘chog‘i oson ajraladi'],
 ['Guruch (garnir)',1080,'Qaynagandan keyin past olovda, qopqoq yopiq'],['Makaron',540,'Qadoqdagi vaqtni ham tekshiring'],['Osh damlash',1500,'Suvi singgach, qopqoq yopiq, eng past olovda'],
 ['Somsa (duxovka)',1500,'200–220 °C, ustiga tuxum surting'],['Choy damlash',300,'Ko‘k choy: 3–5 daqiqa, uch marta qaytaring'],['Manti',2400,'Qasqonda, suv qaynagandan keyin'],
 ['Chuchvara',420,'Suv yuzasiga chiqqandan keyin 5–7 daqiqa'],['Kartoshka qaynatish',1200,'Butun o‘rtacha kartoshka'],['Grechka',900,'1 qism grechkaga 2 qism suv'],
 ['Xamir tindirish',1800,'Ustini yopib, iliq joyda'],['Sho‘rva (go‘sht pishishi)',5400,'Ko‘pigini olib, past olovda']];
/* zichlik: nomi, g/ml (250 ml stakan bo‘yicha o‘rtacha) */
const DENS=[['Suv',1],['Sut',1.03],['Qatiq, kefir',1.03],['Qaymoq (smetana)',1],['Un (bug‘doy)',.64],['Shakar',.8],['Shakar upasi',.72],['Guruch',.92],['O‘simlik yog‘i',.92],['Sariyog‘ (eritilgan)',.96],['Tuz (osh tuzi)',1.3],['Asal',1.4],['Kakao kukuni',.5],['Manna yormasi',.8],['Grechka',.84],['Suli yormasi (gerkules)',.36],['Mosh',.86],['No‘xat',.9],['Kraxmal',.72],['Mayiz',.76],['Yong‘oq (maydalangan)',.48],['Tomat pastasi',1.1],['Sirka',1.01]];
const UNITS=[['ml','ml','v',1],['l','litr','v',1000],['stakan','stakan','v',0],['osh','osh qoshiq','v',15],['desert','desert qoshiq','v',10],['choy','choy qoshiq','v',5],['g','gramm','m',1],['kg','kilogramm','m',1000]];
const GAS=[[.25,110],[.5,120],[1,140],[2,150],[3,160],[4,180],[5,190],[6,200],[7,220],[8,230],[9,240],[10,260]];
const OVEN=[['Meringa, quritish',100,120,'60–90 daqiqa'],['Pishloqli keks, chizkeyk',150,160,'50–60 daqiqa'],['Keks, biskvit',170,180,'25–45 daqiqa'],['Pirog, pechene',180,190,'15–40 daqiqa'],['Tovuq (butun)',190,200,'60–80 daqiqa'],['Somsa',200,220,'25–30 daqiqa'],['Duxovka noni',210,230,'20–30 daqiqa'],['Pitsa',230,250,'10–15 daqiqa']];
const SOUNDS=[['qongiroq','Qo‘ng‘iroq'],['signal','Signal'],['yumshoq','Yumshoq']];

/* ---------- sof funksiyalar: taymerlar ---------- */
const fmtT=s=>{s=Math.max(0,Math.ceil(s-1e-6));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return(h?h+':'+pad(m):m)+':'+pad(x)};
const durT=s=>{s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return[h?h+' soat':'',m?m+' daq':'',x?x+' s':''].filter(Boolean).join(' ')||'0 s'};
const hm=ms=>{const d=new Date(ms);return pad(d.getHours())+':'+pad(d.getMinutes())};
function leftOf(t,now){if(t.state=='run')return Math.max(0,(t.end-now)/1000);if(t.state=='pause')return Math.max(0,+t.left||0);if(t.state=='idle')return +t.dur||0;return 0}
function mkTimer(name,sec,now,col){sec=Math.max(1,Math.round(sec));return{id:uid(),name:name||'Taymer',dur:sec,base:sec,end:now+sec*1000,left:sec,state:'run',col:col||PAL[0],ringAt:0,missed:false,made:now}}
/* vaqti tugaganlarni belgilash: yangi tugaganlar ro‘yxatini qaytaradi */
function processT(timers,now,ringMax){const fin=[];ringMax=(+ringMax||60)*1000;
 timers.forEach(t=>{if(t.state=='run'&&t.end<=now){t.ringAt=t.end;t.left=0;if(now-t.end>ringMax){t.state='done';t.missed=true}else{t.state='ring';t.missed=false}fin.push(t)}
  else if(t.state=='ring'&&now-t.ringAt>ringMax){t.state='done'}});return fin}
function pauseT(t,now){if(t.state!='run')return;t.left=Math.max(0,(t.end-now)/1000);t.end=null;t.state='pause'}
function resumeT(t,now){if(t.state!='pause')return;t.end=now+t.left*1000;t.state='run'}
function addT(t,sec,now){if(t.state=='run'){t.end+=sec*1000;t.base+=sec}else if(t.state=='pause'){t.left+=sec;t.base+=sec}else{t.state='run';t.end=now+sec*1000;t.base=sec;t.left=sec;t.missed=false}}
function restartT(t,now){t.state='run';t.base=t.dur;t.end=now+t.dur*1000;t.left=t.dur;t.missed=false;t.ringAt=0}

/* ---------- sof funksiyalar: o‘lchovlar ---------- */
const unitOf=k=>UNITS.find(u=>u[0]==k)||UNITS[0];
const uml=(k,cup)=>{const u=unitOf(k);return k=='stakan'?(+cup||250):u[3]};
/* miqdorni boshqa birlikka: zichlik g/ml */
function convert(amt,from,to,dens,cup){const a=+amt;if(!isFinite(a))return NaN;const F=unitOf(from),T=unitOf(to);let ml;
 if(F[2]=='v')ml=a*uml(from,cup);else{if(!(dens>0))return NaN;ml=a*F[3]/dens}
 if(T[2]=='v')return ml/uml(to,cup);if(!(dens>0))return NaN;return ml*dens/T[3]}
const cToF=c=>c*9/5+32,fToC=f=>(f-32)*5/9;
function gasOf(c){let best=null,bd=1e9;GAS.forEach(([g,t])=>{const d=Math.abs(t-c);if(d<bd){bd=d;best=g}});return bd<=10?best:null}
const gasT=g=>g==null?'—':g==.25?'¼':g==.5?'½':String(g);
function ovenBand(c){return c<100?'juda past (iliq saqlash)':c<150?'past — quritish, meringa':c<180?'o‘rtacha — keks, biskvit':c<210?'o‘rtachadan yuqori — pirog, somsa, go‘sht':c<250?'yuqori — non, pitsa':'juda yuqori — grill'}
/* kasrlar */
const FR=[[0,''],[.25,'¼'],[1/3,'⅓'],[.5,'½'],[2/3,'⅔'],[.75,'¾'],[1,'']];
function frac(x){if(!(x>0))return'0';const w=Math.floor(x),r=x-w;let best=FR[0],bd=1;FR.forEach(f=>{const d=Math.abs(r-f[0]);if(d<bd){bd=d;best=f}});
 if(bd>.07)return num(Math.round(x*100)/100);const W=best[0]==1?w+1:w;return(W?String(W):'')+(best[1]?(W?' ':'')+best[1]:'')||'0'}
/* chiroyli ko‘rinish: konvertor uchun */
function nice(x,k){if(!isFinite(x))return'—';const u=unitOf(k);if(u[2]=='m'||k=='ml'||k=='l'){const ax=Math.abs(x);return num(ax>=100?Math.round(x):ax>=10?Math.round(x*10)/10:Math.round(x*100)/100)}return frac(x)}

/* ---------- retsept satrlari ---------- */
const UW=[['osh qoshiq','osh','sp'],['osh q.','osh','sp'],['os.q.','osh','sp'],['choy qoshiq','choy','sp'],['choy q.','choy','sp'],['ch.q.','choy','sp'],['desert qoshiq','desert','sp'],['qoshiq','qoshiq','sp'],['stakan','stakan','sp'],['st.','stakan','sp'],['piyola','piyola','sp'],['kosa','kosa','sp'],
 ['kilogramm','kg','m'],['kilogram','kg','m'],['kilo','kg','m'],['kg','kg','m'],['gramm','g','m'],['gram','g','m'],['gr','g','m'],['g','g','m'],['mg','mg','m'],
 ['millilitr','ml','v'],['ml','ml','v'],['litr','l','v'],['l','l','v'],
 ['dona','dona','c'],['ta','ta','c'],['bosh','bosh','c'],['tish','tish','c'],['bog‘','bog‘','c'],['dasta','dasta','c'],['bo‘lak','bo‘lak','c'],['paket','paket','c'],['qadoq','qadoq','c'],['quti','quti','c'],['banka','banka','c'],['shingil','shingil','c'],['varaq','varaq','c'],['chimdim','chimdim','x']]
 .sort((a,b)=>b[0].length-a[0].length);
const VF={'½':.5,'¼':.25,'¾':.75,'⅓':1/3,'⅔':2/3,'⅛':.125};
const QRX='(\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:[.,]\\d+)?\\s?[½¼¾⅓⅔⅛]|\\d+(?:[.,]\\d+)?|[½¼¾⅓⅔⅛])';
function pq(s){s=String(s).trim();let m;if((m=s.match(/^(\d+)\s+(\d+)\/(\d+)$/)))return +m[1]+ +m[2]/ +m[3];if((m=s.match(/^(\d+)\/(\d+)$/)))return +m[2]?+m[1]/ +m[2]:NaN;
 if((m=s.match(/^(\d+(?:[.,]\d+)?)\s?([½¼¾⅓⅔⅛])$/)))return parseFloat(m[1].replace(',','.'))+VF[m[2]];if(VF[s]!=null)return VF[s];return parseFloat(s.replace(',','.'))}
const normA=s=>s.replace(/[`'’ʻʼ]/g,'‘');
function matchUnit(rest){const r=normA(rest).toLowerCase();for(const[w,k,kind]of UW){if(r.startsWith(w)){const nx=r.charAt(w.length);if(!nx||/[\s,.;:)(\-–—]/.test(nx)||w.endsWith('.'))return{w,k,kind,len:w.length}}}return null}
/* satrni ajratish: {pre, q, q2, unit, kind, uraw, post} yoki {text} */
function parseLine(line){const raw=String(line);const s=raw.replace(/\s+$/,'');if(!s.trim())return{raw,text:s};
 const lead=s.match(new RegExp('^(\\s*(?:[-•*–]\\s*)?)'+QRX+'(?:\\s*[-–—]\\s*'+QRX+')?'));
 const build=(pre,qs,q2s,after)=>{const q=pq(qs),q2=q2s?pq(q2s):null;if(!isFinite(q))return null;const sp=after.match(/^\s*/)[0];const u=matchUnit(after.slice(sp.length));
  if(u)return{raw,pre,q,q2,unit:u.k,kind:u.kind,uraw:after.slice(sp.length,sp.length+u.len),sp,post:after.slice(sp.length+u.len)};return{raw,pre,q,q2,unit:'',kind:'c',uraw:'',sp:'',post:after}};
 if(lead){const r=build(lead[1],lead[2],lead[3],s.slice(lead[0].length));if(r)return r}
 /* oxirida: “Go‘sht — 500 g”, “Tuz: 1 choy qoshiq” */
 const re=new RegExp('([\\s:—–\\-]+)'+QRX+'(?:\\s*[-–—]\\s*'+QRX+')?','g');let m,last=null;while((m=re.exec(s)))last=m;
 if(last){const pre=s.slice(0,last.index)+last[1];const after=s.slice(last.index+last[0].length);const r=build(pre,last[2],last[3],after);if(r)return r}
 return{raw,text:s}}
const isSpoon=u=>['osh','choy','desert','qoshiq','stakan','piyola','kosa'].includes(u);
/* masshtablangan miqdor → {qs, unit} */
function niceQ(q,unit,kind){if(kind=='m'){let g=unit=='kg'?q*1000:unit=='mg'?q/1000:q;if(unit=='mg')return{qs:num(Math.round(q)),u:null};if(g>=1000){const kg=Math.round(g/10)/100;return{qs:num(kg),u:'kg'}}g=g<10?Math.round(g*2)/2:g<100?Math.round(g):Math.round(g/5)*5;return{qs:num(g),u:unit=='kg'?'g':null}}
 if(kind=='v'){let ml=unit=='l'?q*1000:q;if(ml>=1000){return{qs:num(Math.round(ml/10)/100),u:unit=='l'?null:'l'}}ml=ml<10?Math.round(ml*2)/2:ml<100?Math.round(ml):Math.round(ml/5)*5;return{qs:num(ml),u:unit=='l'?'ml':null}}
 if(kind=='sp'||kind=='x')return{qs:frac(Math.round(q*12)/12),u:null};
 if(q<1)return{qs:frac(q),u:null};if(q>=10)return{qs:num(Math.round(q)),u:null};return{qs:frac(Math.round(q*2)/2),u:null}}
function scaleLine(p,k){if(p.text!=null)return p.text;const a=niceQ(p.q*k,p.unit,p.kind);let qs=a.qs,u=a.u;if(p.q2!=null){const b=niceQ(p.q2*k,p.unit,p.kind);if(b.u==u)qs+='–'+b.qs;else return p.pre+a.qs+'–'+b.qs+(p.uraw?p.sp+p.uraw:'')+p.post}
 return p.pre+qs+(p.uraw?(u?p.sp||' ':p.sp)+(u||p.uraw):'')+p.post}
function scaleText(text,k){return String(text||'').split('\n').map(l=>scaleLine(parseLine(l),k)).join('\n')}

/* ---------- ma’lumot ---------- */
function base(){return{v:1,timers:[],presets:PRESETS.map(([n,s,note])=>({id:uid(),name:n,sec:s,note})),dens:DENS.map(([n,g])=>({id:uid(),name:n,g})),cup:250,
 conv:{amt:'1',from:'stakan',ing:'',show:'all'},temp:{c:'180'},rec:{text:'Osh (palov) — 4 kishilik:\n500 g mol go‘shti\n500 g guruch\n2 dona piyoz\n500 g sabzi\n150 ml o‘simlik yog‘i\n1 bosh sarimsoq\n1 osh qoshiq zira\n1,5 choy qoshiq tuz\n1/2 choy qoshiq qora murch\nNo‘xat — 1 stakan\nSuv: 2-3 stakan\nKo‘kat — ta’bga ko‘ra',from:'4',to:'6',mode:'p',k:'1,5',li:'1',have:'700'},
 snd:{vol:70,max:60,kind:'qongiroq'},ui:{tab:'taymer',tn:'',tm:'10',ts:'0',pedit:false}}}
function seed(){const s=base();s.conv.ing=s.dens[4].id;return s}
function fix(s){const b=base();if(!s||typeof s!='object')return seed();if(!Array.isArray(s.timers))s.timers=[];s.timers=s.timers.filter(t=>t&&t.id&&+t.dur>0).map(t=>Object.assign({base:t.dur,left:t.dur,col:PAL[0],ringAt:0},t));
 s.timers.forEach(t=>{if(t.state=='run'&&!(+t.end>0))t.state='idle';if(!['run','pause','ring','done','idle'].includes(t.state))t.state='idle'});
 if(!Array.isArray(s.presets))s.presets=b.presets;if(!Array.isArray(s.dens)||!s.dens.length)s.dens=b.dens;s.dens=s.dens.filter(d=>d&&d.name).map(d=>Object.assign({id:uid()},d,{g:+d.g>0?+d.g:1}));
 s.cup=+s.cup==200?200:250;['conv','temp','rec','snd','ui'].forEach(k=>{s[k]=Object.assign(b[k],s[k]||{})});if(!s.dens.some(d=>d.id==s.conv.ing))s.conv.ing=(s.dens.find(d=>/^Un/.test(d.name))||s.dens[0]).id;return s}
function load(){const s=S.get(K,null);if(s&&s.v==1)return fix(s);const n=seed();S.set(K,n);return n}

/* ---------- holat (ilova ochilmagan bo‘lsa ham taymerlar ishlaydi) ---------- */
let st=null,el=null,vis=false;
const G=()=>st||(st=load());
const save=()=>S.set(K,G());
const snap=()=>JSON.stringify(G());
const undoT=(m,sn)=>toast(m,{undo:()=>{st=fix(JSON.parse(sn));save();render();ensureTick()}});

/* ovoz */
let ac=null,master=null;
function ensureAC(){try{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ac=new C();master=ac.createGain();master.connect(ac.destination)}if(ac.state=='suspended')ac.resume()}catch(e){return null}return ac}
function tone(f,t0,dur,type,v){try{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t0);g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(v,t0+.02);g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);o.connect(g);g.connect(master);o.start(t0);o.stop(t0+dur+.05)}catch(e){}}
function ringSound(){ensureAC();if(!ac||ac.state!='running')return;const v=Math.max(0,Math.min(1,(+G().snd.vol||0)/100))*.5;if(v<=0)return;const t=ac.currentTime+.02,k=G().snd.kind;
 if(k=='signal'){[0,.18,.36].forEach(d=>tone(1046,t+d,.12,'square',v*.5))}else if(k=='yumshoq'){tone(523,t,.6,'sine',v);tone(659,t+.25,.7,'sine',v*.9)}else{tone(880,t,1.1,'sine',v);tone(1320,t,.7,'sine',v*.35);tone(880,t+.45,1,'sine',v*.8)}}
function unlock(){ensureAC();document.removeEventListener('pointerdown',unlock,true);document.removeEventListener('keydown',unlock,true)}

/* sarlavha miltillashi */
let flashT=null,baseTitle='',flashStr='';
function flashOn(){if(flashT)return;baseTitle=document.title;let on=false;flashT=setInterval(()=>{const r=G().timers.filter(t=>t.state=='ring');if(!r.length){flashOff();return}if(document.title!=flashStr&&document.title!=baseTitle)baseTitle=document.title;on=!on;flashStr='● Tayyor: '+r.map(t=>t.name).join(', ');document.title=on?flashStr:baseTitle},900)}
function flashOff(){if(flashT){clearInterval(flashT);flashT=null;if(document.title==flashStr||/^● Tayyor/.test(document.title))document.title=baseTitle||document.title}}

/* umumiy soat: ilova yopiq bo‘lsa ham ishlaydi */
let gT=null,lastBeep=0;
function ensureTick(){const need=G().timers.some(t=>t.state=='run'||t.state=='ring');if(need&&!gT)gT=setInterval(gtick,500);else if(!need&&gT){clearInterval(gT);gT=null}if(!G().timers.some(t=>t.state=='ring')){flashOff()}}
function notify(t){if(t.missed){toast(t.name+' — vaqti '+hm(t.ringAt)+' da tugagan edi',{ms:8000});return}
 toast(t.name+' tayyor!',{undo:()=>stopRing(t.id),undoLabel:'O‘chirish',ms:Math.max(6000,(+G().snd.max||60)*1000)});
 try{if(navigator.vibrate)navigator.vibrate([300,150,300,150,300])}catch(e){}
 document.addEventListener('pointerdown',unlock,true);document.addEventListener('keydown',unlock,true);flashOn();lastBeep=0}
function gtick(){const s=G(),now=Date.now();const before=s.timers.map(t=>t.state).join();const fin=processT(s.timers,now,s.snd.max);
 if(fin.length){save();fin.forEach(notify)}
 const ringing=s.timers.some(t=>t.state=='ring');if(ringing&&now-lastBeep>1600){lastBeep=now;ringSound()}
 const changed=before!=s.timers.map(t=>t.state).join();if(changed&&!fin.length)save();
 if(el&&vis&&s.ui.tab=='taymer'){if(changed)drawList();else paintTimes(now)}
 ensureTick()}
function stopRing(id){const s=G();s.timers.forEach(t=>{if(t.state=='ring'&&(!id||t.id==id))t.state='done'});save();ensureTick();if(el&&vis)render()}
function boot(){const s=G(),now=Date.now();const fin=processT(s.timers,now,s.snd.max);if(fin.length){save();fin.forEach(notify)}ensureTick()}
setTimeout(boot,400);

const TABS=[['taymer','Taymerlar'],['konv','O‘lchov'],['harorat','Harorat'],['retsept','Retseptni moslash'],['zichlik','Zichlik jadvali']];
const CSS=`<style>
#oshxona .os-tabs{margin-bottom:14px;overflow-x:auto;max-width:100%;flex-wrap:nowrap}#oshxona .os-tabs button{flex:none}
#oshxona .os-add{display:grid;grid-template-columns:minmax(0,2fr) repeat(2,minmax(0,.7fr)) auto;gap:8px;align-items:end}
#oshxona .os-add label{font-size:13px}
#oshxona .os-pre{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,150px),1fr));gap:8px}
#oshxona .os-pre button{background:var(--soft);color:var(--ink);font-weight:400;text-align:left;white-space:normal;display:flex;flex-direction:column;align-items:flex-start;gap:0;padding:8px 12px;border-radius:12px;min-height:0;line-height:1.3}
#oshxona .os-pre button:hover{background:var(--soft2)}#oshxona .os-pre b{font-weight:600}#oshxona .os-pre small{color:var(--mut);font-size:12.5px}
#oshxona .os-tl{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:10px;margin:12px 0}
#oshxona .os-t{border:1px solid var(--line);border-radius:16px;padding:12px 14px;background:var(--card);display:grid;gap:6px;border-top:5px solid var(--c)}
#oshxona .os-t.ring{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 8%,var(--card))}
html:not(.nomotion) #oshxona .os-t.ring{animation:osPulse 1s ease-in-out infinite alternate}
@keyframes osPulse{from{box-shadow:0 0 0 0 color-mix(in srgb,var(--bad) 0%,transparent)}to{box-shadow:0 0 0 6px color-mix(in srgb,var(--bad) 25%,transparent)}}
@media(prefers-reduced-motion:reduce){#oshxona .os-t.ring{animation:none!important}}
#oshxona .os-t.done{opacity:.75}
#oshxona .os-t .nm{display:flex;justify-content:space-between;gap:8px;align-items:center}
#oshxona .os-t .nm button.link{font-weight:600;color:var(--ink);text-align:left;padding:0;white-space:normal;overflow-wrap:anywhere}
#oshxona .os-r{font-size:clamp(34px,7vw,46px);font-weight:700;line-height:1;font-variant-numeric:tabular-nums;letter-spacing:-.01em}
#oshxona .os-t.ring .os-r{color:var(--bad)}
#oshxona .os-t .track i{background:var(--c);transition:none}
#oshxona .os-t small{color:var(--mut);font-size:13px}
#oshxona .os-t .bt{display:flex;flex-wrap:wrap;gap:6px}
#oshxona .os-b{display:inline-block;border-radius:20px;padding:1px 9px;font-size:12px;font-weight:600;background:var(--soft2);color:var(--mut);white-space:nowrap}
#oshxona .os-b.bad{background:color-mix(in srgb,var(--bad) 14%,transparent);color:var(--bad)}#oshxona .os-b.ok{background:color-mix(in srgb,var(--ok) 15%,transparent);color:var(--ok)}
#oshxona .os-banner{border-radius:14px;padding:12px 14px;background:color-mix(in srgb,var(--bad) 12%,var(--card));border:1px solid var(--bad);display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between;margin-bottom:12px}
#oshxona .os-cv{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1fr) minmax(0,1.4fr);gap:10px;align-items:end}
#oshxona .os-res{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,160px),1fr));gap:8px;margin-top:12px}
#oshxona .os-res div{background:var(--soft);border-radius:12px;padding:8px 12px}
#oshxona .os-res div.hi{background:var(--accs)}
#oshxona .os-res b{display:block;font-size:20px;font-variant-numeric:tabular-nums}#oshxona .os-res small{color:var(--mut)}
#oshxona .os-big{font-size:clamp(26px,5vw,36px);font-weight:700;line-height:1.1}
#oshxona .os-rec{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px}
#oshxona .os-rec textarea{min-height:260px;font-family:inherit;width:100%}
#oshxona .os-out{white-space:pre-wrap;background:var(--soft);border-radius:12px;padding:12px;min-height:260px;font-size:15px;overflow-wrap:anywhere}
#oshxona .os-out mark{background:var(--accs);color:var(--ink);border-radius:4px;padding:0 2px}
#oshxona .os-kr{display:flex;flex-wrap:wrap;gap:8px;align-items:end;margin-bottom:10px}
#oshxona .os-kr label{font-size:13px}#oshxona .os-kr input{width:90px}
#oshxona .os-dn input{width:86px}
#oshxona .os-gas{display:grid;grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:6px}
#oshxona .os-gas button{background:var(--soft);color:var(--ink);font-weight:400;display:flex;flex-direction:column;gap:0;padding:6px;min-height:0;line-height:1.25}
#oshxona .os-gas button.on{background:var(--accs);outline:2px solid var(--acc)}#oshxona .os-gas b{font-size:17px}#oshxona .os-gas small{color:var(--mut);font-size:12px}
#oshxona .os-th{height:14px;border-radius:7px;background:linear-gradient(90deg,#1d6fb8,#1f8a4c 30%,#b7791f 60%,#c62828);position:relative;margin:10px 0 4px}
#oshxona .os-th i{position:absolute;top:-5px;width:4px;height:24px;border-radius:2px;background:var(--ink);transform:translateX(-2px)}
.os-fm{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,130px),1fr));gap:10px}.os-fm .os-w{grid-column:1/-1}
@media(max-width:620px){#oshxona .os-add{grid-template-columns:repeat(2,minmax(0,1fr))}#oshxona .os-add .nmw{grid-column:1/-1}#oshxona .os-add .go{grid-column:1/-1}#oshxona .os-cv{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}#oshxona .os-cv .ing{grid-column:1/-1}#oshxona .os-rec{grid-template-columns:minmax(0,1fr)}#oshxona .os-rec textarea,#oshxona .os-out{min-height:180px}}
</style>`;

function init(sec){el=sec;G();
 el.innerHTML=CSS+`<div class="head"><div><h2>Oshxona yordamchisi</h2><p class="sub">Bir nechta nomli taymer (sahifa yangilansa ham saqlanadi), stakan va qoshiqni grammga aylantirish, duxovka harorati va retseptni porsiyaga moslash.</p></div></div>
 <div class="seg os-tabs" id="os-tabs" role="tablist" aria-label="Bo‘limlar"></div><div id="os-body" role="tabpanel"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('input',onInput);el.addEventListener('change',onChange);
 el.addEventListener('keydown',e=>{const b=e.target;if(b&&b.dataset&&b.dataset.u&&e.key=='Enter'){e.preventDefault();addFromForm();return}if(!b||!b.closest||!b.closest('[role=tablist]'))return;if(e.key!='ArrowRight'&&e.key!='ArrowLeft')return;e.preventDefault();const i=TABS.findIndex(t=>t[0]==st.ui.tab);const n=TABS[(i+(e.key=='ArrowRight'?1:-1)+TABS.length)%TABS.length][0];st.ui.tab=n;save();render();const f=el.querySelector('[data-tab="'+n+'"]');if(f&&f.focus)f.focus()});
 render()}
function render(){if(!el)return;const s=G();const nr=s.timers.filter(t=>t.state=='run'||t.state=='ring').length;
 $('os-tabs').innerHTML=TABS.map(([k,l])=>`<button type="button" role="tab" data-tab="${k}" class="${s.ui.tab==k?'on':''}" aria-selected="${s.ui.tab==k}" tabindex="${s.ui.tab==k?0:-1}">${l}${k=='taymer'&&nr?` <span class="os-b ${s.timers.some(t=>t.state=='ring')?'bad':'ok'}">${nr}</span>`:''}</button>`).join('');
 $('os-body').innerHTML=({taymer:vTimers,konv:vConv,harorat:vTemp,retsept:vRec,zichlik:vDens}[s.ui.tab]||vTimers)();if(s.ui.tab=='taymer')drawList()}

/* ---------- Taymerlar ---------- */
function vTimers(){const s=G(),u=s.ui;
 return`<div id="os-ban"></div><div class="box"><div class="os-add"><label class="f nmw" for="os-tn">Taymer nomi<input id="os-tn" data-u="tn" value="${esc(u.tn)}" placeholder="Masalan, Guruch" list="os-pl" autocomplete="off"></label>
 <label class="f" for="os-tm">Daqiqa<input id="os-tm" data-u="tm" inputmode="numeric" value="${esc(u.tm)}" autocomplete="off"></label><label class="f" for="os-ts">Soniya<input id="os-ts" data-u="ts" inputmode="numeric" value="${esc(u.ts)}" autocomplete="off"></label>
 <button type="button" class="go" data-a="tadd">Boshlash</button></div><datalist id="os-pl">${s.presets.map(p=>`<option value="${esc(p.name)}">`).join('')}</datalist>
 <div class="chips" style="margin-top:8px" aria-label="Tez boshlash">${[1,3,5,10,15,20,30,45,60].map(m=>`<button type="button" class="chip" data-a="tq" data-v="${m}">${m} daq</button>`).join('')}</div></div>
 <div class="row between" style="margin-top:12px"><h3 style="margin:0">Ishlayotganlar</h3><div class="row tight" id="os-tact"></div></div><div id="os-tl"></div>
 <div class="row between" style="margin-top:16px"><h3 style="margin:0">Tayyor vaqtlar</h3><button type="button" class="ghost sm" data-a="pedit" aria-pressed="${!!u.pedit}">${u.pedit?'Tayyor':'Tahrirlash'}</button></div>
 ${u.pedit?vPresetEdit():`<div class="os-pre" style="margin-top:8px">${s.presets.map(p=>`<button type="button" data-a="pstart" data-id="${p.id}" title="${esc(p.note||'')}"><b>${esc(p.name)}</b><small>${durT(p.sec)}${p.note?' · '+esc(p.note):''}</small></button>`).join('')||'<div class="empty">Tayyor vaqt yo‘q.</div>'}</div>`}
 <details style="margin-top:14px"><summary>Ovoz sozlamalari</summary><div class="row" style="margin-top:8px"><label class="f" for="os-snk">Ovoz<select id="os-snk" data-s="kind">${SOUNDS.map(([k,n])=>`<option value="${k}"${s.snd.kind==k?' selected':''}>${n}</option>`).join('')}</select></label>
 <label class="f" for="os-snv">Balandligi<input type="range" id="os-snv" min="0" max="100" data-s="vol" value="${+s.snd.vol}"></label><label class="f" for="os-snm">Qancha jiringlasin<select id="os-snm" data-s="max">${[[15,'15 soniya'],[30,'30 soniya'],[60,'1 daqiqa'],[120,'2 daqiqa'],[300,'5 daqiqa']].map(([v,n])=>`<option value="${v}"${+s.snd.max==v?' selected':''}>${n}</option>`).join('')}</select></label><button type="button" class="ghost sm" data-a="test">Sinab ko‘rish</button></div>
 <p class="muted small">Taymerlar boshqa ilovaga o‘tsangiz ham ishlaydi va jiringlaydi; tugash vaqti saqlanadi, sahifa yangilansa ham davom etadi. Brauzer ovozni bloklasa, sahifaga bir marta bosing. Brauzer yopiq bo‘lsa, signal chalinmaydi.</p></details>`}
function vPresetEdit(){const s=G();return`<div style="margin-top:8px">${s.presets.map((p,i)=>`<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><div class="grow"><b>${esc(p.name)}</b> <span class="muted small">${durT(p.sec)}${p.note?' · '+esc(p.note):''}</span></div><div class="row tight"><button type="button" class="ghost sm" data-a="pup" data-id="${p.id}" aria-label="Yuqoriga"${i?'':' disabled'}>↑</button><button type="button" class="ghost sm" data-a="pe" data-id="${p.id}">Tahrir</button><button type="button" class="x" data-a="pdel" data-id="${p.id}" aria-label="${esc(p.name)} — o‘chirish">×</button></div></div>`).join('')}
 <div class="row" style="margin-top:8px"><button type="button" data-a="padd">+ Yangi tayyor vaqt</button><button type="button" class="ghost" data-a="preset">Asl ro‘yxatni tiklash</button></div></div>`}
function sortedTimers(now){const o={ring:0,run:1,pause:2,idle:3,done:4};return G().timers.slice().sort((a,b)=>o[a.state]-o[b.state]||leftOf(a,now)-leftOf(b,now))}
function drawList(){const box=$('os-tl');if(!box)return;const s=G(),now=Date.now();const L=sortedTimers(now);const ring=L.filter(t=>t.state=='ring');
 const ban=$('os-ban');if(ban)ban.innerHTML=ring.length?`<div class="os-banner" role="alert"><b>Tayyor: ${esc(ring.map(t=>t.name).join(', '))}</b><div class="row tight"><button type="button" class="danger" data-a="stopall">Ovozni o‘chirish</button></div></div>`:'';
 const act=$('os-tact');if(act)act.innerHTML=(s.timers.some(t=>t.state=='done')?'<button type="button" class="ghost sm" data-a="clrdone">Tugaganlarni tozalash</button>':'')+(s.timers.length>1?'<button type="button" class="ghost sm" data-a="clrall">Hammasini o‘chirish</button>':'');
 box.innerHTML=L.length?`<div class="os-tl">${L.map(t=>tCard(t,now)).join('')}</div>`:'<div class="empty" style="margin:10px 0">Hozir taymer yo‘q. Yuqoridan vaqt kiriting yoki tayyor vaqtni tanlang.</div>'}
function tCard(t,now){const left=leftOf(t,now),pr=t.state=='done'||t.state=='ring'?100:Math.round((1-left/Math.max(1,t.base||t.dur))*100);
 const info=t.state=='run'?hm(t.end)+' da tugaydi':t.state=='pause'?'pauzada':t.state=='ring'?'Tayyor! '+hm(t.ringAt)+' da tugadi':t.state=='done'?(t.missed?'Sahifa yopiq paytda tugagan ('+hm(t.ringAt)+')':'Tugadi · '+hm(t.ringAt)):'boshlanmagan';
 const btn=t.state=='ring'?`<button type="button" class="danger sm" data-a="tstop" data-id="${t.id}">To‘xtatish</button><button type="button" class="ghost sm" data-a="tplus" data-v="60" data-id="${t.id}">+1 daq</button><button type="button" class="ghost sm" data-a="tplus" data-v="300" data-id="${t.id}">+5 daq</button>`
  :t.state=='done'||t.state=='idle'?`<button type="button" class="sm" data-a="trest" data-id="${t.id}">Qayta boshlash</button><button type="button" class="ghost sm" data-a="tplus" data-v="60" data-id="${t.id}">+1 daq</button><button type="button" class="ghost sm" data-a="tplus" data-v="300" data-id="${t.id}">+5 daq</button>`
  :`${t.state=='run'?`<button type="button" class="sm" data-a="tpause" data-id="${t.id}">Pauza</button>`:`<button type="button" class="sm" data-a="tres" data-id="${t.id}">Davom</button>`}<button type="button" class="ghost sm" data-a="tplus" data-v="60" data-id="${t.id}">+1 daq</button><button type="button" class="ghost sm" data-a="tplus" data-v="300" data-id="${t.id}">+5 daq</button><button type="button" class="ghost sm" data-a="trest" data-id="${t.id}">Qaytadan</button>`;
 return`<div class="os-t ${t.state}" style="--c:${esc(t.col)}" role="group" aria-label="${esc(t.name)}"><div class="nm"><button type="button" class="link" data-a="tren" data-id="${t.id}" title="Nomini o‘zgartirish">${esc(t.name)}</button><button type="button" class="x" data-a="tdel" data-id="${t.id}" aria-label="${esc(t.name)} taymerini o‘chirish">×</button></div>
 <div class="os-r" id="os-r-${t.id}" aria-live="off">${t.state=='ring'?'0:00':fmtT(left)}</div><div class="track" aria-hidden="true"><i id="os-p-${t.id}" style="width:${pr}%"></i></div><small id="os-i-${t.id}">${esc(info)} · jami ${durT(t.base||t.dur)}</small><div class="bt">${btn}</div></div>`}
function paintTimes(now){G().timers.forEach(t=>{if(t.state!='run')return;const r=$('os-r-'+t.id),p=$('os-p-'+t.id);const left=leftOf(t,now);if(r)r.textContent=fmtT(left);if(p&&p.style)p.style.width=Math.round((1-left/Math.max(1,t.base||t.dur))*100)+'%'})}
function startTimer(name,sec){const s=G();ensureAC();const n=s.timers.length;const t=mkTimer(name||('Taymer '+(n+1)),sec,Date.now(),PAL[n%PAL.length]);s.timers.push(t);save();ensureTick();if(el&&vis)render();return t}
function addFromForm(){const s=G(),u=s.ui;const m=parseInt(String(u.tm).replace(/\s/g,''),10)||0,x=parseInt(String(u.ts).replace(/\s/g,''),10)||0;const sec=m*60+x;
 if(sec<1){toast('Vaqtni kiriting');return}if(sec>24*3600){toast('Eng ko‘pi 24 soat');return}const p=s.presets.find(p=>p.name.toLowerCase()==String(u.tn).trim().toLowerCase());
 const t=startTimer(String(u.tn).trim()||(p?p.name:''),sec);u.tn='';save();render();toast(t.name+': '+durT(sec))}
async function editPreset(p){const isNew=!p;const v=p?{name:p.name,m:Math.floor(p.sec/60),s:p.sec%60,note:p.note||''}:{name:'',m:10,s:0,note:''};
 const body=`<div class="os-fm"><label class="f os-w" for="os-pn">Nomi<input id="os-pn" name="name" value="${esc(v.name)}" placeholder="Masalan, Lag‘mon xamiri" autocomplete="off"></label><label class="f" for="os-pm">Daqiqa<input id="os-pm" name="m" inputmode="numeric" value="${v.m}" autocomplete="off"></label><label class="f" for="os-ps">Soniya<input id="os-ps" name="s" inputmode="numeric" value="${v.s}" autocomplete="off"></label><label class="f os-w" for="os-pnt">Izoh<input id="os-pnt" name="note" value="${esc(v.note)}" autocomplete="off"></label></div>`;
 const r=await modal(isNew?'Yangi tayyor vaqt':'Tayyor vaqtni tahrirlash',body,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>({name:m.querySelector('[name=name]').value.trim(),m:m.querySelector('[name=m]').value,s:m.querySelector('[name=s]').value,note:m.querySelector('[name=note]').value.trim()})}],{enter:true});
 if(!r)return;const sec=(parseInt(r.m,10)||0)*60+(parseInt(r.s,10)||0);if(!r.name||sec<1){toast('Nom va vaqtni kiriting');return}const s=G(),sn=snap();
 if(isNew)s.presets.push({id:uid(),name:r.name,sec,note:r.note});else Object.assign(p,{name:r.name,sec,note:r.note});save();render();undoT(isNew?'Qo‘shildi':'Saqlandi',sn)}

/* ---------- O‘lchov konvertori ---------- */
function vConv(){const s=G(),c=s.conv;const d=s.dens.find(x=>x.id==c.ing)||s.dens[0];
 return`<div class="box"><div class="os-cv"><label class="f" for="os-ca">Miqdor<input id="os-ca" data-cv="amt" inputmode="decimal" value="${esc(c.amt)}" autocomplete="off"></label>
 <label class="f" for="os-cf">Birlik<select id="os-cf" data-cv="from">${UNITS.map(u=>`<option value="${u[0]}"${c.from==u[0]?' selected':''}>${u[1]}${u[0]=='stakan'?' ('+s.cup+' ml)':''}</option>`).join('')}</select></label>
 <label class="f ing" for="os-ci">Mahsulot<select id="os-ci" data-cv="ing">${s.dens.map(x=>`<option value="${x.id}"${x.id==d.id?' selected':''}>${esc(x.name)}</option>`).join('')}</select></label></div>
 <div class="row" style="margin-top:10px"><span class="muted small">Stakan hajmi:</span><div class="seg" role="group" aria-label="Stakan hajmi">${[200,250].map(v=>`<button type="button" data-a="cup" data-v="${v}" class="${s.cup==v?'on':''}" aria-pressed="${s.cup==v}">${v} ml${v==200?' (yupqa)':' (qirrali)'}</button>`).join('')}</div></div></div>
 <div id="os-cres">${convRes()}</div>
 <h3>Tez ma’lumot: ${esc(d.name)}</h3><div class="scroll"><table><tr><th>O‘lchov</th><th class="n">Gramm</th></tr>${[['1 stakan','stakan',1],['½ stakan','stakan',.5],['1 osh qoshiq','osh',1],['1 desert qoshiq','desert',1],['1 choy qoshiq','choy',1]].map(([n,u,a])=>`<tr><td>${n}</td><td class="n">${nice(convert(a,u,'g',d.g,s.cup),'g')} g</td></tr>`).join('')}<tr><td>100 g bu</td><td class="n">${frac(convert(100,'g','stakan',d.g,s.cup))} stakan · ${frac(convert(100,'g','osh',d.g,s.cup))} osh q.</td></tr></table></div>
 <p class="muted small">Qiymatlar o‘rtacha: un va shakar qanchalik zich bosilganiga qarab ±10 % farq qiladi. Qoshiq — “tepasiz” (tekislangan). Zichlikni “Zichlik jadvali” bo‘limida o‘zgartirishingiz mumkin.</p>`}
function convRes(){const s=G(),c=s.conv;const d=s.dens.find(x=>x.id==c.ing)||s.dens[0];const a=parseFloat(String(c.amt).replace(/\s/g,'').replace(',','.'));if(!isFinite(a)||a<0)return'<div class="err" style="margin-top:12px">Miqdorni son bilan kiriting.</div>';
 return`<div class="os-res" aria-live="polite">${UNITS.filter(u=>u[0]!=c.from).map(u=>{const v=convert(a,c.from,u[0],d.g,s.cup);return`<div class="${u[0]=='g'||u[0]=='stakan'?'hi':''}"><b>${nice(v,u[0])}</b><small>${u[1]}</small></div>`}).join('')}</div>`}

/* ---------- Harorat ---------- */
function vTemp(){const s=G();const c=parseFloat(String(s.temp.c).replace(',','.'));const ok=isFinite(c);const g=ok?gasOf(c):null;
 return`<div class="grid g2"><div class="box"><div class="grid g2"><label class="f" for="os-tc">Selsiy, °C<input id="os-tc" data-tp="c" inputmode="decimal" value="${esc(s.temp.c)}" autocomplete="off"></label><label class="f" for="os-tf">Farengeyt, °F<input id="os-tf" data-tp="f" inputmode="decimal" value="${ok?Math.round(cToF(c)):''}" autocomplete="off"></label></div>
 <div id="os-tres">${tempRes()}</div></div>
 <div class="box"><h3 style="margin-top:0">Gaz pechi belgisi (gas mark)</h3><div class="os-gas">${GAS.map(([m,t])=>`<button type="button" data-a="gas" data-v="${t}" class="${g===m?'on':''}" aria-pressed="${g===m}"><b>${gasTxt(m)}</b><small>${t} °C</small></button>`).join('')}</div><p class="muted tiny" style="margin:8px 0 0">Ingliz retseptlaridagi “gas mark” belgilari. Pechlar har xil — birinchi marta kuzatib turing.</p></div></div>
 <h3>Duxovkada pishirish (taxminiy)</h3><div class="scroll"><table><tr><th>Taom</th><th class="n">°C</th><th class="n">°F</th><th>Vaqt</th></tr>${OVEN.map(([n,a,b,t])=>`<tr><td>${esc(n)}</td><td class="n">${a}–${b}</td><td class="n">${Math.round(cToF(a)/5)*5}–${Math.round(cToF(b)/5)*5}</td><td>${esc(t)}</td></tr>`).join('')}</table></div>
 <p class="muted small">Konveksiya (fan) rejimida haroratni 15–20 °C past qo‘ying. Go‘sht pishganini termometr bilan tekshirish ishonchliroq.</p>`}
const gasTxt=m=>gasT(m);
function tempRes(){const s=G();const c=parseFloat(String(s.temp.c).replace(',','.'));if(!isFinite(c))return'<p class="muted small">Haroratni kiriting.</p>';const g=gasOf(c);const pos=Math.max(0,Math.min(100,(c-50)/(280-50)*100));
 return`<div style="margin-top:12px"><div class="os-big">${num(Math.round(c*10)/10)} °C = ${num(Math.round(cToF(c)))} °F</div><div class="small">Gaz belgisi: <b>${g==null?'mos kelmaydi':gasT(g)}</b> · ${esc(ovenBand(c))}</div><div class="os-th" aria-hidden="true"><i style="left:${pos}%"></i></div><div class="row between tiny muted"><span>50 °C</span><span>280 °C</span></div></div>`}

/* ---------- Retsept ---------- */
function recK(){const r=G().rec;const P=v=>parseFloat(String(v).replace(/\s/g,'').replace(',','.'));
 if(r.mode=='k'){const k=P(r.k);return k>0?k:NaN}
 if(r.mode=='i'){const L=String(r.text).split('\n').map(parseLine);const p=L[+r.li];const h=P(r.have);return p&&p.q>0&&h>0?h/p.q:NaN}
 const a=P(r.from),b=P(r.to);return a>0&&b>0?b/a:NaN}
function vRec(){const r=G().rec;const L=String(r.text).split('\n').map(parseLine);const qi=L.map((p,i)=>[p,i]).filter(([p])=>p.q>0);
 return`<div class="os-kr" role="group" aria-label="Moslash usuli"><div class="seg">${[['p','Porsiya'],['k','Koeffitsiyent'],['i','Mahsulot bo‘yicha']].map(([k,n])=>`<button type="button" data-a="rmode" data-v="${k}" class="${r.mode==k?'on':''}" aria-pressed="${r.mode==k}">${n}</button>`).join('')}</div>
 ${r.mode=='p'?`<label class="f" for="os-rf">Retseptda, kishi<input id="os-rf" data-r="from" inputmode="decimal" value="${esc(r.from)}" autocomplete="off"></label><label class="f" for="os-rt">Kerak, kishi<input id="os-rt" data-r="to" inputmode="decimal" value="${esc(r.to)}" autocomplete="off"></label>`
 :r.mode=='k'?`<label class="f" for="os-rk">Ko‘paytiruvchi<input id="os-rk" data-r="k" inputmode="decimal" value="${esc(r.k)}" autocomplete="off"></label><div class="chips">${['0,5','1,5','2','3'].map(v=>`<button type="button" class="chip" data-a="rk" data-v="${v}">×${v}</button>`).join('')}</div>`
 :`<label class="f" for="os-rli">Mahsulot<select id="os-rli" data-r="li" style="width:auto;max-width:100%">${qi.map(([p,i])=>`<option value="${i}"${+r.li==i?' selected':''}>${esc(p.raw.trim().slice(0,40))}</option>`).join('')}</select></label><label class="f" for="os-rh">Menda bor (shu birlikda)<input id="os-rh" data-r="have" inputmode="decimal" value="${esc(r.have)}" autocomplete="off"></label>`}</div>
 <div class="os-rec"><label class="f" for="os-rtx">Retsept (har qatorda bitta mahsulot)<textarea id="os-rtx" data-r="text" spellcheck="false">${esc(r.text)}</textarea></label><div><div class="row between" style="margin-bottom:4px"><span class="small" id="os-rkk">${kTxt()}</span><button type="button" class="ghost sm" data-a="rcopy">Nusxalash</button></div><div class="os-out" id="os-rout" aria-live="polite">${recOut()}</div></div></div>
 <p class="muted small">Tushunadi: “500 g go‘sht”, “1/2 choy qoshiq”, “1,5 kg”, “2-3 dona”, “½ stakan”, “Tuz: 1 choy qoshiq”. Miqdorlar chiroyli yaxlitlanadi (g — 5 gacha, qoshiq — ¼ gacha); 1000 g dan oshsa kg ga o‘tadi. Ta’bga ko‘ra yozilganlar o‘zgarmaydi.</p>`}
const kTxt=()=>{const k=recK();return isFinite(k)?'Koeffitsiyent: <b>×'+num(Math.round(k*100)/100)+'</b>':'<span class="bad">Qiymatlarni kiriting</span>'};
function recOut(){const r=G().rec,k=recK();if(!isFinite(k))return esc(r.text);return String(r.text).split('\n').map(l=>{const p=parseLine(l);const o=scaleLine(p,k);return p.text!=null?esc(o):(k==1?esc(o):'<mark>'+esc(o)+'</mark>')}).join('\n')}
function recPlain(){const k=recK();return isFinite(k)?scaleText(G().rec.text,k):G().rec.text}

/* ---------- Zichlik jadvali ---------- */
function vDens(){const s=G();return`<p class="muted small">1 ml mahsulot necha gramm. Stakan: ${s.cup} ml. O‘zingiz o‘lchab ko‘rgan qiymatni yozsangiz, konvertor shu bo‘yicha hisoblaydi.</p>
 <div class="scroll"><table class="os-dn"><tr><th>Mahsulot</th><th class="n">g / ml</th><th class="n">1 stakan</th><th class="n">1 osh q.</th><th class="n">1 choy q.</th><th></th></tr>${s.dens.map(d=>`<tr><td>${esc(d.name)}</td><td class="n"><input data-dn="${d.id}" inputmode="decimal" value="${num(d.g)}" aria-label="${esc(d.name)} zichligi, gramm/ml" autocomplete="off"></td><td class="n">${nice(convert(1,'stakan','g',d.g,s.cup),'g')} g</td><td class="n">${nice(convert(1,'osh','g',d.g,s.cup),'g')} g</td><td class="n">${nice(convert(1,'choy','g',d.g,s.cup),'g')} g</td><td><button type="button" class="x" data-a="ddel" data-id="${d.id}" aria-label="${esc(d.name)} — o‘chirish">×</button></td></tr>`).join('')}</table></div>
 <div class="row" style="margin-top:10px"><button type="button" data-a="dadd">+ Mahsulot qo‘shish</button><button type="button" class="ghost" data-a="dreset">Asl jadvalni tiklash</button></div>`}

/* ---------- hodisalar ---------- */
const tById=id=>G().timers.find(t=>t.id==id);
function onClick(e){const b=e.target.closest('[data-a],[data-tab]');if(!b||b.disabled)return;const s=G();
 if(b.dataset.tab&&!b.dataset.a){s.ui.tab=b.dataset.tab;save();render();return}
 const a=b.dataset.a,v=b.dataset.v,id=b.dataset.id,t=id?tById(id):null,now=Date.now();const sn=snap();
 switch(a){
 case 'tadd':addFromForm();break;
 case 'tq':{const t2=startTimer(String(s.ui.tn).trim(),+v*60);s.ui.tn='';save();render();toast(t2.name+': '+v+' daqiqa');break}
 case 'pstart':{const p=s.presets.find(x=>x.id==id);if(p){startTimer(p.name,p.sec);toast(p.name+': '+durT(p.sec))}break}
 case 'tpause':if(t){pauseT(t,now);save();drawList();ensureTick()}break;
 case 'tres':if(t){ensureAC();resumeT(t,now);save();drawList();ensureTick()}break;
 case 'tplus':if(t){ensureAC();if(t.state=='ring'||t.state=='done'||t.state=='idle'){t.state='idle';addT(t,+v,now)}else addT(t,+v,now);save();ensureTick();render()}break;
 case 'trest':if(t){ensureAC();restartT(t,now);save();ensureTick();render()}break;
 case 'tstop':stopRing(id);break;
 case 'stopall':stopRing(null);break;
 case 'tdel':if(t){s.timers=s.timers.filter(x=>x!==t);save();ensureTick();render();undoT(t.name+' o‘chirildi',sn)}break;
 case 'tren':if(t)promptBox('Taymer nomi',t.name).then(n=>{if(n&&n.trim()){t.name=n.trim().slice(0,60);save();render()}});break;
 case 'clrdone':s.timers=s.timers.filter(x=>x.state!='done');save();render();undoT('Tugaganlar tozalandi',sn);break;
 case 'clrall':confirmBox('Barcha taymerlar o‘chirilsinmi?','O‘chirish',true).then(ok=>{if(!ok)return;s.timers=[];save();ensureTick();render();undoT('Taymerlar o‘chirildi',sn)});break;
 case 'test':ensureAC();ringSound();break;
 case 'pedit':s.ui.pedit=!s.ui.pedit;save();render();break;
 case 'pe':{const p=s.presets.find(x=>x.id==id);if(p)editPreset(p);break}
 case 'padd':editPreset(null);break;
 case 'pdel':s.presets=s.presets.filter(x=>x.id!=id);save();render();undoT('O‘chirildi',sn);break;
 case 'pup':{const i=s.presets.findIndex(x=>x.id==id);if(i>0){const x=s.presets.splice(i,1)[0];s.presets.splice(i-1,0,x);save();render()}break}
 case 'preset':s.presets=base().presets;save();render();undoT('Asl ro‘yxat tiklandi',sn);break;
 case 'cup':s.cup=+v==200?200:250;save();render();break;
 case 'gas':s.temp.c=v;save();render();break;
 case 'rmode':s.rec.mode=v;save();render();break;
 case 'rk':s.rec.k=v;save();render();break;
 case 'rcopy':copy(recPlain());break;
 case 'ddel':s.dens=s.dens.filter(x=>x.id!=id);if(!s.dens.length)s.dens=base().dens;if(!s.dens.some(x=>x.id==s.conv.ing))s.conv.ing=s.dens[0].id;save();render();undoT('O‘chirildi',sn);break;
 case 'dadd':modal('Yangi mahsulot',`<div class="os-fm"><label class="f os-w" for="os-dn1">Nomi<input id="os-dn1" name="n" placeholder="Masalan, Jo‘xori uni" autocomplete="off"></label><label class="f" for="os-dn2">1 stakanda, g<input id="os-dn2" name="g" inputmode="decimal" placeholder="${s.cup==200?'130':'160'}" autocomplete="off"></label><p class="muted tiny os-w" style="margin:0">Stakan: ${s.cup} ml. Bir stakanni tarozida o‘lchang.</p></div>`,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Qo‘shish',value:m=>({n:m.querySelector('[name=n]').value.trim(),g:m.querySelector('[name=g]').value})}],{enter:true}).then(r=>{if(!r)return;const g=parseFloat(String(r.g).replace(',','.'));if(!r.n||!(g>0)){toast('Nom va og‘irlikni kiriting');return}s.dens.push({id:uid(),name:r.n,g:Math.round(g/s.cup*1000)/1000});save();render();toast('Qo‘shildi: '+r.n)});break;
 case 'dreset':s.dens=base().dens;s.conv.ing=s.dens[4].id;save();render();undoT('Asl jadval tiklandi',sn);break;
 }}
function onInput(e){const t=e.target,d=t.dataset||{};const s=G();
 if(d.u){s.ui[d.u]=t.value;save();return}
 if(d.cv){s.conv[d.cv]=t.value;save();const r=$('os-cres');if(r)r.innerHTML=convRes();return}
 if(d.tp){if(d.tp=='c')s.temp.c=t.value;else{const f=parseFloat(String(t.value).replace(',','.'));s.temp.c=isFinite(f)?String(Math.round(fToC(f)*10)/10).replace('.',','):'';const ci=$('os-tc');if(ci)ci.value=s.temp.c}
  if(d.tp=='c'){const f=parseFloat(String(t.value).replace(',','.'));const fi=$('os-tf');if(fi)fi.value=isFinite(f)?Math.round(cToF(f)):''}save();const r=$('os-tres');if(r)r.innerHTML=tempRes();return}
 if(d.r){s.rec[d.r]=t.value;save();const o=$('os-rout'),k=$('os-rkk');if(o)o.innerHTML=recOut();if(k)k.innerHTML=kTxt();return}
 if(d.s=='vol'){s.snd.vol=+t.value||0;save();return}}
function onChange(e){const t=e.target,d=t.dataset||{};const s=G();
 if(d.cv){s.conv[d.cv]=t.value;save();render();return}
 if(d.s){s.snd[d.s]=d.s=='kind'?t.value:+t.value;save();if(d.s!='max'){ensureAC();ringSound()}return}
 if(d.r=='li'){s.rec.li=t.value;save();render();return}
 if(d.r=='text'||d.tp){render();return}
 if(d.dn){const x=s.dens.find(y=>y.id==d.dn);const g=parseFloat(String(t.value).replace(',','.'));if(x&&g>0&&g<25){x.g=g;save();render()}else{toast('Zichlik 0 dan katta son bo‘lsin (masalan, 0,64)');render()}}}

FI.app(K,{
 init,
 onShow(){vis=true;if(!el)return;G();render()},
 /* taymerlar to‘xtatilmaydi: ular butun to‘plam bo‘ylab ishlashi va jiringlashi kerak */
 onHide(){vis=false},
 summary(){const s=G(),now=Date.now();const ring=s.timers.filter(t=>t.state=='ring');if(ring.length)return{value:'Tayyor!',label:ring.map(t=>t.name).join(', ')};
  const r=s.timers.filter(t=>t.state=='run').sort((a,b)=>a.end-b.end);if(r.length)return{value:r.length+' ta taymer',label:r[0].name+': '+fmtT(leftOf(r[0],now))+' qoldi'};
  return{value:s.presets.length+' tayyor vaqt',label:'taymer ishlamayapti · o‘lchov va harorat'}},
 _t:{fmtT,durT,leftOf,mkTimer,processT,pauseT,resumeT,addT,restartT,convert,cToF,fToC,gasOf,frac,nice,parseLine,scaleLine,scaleText,niceQ,pq,load,fix,seed,boot,gtick,G,UNITS}
});
})();
