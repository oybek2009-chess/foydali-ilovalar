/* ====== Matn vositalari — statistika, registr, tozalash, qatorlar, topish, lotin ↔ kirill ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,num,pnum,uid,cap,PAL,debounce,toast,modal,confirmBox,promptBox,copy}=FI;
const KEY='matn2';
const SAMPLE=`Bugun yangi loyiha boshladik. Maqsad — kundalik ishlarni osonlashtiradigan oddiy vositalar yaratish. Har bir ilova bitta vazifani yaxshi bajarishi kerak!

O‘zbekiston bo‘ylab 2 500 dan ortiq foydalanuvchi sinovda qatnashdi. Taklif va savollar uchun info@misol.uz manziliga yoki https://misol.uz sahifasiga yozing.

Shu matnni tahrirlang, harf registrini o‘zgartiring, takroriy qatorlarni olib tashlang yoki kirill yozuviga o‘giring.`;

/* ================= sof mantiq ================= */
const AP='‘’\'`ʻʼ´';
const isAp=c=>!!c&&AP.includes(c);
const isL=c=>!!c&&/\p{L}/u.test(c);
const isUp=c=>!!c&&c!==c.toLowerCase()&&c===c.toUpperCase();
const WRE=/[\p{L}\p{N}]+(?:[’‘'ʻʼ`\-][\p{L}\p{N}]+)*/gu;
const words=s=>s.match(WRE)||[];
const normW=w=>w.toLowerCase().replace(/([og])['`ʻʼ’´]/g,'$1‘').replace(/['`ʼ´]/g,'’');

/* --- lotin → kirill --- */
const L2C={a:'а',b:'б',c:'ц',d:'д',f:'ф',g:'г',h:'ҳ',i:'и',j:'ж',k:'к',l:'л',m:'м',n:'н',o:'о',p:'п',q:'қ',r:'р',s:'с',t:'т',u:'у',v:'в',w:'в',x:'х',y:'й',z:'з'};
const LVOW='aeiouAEIOU';
const cc=(cyr,up)=>up?cyr.toUpperCase():cyr;
function lat2cyrPart(s){let o='';const n=s.length;
 for(let i=0;i<n;i++){const c=s[i],lc=c.toLowerCase(),up=c!==lc;const nx=s[i+1]||'',nl=nx.toLowerCase(),n2=s[i+2]||'',n3=s[i+3]||'';const prev=s[i-1]||'';
  const start=!isL(prev)&&!(isAp(prev)&&isL(s[i-2]||''));
  const prevVow=LVOW.includes(prev)||(isAp(prev)&&'oOgG'.includes(s[i-2]||'')&&(s[i-2]||'').toLowerCase()=='o');
  const ogAp=(a,b)=>isAp(a)&&(isL(b)||a=='‘'||a=='ʻ');
  if((lc=='o'||lc=='g')&&ogAp(nx,n2)){o+=cc(lc=='o'?'ў':'ғ',up);i++;continue}
  if(lc=='s'&&nl=='h'){o+=cc('ш',up);i++;continue}
  if(lc=='c'&&nl=='h'){o+=cc('ч',up);i++;continue}
  if(lc=='y'&&'aoue'.includes(nl)&&nl!==''){
   if(nl=='o'&&ogAp(n2,n3)){o+=cc('й',up);continue}/* yo‘l → йўл */
   if(nl=='e'){o+=start||prevVow||isAp(prev)?cc('е',up):'ъ'+cc('е',up&&isUp(nx)?true:up);i++;continue}
   o+=cc({a:'я',o:'ё',u:'ю'}[nl],up);i++;continue}
  if(lc=='t'&&nl=='s'&&(start||s.slice(i,i+5).toLowerCase()=='tsiya')){o+=cc('ц',up);i++;continue}
  if(lc=='e'){o+=cc(start||prevVow?'э':'е',up);continue}
  if(isAp(c)&&isL(prev)&&isL(nx)){o+='ъ';continue}
  const m=L2C[lc];o+=m?cc(m,up):c}
 return o}
/* --- kirill → lotin --- */
const C2L={'а':'a','б':'b','в':'v','г':'g','д':'d','ё':'yo','ж':'j','з':'z','и':'i','й':'y','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'x','ч':'ch','ш':'sh','щ':'sh','ы':'i','э':'e','ю':'yu','я':'ya','қ':'q','ҳ':'h'};
const CVOW='аеёиоуэюяўАЕЁИОУЭЮЯЎ';
const APS={std:['‘','’'],uni:['ʻ','ʼ'],ascii:["'","'"]};
function cyr2latPart(s,style){const[A1,A2]=APS[style]||APS.std;let o='';const n=s.length;
 for(let i=0;i<n;i++){const c=s[i],lc=c.toLowerCase(),up=c!==lc;const prev=s[i-1]||'',nx=s[i+1]||'';
  let r;
  if(lc=='е'){r=(!isL(prev)||CVOW.includes(prev)||/[ъьЪЬ]/.test(prev))?'ye':'e'}
  else if(lc=='ц'){r=CVOW.includes(prev)&&isL(prev)?'ts':'s'}
  else if(lc=='ъ'){r=/[еёюяЕЁЮЯ]/.test(nx)&&isL(prev)&&!CVOW.includes(prev)?'':A2}
  else if(lc=='ь'){r=/[оО]/.test(nx)?'y':''}
  else if(lc=='ў'){r='o'+A1}else if(lc=='ғ'){r='g'+A1}
  else r=C2L[lc];
  if(r==null){o+=c;continue}
  if(up&&r){const caps=isUp(nx)&&isL(nx)||(!isL(nx)&&isUp(prev)&&isL(prev));r=caps?r.toUpperCase():r[0].toUpperCase()+r.slice(1)}
  o+=r}
 return o}
const PROT=/(https?:\/\/\S+|www\.\S+|[\w.+-]+@[\w-]+\.[\w.-]+)/i;
function protMap(s,fn,prot){if(!prot)return fn(s);return s.split(new RegExp(PROT.source,'gi')).map((p,i)=>i%2?p:fn(p)).join('')}
const lat2cyr=(s,prot=true)=>protMap(s,lat2cyrPart,prot);
const cyr2lat=(s,style='std',prot=true)=>protMap(s,p=>cyr2latPart(p,style),prot);

/* --- statistika --- */
function sentences(s){return s.split(/[.!?…]+(?=[\s"»”’)]|$)|\n\s*\n/).filter(x=>/[\p{L}\p{N}]/u.test(x)).length}
const GSM='@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&\'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà';
const GSMX='^{}\\[~]|€';
function sms(s){let gsm=true,len=0;const bad=new Set();for(const c of s){if(GSM.includes(c))len++;else if(GSMX.includes(c))len+=2;else{gsm=false;bad.add(c)}}
 if(gsm){return{enc:'GSM-7',len,per:len<=160?160:153,seg:len==0?0:len<=160?1:Math.ceil(len/153),bad:[]}}
 const u=s.length;return{enc:'Unicode',len:u,per:u<=70?70:67,seg:u==0?0:u<=70?1:Math.ceil(u/67),bad:[...bad].slice(0,6)}}
const STOP=new Set('va bu bilan uchun ham u bir deb esa edi emas bor yo‘q men sen biz siz ular shu o‘sha lekin ammo biroq yoki agar da ga ni ning dan kabi qadar chunki hamda bo‘lib bo‘ladi ekan har hech juda eng yana endi keyin oldin faqat hamma barcha nima qanday qachon kim mening uning bizning o‘z o‘zi bunday shunday ya’ni balki hali ba’zi bo‘lsa bo‘lgan the a an and of to in is it for on that this'.split(' '));
function stats(s){const ws=words(s);const chars=[...s].length;const nos=[...s.replace(/\s/g,'')].length;
 const uniq=new Set(ws.map(normW));let tl=0,lon='';for(const w of ws){const l=[...w].length;tl+=l;if(l>[...lon].length)lon=w}
 return{w:ws.length,c:chars,ns:nos,sen:sentences(s),par:s.split(/\n\s*\n/).filter(x=>x.trim()).length,lines:s?s.split('\n').length:0,uniq:uniq.size,avg:ws.length?tl/ws.length:0,lon,ws}}
function freq(ws,stop){const m=new Map();for(const w0 of ws){const w=normW(w0);if(/^\d+$/.test(w))continue;if(stop&&STOP.has(w))continue;m.set(w,(m.get(w)||0)+1)}return[...m].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))}

/* --- vositalar --- */
const coll=(()=>{try{return new Intl.Collator('uz',{numeric:true,sensitivity:'base'})}catch(e){return new Intl.Collator(undefined,{numeric:true,sensitivity:'base'})}})();
const T={
 upper:s=>s.toUpperCase(),lower:s=>s.toLowerCase(),
 title:s=>s.toLowerCase().replace(/(^|[^\p{L}\p{N}’‘'ʻʼ`])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase()),
 sentence:s=>s.toLowerCase().replace(/(^\s*|[.!?…]\s+|\n\s*)(\p{L})/gu,(m,a,b)=>a+b.toUpperCase()),
 alt:s=>{let k=0;return[...s].map(c=>isL(c)?(k++%2?c.toUpperCase():c.toLowerCase()):c).join('')},
 swap:s=>[...s].map(c=>c===c.toLowerCase()?c.toUpperCase():c.toLowerCase()).join(''),
 spaces:s=>s.replace(/[ \t ]{2,}/g,' ').replace(/[ \t ]+([,.;:!?…)])/g,'$1'),
 emptyLines:s=>s.split('\n').filter(l=>l.trim()).join('\n'),
 multiEmpty:s=>s.replace(/\n[ \t]*\n(?:[ \t]*\n)+/g,'\n\n'),
 trimLines:s=>s.split('\n').map(l=>l.trim()).join('\n'),
 dupLines:s=>{const seen=new Set();return s.split('\n').filter(l=>{const k=l.trim();if(!k)return true;if(seen.has(k))return false;seen.add(k);return true}).join('\n')},
 dupLinesCI:s=>{const seen=new Set();return s.split('\n').filter(l=>{const k=l.trim().toLowerCase();if(!k)return true;if(seen.has(k))return false;seen.add(k);return true}).join('\n')},
 html:s=>s.replace(/<(script|style)[\s\S]*?<\/\1>/gi,'').replace(/<br\s*\/?>/gi,'\n').replace(/<\/(p|div|li|h[1-6]|tr|blockquote)>/gi,'\n').replace(/<[^>]*>/g,'')
  .replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&#(\d+);/g,(m,d)=>String.fromCodePoint(+d)).replace(/&#x([0-9a-f]+);/gi,(m,h)=>String.fromCodePoint(parseInt(h,16))).replace(/&amp;/g,'&'),
 joinLines:s=>s.replace(/([^\n])\n(?!\n)/g,'$1 '),
 apos:s=>s.replace(/([^\P{L}oOgG])['`ʻʼ´‘’](?=\p{L})/gu,'$1’').replace(/([oOgG])['`ʻʼ’´](?=\p{L})/gu,'$1‘'),
 tabs:s=>s.replace(/\t/g,'    '),
 sortAZ:s=>s.split('\n').sort(coll.compare).join('\n'),
 sortZA:s=>s.split('\n').sort((a,b)=>coll.compare(b,a)).join('\n'),
 sortLen:s=>s.split('\n').sort((a,b)=>[...a].length-[...b].length||coll.compare(a,b)).join('\n'),
 sortLenD:s=>s.split('\n').sort((a,b)=>[...b].length-[...a].length||coll.compare(a,b)).join('\n'),
 revLines:s=>s.split('\n').reverse().join('\n'),
 shuffle:s=>{const a=s.split('\n');const r=new Uint32Array(1);for(let i=a.length-1;i>0;i--){crypto.getRandomValues(r);const j=r[0]%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a.join('\n')},
 unnum:s=>s.split('\n').map(l=>l.replace(/^(\s*)\d+\s*[.):\-–]\s+/,'$1')).join('\n'),
 revText:s=>[...s].reverse().join(''),
 revWords:s=>s.split('\n').map(l=>l.split(/(\s+)/).reverse().join('')).join('\n'),
 wordsToLines:s=>words(s).join('\n'),
};
function numberLines(s,fmt,start,skip){let k=start;const w=String(start+s.split('\n').length).length;return s.split('\n').map(l=>{if(skip&&!l.trim())return l;const n=k++;const ns=fmt.includes('0')?String(n).padStart(Math.max(2,w),'0'):String(n);return fmt.replace(/0?1/,ns)+l}).join('\n')}
function affix(s,pre,suf,skip){return s.split('\n').map(l=>skip&&!l.trim()?l:pre+l+suf).join('\n')}
const EX={
 url:s=>s.match(/\bhttps?:\/\/[^\s<>"'«»)\]]+|\bwww\.[^\s<>"'«»)\]]+/gi)||[],
 email:s=>s.match(/[\p{L}\p{N}._%+-]+@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)*\.\p{L}{2,}/gu)||[],
 num:s=>(s.match(/[-−]?\d+(?:[  ]\d{3}(?!\d))*(?:[.,]\d+)?/g)||[]),
 phone:s=>s.match(/(?:\+?998[\s-]?)?\(?\d{2}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}(?!\d)/g)||[],
 tag:s=>s.match(/(?<![\p{L}\p{N}_])#[\p{L}\p{N}_]+/gu)||[],
 mention:s=>s.match(/(?<![\p{L}\p{N}_.])@[\p{L}\p{N}_]{3,}/gu)||[],
};
function slug(s){if(/[Ѐ-ӿ]/.test(s))s=cyr2lat(s,'ascii',false);return s.toLowerCase().replace(/[‘’'`ʻʼ´]/g,'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')}
FI._matnTest={lat2cyr,cyr2lat,stats,sms,freq,T,numberLines,affix,EX,slug,words,sentences};

/* ================= holat ================= */
const DEF={text:null,stop:true,limit:500,tab:'case',selOnly:true,f:{q:'',r:'',cs:false,ww:false,re:false},pre:'',suf:'',affSkip:true,nfmt:'1. ',nstart:1,nskip:true,ap:'std',prot:true,join:', ',dedupe:true};
let st=S.get(KEY,null);if(!st||typeof st!='object'){st={};const v1=S.get('text',null);if(typeof v1=='string')st.text=v1}
st=Object.assign({},DEF,st);st.f=Object.assign({},DEF.f,st.f);if(typeof st.text!='string')st.text=SAMPLE;
const save=()=>S.set(KEY,st);
let el,ta,undo=[],redo=[];

const TABS=[['case','Harf registri'],['clean','Tozalash'],['lines','Qatorlar'],['find','Topish va almashtirish'],['tr','Lotin ↔ Kirill'],['etc','Boshqa']];
const CSS=`<style>
#matn .mt-split{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:24px}
#matn #mt-t{min-height:300px;font-size:16px;line-height:1.6}
#matn .mt-bar{display:flex;flex-wrap:wrap;gap:6px 14px;justify-content:space-between;font-size:13px;color:var(--mut);margin-top:4px}
#matn .mt-tabs{margin:16px 0 10px}
#matn .mt-panel{border:1px solid var(--line);border-radius:var(--r);padding:14px}
#matn .mt-panel .row+.row,#matn .mt-panel .row+p,#matn .mt-panel p+.row{margin-top:10px}
#matn .mt-panel h4{margin:0 0 8px;font-size:14px;color:var(--mut);font-weight:600}
#matn .mt-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#matn .mt-stats .stat{padding:10px 12px}
#matn .mt-stats .stat b{font-size:20px}
#matn .mt-lim{display:flex;flex-direction:column;gap:10px}
#matn .mt-lim .lh{display:flex;justify-content:space-between;gap:8px;font-size:14px;flex-wrap:wrap}
#matn .mt-lim .track i.over{background:var(--bad)}
#matn .mt-out{min-height:120px;font-family:'Geist Mono',ui-monospace,monospace;font-size:15px}
#matn .mt-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px}
#matn .mt-err{color:var(--bad);font-size:14px}
#matn .bar>span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media(max-width:900px){#matn .mt-split{grid-template-columns:minmax(0,1fr)}}
</style>`;

function panelHTML(){const f=st.f;return{
 case:`<h4>Butun matnga yoki belgilangan qismga</h4><div class="row tight">
  <button class="ghost" data-t="upper" type="button">KATTA HARF</button><button class="ghost" data-t="lower" type="button">kichik harf</button><button class="ghost" data-t="title" type="button">Bosh Harflar</button>
  <button class="ghost" data-t="sentence" type="button">Gap boshida katta</button><button class="ghost" data-t="alt" type="button">aLmAsHiNgAn</button><button class="ghost" data-t="swap" type="button">rEGISTRNI aLMASHTIRISH</button></div>`,
 clean:`<div class="row tight">
  <button class="ghost" data-t="spaces" type="button">Ortiqcha bo‘sh joylar</button><button class="ghost" data-t="emptyLines" type="button">Bo‘sh qatorlarni olib tashlash</button>
  <button class="ghost" data-t="multiEmpty" type="button">Ko‘p bo‘sh qatorni bittaga</button><button class="ghost" data-t="trimLines" type="button">Qator boshi/oxiridagi bo‘sh joy</button>
  <button class="ghost" data-t="dupLines" type="button">Takroriy qatorlar</button><button class="ghost" data-t="dupLinesCI" type="button">Takroriy qatorlar (registrsiz)</button>
  <button class="ghost" data-t="html" type="button">HTML teglarni olib tashlash</button><button class="ghost" data-t="joinLines" type="button">Qator uzilishlarini birlashtirish</button>
  <button class="ghost" data-t="apos" type="button">O‘zbekcha apostroflarni to‘g‘rilash</button><button class="ghost" data-t="tabs" type="button">Tabni bo‘sh joyga</button></div>
  <p class="small muted" style="margin:10px 0 0">«Apostroflarni to‘g‘rilash»: o' g' o\` kabi yozuvlarni o‘ g‘ ga, so‘z ichidagi boshqa apostroflarni tutuq belgisi (’) ga almashtiradi.</p>`,
 lines:`<h4>Tartiblash</h4><div class="row tight">
  <button class="ghost" data-t="sortAZ" type="button">A → Z</button><button class="ghost" data-t="sortZA" type="button">Z → A</button><button class="ghost" data-t="sortLen" type="button">Qisqadan uzunga</button>
  <button class="ghost" data-t="sortLenD" type="button">Uzundan qisqaga</button><button class="ghost" data-t="revLines" type="button">Teskari tartib</button><button class="ghost" data-t="shuffle" type="button">Aralashtirish</button></div>
  <h4 style="margin-top:14px">Raqamlash</h4><div class="row">
  <label class="f" style="flex:1 1 120px">Ko‘rinish<select id="mt-nf">${['1. ','1) ','1 - ','1: ','01. ','(1) ','#1 '].map(v=>`<option value="${esc(v)}" ${v==st.nfmt?'selected':''}>${esc(v.trim())} …</option>`).join('')}</select></label>
  <label class="f" style="flex:0 1 110px">Boshlanishi<input id="mt-ns" type="number" value="${st.nstart}" inputmode="numeric"></label>
  <label class="ck" style="align-self:flex-end"><input type="checkbox" id="mt-nsk" ${st.nskip?'checked':''}> Bo‘sh qatorlarni o‘tkazish</label></div>
  <div class="row tight"><button type="button" data-x="number">Raqamlash</button><button class="ghost" data-t="unnum" type="button">Raqamlarni olib tashlash</button></div>
  <h4 style="margin-top:14px">Har bir qatorga qo‘shish</h4><div class="row">
  <label class="f" style="flex:1 1 140px">Boshiga (prefiks)<input id="mt-pre" value="${esc(st.pre)}" placeholder="- " autocomplete="off"></label>
  <label class="f" style="flex:1 1 140px">Oxiriga (suffiks)<input id="mt-suf" value="${esc(st.suf)}" placeholder=";" autocomplete="off"></label></div>
  <div class="row"><label class="ck"><input type="checkbox" id="mt-afs" ${st.affSkip?'checked':''}> Bo‘sh qatorlarga qo‘shmaslik</label><button type="button" data-x="affix">Qo‘shish</button></div>
  <h4 style="margin-top:14px">Birlashtirish va ajratish</h4><div class="row">
  <label class="f" style="flex:0 1 160px">Ajratuvchi<input id="mt-join" value="${esc(st.join)}" autocomplete="off"></label>
  <button class="ghost" type="button" data-x="join">Qatorlarni birlashtirish</button><button class="ghost" type="button" data-x="split">Ajratuvchi bo‘yicha qatorlarga</button><button class="ghost" data-t="wordsToLines" type="button">Har so‘z yangi qatorda</button></div>`,
 find:`<div class="mt-g"><label class="f">Topish<input id="mt-fq" value="${esc(f.q)}" autocomplete="off" spellcheck="false"></label><label class="f">Almashtirish<input id="mt-fr" value="${esc(f.r)}" autocomplete="off" spellcheck="false"></label></div>
  <div class="row tight" style="margin-top:6px"><label class="ck"><input type="checkbox" id="mt-fcs" ${f.cs?'checked':''}> Katta-kichik harf farqli</label><label class="ck" style="margin-left:10px"><input type="checkbox" id="mt-fww" ${f.ww?'checked':''}> Butun so‘z</label><label class="ck" style="margin-left:10px"><input type="checkbox" id="mt-fre" ${f.re?'checked':''}> Muntazam ifoda (regex)</label></div>
  <p class="small" id="mt-fc" aria-live="polite" style="margin:6px 0 0"></p>
  <div class="row tight"><button class="ghost" type="button" data-x="fnext">Keyingisini topish</button><button class="ghost" type="button" data-x="rone">Almashtirish</button><button type="button" data-x="rall">Hammasini almashtirish</button></div>
  <p class="tiny muted" style="margin:8px 0 0">Regex rejimida almashtirishda $1, $2 guruhlar va \\n (yangi qator) ishlaydi.</p>`,
 tr:`<div class="row tight"><button type="button" data-x="l2c">Lotin → Kirill</button><button type="button" data-x="c2l">Kirill → Lotin</button></div>
  <div class="row"><label class="f" style="flex:1 1 220px">Lotin yozuvida o‘ va g‘ belgisi<select id="mt-ap"><option value="std" ${st.ap=='std'?'selected':''}>o‘ g‘ va ’ (tavsiya)</option><option value="uni" ${st.ap=='uni'?'selected':''}>oʻ gʻ va ʼ (rasmiy Unicode)</option><option value="ascii" ${st.ap=='ascii'?'selected':''}>o' g' va ' (oddiy klaviatura)</option></select></label>
  <label class="ck" style="align-self:flex-end"><input type="checkbox" id="mt-prot" ${st.prot?'checked':''}> Havola va emaillarni o‘zgartirmaslik</label></div>
  <p class="small muted" id="mt-scr" style="margin:10px 0 0"></p>
  <details style="margin-top:8px"><summary>Qoidalar</summary><ul class="small" style="margin:0 0 10px;padding-left:20px">
  <li>o‘ ↔ ў, g‘ ↔ ғ, sh ↔ ш, ch ↔ ч, ng → нг, h ↔ ҳ, q ↔ қ, x ↔ х; kiritishda o' g' o\` oʻ ham qabul qilinadi.</li>
  <li>ya, yu, yo ↔ я, ю, ё (yo‘l → йўл). ye ↔ е so‘z boshida va unlidan keyin (yer → ер), undoshdan keyin ъе (obyekt → объект).</li>
  <li>e so‘z boshida va unlidan keyin ↔ э (ertaga → эртага, aeroport → аэропорт), boshqa joyda е.</li>
  <li>ц → s (so‘z boshida va undoshdan keyin) yoki ts (unlidan keyin); ts → ц faqat so‘z boshida va -tsiya qo‘shimchasida (aytsa → айтса).</li>
  <li>Tutuq belgisi ’ ↔ ъ; ь tushirib qoldiriladi. Katta harflar (SH, Sh) saqlanadi.</li></ul></details>`,
 etc:`<div class="row tight"><button class="ghost" data-t="revText" type="button">Matnni teskari aylantirish</button><button class="ghost" data-t="revWords" type="button">So‘zlar tartibini teskari</button></div>
  <h4 style="margin-top:14px">Ajratib olish (natija pastda chiqadi)</h4><div class="row tight">
  <button class="ghost" type="button" data-e="url">Havolalar (URL)</button><button class="ghost" type="button" data-e="email">Email manzillar</button><button class="ghost" type="button" data-e="num">Raqamlar</button>
  <button class="ghost" type="button" data-e="phone">Telefon raqamlar</button><button class="ghost" type="button" data-e="tag">Heshteglar</button><button class="ghost" type="button" data-e="mention">@ eslatmalar</button>
  <button class="ghost" type="button" data-e="freq">So‘zlar chastotasi</button><button class="ghost" type="button" data-e="slug">Slug yaratish</button></div>
  <label class="ck"><input type="checkbox" id="mt-dd" ${st.dedupe?'checked':''}> Takrorlanganlarini bir marta ko‘rsatish</label>`};}

function buildHTML(){const P=panelHTML();
 el.innerHTML=CSS+`<div class="head"><div><h2>Matn vositalari</h2><p class="sub">So‘z va belgilarni sanang, matnni tozalang, tartiblang, almashtiring va lotin ↔ kirill o‘giring. Matn avtomatik saqlanadi.</p></div>
 <div class="row tight"><button class="ghost sm" id="mt-un" type="button" title="Vosita amalini bekor qilish">Orqaga</button><button class="ghost sm" id="mt-rd" type="button">Oldinga</button></div></div>
 <div class="mt-split">
  <div>
   <label class="small muted" for="mt-t">Matn</label>
   <textarea id="mt-t" spellcheck="true"></textarea>
   <div class="mt-bar"><span id="mt-sel"></span><span id="mt-sv"></span></div>
   <div class="row tight" style="margin-top:8px"><button class="sm" id="mt-cp" type="button">Nusxa olish</button><button class="ghost sm" id="mt-ps" type="button">Joylash</button><button class="ghost sm" id="mt-sm" type="button">Namuna matn</button><button class="danger sm" id="mt-cl" type="button">Tozalash</button></div>
   <div class="seg mt-tabs" role="tablist" id="mt-tabs">${TABS.map(([k,n])=>`<button type="button" role="tab" data-tab="${k}">${n}</button>`).join('')}</div>
   <div class="mt-panel">${TABS.map(([k])=>`<div id="mt-p-${k}" hidden>${P[k]}</div>`).join('')}
    <label class="ck" style="margin-top:8px;border-top:1px solid var(--line);padding-top:6px" id="mt-sow"><input type="checkbox" id="mt-so" ${st.selOnly?'checked':''}> Matnning bir qismi belgilangan bo‘lsa, faqat unga qo‘llash</label></div>
   <div id="mt-ob" hidden style="margin-top:14px"><div class="row between"><h3 style="margin:0" id="mt-oh">Natija</h3><span class="small muted" id="mt-on"></span></div>
    <textarea class="mt-out" id="mt-o" readonly aria-label="Natija" style="margin-top:8px"></textarea>
    <div class="row tight" style="margin-top:8px"><button class="sm" id="mt-ocp" type="button">Nusxa olish</button><button class="ghost sm" id="mt-orp" type="button">Matn o‘rniga qo‘yish</button><button class="ghost sm" id="mt-oad" type="button">Matn oxiriga qo‘shish</button><button class="ghost sm" id="mt-ox" type="button">Yopish</button></div></div>
  </div>
  <div>
   <div class="mt-stats" id="mt-st"></div>
   <h3>Cheklovlar</h3>
   <div class="mt-lim" id="mt-lim"></div>
   <label class="f" style="margin-top:10px;max-width:220px">O‘zingizning chegarangiz (belgi)<input id="mt-lc" type="number" min="1" value="${st.limit}" inputmode="numeric"></label>
   <div class="row between" style="margin-top:8px"><h3 style="margin:14px 0 8px">Eng ko‘p uchraydigan so‘zlar</h3></div>
   <label class="ck"><input type="checkbox" id="mt-stp" ${st.stop?'checked':''}> Yordamchi so‘zlarni hisoblamaslik (va, bu, bilan…)</label>
   <div class="bars" id="mt-fr2" style="margin-top:8px"></div>
  </div>
 </div>`;
}

/* ---- yangilash ---- */
const fmtTime=m=>{const s=Math.round(m*60);if(s<60)return s+' soniya';const mm=Math.floor(s/60),ss=s%60;if(mm<60)return mm+' daq'+(ss?' '+ss+' s':'');return Math.floor(mm/60)+' soat '+(mm%60)+' daq'};
function renderStats(){const v=ta.value;const a=stats(v);
 const items=[['So‘zlar',num(a.w),1],['Belgilar',num(a.c)],['Bo‘sh joysiz',num(a.ns)],['Gaplar',num(a.sen)],['Xatboshilar',num(a.par)],['Qatorlar',num(a.lines)],['Noyob so‘zlar',num(a.uniq)],['O‘rtacha so‘z uzunligi',a.w?num(a.avg,1)+' harf':'—'],
  ['O‘qish vaqti',a.w?fmtTime(a.w/200):'—'],['Gapirish vaqti',a.w?fmtTime(a.w/130):'—']];
 $('mt-st').innerHTML=items.map(([l,n,hi])=>`<div class="stat ${hi?'hi':''}"><small>${l}</small><b>${esc(n)}</b></div>`).join('')+`<div class="stat" style="grid-column:1/-1"><small>Eng uzun so‘z</small><b style="font-size:17px">${a.lon?esc(a.lon)+` <span class="muted small">(${[...a.lon].length} harf)</span>`:'—'}</b></div>`;
 const sm=sms(v);const lims=[['Telegram xabar',4096],['Telegram rasm izohi',1024],['X (Twitter)',280],['Instagram izoh',2200],['Sizning chegarangiz',Math.max(1,+st.limit||500)]];
 const smsPct=sm.seg?Math.min(100,sm.len/(sm.seg*sm.per)*100):0;
 $('mt-lim').innerHTML=`<div><div class="lh"><span><b>SMS</b> · ${sm.enc}</span><span class="mono">${num(sm.len)} belgi · <b>${sm.seg}</b> ta SMS</span></div><div class="track" style="margin-top:4px"><i style="width:${smsPct}%"></i></div><div class="tiny muted" style="margin-top:3px">${sm.enc=='GSM-7'?'Bitta SMS — 160 belgi, bir nechta bo‘lsa har biri 153.':'Unicode belgilar sababli bitta SMS — 70 belgi, bir nechta bo‘lsa har biri 67'+(sm.bad.length?'. Sabab: '+esc(sm.bad.map(c=>c=='\n'?'↵':c).join(' ')):'')+'.'}</div></div>`+
  lims.map(([n,L])=>{const c=a.c,over=c>L;return`<div><div class="lh"><span>${n}</span><span class="mono ${over?'bad':''}">${num(c)} / ${num(L)} · ${over?'+'+num(c-L)+' ortiq':num(L-c)+' qoldi'}</span></div><div class="track" style="margin-top:4px"><i class="${over?'over':''}" style="width:${Math.min(100,c/L*100)}%"></i></div></div>`}).join('')+'<p class="tiny muted" style="margin:0">X belgilarni o‘zgacha hisoblaydi (havola — 23 belgi), shuning uchun taxminiy.</p>';
 const fr=freq(a.ws,st.stop).slice(0,15);const mx=fr.length?fr[0][1]:1;
 $('mt-fr2').innerHTML=fr.length?fr.map(([w,n])=>`<div class="bar"><span title="${esc(w)}">${esc(w)}</span><div><i style="width:${n/mx*100}%"></i></div><span class="mono">${n}</span></div>`).join(''):'<p class="muted small" style="margin:0">So‘z yo‘q.</p>';
 const lat=(v.match(/[A-Za-z]/g)||[]).length,cyr=(v.match(/[Ѐ-ӿ]/g)||[]).length;const sc=$('mt-scr');if(sc)sc.textContent=lat+cyr?`Matnda: lotin harflari ${Math.round(lat/(lat+cyr)*100)}%, kirill harflari ${Math.round(cyr/(lat+cyr)*100)}%.`:'';
 if(st.tab=='find')findCount();selInfo()}
const renderStatsD=debounce(renderStats,120);
const saveText=debounce(()=>{st.text=ta.value;save();const d=new Date();$('mt-sv').textContent='Saqlandi '+pad(d.getHours())+':'+pad(d.getMinutes())},350);
function selInfo(){const s=ta.selectionStart,e=ta.selectionEnd;const x=$('mt-sel');if(e>s){const t=ta.value.slice(s,e);x.textContent=`Belgilangan: ${num([...t].length)} belgi, ${num(words(t).length)} so‘z`}else x.textContent=''}
function updUR(){$('mt-un').disabled=!undo.length;$('mt-rd').disabled=!redo.length}
function setText(nv,label){const v=ta.value;if(nv===v){toast('O‘zgarish bo‘lmadi');return false}undo.push(v);if(undo.length>60)undo.shift();redo=[];ta.value=nv;afterChange();if(label)toast(label,{undo:doUndo,undoLabel:'Orqaga'});return true}
function afterChange(){updUR();st.text=ta.value;save();renderStats()}
function doUndo(){if(!undo.length)return;redo.push(ta.value);ta.value=undo.pop();afterChange()}
function doRedo(){if(!redo.length)return;undo.push(ta.value);ta.value=redo.pop();afterChange()}
function apply(fn,label){const v=ta.value;const s=ta.selectionStart,e=ta.selectionEnd;const sel=st.selOnly&&e>s;const src=sel?v.slice(s,e):v;let r;
 try{r=fn(src)}catch(err){toast('Xato: '+err.message);return}if(r==null)return;
 const nv=sel?v.slice(0,s)+r+v.slice(e):r;if(setText(nv,label+(sel?' (belgilangan qism)':'')+' — bajarildi')&&sel){ta.setSelectionRange(s,s+r.length)}}

/* ---- topish ---- */
function buildRe(sticky){const f=st.f;if(!f.q)return null;let src=f.re?f.q:f.q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');if(f.ww)src=`(?<![\\p{L}\\p{N}_])(?:${src})(?![\\p{L}\\p{N}_])`;
 try{return new RegExp(src,(sticky?'y':'g')+'u'+(f.cs?'':'i'))}catch(e){return e}}
function repArg(){let r=st.f.r;if(st.f.re)return r.replace(/\\n/g,'\n').replace(/\\t/g,'\t');return()=>r}
function findCount(){const o=$('mt-fc');if(!o)return;const re=buildRe();if(!re){o.textContent='Topiladigan matnni yozing.';o.className='small muted';return}
 if(re instanceof Error){o.textContent='Regex xato: '+re.message;o.className='small mt-err';return}
 let n=0;for(const m of ta.value.matchAll(re)){n++;if(n>=100000)break}o.textContent=n?`${num(n)} ta moslik topildi`:'Moslik topilmadi';o.className='small '+(n?'ok':'muted');return n}
function findNext(){const re=buildRe();if(!re||re instanceof Error){findCount();return null}const v=ta.value;re.lastIndex=ta.selectionEnd;let m=re.exec(v);
 if(m&&m[0].length==0){re.lastIndex=m.index+1;m=re.exec(v)}
 if(!m){re.lastIndex=0;m=re.exec(v);if(m&&m[0].length==0)m=null;if(m)toast('Boshidan qidirildi')}
 if(!m){toast('Topilmadi');return null}ta.focus();ta.setSelectionRange(m.index,m.index+m[0].length);
 let k=0;for(const x of v.matchAll(buildRe())){k++;if(x.index>=m.index)break}$('mt-fc').textContent=`${k} / ${findCount()} moslik`;return m}
function replaceOne(){const re=buildRe(true);if(!re||re instanceof Error){findCount();return}const v=ta.value,s=ta.selectionStart,e=ta.selectionEnd;
 re.lastIndex=s;const m=re.exec(v);if(m&&m.index==s&&m[0].length==e-s&&e>s){const r2=buildRe(true);r2.lastIndex=s;const nv=v.replace(r2,repArg());const newEnd=e+(nv.length-v.length);
  if(setText(nv,null)){ta.focus();ta.setSelectionRange(newEnd,newEnd);findNext()}return}
 findNext()}
function replaceAll(){const re=buildRe();if(!re||re instanceof Error){findCount();return}const n=findCount();if(!n){toast('Moslik topilmadi');return}setText(ta.value.replace(re,repArg()),`${num(n)} ta almashtirildi`)}

/* ---- natija oynasi ---- */
function showOut(title,arr){const out=st.dedupe?[...new Set(arr)]:arr;$('mt-ob').hidden=false;$('mt-oh').textContent=title;$('mt-on').textContent=num(out.length)+' ta';$('mt-o').value=out.join('\n');if(!out.length)$('mt-o').value='';$('mt-ob').scrollIntoView({block:'nearest',behavior:'smooth'})}
function extract(k){const v=ta.value;const s=ta.selectionStart,e=ta.selectionEnd;const src=st.selOnly&&e>s?v.slice(s,e):v;
 const names={url:'Havolalar',email:'Email manzillar',num:'Raqamlar',phone:'Telefon raqamlar',tag:'Heshteglar',mention:'@ eslatmalar'};
 if(k=='freq'){const fr=freq(words(src),st.stop);$('mt-ob').hidden=false;$('mt-oh').textContent='So‘zlar chastotasi';$('mt-on').textContent=num(fr.length)+' ta so‘z';$('mt-o').value=fr.map(([w,n])=>`${w} — ${n}`).join('\n');return}
 if(k=='slug'){const r=slug(src.slice(0,300));showOut('Slug',r?[r]:[]);return}
 showOut(names[k],EX[k](src).map(x=>x.trim()))}

function setTab(k){st.tab=k;save();$$('#mt-tabs button',el).forEach(b=>{const on=b.dataset.tab==k;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});TABS.forEach(([t])=>$('mt-p-'+t).hidden=t!=k);$('mt-sow').hidden=k=='find';if(k=='find')findCount()}

function bind(){
 ta.addEventListener('input',()=>{renderStatsD();saveText()});
 ['select','keyup','mouseup','focus'].forEach(ev=>ta.addEventListener(ev,selInfo));
 el.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||!el.contains(b))return;const id=b.id,x=b.dataset.x;
  if(b.dataset.tab){setTab(b.dataset.tab);return}
  if(b.dataset.t){apply(T[b.dataset.t],b.textContent.trim());return}
  if(b.dataset.e){extract(b.dataset.e);return}
  if(x=='number'){apply(s=>numberLines(s,st.nfmt,Math.round(+st.nstart)||0,st.nskip),'Raqamlash');return}
  if(x=='affix'){if(!st.pre&&!st.suf){toast('Prefiks yoki suffiks yozing');return}apply(s=>affix(s,st.pre,st.suf,st.affSkip),'Qo‘shish');return}
  if(x=='join'){apply(s=>s.split('\n').filter(l=>l.trim()).join(st.join.replace(/\\n/g,'\n')),'Birlashtirish');return}
  if(x=='split'){if(!st.join){toast('Ajratuvchini yozing');return}apply(s=>s.split(st.join.replace(/\\n/g,'\n')).map(p=>p.trim()).join('\n'),'Ajratish');return}
  if(x=='l2c'){apply(s=>lat2cyr(s,st.prot),'Lotin → Kirill');return}
  if(x=='c2l'){apply(s=>cyr2lat(s,st.ap,st.prot),'Kirill → Lotin');return}
  if(x=='fnext'){findNext();return}if(x=='rone'){replaceOne();return}if(x=='rall'){replaceAll();return}
  if(id=='mt-un'){doUndo();return}if(id=='mt-rd'){doRedo();return}
  if(id=='mt-cp'){const s=ta.selectionStart,en=ta.selectionEnd;copy(en>s?ta.value.slice(s,en):ta.value,b);return}
  if(id=='mt-ps'){let t=null;try{t=await navigator.clipboard.readText()}catch(err){}if(t==null){toast('Brauzer joylashga ruxsat bermadi — Ctrl+V bosing');ta.focus();return}
   const v=ta.value,s=ta.selectionStart,en=ta.selectionEnd;if(setText(v.slice(0,s)+t+v.slice(en),'Joylandi')){ta.focus();ta.setSelectionRange(s+t.length,s+t.length)}return}
  if(id=='mt-sm'){setText(SAMPLE,'Namuna matn qo‘yildi');return}
  if(id=='mt-cl'){if(!ta.value){toast('Matn allaqachon bo‘sh');return}setText('','Matn tozalandi');ta.focus();return}
  if(id=='mt-ocp'){copy($('mt-o').value,b);return}
  if(id=='mt-orp'){setText($('mt-o').value,'Natija matn o‘rniga qo‘yildi');return}
  if(id=='mt-oad'){const o=$('mt-o').value;if(!o)return;setText(ta.value.replace(/\s*$/,'')+'\n\n'+o,'Natija oxiriga qo‘shildi');return}
  if(id=='mt-ox'){$('mt-ob').hidden=true;return}
 });
 el.addEventListener('input',e=>{const t=e.target,id=t.id;if(t===ta)return;
  if(id=='mt-fq'){st.f.q=t.value;save();findCount();return}if(id=='mt-fr'){st.f.r=t.value;save();return}
  if(id=='mt-pre'){st.pre=t.value;save();return}if(id=='mt-suf'){st.suf=t.value;save();return}
  if(id=='mt-join'){st.join=t.value;save();return}
  if(id=='mt-ns'){st.nstart=t.value;save();return}
  if(id=='mt-lc'){const n=Math.round(+t.value);if(n>0){st.limit=n;save();renderStats()}return}
 });
 el.addEventListener('change',e=>{const t=e.target,id=t.id;
  const fk={'mt-fcs':'cs','mt-fww':'ww','mt-fre':'re'}[id];if(fk){st.f[fk]=t.checked;save();findCount();return}
  if(id=='mt-nf'){st.nfmt=t.value;save();return}if(id=='mt-nsk'){st.nskip=t.checked;save();return}if(id=='mt-afs'){st.affSkip=t.checked;save();return}
  if(id=='mt-ap'){st.ap=t.value;save();return}if(id=='mt-prot'){st.prot=t.checked;save();return}if(id=='mt-dd'){st.dedupe=t.checked;save();return}
  if(id=='mt-so'){st.selOnly=t.checked;save();return}if(id=='mt-stp'){st.stop=t.checked;save();renderStats();return}
 });
 el.addEventListener('keydown',e=>{if(e.key=='Enter'&&(e.target.id=='mt-fq'||e.target.id=='mt-fr')){e.preventDefault();e.shiftKey?replaceOne():findNext()}});
}

FI.app('matn',{
 init(e){el=e;buildHTML();ta=$('mt-t');ta.value=st.text;bind();setTab(TABS.some(t=>t[0]==st.tab)?st.tab:'case');updUR();renderStats()},
 onShow(){if(ta)renderStats()},
 summary(){const s=S.get(KEY,null);let t=s&&typeof s.text=='string'?s.text:S.get('text',null);if(typeof t!='string')t=SAMPLE;const w=words(t).length;
  return{value:num(w)+' so‘z',label:num([...t].length)+' belgi · ~'+Math.max(1,Math.round(w/200))+' daq o‘qish'}}
});
})();
