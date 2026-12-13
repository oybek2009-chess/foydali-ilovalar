/* ====== Pomodoro ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,num,pnum,uid,OYLAR,HK,HKs,fdate,fshort,PAL,toast,modal,confirmBox}=FI;
const KEY='pomo2';
const MODES={work:{n:'Ish',c:'var(--acc)'},short:{n:'Qisqa tanaffus',c:'var(--ok)'},long:{n:'Uzun tanaffus',c:'var(--info)'}};
const DEFSET={work:25,short:5,long:15,every:4,autoBreak:true,autoWork:false,goal:8,sound:'qongiroq',vol:60,tick:false,logBreaks:true};
const LIMITS={work:[1,240],short:[1,120],long:[1,180],every:[2,12],goal:[1,40]};
const PRESETS=[[25,5,15,4],[50,10,30,3],[90,20,30,2],[15,3,10,4]];

/* ---------- sof mantiq (holat mashinasi) ---------- */
function clampN(v,a,b,d){v=pnum(v);if(!isFinite(v))return d;return Math.min(b,Math.max(a,v))}
function normSet(s){s=Object.assign({},DEFSET,s||{});for(const k in LIMITS)s[k]=clampN(s[k],LIMITS[k][0],LIMITS[k][1],DEFSET[k]);s.every=Math.round(s.every);s.goal=Math.round(s.goal);s.vol=clampN(s.vol,0,100,60);return s}
function durSec(set,mode){return Math.max(1,Math.round(set[mode]*60))}
function idleRun(set,mode,cycle,label){const t=durSec(set,mode);return{mode,cycle:cycle||0,status:'idle',total:t,left:t,end:0,label:label||''}}
/* sessiya tugashi yoki o‘tkazib yuborilishi: keyingi rejim */
function advance(set,run,completed){let cycle=run.cycle||0,mode;
  if(run.mode=='work'){if(completed)cycle++;mode=(completed?cycle:cycle+1)>=set.every?'long':'short'}
  else{mode='work';if(run.mode=='long')cycle=0}
  return idleRun(set,mode,cycle,run.label)}
function startRun(run,now){if(run.status=='run')return run;return Object.assign({},run,{status:'run',end:now+run.left*1000})}
function pauseRun(run,now){if(run.status!='run')return run;return Object.assign({},run,{status:'pause',left:Math.max(0,(run.end-now)/1000)})}
function resetRun(run){return Object.assign({},run,{status:'idle',left:run.total,end:0})}
function leftOf(run,now){return run.status=='run'?Math.max(0,(run.end-now)/1000):run.left}
function weekStart(dstr){const d=pd(dstr);return ds(addD(d,-((d.getDay()+6)%7)))}
function streak(log,t){const set=new Set(log.filter(e=>e.m=='work').map(e=>e.d));let d=pd(t);if(!set.has(t))d=addD(d,-1);let n=0;while(set.has(ds(d))){n++;d=addD(d,-1)}return n}
function bestStreak(log){const days=[...new Set(log.filter(e=>e.m=='work').map(e=>e.d))].sort();let best=0,c=0,prev=null;for(const d of days){c=prev&&ds(addD(pd(prev),1))==d?c+1:1;best=Math.max(best,c);prev=d}return best}
function fmtT(sec){sec=Math.max(0,Math.ceil(sec));const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;return(h?h+':'+pad(m):pad(m))+':'+pad(s)}
function fmtMin(m){m=Math.round(m);const h=Math.floor(m/60);return h?h+' soat'+(m%60?' '+m%60+' daq':''):m+' daq'}

/* ---------- saqlash ---------- */
function sample(){const L=['Hisobot tayyorlash','Ingliz tili','Kod yozish','Kitob o‘qish'];const log=[];const t=pd(today());
  const cnt=[5,7,3,0,6,8,4];
  for(let i=7;i>=1;i--){const d=ds(addD(t,-i));const n=cnt[7-i];for(let k=0;k<n;k++){const hh=9+k+(k>3?1:0);log.push({id:uid(),d,t:pad(hh)+':'+pad((k*7)%60),m:'work',min:25,label:L[(i+k)%L.length]})}}
  return log}
function load(){let st=S.get(KEY,null);
  if(!st){st={set:Object.assign({},DEFSET),log:sample(),labels:['Hisobot tayyorlash','Ingliz tili','Kod yozish','Kitob o‘qish'],run:null,per:'7'};
    const v1=S.get('pomo',null);if(v1&&v1.d==today()&&v1.n>0){for(let i=0;i<Math.min(50,v1.n);i++)st.log.push({id:uid(),d:today(),t:'',m:'work',min:25,label:''})}}
  st.set=normSet(st.set);if(!Array.isArray(st.log))st.log=[];if(!Array.isArray(st.labels))st.labels=[];
  if(!st.run||!MODES[st.run.mode])st.run=idleRun(st.set,'work',0,'');return st}

/* ---------- ovoz (WebAudio, faqat bosishdan keyin) ---------- */
let ac=null;
function ensureAC(){try{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ac=new C()}if(ac.state=='suspended')ac.resume()}catch(e){return null}return ac}
function tone(f,t0,dur,type,g){const o=ac.createOscillator(),gn=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t0);gn.gain.setValueAtTime(0.0001,t0);gn.gain.exponentialRampToValueAtTime(Math.max(0.0002,g),t0+0.012);gn.gain.exponentialRampToValueAtTime(0.0001,t0+dur);o.connect(gn);gn.connect(ac.destination);o.start(t0);o.stop(t0+dur+0.05)}
const SOUNDS={
  qongiroq:{n:'Qo‘ng‘iroq',p(t,v){[0,0.5,1].forEach(d=>{tone(880,t+d,1.3,'sine',v);tone(1760,t+d,0.7,'sine',v*0.35);tone(2640,t+d,0.35,'sine',v*0.15)})}},
  gong:{n:'Gong',p(t,v){tone(196,t,3.2,'sine',v);tone(293.7,t,2.6,'sine',v*0.5);tone(392,t,1.8,'sine',v*0.3);tone(523,t,1,'triangle',v*0.15)}},
  signal:{n:'Signal (3 marta)',p(t,v){for(let i=0;i<3;i++){tone(1000,t+i*0.32,0.18,'square',v*0.35)}}},
  kuy:{n:'Yumshoq kuy',p(t,v){[523.3,659.3,784,1046.5].forEach((f,i)=>tone(f,t+i*0.18,0.9,'triangle',v*0.7))}},
  yoq:{n:'Ovozsiz',p(){}}};
function play(name,volPct){if(!ensureAC())return;const s=SOUNDS[name]||SOUNDS.qongiroq;const v=Math.pow(volPct/100,2)*0.5;if(v<=0)return;try{s.p(ac.currentTime+0.03,v)}catch(e){}}
function tickSound(volPct){if(!ac||ac.state!='running')return;const v=Math.pow(volPct/100,2)*0.06;if(v<=0)return;try{tone(1800,ac.currentTime+0.01,0.03,'square',v)}catch(e){}}

/* ---------- ilova ---------- */
let st=null,el=null,timer=null,lastSec=-1,showAll=false,visible=false;
const R=108,CIRC=2*Math.PI*R;
const save=()=>S.set(KEY,st);

function addLog(mode,min,label,endTs){const d=new Date(endTs||Date.now());st.log.push({id:uid(),d:ds(d),t:pad(d.getHours())+':'+pad(d.getMinutes()),m:mode,min:Math.round(min*10)/10,label:label||''})}

function finish(endTs,fromReload){const r=st.run;const min=r.total/60;
  if(r.mode=='work'||st.set.logBreaks)addLog(r.mode,min,r.mode=='work'?r.label:'',endTs);
  const wasWork=r.mode=='work';let nx=advance(st.set,r,true);
  const auto=!fromReload&&(wasWork?st.set.autoBreak:st.set.autoWork);
  if(auto)nx=startRun(nx,Date.now());st.run=nx;save();
  if(!fromReload){play(st.set.sound,st.set.vol);
    const n=todayWork().length;toast(wasWork?`Ish sessiyasi tugadi (bugun ${n} ta). Endi ${MODES[nx.mode].n.toLowerCase()}.`:'Tanaffus tugadi — ishga qaytamiz.',{ms:5000})}
  else toast(`Siz yo‘qligingizda «${MODES[r.mode].n}» sessiyasi tugadi va tarixga yozildi.`,{ms:5000});
  if(st.run.status=='run')loop();else stopLoop();renderAll()}

function todayWork(){const t=today();return st.log.filter(e=>e.d==t&&e.m=='work')}

function loop(){stopLoop();lastSec=-1;timer=setInterval(tick,250);tick()}
function stopLoop(){if(timer){clearInterval(timer);timer=null}}
function tick(){const r=st.run;if(r.status!='run'){stopLoop();return}const now=Date.now();const left=leftOf(r,now);
  if(left<=0){finish(r.end,false);return}
  const sec=Math.ceil(left);if(sec!=lastSec){if(lastSec!=-1&&st.set.tick&&r.mode=='work')tickSound(st.set.vol);lastSec=sec;drawRing()}}

function setTitle(){if(!visible)return;const r=st.run;document.title=r.status=='run'?fmtT(leftOf(r,Date.now()))+' · '+MODES[r.mode].n:(r.status=='pause'?'Pauza · ':'')+'Pomodoro · Foydali ilovalar'}

function drawRing(){if(!el)return;const r=st.run;const left=leftOf(r,Date.now());const frac=r.total?Math.min(1,Math.max(0,1-left/r.total)):0;
  const arc=$('pm-arc');arc.style.strokeDashoffset=String(CIRC*(1-frac));arc.style.stroke=MODES[r.mode].c;
  $('pm-time').textContent=fmtT(left);$('pm-ml').textContent=MODES[r.mode].n+(r.status=='pause'?' · pauza':'');
  const ends=r.status=='run'?new Date(r.end):null;$('pm-ends').textContent=ends?'Tugaydi: '+pad(ends.getHours())+':'+pad(ends.getMinutes()):r.status=='pause'?'To‘xtatilgan':'Tayyor';
  setTitle()}

function renderTimer(){const r=st.run;
  $$('#pm-modes button',el).forEach(b=>b.classList.toggle('on',b.dataset.mode==r.mode));
  const go=$('pm-go');go.textContent=r.status=='run'?'Pauza':r.status=='pause'?'Davom etish':'Boshlash';go.classList.toggle('dark',r.status=='run');
  const n=st.set.every,c=Math.min(r.cycle||0,n);
  $('pm-dots').innerHTML=Array.from({length:n},(_,i)=>`<i class="${i<c?'on':''}${i==c&&r.mode=='work'?' cur':''}"></i>`).join('')+`<span class="muted tiny">${c} / ${n} — ${n-c>0?'uzun tanaffusgacha '+(n-c)+' ta':'uzun tanaffus vaqti'}</span>`;
  el.classList.toggle('pm-running',r.status=='run');
  drawRing()}

function renderLabels(){$('pm-label').value=st.run.label||'';$('pm-flabel').textContent=st.run.label||'';
  $('pm-chips').innerHTML=st.labels.slice(0,10).map((l,i)=>`<span class="chip${l==st.run.label?' on':''}"><button class="pm-lb" data-i="${i}" type="button">${esc(l)}</button><button class="pm-lx" data-x="${i}" type="button" aria-label="${esc(l)} — ro‘yxatdan olib tashlash">×</button></span>`).join('')}

function renderStats(){const t=today(),tw=todayWork(),ws=weekStart(t);
  const week=st.log.filter(e=>e.m=='work'&&e.d>=ws&&e.d<=t);const sm=a=>a.reduce((s,e)=>s+(+e.min||0),0);
  const sk=streak(st.log,t),best=bestStreak(st.log),goal=st.set.goal;
  $('pm-stats').innerHTML=`<div class="stat hi"><small>Bugun</small><b>${tw.length} ta</b><small>${fmtMin(sm(tw))}</small></div>
   <div class="stat"><small>Bu hafta</small><b>${week.length} ta</b><small>${fmtMin(sm(week))}</small></div>
   <div class="stat"><small>Ketma-ket kunlar</small><b>${sk} kun</b><small>eng uzuni: ${best} kun</small></div>
   <div class="stat"><small>Jami</small><b>${st.log.filter(e=>e.m=='work').length} ta</b><small>${fmtMin(sm(st.log.filter(e=>e.m=='work')))}</small></div>`;
  const p=Math.min(100,tw.length/goal*100);
  $('pm-goal').innerHTML=`<div class="row between"><span class="small"><b>Kunlik maqsad:</b> ${tw.length} / ${goal} pomodoro</span><span class="small ${tw.length>=goal?'ok':'muted'}">${tw.length>=goal?'Maqsad bajarildi!':'yana '+(goal-tw.length)+' ta'}</span></div><div class="track" role="progressbar" aria-valuemin="0" aria-valuemax="${goal}" aria-valuenow="${tw.length}"><i style="width:${p}%"></i></div>`;
  /* 7 kunlik grafik */
  const days=[];for(let i=6;i>=0;i--){const d=ds(addD(pd(t),-i));const a=st.log.filter(e=>e.m=='work'&&e.d==d);days.push({d,n:a.length,min:sm(a)})}
  const mx=Math.max(goal,...days.map(x=>x.n),1);const W=350,H=170,top=18,bot=34,bw=32,gap=(W-20-bw*7)/6,ch=H-top-bot;
  const gy=top+ch*(1-goal/mx);
  let svg=`<svg viewBox="0 0 ${W} ${H}" class="pm-chart" role="img" aria-label="So‘nggi 7 kundagi pomodorolar soni">`;
  svg+=`<line x1="6" x2="${W-6}" y1="${top+ch}" y2="${top+ch}" style="stroke:var(--line)"/>`;
  days.forEach((x,i)=>{const h=ch*x.n/mx,X=10+i*(bw+gap),Y=top+ch-h;const dd=pd(x.d);
    svg+=`<rect x="${X}" y="${Y}" width="${bw}" height="${Math.max(h,x.n?2:0)}" rx="5" style="fill:${x.d==t?'var(--acc)':'var(--mut)'};opacity:${x.d==t?1:.55}"><title>${esc(fdate(dd,true))}: ${x.n} ta, ${Math.round(x.min)} daqiqa</title></rect>`;
    svg+=`<text x="${X+bw/2}" y="${Y-5}" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-weight:600">${x.n||''}</text>`;
    svg+=`<text x="${X+bw/2}" y="${H-18}" text-anchor="middle" style="fill:var(--mut);font-size:12px">${HKs[dd.getDay()]}</text><text x="${X+bw/2}" y="${H-4}" text-anchor="middle" style="fill:var(--mut);font-size:11px">${dd.getDate()}</text>`});
  svg+=`<line x1="6" x2="${W-6}" y1="${gy}" y2="${gy}" style="stroke:var(--ok);stroke-dasharray:5 4"/><text x="${W-6}" y="${gy-4}" text-anchor="end" style="fill:var(--ok);font-size:11px">maqsad ${goal}</text></svg>`;
  $('pm-week').innerHTML=svg;
  renderPer();renderLog()}

function renderPer(){const per=st.per||'7';$$('#pm-per button',el).forEach(b=>b.classList.toggle('on',b.dataset.p==per));
  const t=today();const from=per=='all'?'0000':ds(addD(pd(t),-(+per-1)));
  const m={};st.log.filter(e=>e.m=='work'&&e.d>=from).forEach(e=>{const k=e.label||'Belgisiz';m[k]=m[k]||{min:0,n:0};m[k].min+=+e.min||0;m[k].n++});
  const arr=Object.entries(m).sort((a,b)=>b[1].min-a[1].min);const mx=arr.length?arr[0][1].min:1;const tot=arr.reduce((s,x)=>s+x[1].min,0);
  $('pm-labels').innerHTML=arr.length?arr.map(([k,v],i)=>`<div class="bar"><span title="${esc(k)}" class="pm-ell">${esc(k)}</span><div><i style="width:${v.min/mx*100}%;background:${PAL[i%PAL.length]}"></i></div><span class="muted tiny">${fmtMin(v.min)} · ${v.n} ta · ${Math.round(v.min/tot*100)}%</span></div>`).join(''):'<div class="empty">Bu davrda ish sessiyalari yo‘q.</div>'}

function renderLog(){const arr=st.log.slice().sort((a,b)=>(b.d+b.t).localeCompare(a.d+a.t));const show=showAll?arr:arr.slice(0,25);
  let html='',cur='';
  for(const e of show){if(e.d!=cur){cur=e.d;const dd=pd(e.d);const dayAll=arr.filter(x=>x.d==e.d&&x.m=='work');html+=`<li class="pm-dh"><b>${esc(fdate(dd,true))}</b><span class="muted tiny">${dayAll.length} ta · ${fmtMin(dayAll.reduce((s,x)=>s+(+x.min||0),0))}</span></li>`}
    html+=`<li><span class="mono tiny muted pm-tm">${esc(e.t||'—')}</span><span class="dotc" style="background:${MODES[e.m]?MODES[e.m].c:'var(--mut)'}"></span><span class="grow">${esc(MODES[e.m]?MODES[e.m].n:e.m)}${e.label?' · <b>'+esc(e.label)+'</b>':''}</span><span class="tiny muted">${num(e.min)} daq</span><button class="x" data-del="${esc(e.id)}" aria-label="Yozuvni o‘chirish">×</button></li>`}
  $('pm-log').innerHTML=html||'<li class="empty" style="display:block">Hali sessiyalar yo‘q. «Boshlash» tugmasini bosing.</li>';
  $('pm-more').hidden=arr.length<=25;$('pm-more').textContent=showAll?'Kamroq ko‘rsatish':`Hammasini ko‘rsatish (${arr.length})`}

function renderSettings(){const s=st.set;['work','short','long','every','goal'].forEach(k=>{const i=$('pm-s-'+k);if(i&&document.activeElement!=i)i.value=s[k]});
  $('pm-s-autoBreak').checked=s.autoBreak;$('pm-s-autoWork').checked=s.autoWork;$('pm-s-tick').checked=s.tick;$('pm-s-logBreaks').checked=s.logBreaks;
  $('pm-s-sound').value=s.sound;$('pm-s-vol').value=s.vol;$('pm-volv').textContent=Math.round(s.vol)+'%';
  $$('#pm-presets button',el).forEach(b=>{const p=b.dataset.p.split(',').map(Number);b.classList.toggle('on',p[0]==s.work&&p[1]==s.short&&p[2]==s.long&&p[3]==s.every)})}

function renderAll(){if(!el)return;renderTimer();renderLabels();renderStats();renderSettings()}

/* ---------- amallar ---------- */
function toggle(){ensureAC();const now=Date.now();
  if(st.run.status=='run'){st.run=pauseRun(st.run,now);stopLoop()}
  else{rememberLabel();st.run=startRun(st.run,now);loop()}
  save();renderTimer();setTitle()}
function reset(){st.run=resetRun(st.run);stopLoop();save();renderTimer()}
function skip(){const was=st.run.status=='run';let nx=advance(st.set,st.run,false);if(was&&((st.run.mode=='work'&&st.set.autoBreak)||(st.run.mode!='work'&&st.set.autoWork)))nx=startRun(nx,Date.now());
  st.run=nx;save();if(nx.status=='run')loop();else stopLoop();renderTimer();toast('O‘tkazib yuborildi: endi '+MODES[nx.mode].n.toLowerCase())}
async function setMode(m){if(m==st.run.mode&&st.run.status=='idle')return;
  if(st.run.status!='idle'&&!(await confirmBox('Joriy sessiya to‘xtatiladi va hisobga olinmaydi. Rejim almashtirilsinmi?','Almashtirish')))return;
  stopLoop();st.run=idleRun(st.set,m,st.run.cycle,st.run.label);save();renderTimer()}
function rememberLabel(){const l=(st.run.label||'').trim();if(!l)return;st.labels=[l,...st.labels.filter(x=>x!=l)].slice(0,12)}
function applySettings(){st.set=normSet(st.set);if(st.run.status=='idle'){const nx=idleRun(st.set,st.run.mode,st.run.cycle,st.run.label);st.run=nx}save();renderTimer();renderStats();renderSettings()}
function setFocus(on){el.classList.toggle('pm-focus',on);$('pm-fbtn').textContent=on?'Diqqat rejimidan chiqish':'Diqqat rejimi';$('pm-fbtn').setAttribute('aria-pressed',on);if(on)$('pm-go').focus()}

async function manualAdd(){const box=document.createElement('div');box.className='stack';
  box.innerHTML=`<label class="f">Sana<input type="date" id="pm-ma-d" value="${today()}" max="${today()}"></label><label class="f">Daqiqa<input type="number" inputmode="decimal" id="pm-ma-m" value="${st.set.work}" min="1" max="600"></label><label class="f">Mavzu<input id="pm-ma-l" value="${esc(st.run.label||'')}" maxlength="80" autocomplete="off"></label>`;
  const r=await modal('Sessiyani qo‘lda qo‘shish',box,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Qo‘shish',value:m=>({d:m.querySelector('#pm-ma-d').value,min:pnum(m.querySelector('#pm-ma-m').value),l:m.querySelector('#pm-ma-l').value.trim()})}],{enter:true});
  if(!r)return;if(!/^\d{4}-\d{2}-\d{2}$/.test(r.d)||!(r.min>0)){toast('Sana yoki daqiqa noto‘g‘ri');return}
  st.log.push({id:uid(),d:r.d,t:'',m:'work',min:Math.min(600,Math.round(r.min*10)/10),label:r.l.slice(0,80)});save();renderStats();toast('Sessiya qo‘shildi')}

function css(){return`<style>
#pomodoro .pm-wrap{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:20px;align-items:start}
#pomodoro .pm-timer{display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center}
#pomodoro .pm-ringw{position:relative;width:min(300px,100%);aspect-ratio:1}
#pomodoro .pm-ringw svg{width:100%;height:100%;transform:rotate(-90deg)}
#pomodoro #pm-arc{transition:stroke-dashoffset .3s linear,stroke .3s}
#pomodoro .pm-center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}
#pomodoro #pm-time{font:700 clamp(48px,12vw,68px)/1 Geist,sans-serif;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
#pomodoro #pm-ml{font-weight:600}
#pomodoro .pm-dots{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center}
#pomodoro .pm-dots i{width:14px;height:14px;border-radius:50%;border:2px solid var(--acc);display:inline-block}
#pomodoro .pm-dots i.on{background:var(--acc)}
#pomodoro .pm-dots i.cur{box-shadow:0 0 0 3px var(--accs)}
#pomodoro.pm-running .pm-dots i.cur{animation:pm-pulse 1.6s ease-in-out infinite}
@keyframes pm-pulse{50%{box-shadow:0 0 0 6px var(--accs)}}
#pomodoro .pm-ctl{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
#pomodoro #pm-go{min-width:150px;font-size:18px;min-height:52px}
#pomodoro .pm-lab{width:100%;text-align:left}
#pomodoro #pm-chips .chip{padding:0 0 0 2px;gap:0}
#pomodoro #pm-chips button{background:transparent;color:inherit;min-height:34px;padding:4px 8px 4px 10px;font-weight:500;font-size:14px;max-width:220px;overflow:hidden;text-overflow:ellipsis}
#pomodoro #pm-chips .pm-lx{padding:4px 10px 4px 4px;color:var(--mut)}
#pomodoro #pm-chips .chip.on .pm-lx{color:inherit}
#pomodoro .pm-chart{width:100%;height:auto;display:block}
#pomodoro .pm-ell{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#pomodoro #pm-log li.pm-dh{justify-content:space-between;padding-top:14px;border-bottom:0}
#pomodoro .pm-tm{width:44px;flex:none}
#pomodoro .pm-sgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}
#pomodoro .pm-fx{display:none}
#pomodoro.pm-focus .pm-timer{position:fixed;inset:0;z-index:40;background:var(--card);justify-content:center;padding:24px 16px;overflow:auto;border:0;border-radius:0}
#pomodoro.pm-focus .pm-ringw{width:min(78vmin,560px)}
#pomodoro.pm-focus #pm-time{font-size:clamp(60px,15vmin,130px)}
#pomodoro.pm-focus .pm-hide{display:none}
#pomodoro.pm-focus .pm-fx{display:inline-flex}
#pomodoro.pm-focus .pm-flabel{display:block}
#pomodoro .pm-flabel{display:none;font-size:20px;font-weight:600;max-width:90vw;overflow-wrap:anywhere}

@media(prefers-reduced-motion:reduce){#pomodoro #pm-arc{transition:none}#pomodoro.pm-running .pm-dots i.cur{animation:none}}
</style>`}

function init(root){el=root;st=load();
  /* qayta yuklanganda: davom etish yoki tugatish */
  let reloadFinish=false;if(st.run.status=='run'&&st.run.end<=Date.now())reloadFinish=true;
  const ring=`<svg viewBox="0 0 240 240" aria-hidden="true"><circle cx="120" cy="120" r="${R}" style="fill:none;stroke:var(--soft2);stroke-width:12"/><circle id="pm-arc" cx="120" cy="120" r="${R}" style="fill:none;stroke:var(--acc);stroke-width:12;stroke-linecap:round;stroke-dasharray:${CIRC};stroke-dashoffset:${CIRC}"/></svg>`;
  el.innerHTML=css()+`<div class="head"><div><h2>Pomodoro</h2><p class="sub">Diqqat bilan ishlash taymeri: ish va tanaffuslarni almashtiring, natijani kuzating.</p></div><div class="row"><button class="ghost" id="pm-add" type="button">Qo‘lda qo‘shish</button><button class="dark" id="pm-fbtn" type="button" aria-pressed="false">Diqqat rejimi</button></div></div>
  <div class="pm-wrap">
   <div class="box pm-timer" id="pm-timer">
    <div class="seg pm-hide" id="pm-modes" role="group" aria-label="Rejim">${Object.entries(MODES).map(([k,v])=>`<button type="button" data-mode="${k}">${v.n}</button>`).join('')}</div>
    <div class="pm-flabel" id="pm-flabel"></div>
    <div class="pm-ringw">${ring}<div class="pm-center"><span id="pm-ml"></span><span id="pm-time" aria-live="off">25:00</span><span class="muted small" id="pm-ends"></span></div></div>
    <div class="pm-dots" id="pm-dots" aria-label="To‘plamdagi o‘rin"></div>
    <div class="pm-ctl"><button id="pm-go" type="button">Boshlash</button><button class="ghost" id="pm-reset" type="button">Qayta</button><button class="ghost" id="pm-skip" type="button">O‘tkazish</button><button class="ghost pm-fx" id="pm-fexit" type="button">Chiqish</button></div>
    <div class="pm-lab stack pm-hide"><label class="f">Nima ustida ishlayapsiz?<input id="pm-label" maxlength="80" placeholder="Masalan: Hisobot tayyorlash" autocomplete="off"></label><div class="chips" id="pm-chips"></div></div>
    <p class="muted tiny pm-hide" style="margin:0">Tugmalar: <kbd>Probel</kbd> boshlash/pauza · <kbd>R</kbd> qayta · <kbd>S</kbd> o‘tkazish · <kbd>F</kbd> diqqat rejimi</p>
   </div>
   <div class="stack">
    <div class="grid" id="pm-stats" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr))"></div>
    <div class="stack" id="pm-goal"></div>
    <div class="box"><div class="row between"><b>So‘nggi 7 kun</b><span class="muted tiny">ish sessiyalari soni</span></div><div id="pm-week"></div></div>
   </div>
  </div>
  <h3>Sozlamalar</h3>
  <div class="box stack">
   <div class="row"><span class="small muted">Tayyor to‘plamlar:</span><div class="chips" id="pm-presets">${PRESETS.map(p=>`<button class="chip" type="button" data-p="${p.join(',')}">${p[0]}/${p[1]}/${p[2]} · ${p[3]}</button>`).join('')}</div></div>
   <div class="pm-sgrid">
    <label class="f">Ish (daqiqa)<input type="number" inputmode="decimal" id="pm-s-work" data-k="work" min="1" max="240"></label>
    <label class="f">Qisqa tanaffus<input type="number" inputmode="decimal" id="pm-s-short" data-k="short" min="1" max="120"></label>
    <label class="f">Uzun tanaffus<input type="number" inputmode="decimal" id="pm-s-long" data-k="long" min="1" max="180"></label>
    <label class="f">Uzun tanaffus har<input type="number" inputmode="decimal" id="pm-s-every" data-k="every" min="2" max="12"><span class="hint">ish sessiyasidan keyin</span></label>
    <label class="f">Kunlik maqsad<input type="number" inputmode="decimal" id="pm-s-goal" data-k="goal" min="1" max="40"><span class="hint">pomodoro</span></label>
   </div>
   <div class="grid g2">
    <label class="ck"><input type="checkbox" id="pm-s-autoBreak" data-b="autoBreak">Tanaffus avtomatik boshlansin</label>
    <label class="ck"><input type="checkbox" id="pm-s-autoWork" data-b="autoWork">Keyingi ish avtomatik boshlansin</label>
    <label class="ck"><input type="checkbox" id="pm-s-tick" data-b="tick">Ish paytida sekin chiqillash</label>
    <label class="ck"><input type="checkbox" id="pm-s-logBreaks" data-b="logBreaks">Tanaffuslarni ham tarixga yozish</label>
   </div>
   <div class="row"><label class="f grow" style="flex:1 1 180px">Tugash ovozi<select id="pm-s-sound">${Object.entries(SOUNDS).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join('')}</select></label>
    <label class="f grow" style="flex:1 1 180px">Ovoz balandligi: <span id="pm-volv"></span><input type="range" id="pm-s-vol" min="0" max="100" step="5"></label>
    <button class="ghost" id="pm-test" type="button" style="align-self:flex-end">Ovozni sinash</button></div>
   <p class="muted tiny" style="margin:0">Taymer vaqt belgisiga tayanadi: boshqa oynaga o‘tsangiz yoki sahifani yangilasangiz ham to‘g‘ri hisoblaydi. Ovoz faqat sahifadagi biror tugmani bosganingizdan keyin ishlaydi (brauzer talabi).</p>
  </div>
  <h3>Mavzular bo‘yicha</h3>
  <div class="seg" id="pm-per" role="group" aria-label="Davr"><button type="button" data-p="7">7 kun</button><button type="button" data-p="30">30 kun</button><button type="button" data-p="all">Hammasi</button></div>
  <div class="bars" id="pm-labels" style="margin-top:12px"></div>
  <div class="row between" style="margin-top:22px"><h3 style="margin:0">Tarix</h3><button class="danger sm" id="pm-clear" type="button">Tarixni tozalash</button></div>
  <ul class="list" id="pm-log"></ul>
  <div class="row" style="margin-top:10px"><button class="ghost sm" id="pm-more" type="button" hidden></button></div>`;

  if(reloadFinish)finish(st.run.end,true);
  else if(st.run.status=='run')loop();
  renderAll();

  /* hodisalar */
  el.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||!el.contains(b))return;const id=b.id;
    if(id=='pm-go')toggle();else if(id=='pm-reset')reset();else if(id=='pm-skip')skip();
    else if(id=='pm-fbtn')setFocus(!el.classList.contains('pm-focus'));else if(id=='pm-fexit')setFocus(false);
    else if(id=='pm-test'){ensureAC();play(st.set.sound=='yoq'?'qongiroq':st.set.sound,st.set.vol||50)}
    else if(id=='pm-add')manualAdd();
    else if(id=='pm-more'){showAll=!showAll;renderLog()}
    else if(id=='pm-clear'){if(!st.log.length){toast('Tarix allaqachon bo‘sh');return}
      if(await confirmBox(`Barcha ${st.log.length} ta yozuv o‘chiriladi. Davom etamizmi?`,'Tozalash',true)){const old=st.log;st.log=[];save();renderStats();toast('Tarix tozalandi',{undo(){st.log=old.concat(st.log);save();renderStats()}})}}
    else if(b.dataset.mode)setMode(b.dataset.mode);
    else if(b.dataset.p&&b.closest('#pm-per')){st.per=b.dataset.p;save();renderPer()}
    else if(b.dataset.p&&b.closest('#pm-presets')){const p=b.dataset.p.split(',').map(Number);Object.assign(st.set,{work:p[0],short:p[1],long:p[2],every:p[3]});applySettings();toast(`To‘plam: ${p[0]} daqiqa ish, ${p[1]}/${p[2]} daqiqa tanaffus`)}
    else if(b.dataset.del){const i=st.log.findIndex(x=>x.id==b.dataset.del);if(i<0)return;const [it]=st.log.splice(i,1);save();renderStats();toast('Yozuv o‘chirildi',{undo(){st.log.push(it);save();renderStats()}})}
    else if(b.classList.contains('pm-lb')){const l=st.labels[+b.dataset.i];st.run.label=st.run.label==l?'':l;save();renderLabels();$('pm-flabel').textContent=st.run.label}
    else if(b.classList.contains('pm-lx')){const i=+b.dataset.x;const l=st.labels[i];st.labels.splice(i,1);save();renderLabels();toast('Mavzu ro‘yxatdan olindi',{undo(){st.labels.splice(i,0,l);save();renderLabels()}})}
  });
  el.addEventListener('input',e=>{const t=e.target;
    if(t.id=='pm-label'){st.run.label=t.value.slice(0,80);$('pm-flabel').textContent=st.run.label;save();$$('#pm-chips .chip',el).forEach((c,i)=>c.classList.toggle('on',st.labels[i]==st.run.label))}
    else if(t.dataset.k){const v=pnum(t.value);if(isFinite(v)&&v>0){st.set[t.dataset.k]=v;applySettings()}}
    else if(t.id=='pm-s-vol'){st.set.vol=+t.value;$('pm-volv').textContent=t.value+'%';save()}});
  el.addEventListener('change',e=>{const t=e.target;
    if(t.dataset.b){st.set[t.dataset.b]=t.checked;save()}
    else if(t.id=='pm-s-sound'){st.set.sound=t.value;save();ensureAC();play(t.value,st.set.vol)}
    else if(t.id=='pm-s-vol'){ensureAC();play(st.set.sound=='yoq'?'qongiroq':st.set.sound,st.set.vol)}
    else if(t.dataset.k){renderSettings()}
    else if(t.id=='pm-label'){rememberLabel();save();renderLabels()}});
  el.addEventListener('keydown',e=>{if(e.target.id=='pm-label'&&e.key=='Enter'){e.preventDefault();rememberLabel();save();renderLabels();e.target.blur()}});
  document.addEventListener('keydown',e=>{if(!visible||el.hidden||document.querySelector('.modal,.pal'))return;
    if(e.key=='Escape'&&el.classList.contains('pm-focus')){setFocus(false);return}
    if(e.ctrlKey||e.metaKey||e.altKey)return;const tg=e.target;
    if(/INPUT|TEXTAREA|SELECT/.test(tg.tagName||'')||tg.isContentEditable)return;
    const k=e.key.toLowerCase();
    if(e.key==' '||e.code=='Space'){if(/BUTTON|A|SUMMARY/.test(tg.tagName||''))return;e.preventDefault();toggle()}
    else if(k=='r'||k=='к'){e.preventDefault();reset()}else if(k=='s'||k=='ы'){e.preventDefault();skip()}
    else if(k=='f'||k=='а'){e.preventDefault();setFocus(!el.classList.contains('pm-focus'))}});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&st.run.status=='run')tick()});
}

FI.app('pomodoro',{init,
  onShow(){visible=true;if(!st)return;if(st.run.status=='run'&&st.run.end<=Date.now())tick();renderStats();renderTimer();setTitle()},
  onHide(){visible=false;if(el&&el.classList.contains('pm-focus'))setFocus(false);document.title='Foydali ilovalar'},
  summary(){const s=st||S.get(KEY,null);const t=today();
    if(s&&s.run&&s.run.status=='run'&&s.run.end>Date.now())return{value:fmtT((s.run.end-Date.now())/1000),label:(MODES[s.run.mode]||MODES.work).n+' davom etmoqda'};
    let n=0,min=0;if(s&&Array.isArray(s.log))s.log.forEach(e=>{if(e.d==t&&e.m=='work'){n++;min+=+e.min||0}});
    else{const v1=S.get('pomo',null);if(v1&&v1.d==t){n=v1.n||0;min=n*25}}
    const goal=s&&s.set&&s.set.goal||8;return{value:n+' / '+goal,label:'bugungi pomodoro · '+fmtMin(min)}},
  _t:{normSet,durSec,idleRun,advance,startRun,pauseRun,resetRun,leftOf,weekStart,streak,bestStreak,fmtT,DEFSET}});
})();
