/* ====== Hijriy taqvim ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,pd,addD,dayDiff,num,uid,OYLAR,HK,HKs,cap,fdate,fshort,PAL,toast,modal,copy}=FI;
const K='hijriy';
const HM=['Muharram','Safar','Rabi’ul-avval','Rabi’ul-oxir','Jumodul-avval','Jumodul-oxir','Rajab','Sha’bon','Ramazon','Shavvol','Zulqa’da','Zulhijja'];
const HMS=['Muh','Saf','R.avv','R.oxir','J.avv','J.oxir','Raj','Sha’b','Ram','Shav','Zulq','Zulh'];
const HMD=['Hijriy yilning birinchi oyi, to‘rt muqaddas (harom) oydan biri. 10-kuni — Ashuro.','Ikkinchi oy. Qadimda arablar bu oyda safarga chiqqani uchun shunday nomlangan.','“Birinchi bahor” oyi. 12-kuni Mavlud sifatida nishonlanadi.','“Ikkinchi bahor” oyi.','“Birinchi quruq oy” — Jumodul-avval.','“Ikkinchi quruq oy” — Jumodul-oxir.','Muqaddas oylardan biri. “Uch oylar” (Rajab, Sha’bon, Ramazon) shu oydan boshlanadi; 27-kechasi — Mi’roj.','Ramazondan oldingi oy. 15-kechasi — Barot kechasi.','Ro‘za oyi. Qur’on shu oyda nozil bo‘la boshlagan; Qadr kechasi shu oyda.','Hayit oyi: 1-kuni Ramazon hayiti. Shavvolning olti kunlik nafl ro‘zasi mashhur.','Muqaddas oylardan biri, haj mavsumi oyi.','Haj oyi. 9-kuni Arafa, 10-kuni Qurbon hayiti.'];
const SACRED=[1,7,11,12];
/* muhim sanalar: kalit, oy, kun, nomi, kechasi (oldingi oqshom), izoh */
const EV=[
 ['yil',1,1,'Hijriy yangi yil',false,'Muharram oyining birinchi kuni.'],
 ['ashuro',1,10,'Ashuro kuni',false,'Muharramning 10-kuni. Ko‘pchilik shu kuni nafl ro‘za tutadi.'],
 ['mavlud',3,12,'Mavlud',false,'Rabi’ul-avvalning 12-kuni — Payg‘ambarimiz (s.a.v.) tavalludi kuni sifatida nishonlanadi.'],
 ['rajab',7,1,'Rajab oyi boshlanishi',false,'“Uch oylar” — Rajab, Sha’bon va Ramazon shu kundan boshlanadi.'],
 ['meroj',7,27,'Mi’roj kechasi',true,'Rajabning 27-kechasi: 26-Rajab kuni quyosh botgach boshlanadi.'],
 ['barot',8,15,'Barot kechasi',true,'Sha’bonning 15-kechasi: 14-Sha’bon kuni quyosh botgach boshlanadi.'],
 ['ramazon',9,1,'Ramazon boshlanishi',false,'Birinchi ro‘za kuni. Taroveh namozi bir kun oldin, kechqurun boshlanadi.'],
 ['qadr',9,27,'Qadr kechasi (27-tun, taxminiy)',true,'An’anaga ko‘ra Ramazonning 27-kechasi (26-Ramazon oqshomi). Aniq kechasi noma’lum — oxirgi o‘n kunning toq kechalarida izlanadi.'],
 ['fitr',10,1,'Ramazon hayiti',false,'Iyd al-Fitr — Shavvolning 1-kuni. O‘zbekistonda dam olish kuni.'],
 ['zulhijja',12,1,'Zulhijjaning birinchi o‘n kuni',false,'Yilning eng fazilatli kunlaridan hisoblanadi.'],
 ['arafa',12,9,'Arafa kuni',false,'Zulhijjaning 9-kuni — hojilar Arafotda turadigan kun.'],
 ['qurbon',12,10,'Qurbon hayiti',false,'Iyd al-Adho — Zulhijjaning 10-kuni. O‘zbekistonda dam olish kuni.']];
const EVK=k=>EV.find(e=>e[0]==k);
const EVCOL={yil:'#1d6fb8',ashuro:'#0f8a8a',mavlud:'#1f8a4c',rajab:'#8e44ad',meroj:'#8e44ad',barot:'#6b7280',ramazon:'#ff4f00',qadr:'#b7791f',fitr:'#1f8a4c',zulhijja:'#0f8a8a',arafa:'#b7791f',qurbon:'#c62828'};
const REP={yil:'Har hijriy yil',oy:'Har hijriy oy',bir:'Bir marta'};

/* ---------- sof funksiyalar: Julian kun raqami (JDN) ---------- */
const fl=Math.floor;
const g2j=(y,m,d)=>{const a=fl((14-m)/12),yy=y+4800-a,mm=m+12*a-3;return d+fl((153*mm+2)/5)+365*yy+fl(yy/4)-fl(yy/100)+fl(yy/400)-32045};
const j2g=j=>{const a=j+32044,b=fl((4*a+3)/146097),c=a-fl(146097*b/4),d=fl((4*c+3)/1461),e=c-fl(1461*d/4),m=fl((5*e+2)/153);return{y:100*b+d-4800+fl(m/10),m:m+3-12*fl(m/10),d:e-fl((153*m+2)/5)+1}};
/* jadvalli (arifmetik) hijriy taqvim — 30 yillik sikl, kabisa yillari 2,5,7,10,13,16,18,21,24,26,29 */
const h2j=(y,m,d)=>d+Math.ceil(29.5*(m-1))+(y-1)*354+fl((3+11*y)/30)+1948439;
const j2h=j=>{const y=fl((30*(j-1948440)+10646)/10631);const m=Math.min(12,Math.ceil((j-(29+h2j(y,1,1)))/29.5)+1);return{y,m,d:j-h2j(y,m,1)+1}};
const leap=y=>((14+11*y)%30+30)%30<11;
const mlen=(y,m)=>(m==12?h2j(y+1,1,1):h2j(y,m+1,1))-h2j(y,m,1);
const dj=d=>g2j(d.getFullYear(),d.getMonth()+1,d.getDate());
const jd=j=>{const g=j2g(j);return new Date(g.y,g.m-1,g.d)};
const wday=j=>((j+1)%7+7)%7;
/* tuzatish: off kun. Milodiy sana → hijriy; hijriy → milodiy */
const toH=(date,off)=>j2h(dj(date)+(+off||0));
const hJ=(y,m,d,off)=>h2j(y,m,d)-(+off||0);
const toG=(y,m,d,off)=>jd(hJ(y,m,d,off));
const hf=(h,short)=>h.d+' '+(short?HMS:HM)[h.m-1]+' '+h.y+(short?'':' h.');
const T0=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())};
/* hijriy yil Y dagi muhim sana: {k, date, eve (kechasi bo‘lsa oldingi oqshom), j} */
function evIn(Y,k,off){const e=EVK(k);if(!e)return null;const j=hJ(Y,e[1],e[2],off);return{k,Y,j,date:jd(j),eve:e[4]?jd(j-1):null,start:e[4]?j-1:j,e}}
function evYear(Y,off){return EV.map(e=>evIn(Y,e[0],off))}
/* bugundan keyingi (yoki bugungi) shu sana */
function nextEv(k,T,off){const tj=dj(T||T0()),hy=j2h(tj+(+off||0)).y;for(let Y=hy-1;Y<=hy+2;Y++){const x=evIn(Y,k,off);if(x&&x.start>=tj)return Object.assign(x,{left:x.start-tj})}return null}
function upcoming(T,off,n){const tj=dj(T||T0());return EV.map(e=>nextEv(e[0],T,off)).filter(Boolean).sort((a,b)=>a.start-b.start).slice(0,n||EV.length).map(x=>Object.assign(x,{left:x.start-tj}))}
/* Ramazon holati */
function ramazon(T,off){T=T||T0();const h=toH(T,off);if(h.m==9)return{inside:true,day:h.d,len:mlen(h.y,9),left:mlen(h.y,9)-h.d,h};const x=nextEv('ramazon',T,off);return{inside:false,left:x.left,date:x.date,h}}
/* hijriy farq {y,m,d} (a ≤ b) */
function hDiff(a,b){let y=b.y-a.y,m=b.m-a.m,d=b.d-a.d;if(d<0){m--;const pm=b.m==1?12:b.m-1,py=b.m==1?b.y-1:b.y;d+=mlen(py,pm)}if(m<0){y--;m+=12}return{y,m,d}}
function gDiff(a,b){let y=b.getFullYear()-a.getFullYear(),m=b.getMonth()-a.getMonth(),d=b.getDate()-a.getDate();if(d<0){m--;d+=new Date(b.getFullYear(),b.getMonth(),0).getDate()}if(m<0){y--;m+=12}return{y,m,d}}
/* hijriy yosh */
function ageH(birth,T,off){T=T||T0();const hb=toH(birth,off),ht=toH(T,off);const a=hDiff(hb,ht),g=gDiff(birth,T);
 let Y=ht.y,nj;for(let i=0;i<3;i++,Y++){const d=Math.min(hb.d,mlen(Y,hb.m));nj=hJ(Y,hb.m,d,off);if(nj>=dj(T))break}
 return{hb,ht,h:a,g,days:dj(T)-dj(birth),next:jd(nj),nextLeft:nj-dj(T),nextAge:j2h(nj+(+off||0)).y-hb.y}}
/* shaxsiy sana: keyingi takrorlanishi */
function nextPersonal(ev,T,off){const tj=dj(T||T0()),ht=j2h(tj+(+off||0));const at=(y,m)=>hJ(y,m,Math.min(+ev.d||1,mlen(y,m)),off);
 if(ev.rep=='bir'){const y=+ev.y||ht.y;const j=at(y,+ev.m);return{j,left:j-tj,past:j<tj,h:{y,m:+ev.m,d:Math.min(+ev.d,mlen(y,+ev.m))}}}
 if(ev.rep=='oy'){let y=ht.y,m=ht.m;for(let i=0;i<3;i++){const j=at(y,m);if(j>=tj)return{j,left:j-tj,h:{y,m,d:Math.min(+ev.d,mlen(y,m))}};m++;if(m>12){m=1;y++}}}
 for(let y=ht.y-1;y<=ht.y+2;y++){const j=at(y,+ev.m);if(j>=tj)return{j,left:j-tj,h:{y,m:+ev.m,d:Math.min(+ev.d,mlen(y,+ev.m))},n:ev.y?y-ev.y:null}}
 return null}
/* oy jadvali: hijriy oy (mode h) yoki milodiy oy (mode g) kunlari */
function monthCells(mode,Y,M,off,wk1){let j1,len;if(mode=='h'){j1=hJ(Y,M,1,off);len=mlen(Y,M)}else{j1=g2j(Y,M,1);len=new Date(Y,M,0).getDate()}
 const lead=wk1?(wday(j1)+6)%7:wday(j1);const out=[];for(let i=0;i<lead;i++)out.push(null);for(let i=0;i<len;i++){const j=j1+i;out.push({j,g:j2g(j),h:j2h(j+(+off||0)),w:wday(j)})}return out}
const leftT=n=>n==0?'bugun':n==1?'ertaga':n<0?(-n)+' kun oldin':n+' kundan keyin';
const plural=(n,w)=>num(n)+' '+w;
const ymdT=x=>[x.y?x.y+' yil':'',x.m?x.m+' oy':'',x.d||(!x.y&&!x.m)?x.d+' kun':''].filter(Boolean).join(' ');

/* ---------- ma’lumot ---------- */
function base(){const T=T0(),h=toH(T,0);return{v:1,off:0,wk1:true,ev:[],ui:{tab:'bugun',cal:'h',hy:h.y,hm:h.m,gy:T.getFullYear(),gm:T.getMonth()+1,sel:'',ey:h.y,ty:h.y},conv:{g:ds(T),hy:h.y,hm:h.m,hd:h.d},age:{b:'1995-05-17'},diff:{a:ds(T),b:''},add:{d:ds(T),n:'40',u:'d'}}}
function seed(){const s=base();const h=toH(T0(),0);
 s.ev.push({id:uid(),name:'Oilaviy xotira kuni',m:3,d:20,y:h.y-6,rep:'yil',col:PAL[1],note:'Qarindoshlar bilan yig‘ilish, Qur’on tilovati'});
 s.ev.push({id:uid(),name:'Oq kunlar (13–15) — nafl ro‘za',m:1,d:13,y:'',rep:'oy',col:PAL[2],note:'Har hijriy oyning 13, 14, 15-kunlari'});
 s.ev.push({id:uid(),name:'Nikoh kunimiz (hijriy)',m:10,d:8,y:h.y-3,rep:'yil',col:PAL[8],note:''});
 return s}
function fix(s){const b=base();if(!s||typeof s!='object')return b;s.off=Math.max(-2,Math.min(2,Math.round(+s.off||0)));if(typeof s.wk1!='boolean')s.wk1=true;
 if(!Array.isArray(s.ev))s.ev=[];s.ev=s.ev.filter(e=>e&&e.m>=1&&e.m<=12&&e.d>=1&&e.d<=30).map(e=>Object.assign({id:uid(),name:'Sana',rep:'yil',col:PAL[0],note:'',y:''},e));
 ['ui','conv','age','diff','add'].forEach(k=>{s[k]=Object.assign(b[k],s[k]||{})});
 if(!(s.ui.hm>=1&&s.ui.hm<=12)||!(s.ui.hy>100))Object.assign(s.ui,{hy:b.ui.hy,hm:b.ui.hm});if(!(s.ui.gm>=1&&s.ui.gm<=12)||!(s.ui.gy>100))Object.assign(s.ui,{gy:b.ui.gy,gm:b.ui.gm});return s}
function load(){const s=S.get(K,null);if(s&&s.v==1)return fix(s);const n=seed();S.set(K,n);return n}

/* ---------- ilova ---------- */
let st,el,vis=false;
const save=()=>S.set(K,st);
const snap=()=>JSON.stringify(st);
const undoT=(m,sn)=>toast(m,{undo:()=>{st=fix(JSON.parse(sn));save();render()}});
const TABS=[['bugun','Bugun'],['kal','Kalendar'],['conv','Aylantirish'],['sana','Muhim sanalar'],['mening','Mening sanalarim'],['info','Ma’lumot']];
const OFFT=o=>o==0?'tuzatishsiz':(o>0?'+':'−')+Math.abs(o)+' kun';
const NOTE=`<p class="hj-note" role="note"><b>Taxminiy hisob.</b> Sanalar jadvalli (arifmetik) hijriy taqvim bo‘yicha hisoblanadi. Haqiqiy sana oy ko‘rinishi (hilol) va rasmiy e’longa bog‘liq — <b>±1 kun</b> farq bo‘lishi mumkin. Rasmiy sana boshqacha bo‘lsa, tuzatishni o‘zgartiring.</p>`;

const CSS=`<style>
#hijriy .hj-tabs{margin-bottom:14px;overflow-x:auto;max-width:100%;flex-wrap:nowrap}#hijriy .hj-tabs button{flex:none}
#hijriy .hj-hero{border-radius:18px;padding:18px 20px;background:linear-gradient(120deg,color-mix(in srgb,var(--acc) 14%,var(--card)),var(--soft));border:1px solid var(--line);display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px 20px;align-items:center;margin-bottom:14px}
#hijriy .hj-hero .hd{font-size:clamp(26px,5vw,40px);font-weight:700;line-height:1.1;letter-spacing:-.01em;overflow-wrap:anywhere}
#hijriy .hj-hero .gd{font-size:clamp(15px,2.4vw,18px);color:var(--mut);margin-top:4px}
#hijriy .hj-moon{width:74px;height:74px;flex:none}
#hijriy .hj-st{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:10px;margin-bottom:14px}
#hijriy .hj-st .stat b{display:block;font-size:clamp(18px,2.4vw,24px)}#hijriy .hj-st .stat small{display:block;color:var(--mut)}
#hijriy .hj-note{font-size:13.5px;color:var(--mut);background:var(--soft);border-radius:12px;padding:10px 12px;margin:12px 0;border-left:4px solid var(--warn)}
#hijriy .hj-off{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:8px 0}
#hijriy .hj-ev{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}
#hijriy .hj-ev.past{opacity:.55}
#hijriy .hj-ev i.dot{width:12px;height:12px;border-radius:50%;background:var(--k);display:inline-block}
#hijriy .hj-ev small{display:block;color:var(--mut);font-size:13px}
#hijriy .hj-ev .cd{text-align:right;font-weight:700;white-space:nowrap}#hijriy .hj-ev .cd small{font-weight:400}
#hijriy .hj-b{display:inline-block;border-radius:20px;padding:1px 9px;font-size:12px;font-weight:600;background:var(--soft2);color:var(--mut);white-space:nowrap}
#hijriy .hj-b.acc{background:var(--accs);color:var(--acc2)}#hijriy .hj-b.ok{background:color-mix(in srgb,var(--ok) 15%,transparent);color:var(--ok)}
#hijriy .hj-calh{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}
#hijriy .hj-calh h3{margin:0;font-size:18px}#hijriy .hj-calh small{display:block;color:var(--mut);font-weight:400;font-size:13px}
#hijriy .hj-cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
#hijriy .hj-cal .h{font-size:12px;color:var(--mut);text-align:center;padding:2px 0}
#hijriy .hj-cal button{background:var(--soft);color:var(--ink);border-radius:10px;min-height:58px;padding:4px 2px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:0;font-weight:400;white-space:normal;line-height:1.15}
#hijriy .hj-cal button:hover{background:var(--soft2)}
#hijriy .hj-cal button b{font-size:18px;font-weight:700}#hijriy .hj-cal button span{font-size:11px;color:var(--mut)}
#hijriy .hj-cal button.fr{background:color-mix(in srgb,var(--ok) 9%,var(--soft))}
#hijriy .hj-cal button.td{outline:2px solid var(--acc);outline-offset:-2px}
#hijriy .hj-cal button.sel{background:var(--accs)}
#hijriy .hj-cal button .dots{display:flex;gap:2px;margin-top:2px;flex-wrap:wrap;justify-content:center}#hijriy .hj-cal button .dots i{width:6px;height:6px;border-radius:50%;background:var(--k)}
#hijriy .hj-cal .e{min-height:58px}
#hijriy .hj-det{margin-top:12px}
#hijriy .hj-res{background:var(--soft);border-radius:14px;padding:12px 14px;margin-top:10px}
#hijriy .hj-res .big{font-size:clamp(20px,3vw,26px);font-weight:700;line-height:1.2;overflow-wrap:anywhere}
#hijriy .hj-res.err{border:1px solid var(--bad)}
#hijriy .hj-fr{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,120px),1fr));gap:10px;align-items:end}
#hijriy .hj-pe{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}
#hijriy .hj-pe small{display:block;color:var(--mut);font-size:13px}
#hijriy .hj-pe .av{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:color-mix(in srgb,var(--c) 16%,transparent);color:var(--c);font-weight:700;font-size:13px}
#hijriy .hj-ml{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr));gap:10px}
#hijriy .hj-ml div{background:var(--soft);border-radius:12px;padding:10px 12px;font-size:14px}
#hijriy .hj-ml b{display:block}#hijriy .hj-ml small{color:var(--mut)}
#hijriy .hj-bar{height:8px;border-radius:4px;background:var(--soft2);overflow:hidden;margin-top:6px}#hijriy .hj-bar i{display:block;height:100%;background:var(--acc);border-radius:4px}
.hj-fm{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:10px}.hj-fm .hj-w{grid-column:1/-1}
.hj-cols{display:flex;flex-wrap:wrap;gap:6px}.hj-cols label{display:inline-flex}.hj-cols input{position:absolute;opacity:0;width:1px;height:1px}
.hj-cols span{width:32px;height:32px;border-radius:50%;background:var(--c);display:inline-block;border:3px solid var(--card);box-shadow:0 0 0 1px var(--line);cursor:pointer}
.hj-cols input:checked+span{box-shadow:0 0 0 3px var(--ink)}.hj-cols input:focus-visible+span{outline:3px solid var(--acc);outline-offset:2px}
@media(max-width:520px){#hijriy .hj-hero{grid-template-columns:minmax(0,1fr)}#hijriy .hj-moon{display:none}#hijriy .hj-cal{gap:3px}#hijriy .hj-cal button,#hijriy .hj-cal .e{min-height:48px}#hijriy .hj-cal button b{font-size:15px}#hijriy .hj-cal button span{font-size:10px}
 #hijriy .hj-ev,#hijriy .hj-pe{grid-template-columns:auto minmax(0,1fr)}#hijriy .hj-ev .cd,#hijriy .hj-pe .ac{grid-column:2;text-align:left}}
</style>`;

/* oy fazasi belgisi (taxminiy — hijriy kunga qarab) */
function moon(d){const f=((d-1)/29.53)%1;const r=30,cx=37,cy=37;const k=Math.cos(f*2*Math.PI);const rx=Math.abs(k)*r;const waxing=f<.5;
 const lit=`M${cx} ${cy-r} A${r} ${r} 0 0 ${waxing?1:0} ${cx} ${cy+r} A${rx} ${r} 0 0 ${(k>0)==waxing?0:1} ${cx} ${cy-r}Z`;
 return`<svg class="hj-moon" viewBox="0 0 74 74" role="img" aria-label="Oy fazasi (taxminiy): ${d}-kun"><circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--soft2)" stroke="var(--line)"/><path d="${lit}" fill="var(--warn)" opacity=".85"/></svg>`}

function fld(f,v){const id='hj-f-'+f.k;const val=v==null?'':v;let inp;
 if(f.t=='select')inp=`<select id="${id}" name="${f.k}">${f.o.map(([a,b])=>`<option value="${esc(a)}"${String(a)==String(val)?' selected':''}>${esc(b)}</option>`).join('')}</select>`;
 else if(f.t=='area')inp=`<textarea id="${id}" name="${f.k}" placeholder="${esc(f.ph||'')}" style="min-height:64px">${esc(val)}</textarea>`;
 else inp=`<input id="${id}" name="${f.k}" type="${f.t=='num'?'text':f.t||'text'}"${f.t=='num'?' inputmode="numeric"':''} value="${esc(val)}" placeholder="${esc(f.ph||'')}" autocomplete="off">`;
 return`<label class="f${f.w?' hj-w':''}" for="${id}">${esc(f.l)}${inp}</label>`}
function form(title,fields,v,opt){v=v||{};opt=opt||{};const body=`<div class="hj-fm">${fields.map(f=>f.html!=null?f.html:fld(f,v[f.k])).join('')}</div>`;
 const bt=(opt.del?[{label:'O‘chirish',value:'__del',cls:'danger'}]:[]).concat([{label:'Bekor qilish',value:null,cls:'ghost'},{label:opt.ok||'Saqlash',value:m=>{const o={};fields.forEach(f=>{if(!f.k)return;const x=m.querySelector('[name="'+f.k+'"]');if(x)o[f.k]=String(x.value||'').trim()});const c=m.querySelector('input[name="col"]:checked');if(c)o.col=c.value;return o}}]);
 return modal(title,body,bt,{enter:true})}

function init(sec){el=sec;st=load();
 el.innerHTML=CSS+`<div class="head"><div><h2>Hijriy taqvim</h2><p class="sub">Milodiy va hijriy sanalarni aylantirish, ikki taqvimli oy jadvali, muhim sanalar va ularga qolgan kunlar, hijriy yosh va shaxsiy sanalar.</p></div><div class="row tight"><button type="button" class="ghost" data-a="copytoday">Bugungi sanani nusxalash</button></div></div>
 <div class="seg hj-tabs" id="hj-tabs" role="tablist" aria-label="Bo‘limlar"></div><div id="hj-body" role="tabpanel" aria-live="polite"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('input',onInput);el.addEventListener('change',onChange);
 el.addEventListener('keydown',e=>{const b=e.target;if(!b||!b.closest||!b.closest('[role=tablist]'))return;if(e.key!='ArrowRight'&&e.key!='ArrowLeft')return;e.preventDefault();const i=TABS.findIndex(t=>t[0]==st.ui.tab);const n=TABS[(i+(e.key=='ArrowRight'?1:-1)+TABS.length)%TABS.length][0];st.ui.tab=n;save();render();const f=el.querySelector('[data-tab="'+n+'"]');if(f&&f.focus)f.focus()});
 render()}
function render(){if(!el)return;
 $('hj-tabs').innerHTML=TABS.map(([k,l])=>`<button type="button" role="tab" data-tab="${k}" class="${st.ui.tab==k?'on':''}" aria-selected="${st.ui.tab==k}" tabindex="${st.ui.tab==k?0:-1}">${l}</button>`).join('');
 $('hj-body').innerHTML=({bugun:vToday,kal:vCal,conv:vConv,sana:vDates,mening:vMine,info:vInfo}[st.ui.tab]||vToday)()}
const offBox=()=>`<div class="hj-off"><span class="small"><b>Tuzatish:</b> ${OFFT(st.off)}</span><div class="seg" role="group" aria-label="Hijriy sanani tuzatish, kun">${[-2,-1,0,1,2].map(o=>`<button type="button" data-a="off" data-v="${o}" class="${st.off==o?'on':''}" aria-pressed="${st.off==o}" aria-label="${o==0?'Tuzatishsiz':(o>0?'Plyus ':'Minus ')+Math.abs(o)+' kun'}">${o>0?'+'+o:o<0?'−'+(-o):'0'}</button>`).join('')}</div></div>`;
const evRow=(x,tj)=>{const e=x.e,left=x.start-tj;const col=EVCOL[e[0]]||'var(--acc)';
 return`<div class="hj-ev${left<0?' past':''}" style="--k:${col}"><i class="dot"></i><div><b>${esc(e[3])}</b> <span class="hj-b">taxminiy</span><small>${x.eve?'Kechasi: '+esc(fdate(x.eve,true))+' oqshomi → '+esc(fshort(x.date)):esc(fdate(x.date,true))} · ${esc(hf({y:x.Y,m:e[1],d:e[2]}))}</small><small>${esc(e[5])}</small></div><div class="cd">${left<0?'<small>o‘tdi</small>':left==0?'<span class="ok">bugun</span>':num(left)+'<small> kun qoldi</small>'}</div></div>`};

/* ---------- Bugun ---------- */
function vToday(){const T=T0(),tj=dj(T),h=toH(T,st.off),ml=mlen(h.y,h.m),R=ramazon(T,st.off),nh=j2h(tj+1+st.off);const up=upcoming(T,st.off,4);
 const pe=st.ev.map(e=>({e,n:nextPersonal(e,T,st.off)})).filter(x=>x.n&&!x.n.past).sort((a,b)=>a.n.j-b.n.j).slice(0,3);
 return`<div class="hj-hero"><div><div class="muted small">${esc(HK[T.getDay()])}, bugun</div><div class="hd">${esc(hf(h))}</div><div class="gd">${esc(fdate(T))} · ${HM[h.m-1]} oyining ${h.d}-kuni, oyda ${ml} kun${SACRED.includes(h.m)?' · muqaddas oy':''}</div>
 <div class="muted small" style="margin-top:6px">Hijriy kun quyosh botishi bilan almashadi: bugun kechqurundan <b>${esc(hf(nh))}</b> boshlanadi.</div></div>${moon(h.d)}</div>
 ${offBox()}
 <div class="hj-st"><div class="stat hi"><small>${R.inside?'Ramazon':'Ramazongacha'}</small><b>${R.inside?'Ramazonning '+R.day+'-kuni':num(R.left)+' kun'}</b><small>${R.inside?R.left+' kun qoldi (taxminiy)':esc(fdate(R.date,true))+' (taxminiy)'}</small></div>
 <div class="stat"><small>Hijriy yil</small><b>${h.y}</b><small>${leap(h.y)?'kabisa — 355 kun':'oddiy — 354 kun'}</small></div>
 <div class="stat"><small>Oy tugashiga</small><b>${ml-h.d} kun</b><div class="hj-bar" aria-hidden="true"><i style="width:${Math.round(h.d/ml*100)}%"></i></div></div>
 <div class="stat"><small>Yil o‘tdi</small><b>${Math.round((tj+st.off-h2j(h.y,1,1)+1)/(leap(h.y)?355:354)*100)} %</b><small>${tj+st.off-h2j(h.y,1,1)+1}-kun</small></div></div>
 <div class="grid g2"><div><h3>Yaqin muhim sanalar</h3>${up.map(x=>evRow(x,tj)).join('')}<p class="small"><button type="button" class="link" data-tab="sana">Barcha muhim sanalar →</button></p></div>
 <div><h3>Mening sanalarim</h3>${pe.length?pe.map(x=>peRow(x.e,x.n)).join(''):'<div class="empty">Shaxsiy sana yo‘q.</div>'}<p class="small"><button type="button" class="link" data-tab="mening">Barchasi va qo‘shish →</button></p></div></div>
 ${NOTE}`}

/* ---------- Kalendar ---------- */
function vCal(){const u=st.ui,T=T0(),tj=dj(T),mode=u.cal=='g'?'g':'h';const Y=mode=='h'?+u.hy:+u.gy,M=mode=='h'?+u.hm:+u.gm;
 const cells=monthCells(mode,Y,M,st.off,st.wk1);const days=cells.filter(Boolean);const a=days[0],z=days[days.length-1];
 const evMap={};const ys=new Set(days.map(c=>c.h.y));ys.forEach(y=>evYear(y,st.off).forEach(x=>{(evMap[x.j]=evMap[x.j]||[]).push(x);if(x.eve)(evMap[x.j-1]=evMap[x.j-1]||[]).push(Object.assign({night:true},x))}));
 const peMap={};days.forEach(c=>{st.ev.forEach(e=>{const ok=e.rep=='oy'?c.h.d==Math.min(e.d,mlen(c.h.y,c.h.m)):e.m==c.h.m&&c.h.d==Math.min(e.d,mlen(c.h.y,c.h.m))&&(e.rep!='bir'||!e.y||+e.y==c.h.y);if(ok)(peMap[c.j]=peMap[c.j]||[]).push(e)})});
 const title=mode=='h'?`${HM[M-1]} ${Y} h.`:`${cap(OYLAR[M-1])} ${Y}`;
 const sub=mode=='h'?`${fdate(jd(a.j))} – ${fdate(jd(z.j))} · ${days.length} kun`:`${hf(a.h)} – ${hf(z.h)}`;
 const hdr=(st.wk1?[1,2,3,4,5,6,0]:[0,1,2,3,4,5,6]).map(i=>`<div class="h" aria-hidden="true">${HKs[i]}</div>`).join('');
 const sel=+u.sel||tj;
 const cell=c=>{if(!c)return'<div class="e" aria-hidden="true"></div>';const ev=(evMap[c.j]||[]),pe=peMap[c.j]||[];const top=mode=='h'?c.h.d:c.g.d;
  const bot=mode=='h'?(c.g.d==1||c==a?c.g.d+'-'+OYLAR[c.g.m-1].slice(0,3):c.g.d):(c.h.d==1||c==a?c.h.d+' '+HMS[c.h.m-1]:c.h.d);
  const lbl=fdate(jd(c.j),true)+', '+hf(c.h)+(ev.length?', '+ev.map(x=>x.e[3]+(x.night?' (kechasi)':'')).join(', '):'')+(pe.length?', '+pe.map(e=>e.name).join(', '):'');
  return`<button type="button" data-a="sel" data-j="${c.j}" class="${c.j==tj?'td ':''}${c.j==sel?'sel ':''}${c.w==5?'fr':''}" aria-label="${esc(lbl)}"${c.j==tj?' aria-current="date"':''}><b>${top}</b><span>${esc(bot)}</span>${ev.length||pe.length?`<span class="dots">${ev.map(x=>`<i style="--k:${EVCOL[x.k]}"></i>`).join('')}${pe.map(e=>`<i style="--k:${esc(e.col)}"></i>`).join('')}</span>`:''}</button>`};
 const sc=days.find(c=>c.j==sel);let det='';
 if(sc){const ev=evMap[sc.j]||[],pe=peMap[sc.j]||[];det=`<div class="hj-res hj-det"><div class="big">${esc(hf(sc.h))}</div><div>${esc(fdate(jd(sc.j),true))}${sc.j==tj?' · <b>bugun</b>':' · '+esc(leftT(sc.j-tj))}</div>
  ${ev.map(x=>`<div class="small" style="margin-top:6px"><i class="hj-b" style="background:${EVCOL[x.k]};color:#fff">${x.night?'kechasi':'kun'}</i> <b>${esc(x.e[3])}</b> — ${esc(x.e[5])}</div>`).join('')}
  ${pe.map(e=>`<div class="small" style="margin-top:6px"><i class="hj-b" style="background:${esc(e.col)};color:#fff">shaxsiy</i> <b>${esc(e.name)}</b>${e.note?' — '+esc(e.note):''}</div>`).join('')}
  <div class="row tight" style="margin-top:8px"><button type="button" class="ghost sm" data-a="addfor" data-j="${sc.j}">+ Shu kunga shaxsiy sana</button><button type="button" class="ghost sm" data-a="copyj" data-j="${sc.j}">Nusxalash</button></div></div>`}
 return`<div class="hj-calh"><div class="row tight"><button type="button" class="ghost sm" data-a="mprev" aria-label="Oldingi oy">‹</button><h3>${esc(title)}<small>${esc(sub)}</small></h3><button type="button" class="ghost sm" data-a="mnext" aria-label="Keyingi oy">›</button></div>
 <div class="row tight"><button type="button" class="ghost sm" data-a="mtoday">Bugun</button><div class="seg" role="group" aria-label="Asosiy taqvim"><button type="button" data-a="calm" data-v="h" class="${mode=='h'?'on':''}" aria-pressed="${mode=='h'}">Hijriy oy</button><button type="button" data-a="calm" data-v="g" class="${mode=='g'?'on':''}" aria-pressed="${mode=='g'}">Milodiy oy</button></div></div></div>
 <div class="hj-cal" role="group" aria-label="${esc(title)}">${hdr}${cells.map(cell).join('')}</div>
 <p class="muted tiny" style="margin:8px 0 0">Katta raqam — ${mode=='h'?'hijriy':'milodiy'} kun, kichigi — ${mode=='h'?'milodiy':'hijriy'}. Juma kunlari yashilroq. Tugmalar: <kbd>←</kbd> <kbd>→</kbd> oy, <kbd>T</kbd> bugun. Tuzatish: ${OFFT(st.off)}.</p>
 ${det}`}

/* ---------- Aylantirish ---------- */
function vConv(){const c=st.conv;return`${offBox()}<div class="grid g2"><div class="box"><h3 style="margin-top:0">Milodiy → hijriy</h3><label class="f" for="hj-cg">Milodiy sana<input type="date" id="hj-cg" data-f="conv.g" value="${esc(c.g)}"></label><div id="hj-r1">${convG()}</div></div>
 <div class="box"><h3 style="margin-top:0">Hijriy → milodiy</h3><div class="hj-fr"><label class="f" for="hj-chd">Kun<select id="hj-chd" data-f="conv.hd">${Array.from({length:30},(_,i)=>`<option value="${i+1}"${+c.hd==i+1?' selected':''}>${i+1}</option>`).join('')}</select></label>
 <label class="f" for="hj-chm">Oy<select id="hj-chm" data-f="conv.hm">${HM.map((n,i)=>`<option value="${i+1}"${+c.hm==i+1?' selected':''}>${i+1}. ${esc(n)}</option>`).join('')}</select></label>
 <label class="f" for="hj-chy">Yil (h.)<input id="hj-chy" data-f="conv.hy" inputmode="numeric" value="${esc(c.hy)}" autocomplete="off"></label></div><div id="hj-r2">${convH()}</div></div></div>
 <div class="grid g2" style="margin-top:14px"><div class="box"><h3 style="margin-top:0">Hijriy yosh</h3><label class="f" for="hj-ab">Tug‘ilgan sana (milodiy)<input type="date" id="hj-ab" data-f="age.b" value="${esc(st.age.b)}"></label><div id="hj-r3">${ageRes()}</div></div>
 <div class="box"><h3 style="margin-top:0">Ikki sana orasidagi farq</h3><div class="hj-fr"><label class="f" for="hj-da">Boshlanish<input type="date" id="hj-da" data-f="diff.a" value="${esc(st.diff.a)}"></label><label class="f" for="hj-db">Tugash<input type="date" id="hj-db" data-f="diff.b" value="${esc(st.diff.b)}"></label></div><div id="hj-r4">${diffRes()}</div></div></div>
 <div class="box" style="margin-top:14px"><h3 style="margin-top:0">Sanaga qo‘shish</h3><div class="hj-fr"><label class="f" for="hj-ad">Sana<input type="date" id="hj-ad" data-f="add.d" value="${esc(st.add.d)}"></label><label class="f" for="hj-an">Miqdor (manfiy ham bo‘ladi)<input id="hj-an" data-f="add.n" inputmode="numeric" value="${esc(st.add.n)}" autocomplete="off"></label>
 <label class="f" for="hj-au">Birlik<select id="hj-au" data-f="add.u"><option value="d"${st.add.u=='d'?' selected':''}>kun</option><option value="hm"${st.add.u=='hm'?' selected':''}>hijriy oy</option><option value="hy"${st.add.u=='hy'?' selected':''}>hijriy yil</option></select></label></div><div id="hj-r5">${addRes()}</div><p class="muted tiny" style="margin:6px 0 0">Masalan: vafotdan keyingi 40 kun (“qirqi”) yoki hijriy yil to‘lishi.</p></div>
 ${NOTE}`}
function convG(){const c=st.conv;if(!c.g)return'<p class="muted small">Sanani tanlang.</p>';const d=pd(c.g);if(isNaN(d))return'<div class="hj-res err">Sana noto‘g‘ri.</div>';const j=dj(d),h=j2h(j+st.off);
 if(h.y<1)return'<div class="hj-res err">Hijriy taqvim 622-yil 16-iyuldan boshlanadi.</div>';
 return`<div class="hj-res"><div class="big">${esc(hf(h))}</div><div class="small">${esc(HK[d.getDay()])} · ${HM[h.m-1]} oyida ${mlen(h.y,h.m)} kun · ${h.y}-yil ${leap(h.y)?'kabisa (355 kun)':'oddiy (354 kun)'}</div><div class="small muted">${esc(leftT(j-dj(T0())))}</div><div class="row tight" style="margin-top:8px"><button type="button" class="ghost sm" data-a="copyj" data-j="${j}">Nusxalash</button><button type="button" class="ghost sm" data-a="gocal" data-j="${j}">Kalendarda ko‘rish</button></div></div>`}
function convH(){const c=st.conv;const y=parseInt(c.hy,10),m=+c.hm,d=+c.hd;if(!(y>=1&&y<=3000))return'<div class="hj-res err">Hijriy yilni kiriting (masalan, 1446).</div>';
 const L=mlen(y,m);if(d>L)return`<div class="hj-res err">${y}-yilda ${HM[m-1]} oyi jadval bo‘yicha ${L} kun. ${d}-kun yo‘q — rasmiy e’longa qarab 30-kun bo‘lishi mumkin.</div>`;
 const j=hJ(y,m,d,st.off),g=jd(j);return`<div class="hj-res"><div class="big">${esc(fdate(g))}</div><div class="small">${esc(HK[g.getDay()])} · ${esc(leftT(j-dj(T0())))}</div><div class="row tight" style="margin-top:8px"><button type="button" class="ghost sm" data-a="copyj" data-j="${j}">Nusxalash</button><button type="button" class="ghost sm" data-a="gocal" data-j="${j}">Kalendarda ko‘rish</button></div></div>`}
function ageRes(){const b=st.age.b;if(!b)return'<p class="muted small">Sanani tanlang.</p>';const B=pd(b),T=T0();if(isNaN(B)||B>T)return'<div class="hj-res err">Tug‘ilgan sana bugundan oldin bo‘lishi kerak.</div>';
 const A=ageH(B,T,st.off);return`<div class="hj-res"><div class="big">${A.h.y} hijriy yosh</div><div class="small">${esc(ymdT(A.h))} (hijriy) · milodiy: ${esc(ymdT(A.g))}</div><div class="small">Tug‘ilgan kun hijriy: <b>${esc(hf(A.hb))}</b> · yashalgan kunlar: ${num(A.days)}</div><div class="small">Keyingi hijriy tug‘ilgan kun (${A.nextAge} yosh): <b>${esc(fdate(A.next,true))}</b> — ${esc(leftT(A.nextLeft))}</div><div class="muted tiny" style="margin-top:4px">Hijriy yil milodiydan taxminan 11 kun qisqa, shuning uchun hijriy yosh biroz kattaroq chiqadi.</div></div>`}
function diffRes(){const a=st.diff.a,b=st.diff.b;if(!a||!b)return'<p class="muted small">Ikkala sanani tanlang.</p>';let A=pd(a),B=pd(b);if(isNaN(A)||isNaN(B))return'<div class="hj-res err">Sana noto‘g‘ri.</div>';let sg='';if(B<A){[A,B]=[B,A];sg='(teskari tartibda) '}
 const n=dj(B)-dj(A);const hd=hDiff(toH(A,st.off),toH(B,st.off)),gd=gDiff(A,B);
 return`<div class="hj-res"><div class="big">${num(n)} kun</div><div class="small">${sg}${num(Math.floor(n/7))} hafta ${n%7} kun</div><div class="small">Milodiy: ${esc(ymdT(gd))}</div><div class="small">Hijriy: ${esc(ymdT(hd))} · ${esc(hf(toH(A,st.off),1))} → ${esc(hf(toH(B,st.off),1))}</div></div>`}
function addRes(){const a=st.add;if(!a.d)return'<p class="muted small">Sanani tanlang.</p>';const D=pd(a.d),n=parseInt(String(a.n).replace(/\s|−/g,m=>m=='−'?'-':''),10);if(isNaN(D)||isNaN(n))return'<div class="hj-res err">Sana va butun son kiriting.</div>';
 let j;if(a.u=='d')j=dj(D)+n;else{const h=toH(D,st.off);let y=h.y,m=h.m;if(a.u=='hy')y+=n;else{const t=(y*12+(m-1))+n;y=fl(t/12);m=t-y*12+1}if(y<1)return'<div class="hj-res err">Juda katta qiymat.</div>';j=hJ(y,m,Math.min(h.d,mlen(y,m)),st.off)}
 const g=jd(j),h=j2h(j+st.off);return`<div class="hj-res"><div class="big">${esc(fdate(g,true))}</div><div class="small">${esc(hf(h))} · ${esc(leftT(j-dj(T0())))}</div></div>`}

/* ---------- Muhim sanalar ---------- */
function vDates(){const T=T0(),tj=dj(T),ht=toH(T,st.off);const Y=+st.ui.ey||ht.y;const L=evYear(Y,st.off).sort((a,b)=>a.start-b.start);
 const nx=upcoming(T,st.off,1)[0];
 return`<div class="row between" style="margin-bottom:8px"><div class="row tight"><button type="button" class="ghost sm" data-a="eyp" aria-label="Oldingi hijriy yil">‹</button><h3 style="margin:0">${Y} h. yil <span class="muted small">(${jd(hJ(Y,1,1,st.off)).getFullYear()}–${jd(hJ(Y,12,mlen(Y,12),st.off)).getFullYear()})</span></h3><button type="button" class="ghost sm" data-a="eyn" aria-label="Keyingi hijriy yil">›</button></div><div class="row tight"><button type="button" class="ghost sm" data-a="eyc">Joriy yil</button><button type="button" class="ghost sm" data-a="copyev">Ro‘yxatni nusxalash</button></div></div>
 ${nx?`<div class="stat hi" style="margin-bottom:10px"><small>Eng yaqin</small><b style="display:block;font-size:20px">${esc(nx.e[3])} — ${nx.left==0?'bugun':num(nx.left)+' kun qoldi'}</b><small>${esc(fdate(nx.eve||nx.date,true))}${nx.eve?' oqshomi':''} (taxminiy)</small></div>`:''}
 ${offBox()}
 ${L.map(x=>evRow(x,tj)).join('')}
 <p class="muted small">Ramazon ${mlen(Y,9)} kun (jadval bo‘yicha). Ro‘za va hayit kunlari O‘zbekiston musulmonlari idorasi e’loniga ko‘ra belgilanadi.</p>${NOTE}`}
function evText(){const T=T0(),tj=dj(T),Y=+st.ui.ey||toH(T,st.off).y;return`Muhim sanalar — ${Y} h. yil (taxminiy, ±1 kun)\n`+evYear(Y,st.off).sort((a,b)=>a.start-b.start).map(x=>`${x.e[3]}: ${fdate(x.eve||x.date,true)}${x.eve?' oqshomi':''}${x.start>=tj?' — '+leftT(x.start-tj):''}`).join('\n')}

/* ---------- Mening sanalarim ---------- */
function peRow(e,n){const T=T0();const nd=n?jd(n.j):null;
 return`<div class="hj-pe"><span class="av" style="--c:${esc(e.col)}" aria-hidden="true">${e.d}</span><div><b>${esc(e.name)}</b> <span class="hj-b">${REP[e.rep]||''}</span><small>${e.d} ${esc(HM[e.m-1])}${e.rep=='bir'&&e.y?' '+e.y+' h.':''}${e.rep=='yil'&&e.y?' · '+e.y+' h. yildan':''}${e.note?' · '+esc(e.note):''}</small>${n&&nd?`<small>${n.past?'O‘tgan':'Keyingisi'}: ${esc(fdate(nd,true))} · ${esc(hf(n.h))}${n.n>0?' · '+n.n+'-yil':''}</small>`:''}</div>
 <div class="ac row tight">${n?`<span class="hj-b ${n.left==0?'ok':n.left>0&&n.left<=7?'acc':''}">${esc(leftT(n.left))}</span>`:''}<button type="button" class="ghost sm" data-a="edit" data-id="${e.id}" aria-label="${esc(e.name)} — tahrirlash">Tahrir</button></div></div>`}
function vMine(){const T=T0();const L=st.ev.map(e=>({e,n:nextPersonal(e,T,st.off)})).sort((a,b)=>(a.n?(a.n.past?1e9:0)+a.n.j:2e9)-(b.n?(b.n.past?1e9:0)+b.n.j:2e9));
 return`<div class="row between" style="margin-bottom:6px"><p class="muted small" style="margin:0">Hijriy sanasi bo‘yicha har yili (yoki har oy) takrorlanadigan sanalar: xotira kunlari, oilaviy sanalar, nafl ro‘za kunlari.</p><div class="row tight"><button type="button" data-a="add">+ Sana qo‘shish</button><button type="button" class="ghost" data-a="addg">Milodiy sanadan</button></div></div>
 ${L.length?L.map(x=>peRow(x.e,x.n)).join(''):'<div class="empty">Hali sana qo‘shilmagan.</div>'}${NOTE}`}
async function editEv(e,pre){const isNew=!e;const h=toH(T0(),st.off);const v=e?Object.assign({},e):Object.assign({name:'',m:h.m,d:h.d,y:'',rep:'yil',col:PAL[st.ev.length%PAL.length],note:''},pre||{});
 const cols=`<div class="hj-w"><span class="muted small">Rangi</span><div class="hj-cols" role="radiogroup" aria-label="Rang">${PAL.map((c,i)=>`<label title="${i+1}-rang"><input type="radio" name="col" value="${c}"${c==v.col?' checked':''} aria-label="${i+1}-rang"><span style="--c:${c}"></span></label>`).join('')}</div></div>`;
 const r=await form(isNew?'Yangi shaxsiy sana':'Sanani tahrirlash',[{k:'name',l:'Nomi',ph:'Masalan, bobomning xotira kuni',w:1},{k:'d',l:'Kun',t:'select',o:Array.from({length:30},(_,i)=>[i+1,String(i+1)])},{k:'m',l:'Hijriy oy',t:'select',o:HM.map((n,i)=>[i+1,n])},{k:'y',l:'Hijriy yil (ixtiyoriy)',t:'num',ph:String(h.y)},{k:'rep',l:'Takrorlanishi',t:'select',o:Object.entries(REP)},{html:cols},{k:'note',l:'Izoh',t:'area',w:1},
  {html:`<p class="muted tiny hj-w" style="margin:0">Oy 29 kun bo‘lgan yillarda 30-kun oyning oxirgi kuniga ko‘chiriladi. “Har hijriy oy” tanlansa, faqat kun hisobga olinadi.</p>`}],v,{del:!isNew});
 if(!r)return;const sn=snap();if(r=='__del'){st.ev=st.ev.filter(x=>x!==e);save();render();undoT('Sana o‘chirildi',sn);return}
 const y=parseInt(r.y,10);if(r.rep=='bir'&&!(y>0)){toast('Bir martalik sana uchun hijriy yilni kiriting');return}
 const o={name:r.name||'Nomsiz sana',m:+r.m,d:+r.d,y:y>0?y:'',rep:r.rep,col:r.col||v.col,note:r.note||''};
 if(isNew)st.ev.push(Object.assign({id:uid()},o));else Object.assign(e,o);save();render();undoT(isNew?'Qo‘shildi: '+o.name:'Saqlandi',sn)}
async function addFromG(){const r=await form('Milodiy sanadan qo‘shish',[{k:'name',l:'Nomi',ph:'Masalan, tug‘ilgan kun (hijriy)',w:1},{k:'g',l:'Milodiy sana',t:'date'},{k:'rep',l:'Takrorlanishi',t:'select',o:Object.entries(REP)}],{g:ds(T0()),rep:'yil'},{ok:'Davom etish'});
 if(!r||!r.g)return;const d=pd(r.g);if(isNaN(d)){toast('Sana noto‘g‘ri');return}const h=toH(d,st.off);toast(fdate(d)+' = '+hf(h));editEv(null,{name:r.name,m:h.m,d:h.d,y:h.y,rep:r.rep})}

/* ---------- Ma’lumot ---------- */
function vInfo(){const T=T0(),ht=toH(T,st.off),Y=+st.ui.ty||ht.y;
 const rows=HM.map((n,i)=>{const m=i+1,j=hJ(Y,m,1,st.off);return`<tr${Y==ht.y&&m==ht.m?' class="sel"':''}><td>${m}. ${esc(n)}${SACRED.includes(m)?' <span class="hj-b acc">muqaddas</span>':''}</td><td>${esc(fdate(jd(j),true))}</td><td class="n">${mlen(Y,m)}</td></tr>`}).join('');
 return`<div class="row tight" style="margin-bottom:8px"><button type="button" class="ghost sm" data-a="typ" aria-label="Oldingi yil">‹</button><h3 style="margin:0">${Y} h. yil jadvali</h3><button type="button" class="ghost sm" data-a="tyn" aria-label="Keyingi yil">›</button><span class="hj-b">${leap(Y)?'kabisa — 355 kun':'oddiy — 354 kun'}</span></div>
 <div class="scroll"><table><tr><th>Oy</th><th>Boshlanishi (taxminiy)</th><th class="n">Kun</th></tr>${rows}</table></div>
 <h3>Oylar haqida</h3><div class="hj-ml">${HM.map((n,i)=>`<div><b>${i+1}. ${esc(n)}</b><small>${esc(HMD[i])}</small></div>`).join('')}</div>
 <h3>Hisob qanday ishlaydi</h3><ul class="small"><li>Hijriy taqvim oy (qamariy) taqvimi: oy 29 yoki 30 kun, yil 354 yoki 355 kun — milodiy yildan taxminan 11 kun qisqa. Shu sababli Ramazon har yili ~11 kun oldinga suriladi.</li>
 <li>Ilova <b>jadvalli (arifmetik) hijriy taqvim</b>dan foydalanadi: toq oylar 30, juft oylar 29 kun, 30 yillik siklda 11 ta kabisa yili (Zulhijja 30 kun).</li>
 <li>Haqiqiy oy boshi yangi oy (hilol) ko‘rinishi va rasmiy e’lon bilan belgilanadi, shuning uchun farq odatda <b>±1 kun</b>, ba’zan 2 kun bo‘ladi. “Tuzatish” tugmalari bilan rasmiy sanaga moslang.</li>
 <li>Hijriy kun quyosh botishi bilan boshlanadi: “kechasi” deb belgilangan sanalar oldingi milodiy kun oqshomida boshlanadi.</li>
 <li>Hisoblash faqat qurilmada bajariladi, internet kerak emas.</li></ul>
 <h3>Sozlamalar</h3>${offBox()}<label class="ck"><input type="checkbox" data-f="wk1" ${st.wk1?'checked':''}> Hafta dushanbadan boshlansin</label>
 ${NOTE}`}

/* ---------- hodisalar ---------- */
function setUi(k,v){st.ui[k]=v;save();render()}
function goJ(j){const g=j2g(j),h=j2h(j+st.off);Object.assign(st.ui,{tab:'kal',sel:j,hy:h.y,hm:h.m,gy:g.y,gm:g.m});save();render()}
function shiftM(n){const u=st.ui;if(u.cal=='g'){let t=u.gy*12+(u.gm-1)+n;u.gy=fl(t/12);u.gm=t-u.gy*12+1}else{let t=u.hy*12+(u.hm-1)+n;u.hy=fl(t/12);u.hm=t-u.hy*12+1}u.sel='';save();render()}
const todayText=()=>{const T=T0(),h=toH(T,st.off);return fdate(T,true)+' — '+hf(h)+' (taxminiy)'};
function onClick(e){const b=e.target.closest('[data-a],[data-tab]');if(!b)return;
 if(b.dataset.tab&&!b.dataset.a){setUi('tab',b.dataset.tab);return}
 const a=b.dataset.a,j=+b.dataset.j;const sn=snap();
 switch(a){
 case 'off':{const o=+b.dataset.v;if(o==st.off)return;st.off=o;save();render();undoT('Tuzatish: '+OFFT(o),sn);break}
 case 'sel':setUi('sel',j);break;
 case 'mprev':shiftM(-1);break;case 'mnext':shiftM(1);break;
 case 'mtoday':{const T=T0(),h=toH(T,st.off);Object.assign(st.ui,{hy:h.y,hm:h.m,gy:T.getFullYear(),gm:T.getMonth()+1,sel:''});save();render();break}
 case 'calm':{const v=b.dataset.v;const u=st.ui;if(v==u.cal)return;const ref=u.sel?+u.sel:(u.cal=='g'?g2j(u.gy,u.gm,15):hJ(u.hy,u.hm,15,st.off));const g=j2g(ref),h=j2h(ref+st.off);Object.assign(u,{cal:v,gy:g.y,gm:g.m,hy:h.y,hm:h.m});save();render();break}
 case 'gocal':goJ(j);break;
 case 'copyj':copy(fdate(jd(j),true)+' — '+hf(j2h(j+st.off))+' (taxminiy)');break;
 case 'copytoday':copy(todayText());break;
 case 'addfor':{const h=j2h(j+st.off);editEv(null,{m:h.m,d:h.d,y:h.y});break}
 case 'eyp':setUi('ey',(+st.ui.ey||toH(T0(),st.off).y)-1);break;case 'eyn':setUi('ey',(+st.ui.ey||toH(T0(),st.off).y)+1);break;case 'eyc':setUi('ey',toH(T0(),st.off).y);break;
 case 'typ':setUi('ty',(+st.ui.ty||toH(T0(),st.off).y)-1);break;case 'tyn':setUi('ty',(+st.ui.ty||toH(T0(),st.off).y)+1);break;
 case 'copyev':copy(evText());break;
 case 'add':editEv(null);break;case 'addg':addFromG();break;
 case 'edit':{const x=st.ev.find(v=>v.id==b.dataset.id);if(x)editEv(x);break}
 }}
const RES={conv:()=>{const a=$('hj-r1'),b=$('hj-r2');if(a)a.innerHTML=convG();if(b)b.innerHTML=convH()},age:()=>{const r=$('hj-r3');if(r)r.innerHTML=ageRes()},diff:()=>{const r=$('hj-r4');if(r)r.innerHTML=diffRes()},add:()=>{const r=$('hj-r5');if(r)r.innerHTML=addRes()}};
function onInput(e){const t=e.target,f=t.dataset&&t.dataset.f;if(!f||f.indexOf('.')<0)return;const[g,k]=f.split('.');st[g][k]=t.value;save();(RES[g]||render)()}
function onChange(e){const t=e.target,f=t.dataset&&t.dataset.f;if(!f)return;if(f=='wk1'){st.wk1=!!t.checked;save();render();return}if(f.indexOf('.')>0){const[g,k]=f.split('.');st[g][k]=t.value;save();(RES[g]||render)()}}
function onKey(e){if(!vis||!el||el.hidden||st.ui.tab!='kal'||document.querySelector('.modal,.pal'))return;const tg=e.target||{},tag=String(tg.tagName||'').toUpperCase();if(/^(INPUT|TEXTAREA|SELECT)$/.test(tag)||tg.isContentEditable||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key=='ArrowLeft'||e.key=='ArrowRight'){if(tg.closest&&tg.closest('[role=tablist]'))return;e.preventDefault();shiftM(e.key=='ArrowRight'?1:-1)}else if((e.key||'').toLowerCase()=='t'){e.preventDefault();const x=el.querySelector('[data-a="mtoday"]');if(x)x.click()}}

FI.app(K,{
 init,
 onShow(){vis=true;if(!el)return;st=load();render();document.addEventListener('keydown',onKey)},
 onHide(){vis=false;document.removeEventListener('keydown',onKey)},
 summary(){const s=load(),T=T0(),h=toH(T,s.off),R=ramazon(T,s.off);return{value:hf(h,0).replace(' h.',''),label:(R.inside?'Ramazonning '+R.day+'-kuni':'Ramazongacha '+R.left+' kun')+' · taxminiy'}},
 _t:{g2j,j2g,h2j,j2h,leap,mlen,dj,jd,wday,toH,toG,hJ,hf,evIn,evYear,nextEv,upcoming,ramazon,hDiff,gDiff,ageH,nextPersonal,monthCells,HM,EV,seed,fix}
});
})();
