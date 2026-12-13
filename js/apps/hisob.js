/* ====== Hisobni bo‘lish ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,addM,dayDiff,num,som,pnum,uid,OYLAR,HK,HKs,cap,fdate,fshort,PAL,debounce,toast,modal,confirmBox,promptBox,copy}=FI;
const K='hisob2';
const ROUNDS=[['0','Yo‘q'],['100','100'],['500','500'],['1000','1 000'],['5000','5 000']];
const P=v=>{const x=pnum(v);return isNaN(x)?0:x};

/* ================= HISOB-KITOB (sof funksiyalar) ================= */
/* butun so‘mlarni og‘irliklar bo‘yicha taqsimlash (eng katta qoldiq usuli) — yig‘indi aynan total bo‘ladi */
function alloc(total,weights){total=Math.round(total);const n=weights.length;if(!n)return[];let W=weights.reduce((a,b)=>a+(b>0?b:0),0);
 const w=W>0?weights.map(x=>x>0?x:0):weights.map(()=>1);if(W<=0)W=n;
 const raw=w.map(x=>total*x/W),fl=raw.map(Math.floor);let rem=total-fl.reduce((a,b)=>a+b,0);
 const ord=raw.map((x,i)=>[x-fl[i],i]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]);for(let k=0;rem>0;k=(k+1)%n,rem--)fl[ord[k][1]]++;return fl}
function quick(q){const T=Math.max(0,P(q.total));let disc=q.dT=='%'?T*P(q.disc)/100:P(q.disc);disc=Math.min(Math.max(0,disc),T);
 const B=T-disc,sv=B*P(q.svc)/100,tp=B*P(q.tip)/100,all=B+sv+tp;const n=Math.max(1,Math.round(P(q.n))),free=Math.min(n-1,Math.max(0,Math.round(P(q.free))));
 const payers=n-free,per=all/payers,R=+q.round||0,perR=R?Math.ceil(per/R-1e-9)*R:per,collected=perR*payers;
 return{T,disc,B,sv,tp,all,n,free,payers,per,perR,collected,extra:collected-all,R}}
/* ro‘yxat bo‘yicha: l:{people,items,svc,tip,disc,round} */
function listCalc(l){const ids=l.people.map(p=>p.id);const res={};l.people.forEach(p=>res[p.id]={p,items:[],sub:0});
 let total=0;
 l.items.forEach(it=>{const cost=P(it.price)*Math.max(0,P(it.qty)||0);if(!(cost>0))return;total+=cost;
  const who=(it.who&&it.who.length?it.who.filter(id=>ids.includes(id)):ids);const w=who.length?who:ids;if(!w.length)return;
  const sh=cost/w.length;w.forEach(id=>{res[id].sub+=sh;res[id].items.push({name:it.name||'Nomsiz',share:sh,n:w.length,qty:P(it.qty),price:P(it.price)})})});
 const d=P(l.disc)/100,s=P(l.svc)/100,t=P(l.tip)/100,R=+l.round||0;
 const arr=Object.values(res).map(r=>{const dsc=r.sub*d,b=r.sub-dsc,sv=b*s,tp=b*t;return Object.assign(r,{disc:dsc,svc:sv,tip:tp,exact:b+sv+tp})});
 const exactTot=arr.reduce((a,r)=>a+r.exact,0);
 if(R)arr.forEach(r=>r.final=Math.ceil(r.exact/R-1e-9)*R);
 else{const f=alloc(Math.round(exactTot),arr.map(r=>r.exact));arr.forEach((r,i)=>r.final=f[i])}
 return{arr,sub:total,exactTot,finalTot:arr.reduce((a,r)=>a+r.final,0)}}
/* guruh: ulushlar */
function shares(e,members){const ids=members.map(m=>m.id);const who=(e.who||[]).filter(id=>ids.includes(id));const w=who.length?who:ids;const a=Math.round(+e.a||0);const o={};
 if(e.mode=='ex'){w.forEach(id=>o[id]=Math.round(+((e.sh||{})[id])||0));return o}
 const f=alloc(a,w.map(id=>e.mode=='sh'?+((e.sh||{})[id])||0:1));w.forEach((id,i)=>o[id]=f[i]);return o}
function balances(g){const b={},paid={},owe={};g.members.forEach(m=>{b[m.id]=0;paid[m.id]=0;owe[m.id]=0});
 g.exp.forEach(e=>{const a=Math.round(+e.a||0);if(b[e.payer]!=null){b[e.payer]+=a;paid[e.payer]+=a}const s=shares(e,g.members);Object.keys(s).forEach(id=>{if(b[id]!=null){b[id]-=s[id];owe[id]+=s[id]}})});
 (g.tr||[]).forEach(t=>{const a=Math.round(+t.a||0);if(b[t.from]!=null)b[t.from]+=a;if(b[t.to]!=null)b[t.to]-=a});
 return{b,paid,owe}}
function settle(b){const cr=[],db=[];Object.keys(b).forEach(id=>{if(b[id]>0)cr.push([id,b[id]]);else if(b[id]<0)db.push([id,-b[id]])});
 const out=[];cr.sort((x,y)=>y[1]-x[1]);db.sort((x,y)=>y[1]-x[1]);
 while(cr.length&&db.length){const c=cr[0],d=db[0],x=Math.min(c[1],d[1]);out.push({from:d[0],to:c[0],a:x});c[1]-=x;d[1]-=x;if(!c[1])cr.shift();if(!d[1])db.shift();
  cr.sort((x,y)=>y[1]-x[1]);db.sort((x,y)=>y[1]-x[1])}
 return out}

/* ================= HOLAT ================= */
function sample(){const m=['Ali','Vali','Gulnoza','Dilshod'].map(name=>({id:uid(),name}));const [a,v,g,d]=m.map(x=>x.id);const t=new Date();const dd=k=>ds(addD(t,-k));
 const lp=['Ali','Vali','Gulnoza'].map(name=>({id:uid(),name}));
 return{tab:'q',
  q:{total:'480 000',svc:'10',tip:'0',dT:'%',disc:'0',n:'4',free:'0',round:'1000'},
  l:{people:lp,svc:'10',tip:'0',disc:'0',round:'0',items:[
   {id:uid(),name:'Osh',price:'45 000',qty:'2',who:[]},{id:uid(),name:'Shashlik',price:'18 000',qty:'4',who:[lp[0].id,lp[1].id]},
   {id:uid(),name:'Salat',price:'32 000',qty:'1',who:[lp[2].id]},{id:uid(),name:'Choy',price:'15 000',qty:'1',who:[]},{id:uid(),name:'Non',price:'5 000',qty:'3',who:[]}]},
  g:{cur:'',groups:[]},_g:{m,a,v,g,d,dd}}}
function load(){let s=S.get(K,null);if(s&&s.q&&s.l&&s.g){if(!s.tab)s.tab='q';s.g.groups.forEach(fixG);return s}
 s=sample();const {m,a,v,g,d,dd}=s._g;delete s._g;
 const gr={id:uid(),name:'Samarqand sayohati',members:m,tr:[],exp:[
  {id:uid(),d:dd(6),n:'Poyezd chiptalari (Afrosiyob)',a:1360000,payer:a,mode:'eq',who:[],sh:{}},
  {id:uid(),d:dd(6),n:'Mehmonxona, 2 kecha',a:2400000,payer:v,mode:'eq',who:[],sh:{}},
  {id:uid(),d:dd(5),n:'Kechki ovqat',a:640000,payer:g,mode:'eq',who:[a,v,g],sh:{}},
  {id:uid(),d:dd(5),n:'Taksi',a:120000,payer:d,mode:'eq',who:[],sh:{}},
  {id:uid(),d:dd(4),n:'Registon chiptalari',a:260000,payer:a,mode:'sh',who:[a,v,g,d],sh:{[a]:1,[v]:1,[g]:1,[d]:2}}]};
 s.g.groups=[gr];s.g.cur=gr.id;return s}
function fixG(g){if(!Array.isArray(g.members))g.members=[];if(!Array.isArray(g.exp))g.exp=[];if(!Array.isArray(g.tr))g.tr=[]}
let st,el;const save=()=>S.set(K,st);
const curG=()=>st.g.groups.find(g=>g.id==st.g.cur)||st.g.groups[0]||null;
const mN=(g,id)=>{const m=g.members.find(x=>x.id==id);return m?m.name:'?'};

const CSS=`<style>
#hisob .hb-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;align-items:start}
#hisob .grid:not(.g2){grid-template-columns:repeat(auto-fit,minmax(135px,1fr))}
#hisob .stat b{font-size:clamp(18px,2.2vw,26px)}
#hisob .hb-fl{display:flex;flex-direction:column;gap:6px;font-size:14px;color:var(--mut)}
#hisob .hb-step{display:flex;gap:6px}
#hisob .hb-step input{text-align:center;font-weight:700}
#hisob .hb-step button{width:44px;padding:0;flex:none;font-size:20px}
#hisob .hb-lines{width:100%}
#hisob .hb-lines td{padding:7px 4px}
#hisob .hb-pre{white-space:pre-wrap;background:var(--soft);border-radius:var(--r);padding:12px 14px;font:14px/1.5 'Geist Mono',ui-monospace,monospace;margin:0;overflow-wrap:anywhere}
#hisob .hb-item{border:1px solid var(--line);border-radius:var(--r);padding:10px 12px;margin-bottom:8px}
#hisob .hb-irow{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1.2fr) 70px auto 40px;gap:8px;align-items:center}
@media(max-width:560px){#hisob .hb-irow{grid-template-columns:minmax(0,1fr) 64px 40px}#hisob .hb-irow .nm{grid-column:1/-1}#hisob .hb-irow .tt{display:none}}
#hisob .hb-irow input{min-height:40px!important;padding:6px 10px!important}
#hisob .hb-who{margin-top:8px}
#hisob .hb-who .chip{min-height:36px}
#hisob .hb-pc{display:inline-flex;align-items:center;background:var(--soft);border-radius:20px;padding:0 2px 0 4px;min-height:40px}
#hisob .hb-pc button.nm{background:transparent;color:var(--ink);font-weight:600;min-height:36px;padding:4px 8px}
#hisob .hb-pc button.x{width:34px;min-height:34px;font-size:18px}
#hisob .hb-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}
#hisob .hb-card{background:var(--soft);border-radius:var(--r);padding:12px 14px}
#hisob .hb-card .tot{font-size:24px;font-weight:700;letter-spacing:-.01em;font-variant-numeric:tabular-nums}
#hisob .hb-card ul{list-style:none;padding:0;margin:8px 0 0;font-size:14px}
#hisob .hb-card li{display:flex;justify-content:space-between;gap:8px;padding:2px 0}
#hisob .hb-bal{display:grid;grid-template-columns:minmax(80px,1fr) minmax(0,2fr) auto;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)}
@media(max-width:560px){#hisob .hb-bal{grid-template-columns:minmax(0,1fr) auto}#hisob .hb-bal .hb-bb{grid-column:1/-1;order:3}}
#hisob .hb-bb{position:relative;height:12px;background:var(--soft);border-radius:6px}
#hisob .hb-bb::after{content:'';position:absolute;left:50%;top:-3px;bottom:-3px;width:1px;background:var(--mut)}
#hisob .hb-bb i{position:absolute;top:0;bottom:0;border-radius:6px}
#hisob .hb-tr{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--line)}
#hisob .hb-tr .who{font-size:17px}
#hisob .hb-h{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:4px 10px;align-items:center;padding:8px 4px;border-bottom:1px solid var(--line)}
#hisob .hb-h .amt{font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
#hisob .hb-h.tr{color:var(--mut)}
</style>`;

function init(sec){el=sec;st=load();if(!st.g.cur&&st.g.groups[0])st.g.cur=st.g.groups[0].id;save();
 el.innerHTML=CSS+`<div class="head"><div><h2>Hisobni bo‘lish</h2><p class="sub">Restoran hisobi, ro‘yxat bo‘yicha bo‘lish va sayohat yoki yotoqxona uchun umumiy xarajatlar.</p></div>
 <div class="seg" id="hb-tabs" role="tablist"><button type="button" data-tab="q">Tez bo‘lish</button><button type="button" data-tab="l">Ro‘yxat bo‘yicha</button><button type="button" data-tab="g">Guruh xarajatlari</button></div></div>
 <div id="hb-body"></div>`;
 $('hb-tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(!b)return;st.tab=b.dataset.tab;save();render()};
 const body=$('hb-body');
 body.addEventListener('click',onClick);
 body.addEventListener('input',onInput);
 body.addEventListener('change',onChange);
 body.addEventListener('submit',onSubmit);
 render()}
function render(){$$('#hb-tabs button').forEach(b=>{b.classList.toggle('on',b.dataset.tab==st.tab);b.setAttribute('aria-selected',b.dataset.tab==st.tab)});
 const b=$('hb-body');if(st.tab=='q'){b.innerHTML=formQ();calcQ()}else if(st.tab=='l'){b.innerHTML=formL();calcL()}else rG()}

/* ---------- TEZ BO‘LISH ---------- */
const inp=(k,v,o)=>{o=o||{};return`<input data-q="${k}" value="${esc(v)}" inputmode="${o.im||'decimal'}" autocomplete="off"${o.money?' data-money="1"':''}${o.lbl?` aria-label="${o.lbl}"`:''}${o.st?` style="${o.st}"`:''}>`};
const chips=(k,vals,cur,suf)=>`<div class="chips">${vals.map(v=>`<button type="button" class="chip${String(cur)==String(v)?' on':''}" data-qset="${k}" data-v="${v}">${num(+v)}${suf||''}</button>`).join('')}</div>`;
function formQ(){const q=st.q;return`<form id="hb-qf" autocomplete="off"><div class="hb-form">
 <label class="hb-fl">Hisob summasi (so‘m)${inp('total',q.total,{money:1,st:'font-size:22px;font-weight:700'})}</label>
 <div class="hb-fl">Xizmat haqi (%)${inp('svc',q.svc,{lbl:'Xizmat haqi foizi'})}${chips('svc',[0,10,12,15,20],q.svc)}</div>
 <div class="hb-fl">Choy puli (%)${inp('tip',q.tip,{lbl:'Choy puli foizi'})}${chips('tip',[0,5,10,15],q.tip)}</div>
 <div class="hb-fl">Chegirma<div class="row tight">${inp('disc',q.disc,{lbl:'Chegirma',st:'flex:1 1 90px;width:auto',money:q.dT=='sum'})}<div class="seg">${[['%','%'],['sum','so‘m']].map(([v,l])=>`<button type="button" data-qset="dT" data-v="${v}" class="${q.dT==v?'on':''}">${l}</button>`).join('')}</div></div></div>
 <div class="hb-fl">Odamlar soni<div class="hb-step"><button type="button" class="ghost" data-stp="n" data-d="-1" aria-label="Kamaytirish">−</button>${inp('n',q.n,{im:'numeric',lbl:'Odamlar soni'})}<button type="button" class="ghost" data-stp="n" data-d="1" aria-label="Ko‘paytirish">+</button></div></div>
 <div class="hb-fl">To‘lamaydiganlar (masalan, tug‘ilgan kun egasi)<div class="hb-step"><button type="button" class="ghost" data-stp="free" data-d="-1" aria-label="Kamaytirish">−</button>${inp('free',q.free,{im:'numeric',lbl:'To‘lamaydiganlar soni'})}<button type="button" class="ghost" data-stp="free" data-d="1" aria-label="Ko‘paytirish">+</button></div></div>
 <div class="hb-fl" style="grid-column:1/-1">Har bir kishi summasini yuqoriga yaxlitlash<div class="seg">${ROUNDS.map(([v,l])=>`<button type="button" data-qset="round" data-v="${v}" class="${q.round==v?'on':''}">${l}</button>`).join('')}</div></div>
 </div></form><div id="hb-qr" style="margin-top:20px"></div>`}
function calcQ(){const r=quick(st.q),box=$('hb-qr');if(!box)return;
 if(!(r.T>0)){box.innerHTML='<div class="empty">Hisob summasini kiriting.</div>';return}
 const L=[['Hisob',r.T]];if(r.disc)L.push(['Chegirma',-r.disc]);if(r.sv)L.push([`Xizmat haqi (${num(P(st.q.svc))}%)`,r.sv]);if(r.tp)L.push([`Choy puli (${num(P(st.q.tip))}%)`,r.tp]);
 box.innerHTML=`<div class="grid"><div class="stat hi"><small>Har bir kishi to‘laydi</small><b>${som(r.perR)}</b>${r.R&&Math.round(r.perR)!=Math.round(r.per)?`<small>aniq: ${som(r.per)}</small>`:''}</div>
  <div class="stat"><small>Jami to‘lanadi</small><b>${som(r.all)}</b></div><div class="stat"><small>To‘lovchilar</small><b>${r.payers} kishi</b><small>${r.free?r.n+' kishidan '+r.free+' tasi to‘lamaydi':'hamma teng'}</small></div>
  ${r.R&&r.extra>0.5?`<div class="stat"><small>Yaxlitlashdan ortiqcha</small><b class="ok">+${som(r.extra)}</b><small>yig‘iladi: ${som(r.collected)}</small></div>`:''}</div>
 <div class="grid g2" style="margin-top:16px"><div class="box"><b>Hisob tafsiloti</b><table class="hb-lines" style="margin-top:6px">${L.map(([l,v])=>`<tr><td>${l}</td><td class="n">${v<0?'−':''}${som(Math.abs(v))}</td></tr>`).join('')}
  <tr><td><b>Jami</b></td><td class="n"><b>${som(r.all)}</b></td></tr><tr><td>÷ ${r.payers} kishi</td><td class="n">${som(r.per)}</td></tr>${r.R?`<tr><td>Yaxlitlangan (${num(r.R)} gacha)</td><td class="n"><b>${som(r.perR)}</b></td></tr>`:''}</table></div>
  <div class="box"><div class="row between"><b>Ulashish uchun matn</b><button type="button" class="sm" data-act="qcopy">Nusxa olish</button></div><pre class="hb-pre" style="margin-top:8px" id="hb-qt">${esc(qText(r))}</pre></div></div>`}
function qText(r){const l=[`Hisob: ${som(r.T)}`];if(r.disc)l.push(`Chegirma: −${som(r.disc)}`);if(r.sv)l.push(`Xizmat haqi ${num(P(st.q.svc))}%: ${som(r.sv)}`);if(r.tp)l.push(`Choy puli ${num(P(st.q.tip))}%: ${som(r.tp)}`);
 l.push(`Jami: ${som(r.all)}`,`${r.payers} kishiga bo‘lindi${r.free?` (${r.free} kishi to‘lamaydi)`:''}`,`Har biri: ${som(r.perR)}`);if(r.R&&r.extra>0.5)l.push(`(yaxlitlash sababli ${som(r.extra)} ortiqcha yig‘iladi)`);return l.join('\n')}

/* ---------- RO‘YXAT BO‘YICHA ---------- */
function whoChips(it){const l=st.l,all=!it.who||!it.who.length;return`<div class="chips hb-who"><button type="button" class="chip${all?' on':''}" data-wall="${esc(it.id)}">Hamma</button>${l.people.map(p=>`<button type="button" class="chip${all||it.who.includes(p.id)?' on':''}" data-wi="${esc(it.id)}" data-wp="${esc(p.id)}" aria-pressed="${all||it.who.includes(p.id)}">${esc(p.name)}</button>`).join('')}</div>`}
function itemRow(it){const t=P(it.price)*P(it.qty);return`<div class="hb-item" data-item="${esc(it.id)}"><div class="hb-irow">
 <input class="nm" data-li="${esc(it.id)}" data-f="name" value="${esc(it.name)}" placeholder="Taom nomi" aria-label="Nomi">
 <input data-li="${esc(it.id)}" data-f="price" value="${esc(it.price)}" inputmode="decimal" data-money="1" placeholder="Narxi" aria-label="Narxi">
 <input data-li="${esc(it.id)}" data-f="qty" value="${esc(it.qty)}" inputmode="decimal" placeholder="Soni" aria-label="Soni">
 <span class="tt small n" data-itot="${esc(it.id)}" style="white-space:nowrap;text-align:right">${num(t)}</span>
 <button type="button" class="x" data-idel="${esc(it.id)}" aria-label="O‘chirish">×</button></div>${whoChips(it)}</div>`}
function formL(){const l=st.l;return`<div class="box"><b>Kimlar bor</b><div class="chips" style="margin:10px 0">${l.people.map(p=>`<span class="hb-pc"><button type="button" class="nm" data-pren="${esc(p.id)}" title="Nomini o‘zgartirish">${esc(p.name)}</button><button type="button" class="x" data-pdel="${esc(p.id)}" aria-label="${esc(p.name)} ni o‘chirish">×</button></span>`).join('')||'<span class="muted small">Hali hech kim yo‘q</span>'}</div>
 <form class="row" data-form="padd" autocomplete="off"><input name="nm" placeholder="Ism, masalan: Sardor" aria-label="Ism"><button type="submit">Qo‘shish</button></form></div>
 <div class="hb-form" style="margin-top:14px">
  <label class="hb-fl">Xizmat haqi (%)<input data-lk="svc" value="${esc(l.svc)}" inputmode="decimal"></label>
  <label class="hb-fl">Choy puli (%)<input data-lk="tip" value="${esc(l.tip)}" inputmode="decimal"></label>
  <label class="hb-fl">Chegirma (%)<input data-lk="disc" value="${esc(l.disc)}" inputmode="decimal"></label>
  <div class="hb-fl">Yaxlitlash<div class="seg">${ROUNDS.map(([v,lb])=>`<button type="button" data-lset="round" data-v="${v}" class="${l.round==v?'on':''}">${lb}</button>`).join('')}</div></div></div>
 <h3>Taomlar va narsalar</h3><p class="muted small" style="margin-top:-6px">Har bir taom kimlarga tegishli ekanini belgilang. “Hamma” — barchaga teng bo‘linadi.</p>
 <div id="hb-items">${l.items.map(itemRow).join('')}</div>
 <form class="hb-item" data-form="iadd" autocomplete="off" style="border-style:dashed"><div class="hb-irow"><input class="nm" name="nm" placeholder="Yangi taom nomi" aria-label="Yangi taom nomi"><input name="pr" inputmode="decimal" placeholder="Narxi" aria-label="Narxi"><input name="qt" inputmode="decimal" value="1" aria-label="Soni"><span class="tt"></span><button type="submit" class="x" aria-label="Qo‘shish" style="color:var(--acc);font-size:24px">+</button></div><div class="tiny muted" style="margin-top:6px">Enter — qo‘shish</div></form>
 <div id="hb-lr" style="margin-top:18px"></div>`}
function calcL(){const box=$('hb-lr');if(!box)return;const l=st.l;
 if(!l.people.length){box.innerHTML='<div class="empty">Avval odamlarni qo‘shing.</div>';return}
 const R=listCalc(l);if(!(R.sub>0)){box.innerHTML='<div class="empty">Taomlar narxini kiriting.</div>';return}
 const d=P(l.disc),s=P(l.svc),t=P(l.tip);
 box.innerHTML=`<div class="grid"><div class="stat hi"><small>Jami to‘lanadi</small><b>${som(R.finalTot)}</b>${Math.abs(R.finalTot-R.exactTot)>=1?`<small>aniq: ${som(R.exactTot)}</small>`:''}</div><div class="stat"><small>Taomlar</small><b>${som(R.sub)}</b></div>
  ${d?`<div class="stat"><small>Chegirma ${num(d)}%</small><b>−${som(R.sub*d/100)}</b></div>`:''}${s||t?`<div class="stat"><small>Xizmat + choy puli</small><b>${som(R.arr.reduce((a,r)=>a+r.svc+r.tip,0))}</b></div>`:''}</div>
 <div class="row between" style="margin:18px 0 10px"><h3 style="margin:0">Kim qancha to‘laydi</h3><button type="button" class="sm" data-act="lcopy">Nusxa olish</button></div>
 <div class="hb-cards">${R.arr.map(r=>`<div class="hb-card"><div class="row between"><b>${esc(r.p.name)}</b><span class="tot">${num(r.final)}</span></div>
  <ul>${r.items.map(i=>`<li><span>${esc(i.name)}${i.n>1?` <span class="muted tiny">÷${i.n}</span>`:''}</span><span>${num(Math.round(i.share))}</span></li>`).join('')||'<li class="muted">Hech narsa belgilanmagan</li>'}
  ${r.disc?`<li class="muted"><span>Chegirma</span><span>−${num(Math.round(r.disc))}</span></li>`:''}${r.svc?`<li class="muted"><span>Xizmat haqi</span><span>${num(Math.round(r.svc))}</span></li>`:''}${r.tip?`<li class="muted"><span>Choy puli</span><span>${num(Math.round(r.tip))}</span></li>`:''}</ul></div>`).join('')}</div>`;
 box._txt=()=>{const lines=[`Hisob: ${som(R.finalTot)}`+(d?` (chegirma ${num(d)}%)`:'')+(s?`, xizmat ${num(s)}%`:'')+(t?`, choy puli ${num(t)}%`:''),''];R.arr.forEach(r=>{lines.push(`${r.p.name}: ${som(r.final)}`);r.items.forEach(i=>lines.push(`  - ${i.name}${i.n>1?' (÷'+i.n+')':''}: ${num(Math.round(i.share))}`))});return lines.join('\n')}}

/* ---------- GURUH XARAJATLARI ---------- */
function rG(){const b=$('hb-body'),g=curG();
 const top=`<div class="row" style="margin-bottom:14px"><select id="hb-gsel" aria-label="Guruh" style="flex:1 1 200px;width:auto">${st.g.groups.map(x=>`<option value="${esc(x.id)}"${g&&x.id==g.id?' selected':''}>${esc(x.name)}</option>`).join('')}</select>
  <button type="button" class="ghost sm" data-act="gnew">Yangi guruh</button>${g?`<button type="button" class="ghost sm" data-act="gren">Nomini o‘zgartirish</button><button type="button" class="danger sm" data-act="gdel">O‘chirish</button>`:''}</div>`;
 if(!g){b.innerHTML=top+'<div class="empty">Guruh yo‘q. Sayohat, yotoqxona yoki to‘y uchun “Yangi guruh” yarating.</div>';return}
 const {b:bal,paid,owe}=balances(g),plan=settle(bal),tot=g.exp.reduce((a,e)=>a+(+e.a||0),0),mx=Math.max(1,...Object.values(bal).map(Math.abs));
 const hist=g.exp.map(e=>({k:'e',d:e.d,o:e})).concat(g.tr.map(t=>({k:'t',d:t.d,o:t}))).sort((a,b)=>b.d.localeCompare(a.d));
 b.innerHTML=top+`<div class="box"><b>A’zolar</b><div class="chips" style="margin:10px 0">${g.members.map(m=>`<span class="hb-pc"><button type="button" class="nm" data-mren="${esc(m.id)}" title="Nomini o‘zgartirish">${esc(m.name)}</button><button type="button" class="x" data-mdel="${esc(m.id)}" aria-label="${esc(m.name)} ni o‘chirish">×</button></span>`).join('')||'<span class="muted small">Hali a’zo yo‘q</span>'}</div>
 <form class="row" data-form="madd" autocomplete="off"><input name="nm" placeholder="Ism" aria-label="A’zo ismi"><button type="submit">A’zo qo‘shish</button></form></div>
 <div class="grid" style="margin-top:14px"><div class="stat hi"><small>Jami xarajat</small><b>${som(tot)}</b></div><div class="stat"><small>Kishi boshiga o‘rtacha</small><b>${som(g.members.length?tot/g.members.length:0)}</b></div><div class="stat"><small>Yozuvlar</small><b>${g.exp.length} ta</b><small>${g.tr.length?g.tr.length+' ta o‘tkazma':''}</small></div></div>
 <div class="row" style="margin-top:14px"><button type="button" data-act="eadd"${g.members.length?'':' disabled'}>Xarajat qo‘shish</button><button type="button" class="ghost" data-act="tadd"${g.members.length>1?'':' disabled'}>O‘tkazma qayd etish</button><button type="button" class="ghost" data-act="gcopy">Hisobotni nusxalash</button></div>
 <div class="grid g2" style="margin-top:6px"><div><h3>Balanslar</h3>${g.members.map(m=>{const v=bal[m.id],w=Math.abs(v)/mx*50;return`<div class="hb-bal"><span><b>${esc(m.name)}</b><div class="tiny muted">to‘ladi ${num(paid[m.id])} · ulushi ${num(owe[m.id])}</div></span><div class="hb-bb"><i style="${v>=0?'left:50%':'right:50%'};width:${w}%;background:${v>=0?'var(--ok)':'var(--bad)'}"></i></div><b class="${v>0?'ok':v<0?'bad':'muted'}" style="white-space:nowrap">${v>0?'+':v<0?'−':''}${num(Math.abs(v))}</b></div>`}).join('')}
  <p class="tiny muted">+ — qaytarib olishi kerak, − — qarzdor.</p></div>
  <div><h3>Hisob-kitob</h3>${plan.length?plan.map(t=>`<div class="hb-tr"><span class="who"><b>${esc(mN(g,t.from))}</b> → <b>${esc(mN(g,t.to))}</b>: <b class="acc">${som(t.a)}</b></span><button type="button" class="sm" data-pay="${esc(t.from)}|${esc(t.to)}|${t.a}">To‘landi</button></div>`).join('')+`<p class="tiny muted">${plan.length} ta o‘tkazma bilan hamma hisob yopiladi.</p>`:`<div class="empty" style="padding:20px">${g.exp.length?'Hammasi hisob-kitob qilingan.':'Xarajat qo‘shing — kim kimga qancha to‘lashi shu yerda chiqadi.'}</div>`}</div></div>
 <h3>Tarix</h3>${hist.length?hist.map(h=>h.k=='e'?`<div class="hb-h" data-eid="${esc(h.o.id)}"><span><b>${esc(h.o.n||'Xarajat')}</b><div class="tiny muted">${fshort(pd(h.o.d))} · ${esc(mN(g,h.o.payer))} to‘ladi · ${h.o.mode=='ex'?'aniq summalar':h.o.mode=='sh'?'ulushlar bo‘yicha':(h.o.who&&h.o.who.length&&h.o.who.length<g.members.length?h.o.who.map(id=>mN(g,id)).join(', '):'hamma')+' teng'}</div></span><span class="amt">${num(h.o.a)}</span><span class="row tight" style="flex-wrap:nowrap"><button type="button" class="x" data-eed="${esc(h.o.id)}" aria-label="Tahrirlash" title="Tahrirlash"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg></button><button type="button" class="x" data-edel="${esc(h.o.id)}" aria-label="O‘chirish">×</button></span></div>`
  :`<div class="hb-h tr"><span>${esc(mN(g,h.o.from))} → ${esc(mN(g,h.o.to))} <span class="tiny">· ${fshort(pd(h.o.d))} · o‘tkazma</span></span><span class="amt">${num(h.o.a)}</span><button type="button" class="x" data-tdel="${esc(h.o.id)}" aria-label="O‘chirish">×</button></div>`).join(''):'<div class="empty">Hali yozuv yo‘q.</div>'}`}
function gText(g){const {b:bal}=balances(g),plan=settle(bal),tot=g.exp.reduce((a,e)=>a+(+e.a||0),0);
 const l=[`${g.name} — hisob-kitob`,`Jami xarajat: ${som(tot)} (${g.exp.length} ta), kishi boshiga ~${som(g.members.length?tot/g.members.length:0)}`,'','Xarajatlar:'];
 g.exp.slice().sort((a,b)=>a.d.localeCompare(b.d)).forEach(e=>l.push(`  ${fshort(pd(e.d))} ${e.n||'Xarajat'} — ${som(e.a)} (${mN(g,e.payer)})`));
 l.push('','Balanslar:');g.members.forEach(m=>l.push(`  ${m.name}: ${bal[m.id]>0?'+':bal[m.id]<0?'−':''}${som(Math.abs(bal[m.id]))}`));
 l.push('','Kim kimga to‘laydi:');if(plan.length)plan.forEach(t=>l.push(`  ${mN(g,t.from)} → ${mN(g,t.to)}: ${som(t.a)}`));else l.push('  Hammasi hisob-kitob qilingan');return l.join('\n')}
async function expModal(g,e,isNew){let mode=e.mode||'eq';let who=new Set(e.who&&e.who.length?e.who:g.members.map(m=>m.id));const sh=Object.assign({},e.sh||{});
 const body=document.createElement('div');
 const draw=()=>{const a=Math.round(P(body.querySelector('#hb-ea')?body.querySelector('#hb-ea').value:e.a));
  body.querySelector('#hb-ep').innerHTML=g.members.map(m=>{const on=who.has(m.id);return`<label class="ck" style="justify-content:space-between;border-bottom:1px solid var(--line)"><span style="display:flex;gap:10px;align-items:center"><input type="checkbox" data-wm="${esc(m.id)}"${on?' checked':''}>${esc(m.name)}</span>${mode=='eq'?`<span class="muted small" data-eqv="${esc(m.id)}"></span>`:`<input data-shm="${esc(m.id)}" inputmode="decimal" value="${esc(sh[m.id]!=null&&sh[m.id]!==''?(mode=='ex'&&!isNaN(+sh[m.id])?num(+sh[m.id]):sh[m.id]):(mode=='sh'?1:''))}" style="width:130px;flex:none"${on?'':' disabled'} aria-label="${esc(m.name)} ${mode=='sh'?'ulushi':'summasi'}">`}</label>`}).join('');
  $$('[data-mode]',body).forEach(x=>x.classList.toggle('on',x.dataset.mode==mode));upd()};
 const upd=()=>{const a=Math.round(P(body.querySelector('#hb-ea').value));const ids=g.members.map(m=>m.id).filter(id=>who.has(id));const info=body.querySelector('#hb-einfo');
  if(mode=='eq'){const f=alloc(a,ids.map(()=>1));$$('[data-eqv]',body).forEach(s=>{const k=ids.indexOf(s.dataset.eqv);s.textContent=k>=0?num(f[k]):''});info.textContent=ids.length?`Har biriga ~${som(a/ids.length)}`:'Kamida bitta ishtirokchini belgilang'}
  else if(mode=='sh'){const w=ids.map(id=>P(sh[id]));const f=alloc(a,w);info.textContent=ids.map((id,i)=>`${mN(g,id)}: ${num(f[i])}`).join(' · ')}
  else{const s=ids.reduce((x,id)=>x+Math.round(P(sh[id])),0);const left=a-s;info.innerHTML=left==0?'<span class="ok">Summalar mos keldi</span>':`<span class="${left<0?'bad':'warn'}">${left>0?'Taqsimlanmagan: '+som(left):'Ortiqcha: '+som(-left)}</span>`}};
 body.innerHTML=`<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">
  <label class="f" style="grid-column:1/-1">Nima uchun<input id="hb-en" value="${esc(e.n||'')}" placeholder="Masalan: Kechki ovqat"></label>
  <label class="f">Summa (so‘m)<input id="hb-ea" inputmode="decimal" value="${e.a?num(e.a):''}"></label>
  <label class="f">Kim to‘ladi<select id="hb-epy">${g.members.map(m=>`<option value="${esc(m.id)}"${m.id==e.payer?' selected':''}>${esc(m.name)}</option>`).join('')}</select></label>
  <label class="f">Sana<input type="date" id="hb-ed" value="${esc(e.d||today())}"></label></div>
  <div class="seg" style="margin:14px 0 6px">${[['eq','Teng'],['ex','Aniq summa'],['sh','Ulush']].map(([k,l])=>`<button type="button" data-mode="${k}">${l}</button>`).join('')}</div>
  <div class="row between tiny muted"><span>Kimlar uchun</span><span><button type="button" class="link" data-wa="1">Hammasi</button> · <button type="button" class="link" data-wa="0">Hech kim</button></span></div>
  <div id="hb-ep"></div><p class="small" id="hb-einfo" style="margin:8px 0 0"></p>`;
 const v=await modal(isNew?'Xarajat qo‘shish':'Xarajatni tahrirlash',body,[{label:'Bekor',value:null,cls:'ghost'},{label:'Saqlash',value:()=>({n:body.querySelector('#hb-en').value.trim(),a:Math.round(P(body.querySelector('#hb-ea').value)),payer:body.querySelector('#hb-epy').value,d:body.querySelector('#hb-ed').value||today(),mode,who:g.members.map(m=>m.id).filter(id=>who.has(id)),sh:mode=='eq'?{}:Object.fromEntries(g.members.filter(m=>who.has(m.id)).map(m=>[m.id,mode=='ex'?Math.round(P(sh[m.id])):P(sh[m.id])]))})}],
  {enter:true,onOpen(){draw();
   body.addEventListener('click',ev=>{const mb=ev.target.closest('[data-mode]');if(mb){mode=mb.dataset.mode;if(mode=='ex'){const ids=g.members.map(m=>m.id).filter(id=>who.has(id));const f=alloc(Math.round(P(body.querySelector('#hb-ea').value)),ids.map(()=>1));ids.forEach((id,i)=>sh[id]=f[i])}else if(mode=='sh')g.members.forEach(m=>{if(!(P(sh[m.id])>0)||P(sh[m.id])>100)sh[m.id]=1});draw();return}
    const wa=ev.target.closest('[data-wa]');if(wa){who=new Set(wa.dataset.wa=='1'?g.members.map(m=>m.id):[]);draw()}});
   body.addEventListener('input',ev=>{const t=ev.target;if(t.dataset.shm){sh[t.dataset.shm]=t.value;upd()}else if(t.id=='hb-ea')upd()});
   body.addEventListener('change',ev=>{const t=ev.target;if(t.dataset.wm){t.checked?who.add(t.dataset.wm):who.delete(t.dataset.wm);const inp=body.querySelector(`[data-shm="${t.dataset.wm}"]`);if(inp)inp.disabled=!t.checked;upd()}})}});
 if(!v)return null;
 const err=!(v.a>0)?'Summani kiriting':!v.who.length?'Kamida bitta ishtirokchini belgilang':v.mode=='ex'&&Object.values(v.sh).reduce((a,b)=>a+b,0)!=v.a?'Aniq summalar yig‘indisi umumiy summaga teng emas':v.mode=='sh'&&!(Object.values(v.sh).reduce((a,b)=>a+b,0)>0)?'Ulushlar 0 dan katta bo‘lsin':'';
 if(err){toast(err);return expModal(g,Object.assign({},e,v),isNew)}
 return v}
async function trModal(g){const ms=g.members;const body=`<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))"><label class="f">Kim berdi<select id="hb-tf">${ms.map(m=>`<option value="${esc(m.id)}">${esc(m.name)}</option>`).join('')}</select></label>
 <label class="f">Kimga<select id="hb-tt">${ms.map((m,i)=>`<option value="${esc(m.id)}"${i==1?' selected':''}>${esc(m.name)}</option>`).join('')}</select></label>
 <label class="f">Summa (so‘m)<input id="hb-ta" inputmode="decimal"></label><label class="f">Sana<input type="date" id="hb-td" value="${today()}"></label></div>`;
 const v=await modal('O‘tkazmani qayd etish',body,[{label:'Bekor',value:null,cls:'ghost'},{label:'Saqlash',value:m=>({from:m.querySelector('#hb-tf').value,to:m.querySelector('#hb-tt').value,a:Math.round(P(m.querySelector('#hb-ta').value)),d:m.querySelector('#hb-td').value||today()})}],{enter:true});
 if(!v)return;if(v.from==v.to||!(v.a>0)){toast('Ikki xil kishi va summani kiriting');return}
 const t=Object.assign({id:uid()},v);g.tr.push(t);save();rG();toast('O‘tkazma qayd etildi',{undo:()=>{g.tr=g.tr.filter(x=>x.id!=t.id);save();rG()}})}

/* ---------- hodisalar ---------- */
function onInput(e){const T=e.target;
 if(T.dataset.q){st.q[T.dataset.q]=T.value;save();calcQ();
  const k=T.dataset.q;if(k=='svc'||k=='tip')$$(`[data-qset="${k}"]`).forEach(b=>b.classList.toggle('on',P(b.dataset.v)==P(T.value)&&T.value!==''));return}
 if(T.dataset.lk){st.l[T.dataset.lk]=T.value;save();calcL();return}
 if(T.dataset.li){const it=st.l.items.find(x=>x.id==T.dataset.li);if(it){it[T.dataset.f]=T.value;save();const tt=$$(`[data-itot="${T.dataset.li}"]`)[0];if(tt)tt.textContent=num(P(it.price)*P(it.qty));calcL()}return}}
function onChange(e){const T=e.target;
 if(T.dataset.money){const v=pnum(T.value);if(!isNaN(v)&&v>=0){T.value=num(v);if(T.dataset.q)st.q[T.dataset.q]=T.value;if(T.dataset.li){const it=st.l.items.find(x=>x.id==T.dataset.li);if(it)it[T.dataset.f]=T.value}save()}}
 if(T.id=='hb-gsel'){st.g.cur=T.value;save();rG()}}
function onSubmit(e){e.preventDefault();const f=e.target,k=f.dataset.form;
 if(f.id=='hb-qf'){calcQ();return}
 if(k=='padd'){const nm=f.nm.value.trim();if(!nm)return;st.l.people.push({id:uid(),name:nm});save();render();focusF('padd');return}
 if(k=='iadd'){const nm=f.nm.value.trim(),pr=P(f.pr.value),qt=P(f.qt.value)||1;if(!(pr>0)){toast('Narxini kiriting');f.pr.focus();return}
  st.l.items.push({id:uid(),name:nm||'Taom',price:num(pr),qty:String(qt),who:[]});save();render();focusF('iadd');return}
 if(k=='madd'){const g=curG(),nm=f.nm.value.trim();if(!g||!nm)return;if(g.members.some(m=>m.name.toLowerCase()==nm.toLowerCase())){toast('Bu ism bor');return}g.members.push({id:uid(),name:nm});save();rG();focusF('madd')}}
const focusF=k=>{const i=$$(`#hb-body form[data-form="${k}"] input`)[0];if(i)i.focus()};
async function onClick(e){const T=e.target;let b;
 /* tez */
 if((b=T.closest('[data-qset]'))){st.q[b.dataset.qset]=b.dataset.v;save();const f=$('hb-body');f.innerHTML=formQ();calcQ();return}
 if((b=T.closest('[data-stp]'))){const k=b.dataset.stp,v=Math.round(P(st.q[k]))+(+b.dataset.d);const n=Math.max(1,Math.round(P(st.q.n)));
  st.q[k]=String(k=='n'?Math.max(1,Math.min(200,v)):Math.max(0,Math.min(n-1,v)));if(k=='n'&&P(st.q.free)>P(st.q.n)-1)st.q.free=String(Math.max(0,P(st.q.n)-1));save();
  $$('[data-q="n"]')[0].value=st.q.n;$$('[data-q="free"]')[0].value=st.q.free;calcQ();return}
 if((b=T.closest('[data-act]'))){const a=b.dataset.act;
  if(a=='qcopy')return copy(qText(quick(st.q)),b);
  if(a=='lcopy'){const r=$('hb-lr');if(r._txt)copy(r._txt(),b);return}
  const g=curG();
  if(a=='gnew'){const nm=await promptBox('Yangi guruh nomi','','Masalan: Yotoqxona, dekabr');if(!nm||!nm.trim())return;const ng={id:uid(),name:nm.trim(),members:g?g.members.map(m=>({id:uid(),name:m.name})):[],exp:[],tr:[]};st.g.groups.push(ng);st.g.cur=ng.id;save();rG();toast(g&&g.members.length?'Guruh yaratildi (a’zolar oldingi guruhdan olindi)':'Guruh yaratildi');return}
  if(!g)return;
  if(a=='gren'){const nm=await promptBox('Guruh nomi',g.name);if(nm&&nm.trim()){g.name=nm.trim();save();rG()}return}
  if(a=='gdel'){const i=st.g.groups.indexOf(g);st.g.groups.splice(i,1);st.g.cur=(st.g.groups[0]||{}).id||'';save();rG();toast(`“${g.name}” o‘chirildi`,{undo:()=>{st.g.groups.splice(i,0,g);st.g.cur=g.id;save();rG()}});return}
  if(a=='eadd'){const v=await expModal(g,{payer:g.members[0].id,mode:'eq',who:[],d:today()},true);if(!v)return;const ex=Object.assign({id:uid()},v);g.exp.push(ex);save();rG();toast('Xarajat qo‘shildi: '+som(ex.a),{undo:()=>{g.exp=g.exp.filter(x=>x.id!=ex.id);save();rG()}});return}
  if(a=='tadd')return trModal(g);
  if(a=='gcopy')return copy(gText(g),b);return}
 /* ro‘yxat */
 if((b=T.closest('[data-lset]'))){st.l[b.dataset.lset]=b.dataset.v;save();$$('[data-lset]').forEach(x=>x.classList.toggle('on',x.dataset.v==b.dataset.v));calcL();return}
 if((b=T.closest('[data-wall]'))){const it=st.l.items.find(x=>x.id==b.dataset.wall);if(it){it.who=[];save();rItem(it)}return}
 if((b=T.closest('[data-wi]'))){const it=st.l.items.find(x=>x.id==b.dataset.wi);if(!it)return;const all=st.l.people.map(p=>p.id);let w=it.who&&it.who.length?it.who.filter(id=>all.includes(id)):all.slice();const p=b.dataset.wp;
  if(w.includes(p)){if(w.length==1){toast('Kamida bitta kishi belgilansin');return}w=w.filter(x=>x!=p)}else w.push(p);
  it.who=w.length==all.length?[]:w;save();rItem(it);return}
 if((b=T.closest('[data-idel]'))){const i=st.l.items.findIndex(x=>x.id==b.dataset.idel);if(i<0)return;const it=st.l.items[i];st.l.items.splice(i,1);save();render();toast(`“${it.name}” o‘chirildi`,{undo:()=>{st.l.items.splice(i,0,it);save();render()}});return}
 if((b=T.closest('[data-pren]'))){const p=st.l.people.find(x=>x.id==b.dataset.pren);if(!p)return;const nm=await promptBox('Ism',p.name);if(nm&&nm.trim()){p.name=nm.trim();save();render()}return}
 if((b=T.closest('[data-pdel]'))){const i=st.l.people.findIndex(x=>x.id==b.dataset.pdel);if(i<0)return;const p=st.l.people[i];const snap=JSON.stringify(st.l);
  st.l.people.splice(i,1);st.l.items.forEach(it=>{if(it.who&&it.who.length){it.who=it.who.filter(x=>x!=p.id);}});save();render();toast(`${p.name} o‘chirildi`,{undo:()=>{st.l=JSON.parse(snap);save();render()}});return}
 /* guruh */
 const g=curG();if(!g)return;
 if((b=T.closest('[data-mren]'))){const m=g.members.find(x=>x.id==b.dataset.mren);if(!m)return;const nm=await promptBox('Ism',m.name);if(nm&&nm.trim()){m.name=nm.trim();save();rG()}return}
 if((b=T.closest('[data-mdel]'))){const id=b.dataset.mdel;const used=g.exp.some(e=>e.payer==id||Object.keys(shares(e,g.members)).includes(id))||g.tr.some(t=>t.from==id||t.to==id);
  if(used){toast('Bu a’zo xarajatlarda ishtirok etgan — avval o‘sha yozuvlarni o‘zgartiring');return}
  const i=g.members.findIndex(x=>x.id==id);const m=g.members[i];g.members.splice(i,1);g.exp.forEach(e=>{if(e.who)e.who=e.who.filter(x=>x!=id)});save();rG();toast(`${m.name} o‘chirildi`,{undo:()=>{g.members.splice(i,0,m);save();rG()}});return}
 if((b=T.closest('[data-pay]'))){const [from,to,a]=b.dataset.pay.split('|');const t={id:uid(),from,to,a:+a,d:today()};g.tr.push(t);save();rG();toast(`${mN(g,from)} → ${mN(g,to)}: ${som(+a)} to‘landi`,{undo:()=>{g.tr=g.tr.filter(x=>x.id!=t.id);save();rG()}});return}
 if((b=T.closest('[data-eed]'))){const ex=g.exp.find(x=>x.id==b.dataset.eed);if(!ex)return;const v=await expModal(g,Object.assign({},ex),false);if(!v)return;const old=Object.assign({},ex);Object.assign(ex,v);save();rG();toast('Saqlandi',{undo:()=>{Object.assign(ex,old);save();rG()}});return}
 if((b=T.closest('[data-edel]'))){const i=g.exp.findIndex(x=>x.id==b.dataset.edel);if(i<0)return;const ex=g.exp[i];g.exp.splice(i,1);save();rG();toast(`“${ex.n||'Xarajat'}” o‘chirildi`,{undo:()=>{g.exp.splice(i,0,ex);save();rG()}});return}
 if((b=T.closest('[data-tdel]'))){const i=g.tr.findIndex(x=>x.id==b.dataset.tdel);if(i<0)return;const t=g.tr[i];g.tr.splice(i,1);save();rG();toast('O‘tkazma o‘chirildi',{undo:()=>{g.tr.splice(i,0,t);save();rG()}});return}}
function rItem(it){const box=$$(`#hisob [data-item="${it.id}"] .hb-who`)[0];if(box)box.outerHTML=whoChips(it);calcL()}

FI.app('hisob',{init,
 onShow(){if(st&&st.tab=='g')rG()},
 summary(){const s=load();const g=s.g.groups.find(x=>x.id==s.g.cur)||s.g.groups[0];
  if(g&&g.exp.length){const n=settle(balances(g).b).length;return{value:n?n+' ta o‘tkazma':'Yopilgan',label:g.name+(n?' · hisob-kitob kutilmoqda':' · hamma hisob-kitob qilgan')}}
  const r=quick(s.q);return{value:r.T>0?som(r.perR):'—',label:r.T>0?'har biriga · '+r.payers+' kishi':'hisobni bo‘lish'}},
 _t:{alloc,quick,listCalc,shares,balances,settle}});
})();
