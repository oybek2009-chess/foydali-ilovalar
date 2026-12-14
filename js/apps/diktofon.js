/* ====== Diktofon ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,num,uid,OYLAR,fdate,fshort,debounce,toast,modal,confirmBox,promptBox}=FI;
const K='diktofon';

/* ---------- sof funksiyalar ---------- */
const fmtDur=(sec,tenths)=>{sec=Math.max(0,+sec||0);const t=Math.floor(sec*10+1e-6)%10,s=Math.floor(sec+1e-6),h=Math.floor(s/3600),m=Math.floor(s%3600/60);return(h?h+':'+pad(m):m)+':'+pad(s%60)+(tenths?','+t:'')};
const fmtSize=b=>{b=Math.max(0,+b||0);return b<1024?Math.round(b)+' B':b<1048576?num(b/1024,b<10240?1:0)+' KB':b<1073741824?num(b/1048576,b<10485760?1:0)+' MB':num(b/1073741824,1)+' GB'};
const MIMES=['audio/webm;codecs=opus','audio/webm','audio/ogg;codecs=opus','audio/ogg','audio/mp4;codecs=mp4a.40.2','audio/mp4','audio/aac','audio/mpeg'];
/* qo‘llanadigan formatni tanlash; pref: auto | webm | ogg | mp4 */
function pickMime(isSup,pref){const ok=t=>{try{return!!isSup(t)}catch(e){return false}};
 const list=pref&&pref!='auto'?MIMES.filter(m=>m.split(';')[0].includes(pref)||(pref=='mp4'&&/aac/.test(m))).concat(MIMES):MIMES;
 return list.find(ok)||''}
const extOf=m=>{m=String(m||'').toLowerCase();return/webm/.test(m)?'webm':/ogg/.test(m)?'ogg':/mp4|aac|m4a/.test(m)?'m4a':/mpeg|mp3/.test(m)?'mp3':/wav/.test(m)?'wav':'webm'};
const fmtLabel=m=>{const e=extOf(m);return{webm:'WebM (Opus)',ogg:'Ogg (Opus)',m4a:'M4A (AAC)',mp3:'MP3',wav:'WAV'}[e]||e.toUpperCase()};
/* massivni n ta ustunga qisqartirish (maksimum bo‘yicha) */
function downsample(a,n){a=a||[];if(!a.length)return[];if(a.length<=n)return a.map(v=>Math.round(v*100)/100);const out=[];for(let i=0;i<n;i++){const s=Math.floor(i*a.length/n),e=Math.max(s+1,Math.floor((i+1)*a.length/n));let m=0;for(let j=s;j<e;j++)if(a[j]>m)m=a[j];out.push(Math.round(m*100)/100)}return out}
const rmsOf=buf=>{let s=0;for(let i=0;i<buf.length;i++)s+=buf[i]*buf[i];return Math.sqrt(s/(buf.length||1))};
const dbOf=r=>r>0?20*Math.log10(r):-Infinity;
const lvlOf=r=>{const d=dbOf(r);return d==-Infinity?0:Math.max(0,Math.min(1,(d+60)/60))};
const hm=d=>pad(d.getHours())+':'+pad(d.getMinutes());
const defName=d=>'Yozuv '+d.getDate()+'-'+OYLAR[d.getMonth()].slice(0,3)+' '+hm(d);
const parseTags=s=>[...new Set(String(s||'').split(/[,#]/).map(x=>x.trim().toLowerCase()).filter(Boolean))].slice(0,10);
const safeFile=s=>String(s||'yozuv').replace(/[\\/:*?"<>|\u0000-\u001f]+/g,'_').replace(/\s+/g,' ').trim().slice(0,80)||'yozuv';
function filterRecs(list,q,tag){q=String(q||'').toLowerCase().trim();return list.filter(r=>(!tag||(r.tags||[]).includes(tag))&&(!q||(r.name+' '+(r.note||'')+' '+(r.tags||[]).join(' ')+' '+(r.marks||[]).map(m=>m.l).join(' ')).toLowerCase().includes(q)))}
function sortRecs(list,how){const f={new:(a,b)=>b.at-a.at,old:(a,b)=>a.at-b.at,long:(a,b)=>b.dur-a.dur,short:(a,b)=>a.dur-b.dur,name:(a,b)=>a.name.localeCompare(b.name,'uz'),size:(a,b)=>b.size-a.size}[how]||((a,b)=>b.at-a.at);return list.slice().sort(f)}
const QB={low:32000,mid:64000,high:128000};
const estSize=(bps,sec)=>bps/8*sec;
function totals(list){return{cnt:list.length,dur:list.reduce((a,r)=>a+(+r.dur||0),0),size:list.reduce((a,r)=>a+(+r.size||0),0)}}

/* ---------- sozlamalar ---------- */
const SETDEF={q:'mid',fmt:'auto',ec:true,ns:true,agc:true,max:0,cd:0,wake:true,rate:1,dev:''};
function load(){const s=S.get(K,null)||{};return{v:1,set:Object.assign({},SETDEF,s.set||{}),ui:Object.assign({tab:'rec',q:'',sort:'new',tag:''},s.ui||{}),cnt:+s.cnt||0,dur:+s.dur||0,size:+s.size||0}}

/* ---------- IndexedDB (yozuvlar va audio) ---------- */
const DBN='fi_diktofon';let dbP=null,memMode=false;const MEM={meta:new Map(),blob:new Map()};
function db(){if(dbP)return dbP;dbP=new Promise((res,rej)=>{let r;try{if(!window.indexedDB)throw new Error('IndexedDB yo‘q');r=indexedDB.open(DBN,1)}catch(e){rej(e);return}
  r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('meta'))d.createObjectStore('meta',{keyPath:'id'});if(!d.objectStoreNames.contains('blob'))d.createObjectStore('blob')};
  r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error||new Error('IndexedDB xatosi'));r.onblocked=()=>rej(new Error('IndexedDB band'))});
 dbP.catch(()=>{memMode=true});return dbP}
const reqP=r=>new Promise((res,rej)=>{r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
async function dbAll(){try{const d=await db();return(await reqP(d.transaction('meta').objectStore('meta').getAll()))||[]}catch(e){memMode=true;return[...MEM.meta.values()]}}
async function dbBlob(id,mime){try{const d=await db();const v=await reqP(d.transaction('blob').objectStore('blob').get(id));return v instanceof ArrayBuffer?new Blob([v],{type:mime||'audio/webm'}):v||null}catch(e){return MEM.blob.get(id)||null}}
async function dbPut(meta,blob){try{const d=await db();const put=val=>new Promise((res,rej)=>{const t=d.transaction(['meta','blob'],'readwrite');t.objectStore('meta').put(meta);if(val!==undefined)t.objectStore('blob').put(val,meta.id);t.oncomplete=()=>res();t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)});
  try{await put(blob||undefined)}catch(e){if(blob&&e&&e.name=='DataCloneError'&&blob.arrayBuffer)await put(await blob.arrayBuffer());else throw e}}
 catch(e){if(e&&e.name=='QuotaExceededError')throw e;memMode=true;MEM.meta.set(meta.id,meta);if(blob)MEM.blob.set(meta.id,blob)}}
async function dbDel(id){MEM.meta.delete(id);MEM.blob.delete(id);try{const d=await db();await new Promise((res,rej)=>{const t=d.transaction(['meta','blob'],'readwrite');t.objectStore('meta').delete(id);t.objectStore('blob').delete(id);t.oncomplete=()=>res();t.onerror=()=>rej(t.error)})}catch(e){}}

/* ---------- holat ---------- */
let st=null,el=null,vis=false,recs=[],loaded=false,R=null,ac=null,PL=null,msgT='',lastSaved=null,storeInfo=null,devs=[],cdT=null;
const save=()=>S.set(K,st);
function cache(){const t=totals(recs);st.cnt=t.cnt;st.dur=Math.round(t.dur*10)/10;st.size=t.size;save()}
async function refresh(){recs=(await dbAll()).filter(r=>r&&r.id);recs.forEach(r=>{r.tags=r.tags||[];r.marks=r.marks||[];r.name=r.name||'Yozuv'});loaded=true;cache();estimate();if(vis)render()}
async function estimate(){try{if(navigator.storage&&navigator.storage.estimate){const e=await navigator.storage.estimate();let p=null;try{p=navigator.storage.persisted?await navigator.storage.persisted():null}catch(_){}storeInfo={u:e.usage||0,q:e.quota||0,p};const s=$('dk-store');if(s)s.innerHTML=storeHtml()}}catch(e){}}
const storeHtml=()=>storeInfo?`Brauzer xotirasi: <b>${fmtSize(storeInfo.u)}</b> band${storeInfo.q?' · taxminan '+fmtSize(storeInfo.q)+' mavjud ('+num(storeInfo.u/storeInfo.q*100,1)+' %)':''}${storeInfo.p===true?' · doimiy saqlash yoqilgan':''}`:'Xotira hajmi haqida ma’lumot yo‘q';
const cssVar=(n,f)=>{try{const v=getComputedStyle(el).getPropertyValue(n).trim();return v||f}catch(e){return f}};
const secure=()=>window.isSecureContext!==false;
const canRec=()=>!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&typeof MediaRecorder!='undefined');

const CSS=`<style>
#diktofon .dk-tabs{margin-bottom:14px}
#diktofon .dk-rec{border:1px solid var(--line);border-radius:var(--r);padding:16px;margin-bottom:14px;text-align:center}
#diktofon .dk-rec.on{border-color:var(--bad);box-shadow:0 0 0 1px var(--bad) inset}
#diktofon .dk-rec.pz{border-color:var(--warn)}
#diktofon canvas.dk-cv{width:100%;height:110px;display:block;background:var(--soft);border-radius:10px}
#diktofon .dk-time{font:700 clamp(44px,12vw,72px)/1.05 Geist,ui-monospace,monospace;font-variant-numeric:tabular-nums;letter-spacing:-.03em;margin:12px 0 2px}
#diktofon .dk-rec.on .dk-time{color:var(--bad)}
#diktofon .dk-stt{font-size:14px;color:var(--mut);min-height:20px;display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap}
#diktofon .dk-redd{width:10px;height:10px;border-radius:50%;background:var(--bad);display:inline-block}
html:not(.nomotion) #diktofon .dk-rec.on .dk-redd{animation:dkb 1s steps(2) infinite}
@keyframes dkb{50%{opacity:.2}}
#diktofon .dk-lvl{height:8px;background:var(--soft2);border-radius:4px;overflow:hidden;margin:10px auto 2px;max-width:420px;position:relative}
#diktofon .dk-lvl i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--ok) 0,var(--ok) 70%,var(--warn) 85%,var(--bad) 100%);background-size:420px 100%}
#diktofon .dk-db{font-size:12px;color:var(--mut);font-variant-numeric:tabular-nums}
#diktofon .dk-btns{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px}
#diktofon .dk-big{min-width:170px;min-height:56px;font-size:17px}
#diktofon .dk-recb{background:var(--bad)}
#diktofon .dk-recb:hover{background:color-mix(in srgb,var(--bad) 85%,#000)}
#diktofon .dk-meta{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;margin-top:12px;text-align:left}
#diktofon .dk-msg{padding:10px 12px;border-radius:10px;background:var(--soft);font-size:14px;margin-top:10px;text-align:left}
#diktofon .dk-msg.bad{background:var(--accs);color:var(--acc2)}
#diktofon .dk-marks{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;justify-content:center}
#diktofon .dk-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:10px;margin-bottom:12px}
#diktofon .dk-stats .stat b{font-size:clamp(18px,2.2vw,24px)}
#diktofon .dk-ctl{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;margin-bottom:8px}
#diktofon .dk-item{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}
#diktofon .dk-item.sel{background:var(--accs);border-radius:10px;padding:10px 8px}
#diktofon .dk-item .pb{width:44px;height:44px;min-height:44px;padding:0;border-radius:50%;font-size:16px}
#diktofon .dk-item .t{font-weight:600;overflow-wrap:anywhere}
#diktofon .dk-item .m{font-size:13px;color:var(--mut);overflow-wrap:anywhere}
#diktofon .dk-item .d{font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
#diktofon .dk-item .a{grid-column:2/-1;display:flex;gap:4px;flex-wrap:wrap}
#diktofon .dk-item .a button{min-height:32px;padding:3px 10px;font-size:13px}
#diktofon .dk-pl{border:1px solid var(--acc);border-radius:var(--r);padding:14px;margin-bottom:14px}
#diktofon .dk-pl h3{margin:0 0 2px;overflow-wrap:anywhere}
#diktofon canvas.dk-wf{width:100%;height:70px;display:block;cursor:pointer;border-radius:8px;background:var(--soft);margin:10px 0 4px;touch-action:none}
#diktofon .dk-seek{width:100%}
#diktofon .dk-pt{display:flex;justify-content:space-between;font-size:13px;color:var(--mut);font-variant-numeric:tabular-nums}
#diktofon .dk-pc{display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;margin:8px 0}
#diktofon .dk-pc .dk-pp{width:60px;height:60px;min-height:60px;border-radius:50%;padding:0;font-size:22px}
#diktofon .dk-mk{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
#diktofon .dk-mk .chip{max-width:100%}
#diktofon .dk-mkc{display:inline-flex;align-items:center;max-width:100%}
#diktofon .dk-mkc .x{width:32px;min-height:32px;font-size:17px}
#diktofon .dk-note{white-space:pre-wrap;font-size:14px;background:var(--soft);border-radius:10px;padding:8px 10px;margin-top:8px;overflow-wrap:anywhere}
#diktofon .dk-last{display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:space-between}
@media(max-width:520px){#diktofon .dk-meta{grid-template-columns:1fr}#diktofon .dk-big{flex:1 1 100%}#diktofon .dk-ctl{grid-template-columns:1fr}}
</style>`;
const TABS=[['rec','Yozish'],['list','Yozuvlar'],['set','Sozlamalar']];

function init(sec){el=sec;st=load();
 el.innerHTML=CSS+`<div class="head"><div><h2>Diktofon</h2><p class="sub">Ovoz yozing, belgi qo‘ying, tinglang va ulashing. Yozuvlar faqat shu qurilmada (brauzer xotirasida) saqlanadi — hech qayerga yuborilmaydi.</p></div></div>
 <div class="seg dk-tabs" role="tablist" aria-label="Bo‘limlar">${TABS.map(([k,t])=>`<button type="button" role="tab" data-tab="${k}">${t}</button>`).join('')}</div>
 <div id="dk-body"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('change',onChange);el.addEventListener('input',onInput);
 el.addEventListener('pointerdown',onPDown);
 render();refresh()}
function render(){if(!el)return;$$('.dk-tabs button',el).forEach(b=>{const on=b.dataset.tab==st.ui.tab;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
 const b=$('dk-body');if(!b)return;const t=st.ui.tab;b.innerHTML=t=='list'?vList():t=='set'?vSet():vRec();
 if(t=='rec')drawLive();if(t=='list'){drawWf();updPos()}}

/* ================= Yozish ================= */
function vRec(){const on=!!R,pz=R&&R.paused,T=totals(recs),max=st.set.max;
 const bps=QB[st.set.q]||64000;
 return`<div class="dk-rec${on?(pz?' pz':' on'):''}">
  <canvas class="dk-cv" id="dk-cv" aria-label="Ovoz to‘lqini" role="img"></canvas>
  <div class="dk-lvl" aria-hidden="true"><i id="dk-lvi"></i></div><div class="dk-db" id="dk-db">${on?'':'—'}</div>
  <div class="dk-time" id="dk-time" role="timer" aria-live="off">${fmtDur(on?elapsed()/1000:0,true)}</div>
  <div class="dk-stt" id="dk-stt">${on?(pz?'⏸ Pauza':'<span class="dk-redd"></span> Yozilmoqda')+(max?' · chegara '+max+' daq':'')+' · ~'+fmtSize(estSize(bps,elapsed()/1000)):cdT?'Tayyorlaning…':'Tayyor'+(max?' · eng ko‘pi '+max+' daqiqa':'')+' · '+fmtLabel(curMime()||'audio/webm')+', '+(bps/1000)+' kbit/s'}</div>
  <div class="dk-btns">${on?`<button type="button" class="ghost dk-big" data-a="pause" style="min-width:130px">${pz?'▶ Davom':'⏸ Pauza'}</button><button type="button" class="dk-big dk-recb" data-a="stop">■ To‘xtatish va saqlash</button>
   <button type="button" class="ghost" data-a="mark" title="Belgi qo‘yish (M)">⚑ Belgi</button><button type="button" class="danger" data-a="cancel">Bekor qilish</button>`
   :`<button type="button" class="dk-big dk-recb" data-a="rec" ${cdT?'disabled':''}>● Yozishni boshlash</button>`}</div>
  <div class="dk-marks" id="dk-marks">${on?R.marks.map((m,i)=>`<span class="chip">⚑ ${esc(m.l)} · ${fmtDur(m.t)}</span>`).join(''):''}</div>
  <div class="dk-meta"><label class="f">Nomi (ixtiyoriy)<input id="dk-nm" value="${esc(on?R.name||'':'')}" placeholder="${esc(defName(new Date()))}" autocomplete="off"></label><label class="f">Teglar (vergul bilan)<input id="dk-tg" value="${esc(on?R.tags||'':'')}" placeholder="dars, g‘oya, yig‘ilish" autocomplete="off"></label></div>
  <div class="dk-msg${/^bad:/.test(msgT)?' bad':''}" id="dk-msg" ${msgT?'':'hidden'}>${esc(msgT.replace(/^bad:/,''))}</div>
  ${canRec()?'':`<div class="dk-msg bad">Bu brauzer ovoz yozishni qo‘llamaydi${secure()?'':' yoki sahifa xavfsiz (https) ulanishda ochilmagan'}. Chrome, Edge, Firefox yoki Safari’ning yangi versiyasidan foydalaning.</div>`}
  <p class="muted tiny" style="margin:10px 0 0"><kbd>R</kbd> — boshlash/to‘xtatish · <kbd>Space</kbd> — pauza · <kbd>M</kbd> — belgi. Boshqa ilovaga o‘tsangiz, yozuv avtomatik to‘xtatilib saqlanadi.</p>
 </div>
 ${lastSaved&&!on?`<div class="box dk-last"><div><b>${esc(lastSaved.name)}</b><div class="muted small">${fmtDur(lastSaved.dur)} · ${fmtSize(lastSaved.size)} · saqlandi</div></div><div class="row tight"><button type="button" data-a="play" data-id="${lastSaved.id}">▶ Tinglash</button><button type="button" class="ghost" data-a="edit" data-id="${lastSaved.id}">Tahrirlash</button></div></div>`:''}
 <div class="dk-stats" style="margin-top:14px"><div class="stat"><small>Yozuvlar</small><b>${loaded?T.cnt:st.cnt}</b></div><div class="stat"><small>Jami davomiylik</small><b>${fmtDur(loaded?T.dur:st.dur)}</b></div><div class="stat"><small>Hajmi</small><b>${fmtSize(loaded?T.size:st.size)}</b></div></div>
 <p class="muted small" id="dk-store">${storeHtml()}</p>${memMode?'<div class="dk-msg bad">Brauzer xotirasi (IndexedDB) ishlamayapti — yozuvlar sahifa yopilguncha saqlanadi. Muhimlarini yuklab oling.</div>':''}`}
const curMime=()=>{try{return typeof MediaRecorder!='undefined'&&MediaRecorder.isTypeSupported?pickMime(t=>MediaRecorder.isTypeSupported(t),st.set.fmt):''}catch(e){return''}};
const elapsed=()=>R?R.acc+(R.paused||!R.seg?0:performance.now()-R.seg):0;
function setMsg(t){msgT=t||'';const m=$('dk-msg');if(m){m.hidden=!msgT;m.className='dk-msg'+(/^bad:/.test(msgT)?' bad':'');m.textContent=msgT.replace(/^bad:/,'')}}
function constraints(){const s=st.set;const c={echoCancellation:!!s.ec,noiseSuppression:!!s.ns,autoGainControl:!!s.agc,channelCount:1};if(s.dev)c.deviceId={exact:s.dev};return c}
function micErr(e){const n=e&&e.name;return'bad:'+(n=='NotAllowedError'||n=='SecurityError'?'Mikrofonga ruxsat berilmadi. Manzil satridagi qulf belgisidan ruxsatni yoqib, qayta urinib ko‘ring. Ilova ichki oynada (iframe) ochilgan bo‘lsa, uni alohida sahifada oching.':n=='NotFoundError'?'Mikrofon topilmadi. Qurilmaga mikrofon ulanganini tekshiring.':n=='OverconstrainedError'?'Tanlangan mikrofon topilmadi — sozlamalarda “Odatiy”ni tanlang.':n=='NotReadableError'?'Mikrofon boshqa dastur tomonidan band qilingan.':'Mikrofonni ochib bo‘lmadi'+(e&&e.message?': '+e.message:'.'))}
async function recStart(){if(R||cdT)return;
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){setMsg('bad:Bu brauzer mikrofonga kirishni qo‘llamaydi'+(secure()?'.':' yoki sahifa xavfsiz (https) ulanishda ochilmagan.'));return}
 if(typeof MediaRecorder=='undefined'){setMsg('bad:Bu brauzer ovoz yozishni (MediaRecorder) qo‘llamaydi.');return}
 setMsg('Mikrofonga ruxsat so‘ralmoqda…');let stream;
 try{stream=await navigator.mediaDevices.getUserMedia({audio:constraints()})}catch(e){setMsg(micErr(e));return}
 if(!vis){stream.getTracks().forEach(t=>t.stop());setMsg('');return}
 setMsg('');listDevs();
 const go=()=>{cdT=null;begin(stream)};
 if(st.set.cd>0){let n=st.set.cd;const tm=$('dk-time'),ss=$('dk-stt');if(tm)tm.textContent=n;if(ss)ss.textContent='Tayyorlaning…';beep(660,.08);
  cdT=setInterval(()=>{n--;if(!vis){clearInterval(cdT);cdT=null;stream.getTracks().forEach(t=>t.stop());return}if(n<=0){clearInterval(cdT);beep(990,.12);go()}else{const t2=$('dk-time');if(t2)t2.textContent=n;beep(660,.08)}},1000);render();const t3=$('dk-time');if(t3)t3.textContent=n}
 else go()}
function beep(f,d){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;if(!ac)ac=new C();if(ac.state=='suspended')ac.resume();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;o.connect(g);g.connect(ac.destination);const t=ac.currentTime;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(.25,t+.01);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.start(t);o.stop(t+d+.02)}catch(e){}}
function begin(stream){const mime=curMime();let rec;const opts={audioBitsPerSecond:QB[st.set.q]||64000};if(mime)opts.mimeType=mime;
 try{rec=new MediaRecorder(stream,opts)}catch(e){try{rec=new MediaRecorder(stream)}catch(e2){stream.getTracks().forEach(t=>t.stop());setMsg('bad:Yozishni boshlab bo‘lmadi: '+(e2.message||e2.name));render();return}}
 const nm=$('dk-nm'),tg=$('dk-tg');
 R={stream,rec,chunks:[],mime:rec.mimeType||mime||'audio/webm',acc:0,seg:performance.now(),paused:false,marks:[],lv:[],at:Date.now(),name:nm?nm.value:'',tags:tg?tg.value:'',peak:0,lastS:0,wake:null,an:null,src:null,buf:null,raf:0,tm:null,discard:false,stopping:false};
 const me=R;
 rec.ondataavailable=e=>{if(e.data&&e.data.size)me.chunks.push(e.data)};
 rec.onstop=()=>finish(me);
 rec.onerror=e=>{setMsg('bad:Yozishda xato: '+((e&&e.error&&e.error.name)||'noma’lum'));try{if(rec.state!='inactive')rec.stop()}catch(_){finish(me)}};
 try{rec.start(1000)}catch(e){stream.getTracks().forEach(t=>t.stop());R=null;setMsg('bad:Yozishni boshlab bo‘lmadi.');render();return}
 try{const C=window.AudioContext||window.webkitAudioContext;if(C){if(!ac)ac=new C();if(ac.state=='suspended')ac.resume();me.src=ac.createMediaStreamSource(stream);me.an=ac.createAnalyser();me.an.fftSize=2048;me.src.connect(me.an);me.buf=new Float32Array(me.an.fftSize)}}catch(e){}
 if(st.set.wake&&navigator.wakeLock&&navigator.wakeLock.request)navigator.wakeLock.request('screen').then(w=>{if(R===me)me.wake=w;else try{w.release()}catch(_){}}).catch(()=>{});
 me.tm=setInterval(()=>tickRec(me),100);me.raf=requestAnimationFrame(()=>loopDraw(me));
 addEventListener('beforeunload',onUnload);
 render()}
function onUnload(e){if(R){e.preventDefault();e.returnValue='';return''}}
function tickRec(me){if(R!==me)return;const ms=elapsed();
 if(me.an&&!me.paused){me.an.getFloatTimeDomainData(me.buf);const r=rmsOf(me.buf);let pk=0;for(let i=0;i<me.buf.length;i++){const a=Math.abs(me.buf[i]);if(a>pk)pk=a}me.peak=pk;me.cur=r;me.lv.push(Math.round(lvlOf(r)*100)/100);if(me.lv.length>72000)me.lv=downsample(me.lv,36000)}
 const t=$('dk-time');if(t)t.textContent=fmtDur(ms/1000,true);
 const s=Math.floor(ms/1000);if(s!=me.lastS){me.lastS=s;const ss=$('dk-stt');if(ss&&!me.paused)ss.innerHTML='<span class="dk-redd"></span> Yozilmoqda'+(st.set.max?' · chegara '+st.set.max+' daq':'')+' · ~'+fmtSize(estSize(QB[st.set.q]||64000,ms/1000))}
 if(st.set.max&&ms>=st.set.max*60000&&!me.stopping){toast('Eng ko‘p davomiylikka ('+st.set.max+' daqiqa) yetildi — yozuv saqlanmoqda');recStop()}}
function loopDraw(me){if(R!==me)return;me.raf=requestAnimationFrame(()=>loopDraw(me));drawLive()}
function drawLive(){const cv=$('dk-cv');if(!cv||!cv.getContext)return;const w=Math.max(10,cv.clientWidth||600),h=cv.clientHeight||110,dpr=window.devicePixelRatio||1;
 if(cv.width!=Math.round(w*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}const g=cv.getContext('2d');if(!g)return;g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);
 const col=cssVar('--bad','#c62828'),mut=cssVar('--line','#ccc');const bw=3,gap=2,n=Math.floor(w/(bw+gap));const lv=R?R.lv:[];const start=Math.max(0,lv.length-n);
 g.fillStyle=mut;g.fillRect(0,h/2-.5,w,1);g.fillStyle=R&&!R.paused?col:cssVar('--mut','#888');
 for(let i=start;i<lv.length;i++){const x=(i-start)*(bw+gap),bh=Math.max(1,lv[i]*(h-8));g.fillRect(x,(h-bh)/2,bw,bh)}
 if(R){const r=R.cur||0,li=$('dk-lvi'),d=$('dk-db');if(li)li.style.width=(R.paused?0:lvlOf(r)*100).toFixed(0)+'%';if(d)d.textContent=R.paused?'pauza':(dbOf(r)==-Infinity?'jim':num(dbOf(r),0)+' dB')+(R.peak>=.98?' · ⚠ juda baland':'')}}
function recPause(){if(!R||R.stopping)return;const now=performance.now();try{if(R.paused){R.rec.resume();R.seg=now;R.paused=false}else{R.rec.pause();R.acc+=now-R.seg;R.seg=0;R.paused=true}}catch(e){toast('Bu brauzerda pauza ishlamaydi');return}render()}
function recMark(){if(!R)return;const t=Math.round(elapsed()/100)/10;R.marks.push({t,l:'Belgi '+(R.marks.length+1)});const m=$('dk-marks');if(m)m.innerHTML=R.marks.map(x=>`<span class="chip">⚑ ${esc(x.l)} · ${fmtDur(x.t)}</span>`).join('');toast('Belgi: '+fmtDur(t))}
function recStop(discard){if(!R||R.stopping)return;const me=R;me.stopping=true;me.discard=!!discard;
 if(!me.paused){me.acc+=performance.now()-me.seg;me.seg=0}me.paused=true;
 const nm=$('dk-nm'),tg=$('dk-tg');if(nm&&st.ui.tab=='rec')me.name=nm.value;if(tg&&st.ui.tab=='rec')me.tags=tg.value;
 try{if(me.rec.state!='inactive')me.rec.stop();else finish(me)}catch(e){finish(me)}}
async function finish(me){if(me.done)return;me.done=true;clearInterval(me.tm);cancelAnimationFrame(me.raf);
 try{me.stream.getTracks().forEach(t=>t.stop())}catch(e){}try{if(me.src)me.src.disconnect()}catch(e){}try{if(me.wake)me.wake.release()}catch(e){}
 removeEventListener('beforeunload',onUnload);if(R===me)R=null;
 if(me.discard){toast('Yozuv bekor qilindi');if(vis)render();return}
 const blob=new Blob(me.chunks,{type:me.mime});const dur=Math.round(me.acc/100)/10;
 if(!blob.size||dur<0.3){toast('Yozuv juda qisqa yoki bo‘sh — saqlanmadi');if(vis)render();return}
 const d=new Date(me.at);const meta={id:uid(),name:(me.name||'').trim().slice(0,100)||defName(d),at:me.at,dur,size:blob.size,mime:me.mime,tags:parseTags(me.tags),note:'',marks:me.marks,peaks:downsample(me.lv,180),q:st.set.q};
 try{await dbPut(meta,blob)}catch(e){toast('Saqlab bo‘lmadi: xotira to‘lgan. Eski yozuvlarni o‘chiring yoki yuklab oling.');MEM.blob.set(meta.id,blob);MEM.meta.set(meta.id,meta);memMode=true}
 lastSaved=meta;await refresh();if(!vis||st.ui.tab!='rec'||!el)toast('Yozuv saqlandi: '+meta.name+' ('+fmtDur(dur)+')');else{render();toast('Saqlandi: '+fmtDur(dur)+' · '+fmtSize(blob.size),{undo:()=>openPlayer(meta.id,true),undoLabel:'Tinglash',ms:5000})}}

/* ================= Yozuvlar va pleyer ================= */
function allTags(){const s=new Set();recs.forEach(r=>(r.tags||[]).forEach(t=>s.add(t)));return[...s].sort()}
function vList(){const u=st.ui,list=sortRecs(filterRecs(recs,u.q,u.tag),u.sort),tags=allTags(),T=totals(recs);
 return`${PL?vPlayer():''}
 <div class="dk-stats"><div class="stat"><small>Yozuvlar</small><b>${T.cnt}</b></div><div class="stat"><small>Jami</small><b>${fmtDur(T.dur)}</b></div><div class="stat"><small>Hajmi</small><b>${fmtSize(T.size)}</b></div></div>
 <div class="dk-ctl"><input id="dk-q" type="search" value="${esc(u.q)}" placeholder="Nom, teg, izoh yoki belgi bo‘yicha qidirish" aria-label="Qidirish" autocomplete="off">
  <select id="dk-sort" aria-label="Saralash">${[['new','Avval yangilari'],['old','Avval eskilari'],['long','Uzunlari'],['short','Qisqalari'],['name','Nomi bo‘yicha'],['size','Hajmi bo‘yicha']].map(([k,t])=>`<option value="${k}"${k==u.sort?' selected':''}>${t}</option>`).join('')}</select></div>
 ${tags.length?`<div class="chips" style="margin-bottom:6px"><button type="button" class="chip${u.tag?'':' on'}" data-a="tag" data-v="">Hammasi</button>${tags.map(t=>`<button type="button" class="chip${u.tag==t?' on':''}" data-a="tag" data-v="${esc(t)}">#${esc(t)}</button>`).join('')}</div>`:''}
 ${!loaded?'<div class="empty">Yuklanmoqda…</div>':list.length?`<div>${list.map(itemRow).join('')}</div>`:recs.length?'<div class="empty">Hech narsa topilmadi.</div>':'<div class="empty">Hali yozuv yo‘q. “Yozish” bo‘limida birinchi yozuvingizni yarating.</div>'}
 <p class="muted small" id="dk-store" style="margin-top:12px">${storeHtml()}</p>`}
function itemRow(r){const d=new Date(r.at),sel=PL&&PL.id==r.id,pl=sel&&PL.playing;
 return`<div class="dk-item${sel?' sel':''}"><button type="button" class="pb${sel?'':' ghost'}" data-a="play" data-id="${r.id}" aria-label="${pl?'Pauza':'Tinglash'}: ${esc(r.name)}">${pl?'❚❚':'▶'}</button>
  <div><div class="t">${esc(r.name)}</div><div class="m">${esc(fshort(d))} ${d.getFullYear()!=new Date().getFullYear()?d.getFullYear()+' ':''}${hm(d)} · ${fmtSize(r.size)} · ${extOf(r.mime).toUpperCase()}${r.marks.length?' · ⚑ '+r.marks.length:''}${r.tags.map(t=>` <span class="tag">#${esc(t)}</span>`).join('')}${r.note?' · '+esc(r.note.slice(0,60))+(r.note.length>60?'…':''):''}</div></div>
  <div class="d">${fmtDur(r.dur)}</div>
  <div class="a"><button type="button" class="ghost" data-a="edit" data-id="${r.id}">Tahrirlash</button><button type="button" class="ghost" data-a="dl" data-id="${r.id}">Yuklab olish</button><button type="button" class="ghost" data-a="share" data-id="${r.id}">Ulashish</button><button type="button" class="danger" data-a="del" data-id="${r.id}">O‘chirish</button></div></div>`}
function vPlayer(){const m=recs.find(r=>r.id==PL.id)||PL.meta;if(!m)return'';const D=plDur();
 return`<div class="dk-pl" role="region" aria-label="Pleyer"><div class="row between"><div style="min-width:0"><h3>${esc(m.name)}</h3><div class="muted small">${esc(fdate(new Date(m.at)))}, ${hm(new Date(m.at))} · ${fmtSize(m.size)}</div></div><button type="button" class="x" data-a="plclose" aria-label="Pleyerni yopish">×</button></div>
  <canvas class="dk-wf" id="dk-wf" aria-hidden="true"></canvas>
  <input type="range" class="dk-seek" id="dk-seek" min="0" max="${D.toFixed(1)}" step="0.1" value="${(PL.aud?PL.aud.currentTime:0).toFixed(1)}" aria-label="Joriy o‘rin">
  <div class="dk-pt"><span id="dk-pcur">${fmtDur(PL.aud?PL.aud.currentTime:0)}</span><span id="dk-pdur">${fmtDur(D)}</span></div>
  <div class="dk-pc"><button type="button" class="ghost" data-a="skip" data-v="-10" aria-label="10 soniya orqaga">−10 s</button><button type="button" class="dk-pp" data-a="pp" id="dk-pp" aria-label="${PL.playing?'Pauza':'Ijro'}">${PL.playing?'❚❚':'▶'}</button><button type="button" class="ghost" data-a="skip" data-v="10" aria-label="10 soniya oldinga">+10 s</button></div>
  <div class="row between"><div class="seg" role="group" aria-label="Tezlik">${[0.5,0.75,1,1.25,1.5,2].map(r=>`<button type="button" data-a="rate" data-v="${r}" class="${st.set.rate==r?'on':''}">${num(r)}×</button>`).join('')}</div>
   <div class="row tight"><label class="ck"><input type="checkbox" id="dk-loop" ${PL.loop?'checked':''}>Takrorlash</label><button type="button" class="ghost sm" data-a="pmark">⚑ Belgi qo‘shish</button></div></div>
  ${m.marks.length?`<div class="dk-mk" aria-label="Belgilar">${m.marks.slice().sort((a,b)=>a.t-b.t).map(k=>`<span class="dk-mkc"><button type="button" class="chip" data-a="seek" data-v="${k.t}" title="Shu joyga o‘tish">⚑ ${fmtDur(k.t)} · ${esc(k.l)}</button><button type="button" class="x" data-a="mdel" data-v="${k.t}" aria-label="Belgini o‘chirish: ${esc(k.l)}">×</button></span>`).join('')}</div>`:''}
  ${m.note?`<div class="dk-note">${esc(m.note)}</div>`:''}
  <div class="dk-msg" id="dk-pmsg" hidden></div></div>`}
const plDur=()=>{if(!PL)return 0;const a=PL.aud,m=recs.find(r=>r.id==PL.id)||PL.meta||{};return a&&isFinite(a.duration)&&a.duration>0?a.duration:+m.dur||0};
async function openPlayer(id,autoplay){const m=recs.find(r=>r.id==id);if(!m){toast('Yozuv topilmadi');return}
 if(PL&&PL.id==id){if(autoplay)ppToggle();return}closePlayer(true);
 const blob=await dbBlob(id,m.mime);if(!blob){toast('Audio fayl topilmadi');return}
 if(typeof Audio!='function'){toast('Brauzer audio ijroni qo‘llamaydi');return}
 const aud=new Audio();aud.preload='metadata';const url=URL.createObjectURL(blob);
 PL={id,aud,url,meta:m,playing:false,loop:false};const me=PL;
 aud.addEventListener('timeupdate',()=>{if(PL===me)updPos()});
 aud.addEventListener('play',()=>{if(PL===me){me.playing=true;updBtn()}});aud.addEventListener('pause',()=>{if(PL===me){me.playing=false;updBtn()}});
 aud.addEventListener('ended',()=>{if(PL===me){me.playing=false;updBtn();updPos()}});
 aud.addEventListener('loadedmetadata',()=>{if(PL!==me)return;if(!isFinite(aud.duration)){/* webm: davomiylikni hisoblashga majburlash */try{aud.currentTime=1e7;aud.addEventListener('timeupdate',function f(){aud.removeEventListener('timeupdate',f);try{aud.currentTime=0}catch(e){}updPos()})}catch(e){}}updPos()});
 aud.addEventListener('error',()=>{if(PL!==me)return;const pm=$('dk-pmsg');if(pm){pm.hidden=false;pm.className='dk-msg bad';pm.textContent='Bu brauzer '+fmtLabel(m.mime)+' formatini ijro eta olmaydi. Faylni yuklab olib, boshqa pleyerda oching.'}});
 aud.src=url;aud.playbackRate=st.set.rate;if('preservesPitch' in aud)aud.preservesPitch=true;
 if(st.ui.tab!='list'){st.ui.tab='list';save()}render();
 if(autoplay!==false)ppToggle()}
function closePlayer(silent){if(!PL)return;try{PL.aud.pause();PL.aud.removeAttribute('src');PL.aud.load&&PL.aud.load()}catch(e){}try{URL.revokeObjectURL(PL.url)}catch(e){}PL=null;if(!silent)render()}
function ppToggle(){if(!PL)return;const a=PL.aud;if(a.paused){if(a.ended||a.currentTime>=plDur()-0.05)try{a.currentTime=0}catch(e){}const p=a.play();if(p&&p.catch)p.catch(e=>{if(e&&e.name!='AbortError')toast('Ijro boshlanmadi: '+(e.name=='NotSupportedError'?'format qo‘llanmaydi':'brauzer ruxsat bermadi'))})}else a.pause()}
function updBtn(){const b=$('dk-pp');if(b&&PL){b.textContent=PL.playing?'❚❚':'▶';b.setAttribute('aria-label',PL.playing?'Pauza':'Ijro')}
 $$('.dk-item .pb',el).forEach(x=>{const on=PL&&x.dataset.id==PL.id&&PL.playing;x.textContent=on?'❚❚':'▶'})}
function updPos(){if(!PL)return;const a=PL.aud,D=plDur(),c=Math.min(a?a.currentTime||0:0,D||1e9);const s=$('dk-seek');if(s&&!PL.drag){s.max=D.toFixed(1);s.value=c.toFixed(1)}
 const pc=$('dk-pcur'),pd2=$('dk-pdur');if(pc)pc.textContent=fmtDur(c);if(pd2)pd2.textContent=fmtDur(D);drawWf()}
function drawWf(){const cv=$('dk-wf');if(!cv||!cv.getContext||!PL)return;const m=recs.find(r=>r.id==PL.id)||PL.meta;const pk=(m&&m.peaks)||[];
 const w=Math.max(10,cv.clientWidth||600),h=cv.clientHeight||70,dpr=window.devicePixelRatio||1;if(cv.width!=Math.round(w*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
 const g=cv.getContext('2d');if(!g)return;g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);const D=plDur()||1,pos=(PL.aud?PL.aud.currentTime||0:0)/D;
 const acc=cssVar('--acc','#ff4f00'),mut=cssVar('--mut','#888');const n=pk.length||Math.floor(w/5);const bw=w/n;
 for(let i=0;i<n;i++){const v=pk.length?pk[i]:.15;const bh=Math.max(2,v*(h-10));g.fillStyle=i/n<=pos?acc:mut;g.globalAlpha=i/n<=pos?1:.45;g.fillRect(i*bw+bw*.15,(h-bh)/2,Math.max(1,bw*.7),bh)}
 g.globalAlpha=1;(m&&m.marks||[]).forEach(k=>{const x=k.t/D*w;g.fillStyle=cssVar('--warn','#b7791f');g.fillRect(x-1,0,2,h)})}
function seekTo(t){if(!PL)return;const D=plDur();t=Math.max(0,Math.min(D||t,t));try{PL.aud.currentTime=t}catch(e){}updPos()}
function onPDown(e){const cv=e.target.closest&&e.target.closest('#dk-wf');if(!cv||!PL)return;const r=cv.getBoundingClientRect();const f=Math.max(0,Math.min(1,(e.clientX-r.left)/(r.width||1)));seekTo(f*plDur())}
async function editRec(id){const m=recs.find(r=>r.id==id);if(!m)return;
 const r=await modal('Yozuvni tahrirlash',`<div class="stack" style="min-width:min(420px,80vw)"><label class="f">Nomi<input id="dkm-n" value="${esc(m.name)}" autocomplete="off"></label><label class="f">Teglar (vergul bilan)<input id="dkm-t" value="${esc((m.tags||[]).join(', '))}" autocomplete="off"></label><label class="f">Izoh<textarea id="dkm-o" rows="4">${esc(m.note||'')}</textarea></label>${m.marks.length?`<p class="muted small" style="margin:0">Belgilar nomini o‘zgartirish:</p>${m.marks.map((k,i)=>`<label class="f">⚑ ${fmtDur(k.t)}<input id="dkm-m${i}" value="${esc(k.l)}" autocomplete="off"></label>`).join('')}`:''}</div>`,
  [{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:mm=>({n:mm.querySelector('#dkm-n').value.trim(),t:mm.querySelector('#dkm-t').value,o:mm.querySelector('#dkm-o').value,ml:m.marks.map((k,i)=>{const x=mm.querySelector('#dkm-m'+i);return x?x.value.trim():k.l})})}],{enter:true});
 if(!r)return;const old=JSON.parse(JSON.stringify(Object.assign({},m,{peaks:undefined})));m.name=(r.n||m.name).slice(0,100);m.tags=parseTags(r.t);m.note=String(r.o||'').slice(0,2000);m.marks.forEach((k,i)=>{if(r.ml&&r.ml[i])k.l=r.ml[i].slice(0,60)});
 try{await dbPut(m)}catch(e){toast('Saqlab bo‘lmadi');return}if(lastSaved&&lastSaved.id==m.id)lastSaved=m;render();
 toast('Saqlandi',{undo:async()=>{Object.assign(m,old,{peaks:m.peaks});await dbPut(m);render()}})}
async function delRec(id){const m=recs.find(r=>r.id==id);if(!m)return;const blob=await dbBlob(id,m.mime);
 if(PL&&PL.id==id)closePlayer(true);if(lastSaved&&lastSaved.id==id)lastSaved=null;
 await dbDel(id);recs=recs.filter(r=>r.id!=id);cache();render();estimate();
 /* audio toast yopilguncha xotirada turadi — “Qaytarish” uni tiklaydi */
 let kept={m,blob};toast('“'+m.name+'” o‘chirildi',{undo:async()=>{if(!kept)return;try{await dbPut(kept.m,kept.blob||undefined)}catch(e){toast('Tiklab bo‘lmadi');return}kept=null;await refresh();toast('Tiklandi')},ms:7000});
 setTimeout(()=>{kept=null},7600)}
async function download(id){const m=recs.find(r=>r.id==id);if(!m)return;const blob=await dbBlob(id,m.mime);if(!blob){toast('Audio topilmadi');return}
 try{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=safeFile(m.name)+'.'+extOf(m.mime);document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);toast('Yuklab olinmoqda. Ichki oynada (sandbox) brauzer buni bloklashi mumkin — unda “Ulashish”ni sinang.')}catch(e){toast('Yuklab bo‘lmadi')}}
async function share(id){const m=recs.find(r=>r.id==id);if(!m)return;const blob=await dbBlob(id,m.mime);if(!blob){toast('Audio topilmadi');return}
 let file=null;try{file=new File([blob],safeFile(m.name)+'.'+extOf(m.mime),{type:m.mime})}catch(e){}
 if(file&&navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:m.name,text:m.note||m.name})}catch(e){if(e&&e.name!='AbortError')toast('Ulashib bo‘lmadi ('+e.name+') — fayl yuklab olinadi'),download(id)}}
 else{toast('Bu brauzerda fayl ulashish yo‘q — fayl yuklab olinadi');download(id)}}

/* ================= Sozlamalar ================= */
function vSet(){const s=st.set;let sup=[];try{if(typeof MediaRecorder!='undefined'&&MediaRecorder.isTypeSupported)sup=MIMES.filter(m=>{try{return MediaRecorder.isTypeSupported(m)}catch(e){return false}})}catch(e){}
 const fams=[...new Set(sup.map(extOf))];
 return`<div class="stack">
 <div class="srow"><div><b>Sifat</b><span class="muted small">Daqiqasiga taxminan: ${fmtSize(estSize(QB[s.q],60))}</span></div><div class="seg" role="group" aria-label="Sifat">${[['low','Past · 32'],['mid','O‘rta · 64'],['high','Yuqori · 128']].map(([k,t])=>`<button type="button" data-a="set" data-k="q" data-v="${k}" class="${s.q==k?'on':''}">${t} kbit/s</button>`).join('')}</div></div>
 <div class="srow"><div><b>Format</b><span class="muted small">${sup.length?'Brauzer qo‘llaydi: '+fams.map(e=>fmtLabel('audio/'+(e=='m4a'?'mp4':e=='mp3'?'mpeg':e))).join(', '):'Brauzer formatlar ro‘yxatini bermadi'} · hozir: ${fmtLabel(curMime()||'audio/webm')}</span></div><select id="dk-fmt" style="width:auto" aria-label="Format"><option value="auto"${s.fmt=='auto'?' selected':''}>Avtomatik</option>${[['webm','WebM'],['ogg','Ogg'],['mp4','M4A (iPhone uchun qulay)']].map(([k,t])=>`<option value="${k}"${s.fmt==k?' selected':''}${sup.length&&!sup.some(m=>m.includes(k)||(k=='mp4'&&/aac/.test(m)))?' disabled':''}>${t}</option>`).join('')}</select></div>
 <div class="srow"><div><b>Ovozni tozalash</b><span class="muted small">Nutq uchun yoqing; musiqa yozishda o‘chirgan ma’qul</span></div><div class="stack" style="gap:2px"><label class="ck"><input type="checkbox" id="dk-ec" ${s.ec?'checked':''}>Aks-sadoni yo‘qotish</label><label class="ck"><input type="checkbox" id="dk-ns" ${s.ns?'checked':''}>Shovqinni pasaytirish</label><label class="ck"><input type="checkbox" id="dk-agc" ${s.agc?'checked':''}>Ovoz balandligini avtomatik tekislash</label></div></div>
 <div class="srow"><div><b>Eng ko‘p davomiylik</b><span class="muted small">Yetganda yozuv o‘zi to‘xtab saqlanadi</span></div><select id="dk-max" style="width:auto" aria-label="Eng ko‘p davomiylik">${[0,1,5,10,15,30,60,120].map(m=>`<option value="${m}"${m==s.max?' selected':''}>${m?m+' daqiqa':'Cheklanmagan'}</option>`).join('')}</select></div>
 <div class="srow"><div><b>Boshlashdan oldin sanoq</b></div><div class="seg" role="group" aria-label="Sanoq">${[0,3,5].map(v=>`<button type="button" data-a="set" data-k="cd" data-v="${v}" class="${s.cd==v?'on':''}">${v?v+' s':'Yo‘q'}</button>`).join('')}</div></div>
 <div class="srow"><div><b>Ekran o‘chmasin</b><span class="muted small">Yozish paytida (qo‘llasa)</span></div><label class="ck"><input type="checkbox" id="dk-wake" ${s.wake?'checked':''}>Yoqilgan</label></div>
 <div class="srow"><div><b>Mikrofon</b><span class="muted small">${devs.length?devs.length+' ta qurilma topildi':'Ro‘yxat ruxsatdan keyin ko‘rinadi'}</span></div><div class="row tight"><select id="dk-dev" style="width:auto;max-width:220px" aria-label="Mikrofon"><option value="">Odatiy</option>${devs.map((d,i)=>`<option value="${esc(d.deviceId)}"${d.deviceId==s.dev?' selected':''}>${esc(d.label||'Mikrofon '+(i+1))}</option>`).join('')}</select><button type="button" class="ghost sm" data-a="devs">Yangilash</button></div></div>
 <div class="srow"><div><b>Xotira</b><span class="muted small" id="dk-store">${storeHtml()}</span></div><button type="button" class="ghost sm" data-a="persist">Doimiy saqlashni so‘rash</button></div>
 <hr><div class="row"><button type="button" class="danger" data-a="wipe" ${recs.length?'':'disabled'}>Barcha yozuvlarni o‘chirish</button></div>
 <p class="muted tiny">Boshqa ilovaga o‘tsangiz, yozuv avtomatik to‘xtatilib saqlanadi — mikrofon fon rejimida yashirin ishlab qolmasligi uchun. Brauzer xotirasi tozalansa, yozuvlar ham o‘chadi: muhimlarini yuklab oling. Zaxira nusxa (Sozlamalar) faqat sozlamalarni saqlaydi, audio fayllarni emas.</p></div>`}
async function listDevs(){try{if(!navigator.mediaDevices||!navigator.mediaDevices.enumerateDevices)return;const all=await navigator.mediaDevices.enumerateDevices();devs=all.filter(d=>d.kind=='audioinput'&&d.deviceId&&d.deviceId!='default'&&d.deviceId!='communications');if(vis&&st.ui.tab=='set')render()}catch(e){}}

/* ================= Hodisalar ================= */
async function onClick(e){const tb=e.target.closest('[data-tab]');if(tb){st.ui.tab=tb.dataset.tab;save();render();return}
 const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,id=b.dataset.id,v=b.dataset.v;
 switch(a){
  case'rec':recStart();break;case'pause':recPause();break;case'stop':recStop(false);break;case'mark':recMark();break;
  case'cancel':if(R&&elapsed()>10000&&!await confirmBox('Yozuv ('+fmtDur(elapsed()/1000)+') saqlanmasdan o‘chirilsinmi?','Bekor qilish',true))break;recStop(true);break;
  case'play':if(PL&&PL.id==id)ppToggle();else openPlayer(id,true);break;
  case'pp':ppToggle();break;case'plclose':closePlayer();break;
  case'skip':if(PL)seekTo((PL.aud.currentTime||0)+(+v));break;
  case'seek':seekTo(+v);if(PL&&PL.aud.paused)ppToggle();break;
  case'mdel':{const m=PL&&recs.find(r=>r.id==PL.id);if(!m)break;const i=m.marks.findIndex(k=>k.t==+v);if(i<0)break;const k=m.marks.splice(i,1)[0];await dbPut(m);render();toast('Belgi o‘chirildi',{undo:async()=>{m.marks.splice(i,0,k);await dbPut(m);render()}});break}
  case'pmark':{const m=PL&&recs.find(r=>r.id==PL.id);if(!m)break;const t=Math.round((PL.aud.currentTime||0)*10)/10;const l=await promptBox('Belgi nomi','Belgi '+(m.marks.length+1));if(l==null)break;m.marks.push({t,l:(l.trim()||'Belgi').slice(0,60)});await dbPut(m);render();toast('Belgi qo‘shildi: '+fmtDur(t));break}
  case'rate':st.set.rate=+v;save();if(PL)PL.aud.playbackRate=st.set.rate;$$('[data-a=rate]',el).forEach(x=>x.classList.toggle('on',x.dataset.v==v));break;
  case'tag':st.ui.tag=v||'';save();render();break;
  case'edit':editRec(id);break;case'del':delRec(id);break;case'dl':download(id);break;case'share':share(id);break;
  case'set':{let val=v;if(b.dataset.k=='cd')val=+v;st.set[b.dataset.k]=val;save();render();break}
  case'devs':if(!devs.length&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia){try{const s=await navigator.mediaDevices.getUserMedia({audio:true});s.getTracks().forEach(t=>t.stop())}catch(err){toast(micErr(err).replace(/^bad:/,''));break}}await listDevs();render();break;
  case'persist':try{if(navigator.storage&&navigator.storage.persist){const ok=await navigator.storage.persist();toast(ok?'Doimiy saqlash yoqildi — brauzer yozuvlarni o‘zi o‘chirmaydi':'Brauzer rad etdi. Saytni xatcho‘pga qo‘shib, keyinroq urinib ko‘ring.');estimate()}else toast('Bu brauzer bu imkoniyatni qo‘llamaydi')}catch(err){toast('So‘rab bo‘lmadi')}break;
  case'wipe':{if(!await confirmBox('Barcha '+recs.length+' ta yozuv va ularning audio fayllari butunlay o‘chiriladi. Buni qaytarib bo‘lmaydi.','Hammasini o‘chirish',true))break;closePlayer(true);lastSaved=null;for(const r of recs.slice())await dbDel(r.id);await refresh();toast('Hammasi o‘chirildi');break}
 }}
const qSave=debounce(()=>{save();render();const q=$('dk-q');if(q){q.focus();try{q.setSelectionRange(q.value.length,q.value.length)}catch(e){}}},250);
function onInput(e){const t=e.target;if(t.id=='dk-q'){st.ui.q=t.value;qSave();return}
 if(t.id=='dk-seek'&&PL){PL.drag=true;const c=$('dk-pcur');if(c)c.textContent=fmtDur(+t.value);return}
 if(t.id=='dk-nm'&&R)R.name=t.value;if(t.id=='dk-tg'&&R)R.tags=t.value}
function onChange(e){const t=e.target,id=t.id;
 if(id=='dk-seek'&&PL){PL.drag=false;seekTo(+t.value);return}
 if(id=='dk-sort'){st.ui.sort=t.value;save();render();return}
 if(id=='dk-loop'&&PL){PL.loop=t.checked;PL.aud.loop=t.checked;return}
 const map={'dk-ec':'ec','dk-ns':'ns','dk-agc':'agc','dk-wake':'wake'};if(map[id]){st.set[map[id]]=t.checked;save();return}
 if(id=='dk-max'){st.set.max=+t.value||0;save();render();return}
 if(id=='dk-fmt'){st.set.fmt=t.value;save();render();return}
 if(id=='dk-dev'){st.set.dev=t.value;save();return}}
function onKey(e){if(!vis||!el||el.hidden||document.querySelector('.modal,.pal'))return;const tg=e.target||{},tag=String(tg.tagName||'').toUpperCase();
 if(/^(INPUT|TEXTAREA|SELECT)$/.test(tag)||tg.isContentEditable||e.ctrlKey||e.metaKey||e.altKey)return;if(/^(BUTTON|A)$/.test(tag)&&(e.key==' '||e.key=='Enter'))return;
 const k=(e.key||'').toLowerCase();
 if(k=='r'){e.preventDefault();if(R)recStop(false);else if(!cdT){if(st.ui.tab!='rec'){st.ui.tab='rec';save();render()}recStart()}}
 else if(k=='m'&&R){e.preventDefault();recMark()}
 else if(e.key==' '){if(R){e.preventDefault();recPause()}else if(PL){e.preventDefault();ppToggle()}}
 else if(PL&&!R&&(e.key=='ArrowLeft'||e.key=='ArrowRight')){e.preventDefault();seekTo((PL.aud.currentTime||0)+(e.key=='ArrowLeft'?-10:10))}}

FI.app('diktofon',{
 init,
 onShow(){vis=true;if(!el)return;render();refresh();document.addEventListener('keydown',onKey)},
 /* Boshqa ilovaga o‘tilganda: yozuv to‘xtatiladi va saqlanadi (mikrofon yashirin yonib qolmasligi uchun), pleyer pauza qilinadi */
 onHide(){vis=false;document.removeEventListener('keydown',onKey);if(cdT){clearInterval(cdT);cdT=null}if(R){toast('Diktofon: boshqa ilovaga o‘tdingiz — yozuv to‘xtatilib saqlanmoqda');recStop(false)}if(PL&&PL.aud&&!PL.aud.paused)PL.aud.pause()},
 summary(){if(R)return{value:fmtDur(elapsed()/1000),label:R.paused?'yozuv pauzada':'yozilmoqda…'};const s=st||load();
  return s.cnt?{value:s.cnt+' ta',label:'yozuv · jami '+fmtDur(s.dur)}:{value:'0',label:'hali yozuv yo‘q'}},
 _t:{fmtDur,fmtSize,pickMime,extOf,fmtLabel,downsample,rmsOf,dbOf,lvlOf,defName,parseTags,safeFile,filterRecs,sortRecs,estSize,totals,MIMES}
});
})();
