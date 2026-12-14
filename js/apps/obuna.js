/* ====== Obunalar va takroriy to‘lovlar ====== */
(function(){'use strict';
const {S,$,esc,ds,pd,addD,addM,dayDiff,num,som,pnum,uid,fdate,fshort,OYLAR,HKs,PAL,cap,toast,modal,confirmBox,copy}=FI;
const K='obuna';
const CATS=[['aloqa','Mobil aloqa','#1d6fb8'],['internet','Internet','#0f8a8a'],['tv','TV va IPTV','#8e44ad'],['musiqa','Musiqa','#d63384'],['kino','Kino va video','#c62828'],['bulut','Bulut va dasturlar','#4f46e5'],['sport','Sport zal','#1f8a4c'],['kurs','Kurs va ta’lim','#b7791f'],['sugurta','Sug‘urta','#2b9348'],['oyin','O‘yinlar','#ff4f00'],['yangilik','Yangiliklar va jurnallar','#6b7280'],['uy','Uy va kommunal','#0b7285'],['boshqa','Boshqa','#868e96']];
const catOf=k=>CATS.find(c=>c[0]==k)||CATS[CATS.length-1];
const PER=[['w','Haftalik'],['m','Oylik'],['q','Choraklik (3 oy)'],['h','Yarim yillik (6 oy)'],['y','Yillik'],['c','Har N kunda']];
const perName=s=>s.per=='c'?'Har '+(s.n|0)+' kunda':(PER.find(p=>p[0]==s.per)||PER[1])[1];
const perShort=s=>({w:'haftasiga',m:'oyiga',q:'3 oyda',h:'6 oyda',y:'yiliga'})[s.per]||((s.n|0)+' kunda');
const CURS=[['UZS','so‘m'],['USD','AQSH dollari ($)'],['EUR','yevro (€)']];
const STAT={on:['Faol','ok'],pause:['To‘xtatilgan','warn'],off:['Bekor qilingan','bad']};
const PAYS=['Uzcard','Humo','Visa','Mastercard','Click','Payme','Naqd pul','Bank hisobi','Telefon balansi'];
const NAMES=['Mobil aloqa','Uy interneti','Musiqa servisi','Kino servisi','Bulut xotira','Sport zal','Ingliz tili kursi','IPTV','Ofis dasturlari','Avtomobil sug‘urtasi','Yangiliklar ilovasi','Onlayn o‘yin obunasi','Domen va xosting','Uy telefoni','Antivirus'];
const DAYMS=864e5;

/* ---------- sof funksiyalar ---------- */
const T0=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())};
const fmtC=(a,c)=>c=='USD'?num(a,2)+' $':c=='EUR'?num(a,2)+' €':som(a);
function toUZS(a,c,rates){a=+a||0;if(!c||c=='UZS')return a;const r=+(rates||{})[c];return r>0?a*r:0}
/* k-chi to‘lov sanasi (0 — birinchi). Oylik davrlar doim boshlang‘ich kunga tayanadi: 31 → 28/29/30/31 */
function nth(s,k){const a=pd(s.start);switch(s.per){case 'w':return addD(a,7*k);case 'm':return addM(a,k);case 'q':return addM(a,3*k);case 'h':return addM(a,6*k);case 'y':return addM(a,12*k);default:return addD(a,Math.max(1,s.n|0)*k)}}
const stepM=s=>({m:1,q:3,h:6,y:12})[s.per]||0;
const stepD=s=>s.per=='w'?7:Math.max(1,s.n|0);
/* T sanasidan boshlab (T kiradi) birinchi to‘lov raqami */
function firstK(s,T){const a=pd(s.start);if(T<=a)return 0;let k;const m=stepM(s);
 if(m)k=Math.floor(((T.getFullYear()-a.getFullYear())*12+T.getMonth()-a.getMonth())/m)-1;else k=Math.floor(dayDiff(a,T)/stepD(s))-1;
 k=Math.max(0,k);let g=0;while(nth(s,k)<T&&g++<400)k++;return k}
/* sana obuna “tirik” bo‘lgan davrga kiradimi: sinovdan keyin, to‘xtatish/bekor qilishdan oldin */
function alive(s,d){const x=ds(d);if(s.trial&&x<s.trial)return false;if(s.status=='off'&&s.offD&&x>s.offD)return false;if(s.status=='pause'&&s.pauseD&&x>=s.pauseD)return false;return true}
/* [from, to] oralig‘idagi to‘lovlar */
function charges(s,from,to){const out=[];if(!s||!s.start||!(+s.price>=0))return out;let k=firstK(s,from),g=0;while(g++<2000){const d=nth(s,k);if(d>to)break;if(alive(s,d))out.push(d);k++}return out}
/* keyingi to‘lov (bugun ham kiradi) — avtomatik oldinga suriladi */
function nextCharge(s,T){if(s.status!='on')return null;T=T||T0();const L=charges(s,T,addD(T,3700));return L.length?L[0]:null}
/* sana bo‘yicha narx (narx tarixi) */
function priceAt(s,d){const h=(s.hist||[]).slice().sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);const x=typeof d=='string'?d:ds(d);let r=null;h.forEach(e=>{if(e.d<=x)r=e});if(!r)r=h[0];return r?{p:+r.p,cur:r.cur||s.cur}:{p:+s.price||0,cur:s.cur}}
/* oyga keltirish koeffitsienti */
function perMonth(s){switch(s.per){case 'w':return 365/12/7;case 'm':return 1;case 'q':return 1/3;case 'h':return 1/6;case 'y':return 1/12;default:return 365/12/Math.max(1,s.n|0)}}
const monthlyUZS=(s,rates)=>toUZS(s.price,s.cur,rates)*perMonth(s);
function totals(subs,rates){let m=0,n=0;subs.forEach(s=>{if(s.status=='on'){m+=monthlyUZS(s,rates);n++}});return{m,y:m*12,d:m*12/365,n}}
function byCat(subs,rates){const o={};subs.filter(s=>s.status=='on').forEach(s=>{o[s.cat]=(o[s.cat]||0)+monthlyUZS(s,rates)});return Object.entries(o).map(([k,v])=>({k,v})).sort((a,b)=>b.v-a.v)}
function byPay(subs,rates){const o={};subs.filter(s=>s.status=='on').forEach(s=>{const k=s.pay||'Ko‘rsatilmagan';o[k]=(o[k]||0)+monthlyUZS(s,rates)});return Object.entries(o).map(([k,v])=>({k,v})).sort((a,b)=>b.v-a.v)}
function ranking(subs,rates){return subs.filter(s=>s.status=='on').map(s=>({s,m:monthlyUZS(s,rates)})).sort((a,b)=>b.m-a.m)}
/* yaqin to‘lovlar */
function upcoming(subs,T,days,rates){const out=[];const to=addD(T,days);subs.forEach(s=>{if(s.status!='on')return;charges(s,T,to).forEach(d=>{const p=priceAt(s,d);out.push({s,d,left:dayDiff(T,d),p:p.p,cur:p.cur,uzs:toUZS(p.p,p.cur,rates)})})});return out.sort((a,b)=>a.d-b.d||b.uzs-a.uzs)}
/* oy bo‘yicha to‘lovlar (kalendar va prognoz) */
function monthCharges(subs,y,m,rates){const from=new Date(y,m,1),to=new Date(y,m+1,0);const out=[];subs.forEach(s=>charges(s,from,to).forEach(d=>{const p=priceAt(s,d);out.push({s,d,p:p.p,cur:p.cur,uzs:toUZS(p.p,p.cur,rates)})}));return out.sort((a,b)=>a.d-b.d)}
/* boshlangandan beri to‘langan jami */
function spent(s,T,rates){const to=s.status=='off'&&s.offD&&pd(s.offD)<T?pd(s.offD):T;let sum=0,n=0;charges(s,pd(s.start),to).forEach(d=>{const p=priceAt(s,d);sum+=toUZS(p.p,p.cur,rates);n++});return{sum,n}}
/* bekor qilish tejami */
function savings(subs,ids,rates,years){let m=0;subs.forEach(s=>{if(ids.includes(s.id)&&s.status=='on')m+=monthlyUZS(s,rates)});return{m,y:m*12,n:m*12*(years||1)}}
/* bekor qilingandan beri tejalgan */
function savedSince(s,T,rates){if(s.status!='off'||!s.offD)return 0;const days=Math.max(0,dayDiff(pd(s.offD),T));return monthlyUZS(s,rates)*days/(365/12)}
/* sinov muddati */
function trialInfo(s,T){if(!s.trial||s.status=='off')return null;const left=dayDiff(T,pd(s.trial));if(left<0)return null;return{left,d:pd(s.trial),warn:left<=(+s.remind>0?Math.max(3,+s.remind):3)}}
/* narx o‘zgarishlari */
function priceChanges(s){const h=(s.hist||[]).slice().sort((a,b)=>a.d<b.d?-1:1);return h.map((e,i)=>{const pr=h[i-1];const ch=pr&&pr.cur==e.cur&&+pr.p>0?(e.p-pr.p)/pr.p*100:null;return{d:e.d,p:+e.p,cur:e.cur,ch}})}
const leftT=n=>n==0?'bugun':n==1?'ertaga':n<0?(-n)+' kun oldin':n+' kundan keyin';
function remindText(x,T){const s=x.s;const d=x.d;const left=dayDiff(T,d);
 return 'Eslatma: “'+s.name+'” obunasi uchun '+leftT(left)+' ('+fdate(d)+') '+fmtC(x.p,x.cur)+' yechiladi'+(s.pay?'. To‘lov usuli: '+s.pay:'')+'. Hisobda yetarli mablag‘ borligini tekshiring.'}
function digest(list,T,days){if(!list.length)return 'Keyingi '+days+' kunda obuna to‘lovlari yo‘q.';let sum=0;list.forEach(x=>sum+=x.uzs);
 return 'Keyingi '+days+' kundagi obuna to‘lovlari ('+fdate(T)+' holatiga):\n'+list.map(x=>'• '+fshort(x.d)+' — '+x.s.name+': '+fmtC(x.p,x.cur)+(x.cur!='UZS'?' (≈ '+som(x.uzs)+')':'')+(x.s.pay?' · '+x.s.pay:'')).join('\n')+'\nJami: ≈ '+som(sum)}

/* ---------- ma’lumot ---------- */
function base(){return{v:1,subs:[],rates:{USD:12700,EUR:13300},ui:{tab:'yaqin',hz:30,q:'',cat:'',stt:'',sort:'next',sid:'',cal:'',cd:'',sel:[],yrs:1}}}
function seed(){const s=base(),T=T0();const day=(mo,d)=>{const x=addM(new Date(T.getFullYear(),T.getMonth(),1),mo);x.setDate(Math.min(d,new Date(x.getFullYear(),x.getMonth()+1,0).getDate()));return ds(x)};
 let m31=-13;while(new Date(addM(T,m31).getFullYear(),addM(T,m31).getMonth()+1,0).getDate()<31)m31--;const d31=(()=>{const x=addM(new Date(T.getFullYear(),T.getMonth(),1),m31);x.setDate(31);return ds(x)})();
 const A=(o,hist)=>{const x=Object.assign({id:uid(),status:'on',remind:2,note:'',pay:'',trial:'',offD:'',pauseD:'',n:30,col:catOf(o.cat)[2]},o);x.hist=hist||[{d:x.start,p:x.price,cur:x.cur}];s.subs.push(x)};
 A({name:'Mobil aloqa',cat:'aloqa',price:65000,cur:'UZS',per:'m',start:day(-20,5),pay:'Uzcard',note:'Oylik tarif, 30 GB internet'},[{d:day(-20,5),p:55000,cur:'UZS'},{d:day(-6,5),p:65000,cur:'UZS'}]);
 A({name:'Uy interneti',cat:'internet',price:150000,cur:'UZS',per:'m',start:d31,pay:'Humo',note:'100 Mbit/s, oy oxirida yechiladi'},[{d:d31,p:120000,cur:'UZS'},{d:day(-3,1),p:150000,cur:'UZS'}]);
 A({name:'Musiqa servisi',cat:'musiqa',price:4.99,cur:'USD',per:'m',start:day(-14,12),pay:'Visa'});
 const tr=ds(addD(T,4));A({name:'Kino servisi',cat:'kino',price:9.99,cur:'USD',per:'m',start:tr,trial:tr,pay:'Visa',remind:3,note:'Bepul sinov davri'});
 A({name:'Bulut xotira',cat:'bulut',price:29.99,cur:'USD',per:'y',start:day(-23,18),pay:'Mastercard',note:'200 GB'},[{d:day(-23,18),p:24.99,cur:'USD'},{d:day(-11,18),p:29.99,cur:'USD'}]);
 A({name:'Sport zal',cat:'sport',price:350000,cur:'UZS',per:'m',start:day(-5,1),pay:'Naqd pul',remind:1});
 A({name:'Ingliz tili kursi',cat:'kurs',price:600000,cur:'UZS',per:'m',start:day(-2,10),pay:'Click'});
 A({name:'Avtomobil sug‘urtasi',cat:'sugurta',price:160000,cur:'UZS',per:'y',start:day(-9,22),pay:'Payme',remind:7});
 A({name:'Ofis dasturlari',cat:'bulut',price:69.99,cur:'EUR',per:'y',start:day(-4,3),pay:'Visa'});
 A({name:'Yangiliklar ilovasi',cat:'yangilik',price:15000,cur:'UZS',per:'w',start:day(-3,7),pay:'Telefon balansi',status:'pause',pauseD:ds(addD(T,-20))});
 A({name:'IPTV',cat:'tv',price:30000,cur:'UZS',per:'m',start:day(-15,15),pay:'Uzcard',status:'off',offD:day(-2,15),note:'Uy interneti bilan bir xil kanallar bor edi'});
 return s}
function fix(s){const b=base();if(!s||typeof s!='object')return b;if(!Array.isArray(s.subs))s.subs=[];
 s.subs=s.subs.filter(x=>x&&typeof x=='object').map(x=>{x.id=x.id||uid();x.name=String(x.name||'Obuna');x.price=+x.price>=0?+x.price:0;if(!['UZS','USD','EUR'].includes(x.cur))x.cur='UZS';if(!PER.some(p=>p[0]==x.per))x.per='m';x.n=Math.max(1,+x.n||30);
  if(!x.start)x.start=ds(T0());if(!STAT[x.status])x.status='on';if(!Array.isArray(x.hist)||!x.hist.length)x.hist=[{d:x.start,p:x.price,cur:x.cur}];x.cat=CATS.some(c=>c[0]==x.cat)?x.cat:'boshqa';x.col=x.col||catOf(x.cat)[2];return x});
 s.rates=Object.assign({},b.rates,s.rates||{});s.ui=Object.assign(b.ui,s.ui||{});if(!Array.isArray(s.ui.sel))s.ui.sel=[];return s}
function load(){const s=S.get(K,null);if(s&&s.v==1)return fix(s);const n=seed();S.set(K,n);return n}

/* ---------- ilova ---------- */
let st,el,keyOn=false;
const save=()=>S.set(K,st);
const snap=()=>JSON.stringify(st);
const restore=s=>{st=fix(JSON.parse(s));save();render()};
const undoT=(m,sn)=>toast(m,{undo:()=>restore(sn)});
const sub=id=>st.subs.find(x=>x.id==id);
const TABS=[['yaqin','Yaqin to‘lovlar'],['royxat','Obunalar'],['kalendar','Kalendar'],['tahlil','Tahlil'],['tejash','Tejash'],['bekor','Bekor qilinganlar']];

const CSS=`<style>
#obuna .ob-tabs{margin-bottom:14px;overflow-x:auto;max-width:100%;flex-wrap:nowrap}#obuna .ob-tabs button{flex:none}
#obuna .ob-st{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:10px;margin-bottom:14px}
#obuna .ob-st .stat b{font-size:clamp(17px,2vw,22px)}
#obuna .ob-av{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;flex:none;font-weight:700;font-size:16px;color:var(--c);background:color-mix(in srgb,var(--c) 16%,transparent)}
#obuna .ob-av.lg{width:56px;height:56px;border-radius:16px;font-size:22px}
#obuna .ob-r{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:6px 12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}
#obuna .ob-r small{display:block;color:var(--mut);font-size:13px}
#obuna .ob-r .ob-amt{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
#obuna .ob-ta{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end}
#obuna .ob-b{display:inline-block;border-radius:20px;padding:1px 9px;font-size:12.5px;font-weight:600;background:var(--soft);color:var(--mut);white-space:nowrap}
#obuna .ob-b.bad{background:color-mix(in srgb,var(--bad) 14%,transparent);color:var(--bad)}#obuna .ob-b.warn{background:color-mix(in srgb,var(--warn) 18%,transparent);color:var(--warn)}#obuna .ob-b.ok{background:color-mix(in srgb,var(--ok) 15%,transparent);color:var(--ok)}
#obuna .ob-alert{border-radius:12px;padding:10px 14px;margin-bottom:12px;background:color-mix(in srgb,var(--warn) 14%,var(--soft));font-size:14px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}
#obuna .ob-ctl{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}#obuna .ob-ctl input{flex:2 1 180px;width:auto}#obuna .ob-ctl select{flex:1 1 130px;width:auto}
#obuna .ob-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:10px}
#obuna .ob-card{border:1px solid var(--line);border-left:4px solid var(--c);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:6px;background:var(--card);text-align:left;color:var(--ink);font-weight:400;white-space:normal;cursor:pointer;min-height:0}
#obuna .ob-card:hover{background:var(--soft)}#obuna .ob-card.dim{opacity:.62}
#obuna .ob-card .ob-pr{font-size:19px;font-weight:700;font-variant-numeric:tabular-nums}
#obuna .ob-cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin-bottom:12px}
#obuna .ob-cal .h{font-size:12px;color:var(--mut);text-align:center}
#obuna .ob-cal button.d{border-radius:10px;background:var(--soft);min-height:58px;padding:4px 2px;font-size:12px;display:flex;flex-direction:column;gap:2px;align-items:center;color:var(--ink);font-weight:500;white-space:normal;border:2px solid transparent}
#obuna .ob-cal button.d:hover{background:var(--soft2)}#obuna .ob-cal .d.t{border-color:var(--acc)}#obuna .ob-cal .d.sel{background:var(--ink);color:var(--bg)}#obuna .ob-cal .e{background:transparent}
#obuna .ob-cal .dots{display:flex;flex-wrap:wrap;gap:2px;justify-content:center}#obuna .ob-cal .dots i{width:7px;height:7px;border-radius:50%;background:var(--k)}
#obuna .ob-cal .sm{font-size:10.5px;color:var(--mut);font-variant-numeric:tabular-nums}#obuna .ob-cal .d.sel .sm{color:inherit}
#obuna .ob-hb{display:flex;align-items:flex-end;gap:4px;height:150px;padding-top:8px}
#obuna .ob-hb div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;min-width:0}
#obuna .ob-hb i{display:block;width:100%;max-width:34px;border-radius:6px 6px 2px 2px;background:var(--acc);min-height:2px}
#obuna .ob-hb span{font-size:11px;color:var(--mut);margin-top:4px;white-space:nowrap}
#obuna .ob-rk{display:grid;grid-template-columns:28px minmax(0,1fr) auto;gap:4px 10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)}
#obuna .ob-rk .n{font-weight:700;color:var(--mut);text-align:center}#obuna .ob-rk small{color:var(--mut)}
#obuna .ob-sel{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid var(--line);min-height:44px}
#obuna .ob-out{white-space:pre-wrap;background:var(--soft);border-radius:12px;padding:12px;font-size:14.5px;overflow-wrap:anywhere}
#obuna .ob-ph td,#obuna .ob-ph th{white-space:nowrap}
#obuna .bar{grid-template-columns:minmax(0,150px) minmax(0,1fr) auto}#obuna .bar>span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#obuna .ob-big{font-size:clamp(24px,4vw,34px);font-weight:700;color:var(--ok);font-variant-numeric:tabular-nums}
.ob-fm{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:10px}.ob-fm .ob-w{grid-column:1/-1}
.ob-cols{display:flex;flex-wrap:wrap;gap:6px}.ob-cols label{display:inline-flex}
.ob-cols input{position:absolute;opacity:0;width:1px;height:1px}
.ob-cols span{width:32px;height:32px;border-radius:50%;background:var(--c);display:inline-block;border:3px solid var(--card);box-shadow:0 0 0 1px var(--line);cursor:pointer}
.ob-cols input:checked+span{box-shadow:0 0 0 3px var(--ink)}.ob-cols input:focus-visible+span{outline:3px solid var(--acc);outline-offset:2px}
@media(max-width:520px){#obuna .ob-r{grid-template-columns:auto minmax(0,1fr)}#obuna .ob-r .ob-amt,#obuna .ob-r .ob-ta{grid-column:1/-1;text-align:left;justify-content:flex-start}#obuna .ob-cal button.d{min-height:46px;font-size:11px}#obuna .ob-cal .sm{display:none}#obuna .bar{grid-template-columns:minmax(0,96px) minmax(0,1fr) auto}}
html.nomotion #obuna *{transition:none!important;animation:none!important}
</style>`;

const av=(s,lg)=>`<span class="ob-av${lg?' lg':''}" style="--c:${esc(s.col||catOf(s.cat)[2])}" aria-hidden="true">${esc((s.name||'?').trim().charAt(0).toUpperCase())}</span>`;
const sBadge=s=>`<span class="ob-b ${STAT[s.status][1]}">${STAT[s.status][0]}</span>`;
const uz=(a,c)=>c&&c!='UZS'?` <span class="muted tiny">≈ ${som(toUZS(a,c,st.rates))}</span>`:'';

function fld(f,v){const id='ob-f-'+f.k;const val=v==null?'':v;let inp;
 if(f.t=='select')inp=`<select id="${id}" name="${f.k}">${f.o.map(([a,b])=>`<option value="${esc(a)}"${String(a)==String(val)?' selected':''}>${esc(b)}</option>`).join('')}</select>`;
 else if(f.t=='area')inp=`<textarea id="${id}" name="${f.k}" placeholder="${esc(f.ph||'')}" style="min-height:64px">${esc(val)}</textarea>`;
 else inp=`<input id="${id}" name="${f.k}" type="${f.t=='num'?'text':f.t||'text'}"${f.t=='num'?' inputmode="decimal"':''}${f.list?` list="${f.list}"`:''} value="${esc(val)}" placeholder="${esc(f.ph||'')}" autocomplete="off">`;
 return`<label class="f${f.w?' ob-w':''}" for="${id}">${esc(f.l)}${f.hint?`<span class="hint">${esc(f.hint)}</span>`:''}${inp}</label>`}
function form(title,fields,v,opt){v=v||{};opt=opt||{};const body=`<div class="ob-fm">${fields.map(f=>f.html!=null?f.html:fld(f,v[f.k])).join('')}</div>`;
 const bt=(opt.del?[{label:'O‘chirish',value:'__del',cls:'danger'}]:[]).concat([{label:'Bekor qilish',value:null,cls:'ghost'},{label:opt.ok||'Saqlash',value:m=>{const o={};fields.forEach(f=>{if(!f.k)return;const x=m.querySelector('[name="'+f.k+'"]');if(!x)return;o[f.k]=String(x.value||'').trim()});const c=m.querySelector('input[name="col"]:checked');if(c)o.col=c.value;return o}}]);
 return modal(title,body,bt,{enter:true})}

function init(sec){el=sec;st=load();
 el.innerHTML=CSS+`<div class="head"><div><h2>Obunalar</h2><p class="sub">Mobil aloqa, internet, servislar, kurslar va boshqa takroriy to‘lovlar: qachon, qancha va oyiga jami qancha ketadi.</p></div><div class="row tight"><button type="button" class="ghost" data-a="rates" title="Valyuta kurslarini o‘zgartirish">Kurslar</button><button type="button" data-a="add" title="Yangi obuna (N)">+ Obuna</button></div></div>
 <div class="seg ob-tabs" id="ob-tabs" role="tablist" aria-label="Bo‘limlar"></div><div id="ob-body" role="tabpanel" aria-live="polite"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('change',onChange);el.addEventListener('input',onInput);
 el.addEventListener('keydown',e=>{const b=e.target;if(b&&b.dataset&&b.dataset.a=='open'&&(e.key=='Enter'||e.key==' ')&&b.tagName!='BUTTON'){e.preventDefault();b.click();return}
  if(!b||!b.closest||!b.closest('[role=tablist]'))return;if(e.key!='ArrowRight'&&e.key!='ArrowLeft')return;e.preventDefault();const i=TABS.findIndex(t=>t[0]==st.ui.tab);const n=TABS[(i+(e.key=='ArrowRight'?1:-1)+TABS.length)%TABS.length][0];setTab(n);const f=el.querySelector('[data-tab="'+n+'"]');if(f&&f.focus)f.focus()});
 render()}
function setTab(t){st.ui.tab=t;st.ui.sid='';save();render()}
function render(){if(!el)return;const T=T0();const soon=upcoming(st.subs,T,7,st.rates).length;
 $('ob-tabs').innerHTML=TABS.map(([k,l])=>`<button type="button" role="tab" data-tab="${k}" class="${st.ui.tab==k?'on':''}" aria-selected="${st.ui.tab==k}" tabindex="${st.ui.tab==k?0:-1}">${l}${k=='yaqin'&&soon?` <span class="ob-b warn">${soon}</span>`:''}${k=='bekor'?` <span class="ob-b">${st.subs.filter(s=>s.status=='off').length}</span>`:''}</button>`).join('');
 const s=st.ui.sid&&sub(st.ui.sid);
 $('ob-body').innerHTML=s?vSub(s):({yaqin:vSoon,royxat:vList,kalendar:vCal,tahlil:vStats,tejash:vSave,bekor:vOff}[st.ui.tab]||vSoon)()}

/* ---------- Yaqin to‘lovlar ---------- */
function vSoon(){const T=T0(),hz=+st.ui.hz||30;const L=upcoming(st.subs,T,hz,st.rates);const tt=totals(st.subs,st.rates);let sum=0;L.forEach(x=>sum+=x.uzs);
 const trials=st.subs.map(s=>({s,t:trialInfo(s,T)})).filter(x=>x.t);
 const groups={};L.forEach(x=>{const k=x.left==0?'Bugun':x.left==1?'Ertaga':x.left<=7?'Shu hafta ichida':x.left<=31?'Shu oy ichida':'Keyinroq';(groups[k]=groups[k]||[]).push(x)});
 return`<div class="ob-st"><div class="stat hi"><small>Oyiga jami (o‘rtacha)</small><b>${som(tt.m)}</b><small>${tt.n} ta faol obuna</small></div><div class="stat"><small>Yiliga</small><b>${som(tt.y)}</b><small>kuniga ≈ ${som(tt.d)}</small></div><div class="stat"><small>Keyingi ${hz} kunda</small><b>${som(sum)}</b><small>${L.length} ta to‘lov</small></div><div class="stat"><small>Eng yaqini</small><b>${L.length?esc(leftT(L[0].left)):'—'}</b><small>${L.length?esc(L[0].s.name):'to‘lov yo‘q'}</small></div></div>
 ${trials.map(x=>`<div class="ob-alert"${x.t.warn?'':' style="background:var(--soft)"'}><span><b>${esc(x.s.name)}</b>: bepul sinov ${x.t.left==0?'bugun':x.t.left+' kundan keyin'} (${fdate(x.t.d)}) tugaydi. Bekor qilmasangiz, ${esc(fmtC(x.s.price,x.s.cur))} yechiladi.</span><span class="row tight"><button type="button" class="ghost sm" data-a="off" data-id="${x.s.id}">Bekor qilish</button><button type="button" class="ghost sm" data-a="open" data-id="${x.s.id}">Ochish</button></span></div>`).join('')}
 <div class="row between" style="margin-bottom:6px"><div class="seg" role="group" aria-label="Muddat">${[7,14,30,60,90].map(d=>`<button type="button" data-a="hz" data-v="${d}" class="${hz==d?'on':''}" aria-pressed="${hz==d}">${d} kun</button>`).join('')}</div>${L.length?`<button type="button" class="ghost sm" data-a="digest">Ro‘yxat matnini nusxalash</button>`:''}</div>
 ${L.length?Object.entries(groups).map(([g,xs])=>`<h3 style="margin:14px 0 2px">${g} <span class="muted small">${som(xs.reduce((a,x)=>a+x.uzs,0))}</span></h3>${xs.map(x=>`<div class="ob-r">${av(x.s)}<div><b>${esc(x.s.name)}</b> <span class="muted small">${esc(catOf(x.s.cat)[1])}</span><small>${fdate(x.d,true)} · <span class="${x.left<=1?'warn':''}">${esc(leftT(x.left))}</span>${x.s.pay?' · '+esc(x.s.pay):''}</small></div><div class="ob-amt"><b>${esc(fmtC(x.p,x.cur))}</b>${x.cur!='UZS'?`<br><span class="muted tiny">≈ ${som(x.uzs)}</span>`:''}</div>
  <div class="ob-ta" style="grid-column:1/-1"><button type="button" class="ghost sm" data-a="remind" data-id="${x.s.id}" data-d="${ds(x.d)}">Eslatma matni</button><button type="button" class="ghost sm" data-a="open" data-id="${x.s.id}">Batafsil</button></div></div>`).join('')}`).join(''):`<div class="empty">Keyingi ${hz} kunda to‘lov yo‘q. <button type="button" class="link" data-a="add">Obuna qo‘shish</button></div>`}`}

/* ---------- Ro‘yxat ---------- */
function filtered(){const u=st.ui,T=T0(),q=(u.q||'').trim().toLowerCase();
 let L=st.subs.filter(s=>(!u.cat||s.cat==u.cat)&&(!u.stt?s.status!='off':u.stt=='all'?true:s.status==u.stt)&&(!q||(s.name+' '+catOf(s.cat)[1]+' '+(s.pay||'')+' '+(s.note||'')).toLowerCase().includes(q)));
 const nx=s=>{const n=nextCharge(s,T);return n?+n:9e15};
 const cmp={next:(a,b)=>nx(a)-nx(b),price:(a,b)=>monthlyUZS(b,st.rates)-monthlyUZS(a,st.rates),name:(a,b)=>a.name.localeCompare(b.name,'uz'),cat:(a,b)=>catOf(a.cat)[1].localeCompare(catOf(b.cat)[1],'uz')||a.name.localeCompare(b.name,'uz')}[u.sort]||((a,b)=>nx(a)-nx(b));
 return L.slice().sort(cmp)}
function vList(){const u=st.ui,T=T0();const L=filtered();let m=0;L.forEach(s=>{if(s.status=='on')m+=monthlyUZS(s,st.rates)});
 return`<div class="ob-ctl"><input type="search" data-f="q" value="${esc(u.q)}" placeholder="Nomi, to‘lov usuli, izoh" aria-label="Qidirish"><select data-f="cat" aria-label="Toifa"><option value="">Barcha toifalar</option>${CATS.map(c=>`<option value="${c[0]}"${u.cat==c[0]?' selected':''}>${esc(c[1])}</option>`).join('')}</select>
  <select data-f="stt" aria-label="Holat">${[['','Faol va to‘xtatilgan'],['on','Faqat faol'],['pause','To‘xtatilgan'],['off','Bekor qilingan'],['all','Hammasi']].map(([k,t])=>`<option value="${k}"${u.stt==k?' selected':''}>${t}</option>`).join('')}</select>
  <select data-f="sort" aria-label="Saralash">${[['next','Keyingi to‘lov'],['price','Oylik narx'],['name','Nomi'],['cat','Toifa']].map(([k,t])=>`<option value="${k}"${u.sort==k?' selected':''}>${t}</option>`).join('')}</select></div>
 <p class="muted small" style="margin:0 0 10px">${L.length} ta obuna · faollari oyiga ${som(m)}</p>
 ${L.length?`<div class="ob-grid">${L.map(s=>{const n=nextCharge(s,T);const tr=trialInfo(s,T);return`<div class="ob-card${s.status!='on'?' dim':''}" style="--c:${esc(s.col)}" data-a="open" data-id="${s.id}" role="button" tabindex="0" aria-label="${esc(s.name)} — batafsil">
  <div class="row" style="flex-wrap:nowrap">${av(s)}<div style="min-width:0"><b>${esc(s.name)}</b><br><span class="muted tiny">${esc(catOf(s.cat)[1])} · ${esc(perName(s))}</span></div></div>
  <div class="ob-pr">${esc(fmtC(s.price,s.cur))} <span class="muted tiny" style="font-weight:400">${esc(perShort(s))}</span></div>
  <div class="row tight">${sBadge(s)}${n?`<span class="ob-b ${dayDiff(T,n)<=2?'warn':''}">${esc(fshort(n))} · ${esc(leftT(dayDiff(T,n)))}</span>`:''}${tr?`<span class="ob-b ${tr.warn?'bad':''}">sinov: ${tr.left} kun</span>`:''}${s.pay?`<span class="ob-b">${esc(s.pay)}</span>`:''}</div>
  ${s.per!='m'||s.cur!='UZS'?`<span class="muted tiny">oyiga ≈ ${som(monthlyUZS(s,st.rates))}</span>`:''}</div>`}).join('')}</div>`:`<div class="empty">${st.subs.length?'Topilmadi — filtrlarni o‘zgartiring.':'Hali obuna yo‘q.'} <button type="button" class="link" data-a="add">Obuna qo‘shish</button></div>`}`}

/* ---------- Bitta obuna ---------- */
function vSub(s){const T=T0();const n=nextCharge(s,T);const sp=spent(s,T,st.rates);const pc=priceChanges(s);const nx=s.status=='on'?charges(s,T,addM(T,s.per=='y'?60:s.per=='h'?36:s.per=='q'?18:6)).slice(0,6):[];const tr=trialInfo(s,T);
 const first=pc[0],last=pc[pc.length-1];const tot=first&&last&&first.cur==last.cur&&first.p>0&&pc.length>1?(last.p-first.p)/first.p*100:null;
 return`<div class="row" style="margin-bottom:12px"><button type="button" class="ghost sm" data-a="back">← Orqaga</button><span class="grow"></span><button type="button" class="ghost sm" data-a="edit" data-id="${s.id}">Tahrirlash</button>${s.status=='on'?`<button type="button" class="ghost sm" data-a="pause" data-id="${s.id}">To‘xtatish</button><button type="button" class="ghost sm" data-a="off" data-id="${s.id}">Bekor qilish</button>`:`<button type="button" class="ghost sm" data-a="resume" data-id="${s.id}">Qayta faollashtirish</button>`}<button type="button" class="danger sm" data-a="del" data-id="${s.id}">O‘chirish</button></div>
 <div class="row" style="flex-wrap:nowrap;margin-bottom:12px">${av(s,1)}<div style="min-width:0"><h3 style="margin:0">${esc(s.name)} ${sBadge(s)}</h3><span class="muted small">${esc(catOf(s.cat)[1])} · ${esc(perName(s))} · boshlangan: ${fdate(pd(s.start))}${s.pay?' · '+esc(s.pay):''}</span></div></div>
 ${s.note?`<p class="small" style="margin-top:0">${esc(s.note)}</p>`:''}
 ${tr?`<div class="ob-alert"><span>Bepul sinov ${fdate(tr.d)} da tugaydi (${esc(leftT(tr.left))}).</span></div>`:''}
 <div class="ob-st"><div class="stat hi"><small>Narxi</small><b>${esc(fmtC(s.price,s.cur))}</b><small>${esc(perShort(s))}${s.cur!='UZS'?' · ≈ '+som(toUZS(s.price,s.cur,st.rates)):''}</small></div><div class="stat"><small>Oyiga keltirilgan</small><b>${som(monthlyUZS(s,st.rates))}</b><small>yiliga ${som(monthlyUZS(s,st.rates)*12)}</small></div><div class="stat"><small>Keyingi to‘lov</small><b>${n?esc(fshort(n)):'—'}</b><small>${n?esc(leftT(dayDiff(T,n))):STAT[s.status][0].toLowerCase()}</small></div><div class="stat"><small>Shu kungacha to‘langan</small><b>${som(sp.sum)}</b><small>${sp.n} marta</small></div></div>
 ${nx.length?`<h3>Keyingi to‘lovlar</h3><ul class="list">${nx.map(d=>{const p=priceAt(s,d);return`<li><span class="grow">${fdate(d,true)}</span><span class="muted small">${esc(leftT(dayDiff(T,d)))}</span><b>${esc(fmtC(p.p,p.cur))}</b></li>`}).join('')}</ul><div class="row" style="margin-top:10px"><button type="button" class="ghost sm" data-a="remind" data-id="${s.id}" data-d="${ds(nx[0])}">Eslatma matni</button></div>`:''}
 <div class="row between" style="margin-top:16px"><h3 style="margin:0">Narx tarixi</h3><button type="button" class="ghost sm" data-a="hadd" data-id="${s.id}">+ Narx o‘zgarishi</button></div>
 <div class="scroll"><table class="ob-ph"><tr><th>Sana</th><th class="n">Narx</th><th class="n">O‘zgarish</th><th></th></tr>${pc.slice().reverse().map((h,i)=>`<tr><td>${fdate(pd(h.d))}</td><td class="n">${esc(fmtC(h.p,h.cur))}</td><td class="n ${h.ch>0?'bad':h.ch<0?'ok':''}">${h.ch==null?'—':(h.ch>0?'+':'')+num(h.ch,1)+' %'}</td><td>${pc.length>1?`<button type="button" class="x" data-a="hdel" data-id="${s.id}" data-d="${esc(h.d)}" aria-label="${fdate(pd(h.d))} yozuvini o‘chirish">×</button>`:''}</td></tr>`).join('')}</table></div>
 ${tot!=null?`<p class="muted small">Boshidan beri narx ${tot>=0?'oshgan':'kamaygan'}: <b class="${tot>0?'bad':'ok'}">${(tot>0?'+':'')+num(tot,1)} %</b></p>`:''}`}

/* ---------- Kalendar ---------- */
function vCal(){const T=T0();const ym=st.ui.cal||ds(T).slice(0,7);const [y,m]=ym.split('-').map(Number);const L=monthCharges(st.subs,y,m-1,st.rates);
 const by={};L.forEach(x=>{const k=x.d.getDate();(by[k]=by[k]||[]).push(x)});let sum=0;L.forEach(x=>sum+=x.uzs);
 const first=new Date(y,m-1,1),dim=new Date(y,m,0).getDate(),lead=(first.getDay()+6)%7;const sel=st.ui.cd&&st.ui.cd.slice(0,7)==ym?+st.ui.cd.slice(8):0;
 let g=['Du','Se','Ch','Pa','Ju','Sh','Ya'].map(h=>`<div class="h" aria-hidden="true">${h}</div>`).join('');for(let i=0;i<lead;i++)g+='<div class="e"></div>';
 for(let d=1;d<=dim;d++){const xs=by[d]||[];const isT=ds(new Date(y,m-1,d))==ds(T);const tot=xs.reduce((a,x)=>a+x.uzs,0);
  g+=`<button type="button" class="d${isT?' t':''}${sel==d?' sel':''}" data-a="cday" data-d="${d}" aria-label="${d}-${OYLAR[m-1]}: ${xs.length?xs.length+' ta to‘lov, '+som(tot):'to‘lov yo‘q'}"><span>${d}</span><span class="dots">${xs.slice(0,4).map(x=>`<i style="--k:${esc(x.s.col)}"></i>`).join('')}</span>${xs.length?`<span class="sm">${tot>=1e6?num(tot/1e6,1)+' mln':num(Math.round(tot/1000))+' ming'}</span>`:''}</button>`}
 const show=sel?by[sel]||[]:L;
 return`<div class="row between" style="margin-bottom:10px"><button type="button" class="ghost sm" data-a="cal" data-v="-1" aria-label="Oldingi oy">←</button><h3 style="margin:0">${cap(OYLAR[m-1])} ${y}</h3><button type="button" class="ghost sm" data-a="cal" data-v="1" aria-label="Keyingi oy">→</button></div>
 <div class="ob-st"><div class="stat hi"><small>Oy bo‘yicha jami</small><b>${som(sum)}</b><small>${L.length} ta to‘lov</small></div><div class="stat"><small>Eng og‘ir kun</small><b>${(()=>{let bd=0,bv=0;Object.entries(by).forEach(([d,xs])=>{const v=xs.reduce((a,x)=>a+x.uzs,0);if(v>bv){bv=v;bd=+d}});return bd?bd+'-'+OYLAR[m-1]:'—'})()}</b><small>bir kunda eng ko‘p</small></div></div>
 <div class="ob-cal" role="group" aria-label="Oy kalendari">${g}</div>
 <div class="row between"><h3 style="margin:0">${sel?sel+'-'+OYLAR[m-1]+' to‘lovlari':'Oy davomidagi to‘lovlar'}</h3>${sel?'<button type="button" class="ghost sm" data-a="cday" data-d="0">Butun oy</button>':''}${ym!=ds(T).slice(0,7)?'<button type="button" class="ghost sm" data-a="cal" data-v="0">Bugungi oy</button>':''}</div>
 ${show.length?show.map(x=>`<div class="ob-r">${av(x.s)}<div><b>${esc(x.s.name)}</b><small>${fdate(x.d,true)}${x.s.status!='on'?' · '+STAT[x.s.status][0].toLowerCase():''}</small></div><div class="ob-amt"><b>${esc(fmtC(x.p,x.cur))}</b>${x.cur!='UZS'?`<br><span class="muted tiny">≈ ${som(x.uzs)}</span>`:''}</div></div>`).join(''):'<div class="empty">Bu davrda to‘lov yo‘q.</div>'}`}

/* ---------- Tahlil ---------- */
function vStats(){const T=T0();const tt=totals(st.subs,st.rates);const C=byCat(st.subs,st.rates),P=byPay(st.subs,st.rates),R=ranking(st.subs,st.rates);const mx=Math.max(1,...C.map(x=>x.v)),mp=Math.max(1,...P.map(x=>x.v));
 const fc=[];for(let i=0;i<12;i++){const d=addM(new Date(T.getFullYear(),T.getMonth(),1),i);const L=monthCharges(st.subs.filter(s=>s.status=='on'),d.getFullYear(),d.getMonth(),st.rates);fc.push({d,v:L.reduce((a,x)=>a+x.uzs,0)})}const mf=Math.max(1,...fc.map(x=>x.v));let fsum=0;fc.forEach(x=>fsum+=x.v);
 const cur={};st.subs.filter(s=>s.status=='on').forEach(s=>{cur[s.cur]=(cur[s.cur]||0)+monthlyUZS(s,st.rates)});
 let allSpent=0;st.subs.forEach(s=>allSpent+=spent(s,T,st.rates).sum);
 return`<div class="ob-st"><div class="stat hi"><small>Oyiga (keltirilgan)</small><b>${som(tt.m)}</b><small>${tt.n} ta faol</small></div><div class="stat"><small>Yiliga</small><b>${som(tt.y)}</b></div><div class="stat"><small>Kuniga</small><b>${som(tt.d)}</b></div><div class="stat"><small>Keyingi 12 oyda (aniq sanalar)</small><b>${som(fsum)}</b></div><div class="stat"><small>Hammasi bo‘lib to‘langan</small><b>${som(allSpent)}</b><small>boshlanganidan beri</small></div></div>
 <p class="muted small">“Oyiga keltirilgan” — haftalik, choraklik va yillik obunalar narxi bir oyga bo‘lib hisoblanadi (yillik ÷ 12, haftalik × 52 ÷ 12). Valyutalar joriy kurs bo‘yicha.</p>
 <div class="grid g2"><div><h3>Toifalar bo‘yicha (oyiga)</h3>${C.length?`<div class="bars">${C.map(x=>`<div class="bar"><span>${esc(catOf(x.k)[1])}</span><div><i style="width:${(x.v/mx*100).toFixed(1)}%;background:${catOf(x.k)[2]}"></i></div><b>${som(x.v)}</b></div>`).join('')}</div>`:'<div class="empty">Faol obuna yo‘q</div>'}</div>
 <div><h3>To‘lov usuli bo‘yicha</h3>${P.length?`<div class="bars">${P.map((x,i)=>`<div class="bar"><span>${esc(x.k)}</span><div><i style="width:${(x.v/mp*100).toFixed(1)}%;background:${PAL[i%PAL.length]}"></i></div><b>${som(x.v)}</b></div>`).join('')}</div>`:'<div class="empty">—</div>'}
 <p class="muted small">Valyuta bo‘yicha: ${Object.entries(cur).map(([c,v])=>c+' — '+som(v)+(tt.m?' ('+num(v/tt.m*100,0)+' %)':'')).join(', ')||'—'}</p></div></div>
 <h3>Eng qimmatlari</h3>${R.length?R.slice(0,10).map((x,i)=>`<div class="ob-rk"><span class="n">${i+1}</span><div style="min-width:0"><b>${esc(x.s.name)}</b><br><small>${esc(fmtC(x.s.price,x.s.cur))} ${esc(perShort(x.s))} · ${tt.m?num(x.m/tt.m*100,1):0} % ulush</small></div><div style="text-align:right"><b>${som(x.m)}</b><br><small>yiliga ${som(x.m*12)}</small></div></div>`).join(''):'<div class="empty">Faol obuna yo‘q</div>'}
 <h3>Keyingi 12 oy</h3><div class="ob-hb" role="img" aria-label="Keyingi 12 oydagi to‘lovlar">${fc.map(x=>`<div title="${esc(cap(OYLAR[x.d.getMonth()])+' '+x.d.getFullYear()+': '+som(x.v))}"><i style="height:${(x.v/mf*100).toFixed(1)}%"></i><span>${OYLAR[x.d.getMonth()].slice(0,3)}</span></div>`).join('')}</div>
 <p class="muted small">Yillik obunalar to‘lanadigan oylar baland ko‘rinadi — shu oylarga oldindan pul ajrating.</p>
 <div class="box" style="margin-top:14px"><h3 style="margin:0 0 8px">Valyuta kurslari</h3><p class="muted small" style="margin:0 0 8px">1 birlik necha so‘m — o‘zingiz yangilab turing.</p><div class="row">${['USD','EUR'].map(c=>`<label class="f" style="flex:1 1 140px">1 ${c} =<input type="text" inputmode="decimal" data-f="rate" data-k="${c}" value="${esc(num(st.rates[c]))}" aria-label="1 ${c} necha so‘m"></label>`).join('')}</div></div>`}

/* ---------- Tejash ---------- */
function vSave(){const T=T0();const act=st.subs.filter(s=>s.status=='on');const sel=st.ui.sel.filter(id=>act.some(s=>s.id==id));const yrs=+st.ui.yrs||1;const r=savings(st.subs,sel,st.rates,yrs);const tt=totals(st.subs,st.rates);
 const tips=[];const cats={};act.forEach(s=>(cats[s.cat]=cats[s.cat]||[]).push(s));Object.values(cats).forEach(xs=>{if(xs.length>1&&!['aloqa','internet','sugurta','uy'].includes(xs[0].cat))tips.push('“'+catOf(xs[0].cat)[1]+'” toifasida '+xs.length+' ta obuna bor: '+xs.map(s=>s.name).join(', ')+'. Bittasi yetmaydimi?')});
 act.filter(s=>s.per=='m'&&monthlyUZS(s,st.rates)>0).slice(0,1).forEach(()=>tips.push('Oylik obunalarni yillikka o‘tkazish ko‘pincha 15–20 % arzon tushadi — servis shartlarini tekshiring.'));
 const off=st.subs.filter(s=>s.status=='off');let saved=0;off.forEach(s=>saved+=savedSince(s,T,st.rates));
 return`<p class="muted small" style="margin-top:0">Bekor qilmoqchi bo‘lgan obunalarni belgilang — qancha tejashingizni ko‘rasiz.</p>
 <div class="grid g2"><div>${act.length?act.slice().sort((a,b)=>monthlyUZS(b,st.rates)-monthlyUZS(a,st.rates)).map(s=>`<label class="ob-sel"><input type="checkbox" data-f="sel" data-id="${s.id}"${sel.includes(s.id)?' checked':''}><span style="min-width:0"><b>${esc(s.name)}</b><br><span class="muted tiny">${esc(fmtC(s.price,s.cur))} ${esc(perShort(s))}</span></span><span class="small">${som(monthlyUZS(s,st.rates))}/oy</span></label>`).join(''):'<div class="empty">Faol obuna yo‘q</div>'}
 ${act.length?`<div class="row tight" style="margin-top:8px"><button type="button" class="ghost sm" data-a="selall">Hammasini belgilash</button><button type="button" class="ghost sm" data-a="selnone"${sel.length?'':' disabled'}>Tozalash</button></div>`:''}</div>
 <div><div class="box"><span class="muted small">${sel.length} ta obuna bekor qilinsa:</span><div class="ob-big">${som(r.m)} / oy</div><div class="small">Yiliga: <b>${som(r.y)}</b> · Kuniga: <b>${som(r.y/365)}</b></div>
  <label class="f" style="margin-top:10px">Muddat<select data-f="yrs">${[1,2,3,5,10].map(y=>`<option value="${y}"${yrs==y?' selected':''}>${y} yil</option>`).join('')}</select></label>
  <p style="margin:10px 0 0">${yrs} yilda: <b class="ok">${som(r.n)}</b></p>
  <p class="muted small" style="margin:6px 0 0">Bu umumiy obuna xarajatining ${tt.m?num(r.m/tt.m*100,1):0} foizi.</p>
  ${sel.length?`<div class="row tight" style="margin-top:10px"><button type="button" class="danger sm" data-a="offsel">Belgilanganlarni bekor qilish</button></div>`:''}</div>
  ${tips.length?`<h3>Maslahatlar</h3><ul class="small" style="padding-left:18px;margin:0">${tips.map(t=>`<li style="margin-bottom:6px">${esc(t)}</li>`).join('')}</ul>`:''}
  <h3>Allaqachon tejalgan</h3><p class="small" style="margin:0">Bekor qilingan ${off.length} ta obunadan shu kungacha taxminan <b class="ok">${som(saved)}</b> tejaldi.</p></div></div>`}

/* ---------- Bekor qilinganlar ---------- */
function vOff(){const T=T0();const off=st.subs.filter(s=>s.status=='off').sort((a,b)=>(b.offD||'').localeCompare(a.offD||''));const pau=st.subs.filter(s=>s.status=='pause');
 const row=s=>`<div class="ob-r">${av(s)}<div><b>${esc(s.name)}</b> ${sBadge(s)}<small>${esc(fmtC(s.price,s.cur))} ${esc(perShort(s))} · ${s.status=='off'?(s.offD?'bekor qilingan: '+fdate(pd(s.offD)):''):(s.pauseD?'to‘xtatilgan: '+fdate(pd(s.pauseD)):'')}${s.status=='off'?' · tejaldi ≈ '+som(savedSince(s,T,st.rates)):''}</small></div><div class="ob-ta"><button type="button" class="ghost sm" data-a="resume" data-id="${s.id}">Qayta faollashtirish</button><button type="button" class="x" data-a="del" data-id="${s.id}" aria-label="${esc(s.name)} — o‘chirish">×</button></div></div>`;
 return`${pau.length?`<h3 style="margin-top:0">To‘xtatilganlar</h3>${pau.map(row).join('')}`:''}<h3${pau.length?'':' style="margin-top:0"'}>Bekor qilinganlar</h3>${off.length?off.map(row).join(''):'<div class="empty">Bekor qilingan obuna yo‘q.</div>'}`}

/* ---------- amallar ---------- */
function colsHtml(cur){return`<div class="ob-w"><span class="muted small">Rang</span><div class="ob-cols" role="radiogroup" aria-label="Rang">${CATS.map(c=>c[2]).filter((c,i,a)=>a.indexOf(c)==i).map(c=>`<label><input type="radio" name="col" value="${c}"${c==cur?' checked':''} aria-label="${c}"><span style="--c:${c}"></span></label>`).join('')}</div></div>`}
async function edit(id){const s=id?sub(id):null;const isNew=!s;const T=T0();const v=s?Object.assign({},s,{price:num(s.price)}):{cat:'boshqa',cur:'UZS',per:'m',start:ds(T),status:'on',remind:2,n:30,price:''};
 const r=await form(isNew?'Yangi obuna':'Obunani tahrirlash',[
  {html:`<datalist id="ob-dl-n">${NAMES.map(n=>`<option value="${esc(n)}">`).join('')}</datalist><datalist id="ob-dl-p">${PAYS.map(n=>`<option value="${esc(n)}">`).join('')}</datalist>`},
  {k:'name',l:'Nomi',ph:'masalan, Musiqa servisi',list:'ob-dl-n',w:1},
  {k:'cat',l:'Toifa',t:'select',o:CATS.map(c=>[c[0],c[1]])},
  {k:'price',l:'Narxi',t:'num',ph:'0'},{k:'cur',l:'Valyuta',t:'select',o:CURS},
  {k:'per',l:'Davriylik',t:'select',o:PER},{k:'n',l:'N kun (agar “Har N kunda”)',t:'num'},
  {k:'start',l:'Birinchi (yoki istalgan) to‘lov sanasi',t:'date',hint:'Keyingi sanalar shundan hisoblanadi'},
  {k:'trial',l:'Bepul sinov tugashi',t:'date',hint:'Bo‘lmasa, bo‘sh qoldiring'},
  {k:'pay',l:'To‘lov usuli',list:'ob-dl-p',ph:'Uzcard, Humo, Visa…'},
  {k:'remind',l:'Necha kun oldin eslatish',t:'select',o:[['0','Shu kuni'],['1','1 kun'],['2','2 kun'],['3','3 kun'],['5','5 kun'],['7','1 hafta']]},
  {k:'status',l:'Holati',t:'select',o:Object.entries(STAT).map(([k,v])=>[k,v[0]])},
  {html:colsHtml(v.col||catOf(v.cat)[2])},
  {k:'note',l:'Izoh',t:'area',ph:'Tarif, login eslatmasi (parol emas!), shartlar',w:1}],v,{del:!isNew});
 if(!r)return;const sn=snap();
 if(r=='__del'){st.subs=st.subs.filter(x=>x!==s);st.ui.sid='';save();render();undoT('“'+s.name+'” o‘chirildi',sn);return}
 const price=pnum(r.price);if(!r.name){toast('Nomini kiriting');return}if(!(price>=0)||r.price===''){toast('Narxni to‘g‘ri kiriting');return}if(!/^\d{4}-\d\d-\d\d$/.test(r.start||'')){toast('To‘lov sanasini tanlang');return}
 const o={name:r.name,cat:r.cat,price,cur:r.cur,per:r.per,n:Math.max(1,Math.round(pnum(r.n))||30),start:r.start,trial:/^\d{4}-\d\d-\d\d$/.test(r.trial||'')?r.trial:'',pay:r.pay,remind:+r.remind||0,note:r.note,col:r.col||catOf(r.cat)[2]};
 const today=ds(T);
 if(isNew){const x=Object.assign({id:uid(),status:r.status||'on',offD:r.status=='off'?today:'',pauseD:r.status=='pause'?today:'',hist:[{d:o.start,p:price,cur:o.cur}]},o);st.subs.push(x);toast('“'+x.name+'” qo‘shildi')}
 else{if(price!=s.price||o.cur!=s.cur){const h=(s.hist||[]).filter(e=>e.d!=today);h.push({d:today<o.start?o.start:today,p:price,cur:o.cur});s.hist=h}
  if(r.status!=s.status){s.offD=r.status=='off'?today:'';s.pauseD=r.status=='pause'?today:''}s.status=r.status;Object.assign(s,o);undoT('Saqlandi',sn)}
 save();render()}
async function addHist(s){const T=T0();const r=await form('Narx o‘zgarishi — '+s.name,[{k:'d',l:'Qaysi sanadan',t:'date'},{k:'p',l:'Yangi narx',t:'num'},{k:'cur',l:'Valyuta',t:'select',o:CURS}],{d:ds(T),p:num(s.price),cur:s.cur});
 if(!r)return;const p=pnum(r.p);if(!(p>=0)||!/^\d{4}-\d\d-\d\d$/.test(r.d||'')){toast('Sana va narxni to‘g‘ri kiriting');return}const sn=snap();
 s.hist=(s.hist||[]).filter(e=>e.d!=r.d).concat([{d:r.d,p,cur:r.cur}]);const lastE=s.hist.slice().sort((a,b)=>a.d<b.d?-1:1).filter(e=>e.d<=ds(T)).pop()||s.hist[0];s.price=+lastE.p;s.cur=lastE.cur;save();render();undoT('Narx yozildi',sn)}
async function setRates(){const r=await form('Valyuta kurslari',[{k:'USD',l:'1 USD necha so‘m',t:'num'},{k:'EUR',l:'1 EUR necha so‘m',t:'num'}],{USD:num(st.rates.USD),EUR:num(st.rates.EUR)});
 if(!r)return;const sn=snap();['USD','EUR'].forEach(c=>{const v=pnum(r[c]);if(v>0)st.rates[c]=v});save();render();undoT('Kurslar yangilandi',sn)}
function setStatus(s,k){const sn=snap();const today=ds(T0());if(k=='off'){s.status='off';s.offD=today;s.pauseD=''}else if(k=='pause'){s.status='pause';s.pauseD=today}else{s.status='on';s.offD='';s.pauseD=''}
 save();render();undoT('“'+s.name+'”: '+STAT[s.status][0].toLowerCase(),sn)}

async function onClick(e){const tb=e.target.closest('[data-tab]');if(tb){setTab(tb.dataset.tab);return}
 const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,id=b.dataset.id,s=id?sub(id):null;const T=T0();
 if(a=='add')return edit();
 if(a=='rates')return setRates();
 if(a=='open'&&s){st.ui.sid=s.id;save();render();if(window.scrollY>300)window.scrollTo(0,0);return}
 if(a=='back'){st.ui.sid='';save();render();return}
 if(a=='edit'&&s)return edit(s.id);
 if(a=='hz'){st.ui.hz=+b.dataset.v;save();render();return}
 if(a=='pause'&&s)return setStatus(s,'pause');
 if(a=='off'&&s){if(!await confirmBox('“'+s.name+'” bekor qilingan deb belgilansinmi? Servisning o‘zida ham bekor qilishni unutmang.','Bekor qilish',true))return;return setStatus(s,'off')}
 if(a=='resume'&&s)return setStatus(s,'on');
 if(a=='del'&&s){const sn=snap();st.subs=st.subs.filter(x=>x!==s);st.ui.sid='';save();render();undoT('“'+s.name+'” o‘chirildi',sn);return}
 if(a=='hadd'&&s)return addHist(s);
 if(a=='hdel'&&s){const sn=snap();s.hist=s.hist.filter(h=>h.d!=b.dataset.d);if(!s.hist.length)s.hist=[{d:s.start,p:s.price,cur:s.cur}];const l=s.hist.slice().sort((x,y)=>x.d<y.d?-1:1).filter(h=>h.d<=ds(T)).pop()||s.hist[0];s.price=+l.p;s.cur=l.cur;save();render();undoT('Narx yozuvi o‘chirildi',sn);return}
 if(a=='remind'&&s){const d=b.dataset.d?pd(b.dataset.d):nextCharge(s,T);if(!d){toast('Yaqin to‘lov yo‘q');return}const p=priceAt(s,d);const txt=remindText({s,d,p:p.p,cur:p.cur},T);
  modal('Eslatma matni',`<div class="ob-out" style="white-space:pre-wrap;background:var(--soft);border-radius:12px;padding:12px">${esc(txt)}</div><p class="muted small">Matnni nusxalab, o‘zingizga yoki oila a’zosiga yuboring.</p>`,[{label:'Yopish',value:null,cls:'ghost'},{label:'Nusxalash',value:()=>{copy(txt);return 1}}]);return}
 if(a=='digest'){const hz=+st.ui.hz||30;copy(digest(upcoming(st.subs,T,hz,st.rates),T,hz));return}
 if(a=='cal'){const v=+b.dataset.v;if(!v){st.ui.cal='';st.ui.cd=''}else{const ym=st.ui.cal||ds(T).slice(0,7);const d=addM(pd(ym+'-01'),v);st.ui.cal=ds(d).slice(0,7);st.ui.cd=''}save();render();return}
 if(a=='cday'){const d=+b.dataset.d;const ym=st.ui.cal||ds(T).slice(0,7);const nd=d?ym+'-'+String(d).padStart(2,'0'):'';st.ui.cd=nd==st.ui.cd?'':nd;save();render();return}
 if(a=='selall'){st.ui.sel=st.subs.filter(x=>x.status=='on').map(x=>x.id);save();render();return}
 if(a=='selnone'){st.ui.sel=[];save();render();return}
 if(a=='offsel'){const ids=st.ui.sel.slice();const xs=st.subs.filter(x=>ids.includes(x.id)&&x.status=='on');if(!xs.length)return;if(!await confirmBox(xs.length+' ta obuna bekor qilingan deb belgilansinmi?','Bekor qilish',true))return;const sn=snap();const today=ds(T);xs.forEach(x=>{x.status='off';x.offD=today});st.ui.sel=[];save();render();undoT(xs.length+' ta obuna bekor qilindi',sn);return}}
function onChange(e){const t=e.target,f=t.dataset&&t.dataset.f;if(!f)return;
 if(f=='cat'||f=='stt'||f=='sort'){st.ui[f]=t.value;save();render();return}
 if(f=='yrs'){st.ui.yrs=+t.value||1;save();render();return}
 if(f=='sel'){const id=t.dataset.id;const s=new Set(st.ui.sel);if(t.checked)s.add(id);else s.delete(id);st.ui.sel=[...s];save();render();return}
 if(f=='rate'){const v=pnum(t.value);if(v>0){st.rates[t.dataset.k]=v;save();render();toast('Kurs yangilandi')}else toast('Kursni to‘g‘ri kiriting');return}}
let qT=0;
function onInput(e){const t=e.target;if(t.dataset&&t.dataset.f=='q'){st.ui.q=t.value;save();clearTimeout(qT);qT=setTimeout(()=>{const pos=t.selectionStart;render();const i=el.querySelector('[data-f="q"]');if(i&&i.focus){i.focus();try{i.setSelectionRange(pos,pos)}catch(_){}}},220)}}
function onKey(e){if(!el||el.hidden)return;const tg=e.target||{};if(/INPUT|TEXTAREA|SELECT/.test(tg.tagName||'')||tg.isContentEditable)return;if(document.querySelector('.modal'))return;if(e.ctrlKey||e.metaKey||e.altKey)return;
 const k=(e.key||'').toLowerCase();if(k=='n'||k=='+'){e.preventDefault();edit()}else if(k=='escape'&&st.ui.sid){st.ui.sid='';save();render()}}

FI.app(K,{
 init,
 onShow(){if(!el)return;st=load();render();if(!keyOn){document.addEventListener('keydown',onKey);keyOn=true}},
 onHide(){if(keyOn){document.removeEventListener('keydown',onKey);keyOn=false}clearTimeout(qT)},
 summary(){const s=load();const T=T0();const t=totals(s.subs,s.rates);if(!t.n)return{value:'0',label:'faol obuna yo‘q'};const u=upcoming(s.subs,T,30,s.rates);const tr=s.subs.map(x=>trialInfo(x,T)).filter(x=>x&&x.warn).length;
  return{value:som(t.m)+' / oy',label:t.n+' ta faol'+(u.length?' · keyingisi: '+u[0].s.name+', '+leftT(u[0].left):'')+(tr?' · '+tr+' ta sinov tugayapti':'')}},
 _t:{nth,firstK,charges,nextCharge,priceAt,perMonth,monthlyUZS,toUZS,totals,byCat,byPay,ranking,upcoming,monthCharges,spent,savings,savedSince,trialInfo,priceChanges,remindText,digest,fmtC,seed,fix,alive}
});
})();
