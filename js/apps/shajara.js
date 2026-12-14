/* ====== Oila shajarasi — interaktiv daraxt, qarindoshlik nomlari, ro‘yxat, statistika, eksport ====== */
(function(){'use strict';
const {S,$,$$,esc,num,today,pd,fdate,dayDiff,uid,toast,modal,confirmBox,copy,debounce}=FI;
const KEY='shajara';
const TABS=[['daraxt','Daraxt'],['royxat','Ro‘yxat'],['karta','Shaxs'],['qarin','Qarindoshlik'],['stat','Statistika'],['eksport','Eksport']];
const MODES=[['ikki','Ajdod va avlod'],['ajdod','Ajdodlar'],['avlod','Avlodlar'],['butun','Butun urug‘']];
const NW=150,NH=58,HG=22,SG=10,RH=NH+64;

/* ---------- namunaviy (to‘qima) oila ---------- */
function sample(){const P=[],M=[];let n=0;
 const p=(k,ism,fam,otch,jins,tug,vaf,ota,ona,joy,kasb)=>{P.push({id:k,ism,fam,otch:otch||'',jins,tug:tug||'',vaf:vaf||'',tirik:!vaf,joy:joy||'',kasb:kasb||'',izoh:'',ota:ota||null,ona:ona||null});n++};
 const m=(a,b,y1,y2)=>M.push({id:'m'+M.length,a,b,y1:y1||'',y2:y2||''});
 p('qodir','Qodir','Namunaliyev','','e','1898','1969',null,null,'Qorasuv qishlog‘i','Dehqon');
 p('rahim','Rahim','Qodirov','Qodir o‘g‘li','e','1925','1998','qodir',null,'Qorasuv qishlog‘i','O‘qituvchi');
 p('zuhra','Zuhra','Qodirova','','a','1929','2010',null,null,'Yashilobod','Tikuvchi');
 p('sobir','Sobir','Olimov','','e','1930','2005',null,null,'Yashilobod','Duradgor');
 p('hafiza','Hafiza','Olimova','','a','1933','2015',null,null,'Yashilobod','Hamshira');
 p('karim','Karim','Rahimov','Rahim o‘g‘li','e','1950-04-18','','rahim','zuhra','Yashilobod','Muhandis');
 p('malika','Malika','Rahimova','Sobir qizi','a','1953-12-29','','sobir','hafiza','Yashilobod','Shifokor');
 p('lola','Lola','Rahimova','Rahim qizi','a','1955','','rahim','zuhra','Tog‘oldi','Kutubxonachi');
 p('jamshid','Jamshid','Toshev','','e','1952','2019',null,null,'Tog‘oldi','Haydovchi');
 p('anvar','Anvar','Rahimov','Rahim o‘g‘li','e','1958-01-05','','rahim','zuhra','Yashilobod','Quruvchi');
 p('dilnoza','Dilnoza','Rahimova','','a','1960','',null,null,'Yashilobod','Oshpaz');
 p('bekzod','Bekzod','Sobirov','Sobir o‘g‘li','e','1956','','sobir','hafiza','Sohilobod','Agronom');
 p('nodira','Nodira','Sobirova','','a','1958','',null,null,'Sohilobod','O‘qituvchi');
 p('gulnora','Gulnora','Sobirova','Sobir qizi','a','1962-07-02','','sobir','hafiza','Bog‘ishamol','Rassom');
 p('rustam','Rustam','Nurmatov','','e','1960','',null,null,'Bog‘ishamol','Tadbirkor');
 p('ulugbek','Ulug‘bek','Saidov','','e','1950','',null,null,'Chorbog‘','Hisobchi');
 p('saodat','Saodat','Saidova','','a','1952','',null,null,'Chorbog‘','Tikuvchi');
 p('aziz','Aziz','Karimov','Karim o‘g‘li','e','1975-12-22','','karim','malika','Yashilobod','Dasturchi');
 p('feruza','Feruza','Karimova','Ulug‘bek qizi','a','1978-01-09','','ulugbek','saodat','Yashilobod','Iqtisodchi');
 p('sevara','Sevara','Karimova','Karim qizi','a','1980-06-14','','karim','malika','Tog‘oldi','Jurnalist');
 p('otabek','Otabek','Yusupov','','e','1977','',null,null,'Tog‘oldi','Arxitektor');
 p('jasur','Jasur','Karimov','Karim o‘g‘li','e','1984-09-30','','karim','malika','Yashilobod','Sportchi');
 p('shahlo','Shahlo','Tosheva','Jamshid qizi','a','1979','','jamshid','lola','Tog‘oldi','Farmatsevt');
 p('sardor','Sardor','Anvarov','Anvar o‘g‘li','e','1983','','anvar','dilnoza','Yashilobod','Elektrik');
 p('dilshod','Dilshod','Bekzodov','Bekzod o‘g‘li','e','1982','','bekzod','nodira','Sohilobod','Veterinar');
 p('madina','Madina','Nurmatova','Rustam qizi','a','1988','','rustam','gulnora','Bog‘ishamol','Dizayner');
 p('temur','Temur','Azizov','Aziz o‘g‘li','e','2002-12-27','','aziz','feruza','Yashilobod','Talaba');
 p('mohira','Mohira','Azizova','Aziz qizi','a','2005-01-03','','aziz','feruza','Yashilobod','O‘quvchi');
 p('kamron','Kamron','Otabekov','Otabek o‘g‘li','e','2006','','otabek','sevara','Tog‘oldi','O‘quvchi');
 p('alisher','Alisher','Temurov','Temur o‘g‘li','e','2025','','temur',null,'Yashilobod','');
 m('rahim','zuhra','1948');m('sobir','hafiza','1951');m('karim','malika','1974');m('jamshid','lola','1977');m('anvar','dilnoza','1981');
 m('bekzod','nodira','1980');m('rustam','gulnora','1986');m('ulugbek','saodat','1976');m('aziz','feruza','2000');m('otabek','sevara','2004');
 P.forEach(x=>{if(['qodir','rahim','karim','aziz'].includes(x.id))x.izoh='Namunaviy (to‘qima) shaxs — haqiqiy odam emas.'});
 return{p:P,m:M}}

/* ---------- sana yordamchilari ---------- */
const yr=s=>{const m=/^(\d{3,4})/.exec(String(s||''));return m?+m[1]:null};
const full=s=>/^\d{4}-\d{2}-\d{2}$/.test(String(s||''));
function normDate(s){s=String(s||'').trim();if(!s)return'';let m;
 if(/^\d{3,4}$/.test(s))return+s>=1000&&+s<=2100?s:+s>100&&+s<1000?s:null;
 if((m=/^(\d{4})-(\d{1,2})$/.exec(s)))return+m[2]>=1&&+m[2]<=12?m[1]+'-'+m[2].padStart(2,'0'):null;
 if((m=/^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s))||(m=/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/.exec(s))){let y,mo,d;if(m[1].length==4){y=+m[1];mo=+m[2];d=+m[3]}else{d=+m[1];mo=+m[2];y=+m[3]}
  const dt=new Date(y,mo-1,d);if(dt.getFullYear()!=y||dt.getMonth()!=mo-1||dt.getDate()!=d)return null;return y+'-'+String(mo).padStart(2,'0')+'-'+String(d).padStart(2,'0')}
 return null}
function fmtD(s){if(!s)return'';if(full(s))return fdate(pd(s));const m=/^(\d{4})-(\d{2})$/.exec(s);if(m)return FI.OYLAR[+m[2]-1]+' '+m[1];return s}
function ageOf(p,now){now=now||new Date();const b=yr(p.tug);if(b==null)return null;
 const endY=p.tirik?now.getFullYear():yr(p.vaf);if(endY==null)return null;let a=endY-b;
 if(full(p.tug)){const e=p.tirik?now:(full(p.vaf)?pd(p.vaf):null);if(e){const bd=pd(p.tug);a=e.getFullYear()-bd.getFullYear();if(e.getMonth()<bd.getMonth()||(e.getMonth()==bd.getMonth()&&e.getDate()<bd.getDate()))a--}}
 return a>=0&&a<130?a:null}
const yrs=p=>{const a=yr(p.tug),b=yr(p.vaf);if(a==null&&b==null)return p.tirik?'':'vafot etgan';return(a!=null?a:'?')+(p.tirik?'':'–'+(b!=null?b:'?'))};
function cmpAge(a,b){/* manfiy: a katta (oldin tug‘ilgan) */const ya=yr(a.tug),yb=yr(b.tug);if(ya==null||yb==null)return 0;if(ya!=yb)return ya-yb;
 if(full(a.tug)&&full(b.tug))return a.tug<b.tug?-1:a.tug>b.tug?1:0;return 0}

/* ---------- graf ---------- */
function idx(D){if(D._ix&&D._ixn==D.p.length&&D._ixv==D._v)return D._ix;const m=new Map();D.p.forEach(x=>m.set(x.id,x));D._ix=m;D._ixn=D.p.length;D._ixv=D._v;return m}
const touch=D=>{D._v=(D._v||0)+1;D._ix=null};
const get=(D,id)=>id?idx(D).get(id)||null:null;
const parentsOf=(D,id)=>{const p=get(D,id);if(!p)return[];return[p.ota,p.ona].filter(x=>x&&get(D,x))};
const childrenOf=(D,id)=>D.p.filter(x=>x.ota==id||x.ona==id).sort((a,b)=>(yr(a.tug)||9999)-(yr(b.tug)||9999)||cmpAge(a,b));
const spousesOf=(D,id)=>D.m.filter(m=>m.a==id||m.b==id).map(m=>({id:m.a==id?m.b:m.a,m})).filter(x=>get(D,x.id)).sort((x,y)=>(yr(x.m.y1)||0)-(yr(y.m.y1)||0));
function siblingsOf(D,id){const p=get(D,id);if(!p)return[];const out=[];D.p.forEach(x=>{if(x.id==id)return;const sf=p.ota&&x.ota==p.ota,sm=p.ona&&x.ona==p.ona;if(sf||sm)out.push({p:x,full:!!(sf&&sm)||(sf&&!p.ona&&!x.ona)||(sm&&!p.ota&&!x.ota),via:sf&&!sm?'e':sm&&!sf?'a':''})});
 return out.sort((a,b)=>(yr(a.p.tug)||9999)-(yr(b.p.tug)||9999)||cmpAge(a.p,b.p))}
/* ajdodlar: id → {d, path:[A..anc]} (eng qisqa yo‘l, ota tomoni avval) */
function ancestors(D,id){const out=new Map();out.set(id,{d:0,path:[id]});let fr=[id];
 while(fr.length){const nx=[];for(const x of fr){const p=get(D,x);if(!p)continue;for(const q of[p.ota,p.ona]){if(!q||!get(D,q)||out.has(q))continue;out.set(q,{d:out.get(x).d+1,path:out.get(x).path.concat(q)});nx.push(q)}}fr=nx}
 return out}
function isAncestor(D,anc,id){return ancestors(D,id).has(anc)}
function blood(D,a,b){if(a==b)return{up:0,down:0,lca:a,pa:[a],pb:[a]};const A=ancestors(D,a),B=ancestors(D,b);let best=null;
 for(const[k,va]of A){const vb=B.get(k);if(!vb)continue;const s=va.d+vb.d;if(!best||s<best.s||(s==best.s&&va.d<best.up))best={s,up:va.d,down:vb.d,lca:k,pa:va.path,pb:vb.path.slice().reverse()}}
 return best}
const gw=(p,e,a)=>p&&p.jins=='a'?a:e;

/* ---------- qarindoshlik nomlari ---------- */
const POSS={'o‘g‘il':'o‘g‘li',singil:'singlisi',er:'eri',xotin:'xotini','o‘zi':'o‘zi'};
function poss(w){if(w.includes('/'))return w.split('/').map(poss).join('/');const parts=w.split(' ');const l=parts.pop();
 const r=POSS[l]||(/[aeiouAEIOU]$/.test(l)?l+'si':/‘$/.test(l)?l+'i':l+'i');return parts.concat(r).join(' ')}
const chainT=ws=>ws.map((w,i)=>i<ws.length-1?poss(w)+'ning':poss(w)).join(' ');
const titleOfWords=ws=>ws.length==1?ws[0]:ws.slice(0,-1).map(w=>poss(w)+'ning').join(' ')+' '+poss(ws[ws.length-1]);
function sibWord(D,a,b){const A=get(D,a),B=get(D,b),c=cmpAge(B,A),o=yr(A.tug)!=null&&yr(B.tug)!=null&&c!=0;
 if(B.jins=='a')return o?(c<0?'opa':'singil'):'opa/singil';return o?(c<0?'aka':'uka'):'aka/uka'}
/* qon qarindoshligi so‘zlari (zanjir) */
function bloodWords(D,a,b,bl){bl=bl||blood(D,a,b);if(!bl)return null;const{up,down}=bl;const B=get(D,b);
 if(up==0&&down==0)return['o‘zi'];
 if(down==0){if(up==1)return[gw(B,'ota','ona')];if(up==2)return[gw(B,'bobo','buvi')];if(up==3)return[gw(B,'katta bobo','katta buvi')];if(up==4)return[gw(B,'ulug‘ bobo','ulug‘ buvi')];return[up+'-avlod '+gw(B,'bobo','buvi')]}
 if(up==0){if(down==1)return[gw(B,'o‘g‘il','qiz')];if(down==2)return['nevara'];if(down==3)return['chevara'];if(down==4)return['evara'];return[down+'-avlod nevara']}
 const side=gw(get(D,bl.pa[1]),'e','a');
 if(up==1&&down==1){const A=get(D,a);const sh=[A.ota&&A.ota==B.ota,A.ona&&A.ona==B.ona];let w=sibWord(D,a,b);
  if(sh[0]&&!sh[1]&&A.ona&&B.ona)w='ota bir '+w;else if(sh[1]&&!sh[0]&&A.ota&&B.ota)w='ona bir '+w;return[w]}
 if(up==2&&down==1)return[side=='e'?gw(B,'amaki','amma'):gw(B,'tog‘a','xola')];
 if(up==1&&down==2)return['jiyan'];
 if(up==2&&down==2){const c1=get(D,bl.pb[1]);return[side=='e'?gw(c1,'amakivachcha','ammavachcha'):gw(c1,'tog‘avachcha','xolavachcha')]}
 if(up==3&&down==1)return[gw(B,'bobo','buvi')];
 /* umumiy: uzunroq tomondan bittalab qisqartirish */
 if(down>up){const par=bl.pb[bl.pb.length-2];const sub=bloodWords(D,a,par,{up,down:down-1,lca:bl.lca,pa:bl.pa,pb:bl.pb.slice(0,-1)});return sub.concat(gw(B,'o‘g‘il','qiz'))}
 const par=bl.pa[1];const sub=bloodWords(D,par,b,{up:up-1,down,lca:bl.lca,pa:bl.pa.slice(1),pb:bl.pb});return[gw(get(D,par),'ota','ona')].concat(sub)}
const isMale=p=>p&&p.jins!='a';
function marEnded(m){return!!(m&&m.y2)}
/* asosiy: B kishi A uchun kim? */
function relation(D,a,b){const A=get(D,a),B=get(D,b);if(!A||!B)return null;
 const mk=(ws,kind,path,deg,note)=>({words:ws,term:titleOfWords(ws),kind,path,deg,note:note||''});
 if(a==b)return mk(['o‘zi'],'o‘zi',[{id:a}],0);
 const bl=blood(D,a,b);
 if(bl){const ws=bloodWords(D,a,b,bl);return mk(ws,'qon',bloodPath(D,bl),bl.up+bl.down,bl.up==3&&bl.down==1?'bobosi yoki buvisining aka-ukasi yoki opa-singlisi':'')}
 /* o‘gay aka-uka / opa-singil: ota yoki onasining boshqa nikohidan */
 for(const pp of parentsOf(D,a))for(const s0 of spousesOf(D,pp)){if(s0.id==A.ota||s0.id==A.ona)continue;if(B.ota==s0.id||B.ona==s0.id)return mk(['o‘gay '+sibWord(D,a,b)],'nikoh',[{id:a},{id:pp},{id:s0.id,st:'s'},{id:b}],3)}
 const cands=[];
 /* 1. turmush o‘rtog‘i */
 for(const s of spousesOf(D,a))if(s.id==b)return mk([(marEnded(s.m)?'sobiq ':'')+gw(B,'er','xotin')],'nikoh',[{id:a},{id:b,st:'s'}],0,s.m.y1?('Nikoh: '+s.m.y1+(s.m.y2?'–'+s.m.y2:'')):'');
 /* 2. A ning qon qarindoshi T ning turmush o‘rtog‘i — B */
 for(const t of spousesOf(D,b)){const T=get(D,t.id);const bt=blood(D,a,t.id);if(!bt)continue;let ws;
  if(bt.up==0&&bt.down==1)ws=[gw(B,'kuyov','kelin')];
  else if(bt.up==0&&bt.down==2)ws=[gw(B,'nevara kuyov','nevara kelin')];
  else if(bt.up==1&&bt.down==0)ws=[gw(B,'o‘gay ota','o‘gay ona')];
  else if(bt.up==1&&bt.down==1){const older=cmpAge(T,A)<0,known=yr(T.tug)!=null&&yr(A.tug)!=null&&cmpAge(T,A)!=0;
   ws=isMale(T)?[(!known||older)?'yanga':'kelin']:[(!known||older)?'pochcha':'kuyov']}
  else ws=bloodWords(D,a,t.id,bt).concat(gw(B,'er','xotin'));
  cands.push({c:bt.up+bt.down+1,r:mk(ws,'nikoh',bloodPath(D,bt).concat({id:b,st:'s'}),bt.up+bt.down+1)})}
 /* 3. A ning turmush o‘rtog‘i S ning qon qarindoshi — B */
 for(const s of spousesOf(D,a)){const S0=get(D,s.id);const bs=blood(D,s.id,b);if(!bs)continue;let ws;
  if(bs.up==1&&bs.down==0)ws=[gw(B,'qaynota','qaynona')];
  else if(bs.up>=2&&bs.down==0)ws=['qayin '+bloodWords(D,s.id,b,bs)[0]];
  else if(bs.up==0&&bs.down==1)ws=[gw(B,'o‘gay o‘g‘il','o‘gay qiz')];
  else if(bs.up==1&&bs.down==1){const c=cmpAge(B,S0),known=yr(B.tug)!=null&&yr(S0.tug)!=null&&c!=0;
   ws=isMale(B)?[known?(c<0?'qaynag‘a':'qayni'):'qaynag‘a/qayni']:[known?(c<0?'qaynopa':'qaynsingil'):'qaynopa/qaynsingil']}
  else ws=[gw(S0,'er','xotin')].concat(bloodWords(D,s.id,b,bs));
  cands.push({c:bs.up+bs.down+1,r:mk(ws,'nikoh',[{id:a}].concat(bloodPath(D,bs).map((x,i)=>i==0?{id:x.id,st:'s'}:x)),bs.up+bs.down+1)})}
 if(cands.length){cands.sort((x,y)=>x.c-y.c);if(cands[0].c<=3)return cands[0].r}
 /* 4. quda: A farzandining turmush o‘rtog‘ining ota-onasi */
 for(const ch of childrenOf(D,a))for(const cs of spousesOf(D,ch.id)){const P=get(D,cs.id);if(P&&(P.ota==b||P.ona==b))return mk([gw(B,'quda','qudag‘ay')],'quda',[{id:a},{id:ch.id},{id:cs.id,st:'s'},{id:b}],3)}
 /* 5. boja / ovsin: turmush o‘rtoqlari aka-uka yoki opa-singil */
 for(const s of spousesOf(D,a))for(const t of spousesOf(D,b)){const bt=blood(D,s.id,t.id);if(!bt)continue;
  if(bt.up==1&&bt.down==1){const S0=get(D,s.id),T=get(D,t.id);let ws=null;
   if(isMale(A)&&isMale(B)&&!isMale(S0)&&!isMale(T))ws=['boja'];else if(!isMale(A)&&!isMale(B)&&isMale(S0)&&isMale(T))ws=['ovsin'];
   if(ws)return mk(ws,'nikoh',[{id:a},{id:s.id,st:'s'},{id:bt.lca},{id:t.id},{id:b,st:'s'}],4)}
  cands.push({c:bt.up+bt.down+2,r:mk([gw(get(D,s.id),'er','xotin')].concat(bloodWords(D,s.id,t.id,bt)).concat(gw(B,'er','xotin')),'nikoh',[{id:a}].concat(bloodPath(D,bt).map((x,i)=>i==0?{id:x.id,st:'s'}:x)).concat({id:b,st:'s'}),bt.up+bt.down+2)})}
 if(cands.length){cands.sort((x,y)=>x.c-y.c);return cands[0].r}
 /* 6. eng qisqa yo‘l */
 const path=bfsPath(D,a,b);if(path){const ws=[];for(let i=1;i<path.length;i++)ws.push(stepWord(D,path[i-1].id,path[i].id));return mk(ws,'uzoq',path,path.length-1,'Uzoq qarindosh — yo‘l orqali tushuntirildi')}
 return{words:[],term:'qarindosh emas',kind:'yoq',path:[],deg:null,note:'Shajarada ular orasida bog‘lanish topilmadi'}}
function stepWord(D,x,y){const X=get(D,x),Y=get(D,y);if(X.ota==y||X.ona==y)return gw(Y,'ota','ona');if(Y.ota==x||Y.ona==x)return gw(Y,'o‘g‘il','qiz');return gw(Y,'er','xotin')}
function bloodPath(D,bl){return bl.pa.map(id=>({id})).concat(bl.pb.slice(1).map(id=>({id})))}
function bfsPath(D,a,b){const prev=new Map([[a,null]]);let fr=[a];for(let d=0;d<14&&fr.length;d++){const nx=[];for(const x of fr){const P=get(D,x);const nb=[P.ota,P.ona].filter(Boolean).concat(childrenOf(D,x).map(c=>c.id)).concat(spousesOf(D,x).map(s=>s.id));
  for(const y of nb){if(!get(D,y)||prev.has(y))continue;prev.set(y,x);if(y==b){const out=[];let c=b;while(c!=null){out.unshift({id:c});c=prev.get(c)}return out}nx.push(y)}}fr=nx}return null}
function stepLabel(D,x,y){return poss(stepWord(D,x,y))}

/* ---------- daraxt joylashuvi ---------- */
function descTree(D,id,depth,coll,seen,g){const ref=seen.has(id);seen.add(id);const sp=spousesOf(D,id).map(s=>s.id);
 const unit=[id].concat(sp);sp.forEach(s=>seen.add(s));
 const kids=childrenOf(D,id);const node={id,unit,kids:[],g,ref,nk:kids.length,coll:!!coll[id]};
 if(!ref&&!coll[id]&&g<depth){const order=[];sp.forEach(s=>kids.forEach(k=>{if((k.ota==s||k.ona==s)&&!order.includes(k))order.push(k)}));kids.forEach(k=>{if(!order.includes(k))order.push(k)});
  node.kids=order.map(k=>descTree(D,k.id,depth,coll,seen,g+1))}
 return node}
function measure(n){const uw=n.unit.length*NW+(n.unit.length-1)*SG;n.uw=uw;n.kids.forEach(measure);n.kw=n.kids.length?n.kids.reduce((s,k)=>s+k.w,0)+HG*(n.kids.length-1):0;n.w=Math.max(uw,n.kw)}
function placeDesc(n,x0,y,out){const cx=x0+n.w/2;const ux=cx-n.uw/2;
 n.unit.forEach((pid,i)=>out.nodes.push({id:pid,x:ux+i*(NW+SG),y,sp:i>0,ref:n.ref&&i==0,nk:i==0?n.nk:0,coll:i==0&&n.coll,g:n.g}));
 for(let i=1;i<n.unit.length;i++){const x1=ux+i*(NW+SG)-SG,yy=y+NH/2;out.lines.push({d:`M${x1} ${yy}H${x1+SG}`,k:'m'})}
 if(!n.kids.length)return;let kx=cx-n.kw/2;const by=y+NH+(RH-NH)/2;
 n.kids.forEach(k=>{placeDesc(k,kx,y+RH,out);const kc=kx+k.w/2;const kp=get(out.D,k.id);let sx=ux+NW/2;
  const si=n.unit.findIndex((u,i)=>i>0&&kp&&(kp.ota==u||kp.ona==u));if(si>0)sx=ux+si*(NW+SG)-SG/2;
  const k0=kc-k.uw/2+NW/2;out.lines.push({d:`M${sx} ${si>0?y+NH/2:y+NH}V${by}H${k0}V${y+RH}`,k:'c'});kx+=k.w+HG})}
function ancTree(D,id,depth,g,seen){const P=get(D,id);const ref=seen.has(id);seen.add(id);const n={id,g,kids:[],ref};if(!ref&&g<depth&&P){[P.ota,P.ona].forEach(q=>{if(q&&get(D,q))n.kids.push(ancTree(D,q,depth,g+1,seen))})}return n}
function measureA(n){n.kids.forEach(measureA);n.kw=n.kids.length?n.kids.reduce((s,k)=>s+k.w,0)+HG*(n.kids.length-1):0;n.w=Math.max(NW,n.kw)}
function placeAnc(n,x0,y,out,skipSelf){const cx=x0+n.w/2;if(!skipSelf)out.nodes.push({id:n.id,x:cx-NW/2,y,ref:n.ref,g:-n.g,anc:true});
 if(!n.kids.length)return;let kx=cx-n.kw/2;const ty=y-RH,midY=y-(RH-NH)/2;const xs=[];
 n.kids.forEach(k=>{placeAnc(k,kx,ty,out,false);xs.push(kx+k.w/2);kx+=k.w+HG});
 out.lines.push({d:`M${cx} ${y}V${midY}`,k:'c'});
 if(xs.length==2){out.lines.push({d:`M${xs[0]} ${ty+NH}V${midY}H${xs[1]}V${ty+NH}`,k:'c'});out.lines.push({d:`M${xs[0]+NW/2} ${ty+NH/2}H${xs[1]-NW/2}`,k:'m'})}
 else out.lines.push({d:`M${xs[0]} ${ty+NH}V${midY}H${cx}`,k:'c'})}
function rootOf(D,id){let c=id,guard=0;while(guard++<40){const P=get(D,c);if(!P)break;const nx=P.ota&&get(D,P.ota)?P.ota:P.ona&&get(D,P.ona)?P.ona:null;if(!nx)break;c=nx}return c}
function layout(D,focus,mode,depth,coll){const out={nodes:[],lines:[],D};coll=coll||{};depth=depth||4;if(!get(D,focus))return finishL(out);
 if(mode=='ajdod'||mode=='ikki'){const a=ancTree(D,focus,depth,0,new Set());measureA(a);
  if(mode=='ajdod'){placeAnc(a,0,0,out,false)}
  else{const d=descTree(D,focus,depth,coll,new Set(),0);measure(d);const W=Math.max(a.w,d.w);placeDesc(d,(W-d.w)/2,0,out);const fx=out.nodes[0].x+NW/2;placeAnc(a,fx-a.w/2,0,out,true)}}
 else{const r=mode=='butun'?rootOf(D,focus):focus;const d=descTree(D,r,mode=='butun'?Math.max(depth,12):depth,coll,new Set(),0);measure(d);placeDesc(d,0,0,out)}
 return finishL(out)}
function finishL(out){delete out.D;let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;out.nodes.forEach(n=>{x0=Math.min(x0,n.x);y0=Math.min(y0,n.y);x1=Math.max(x1,n.x+NW);y1=Math.max(y1,n.y+NH)});
 if(!out.nodes.length){x0=y0=0;x1=NW;y1=NH}out.box={x:x0,y:y0,w:x1-x0,h:y1-y0};return out}
function overlaps(L){const rows={};for(const n of L.nodes)(rows[n.y]=rows[n.y]||[]).push(n);let bad=0;for(const k in rows){const r=rows[k].sort((a,b)=>a.x-b.x);for(let i=1;i<r.length;i++)if(r[i].x<r[i-1].x+NW-0.01)bad++}return bad}
function genDepth(D){const memo=new Map();const dep=id=>{if(memo.has(id))return memo.get(id);memo.set(id,0);const ps=parentsOf(D,id);const v=ps.length?1+Math.max(...ps.map(dep)):0;memo.set(id,v);return v};
 /* turmush o‘rtog‘i orqali avlodni tenglash */
 let mx=0;D.p.forEach(p=>{mx=Math.max(mx,dep(p.id))});return{dep,max:mx}}

/* ---------- holat ---------- */
let st=null,el=null,visible=false,keyOn=false,view={k:1,tx:0,ty:0},lastL=null,ptrs=new Map(),panned=false,pinch=null,needFit=true;
const DEF_UI={tab:'daraxt',focus:'aziz',sel:'aziz',mode:'ikki',depth:3,coll:{},q:'',fj:'',fh:'',sort:'ism',ra:'aziz',rb:'ulugbek',names:'full',showYears:true};
function load(){let s=S.get(KEY,null);if(!s||typeof s!='object'||!Array.isArray(s.p)){const sm=sample();s={v:1,p:sm.p,m:sm.m,me:'aziz',sample:true}}
 s.m=Array.isArray(s.m)?s.m:[];s.p=s.p.filter(x=>x&&x.id);s.ui=Object.assign({},DEF_UI,s.ui||{});if(!TABS.some(t=>t[0]==s.ui.tab))s.ui.tab='daraxt';if(!MODES.some(m=>m[0]==s.ui.mode))s.ui.mode='ikki';
 s.ui.coll=s.ui.coll&&typeof s.ui.coll=='object'?s.ui.coll:{};const ok=id=>s.p.some(x=>x.id==id);const f=s.p[0]?s.p[0].id:null;
 ['focus','sel','ra','rb'].forEach(k=>{if(!ok(s.ui[k]))s.ui[k]=f});if(!ok(s.me))s.me=f;return s}
const save=()=>{if(!st)return;const o=Object.assign({},st);delete o._ix;delete o._ixn;delete o._ixv;delete o._v;S.set(KEY,o)};
const P=id=>get(st,id);
const nm=p=>p?(p.ism+(p.fam?' '+p.fam:'')):'—';
const shortNm=(p,max)=>{const s=st.ui.names=='ism'?p.ism:nm(p);return s.length>max?s.slice(0,max-1)+'…':s};

/* ---------- CSS ---------- */
const CSS=`<style>
#shajara .sj-tabs{margin-bottom:14px}
#shajara .sj-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px}
#shajara .sj-bar select{width:auto;flex:1 1 150px;min-height:40px;padding:6px 10px}
#shajara .sj-view{position:relative;height:clamp(360px,62vh,720px);border:1px solid var(--line);border-radius:14px;background:var(--soft);overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab}
#shajara .sj-view.drag{cursor:grabbing}
#shajara .sj-svg{width:100%;height:100%;display:block}
#shajara .sj-ln{fill:none;stroke:color-mix(in srgb,var(--ink) 35%,transparent);stroke-width:1.6}
#shajara .sj-ln.m{stroke:var(--acc);stroke-width:2.4;stroke-dasharray:4 3}
#shajara .sj-n{cursor:pointer}
#shajara .sj-n rect.bx{fill:var(--card);stroke:var(--line);stroke-width:1.4}
#shajara .sj-n .st{fill:var(--info)}#shajara .sj-n.a .st{fill:#d63384}
#shajara .sj-n.dead rect.bx{fill:color-mix(in srgb,var(--soft2) 70%,var(--card));stroke-dasharray:5 3}
#shajara .sj-n.sp rect.bx{stroke:color-mix(in srgb,var(--acc) 40%,var(--line))}
#shajara .sj-n.ref{opacity:.6}
#shajara .sj-n.foc rect.bx{stroke:var(--acc);stroke-width:3}
#shajara .sj-n.sel rect.bx{fill:var(--accs)}
#shajara .sj-n.me .me{display:block}
#shajara .sj-n .me{display:none;fill:var(--acc)}
#shajara .sj-n:hover rect.bx,#shajara .sj-n:focus-visible rect.bx{stroke:var(--acc)}
#shajara .sj-n:focus{outline:none}
#shajara .sj-n text{fill:var(--ink);font-family:Geist,system-ui,sans-serif}
#shajara .sj-n .t1{font-size:13.5px;font-weight:600}
#shajara .sj-n .t2{font-size:11.5px;fill:var(--mut)}
#shajara .sj-cb circle{fill:var(--card);stroke:var(--mut);stroke-width:1.3}
#shajara .sj-cb text{font-size:13px;font-weight:700;fill:var(--ink);text-anchor:middle}
#shajara .sj-cb:hover circle{stroke:var(--acc)}
#shajara .sj-zoom{position:absolute;right:8px;top:8px;display:flex;flex-direction:column;gap:6px}
#shajara .sj-zoom button{width:40px;min-height:40px;padding:0;background:var(--card);color:var(--ink);border:1px solid var(--line);font-size:18px}
#shajara .sj-zoom button:hover{background:var(--soft2)}
#shajara .sj-leg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px;color:var(--mut);margin:8px 0 0}
#shajara .sj-leg i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:5px;vertical-align:-1px}
#shajara .sj-pc{display:grid;grid-template-columns:auto minmax(0,1fr);gap:14px;align-items:start}
#shajara .sj-av{width:56px;height:56px;border-radius:16px;display:grid;place-items:center;font-size:22px;font-weight:700;color:#fff;background:var(--info)}
#shajara .sj-av.a{background:#d63384}#shajara .sj-av.dead{filter:grayscale(.7)}
#shajara .sj-pc h3{margin:0;font-size:20px}
#shajara .sj-meta{display:flex;flex-wrap:wrap;gap:4px 14px;color:var(--mut);font-size:14px;margin-top:4px}
#shajara .sj-fam{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;margin-top:12px}
#shajara .sj-fam h4{margin:0 0 6px;font-size:13px;text-transform:uppercase;letter-spacing:.05em;color:var(--mut)}
#shajara .sj-pl{display:flex;flex-direction:column;gap:4px}
#shajara .sj-pb{display:flex;align-items:center;gap:8px;width:100%;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:10px;min-height:42px;padding:6px 10px;font-weight:500;text-align:left;white-space:normal}
#shajara .sj-pb:hover{background:var(--soft2)}
#shajara .sj-pb .dotc{background:var(--info)}#shajara .sj-pb.a .dotc{background:#d63384}
#shajara .sj-pb small{color:var(--mut);margin-left:auto;font-weight:400;white-space:nowrap}
#shajara .sj-row{display:flex;gap:6px;align-items:center}
#shajara .sj-row .sj-pb{flex:1}
#shajara .sj-li{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:center;padding:8px 4px;border-bottom:1px solid var(--line);cursor:pointer;border-radius:8px}
#shajara .sj-li:hover{background:var(--soft)}
#shajara .sj-li b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#shajara .sj-li .muted{font-size:13px}
#shajara .sj-rel{font-size:13px;color:var(--acc2);font-weight:600;text-align:right;max-width:150px}
#shajara .sj-big{font-size:clamp(26px,5vw,40px);font-weight:700;letter-spacing:-.02em;line-height:1.1;color:var(--acc2);overflow-wrap:anywhere}
#shajara .sj-path{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:10px}
#shajara .sj-path .chip{cursor:default}
#shajara .sj-path .ar{color:var(--mut);font-size:13px}
#shajara .sj-out{white-space:pre-wrap;font:13px/1.5 'Geist Mono',ui-monospace,monospace;background:var(--soft);border-radius:12px;padding:12px;max-height:420px;overflow:auto}
#shajara .sj-note{background:var(--accs);border-radius:12px;padding:10px 14px;font-size:14px;display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between;margin-bottom:12px}
#shajara .sj-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
#shajara .sj-form .w2{grid-column:1/-1}
@media(max-width:560px){#shajara .sj-form{grid-template-columns:minmax(0,1fr)}#shajara .sj-rel{max-width:110px}}
@media print{body.sj-pr *{visibility:hidden!important}body.sj-pr #shajara .sj-out,body.sj-pr #shajara .sj-out *{visibility:visible!important}body.sj-pr #shajara .sj-out{position:absolute;left:0;top:0;max-height:none;overflow:visible;background:none}}
</style>`;
const FORM_CSS=`<style>.sj-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.sj-form .w2{grid-column:1/-1}@media(max-width:560px){.sj-form{grid-template-columns:minmax(0,1fr)}}</style>`;

/* ---------- chizish ---------- */
function render(){if(!el)return;el.innerHTML=CSS+`<div class="head"><div><h2>Oila shajarasi</h2><p class="sub">Ajdodlar va avlodlar daraxti, qarindoshlik nomlari (amaki, xola, quda, boja…), tug‘ilgan kunlar va statistika.</p></div></div>
 <div class="seg sj-tabs" role="tablist" id="sj-tabs" aria-label="Shajara bo‘limlari">${TABS.map(([k,l])=>`<button type="button" role="tab" data-a="tab" data-t="${k}" class="${st.ui.tab==k?'on':''}" aria-selected="${st.ui.tab==k}">${l}</button>`).join('')}</div>
 <div id="sj-body" role="tabpanel"></div>`;draw()}
function draw(){const B=$('sj-body');if(!B)return;({daraxt:drawTree,royxat:drawList,karta:drawCard,qarin:drawRel,stat:drawStats,eksport:drawExport})[st.ui.tab](B)}
function setTab(t){if(!TABS.some(x=>x[0]==t))return;st.ui.tab=t;$$('#sj-tabs button',el).forEach(b=>{const on=b.dataset.t==t;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});if(t=='daraxt')needFit=true;draw();save()}
function sampleNote(){return st.sample?`<div class="sj-note"><span>Bu <b>namunaviy, to‘qima oila</b> — ismlar va sanalar o‘ylab topilgan. O‘z shajarangizni boshlash uchun namunani tozalang.</span><button class="sm" data-a="clearSample">Bo‘sh shajara boshlash</button></div>`:''}
function personOpts(sel,filter,empty){return(empty!=null?`<option value="">${esc(empty)}</option>`:'')+st.p.filter(filter||(()=>true)).slice().sort((a,b)=>nm(a).localeCompare(nm(b))).map(p=>`<option value="${esc(p.id)}" ${p.id==sel?'selected':''}>${esc(nm(p))}${yr(p.tug)!=null?' ('+yr(p.tug)+')':''}</option>`).join('')}

function drawTree(B){if(!st.p.length){B.innerHTML=sampleNote()+emptyState();return}
 const u=st.ui;B.innerHTML=sampleNote()+`<div class="sj-bar">
  <label class="sr" style="display:contents"><select id="sj-foc" data-c="focus" aria-label="Markazdagi shaxs">${personOpts(u.focus)}</select></label>
  <div class="seg" role="group" aria-label="Daraxt turi">${MODES.map(([k,l])=>`<button type="button" data-a="mode" data-v="${k}" class="${u.mode==k?'on':''}" aria-pressed="${u.mode==k}">${l}</button>`).join('')}</div>
  <select data-c="depth" aria-label="Avlodlar chuqurligi" style="flex:0 1 150px">${[1,2,3,4,5,6,8].map(d=>`<option value="${d}" ${u.depth==d?'selected':''}>${d} avlodgacha</option>`).join('')}</select>
 </div>
 <div class="sj-view" id="sj-view" tabindex="0" aria-label="Shajara daraxti: sudrab suring, g‘ildirak yoki ikki barmoq bilan kattalashtiring. Strelkalar bilan qarindoshlar bo‘ylab yuring."><svg class="sj-svg" id="sj-svg" role="img" aria-label="Oila daraxti"></svg>
  <div class="sj-zoom"><button type="button" data-a="zin" aria-label="Kattalashtirish" title="Kattalashtirish (+)">+</button><button type="button" data-a="zout" aria-label="Kichraytirish" title="Kichraytirish (−)">−</button><button type="button" data-a="fit" aria-label="Ekranga moslash" title="Moslash (0)" style="font-size:13px">⤢</button><button type="button" data-a="center" aria-label="Tanlangan shaxsga qaytish" title="Markazga (C)" style="font-size:14px">◎</button></div></div>
 <div class="sj-leg"><span><i style="background:var(--info)"></i>erkak</span><span><i style="background:#d63384"></i>ayol</span><span><i style="border:1.5px dashed var(--mut)"></i>vafot etgan</span><span><i style="background:var(--acc)"></i>nikoh</span><span>Bosish — tanlash · ikki marta — markazga · ⊖ — shoxni yig‘ish</span></div>
 <div class="row tight" style="margin-top:10px"><button class="ghost sm" data-a="expandAll">Barcha shoxlarni ochish</button><button class="ghost sm" data-a="names">${u.names=='ism'?'To‘liq ism':'Faqat ism'}</button><button class="ghost sm" data-a="add">+ Yangi kishi</button></div>
 <div id="sj-mini" style="margin-top:14px"></div>`;
 paintTree();drawMini()}
function paintTree(){const svg=$('sj-svg');if(!svg)return;const u=st.ui;const L=layout(st,u.focus,u.mode,u.depth,u.coll);lastL=L;
 let h=`<g id="sj-vp">`;h+=L.lines.map(l=>`<path class="sj-ln ${l.k=='m'?'m':''}" d="${l.d}"/>`).join('');
 h+=L.nodes.map(n=>{const p=P(n.id);if(!p)return'';const a=ageOf(p);const sub=(st.ui.showYears?yrs(p):'')+(a!=null?(yrs(p)?' · ':'')+a+(p.tirik?' yosh':' yil umr'):'');
  const cls=['sj-n',p.jins=='a'?'a':'e',p.tirik?'':'dead',n.sp?'sp':'',n.ref?'ref':'',p.id==u.focus?'foc':'',p.id==u.sel?'sel':'',p.id==st.me?'me':''].join(' ');
  let cb='';if(n.nk&&!n.ref&&u.mode!='ajdod'){cb=`<g class="sj-cb" data-a="coll" data-id="${esc(p.id)}" transform="translate(${NW/2} ${NH+2})" role="button" aria-label="${n.coll?'Shoxni ochish':'Shoxni yig‘ish'}"><circle r="9"/><text y="4.5">${n.coll?'+':'−'}</text>${n.coll?`<text x="22" y="4.5" style="font-size:11px;fill:var(--mut)">${n.nk}</text>`:''}</g>`}
  return`<g class="${cls}" data-a="node" data-id="${esc(p.id)}" transform="translate(${n.x} ${n.y})" tabindex="-1" role="button" aria-label="${esc(nm(p)+(yrs(p)?', '+yrs(p):''))}"><rect class="bx" width="${NW}" height="${NH}" rx="10"/><rect class="st" width="5" height="${NH-16}" x="0" y="8" rx="2"/><circle class="me" cx="${NW-10}" cy="10" r="4"/><text class="t1" x="13" y="24">${esc(shortNm(p,18))}</text><text class="t2" x="13" y="43">${esc(sub.length>24?sub.slice(0,23)+'…':sub)||'&#8203;'}</text>${n.ref?`<text class="t2" x="${NW-16}" y="43">↗</text>`:''}${cb}</g>`}).join('');
 h+='</g>';svg.innerHTML=h;if(needFit){fit(true);needFit=false}else applyView()}
function viewSize(){const v=$('sj-view');const w=(v&&v.clientWidth)||600,h=(v&&v.clientHeight)||420;return{w,h}}
function applyView(){const g=$('sj-vp');if(g&&g.setAttribute)g.setAttribute('transform',`translate(${view.tx.toFixed(1)} ${view.ty.toFixed(1)}) scale(${view.k.toFixed(4)})`)}
function fit(onFocus){if(!lastL)return;const{w,h}=viewSize();const b=lastL.box;const k=Math.max(.2,Math.min(1.25,(w-30)/b.w,(h-30)/b.h));view.k=k;
 if(onFocus&&k<.55){view.k=.75;const f=lastL.nodes.find(n=>n.id==st.ui.focus);if(f){view.tx=w/2-(f.x+NW/2)*view.k;view.ty=h/2-(f.y+NH/2)*view.k;applyView();return}}
 view.tx=(w-b.w*k)/2-b.x*k;view.ty=(h-b.h*k)/2-b.y*k;applyView()}
function centerOn(id){if(!lastL)return;const f=lastL.nodes.find(n=>n.id==id);if(!f)return;const{w,h}=viewSize();view.tx=w/2-(f.x+NW/2)*view.k;view.ty=h/2-(f.y+NH/2)*view.k;applyView()}
function zoomAt(f,cx,cy){const{w,h}=viewSize();if(cx==null){cx=w/2;cy=h/2}const k2=Math.max(.15,Math.min(3,view.k*f));view.tx=cx-(cx-view.tx)*(k2/view.k);view.ty=cy-(cy-view.ty)*(k2/view.k);view.k=k2;applyView()}
function drawMini(){const M=$('sj-mini');if(!M)return;const p=P(st.ui.sel);if(!p){M.innerHTML='';return}M.innerHTML=`<div class="box">${cardHead(p)}<div class="row tight" style="margin-top:10px"><button class="sm" data-a="open" data-id="${esc(p.id)}">To‘liq ma’lumot</button><button class="ghost sm" data-a="focus" data-id="${esc(p.id)}">Markazga qo‘yish</button><button class="ghost sm" data-a="edit" data-id="${esc(p.id)}">Tahrirlash</button><button class="ghost sm" data-a="relto" data-id="${esc(p.id)}">Men uchun kim?</button></div></div>`}
function emptyState(){return`<div class="empty"><p style="margin-top:0">Shajara hali bo‘sh. O‘zingizdan boshlang — keyin ota-ona, turmush o‘rtog‘i va farzandlarni qo‘shasiz.</p><button data-a="add">+ Birinchi kishini qo‘shish</button></div>`}
function cardHead(p){const a=ageOf(p);const me=st.me&&p.id!=st.me?relation(st,st.me,p.id):null;
 return`<div class="sj-pc"><div class="sj-av ${p.jins=='a'?'a':''} ${p.tirik?'':'dead'}" aria-hidden="true">${esc((p.ism||'?')[0].toUpperCase())}</div><div><h3>${esc(nm(p))}${p.id==st.me?' <span class="tag acc">men</span>':''}</h3>
  <div class="sj-meta">${p.otch?`<span>${esc(p.otch)}</span>`:''}<span>${p.jins=='a'?'Ayol':'Erkak'}</span>${p.tug?`<span>Tug‘ilgan: ${esc(fmtD(p.tug))}</span>`:''}${!p.tirik?`<span>Vafot: ${esc(fmtD(p.vaf)||'sanasi noma’lum')}</span>`:''}${a!=null?`<span>${a} ${p.tirik?'yosh':'yil umr ko‘rgan'}</span>`:''}${p.joy?`<span>${esc(p.joy)}</span>`:''}${p.kasb?`<span>${esc(p.kasb)}</span>`:''}</div>
  ${me&&me.kind!='yoq'?`<div style="margin-top:6px"><span class="tag acc">${esc(cap1(me.term))}</span> <span class="muted small">— ${esc(nm(P(st.me)))} uchun</span></div>`:''}${p.izoh?`<p class="small" style="margin:8px 0 0">${esc(p.izoh)}</p>`:''}</div></div>`}
const cap1=s=>s?s[0].toUpperCase()+s.slice(1):s;
function pbtn(p,extra){return`<button type="button" class="sj-pb ${p.jins=='a'?'a':''}" data-a="open" data-id="${esc(p.id)}"><i class="dotc"></i><span>${esc(nm(p))}</span><small>${esc(extra!=null?extra:yrs(p))}</small></button>`}
function drawCard(B){const p=P(st.ui.sel);if(!p){B.innerHTML=sampleNote()+emptyState();return}
 const par=[['Ota',P(p.ota),'ota'],['Ona',P(p.ona),'ona']];const sp=spousesOf(st,p.id);const kids=childrenOf(st,p.id);const sib=siblingsOf(st,p.id);
 const gp=[];[p.ota,p.ona].forEach(x=>{const X=P(x);if(X)[X.ota,X.ona].forEach(y=>{const Y=P(y);if(Y)gp.push(Y)})});
 const gk=[];kids.forEach(k=>childrenOf(st,k.id).forEach(c=>gk.push(c)));
 B.innerHTML=sampleNote()+`<div class="sj-bar"><select data-c="sel" aria-label="Shaxsni tanlash">${personOpts(p.id)}</select><button class="ghost sm" data-a="prevP" aria-label="Oldingi shaxs">‹</button><button class="ghost sm" data-a="nextP" aria-label="Keyingi shaxs">›</button></div>
 <div class="box">${cardHead(p)}
 <div class="row tight" style="margin-top:12px"><button class="sm" data-a="edit" data-id="${esc(p.id)}">Tahrirlash</button><button class="ghost sm" data-a="focus" data-id="${esc(p.id)}">Daraxtda ko‘rsatish</button><button class="ghost sm" data-a="relto" data-id="${esc(p.id)}">Qarindoshlikni aniqlash</button>${p.id!=st.me?`<button class="ghost sm" data-a="setme" data-id="${esc(p.id)}">Bu men</button>`:''}<button class="danger sm" data-a="del" data-id="${esc(p.id)}">O‘chirish</button></div></div>
 <div class="sj-fam">
  <div class="box"><h4>Ota-ona</h4><div class="sj-pl">${par.map(([l,x,k])=>x?`<div class="sj-row">${pbtn(x,l)}<button class="x" data-a="unlink" data-k="${k}" data-id="${esc(p.id)}" aria-label="${l} bog‘lanishini olib tashlash" title="Bog‘lanishni olib tashlash">×</button></div>`:`<button class="ghost sm" data-a="addRel" data-r="${k}" data-id="${esc(p.id)}">+ ${l} qo‘shish</button>`).join('')}</div></div>
  <div class="box"><h4>Turmush o‘rtog‘i</h4><div class="sj-pl">${sp.map(s=>`<div class="sj-row">${pbtn(P(s.id),(s.m.y1||s.m.y2)?((s.m.y1||'?')+(s.m.y2?'–'+s.m.y2:'')+(s.m.y2?'':' dan')):gw(P(s.id),'eri','xotini'))}<button class="x" data-a="marEdit" data-m="${esc(s.m.id)}" aria-label="Nikoh yillarini tahrirlash" title="Nikoh yillari" style="font-size:15px">✎</button><button class="x" data-a="marDel" data-m="${esc(s.m.id)}" aria-label="Nikohni olib tashlash" title="Nikohni olib tashlash">×</button></div>`).join('')}<button class="ghost sm" data-a="addRel" data-r="sp" data-id="${esc(p.id)}">+ Turmush o‘rtog‘i</button></div></div>
  <div class="box"><h4>Farzandlar · ${kids.length}</h4><div class="sj-pl">${kids.map(k=>pbtn(k)).join('')||'<span class="muted small">Hozircha yo‘q</span>'}<button class="ghost sm" data-a="addRel" data-r="ch" data-id="${esc(p.id)}">+ Farzand qo‘shish</button></div></div>
  <div class="box"><h4>Aka-uka, opa-singillar · ${sib.length}</h4><div class="sj-pl">${sib.map(s=>pbtn(s.p,(bloodWords(st,p.id,s.p.id)||[''])[0])).join('')||'<span class="muted small">Ma’lum emas</span>'}${p.ota||p.ona?`<button class="ghost sm" data-a="addRel" data-r="sib" data-id="${esc(p.id)}">+ Aka-uka yoki opa-singil</button>`:''}</div></div>
  ${gp.length?`<div class="box"><h4>Bobo va buvilar</h4><div class="sj-pl">${gp.map(g=>pbtn(g)).join('')}</div></div>`:''}
  ${gk.length?`<div class="box"><h4>Nevaralar · ${gk.length}</h4><div class="sj-pl">${gk.map(g=>pbtn(g)).join('')}</div></div>`:''}
 </div>`}
function drawList(B){const u=st.ui;const me=st.me;const q=(u.q||'').toLowerCase().trim();const G=genDepth(st);
 let L=st.p.filter(p=>(!u.fj||p.jins==u.fj)&&(!u.fh||(u.fh=='t'?p.tirik:!p.tirik))&&(!q||[p.ism,p.fam,p.otch,p.joy,p.kasb,p.izoh,p.tug].join(' ').toLowerCase().includes(q)));
 const so={ism:(a,b)=>nm(a).localeCompare(nm(b)),tug:(a,b)=>(yr(a.tug)||9999)-(yr(b.tug)||9999)||cmpAge(a,b),gen:(a,b)=>G.dep(b.id)-G.dep(a.id)||nm(a).localeCompare(nm(b)),yosh:(a,b)=>(ageOf(b)||-1)-(ageOf(a)||-1)}[u.sort]||((a,b)=>0);L.sort(so);
 B.innerHTML=sampleNote()+`<div class="sj-bar"><input id="sj-q" data-c="q" value="${esc(u.q)}" placeholder="Ism, familiya, joy, kasb…" aria-label="Qidirish" style="flex:2 1 200px;min-height:40px">
  <select data-c="fj" aria-label="Jinsi">${[['','Hammasi'],['e','Erkaklar'],['a','Ayollar']].map(([v,t])=>`<option value="${v}" ${u.fj==v?'selected':''}>${t}</option>`).join('')}</select>
  <select data-c="fh" aria-label="Holati">${[['','Tirik va marhum'],['t','Tiriklar'],['v','Marhumlar']].map(([v,t])=>`<option value="${v}" ${u.fh==v?'selected':''}>${t}</option>`).join('')}</select>
  <select data-c="sort" aria-label="Tartib">${[['ism','Ism bo‘yicha'],['tug','Tug‘ilgan yili'],['gen','Avlod (kattalar avval)'],['yosh','Yoshi']].map(([v,t])=>`<option value="${v}" ${u.sort==v?'selected':''}>${t}</option>`).join('')}</select>
  <button class="sm" data-a="add">+ Yangi kishi</button></div>
 <p class="muted small" style="margin:0 0 6px">${L.length} / ${st.p.length} kishi${me?` · qarindoshlik <b>${esc(nm(P(me)))}</b> uchun ko‘rsatilgan`:''}</p>
 <div id="sj-ll">${L.length?L.map(p=>{const r=me&&p.id!=me?relation(st,me,p.id):null;const a=ageOf(p);return`<div class="sj-li" data-a="open" data-id="${esc(p.id)}" role="button" tabindex="0"><span class="sj-av ${p.jins=='a'?'a':''} ${p.tirik?'':'dead'}" style="width:36px;height:36px;border-radius:11px;font-size:15px" aria-hidden="true">${esc((p.ism||'?')[0].toUpperCase())}</span><span style="min-width:0"><b>${esc(nm(p))}</b><span class="muted">${esc([yrs(p),a!=null?a+(p.tirik?' yosh':' yil umr'):'',p.joy,p.kasb].filter(Boolean).join(' · ')||'ma’lumot kiritilmagan')}</span></span><span class="sj-rel">${p.id==me?'men':r&&r.kind!='yoq'?esc(r.term):''}</span></div>`}).join(''):'<div class="empty">Hech kim topilmadi</div>'}</div>`}
function drawRel(B){const u=st.ui;const A=P(u.ra),Bp=P(u.rb);
 let res='';if(A&&Bp){const r=relation(st,A.id,Bp.id),r2=relation(st,Bp.id,A.id);
  const sent=(x,y,rr)=>rr.kind=='yoq'?`${esc(nm(y))} va ${esc(nm(x))} — shajarada bog‘lanmagan`:rr.kind=='o‘zi'?'Bir xil shaxs tanlangan':`<b>${esc(nm(y))}</b> — ${esc(nm(x))}ning <b>${esc(chainT(rr.words))}</b>`;
  const path=r.path.length>1?`<div class="sj-path" aria-label="Bog‘lanish yo‘li">${r.path.map((s,i)=>{const X=P(s.id);if(!X)return'';const lbl=i?esc(stepLabel(st,r.path[i-1].id,s.id)):'';return(i?`<span class="ar">→ ${lbl}</span>`:'')+`<span class="chip">${esc(nm(X))}</span>`}).join('')}</div>`:'';
  res=`<div class="box" style="margin-top:12px"><div class="muted small">${esc(nm(Bp))} — ${esc(nm(A))} uchun</div><div class="sj-big">${esc(cap1(r.term))}</div><p style="margin:8px 0 0">${sent(A,Bp,r)}.</p>${r.note?`<p class="muted small" style="margin:4px 0 0">${esc(r.note)}</p>`:''}
   ${path}<div class="grid" style="margin-top:12px"><div class="stat"><small>Teskari tomondan</small><b style="font-size:19px">${esc(cap1(r2.term))}</b><small>${r2.kind=='yoq'?'—':esc(nm(A))+' — '+esc(nm(Bp))+'ning '+esc(chainT(r2.words))}</small></div><div class="stat"><small>Bog‘lanish turi</small><b style="font-size:19px">${{qon:'Qon qarindoshi',nikoh:'Nikoh orqali',quda:'Qudachilik',uzoq:'Uzoq qarindosh',yoq:'Bog‘lanmagan','o‘zi':'—'}[r.kind]}</b><small>${r.deg!=null?'Yo‘l uzunligi: '+r.deg+' qadam':''}</small></div>${r.kind=='qon'?`<div class="stat"><small>Umumiy ajdod</small><b style="font-size:19px">${esc(nm(P(blood(st,A.id,Bp.id).lca)))}</b><small>eng yaqin umumiy ajdod</small></div>`:''}</div></div>`}
 const me=P(st.me);let all='';if(me){const rows=st.p.filter(p=>p.id!=me.id).map(p=>({p,r:relation(st,me.id,p.id)})).filter(x=>x.r.kind!='yoq');const by={};rows.forEach(x=>{(by[x.r.term]=by[x.r.term]||[]).push(x.p)});
  all=`<h3>${esc(nm(me))} uchun barcha qarindoshlar</h3><div class="grid g3">${Object.entries(by).sort((a,b)=>b[1].length-a[1].length||a[0].localeCompare(b[0])).map(([t,ps])=>`<div class="box" style="padding:10px 12px"><b>${esc(cap1(t))}</b> <span class="muted small">${ps.length}</span><div class="small muted">${ps.map(p=>esc(nm(p))).join(', ')}</div></div>`).join('')}</div>`}
 B.innerHTML=sampleNote()+`<div class="grid g2"><label class="f">Kim uchun (A)<select data-c="ra">${personOpts(u.ra)}</select></label><label class="f">Kim (B)<select data-c="rb">${personOpts(u.rb)}</select></label></div>
 <div class="row tight" style="margin-top:8px"><button class="ghost sm" data-a="swap">⇄ Almashtirish</button><button class="ghost sm" data-a="relme">A — men</button><button class="ghost sm" data-a="relrand">Tasodifiy juftlik</button></div>${res}${all}
 <details><summary>Qo‘llanadigan nomlar</summary><p class="small muted">Ota, ona, bobo, buvi, katta bobo · o‘g‘il, qiz, nevara, chevara, evara · aka, uka, opa, singil (yoshi ma’lum bo‘lsa) · amaki, amma (ota tomoni), tog‘a, xola (ona tomoni) · amakivachcha, ammavachcha, tog‘avachcha, xolavachcha · jiyan · er, xotin · qaynota, qaynona, qaynag‘a, qayni, qaynopa, qaynsingil · kelin, kuyov, yanga, pochcha · quda, qudag‘ay · boja, ovsin · o‘gay ota, o‘gay ona. Murakkabroq bog‘lanishlar “otasining amakivachchasi” kabi zanjir bilan tushuntiriladi.</p></details>`}
function stats(D,now){now=now||new Date();const ps=D.p;const G=genDepth(D);const alive=ps.filter(p=>p.tirik),dead=ps.filter(p=>!p.tirik);
 const life=dead.map(p=>ageOf(p,now)).filter(a=>a!=null);const avgLife=life.length?life.reduce((s,a)=>s+a,0)/life.length:null;
 const ages=alive.map(p=>({p,a:ageOf(p,now)})).filter(x=>x.a!=null).sort((x,y)=>y.a-x.a);
 const up=[];const t0=new Date(now.getFullYear(),now.getMonth(),now.getDate());alive.forEach(p=>{if(!full(p.tug))return;const b=pd(p.tug);let nx=new Date(t0.getFullYear(),b.getMonth(),b.getDate());if(b.getMonth()==1&&b.getDate()==29&&nx.getMonth()!=1)nx=new Date(t0.getFullYear(),2,1);if(nx<t0)nx=new Date(t0.getFullYear()+1,b.getMonth(),b.getDate());const d=dayDiff(t0,nx);up.push({p,d,age:nx.getFullYear()-b.getFullYear(),dt:nx})});up.sort((a,b)=>a.d-b.d);
 const dec={};ps.forEach(p=>{const y=yr(p.tug);if(y!=null){const k=Math.floor(y/10)*10;dec[k]=(dec[k]||0)+1}});
 const cnt=f=>{const o={};ps.forEach(p=>{const v=(f(p)||'').trim();if(v)o[v]=(o[v]||0)+1});return Object.entries(o).sort((a,b)=>b[1]-a[1])};
 const kids=ps.map(p=>({p,n:childrenOf(D,p.id).length})).filter(x=>x.n).sort((a,b)=>b.n-a.n);
 const longest=dead.map(p=>({p,a:ageOf(p,now)})).filter(x=>x.a!=null).sort((x,y)=>y.a-x.a)[0]||null;
 return{n:ps.length,m:ps.filter(p=>p.jins!='a').length,f:ps.filter(p=>p.jins=='a').length,alive:alive.length,dead:dead.length,gens:ps.length?G.max+1:0,avgLife,lifeN:life.length,oldest:ages[0]||null,up,dec,names:cnt(p=>p.ism),places:cnt(p=>p.joy),jobs:cnt(p=>p.kasb),kids,marr:D.m.length,longest}}
function drawStats(B){const s=stats(st);const bars=(arr,lim)=>{const mx=Math.max(1,...arr.map(x=>x[1]));return`<div class="bars">${arr.slice(0,lim||8).map(([k,v])=>`<div class="bar"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(k)}</span><div><i style="width:${(v/mx*100).toFixed(1)}%"></i></div><b>${v}</b></div>`).join('')||'<span class="muted small">Ma’lumot yo‘q</span>'}</div>`};
 const up=s.up.filter(x=>x.d<=90);
 B.innerHTML=sampleNote()+`<div class="grid"><div class="stat hi"><small>Jami kishilar</small><b>${s.n}</b><small>${s.m} erkak · ${s.f} ayol</small></div><div class="stat"><small>Avlodlar soni</small><b>${s.gens}</b><small>eng uzun ajdodlar zanjiri</small></div><div class="stat"><small>Tiriklar / marhumlar</small><b>${s.alive} / ${s.dead}</b><small>${s.marr} ta nikoh</small></div><div class="stat"><small>O‘rtacha umr</small><b>${s.avgLife!=null?num(s.avgLife,1)+' yil':'—'}</b><small>${s.lifeN?s.lifeN+' marhum bo‘yicha':'sanalar yetarli emas'}</small></div>
  <div class="stat"><small>Eng keksa tirik</small><b style="font-size:19px">${s.oldest?esc(nm(s.oldest.p)):'—'}</b><small>${s.oldest?s.oldest.a+' yosh':''}</small></div><div class="stat"><small>Eng uzoq umr</small><b style="font-size:19px">${s.longest?esc(nm(s.longest.p)):'—'}</b><small>${s.longest?s.longest.a+' yil':''}</small></div><div class="stat"><small>Eng ko‘p farzandli</small><b style="font-size:19px">${s.kids[0]?esc(nm(s.kids[0].p)):'—'}</b><small>${s.kids[0]?s.kids[0].n+' farzand':''}</small></div></div>
 <div class="grid g2" style="margin-top:14px"><div class="box"><h3 style="margin-top:0">Yaqinlashayotgan tug‘ilgan kunlar</h3>${up.length?`<ul class="list">${up.slice(0,12).map(x=>`<li><span class="dotc" style="background:${x.p.jins=='a'?'#d63384':'var(--info)'}"></span><span style="flex:1;min-width:0"><b>${esc(nm(x.p))}</b><br><span class="muted small">${esc(fdate(x.dt,true))} · ${x.age} yoshga to‘ladi</span></span><span class="tag ${x.d<=7?'acc':''}">${x.d==0?'bugun!':x.d==1?'ertaga':x.d+' kun'}</span></li>`).join('')}</ul>`:'<p class="muted small">Keyingi 90 kunda to‘liq sanasi kiritilgan tug‘ilgan kun yo‘q. Sanani “1985-03-12” ko‘rinishida kiriting.</p>'}</div>
  <div class="box"><h3 style="margin-top:0">O‘n yilliklar bo‘yicha tug‘ilganlar</h3>${bars(Object.entries(s.dec).sort((a,b)=>a[0]-b[0]).map(([k,v])=>[k+'-yillar',v]),12)}</div>
  <div class="box"><h3 style="margin-top:0">Ko‘p uchraydigan ismlar</h3>${bars(s.names,6)}</div>
  <div class="box"><h3 style="margin-top:0">Joylar</h3>${bars(s.places,6)}</div>
  <div class="box"><h3 style="margin-top:0">Kasblar</h3>${bars(s.jobs,8)}</div>
  <div class="box"><h3 style="margin-top:0">Farzandlar soni</h3>${bars(s.kids.map(x=>[nm(x.p),x.n]),8)}</div></div>`}
function outline(D){const lines=[];const seen=new Set();const line=(p,dep)=>{const sp=spousesOf(D,p.id).map(s=>{const S0=get(D,s.id);return nm(S0)+(yrs(S0)?' ('+yrs(S0)+')':'')+(s.m.y1?', nikoh '+s.m.y1:'')});
  lines.push('  '.repeat(dep)+(dep?'└ ':'')+nm(p)+(yrs(p)?' ('+yrs(p)+')':'')+(p.joy?' · '+p.joy:'')+(sp.length?'  ⚭ '+sp.join('; '):''))};
 const walk=(p,dep)=>{if(seen.has(p.id)){lines.push('  '.repeat(dep)+'└ '+nm(p)+' (yuqorida ko‘rsatilgan)');return}seen.add(p.id);spousesOf(D,p.id).forEach(s=>seen.add(s.id));line(p,dep);childrenOf(D,p.id).forEach(c=>walk(c,dep+1))};
 const roots=D.p.filter(p=>!parentsOf(D,p.id).length&&!spousesOf(D,p.id).some(s=>parentsOf(D,s.id).length)).sort((a,b)=>(yr(a.tug)||9999)-(yr(b.tug)||9999));
 lines.push('OILA SHAJARASI — '+D.p.length+' kishi, '+D.m.length+' nikoh','');
 roots.forEach(r=>{if(seen.has(r.id))return;walk(r,0);lines.push('')});
 D.p.forEach(p=>{if(!seen.has(p.id)){walk(p,0)}});return lines.join('\n').trim()}
function drawExport(B){B.innerHTML=sampleNote()+`<div class="grid g2"><div class="box stack"><h3 style="margin:0">Matnli shajara (chop etish uchun)</h3><p class="muted small" style="margin:0">Har bir urug‘ boshidan avlodlar zinapoyasi: ism, yillar, joy va turmush o‘rtoqlari.</p><div class="row tight"><button class="sm" data-a="copyOut">Nusxa olish</button><button class="ghost sm" data-a="print">Chop etish</button></div><div class="sj-out" id="sj-out">${esc(outline(st))}</div></div>
 <div class="box stack"><h3 style="margin:0">Zaxira (JSON)</h3><p class="muted small" style="margin:0">Butun shajarani matn ko‘rinishida nusxalang va boshqa qurilmada tiklang.</p><div class="row tight"><button class="sm" data-a="copyJson">JSON nusxa olish</button></div>
  <textarea id="sj-imp" placeholder='{"p":[…],"m":[…]}' aria-label="Import uchun JSON" style="min-height:120px"></textarea><div class="row tight"><button class="sm" data-a="imp" data-v="replace">Almashtirib tiklash</button><button class="ghost sm" data-a="imp" data-v="merge">Qo‘shib yuborish</button></div>
  <hr style="margin:8px 0"><div class="row tight"><button class="ghost sm" data-a="restoreSample">Namunaviy oilani qaytarish</button><button class="danger sm" data-a="wipe">Shajarani tozalash</button></div></div></div>`}

/* ---------- tahrirlash ---------- */
function formHtml(p,pre){p=p||{};pre=pre||{};const v=k=>esc(p[k]!=null?p[k]:(pre[k]||''));const j=p.jins||pre.jins||'e';const tirik=p.tirik!=null?p.tirik:true;
 const ota=p.ota!==undefined?p.ota:pre.ota,ona=p.ona!==undefined?p.ona:pre.ona;const notMe=x=>!p.id||x.id!=p.id;
 return FORM_CSS+`<div class="sj-form"><label class="f">Ism *<input id="sjf-ism" value="${v('ism')}" autocomplete="off"></label><label class="f">Familiya<input id="sjf-fam" value="${v('fam')}" autocomplete="off"></label>
 <label class="f">Otasining ismi<input id="sjf-otch" value="${v('otch')}" placeholder="masalan, Karim o‘g‘li" autocomplete="off"></label><label class="f">Jinsi<select id="sjf-jins"><option value="e" ${j=='e'?'selected':''}>Erkak</option><option value="a" ${j=='a'?'selected':''}>Ayol</option></select></label>
 <label class="f">Tug‘ilgan sana<input id="sjf-tug" value="${v('tug')}" placeholder="1985 yoki 1985-03-12" inputmode="numeric"></label><label class="f">Vafot sanasi<input id="sjf-vaf" value="${v('vaf')}" placeholder="bo‘sh — tirik" inputmode="numeric"></label>
 <label class="ck w2"><input type="checkbox" id="sjf-tirik" ${tirik?'checked':''}>Tirik</label>
 <label class="f">Yashash joyi<input id="sjf-joy" value="${v('joy')}" autocomplete="off"></label><label class="f">Kasbi<input id="sjf-kasb" value="${v('kasb')}" autocomplete="off"></label>
 <label class="f">Otasi<select id="sjf-ota">${personOpts(ota,x=>x.jins!='a'&&notMe(x),'— ko‘rsatilmagan —')}</select></label><label class="f">Onasi<select id="sjf-ona">${personOpts(ona,x=>x.jins=='a'&&notMe(x),'— ko‘rsatilmagan —')}</select></label>
 <label class="f w2">Izoh<textarea id="sjf-izoh" style="min-height:70px">${v('izoh')}</textarea></label><p class="muted tiny w2" style="margin:0">Sana: yil (1950), oy (1950-03) yoki to‘liq sana (1950-03-12 yoki 12.03.1950).</p></div>`}
function readForm(m){const g=id=>{const x=m.querySelector('#'+id);return x?x.value:''};const ck=m.querySelector('#sjf-tirik');
 return{ism:g('sjf-ism').trim(),fam:g('sjf-fam').trim(),otch:g('sjf-otch').trim(),jins:g('sjf-jins')=='a'?'a':'e',tug:g('sjf-tug').trim(),vaf:g('sjf-vaf').trim(),tirik:ck?!!ck.checked:true,joy:g('sjf-joy').trim(),kasb:g('sjf-kasb').trim(),ota:g('sjf-ota')||null,ona:g('sjf-ona')||null,izoh:g('sjf-izoh').trim()}}
function validate(f,selfId){if(!f.ism)return'Ismni kiriting';const t=normDate(f.tug),v=normDate(f.vaf);if(t===null)return'Tug‘ilgan sana noto‘g‘ri';if(v===null)return'Vafot sanasi noto‘g‘ri';
 if(t&&v&&yr(v)<yr(t))return'Vafot sanasi tug‘ilgan sanadan oldin bo‘lishi mumkin emas';if(t&&yr(t)>new Date().getFullYear())return'Tug‘ilgan yil kelajakda bo‘lishi mumkin emas';
 for(const k of['ota','ona']){const q=f[k];if(!q)continue;if(q==selfId)return'Kishi o‘ziga ota yoki ona bo‘la olmaydi';if(selfId&&isAncestor(st,selfId,q))return'Bu bog‘lanish halqa hosil qiladi (avlod ajdodga aylanib qoladi)';
  const Q=P(q);if(Q&&t&&yr(Q.tug)!=null&&yr(Q.tug)>=yr(t))return(k=='ota'?'Ota':'Ona')+' farzandidan keyin tug‘ilgan bo‘lib chiqmoqda'}
 return''}
async function editPerson(id,pre,after){const p=id?P(id):null;let draft=p?Object.assign({},p):Object.assign({jins:'e',tirik:true},pre||{});
 for(let guard=0;guard<6;guard++){const r=await modal(p?'Tahrirlash: '+nm(p):'Yangi kishi',formHtml(draft,pre),[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:readForm}],{enter:true});
  if(!r)return null;const err=validate(r,p&&p.id);draft=Object.assign({},draft,r);if(err){toast(err);continue}
  r.tug=normDate(r.tug);r.vaf=normDate(r.vaf);if(r.vaf)r.tirik=false;
  if(p){Object.assign(p,r);touch(st)}else{const np=Object.assign({id:uid()},r);st.p.push(np);touch(st);if(after)after(np);st.ui.sel=np.id;if(!st.me)st.me=np.id}
  st.sample=st.sample&&!!p;save();draw();toast(p?'Saqlandi':nm(P(st.ui.sel))+' qo‘shildi');return p?p.id:st.ui.sel}
 return null}
async function addRel(id,r){const p=P(id);if(!p)return;
 if(r=='ota'||r=='ona'){const want=r=='ota'?'e':'a';const ex=st.p.filter(x=>x.jins==want&&x.id!=id&&!isAncestor(st,id,x.id)&&!(p.tug&&yr(x.tug)!=null&&yr(x.tug)>=yr(p.tug)));
  const ch=ex.length?await modal((r=='ota'?'Ota':'Ona')+' qo‘shish',`<label class="f">Mavjud kishidan tanlang yoki yangisini yarating<select id="sj-pick"><option value="__new">+ Yangi kishi yaratish</option>${ex.sort((a,b)=>nm(a).localeCompare(nm(b))).map(x=>`<option value="${esc(x.id)}">${esc(nm(x))}${yr(x.tug)!=null?' ('+yr(x.tug)+')':''}</option>`).join('')}</select></label>`,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Davom etish',value:m=>m.querySelector('#sj-pick').value}],{enter:true}):'__new';
  if(!ch)return;if(ch!='__new'){p[r]=ch;touch(st);save();draw();toast('Bog‘landi');return}
  const otherSp=r=='ota'&&p.ona?P(p.ona):r=='ona'&&p.ota?P(p.ota):null;
  await editPerson(null,{jins:want,fam:r=='ota'?p.fam:''},np=>{p[r]=np.id;if(otherSp&&!st.m.some(m=>(m.a==np.id&&m.b==otherSp.id)||(m.b==np.id&&m.a==otherSp.id)))st.m.push({id:uid(),a:r=='ota'?np.id:otherSp.id,b:r=='ota'?otherSp.id:np.id,y1:'',y2:''})});st.ui.sel=id;save();draw();return}
 if(r=='ch'){const sp=spousesOf(st,id);const other=sp.length==1?sp[0].id:null;let o=other;
  if(sp.length>1){o=await modal('Farzand qaysi nikohdan?',`<select id="sj-pick">${sp.map(s=>`<option value="${esc(s.id)}">${esc(nm(P(s.id)))}</option>`).join('')}<option value="">— ko‘rsatilmagan —</option></select>`,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Davom etish',value:m=>m.querySelector('#sj-pick').value||'__none'}],{enter:true});if(o==null)return;if(o=='__none')o=null}
  const pre={fam:p.jins=='a'&&o?(P(o).fam||''):p.fam};if(p.jins=='a'){pre.ona=id;if(o)pre.ota=o}else{pre.ota=id;if(o)pre.ona=o}
  await editPerson(null,pre);return}
 if(r=='sib'){await editPerson(null,{ota:p.ota,ona:p.ona,fam:p.fam});return}
 if(r=='sp'){const ex=st.p.filter(x=>x.id!=id&&!spousesOf(st,id).some(s=>s.id==x.id)&&x.jins!=p.jins);
  const res=await modal('Turmush o‘rtog‘i',`<div class="stack"><label class="f">Kim<select id="sj-pick"><option value="__new">+ Yangi kishi yaratish</option>${ex.sort((a,b)=>nm(a).localeCompare(nm(b))).map(x=>`<option value="${esc(x.id)}">${esc(nm(x))}</option>`).join('')}</select></label><div class="grid g2"><label class="f">Nikoh yili<input id="sj-y1" inputmode="numeric" placeholder="masalan, 1998"></label><label class="f">Ajrashgan / tugagan yil<input id="sj-y2" inputmode="numeric" placeholder="bo‘sh — davom etmoqda"></label></div></div>`,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>({w:m.querySelector('#sj-pick').value,y1:m.querySelector('#sj-y1').value.trim(),y2:m.querySelector('#sj-y2').value.trim()})}],{enter:true});
  if(!res)return;if((res.y1&&normDate(res.y1)===null)||(res.y2&&normDate(res.y2)===null)){toast('Yil noto‘g‘ri kiritildi');return}
  const link=sid=>{st.m.push({id:uid(),a:p.jins=='a'?sid:id,b:p.jins=='a'?id:sid,y1:normDate(res.y1)||'',y2:normDate(res.y2)||''});touch(st)};
  if(res.w&&res.w!='__new'){link(res.w);save();draw();toast('Nikoh qo‘shildi');return}
  await editPerson(null,{jins:p.jins=='a'?'e':'a'},np=>link(np.id));st.ui.sel=id;save();draw()}}
async function editMar(mid){const m=st.m.find(x=>x.id==mid);if(!m)return;const r=await modal('Nikoh yillari',`<div class="grid g2"><label class="f">Nikoh yili<input id="sj-y1" value="${esc(m.y1)}" inputmode="numeric"></label><label class="f">Tugagan yil<input id="sj-y2" value="${esc(m.y2)}" inputmode="numeric" placeholder="bo‘sh — davom etmoqda"></label></div>`,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:mm=>({y1:mm.querySelector('#sj-y1').value.trim(),y2:mm.querySelector('#sj-y2').value.trim()})}],{enter:true});
 if(!r)return;const a=normDate(r.y1),b=normDate(r.y2);if(a===null||b===null){toast('Yil noto‘g‘ri kiritildi');return}m.y1=a;m.y2=b;touch(st);save();draw();toast('Saqlandi')}
const snap=()=>JSON.stringify({p:st.p,m:st.m,me:st.me,sample:st.sample,sel:st.ui.sel,focus:st.ui.focus});
function restore(s){const o=JSON.parse(s);st.p=o.p;st.m=o.m;st.me=o.me;st.sample=o.sample;st.ui.sel=o.sel;st.ui.focus=o.focus;touch(st);save();needFit=true;draw()}
function deletePerson(D,id){D.p=D.p.filter(x=>x.id!=id);D.m=D.m.filter(m=>m.a!=id&&m.b!=id);D.p.forEach(x=>{if(x.ota==id)x.ota=null;if(x.ona==id)x.ona=null});touch(D)}
async function delPerson(id){const p=P(id);if(!p)return;const k=childrenOf(st,id).length,s=spousesOf(st,id).length;
 if(!await confirmBox(`${nm(p)} shajaradan o‘chirilsinmi?${k||s?` Uning ${[k?k+' farzand':'',s?s+' nikoh':''].filter(Boolean).join(' va ')} bilan bog‘lanishlari ham uziladi.`:''}`,'O‘chirish',true))return;
 const old=snap();deletePerson(st,id);const f=st.p[0]?st.p[0].id:null;if(st.ui.sel==id)st.ui.sel=p.ota&&P(p.ota)?p.ota:f;if(st.ui.focus==id)st.ui.focus=st.ui.sel||f;if(st.me==id)st.me=f;if(st.ui.ra==id)st.ui.ra=f;if(st.ui.rb==id)st.ui.rb=f;
 st.sample=false;save();needFit=true;draw();toast(nm(p)+' o‘chirildi',{undo:()=>{restore(old);toast('Qaytarildi')}})}
function importData(txt,mode){let o;try{o=JSON.parse(txt)}catch(e){return'Matn JSON emas'}if(o&&o.data&&o.data.shajara)o=o.data.shajara;if(o&&o.shajara)o=o.shajara;
 if(!o||!Array.isArray(o.p))return'“p” (kishilar) ro‘yxati topilmadi';const ps=o.p.filter(x=>x&&x.id&&x.ism).map(x=>({id:String(x.id),ism:String(x.ism),fam:String(x.fam||''),otch:String(x.otch||''),jins:x.jins=='a'?'a':'e',tug:normDate(x.tug)||'',vaf:normDate(x.vaf)||'',tirik:x.tirik!==false&&!x.vaf,joy:String(x.joy||''),kasb:String(x.kasb||''),izoh:String(x.izoh||''),ota:x.ota?String(x.ota):null,ona:x.ona?String(x.ona):null}));
 if(!ps.length)return'Kishilar topilmadi';const ms=(Array.isArray(o.m)?o.m:[]).filter(m=>m&&m.a&&m.b).map(m=>({id:String(m.id||uid()),a:String(m.a),b:String(m.b),y1:normDate(m.y1)||'',y2:normDate(m.y2)||''}));
 if(mode=='merge'){const have=new Set(st.p.map(x=>x.id));ps.forEach(x=>{if(!have.has(x.id))st.p.push(x)});const hm=new Set(st.m.map(m=>m.a+'|'+m.b));ms.forEach(m=>{if(!hm.has(m.a+'|'+m.b))st.m.push(m)})}
 else{st.p=ps;st.m=ms;st.me=o.me&&ps.some(x=>x.id==o.me)?o.me:ps[0].id}
 const ids=new Set(st.p.map(x=>x.id));st.p.forEach(x=>{if(x.ota&&!ids.has(x.ota))x.ota=null;if(x.ona&&!ids.has(x.ona))x.ona=null});st.m=st.m.filter(m=>ids.has(m.a)&&ids.has(m.b));
 st.sample=false;['sel','focus','ra','rb'].forEach(k=>{if(!ids.has(st.ui[k]))st.ui[k]=st.me});touch(st);save();return''}

/* ---------- hodisalar ---------- */
function setSel(id,focusToo){if(!P(id))return;st.ui.sel=id;if(focusToo){st.ui.focus=id;needFit=false}save()}
async function onClick(e){const b=e.target.closest&&e.target.closest('[data-a]');if(!b||!el.contains(b))return;const a=b.dataset.a,d=b.dataset;
 if(a=='tab'){setTab(d.t);return}
 if(a=='node'){if(panned){panned=false;return}const id=d.id;if(st.ui.sel==id&&e.detail>=2){st.ui.focus=id;save();paintTree();centerOn(id);drawMini();return}st.ui.sel=id;save();paintTree();drawMini();return}
 if(a=='coll'){if(panned){panned=false;return}if(e.stopPropagation)e.stopPropagation();const id=d.id;if(st.ui.coll[id])delete st.ui.coll[id];else st.ui.coll[id]=1;save();paintTree();return}
 if(a=='mode'){st.ui.mode=d.v;needFit=true;save();drawTree($('sj-body'));return}
 if(a=='zin'){zoomAt(1.25);return}if(a=='zout'){zoomAt(0.8);return}if(a=='fit'){fit(false);return}if(a=='center'){centerOn(st.ui.sel||st.ui.focus);return}
 if(a=='expandAll'){st.ui.coll={};needFit=true;save();paintTree();return}
 if(a=='names'){st.ui.names=st.ui.names=='ism'?'full':'ism';save();drawTree($('sj-body'));return}
 if(a=='open'){setSel(d.id);setTab('karta');return}
 if(a=='focus'){st.ui.sel=d.id;st.ui.focus=d.id;needFit=true;save();setTab('daraxt');return}
 if(a=='edit'){await editPerson(d.id);return}
 if(a=='add'){await editPerson(null,{});return}
 if(a=='del'){await delPerson(d.id);return}
 if(a=='setme'){st.me=d.id;save();draw();toast('Endi qarindoshlik '+nm(P(d.id))+' nuqtai nazaridan ko‘rsatiladi');return}
 if(a=='relto'){st.ui.ra=st.me||d.id;st.ui.rb=d.id;if(st.ui.ra==st.ui.rb){const o=st.p.find(x=>x.id!=d.id);if(o)st.ui.rb=o.id}save();setTab('qarin');return}
 if(a=='addRel'){await addRel(d.id,d.r);return}
 if(a=='unlink'){const p=P(d.id);if(!p)return;const old=snap();p[d.k]=null;touch(st);save();draw();toast('Bog‘lanish olib tashlandi',{undo:()=>restore(old)});return}
 if(a=='marDel'){const old=snap();st.m=st.m.filter(m=>m.id!=d.m);touch(st);save();draw();toast('Nikoh olib tashlandi',{undo:()=>restore(old)});return}
 if(a=='marEdit'){await editMar(d.m);return}
 if(a=='prevP'||a=='nextP'){const L=st.p.slice().sort((x,y)=>nm(x).localeCompare(nm(y)));const i=L.findIndex(x=>x.id==st.ui.sel);const n=L[(i+(a=='nextP'?1:L.length-1))%L.length];if(n){st.ui.sel=n.id;save();draw()}return}
 if(a=='swap'){const t=st.ui.ra;st.ui.ra=st.ui.rb;st.ui.rb=t;save();draw();return}
 if(a=='relme'){if(st.me){st.ui.ra=st.me;save();draw()}return}
 if(a=='relrand'){if(st.p.length<2)return;const r=()=>st.p[Math.floor(Math.random()*st.p.length)].id;let x=r(),y=r(),g=0;while(x==y&&g++<20)y=r();st.ui.ra=x;st.ui.rb=y;save();draw();return}
 if(a=='copyOut'){copy(outline(st),b);return}
 if(a=='copyJson'){copy(JSON.stringify({app:'shajara',v:1,p:st.p,m:st.m,me:st.me},null,1),b);return}
 if(a=='print'){try{document.body.classList.add('sj-pr');window.print()}catch(err){}setTimeout(()=>{try{document.body.classList.remove('sj-pr')}catch(err){}},800);return}
 if(a=='imp'){const t=$('sj-imp');const txt=t?t.value:'';if(!txt.trim()){toast('Avval JSON matnni joylang');return}
  if(d.v=='replace'&&!await confirmBox('Hozirgi shajara almashtiriladi. Davom etamizmi?','Almashtirish',true))return;const old=snap();const err=importData(txt,d.v);if(err){toast(err);return}needFit=true;draw();toast('Tiklandi: '+st.p.length+' kishi',{undo:()=>restore(old)});return}
 if(a=='clearSample'||a=='wipe'){if(!await confirmBox(a=='wipe'?'Butun shajara o‘chirilsinmi?':'Namunaviy oila o‘chirilib, bo‘sh shajara boshlansinmi?','O‘chirish',true))return;const old=snap();st.p=[];st.m=[];st.me=null;st.sample=false;st.ui.coll={};['sel','focus','ra','rb'].forEach(k=>st.ui[k]=null);touch(st);save();draw();toast('Shajara tozalandi',{undo:()=>restore(old)});return}
 if(a=='restoreSample'){if(!await confirmBox('Hozirgi ma’lumotlar namunaviy oila bilan almashtirilsinmi?','Almashtirish',true))return;const old=snap();const sm=sample();st.p=sm.p;st.m=sm.m;st.me='aziz';st.sample=true;Object.assign(st.ui,{sel:'aziz',focus:'aziz',ra:'aziz',rb:'ulugbek',coll:{}});touch(st);save();needFit=true;draw();toast('Namuna qaytarildi',{undo:()=>restore(old)});return}}
function onChange(e){const t=e.target;const c=t.dataset&&t.dataset.c;if(!c)return;
 if(c=='q')return;
 if(c=='depth'){st.ui.depth=+t.value||3;needFit=true;save();paintTree();return}
 if(c=='focus'){st.ui.focus=t.value;st.ui.sel=t.value;needFit=true;save();paintTree();drawMini();return}
 st.ui[c]=t.value;save();draw()}
const onSearch=debounce(()=>{const B=$('sj-body');if(!B||st.ui.tab!='royxat')return;const pos=($('sj-q')||{}).selectionStart;drawList(B);const i=$('sj-q');if(i&&i.focus){i.focus();try{i.setSelectionRange(pos,pos)}catch(e){}}},180);
function onInput(e){const t=e.target;if(t.dataset&&t.dataset.c=='q'){st.ui.q=t.value;save();onSearch()}}
/* pan / zoom */
function inView(e){return e.target&&e.target.closest&&e.target.closest('#sj-view')}
function onPDown(e){const v=inView(e);if(!v||e.target.closest('.sj-zoom'))return;if(e.pointerType=='mouse'){ptrs.clear();pinch=null}ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY});panned=false;
 if(ptrs.size==2){const[a,b]=[...ptrs.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y)||1,k:view.k}}}
function onPMove(e){if(!ptrs.has(e.pointerId))return;const p=ptrs.get(e.pointerId);const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
 if(ptrs.size==2&&pinch){const[a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y)||1;const v=$('sj-view');const r=v.getBoundingClientRect();zoomAt((pinch.k*d/pinch.d)/view.k,(a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top);panned=true;return}
 if(!panned&&Math.hypot(e.clientX-p.sx,e.clientY-p.sy)<5)return;panned=true;const v=$('sj-view');v&&v.classList.add('drag');view.tx+=dx;view.ty+=dy;applyView()}
function onPUp(e){if(!ptrs.has(e.pointerId))return;ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=null;const v=$('sj-view');v&&v.classList.remove('drag');if(!panned)return;setTimeout(()=>{panned=false},0)}
function onWheel(e){if(!inView(e))return;e.preventDefault();const v=$('sj-view');const r=v.getBoundingClientRect();zoomAt(e.deltaY<0?1.12:1/1.12,e.clientX-r.left,e.clientY-r.top)}
function onKey(e){if(!visible||!el||el.hidden||st.ui.tab!='daraxt')return;if(document.querySelector('.modal,.pal'))return;const tg=e.target&&e.target.tagName||'';if(/INPUT|TEXTAREA|SELECT/.test(tg)||(e.target&&e.target.isContentEditable))return;if(e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.key;const p=P(st.ui.sel);
 if(k=='+'||k=='='){e.preventDefault();zoomAt(1.2);return}if(k=='-'||k=='_'){e.preventDefault();zoomAt(1/1.2);return}if(k=='0'){e.preventDefault();fit(false);return}if(k=='c'||k=='C'){e.preventDefault();centerOn(st.ui.sel);return}
 if(!p)return;let nx=null;
 const inTree=e.target&&e.target.closest&&e.target.closest('#sj-view');if(/^Arrow|^Enter$/.test(k)&&!inTree)return;
 if(k=='ArrowUp')nx=p.ota&&P(p.ota)?p.ota:p.ona;else if(k=='ArrowDown'){const c=childrenOf(st,p.id)[0];nx=c&&c.id}
 else if(k=='ArrowLeft'||k=='ArrowRight'){const sib=[p].concat(siblingsOf(st,p.id).map(s=>s.p)).sort((a,b)=>(yr(a.tug)||9999)-(yr(b.tug)||9999)||cmpAge(a,b));const sp=spousesOf(st,p.id).map(s=>P(s.id));const ring=sib.length>1?sib:[p].concat(sp);const i=ring.findIndex(x=>x.id==p.id);nx=ring[(i+(k=='ArrowRight'?1:ring.length-1))%ring.length].id}
 else if(k=='Enter'){if(e.target&&e.target.closest&&e.target.closest('button'))return;e.preventDefault();st.ui.focus=p.id;save();paintTree();centerOn(p.id);drawMini();return}
 else return;
 e.preventDefault();if(!nx||!P(nx))return;st.ui.sel=nx;if(!lastL||!lastL.nodes.some(n=>n.id==nx)){st.ui.focus=nx}save();paintTree();centerOn(nx);drawMini()}

FI.app('shajara',{
 init(sec){el=sec;st=load();render();el.addEventListener('click',onClick);el.addEventListener('change',onChange);el.addEventListener('input',onInput);
  el.addEventListener('pointerdown',onPDown);el.addEventListener('pointermove',onPMove);el.addEventListener('pointerup',onPUp);el.addEventListener('pointercancel',onPUp);el.addEventListener('wheel',onWheel,{passive:false});
  el.addEventListener('dblclick',e=>{const n=e.target.closest&&e.target.closest('[data-a=node]');if(n&&!panned){st.ui.focus=n.dataset.id;st.ui.sel=n.dataset.id;save();paintTree();centerOn(n.dataset.id);drawMini()}});
  el.addEventListener('keydown',e=>{const t=e.target;if(t.closest&&t.closest('#sj-tabs')&&(e.key=='ArrowRight'||e.key=='ArrowLeft')){const ks=TABS.map(x=>x[0]);const i=(ks.indexOf(st.ui.tab)+(e.key=='ArrowRight'?1:ks.length-1))%ks.length;setTab(ks[i]);const bs=$$('#sj-tabs button',el);bs[i]&&bs[i].focus();return}
   if((e.key=='Enter'||e.key==' ')&&t.classList&&t.classList.contains('sj-li')){e.preventDefault();t.click()}})},
 onShow(){visible=true;if(!el)return;st=load();needFit=true;render();if(!keyOn){document.addEventListener('keydown',onKey);keyOn=true}},
 onHide(){visible=false;if(keyOn){document.removeEventListener('keydown',onKey);keyOn=false}ptrs.clear();pinch=null;save()},
 summary(){const s=st||load();const n=s.p.length;if(!n)return{value:'Bo‘sh',label:'oila daraxtini boshlang'};const G=genDepth(s);
  const up=stats(s).up.filter(x=>x.d<=30).length;return{value:n+' kishi',label:(G.max+1)+' avlod'+(up?' · '+up+' ta tug‘ilgan kun yaqin':'')+(s.sample?' · namuna':'')}},
 _t:{sample,relation,blood,bloodWords,layout,overlaps,ancestors,childrenOf,spousesOf,siblingsOf,normDate,ageOf,poss,chainT,stats,outline,deletePerson,importData:(D,txt,mode)=>{const keep=st;st=D;st.ui=st.ui||Object.assign({},DEF_UI);const r=importData(txt,mode);st=keep;return r},genDepth,NW,NH}
});
})();
