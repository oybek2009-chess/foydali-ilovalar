/* ====== Test tuzish — 6 xil savol, matndan import, yechish, o‘rganish, natijalar va chop etish ====== */
(function(){'use strict';
const {S,$,$$,esc,num,pad,today,pd,fshort,fdate,uid,toast,modal,confirmBox,promptBox,copy}=FI;
const KEY='test';
const TABS=[['list','Testlar'],['edit','Tahrirlash'],['take','Yechish'],['study','O‘rganish'],['imp','Import / eksport'],['stat','Natijalar'],['print','Chop etish']];
const QT=[['one','Bitta javob'],['multi','Bir nechta javob'],['tf','To‘g‘ri / noto‘g‘ri'],['short','Qisqa javob'],['match','Moslashtirish'],['order','Tartiblash']];
const QTN=Object.fromEntries(QT);
const LET='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const OPT_DEF={shufQ:true,shufO:true,view:'one',time:0,count:0,tag:'',instant:false,partial:true,pass:60};

/* ---------- baholash ---------- */
const APOS=/[‘’ʻʼ`´'ʹ]/g;
function norm(s,cs){s=String(s==null?'':s);if(s.normalize)s=s.normalize('NFC');s=s.replace(APOS,"'").replace(/\s+/g,' ').trim().replace(/[.!?;,:]+$/,'').trim();if(!cs)s=s.toLowerCase();
 const t=s.replace(/\s/g,'');if(/^[-+]?\d+(?:[.,]\d+)?$/.test(t))s=String(parseFloat(t.replace(',','.')));return s}
const shortOk=(q,a)=>{const x=norm(a,q.cs);return x!==''&&(q.acc||[]).some(v=>norm(v,q.cs)===x)};
function grade(q,ans,partial){const m=+q.pts>0?+q.pts:1;const r=(s,st)=>({s:Math.round(s*100)/100,m,st});
 if(ans==null||ans===''||(Array.isArray(ans)&&(!ans.length||(q.t=='match'&&ans.every(x=>x==null||x<0)))))return r(0,'skip');
 switch(q.t){
  case'one':return q.ok.includes(+ans)?r(m,'ok'):r(0,'no');
  case'tf':return!!ans===!!q.tf?r(m,'ok'):r(0,'no');
  case'short':return String(ans).trim()===''?r(0,'skip'):shortOk(q,ans)?r(m,'ok'):r(0,'no');
  case'multi':{const C=new Set(q.ok);let rt=0,wr=0;ans.forEach(x=>C.has(+x)?rt++:wr++);if(rt==C.size&&!wr)return r(m,'ok');if(!partial)return r(0,'no');const s=Math.max(0,(rt-wr)/C.size)*m;return r(s,s>0?'part':'no')}
  case'match':{const n=q.pairs.length;let c=0;for(let i=0;i<n;i++)if(+ans[i]===i)c++;if(c==n)return r(m,'ok');if(!partial||!c)return r(0,'no');return r(m*c/n,'part')}
  case'order':{const n=q.items.length;let c=0;for(let i=0;i<n;i++)if(+ans[i]===i)c++;if(c==n)return r(m,'ok');if(!partial||!c)return r(0,'no');return r(m*c/n,'part')}}
 return r(0,'no')}
function gradeOf(pct){return pct>=86?[5,'A’lo']:pct>=71?[4,'Yaxshi']:pct>=56?[3,'Qoniqarli']:[2,'Qoniqarsiz']}
function scoreAll(qs,ans,partial){let s=0,m=0;const per=qs.map(q=>{const g=grade(q,ans[q.id],partial);s+=g.s;m+=g.m;return Object.assign({id:q.id},g)});s=Math.round(s*100)/100;const pct=m?Math.round(s/m*1000)/10:0;return{s,m,pct,per,grade:gradeOf(pct)}}

/* ---------- matndan import ---------- */
const TRUE_W=["to'g'ri","togri","to'g'ri javob","rost","ha","true","t","+"];
const FALSE_W=["noto'g'ri","notogri","yolg'on","yo'q","yoq","false","f","-","xato"];
const RQ=/^(?:savol\s*)?(\d{1,3})\s*[.)]\s+(.+)$/i;
const RO=/^([*+]\s*)?([A-Za-zА-яЁё])\s*[).]\s+(.+)$/;
const RCB=/^\[([ xX✓+*])\]\s*(.+)$/;
const RSTAR=/\s*(?:\*|✓|\(\s*to[‘’'`]?g[‘’'`]?ri\s*\))\s*$/i;
const RKEY=/^(?:javoblar|kalit|to.g.ri\s+javoblar)\s*[:\-–]\s*(.*)$/i;
const RANS=/^(?:to.g.ri\s+)?javob(?:i)?\s*[:\-–]\s*(.+)$/i;
const RPAIR=/^(.+?)\s*(?:=>|->|→|=|\s—\s|\s–\s)\s*(.+)$/;
const letterIdx=ch=>{const c=String(ch).toUpperCase();let i=LET.indexOf(c);if(i<0)i='АБВГДЕЖЗ'.indexOf(c);return i};
function parseText(txt){
 const raw=String(txt||'').replace(/\r/g,'').trim();const out={name:'',cat:'',qs:[],errors:[]};
 if(raw.startsWith('{')){try{const o=JSON.parse(raw);const t=o&&o.test?o.test:o;if(t&&Array.isArray(t.q)){out.name=String(t.name||'');out.cat=String(t.cat||'');t.q.forEach((q,i)=>{const v=validQ(q);if(v)out.errors.push({line:0,msg:(i+1)+'-savol: '+v});else out.qs.push(cleanQ(q))});return out}}catch(e){out.errors.push({line:1,msg:'JSON o‘qilmadi: '+e.message});return out}}
 const lines=raw.split('\n');const R=[];let q=null;const key={};let inKey=false;
 const newQ=(n,text,ln)=>{q={n,text:text.trim(),opts:[],ans:null,exp:'',pts:1,tags:[],pairs:[],items:[],cs:false,ln};R.push(q)};
 const hasBody=x=>x&&(x.opts.length||x.ans!=null||x.pairs.length||x.items.length);
 const readKey=s=>{const re=/(\d+)\s*[-–.:)]?\s*([A-Za-z](?:\s*[,+]\s*[A-Za-z])*)/g;let m;while((m=re.exec(s)))key[+m[1]]=m[2].split(/[,+\s]+/).filter(Boolean)};
 lines.forEach((L0,li)=>{const ln=li+1;const L=L0.trim();let m;
  if(!L){inKey=false;if(hasBody(q))q.closed=true;return}
  if(inKey){readKey(L);return}
  if((m=L.match(RKEY))){readKey(m[1]);inKey=true;return}
  if(!R.length&&(m=L.match(/^#\s*(.+)$/)||L.match(/^(?:test|test nomi|mavzu)\s*:\s*(.+)$/i))){out.name=m[1].trim();return}
  if((m=L.match(/^(?:toifa|kategoriya|fan)\s*:\s*(.+)$/i))){out.cat=m[1].trim();return}
  if((m=L.match(RQ))){newQ(+m[1],m[2],ln);return}
  if(q&&(m=L.match(RANS))){q.ans=m[1].trim();return}
  if(q&&(m=L.match(/^izoh\s*[:\-–]\s*(.+)$/i))){q.exp=m[1].trim();return}
  if(q&&(m=L.match(/^ball(?:i)?\s*[:\-–]\s*(\d+(?:[.,]\d+)?)/i))){q.pts=parseFloat(m[1].replace(',','.'))||1;return}
  if(q&&(m=L.match(/^teg(?:lar)?\s*[:\-–]\s*(.+)$/i))){q.tags=m[1].split(/[,;]/).map(x=>x.trim()).filter(Boolean);return}
  if(q&&(m=L.match(/^(?:registr|katta-kichik harf)\s*[:\-–]\s*(.+)$/i))){q.cs=/muhim|farq|ha|true/i.test(m[1])&&!/emas|yo.q|false/i.test(m[1]);return}
  if(q&&!q.closed&&(m=L.match(RCB))){q.opts.push({t:m[2].trim(),ok:m[1]!=' '});return}
  if(q&&!q.closed&&!q.pairs.length&&!q.items.length&&(m=L.match(RO))){let t=m[3].trim();let ok=!!m[1];if(RSTAR.test(t)){ok=true;t=t.replace(RSTAR,'').trim()}q.opts.push({t,ok});return}
  if(q&&!q.closed&&(m=L.match(/^[-•]\s+(.+)$/))&&!q.opts.length){q.items.push(m[1].trim());return}
  if(q&&!q.closed&&q.ans==null&&!q.opts.length&&!q.items.length&&(m=L.match(RPAIR))&&(q.pairs.length||q.text)){q.pairs.push([m[1].trim(),m[2].trim()]);return}
  if(q&&!hasBody(q)){q.text+=(q.text?'\n':'')+L;return}
  if(!q||q.closed||!q.n){newQ(0,L,ln);return}
  out.errors.push({line:ln,msg:ln+'-qator tushunilmadi: '+L.slice(0,40)})});
 R.forEach((r,i)=>{const no=r.n||i+1;const lbl=no+'-savol';
  if(key[no]&&r.opts.length){r.opts.forEach(o=>o.ok=false);key[no].forEach(ch=>{const j=letterIdx(ch);if(r.opts[j])r.opts[j].ok=true})}
  const Q={id:uid()+i,text:r.text,pts:r.pts,exp:r.exp,tags:r.tags};
  if(r.pairs.length>=2){Q.t='match';Q.pairs=r.pairs}
  else if(r.items.length>=2){Q.t='order';Q.items=r.items}
  else if(r.opts.length>=2){
   if(r.ans!=null&&!r.opts.some(o=>o.ok)){const parts=r.ans.split(/[,;\s]+/).filter(Boolean);if(parts.every(p=>p.length==1&&letterIdx(p)>=0))parts.forEach(p=>{const j=letterIdx(p);if(r.opts[j])r.opts[j].ok=true});else{const j=r.opts.findIndex(o=>norm(o.t)==norm(r.ans));if(j>=0)r.opts[j].ok=true}}
   Q.opts=r.opts.map(o=>o.t);Q.ok=r.opts.map((o,j)=>o.ok?j:-1).filter(j=>j>=0);Q.t=Q.ok.length>1?'multi':'one'}
  else if(r.ans!=null){const a=norm(r.ans);if(TRUE_W.includes(a)||FALSE_W.includes(a)){Q.t='tf';Q.tf=TRUE_W.includes(a)}else{Q.t='short';Q.acc=r.ans.split(/\s*[|;]\s*/).map(x=>x.trim()).filter(Boolean);Q.cs=r.cs}}
  else{out.errors.push({line:r.ln,msg:lbl+': javob ko‘rsatilmagan'});return}
  const v=validQ(Q);if(v){out.errors.push({line:r.ln,msg:lbl+': '+v});return}
  out.qs.push(cleanQ(Q))});
 return out}
function validQ(q){if(!q||!QTN[q.t])return'savol turi noma’lum';if(!String(q.text||'').trim())return'savol matni bo‘sh';
 if(q.t=='one'||q.t=='multi'){const o=(q.opts||[]).filter(x=>String(x).trim());if(o.length<2)return'kamida 2 ta variant kerak';if(!q.ok||!q.ok.length)return'to‘g‘ri javob belgilanmagan';if(q.ok.some(j=>j<0||j>=q.opts.length||!String(q.opts[j]).trim()))return'to‘g‘ri javob bo‘sh variantda';if(q.t=='one'&&q.ok.length>1)return'bitta javobli savolda faqat bitta to‘g‘ri javob bo‘ladi'}
 if(q.t=='tf'&&typeof q.tf!='boolean')return'to‘g‘ri yoki noto‘g‘ri tanlanmagan';
 if(q.t=='short'&&!(q.acc||[]).some(x=>String(x).trim()))return'qabul qilinadigan javob kiritilmagan';
 if(q.t=='match'&&(q.pairs||[]).filter(p=>p&&String(p[0]).trim()&&String(p[1]).trim()).length<2)return'kamida 2 ta to‘liq juftlik kerak';
 if(q.t=='order'&&(q.items||[]).filter(x=>String(x).trim()).length<2)return'kamida 2 ta element kerak';
 return''}
function cleanQ(q){const o={id:q.id||uid(),t:q.t,text:String(q.text||'').trim(),pts:+q.pts>0?Math.round(+q.pts*100)/100:1,exp:String(q.exp||'').trim(),tags:(q.tags||[]).map(x=>String(x).trim()).filter(Boolean)};
 if(q.t=='one'||q.t=='multi'){const keep=[];const ok=[];(q.opts||[]).forEach((x,j)=>{if(String(x).trim()){if(q.ok.includes(j))ok.push(keep.length);keep.push(String(x).trim())}});o.opts=keep;o.ok=ok}
 if(q.t=='tf')o.tf=!!q.tf;
 if(q.t=='short'){o.acc=(q.acc||[]).map(x=>String(x).trim()).filter(Boolean);o.cs=!!q.cs}
 if(q.t=='match')o.pairs=(q.pairs||[]).filter(p=>p&&String(p[0]).trim()&&String(p[1]).trim()).map(p=>[String(p[0]).trim(),String(p[1]).trim()]);
 if(q.t=='order')o.items=(q.items||[]).map(x=>String(x).trim()).filter(Boolean);
 return o}
function toText(T){const L=['# '+T.name];if(T.cat)L.push('Toifa: '+T.cat);L.push('');
 T.q.forEach((q,i)=>{L.push((i+1)+'. '+q.text);
  if(q.t=='one'||q.t=='multi')q.opts.forEach((o,j)=>L.push((q.ok.includes(j)?'*':'')+LET[j]+') '+o));
  if(q.t=='tf')L.push('Javob: '+(q.tf?'To‘g‘ri':'Noto‘g‘ri'));
  if(q.t=='short'){L.push('Javob: '+q.acc.join(' | '));if(q.cs)L.push('Registr: muhim')}
  if(q.t=='match')q.pairs.forEach(p=>L.push(p[0]+' = '+p[1]));
  if(q.t=='order')q.items.forEach(x=>L.push('- '+x));
  if(+q.pts!==1)L.push('Ball: '+String(q.pts).replace('.',','));
  if(q.exp)L.push('Izoh: '+q.exp.replace(/\n/g,' '));
  if(q.tags&&q.tags.length)L.push('Teg: '+q.tags.join(', '));
  L.push('')});
 return L.join('\n').trim()+'\n'}
const FORMAT_EX=`# Namuna test
Toifa: Umumiy

1. Bitta to‘g‘ri javobli savol
A) noto‘g‘ri variant
*B) to‘g‘ri variant (oldiga yulduzcha)
C) yana bir variant
Izoh: Javobdan keyin ko‘rsatiladigan tushuntirish
Ball: 2

2. Bir nechta to‘g‘ri javob
*A) birinchi to‘g‘ri
B) noto‘g‘ri
*C) ikkinchi to‘g‘ri

3. Yer Quyosh atrofida aylanadi.
Javob: To‘g‘ri

4. O‘zbekiston poytaxti?
Javob: Toshkent | Tashkent

5. Moslashtiring
Olma = meva
Sabzi = sabzavot

6. Kichikdan kattaga tartiblang
- bir
- ikki
- uch

Javoblar: 1-B`;

/* ---------- namunalar ---------- */
const mk=(t,text,x)=>Object.assign({id:uid()+Math.random().toString(36).slice(2,5),t,text,pts:1,exp:'',tags:[]},x);
function samples(){return[
 {id:'s-geo',name:'O‘zbekiston geografiyasi',cat:'Geografiya',desc:'Poytaxt, chegaralar, daryolar va viloyatlar haqida savollar.',tags:['namuna'],c:Date.now(),u:Date.now(),q:[
  mk('one','O‘zbekistonning poytaxti qaysi shahar?',{opts:['Samarqand','Toshkent','Buxoro','Namangan'],ok:[1],exp:'Toshkent — mamlakatning poytaxti va eng katta shahri.',tags:['shaharlar']}),
  mk('one','Qoraqalpog‘iston Respublikasining poytaxti qaysi shahar?',{opts:['Nukus','Urganch','Xiva','Termiz'],ok:[0],tags:['shaharlar']}),
  mk('multi','Quyidagi davlatlardan qaysilari O‘zbekiston bilan chegaradosh?',{opts:['Qozog‘iston','Tojikiston','Rossiya','Afg‘oniston','Eron','Turkmaniston'],ok:[0,1,3,5],pts:2,exp:'O‘zbekiston 5 ta davlat bilan chegaradosh: Qozog‘iston, Qirg‘iziston, Tojikiston, Afg‘oniston va Turkmaniston.',tags:['chegaralar']}),
  mk('tf','O‘zbekiston ikki marta dengizga chiqa olmaydigan davlat: uning o‘zi ham, barcha qo‘shnilari ham dengizga chiqmaydi.',{tf:true,exp:'Dunyoda bunday davlatlar ikkita: O‘zbekiston va Lixtenshteyn.',tags:['chegaralar']}),
  mk('short','O‘zbekistondagi eng baland cho‘qqining nomi nima?',{acc:['Hazrat Sulton','Hazrat Sulton cho‘qqisi','Hazratsulton'],exp:'Hazrat Sulton cho‘qqisi Hisor tizmasida joylashgan, balandligi 4643 m.',tags:['tog‘lar']}),
  mk('one','Qizilqum cho‘li qaysi ikki daryo oralig‘ida joylashgan?',{opts:['Amudaryo va Sirdaryo','Chirchiq va Ohangaron','Zarafshon va Qashqadaryo','Norin va Qoradaryo'],ok:[0],tags:['daryolar']}),
  mk('match','Viloyatlarni ularning markazlari bilan moslang.',{pairs:[['Surxondaryo','Termiz'],['Qashqadaryo','Qarshi'],['Xorazm','Urganch'],['Sirdaryo','Guliston']],pts:2,tags:['shaharlar']}),
  mk('order','Shaharlarni g‘arbdan sharqqa qarab tartiblang.',{items:['Nukus','Buxoro','Samarqand','Toshkent','Andijon'],pts:2,tags:['shaharlar']}),
  mk('one','O‘zbekiston nechta viloyatga bo‘lingan (Qoraqalpog‘iston Respublikasi va Toshkent shahridan tashqari)?',{opts:['10','12','13','14'],ok:[1],exp:'12 ta viloyat, Qoraqalpog‘iston Respublikasi va Toshkent shahri.'}),
  mk('multi','Farg‘ona vodiysida joylashgan viloyatlarni belgilang.',{opts:['Andijon','Namangan','Farg‘ona','Jizzax','Navoiy'],ok:[0,1,2],pts:2}),
  mk('tf','Amudaryo Kaspiy dengiziga quyiladi.',{tf:false,exp:'Amudaryo ham, Sirdaryo ham Orol dengizi havzasiga oqadi.',tags:['daryolar']}),
  mk('tf','Orol dengizi O‘zbekiston va Qozog‘iston hududida joylashgan.',{tf:true,tags:['daryolar']}),
  mk('short','O‘zbekiston Mustaqillik kuni qaysi sanada nishonlanadi?',{acc:['1-sentabr','1 sentabr','1-sentyabr','1 sentyabr','sentabrning 1-kuni'],exp:'Mustaqillik kuni har yili 1-sentabrda nishonlanadi.'})]},
 {id:'s-mat',name:'Matematika 5-sinf',cat:'Matematika',desc:'Kasrlar, o‘nli kasrlar, bo‘linish, EKUK va EKUB, yuza.',tags:['namuna'],c:Date.now(),u:Date.now(),q:[
  mk('one','3/4 + 1/8 = ?',{opts:['1/2','4/12','7/8','5/8'],ok:[2],exp:'3/4 = 6/8, 6/8 + 1/8 = 7/8.',tags:['kasrlar']}),
  mk('short','12 va 18 sonlarining eng kichik umumiy karralisi (EKUK) nechaga teng?',{acc:['36'],tags:['bo‘linish']}),
  mk('short','48 va 36 sonlarining eng katta umumiy bo‘luvchisi (EKUB) nechaga teng?',{acc:['12'],tags:['bo‘linish']}),
  mk('one','To‘g‘ri to‘rtburchakning bo‘yi 8 sm, eni 5 sm. Uning yuzi qancha?',{opts:['13 sm²','26 sm²','40 sm²','80 sm²'],ok:[2],exp:'Yuza = bo‘y × en = 8 × 5 = 40 sm². 26 sm — bu perimetr.',tags:['geometriya']}),
  mk('tf','0,5 = 1/2',{tf:true,tags:['kasrlar']}),
  mk('multi','Qaysi sonlar 3 ga qoldiqsiz bo‘linadi?',{opts:['123','124','201','302','999'],ok:[0,2,4],pts:2,exp:'Raqamlari yig‘indisi 3 ga bo‘linsa, son ham 3 ga bo‘linadi: 1+2+3=6, 2+0+1=3, 9+9+9=27.',tags:['bo‘linish']}),
  mk('order','Sonlarni o‘sish tartibida joylashtiring.',{items:['0,05','0,5','1,25','2,1','12'],tags:['kasrlar']}),
  mk('match','Oddiy kasrni o‘nli kasr bilan moslang.',{pairs:[['1/2','0,5'],['1/4','0,25'],['3/4','0,75'],['1/5','0,2']],pts:2,tags:['kasrlar']}),
  mk('short','80 ning 25 foizi nechaga teng?',{acc:['20'],tags:['foizlar']}),
  mk('one','Kubning nechta qirrasi bor?',{opts:['6','8','12','24'],ok:[2],exp:'Kubda 6 ta yoq, 8 ta uch va 12 ta qirra bor.',tags:['geometriya']}),
  mk('short','2,5 · 4 = ?',{acc:['10'],tags:['kasrlar']}),
  mk('tf','Har qanday juft son 4 ga bo‘linadi.',{tf:false,exp:'Masalan, 6 juft son, lekin 4 ga bo‘linmaydi.',tags:['bo‘linish']})]}]}

/* ---------- holat ---------- */
let st=null,el=null,visible=false,keyOn=false,tickT=null,runAt=0,ED=null,SD=null,IMP=null;
function load(){let s=S.get(KEY,null);if(!s||typeof s!='object'||!Array.isArray(s.tests))s={tests:samples(),hist:[]};
 s.tests=s.tests.filter(t=>t&&Array.isArray(t.q)).map(t=>Object.assign({desc:'',cat:'',tags:[]},t));s.hist=Array.isArray(s.hist)?s.hist:[];
 s.opt=Object.assign({},OPT_DEF,s.opt||{});s.ui=Object.assign({tab:'list',cur:'',q:'',cat:'',edQ:null,impMode:'new',rvWrong:false,pTid:'',pQ:true,pBub:true,pKey:true,pPts:true,sTid:''},s.ui||{});
 if(!TABS.some(t=>t[0]==s.ui.tab))s.ui.tab='list';s.ui.edQ=null;if(!s.tests.some(t=>t.id==s.ui.cur))s.ui.cur=s.tests[0]?s.tests[0].id:'';
 if(s.run&&!(s.run.qids&&s.tests.some(t=>t.id==s.run.tid)))s.run=null;return s}
const save=()=>{flush();if(st)S.set(KEY,st)};
const cur=()=>st.tests.find(t=>t.id==st.ui.cur)||null;
const tById=id=>st.tests.find(t=>t.id==id)||null;
const totPts=T=>Math.round(T.q.reduce((a,q)=>a+(+q.pts||1),0)*100)/100;
const fmtT=ms=>{const s=Math.max(0,Math.round(ms/1000));const h=Math.floor(s/3600);return(h?h+':'+pad(Math.floor(s%3600/60)):Math.floor(s/60))+':'+pad(s%60)};
const nl=s=>esc(s).replace(/\n/g,'<br>');
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const range=n=>[...Array(n).keys()];

/* ---------- CSS ---------- */
const CSS=`<style>
#test .ts-tabs{margin-bottom:16px}
#test .ts-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}
#test .ts-card{border:1px solid var(--line);border-radius:var(--r);padding:14px;display:flex;flex-direction:column;gap:6px;min-width:0}
#test .ts-card.on{border-color:var(--acc);box-shadow:0 0 0 1px var(--acc)}
#test .ts-card h4{margin:0;font-size:17px;overflow-wrap:anywhere}
#test .ts-card .row{gap:6px}
#test .ts-ql{list-style:none;margin:0;padding:0;counter-reset:q}
#test .ts-ql li{display:grid;grid-template-columns:28px minmax(0,1fr) auto;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)}
#test .ts-ql .tx{overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere}
#test .ts-ql .no{font:600 14px 'Geist Mono',monospace;color:var(--mut);text-align:right}
#test .ts-ql .act{display:flex;gap:2px;flex-wrap:wrap;justify-content:flex-end}
#test .ts-ql .act button{min-height:34px;padding:0 8px;font-size:13px}
#test .ts-ed{border:2px solid var(--acc);border-radius:var(--r);padding:14px;margin:12px 0}
#test .ts-orow{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:6px;align-items:center;margin-bottom:6px}
#test .ts-orow.m{grid-template-columns:minmax(0,1fr) 18px minmax(0,1fr) auto}
#test .ts-orow.o{grid-template-columns:26px minmax(0,1fr) auto}
#test .ts-ok{width:40px;min-height:40px;padding:0;border-radius:10px;background:var(--soft);color:var(--mut);border:2px solid var(--line);font-weight:700}
#test .ts-ok.on{background:var(--ok);border-color:var(--ok);color:#fff}
#test .ts-ok.sq{border-radius:6px}
#test .ts-run{display:grid;grid-template-columns:minmax(0,1fr) 230px;gap:20px;align-items:start}
#test .ts-top{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:space-between;margin-bottom:10px}
#test .ts-tm{font:600 22px/1 'Geist Mono',ui-monospace,monospace;font-variant-numeric:tabular-nums}
#test .ts-tm.low{color:var(--bad)}
#test .ts-nav{display:grid;grid-template-columns:repeat(auto-fill,minmax(38px,1fr));gap:5px}
#test .ts-nav button{min-height:38px;padding:0;background:var(--soft);color:var(--ink);font:600 14px 'Geist Mono',monospace;position:relative;border:2px solid transparent}
#test .ts-nav button.an{background:color-mix(in srgb,var(--info) 22%,var(--card))}
#test .ts-nav button.cu{border-color:var(--acc)}
#test .ts-nav button.fl::after{content:'';position:absolute;top:3px;right:3px;width:7px;height:7px;border-radius:50%;background:var(--warn)}
#test .ts-nav button.ok{background:color-mix(in srgb,var(--ok) 25%,var(--card))}
#test .ts-nav button.no{background:color-mix(in srgb,var(--bad) 20%,var(--card))}
#test .ts-nav button.part{background:color-mix(in srgb,var(--warn) 25%,var(--card))}
#test .ts-q{border:1px solid var(--line);border-radius:var(--r);padding:16px;margin-bottom:12px}
#test .ts-qh{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between;margin-bottom:8px;font-size:14px;color:var(--mut)}
#test .ts-qt{font-size:18px;font-weight:600;margin:0 0 12px;overflow-wrap:anywhere}
#test .ts-op{display:flex;width:100%;text-align:left;align-items:center;gap:10px;background:var(--card);color:var(--ink);border:2px solid var(--line);font-weight:500;white-space:normal;margin-bottom:6px;padding:8px 12px;line-height:1.35}
#test .ts-op:hover{background:var(--soft)}
#test .ts-op .lt{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:var(--soft);font:700 13px 'Geist Mono',monospace}
#test .ts-op.sq .lt{border-radius:7px}
#test .ts-op.on{border-color:var(--acc);background:var(--accs)}
#test .ts-op.on .lt{background:var(--accb,var(--acc));color:#fff}
#test .ts-op.ok{border-color:var(--ok);background:color-mix(in srgb,var(--ok) 14%,var(--card))}
#test .ts-op.no{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 12%,var(--card))}
#test .ts-op:disabled{opacity:1;cursor:default}
#test .ts-tf{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#test .ts-tf .ts-op{justify-content:center;margin:0}
#test .ts-mt{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:8px;align-items:center;margin-bottom:6px}
#test .ts-mt span{overflow-wrap:anywhere}
#test .ts-or{display:grid;grid-template-columns:28px minmax(0,1fr) auto auto;gap:6px;align-items:center;background:var(--soft);border-radius:10px;padding:4px 6px 4px 10px;margin-bottom:6px}
#test .ts-or b{font:600 13px 'Geist Mono',monospace;color:var(--mut)}
#test .ts-or button{min-height:38px;width:40px;padding:0;background:var(--card);color:var(--ink);border:1px solid var(--line)}
#test .ts-fb{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:15px}
#test .ts-fb.ok{background:color-mix(in srgb,var(--ok) 14%,var(--card))}
#test .ts-fb.no{background:color-mix(in srgb,var(--bad) 12%,var(--card))}
#test .ts-fb.part{background:color-mix(in srgb,var(--warn) 16%,var(--card))}
#test .ts-fb.skip{background:var(--soft)}
#test .ts-res .big{color:var(--acc)}
#test .ts-rv li{display:block;padding:10px 0}
#test .ts-rv .ln{display:grid;grid-template-columns:110px minmax(0,1fr);gap:6px;font-size:14px;margin-top:4px}
#test .ts-rv .ln span:first-child{color:var(--mut)}
#test .ts-flash{min-height:220px;display:flex;flex-direction:column;justify-content:center;border:2px solid var(--line);border-radius:16px;padding:20px;text-align:center}
#test .ts-flash .ts-qt{font-size:21px}
#test .ts-ans{background:color-mix(in srgb,var(--ok) 12%,var(--card));border-radius:12px;padding:12px;margin-top:12px;text-align:left}
#test .ts-prv li{display:block;padding:8px 0}
#test .ts-sheet{background:#fff;color:#111;border:1px solid var(--line);border-radius:10px;padding:24px;font-size:15px;line-height:1.45}
#test .ts-sheet h3{margin:0 0 6px;color:#111}
#test .ts-sheet .meta{display:flex;flex-wrap:wrap;gap:6px 24px;margin:10px 0 16px;font-size:14px}
#test .ts-sheet .meta span{border-bottom:1px solid #999;min-width:150px;display:inline-block}
#test .ts-sheet ol{padding-left:22px;margin:0}
#test .ts-sheet li{margin-bottom:12px;break-inside:avoid}
#test .ts-sheet .op{display:block;margin-left:6px}
#test .ts-sheet .line{display:block;border-bottom:1px solid #999;height:24px;max-width:340px}
#test .ts-bub{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:4px 16px;margin-top:8px}
#test .ts-bub div{display:flex;flex-wrap:wrap;gap:5px;align-items:center;font:500 13px 'Geist Mono',monospace}
#test .ts-bub b{width:26px;text-align:right}
#test .ts-bub i{width:20px;height:20px;border:1.5px solid #333;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:10px}
#test .ts-pg{break-before:page;margin-top:22px;padding-top:14px;border-top:2px dashed #bbb}
#test .ts-cnt{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:13px;color:var(--mut)}
@media print{body:has(#test:not([hidden]) .ts-sheet) *{visibility:hidden!important}body:has(#test:not([hidden]) .ts-sheet) #test .ts-sheet,body:has(#test:not([hidden]) .ts-sheet) #test .ts-sheet *{visibility:visible!important}#test .ts-sheet{position:absolute;left:0;top:0;width:100%;border:0;padding:0}}
@media(max-width:900px){#test .ts-run{grid-template-columns:minmax(0,1fr)}}
@media(max-width:520px){#test .ts-rv .ln{grid-template-columns:minmax(0,1fr)}#test .ts-mt{grid-template-columns:minmax(0,1fr)}#test .ts-ql li{grid-template-columns:22px minmax(0,1fr)}#test .ts-ql .act{grid-column:1/-1}#test .ts-sheet{padding:14px}#test .ts-qt{font-size:17px}}
</style>`;

/* ---------- umumiy ---------- */
function render(){if(!el)return;el.innerHTML=CSS+`<div class="head"><div><h2>Test tuzish</h2><p class="sub">Savollar to‘plamini yarating, matndan import qiling, yeching va natijalarni kuzating. 6 xil savol turi, vaqt chegarasi va chop etish.</p></div></div>
 <div class="seg ts-tabs" role="tablist" id="ts-tabs" aria-label="Test bo‘limlari">${TABS.map(([k,l])=>`<button type="button" role="tab" data-a="tab" data-t="${k}" class="${st.ui.tab==k?'on':''}" aria-selected="${st.ui.tab==k}">${l}${k=='take'&&st.run&&!st.run.done?' •':''}</button>`).join('')}</div><div id="ts-body" role="tabpanel"></div>`;draw()}
function draw(){const B=$('ts-body');if(!B)return;({list:drawList,edit:drawEdit,take:drawTake,study:drawStudy,imp:drawImp,stat:drawStat,print:drawPrint})[st.ui.tab](B);syncClock()}
function setTab(t){if(!TABS.some(x=>x[0]==t))return;st.ui.tab=t;$$('#ts-tabs button',el).forEach(b=>{const on=b.dataset.t==t;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});draw();save()}
const testSel=(id,v,lbl)=>`<label class="f" style="flex:1 1 240px;min-width:0">${lbl||'Test'}<select data-f="${id}">${st.tests.map(t=>`<option value="${esc(t.id)}" ${t.id==v?'selected':''}>${esc(t.name)} (${t.q.length})</option>`).join('')}</select></label>`;
const noTests='<div class="empty">Hali test yo‘q. “Testlar” bo‘limida yangisini yarating yoki matndan import qiling.</div>';
function bestOf(tid){const h=st.hist.filter(x=>x.tid==tid);return h.length?{n:h.length,best:Math.max(...h.map(x=>x.pct)),last:h[h.length-1].pct}:null}

/* ---------- 1. testlar ro‘yxati ---------- */
function drawList(B){const cats=[...new Set(st.tests.map(t=>t.cat).filter(Boolean))].sort();
 B.innerHTML=`<div class="row between" style="margin-bottom:12px"><div class="row tight"><button type="button" data-a="tnew">Yangi test</button><button type="button" class="ghost" data-a="tab" data-t="imp">Matndan import</button></div><input id="ts-q" data-f="q" value="${esc(st.ui.q)}" placeholder="Test yoki savol qidirish" aria-label="Test qidirish" style="max-width:300px" autocomplete="off"></div>
 ${cats.length?`<div class="chips" style="margin-bottom:12px"><button type="button" class="chip${!st.ui.cat?' on':''}" data-a="cat" data-v="">Hammasi</button>${cats.map(c=>`<button type="button" class="chip${st.ui.cat==c?' on':''}" data-a="cat" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>`:''}
 <div id="ts-ll"></div>${st.tests.some(t=>t.id=='s-geo')&&st.tests.some(t=>t.id=='s-mat')?'':'<p class="small muted" style="margin-top:14px"><button type="button" class="link" data-a="samples">Namuna testlarni qayta qo‘shish</button></p>'}`;drawLL()}
function drawLL(){const L=$('ts-ll');if(!L)return;const q=st.ui.q.toLowerCase().trim();
 const list=st.tests.filter(t=>(!st.ui.cat||t.cat==st.ui.cat)&&(!q||(t.name+' '+t.cat+' '+t.desc+' '+(t.tags||[]).join(' ')+' '+t.q.map(x=>x.text).join(' ')).toLowerCase().includes(q)));
 L.innerHTML=list.length?`<div class="ts-cards">${list.map(t=>{const b=bestOf(t.id);const types=[...new Set(t.q.map(x=>x.t))];return`<div class="ts-card${t.id==st.ui.cur?' on':''}"><div class="row between" style="align-items:flex-start;flex-wrap:nowrap"><h4>${esc(t.name)}</h4>${t.cat?`<span class="tag">${esc(t.cat)}</span>`:''}</div>
  ${t.desc?`<span class="small muted">${esc(t.desc)}</span>`:''}<div class="ts-cnt"><span>${t.q.length} ta savol</span><span>${num(totPts(t))} ball</span>${b?`<span>${b.n} urinish · eng yaxshi ${num(b.best)}%</span>`:'<span>hali yechilmagan</span>'}</div>
  <div class="ts-cnt">${types.map(x=>`<span class="tag">${QTN[x]}</span>`).join(' ')}</div>
  <div class="row" style="margin-top:auto;padding-top:6px"><button type="button" class="sm" data-a="take" data-id="${esc(t.id)}" ${t.q.length?'':'disabled'}>Yechish</button><button type="button" class="ghost sm" data-a="study" data-id="${esc(t.id)}" ${t.q.length?'':'disabled'}>O‘rganish</button><button type="button" class="ghost sm" data-a="edit" data-id="${esc(t.id)}">Tahrirlash</button><button type="button" class="ghost sm" data-a="tmore" data-id="${esc(t.id)}" aria-label="Boshqa amallar">…</button></div></div>`}).join('')}</div>`:(st.tests.length?'<div class="empty">Hech narsa topilmadi.</div>':noTests)}
async function tMore(id){const t=tById(id);if(!t)return;const v=await modal(t.name,'<p class="muted small" style="margin-top:0">Ushbu test bilan qanday amal bajarilsin?</p>',[{label:'Yopish',value:null,cls:'ghost'},{label:'O‘chirish',value:'del',cls:'danger'},{label:'Nusxa yaratish',value:'dup',cls:'ghost'},{label:'Matn sifatida nusxalash',value:'txt'}]);
 if(v=='txt'){copy(toText(t));return}
 if(v=='dup'){const c=JSON.parse(JSON.stringify(t));c.id=uid();c.name=t.name+' (nusxa)';c.q.forEach(q=>q.id=uid()+Math.random().toString(36).slice(2,5));c.c=c.u=Date.now();st.tests.push(c);st.ui.cur=c.id;save();draw();toast('Nusxa yaratildi');return}
 if(v=='del'){if(!await confirmBox(`“${t.name}” testi (${t.q.length} ta savol) o‘chirilsinmi? Natijalar tarixi saqlanib qoladi.`,'O‘chirish',true))return;const i=st.tests.indexOf(t);st.tests.splice(i,1);if(st.run&&st.run.tid==id)st.run=null;if(st.ui.cur==id)st.ui.cur=st.tests[0]?st.tests[0].id:'';save();draw();
  toast('Test o‘chirildi',{undo:()=>{st.tests.splice(i,0,t);save();draw()}})}}

/* ---------- 2. tahrirlash ---------- */
function blankQ(t){const q={id:uid(),t,text:'',pts:1,exp:'',tags:[]};if(t=='one'||t=='multi'){q.opts=['','','',''];q.ok=[]}if(t=='tf')q.tf=true;if(t=='short'){q.acc=[''];q.cs=false}if(t=='match')q.pairs=[['',''],['',''],['','']];if(t=='order')q.items=['','',''];return q}
function convQ(q,t){const n=blankQ(t);n.id=q.id;n.text=q.text;n.pts=q.pts;n.exp=q.exp;n.tags=q.tags;
 if((t=='one'||t=='multi')&&q.opts){n.opts=q.opts.slice();n.ok=t=='one'?q.ok.slice(0,1):q.ok.slice()}
 if((t=='one'||t=='multi')&&q.items){n.opts=q.items.slice();n.ok=[]}
 if(t=='order'&&q.opts)n.items=q.opts.slice();
 if(t=='short'&&q.opts&&q.ok&&q.ok.length)n.acc=[q.opts[q.ok[0]]];
 return n}
function drawEdit(B){const T=cur();if(!T){B.innerHTML=noTests+'<div class="row" style="justify-content:center;margin-top:12px"><button type="button" data-a="tnew">Yangi test</button></div>';return}
 const cats=[...new Set(st.tests.map(t=>t.cat).filter(Boolean))];
 B.innerHTML=`<div class="row" style="margin-bottom:12px">${testSel('tsel',T.id,'Tahrirlanayotgan test')}</div>
 <div class="grid g2"><label class="f">Test nomi<input data-f="tname" value="${esc(T.name)}" maxlength="80" autocomplete="off"></label><label class="f">Toifa (fan)<input data-f="tcat" value="${esc(T.cat)}" list="ts-cats" maxlength="40" autocomplete="off"><datalist id="ts-cats">${cats.map(c=>`<option value="${esc(c)}">`).join('')}</datalist></label></div>
 <label class="f" style="margin-top:10px">Tavsif<input data-f="tdesc" value="${esc(T.desc)}" maxlength="200" autocomplete="off"></label>
 <div class="row between" style="margin:18px 0 6px"><h3 style="margin:0">Savollar · ${T.q.length} ta · ${num(totPts(T))} ball</h3><div class="row tight"><select data-f="newt" aria-label="Yangi savol turi" style="width:auto">${QT.map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select><button type="button" data-a="qadd">Savol qo‘shish</button></div></div>
 ${st.ui.edQ==='new'?edForm():''}
 ${T.q.length?`<ol class="ts-ql">${T.q.map((q,i)=>st.ui.edQ===i?`<li style="display:block">${edForm()}</li>`:`<li><span class="no">${i+1}</span><div style="min-width:0"><div class="tx">${esc(q.text)}</div><div class="ts-cnt"><span class="tag">${QTN[q.t]}</span><span>${num(+q.pts||1)} ball</span>${q.exp?'<span>izohli</span>':''}${(q.tags||[]).map(x=>`<span>#${esc(x)}</span>`).join('')}</div></div>
  <div class="act"><button type="button" class="ghost" data-a="qed" data-i="${i}">Tahrirlash</button><button type="button" class="ghost" data-a="qmv" data-i="${i}" data-d="-1" ${i?'':'disabled'} aria-label="Yuqoriga">↑</button><button type="button" class="ghost" data-a="qmv" data-i="${i}" data-d="1" ${i<T.q.length-1?'':'disabled'} aria-label="Pastga">↓</button><button type="button" class="ghost" data-a="qdup" data-i="${i}" aria-label="Nusxa">⧉</button><button type="button" class="x" data-a="qdel" data-i="${i}" aria-label="O‘chirish">×</button></div></li>`).join('')}</ol>`:(st.ui.edQ==='new'?'':'<div class="empty">Savollar yo‘q. Yuqoridan turini tanlab “Savol qo‘shish”ni bosing yoki matndan import qiling.</div>')}`}
function edForm(){const q=ED;if(!q)return'';const t=q.t;let body='';
 if(t=='one'||t=='multi'){body=`<span class="small muted">${t=='one'?'To‘g‘ri variantni belgilang (bitta).':'Barcha to‘g‘ri variantlarni belgilang.'}</span>${q.opts.map((o,j)=>`<div class="ts-orow"><button type="button" class="ts-ok${t=='multi'?' sq':''}${q.ok.includes(j)?' on':''}" data-a="edok" data-j="${j}" aria-pressed="${q.ok.includes(j)}" aria-label="${LET[j]} variant to‘g‘ri">${LET[j]}</button><input data-f="opt" data-j="${j}" value="${esc(o)}" placeholder="${LET[j]} variant" aria-label="${LET[j]} variant" autocomplete="off"><button type="button" class="x" data-a="edrm" data-j="${j}" aria-label="Variantni o‘chirish" ${q.opts.length>2?'':'disabled'}>×</button></div>`).join('')}<button type="button" class="ghost sm" data-a="edadd" ${q.opts.length>=12?'disabled':''}>Variant qo‘shish</button>`}
 if(t=='tf')body=`<div class="seg" role="radiogroup" aria-label="To‘g‘ri javob"><button type="button" role="radio" aria-checked="${q.tf}" class="${q.tf?'on':''}" data-a="edtf" data-v="1">To‘g‘ri</button><button type="button" role="radio" aria-checked="${!q.tf}" class="${!q.tf?'on':''}" data-a="edtf" data-v="0">Noto‘g‘ri</button></div>`;
 if(t=='short')body=`<label class="f">Qabul qilinadigan javoblar (har biri yangi qatorda)<textarea data-f="acc" style="min-height:90px">${esc(q.acc.join('\n'))}</textarea><span class="hint">Tekshirishda bo‘shliqlar, oxiridagi nuqta va tutuq belgilari turi (‘ ’ ʻ) hisobga olinmaydi. 0,5 va 0.5 bir xil.</span></label><label class="ck"><input type="checkbox" data-fc="cs" ${q.cs?'checked':''}>Katta-kichik harf farqlansin</label>`;
 if(t=='match')body=`<span class="small muted">Chap va o‘ng ustun to‘g‘ri juftlarini yozing — yechishda o‘ng ustun aralashtiriladi.</span>${q.pairs.map((p,j)=>`<div class="ts-orow m"><input data-f="pl" data-j="${j}" value="${esc(p[0])}" placeholder="Chap ${j+1}" aria-label="Chap ${j+1}" autocomplete="off"><span class="muted">=</span><input data-f="pr" data-j="${j}" value="${esc(p[1])}" placeholder="O‘ng ${j+1}" aria-label="O‘ng ${j+1}" autocomplete="off"><button type="button" class="x" data-a="edrm" data-j="${j}" aria-label="Juftlikni o‘chirish" ${q.pairs.length>2?'':'disabled'}>×</button></div>`).join('')}<button type="button" class="ghost sm" data-a="edadd" ${q.pairs.length>=12?'disabled':''}>Juftlik qo‘shish</button>`;
 if(t=='order')body=`<span class="small muted">Elementlarni to‘g‘ri tartibda yozing — yechishda ular aralashtiriladi.</span>${q.items.map((x,j)=>`<div class="ts-orow o"><b class="mono muted">${j+1}</b><input data-f="it" data-j="${j}" value="${esc(x)}" placeholder="${j+1}-element" aria-label="${j+1}-element" autocomplete="off"><div class="row tight" style="flex-wrap:nowrap"><button type="button" class="ghost sm" data-a="edmv" data-j="${j}" data-d="-1" ${j?'':'disabled'} aria-label="Yuqoriga">↑</button><button type="button" class="x" data-a="edrm" data-j="${j}" aria-label="O‘chirish" ${q.items.length>2?'':'disabled'}>×</button></div></div>`).join('')}<button type="button" class="ghost sm" data-a="edadd" ${q.items.length>=12?'disabled':''}>Element qo‘shish</button>`;
 return`<div class="ts-ed" id="ts-ed"><div class="row between" style="margin-bottom:10px"><b>${st.ui.edQ==='new'?'Yangi savol':(st.ui.edQ+1)+'-savolni tahrirlash'}</b><select data-f="edtype" aria-label="Savol turi" style="width:auto">${QT.map(([k,l])=>`<option value="${k}" ${k==t?'selected':''}>${l}</option>`).join('')}</select></div>
 <label class="f">Savol matni<textarea data-f="text" style="min-height:70px" placeholder="Savolni yozing">${esc(q.text)}</textarea></label><div class="stack" style="margin-top:10px">${body}</div>
 <div class="grid g3" style="margin-top:12px"><label class="f">Ball<input data-f="pts" inputmode="decimal" value="${esc(String(q.pts).replace('.',','))}" autocomplete="off"></label><label class="f">Teglar (vergul bilan)<input data-f="tags" value="${esc((q.tags||[]).join(', '))}" autocomplete="off"></label></div>
 <label class="f" style="margin-top:10px">Izoh (javobdan keyin ko‘rsatiladi)<textarea data-f="exp" style="min-height:60px">${esc(q.exp)}</textarea></label>
 <div class="row" style="margin-top:12px"><button type="button" data-a="edsave">Saqlash</button><button type="button" class="ghost" data-a="edcancel">Bekor qilish</button><span class="small bad" id="ts-ederr" role="alert"></span></div></div>`}
function edSave(){const T=cur();if(!T||!ED)return;const q=Object.assign({},ED);q.pts=parseFloat(String(q.pts).replace(',','.'));if(!(q.pts>0))q.pts=1;
 const v=validQ(q);if(v){const e=$('ts-ederr');if(e)e.textContent=v;toast('Saqlanmadi: '+v);return false}
 const c=cleanQ(q);if(st.ui.edQ==='new')T.q.push(c);else T.q[st.ui.edQ]=c;T.u=Date.now();st.ui.edQ=null;ED=null;save();draw();toast('Savol saqlandi');return true}

/* ---------- 3. yechish ---------- */
const R=()=>st.run;
function flush(){const r=st&&st.run;if(r&&runAt){r.used+=Date.now()-runAt;runAt=0}}
const used=()=>{const r=R();return r?r.used+(runAt?Date.now()-runAt:0):0};
function syncClock(){const r=R();const run=!!(r&&!r.done&&visible&&st.ui.tab=='take'&&!(typeof document!='undefined'&&document.hidden));
 if(run){if(!runAt)runAt=Date.now();if(!tickT)tickT=setInterval(tick,1000);if(r.limit&&used()>=r.limit)tick()}else{flush();if(tickT){clearInterval(tickT);tickT=null}}}
function tick(){const r=R();if(!r)return;const u=used();const e=$('ts-tm');if(r.limit){const left=r.limit-u;if(e){e.textContent=fmtT(left);e.classList.toggle('low',left<60000)}if(left<=0){toast('Vaqt tugadi — test yakunlandi');finishRun()}}else if(e)e.textContent=fmtT(u)}
function startRun(tid,qids,retry){const T=tById(tid);if(!T)return;const o=st.opt;
 let qs=qids?T.q.filter(q=>qids.includes(q.id)):T.q.slice();if(!qids&&o.tag)qs=qs.filter(q=>(q.tags||[]).includes(o.tag));
 if(o.shufQ)shuffle(qs);if(!qids&&o.count>0)qs=qs.slice(0,o.count);if(!qs.length){toast('Tanlangan shartlarga mos savol yo‘q');return}
 const oo={},mo={},ans={};
 qs.forEach(q=>{if(q.t=='one'||q.t=='multi')oo[q.id]=o.shufO?shuffle(range(q.opts.length)):range(q.opts.length);
  if(q.t=='match')mo[q.id]=shuffle(range(q.pairs.length));
  if(q.t=='order'){let a=shuffle(range(q.items.length));let g=0;while(a.every((x,i)=>x===i)&&g++<10)a=shuffle(a);ans[q.id]=a}});
 runAt=0;st.run={tid,name:T.name,qids:qs.map(q=>q.id),oo,mo,ans,touch:{},flag:{},chk:{},i:0,view:o.view,limit:o.time*60000,used:0,instant:o.instant,partial:o.partial,pass:o.pass,done:false,res:null,retry:!!retry,at:Date.now()};
 st.ui.tab='take';save();render()}
const runQs=()=>{const r=R();const T=r&&tById(r.tid);if(!T)return[];return r.qids.map(id=>T.q.find(q=>q.id==id)).filter(Boolean)};
function answered(q,r){const a=r.ans[q.id];if(q.t=='order')return!!r.touch[q.id];if(a==null)return false;if(q.t=='short')return String(a).trim()!=='';if(q.t=='multi')return a.length>0;if(q.t=='match')return a.some(x=>x!=null&&x>=0);return true}
function finishRun(){const r=R();if(!r||r.done)return;flush();r.done=true;syncClock();const qs=runQs();const A=Object.assign({},r.ans);qs.forEach(q=>{if(q.t=='order'&&!r.touch[q.id])A[q.id]=null});const res=scoreAll(qs,A,r.partial);r.res=res;st.ui.rvWrong=false;
 st.hist.push({id:uid(),tid:r.tid,tn:r.name,d:today(),at:Date.now(),s:res.s,m:res.m,pct:res.pct,dur:r.used,n:qs.length,retry:r.retry,per:res.per.map(p=>[p.id,p.st])});if(st.hist.length>300)st.hist=st.hist.slice(-300);
 save();render()}
async function askFinish(){const r=R();if(!r)return;const qs=runQs();const un=qs.filter(q=>!answered(q,r)).length;const fl=Object.keys(r.flag).filter(k=>r.flag[k]).length;
 if((un||fl)&&!await confirmBox(`${un?un+' ta savolga javob berilmagan. ':''}${fl?fl+' ta savol belgilab qo‘yilgan. ':''}Testni yakunlaysizmi?`,'Yakunlash'))return;finishRun()}
function drawTake(B){const r=R();if(!st.tests.length){B.innerHTML=noTests;return}
 if(!r){drawSetup(B);return}
 if(r.done){drawResult(B);return}
 const qs=runQs();if(!qs.length){st.run=null;drawSetup(B);return}
 if(r.i>=qs.length)r.i=qs.length-1;const an=qs.filter(q=>answered(q,r)).length;const lim=r.limit;
 B.innerHTML=`<div class="ts-top"><div><b>${esc(r.name)}</b>${r.retry?' <span class="tag acc">xatolar ustida ishlash</span>':''}<div class="small muted">${an}/${qs.length} ta javob berildi</div></div><div class="row tight"><span class="ts-tm" id="ts-tm" aria-label="${lim?'Qolgan vaqt':'O‘tgan vaqt'}">${fmtT(lim?lim-used():used())}</span><button type="button" data-a="finish">Yakunlash</button></div></div>
 <div class="track" style="margin-bottom:14px" role="progressbar" aria-valuemin="0" aria-valuemax="${qs.length}" aria-valuenow="${an}"><i style="width:${an/qs.length*100}%"></i></div>
 <div class="ts-run"><div id="ts-qs">${r.view=='all'?qs.map((q,i)=>qHtml(q,i,r)).join(''):qHtml(qs[r.i],r.i,r)+`<div class="row between"><button type="button" class="ghost" data-a="prev" ${r.i?'':'disabled'}>‹ Oldingi</button>${r.i<qs.length-1?'<button type="button" data-a="next">Keyingi ›</button>':'<button type="button" data-a="finish">Yakunlash</button>'}</div>`}</div>
 <div class="box"><b class="small">Savollar</b><div class="ts-nav" style="margin-top:8px">${qs.map((q,i)=>`<button type="button" data-a="go" data-i="${i}" class="${answered(q,r)?'an':''}${r.flag[q.id]?' fl':''}${r.view=='one'&&i==r.i?' cu':''}" aria-label="${i+1}-savol${answered(q,r)?', javob berilgan':''}${r.flag[q.id]?', belgilangan':''}">${i+1}</button>`).join('')}</div>
 <div class="ts-cnt" style="margin-top:10px"><span><i class="dotc" style="background:color-mix(in srgb,var(--info) 40%,var(--card))"></i> javob berilgan</span><span><i class="dotc" style="background:var(--warn)"></i> belgilangan</span></div>
 <div class="row" style="margin-top:10px"><button type="button" class="ghost sm" data-a="view">${r.view=='one'?'Hammasini bir sahifada':'Bittadan ko‘rsatish'}</button><button type="button" class="danger sm" data-a="abort">To‘xtatish</button></div>
 <p class="tiny muted" style="margin:8px 0 0"><kbd>←</kbd> <kbd>→</kbd> savollar, <kbd>1</kbd>–<kbd>9</kbd> variant, <kbd>F</kbd> belgilash</p></div></div>`}
function qHtml(q,i,r,review){const a=r.ans[q.id];const checked=review||(r.instant&&r.chk[q.id]);const lock=checked?'disabled':'';const g=checked?grade(q,a,r.partial):null;let b='';
 if(q.t=='one'||q.t=='multi'){const ord=r.oo[q.id]||range(q.opts.length);const sel=q.t=='one'?[a]:(a||[]);
  b=(q.t=='multi'?'<p class="small muted" style="margin:-6px 0 8px">Bir nechta to‘g‘ri javob bo‘lishi mumkin.</p>':'')+ord.map((j,k)=>{const on=sel.includes(j);const cls=checked?(q.ok.includes(j)?' ok':on?' no':''):'';return`<button type="button" class="ts-op${q.t=='multi'?' sq':''}${on?' on':''}${cls}" data-a="pick" data-q="${q.id}" data-v="${j}" ${lock} aria-pressed="${on}"><span class="lt">${LET[k]}</span><span>${esc(q.opts[j])}</span></button>`}).join('')}
 if(q.t=='tf')b=`<div class="ts-tf">${[[true,'To‘g‘ri'],[false,'Noto‘g‘ri']].map(([v,l])=>{const on=a===v;const cls=checked?(q.tf===v?' ok':on?' no':''):'';return`<button type="button" class="ts-op${on?' on':''}${cls}" data-a="pick" data-q="${q.id}" data-v="${v?1:0}" ${lock} aria-pressed="${on}">${l}</button>`}).join('')}</div>`;
 if(q.t=='short')b=`<input data-f="ans" data-q="${q.id}" value="${esc(a||'')}" placeholder="Javobingizni yozing" aria-label="${i+1}-savol javobi" autocomplete="off" ${lock}>`;
 if(q.t=='match'){const mo=r.mo[q.id]||range(q.pairs.length);const aa=a||[];b=q.pairs.map((p,j)=>`<div class="ts-mt"><span><b>${esc(p[0])}</b></span><select data-f="match" data-q="${q.id}" data-j="${j}" ${lock} aria-label="${esc(p[0])} — juftini tanlang"><option value="-1">— tanlang —</option>${mo.map(k=>`<option value="${k}" ${+aa[j]===k&&aa[j]!=null?'selected':''}>${esc(q.pairs[k][1])}</option>`).join('')}</select></div>`).join('')}
 if(q.t=='order'){const ord=a||range(q.items.length);b=ord.map((k,pos)=>`<div class="ts-or"><b>${pos+1}</b><span>${esc(q.items[k])}</span><button type="button" data-a="omv" data-q="${q.id}" data-j="${pos}" data-d="-1" ${pos&&!checked?'':'disabled'} aria-label="Yuqoriga">↑</button><button type="button" data-a="omv" data-q="${q.id}" data-j="${pos}" data-d="1" ${pos<ord.length-1&&!checked?'':'disabled'} aria-label="Pastga">↓</button></div>`).join('')}
 const fb=g?`<div class="ts-fb ${g.st}"><b>${g.st=='ok'?'To‘g‘ri':g.st=='part'?'Qisman to‘g‘ri':g.st=='skip'?'Javob berilmagan':'Noto‘g‘ri'}</b> · ${num(g.s)} / ${num(g.m)} ball${g.st!='ok'?`<br><span class="small">To‘g‘ri javob: ${esc(rightText(q))}</span>`:''}${q.exp?`<br><span class="small">${nl(q.exp)}</span>`:''}</div>`:'';
 const chkBtn=r.instant&&!checked&&!review?`<div class="row" style="margin-top:10px"><button type="button" class="ghost sm" data-a="chk" data-q="${q.id}" ${answered(q,r)?'':'disabled'}>Tekshirish</button></div>`:'';
 return`<div class="ts-q" id="tsq-${i}"><div class="ts-qh"><span>${i+1}-savol · ${num(+q.pts||1)} ball · ${QTN[q.t]}</span>${review?'':`<button type="button" class="ghost sm" data-a="flag" data-q="${q.id}" aria-pressed="${!!r.flag[q.id]}">${r.flag[q.id]?'Belgilangan ⚑':'Belgilash ⚐'}</button>`}</div><p class="ts-qt">${nl(q.text)}</p>${b}${chkBtn}${fb}</div>`}
function rightText(q){if(q.t=='one'||q.t=='multi')return q.ok.map(j=>q.opts[j]).join('; ');if(q.t=='tf')return q.tf?'To‘g‘ri':'Noto‘g‘ri';if(q.t=='short')return q.acc.join(' yoki ');if(q.t=='match')return q.pairs.map(p=>p[0]+' → '+p[1]).join('; ');if(q.t=='order')return q.items.join(' → ');return''}
function ansText(q,a,r){if(r&&q.t=='order'&&!r.touch[q.id])return'—';if(a==null||a===''||(Array.isArray(a)&&!a.length))return'—';
 if(q.t=='one')return q.opts[a]||'—';if(q.t=='multi')return a.map(j=>q.opts[j]).join('; ');if(q.t=='tf')return a?'To‘g‘ri':'Noto‘g‘ri';if(q.t=='short')return String(a);
 if(q.t=='match')return q.pairs.map((p,j)=>p[0]+' → '+(a[j]!=null&&a[j]>=0&&q.pairs[a[j]]?q.pairs[a[j]][1]:'—')).join('; ');if(q.t=='order')return a.map(k=>q.items[k]).join(' → ');return'—'}
function drawSetup(B){const o=st.opt;const T=cur()||st.tests[0];if(T&&st.ui.cur!=T.id)st.ui.cur=T.id;const tags=[...new Set(T.q.flatMap(q=>q.tags||[]))].sort();const b=bestOf(T.id);
 const ck=(k,t)=>`<label class="ck"><input type="checkbox" data-o="${k}" ${o[k]?'checked':''}>${t}</label>`;
 B.innerHTML=`<div class="split"><div class="box stack">${testSel('tsel',T.id)}
 <div class="ts-cnt"><span>${T.q.length} ta savol</span><span>${num(totPts(T))} ball</span>${b?`<span>${b.n} urinish · oxirgisi ${num(b.last)}% · eng yaxshi ${num(b.best)}%</span>`:''}</div>
 <div class="grid g3"><label class="f">Vaqt chegarasi<select data-o="time">${[0,5,10,15,20,30,45,60,90].map(m=>`<option value="${m}" ${o.time==m?'selected':''}>${m?m+' daqiqa':'Cheklanmagan'}</option>`).join('')}</select></label>
 <label class="f">Savollar soni<select data-o="count">${[0,5,10,15,20,25,30,50].map(m=>`<option value="${m}" ${o.count==m?'selected':''}>${m?m+' ta (tasodifiy)':'Barchasi'}</option>`).join('')}</select></label>
 <label class="f">O‘tish chegarasi<select data-o="pass">${[50,55,60,70,80,90].map(m=>`<option value="${m}" ${o.pass==m?'selected':''}>${m}%</option>`).join('')}</select></label>
 ${tags.length?`<label class="f">Teg bo‘yicha<select data-o="tag"><option value="">Barcha savollar</option>${tags.map(x=>`<option value="${esc(x)}" ${o.tag==x?'selected':''}>#${esc(x)}</option>`).join('')}</select></label>`:''}</div>
 <div><span class="small muted">Ko‘rinish</span><div class="seg" role="radiogroup" aria-label="Ko‘rinish" style="display:flex;margin-top:4px">${[['one','Bittadan'],['all','Hammasi bir sahifada']].map(([v,l])=>`<button type="button" role="radio" aria-checked="${o.view==v}" class="${o.view==v?'on':''}" data-a="optv" data-v="${v}">${l}</button>`).join('')}</div></div>
 ${ck('shufQ','Savollarni aralashtirish')}${ck('shufO','Variantlarni aralashtirish')}${ck('instant','Har savoldan keyin javobni tekshirish')}${ck('partial','Qisman ball (bir nechta javob, moslashtirish, tartiblash)')}
 <div class="row"><button type="button" data-a="start" ${T.q.length?'':'disabled'}>Testni boshlash</button><button type="button" class="ghost" data-a="study" data-id="${esc(T.id)}">O‘rganish rejimi</button></div></div>
 <div><h3 style="margin-top:0">Baholash</h3><table><tr><th>Foiz</th><th>Baho</th></tr>${[['86–100%','5 — A’lo'],['71–85%','4 — Yaxshi'],['56–70%','3 — Qoniqarli'],['0–55%','2 — Qoniqarsiz']].map(x=>`<tr><td>${x[0]}</td><td>${x[1]}</td></tr>`).join('')}</table>
 <p class="small muted">Qisman ball: bir nechta javobli savolda (to‘g‘ri belgilar − noto‘g‘ri belgilar) / to‘g‘ri javoblar soni; moslashtirish va tartiblashda to‘g‘ri joylashganlar ulushi. O‘chirilsa — faqat to‘liq to‘g‘ri javob hisoblanadi.</p></div></div>`}
function drawResult(B){const r=R();const res=r.res;const qs=runQs();const cnt={ok:0,part:0,no:0,skip:0};res.per.forEach(p=>cnt[p.st]++);const pass=res.pct>=r.pass;
 const prev=st.hist.filter(h=>h.tid==r.tid).slice(-2,-1)[0];const show=qs.map((q,i)=>[q,i,res.per[i]]).filter(x=>!st.ui.rvWrong||x[2].st!='ok');
 B.innerHTML=`<div class="ts-res"><div class="row between"><div><h3 style="margin:0">${esc(r.name)}</h3><span class="small muted">${fdate(new Date(r.at))} · ${fmtT(r.used)}${r.retry?' · xatolar ustida ishlash':''}</span></div><span class="tag ${pass?'acc':''}" style="font-size:15px">${pass?'O‘tdi':'O‘tmadi'} (chegara ${r.pass}%)</span></div>
 <div class="grid" style="margin:14px 0"><div class="stat hi"><small>Natija</small><b>${num(res.pct)}%</b><small>${num(res.s)} / ${num(res.m)} ball</small></div><div class="stat"><small>Baho</small><b>${res.grade[0]} — ${res.grade[1]}</b>${prev?`<small>oldingi urinish: ${num(prev.pct)}%</small>`:''}</div><div class="stat"><small>To‘g‘ri / qisman</small><b>${cnt.ok} / ${cnt.part}</b><small>${qs.length} ta savoldan</small></div><div class="stat"><small>Xato / javobsiz</small><b>${cnt.no} / ${cnt.skip}</b></div></div>
 <div class="ts-nav" style="margin-bottom:14px">${qs.map((q,i)=>`<button type="button" class="${res.per[i].st}" data-a="rvgo" data-i="${i}" aria-label="${i+1}-savol: ${({ok:'to‘g‘ri',part:'qisman',no:'xato',skip:'javobsiz'})[res.per[i].st]}">${i+1}</button>`).join('')}</div>
 <div class="row" style="margin-bottom:12px">${cnt.ok<qs.length?`<button type="button" data-a="retry">Xatolar ustida ishlash (${qs.length-cnt.ok})</button>`:''}<button type="button" class="ghost" data-a="again">Qayta yechish</button><button type="button" class="ghost" data-a="rcopy">Natijani nusxalash</button><button type="button" class="ghost" data-a="rnew">Boshqa test</button></div>
 <div class="row between"><h3 style="margin:8px 0">Javoblarni ko‘rib chiqish</h3><label class="ck"><input type="checkbox" data-u="rvWrong" ${st.ui.rvWrong?'checked':''}>Faqat xatolar</label></div>
 ${show.length?`<ul class="list ts-rv">${show.map(([q,i,p])=>`<li id="tsr-${i}"><div class="row" style="gap:8px;flex-wrap:nowrap;align-items:flex-start"><span class="dotc" style="margin-top:7px;background:${p.st=='ok'?'var(--ok)':p.st=='part'?'var(--warn)':p.st=='no'?'var(--bad)':'var(--mut)'}"></span><div style="min-width:0"><b>${i+1}. ${nl(q.text)}</b>
  <div class="ln"><span>Sizning javob</span><span>${esc(ansText(q,r.ans[q.id],r))}</span></div>${p.st!='ok'?`<div class="ln"><span>To‘g‘ri javob</span><span class="ok">${esc(rightText(q))}</span></div>`:''}<div class="ln"><span>Ball</span><span>${num(p.s)} / ${num(p.m)}</span></div>${q.exp?`<div class="ln"><span>Izoh</span><span>${nl(q.exp)}</span></div>`:''}</div></div></li>`).join('')}</ul>`:'<p class="muted">Hamma javoblar to‘g‘ri — barakalla!</p>'}</div>`}

/* ---------- 4. o‘rganish ---------- */
function drawStudy(B){if(!st.tests.length){B.innerHTML=noTests;return}const T=cur()||st.tests[0];
 if(!SD||SD.tid!=T.id){SD={tid:T.id,ord:T.q.map(q=>q.id),i:0,shown:false,know:{},only:false}}
 const list=SD.only?SD.ord.filter(id=>SD.know[id]!==true):SD.ord;if(SD.i>=list.length)SD.i=Math.max(0,list.length-1);
 const q=T.q.find(x=>x.id==list[SD.i]);const k=Object.values(SD.know).filter(v=>v===true).length,nk=Object.values(SD.know).filter(v=>v===false).length;
 let card='';if(!q)card=`<div class="ts-flash"><b>Hammasi o‘zlashtirildi!</b><p class="muted">Bilmagan savollaringiz qolmadi.</p><div class="row" style="justify-content:center"><button type="button" data-a="sreset">Qaytadan boshlash</button></div></div>`;
 else{let opts='';if(q.t=='one'||q.t=='multi')opts=`<div style="text-align:left;max-width:520px;margin:0 auto">${q.opts.map((o,j)=>`<div class="ts-op${SD.shown&&q.ok.includes(j)?' ok':''}" style="cursor:default"><span class="lt">${LET[j]}</span><span>${esc(o)}</span></div>`).join('')}</div>`;
  if(q.t=='match')opts=`<p class="small muted">Juftlarini toping: ${q.pairs.map(p=>esc(p[0])).join(', ')}</p>`;if(q.t=='order')opts=`<p class="small muted">Tartiblang: ${q.items.slice().sort().map(esc).join(', ')}</p>`;
  card=`<div class="ts-flash" aria-live="polite"><div class="ts-qh"><span>${SD.i+1} / ${list.length} · ${QTN[q.t]}</span>${SD.know[q.id]===true?'<span class="tag acc">bilaman</span>':SD.know[q.id]===false?'<span class="tag">takrorlash kerak</span>':''}</div><p class="ts-qt">${nl(q.text)}</p>${opts}
  ${SD.shown?`<div class="ts-ans"><b>Javob:</b> ${esc(rightText(q))}${q.exp?`<br><span class="small">${nl(q.exp)}</span>`:''}</div><div class="row" style="justify-content:center;margin-top:12px"><button type="button" class="ghost" data-a="sk" data-v="0">Bilmadim (2)</button><button type="button" data-a="sk" data-v="1">Bilardim (1)</button></div>`:`<div class="row" style="justify-content:center;margin-top:12px"><button type="button" data-a="sshow">Javobni ko‘rsatish (Space)</button></div>`}</div>`}
 B.innerHTML=`<div class="row between" style="margin-bottom:12px">${testSel('tsel',T.id)}<div class="row tight"><span class="chip">Bilaman: <b>${k}</b></span><span class="chip">Takrorlash: <b>${nk}</b></span></div></div>${card}
 <div class="row between" style="margin-top:12px"><button type="button" class="ghost" data-a="sprev" ${SD.i?'':'disabled'}>‹ Oldingi</button><div class="row tight"><button type="button" class="ghost sm" data-a="sshuf">Aralashtirish</button><label class="ck"><input type="checkbox" data-u="sonly" ${SD.only?'checked':''}>Faqat bilmaganlarim</label></div><button type="button" class="ghost" data-a="snext" ${SD.i<list.length-1?'':'disabled'}>Keyingi ›</button></div>
 <p class="tiny muted"><kbd>Space</kbd> — javobni ochish, <kbd>1</kbd> bilardim, <kbd>2</kbd> bilmadim, <kbd>←</kbd> <kbd>→</kbd> — o‘tish.</p>`}
const sList=()=>SD.only?SD.ord.filter(id=>SD.know[id]!==true):SD.ord;
function sMark(v){if(!SD)return;const id=sList()[SD.i];if(!id)return;SD.know[id]=!!v;SD.shown=false;
 if(!(SD.only&&v))SD.i++;const n=sList().length;if(SD.i>=n){SD.i=Math.max(0,n-1);if(n)toast('Oxiriga yetdingiz: '+Object.values(SD.know).filter(x=>x===true).length+' ta savolni bilasiz')}draw()}

/* ---------- 5. import / eksport ---------- */
function drawImp(B){const T=cur();const o=st.ui;const ET=tById(st.ui.eTid)||T;
 B.innerHTML=`<div class="split"><div><h3 style="margin-top:0">Matndan import</h3><textarea id="ts-imp" data-f="imp" placeholder="1. Savol matni&#10;A) variant&#10;*B) to‘g‘ri variant" style="min-height:240px" aria-label="Import matni">${esc(IMP?IMP.txt:'')}</textarea>
 <div class="row" style="margin-top:8px"><div class="seg" role="radiogroup" aria-label="Qayerga">${[['new','Yangi test'],['add','Joriy testga qo‘shish']].map(([v,l])=>`<button type="button" role="radio" aria-checked="${o.impMode==v}" class="${o.impMode==v?'on':''}" data-a="impm" data-v="${v}" ${v=='add'&&!T?'disabled':''}>${l}</button>`).join('')}</div></div>
 <div class="row" style="margin-top:8px"><button type="button" data-a="impparse">Tahlil qilish</button><button type="button" class="ghost" data-a="impex">Namunani qo‘yish</button><button type="button" class="ghost" data-a="impclr">Tozalash</button></div>
 <div id="ts-ipv" style="margin-top:12px"></div></div>
 <div><h3 style="margin-top:0">Format</h3><ul class="small stack" style="padding-left:18px;margin:0"><li>Savol raqam bilan boshlanadi: <code>1. Savol</code> yoki <code>1) Savol</code>.</li><li>Variantlar: <code>A) …</code>; to‘g‘ri variant oldiga <code>*</code> qo‘ying yoki oxiriga <code>(to‘g‘ri)</code> yozing. Bir nechta <code>*</code> — bir nechta javobli savol.</li><li><code>Javob: To‘g‘ri</code> / <code>Noto‘g‘ri</code> — to‘g‘ri/noto‘g‘ri savol; boshqa matn — qisqa javob (variantlar <code>|</code> bilan).</li><li><code>Chap = O‘ng</code> qatorlari — moslashtirish; <code>- element</code> qatorlari — tartiblash (to‘g‘ri tartibda).</li><li><code>Izoh:</code>, <code>Ball:</code>, <code>Teg:</code> — qo‘shimcha ma’lumot. Oxirida <code>Javoblar: 1-B, 2-A, 3-C</code> kaliti bo‘lishi mumkin.</li><li>Raqamsiz savollarni bo‘sh qator bilan ajrating. JSON formatidagi test ham qabul qilinadi.</li></ul>
 <h3>Eksport</h3>${st.tests.length?`${testSel('etsel',ET?ET.id:'')}<textarea readonly style="min-height:160px;margin-top:8px" aria-label="Eksport matni" id="ts-exp">${esc(ET?toText(ET):'')}</textarea>
 <div class="row" style="margin-top:8px"><button type="button" data-a="expcopy">Matnni nusxalash</button><button type="button" class="ghost" data-a="expjson">JSON nusxalash</button></div>`:noTests}</div></div>`;
 drawImpPrev()}
function drawImpPrev(){const P=$('ts-ipv');if(!P)return;if(!IMP||!IMP.res){P.innerHTML='';return}const r=IMP.res;
 P.innerHTML=`<div class="box"><b>${r.qs.length} ta savol topildi</b>${r.name?` · <span class="muted">${esc(r.name)}</span>`:''}${r.errors.length?`<div class="err small" style="margin-top:8px">${r.errors.slice(0,12).map(e=>esc(e.msg)).join('<br>')}${r.errors.length>12?'<br>…':''}</div>`:''}
 ${r.qs.length?`<ol class="ts-prv small" style="padding-left:20px;margin:8px 0">${r.qs.slice(0,40).map(q=>`<li><span class="tag">${QTN[q.t]}</span> ${esc(q.text.slice(0,90))} <span class="muted">→ ${esc(rightText(q).slice(0,60))}</span></li>`).join('')}</ol>
 ${st.ui.impMode=='new'?`<label class="f">Yangi test nomi<input data-f="impname" value="${esc(IMP.name||r.name||'Import qilingan test')}" autocomplete="off"></label>`:''}<div class="row" style="margin-top:8px"><button type="button" data-a="impdo">${st.ui.impMode=='new'?'Yangi test sifatida saqlash':'Joriy testga qo‘shish'}</button></div>`:''}</div>`}
function impDo(){if(!IMP||!IMP.res||!IMP.res.qs.length)return;const r=IMP.res;const qs=r.qs.map(q=>Object.assign({},q,{id:uid()+Math.random().toString(36).slice(2,5)}));
 if(st.ui.impMode=='add'&&cur()){const T=cur();T.q.push(...qs);T.u=Date.now();toast(qs.length+' ta savol “'+T.name+'” testiga qo‘shildi')}
 else{const T={id:uid(),name:(IMP.name||r.name||'Import qilingan test').slice(0,80),cat:r.cat||'',desc:'',tags:[],c:Date.now(),u:Date.now(),q:qs};st.tests.push(T);st.ui.cur=T.id;toast('Yangi test yaratildi: '+qs.length+' ta savol')}
 IMP=null;st.ui.tab='edit';st.ui.edQ=null;save();render()}

/* ---------- 6. natijalar ---------- */
function missed(tid){const m={};st.hist.filter(h=>!tid||h.tid==tid).forEach(h=>(h.per||[]).forEach(([id,s])=>{const k=h.tid+'|'+id;const x=m[k]=m[k]||{tid:h.tid,id,a:0,w:0};x.a++;if(s!='ok')x.w++}));
 return Object.values(m).filter(x=>x.w>0).sort((a,b)=>b.w/b.a-a.w/a.a||b.w-a.w)}
function drawStat(B){const f=st.ui.sTid;const H=st.hist.filter(h=>!f||h.tid==f);const avg=H.length?H.reduce((a,h)=>a+h.pct,0)/H.length:0;
 const per={};st.hist.forEach(h=>{const x=per[h.tid]=per[h.tid]||{n:0,sum:0,best:0,name:h.tn,last:[]};x.n++;x.sum+=h.pct;x.best=Math.max(x.best,h.pct);x.last.push(h.pct)});
 const mm=missed(f).slice(0,10);
 B.innerHTML=`<div class="row between" style="margin-bottom:12px"><label class="f" style="min-width:240px">Test bo‘yicha<select data-f="sflt"><option value="">Barcha testlar</option>${Object.entries(per).map(([id,x])=>`<option value="${esc(id)}" ${f==id?'selected':''}>${esc((tById(id)||{}).name||x.name)}</option>`).join('')}</select></label></div>
 <div class="grid" style="margin-bottom:14px"><div class="stat hi"><small>Urinishlar</small><b>${H.length}</b></div><div class="stat"><small>O‘rtacha natija</small><b>${num(avg,1)}%</b></div><div class="stat"><small>Eng yaxshi</small><b>${H.length?num(Math.max(...H.map(h=>h.pct))):0}%</b></div><div class="stat"><small>Jami vaqt</small><b>${fmtT(H.reduce((a,h)=>a+(h.dur||0),0))}</b></div></div>
 ${Object.keys(per).length&&!f?`<h3>Testlar bo‘yicha</h3><div class="bars">${Object.entries(per).map(([id,x])=>`<div class="bar"><span title="${esc(x.name)}">${esc(((tById(id)||{}).name||x.name).slice(0,18))}</span><div><i style="width:${x.sum/x.n}%"></i></div><span class="mono">${num(x.sum/x.n,0)}% · ${x.n}</span></div>`).join('')}</div>`:''}
 ${f&&per[f]?`<h3>So‘nggi urinishlar dinamikasi</h3><div class="bars">${per[f].last.slice(-10).map((p,i)=>`<div class="bar"><span>${i+1}-urinish</span><div><i style="width:${p}%"></i></div><span class="mono">${num(p)}%</span></div>`).join('')}</div>`:''}
 <div class="split" style="margin-top:8px"><div><h3>Eng ko‘p xato qilingan savollar</h3>${mm.length?`<ul class="list">${mm.map(x=>{const T=tById(x.tid);const q=T&&T.q.find(y=>y.id==x.id);return`<li><span class="mono small" style="min-width:52px">${Math.round(x.w/x.a*100)}%</span><span class="grow small">${q?esc(q.text.slice(0,90)):'<span class="muted">o‘chirilgan savol</span>'}${!f&&T?` <span class="muted">· ${esc(T.name)}</span>`:''}</span><span class="tag">${x.w}/${x.a}</span></li>`}).join('')}</ul>
  ${f&&tById(f)?`<div class="row" style="margin-top:10px"><button type="button" data-a="practice">Shu savollarni mashq qilish</button></div>`:'<p class="small muted">Mashq qilish uchun yuqoridan testni tanlang.</p>'}`:'<p class="muted">Hozircha xatolar yo‘q.</p>'}</div>
 <div><h3>Urinishlar tarixi</h3>${H.length?`<ul class="list">${H.slice().reverse().slice(0,40).map(h=>`<li><span class="dotc" style="background:${h.pct>=86?'var(--ok)':h.pct>=56?'var(--warn)':'var(--bad)'}"></span><span class="grow small">${esc(h.tn)}${h.retry?' <span class="tag">xatolar</span>':''} <span class="muted">· ${fshort(pd(h.d))} · ${h.n} savol · ${fmtT(h.dur||0)}</span></span><b class="mono small">${num(h.pct)}%</b><button type="button" class="x" data-a="hdel" data-id="${esc(h.id)}" aria-label="O‘chirish">×</button></li>`).join('')}</ul>`:'<p class="muted">Hali urinishlar yo‘q.</p>'}</div></div>
 <div class="row" style="margin-top:16px"><button type="button" class="ghost sm" data-a="scopy">Natijalarni nusxalash</button><button type="button" class="danger sm" data-a="hclr">${f?'Shu test tarixini':'Barcha tarixni'} tozalash</button></div>`}

/* ---------- 7. chop etish ---------- */
function drawPrint(B){if(!st.tests.length){B.innerHTML=noTests;return}const T=tById(st.ui.pTid)||cur()||st.tests[0];const u=st.ui;
 const ck=(k,t)=>`<label class="ck"><input type="checkbox" data-u="${k}" ${u[k]?'checked':''}>${t}</label>`;
 const bub=T.q.map((q,i)=>q.t=='one'||q.t=='multi'?`<div><b>${i+1}.</b>${q.opts.map((_,j)=>`<i>${LET[j]}</i>`).join('')}</div>`:q.t=='tf'?`<div><b>${i+1}.</b><i>T</i><i>N</i></div>`:`<div><b>${i+1}.</b><span style="border-bottom:1px solid #999;flex:1;height:18px"></span></div>`).join('');
 B.innerHTML=`<div class="row" style="margin-bottom:10px">${testSel('ptsel',T.id)}</div><div class="row" style="margin-bottom:10px">${ck('pQ','Savollar varag‘i')}${ck('pBub','Javoblar varag‘i (doirachalar)')}${ck('pKey','To‘g‘ri javoblar kaliti')}${ck('pPts','Ballarni ko‘rsatish')}<button type="button" data-a="print">Chop etish</button></div>
 <div class="ts-sheet" id="ts-sheet">${u.pQ?`<h3>${esc(T.name)}</h3>${T.cat?`<div style="color:#555">${esc(T.cat)}</div>`:''}<div class="meta"><div>F.I.Sh.: <span></span></div><div>Sinf / guruh: <span style="min-width:80px"></span></div><div>Sana: <span style="min-width:100px"></span></div>${u.pPts?`<div>Jami: ${num(totPts(T))} ball</div>`:''}</div>
 <ol>${T.q.map((q,i)=>{let b='';if(q.t=='one'||q.t=='multi')b=q.opts.map((o,j)=>`<span class="op">${LET[j]}) ${esc(o)}</span>`).join('')+(q.t=='multi'?'<span class="op" style="color:#666">(bir nechta javob)</span>':'');
  if(q.t=='tf')b='<span class="op">To‘g‘ri  /  Noto‘g‘ri</span>';if(q.t=='short')b='<span class="line"></span>';
  if(q.t=='match'){const mo=q.pairs.map((_,j)=>j).sort((a,b)=>q.pairs[a][1].localeCompare(q.pairs[b][1]));b=`<span class="op">${q.pairs.map((p,j)=>`${j+1}. ${esc(p[0])}`).join('   ')}</span><span class="op">${mo.map((k,j)=>`${LET[j]}) ${esc(q.pairs[k][1])}`).join('   ')}</span>`}
  if(q.t=='order')b=q.items.map((x,j)=>j).sort((a,b)=>q.items[a].localeCompare(q.items[b])).map(k=>`<span class="op">☐ ${esc(q.items[k])}</span>`).join('');
  return`<li>${nl(q.text)}${u.pPts?` <span style="color:#666">(${num(+q.pts||1)} ball)</span>`:''}${b}</li>`}).join('')}</ol>`:''}
 ${u.pBub?`<div class="${u.pQ?'ts-pg':''}"><h3>Javoblar varag‘i — ${esc(T.name)}</h3><div class="meta"><div>F.I.Sh.: <span></span></div></div><div class="ts-bub">${bub}</div></div>`:''}
 ${u.pKey?`<div class="${u.pQ||u.pBub?'ts-pg':''}"><h3>Javoblar kaliti — ${esc(T.name)}</h3><ol>${T.q.map(q=>{let k=rightText(q);if(q.t=='one'||q.t=='multi')k=q.ok.map(j=>LET[j]).join(', ')+' — '+k;if(q.t=='match'){const mo=q.pairs.map((_,j)=>j).sort((a,b)=>q.pairs[a][1].localeCompare(q.pairs[b][1]));k=q.pairs.map((p,j)=>(j+1)+'-'+LET[mo.indexOf(j)]).join(', ')}return`<li>${esc(k)}${q.exp?`<br><span style="color:#555;font-size:13px">${nl(q.exp)}</span>`:''}</li>`}).join('')}</ol></div>`:''}
 ${!u.pQ&&!u.pBub&&!u.pKey?'<p style="color:#666">Kamida bitta bo‘limni tanlang.</p>':''}</div>`}

/* ---------- hodisalar ---------- */
async function onClick(e){const b=e.target.closest&&e.target.closest('[data-a]');if(!b||!el.contains(b))return;const a=b.dataset.a,d=b.dataset;const r=R();
 if(a=='tab'){setTab(d.t);return}
 if(a=='cat'){st.ui.cat=d.v||'';save();drawList($('ts-body'));return}
 if(a=='tnew'){const n=await promptBox('Yangi test nomi','','Masalan: Tarix, 7-sinf');if(n==null)return;const T={id:uid(),name:String(n).trim()||'Yangi test',cat:'',desc:'',tags:[],c:Date.now(),u:Date.now(),q:[]};st.tests.push(T);st.ui.cur=T.id;st.ui.edQ='new';ED=blankQ('one');st.ui.tab='edit';save();render();return}
 if(a=='samples'){const have=new Set(st.tests.map(t=>t.id));const add=samples().filter(t=>!have.has(t.id));st.tests.push(...add);save();draw();toast(add.length+' ta namuna test qo‘shildi');return}
 if(a=='take'){st.ui.cur=d.id;if(r&&!r.done&&r.tid!=d.id&&!await confirmBox('Boshqa test davom etmoqda. Uni to‘xtatib, yangisini tanlaysizmi?','Ha'))return;if(r&&!r.done&&r.tid==d.id){st.ui.tab='take';save();render();return}st.run=null;st.ui.tab='take';save();render();return}
 if(a=='study'){st.ui.cur=d.id;SD=null;st.ui.tab='study';save();render();return}
 if(a=='edit'){st.ui.cur=d.id;st.ui.edQ=null;ED=null;st.ui.tab='edit';save();render();return}
 if(a=='tmore'){await tMore(d.id);return}
 /* tahrir */
 const T=cur();
 if(a=='qadd'){if(ED&&!await confirmBox('Tahrirlanayotgan savol saqlanmagan. Bekor qilinsinmi?','Ha'))return;const s=el.querySelector('select[data-f="newt"]');const t=s&&QTN[s.value]?s.value:'one';ED=blankQ(t);st.ui.edQ='new';drawEdit($('ts-body'));return}
 if(a=='qed'){ED=JSON.parse(JSON.stringify(T.q[+d.i]));st.ui.edQ=+d.i;drawEdit($('ts-body'));return}
 if(a=='qmv'){const i=+d.i,j=i+ +d.d;if(j<0||j>=T.q.length)return;[T.q[i],T.q[j]]=[T.q[j],T.q[i]];T.u=Date.now();save();drawEdit($('ts-body'));return}
 if(a=='qdup'){const c=JSON.parse(JSON.stringify(T.q[+d.i]));c.id=uid();T.q.splice(+d.i+1,0,c);save();drawEdit($('ts-body'));toast('Savol nusxalandi');return}
 if(a=='qdel'){const i=+d.i;const q=T.q[i];T.q.splice(i,1);if(st.ui.edQ===i){st.ui.edQ=null;ED=null}save();drawEdit($('ts-body'));toast('Savol o‘chirildi',{undo:()=>{T.q.splice(i,0,q);save();draw()}});return}
 if(a=='edok'&&ED){const j=+d.j;if(ED.t=='one')ED.ok=[j];else ED.ok=ED.ok.includes(j)?ED.ok.filter(x=>x!=j):ED.ok.concat(j).sort((x,y)=>x-y);drawEdit($('ts-body'));return}
 if(a=='edtf'&&ED){ED.tf=d.v=='1';drawEdit($('ts-body'));return}
 if(a=='edadd'&&ED){if(ED.opts)ED.opts.push('');if(ED.pairs)ED.pairs.push(['','']);if(ED.items)ED.items.push('');drawEdit($('ts-body'));return}
 if(a=='edrm'&&ED){const j=+d.j;if(ED.opts){ED.opts.splice(j,1);ED.ok=ED.ok.filter(x=>x!=j).map(x=>x>j?x-1:x)}if(ED.pairs)ED.pairs.splice(j,1);if(ED.items)ED.items.splice(j,1);drawEdit($('ts-body'));return}
 if(a=='edmv'&&ED){const j=+d.j,k=j+ +d.d;if(ED.items&&k>=0&&k<ED.items.length)[ED.items[j],ED.items[k]]=[ED.items[k],ED.items[j]];drawEdit($('ts-body'));return}
 if(a=='edsave'){edSave();return}
 if(a=='edcancel'){ED=null;st.ui.edQ=null;save();drawEdit($('ts-body'));return}
 /* yechish */
 if(a=='optv'){st.opt.view=d.v;save();draw();return}
 if(a=='start'){if(!cur())return;startRun(cur().id);return}
 if(a=='pick'&&r&&!r.done){const qs=runQs();const q=qs.find(x=>x.id==d.q);if(!q||(r.instant&&r.chk[q.id]))return;const v=+d.v;
  if(q.t=='one')r.ans[q.id]=v;else if(q.t=='tf')r.ans[q.id]=v==1;else{const s=r.ans[q.id]||[];r.ans[q.id]=s.includes(v)?s.filter(x=>x!=v):s.concat(v)}save();draw();return}
 if(a=='omv'&&r&&!r.done){const q=runQs().find(x=>x.id==d.q);if(!q)return;const arr=r.ans[q.id]||range(q.items.length);const j=+d.j,k=j+ +d.d;if(k<0||k>=arr.length)return;[arr[j],arr[k]]=[arr[k],arr[j]];r.ans[q.id]=arr;r.touch[q.id]=true;save();draw();return}
 if(a=='flag'&&r){r.flag[d.q]=!r.flag[d.q];save();draw();return}
 if(a=='chk'&&r){r.chk[d.q]=true;r.touch[d.q]=true;save();draw();return}
 if(a=='prev'&&r){r.i=Math.max(0,r.i-1);save();draw();return}
 if(a=='next'&&r){r.i=Math.min(runQs().length-1,r.i+1);save();draw();return}
 if(a=='go'&&r){if(r.view=='all'){const q=$('tsq-'+d.i);if(q&&q.scrollIntoView)q.scrollIntoView({block:'start'});return}r.i=+d.i;save();draw();return}
 if(a=='view'&&r){r.view=r.view=='one'?'all':'one';save();draw();return}
 if(a=='finish'){await askFinish();return}
 if(a=='abort'){if(!await confirmBox('Test to‘xtatilsinmi? Javoblar saqlanmaydi va natija yozilmaydi.','To‘xtatish',true))return;st.run=null;runAt=0;save();render();return}
 if(a=='retry'&&r&&r.res){const ids=r.res.per.filter(p=>p.st!='ok').map(p=>p.id);startRun(r.tid,ids,true);return}
 if(a=='again'&&r){const ids=r.retry?r.qids.slice():null;startRun(r.tid,ids,r.retry);return}
 if(a=='rnew'){st.run=null;save();render();return}
 if(a=='rvgo'){const x=$('tsr-'+d.i);if(x&&x.scrollIntoView)x.scrollIntoView({block:'start'});return}
 if(a=='rcopy'&&r&&r.res){const qs=runQs();copy(`${r.name}\nNatija: ${num(r.res.pct)}% (${num(r.res.s)}/${num(r.res.m)} ball), baho: ${r.res.grade[0]} — ${r.res.grade[1]}\nVaqt: ${fmtT(r.used)} · ${qs.length} ta savol\n\n`+qs.map((q,i)=>`${i+1}. ${({ok:'✓',part:'±',no:'✗',skip:'—'})[r.res.per[i].st]} ${q.text.replace(/\n/g,' ')}`).join('\n'),b);return}
 /* o‘rganish */
 if(a=='sshow'&&SD){SD.shown=true;draw();return}
 if(a=='sk'){sMark(d.v=='1');return}
 if(a=='sprev'&&SD){SD.i=Math.max(0,SD.i-1);SD.shown=false;draw();return}
 if(a=='snext'&&SD){SD.i++;SD.shown=false;draw();return}
 if(a=='sshuf'&&SD){shuffle(SD.ord);SD.i=0;SD.shown=false;draw();return}
 if(a=='sreset'&&SD){SD.know={};SD.i=0;SD.shown=false;SD.only=false;draw();return}
 /* import */
 if(a=='impm'){st.ui.impMode=d.v;save();drawImpPrev();$$('[data-a="impm"]',el).forEach(x=>{const on=x.dataset.v==d.v;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)});return}
 if(a=='impex'){IMP={txt:FORMAT_EX,res:null};drawImp($('ts-body'));return}
 if(a=='impclr'){IMP=null;drawImp($('ts-body'));return}
 if(a=='impparse'){const t=$('ts-imp');const txt=t&&t.value!=null&&t.value!==''?t.value:(IMP?IMP.txt:'');IMP={txt,res:parseText(txt),name:''};if(!IMP.res.qs.length&&!IMP.res.errors.length)IMP.res.errors.push({line:0,msg:'Matn bo‘sh yoki savollar topilmadi'});drawImpPrev();return}
 if(a=='impdo'){impDo();return}
 if(a=='expcopy'){const t=tById(st.ui.eTid)||cur();if(t)copy(toText(t),b);return}
 if(a=='expjson'){const t=tById(st.ui.eTid)||cur();if(t)copy(JSON.stringify({app:'foydali-ilovalar',test:t},null,1),b);return}
 /* natijalar */
 if(a=='practice'){const f=st.ui.sTid;const ids=missed(f).map(x=>x.id);const T2=tById(f);if(!T2)return;const ok=ids.filter(id=>T2.q.some(q=>q.id==id));if(!ok.length)return;if(r&&!r.done&&!await confirmBox('Davom etayotgan test to‘xtatiladi. Davom etamizmi?','Ha'))return;startRun(f,ok,true);return}
 if(a=='hdel'){const i=st.hist.findIndex(h=>h.id==d.id);if(i<0)return;const h=st.hist[i];st.hist.splice(i,1);save();draw();toast('Urinish o‘chirildi',{undo:()=>{st.hist.splice(i,0,h);save();draw()}});return}
 if(a=='hclr'){const f=st.ui.sTid;if(!await confirmBox(f?'Shu test bo‘yicha barcha urinishlar o‘chirilsinmi?':'Barcha urinishlar tarixi o‘chirilsinmi?','Tozalash',true))return;const old=st.hist;st.hist=f?st.hist.filter(h=>h.tid!=f):[];save();draw();toast('Tarix tozalandi',{undo:()=>{st.hist=old;save();draw()}});return}
 if(a=='scopy'){const per={};st.hist.forEach(h=>{const x=per[h.tid]=per[h.tid]||{n:0,s:0,b:0,name:h.tn};x.n++;x.s+=h.pct;x.b=Math.max(x.b,h.pct)});copy('Test natijalari\n'+(Object.values(per).map(x=>`${x.name}: ${x.n} urinish, o‘rtacha ${num(x.s/x.n,1)}%, eng yaxshi ${num(x.b)}%`).join('\n')||'Hali urinishlar yo‘q'),b);return}
 /* chop etish */
 if(a=='print'){try{if(typeof window.print=='function')window.print();else toast('Chop etish mavjud emas')}catch(err){toast('Chop etib bo‘lmadi')}return}}
function onInput(e){const t=e.target;const f=t.dataset&&t.dataset.f;if(!f)return;const v=t.value==null?'':String(t.value);const T=cur();
 if(f=='q'){st.ui.q=v;save();drawLL();return}
 if(f=='tname'&&T){T.name=v.slice(0,80)||'Nomsiz test';T.u=Date.now();save();return}
 if(f=='tcat'&&T){T.cat=v.trim().slice(0,40);save();return}
 if(f=='tdesc'&&T){T.desc=v.slice(0,200);save();return}
 if(f=='ans'&&R()){const r=R();if(r.instant&&r.chk[t.dataset.q])return;r.ans[t.dataset.q]=v;save();navRefresh();return}
 if(f=='imp'){IMP=Object.assign(IMP||{},{txt:v});return}
 if(f=='impname'&&IMP){IMP.name=v;return}
 if(!ED)return;const j=+t.dataset.j;
 if(f=='text')ED.text=v;else if(f=='exp')ED.exp=v;else if(f=='pts')ED.pts=v;else if(f=='tags')ED.tags=v.split(',').map(x=>x.trim()).filter(Boolean);
 else if(f=='acc')ED.acc=v.split('\n');else if(f=='opt'&&ED.opts)ED.opts[j]=v;else if(f=='pl'&&ED.pairs)ED.pairs[j][0]=v;else if(f=='pr'&&ED.pairs)ED.pairs[j][1]=v;else if(f=='it'&&ED.items)ED.items[j]=v}
function navRefresh(){const r=R();if(!r||r.done)return;const qs=runQs();$$('.ts-nav button',el).forEach(b=>{const q=qs[+b.dataset.i];if(q)b.classList.toggle('an',answered(q,r))});
 $$('[data-a="chk"]',el).forEach(b=>{const q=qs.find(x=>x.id==b.dataset.q);if(q)b.disabled=!answered(q,r)})}
function onChange(e){const t=e.target;const ds=t.dataset||{};const v=t.value;
 if(ds.o){const k=ds.o;if(['time','count','pass'].includes(k))st.opt[k]=+v||0;else if(k=='tag')st.opt.tag=v||'';else st.opt[k]=!!t.checked;save();if(['tag'].includes(k))draw();return}
 if(ds.u){if(ds.u=='sonly'){if(SD){SD.only=!!t.checked;SD.i=0;SD.shown=false}draw();return}st.ui[ds.u]=!!t.checked;save();draw();return}
 if(ds.fc=='cs'&&ED){ED.cs=!!t.checked;return}
 const f=ds.f;if(!f)return;
 if(f=='tsel'){if(ED&&st.ui.edQ!=null){ED=null;st.ui.edQ=null}st.ui.cur=v;SD=null;if(st.opt.tag)st.opt.tag='';save();draw();return}
 if(f=='etsel'){st.ui.eTid=v;const x=$('ts-exp');const T2=tById(v);if(x&&T2)x.value=toText(T2);save();return}
 if(f=='ptsel'){st.ui.pTid=v;save();draw();return}
 if(f=='sflt'){st.ui.sTid=v;save();draw();return}
 if(f=='edtype'&&ED){ED=convQ(ED,v);drawEdit($('ts-body'));return}
 if(f=='match'){const r=R();if(!r||r.done||(r.instant&&r.chk[ds.q]))return;const q=runQs().find(x=>x.id==ds.q);if(!q)return;const arr=r.ans[q.id]||q.pairs.map(()=>-1);arr[+ds.j]=+v;r.ans[q.id]=arr;save();navRefresh();return}}
function onKey(e){if(!visible||!el||el.hidden)return;if(document.querySelector('.modal,.pal'))return;
 const tg=e.target&&e.target.tagName||'';if(/INPUT|TEXTAREA|SELECT/.test(tg)||(e.target&&e.target.isContentEditable))return;if(e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.key,lk=(k||'').toLowerCase();const onBtn=e.target&&e.target.closest&&e.target.closest('button');
 if(st.ui.tab=='take'){const r=R();if(!r||r.done)return;const qs=runQs();
  if(r.view=='one'&&(k=='ArrowRight'||k=='ArrowLeft')){e.preventDefault();r.i=Math.max(0,Math.min(qs.length-1,r.i+(k=='ArrowRight'?1:-1)));save();draw();return}
  const q=qs[r.i];if(!q||r.view!='one')return;
  if(lk=='f'){e.preventDefault();r.flag[q.id]=!r.flag[q.id];save();draw();return}
  if(/^[1-9]$/.test(k)&&!(r.instant&&r.chk[q.id])){const n=+k-1;if(q.t=='tf'&&n<2){e.preventDefault();r.ans[q.id]=n==0;save();draw();return}
   if(q.t=='one'||q.t=='multi'){const ord=r.oo[q.id]||range(q.opts.length);const v=ord[n];if(v==null)return;e.preventDefault();if(q.t=='one')r.ans[q.id]=v;else{const s=r.ans[q.id]||[];r.ans[q.id]=s.includes(v)?s.filter(x=>x!=v):s.concat(v)}save();draw()}}return}
 if(st.ui.tab=='study'&&SD){if(k==' '&&!onBtn){e.preventDefault();if(!SD.shown){SD.shown=true;draw()}else{SD.i++;SD.shown=false;draw()}return}
  if(k=='ArrowRight'){e.preventDefault();SD.i++;SD.shown=false;draw();return}if(k=='ArrowLeft'){e.preventDefault();SD.i=Math.max(0,SD.i-1);SD.shown=false;draw();return}
  if(SD.shown&&(k=='1'||k=='2')){e.preventDefault();sMark(k=='1')}}}
function onElKey(e){const t=e.target;if(t.closest&&t.closest('#ts-tabs')&&(e.key=='ArrowRight'||e.key=='ArrowLeft')){const ks=TABS.map(x=>x[0]);const i=(ks.indexOf(st.ui.tab)+(e.key=='ArrowRight'?1:ks.length-1))%ks.length;setTab(ks[i]);const bs=$$('#ts-tabs button',el);bs[i]&&bs[i].focus()}}
function onVis(){if(st&&st.run)syncClock()}

FI.app('test',{
 init(sec){el=sec;st=load();render();el.addEventListener('click',onClick);el.addEventListener('input',onInput);el.addEventListener('change',onChange);el.addEventListener('keydown',onElKey);document.addEventListener('visibilitychange',onVis)},
 onShow(){visible=true;if(!el)return;if(!keyOn){document.addEventListener('keydown',onKey);keyOn=true}render()},
 onHide(){visible=false;if(keyOn){document.removeEventListener('keydown',onKey);keyOn=false}syncClock();if(tickT){clearInterval(tickT);tickT=null}save()},
 summary(){const s=st||load();if(s.run&&!s.run.done)return{value:'davom etmoqda',label:`${s.run.name} · ${s.run.qids.length} ta savol`};const h=s.hist[s.hist.length-1];
  if(h)return{value:num(h.pct)+'%',label:`oxirgi natija · ${h.tn}`};return{value:s.tests.length+' ta test',label:s.tests.reduce((a,t)=>a+t.q.length,0)+' ta savol tayyor'}},
 _t:{norm,shortOk,grade,gradeOf,scoreAll,parseText,toText,validQ,cleanQ,convQ,blankQ,samples,FORMAT_EX,QT}
});
})();
