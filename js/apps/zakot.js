/* ====== Zakot kalkulyatori — zakot, nisob, fitr sadaqasi, fidya, hawl ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,dayDiff,num,som,pnum,uid,fdate,toast,confirmBox,promptBox,copy}=FI;
const K='zakot';
const NISAB_G=85,NISAB_S=595,RATE=0.025,HAWL=354;
const GPROBA=[999,958,916,875,750,585,500,375],SPROBA=[999,925,875,830,800];
const FIELDS=[['cash','Naqd pul','Uydagi so‘m va valyuta (so‘mga aylantirib)'],['bank','Bank hisoblari va kartalar','Omonatlar, karta qoldiqlari, elektron hamyonlar'],['goods','Savdo mollari','Sotish uchun olingan tovarlar (sotuv narxida)'],['recv','Olinadigan qarzlar','Qaytishiga ishonchingiz komil bo‘lgan qarzlar'],['inv','Investitsiyalar','Aksiyalar, savdo maqsadidagi ulushlar, kriptovalyuta'],['other','Boshqa mol-mulk','Zakot tushadigan boshqa boyliklar']];
const TABS=[['z','Zakot'],['f','Fitr sadaqasi'],['fd','Fidya'],['h','Hawl (bir yil)'],['hist','Tarix']];

/* ================= sof mantiq ================= */
const n0=v=>{const x=pnum(v);return isFinite(x)&&x>0?x:0};
const pureG=rows=>(rows||[]).reduce((a,r)=>a+n0(r.g)*(n0(r.p)||999)/999,0);
/* inp: {cash,bank,goods,recv,inv,other,debt,gold:[{g,p}],silver:[{g,p}]}, pr:{gold,silver} (999 proba, 1 g narxi), basis:'gold'|'silver' */
function calc(inp,pr,basis){const gp=n0(pr.gold),sp=n0(pr.silver);const gG=pureG(inp.gold),sG=pureG(inp.silver);
 const rows=FIELDS.map(([k,n])=>({k,n,v:n0(inp[k])}));rows.splice(2,0,{k:'usd',n:'Dollar ($'+num(n0(inp.usd))+')',v:n0(inp.usd)*n0(pr.usd)},{k:'gold',n:'Oltin ('+num(gG,2)+' g sof)',v:gG*gp},{k:'silver',n:'Kumush ('+num(sG,2)+' g sof)',v:sG*sp});
 const assets=rows.reduce((a,r)=>a+r.v,0),debt=n0(inp.debt),net=assets-debt;
 const nisab=basis=='silver'?NISAB_S*sp:NISAB_G*gp;const reached=nisab>0&&net>=nisab;
 return{rows,assets,debt,net,nisab,reached,zakat:reached?net*RATE:0,goldG:gG,silverG:sG,gap:Math.max(0,nisab-net)}}
const probaPrice=(p999,proba)=>n0(p999)*proba/999;
const fitr=(amt,n)=>n0(amt)*Math.max(0,Math.round(n0(n)));
const fidya=(days,amt)=>Math.max(0,Math.round(n0(days)))*n0(amt);
function hawlEnd(start){const d=pd(start);return addD(d,HAWL)}
let hfmt=null;try{hfmt=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'numeric',year:'numeric',timeZone:'UTC'})}catch(e){}
const HOY=['Muharram','Safar','Rabiul avval','Rabiul oxir','Jumodul avval','Jumodul oxir','Rajab','Sha’bon','Ramazon','Shavvol','Zulqa’da','Zulhijja'];
function hijriTxt(d){if(!hfmt)return'';try{const p={};hfmt.formatToParts(new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate(),12))).forEach(x=>p[x.type]=x.value);const m=parseInt(p.month);return m>=1&&m<=12?parseInt(p.day)+' '+HOY[m-1]+' '+parseInt(p.year)+' h.':''}catch(e){return''}}

/* ================= holat ================= */
function seed(){return{tab:'z',basis:'gold',pr:{gold:1550000,silver:20000,usd:12100},
 inp:{cash:'12000000',bank:'120000000',usd:'500',goods:'',recv:'5000000',inv:'',other:'',debt:'8000000',gold:[{g:'15',p:585}],silver:[]},pay:[],
 fitr:{lv:[['Bug‘doy','15000'],['Arpa','25000'],['Xurmo','60000'],['Mayiz','80000']],sel:0,n:'4'},fid:{days:'3',amt:'15000'},
 hawl:{start:ds(addD(new Date(),-200)),note:''},hist:[]}}
function load(){let s=S.get(K,null);if(!s||typeof s!='object')s=seed();const d=seed();s=Object.assign(d,s);
 s.pr=Object.assign(d.pr,s.pr||{});s.inp=Object.assign({},d.inp,s.inp||{});['gold','silver'].forEach(k=>{if(!Array.isArray(s.inp[k]))s.inp[k]=[]});
 s.fitr=Object.assign(seed().fitr,s.fitr||{});if(!Array.isArray(s.fitr.lv)||!s.fitr.lv.length)s.fitr.lv=seed().fitr.lv;s.fid=Object.assign(seed().fid,s.fid||{});s.hawl=Object.assign(seed().hawl,s.hawl||{});
 if(!Array.isArray(s.hist))s.hist=[];if(!Array.isArray(s.pay))s.pay=[];if(!TABS.some(t=>t[0]==s.tab))s.tab='z';if(s.basis!='silver')s.basis='gold';return s}
let st=null,el=null;
const save=()=>S.set(K,st);
const R=()=>calc(st.inp,st.pr,st.basis);

/* ================= UI ================= */
const CSS=`<style>
#zakot .zk-tabs{margin-bottom:16px}
#zakot .zk-wrap{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:20px;align-items:start}
#zakot .zk-res{position:sticky;top:12px;display:flex;flex-direction:column;gap:12px}
#zakot .zk-f{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:12px}
#zakot .zk-f label.f b{color:var(--ink);font-weight:600;font-size:15px}
#zakot .zk-sec{border:1px solid var(--line);border-radius:var(--r);padding:14px;display:flex;flex-direction:column;gap:12px}
#zakot .zk-sec>h3{margin:0;font-size:17px;display:flex;align-items:center;gap:8px}
#zakot .zk-mr{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,110px) 40px;gap:8px;align-items:end}
#zakot .zk-mr select{min-height:44px}
#zakot .zk-big{border-radius:16px;padding:18px;background:var(--ink);color:var(--bg)}
#zakot .zk-big small{color:light-dark(#b8bcc2,#5b6068)}
#zakot .zk-big b{display:block;font:700 clamp(30px,6vw,44px)/1.1 Geist,sans-serif;color:var(--acc);font-variant-numeric:tabular-nums;overflow-wrap:anywhere;letter-spacing:-.02em}
#zakot .zk-st{display:flex;gap:10px;align-items:center;border-radius:12px;padding:10px 14px;font-weight:600}
#zakot .zk-st.ok{background:color-mix(in srgb,var(--ok) 14%,transparent);color:var(--ok)}
#zakot .zk-st.no{background:var(--soft);color:var(--mut)}
#zakot .zk-tb td{font-size:14px}
#zakot .zk-tb tr.zk-sum td{font-weight:700;border-top:2px solid var(--line)}
#zakot .zk-note{font-size:13px;color:var(--mut);border-left:3px solid var(--warn);padding:8px 12px;background:color-mix(in srgb,var(--warn) 9%,transparent);border-radius:0 10px 10px 0;margin-top:16px}
#zakot .zk-lv{display:grid;grid-template-columns:28px minmax(0,1fr) minmax(0,140px);gap:8px;align-items:center}
@media(max-width:900px){#zakot .zk-wrap{grid-template-columns:minmax(0,1fr)}#zakot .zk-res{position:static}}
</style>`;
const NOTE=`<div class="zk-note"><b>Eslatma.</b> Bu kalkulyator — yordamchi vosita. Zakot, fitr va fidya bo‘yicha aniq hukm (fatvo) uchun imom-xatib yoki O‘zbekiston musulmonlari idorasi (muftiyat) ga murojaat qiling. Narx va miqdorlarni joriy holatga moslab kiriting.</div>`;
const money=(id,v,label,hint)=>`<label class="f"><b>${label}</b>${hint?`<span class="hint">${hint}</span>`:''}<input id="${id}" data-m="1" inputmode="decimal" autocomplete="off" value="${esc(fmtIn(v))}" placeholder="0" aria-label="${esc(label)}, so‘m"></label>`;
function fmtIn(v){const x=pnum(v);return isFinite(x)&&String(v).trim()!==''?num(x):''}
function init(sec){el=sec;st=load();save();
 el.innerHTML=CSS+`<div class="head"><div><h2>Zakot kalkulyatori</h2><p class="sub">Mol-mulkingiz nisobga yetganini tekshiring, 2,5 % zakotni hisoblang, fitr sadaqasi, fidya va hawl muddatini aniqlang.</p></div></div>
 <div class="seg zk-tabs" role="tablist" aria-label="Bo‘limlar">${TABS.map(([k,t])=>`<button type="button" role="tab" data-tab="${k}">${t}</button>`).join('')}</div><div id="zk-body"></div>`;
 el.querySelector('.zk-tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(b){st.tab=b.dataset.tab;save();render()}};
 el.addEventListener('submit',e=>{if(e.target.id=='zk-pf')addPay(e)});
 el.addEventListener('input',onInput);el.addEventListener('change',onChange);el.addEventListener('click',onClick);
 el.addEventListener('focusout',e=>{const t=e.target;if(t.dataset&&t.dataset.m)t.value=fmtIn(t.value)})}
function render(){if(!el)return;$$('.zk-tabs [data-tab]',el).forEach(b=>{b.classList.toggle('on',b.dataset.tab==st.tab);b.setAttribute('aria-selected',b.dataset.tab==st.tab)});
 $('zk-body').innerHTML=({z:vZ,f:vF,fd:vFd,h:vH,hist:vHist}[st.tab])();if(st.tab=='z')res();if(st.tab=='f'||st.tab=='fd')small()}
/* ---- zakot ---- */
function metalRows(k){const P=k=='gold'?GPROBA:SPROBA;return st.inp[k].map((r,i)=>`<div class="zk-mr"><label class="f">${i?'':'Og‘irligi (gramm)'}<input data-mg="${k}" data-i="${i}" inputmode="decimal" value="${esc(r.g)}" placeholder="0" aria-label="${k=='gold'?'Oltin':'Kumush'} ${i+1}, gramm"></label><label class="f">${i?'':'Proba'}<select data-mp="${k}" data-i="${i}" aria-label="Proba">${P.map(p=>`<option${+r.p==p?' selected':''}>${p}</option>`).join('')}</select></label><button type="button" class="x" data-mdel="${k}" data-i="${i}" aria-label="Qatorni o‘chirish">×</button></div>`).join('')+`<div><button type="button" class="ghost sm" data-madd="${k}">+ ${k=='gold'?'Oltin buyum':'Kumush buyum'} qo‘shish</button></div>`}
function vZ(){const I=st.inp;
 return`<div class="zk-wrap"><div class="stack">
 <div class="zk-sec"><h3>Pul mablag‘lari</h3><div class="zk-f">${money('zk-cash',I.cash,FIELDS[0][1],FIELDS[0][2])}${money('zk-bank',I.bank,FIELDS[1][1],FIELDS[1][2])}${money('zk-usd',I.usd,'AQSh dollari ($)','Naqd va kartadagi dollar miqdori')}${money('zk-pu',st.pr.usd,'Dollar kursi (1 $ = so‘m)','')}</div></div>
 <div class="zk-sec"><h3>Oltin</h3><span class="muted small">Zargarlik buyumlari va quyma oltin. Sof oltin = og‘irlik × proba / 999.</span>${metalRows('gold')}</div>
 <div class="zk-sec"><h3>Kumush</h3>${metalRows('silver')}</div>
 <div class="zk-sec"><h3>Savdo va boshqa boyliklar</h3><div class="zk-f">${FIELDS.slice(2).map(([k,n,h])=>money('zk-'+k,I[k],n,h)).join('')}</div></div>
 <div class="zk-sec"><h3>Ayiriladi</h3><div class="zk-f">${money('zk-debt',I.debt,'To‘lanadigan qarzlar','Muddati kelgan yoki yaqin qarzlar, to‘lanmagan to‘lovlar')}</div></div>
 <div class="zk-sec"><h3>Nisob va narxlar</h3><div class="seg" role="group" aria-label="Nisob asosi"><button type="button" data-basis="gold" class="${st.basis=='gold'?'on':''}">Oltin — ${NISAB_G} g</button><button type="button" data-basis="silver" class="${st.basis=='silver'?'on':''}">Kumush — ${NISAB_S} g</button></div>
  <div class="zk-f">${money('zk-pg',st.pr.gold,'Oltin narxi (999, 1 g)','')}${money('zk-ps',st.pr.silver,'Kumush narxi (999, 1 g)','')}</div>
  <div class="muted small" id="zk-pp"></div></div>
 <div class="row"><button type="button" class="danger sm" data-a="clr">Maydonlarni tozalash</button></div></div>
 <div class="zk-res" id="zk-res" aria-live="polite"></div></div>${NOTE}`}
function res(){const r=R();const box=$('zk-res');if(!box)return;
 $('zk-pp').textContent=`Boshqa probalar 1 g narxi: 750 — ${som(probaPrice(st.pr.gold,750))}, 585 — ${som(probaPrice(st.pr.gold,585))}, kumush 925 — ${som(probaPrice(st.pr.silver,925))}.`;
 const rows=r.rows.filter(x=>x.v>0);
 box.innerHTML=`<div class="zk-big"><small>To‘lanadigan zakot (2,5 %)</small><b>${som(r.zakat)}</b><small>${r.reached?'Sof boylik: '+som(r.net):'Zakot farz emas — nisobga yetmagan'}</small></div>
 <div class="zk-st ${r.reached?'ok':'no'}">${r.reached?'✓ Nisobga yetdi':'Nisobga yetmadi'}<span class="grow"></span><span class="small" style="font-weight:500">nisob: ${som(r.nisab)}</span></div>
 ${!r.reached&&r.nisab>0?`<div class="muted small">Nisobgacha yana ${som(r.gap)} yetishmaydi.</div>`:''}
 <div class="track" aria-hidden="true"><i style="width:${r.nisab>0?Math.min(100,Math.max(0,r.net/r.nisab*100)).toFixed(1):0}%;background:${r.reached?'var(--ok)':'var(--acc)'}"></i></div>
 <div class="scroll"><table class="zk-tb"><thead><tr><th>Mol-mulk</th><th class="n">Qiymati</th><th class="n">Zakot</th></tr></thead><tbody>
  ${rows.length?rows.map(x=>`<tr><td>${esc(x.n)}</td><td class="n">${num(Math.round(x.v))}</td><td class="n">${r.reached?num(Math.round(x.v*RATE)):'—'}</td></tr>`).join(''):'<tr><td colspan="3" class="muted">Hali qiymat kiritilmagan</td></tr>'}
  <tr><td>Jami mol-mulk</td><td class="n">${num(Math.round(r.assets))}</td><td></td></tr>
  ${r.debt?`<tr><td>− To‘lanadigan qarzlar</td><td class="n bad">−${num(Math.round(r.debt))}</td><td></td></tr>`:''}
  <tr class="zk-sum"><td>Sof boylik</td><td class="n">${num(Math.round(r.net))}</td><td class="n">${num(Math.round(r.zakat))}</td></tr></tbody></table></div>
 <div class="row"><button type="button" data-a="save">Hisobni tarixga saqlash</button><button type="button" class="ghost" data-a="copy">Matnni nusxalash</button></div>`}
function sumText(){const r=R();return`Zakot hisobi — ${fdate(new Date())}\n`+r.rows.filter(x=>x.v>0).map(x=>`${x.n}: ${som(x.v)}`).join('\n')+`\nJami mol-mulk: ${som(r.assets)}\nTo‘lanadigan qarzlar: ${som(r.debt)}\nSof boylik: ${som(r.net)}\nNisob (${st.basis=='gold'?NISAB_G+' g oltin':NISAB_S+' g kumush'}): ${som(r.nisab)}\n${r.reached?'Nisobga yetdi. Zakot (2,5 %): '+som(r.zakat):'Nisobga yetmadi — zakot farz emas.'}\n\nEslatma: bu yordamchi hisob; aniq hukm uchun imom yoki muftiyatga murojaat qiling.`}
/* ---- fitr ---- */
function vF(){const f=st.fitr;
 return`<div class="grid g2"><div class="zk-sec"><h3>Fitr sadaqasi</h3><span class="muted small">Ramazon hayiti namozidan oldin oila boshlig‘i o‘zi va qaramog‘idagilar uchun beradi. Miqdorni muftiyat har yili e’lon qiladi — quyidagi qiymatlar namuna, ularni yangilang.</span>
  ${f.lv.map(([n,v],i)=>`<div class="zk-lv"><input type="radio" name="zk-lv" data-lv="${i}" ${f.sel==i?'checked':''} aria-label="${esc(n)} tanlash"><input data-lvn="${i}" value="${esc(n)}" aria-label="Daraja nomi"><input data-lvv="${i}" data-m="1" inputmode="decimal" value="${esc(fmtIn(v))}" aria-label="${esc(n)}: bir kishi uchun, so‘m"></div>`).join('')}
  <label class="f"><b>Oila a’zolari soni</b><input id="zk-fn" type="number" min="0" max="100" value="${esc(f.n)}"></label>
  <div class="row tight">${[1,2,3,4,5,6,8,10].map(n=>`<button type="button" class="chip" data-fn="${n}">${n}</button>`).join('')}</div></div>
 <div class="stack"><div class="zk-big"><small>Jami fitr sadaqasi</small><b id="zk-fr"></b><small id="zk-frs"></small></div><div class="scroll"><table id="zk-ft"></table></div><button type="button" class="ghost" data-a="fcopy">Nusxa olish</button></div></div>${NOTE}`}
/* ---- fidya ---- */
function vFd(){const f=st.fid;
 return`<div class="grid g2"><div class="zk-sec"><h3>Fidya</h3><span class="muted small">Uzrli sabab (qarilik, davolanmaydigan kasallik) tufayli ro‘za tuta olmaydigan kishi har bir kun uchun bir fitr miqdorida fidya beradi.</span>
  <label class="f"><b>Ro‘za tutilmagan kunlar</b><input id="zk-dd" type="number" min="0" max="30" value="${esc(f.days)}"></label>
  <div class="row tight">${[1,3,7,10,15,29,30].map(n=>`<button type="button" class="chip" data-fd="${n}">${n} kun</button>`).join('')}</div>
  <label class="f"><b>Bir kunlik miqdor (so‘m)</b><input id="zk-da" data-m="1" inputmode="decimal" value="${esc(fmtIn(f.amt))}"></label>
  <button type="button" class="ghost sm" data-a="dfromf" style="align-self:flex-start">Fitr miqdorini olish (${som(n0(st.fitr.lv[st.fitr.sel]?st.fitr.lv[st.fitr.sel][1]:0))})</button></div>
 <div class="stack"><div class="zk-big"><small>Jami fidya</small><b id="zk-dr"></b><small id="zk-drs"></small></div><button type="button" class="ghost" data-a="dcopy">Nusxa olish</button></div></div>${NOTE}`}
function small(){if(st.tab=='f'&&$('zk-fr')){const f=st.fitr,lv=f.lv[f.sel]||f.lv[0];const n=Math.max(0,Math.round(n0(f.n)));
  $('zk-fr').textContent=som(fitr(lv[1],n));$('zk-frs').textContent=`${n} kishi × ${som(n0(lv[1]))} (${lv[0]})`;
  $('zk-ft').innerHTML=`<tr><th>Daraja</th><th class="n">1 kishi</th><th class="n">${n} kishi</th></tr>`+f.lv.map(([nm,v],i)=>`<tr class="${i==f.sel?'sel':''}"><td>${esc(nm)}</td><td class="n">${num(n0(v))}</td><td class="n">${num(fitr(v,n))}</td></tr>`).join('')}
 if(st.tab=='fd'&&$('zk-dr')){const f=st.fid;$('zk-dr').textContent=som(fidya(f.days,f.amt));$('zk-drs').textContent=`${Math.max(0,Math.round(n0(f.days)))} kun × ${som(n0(f.amt))}`}}
/* ---- hawl ---- */
function vH(){const h=st.hawl;const ok=/^\d{4}-\d{2}-\d{2}$/.test(h.start);const end=ok?hawlEnd(h.start):null;const left=end?dayDiff(new Date(),end):0;const s=ok?pd(h.start):null;
 const pct=end?Math.min(100,Math.max(0,(HAWL-left)/HAWL*100)):0;
 return`<div class="grid g2"><div class="zk-sec"><h3>Hawl — bir hijriy yil</h3><span class="muted small">Mol-mulk nisobga yetgan kundan boshlab bir qamariy (hijriy) yil — taxminan ${HAWL} kun o‘tgach zakot farz bo‘ladi.</span>
  <label class="f"><b>Nisobga yetgan sana</b><input type="date" id="zk-hs" value="${esc(h.start)}"></label>
  <label class="f"><b>Izoh</b><input id="zk-hn" value="${esc(h.note)}" maxlength="80" placeholder="Masalan: oylik jamg‘arma"></label>
  <div class="row tight"><button type="button" class="ghost sm" data-a="htoday">Bugundan boshlash</button></div></div>
 <div class="stack">${end?`<div class="zk-big"><small>Zakot berish sanasi</small><b>${fdate(end)}</b><small>${hijriTxt(end)}</small></div>
  <div class="grid"><div class="stat"><small>${left>0?'Qoldi':left==0?'Bugun':'O‘tib ketdi'}</small><b>${left>0?left+' kun':left==0?'Bugun!':Math.abs(left)+' kun'}</b></div><div class="stat"><small>Boshlangan</small><b style="font-size:18px">${fdate(s)}</b><small>${hijriTxt(s)}</small></div></div>
  <div class="track" aria-label="Hawl jarayoni"><i style="width:${pct.toFixed(1)}%"></i></div>
  <p class="muted small" style="margin:0">Taqqoslash uchun: quyosh yili bo‘yicha ${fdate(addD(s,365))} bo‘lardi (${365-HAWL} kun farq). ${left<=0?'Zakotni hisoblab, “Zakot” bo‘limida saqlang va yangi hawlni boshlang.':''}</p>`:'<div class="empty">Sanani kiriting</div>'}</div></div>${NOTE}`}
/* ---- tarix ---- */
function vPay(){const P=st.pay,z=R().zakat,paid=P.reduce((a,p)=>a+p.amt,0);
 return`<div class="zk-sec" style="margin-bottom:16px"><h3>Berilgan zakot (to‘lovlar)</h3><div class="grid"><div class="stat"><small>Joriy hisob bo‘yicha zakot</small><b>${som(z)}</b></div><div class="stat"><small>Berildi</small><b>${som(paid)}</b></div><div class="stat ${z-paid>0?'hi':''}"><small>${z-paid>0?'Qoldi':'Ortig‘i bilan berildi'}</small><b>${som(Math.abs(z-paid))}</b></div></div>
 <div class="track" aria-hidden="true"><i style="width:${z>0?Math.min(100,paid/z*100).toFixed(1):0}%;background:var(--ok)"></i></div>
 <form id="zk-pf" class="row" autocomplete="off"><input id="zk-pa" data-m="1" inputmode="decimal" placeholder="Summa, so‘m" aria-label="To‘lov summasi, so‘m" style="flex:1 1 140px;width:auto"><input id="zk-pt" placeholder="Kimga (ixtiyoriy)" maxlength="50" aria-label="Kimga berildi" style="flex:2 1 180px;width:auto"><button type="submit">Qo‘shish</button></form>
 ${P.length?`<ul class="list">${P.map(p=>`<li><span class="grow">${fdate(pd(p.d))}${p.to?' · '+esc(p.to):''}</span><b class="mono">${num(p.amt)}</b><button type="button" class="x" data-pdel="${p.id}" aria-label="To‘lovni o‘chirish">×</button></li>`).join('')}</ul>`:'<p class="muted small" style="margin:0">Zakotni qismlarga bo‘lib bersangiz, har bir to‘lovni shu yerga yozing.</p>'}</div>`}
function vHist(){const H=st.hist;
 return vPay()+'<h3>Saqlangan hisoblar</h3>'+(H.length?`<div class="scroll"><table><thead><tr><th>Sana</th><th class="n">Sof boylik</th><th class="n">Nisob</th><th class="n">Zakot</th><th></th></tr></thead><tbody>${H.map(h=>`<tr><td>${fdate(pd(h.d))}${h.note?`<br><span class="muted tiny">${esc(h.note)}</span>`:''}</td><td class="n">${num(Math.round(h.net))}</td><td class="n">${num(Math.round(h.nisab))}<br><span class="muted tiny">${h.basis=='silver'?'kumush':'oltin'}</span></td><td class="n"><b>${h.reached?num(Math.round(h.zakat)):'—'}</b></td><td><button type="button" class="x" data-hdel="${h.id}" aria-label="Yozuvni o‘chirish">×</button></td></tr>`).join('')}</tbody></table></div>
 <div class="row" style="margin-top:12px"><button type="button" class="ghost sm" data-a="hcopy">Tarixni nusxalash</button><span class="muted small">Jami berilgan zakot: <b>${som(H.reduce((a,h)=>a+(h.reached?h.zakat:0),0))}</b></span></div>`:'<div class="empty">Saqlangan hisob yo‘q. “Zakot” bo‘limida “Hisobni tarixga saqlash” tugmasini bosing.</div>')}
/* ---- hodisalar ---- */
const FMAP={'zk-usd':'usd','zk-cash':'cash','zk-bank':'bank','zk-goods':'goods','zk-recv':'recv','zk-inv':'inv','zk-other':'other','zk-debt':'debt'};
function onInput(e){const t=e.target,id=t.id;
 if(FMAP[id]){st.inp[FMAP[id]]=t.value;save();res()}
 else if(id=='zk-pg'||id=='zk-ps'||id=='zk-pu'){st.pr[{'zk-pg':'gold','zk-ps':'silver','zk-pu':'usd'}[id]]=t.value;save();res()}
 else if(t.dataset.mg){st.inp[t.dataset.mg][+t.dataset.i].g=t.value;save();res()}
 else if(t.dataset.lvn!=null){st.fitr.lv[+t.dataset.lvn][0]=t.value.slice(0,30);save();small()}
 else if(t.dataset.lvv!=null){st.fitr.lv[+t.dataset.lvv][1]=t.value;save();small()}
 else if(id=='zk-fn'){st.fitr.n=t.value;save();small()}
 else if(id=='zk-dd'){st.fid.days=t.value;save();small()}else if(id=='zk-da'){st.fid.amt=t.value;save();small()}
 else if(id=='zk-hn'){st.hawl.note=t.value;save()}}
function onChange(e){const t=e.target;
 if(t.dataset.mp){st.inp[t.dataset.mp][+t.dataset.i].p=+t.value;save();res()}
 else if(t.dataset.lv!=null){st.fitr.sel=+t.dataset.lv;save();small()}
 else if(t.id=='zk-hs'){if(/^\d{4}-\d{2}-\d{2}$/.test(t.value)){st.hawl.start=t.value;save();render()}}}
async function onClick(e){const b=e.target.closest('button');if(!b||!el.contains(b))return;const a=b.dataset.a,d=b.dataset;
 if(d.basis){st.basis=d.basis;save();render()}
 else if(d.madd){st.inp[d.madd].push({g:'',p:d.madd=='gold'?585:925});save();render();const ins=$$(`[data-mg="${d.madd}"]`,el);if(ins.length)ins[ins.length-1].focus()}
 else if(d.mdel){const k=d.mdel,i=+d.i;const[r]=st.inp[k].splice(i,1);save();render();if(r&&r.g)toast('Qator o‘chirildi',{undo(){st.inp[k].splice(i,0,r);save();render()}})}
 else if(a=='clr'){if(!await confirmBox('Barcha mol-mulk va qarz maydonlari tozalansinmi? Narxlar saqlanadi.','Tozalash',true))return;const o=JSON.parse(JSON.stringify(st.inp));st.inp={cash:'',bank:'',usd:'',goods:'',recv:'',inv:'',other:'',debt:'',gold:[],silver:[]};save();render();toast('Tozalandi',{undo(){st.inp=o;save();render()}})}
 else if(a=='copy')copy(sumText(),b);
 else if(a=='save'){const r=R();const note=await promptBox('Izoh (ixtiyoriy)','', 'Masalan: 1448-yil zakoti');if(note==null)return;st.hist.unshift({id:uid(),d:today(),net:r.net,nisab:r.nisab,zakat:r.zakat,reached:r.reached,basis:st.basis,note:note.trim().slice(0,60)});st.hist=st.hist.slice(0,100);save();toast('Tarixga saqlandi')}
 else if(d.hdel){const i=st.hist.findIndex(h=>h.id==d.hdel);if(i<0)return;const[h]=st.hist.splice(i,1);save();render();toast('Yozuv o‘chirildi',{undo(){st.hist.splice(i,0,h);save();render()}})}
 else if(a=='hcopy')copy(st.hist.map(h=>`${h.d}: sof ${som(h.net)}, zakot ${h.reached?som(h.zakat):'—'}${h.note?' ('+h.note+')':''}`).join('\n'),b);
 else if(d.fn){st.fitr.n=d.fn;save();$('zk-fn').value=d.fn;small()}
 else if(a=='fcopy'){const f=st.fitr,lv=f.lv[f.sel];copy(`Fitr sadaqasi: ${f.n} kishi × ${som(n0(lv[1]))} (${lv[0]}) = ${som(fitr(lv[1],f.n))}`,b)}
 else if(d.fd){st.fid.days=d.fd;save();$('zk-dd').value=d.fd;small()}
 else if(a=='dfromf'){const lv=st.fitr.lv[st.fitr.sel];if(lv){st.fid.amt=lv[1];save();$('zk-da').value=fmtIn(lv[1]);small()}}
 else if(a=='dcopy')copy(`Fidya: ${st.fid.days} kun × ${som(n0(st.fid.amt))} = ${som(fidya(st.fid.days,st.fid.amt))}`,b);
 else if(a=='htoday'){st.hawl.start=today();save();render()}
 else if(d.pdel){const i=st.pay.findIndex(p=>p.id==d.pdel);if(i<0)return;const[p]=st.pay.splice(i,1);save();render();toast('To‘lov o‘chirildi',{undo(){st.pay.splice(i,0,p);save();render()}})}}
function addPay(e){e.preventDefault();const amt=n0($('zk-pa').value);if(!amt){toast('Summani kiriting');$('zk-pa').focus();return}st.pay.unshift({id:uid(),d:today(),amt:Math.round(amt),to:$('zk-pt').value.trim().slice(0,50)});save();render();toast('To‘lov qo‘shildi');const f=$('zk-pa');if(f)f.focus()}

FI.app('zakot',{init,
 onShow(){st=load();render()},
 summary(){const s=load();const r=calc(s.inp,s.pr,s.basis);const ok=/^\d{4}-\d{2}-\d{2}$/.test(s.hawl.start);const left=ok?dayDiff(new Date(),hawlEnd(s.hawl.start)):null;
  return{value:r.reached?som(r.zakat):'Nisobga yetmagan',label:(r.reached?'zakot (2,5 %)':'sof boylik '+som(r.net))+(left!=null?(left>0?' · hawlga '+left+' kun':' · hawl to‘ldi'):'')}},
 _t:{calc,pureG,probaPrice,fitr,fidya,hawlEnd,seed,NISAB_G,NISAB_S}});
})();
