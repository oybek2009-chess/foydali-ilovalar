/* ====== Hisob-faktura va chek ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,dayDiff,num,som,pnum,uid,OYLAR,cap,debounce,toast,modal,confirmBox,copy}=FI;
const K='faktura';
const clone=o=>JSON.parse(JSON.stringify(o));

/* ================= pul va yaxlitlash ================= */
function r2(x){x=+x||0;const s=x<0?-1:1,a=Math.abs(x);if(a<1e-6)return 0;const v=Math.round(+(a+'e2'));return isNaN(v)?s*Math.round(a*100)/100:s*v/100}
const isInt=x=>Math.abs(x-Math.round(x))<0.005;
function money(n,cur){n=r2(n);if(cur=='USD')return num(n,2)+' USD';return isInt(n)?som(n):num(n,2)+' so‘m'}
const amt=(n,cur)=>cur=='USD'?num(r2(n),2):isInt(r2(n))?num(Math.round(r2(n))):num(r2(n),2);

/* ================= son → so‘z (o‘zbekcha) ================= */
const BIR=['','bir','ikki','uch','to‘rt','besh','olti','yetti','sakkiz','to‘qqiz'];
const ON=['','o‘n','yigirma','o‘ttiz','qirq','ellik','oltmish','yetmish','sakson','to‘qson'];
const DAR=['','ming','million','milliard','trillion','kvadrillion'];
function words(x){x=Math.floor(Math.abs(+x||0));if(!x)return'nol';const g=[];while(x>0&&g.length<DAR.length){g.push(x%1000);x=Math.floor(x/1000)}
 const tri=n=>{const a=[],h=Math.floor(n/100),t=Math.floor(n%100/10),u=n%10;if(h)a.push(BIR[h]+' yuz');if(t)a.push(ON[t]);if(u)a.push(BIR[u]);return a.join(' ')};
 const out=[];for(let i=g.length-1;i>=0;i--){if(!g[i])continue;out.push(tri(g[i])+(DAR[i]?' '+DAR[i]:''))}return out.join(' ')}
function sumWords(v,cur,opt){opt=opt||{};v=r2(v);const neg=v<0;v=Math.abs(v);let I=Math.floor(v),f=Math.round((v-I)*100);if(f>=100){I++;f-=100}
 const U=cur=='USD'?['AQSh dollari','sent']:['so‘m','tiyin'];let s=words(I)+' '+U[0];if(f||opt.always)s+=' '+pad(f)+' '+U[1];if(neg)s='minus '+s;return opt.cap?cap(s):s}

/* ================= hisob-kitob ================= */
const TYPES={hf:{t:'Hisob-faktura',T:'HISOB-FAKTURA',a:'Yetkazib beruvchi',b:'Xaridor',p:'HF-{Y}-'},tt:{t:'Tijorat taklifi',T:'TIJORAT TAKLIFI',a:'Taklif beruvchi',b:'Kimga',p:'TT-{Y}-'},chek:{t:'To‘lov cheki',T:'TO‘LOV CHEKI (KVITANSIYA)',a:'Qabul qiluvchi',b:'To‘lovchi',p:'CH-{Y}-'},akt:{t:'Dalolatnoma',T:'BAJARILGAN ISHLAR (KO‘RSATILGAN XIZMATLAR) DALOLATNOMASI',a:'Ijrochi',b:'Buyurtmachi',p:'AKT-{Y}-'}};
const STS={qoralama:['Qoralama','var(--mut)'],yuborildi:['Yuborildi','var(--info)'],qisman:['Qisman to‘langan','var(--warn)'],tolandi:['To‘landi','var(--ok)'],muddati:['Muddati o‘tgan','var(--bad)'],qabul:['Qabul qilindi','var(--ok)'],bekor:['Bekor qilingan','var(--mut)']};
const UNITS=['dona','kg','g','t','l','m','m²','m³','soat','kun','oy','xizmat','komplekt','quti','paket','qop'];
const PMS=['Naqd','Bank o‘tkazmasi','Plastik karta','Click','Payme','Uzum','Boshqa'];
function lineCalc(it,doc){const q=+pnum(it.q)||0,p=+pnum(it.p)||0,dc=Math.max(0,Math.min(100,+pnum(it.dc)||0)),dA=Math.max(0,Math.min(100,+pnum(doc.dcAll)||0));
 const base=r2(q*p),disc=r2(base*(1-(1-dc/100)*(1-dA/100))),net0=r2(base-disc);
 const rate=doc.vm=='none'?0:doc.vm=='doc'?(+pnum(doc.vat)||0):(+pnum(it.vat)||0);let vat,net,total;
 if(doc.incl){vat=r2(net0*rate/(100+rate));net=r2(net0-vat);total=net0}else{net=net0;vat=r2(net0*rate/100);total=r2(net0+vat)}
 return{q,p,base,disc,net,vat,total,rate}}
function docCalc(d){const L=(d.items||[]).map(it=>lineCalc(it,d));const sum=k=>r2(L.reduce((s,x)=>s+x[k],0));
 const by={};L.forEach(x=>{if(!by[x.rate])by[x.rate]={net:0,vat:0};by[x.rate].net=r2(by[x.rate].net+x.net);by[x.rate].vat=r2(by[x.rate].vat+x.vat)});
 const total=sum('total');const paid=d.type=='chek'?total:r2((d.pays||[]).reduce((s,p)=>s+(+pnum(p.a)||0),0));
 return{L,base:sum('base'),disc:sum('disc'),net:sum('net'),vat:sum('vat'),total,by,paid,due:r2(Math.max(0,total-paid)),over:r2(Math.max(0,paid-total))}}
const isSale=d=>(d.type=='hf'||d.type=='akt'||(d.type=='chek'&&!d.ref))&&d.status!='qoralama'&&d.status!='bekor';
const isRecv=d=>(d.type=='hf'||d.type=='akt')&&d.status!='qoralama'&&d.status!='bekor';
function effStatus(d,c,td){td=td||today();if(d.status=='bekor')return'bekor';if(d.status=='qoralama')return'qoralama';
 if(d.type=='chek')return'tolandi';
 if(d.type=='tt'){if(d.status=='qabul')return'qabul';return d.valid&&d.valid<td?'muddati':'yuborildi'}
 const C=c||docCalc(d);if(C.total>0&&C.due<=0.004)return'tolandi';if(d.due&&d.due<td)return'muddati';return C.paid>0?'qisman':'yuborildi'}
function fmtNo(p,n,date,padN){const d=date?pd(date):new Date();return String(p||'').replace(/\{Y\}/g,d.getFullYear()).replace(/\{M\}/g,pad(d.getMonth()+1))+String(n).padStart(+padN||1,'0')}
function noTail(no){const m=/(\d+)\s*$/.exec(String(no||''));return m?+m[1]:null}
function monthly(docs,y,cur){const M=Array.from({length:12},()=>({inv:0,paid:0,n:0}));
 docs.filter(d=>d.cur==cur).forEach(d=>{if(!isSale(d))return;const C=docCalc(d);const dd=pd(d.d);if(dd.getFullYear()==y){M[dd.getMonth()].inv=r2(M[dd.getMonth()].inv+C.total);M[dd.getMonth()].n++}
  if(d.type=='chek'){if(dd.getFullYear()==y)M[dd.getMonth()].paid=r2(M[dd.getMonth()].paid+C.total)}
  else(d.pays||[]).forEach(p=>{const pdd=pd(p.d);if(pdd.getFullYear()==y)M[pdd.getMonth()].paid=r2(M[pdd.getMonth()].paid+(+pnum(p.a)||0))})});
 return M}
function byClient(docs,cur){const m={};docs.filter(d=>d.cur==cur&&isSale(d)).forEach(d=>{const C=docCalc(d);const k=d.cl||'-';const o=m[k]||(m[k]={cl:k,inv:0,paid:0,due:0,n:0,last:''});o.inv=r2(o.inv+C.total);o.paid=r2(o.paid+Math.min(C.paid,C.total));o.due=r2(o.due+(isRecv(d)?C.due:0));o.n++;if(d.d>o.last)o.last=d.d});
 return Object.values(m).sort((a,b)=>b.due-a.due||b.inv-a.inv)}
function aging(docs,td,cur){const B=[0,0,0,0,0],list=[];
 docs.filter(d=>d.cur==cur&&isRecv(d)).forEach(d=>{const C=docCalc(d);if(C.due<=0)return;const days=d.due?dayDiff(pd(d.due),pd(td)):0;const i=days<=0?0:days<=30?1:days<=60?2:days<=90?3:4;B[i]=r2(B[i]+C.due);list.push({id:d.id,days,due:C.due})});
 list.sort((a,b)=>b.days-a.days);return{B,list,total:r2(B.reduce((s,x)=>s+x,0))}}
const AGE=['Muddati kelmagan','1–30 kun','31–60 kun','61–90 kun','90 kundan ortiq'];
function filterDocs(docs,f,clients,td){const q=String(f.q||'').toLowerCase().trim();td=td||today();const T=pd(td);
 const ym=(d,k)=>{const x=pd(d);return x.getFullYear()*12+x.getMonth()==k};const cm=T.getFullYear()*12+T.getMonth();
 return docs.filter(d=>{if(f.type&&d.type!=f.type)return false;if(f.st){const s=effStatus(d,null,td);if(f.st=='tolanmagan'?!(isRecv(d)&&docCalc(d).due>0):s!=f.st)return false}
  if(f.per=='m'&&!ym(d.d,cm))return false;if(f.per=='pm'&&!ym(d.d,cm-1))return false;if(f.per=='y'&&pd(d.d).getFullYear()!=T.getFullYear())return false;
  if(q){const c=(clients||[]).find(x=>x.id==d.cl);const hay=[d.no,c&&c.name,d.note,d.basis].concat((d.items||[]).map(i=>i.n)).join(' ').toLowerCase();if(hay.indexOf(q)<0)return false}
  return true}).sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:(b.ts||0)-(a.ts||0))}
const fdt=s=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(String(s||'')))return'';const[y,m,d]=s.split('-');return d+'.'+m+'.'+y};
const fdl=s=>{if(!s)return'';const d=pd(s);return d.getFullYear()+'-yil '+d.getDate()+'-'+OYLAR[d.getMonth()]};
const chk={stir:v=>!v||/^\d{9}$/.test(String(v).replace(/\s/g,'')),mfo:v=>!v||/^\d{5}$/.test(String(v).replace(/\s/g,'')),acc:v=>!v||/^\d{20}$/.test(String(v).replace(/\s/g,''))};
const grpAcc=v=>String(v||'').replace(/\s/g,'').replace(/(\d{4})(?=\d)/g,'$1 ');

/* ================= namuna va holat ================= */
function seed(){const td=today(),y=new Date().getFullYear();const s1={id:'s1',name:'Namuna MChJ',stir:'123456789',bank:'Namuna bank ATB, Toshkent filiali',mfo:'00000',acc:'20208000000000000001',addr:'Toshkent sh., Namuna ko‘chasi, 1-uy',phone:'+998 90 000 00 00',email:'info@namuna.uz',dir:'Namunov N.N.',buh:'Hisobchiyeva H.H.',vatNo:''};
 const c1={id:'c1',name:'Mijoz Namuna XK',stir:'987654321',addr:'Samarqand sh., Misol ko‘chasi, 7-uy',phone:'+998 91 000 00 00',bank:'Misol bank ATB',mfo:'00001',acc:'20208000000000000002',contact:'Mijozov M.',email:''};
 const c2={id:'c2',name:'Sinov Savdo MChJ',stir:'111222333',addr:'Buxoro sh.',phone:'+998 93 000 00 00',bank:'',mfo:'',acc:'',contact:'',email:''};
 const d1={id:'d1',type:'hf',no:'HF-'+y+'-0001',d:ds(addD(new Date(),-20)),due:ds(addD(new Date(),-5)),sel:'s1',cl:'c1',cur:'UZS',rate:'',vm:'doc',vat:12,incl:false,dcAll:0,status:'yuborildi',
  items:[{id:'i1',n:'Ofis kreslosi (namuna)',u:'dona',q:4,p:850000,dc:5,vat:12},{id:'i2',n:'Yozuv stoli (namuna)',u:'dona',q:2,p:1250000,dc:0,vat:12},{id:'i3',n:'Yetkazib berish',u:'xizmat',q:1,p:150000,dc:0,vat:12}],
  pays:[{id:'p1',d:ds(addD(new Date(),-10)),a:3000000,m:'Bank o‘tkazmasi',note:'Oldindan to‘lov'}],note:'Bu namuna hujjat — o‘zingiznikini yarating yoki «Rekvizitlar» bo‘limida namunani o‘chiring.',basis:'Shartnoma № 15, '+fdt(ds(addD(new Date(),-30))),pm:'Bank o‘tkazmasi',valid:'',ref:'',ts:1};
 const d2={id:'d2',type:'tt',no:'TT-'+y+'-0001',d:td,due:'',sel:'s1',cl:'c2',cur:'UZS',rate:'',vm:'doc',vat:12,incl:true,dcAll:0,status:'qoralama',items:[{id:'i4',n:'Veb-sayt yaratish (namuna)',u:'xizmat',q:1,p:12000000,dc:10,vat:12},{id:'i5',n:'Texnik qo‘llab-quvvatlash',u:'oy',q:6,p:800000,dc:0,vat:12}],pays:[],note:'Narxlar QQS bilan ko‘rsatilgan.',basis:'',pm:'Naqd',valid:ds(addD(new Date(),14)),ref:'',ts:2};
 return{v:1,sellers:[s1],sel:'s1',clients:[c1,c2],docs:[d1,d2],seq:{hf:{p:'HF-{Y}-',n:2},tt:{p:'TT-{Y}-',n:2},chek:{p:'CH-{Y}-',n:1},akt:{p:'AKT-{Y}-',n:1}},set:{vat:12,vm:'doc',incl:false,cur:'UZS',due:10,pad:4,always:false,terms:''},ui:{tab:'list',q:'',type:'',st:'',per:'',edit:'d1',rcur:'UZS',ry:new Date().getFullYear(),clq:'',cedit:'',sedit:''},sample:true}}
function load(){const s=S.get(K,null);if(!s||typeof s!='object'||!Array.isArray(s.docs))return seed();const d=seed();
 const o=Object.assign({},d,s);o.set=Object.assign({},d.set,s.set||{});o.ui=Object.assign({},d.ui,s.ui||{});o.seq=Object.assign({},d.seq,s.seq||{});Object.keys(TYPES).forEach(t=>{if(!o.seq[t])o.seq[t]={p:TYPES[t].p,n:1}});
 o.sellers=Array.isArray(s.sellers)?s.sellers:[];o.clients=Array.isArray(s.clients)?s.clients:[];o.docs=s.docs.filter(x=>x&&TYPES[x.type]).map(x=>Object.assign({items:[],pays:[],cur:'UZS',vm:'doc',vat:12,status:'qoralama'},x));return o}
let st=null,el=null,vis=false;
const save=()=>S.set(K,st);
const saveD=debounce(()=>{save();const s=$('fk-saved');if(s)s.textContent='Saqlandi ✓'},400);
const seller=id=>st.sellers.find(x=>x.id==id)||null;
const client=id=>st.clients.find(x=>x.id==id)||null;
const docBy=id=>st.docs.find(x=>x.id==id)||null;
function takeNo(type,date){const q=st.seq[type];let no,guard=0;do{no=fmtNo(q.p,q.n,date,st.set.pad);q.n++}while(st.docs.some(d=>d.type==type&&d.no==no)&&guard++<10000);return no}
function syncSeq(d){const q=st.seq[d.type];const n=noTail(d.no);if(n==null)return;const pre=fmtNo(q.p,'',d.d,0);if(String(d.no).indexOf(pre)==0&&n>=q.n)q.n=n+1}
function newDoc(type,base){const s=st.set,td=today(),sl=seller(st.sel)||st.sellers[0];
 const d={id:uid(),type,no:takeNo(type,td),d:td,due:type=='hf'||type=='akt'?ds(addD(new Date(),+s.due||0)):'',sel:sl?sl.id:'',cl:'',cur:s.cur,rate:'',vm:s.vm||'doc',vat:s.vat,incl:!!s.incl,dcAll:0,
  status:type=='chek'?'yuborildi':'qoralama',items:[{id:uid(),n:'',u:type=='akt'?'xizmat':'dona',q:1,p:'',dc:0,vat:s.vat}],pays:[],note:type=='hf'?(s.terms||''):'',basis:'',pm:'Naqd',valid:type=='tt'?ds(addD(new Date(),14)):'',ref:'',ts:Date.now()};
 if(base){['sel','cl','cur','rate','vm','vat','incl','dcAll','note','basis','pm'].forEach(k=>{if(base[k]!=null)d[k]=clone(base[k])});d.items=clone(base.items||[]).map(i=>Object.assign(i,{id:uid()}))}
 return d}

/* ================= matn ko‘rinishi ================= */
function partyText(p){if(!p)return'—';return[p.name,p.stir?'STIR '+p.stir:'',p.addr,p.bank?p.bank+(p.mfo?', MFO '+p.mfo:''):'',p.acc?'h/r '+grpAcc(p.acc):'',p.phone].filter(Boolean).join(', ')}
function docText(d){const T=TYPES[d.type],C=docCalc(d),sl=seller(d.sel),cl=client(d.cl),cur=d.cur;const L=[];
 L.push(T.T+' № '+d.no);L.push('Sana: '+fdt(d.d)+(d.due?' · To‘lov muddati: '+fdt(d.due):'')+(d.valid?' · Taklif amal qiladi: '+fdt(d.valid)+' gacha':''));if(d.basis)L.push('Asos: '+d.basis);
 L.push(T.a+': '+partyText(sl));L.push(T.b+': '+partyText(cl));L.push('');
 (d.items||[]).forEach((it,i)=>{const x=C.L[i];if(!it.n&&!x.total)return;L.push((i+1)+'. '+(it.n||'—')+' — '+num(x.q)+' '+(it.u||'')+' × '+amt(x.p,cur)+(x.disc?' (chegirma '+amt(x.disc,cur)+')':'')+(x.rate?' · QQS '+x.rate+' %: '+amt(x.vat,cur):'')+' = '+money(x.total,cur))});
 L.push('');if(C.disc)L.push('Chegirma: '+money(C.disc,cur));L.push('QQSsiz summa: '+money(C.net,cur));
 Object.keys(C.by).filter(r=>+r>0).forEach(r=>L.push('QQS '+r+' %: '+money(C.by[r].vat,cur)));if(!C.vat)L.push('QQS: yo‘q');
 L.push('JAMI: '+money(C.total,cur));L.push('So‘z bilan: '+sumWords(C.total,cur,{cap:true,always:st.set.always}));
 if(d.type=='hf'||d.type=='akt'){if(C.paid)L.push('To‘langan: '+money(C.paid,cur));if(C.paid)L.push('Qoldiq: '+money(C.due,cur))}
 if(d.type=='chek')L.push('To‘lov usuli: '+(d.pm||'Naqd'));
 if(d.note){L.push('');L.push(d.note)}
 if(sl&&sl.dir)L.push('','Rahbar: '+sl.dir+(sl.buh?' · Bosh hisobchi: '+sl.buh:''));
 return L.join('\n')}

/* ================= CSS ================= */
const CSS=`<style>
#faktura .fk-tabs{margin-bottom:14px}
#faktura .fk-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:14px}
#faktura .fk-new{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
#faktura .fk-flt{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px}
#faktura .fk-flt input{flex:1 1 200px;min-width:0}
#faktura .fk-flt select{width:auto;flex:0 1 auto;min-height:40px;padding:6px 10px;font-size:15px}
#faktura .fk-dl{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
#faktura .fk-dl li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 12px;align-items:center;border:1px solid var(--line);border-radius:var(--r);padding:10px 12px;cursor:pointer}
#faktura .fk-dl li:hover{border-color:var(--mut)}
#faktura .fk-dl li:focus-visible{outline:3px solid var(--acc)}
#faktura .fk-dl .t1{display:flex;flex-wrap:wrap;gap:6px;align-items:center;min-width:0}
#faktura .fk-dl .t1 b{font-family:'Geist Mono',ui-monospace,monospace;font-size:14px}
#faktura .fk-dl .t2{font-size:14px;color:var(--mut);overflow-wrap:anywhere}
#faktura .fk-dl .sum{text-align:right;font-variant-numeric:tabular-nums;font-weight:600;white-space:nowrap}
#faktura .fk-dl .sum small{display:block;font-weight:500;color:var(--mut);font-size:12px}
#faktura .fk-dl .act{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px}
#faktura .fk-st{display:inline-block;border-radius:20px;padding:1px 9px;font-size:12px;font-weight:600;color:#fff;background:var(--c)}
#faktura .fk-ed{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:18px;align-items:start}
#faktura .fk-form{display:flex;flex-direction:column;gap:12px;min-width:0}
#faktura .fk-form h4{margin:4px 0 0;font-size:15px}
#faktura .fk-g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#faktura .fk-g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
#faktura .fk-it{border:1px solid var(--line);border-radius:12px;padding:8px;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px;align-items:end;position:relative}
#faktura .fk-it .nm{grid-column:1/-2}
#faktura .fk-it .rm{grid-column:-2/-1;justify-self:end}
#faktura .fk-it label{font-size:12px;color:var(--mut);display:flex;flex-direction:column;gap:2px;min-width:0}
#faktura .fk-it input,#faktura .fk-it select{min-height:38px;padding:5px 8px;font-size:15px}
#faktura .fk-it .tot{grid-column:1/-1;display:flex;justify-content:space-between;font-size:13px;color:var(--mut);gap:8px;flex-wrap:wrap}
#faktura .fk-it .tot b{color:var(--ink);font-variant-numeric:tabular-nums}
#faktura .fk-it .w2{grid-column:span 2}
#faktura .fk-tt{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;font-size:14px;background:var(--soft);border-radius:10px;padding:10px 12px}
#faktura .fk-tt b{font-variant-numeric:tabular-nums;text-align:right}
#faktura .fk-tt .big{font-size:18px}
#faktura .fk-pays{list-style:none;padding:0;margin:0}
#faktura .fk-pays li{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;border-bottom:1px solid var(--line);padding:6px 0;font-size:14px}
#faktura .fk-pays li b{font-variant-numeric:tabular-nums}
#faktura .fk-warn{font-size:13px;color:var(--warn)}
#faktura .fk-pw{background:var(--soft2);border-radius:var(--r);padding:12px;position:sticky;top:12px;overflow:auto;max-height:calc(100vh - 40px)}
#faktura .fk-bar{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
#fk-doc{background:#fff;color:#111;font:13px/1.45 Geist,system-ui,sans-serif;padding:28px 26px;border-radius:6px;box-shadow:0 2px 10px #0002;max-width:820px;margin:0 auto;overflow-wrap:anywhere}
#fk-doc .h{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;border-bottom:2px solid #111;padding-bottom:10px;margin-bottom:12px}
#fk-doc .h .org{font-size:17px;font-weight:700}
#fk-doc .h .ti{text-align:right;max-width:60%}
#fk-doc .h .ti b{display:block;font-size:16px;letter-spacing:.04em}
#fk-doc .pt{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:10px 0}
#fk-doc .pt>div{border:1px solid #ccc;border-radius:4px;padding:8px 10px}
#fk-doc .pt h5{margin:0 0 4px;font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:#555}
#fk-doc .pt p{margin:1px 0;font-size:12px}
#fk-doc table{width:100%;border-collapse:collapse;font-size:12px;margin:8px 0}
#fk-doc th,#fk-doc td{border:1px solid #999;padding:4px 5px;color:#111;vertical-align:top}
#fk-doc th{background:#f1f1f1;font-weight:600;font-size:11px;white-space:normal;text-align:center}
#fk-doc td.n{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
#fk-doc .tot{margin-left:auto;width:min(100%,330px);font-size:13px}
#fk-doc .tot div{display:flex;justify-content:space-between;gap:10px;padding:2px 0}
#fk-doc .tot .g{font-weight:700;font-size:15px;border-top:2px solid #111;padding-top:4px;margin-top:2px}
#fk-doc .wd{margin:10px 0;font-size:13px}
#fk-doc .nt{font-size:12px;color:#333;white-space:pre-wrap;margin:8px 0}
#fk-doc .sg{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:26px;font-size:12px}
#fk-doc .sg .ln{display:inline-block;min-width:110px;border-bottom:1px solid #111;margin:0 6px}
#fk-doc .mo{color:#777;font-size:11px;margin-top:4px}
#fk-doc .stamp{display:inline-block;border:2px solid #1f8a4c;color:#1f8a4c;border-radius:6px;padding:2px 10px;font-weight:700;transform:rotate(-4deg);letter-spacing:.06em}
#fk-doc .stamp.bad{border-color:#c62828;color:#c62828}
#faktura .fk-rep table{font-size:14px}
#faktura .fk-cl{list-style:none;margin:0;padding:0}
#faktura .fk-cl li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;border-bottom:1px solid var(--line);padding:8px 0;align-items:center}
#faktura .fk-cl li .nm{font-weight:600;overflow-wrap:anywhere}
#faktura .fk-cl li .mt{font-size:13px;color:var(--mut);overflow-wrap:anywhere}
#faktura .fk-cl li .act{display:flex;flex-wrap:wrap;gap:6px;grid-column:1/-1}
@media(max-width:1000px){#faktura .fk-ed{grid-template-columns:minmax(0,1fr)}#faktura .fk-pw{position:static;max-height:none}}
@media(max-width:560px){#faktura .fk-it{grid-template-columns:repeat(2,minmax(0,1fr))}#faktura .fk-it .nm{grid-column:1/-1}#faktura .fk-it .rm{grid-column:1/-1;justify-self:end;position:absolute;top:2px;right:2px}#faktura .fk-it .w2{grid-column:1/-1}#faktura .fk-g3{grid-template-columns:repeat(2,minmax(0,1fr))}#fk-doc{padding:16px 12px;font-size:12px}#fk-doc .pt,#fk-doc .sg{grid-template-columns:1fr}#fk-doc .h .ti{max-width:100%;text-align:left}}
@media(max-width:380px){#faktura .fk-g2{grid-template-columns:minmax(0,1fr)}}
@media print{
 html.fk-pr body *{visibility:hidden!important}
 html.fk-pr #fk-doc,html.fk-pr #fk-doc *{visibility:visible!important}
 html.fk-pr body{background:#fff!important}
 html.fk-pr #faktura .fk-pw{position:static;background:none;padding:0;max-height:none;overflow:visible}
 html.fk-pr #fk-doc{position:absolute;left:0;top:0;width:100%;max-width:none;margin:0;padding:0;box-shadow:none;border-radius:0;font-size:11pt}
 html.fk-pr #fk-doc .pt{grid-template-columns:1fr 1fr}html.fk-pr #fk-doc .sg{grid-template-columns:1fr 1fr}
 html.fk-pr #fk-doc table{page-break-inside:auto}html.fk-pr #fk-doc tr{page-break-inside:avoid}
 html.fk-pr .totop,html.fk-pr #toasts{display:none!important}
}
</style>`;

/* ================= hujjat (A4) ================= */
function partyHTML(h,p){if(!p)return`<div><h5>${esc(h)}</h5><p style="color:#999">ko‘rsatilmagan</p></div>`;
 return`<div><h5>${esc(h)}</h5><p><b>${esc(p.name||'—')}</b></p>${p.stir?`<p>STIR: ${esc(p.stir)}</p>`:''}${p.addr?`<p>Manzil: ${esc(p.addr)}</p>`:''}${p.bank?`<p>Bank: ${esc(p.bank)}</p>`:''}${p.mfo?`<p>MFO: ${esc(p.mfo)}</p>`:''}${p.acc?`<p>H/r: ${esc(grpAcc(p.acc))}</p>`:''}${p.phone?`<p>Tel.: ${esc(p.phone)}</p>`:''}${p.contact?`<p>Mas’ul: ${esc(p.contact)}</p>`:''}</div>`}
function docHTML(d){const T=TYPES[d.type],C=docCalc(d),sl=seller(d.sel),cl=client(d.cl),cur=d.cur,es=effStatus(d,C);
 const hasD=C.L.some(x=>x.disc>0),hasV=C.vat>0||d.vm!='none';
 const rows=(d.items||[]).map((it,i)=>{const x=C.L[i];return`<tr><td class="n">${i+1}</td><td>${esc(it.n||'—')}</td><td>${esc(it.u||'')}</td><td class="n">${num(x.q)}</td><td class="n">${amt(x.p,cur)}</td>${hasD?`<td class="n">${x.disc?amt(x.disc,cur):'—'}</td>`:''}<td class="n">${amt(x.net,cur)}</td>${hasV?`<td class="n">${x.rate?x.rate+' %':'QQSsiz'}</td><td class="n">${x.vat?amt(x.vat,cur):'—'}</td>`:''}<td class="n"><b>${amt(x.total,cur)}</b></td></tr>`}).join('');
 const vatRows=Object.keys(C.by).filter(r=>+r>0).map(r=>`<div><span>QQS ${r} %</span><span>${money(C.by[r].vat,cur)}</span></div>`).join('');
 const sig=d.type=='akt'?`<div class="sg"><div><b>${esc(T.a)}:</b><br>${esc(sl&&sl.name||'')}<br><br>Rahbar <span class="ln"></span> ${esc(sl&&sl.dir||'')}<div class="mo">M.O‘.</div></div><div><b>${esc(T.b)}:</b><br>${esc(cl&&cl.name||'')}<br><br>Rahbar <span class="ln"></span> ${esc(cl&&cl.contact||'')}<div class="mo">M.O‘.</div></div></div>`
  :d.type=='chek'?`<div class="sg"><div>Qabul qildi <span class="ln"></span> ${esc(sl&&(sl.buh||sl.dir)||'')}<div class="mo">M.O‘.</div></div><div>To‘lovchi <span class="ln"></span></div></div>`
  :d.type=='tt'?`<div class="sg"><div>Rahbar <span class="ln"></span> ${esc(sl&&sl.dir||'')}<div class="mo">M.O‘.</div></div><div></div></div>`
  :`<div class="sg"><div>Rahbar <span class="ln"></span> ${esc(sl&&sl.dir||'')}<br><br>Bosh hisobchi <span class="ln"></span> ${esc(sl&&sl.buh||'')}<div class="mo">M.O‘.</div></div><div>Qabul qildi <span class="ln"></span><br><br>Ishonchnoma № ______ sana ________<div class="mo">(${esc(T.b.toLowerCase())} vakili)</div></div></div>`;
 const intro=d.type=='tt'?`<p style="margin:8px 0">Hurmatli hamkor! Sizga quyidagi mahsulot va xizmatlarni taklif etamiz${d.valid?` (taklif <b>${fdt(d.valid)}</b> gacha amal qiladi)`:''}:</p>`
  :d.type=='akt'?`<p style="margin:8px 0">Biz, quyida imzo chekuvchilar, ${esc(T.a.toLowerCase())} — <b>${esc(sl&&sl.name||'—')}</b> va ${esc(T.b.toLowerCase())} — <b>${esc(cl&&cl.name||'—')}</b>${d.basis?' ('+esc(d.basis)+')':''}, quyidagi ishlar (xizmatlar) to‘liq hajmda bajarilganini tasdiqlaymiz:</p>`:'';
 const after=d.type=='akt'?`<p style="margin:8px 0">Ishlar belgilangan muddatda va sifatli bajarildi. Tomonlarning bir-biriga e’tirozlari yo‘q.</p>`:'';
 return`<div class="h"><div><div class="org">${esc(sl&&sl.name||'Sotuvchi ko‘rsatilmagan')}</div><div style="font-size:12px;color:#444">${esc([sl&&sl.stir?'STIR '+sl.stir:'',sl&&sl.phone,sl&&sl.email].filter(Boolean).join(' · '))}</div></div>
 <div class="ti"><b>${esc(T.T)}</b>№ ${esc(d.no||'—')}<br>Sana: ${fdt(d.d)}${d.due&&d.type!='chek'?`<br>To‘lov muddati: ${fdt(d.due)}`:''}${d.basis&&d.type!='akt'?`<br>Asos: ${esc(d.basis)}`:''}${d.cur=='USD'&&+pnum(d.rate)?`<br>Kurs: 1 USD = ${num(+pnum(d.rate),2)} so‘m`:''}</div></div>
 ${d.type=='tt'?`<div class="pt" style="grid-template-columns:1fr">${partyHTML(T.b,cl)}</div>`:`<div class="pt">${partyHTML(T.a,sl)}${partyHTML(T.b,cl)}</div>`}
 ${intro}<table><thead><tr><th>№</th><th>Nomi</th><th>O‘lchov</th><th>Miqdor</th><th>Narx${d.incl?' (QQS bilan)':''}</th>${hasD?'<th>Chegirma</th>':''}<th>${d.incl?'QQSsiz':'Summa'}</th>${hasV?'<th>QQS stavka</th><th>QQS summa</th>':''}<th>Jami</th></tr></thead><tbody>${rows||`<tr><td colspan="9" style="text-align:center;color:#999">Qatorlar yo‘q</td></tr>`}</tbody></table>
 <div class="tot">${C.disc?`<div><span>Chegirma</span><span>−${money(C.disc,cur)}</span></div>`:''}<div><span>QQSsiz summa</span><span>${money(C.net,cur)}</span></div>${vatRows||`<div><span>QQS</span><span>${d.vm=='none'?'QQSsiz':'0'}</span></div>`}<div class="g"><span>Jami${d.type=='chek'?' to‘landi':' to‘lovga'}</span><span>${money(C.total,cur)}</span></div>
 ${(d.type=='hf'||d.type=='akt')&&C.paid?`<div><span>To‘langan</span><span>${money(C.paid,cur)}</span></div><div><b>Qoldiq</b><b>${money(C.due,cur)}</b></div>`:''}${d.cur=='USD'&&+pnum(d.rate)?`<div><span>So‘mda</span><span>${som(C.total*+pnum(d.rate))}</span></div>`:''}</div>
 <div class="wd">Jami summa so‘z bilan: <b>${esc(sumWords(C.total,cur,{cap:true,always:st.set.always}))}</b>${C.vat?`, shu jumladan QQS: ${esc(money(C.vat,cur))}`:''}.</div>
 ${d.type=='chek'?`<div class="wd">To‘lov usuli: <b>${esc(d.pm||'Naqd')}</b>${d.ref&&docBy(d.ref)?` · Hujjat bo‘yicha: ${esc(docBy(d.ref).no)}`:''}</div>`:''}
 ${after}${d.note?`<div class="nt">${esc(d.note)}</div>`:''}
 ${es=='tolandi'&&d.type!='tt'?'<div style="text-align:right"><span class="stamp">TO‘LANDI</span></div>':es=='bekor'?'<div style="text-align:right"><span class="stamp bad">BEKOR QILINGAN</span></div>':''}
 ${sig}`}

/* ================= ro‘yxat ================= */
const stTag=s=>`<span class="fk-st" style="--c:${STS[s][1]}">${STS[s][0]}</span>`;
function vList(){const u=st.ui,td=today();const R=aging(st.docs,td,'UZS');const ov=R.B.slice(1).reduce((s,x)=>s+x,0);const T=pd(td);
 const mm=monthly(st.docs,T.getFullYear(),'UZS')[T.getMonth()];const ru=aging(st.docs,td,'USD');
 const L=filterDocs(st.docs,u,st.clients,td);
 return`<div class="fk-stats"><div class="stat hi"><small>To‘lanmagan (debitorlik)</small><b>${som(R.total)}</b><small>${R.list.length} ta hujjat${ru.total?' · '+money(ru.total,'USD'):''}</small></div><div class="stat"><small>Muddati o‘tgan</small><b class="${ov?'bad':''}">${som(ov)}</b><small>${R.list.filter(x=>x.days>0).length} ta</small></div><div class="stat"><small>Bu oy hisoblangan</small><b>${som(mm.inv)}</b><small>${mm.n} ta hujjat</small></div><div class="stat"><small>Bu oy tushum</small><b>${som(mm.paid)}</b><small>${OYLAR[T.getMonth()]}</small></div></div>
 <div class="fk-new">${Object.keys(TYPES).map(t=>`<button type="button" class="${t=='hf'?'':'ghost'}" data-new="${t}">+ ${TYPES[t].t}</button>`).join('')}</div>
 <div class="fk-flt"><input id="fk-q" type="search" value="${esc(u.q)}" placeholder="Qidirish: raqam, mijoz, mahsulot…" aria-label="Hujjatlarni qidirish" autocomplete="off">
 <select data-u="type" aria-label="Hujjat turi"><option value="">Barcha turlar</option>${Object.keys(TYPES).map(t=>`<option value="${t}"${u.type==t?' selected':''}>${TYPES[t].t}</option>`).join('')}</select>
 <select data-u="per" aria-label="Davr">${[['','Barcha vaqt'],['m','Shu oy'],['pm','O‘tgan oy'],['y','Shu yil']].map(([k,t])=>`<option value="${k}"${u.per==k?' selected':''}>${t}</option>`).join('')}</select></div>
 <div class="chips" style="margin-bottom:10px" role="group" aria-label="Holat bo‘yicha">${[['','Hammasi'],['tolanmagan','To‘lanmagan'],['muddati','Muddati o‘tgan'],['qoralama','Qoralama'],['yuborildi','Yuborildi'],['qisman','Qisman'],['tolandi','To‘langan'],['bekor','Bekor']].map(([k,t])=>`<button type="button" class="chip${u.st==k?' on':''}" data-fst="${k}" aria-pressed="${u.st==k}">${t}</button>`).join('')}</div>
 <div class="row between" style="margin-bottom:6px"><span class="muted small">${L.length} ta hujjat${L.length?' · jami '+som(L.filter(d=>d.cur=='UZS').reduce((s,d)=>s+docCalc(d).total,0)):''}</span>${u.q||u.type||u.per||u.st?'<button type="button" class="link small" data-a="fclr">Filtrlarni tozalash</button>':''}</div>
 ${L.length?`<ul class="fk-dl">${L.map(d=>{const C=docCalc(d),s=effStatus(d,C,td),cl=client(d.cl);
  return`<li tabindex="0" data-open="${d.id}" aria-label="${esc(TYPES[d.type].t+' '+d.no)}"><div style="min-width:0"><div class="t1"><b>${esc(d.no)}</b><span class="tag">${TYPES[d.type].t}</span>${stTag(s)}</div><div class="t2">${fdt(d.d)} · ${esc(cl?cl.name:'mijoz ko‘rsatilmagan')}${d.due&&isRecv(d)&&C.due>0?' · muddat '+fdt(d.due):''}</div></div>
  <div class="sum">${money(C.total,d.cur)}${isRecv(d)&&C.paid&&C.due>0?`<small>qoldiq ${money(C.due,d.cur)}</small>`:''}</div>
  <div class="act"><button type="button" class="ghost sm" data-dup="${d.id}">Nusxa ko‘chirish</button>${isRecv(d)&&C.due>0?`<button type="button" class="ghost sm" data-paid="${d.id}">To‘landi</button>`:''}<button type="button" class="ghost sm danger-t" data-del="${d.id}">O‘chirish</button></div></li>`}).join('')}</ul>`:`<div class="empty">${st.docs.length?'Filtr bo‘yicha hujjat topilmadi':'Hali hujjat yo‘q — yuqoridagi tugmalardan birini bosing'}</div>`}`}

/* ================= tahrirlash ================= */
const inp=(f,lab,v,extra)=>`<label class="f">${lab}<input data-f="${f}" value="${esc(v==null?'':v)}" ${extra||''}></label>`;
function knownItems(){const m={};st.docs.forEach(d=>(d.items||[]).forEach(i=>{if(i.n&&i.p!==''&&i.p!=null)m[i.n]={p:i.p,u:i.u}}));return m}
function vEdit(){const d=docBy(st.ui.edit);if(!d)return`<div class="empty">Tahrirlash uchun hujjat tanlanmagan.<div class="fk-new" style="justify-content:center;margin-top:12px">${Object.keys(TYPES).map(t=>`<button type="button" class="ghost" data-new="${t}">+ ${TYPES[t].t}</button>`).join('')}</div></div>`;
 const T=TYPES[d.type],dup=st.docs.some(x=>x.id!=d.id&&x.type==d.type&&x.no==d.no);const KI=knownItems();
 return`<div class="fk-ed"><div class="fk-form">
 <div class="row between"><div class="seg" role="radiogroup" aria-label="Hujjat turi">${Object.keys(TYPES).map(t=>`<button type="button" role="radio" aria-checked="${d.type==t}" class="${d.type==t?'on':''}" data-dtype="${t}">${TYPES[t].t}</button>`).join('')}</div><span class="muted tiny" id="fk-saved" aria-live="polite"></span></div>
 <div class="fk-g3"><label class="f">Raqam<input data-f="no" value="${esc(d.no)}" autocomplete="off"></label>${inp('d','Sana',d.d,'type="date"')}${d.type=='tt'?inp('valid','Amal qiladi',d.valid,'type="date"'):d.type=='chek'?`<label class="f">To‘lov usuli<select data-f="pm">${PMS.map(p=>`<option${d.pm==p?' selected':''}>${p}</option>`).join('')}</select></label>`:inp('due','To‘lov muddati',d.due,'type="date"')}</div>
 ${dup?'<div class="fk-warn">Bu raqam boshqa hujjatda ham bor.</div>':''}
 ${d.type=='hf'||d.type=='akt'?`<div class="chips">${[0,5,10,15,30,45].map(n=>`<button type="button" class="chip" data-dd="${n}">${n?'+'+n+' kun':'Bugun'}</button>`).join('')}</div>`:''}
 <div class="fk-g2"><label class="f">Holat<select data-f="status">${(d.type=='tt'?[['qoralama','Qoralama'],['yuborildi','Yuborildi'],['qabul','Qabul qilindi'],['bekor','Bekor qilingan']]:[['qoralama','Qoralama'],['yuborildi',d.type=='chek'?'Berildi':'Yuborildi'],['bekor','Bekor qilingan']]).map(([k,t])=>`<option value="${k}"${d.status==k?' selected':''}>${t}</option>`).join('')}</select></label>
 <label class="f">Valyuta<select data-f="cur"><option value="UZS"${d.cur=='UZS'?' selected':''}>so‘m (UZS)</option><option value="USD"${d.cur=='USD'?' selected':''}>AQSh dollari (USD)</option></select></label></div>
 ${d.cur=='USD'?inp('rate','Kurs: 1 USD necha so‘m (ixtiyoriy)',d.rate,'inputmode="decimal"'):''}
 <h4>Tomonlar</h4><div class="fk-g2"><label class="f">${esc(T.a)}<select data-f="sel">${st.sellers.map(s=>`<option value="${s.id}"${d.sel==s.id?' selected':''}>${esc(s.name||'Nomsiz')}</option>`).join('')||'<option value="">— rekvizit qo‘shing —</option>'}</select></label>
 <label class="f">${esc(T.b)}<select data-f="cl"><option value="">— tanlang —</option>${st.clients.map(c=>`<option value="${c.id}"${d.cl==c.id?' selected':''}>${esc(c.name||'Nomsiz')}</option>`).join('')}</select></label></div>
 <div class="row tight"><button type="button" class="ghost sm" data-a="qcl">+ Yangi mijoz</button>${d.cl?'<button type="button" class="ghost sm" data-a="ecl">Mijoz rekvizitlari</button>':''}</div>
 ${d.type!='chek'?inp('basis','Asos (shartnoma, buyurtma)',d.basis,'placeholder="Shartnoma № 12, 01.02.2026"'):''}
 <h4>Mahsulot va xizmatlar</h4>
 <div class="seg" role="radiogroup" aria-label="QQS">${[['none','QQSsiz'],['doc','QQS butun hujjatga'],['line','Har qatorda']].map(([k,t])=>`<button type="button" role="radio" aria-checked="${d.vm==k}" class="${d.vm==k?'on':''}" data-vm="${k}">${t}</button>`).join('')}</div>
 ${d.vm!='none'?`<div class="row tight">${d.vm=='doc'?`<label class="f" style="flex:0 0 120px">QQS stavkasi, %<input data-f="vat" value="${esc(d.vat)}" inputmode="decimal" list="fk-vats"></label>`:''}<label class="ck"><input type="checkbox" data-f="incl" ${d.incl?'checked':''}> Narxlar QQS bilan kiritilgan</label></div>`:''}
 <datalist id="fk-vats"><option value="12"><option value="0"><option value="15"></datalist><datalist id="fk-units">${UNITS.map(u=>`<option value="${u}">`).join('')}</datalist><datalist id="fk-names">${Object.keys(KI).slice(0,300).map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
 <div id="fk-items" class="stack">${(d.items||[]).map((it,i)=>itemRow(d,it,i)).join('')}</div>
 <div class="row tight"><button type="button" class="ghost" data-a="iadd">+ Qator qo‘shish</button><label class="f" style="flex:0 0 150px">Umumiy chegirma, %<input data-f="dcAll" value="${esc(d.dcAll||0)}" inputmode="decimal"></label></div>
 <div class="fk-tt" id="fk-tt"></div>
 ${d.type=='hf'||d.type=='akt'?`<h4>To‘lovlar</h4><ul class="fk-pays" id="fk-pays"></ul>
 <div class="fk-g3"><label class="f">Sana<input type="date" id="fk-pd" value="${today()}"></label><label class="f">Summa<input id="fk-pa" inputmode="decimal" placeholder="0"></label><label class="f">Usul<select id="fk-pm">${PMS.map(p=>`<option>${p}</option>`).join('')}</select></label></div>
 <div class="row tight"><button type="button" class="ghost sm" data-a="padd">+ To‘lov qo‘shish</button><button type="button" class="ghost sm" data-a="pfull">Qoldiqni to‘liq to‘lash</button></div>`:''}
 <label class="f">Izoh va shartlar<textarea data-f="note" rows="3" placeholder="To‘lov shartlari, yetkazib berish, kafolat…">${esc(d.note||'')}</textarea></label>
 <div class="row tight">${d.type=='tt'?'<button type="button" data-a="tt2hf">Hisob-fakturaga aylantirish</button>':''}${d.type=='hf'?'<button type="button" class="ghost" data-a="hf2akt">Dalolatnoma yaratish</button>':''}<button type="button" class="ghost" data-a="dupcur">Nusxa ko‘chirish</button><button type="button" class="ghost danger-t" data-a="delcur">O‘chirish</button></div>
 </div>
 <div class="fk-pw"><div class="fk-bar"><button type="button" data-a="print">Chop etish (A4)</button><button type="button" class="ghost" data-a="ctext">Matn nusxasi</button><button type="button" class="ghost" data-a="list">← Ro‘yxat</button></div><div id="fk-doc" aria-label="Hujjat ko‘rinishi"></div></div></div>`}
function itemRow(d,it,i){const x=lineCalc(it,d);return`<div class="fk-it" data-iid="${it.id}"><label class="nm">${i+1}. Nomi<input data-it="n" value="${esc(it.n)}" list="fk-names" placeholder="Mahsulot yoki xizmat" autocomplete="off"></label><button type="button" class="x rm" data-irm="${it.id}" aria-label="${i+1}-qatorni o‘chirish">×</button>
 <label>Miqdor<input data-it="q" value="${esc(it.q)}" inputmode="decimal"></label><label>O‘lchov<input data-it="u" value="${esc(it.u)}" list="fk-units"></label><label class="w2">Narx<input data-it="p" value="${esc(it.p)}" inputmode="decimal" placeholder="0"></label><label>Chegirma %<input data-it="dc" value="${esc(it.dc||0)}" inputmode="decimal"></label>${d.vm=='line'?`<label>QQS %<input data-it="vat" value="${esc(it.vat)}" inputmode="decimal" list="fk-vats"></label>`:'<span></span>'}
 <div class="tot"><span>${x.disc?'chegirma '+amt(x.disc,d.cur)+' · ':''}${x.rate?'QQS '+x.rate+' %: '+amt(x.vat,d.cur):'QQSsiz'}</span><b data-itot="${it.id}">${money(x.total,d.cur)}</b></div></div>`}
function updTot(){const d=docBy(st.ui.edit);if(!d)return;const C=docCalc(d);const t=$('fk-tt');
 if(t)t.innerHTML=`${C.disc?`<span>Chegirma</span><b>−${money(C.disc,d.cur)}</b>`:''}<span>QQSsiz summa</span><b>${money(C.net,d.cur)}</b>${Object.keys(C.by).filter(r=>+r>0).map(r=>`<span>QQS ${r} %</span><b>${money(C.by[r].vat,d.cur)}</b>`).join('')}<span class="big">Jami</span><b class="big">${money(C.total,d.cur)}</b>${(d.type=='hf'||d.type=='akt')&&C.paid?`<span>To‘langan</span><b>${money(C.paid,d.cur)}</b><span>Qoldiq</span><b class="${C.due?'warn':'ok'}">${money(C.due,d.cur)}</b>`:''}<span style="grid-column:1/-1" class="muted tiny">${esc(sumWords(C.total,d.cur,{cap:true,always:st.set.always}))}</span>`;
 (d.items||[]).forEach((it,i)=>{const b=el.querySelector('[data-itot="'+it.id+'"]');if(b){const x=C.L[i];b.textContent=money(x.total,d.cur);const s=b.previousElementSibling;if(s)s.textContent=(x.disc?'chegirma '+amt(x.disc,d.cur)+' · ':'')+(x.rate?'QQS '+x.rate+' %: '+amt(x.vat,d.cur):'QQSsiz')}});
 const p=$('fk-pays');if(p)p.innerHTML=(d.pays||[]).length?d.pays.map(x=>`<li><span>${fdt(x.d)}</span><b>${money(+pnum(x.a)||0,d.cur)}</b><span class="muted">${esc(x.m||'')}${x.note?' · '+esc(x.note):''}</span><span class="grow"></span><button type="button" class="ghost sm" data-prc="${x.id}">Chek</button><button type="button" class="x" data-prm="${x.id}" aria-label="To‘lovni o‘chirish">×</button></li>`).join(''):'<li class="muted">To‘lovlar hali yo‘q</li>';
 const dv=$('fk-doc');if(dv)dv.innerHTML=docHTML(d)}

/* ================= mijozlar va rekvizitlar ================= */
const PF=[['name','Nomi (tashkilot yoki F.I.Sh.)'],['stir','STIR (INN)'],['addr','Manzil'],['phone','Telefon'],['email','E-pochta'],['bank','Bank nomi'],['mfo','MFO'],['acc','Hisob raqam']];
function pForm(p,kind){const fs=kind=='s'?PF.concat([['dir','Rahbar F.I.Sh.'],['buh','Bosh hisobchi F.I.Sh.']]):PF.concat([['contact','Mas’ul shaxs']]);const a=kind=='s'?'sf':'cf';
 return`<div class="fk-g2">${fs.map(([k,t])=>`<label class="f${k=='name'||k=='addr'?'" style="grid-column:1/-1':''}">${t}<input data-${a}="${k}" value="${esc(p[k]||'')}" ${k=='stir'||k=='mfo'||k=='acc'?'inputmode="numeric"':''} autocomplete="off">${(k in chk)&&!chk[k](p[k])?`<span class="fk-warn">${k=='stir'?'STIR 9 ta raqamdan iborat bo‘ladi':k=='mfo'?'MFO 5 ta raqam':'Hisob raqam 20 ta raqam'}</span>`:''}</label>`).join('')}</div>`}
function vClients(){const q=String(st.ui.clq||'').toLowerCase();const L=st.clients.filter(c=>!q||[c.name,c.stir,c.phone,c.addr].join(' ').toLowerCase().indexOf(q)>=0);const ed=client(st.ui.cedit);
 const stat=byClient(st.docs,'UZS');
 return`<div class="grid g2"><div><div class="fk-flt"><input id="fk-clq" type="search" value="${esc(st.ui.clq)}" placeholder="Mijozni qidirish" aria-label="Mijozni qidirish" autocomplete="off"><button type="button" data-a="cladd">+ Mijoz</button></div>
 ${L.length?`<ul class="fk-cl">${L.map(c=>{const s=stat.find(x=>x.cl==c.id);return`<li><div style="min-width:0"><div class="nm">${esc(c.name||'Nomsiz')}</div><div class="mt">${esc([c.stir?'STIR '+c.stir:'',c.phone,c.addr].filter(Boolean).join(' · ')||'rekvizitlar to‘ldirilmagan')}</div></div><div class="sum" style="text-align:right">${s?`<b>${som(s.inv)}</b><div class="mt">${s.n} ta hujjat${s.due?' · <span class="bad">qarz '+som(s.due)+'</span>':''}</div>`:'<span class="mt">hujjat yo‘q</span>'}</div>
  <div class="act"><button type="button" class="ghost sm" data-cled="${c.id}">Tahrirlash</button><button type="button" class="ghost sm" data-clnew="${c.id}">+ Hisob-faktura</button><button type="button" class="ghost sm" data-cldocs="${c.id}">Hujjatlari</button><button type="button" class="ghost sm danger-t" data-cldel="${c.id}">O‘chirish</button></div></li>`}).join('')}</ul>`:'<div class="empty">Mijoz topilmadi</div>'}</div>
 <div>${ed?`<div class="box stack"><h3 style="margin:0">Mijoz rekvizitlari</h3>${pForm(ed,'c')}<div class="row tight"><button type="button" data-a="cldone">Tayyor</button></div><p class="muted tiny" style="margin:0">O‘zgarishlar avtomatik saqlanadi va shu mijozning barcha hujjatlarida ko‘rinadi.</p></div>`:'<div class="empty">Tahrirlash uchun mijozni tanlang yoki yangisini qo‘shing.</div>'}</div></div>`}
function vSeller(){const ed=seller(st.ui.sedit)||seller(st.sel)||st.sellers[0];const s=st.set;
 return`<div class="grid g2"><div class="stack"><div class="box stack"><div class="row between"><h3 style="margin:0">Sotuvchi rekvizitlari</h3><button type="button" class="ghost sm" data-a="sadd">+ Profil</button></div>
 ${st.sellers.length>1?`<div class="chips">${st.sellers.map(x=>`<button type="button" class="chip${ed&&ed.id==x.id?' on':''}" data-sed="${x.id}">${esc(x.name||'Nomsiz')}${st.sel==x.id?' ★':''}</button>`).join('')}</div>`:''}
 ${ed?pForm(ed,'s')+`<div class="row tight">${st.sel!=ed.id?'<button type="button" class="ghost sm" data-a="sdef">Asosiy qilish</button>':'<span class="muted small">★ Yangi hujjatlarda shu profil ishlatiladi</span>'}${st.sellers.length>1?'<button type="button" class="ghost sm danger-t" data-a="sdel">Profilni o‘chirish</button>':''}</div>`:'<div class="empty">Profil yo‘q</div>'}
 <p class="muted tiny" style="margin:0">Rekvizitlar faqat shu brauzerda saqlanadi va hech qayerga yuborilmaydi.</p></div></div>
 <div class="stack"><div class="box stack"><h3 style="margin:0">Raqamlash</h3><p class="muted tiny" style="margin:0">{Y} — yil, {M} — oy. Masalan, HF-{Y}- → HF-${new Date().getFullYear()}-0001</p>
 ${Object.keys(TYPES).map(t=>`<div class="fk-g3" style="align-items:end"><label class="f">${TYPES[t].t}<input data-seqp="${t}" value="${esc(st.seq[t].p)}" autocomplete="off"></label><label class="f">Keyingi №<input data-seqn="${t}" value="${st.seq[t].n}" inputmode="numeric"></label><span class="muted small mono" style="padding-bottom:12px">${esc(fmtNo(st.seq[t].p,st.seq[t].n,today(),s.pad))}</span></div>`).join('')}
 <label class="f">Raqamdagi xonalar soni<select data-set="pad">${[1,2,3,4,5,6].map(n=>`<option${+s.pad==n?' selected':''}>${n}</option>`).join('')}</select></label></div>
 <div class="box stack"><h3 style="margin:0">Sukut bo‘yicha</h3><div class="fk-g2"><label class="f">QQS stavkasi, %<input data-set="vat" value="${esc(s.vat)}" inputmode="decimal" list="fk-vats2"></label><datalist id="fk-vats2"><option value="12"><option value="0"></datalist>
 <label class="f">QQS rejimi<select data-set="vm">${[['none','QQSsiz'],['doc','Butun hujjatga'],['line','Har qatorda']].map(([k,t])=>`<option value="${k}"${s.vm==k?' selected':''}>${t}</option>`).join('')}</select></label>
 <label class="f">To‘lov muddati, kun<input data-set="due" value="${esc(s.due)}" inputmode="numeric"></label><label class="f">Valyuta<select data-set="cur"><option value="UZS"${s.cur=='UZS'?' selected':''}>so‘m</option><option value="USD"${s.cur=='USD'?' selected':''}>USD</option></select></label></div>
 <label class="ck"><input type="checkbox" data-set="incl" ${s.incl?'checked':''}> Narxlar QQS bilan kiritiladi</label><label class="ck"><input type="checkbox" data-set="always" ${s.always?'checked':''}> So‘z bilan yozuvda «00 tiyin»ni doim ko‘rsatish</label>
 <label class="f">Hisob-faktura uchun standart shartlar<textarea data-set="terms" rows="2" placeholder="Masalan: to‘lov 10 bank kuni ichida amalga oshiriladi">${esc(s.terms||'')}</textarea></label></div>
 ${st.sample?'<div class="box stack"><h3 style="margin:0">Namuna ma’lumotlar</h3><p class="muted small" style="margin:0">«Namuna MChJ», namuna mijozlar va hujjatlar ko‘rsatish uchun qo‘shilgan.</p><div class="row"><button type="button" class="ghost danger-t" data-a="unsample">Namunalarni o‘chirish</button></div></div>':''}</div></div>`}

/* ================= hisobotlar ================= */
function vRep(){const u=st.ui,cur=u.rcur||'UZS',y=+u.ry||new Date().getFullYear(),td=today();const M=monthly(st.docs,y,cur),mx=Math.max(1,...M.map(m=>Math.max(m.inv,m.paid)));
 const ti=r2(M.reduce((s,m)=>s+m.inv,0)),tp=r2(M.reduce((s,m)=>s+m.paid,0));const C=byClient(st.docs,cur),A=aging(st.docs,td,cur);
 const years=[...new Set(st.docs.map(d=>pd(d.d).getFullYear()).concat([new Date().getFullYear()]))].sort((a,b)=>b-a);const mf=v=>money(v,cur);
 return`<div class="fk-rep"><div class="row" style="margin-bottom:12px"><div class="seg" role="radiogroup" aria-label="Valyuta">${['UZS','USD'].map(c=>`<button type="button" role="radio" aria-checked="${cur==c}" class="${cur==c?'on':''}" data-rcur="${c}">${c=='UZS'?'so‘m':'USD'}</button>`).join('')}</div><select data-u="ry" aria-label="Yil" style="width:auto">${years.map(x=>`<option${x==y?' selected':''}>${x}</option>`).join('')}</select><button type="button" class="ghost sm" data-a="rcopy">Hisobotdan nusxa</button></div>
 <div class="fk-stats"><div class="stat hi"><small>${y}-yil hisoblangan</small><b>${mf(ti)}</b></div><div class="stat"><small>${y}-yil tushum</small><b>${mf(tp)}</b></div><div class="stat"><small>Hozirgi debitorlik</small><b class="${A.total?'warn':''}">${mf(A.total)}</b><small>${A.list.length} ta hujjat</small></div></div>
 <h3>Oylar bo‘yicha</h3><div class="bars">${M.map((m,i)=>`<div class="bar" title="${OYLAR[i]}: hisoblangan ${esc(mf(m.inv))}, tushum ${esc(mf(m.paid))}"><span>${cap(OYLAR[i])}</span><div style="display:flex;flex-direction:column;gap:2px;height:auto;background:none"><i style="width:${m.inv/mx*100}%;height:7px"></i><i style="width:${m.paid/mx*100}%;height:7px;background:var(--ok)"></i></div><span class="mono tiny">${m.inv?amt(m.inv,cur):'—'}</span></div>`).join('')}</div>
 <p class="muted tiny"><span class="dotc" style="background:var(--acc)"></span> hisoblangan · <span class="dotc" style="background:var(--ok)"></span> tushum (to‘lovlar va cheklar)</p>
 <h3>Mijozlar bo‘yicha</h3>${C.length?`<div class="scroll"><table><tr><th>Mijoz</th><th class="n">Hujjat</th><th class="n">Hisoblangan</th><th class="n">To‘langan</th><th class="n">Qarz</th></tr>${C.map(c=>{const k=client(c.cl);return`<tr><td>${esc(k?k.name:'Mijoz ko‘rsatilmagan')}</td><td class="n">${c.n}</td><td class="n">${amt(c.inv,cur)}</td><td class="n">${amt(c.paid,cur)}</td><td class="n${c.due?' bad':''}">${c.due?amt(c.due,cur):'—'}</td></tr>`}).join('')}</table></div>`:'<div class="empty">Ma’lumot yo‘q</div>'}
 <h3>Debitorlik muddatlari</h3><div class="fk-stats">${AGE.map((t,i)=>`<div class="stat"><small>${t}</small><b class="${i>1&&A.B[i]?'bad':''}">${amt(A.B[i],cur)}</b></div>`).join('')}</div>
 ${A.list.length?`<div class="scroll"><table><tr><th>Hujjat</th><th>Mijoz</th><th>Muddat</th><th class="n">Kechikish</th><th class="n">Qoldiq</th></tr>${A.list.map(x=>{const d=docBy(x.id),k=client(d.cl);return`<tr class="${x.days>0?'':''}"><td><button type="button" class="link" data-open="${d.id}">${esc(d.no)}</button></td><td>${esc(k?k.name:'—')}</td><td>${fdt(d.due)||'—'}</td><td class="n${x.days>0?' bad':''}">${x.days>0?x.days+' kun':'—'}</td><td class="n">${amt(x.due,cur)}</td></tr>`}).join('')}</table></div>`:'<p class="muted">To‘lanmagan hujjat yo‘q.</p>'}</div>`}
function repText(){const u=st.ui,cur=u.rcur||'UZS',y=+u.ry||new Date().getFullYear();const M=monthly(st.docs,y,cur),A=aging(st.docs,today(),cur);
 return[y+'-yil hisoboti ('+cur+')'].concat(M.map((m,i)=>cap(OYLAR[i])+': hisoblangan '+money(m.inv,cur)+', tushum '+money(m.paid,cur))).concat(['','Debitorlik: '+money(A.total,cur)],AGE.map((t,i)=>t+': '+money(A.B[i],cur))).join('\n')}

/* ================= render ================= */
const TABS=[['list','Hujjatlar'],['edit','Tahrirlash'],['cl','Mijozlar'],['sel','Rekvizitlar'],['rep','Hisobotlar']];
function render(){if(!el)return;$$('#faktura .fk-tabs [role=tab]').forEach(b=>{const on=b.dataset.tab==st.ui.tab;b.classList.toggle('on',on);b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1});
 const b=$('fk-body');if(!b)return;const t=st.ui.tab;b.innerHTML=t=='edit'?vEdit():t=='cl'?vClients():t=='sel'?vSeller():t=='rep'?vRep():vList();if(t=='edit')updTot()}
function setTab(t){st.ui.tab=t;save();render()}
function openDoc(id){st.ui.edit=id;st.ui.tab='edit';save();render();if(typeof window!='undefined'&&window.scrollY>200)window.scrollTo(0,0)}
function addDoc(d){st.docs.unshift(d);syncSeq(d);openDoc(d.id)}
function delDoc(id){const i=st.docs.findIndex(x=>x.id==id);if(i<0)return;const d=st.docs[i];st.docs.splice(i,1);if(st.ui.edit==id){st.ui.edit=null;st.ui.tab='list'}save();render();
 toast(TYPES[d.type].t+' '+d.no+' o‘chirildi',{undo:()=>{st.docs.splice(i,0,d);save();render()}})}
function payFull(d){const C=docCalc(d);if(C.due<=0){toast('Bu hujjat to‘liq to‘langan');return}d.pays=d.pays||[];d.pays.push({id:uid(),d:today(),a:C.due,m:d.pm&&d.pm!='Naqd'?d.pm:'Bank o‘tkazmasi',note:'Qoldiq to‘landi'});if(d.status=='qoralama')d.status='yuborildi';save();toast(d.no+': '+money(C.due,d.cur)+' to‘lov qo‘shildi')}
function chekFromPay(d,p){const c=newDoc('chek');c.sel=d.sel;c.cl=d.cl;c.cur=d.cur;c.vm='none';c.incl=false;c.ref=d.id;c.pm=p.m||'Naqd';c.d=p.d||today();c.items=[{id:uid(),n:d.no+' bo‘yicha to‘lov',u:'xizmat',q:1,p:+pnum(p.a)||0,dc:0,vat:0}];c.note=p.note||'';return c}
function doPrint(){const r=document.documentElement;let fired=false;const bp=()=>{fired=true};r.classList.add('fk-pr');let pg=document.getElementById('fk-pgs');
 if(!pg){pg=document.createElement('style');pg.id='fk-pgs';pg.textContent='@page{size:A4;margin:12mm 12mm 14mm 14mm}';document.head&&document.head.appendChild(pg)}addEventListener('beforeprint',bp);const t0=Date.now();let ok=true;
 const done=()=>{r.classList.remove('fk-pr');const x=document.getElementById('fk-pgs');if(x)x.remove();removeEventListener('beforeprint',bp);removeEventListener('afterprint',done)};addEventListener('afterprint',done);
 try{if(typeof window.print!='function')throw new Error('no');window.print()}catch(e){ok=false}
 setTimeout(()=>{if(!ok||(!fired&&Date.now()-t0<400)){done();modal('Chop etish oynasi ochilmadi','<p>Brauzer yoki ushbu sahifa joylashgan muhit chop etishni bloklagan bo‘lishi mumkin.</p><ul><li>Matn nusxasini olib, Word yoki Google Docs’ga joylang.</li><li>Sahifani alohida oynada ochib, <kbd>Ctrl</kbd>+<kbd>P</kbd> bosing.</li></ul>',[{label:'Yopish',value:null,cls:'ghost'},{label:'Matndan nusxa olish',value:'c'}]).then(v=>{const d=docBy(st.ui.edit);if(v=='c'&&d)copy(docText(d))})}else setTimeout(done,1500)},300)}
async function quickClient(){const r=await modal('Yangi mijoz',`<div class="stack"><label class="f">Nomi<input id="fk-qn" autocomplete="off" placeholder="Tashkilot yoki F.I.Sh."></label><label class="f">STIR (ixtiyoriy)<input id="fk-qs" inputmode="numeric"></label><label class="f">Telefon (ixtiyoriy)<input id="fk-qp" inputmode="tel"></label></div>`,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Qo‘shish',value:m=>({n:m.querySelector('#fk-qn').value,s:m.querySelector('#fk-qs').value,p:m.querySelector('#fk-qp').value})}],{enter:true});
 if(!r||!String(r.n||'').trim())return null;const c={id:uid(),name:r.n.trim(),stir:String(r.s||'').trim(),phone:String(r.p||'').trim(),addr:'',bank:'',mfo:'',acc:'',contact:'',email:''};st.clients.push(c);save();toast('Mijoz qo‘shildi');return c}

/* ================= hodisalar ================= */
async function onClick(e){const t=e.target;if(!t||!t.closest)return;
 const tb=t.closest('[data-tab]');if(tb){setTab(tb.dataset.tab);return}
 const nw=t.closest('[data-new]');if(nw){addDoc(newDoc(nw.dataset.new));toast('Yangi '+TYPES[nw.dataset.new].t.toLowerCase()+' yaratildi');return}
 const du=t.closest('[data-dup]');if(du){e.stopPropagation&&e.stopPropagation();const s=docBy(du.dataset.dup);if(s){addDoc(newDoc(s.type,s));toast('Nusxa yaratildi')}return}
 const pf=t.closest('[data-paid]');if(pf){const d=docBy(pf.dataset.paid);if(d){payFull(d);render()}return}
 const dl=t.closest('[data-del]');if(dl){const d=docBy(dl.dataset.del);if(d&&await confirmBox(TYPES[d.type].t+' '+d.no+' o‘chirilsinmi?','O‘chirish',true))delDoc(d.id);return}
 const op=t.closest('[data-open]');if(op){openDoc(op.dataset.open);return}
 const fs=t.closest('[data-fst]');if(fs){st.ui.st=fs.dataset.fst;save();render();return}
 const rc=t.closest('[data-rcur]');if(rc){st.ui.rcur=rc.dataset.rcur;save();render();return}
 const d=docBy(st.ui.edit);
 const dt=t.closest('[data-dtype]');if(dt&&d){const nt=dt.dataset.dtype;if(nt==d.type)return;d.type=nt;const q=st.seq[nt];d.no=takeNo(nt,d.d);if(nt=='chek'){d.due='';d.status=d.status=='qoralama'?'qoralama':'yuborildi'}if(nt=='tt'&&!d.valid)d.valid=ds(addD(pd(d.d),14));if((nt=='hf'||nt=='akt')&&!d.due)d.due=ds(addD(pd(d.d),+st.set.due||0));if(nt!='tt'&&d.status=='qabul')d.status='yuborildi';save();render();return}
 const dd=t.closest('[data-dd]');if(dd&&d){d.due=ds(addD(pd(d.d),+dd.dataset.dd));save();render();return}
 const vm=t.closest('[data-vm]');if(vm&&d){d.vm=vm.dataset.vm;save();render();return}
 const ir=t.closest('[data-irm]');if(ir&&d){const i=d.items.findIndex(x=>x.id==ir.dataset.irm);if(i>=0){const it=d.items.splice(i,1)[0];save();render();toast('Qator o‘chirildi',{undo:()=>{d.items.splice(i,0,it);save();render()}})}return}
 const pr=t.closest('[data-prm]');if(pr&&d){d.pays=(d.pays||[]).filter(x=>x.id!=pr.dataset.prm);save();updTot();return}
 const prc=t.closest('[data-prc]');if(prc&&d){const p=(d.pays||[]).find(x=>x.id==prc.dataset.prc);if(p){addDoc(chekFromPay(d,p));toast('To‘lov cheki yaratildi')}return}
 const ce=t.closest('[data-cled]');if(ce){st.ui.cedit=ce.dataset.cled;save();render();return}
 const cn=t.closest('[data-clnew]');if(cn){const n=newDoc('hf');n.cl=cn.dataset.clnew;addDoc(n);return}
 const cds=t.closest('[data-cldocs]');if(cds){const c=client(cds.dataset.cldocs);st.ui.q=c?c.name:'';st.ui.type='';st.ui.st='';st.ui.per='';setTab('list');return}
 const cdl=t.closest('[data-cldel]');if(cdl){const c=client(cdl.dataset.cldel);if(!c)return;const n=st.docs.filter(x=>x.cl==c.id).length;if(!await confirmBox(`"${c.name}" o‘chirilsinmi?`+(n?` U ${n} ta hujjatda ishlatilgan — hujjatlarda mijoz ko‘rsatilmay qoladi.`:''),'O‘chirish',true))return;const i=st.clients.indexOf(c);st.clients.splice(i,1);if(st.ui.cedit==c.id)st.ui.cedit='';save();render();toast('Mijoz o‘chirildi',{undo:()=>{st.clients.splice(i,0,c);save();render()}});return}
 const se=t.closest('[data-sed]');if(se){st.ui.sedit=se.dataset.sed;save();render();return}
 const b=t.closest('[data-a]');if(!b)return;const a=b.dataset.a;
 if(a=='fclr'){Object.assign(st.ui,{q:'',type:'',st:'',per:''});save();render()}
 else if(a=='list')setTab('list');
 else if(a=='iadd'&&d){d.items.push({id:uid(),n:'',u:d.items.length?d.items[d.items.length-1].u:'dona',q:1,p:'',dc:0,vat:d.vat});save();render();const ins=el.querySelectorAll('#fk-items [data-it=n]');const last=ins[ins.length-1];if(last&&last.focus)last.focus()}
 else if(a=='padd'&&d){const v=pnum(($('fk-pa')||{}).value);if(!(v>0)){toast('To‘lov summasini kiriting');return}d.pays=d.pays||[];d.pays.push({id:uid(),d:($('fk-pd')||{}).value||today(),a:r2(v),m:($('fk-pm')||{}).value||'Naqd',note:''});if(d.status=='qoralama')d.status='yuborildi';save();render();toast('To‘lov qo‘shildi')}
 else if(a=='pfull'&&d){payFull(d);render()}
 else if(a=='print')doPrint();
 else if(a=='ctext'&&d)copy(docText(d),b);
 else if(a=='dupcur'&&d){addDoc(newDoc(d.type,d));toast('Nusxa yaratildi')}
 else if(a=='delcur'&&d){if(await confirmBox(TYPES[d.type].t+' '+d.no+' o‘chirilsinmi?','O‘chirish',true))delDoc(d.id)}
 else if(a=='tt2hf'&&d){const n=newDoc('hf',d);n.basis=d.basis||('Tijorat taklifi № '+d.no);if(d.status!='bekor')d.status='qabul';addDoc(n);toast('Taklif asosida hisob-faktura yaratildi')}
 else if(a=='hf2akt'&&d){const n=newDoc('akt',d);n.basis=d.basis||('Hisob-faktura № '+d.no);n.due='';addDoc(n);toast('Dalolatnoma yaratildi')}
 else if(a=='qcl'&&d){const c=await quickClient();if(c){d.cl=c.id;save();render()}}
 else if(a=='ecl'&&d){st.ui.cedit=d.cl;setTab('cl')}
 else if(a=='cladd'){const c={id:uid(),name:'Yangi mijoz',stir:'',addr:'',phone:'',email:'',bank:'',mfo:'',acc:'',contact:''};st.clients.unshift(c);st.ui.cedit=c.id;save();render();const i=el.querySelector('[data-cf=name]');if(i&&i.select){i.focus();i.select()}}
 else if(a=='cldone'){st.ui.cedit='';save();render()}
 else if(a=='sadd'){const s={id:uid(),name:'Yangi tashkilot',stir:'',addr:'',phone:'',email:'',bank:'',mfo:'',acc:'',dir:'',buh:''};st.sellers.push(s);st.ui.sedit=s.id;if(!st.sel)st.sel=s.id;save();render()}
 else if(a=='sdef'){const s=seller(st.ui.sedit)||st.sellers[0];if(s){st.sel=s.id;save();render();toast('Asosiy profil: '+s.name)}}
 else if(a=='sdel'){const s=seller(st.ui.sedit)||seller(st.sel);if(!s||st.sellers.length<2)return;if(!await confirmBox(`"${s.name}" profili o‘chirilsinmi?`,'O‘chirish',true))return;st.sellers=st.sellers.filter(x=>x!==s);if(st.sel==s.id)st.sel=st.sellers[0].id;st.ui.sedit='';save();render()}
 else if(a=='unsample'){if(!await confirmBox('Namuna sotuvchi, mijozlar va hujjatlar o‘chirilsinmi? O‘zingiz kiritgan yozuvlar qoladi.','O‘chirish',true))return;
  const ids={d:['d1','d2'],c:['c1','c2'],s:['s1']};st.docs=st.docs.filter(x=>ids.d.indexOf(x.id)<0);st.clients=st.clients.filter(x=>ids.c.indexOf(x.id)<0);
  const s1=seller('s1');if(s1){if(st.sellers.length>1)st.sellers=st.sellers.filter(x=>x.id!='s1');else Object.assign(s1,{name:'',stir:'',bank:'',mfo:'',acc:'',addr:'',phone:'',email:'',dir:'',buh:''})}
  if(!seller(st.sel))st.sel=st.sellers[0]?st.sellers[0].id:'';st.sample=false;if(!docBy(st.ui.edit))st.ui.edit=null;
  Object.keys(TYPES).forEach(t=>{if(!st.docs.some(x=>x.type==t))st.seq[t].n=1});save();render();toast('Namunalar o‘chirildi — rekvizitlaringizni kiriting')}
 else if(a=='rcopy')copy(repText(),b)}
const reList=debounce(()=>{const q=$('fk-q');const pos=q&&q.selectionStart;render();const n=$('fk-q');if(n&&n.focus&&document.activeElement!==n){n.focus();try{n.setSelectionRange(pos,pos)}catch(e){}}},250);
function onInput(e){const t=e.target;if(!t||!t.dataset)return;const d=docBy(st.ui.edit);const ds2=t.dataset;
 if(t.id=='fk-q'){st.ui.q=t.value;saveD();reList();return}
 if(t.id=='fk-clq'){st.ui.clq=t.value;reList2();return}
 if(ds2.f&&d){const f=ds2.f;if(t.type=='checkbox'){d[f]=t.checked}else d[f]=t.value;if(f=='no'){syncSeq(d)}if(f=='d'&&d.type=='tt'&&!d.valid)d.valid=ds(addD(pd(d.d),14));const sv=$('fk-saved');if(sv)sv.textContent='…';saveD();updTot();return}
 if(ds2.it&&d){const box=t.closest&&t.closest('[data-iid]');const id=box&&box.dataset.iid;const it=d.items.find(x=>x.id==id);if(!it)return;it[ds2.it]=t.value;
  if(ds2.it=='n'){const k=knownItems()[t.value];if(k&&(it.p===''||it.p==null)){it.p=k.p;it.u=k.u||it.u;const row=box;const pi=row.querySelector('[data-it=p]'),ui=row.querySelector('[data-it=u]');if(pi)pi.value=it.p;if(ui)ui.value=it.u}}
  saveD();updTot();return}
 if(ds2.cf){const c=client(st.ui.cedit);if(c){c[ds2.cf]=t.value;saveD()}return}
 if(ds2.sf){const s=seller(st.ui.sedit)||seller(st.sel)||st.sellers[0];if(s){s[ds2.sf]=t.value;saveD()}return}
 if(ds2.seqp){st.seq[ds2.seqp].p=t.value;saveD();return}
 if(ds2.seqn){const n=parseInt(t.value,10);if(n>0){st.seq[ds2.seqn].n=n;saveD()}return}
 if(ds2.set&&t.tagName!='SELECT'&&t.type!='checkbox'){const k=ds2.set;st.set[k]=k=='terms'?t.value:(isNaN(pnum(t.value))?st.set[k]:pnum(t.value));saveD();return}}
const reList2=debounce(()=>{const q=$('fk-clq');const pos=q&&q.selectionStart;render();const n=$('fk-clq');if(n&&n.focus){n.focus();try{n.setSelectionRange(pos,pos)}catch(e){}}},250);
function onChange(e){const t=e.target;if(!t||!t.dataset)return;const d=docBy(st.ui.edit);
 if(t.dataset.u){const k=t.dataset.u;st.ui[k]=k=='ry'?+t.value:t.value;save();render();return}
 if(t.dataset.f&&d&&(t.tagName=='SELECT'||t.type=='checkbox'||t.type=='date')){const f=t.dataset.f;d[f]=t.type=='checkbox'?t.checked:t.value;save();if(['cur','sel','cl','status','d'].indexOf(f)>=0||t.type=='checkbox')render();else updTot();return}
 if(t.dataset.cf||t.dataset.sf){save();render();return}
 if(t.dataset.seqp||t.dataset.seqn){save();render();return}
 if(t.dataset.set){const k=t.dataset.set;if(t.type=='checkbox')st.set[k]=t.checked;else if(t.tagName=='SELECT')st.set[k]=k=='pad'?+t.value:t.value;save();render()}}
function onKey(e){const t=e.target;if(!t)return;
 if(t.closest&&t.closest('.fk-tabs')&&(e.key=='ArrowRight'||e.key=='ArrowLeft')){e.preventDefault();const ks=TABS.map(x=>x[0]);const i=(ks.indexOf(st.ui.tab)+(e.key=='ArrowRight'?1:ks.length-1))%ks.length;setTab(ks[i]);const bs=$$('#faktura .fk-tabs [role=tab]');if(bs[i]&&bs[i].focus)bs[i].focus();return}
 if((e.key=='Enter'||e.key==' ')&&t.dataset&&t.dataset.open&&t.tagName=='LI'){e.preventDefault();openDoc(t.dataset.open);return}
 if(e.key=='Enter'&&t.id=='fk-pa'){e.preventDefault();const b=el.querySelector('[data-a=padd]');if(b)b.click()}}
/* Ctrl+P — tahrirlash ochiq bo‘lsa hujjatni chop etish */
function onDocKey(e){if(!vis||!el||el.hidden||document.querySelector('.modal'))return;if((e.ctrlKey||e.metaKey)&&(e.key||'').toLowerCase()=='p'&&st.ui.tab=='edit'&&docBy(st.ui.edit)){e.preventDefault();doPrint()}}

function init(sec){el=sec;st=load();save();
 el.innerHTML=CSS+`<div class="head"><div><h2>Hisob-faktura va chek</h2><p class="sub">Hisob-faktura, tijorat taklifi, to‘lov cheki va dalolatnoma: QQS, chegirmalar, qisman to‘lovlar, summa so‘z bilan, A4 chop etish va hisobotlar.</p></div></div>
 <div class="seg fk-tabs" role="tablist" aria-label="Bo‘limlar">${TABS.map(([k,t])=>`<button type="button" role="tab" data-tab="${k}" aria-controls="fk-body">${t}</button>`).join('')}</div><div id="fk-body" role="tabpanel"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('input',onInput);el.addEventListener('change',onChange);el.addEventListener('keydown',onKey);
 render()}

FI.app('faktura',{
 init,
 onShow(){vis=true;document.addEventListener('keydown',onDocKey);if(el){st=load();render()}},
 onHide(){vis=false;document.removeEventListener('keydown',onDocKey);if(st)save()},
 summary(){const s=st||load();const prev=st;st=s;try{const A=aging(s.docs,today(),'UZS'),ov=A.list.filter(x=>x.days>0).length;
  return A.total?{value:som(A.total),label:A.list.length+' ta to‘lanmagan hujjat'+(ov?' · '+ov+' tasi muddati o‘tgan':'')}:{value:s.docs.length+' ta hujjat',label:'to‘lanmagan qarz yo‘q'}}finally{st=prev}},
 _t:{r2,money,amt,words,sumWords,lineCalc,docCalc,effStatus,isSale,isRecv,fmtNo,noTail,monthly,byClient,aging,filterDocs,fdt,fdl,chk,grpAcc,seed,load,docText:d=>docText(d),docHTML:d=>docHTML(d),TYPES,_st:v=>{if(v)st=v;return st}}
});
})();
