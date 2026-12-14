/* ====== Qarz daftari ====== */
(function(){'use strict';
const {S,$,$$,esc,ds,today,pd,addD,addM,dayDiff,num,pnum,uid,fdate,fshort,PAL,debounce,toast,modal,confirmBox,copy}=FI;
const K='qarz';
const CUR={UZS:'so‘m',USD:'USD',EUR:'EUR',RUB:'RUB'};
const CURS=Object.keys(CUR);
const DIR={in:'Menga qarzdor',out:'Men qarzdorman'};
const r2=x=>Math.round(x*100)/100;
const fmt=(a,c)=>num(c=='UZS'?Math.round(a):r2(a))+' '+(CUR[c]||c);
const fmtAll=o=>{const ks=CURS.filter(c=>o[c]>0.004);return ks.length?ks.map(c=>fmt(o[c],c)).join(' · '):'0'};
const key=s=>String(s||'').trim().toLowerCase().replace(/\s+/g,' ');

/* ---------- hisob-kitob (sof funksiyalar) ---------- */
const paidOf=d=>(d.pays||[]).reduce((a,p)=>a+(+p.a||0),0);
const restOf=d=>Math.max(0,r2((+d.amt||0)-paidOf(d)));
/* muddat holati: over — o‘tgan, today — bugun, soon — 7 kun ichida, ok, none — muddatsiz */
function dueInfo(d,t0){if(!d.due)return{k:'none',days:null,t:'Muddatsiz'};const days=dayDiff(t0||new Date(),pd(d.due));
 return{days,k:days<0?'over':days==0?'today':days<=7?'soon':'ok',t:days<0?Math.abs(days)+' kun o‘tdi':days==0?'Bugun muddat':days+' kun qoldi'}}
/* ochiq qarzlar bo‘yicha valyutalar kesimida jami */
function totals(debts,dir){const o={};debts.filter(d=>!d.done&&d.dir==dir).forEach(d=>{o[d.cur]=(o[d.cur]||0)+restOf(d)});return o}
/* odam balansi: musbat — u menga qarzdor, manfiy — men unga */
function balance(debts,pid){const o={};debts.filter(d=>d.pid==pid&&!d.done).forEach(d=>{o[d.cur]=(o[d.cur]||0)+(d.dir=='in'?1:-1)*restOf(d)});return o}
/* odam bo‘yicha xronologik daftar (qoldiq valyuta bo‘yicha) */
function ledger(debts,pid){const ev=[];debts.filter(d=>d.pid==pid).forEach(d=>{const s=d.dir=='in'?1:-1;
  ev.push({d:d.d,t:d.dir=='in'?'Qarz berdim':'Qarz oldim',a:s*d.amt,cur:d.cur,note:d.note,id:d.id,o:0});
  (d.pays||[]).forEach(p=>ev.push({d:p.d,t:d.dir=='in'?'Menga qaytardi':'Men qaytardim',a:-s*p.a,cur:d.cur,note:p.note,id:d.id,o:1}))});
 ev.sort((a,b)=>a.d.localeCompare(b.d)||a.o-b.o);const run={};ev.forEach(e=>{run[e.cur]=r2((run[e.cur]||0)+e.a);e.bal=run[e.cur]});return ev}
function sortDebts(arr,how,ppl){const nm=id=>(ppl.find(p=>p.id==id)||{name:''}).name;
 const f={due:(a,b)=>(a.due||'9999')<(b.due||'9999')?-1:(a.due||'9999')>(b.due||'9999')?1:a.d.localeCompare(b.d),
  amt:(a,b)=>restOf(b)-restOf(a)||a.cur.localeCompare(b.cur),new:(a,b)=>b.d.localeCompare(a.d),old:(a,b)=>a.d.localeCompare(b.d),name:(a,b)=>nm(a.pid).localeCompare(nm(b.pid),'uz')}[how]||(()=>0);
 return arr.slice().sort(f)}
/* eslatma matni */
function remindText(o){const{name,dir,tone,items,ext}=o;const amt=items.map(i=>fmt(i.rest,i.cur)).join(' va ');
 const one=items.length==1?items[0]:null;const when=one?fdate(pd(one.d)):'';const due=one&&one.due?fdate(pd(one.due)):'';
 const dueTxt=one&&one.due?(dayDiff(new Date(),pd(one.due))<0?`Kelishilgan muddat ${due} edi.`:`Kelishilgan muddat — ${due}.`):'';
 const part=one&&one.paid>0?` (jami ${fmt(one.amt,one.cur)}, shundan ${fmt(one.paid,one.cur)} qaytarilgan)`:'';
 if(dir=='in'){
  if(tone=='dost')return`Salom, ${name}! Ishlar yaxshimi? Bir eslatib qo‘yay: ${one?when+' kuni olgan ':''}qarzingizdan ${amt} qolgan edi${part}. ${dueTxt} Qachon qulay bo‘ladi? Rahmat!`.replace(/\s+/g,' ').trim();
  if(tone=='rasmiy')return`Hurmatli ${name}! ${one?when+' kuni berilgan ':''}qarz bo‘yicha ${amt} miqdorida to‘lanmagan qoldiq mavjud${part}. ${dueTxt} Iltimos, qarzni belgilangan muddatda qaytarishingizni so‘rayman. Hurmat bilan.`.replace(/\s+/g,' ').trim();
  return`Assalomu alaykum, ${name}! Yaxshimisiz? Bezovta qilganim uchun uzr. ${one?when+' kuni olgan ':''}qarzingiz bo‘yicha ${amt} qolganini eslatib qo‘ymoqchi edim${part}. ${dueTxt} Imkoniyatingiz bo‘lganda qaytarsangiz, juda minnatdor bo‘lardim. Rahmat!`.replace(/\s+/g,' ').trim()}
 if(tone=='uzaytir')return`Assalomu alaykum, ${name}! ${one?when+' kuni sizdan olgan ':'Sizdan olgan '}qarzimdan ${amt} qoldi. ${dueTxt} Uzr so‘rayman, hozir biroz qiyinroq bo‘lib turibdi — muddatni ${ext?fdate(pd(ext)):'biroz'}${ext?' gacha':''} uzaytirishning iloji bormi? Albatta qaytaraman. Tushunganingiz uchun rahmat!`.replace(/\s+/g,' ').trim();
 return`Assalomu alaykum, ${name}! ${one?when+' kuni sizdan olgan ':'Sizdan olgan '}qarzimni unutganim yo‘q — ${amt} qoldi${part}. ${dueTxt} Belgilangan muddatda qaytarishga harakat qilaman. Sabringiz uchun katta rahmat!`.replace(/\s+/g,' ').trim()}

/* ---------- ma’lumot ---------- */
function base(){return{v:1,people:[],debts:[],ui:{tab:'in',q:'',sort:'due',flt:'all',cur:'',aq:''}}}
function seed(){const st=base(),t=new Date(),D=n=>ds(addD(t,n));
 const P=(name,phone,note)=>{const p={id:uid(),name,phone:phone||'',note:note||''};st.people.push(p);return p.id};
 const a=P('Akmal','+998 90 123 45 67','Hamkasb'),dl=P('Dilnoza'),b=P('Bekzod aka','','Qo‘shni'),s=P('Sardor'),n=P('Nodira opa');
 const Dt=(pid,dir,amt,cur,d,due,note,pays,done)=>{const x={id:uid(),pid,dir,amt,cur,d:D(d),due:due==null?'':D(due),note:note||'',pays:(pays||[]).map(([a,dd,nt])=>({id:uid(),a,d:D(dd),note:nt||''})),done:!!done,doneD:done?D(done):''};st.debts.push(x)};
 Dt(a,'in',1500000,'UZS',-25,5,'Telefon ta’miri uchun',[[500000,-10,'Click orqali']]);
 Dt(dl,'in',200,'USD',-40,-3,'Safar uchun');
 Dt(s,'in',350000,'UZS',-6,null,'Tushlik va taksi');
 Dt(a,'in',50,'EUR',-3,27,'');
 Dt(b,'out',2000000,'UZS',-15,20,'Ta’mirlash ishlari',[[500000,-2,'']]);
 Dt(s,'out',100,'USD',-60,null,'');
 Dt(n,'in',300000,'UZS',-50,-20,'Bozorlik',[[100000,-35,''],[200000,-22,'Naqd']],-22);
 Dt(b,'out',800000,'UZS',-90,-60,'',[[800000,-61,'']],-61);
 return st}
function fix(st){const b=base();if(!Array.isArray(st.people))st.people=[];if(!Array.isArray(st.debts))st.debts=[];st.ui=Object.assign(b.ui,st.ui||{});
 st.debts=st.debts.filter(d=>d&&d.pid).map(d=>Object.assign(d,{amt:+d.amt||0,cur:CUR[d.cur]?d.cur:'UZS',dir:d.dir=='out'?'out':'in',pays:Array.isArray(d.pays)?d.pays:[],d:d.d||today(),due:d.due||''}));
 st.debts.forEach(d=>{if(!st.people.some(p=>p.id==d.pid))st.people.push({id:d.pid,name:'Noma’lum',phone:'',note:''})});return st}
function load(){const st=S.get(K,null);if(st&&st.v==1)return fix(st);const n=seed();S.set(K,n);return n}

/* ---------- ilova ---------- */
let st,el;
const save=()=>S.set(K,st);
const snap=()=>JSON.stringify(st);
const restore=s=>{st=fix(JSON.parse(s));save();render()};
const person=id=>st.people.find(p=>p.id==id)||{id,name:'Noma’lum',phone:'',note:''};
const t0=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())};

const CSS=`<style>
#qarz .qz-tot{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr));gap:10px;margin-bottom:14px}
#qarz .qz-tot .stat b{font-size:clamp(17px,2vw,22px)}
#qarz .qz-tot .stat .qz-c{display:block;font-size:14px;font-weight:600;color:var(--mut)}
#qarz .qz-tabs{margin-bottom:14px}
#qarz .qz-tabs small{opacity:.65;font-weight:500;margin-left:4px}
#qarz .qz-ctl{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px}
#qarz .qz-ctl input[type=search]{flex:2 1 200px;width:auto}
#qarz .qz-ctl select{flex:1 1 140px;width:auto}
#qarz .qz-it{border:1px solid var(--line);border-left:5px solid var(--qc,var(--line));border-radius:var(--r);padding:10px 12px;margin-bottom:10px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;align-items:start}
#qarz .qz-it.over{--qc:var(--bad)}#qarz .qz-it.today,#qarz .qz-it.soon{--qc:var(--warn)}#qarz .qz-it.ok{--qc:var(--ok)}
#qarz .qz-nm{background:none;color:var(--ink);padding:0;min-height:32px;font-size:17px;font-weight:700;text-align:left;white-space:normal}
#qarz .qz-nm:hover{background:none;color:var(--acc2);text-decoration:underline}
#qarz .qz-am{text-align:right;font-variant-numeric:tabular-nums}
#qarz .qz-am b{font-size:19px;display:block;white-space:nowrap}
#qarz .qz-am small{color:var(--mut);font-size:13px;white-space:nowrap}
#qarz .qz-meta{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;font-size:13px;color:var(--mut)}
#qarz .qz-it .track{grid-column:1/-1;height:6px}
#qarz .qz-it .track i{background:var(--ok)}
#qarz .qz-act{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px;align-items:center}
#qarz .qz-st{display:inline-block;border-radius:20px;padding:1px 9px;font-size:12.5px;font-weight:600;background:var(--soft);color:var(--mut)}
#qarz .qz-st.over{background:color-mix(in srgb,var(--bad) 14%,transparent);color:var(--bad)}
#qarz .qz-st.today,#qarz .qz-st.soon{background:color-mix(in srgb,var(--warn) 18%,transparent);color:var(--warn)}
#qarz .qz-st.ok{background:color-mix(in srgb,var(--ok) 15%,transparent);color:var(--ok)}
#qarz .qz-pp{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;justify-content:space-between;padding:10px 4px;border-bottom:1px solid var(--line)}
#qarz .qz-pp .qz-av{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-weight:700;color:#fff;flex:none}
#qarz .qz-pp .qz-pn{display:flex;gap:10px;align-items:center;min-width:0;flex:1 1 200px;cursor:pointer;border-radius:8px}
#qarz .qz-pp .qz-pn:hover b{color:var(--acc2)}
#qarz .qz-bal{display:flex;flex-wrap:wrap;gap:4px;justify-content:flex-end}
#qarz .qz-pos{color:var(--ok);font-weight:600}#qarz .qz-neg{color:var(--bad);font-weight:600}
#qarz .qz-ar{opacity:.85}
#qarz .qz-hint{font-size:13px;color:var(--mut);margin:-4px 0 10px}
.qz-m .qz-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:10px}
.qz-m textarea{min-height:150px}
.qz-m .qz-ledg td{font-size:14px}
.qz-m .chips{margin-top:6px}
.qz-m .qz-pl li{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}
</style>`;

function init(sec){el=sec;st=load();
 el.innerHTML=CSS+`<div class="head"><div><h2>Qarz daftari</h2><p class="sub">Kim kimga qancha qarz, qisman to‘lovlar, muddatlar va muloyim eslatmalar.</p></div>
  <div class="row tight"><button type="button" data-a="new" data-dir="in">+ Qarz berdim</button><button type="button" class="ghost" data-a="new" data-dir="out">+ Qarz oldim</button></div></div>
 <div class="qz-tot" id="qz-tot"></div>
 <div class="seg qz-tabs" id="qz-tabs" role="tablist"></div>
 <div id="qz-body"></div>`;
 $('qz-tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(!b)return;st.ui.tab=b.dataset.tab;save();render()};
 el.addEventListener('click',onClick);
 const body=$('qz-body');
 body.addEventListener('change',onChange);
 body.addEventListener('input',e=>{if(e.target.id=='qz-q'||e.target.id=='qz-aq')searchLater(e.target)});
 render()}
const searchLater=debounce(T=>{st.ui[T.id=='qz-q'?'q':'aq']=T.value;save();rList()},180);

function render(){if(!el)return;const u=st.ui,D=st.debts;
 const tin=totals(D,'in'),tout=totals(D,'out');const T=t0();const over=D.filter(d=>!d.done&&dueInfo(d,T).k=='over');
 const net={};CURS.forEach(c=>{const v=(tin[c]||0)-(tout[c]||0);if(Math.abs(v)>0.004)net[c]=v});
 $('qz-tot').innerHTML=`<div class="stat"><small>Menga qarzdor</small><b class="ok">${CURS.filter(c=>tin[c]>0).map(c=>`<span class="qz-c" style="color:inherit;font-size:inherit">${fmt(tin[c],c)}</span>`).join('')||'0'}</b></div>
  <div class="stat"><small>Men qarzdorman</small><b class="bad">${CURS.filter(c=>tout[c]>0).map(c=>`<span class="qz-c" style="color:inherit;font-size:inherit">${fmt(tout[c],c)}</span>`).join('')||'0'}</b></div>
  <div class="stat"><small>Sof holat</small><b>${Object.keys(net).map(c=>`<span class="qz-c" style="color:inherit;font-size:inherit">${net[c]>0?'+':'−'}${fmt(Math.abs(net[c]),c)}</span>`).join('')||'0'}</b></div>
  <div class="stat${over.length?' hi':''}"><small>Muddati o‘tgan</small><b>${over.length} ta</b>${over.length?`<small>${esc(fmtAll(totals(over,'in')))}${Object.keys(totals(over,'out')).length?' · men: '+esc(fmtAll(totals(over,'out'))):''}</small>`:''}</div>`;
 const cnt=dir=>D.filter(d=>!d.done&&d.dir==dir).length;
 $('qz-tabs').innerHTML=[['in','Menga qarzdor',cnt('in')],['out','Men qarzdorman',cnt('out')],['ppl','Odamlar',st.people.length],['arch','Arxiv',D.filter(d=>d.done).length]].map(([k,l,n])=>`<button type="button" role="tab" data-tab="${k}" class="${u.tab==k?'on':''}" aria-selected="${u.tab==k}">${l}<small>${n}</small></button>`).join('');
 $('qz-body').innerHTML=u.tab=='ppl'?vPeople():u.tab=='arch'?vArch():vDebts();
 if(u.tab!='ppl')rList()}

/* ---------- Qarzlar ro‘yxati ---------- */
function vDebts(){const u=st.ui;
 return`<div class="qz-ctl"><input type="search" id="qz-q" placeholder="Ism yoki izoh bo‘yicha qidirish" value="${esc(u.q)}" aria-label="Qidirish">
  <select data-f="cur" aria-label="Valyuta"><option value="">Barcha valyutalar</option>${CURS.map(c=>`<option value="${c}"${u.cur==c?' selected':''}>${CUR[c]}</option>`).join('')}</select>
  <select data-f="sort" aria-label="Saralash">${[['due','Muddat bo‘yicha'],['amt','Qoldiq (kattasi avval)'],['new','Yangilari avval'],['old','Eskilari avval'],['name','Ism bo‘yicha']].map(([k,t])=>`<option value="${k}"${u.sort==k?' selected':''}>${t}</option>`).join('')}</select></div>
 <div class="chips" role="group" aria-label="Filtr" style="margin-bottom:12px">${[['all','Hammasi'],['over','Muddati o‘tgan'],['soon','7 kun ichida'],['none','Muddatsiz'],['part','Qisman to‘langan']].map(([k,t])=>`<button type="button" class="chip${u.flt==k?' on':''}" data-a="flt" data-v="${k}" aria-pressed="${u.flt==k}">${t}</button>`).join('')}</div>
 <div id="qz-list"></div>`}
function rList(){const box=$('qz-list');if(!box)return;const u=st.ui,T=t0();
 if(u.tab=='arch'){rArch(box);return}
 const q=key(u.q);let L=st.debts.filter(d=>!d.done&&d.dir==u.tab&&(!u.cur||d.cur==u.cur));
 if(q)L=L.filter(d=>key(person(d.pid).name+' '+d.note).includes(q));
 L=L.filter(d=>{const k=dueInfo(d,T).k;return u.flt=='all'||(u.flt=='over'&&k=='over')||(u.flt=='soon'&&(k=='soon'||k=='today'))||(u.flt=='none'&&k=='none')||(u.flt=='part'&&paidOf(d)>0)});
 L=sortDebts(L,u.sort,st.people);
 const all=st.debts.filter(d=>!d.done&&d.dir==u.tab).length;
 box.innerHTML=L.length?L.map(d=>item(d,T)).join(''):`<div class="empty">${all?'Filtr bo‘yicha topilmadi.':u.tab=='in'?'Sizga hech kim qarzdor emas.':'Sizning qarzingiz yo‘q.'} <button type="button" class="link" data-a="new" data-dir="${u.tab}">${u.tab=='in'?'Qarz berdim':'Qarz oldim'}</button></div>`}
function item(d,T){const p=person(d.pid),di=dueInfo(d,T),pd_=paidOf(d),rest=restOf(d),pc=d.amt?Math.min(100,pd_/d.amt*100):0;
 return`<article class="qz-it ${di.k}" data-id="${d.id}"><div><button type="button" class="qz-nm" data-a="ledg" data-p="${p.id}" aria-label="${esc(p.name)} — daftar">${esc(p.name)}</button></div>
  <div class="qz-am"><b>${fmt(rest,d.cur)}</b>${pd_>0?`<small>jami ${fmt(d.amt,d.cur)} · ${Math.round(pc)} % qaytgan</small>`:`<small>${d.dir=='in'?'berilgan':'olingan'} ${fshort(pd(d.d))}</small>`}</div>
  ${pd_>0?`<div class="track" role="progressbar" aria-valuenow="${Math.round(pc)}" aria-valuemin="0" aria-valuemax="100" aria-label="Qaytarilgan qism"><i style="width:${pc}%"></i></div>`:''}
  <div class="qz-meta"><span class="qz-st ${di.k}">${di.t}</span>${d.due?`<span>muddat: ${fdate(pd(d.due))}</span>`:''}<span>${fdate(pd(d.d))}</span>${(d.pays||[]).length?`<span>${d.pays.length} ta to‘lov</span>`:''}${d.note?`<span>· ${esc(d.note)}</span>`:''}</div>
  <div class="qz-act"><button type="button" class="sm" data-a="pay">To‘lov</button><button type="button" class="ghost sm" data-a="settle">To‘liq yopish</button><button type="button" class="ghost sm" data-a="rem">${d.dir=='in'?'Eslatma':'Xabar'}</button><button type="button" class="ghost sm" data-a="edit">Tahrirlash</button><button type="button" class="x" data-a="del" aria-label="O‘chirish">×</button></div></article>`}

/* ---------- Odamlar ---------- */
function vPeople(){const T=t0();const L=st.people.map(p=>({p,b:balance(st.debts,p.id),n:st.debts.filter(d=>d.pid==p.id&&!d.done).length,o:st.debts.filter(d=>d.pid==p.id&&!d.done&&dueInfo(d,T).k=='over').length}))
  .sort((a,b)=>b.n-a.n||a.p.name.localeCompare(b.p.name,'uz'));
 const bal=b=>{const ks=CURS.filter(c=>Math.abs(b[c]||0)>0.004);return ks.length?ks.map(c=>`<span class="tag ${b[c]>0?'qz-pos':'qz-neg'}">${b[c]>0?'menga ':'men '}${fmt(Math.abs(b[c]),c)}</span>`).join(''):'<span class="tag">hisob-kitob yo‘q</span>'};
 return`<div class="row between" style="margin-bottom:6px"><span class="muted small">Ismni bosing — shu odam bilan barcha qarz va to‘lovlar daftari ochiladi.</span><button type="button" class="sm" data-a="padd">+ Odam</button></div>
 ${L.length?L.map(({p,b,n,o},i)=>`<div class="qz-pp"><div class="qz-pn" data-a="ledg" data-p="${p.id}" role="button" tabindex="0" aria-label="${esc(p.name)} — daftar"><span class="qz-av" style="background:${PAL[i%PAL.length]}" aria-hidden="true">${esc((p.name[0]||'?').toUpperCase())}</span><span><b>${esc(p.name)}</b><br><span class="muted tiny">${n?n+' ta ochiq qarz':'ochiq qarz yo‘q'}${o?` · <span class="bad">${o} tasi muddati o‘tgan</span>`:''}${p.phone?' · '+esc(p.phone):''}${p.note?' · '+esc(p.note):''}</span></span></div>
  <div class="qz-bal">${bal(b)}</div><div class="row tight"><button type="button" class="ghost sm" data-a="pnew" data-p="${p.id}">+ Qarz</button><button type="button" class="ghost sm" data-a="ped" data-p="${p.id}">Tahrirlash</button><button type="button" class="x" data-a="pdel" data-p="${p.id}" aria-label="${esc(p.name)} — o‘chirish">×</button></div></div>`).join(''):'<div class="empty">Hali hech kim yo‘q.</div>'}`}

/* ---------- Arxiv ---------- */
function vArch(){return`<p class="qz-hint">To‘liq qaytarilgan qarzlar shu yerda saqlanadi. Kerak bo‘lsa qayta ochish mumkin.</p>
 <div class="qz-ctl"><input type="search" id="qz-aq" placeholder="Arxivdan qidirish" value="${esc(st.ui.aq)}" aria-label="Arxivdan qidirish"></div><div id="qz-list"></div>`}
function rArch(box){const q=key(st.ui.aq);const L=st.debts.filter(d=>d.done&&(!q||key(person(d.pid).name+' '+d.note).includes(q))).sort((a,b)=>(b.doneD||'').localeCompare(a.doneD||''));
 box.innerHTML=L.length?L.map(d=>{const p=person(d.pid),days=d.doneD?dayDiff(pd(d.d),pd(d.doneD)):null;const late=d.due&&d.doneD&&d.doneD>d.due;
  return`<article class="qz-it qz-ar" data-id="${d.id}" style="--qc:var(--ok)"><div><button type="button" class="qz-nm" data-a="ledg" data-p="${p.id}">${esc(p.name)}</button></div><div class="qz-am"><b>${fmt(d.amt,d.cur)}</b><small>${DIR[d.dir].toLowerCase()}</small></div>
  <div class="qz-meta"><span class="qz-st ok">Yopilgan</span><span>${fdate(pd(d.d))} → ${d.doneD?fdate(pd(d.doneD)):'—'}</span>${days!=null?`<span>${days} kunda</span>`:''}${late?'<span class="bad">muddatdan kech</span>':''}${d.note?`<span>· ${esc(d.note)}</span>`:''}</div>
  <div class="qz-act"><button type="button" class="ghost sm" data-a="reopen">Qayta ochish</button><button type="button" class="x" data-a="del" aria-label="O‘chirish">×</button></div></article>`}).join(''):'<div class="empty">Arxiv bo‘sh.</div>'}

/* ---------- hodisalar ---------- */
function onClick(e){const b=e.target.closest('[data-a]');if(!b||!el.contains(b))return;const a=b.dataset.a;
 const art=b.closest('[data-id]'),d=art?st.debts.find(x=>x.id==art.dataset.id):null;
 if(a=='new')editDebt(null,{dir:b.dataset.dir});
 else if(a=='pnew'){const p=person(b.dataset.p);editDebt(null,{dir:'in',name:p.name})}
 else if(a=='flt'){st.ui.flt=b.dataset.v;save();$$('#qz-body [data-a=flt]').forEach(x=>{x.classList.toggle('on',x==b);x.setAttribute('aria-pressed',x==b)});rList()}
 else if(a=='ledg')ledgerDlg(b.dataset.p);
 else if(a=='pay'&&d)payDlg(d);
 else if(a=='settle'&&d)settle(d);
 else if(a=='rem'&&d)remindDlg(person(d.pid),d.dir,[d]);
 else if(a=='edit'&&d)editDebt(d);
 else if(a=='del'&&d){const sn=snap();st.debts=st.debts.filter(x=>x.id!=d.id);save();render();toast(`${person(d.pid).name}: ${fmt(d.amt,d.cur)} o‘chirildi`,{undo:()=>restore(sn)})}
 else if(a=='reopen'&&d){const sn=snap();d.done=false;d.doneD='';if(restOf(d)<=0&&d.pays.length){d.pays.pop()}save();render();toast('Qarz qayta ochildi',{undo:()=>restore(sn)})}
 else if(a=='padd')editPerson(null);
 else if(a=='ped')editPerson(person(b.dataset.p));
 else if(a=='pdel')delPerson(b.dataset.p)}
function onChange(e){const T=e.target,f=T.dataset.f;if(!f)return;st.ui[f]=T.value;save();rList()}
document.addEventListener('keydown',e=>{if(!el||el.hidden)return;const t=e.target;if((e.key=='Enter'||e.key==' ')&&t.classList&&t.classList.contains('qz-pn')&&el.contains(t)){e.preventDefault();t.click()}});

/* ---------- dialoglar ---------- */
function findOrAddPerson(name){const k=key(name);let p=st.people.find(x=>key(x.name)==k);if(!p){p={id:uid(),name:name.trim(),phone:'',note:''};st.people.push(p)}return p}
async function editDebt(d,pre){const isNew=!d;pre=pre||{};const T=new Date();
 const v=d?{dir:d.dir,name:person(d.pid).name,amt:d.amt,cur:d.cur,d:d.d,due:d.due,note:d.note}:{dir:pre.dir||'in',name:pre.name||'',amt:'',cur:st.ui.lastCur||'UZS',d:today(),due:'',note:''};
 const dl=st.people.map(p=>`<option value="${esc(p.name)}">`).join('');
 const r=await modal(isNew?'Yangi qarz':'Qarzni tahrirlash',`<div class="qz-m stack">
  <div class="seg" role="radiogroup" aria-label="Yo‘nalish" id="qz-dir">${Object.entries(DIR).map(([k,t])=>`<button type="button" data-v="${k}" class="${v.dir==k?'on':''}" role="radio" aria-checked="${v.dir==k}">${k=='in'?'Men berdim':'Men oldim'} <span class="muted tiny">(${t.toLowerCase()})</span></button>`).join('')}</div>
  <label class="f">Kim<input id="qz-n" list="qz-dl" value="${esc(v.name)}" placeholder="Ism" autocomplete="off"><datalist id="qz-dl">${dl}</datalist></label>
  <div class="qz-g"><label class="f">Summa<input id="qz-a" inputmode="decimal" value="${v.amt}" placeholder="0"></label><label class="f">Valyuta<select id="qz-c">${CURS.map(c=>`<option value="${c}"${v.cur==c?' selected':''}>${CUR[c]}</option>`).join('')}</select></label></div>
  <div class="qz-g"><label class="f">Sana<input type="date" id="qz-d" value="${v.d}"></label><label class="f">Qaytarish muddati<input type="date" id="qz-due" value="${v.due}"></label></div>
  <div class="chips" aria-label="Tez muddat"><span class="muted tiny" style="align-self:center">Muddat:</span>${[['7','1 hafta'],['14','2 hafta'],['m1','1 oy'],['m3','3 oy'],['','muddatsiz']].map(([k,t])=>`<button type="button" class="chip" data-due="${k}">${t}</button>`).join('')}</div>
  <label class="f">Izoh<input id="qz-no" value="${esc(v.note)}" placeholder="masalan: telefon uchun" autocomplete="off"></label></div>`,
  [...(isNew?[]:[{label:'O‘chirish',value:'del',cls:'danger'}]),{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>{const g=s=>m.querySelector(s);return{dir:g('#qz-dir .on').dataset.v,n:g('#qz-n').value.trim(),a:pnum(g('#qz-a').value),c:g('#qz-c').value,d:g('#qz-d').value||today(),due:g('#qz-due').value,no:g('#qz-no').value.trim()}}}],
  {enter:true,onOpen(m){m.querySelector('#qz-dir').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;m.querySelectorAll('#qz-dir button').forEach(x=>{x.classList.toggle('on',x==b);x.setAttribute('aria-checked',x==b)})};
   m.querySelector('.chips').onclick=e=>{const b=e.target.closest('[data-due]');if(!b)return;const k=b.dataset.due,base=pd(m.querySelector('#qz-d').value||today());m.querySelector('#qz-due').value=!k?'':k[0]=='m'?ds(addM(base,+k.slice(1))):ds(addD(base,+k))};
   if(!v.name)setTimeout(()=>m.querySelector('#qz-n').focus(),0)}});
 if(!r)return;const sn=snap();
 if(r=='del'){st.debts=st.debts.filter(x=>x.id!=d.id);save();render();toast('Qarz o‘chirildi',{undo:()=>restore(sn)});return}
 if(!r.n){toast('Ismni kiriting');return}if(!(r.a>0)){toast('Summani kiriting');return}if(r.due&&r.due<r.d){toast('Muddat qarz sanasidan oldin bo‘lishi mumkin emas');return}
 const p=findOrAddPerson(r.n);st.ui.lastCur=r.c;
 if(isNew){st.debts.push({id:uid(),pid:p.id,dir:r.dir,amt:r2(r.a),cur:r.c,d:r.d,due:r.due,note:r.no,pays:[],done:false,doneD:''});st.ui.tab=r.dir}
 else{if(r2(r.a)<paidOf(d)){toast('Summa qaytarilgan qismdan kam bo‘lolmaydi');return}Object.assign(d,{pid:p.id,dir:r.dir,amt:r2(r.a),cur:r.c,d:r.d,due:r.due,note:r.no});if(restOf(d)<=0&&!d.done){d.done=true;d.doneD=today()}}
 save();render();toast(isNew?`${p.name}: ${fmt(r.a,r.c)} yozildi`:'Saqlandi',{undo:()=>restore(sn)})}
async function payDlg(d){const p=person(d.pid),rest=restOf(d);
 const list=()=>`<ul class="list qz-pl">${(d.pays||[]).slice().sort((a,b)=>a.d.localeCompare(b.d)).map(x=>`<li><span><b>${fmt(x.a,d.cur)}</b> <span class="muted small">${fdate(pd(x.d))}${x.note?' · '+esc(x.note):''}</span></span><button type="button" class="x" data-pid="${x.id}" aria-label="To‘lovni o‘chirish">×</button></li>`).join('')||'<li class="muted small">Hali to‘lov yo‘q</li>'}</ul>`;
 const r=await modal(`${p.name}: ${d.dir=='in'?'qaytardi':'men qaytardim'}`,`<div class="qz-m stack"><p class="muted small" style="margin:0">Qarz: ${fmt(d.amt,d.cur)} · qoldiq <b>${fmt(rest,d.cur)}</b></p>
  <div class="qz-g"><label class="f">Summa, ${CUR[d.cur]}<input id="qz-pa" inputmode="decimal" value="${rest}"></label><label class="f">Sana<input type="date" id="qz-pd" value="${today()}"></label></div>
  <div class="chips">${[25,50,100].map(x=>`<button type="button" class="chip" data-pp="${x}">${x==100?'Hammasi':x+' %'}</button>`).join('')}</div>
  <label class="f">Izoh<input id="qz-pn" placeholder="masalan: Click orqali" autocomplete="off"></label><b class="small">To‘lovlar tarixi</b><div id="qz-pw">${list()}</div></div>`,
  [{label:'Bekor qilish',value:null,cls:'ghost'},{label:'To‘lovni saqlash',value:m=>({a:pnum(m.querySelector('#qz-pa').value),d:m.querySelector('#qz-pd').value||today(),n:m.querySelector('#qz-pn').value.trim()})}],
  {enter:true,onOpen(m){m.querySelector('.chips').onclick=e=>{const b=e.target.closest('[data-pp]');if(b)m.querySelector('#qz-pa').value=d.cur=='UZS'?Math.round(restOf(d)*b.dataset.pp/100):r2(restOf(d)*b.dataset.pp/100)};
   m.querySelector('#qz-pw').onclick=e=>{const b=e.target.closest('[data-pid]');if(!b)return;const sn=snap();d.pays=d.pays.filter(x=>x.id!=b.dataset.pid);if(d.done&&restOf(d)>0){d.done=false;d.doneD=''}save();m.querySelector('#qz-pw').innerHTML=list();render();toast('To‘lov o‘chirildi',{undo:()=>restore(sn)})}}});
 if(!r)return;if(!(r.a>0)){toast('Summani kiriting');return}const cur=restOf(d);if(r.a>cur+1e-9){toast(`Qoldiqdan ko‘p: ${fmt(cur,d.cur)}`);return}
 const sn=snap();d.pays.push({id:uid(),a:r2(r.a),d:r.d,note:r.n});let msg=`${fmt(r.a,d.cur)} qabul qilindi · qoldiq ${fmt(restOf(d),d.cur)}`;
 if(restOf(d)<=0){d.done=true;d.doneD=r.d;msg=`${p.name}: qarz to‘liq yopildi va arxivga o‘tdi`}
 save();render();toast(msg,{undo:()=>restore(sn)})}
function settle(d){const rest=restOf(d),sn=snap();if(rest>0)d.pays.push({id:uid(),a:rest,d:today(),note:'To‘liq yopildi'});d.done=true;d.doneD=today();save();render();
 toast(`${person(d.pid).name}: ${fmt(d.amt,d.cur)} yopildi va arxivga o‘tdi`,{undo:()=>restore(sn)})}
async function remindDlg(p,dir,ds_){const items=ds_.map(d=>({amt:d.amt,cur:d.cur,rest:restOf(d),paid:paidOf(d),d:d.d,due:d.due}));
 const tones=dir=='in'?[['muloyim','Muloyim'],['dost','Do‘stona'],['rasmiy','Rasmiy']]:[['muloyim','Qaytarishni bildirish'],['uzaytir','Muddatni uzaytirishni so‘rash']];
 const ext=ds(addD(ds_[0]&&ds_[0].due?pd(ds_[0].due):new Date(),14));
 await modal(dir=='in'?'Eslatma matni':'Xabar matni',`<div class="qz-m stack"><div class="seg" id="qz-tn" role="radiogroup" aria-label="Ohang">${tones.map(([k,t],i)=>`<button type="button" data-v="${k}" class="${i?'':'on'}" role="radio" aria-checked="${!i}">${t}</button>`).join('')}</div>
  <div class="qz-g"><label class="f">Murojaat<input id="qz-rn" value="${esc(p.name)}" autocomplete="off"></label>${dir=='out'?`<label class="f">Yangi muddat (uzaytirish uchun)<input type="date" id="qz-rx" value="${ext}"></label>`:''}</div>
  <textarea id="qz-rt" aria-label="Xabar matni"></textarea><p class="muted tiny" style="margin:0">Matnni o‘zgartirishingiz mumkin. Nusxa olib, Telegram yoki SMS orqali yuboring.${p.phone?' Telefon: '+esc(p.phone):''}</p>
  <button type="button" id="qz-rc">Nusxa olish</button></div>`,[{label:'Yopish',value:null,cls:'ghost'}],
  {onOpen(m){const g=s=>m.querySelector(s);let tone=tones[0][0];const up=()=>{g('#qz-rt').value=remindText({name:g('#qz-rn').value.trim()||p.name,dir,tone,items,ext:g('#qz-rx')?g('#qz-rx').value:''})};up();
   g('#qz-tn').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;tone=b.dataset.v;m.querySelectorAll('#qz-tn button').forEach(x=>{x.classList.toggle('on',x==b);x.setAttribute('aria-checked',x==b)});up()};
   g('#qz-rn').addEventListener('input',up);if(g('#qz-rx'))g('#qz-rx').addEventListener('change',up);g('#qz-rc').onclick=e=>copy(g('#qz-rt').value,e.target)}})}
async function ledgerDlg(pid){const p=person(pid);
 const html=()=>{const ev=ledger(st.debts,pid),b=balance(st.debts,pid);const ks=CURS.filter(c=>Math.abs(b[c]||0)>0.004);
  return`<p style="margin:0 0 8px">${ks.length?ks.map(c=>b[c]>0?`<span class="ok"><b>${fmt(b[c],c)}</b> menga qarzdor</span>`:`<span class="bad"><b>${fmt(-b[c],c)}</b> men qarzdorman</span>`).join('<br>'):'<span class="muted">Ochiq qarz yo‘q — hisob teng.</span>'}</p>
  ${ev.length?`<div class="scroll"><table class="qz-ledg"><thead><tr><th>Sana</th><th>Amal</th><th class="n">Summa</th><th class="n">Qoldiq</th></tr></thead><tbody>${ev.map(e=>`<tr><td>${fshort(pd(e.d))} ${pd(e.d).getFullYear()}</td><td>${esc(e.t)}${e.note?`<br><span class="muted tiny">${esc(e.note)}</span>`:''}</td><td class="n ${e.a>0?'ok':'bad'}">${e.a>0?'+':'−'}${fmt(Math.abs(e.a),e.cur)}</td><td class="n">${e.bal>0?'+':e.bal<0?'−':''}${fmt(Math.abs(e.bal),e.cur)}</td></tr>`).join('')}</tbody></table></div><p class="muted tiny">“+” — u menga qarzdor, “−” — men unga qarzdorman.</p>`:'<p class="muted">Yozuv yo‘q.</p>'}`};
 const r=await modal(p.name+' — daftar',`<div class="qz-m">${p.phone?`<p class="muted small" style="margin:0 0 6px">${esc(p.phone)}${p.note?' · '+esc(p.note):''}</p>`:''}${html()}</div>`,
  [{label:'Eslatma',value:'rem',cls:'ghost'},{label:'+ Qarz',value:'new',cls:'ghost'},{label:'Yopish',value:null}]);
 if(r=='new')editDebt(null,{dir:'in',name:p.name});
 if(r=='rem'){const open=st.debts.filter(d=>d.pid==pid&&!d.done);const din=open.filter(d=>d.dir=='in'),dout=open.filter(d=>d.dir=='out');
  if(!open.length){toast('Ochiq qarz yo‘q');return}remindDlg(p,din.length?'in':'out',din.length?din:dout)}}
async function editPerson(p){const isNew=!p;p=p||{name:'',phone:'',note:''};
 const r=await modal(isNew?'Yangi odam':'Odamni tahrirlash',`<div class="qz-m stack"><label class="f">Ism<input id="qz-pn2" value="${esc(p.name)}" autocomplete="off"></label><label class="f">Telefon (ixtiyoriy)<input id="qz-pt" type="tel" value="${esc(p.phone)}" autocomplete="off"></label><label class="f">Izoh<input id="qz-pno" value="${esc(p.note)}" autocomplete="off"></label></div>`,
  [{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>({n:m.querySelector('#qz-pn2').value.trim(),t:m.querySelector('#qz-pt').value.trim(),no:m.querySelector('#qz-pno').value.trim()})}],{enter:true});
 if(!r)return;if(!r.n){toast('Ismni kiriting');return}const dup=st.people.find(x=>x!==p&&key(x.name)==key(r.n));if(dup){toast('Bu ism allaqachon bor');return}
 const sn=snap();if(isNew)st.people.push({id:uid(),name:r.n,phone:r.t,note:r.no});else Object.assign(p,{name:r.n,phone:r.t,note:r.no});save();render();toast('Saqlandi',{undo:()=>restore(sn)})}
async function delPerson(pid){const p=person(pid),n=st.debts.filter(d=>d.pid==pid).length;
 if(n&&!await confirmBox(`${p.name} va u bilan bog‘liq ${n} ta yozuv (arxiv bilan) o‘chirilsinmi?`,'O‘chirish',true))return;
 const sn=snap();st.people=st.people.filter(x=>x.id!=pid);st.debts=st.debts.filter(d=>d.pid!=pid);save();render();toast(p.name+' o‘chirildi',{undo:()=>restore(sn)})}

FI.app('qarz',{
 init,
 onShow(){if(!el)return;st=load();render()},
 summary(){const s=load(),T=t0();const tin=totals(s.debts,'in'),tout=totals(s.debts,'out');const over=s.debts.filter(d=>!d.done&&dueInfo(d,T).k=='over').length;
  const v=tin.UZS>0?fmt(tin.UZS,'UZS'):fmtAll(tin);const extra=CURS.filter(c=>c!='UZS'&&tin[c]>0&&tin.UZS>0).map(c=>fmt(tin[c],c));
  return{value:v,label:'menga qarzdor'+(extra.length?' (+ '+extra.join(', ')+')':'')+' · men qarzdorman: '+fmtAll(tout)+(over?' · '+over+' ta muddati o‘tgan':'')}},
 _t:{paidOf,restOf,dueInfo,totals,balance,ledger,sortDebts,remindText,fmt,seed,fix}
});
})();
