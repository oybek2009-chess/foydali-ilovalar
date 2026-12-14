/* ====== Savdo daftari ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,addM,dayDiff,num,som,pnum,uid,OYLAR,cap,fdate,fshort,debounce,toast,modal,confirmBox,promptBox,copy}=FI;
const K='savdo';
const UNITS=['dona','kg','l','quti','paket','blok','m'];
const FRAC=['kg','l','m'];
const PAY={naqd:'Naqd',karta:'Karta',nasiya:'Nasiya'};
const PAYC={naqd:'var(--ok)',karta:'var(--info)',nasiya:'var(--warn)'};
const CATS=['Non va un mahsulotlari','Sut mahsulotlari','Go‘sht va kolbasa','Bakaleya','Ichimliklar','Shirinliklar','Meva va sabzavot','Maishiy kimyo','Boshqa'];
const r2=x=>Math.round(x*100)/100;
const r0=x=>Math.round(x);
const hm=t=>{const d=new Date(t);return pad(d.getHours())+':'+pad(d.getMinutes())};
const qf=(q,u)=>num(r2(q))+' '+(u||'dona');
const pct=x=>num(x,1)+' %';

/* ---------- hisob-kitob (sof funksiyalar) ---------- */
/* o‘rtacha tannarx: eski qoldiq va yangi kirim narxi bo‘yicha tortilgan o‘rtacha */
function avgCost(q0,c0,q,c){q0=+q0||0;c0=+c0||0;q=+q||0;c=+c||0;if(q<=0)return c0;if(q0<=0)return r2(c);return r2((q0*c0+q*c)/(q0+q))}
function discAmt(sub,k,v){v=+v||0;if(v<=0||sub<=0)return 0;const a=k=='%'?sub*Math.min(100,v)/100:v;return Math.min(sub,r0(a))}
/* savat: lines=[{q,price,cost}] */
function cartCalc(lines,k,v){const sub=r0(lines.reduce((a,l)=>a+(+l.q||0)*(+l.price||0),0)),cost=r2(lines.reduce((a,l)=>a+(+l.q||0)*(+l.cost||0),0)),disc=discAmt(sub,k,v),total=sub-disc,profit=r2(total-cost);
 return{sub,disc,total,cost,profit,margin:total>0?profit/total*100:0,markup:cost>0?profit/cost*100:0}}
const changeOf=(total,given)=>{given=+given||0;return given>=total?r0(given-total):null};
const markup=(c,p)=>c>0?(p-c)/c*100:0;
/* qaytarish summasi: chekdagi chegirma ulushi hisobga olinadi */
const ratioOf=s=>s.sub>0?s.total/s.sub:1;
function retAmt(sale,items){const k=ratioOf(sale);return r0(items.reduce((a,i)=>a+i.q*i.price*k,0))}
function retQty(st,sid,pid){return r2(st.rets.filter(r=>r.sid==sid).reduce((a,r)=>a+r.items.filter(i=>i.pid==pid).reduce((b,i)=>b+i.q,0),0))}
/* nasiya: musbat — mijoz do‘konga qarzdor */
function custBal(st,cid){let b=0;st.sales.forEach(s=>{if(s.pay=='nasiya'&&s.cid==cid)b+=s.total-(+s.up||0)});st.rets.forEach(r=>{if(r.how=='nasiya'&&r.cid==cid)b-=r.amt});st.npay.forEach(p=>{if(p.cid==cid)b-=p.a});return r0(b)}
function custLedger(st,cid){const ev=[];
 st.sales.forEach(s=>{if(s.pay=='nasiya'&&s.cid==cid)ev.push({d:s.d,at:s.at,t:`Nasiyaga savdo, chek №${s.no}`+((+s.up||0)>0?` (oldindan ${som(s.up)})`:''),a:s.total-(+s.up||0),k:'s',id:s.id})});
 st.rets.forEach(r=>{if(r.how=='nasiya'&&r.cid==cid)ev.push({d:r.d,at:r.at,t:'Qaytarilgan tovar',a:-r.amt,k:'r',id:r.id})});
 st.npay.forEach(p=>{if(p.cid==cid)ev.push({d:p.d,at:p.at,t:'To‘lov ('+(PAY[p.how]||'Naqd').toLowerCase()+')'+(p.note?' — '+p.note:''),a:-p.a,k:'p',id:p.id})});
 ev.sort((a,b)=>a.at-b.at);let run=0;ev.forEach(e=>{run=r0(run+e.a);e.bal=run});return ev}
function range(per,off,t0){const t=pd(t0||today());off=+off||0;
 if(per=='kun'){const d=addD(t,off);return{from:ds(d),to:ds(d),lbl:fdate(d,true)}}
 if(per=='hafta'){const e=addD(t,off*7),s=addD(e,-6);return{from:ds(s),to:ds(e),lbl:fshort(s)+' – '+fshort(e)+' '+e.getFullYear()}}
 if(per=='oy'){const m=addM(new Date(t.getFullYear(),t.getMonth(),1),off),e=new Date(m.getFullYear(),m.getMonth()+1,0);return{from:ds(m),to:ds(e),lbl:cap(OYLAR[m.getMonth()])+' '+m.getFullYear()}}
 return{from:'0000-01-01',to:'9999-12-31',lbl:'Butun davr'}}
function report(st,from,to){const inR=d=>d>=from&&d<=to;const R={n:0,gross:0,sub:0,disc:0,cost:0,retAmt:0,retCost:0,retN:0,pay:{naqd:0,karta:0,nasiya:0},prod:{},cat:{},days:{},exp:0,loss:0,items:0,npay:0};
 const catOf=pid=>{const p=st.prods.find(x=>x.id==pid);return p&&p.cat?p.cat:'Boshqa'};
 const day=d=>R.days[d]=R.days[d]||{rev:0,cost:0,n:0};
 st.sales.forEach(s=>{if(!inR(s.d))return;R.n++;R.gross+=s.total;R.sub+=s.sub;R.disc+=s.disc;R.cost+=s.cost;
  if(s.pay=='nasiya'){const up=+s.up||0;R.pay.naqd+=up;R.pay.nasiya+=s.total-up}else R.pay[s.pay]=(R.pay[s.pay]||0)+s.total;
  const k=ratioOf(s),dd=day(s.d);dd.rev+=s.total;dd.cost+=s.cost;dd.n++;
  s.items.forEach(i=>{const rev=i.q*i.price*k,c=i.q*i.cost,p=R.prod[i.pid]=R.prod[i.pid]||{pid:i.pid,n:i.n,unit:i.unit,q:0,rev:0,cost:0};p.q+=i.q;p.rev+=rev;p.cost+=c;R.items+=i.q;
   const cc=R.cat[catOf(i.pid)]=R.cat[catOf(i.pid)]||{rev:0,cost:0};cc.rev+=rev;cc.cost+=c})});
 st.rets.forEach(r=>{if(!inR(r.d))return;R.retN++;R.retAmt+=r.amt;R.retCost+=r.cost;const dd=day(r.d);dd.rev-=r.amt;dd.cost-=r.cost;
  r.items.forEach(i=>{const rev=i.q*i.price*(r.ratio||1),c=i.q*i.cost,p=R.prod[i.pid];if(p){p.q-=i.q;p.rev-=rev;p.cost-=c}const cc=R.cat[catOf(i.pid)];if(cc){cc.rev-=rev;cc.cost-=c}})});
 Object.keys(st.kassa).forEach(d=>{if(inR(d))(st.kassa[d].exps||[]).forEach(x=>R.exp+=+x.a||0)});
 st.ins.forEach(m=>{if(m.k=='out'&&inR(m.d))R.loss+=m.q*m.cost});
 st.npay.forEach(p=>{if(inR(p.d))R.npay+=p.a});
 R.rev=r0(R.gross-R.retAmt);R.cogs=r2(R.cost-R.retCost);R.profit=r2(R.rev-R.cogs);R.margin=R.rev>0?R.profit/R.rev*100:0;R.avg=R.n?R.gross/R.n:0;R.loss=r2(R.loss);R.net=r2(R.profit-R.exp-R.loss);
 R.top=Object.values(R.prod).filter(p=>p.q>0.0001).map(p=>Object.assign(p,{profit:p.rev-p.cost}));return R}
/* kassa: kun boshidagi naqd + naqd tushum − naqd qaytarish − xarajat */
function kassaCalc(st,d){const k=st.kassa[d]||null,R={open:k?+k.open||0:0,cash:0,card:0,nas:0,npCash:0,npCard:0,retCash:0,retCard:0,exp:0,n:0};
 st.sales.forEach(s=>{if(s.d!=d)return;R.n++;if(s.pay=='naqd')R.cash+=s.total;else if(s.pay=='karta')R.card+=s.total;else{R.cash+=+s.up||0;R.nas+=s.total-(+s.up||0)}});
 st.npay.forEach(p=>{if(p.d==d){if(p.how=='karta')R.npCard+=p.a;else R.npCash+=p.a}});
 st.rets.forEach(r=>{if(r.d==d){if(r.how=='naqd')R.retCash+=r.amt;else if(r.how=='karta')R.retCard+=r.amt}});
 if(k)(k.exps||[]).forEach(x=>R.exp+=+x.a||0);
 R.expect=r0(R.open+R.cash+R.npCash-R.retCash-R.exp);R.close=k&&k.close?k.close:null;R.diff=R.close?r0(R.close.cnt-R.expect):null;return R}
function invValue(prods){let c=0,p=0,n=0;prods.forEach(x=>{if(x.arch)return;const q=Math.max(0,+x.qty||0);c+=q*x.cost;p+=q*x.price;n++});return{cost:r0(c),retail:r0(p),gain:r0(p-c),n}}
const isLow=p=>!p.arch&&(+p.qty||0)<=(+p.min||0);
function receipt(s,shop,custName){const W=34,L=(a,b)=>{a=String(a);b=String(b);const sp=Math.max(1,W-a.length-b.length);return a+' '.repeat(sp)+b},line='-'.repeat(W),d=new Date(s.at);
 const o=[shop||'Do‘kon',`Chek №${s.no} · ${pad(d.getDate())}.${pad(d.getMonth()+1)}.${d.getFullYear()} ${hm(s.at)}`,line];
 s.items.forEach(i=>{o.push(i.n);o.push(L(`  ${num(r2(i.q))} ${i.unit} × ${num(i.price)}`,num(r0(i.q*i.price))))});
 o.push(line,L('Jami:',num(s.sub)));if(s.disc>0)o.push(L('Chegirma:','−'+num(s.disc)));o.push(L('To‘lanadi:',som(s.total)),L('To‘lov turi:',PAY[s.pay]));
 if(s.pay=='naqd'&&s.given>0){o.push(L('Berildi:',num(s.given)),L('Qaytim:',num(s.given-s.total)))}
 if(s.pay=='nasiya'){if(custName)o.push(L('Mijoz:',custName));if(+s.up>0)o.push(L('Oldindan:',num(s.up)));o.push(L('Nasiyaga:',num(s.total-(+s.up||0))))}
 o.push(line,'Xaridingiz uchun rahmat!');return o.join('\n')}
const csvCell=v=>{v=String(v==null?'':v);return /[;"\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
const csv=rows=>rows.map(r=>r.map(csvCell).join(';')).join('\n');

/* ---------- ma’lumot ---------- */
function base(){return{v:1,seq:1,shop:'Baraka do‘koni',prods:[],ins:[],sales:[],rets:[],custs:[],npay:[],kassa:{},set:{profit:true,neg:true},
 ui:{tab:'sotuv',cat:'',q:'',cart:[],dk:'%',dv:'',pay:'naqd',cid:'',up:'',given:'',pcat:'',psort:'n',plow:false,pq:'',per:'kun',off:0,tsort:'rev',hday:'',cust:'',kday:'',ik:'in'}}}
function seed(){const st=base(),t=pd(today()),now=Date.now();
 const P=(n,cat,unit,cost,price,qty,min,code)=>({id:uid(),n,cat,unit,cost,price,qty,min,code:code||'',arch:false});
 st.prods=[P('Non (patir)',CATS[0],'dona',3200,4000,40,15,'4780001000011'),P('Un 1-nav',CATS[0],'kg',5600,6500,85,20),P('Guruch (lazer)',CATS[3],'kg',17000,20000,48,10),
  P('Shakar',CATS[3],'kg',11500,13000,6,10),P('Makaron 400 g',CATS[3],'paket',6800,8500,30,8),P('Kungaboqar yog‘i 1 l',CATS[3],'dona',19500,23000,22,6,'4780001000028'),
  P('Ko‘k choy 100 g',CATS[4],'paket',7200,9000,25,6),P('Sut 1 l',CATS[1],'dona',9800,12000,18,8,'4780001000035'),P('Qatiq 0,5 l',CATS[1],'dona',6200,8000,3,6),
  P('Tuxum',CATS[1],'dona',1250,1500,180,60),P('Pishloq',CATS[1],'kg',62000,78000,4.5,2),P('Kolbasa (doktorskaya)',CATS[2],'kg',68000,85000,7,3),
  P('Gazli suv 1,5 l',CATS[4],'dona',7000,9000,36,12,'4780001000042'),P('Sharbat 1 l',CATS[4],'dona',12500,16000,14,6),P('Shokolad 90 g',CATS[5],'dona',9500,12500,20,8),
  P('Pechenye 300 g',CATS[5],'paket',8800,11000,2,5),P('Kir sovun',CATS[7],'dona',4300,6000,26,8),P('Tish pastasi',CATS[7],'dona',11000,14500,12,4),P('Kartoshka',CATS[6],'kg',4200,5500,60,15)];
 const C=(n,tel,note)=>({id:uid(),n,tel,note:note||'',lim:0});st.custs=[C('Dilnoza opa','+998 90 000 00 01','3-uy, 12-xonadon'),C('Rustam aka','+998 91 000 00 02','Qo‘shni'),C('Shahnoza','','Oylik tushganda to‘laydi')];
 let sd=11;const R=()=>(sd=(sd*9301+49297)%233280)/233280;const pick=a=>a[Math.floor(R()*a.length)];
 const W=st.prods.map((p,i)=>[p,[8,3,2,2,2,2,2,5,3,4,1,1,4,2,3,2,1,1,3][i]]),tw=W.reduce((a,x)=>a+x[1],0);const wpick=()=>{let r=R()*tw;for(const[p,w]of W){r-=w;if(r<=0)return p}return W[0][0]};
 for(let i=13;i>=0;i--){const d=addD(t,-i),dk=ds(d),n=6+Math.floor(R()*9);
  for(let j=0;j<n;j++){const at=new Date(d.getFullYear(),d.getMonth(),d.getDate(),8+Math.floor(R()*13),Math.floor(R()*60)).getTime();if(at>now-6e4)continue;
   const m=1+Math.floor(R()*4),items=[];for(let x=0;x<m;x++){const p=wpick();if(items.some(z=>z.pid==p.id))continue;const q=FRAC.includes(p.unit)?pick([0.5,1,1,2]):p.n=='Tuxum'?pick([10,10,5,30]):pick([1,1,1,2,3]);items.push({pid:p.id,n:p.n,unit:p.unit,q,price:p.price,cost:p.cost})}
   const r=R(),pay=r<.62?'naqd':r<.9?'karta':'nasiya',dv=R()<.12?5:0,c=cartCalc(items,'%',dv),s={id:uid(),no:st.seq++,d:dk,at,items,sub:c.sub,disc:c.disc,total:c.total,cost:c.cost,pay,cid:'',up:0,given:0};
   if(pay=='nasiya')s.cid=pick(st.custs).id;if(pay=='naqd'){const g=[1000,5000,10000,50000].map(u=>Math.ceil(s.total/u)*u);s.given=pick(g)}st.sales.push(s)}
  if(i>0)st.kassa[dk]={open:300000,exps:i%4==0?[{id:uid(),a:40000,n:'Yuk tashish',at:d.getTime()+9*36e5}]:[],close:null}}
 st.sales.sort((a,b)=>a.at-b.at);st.sales.forEach((s,i)=>s.no=i+1);st.seq=st.sales.length+1;
 const yk=ds(addD(t,-1));st.kassa[yk].close={cnt:kassaCalc(st,yk).expect-2000,at:addD(t,-1).getTime()+21*36e5};
 st.kassa[ds(t)]={open:300000,exps:[{id:uid(),a:25000,n:'Paket va ip',at:now-36e5}],close:null};
 st.npay.push({id:uid(),cid:st.custs[0].id,d:ds(addD(t,-3)),at:addD(t,-3).getTime()+15*36e5,a:30000,how:'naqd',note:''},{id:uid(),cid:st.custs[1].id,d:ds(addD(t,-1)),at:addD(t,-1).getTime()+18*36e5,a:20000,how:'karta',note:''});
 const I=(pi,q,cost,sup,dd)=>({id:uid(),k:'in',d:ds(addD(t,-dd)),at:addD(t,-dd).getTime()+10*36e5,pid:st.prods[pi].id,n:st.prods[pi].n,unit:st.prods[pi].unit,q,cost,sup,note:''});
 st.ins=[I(1,100,5600,'Don mahsulotlari MChJ',10),I(2,50,17000,'Bozor (ulgurji)',8),I(9,360,1250,'Parranda fermasi',5),I(7,30,9800,'Sut zavodi',2),I(12,48,7000,'Ichimliklar ombori',1),I(0,60,3200,'Mahalla novvoyxonasi',0)];
 st.ins.push({id:uid(),k:'out',d:ds(addD(t,-2)),at:addD(t,-2).getTime()+20*36e5,pid:st.prods[8].id,n:st.prods[8].n,unit:'dona',q:2,cost:6200,sup:'',note:'Muddati o‘tgan'});
 return st}
function fix(st){const b=base();['prods','ins','sales','rets','custs','npay'].forEach(k=>{if(!Array.isArray(st[k]))st[k]=[]});if(!st.kassa||typeof st.kassa!='object')st.kassa={};
 st.set=Object.assign(b.set,st.set||{});st.ui=Object.assign(b.ui,st.ui||{});if(!Array.isArray(st.ui.cart))st.ui.cart=[];if(!(st.seq>0))st.seq=st.sales.length+1;if(typeof st.shop!='string')st.shop=b.shop;
 st.prods.forEach(p=>{if(!UNITS.includes(p.unit))p.unit='dona';p.cost=+p.cost||0;p.price=+p.price||0;p.qty=+p.qty||0;p.min=+p.min||0});return st}
function load(){const s=S.get(K,null);if(s&&s.v==1)return fix(s);const n=seed();S.set(K,n);return n}

/* ---------- holat ---------- */
let st=null,el=null,lastSale=null;
const save=()=>S.set(K,st);
const prod=id=>st.prods.find(p=>p.id==id);
const cust=id=>st.custs.find(c=>c.id==id);
const cname=id=>{const c=cust(id);return c?c.n:'—'};
const cats=()=>[...new Set(st.prods.filter(p=>!p.arch).map(p=>p.cat||'Boshqa'))].sort((a,b)=>a.localeCompare(b,'uz'));
const cartLines=()=>st.ui.cart.map(c=>{const p=prod(c.pid);return p?{pid:p.id,n:p.n,unit:p.unit,q:+c.q||0,price:p.price,cost:p.cost,p}:null}).filter(Boolean);
const stepOf=u=>FRAC.includes(u)?0.5:1;
const match=(p,q)=>{q=q.toLowerCase().trim();return !q||p.n.toLowerCase().includes(q)||(p.code&&p.code.includes(q))||(p.cat||'').toLowerCase().includes(q)};

const CSS=`<style>
#savdo .sv-pos{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:18px;align-items:start}
#savdo .sv-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;margin-top:10px}
#savdo .sv-tile{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;white-space:normal;background:var(--soft);color:var(--ink);border:1px solid transparent;border-radius:12px;padding:10px 12px;min-height:84px;font-weight:500}
#savdo .sv-tile:hover{border-color:var(--acc);background:var(--soft)}
#savdo .sv-tile b{font-size:15px;line-height:1.25;overflow-wrap:anywhere}
#savdo .sv-tile .pr{font-weight:700;font-variant-numeric:tabular-nums;margin-top:auto}
#savdo .sv-tile small{color:var(--mut);font-size:12px}
#savdo .sv-tile.low small{color:var(--bad);font-weight:600}
#savdo .sv-tile.in{border-color:var(--acc);background:var(--accs)}
#savdo .sv-cart{position:sticky;top:12px}
#savdo .sv-ln{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 8px;padding:8px 0;border-bottom:1px solid var(--line)}
#savdo .sv-ln b{font-size:15px;overflow-wrap:anywhere}
#savdo .sv-ln .q{display:flex;align-items:center;gap:4px;grid-column:1/-1;flex-wrap:wrap}
#savdo .sv-ln .q input{width:76px!important;min-height:36px!important;padding:4px 8px!important;text-align:center}
#savdo .sv-ln .q button{min-height:36px;width:36px;padding:0}
#savdo .sv-ln .t{font-weight:700;font-variant-numeric:tabular-nums;text-align:right}
#savdo .sv-sum{font-variant-numeric:tabular-nums}
#savdo .sv-sum div{display:flex;justify-content:space-between;gap:10px;padding:3px 0}
#savdo .sv-sum .tot{font-size:24px;font-weight:700;border-top:1px solid var(--line);margin-top:6px;padding-top:8px}
#savdo .sv-sum .chg{font-size:20px;font-weight:700;color:var(--ok)}
#savdo .sv-sell{width:100%;min-height:54px;font-size:18px;margin-top:10px}
#savdo .sv-b{display:inline-block;font-size:12px;font-weight:600;border-radius:20px;padding:1px 9px;background:var(--soft);white-space:nowrap}
#savdo .sv-b.low{background:color-mix(in srgb,var(--bad) 14%,transparent);color:var(--bad)}
#savdo .sv-pay{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:4px}
#savdo .sv-st{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:12px 0}
#savdo .sv-nav{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
#savdo .sv-nav b{min-width:170px;text-align:center}
#savdo .sv-k div{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid var(--line);font-variant-numeric:tabular-nums}
#savdo .sv-k .big2{font-size:22px;font-weight:700;border:0}
#savdo .sv-sale{border:1px solid var(--line);border-left:4px solid var(--c);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:6px}
#savdo .sv-sale .it{color:var(--mut);font-size:14px;overflow-wrap:anywhere}
#savdo .sv-last{border:1px dashed var(--ok);border-radius:12px;padding:8px 12px;margin-top:12px;font-size:14px}
#savdo pre.sv-rc{white-space:pre-wrap;font:13px/1.45 'Geist Mono',ui-monospace,monospace;background:var(--soft);border-radius:10px;padding:12px;margin:0;overflow-x:auto}
#savdo .sv-tb td,#savdo .sv-tb th{white-space:nowrap}
#savdo .sv-tb td.nm{white-space:normal;min-width:130px}
@media(max-width:900px){#savdo .sv-pos{grid-template-columns:minmax(0,1fr)}#savdo .sv-cart{position:static}}
@media(max-width:520px){#savdo .sv-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}#savdo .sv-nav b{min-width:0;flex:1}}
.sv-m .sv-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}
.sv-m pre{white-space:pre-wrap;font:13px/1.45 'Geist Mono',ui-monospace,monospace;background:var(--soft);border-radius:10px;padding:12px;margin:0;overflow-x:auto}
.sv-m .sv-rl{display:grid;grid-template-columns:minmax(0,1fr) 90px;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid var(--line)}
</style>`;
const TABS=[['sotuv','Sotuv'],['tovar','Tovarlar'],['kirim','Kirim'],['tarix','Cheklar'],['nasiya','Nasiya'],['kassa','Kassa'],['hisobot','Hisobot']];

function init(sec){el=sec;st=load();
 el.innerHTML=CSS+`<div class="head"><div><h2>Savdo daftari</h2><p class="sub">Kichik do‘kon uchun: tovar qoldig‘i, tezkor sotuv, nasiya, kassa va foyda hisoboti.</p></div><div class="row tight"><button type="button" class="ghost sm" data-a="shop" title="Do‘kon nomi chekda chiqadi" id="sv-shop"></button><button type="button" class="sm" data-a="pnew">+ Tovar</button></div></div>
 <div class="seg" id="sv-tabs" role="tablist" aria-label="Bo‘limlar" style="margin-bottom:14px">${TABS.map(([k,l])=>`<button type="button" role="tab" data-tab="${k}">${l}</button>`).join('')}</div>
 <div id="sv-body"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('change',onChange);el.addEventListener('input',onInput);el.addEventListener('keydown',onKey);
 render()}
function render(){if(!el)return;$$('#sv-tabs button').forEach(b=>{const on=b.dataset.tab==st.ui.tab;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});const sh=$('sv-shop');if(sh)sh.textContent=st.shop;
 const b=$('sv-body');if(b)b.innerHTML=({sotuv:vPos,tovar:vProds,kirim:vIns,tarix:vSales,nasiya:vCust,kassa:vKassa,hisobot:vRep}[st.ui.tab]||vPos)()}

/* ---------- Sotuv ---------- */
function popular(){const lim=ds(addD(new Date(),-30)),c={};st.sales.forEach(s=>{if(s.d>=lim)s.items.forEach(i=>c[i.pid]=(c[i.pid]||0)+1)});return c}
function vPos(){const u=st.ui;return`<div class="sv-pos"><div>
 <div class="row tight"><input id="sv-q" type="search" value="${esc(u.q)}" placeholder="Nomi yoki shtrix-kodi (F2)" aria-label="Tovar qidirish" autocomplete="off"></div>
 <div class="chips" style="margin-top:10px" role="group" aria-label="Toifa">${['',...cats()].map(c=>`<button type="button" class="chip${u.cat==c?' on':''}" data-a="cat" data-c="${esc(c)}">${c?esc(c):'Hammasi'}</button>`).join('')}</div>
 <div class="sv-tiles" id="sv-tiles">${tiles()}</div>
 <p class="muted tiny">Qidiruvda <kbd>Enter</kbd> — birinchi tovar savatga qo‘shiladi (shtrix-kod skaneri ham shunday ishlaydi).</p></div>
 <div class="box sv-cart" aria-label="Savat"><div class="row between"><h3 style="margin:0">Savat</h3><button type="button" class="ghost sm" data-a="clr" ${u.cart.length?'':'disabled'}>Tozalash</button></div>
 <div id="sv-lines">${lines()}</div><div id="sv-ctl">${ctl()}</div><div id="sv-sum" class="sv-sum" aria-live="polite">${sumH()}</div>
 <button type="button" class="sv-sell" data-a="sell" ${u.cart.length?'':'disabled'}>Sotish</button>${lastH()}</div></div>`}
function tiles(){const u=st.ui,pop=popular(),inC=new Set(u.cart.map(c=>c.pid));
 const L=st.prods.filter(p=>!p.arch&&(!u.cat||p.cat==u.cat)&&match(p,u.q)).sort((a,b)=>(pop[b.id]||0)-(pop[a.id]||0)||a.n.localeCompare(b.n,'uz'));
 if(!L.length)return`<div class="empty" style="grid-column:1/-1">Tovar topilmadi. <button type="button" class="link" data-a="pnew">Yangi tovar qo‘shish</button></div>`;
 return L.map(p=>`<button type="button" class="sv-tile${isLow(p)?' low':''}${inC.has(p.id)?' in':''}" data-a="add" data-id="${p.id}" aria-label="${esc(p.n)}, ${esc(som(p.price))}, savatga qo‘shish"><b>${esc(p.n)}</b><small>Qoldiq: ${esc(qf(p.qty,p.unit))}</small><span class="pr">${esc(som(p.price))}</span></button>`).join('')}
function lines(){const L=cartLines();if(!L.length)return'<p class="muted small" style="margin:12px 0">Savat bo‘sh. Chapdagi tovarlarni bosing.</p>';
 return L.map(l=>`<div class="sv-ln"><b>${esc(l.n)}</b><span class="t">${esc(som(l.q*l.price))}</span><div class="q"><button type="button" class="ghost" data-a="dec" data-id="${l.pid}" aria-label="Kamaytirish">−</button><input type="number" inputmode="decimal" min="0" step="${stepOf(l.unit)}" data-cq="${l.pid}" value="${r2(l.q)}" aria-label="${esc(l.n)} miqdori"><button type="button" class="ghost" data-a="inc" data-id="${l.pid}" aria-label="Ko‘paytirish">+</button><span class="muted small">${esc(l.unit)} × ${esc(num(l.price))}</span>${l.q>l.p.qty?'<span class="sv-b low">qoldiq yetmaydi</span>':''}<button type="button" class="x" data-a="rm" data-id="${l.pid}" aria-label="Olib tashlash" style="margin-left:auto">×</button></div></div>`).join('')}
function ctl(){const u=st.ui;return`<div class="stack" style="margin-top:12px"><div class="row tight"><span class="small muted">Chegirma</span><div class="seg">${[['%','%'],['sum','so‘m']].map(([k,l])=>`<button type="button" data-a="dk" data-k="${k}" class="${u.dk==k?'on':''}">${l}</button>`).join('')}</div><input id="sv-dv" type="number" inputmode="decimal" min="0" value="${esc(u.dv)}" placeholder="0" aria-label="Chegirma qiymati" style="flex:1 1 90px;width:auto"></div>
 <div class="seg" role="group" aria-label="To‘lov turi">${Object.keys(PAY).map(k=>`<button type="button" data-a="pay" data-k="${k}" class="${u.pay==k?'on':''}"><i class="sv-pay" style="background:${PAYC[k]}"></i>${PAY[k]}</button>`).join('')}</div>
 ${u.pay=='naqd'?`<label class="f">Mijoz bergan pul<input id="sv-gv" type="number" inputmode="numeric" min="0" value="${esc(u.given)}" placeholder="masalan, 50 000"></label>`:''}
 ${u.pay=='nasiya'?`<div class="row tight"><select id="sv-cid" aria-label="Mijoz"><option value="">— Mijozni tanlang —</option>${st.custs.map(c=>`<option value="${c.id}" ${u.cid==c.id?'selected':''}>${esc(c.n)} (qarz: ${esc(som(custBal(st,c.id)))})</option>`).join('')}</select><button type="button" class="ghost sm" data-a="cnew">+ Mijoz</button></div><label class="f">Hozir to‘lagan qismi (ixtiyoriy)<input id="sv-up" type="number" inputmode="numeric" min="0" value="${esc(u.up)}" placeholder="0"></label>`:''}</div>`}
function gvQuick(total){if(total<=0)return[];const s=new Set([total]);[1000,5000,10000,50000,100000,200000].forEach(x=>{const v=Math.ceil(total/x)*x;if(v>total)s.add(v)});return[...s].sort((a,b)=>a-b).slice(0,5)}
function sumH(){const u=st.ui,c=cartCalc(cartLines(),u.dk,u.dv);let h=`<div><span>Tovarlar</span><span>${esc(som(c.sub))}</span></div>`;if(c.disc)h+=`<div><span>Chegirma</span><span>−${esc(som(c.disc))}</span></div>`;
 h+=`<div class="tot"><span>Jami</span><span>${esc(som(c.total))}</span></div>`;
 if(u.pay=='naqd'&&+u.given>0){const ch=changeOf(c.total,+u.given);h+=ch==null?`<div class="bad"><span>Yetmaydi</span><span>${esc(som(c.total-u.given))}</span></div>`:`<div class="chg"><span>Qaytim</span><span>${esc(som(ch))}</span></div>`}
 if(u.pay=='nasiya'&&c.total>0)h+=`<div class="warn"><span>Nasiyaga yoziladi</span><span>${esc(som(Math.max(0,c.total-(+u.up||0))))}</span></div>`;
 if(st.set.profit&&c.total>0)h+=`<div class="muted small"><span>Foyda (tannarx ${esc(som(c.cost))})</span><span>${esc(som(c.profit))} · ${esc(pct(c.margin))}</span></div>`;
 if(u.pay=='naqd'&&c.total>0)h+=`<div class="chips" style="justify-content:flex-start;margin-top:6px" aria-label="Tez tanlash: mijoz bergan pul">${gvQuick(c.total).map(v=>`<button type="button" class="chip" data-a="gv" data-v="${v}">${esc(num(v))}</button>`).join('')}</div>`;
 return h}
function lastH(){if(!lastSale)return'';const s=st.sales.find(x=>x.id==lastSale);if(!s)return'';return`<div class="sv-last"><b class="ok">Sotildi:</b> chek №${s.no} · ${esc(som(s.total))} · ${PAY[s.pay]}<div class="row tight" style="margin-top:6px"><button type="button" class="ghost sm" data-a="rc" data-id="${s.id}">Chekni ko‘rish</button><button type="button" class="ghost sm" data-a="rccp" data-id="${s.id}">Chekni nusxalash</button></div></div>`}
function rCart(){['sv-lines','sv-ctl','sv-sum'].forEach(id=>{const e=$(id);if(e)e.innerHTML={'sv-lines':lines,'sv-ctl':ctl,'sv-sum':sumH}[id]()});const t=$('sv-tiles');if(t)t.innerHTML=tiles();
 $$('#savdo [data-a=sell],#savdo [data-a=clr]').forEach(b=>b.disabled=!st.ui.cart.length)}
function addCart(pid,q){const p=prod(pid);if(!p)return;const c=st.ui.cart.find(x=>x.pid==pid);if(c)c.q=r2(c.q+(q||1));else st.ui.cart.push({pid,q:q||1});save();rCart()}
async function sell(){const u=st.ui,L=cartLines().filter(l=>l.q>0);if(!L.length){toast('Savat bo‘sh');return}
 const c=cartCalc(L,u.dk,u.dv);if(c.total<0)return;
 if(u.pay=='naqd'&&+u.given>0&&+u.given<c.total){toast('Berilgan pul yetarli emas');return}
 if(u.pay=='nasiya'){if(!cust(u.cid)){toast('Nasiya uchun mijozni tanlang');return}if((+u.up||0)>c.total){toast('Oldindan to‘lov jamidan oshmasin');return}}
 const short=L.filter(l=>l.q>l.p.qty);if(short.length&&!st.set.neg){toast('Qoldiq yetarli emas: '+short.map(l=>l.n).join(', '));return}
 const s={id:uid(),no:st.seq++,d:today(),at:Date.now(),items:L.map(l=>({pid:l.pid,n:l.n,unit:l.unit,q:l.q,price:l.price,cost:l.cost})),sub:c.sub,disc:c.disc,total:c.total,cost:c.cost,pay:u.pay,cid:u.pay=='nasiya'?u.cid:'',up:u.pay=='nasiya'?(+u.up||0):0,given:u.pay=='naqd'?(+u.given||0):0};
 L.forEach(l=>l.p.qty=r2(l.p.qty-l.q));st.sales.push(s);const oldCart=u.cart;u.cart=[];u.dv='';u.given='';u.up='';lastSale=s.id;save();render();
 const low=L.filter(l=>isLow(l.p)).map(l=>l.n);
 toast(`Sotildi: ${som(s.total)}`+(s.pay=='naqd'&&s.given>s.total?` · qaytim ${som(s.given-s.total)}`:'')+(low.length?` · Kam qoldi: ${low.join(', ')}`:''),{undo:()=>{cancelSale(s.id,true);st.ui.cart=oldCart;save();render()},undoLabel:'Bekor qilish',ms:8000})}
function cancelSale(id,silent){const i=st.sales.findIndex(s=>s.id==id);if(i<0)return null;const s=st.sales[i];const rr=st.rets.filter(r=>r.sid==id);
 s.items.forEach(it=>{const p=prod(it.pid);if(p)p.qty=r2(p.qty+it.q-retQty(st,id,it.pid))});st.sales.splice(i,1);st.rets=st.rets.filter(r=>r.sid!=id);if(lastSale==id)lastSale=null;
 if(s.no==st.seq-1)st.seq--;save();if(!silent)render();return{s,i,rr}}

/* ---------- Tovarlar ---------- */
function vProds(){const u=st.ui,iv=invValue(st.prods),low=st.prods.filter(isLow);
 let L=st.prods.filter(p=>(u.pcat=='arx'?p.arch:!p.arch)&&(!u.pcat||u.pcat=='arx'||p.cat==u.pcat)&&(!u.plow||isLow(p))&&match(p,u.pq));
 const sf={n:(a,b)=>a.n.localeCompare(b.n,'uz'),q:(a,b)=>a.qty/(a.min||1)-b.qty/(b.min||1),m:(a,b)=>markup(b.cost,b.price)-markup(a.cost,a.price),v:(a,b)=>b.qty*b.cost-a.qty*a.cost}[u.psort]||(()=>0);L.sort(sf);
 return`<div class="sv-st"><div class="stat hi"><small>Ombor qiymati (tannarxda)</small><b>${esc(som(iv.cost))}</b></div><div class="stat"><small>Sotish narxida</small><b>${esc(som(iv.retail))}</b></div><div class="stat"><small>Kutilayotgan foyda</small><b>${esc(som(iv.gain))}</b></div><div class="stat"><small>Tovar turlari</small><b>${iv.n}</b></div><div class="stat"><small>Kam qolgan</small><b class="${low.length?'bad':''}">${low.length}</b></div></div>
 ${low.length?`<div class="box" style="border-color:var(--bad);margin-bottom:14px"><div class="row between"><b class="bad">Kam qolgan tovarlar</b><button type="button" class="ghost sm" data-a="order">Buyurtma ro‘yxatini nusxalash</button></div><ul class="list" style="margin-top:6px">${low.map(p=>`<li><span class="grow">${esc(p.n)}</span><span class="small muted">${esc(qf(p.qty,p.unit))} / min ${esc(num(p.min))}</span><button type="button" class="ghost sm" data-a="pin" data-id="${p.id}">Kirim</button></li>`).join('')}</ul></div>`:''}
 <div class="row"><input id="sv-pq" type="search" value="${esc(u.pq)}" placeholder="Qidirish: nom, kod, toifa" aria-label="Tovarlarni qidirish"><select id="sv-pcat" aria-label="Toifa" style="flex:0 1 200px"><option value="">Barcha toifalar</option>${cats().map(c=>`<option ${u.pcat==c?'selected':''}>${esc(c)}</option>`).join('')}<option value="arx" ${u.pcat=='arx'?'selected':''}>Arxivdagilar</option></select>
 <select id="sv-psort" aria-label="Saralash" style="flex:0 1 190px">${[['n','Nomi bo‘yicha'],['q','Avval kam qolganlar'],['m','Ustama % bo‘yicha'],['v','Qiymati bo‘yicha']].map(([k,l])=>`<option value="${k}" ${u.psort==k?'selected':''}>${l}</option>`).join('')}</select><label class="ck"><input type="checkbox" id="sv-plow" ${u.plow?'checked':''}>Faqat kamlar</label></div>
 <div class="scroll" style="margin-top:10px"><table class="sv-tb"><thead><tr><th>Tovar</th><th class="n">Qoldiq</th><th class="n">Tannarx</th><th class="n">Narx</th><th class="n">Ustama</th><th class="n">Qiymat</th><th></th></tr></thead><tbody>
 ${L.map(p=>`<tr><td class="nm"><b>${esc(p.n)}</b><br><span class="muted tiny">${esc(p.cat||'Boshqa')}${p.code?' · '+esc(p.code):''}</span></td><td class="n">${esc(qf(p.qty,p.unit))}${isLow(p)?'<br><span class="sv-b low">kam</span>':''}</td><td class="n">${esc(num(r0(p.cost)))}</td><td class="n">${esc(num(p.price))}</td><td class="n">${esc(pct(markup(p.cost,p.price)))}</td><td class="n">${esc(num(r0(Math.max(0,p.qty)*p.cost)))}</td>
 <td><div class="row tight" style="flex-wrap:nowrap"><button type="button" class="ghost sm" data-a="pin" data-id="${p.id}" title="Kirim">+</button><button type="button" class="ghost sm" data-a="pedit" data-id="${p.id}">Tahrir</button><button type="button" class="x" data-a="parch" data-id="${p.id}" aria-label="${p.arch?'Arxivdan qaytarish':'Arxivga olish'}" title="${p.arch?'Arxivdan qaytarish':'Arxivga olish'}">${p.arch?'↺':'×'}</button></div></td></tr>`).join('')||`<tr><td colspan="7" class="muted">Tovar topilmadi.</td></tr>`}
 </tbody></table></div>
 <div class="row" style="margin-top:14px"><button type="button" class="ghost sm" data-a="pcsv">Tovarlar ro‘yxatini nusxalash (CSV)</button><label class="ck small"><input type="checkbox" id="sv-neg" ${st.set.neg?'checked':''}>Qoldiqdan ortiq sotishga ruxsat</label><label class="ck small"><input type="checkbox" id="sv-prof" ${st.set.profit?'checked':''}>Savatda foydani ko‘rsatish</label></div>`}
function pForm(p){p=p||{n:'',cat:st.ui.cat||'',unit:'dona',cost:'',price:'',qty:'',min:5,code:''};
 return`<div class="stack sv-m"><label class="f">Nomi<input id="svp-n" value="${esc(p.n)}" placeholder="masalan, Sut 1 l" autocomplete="off"></label>
 <div class="sv-g"><label class="f">Toifa<input id="svp-cat" list="svp-cats" value="${esc(p.cat)}" placeholder="Bakaleya"><datalist id="svp-cats">${[...new Set(CATS.concat(cats()))].map(c=>`<option value="${esc(c)}">`).join('')}</datalist></label>
 <label class="f">O‘lchov birligi<select id="svp-u">${UNITS.map(x=>`<option ${p.unit==x?'selected':''}>${x}</option>`).join('')}</select></label></div>
 <div class="sv-g"><label class="f">Kelish narxi (tannarx)<input id="svp-c" type="number" inputmode="decimal" min="0" value="${esc(p.cost===''?'':r2(p.cost))}"></label><label class="f">Sotish narxi<input id="svp-p" type="number" inputmode="decimal" min="0" value="${esc(p.price)}"></label></div>
 <div class="chips" role="group" aria-label="Ustama bo‘yicha narx">${[10,15,20,25,30,40].map(x=>`<button type="button" class="chip" data-mk="${x}">+${x} %</button>`).join('')}</div>
 <div class="sv-g"><label class="f">${p.id?'Qoldiq (inventarizatsiya)':'Boshlang‘ich qoldiq'}<input id="svp-q" type="number" inputmode="decimal" min="0" value="${esc(p.qty===''?'':r2(p.qty))}"></label><label class="f">Minimal qoldiq<input id="svp-min" type="number" inputmode="decimal" min="0" value="${esc(p.min)}"></label></div>
 <label class="f">Shtrix-kod yoki kod (ixtiyoriy)<input id="svp-code" value="${esc(p.code)}" inputmode="numeric" autocomplete="off"></label></div>`}
async function pEdit(p){const r=await modal(p?'Tovarni tahrirlash':'Yangi tovar',pForm(p),[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>({n:m.querySelector('#svp-n').value.trim(),cat:m.querySelector('#svp-cat').value.trim()||'Boshqa',unit:m.querySelector('#svp-u').value,cost:pnum(m.querySelector('#svp-c').value),price:pnum(m.querySelector('#svp-p').value),qty:pnum(m.querySelector('#svp-q').value),min:pnum(m.querySelector('#svp-min').value),code:m.querySelector('#svp-code').value.trim()})}],{enter:true,onOpen:m=>m.addEventListener('click',e=>{const b=e.target.closest('[data-mk]');if(!b)return;const c=pnum(m.querySelector('#svp-c').value)||0;m.querySelector('#svp-p').value=Math.round(c*(1+b.dataset.mk/100)/100)*100})});
 if(!r)return;if(!r.n){toast('Tovar nomini kiriting');return}if(!(r.price>=0)||isNaN(r.price)){toast('Sotish narxini kiriting');return}
 const cost=isNaN(r.cost)?0:r.cost,qty=isNaN(r.qty)?0:r.qty,min=isNaN(r.min)?0:r.min;
 if(r.code&&st.prods.some(x=>x.code==r.code&&(!p||x.id!=p.id))){toast('Bu kod boshqa tovarda bor');return}
 if(p){const old=Object.assign({},p);if(qty!=p.qty)st.ins.push({id:uid(),k:'adj',d:today(),at:Date.now(),pid:p.id,n:p.n,unit:r.unit,q:r2(qty-p.qty),cost,sup:'',note:'Inventarizatsiya'});
  Object.assign(p,{n:r.n,cat:r.cat,unit:r.unit,cost,price:r.price,qty,min,code:r.code});save();render();toast('Saqlandi',{undo:()=>{Object.assign(p,old);save();render()}})}
 else{const np={id:uid(),n:r.n,cat:r.cat,unit:r.unit,cost,price:r.price,qty,min,code:r.code,arch:false};st.prods.push(np);if(qty>0)st.ins.push({id:uid(),k:'in',d:today(),at:Date.now(),pid:np.id,n:np.n,unit:np.unit,q:qty,cost,sup:'Boshlang‘ich qoldiq',note:''});save();render();toast('Tovar qo‘shildi')}}

/* ---------- Kirim ---------- */
function vIns(){const u=st.ui,act=st.prods.filter(p=>!p.arch).sort((a,b)=>a.n.localeCompare(b.n,'uz')),sel=prod(u.ipid)||act[0],sups=[...new Set(st.ins.map(m=>m.sup).filter(Boolean))];
 const m0=ds(new Date(new Date().getFullYear(),new Date().getMonth(),1)),mIn=st.ins.filter(m=>m.k=='in'&&m.d>=m0).reduce((a,m)=>a+m.q*m.cost,0),mOut=st.ins.filter(m=>m.k=='out'&&m.d>=m0).reduce((a,m)=>a+m.q*m.cost,0);
 const L=st.ins.slice().sort((a,b)=>b.at-a.at).slice(0,80);
 return`<div class="grid g2"><div class="box stack"><div class="seg">${[['in','Kirim (yetkazib beruvchidan)'],['out','Hisobdan chiqarish']].map(([k,l])=>`<button type="button" data-a="ik" data-k="${k}" class="${u.ik==k?'on':''}">${l}</button>`).join('')}</div>
 ${act.length?`<label class="f">Tovar<select id="sv-ip">${act.map(p=>`<option value="${p.id}" ${sel&&sel.id==p.id?'selected':''}>${esc(p.n)} — ${esc(qf(p.qty,p.unit))}</option>`).join('')}</select></label>
 <div class="grid"><label class="f">Miqdor${sel?' ('+esc(sel.unit)+')':''}<input id="sv-iq" type="number" inputmode="decimal" min="0" placeholder="0"></label>
 ${u.ik=='in'?`<label class="f">Kelish narxi (1 birlik)<input id="sv-ic" type="number" inputmode="decimal" min="0" value="${sel?r2(sel.cost):''}"></label>`:''}</div>
 ${u.ik=='in'?`<label class="f">Yetkazib beruvchi<input id="sv-is" list="sv-sups" placeholder="masalan, Sut zavodi" value="${esc(u.isup||'')}"><datalist id="sv-sups">${sups.map(s=>`<option value="${esc(s)}">`).join('')}</datalist></label>
 <label class="f">Yangi sotish narxi (ixtiyoriy)<input id="sv-inp" type="number" inputmode="decimal" min="0" placeholder="${sel?esc(sel.price):''}"></label>`:`<label class="f">Sabab<select id="sv-ir">${['Muddati o‘tgan','Buzilgan, singan','Yo‘qolgan','O‘zimiz ishlatdik','Boshqa'].map(x=>`<option>${x}</option>`).join('')}</select></label>`}
 <div id="sv-ipv" class="muted small" aria-live="polite">${insPrev()}</div>
 <button type="button" data-a="insadd">${u.ik=='in'?'Kirimni saqlash':'Hisobdan chiqarish'}</button>`:'<div class="empty">Avval tovar qo‘shing.</div>'}</div>
 <div class="stack"><div class="sv-st" style="margin:0"><div class="stat"><small>Shu oy kirim</small><b>${esc(som(mIn))}</b></div><div class="stat"><small>Shu oy hisobdan chiqarilgan</small><b class="${mOut?'bad':''}">${esc(som(mOut))}</b></div></div>
 <p class="muted small" style="margin:0">Kirimda tannarx <b>o‘rtacha tortilgan</b> usulda yangilanadi: (eski qoldiq × eski narx + kirim × yangi narx) ÷ jami qoldiq. Shu sababli foyda hisobi aniq bo‘ladi.</p></div></div>
 <h3>Harakatlar tarixi</h3><div class="scroll"><table class="sv-tb"><thead><tr><th>Sana</th><th>Tovar</th><th class="n">Miqdor</th><th class="n">Narx</th><th class="n">Summa</th><th>Izoh</th></tr></thead><tbody>
 ${L.map(m=>`<tr><td>${esc(fshort(pd(m.d)))}<br><span class="muted tiny">${hm(m.at)}</span></td><td class="nm">${esc(m.n)}</td><td class="n ${m.k=='out'?'bad':m.k=='adj'?'warn':'ok'}">${m.k=='out'||m.q<0?'−':'+'}${esc(qf(Math.abs(m.q),m.unit))}</td><td class="n">${esc(num(r0(m.cost)))}</td><td class="n">${esc(num(r0(Math.abs(m.q)*m.cost)))}</td><td class="small">${m.k=='in'?esc(m.sup||'Kirim'):m.k=='out'?'Hisobdan chiqarildi: '+esc(m.note):esc(m.note||'Tuzatish')}</td></tr>`).join('')||'<tr><td colspan="6" class="muted">Hali harakat yo‘q.</td></tr>'}
 </tbody></table></div>`}
function insPrev(){const u=st.ui,p=prod(u.ipid)||st.prods.filter(x=>!x.arch).sort((a,b)=>a.n.localeCompare(b.n,'uz'))[0];if(!p)return'';const q=pnum(($('sv-iq')||{}).value),c=pnum(($('sv-ic')||{}).value);
 if(!(q>0))return`Hozir: ${esc(qf(p.qty,p.unit))}, tannarx ${esc(som(p.cost))}, narx ${esc(som(p.price))} (ustama ${esc(pct(markup(p.cost,p.price)))}).`;
 if(u.ik=='out')return`Qoldiq: ${esc(qf(p.qty-q,p.unit))} bo‘ladi. Zarar: <b class="bad">${esc(som(q*p.cost))}</b>.`;
 const cc=isNaN(c)?p.cost:c,na=avgCost(p.qty,p.cost,q,cc);return`Summa: <b>${esc(som(q*cc))}</b>. Yangi qoldiq ${esc(qf(p.qty+q,p.unit))}, o‘rtacha tannarx <b>${esc(som(na))}</b> (oldin ${esc(som(p.cost))}), joriy narxda ustama ${esc(pct(markup(na,p.price)))}.`}
function insAdd(){const u=st.ui,p=prod(($('sv-ip')||{}).value)||prod(u.ipid);if(!p){toast('Tovarni tanlang');return}const q=pnum($('sv-iq').value);if(!(q>0)){toast('Miqdorni kiriting');return}
 const old={qty:p.qty,cost:p.cost,price:p.price};let m;
 if(u.ik=='in'){let c=pnum(($('sv-ic')||{}).value);if(isNaN(c)||c<0)c=p.cost;const sup=(($('sv-is')||{}).value||'').trim(),np=pnum(($('sv-inp')||{}).value);
  m={id:uid(),k:'in',d:today(),at:Date.now(),pid:p.id,n:p.n,unit:p.unit,q,cost:c,sup,note:''};p.cost=avgCost(p.qty,p.cost,q,c);p.qty=r2(p.qty+q);if(np>0)p.price=np;u.isup=sup}
 else{const why=($('sv-ir')||{}).value||'Boshqa';m={id:uid(),k:'out',d:today(),at:Date.now(),pid:p.id,n:p.n,unit:p.unit,q,cost:p.cost,sup:'',note:why};p.qty=r2(p.qty-q)}
 st.ins.push(m);u.ipid=p.id;save();render();toast(u.ik=='in'?`Kirim saqlandi: ${p.n} +${qf(q,p.unit)}`:`Hisobdan chiqarildi: ${p.n} −${qf(q,p.unit)}`,{undo:()=>{Object.assign(p,old);st.ins=st.ins.filter(x=>x.id!=m.id);save();render()}})}

/* ---------- Cheklar ---------- */
function vSales(){const u=st.ui,d=u.hday||today(),L=st.sales.filter(s=>s.d==d).sort((a,b)=>b.at-a.at),R=st.rets.filter(r=>r.d==d).sort((a,b)=>b.at-a.at),tot=L.reduce((a,s)=>a+s.total,0);
 return`<div class="sv-nav"><button type="button" class="ghost sm" data-a="hday" data-n="-1" aria-label="Oldingi kun">‹</button><b>${esc(fdate(pd(d),true))}</b><button type="button" class="ghost sm" data-a="hday" data-n="1" aria-label="Keyingi kun" ${d>=today()?'disabled':''}>›</button>${d!=today()?'<button type="button" class="ghost sm" data-a="hday" data-n="0">Bugun</button>':''}
 <span class="grow"></span><input id="sv-hno" type="number" inputmode="numeric" placeholder="Chek № bo‘yicha" aria-label="Chek raqami bo‘yicha topish" style="flex:0 1 170px;width:auto"></div>
 <p class="muted small">${L.length} ta chek · ${esc(som(tot))}${R.length?` · ${R.length} ta qaytarish`:''}</p>
 <div class="stack">${L.map(saleCard).join('')||'<div class="empty">Bu kunda savdo bo‘lmagan.</div>'}</div>
 ${R.length?`<h3>Qaytarishlar</h3><ul class="list">${R.map(r=>{const s=st.sales.find(x=>x.id==r.sid);return`<li><span class="grow">${hm(r.at)} · chek №${s?s.no:'?'}: ${esc(r.items.map(i=>i.n+' '+num(i.q)).join(', '))}</span><b class="bad">−${esc(som(r.amt))}</b><span class="sv-b">${PAY[r.how]}</span></li>`}).join('')}</ul>`:''}`}
function saleCard(s){const rq=st.rets.filter(r=>r.sid==s.id).reduce((a,r)=>a+r.amt,0);
 return`<div class="sv-sale" style="--c:${PAYC[s.pay]}"><div class="row between"><b>№${s.no} · ${hm(s.at)}</b><b>${esc(som(s.total))}</b></div><div class="it">${esc(s.items.map(i=>i.n+' × '+num(r2(i.q))).join(', '))}</div>
 <div class="row tight"><span class="sv-b"><i class="sv-pay" style="background:${PAYC[s.pay]}"></i>${PAY[s.pay]}${s.pay=='nasiya'?': '+esc(cname(s.cid)):''}</span>${s.disc?`<span class="sv-b">chegirma ${esc(som(s.disc))}</span>`:''}${rq?`<span class="sv-b low">qaytarilgan ${esc(som(rq))}</span>`:''}${st.set.profit?`<span class="muted tiny">foyda ${esc(som(s.total-s.cost))}</span>`:''}
 <span class="grow"></span><button type="button" class="ghost sm" data-a="rc" data-id="${s.id}">Chek</button><button type="button" class="ghost sm" data-a="ret" data-id="${s.id}">Qaytarish</button><button type="button" class="x" data-a="sdel" data-id="${s.id}" aria-label="Chekni bekor qilish" title="Chekni bekor qilish">×</button></div></div>`}
async function showRc(s){const t=receipt(s,st.shop,s.pay=='nasiya'?cname(s.cid):'');const r=await modal('Chek №'+s.no,`<div class="sv-m"><pre>${esc(t)}</pre></div>`,[{label:'Yopish',value:null,cls:'ghost'},{label:'Nusxa olish',value:'c'}]);if(r=='c')copy(t)}
async function retDlg(s){const items=s.items.map(i=>({...i,left:r2(i.q-retQty(st,s.id,i.pid))})).filter(i=>i.left>0);if(!items.length){toast('Bu chekdagi barcha tovarlar qaytarilgan');return}
 const hows=s.pay=='nasiya'?[['nasiya','Nasiya qarzidan ayirish'],['naqd','Naqd qaytarish']]:[['naqd','Naqd qaytarish'],['karta','Kartaga qaytarish']];
 const r=await modal('Qaytarish · chek №'+s.no,`<div class="sv-m"><p class="muted small" style="margin-top:0">Qaytariladigan miqdorni kiriting. Tovar omborga qaytadi, chegirma ulushi hisobga olinadi.</p>${items.map((i,k)=>`<div class="sv-rl"><span>${esc(i.n)}<br><span class="muted tiny">sotilgan ${esc(qf(i.left,i.unit))} · ${esc(num(i.price))}</span></span><input type="number" inputmode="decimal" min="0" max="${i.left}" step="any" id="svr-${k}" value="0" aria-label="${esc(i.n)} qaytariladigan miqdor"></div>`).join('')}
 <label class="f" style="margin-top:10px">Pul qanday qaytariladi<select id="svr-how">${hows.map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select></label></div>`,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Qaytarish',value:m=>({q:items.map((i,k)=>Math.min(i.left,Math.max(0,pnum(m.querySelector('#svr-'+k).value)||0))),how:m.querySelector('#svr-how').value})}]);
 if(!r)return;const its=items.map((i,k)=>({pid:i.pid,n:i.n,unit:i.unit,q:r.q[k],price:i.price,cost:i.cost})).filter(i=>i.q>0);if(!its.length){toast('Miqdor kiritilmadi');return}
 const rt={id:uid(),sid:s.id,cid:s.cid||'',d:today(),at:Date.now(),items:its,ratio:ratioOf(s),amt:retAmt(s,its),cost:r2(its.reduce((a,i)=>a+i.q*i.cost,0)),how:r.how};
 its.forEach(i=>{const p=prod(i.pid);if(p){p.cost=avgCost(p.qty,p.cost,i.q,i.cost);p.qty=r2(p.qty+i.q)}});st.rets.push(rt);save();render();toast(`Qaytarildi: ${som(rt.amt)} (${PAY[rt.how].toLowerCase()})`)}

/* ---------- Nasiya ---------- */
function vCust(){const u=st.ui,c=cust(u.cust);if(c)return vCustOne(c);
 const L=st.custs.map(c=>({c,b:custBal(st,c.id)})).sort((a,b)=>b.b-a.b||a.c.n.localeCompare(b.c.n,'uz')),tot=L.reduce((a,x)=>a+Math.max(0,x.b),0),n=L.filter(x=>x.b>0).length;
 return`<div class="sv-st"><div class="stat hi"><small>Jami nasiya qarzlari</small><b>${esc(som(tot))}</b></div><div class="stat"><small>Qarzdor mijozlar</small><b>${n} / ${L.length}</b></div></div>
 <div class="row between"><h3 style="margin:0">Mijozlar</h3><button type="button" class="sm" data-a="cnew">+ Mijoz</button></div>
 <ul class="list" style="margin-top:8px">${L.map(({c,b})=>`<li><button type="button" class="link grow" style="text-align:left;white-space:normal" data-a="copen" data-id="${c.id}"><b>${esc(c.n)}</b>${c.tel?` <span class="muted tiny">${esc(c.tel)}</span>`:''}${c.note?`<br><span class="muted tiny">${esc(c.note)}</span>`:''}</button><b class="${b>0?'warn':b<0?'ok':'muted'}">${esc(som(b))}</b>${b>0?`<button type="button" class="ghost sm" data-a="npay" data-id="${c.id}">To‘lov</button>`:''}</li>`).join('')||'<li class="muted">Mijozlar yo‘q. Nasiyaga sotish uchun mijoz qo‘shing.</li>'}</ul>
 <p class="muted small">Musbat summa — mijoz do‘konga qarzdor; manfiy — mijozning oldindan to‘lagan puli (avans).</p>`}
function vCustOne(c){const ev=custLedger(st,c.id),b=custBal(st,c.id);
 return`<div class="row"><button type="button" class="ghost sm" data-a="cback">‹ Mijozlar</button><span class="grow"></span><button type="button" class="ghost sm" data-a="cedit" data-id="${c.id}">Tahrirlash</button><button type="button" class="danger sm" data-a="cdel" data-id="${c.id}">O‘chirish</button></div>
 <h3>${esc(c.n)}</h3>${c.tel||c.note?`<p class="muted small" style="margin-top:-6px">${esc([c.tel,c.note].filter(Boolean).join(' · '))}</p>`:''}
 <div class="sv-st"><div class="stat hi"><small>Qoldiq qarz</small><b>${esc(som(b))}</b></div><div class="stat"><small>Nasiyaga olingan</small><b>${esc(som(ev.filter(e=>e.k=='s').reduce((a,e)=>a+e.a,0)))}</b></div><div class="stat"><small>To‘langan</small><b>${esc(som(-ev.filter(e=>e.k=='p').reduce((a,e)=>a+e.a,0)))}</b></div></div>
 <div class="row"><button type="button" data-a="npay" data-id="${c.id}">To‘lov qabul qilish</button><button type="button" class="ghost" data-a="cmsg" data-id="${c.id}">Eslatma matnini nusxalash</button></div>
 <h3>Hisob-kitob</h3><div class="scroll"><table class="sv-tb"><thead><tr><th>Sana</th><th>Amal</th><th class="n">Summa</th><th class="n">Qoldiq</th><th></th></tr></thead><tbody>
 ${ev.slice().reverse().map(e=>`<tr><td>${esc(fshort(pd(e.d)))}</td><td class="nm small">${esc(e.t)}</td><td class="n ${e.a>0?'warn':'ok'}">${e.a>0?'+':'−'}${esc(num(Math.abs(e.a)))}</td><td class="n">${esc(num(e.bal))}</td><td>${e.k=='p'?`<button type="button" class="x" data-a="npdel" data-id="${e.id}" aria-label="To‘lovni o‘chirish">×</button>`:''}</td></tr>`).join('')||'<tr><td colspan="5" class="muted">Yozuvlar yo‘q.</td></tr>'}</tbody></table></div>`}
async function custEdit(c){const r=await modal(c?'Mijozni tahrirlash':'Yangi mijoz',`<div class="stack"><label class="f">Ismi<input id="svc-n" value="${esc(c?c.n:'')}" placeholder="masalan, Dilnoza opa" autocomplete="off"></label><label class="f">Telefon (ixtiyoriy)<input id="svc-t" type="tel" value="${esc(c?c.tel:'')}"></label><label class="f">Izoh<input id="svc-o" value="${esc(c?c.note:'')}" placeholder="manzil, to‘lov kuni"></label></div>`,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>({n:m.querySelector('#svc-n').value.trim(),tel:m.querySelector('#svc-t').value.trim(),note:m.querySelector('#svc-o').value.trim()})}],{enter:true});
 if(!r)return null;if(!r.n){toast('Ismini kiriting');return null}if(c){Object.assign(c,r);save();render();return c}const n={id:uid(),lim:0,...r};st.custs.push(n);save();return n}
async function payDlg(c){const b=custBal(st,c.id);const r=await modal('To‘lov: '+c.n,`<div class="stack"><p class="muted small" style="margin:0">Qoldiq qarz: <b>${esc(som(b))}</b></p><label class="f">Summa<input id="svn-a" type="number" inputmode="numeric" min="0" value="${b>0?b:''}"></label><div class="seg" id="svn-h">${[['naqd','Naqd'],['karta','Karta']].map(([k,l],i)=>`<button type="button" data-k="${k}" class="${i?'':'on'}">${l}</button>`).join('')}</div><label class="f">Izoh<input id="svn-o" placeholder="ixtiyoriy"></label></div>`,
 [{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Qabul qilish',value:m=>({a:pnum(m.querySelector('#svn-a').value),how:(m.querySelector('#svn-h button.on')||{dataset:{k:'naqd'}}).dataset.k,note:m.querySelector('#svn-o').value.trim()})}],{enter:true,onOpen:m=>m.querySelector('#svn-h').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b)m.querySelectorAll('#svn-h button').forEach(x=>x.classList.toggle('on',x===b))})});
 if(!r)return;if(!(r.a>0)){toast('Summani kiriting');return}const p={id:uid(),cid:c.id,d:today(),at:Date.now(),a:r0(r.a),how:r.how||'naqd',note:r.note};st.npay.push(p);save();render();
 toast(`Qabul qilindi: ${som(p.a)}. Qoldiq: ${som(custBal(st,c.id))}`,{undo:()=>{st.npay=st.npay.filter(x=>x.id!=p.id);save();render()}})}

/* ---------- Kassa ---------- */
function vKassa(){const u=st.ui,d=u.kday||today(),k=st.kassa[d],R=kassaCalc(st,d);
 const prev=Object.keys(st.kassa).filter(x=>x<d&&st.kassa[x].close).sort().pop(),sug=prev?st.kassa[prev].close.cnt:'';
 const nav=`<div class="sv-nav"><button type="button" class="ghost sm" data-a="kday" data-n="-1" aria-label="Oldingi kun">‹</button><b>${esc(fdate(pd(d),true))}</b><button type="button" class="ghost sm" data-a="kday" data-n="1" aria-label="Keyingi kun" ${d>=today()?'disabled':''}>›</button>${d!=today()?'<button type="button" class="ghost sm" data-a="kday" data-n="0">Bugun</button>':''}</div>`;
 if(!k)return nav+`<div class="box stack" style="margin-top:14px"><h3 style="margin:0">Kunni ochish</h3><p class="muted small" style="margin:0">Kun boshida kassadagi naqd pulni (maydalarni) kiriting. Kun davomida naqd savdo, nasiya to‘lovlari, qaytarishlar va xarajatlar avtomatik hisoblanadi.</p>
 <label class="f">Boshlang‘ich qoldiq<input id="sv-kopen" type="number" inputmode="numeric" min="0" value="${esc(sug)}" placeholder="0"></label>${prev?`<p class="muted tiny" style="margin:0">Oldingi yopilgan kun (${esc(fshort(pd(prev)))}) sanalgan summasi taklif qilindi.</p>`:''}<div class="row"><button type="button" data-a="kopen">Kunni ochish</button></div>
 ${R.n?`<p class="small">Bu kunda ${R.n} ta savdo bor: naqd ${esc(som(R.cash))}, karta ${esc(som(R.card))}.</p>`:''}</div>`;
 const closed=!!R.close;
 return nav+`<div class="grid g2" style="margin-top:14px"><div class="box sv-k"><h3 style="margin:0 0 6px">Naqd pul harakati</h3>
 <div><span>Boshlang‘ich qoldiq</span><span>${esc(som(R.open))}</span></div><div><span>Naqd savdo</span><span class="ok">+${esc(num(R.cash))}</span></div><div><span>Nasiya to‘lovlari (naqd)</span><span class="ok">+${esc(num(R.npCash))}</span></div><div><span>Naqd qaytarishlar</span><span class="bad">−${esc(num(R.retCash))}</span></div><div><span>Xarajatlar</span><span class="bad">−${esc(num(R.exp))}</span></div>
 <div class="big2"><span>Kassada bo‘lishi kerak</span><span>${esc(som(R.expect))}</span></div>
 <p class="muted small" style="margin:4px 0 0">Karta orqali: ${esc(som(R.card+R.npCard-R.retCard))} · Nasiyaga: ${esc(som(R.nas))} · Cheklar: ${R.n}</p></div>
 <div class="box stack"><h3 style="margin:0">Xarajatlar</h3>${closed?'':`<div class="row tight"><input id="sv-xa" type="number" inputmode="numeric" min="0" placeholder="Summa" aria-label="Xarajat summasi" style="flex:1 1 100px"><input id="sv-xn" placeholder="Nima uchun" aria-label="Xarajat izohi" list="sv-xl" style="flex:2 1 140px"><datalist id="sv-xl">${['Yuk tashish','Ijara','Elektr energiya','Paket va ip','Tozalash','Ovqat','Soliq'].map(x=>`<option value="${x}">`).join('')}</datalist><button type="button" class="sm" data-a="xadd">Qo‘shish</button></div>`}
 <ul class="list">${(k.exps||[]).map(x=>`<li><span class="grow">${esc(x.n||'Xarajat')} <span class="muted tiny">${hm(x.at)}</span></span><b>${esc(som(x.a))}</b>${closed?'':`<button type="button" class="x" data-a="xdel" data-id="${x.id}" aria-label="Xarajatni o‘chirish">×</button>`}</li>`).join('')||'<li class="muted small">Xarajat yo‘q.</li>'}</ul></div></div>
 <div class="box stack" style="margin-top:14px">${closed?`<h3 style="margin:0">Kun yopilgan · ${hm(R.close.at)}</h3><p style="margin:0">Sanalgan: <b>${esc(som(R.close.cnt))}</b> · Farq: <b class="${R.diff<0?'bad':R.diff>0?'warn':'ok'}">${R.diff==0?'farq yo‘q':(R.diff<0?'kamomad ':'ortiqcha ')+esc(som(Math.abs(R.diff)))}</b></p><div class="row"><button type="button" class="ghost" data-a="kcopy">Kun hisobotini nusxalash</button><button type="button" class="ghost" data-a="kreopen">Qayta ochish</button></div>`
 :`<h3 style="margin:0">Kun yakuni</h3><p class="muted small" style="margin:0">Kassadagi naqd pulni sanab kiriting — dastur farqni (kamomad yoki ortiqcha) ko‘rsatadi.</p><label class="f">Sanalgan naqd<input id="sv-kcnt" type="number" inputmode="numeric" min="0" placeholder="${esc(R.expect)}"></label><div id="sv-kdf" class="small" aria-live="polite"></div><div class="row"><button type="button" data-a="kclose">Kunni yopish</button><button type="button" class="ghost" data-a="kcopy">Hisobotni nusxalash</button><button type="button" class="ghost sm" data-a="kopenx">Boshlang‘ich qoldiqni o‘zgartirish</button></div>`}</div>`}
function kassaText(d){const R=kassaCalc(st,d),k=st.kassa[d]||{exps:[]};return[`${st.shop} — kassa hisoboti`,fdate(pd(d),true),'',`Boshlang‘ich qoldiq: ${som(R.open)}`,`Naqd savdo: ${som(R.cash)}`,`Nasiya to‘lovlari (naqd): ${som(R.npCash)}`,`Naqd qaytarish: ${som(R.retCash)}`,`Xarajatlar: ${som(R.exp)}`].concat((k.exps||[]).map(x=>`  · ${x.n||'Xarajat'}: ${som(x.a)}`)).concat([`Kassada bo‘lishi kerak: ${som(R.expect)}`,R.close?`Sanalgan: ${som(R.close.cnt)} (farq: ${som(R.diff)})`:'Kun hali yopilmagan','',`Karta: ${som(R.card+R.npCard-R.retCard)}`,`Nasiyaga: ${som(R.nas)}`,`Cheklar soni: ${R.n}`]).join('\n')}

/* ---------- Hisobot ---------- */
function vRep(){const u=st.ui,rg=range(u.per,u.off),R=report(st,rg.from,rg.to);const sorts={rev:'Tushum',q:'Miqdor',profit:'Foyda'};
 const top=R.top.slice().sort((a,b)=>b[u.tsort]-a[u.tsort]).slice(0,10),mx=Math.max(1,...top.map(p=>p[u.tsort]));
 const payT=R.pay.naqd+R.pay.karta+R.pay.nasiya;const catL=Object.entries(R.cat).filter(x=>x[1].rev>0.5).sort((a,b)=>b[1].rev-a[1].rev),cmx=Math.max(1,...catL.map(x=>x[1].rev));
 let days=[];if(u.per=='hafta'||u.per=='oy'){for(let d=pd(rg.from);ds(d)<=rg.to&&ds(d)<=today();d=addD(d,1)){const k=ds(d),x=R.days[k]||{rev:0,cost:0,n:0};days.push([k,x])}}
 const dmx=Math.max(1,...days.map(x=>x[1].rev));
 return`<div class="row between"><div class="seg">${[['kun','Kun'],['hafta','7 kun'],['oy','Oy'],['all','Hammasi']].map(([k,l])=>`<button type="button" data-a="per" data-k="${k}" class="${u.per==k?'on':''}">${l}</button>`).join('')}</div>
 ${u.per!='all'?`<div class="sv-nav"><button type="button" class="ghost sm" data-a="off" data-n="-1" aria-label="Oldingi davr">‹</button><b>${esc(rg.lbl)}</b><button type="button" class="ghost sm" data-a="off" data-n="1" aria-label="Keyingi davr" ${u.off>=0?'disabled':''}>›</button></div>`:`<b>${esc(rg.lbl)}</b>`}</div>
 <div class="sv-st"><div class="stat hi"><small>Tushum (qaytarishsiz)</small><b>${esc(som(R.rev))}</b></div><div class="stat"><small>Tannarx</small><b>${esc(som(R.cogs))}</b></div><div class="stat"><small>Yalpi foyda</small><b class="${R.profit<0?'bad':'ok'}">${esc(som(R.profit))}</b></div><div class="stat"><small>Marja</small><b>${esc(pct(R.margin))}</b></div>
 <div class="stat"><small>Cheklar · o‘rtacha chek</small><b>${R.n} · ${esc(num(r0(R.avg)))}</b></div><div class="stat"><small>Chegirmalar</small><b>${esc(som(R.disc))}</b></div><div class="stat"><small>Qaytarishlar (${R.retN})</small><b>${esc(som(R.retAmt))}</b></div><div class="stat"><small>Xarajat va zarar</small><b>${esc(som(R.exp+R.loss))}</b></div>
 <div class="stat"><small>Sof foyda (xarajatlardan keyin)</small><b class="${R.net<0?'bad':'ok'}">${esc(som(R.net))}</b></div><div class="stat"><small>Nasiya to‘lovlari kelgan</small><b>${esc(som(R.npay))}</b></div></div>
 <div class="grid g2"><div><h3>To‘lov turlari</h3>${payT?`<div class="bars">${Object.keys(PAY).map(k=>`<div class="bar"><span>${PAY[k]}</span><div><i style="width:${R.pay[k]/payT*100}%;background:${PAYC[k]}"></i></div><span>${esc(num(r0(R.pay[k])))} · ${Math.round(R.pay[k]/payT*100)} %</span></div>`).join('')}</div>`:'<p class="muted">Savdo yo‘q.</p>'}</div>
 <div><h3>Toifalar</h3>${catL.length?`<div class="bars">${catL.map(([c,x])=>`<div class="bar"><span title="${esc(c)}" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(c)}</span><div><i style="width:${x.rev/cmx*100}%"></i></div><span>${esc(num(r0(x.rev)))}</span></div>`).join('')}</div>`:'<p class="muted">—</p>'}</div></div>
 ${days.length>1?`<h3>Kunlar bo‘yicha tushum</h3><div class="bars">${days.map(([k,x])=>`<div class="bar"><span>${esc(fshort(pd(k)))}</span><div><i style="width:${Math.max(0,x.rev)/dmx*100}%"></i></div><span>${esc(num(r0(x.rev)))}</span></div>`).join('')}</div>`:''}
 <div class="row between" style="margin-top:8px"><h3>Eng ko‘p sotilganlar</h3><div class="seg">${Object.entries(sorts).map(([k,l])=>`<button type="button" data-a="tsort" data-k="${k}" class="${u.tsort==k?'on':''}">${l}</button>`).join('')}</div></div>
 ${top.length?`<div class="scroll"><table class="sv-tb"><thead><tr><th>#</th><th>Tovar</th><th class="n">Miqdor</th><th class="n">Tushum</th><th class="n">Foyda</th><th class="n">Marja</th></tr></thead><tbody>${top.map((p,i)=>`<tr><td>${i+1}</td><td class="nm">${esc(p.n)}<div class="track" style="margin-top:4px"><i style="width:${Math.max(0,p[u.tsort])/mx*100}%"></i></div></td><td class="n">${esc(qf(p.q,p.unit))}</td><td class="n">${esc(num(r0(p.rev)))}</td><td class="n">${esc(num(r0(p.profit)))}</td><td class="n">${esc(pct(p.rev>0?p.profit/p.rev*100:0))}</td></tr>`).join('')}</tbody></table></div>`:'<p class="muted">Bu davrda savdo yo‘q.</p>'}
 <div class="row" style="margin-top:16px"><button type="button" class="ghost" data-a="rcopy">Hisobotni nusxalash</button><button type="button" class="ghost" data-a="scsv">Cheklarni nusxalash (CSV)</button></div>
 <p class="muted tiny">CSV matni nuqta-vergul bilan ajratilgan — Excel yoki Google Sheets’ga joylashtirish mumkin.</p>`}
function repText(){const u=st.ui,rg=range(u.per,u.off),R=report(st,rg.from,rg.to);
 return[`${st.shop} — savdo hisoboti`,rg.lbl,'',`Tushum: ${som(R.rev)}`,`Tannarx: ${som(R.cogs)}`,`Yalpi foyda: ${som(R.profit)} (marja ${pct(R.margin)})`,`Xarajatlar: ${som(R.exp)}`,R.loss?`Hisobdan chiqarilgan: ${som(R.loss)}`:'',`Sof foyda: ${som(R.net)}`,`Cheklar: ${R.n}, o‘rtacha chek: ${som(R.avg)}`,
  `Naqd: ${som(R.pay.naqd)} · Karta: ${som(R.pay.karta)} · Nasiya: ${som(R.pay.nasiya)}`,R.retAmt?`Qaytarishlar: ${som(R.retAmt)}`:'','','Eng ko‘p sotilganlar:'].concat(R.top.sort((a,b)=>b.rev-a.rev).slice(0,5).map((p,i)=>`${i+1}. ${p.n} — ${qf(p.q,p.unit)}, ${som(p.rev)}`)).filter((x,i,a)=>x!==''||a[i-1]!=='').join('\n')}
function salesCsv(){const u=st.ui,rg=range(u.per,u.off);const rows=[['Chek','Sana','Vaqt','Tovar','Miqdor','Birlik','Narx','Tannarx','Chek jami','Chegirma','To‘lov','Mijoz']];
 st.sales.filter(s=>s.d>=rg.from&&s.d<=rg.to).forEach(s=>s.items.forEach((i,k)=>rows.push([s.no,s.d,hm(s.at),i.n,String(r2(i.q)).replace('.',','),i.unit,i.price,String(r2(i.cost)).replace('.',','),k?'':s.total,k?'':s.disc,k?'':PAY[s.pay],k?'':(s.pay=='nasiya'?cname(s.cid):'')])));return csv(rows)}
function prodCsv(){return csv([['Nomi','Toifa','Birlik','Tannarx','Narx','Qoldiq','Minimal','Kod']].concat(st.prods.filter(p=>!p.arch).map(p=>[p.n,p.cat,p.unit,String(r2(p.cost)).replace('.',','),p.price,String(r2(p.qty)).replace('.',','),p.min,p.code])))}

/* ---------- hodisalar ---------- */
async function onClick(e){const u=st.ui;const tb=e.target.closest('#sv-tabs [data-tab]');if(tb){u.tab=tb.dataset.tab;u.cust='';save();render();return}
 const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,id=b.dataset.id;
 if(a=='add'){addCart(id,1);return}
 if(a=='inc'||a=='dec'){const c=u.cart.find(x=>x.pid==id),p=prod(id);if(!c||!p)return;c.q=r2(c.q+(a=='inc'?1:-1)*stepOf(p.unit));if(c.q<=0)u.cart=u.cart.filter(x=>x!==c);save();rCart();return}
 if(a=='rm'){const i=u.cart.findIndex(x=>x.pid==id),c=u.cart[i];u.cart.splice(i,1);save();rCart();toast('Savatdan olindi',{undo:()=>{u.cart.splice(i,0,c);save();rCart()}});return}
 if(a=='clr'){const old=u.cart;u.cart=[];u.dv='';u.given='';save();rCart();toast('Savat tozalandi',{undo:()=>{u.cart=old;save();rCart()}});return}
 if(a=='cat'){u.cat=b.dataset.c||'';save();render();return}
 if(a=='dk'){u.dk=b.dataset.k;save();rCart();return}
 if(a=='pay'){u.pay=b.dataset.k;save();rCart();return}
 if(a=='gv'){u.given=b.dataset.v;save();const g=$('sv-gv');if(g)g.value=u.given;const s=$('sv-sum');if(s)s.innerHTML=sumH();return}
 if(a=='sell'){sell();return}
 if(a=='rc'||a=='rccp'){const s=st.sales.find(x=>x.id==id);if(!s)return;if(a=='rccp')copy(receipt(s,st.shop,s.pay=='nasiya'?cname(s.cid):''),b);else showRc(s);return}
 if(a=='shop'){const n=await promptBox('Do‘kon nomi (chekda chiqadi)',st.shop,'masalan, Baraka do‘koni');if(n&&n.trim()){st.shop=n.trim();save();render()}return}
 if(a=='pnew'){pEdit(null);return}
 if(a=='pedit'){pEdit(prod(id));return}
 if(a=='parch'){const p=prod(id);if(!p)return;p.arch=!p.arch;u.cart=u.cart.filter(c=>c.pid!=id||!p.arch);save();render();toast(p.arch?'Arxivga olindi':'Arxivdan qaytarildi',{undo:()=>{p.arch=!p.arch;save();render()}});return}
 if(a=='pin'){u.tab='kirim';u.ik='in';u.ipid=id;save();render();const q=$('sv-iq');if(q&&q.focus)q.focus();return}
 if(a=='order'){const L=st.prods.filter(isLow);copy(`${st.shop} — buyurtma ro‘yxati (${fdate(new Date())})\n`+L.map((p,i)=>`${i+1}. ${p.n} — ${qf(Math.max(p.min*2-p.qty,p.min),p.unit)} (qoldiq ${qf(p.qty,p.unit)})`).join('\n'),b);return}
 if(a=='pcsv'){copy(prodCsv(),b);return}
 if(a=='ik'){u.ik=b.dataset.k;save();render();return}
 if(a=='insadd'){insAdd();return}
 if(a=='hday'){const n=+b.dataset.n;u.hday=n?ds(addD(pd(u.hday||today()),n)):'';if(u.hday>=today())u.hday='';save();render();return}
 if(a=='ret'){const s=st.sales.find(x=>x.id==id);if(s)retDlg(s);return}
 if(a=='sdel'){const s=st.sales.find(x=>x.id==id);if(!s)return;if(!await confirmBox(`Chek №${s.no} (${som(s.total)}) bekor qilinsinmi? Tovarlar omborga qaytadi.`,'Bekor qilish',true))return;
  const snap=JSON.stringify({sales:st.sales,rets:st.rets,prods:st.prods,seq:st.seq});cancelSale(id);toast('Chek bekor qilindi',{undo:()=>{Object.assign(st,JSON.parse(snap));save();render()}});return}
 if(a=='cnew'){const c=await custEdit(null);if(c){if(u.tab=='sotuv'){u.cid=c.id;u.pay='nasiya';save();rCart()}else render()}return}
 if(a=='copen'){u.cust=id;save();render();return}
 if(a=='cback'){u.cust='';save();render();return}
 if(a=='cedit'){custEdit(cust(id));return}
 if(a=='cdel'){const c=cust(id);if(!c)return;const bl=custBal(st,id);if(!await confirmBox(`“${c.n}” o‘chirilsinmi?`+(bl?` Uning qoldiq qarzi ${som(bl)}. Cheklar saqlanadi, lekin mijoz nomi ko‘rinmaydi.`:''),'O‘chirish',true))return;
  const i=st.custs.indexOf(c),np=st.npay.filter(p=>p.cid==id);st.custs.splice(i,1);st.npay=st.npay.filter(p=>p.cid!=id);u.cust='';save();render();toast('Mijoz o‘chirildi',{undo:()=>{st.custs.splice(i,0,c);st.npay=st.npay.concat(np);save();render()}});return}
 if(a=='npay'){const c=cust(id);if(c)payDlg(c);return}
 if(a=='npdel'){const p=st.npay.find(x=>x.id==id);if(!p)return;st.npay=st.npay.filter(x=>x!==p);save();render();toast('To‘lov o‘chirildi',{undo:()=>{st.npay.push(p);save();render()}});return}
 if(a=='cmsg'){const c=cust(id);if(!c)return;copy(`Assalomu alaykum, ${c.n}! ${st.shop}dan nasiyaga olingan xaridlar bo‘yicha qoldiq: ${som(custBal(st,c.id))}. Imkon bo‘lganda to‘lab qo‘yishingizni so‘raymiz. Rahmat!`,b);return}
 if(a=='kday'){const n=+b.dataset.n;u.kday=n?ds(addD(pd(u.kday||today()),n)):'';if(u.kday>=today())u.kday='';save();render();return}
 const kd=u.kday||today();
 if(a=='kopen'){const v=pnum(($('sv-kopen')||{}).value);st.kassa[kd]={open:isNaN(v)?0:r0(v),exps:[],close:null};save();render();toast('Kun ochildi');return}
 if(a=='kopenx'){const k=st.kassa[kd];if(!k)return;const v=await promptBox('Boshlang‘ich qoldiq',String(k.open),'0');const n=pnum(v);if(v!=null&&!isNaN(n)){k.open=r0(n);save();render()}return}
 if(a=='xadd'){const k=st.kassa[kd];const v=pnum(($('sv-xa')||{}).value);if(!k||!(v>0)){toast('Xarajat summasini kiriting');return}k.exps.push({id:uid(),a:r0(v),n:(($('sv-xn')||{}).value||'').trim(),at:Date.now()});save();render();return}
 if(a=='xdel'){const k=st.kassa[kd];if(!k)return;const i=k.exps.findIndex(x=>x.id==id),x=k.exps[i];k.exps.splice(i,1);save();render();toast('Xarajat o‘chirildi',{undo:()=>{k.exps.splice(i,0,x);save();render()}});return}
 if(a=='kclose'){const k=st.kassa[kd];const v=pnum(($('sv-kcnt')||{}).value);if(!k)return;if(isNaN(v)){toast('Sanalgan summani kiriting');return}k.close={cnt:r0(v),at:Date.now()};save();render();const R=kassaCalc(st,kd);toast(R.diff==0?'Kun yopildi — farq yo‘q':`Kun yopildi — ${R.diff<0?'kamomad':'ortiqcha'}: ${som(Math.abs(R.diff))}`);return}
 if(a=='kreopen'){const k=st.kassa[kd];if(!k)return;const old=k.close;k.close=null;save();render();toast('Kun qayta ochildi',{undo:()=>{k.close=old;save();render()}});return}
 if(a=='kcopy'){copy(kassaText(kd),b);return}
 if(a=='per'){u.per=b.dataset.k;u.off=0;save();render();return}
 if(a=='off'){u.off=Math.min(0,(+u.off||0)+(+b.dataset.n));save();render();return}
 if(a=='tsort'){u.tsort=b.dataset.k;save();render();return}
 if(a=='rcopy'){copy(repText(),b);return}
 if(a=='scsv'){copy(salesCsv(),b);return}}
function onChange(e){const T=e.target,u=st.ui;
 if(T.dataset&&T.dataset.cq){const c=u.cart.find(x=>x.pid==T.dataset.cq);if(!c)return;const v=pnum(T.value);if(!(v>0))u.cart=u.cart.filter(x=>x!==c);else c.q=r2(v);save();rCart();return}
 if(T.id=='sv-cid'){u.cid=T.value;save();const s=$('sv-sum');if(s)s.innerHTML=sumH();return}
 if(T.id=='sv-pcat'){u.pcat=T.value;save();render();return}
 if(T.id=='sv-psort'){u.psort=T.value;save();render();return}
 if(T.id=='sv-plow'){u.plow=T.checked;save();render();return}
 if(T.id=='sv-neg'){st.set.neg=T.checked;save();return}
 if(T.id=='sv-prof'){st.set.profit=T.checked;save();return}
 if(T.id=='sv-ip'){u.ipid=T.value;save();render();return}}
const reTiles=debounce(()=>{const t=$('sv-tiles');if(t)t.innerHTML=tiles()},120);
const reProds=debounce(()=>{const a=document.activeElement,had=a&&a.id=='sv-pq';render();if(had){const i=$('sv-pq');if(i&&i.focus){i.focus();try{i.setSelectionRange(i.value.length,i.value.length)}catch(_){}}}},250);
function onInput(e){const T=e.target,u=st.ui;
 if(T.id=='sv-q'){u.q=T.value;reTiles();return}
 if(T.id=='sv-pq'){u.pq=T.value;reProds();return}
 if(T.id=='sv-dv'){u.dv=T.value;save();const s=$('sv-sum');if(s)s.innerHTML=sumH();return}
 if(T.id=='sv-gv'){u.given=T.value;const s=$('sv-sum');if(s)s.innerHTML=sumH();return}
 if(T.id=='sv-up'){u.up=T.value;const s=$('sv-sum');if(s)s.innerHTML=sumH();return}
 if(T.id=='sv-iq'||T.id=='sv-ic'){const p=$('sv-ipv');if(p)p.innerHTML=insPrev();return}
 if(T.id=='sv-kcnt'){const R=kassaCalc(st,u.kday||today()),v=pnum(T.value),o=$('sv-kdf');if(!o)return;if(isNaN(v)){o.innerHTML='';return}const d=r0(v-R.expect);o.innerHTML=d==0?'<b class="ok">Farq yo‘q — hammasi joyida.</b>':`<b class="${d<0?'bad':'warn'}">${d<0?'Kamomad':'Ortiqcha'}: ${esc(som(Math.abs(d)))}</b>`;return}}
function onKey(e){const T=e.target;
 if(T.id=='sv-q'&&e.key=='Enter'){e.preventDefault();const q=T.value.trim();if(!q)return;const ex=st.prods.find(p=>!p.arch&&p.code&&p.code==q);const p=ex||st.prods.filter(p=>!p.arch&&(!st.ui.cat||p.cat==st.ui.cat)&&match(p,q))[0];
  if(p){addCart(p.id,1);T.value='';st.ui.q='';const t=$('sv-tiles');if(t)t.innerHTML=tiles();toast(p.n+' savatga qo‘shildi',{ms:1400})}else toast('Topilmadi: '+q);return}
 if(T.id=='sv-q'&&e.key=='Escape'){T.value='';st.ui.q='';reTiles();return}
 if(T.id=='sv-hno'&&e.key=='Enter'){const n=+T.value;const s=st.sales.find(x=>x.no==n);if(s){st.ui.hday=s.d==today()?'':s.d;save();render();showRc(s)}else toast('Bunday chek topilmadi');return}
 if((T.id=='sv-xa'||T.id=='sv-xn')&&e.key=='Enter'){e.preventDefault();const b=el.querySelector('[data-a=xadd]');if(b)b.click()}}
/* F2 — sotuvdagi qidiruvga o‘tish (faqat ilova ochiq, oyna yopiq va matn yozilmayotganda) */
document.addEventListener('keydown',e=>{if(e.key!='F2'||!el||el.hidden||document.querySelector('.modal'))return;const t=e.target||{};if(/INPUT|TEXTAREA|SELECT/.test(t.tagName||'')&&t.id!='sv-q')return;
 e.preventDefault();if(st.ui.tab!='sotuv'){st.ui.tab='sotuv';save();render()}const q=$('sv-q');if(q&&q.focus)q.focus()});

FI.app('savdo',{
 init(sec){init(sec)},
 onShow(){if(!el)return;st=load();render()},
 onHide(){},
 summary(){const s=load(),d=today(),L=s.sales.filter(x=>x.d==d),R=report(s,d,d),low=s.prods.filter(isLow).length;
  return{value:som(R.rev),label:`bugun ${L.length} ta chek · foyda ${som(R.profit)}`+(low?` · ${low} ta tovar kam`:'')}},
 _t:{avgCost,discAmt,cartCalc,changeOf,markup,retAmt,retQty,custBal,custLedger,range,report,kassaCalc,invValue,isLow,receipt,csv,seed,fix,gvQuick}
});
})();
