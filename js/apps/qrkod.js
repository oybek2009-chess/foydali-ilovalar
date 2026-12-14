/* ====== QR-kod — yaratish, rasmdan o‘qish, tarix ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,dayDiff,num,pnum,uid,cap,PAL,debounce,toast,modal,confirmBox,promptBox,copy}=FI;
const KEY='qrkod';
const LIB_GEN='https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
const LIB_READ='https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js';
const HMAX=30;
const TYPES=[['text','Matn / havola'],['wifi','Wi-Fi'],['tel','Telefon'],['sms','SMS'],['email','Email'],['vcard','Kontakt'],['geo','Joylashuv'],['tg','Telegram']];
const TNAME=Object.fromEntries(TYPES);
const ECL={L:['L','~7%'],M:['M','~15%'],Q:['Q','~25%'],H:['H','~30%']};
const ECMAX={L:2953,M:2331,Q:1663,H:1273}; /* bayt rejimidagi eng ko‘p sig‘im (40-versiya) */
const STYLES=[['square','Kvadrat'],['rounded','Yumaloq burchak'],['dots','Nuqtalar']];
const SWATCH=[['#111214','#ffffff'],['#1d6fb8','#ffffff'],['#1f8a4c','#ffffff'],['#8e44ad','#ffffff'],['#c93d00','#fff1ea'],['#0f3d5e','#e8f1f8'],['#3a2217','#f6efe6']];

/* ---------- kutubxonalarni kerak bo‘lganda yuklash ---------- */
const loading={};
function loadLib(url,glob){if(window[glob])return Promise.resolve(window[glob]);if(loading[url])return loading[url];
 loading[url]=new Promise((res,rej)=>{const s=document.createElement('script');s.src=url;s.async=true;let done=false;
  const fail=e=>{if(done)return;done=true;clearTimeout(t);s.remove();delete loading[url];rej(e)};
  const t=setTimeout(()=>fail(new Error('timeout')),20000);
  s.onload=()=>{if(done)return;if(window[glob]){done=true;clearTimeout(t);res(window[glob])}else fail(new Error('global'))};
  s.onerror=()=>fail(new Error('network'));document.head.appendChild(s)});
 return loading[url]}

/* ---------- sof mantiq: kodlash ---------- */
const wEsc=s=>String(s==null?'':s).replace(/([\\;,:"])/g,'\\$1');           /* Wi-Fi: \ ; , : " oldidan \ */
const vEsc=s=>String(s==null?'':s).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/([,;])/g,'\\$1'); /* vCard 3.0 */
const cleanTel=s=>String(s||'').replace(/[^\d+]/g,'').replace(/(?!^)\+/g,'');
const trimU=s=>String(s==null?'':s).trim();
function tgUser(s){return trimU(s).replace(/^@/,'').replace(/^(https?:\/\/)?(www\.)?(t\.me|telegram\.me)\//i,'').replace(/[/?#].*$/,'')}
function geoNum(v){const x=pnum(String(v==null?'':v).trim());return isNaN(x)?NaN:x}
function fmtCoord(x){return String(+x.toFixed(6))}
function encode(type,f){f=f||{};switch(type){
 case 'text':return String(f.text||'');
 case 'wifi':{const t=f.enc=='WEP'?'WEP':f.enc=='nopass'?'nopass':'WPA';let s='WIFI:T:'+t+';S:'+wEsc(f.ssid)+';';if(t!='nopass')s+='P:'+wEsc(f.pass)+';';if(f.hidden)s+='H:true;';return s+';'}
 case 'tel':return 'tel:'+cleanTel(f.tel);
 case 'sms':return 'SMSTO:'+cleanTel(f.tel)+':'+String(f.msg||'');
 case 'email':{const q=[];if(trimU(f.sub))q.push('subject='+encodeURIComponent(trimU(f.sub)));if(f.body)q.push('body='+encodeURIComponent(f.body));return 'mailto:'+trimU(f.to)+(q.length?'?'+q.join('&'):'')}
 case 'vcard':{const fn=[trimU(f.ism),trimU(f.fam)].filter(Boolean).join(' ');const L=['BEGIN:VCARD','VERSION:3.0','N:'+vEsc(trimU(f.fam))+';'+vEsc(trimU(f.ism))+';;;','FN:'+vEsc(fn)];
  if(trimU(f.org))L.push('ORG:'+vEsc(trimU(f.org)));if(trimU(f.title))L.push('TITLE:'+vEsc(trimU(f.title)));
  if(cleanTel(f.tel))L.push('TEL;TYPE=CELL:'+cleanTel(f.tel));if(cleanTel(f.tel2))L.push('TEL;TYPE=WORK:'+cleanTel(f.tel2));
  if(trimU(f.email))L.push('EMAIL;TYPE=INTERNET:'+trimU(f.email));if(trimU(f.url))L.push('URL:'+trimU(f.url));
  if(trimU(f.adr))L.push('ADR;TYPE=WORK:;;'+vEsc(trimU(f.adr))+';;;;');if(trimU(f.note))L.push('NOTE:'+vEsc(trimU(f.note)));
  L.push('END:VCARD');return L.join('\r\n')}
 case 'geo':{const a=geoNum(f.lat),b=geoNum(f.lon);return isNaN(a)||isNaN(b)?'':'geo:'+fmtCoord(a)+','+fmtCoord(b)}
 case 'tg':{const u=tgUser(f.user);return u?'https://t.me/'+u:''}
 }return ''}
/* tekshiruv: [{l:'bad'|'warn', m}] — 'bad' bo‘lsa kod yaratilmaydi */
const EMAIL_RE=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function validate(type,f){f=f||{};const o=[];const bad=m=>o.push({l:'bad',m}),warn=m=>o.push({l:'warn',m});
 switch(type){
 case 'text':if(!String(f.text||'').length)bad('Matn yoki havola kiriting.');else{const t=trimU(f.text);if(/^(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}(\/\S*)?$/i.test(t)&&!/\s/.test(t))warn('Havola «https://» bilan boshlanmagan — ayrim telefonlar uni oddiy matn deb ko‘rsatadi.')}break;
 case 'wifi':if(!trimU(f.ssid))bad('Tarmoq nomini (SSID) kiriting.');if(f.enc!='nopass'&&!String(f.pass||'').length)bad('Parolni kiriting yoki «Ochiq tarmoq»ni tanlang.');
  if(f.enc=='WPA'&&f.pass&&(f.pass.length<8||f.pass.length>63))warn('WPA paroli odatda 8–63 belgidan iborat bo‘ladi.');
  if(f.enc=='WEP'&&f.pass&&![5,13,10,26].includes(f.pass.length))warn('WEP kaliti odatda 5 yoki 13 belgi (yoki 10/26 ta 16-lik raqam) bo‘ladi.');break;
 case 'tel':{const t=cleanTel(f.tel);if(!t)bad('Telefon raqamini kiriting.');else if(t.replace('+','').length<5)warn('Raqam juda qisqa.');else if(!t.startsWith('+'))warn('Xalqaro ko‘rinishda yozish tavsiya etiladi: +998 …');break}
 case 'sms':if(!cleanTel(f.tel))bad('Qabul qiluvchi raqamini kiriting.');break;
 case 'email':if(!trimU(f.to))bad('Qabul qiluvchi manzilini kiriting.');else if(!EMAIL_RE.test(trimU(f.to)))warn('Email manzili noto‘g‘ri ko‘rinadi.');break;
 case 'vcard':if(!trimU(f.ism)&&!trimU(f.fam))bad('Kamida ism yoki familiyani kiriting.');if(trimU(f.email)&&!EMAIL_RE.test(trimU(f.email)))warn('Email manzili noto‘g‘ri ko‘rinadi.');break;
 case 'geo':{const a=geoNum(f.lat),b=geoNum(f.lon);if(isNaN(a)||isNaN(b))bad('Kenglik va uzunlikni son bilan kiriting (masalan 41.311151).');else{if(a<-90||a>90)bad('Kenglik −90 … 90 oralig‘ida bo‘lishi kerak.');if(b<-180||b>180)bad('Uzunlik −180 … 180 oralig‘ida bo‘lishi kerak.')}break}
 case 'tg':{const u=tgUser(f.user);if(!u)bad('Foydalanuvchi nomini kiriting.');else if(!/^[A-Za-z][A-Za-z0-9_]{3,31}$/.test(u))warn('Telegram nomi 5–32 belgi: lotin harflari, raqamlar va «_», harf bilan boshlanadi.');break}
 }return o}
function labelOf(type,f){f=f||{};const cut=(s,n)=>{s=trimU(s).replace(/\s+/g,' ');return s.length>n?s.slice(0,n-1)+'…':s};
 switch(type){case 'text':return cut(f.text,48)||'Matn';case 'wifi':return cut(f.ssid,40)||'Wi-Fi';case 'tel':case 'sms':return trimU(f.tel)||TNAME[type];
  case 'email':return trimU(f.to)||'Email';case 'vcard':return cut([f.ism,f.fam].map(trimU).filter(Boolean).join(' '),40)||'Kontakt';
  case 'geo':return trimU(f.lat)+', '+trimU(f.lon);case 'tg':return '@'+tgUser(f.user)}return ''}

/* ---------- sof mantiq: o‘qilgan matnni tahlil qilish ---------- */
function splitEsc(s,sep){const out=[];let cur='';for(let i=0;i<s.length;i++){const c=s[i];
  if(c=='\\'&&i+1<s.length){const n=s[++i];cur+=(n=='n'||n=='N')?'\n':n;continue}
  if(c==sep){out.push(cur);cur='';continue}cur+=c}out.push(cur);return out}
function kv(parts){const o={};parts.forEach(p=>{const i=p.indexOf(':');if(i>0){const k=p.slice(0,i).toUpperCase();if(!(k in o))o[k]=p.slice(i+1)}});return o}
const dec=s=>{try{return decodeURIComponent(String(s).replace(/\+/g,'%20'))}catch(e){return s}};
function parseContent(raw){const s=String(raw==null?'':raw);const t=s.trim();let m;
 if(/^WIFI:/i.test(t)){const o=kv(splitEsc(t.slice(5),';'));const T=(o.T||'').toUpperCase();
  const enc=T=='WEP'?'WEP':(!T||T=='NOPASS'||T=='NONE')&&!o.P?'nopass':'WPA';
  return{type:'wifi',f:{ssid:o.S||'',pass:o.P||'',enc,hidden:/^true$/i.test(o.H||'')},fields:[['Tarmoq (SSID)',o.S||''],['Himoya',enc=='nopass'?'Ochiq tarmoq':(T||'WPA')],['Parol',o.P||'—'],['Yashirin tarmoq',/^true$/i.test(o.H||'')?'Ha':'Yo‘q']]}}
 if(/^BEGIN:VCARD/i.test(t)){const lines=t.replace(/\r?\n[ \t]/g,'').split(/\r?\n/);const f={ism:'',fam:'',tel:'',tel2:'',email:'',org:'',title:'',url:'',adr:'',note:''};let fn='';
  lines.forEach(line=>{const i=line.indexOf(':');if(i<0)return;const head=line.slice(0,i).toUpperCase(),name=head.split(';')[0].replace(/^ITEM\d+\./,''),val=line.slice(i+1);
   if(name=='N'){const p=splitEsc(val,';');f.fam=p[0]||'';f.ism=p[1]||''}
   else if(name=='FN')fn=splitEsc(val,'\u0000')[0];
   else if(name=='TEL'){if(!f.tel&&!/WORK/.test(head))f.tel=val.trim();else if(!f.tel2)f.tel2=val.trim();else if(!f.tel)f.tel=val.trim()}
   else if(name=='EMAIL'&&!f.email)f.email=val.trim();else if(name=='ORG'&&!f.org)f.org=splitEsc(val,';').filter(Boolean).join(', ');
   else if(name=='TITLE'&&!f.title)f.title=splitEsc(val,'\u0000')[0];else if(name=='URL'&&!f.url)f.url=val.trim();
   else if(name=='ADR'&&!f.adr)f.adr=splitEsc(val,';').map(x=>x.trim()).filter(Boolean).join(', ');else if(name=='NOTE'&&!f.note)f.note=splitEsc(val,'\u0000')[0]});
  if(!f.ism&&!f.fam&&fn){const p=fn.split(' ');f.ism=p.shift()||'';f.fam=p.join(' ')}
  return{type:'vcard',f,fields:[['Ism',f.ism],['Familiya',f.fam],['Telefon',f.tel],['Ish telefoni',f.tel2],['Email',f.email],['Tashkilot',f.org],['Lavozim',f.title],['Sayt',f.url],['Manzil',f.adr],['Izoh',f.note]].filter(x=>x[1])}}
 if(/^MECARD:/i.test(t)){const o=kv(splitEsc(t.slice(7),';'));const nm=(o.N||'').split(',');const f={fam:nm[0]||'',ism:nm[1]||'',tel:o.TEL||'',tel2:'',email:o.EMAIL||'',org:o.ORG||'',title:'',url:o.URL||'',adr:o.ADR||'',note:o.NOTE||''};
  return{type:'vcard',f,fields:[['Ism',f.ism],['Familiya',f.fam],['Telefon',f.tel],['Email',f.email],['Tashkilot',f.org],['Sayt',f.url],['Manzil',f.adr],['Izoh',f.note]].filter(x=>x[1])}}
 if(/^MATMSG:/i.test(t)){const o=kv(splitEsc(t.slice(7),';'));const f={to:o.TO||'',sub:o.SUB||'',body:o.BODY||''};return{type:'email',f,fields:[['Kimga',f.to],['Mavzu',f.sub||'—'],['Matn',f.body||'—']]}}
 if((m=/^mailto:([^?]*)(?:\?(.*))?$/is.exec(t))){const f={to:dec(m[1]),sub:'',body:''};(m[2]||'').split('&').forEach(p=>{const i=p.indexOf('=');if(i<0)return;const k=p.slice(0,i).toLowerCase(),v=dec(p.slice(i+1));if(k=='subject')f.sub=v;if(k=='body')f.body=v});
  return{type:'email',f,fields:[['Kimga',f.to],['Mavzu',f.sub||'—'],['Matn',f.body||'—']]}}
 if((m=/^smsto:([^:]*):?([\s\S]*)$/i.exec(t))){const f={tel:m[1],msg:m[2]||''};return{type:'sms',f,fields:[['Raqam',f.tel],['Xabar',f.msg||'—']]}}
 if((m=/^sms:([^?]*)(?:\?body=([\s\S]*))?$/i.exec(t))){const f={tel:dec(m[1]),msg:dec(m[2]||'')};return{type:'sms',f,fields:[['Raqam',f.tel],['Xabar',f.msg||'—']]}}
 if((m=/^tel:(.+)$/i.exec(t))){const f={tel:m[1].trim()};return{type:'tel',f,fields:[['Raqam',f.tel]]}}
 if((m=/^geo:(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/i.exec(t))){const f={lat:m[1],lon:m[2]};return{type:'geo',f,fields:[['Kenglik',f.lat],['Uzunlik',f.lon]]}}
 if((m=/^(?:https?:\/\/)?(?:www\.)?(?:t\.me|telegram\.me)\/([A-Za-z0-9_]{3,})\/?$/i.exec(t))){const f={user:m[1]};return{type:'tg',f,fields:[['Foydalanuvchi','@'+m[1]],['Havola','https://t.me/'+m[1]]],url:'https://t.me/'+m[1]}}
 if(/^https?:\/\/\S+$/i.test(t))return{type:'text',f:{text:t},fields:[['Havola',t]],url:t};
 return{type:'text',f:{text:s},fields:[]}}

/* ---------- ranglar ---------- */
function hexRgb(h){h=String(h||'').replace('#','');if(h.length==3)h=h.replace(/./g,'$&$&');const n=parseInt(h,16);return isNaN(n)||h.length!=6?[0,0,0]:[n>>16&255,n>>8&255,n&255]}
function lum(h){const c=hexRgb(h).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*c[0]+.7152*c[1]+.0722*c[2]}
function contrast(a,b){const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
FI._qrTest={wEsc,vEsc,encode,validate,parseContent,splitEsc,contrast,labelOf,tgUser,cleanTel};

/* ---------- holat ---------- */
const FDEF={text:{text:'https://github.com'},wifi:{ssid:'Uy_WiFi',pass:'parol12345',enc:'WPA',hidden:false},tel:{tel:'+998 90 123 45 67'},sms:{tel:'+998 90 123 45 67',msg:'Assalomu alaykum!'},
 email:{to:'info@example.uz',sub:'Savol',body:'Assalomu alaykum,\n'},vcard:{ism:'Aziz',fam:'Karimov',tel:'+998 90 123 45 67',tel2:'',email:'aziz@example.uz',org:'Bahor MChJ',title:'Menejer',url:'https://example.uz',adr:'Toshkent, Amir Temur ko‘chasi, 1',note:''},
 geo:{lat:'41.311151',lon:'69.279737'},tg:{user:'durov'}};
const ODEF={size:512,margin:4,ec:'M',fg:'#111214',bg:'#ffffff',transp:false,style:'square',label:''};
function load(){let s=S.get(KEY,null);if(!s||typeof s!='object')s={hist:[{id:uid(),type:'wifi',label:'Uy_WiFi',payload:encode('wifi',FDEF.wifi),f:Object.assign({},FDEF.wifi),o:Object.assign({},ODEF),at:Date.now()-864e5},
  {id:uid(),type:'vcard',label:'Aziz Karimov',payload:encode('vcard',FDEF.vcard),f:Object.assign({},FDEF.vcard),o:Object.assign({},ODEF,{ec:'Q',style:'rounded',fg:'#1d6fb8'}),at:Date.now()-2*864e5}]};
 s.tab=['make','read','hist'].includes(s.tab)?s.tab:'make';s.type=TNAME[s.type]?s.type:'text';
 const f={};for(const k in FDEF)f[k]=Object.assign({},FDEF[k],(s.f||{})[k]||{});s.f=f;s.o=Object.assign({},ODEF,s.o||{});if(!ECL[s.o.ec])s.o.ec='M';
 s.hist=Array.isArray(s.hist)?s.hist.filter(h=>h&&h.payload!=null):[];return s}
let st=load();
const save=()=>S.set(KEY,{tab:st.tab,type:st.type,f:st.f,o:st.o,hist:st.hist});
const saveLater=debounce(save,300);
let el,lib=null,libErr=false,cur=null,pngUrl='',svgUrl='',lastBlob=null,readRes=null,thumbs={};

/* ---------- chizish ---------- */
function matrix(payload,ec){const q=lib(0,ec);q.addData(payload,'Byte');q.make();const n=q.getModuleCount();const m=[];for(let r=0;r<n;r++){const row=[];for(let c=0;c<n;c++)row.push(q.isDark(r,c));m.push(row)}return{n,m,ver:(n-17)/4}}
const isFinder=(r,c,n)=>(r<7&&c<7)||(r<7&&c>=n-7)||(r>=n-7&&c<7);
function rr(ctx,x,y,w,h,r){r=Math.min(r,w/2,h/2);ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
const mctx=document.createElement('canvas').getContext('2d');
function labelGeom(text,n,cell,mg){const code=n*cell;let fs=Math.max(9,code*.062);const font=w=>`700 ${w}px system-ui,-apple-system,"Segoe UI",sans-serif`;mctx.font=font(fs);
 const maxW=code*.44;let t=String(text);while(t.length>1&&mctx.measureText(t).width+fs*1.1>maxW)t=t.slice(0,-1);if(t!=text)t=t.replace(/\s+$/,'')+'…';
 const w=Math.min(maxW,mctx.measureText(t).width+fs*1.1),h=fs*1.9;const cx=(mg+n/2)*cell,cy=cx;return{x:cx-w/2,y:cy-h/2,w,h,fs,t,cx,cy,font:font(fs)}}
function drawQR(cv,Q,o){const px=o.size,n=Q.n,mg=o.margin,cell=px/(n+2*mg),P=i=>Math.round((i+mg)*cell);cv.width=cv.height=px;const ctx=cv.getContext('2d');
 ctx.clearRect(0,0,px,px);if(!o.transp){ctx.fillStyle=o.bg;ctx.fillRect(0,0,px,px)}ctx.fillStyle=o.fg;
 const sq=o.style=='square';
 for(let r=0;r<n;r++)for(let c=0;c<n;c++){if(!Q.m[r][c]||isFinder(r,c,n))continue;
  if(sq)ctx.fillRect(P(c),P(r),P(c+1)-P(c),P(r+1)-P(r));
  else if(o.style=='dots'){ctx.beginPath();ctx.arc((c+mg+.5)*cell,(r+mg+.5)*cell,cell*.43,0,Math.PI*2);ctx.fill()}
  else{ctx.beginPath();rr(ctx,(c+mg)*cell+cell*.04,(r+mg)*cell+cell*.04,cell*.92,cell*.92,cell*.32);ctx.fill()}}
 [[0,0],[0,n-7],[n-7,0]].forEach(([r0,c0])=>{const x=(c0+mg)*cell,y=(r0+mg)*cell;
  if(sq){ctx.fillRect(P(c0),P(r0),P(c0+7)-P(c0),P(r0+1)-P(r0));ctx.fillRect(P(c0),P(r0+6),P(c0+7)-P(c0),P(r0+7)-P(r0+6));ctx.fillRect(P(c0),P(r0),P(c0+1)-P(c0),P(r0+7)-P(r0));ctx.fillRect(P(c0+6),P(r0),P(c0+7)-P(c0+6),P(r0+7)-P(r0));ctx.fillRect(P(c0+2),P(r0+2),P(c0+5)-P(c0+2),P(r0+5)-P(r0+2));return}
  ctx.beginPath();rr(ctx,x,y,7*cell,7*cell,cell*2.2);rr(ctx,x+cell,y+cell,5*cell,5*cell,cell*1.5);ctx.fill('evenodd');
  ctx.beginPath();rr(ctx,x+2*cell,y+2*cell,3*cell,3*cell,o.style=='dots'?cell*1.5:cell*.9);ctx.fill()});
 if(trimU(o.label)){const g=labelGeom(trimU(o.label),n,cell,mg);ctx.fillStyle=o.transp?'#ffffff':o.bg;ctx.beginPath();rr(ctx,g.x,g.y,g.w,g.h,g.h*.3);ctx.fill();
  ctx.fillStyle=o.fg;ctx.font=g.font;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(g.t,g.cx,g.cy+g.fs*.04)}}
function svgQR(Q,o){const n=Q.n,mg=o.margin,tot=n+2*mg,px=o.size;let d='',dots='';const f=v=>+v.toFixed(3);
 for(let r=0;r<n;r++)for(let c=0;c<n;c++){if(!Q.m[r][c]||isFinder(r,c,n))continue;const x=c+mg,y=r+mg;
  if(o.style=='square')d+=`M${x} ${y}h1v1h-1z`;else if(o.style=='dots')dots+=`<circle cx="${x+.5}" cy="${y+.5}" r=".43"/>`;else dots+=`<rect x="${f(x+.04)}" y="${f(y+.04)}" width=".92" height=".92" rx=".32"/>`}
 const rp=(x,y,w,r)=>{if(!r)return`M${x} ${y}h${w}v${w}h${-w}z`;r=f(r);return`M${f(x+r)} ${y}H${f(x+w-r)}A${r} ${r} 0 0 1 ${x+w} ${f(y+r)}V${f(y+w-r)}A${r} ${r} 0 0 1 ${f(x+w-r)} ${y+w}H${f(x+r)}A${r} ${r} 0 0 1 ${x} ${f(y+w-r)}V${f(y+r)}A${r} ${r} 0 0 1 ${f(x+r)} ${y}z`};
 const sq=o.style=='square';let ring='',core='';[[0,0],[0,n-7],[n-7,0]].forEach(([r0,c0])=>{const x=c0+mg,y=r0+mg;ring+=rp(x,y,7,sq?0:2.2)+rp(x+1,y+1,5,sq?0:1.5);core+=rp(x+2,y+2,3,sq?0:o.style=='dots'?1.5:.9)});
 let lab='';if(trimU(o.label)){const cell=px/tot,g=labelGeom(trimU(o.label),n,cell,mg),k=1/cell;
  lab=`<rect x="${f(g.x*k)}" y="${f(g.y*k)}" width="${f(g.w*k)}" height="${f(g.h*k)}" rx="${f(g.h*k*.3)}" fill="${o.transp?'#ffffff':esc(o.bg)}"/><text x="${f(g.cx*k)}" y="${f(g.cy*k)}" font-family="system-ui,-apple-system,'Segoe UI',sans-serif" font-weight="700" font-size="${f(g.fs*k)}" text-anchor="middle" dominant-baseline="central" fill="${esc(o.fg)}">${esc(g.t)}</text>`}
 return`<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 ${tot} ${tot}"${sq?' shape-rendering="crispEdges"':''}>`+
  (o.transp?'':`<rect width="${tot}" height="${tot}" fill="${esc(o.bg)}"/>`)+`<g fill="${esc(o.fg)}">`+(d?`<path d="${d}"/>`:'')+dots+`<path d="${ring}" fill-rule="evenodd"/><path d="${core}"/></g>`+lab+`</svg>`}

/* ---------- HTML ---------- */
const CSS=`<style>
#qrkod .qr-tabs{margin-bottom:18px}
#qrkod .qr-grid{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:24px;align-items:start}
#qrkod .qr-prev{position:sticky;top:12px}
#qrkod .qr-imgbox{background:repeating-conic-gradient(var(--soft) 0 25%,var(--card) 0 50%) 0 0/16px 16px;border:1px solid var(--line);border-radius:var(--r);padding:14px;display:grid;place-items:center;min-height:240px;text-align:center}
#qrkod .qr-imgbox img{display:block;width:min(100%,320px);height:auto}
#qrkod .qr-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}
#qrkod .qr-form .w{grid-column:1/-1}
#qrkod .qr-form textarea{min-height:100px}
#qrkod .qr-msgs{display:flex;flex-direction:column;gap:6px}
#qrkod .qr-msg{font-size:14px;border-radius:10px;padding:8px 12px;background:var(--soft);display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:space-between}
#qrkod .qr-msg.bad{color:var(--bad)}#qrkod .qr-msg.warn{color:var(--warn)}
#qrkod .qr-pw{display:flex;gap:8px}
#qrkod .qr-sws{display:flex;flex-wrap:wrap;gap:6px}
#qrkod .qr-sw{width:44px;height:44px;min-height:44px;border-radius:10px;padding:0;border:1px solid var(--line);display:grid;place-items:center}
#qrkod .qr-sw i{display:block;width:22px;height:22px;border-radius:4px}
#qrkod .qr-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}
#qrkod .qr-col{display:flex;gap:8px;align-items:center}
#qrkod .qr-col input[type=text]{font-family:'Geist Mono',ui-monospace,monospace}
#qrkod .qr-info{font-size:13px;color:var(--mut);margin-top:8px}
#qrkod .qr-dl a.btn,#qrkod a.btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:9px 16px;border-radius:10px;font-weight:600;text-decoration:none;background:var(--accb,var(--acc));color:#fff}
#qrkod a.btn:hover{background:var(--acc2)}
#qrkod a.btn.ghost{background:transparent;color:var(--ink);border:1px solid var(--line)}
#qrkod a.btn.ghost:hover{background:var(--soft)}
#qrkod pre.qr-raw{white-space:pre-wrap;overflow-wrap:anywhere;background:var(--soft);border-radius:10px;padding:10px 12px;font:14px/1.5 'Geist Mono',ui-monospace,monospace;margin:0;max-height:260px;overflow:auto}
#qrkod .qr-drop{border:2px dashed var(--line);border-radius:var(--r);padding:28px 16px;text-align:center;display:flex;flex-direction:column;gap:12px;align-items:center}
#qrkod .qr-drop.over{border-color:var(--acc);background:var(--accs)}
#qrkod .qr-rgrid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:20px;margin-top:18px;align-items:start}
#qrkod .qr-rgrid img{max-width:100%;max-height:360px;border-radius:10px;border:1px solid var(--line);display:block;margin:0 auto}
#qrkod .qr-kv td:first-child{color:var(--mut);width:38%;font-size:14px}
#qrkod .qr-kv td{overflow-wrap:anywhere}
#qrkod .qr-hl{list-style:none;margin:0;padding:0}
#qrkod .qr-hl li{display:grid;grid-template-columns:56px minmax(0,1fr) auto;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}
#qrkod .qr-hl .th{width:56px;height:56px;border-radius:8px;background:#fff;border:1px solid var(--line);display:grid;place-items:center;overflow:hidden}
#qrkod .qr-hl .th img{width:100%;height:100%}
#qrkod .qr-hl .t{overflow:hidden}
#qrkod .qr-hl .t b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#qrkod .qr-hl .t span{display:block;font-size:13px;color:var(--mut);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#qrkod .qr-hl .a{display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end}
@media(max-width:900px){#qrkod .qr-grid,#qrkod .qr-rgrid{grid-template-columns:minmax(0,1fr)}#qrkod .qr-prev{position:static}}
@media(max-width:520px){#qrkod .qr-hl li{grid-template-columns:48px minmax(0,1fr)}#qrkod .qr-hl .th{width:48px;height:48px}#qrkod .qr-hl .a{grid-column:1/-1;justify-content:flex-start}}
</style>`;
const fld=(f,label,opt)=>{opt=opt||{};const v=st.f[st.type][f];const w=opt.w?' w':'';const ph=opt.ph?` placeholder="${esc(opt.ph)}"`:'';
 if(opt.ta)return`<label class="f${w}">${label}<textarea data-f="${f}" id="qr-f-${f}"${ph} spellcheck="${opt.spell?'true':'false'}">${esc(v)}</textarea>${opt.hint?`<span class="hint">${opt.hint}</span>`:''}</label>`;
 return`<label class="f${w}">${label}<input data-f="${f}" id="qr-f-${f}" type="${opt.type||'text'}" value="${esc(v)}"${ph}${opt.im?` inputmode="${opt.im}"`:''} autocomplete="off" spellcheck="false">${opt.hint?`<span class="hint">${opt.hint}</span>`:''}</label>`};
function formHTML(){const t=st.type,f=st.f[t];switch(t){
 case 'text':return fld('text','Matn yoki havola',{ta:1,w:1,spell:1,ph:'https://… yoki istalgan matn',hint:`<span id="qr-cnt"></span>`});
 case 'wifi':return fld('ssid','Tarmoq nomi (SSID)',{ph:'Masalan: Uy_WiFi'})+`<label class="f">Himoya turi<select data-f="enc" id="qr-f-enc">${[['WPA','WPA / WPA2 / WPA3'],['WEP','WEP (eski)'],['nopass','Ochiq tarmoq (parolsiz)']].map(([v,l])=>`<option value="${v}" ${f.enc==v?'selected':''}>${l}</option>`).join('')}</select></label>`+
  `<label class="f w" ${f.enc=='nopass'?'hidden':''} id="qr-pwl">Parol<div class="qr-pw"><input data-f="pass" id="qr-f-pass" type="password" value="${esc(f.pass)}" autocomplete="off" spellcheck="false"><button type="button" class="ghost sm" id="qr-pwshow" aria-pressed="false">Ko‘rsatish</button></div></label>`+
  `<label class="ck w"><input type="checkbox" data-f="hidden" ${f.hidden?'checked':''}> Yashirin tarmoq (nomi efirga chiqarilmaydi)</label><p class="small muted w" style="margin:0">Telefon kamerasi kodni o‘qisa, parolni yozmasdan tarmoqqa ulanadi. Maxsus belgilar (\\ ; , : ") avtomatik ekranlanadi.</p>`;
 case 'tel':return fld('tel','Telefon raqami',{type:'tel',im:'tel',ph:'+998 90 123 45 67',w:1});
 case 'sms':return fld('tel','Qabul qiluvchi raqami',{type:'tel',im:'tel',ph:'+998 90 123 45 67',w:1})+fld('msg','Xabar matni',{ta:1,w:1,spell:1});
 case 'email':return fld('to','Kimga (email)',{type:'email',im:'email',ph:'nom@example.uz',w:1})+fld('sub','Mavzu',{w:1})+fld('body','Xat matni',{ta:1,w:1,spell:1});
 case 'vcard':return fld('ism','Ism')+fld('fam','Familiya')+fld('tel','Mobil telefon',{type:'tel',im:'tel',ph:'+998 …'})+fld('tel2','Ish telefoni',{type:'tel',im:'tel'})+fld('email','Email',{type:'email',im:'email'})+fld('url','Sayt',{type:'url',im:'url',ph:'https://'})+fld('org','Tashkilot')+fld('title','Lavozim')+fld('adr','Manzil',{w:1})+fld('note','Izoh',{w:1})+`<p class="small muted w" style="margin:0">vCard 3.0 formatida — telefon «Kontaktlarga qo‘shish»ni taklif qiladi.</p>`;
 case 'geo':return fld('lat','Kenglik (latitude)',{im:'decimal',ph:'41.311151',hint:'Ikkala sonni «41.31, 69.27» ko‘rinishida shu yerga joylasangiz, avtomatik ajratiladi.'})+fld('lon','Uzunlik (longitude)',{im:'decimal',ph:'69.279737'})+
  `<div class="row w"><button type="button" class="ghost" id="qr-geo">Joriy joylashuvim</button><a class="btn ghost" id="qr-osm" target="_blank" rel="noopener">Xaritada tekshirish</a></div>`;
 case 'tg':return fld('user','Foydalanuvchi, kanal yoki bot nomi',{ph:'@username yoki t.me/username',w:1,hint:'Kod https://t.me/… havolasini saqlaydi — skaner qilinganda Telegram ochiladi.'});
 }return''}
function buildHTML(){const o=st.o;
 el.innerHTML=CSS+`<div class="head"><div><h2>QR-kod</h2><p class="sub">Matn, havola, Wi-Fi, kontakt va boshqalar uchun QR-kod yarating, rasmdagi kodni o‘qing. Hammasi shu brauzerda bajariladi.</p></div></div>
 <div class="seg qr-tabs" role="tablist" id="qr-tabs"><button type="button" role="tab" data-tab="make">Yaratish</button><button type="button" role="tab" data-tab="read">O‘qish</button><button type="button" role="tab" data-tab="hist">Tarix <span class="tag" id="qr-hn">0</span></button></div>
 <div id="qr-p-make" hidden><div class="qr-grid">
  <div class="stack">
   <div class="chips" id="qr-types" role="tablist" aria-label="QR-kod turi">${TYPES.map(([k,l])=>`<button type="button" class="chip" data-type="${k}" role="tab">${l}</button>`).join('')}</div>
   <div class="qr-form" id="qr-form"></div>
   <div class="qr-msgs" id="qr-msgs" aria-live="polite"></div>
   <details id="qr-opt" open><summary>Ko‘rinish sozlamalari</summary><div class="stack" style="padding-bottom:6px">
    <div class="qr-cols">
     <label class="f">O‘lcham: <b id="qr-sizeb" style="color:var(--ink)">${o.size} px</b><input type="range" id="qr-size" min="128" max="2048" step="32" value="${o.size}"></label>
     <label class="f">Chet bo‘shlig‘i: <b id="qr-mgb" style="color:var(--ink)">${o.margin} modul</b><input type="range" id="qr-mg" min="0" max="10" step="1" value="${o.margin}"></label>
    </div>
    <div><div class="small muted" style="margin-bottom:6px">Xatoni tuzatish darajasi (kod qanchasi shikastlansa ham o‘qiladi)</div><div class="seg" id="qr-ec">${Object.keys(ECL).map(k=>`<button type="button" data-ec="${k}">${k} <span class="muted tiny">${ECL[k][1]}</span></button>`).join('')}</div></div>
    <div><div class="small muted" style="margin-bottom:6px">Shakl</div><div class="seg" id="qr-style">${STYLES.map(([k,l])=>`<button type="button" data-style="${k}">${l}</button>`).join('')}</div></div>
    <div class="qr-cols">
     <label class="f">Kod rangi<div class="qr-col"><input type="color" id="qr-fg" value="${esc(o.fg)}" aria-label="Kod rangi"><input type="text" id="qr-fgt" value="${esc(o.fg)}" maxlength="7" aria-label="Kod rangi (hex)"></div></label>
     <label class="f">Fon rangi<div class="qr-col"><input type="color" id="qr-bg" value="${esc(o.bg)}" aria-label="Fon rangi"><input type="text" id="qr-bgt" value="${esc(o.bg)}" maxlength="7" aria-label="Fon rangi (hex)"></div></label>
    </div>
    <div class="row"><div class="qr-sws" id="qr-sws">${SWATCH.map(([a,b],i)=>`<button type="button" class="qr-sw" data-sw="${i}" style="background:${b}" aria-label="Rang to‘plami ${i+1}"><i style="background:${a}"></i></button>`).join('')}</div><button type="button" class="ghost sm" id="qr-swap">Ranglarni almashtirish</button></div>
    <label class="ck"><input type="checkbox" id="qr-transp" ${o.transp?'checked':''}> Shaffof fon (PNG va SVG uchun)</label>
    <label class="f">Markaziy yozuv (ixtiyoriy)<input id="qr-label" value="${esc(o.label)}" maxlength="24" placeholder="Masalan: MENYU" autocomplete="off"><span class="hint">Kod o‘rtasiga qisqa matn qo‘yiladi. Q yoki H darajasi bilan ishlating.</span></label>
    <div class="row"><button type="button" class="ghost sm" id="qr-oreset">Sozlamalarni tiklash</button></div>
   </div></details>
  </div>
  <div class="qr-prev stack">
   <div class="qr-imgbox" id="qr-box"><span class="muted">Yuklanmoqda…</span></div>
   <div class="qr-info" id="qr-info"></div>
   <div class="row qr-dl"><a class="btn" id="qr-dpng" download="qr-kod.png">PNG yuklab olish</a><a class="btn ghost" id="qr-dsvg" download="qr-kod.svg">SVG</a></div>
   <div class="row"><button type="button" class="ghost" id="qr-cimg">Rasmni nusxalash</button><button type="button" class="ghost" id="qr-ctxt">Matnni nusxalash</button><button type="button" class="dark" id="qr-save">Tarixga saqlash</button></div>
   <p class="small muted" style="margin:0">Yuklab olish ishlamasa, rasmni bosib turing (telefonda) yoki sichqonchaning o‘ng tugmasi bilan «Rasmni saqlash»ni tanlang.</p>
   <details><summary>Kodlangan matn</summary><pre class="qr-raw" id="qr-raw"></pre></details>
  </div>
 </div></div>
 <div id="qr-p-read" hidden>
  <div class="qr-drop" id="qr-drop" tabindex="0" aria-label="QR-kodli rasmni shu yerga tashlang">
   <b>QR-kodli rasmni shu yerga tashlang</b>
   <span class="muted small">yoki faylni tanlang, yoxud skrinshotni <kbd>Ctrl</kbd> + <kbd>V</kbd> bilan joylang</span>
   <div class="row" style="justify-content:center"><button type="button" id="qr-pick">Rasm tanlash</button><button type="button" class="ghost" id="qr-pclip">Buferdan joylash</button></div>
   <input type="file" id="qr-file" accept="image/*" hidden>
  </div>
  <div id="qr-rst" class="small muted" aria-live="polite" style="margin-top:10px"></div>
  <div class="qr-rgrid" id="qr-rgrid" hidden><div id="qr-rimg"></div><div id="qr-rres" class="stack"></div></div>
  <p class="small muted" style="margin-top:18px">Kamera ishlatilmaydi: kodni rasmga oling yoki skrinshot qiling, so‘ng shu yerga yuklang. Rasm hech qayerga yuborilmaydi.</p>
 </div>
 <div id="qr-p-hist" hidden>
  <div class="row" style="margin-bottom:10px"><input id="qr-hq" type="search" placeholder="Tarixdan qidirish…" autocomplete="off" aria-label="Tarixdan qidirish"><select id="qr-ht" aria-label="Tur bo‘yicha"><option value="">Barcha turlar</option>${TYPES.map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select></div>
  <ul class="qr-hl" id="qr-hl"></ul>
  <div class="row" style="margin-top:12px"><button type="button" class="danger sm" id="qr-hclr">Tarixni tozalash</button><span class="small muted">Oxirgi ${HMAX} ta kod saqlanadi.</span></div>
 </div>`}

/* ---------- yaratish ---------- */
function renderForm(){$$('#qr-types button',el).forEach(b=>{const on=b.dataset.type==st.type;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});$('qr-form').innerHTML=formHTML();syncFormExtras()}
function syncFormExtras(){const f=st.f[st.type];
 if(st.type=='text'){const c=$('qr-cnt');if(c){const b=new TextEncoder().encode(f.text||'').length;c.textContent=`${[...(f.text||'')].length} belgi · ${b} bayt`}}
 if(st.type=='geo'){const a=geoNum(f.lat),b=geoNum(f.lon),l=$('qr-osm');if(l){const ok=!isNaN(a)&&!isNaN(b)&&Math.abs(a)<=90&&Math.abs(b)<=180;l.hidden=!ok;if(ok)l.href=`https://www.openstreetmap.org/?mlat=${a}&mlon=${b}#map=16/${a}/${b}`}}}
function renderOpts(){const o=st.o;$$('#qr-ec button',el).forEach(b=>b.classList.toggle('on',b.dataset.ec==o.ec));$$('#qr-style button',el).forEach(b=>b.classList.toggle('on',b.dataset.style==o.style));
 $('qr-sizeb').textContent=o.size+' px';$('qr-mgb').textContent=o.margin+' modul';$('qr-size').value=o.size;$('qr-mg').value=o.margin;
 $('qr-fg').value=o.fg;$('qr-bg').value=o.bg;$('qr-fgt').value=o.fg;$('qr-bgt').value=o.bg;$('qr-transp').checked=o.transp;$('qr-label').value=o.label}
function msgs(list){$('qr-msgs').innerHTML=list.map(x=>`<div class="qr-msg ${x.l}"><span>${esc(x.m)}</span>${x.act?`<button type="button" class="ghost sm" data-act="${x.act}">${esc(x.al)}</button>`:''}</div>`).join('')}
function revoke(){if(svgUrl){URL.revokeObjectURL(svgUrl);svgUrl=''}}
function setOut(ok){['qr-dpng','qr-dsvg'].forEach(id=>{const a=$(id);if(!ok){a.removeAttribute('href');a.setAttribute('aria-disabled','true');a.style.opacity='.45';a.style.pointerEvents='none'}else{a.removeAttribute('aria-disabled');a.style.opacity='';a.style.pointerEvents=''}});
 ['qr-cimg','qr-ctxt','qr-save'].forEach(id=>$(id).disabled=!ok)}
function render(){if(!el)return;syncFormExtras();const t=st.type,f=st.f[t],o=st.o;const v=validate(t,f);
 const extra=[];const cr=contrast(o.fg,o.transp?'#ffffff':o.bg);
 if(cr<3)extra.push({l:'bad',m:`Kontrast juda past (${num(cr,1)}:1) — ko‘p skanerlar bu kodni o‘qiy olmaydi. To‘qroq kod rangini tanlang.`,act:'defcol',al:'Standart ranglar'});
 else if(cr<4.5)extra.push({l:'warn',m:`Kontrast past (${num(cr,1)}:1) — yomon yorug‘likda o‘qish qiyinlashishi mumkin.`});
 if(!o.transp&&lum(o.fg)>lum(o.bg)+.05)extra.push({l:'warn',m:'Kod rangi fondan ochroq (inversiya) — ayrim skanerlar bunday kodni o‘qimaydi.',act:'swap',al:'Almashtirish'});
 if(trimU(o.label)&&(o.ec=='L'||o.ec=='M'))extra.push({l:'warn',m:'Markaziy yozuv kodning bir qismini yopadi — H darajasi tavsiya etiladi.',act:'ech',al:'H ga o‘tkazish'});
 if(o.margin<2)extra.push({l:'warn',m:'Chet bo‘shlig‘i 2 moduldan kam — kod boshqa tasvirlar yonida yomon o‘qilishi mumkin.'});
 if(t=='text'&&v.some(x=>x.l=='warn'&&/https/.test(x.m)))v.forEach(x=>{if(/https/.test(x.m)){x.act='https';x.al='https:// qo‘shish'}});
 msgs(v.concat(extra));
 const box=$('qr-box');
 if(libErr){box.innerHTML=`<div class="stack"><b class="bad">QR-kod kutubxonasini yuklab bo‘lmadi.</b><span class="small muted">Internet aloqasini tekshiring — kutubxona bir marta yuklanadi.</span><div><button type="button" id="qr-retry">Qayta urinish</button></div></div>`;setOut(false);$('qr-info').textContent='';return}
 if(!lib){box.innerHTML='<span class="muted">Yuklanmoqda…</span>';setOut(false);return}
 const payload=encode(t,f);$('qr-raw').textContent=payload;
 if(v.some(x=>x.l=='bad')||!payload){box.innerHTML='<span class="muted">Maydonlarni to‘ldiring — kod shu yerda paydo bo‘ladi.</span>';setOut(false);$('qr-info').textContent='';cur=null;return}
 const bytes=new TextEncoder().encode(payload).length;
 if(bytes>ECMAX[o.ec]){box.innerHTML=`<div class="stack"><b class="bad">Matn juda uzun: ${num(bytes)} bayt.</b><span class="small muted">${o.ec} darajasida ko‘pi bilan ${num(ECMAX[o.ec])} bayt sig‘adi. Matnni qisqartiring yoki pastroq darajani tanlang.</span></div>`;setOut(false);$('qr-info').textContent='';cur=null;return}
 let Q;try{Q=matrix(payload,o.ec)}catch(e){box.innerHTML='<b class="bad">Kod yaratib bo‘lmadi — matnni qisqartiring.</b>';setOut(false);cur=null;return}
 const cv=document.createElement('canvas');drawQR(cv,Q,o);const url=cv.toDataURL('image/png');
 box.innerHTML=`<img id="qr-img" src="${url}" alt="${esc('QR-kod: '+labelOf(t,f))}" width="${o.size}" height="${o.size}">`;
 cur={payload,Q,cv,type:t};lastBlob=null;
 const name='qr-'+t+'-'+today();const a=$('qr-dpng');a.href=url;a.download=name+'.png';
 revoke();const svg=svgQR(Q,o);svgUrl=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));const b=$('qr-dsvg');b.href=svgUrl;b.download=name+'.svg';cur.svg=svg;
 setOut(true);
 $('qr-info').textContent=`Versiya ${Q.ver} · ${Q.n}×${Q.n} modul · ${num(bytes)} bayt · tuzatish ${o.ec} (${ECL[o.ec][1]}) · ${o.size}×${o.size} px`}
const renderLater=debounce(render,120);
function canvasBlob(cv){return new Promise(r=>cv.toBlob(b=>r(b),'image/png'))}
async function copyImg(btn){if(!cur)return;try{if(!navigator.clipboard||!window.ClipboardItem)throw new Error('no');const blob=await canvasBlob(cur.cv);await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);
  const o=btn.dataset.lbl||btn.textContent;btn.dataset.lbl=o;btn.textContent='Nusxa olindi';setTimeout(()=>btn.textContent=o,1500)}
 catch(e){toast('Rasmni nusxalab bo‘lmadi — rasmni bosib turing yoki o‘ng tugma bilan nusxalang')}}
function saveHist(){if(!cur)return;const t=st.type,f=Object.assign({},st.f[t]);const ex=st.hist.find(h=>h.type==t&&h.payload==cur.payload);
 if(ex){st.hist=st.hist.filter(h=>h!==ex);Object.assign(ex,{o:Object.assign({},st.o),at:Date.now()});st.hist.unshift(ex);delete thumbs[ex.id];save();renderHist();toast('Tarixda yangilandi');return}
 const h={id:uid(),type:t,label:labelOf(t,f),payload:cur.payload,f,o:Object.assign({},st.o),at:Date.now()};st.hist.unshift(h);
 const cut=st.hist.slice(HMAX);st.hist=st.hist.slice(0,HMAX);save();renderHist();
 toast('Tarixga saqlandi'+(cut.length?` (eng eskisi o‘chirildi)`:''),{undo:()=>{st.hist=st.hist.filter(x=>x.id!==h.id).concat(cut);save();renderHist()}})}

/* ---------- tarix ---------- */
function thumb(h){if(thumbs[h.id])return thumbs[h.id];if(!lib)return'';try{const Q=matrix(h.payload,(h.o&&h.o.ec)||'M');const o=Object.assign({},ODEF,h.o||{},{size:112,label:''});const cv=document.createElement('canvas');drawQR(cv,Q,o);return thumbs[h.id]=cv.toDataURL()}catch(e){return''}}
function fdt(ms){const d=new Date(ms);return d.getDate()+'.'+pad(d.getMonth()+1)+'.'+d.getFullYear()+' '+pad(d.getHours())+':'+pad(d.getMinutes())}
function renderHist(){$('qr-hn').textContent=st.hist.length;const q=($('qr-hq').value||'').toLowerCase().trim(),ty=$('qr-ht').value;
 const list=st.hist.filter(h=>(!ty||h.type==ty)&&(!q||(h.label+' '+h.payload).toLowerCase().includes(q)));
 $('qr-hclr').disabled=!st.hist.length;
 $('qr-hl').innerHTML=list.length?list.map(h=>{const th=thumb(h);return`<li><div class="th">${th?`<img src="${th}" alt="">`:''}</div><div class="t"><b>${esc(h.label||'—')}</b><span>${esc(TNAME[h.type]||'Matn')} · ${esc(fdt(h.at))}${h.src=='read'?' · o‘qilgan':''}</span><span class="mono">${esc(h.payload.replace(/\s+/g,' ').slice(0,90))}</span></div>
  <div class="a"><button type="button" class="sm" data-hopen="${h.id}">Ochish</button><button type="button" class="ghost sm" data-hcopy="${h.id}">Nusxa</button><button type="button" class="ghost sm" data-hren="${h.id}">Nomlash</button><button type="button" class="x" data-hdel="${h.id}" aria-label="O‘chirish">×</button></div></li>`}).join('')
  :`<li style="display:block"><div class="empty">${st.hist.length?'Hech narsa topilmadi.':'Tarix bo‘sh. «Yaratish» bo‘limida «Tarixga saqlash»ni bosing.'}</div></li>`}
function openHist(id){const h=st.hist.find(x=>x.id==id);if(!h)return;st.type=TNAME[h.type]?h.type:'text';st.f[st.type]=Object.assign({},FDEF[st.type],h.f||{});if(h.o)st.o=Object.assign({},ODEF,h.o);save();renderForm();renderOpts();setTab('make');render()}

/* ---------- o‘qish ---------- */
function rstat(html){$('qr-rst').innerHTML=html}
function fixText(r){let s=r.data||'';if(/[\u00c0-\u00ff][\u0080-\u00bf]/.test(s)&&r.binaryData){try{s=new TextDecoder('utf-8',{fatal:true}).decode(new Uint8Array(r.binaryData))}catch(e){}}return s}
async function decodeBlob(blob){if(!blob)return;if(!/^image\//.test(blob.type||'image/')){rstat('<span class="bad">Bu rasm fayli emas.</span>');return}
 setTab('read');$('qr-rgrid').hidden=true;rstat('Yuklanmoqda…');let jsQR;
 try{jsQR=await loadLib(LIB_READ,'jsQR')}catch(e){rstat('<span class="bad">O‘qish kutubxonasini yuklab bo‘lmadi. Internet aloqasini tekshirib, qayta urinib ko‘ring.</span>');return}
 const url=URL.createObjectURL(blob);const img=new Image();
 img.onerror=()=>{URL.revokeObjectURL(url);rstat('<span class="bad">Rasmni ochib bo‘lmadi — boshqa format (PNG yoki JPG) bilan urinib ko‘ring.</span>')};
 img.onload=()=>{URL.revokeObjectURL(url);rstat('Kod qidirilmoqda…');setTimeout(()=>scan(img,jsQR),20)};img.src=url}
function scan(img,jsQR){const W=img.naturalWidth,H=img.naturalHeight;if(!W||!H){rstat('<span class="bad">Rasm bo‘sh.</span>');return}
 const cv=document.createElement('canvas'),ctx=cv.getContext('2d',{willReadFrequently:true});let res=null,sc=1;
 const sizes=[1400,900,600,380].filter((m,i)=>i==0||Math.max(W,H)>m);
 for(const m of sizes){sc=Math.min(1,m/Math.max(W,H));cv.width=Math.max(1,Math.round(W*sc));cv.height=Math.max(1,Math.round(H*sc));ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);ctx.drawImage(img,0,0,cv.width,cv.height);
  const d=ctx.getImageData(0,0,cv.width,cv.height);try{res=jsQR(d.data,cv.width,cv.height,{inversionAttempts:'attemptBoth'})}catch(e){res=null}if(res&&(res.data||res.binaryData&&res.binaryData.length))break;res=null}
 $('qr-rgrid').hidden=false;
 if(res){const L=res.location;ctx.strokeStyle='#ff4f00';ctx.lineWidth=Math.max(3,cv.width/150);ctx.beginPath();[L.topLeftCorner,L.topRightCorner,L.bottomRightCorner,L.bottomLeftCorner].forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.stroke()}
 $('qr-rimg').innerHTML=`<img src="${cv.toDataURL('image/jpeg',.85)}" alt="Yuklangan rasm">`;
 if(!res){readRes=null;rstat('');$('qr-rres').innerHTML=`<div class="err"><b>QR-kod topilmadi.</b><br><span class="small">Kod rasmda to‘liq ko‘rinsin, xira yoki juda kichik bo‘lmasin. Kodni kesib (crop) yuklab ko‘ring.</span></div>`;return}
 const text=fixText(res);readRes={text,p:parseContent(text)};rstat('<span class="ok">QR-kod o‘qildi.</span>');showRead()}
function showRead(){const {text,p}=readRes;const fields=p.fields||[];const isUrl=p.url&&/^https?:\/\//i.test(p.url);
 const pass=p.type=='wifi'&&p.f.pass;
 $('qr-rres').innerHTML=`<div class="row between"><span class="tag acc">${esc(p.url&&p.type=='text'?'Havola':TNAME[p.type]||'Matn')}</span><span class="small muted">${num([...text].length)} belgi</span></div>
  ${fields.length?`<table class="qr-kv">${fields.map(([k,v])=>`<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}</table>`:''}
  <div><div class="small muted" style="margin-bottom:4px">To‘liq matn</div><pre class="qr-raw">${esc(text)||'<span class="muted">(bo‘sh)</span>'}</pre></div>
  <div class="row">${isUrl?`<a class="btn" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">Havolani ochish</a>`:''}<button type="button" class="${isUrl?'ghost':''}" id="qr-rcopy">Nusxalash</button>${pass?'<button type="button" class="ghost" id="qr-rpass">Parolni nusxalash</button>':''}<button type="button" class="ghost" id="qr-redit">Yaratishda ochish</button><button type="button" class="ghost" id="qr-rsave">Tarixga saqlash</button></div>
  ${isUrl?'<p class="small muted" style="margin:0">Havolani ochishdan oldin manzilni tekshiring — QR-kodlar orqali firibgarlik ham uchraydi.</p>':''}`}

/* ---------- tablar va hodisalar ---------- */
function setTab(t){st.tab=t;saveLater();$$('#qr-tabs button',el).forEach(b=>{const on=b.dataset.tab==t;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});['make','read','hist'].forEach(k=>$('qr-p-'+k).hidden=k!=t);
 if(t=='hist')renderHist();if(t=='read')loadLib(LIB_READ,'jsQR').catch(()=>{})}
function ensureLib(){libErr=false;render();loadLib(LIB_GEN,'qrcode').then(q=>{q.stringToBytes=q.stringToBytesFuncs['UTF-8'];lib=q;thumbs={};render();if(st.tab=='hist')renderHist()}).catch(()=>{libErr=true;render()})}
function setColor(k,v){if(!/^#[0-9a-f]{6}$/i.test(v))return false;st.o[k]=v.toLowerCase();return true}
const onPaste=e=>{if(!el||el.hidden)return;const items=[...(e.clipboardData&&e.clipboardData.items||[])];const it=items.find(i=>i.kind=='file'&&/^image\//.test(i.type));
 if(!it)return;e.preventDefault();decodeBlob(it.getAsFile())};

function bind(){
 el.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||!el.contains(b))return;const id=b.id,d=b.dataset;
  if(d.tab){setTab(d.tab);return}
  if(d.type){st.type=d.type;saveLater();renderForm();render();return}
  if(d.ec){st.o.ec=d.ec;renderOpts();saveLater();render();return}
  if(d.style){st.o.style=d.style;renderOpts();saveLater();render();return}
  if(d.sw!=null){const[a,c]=SWATCH[+d.sw];st.o.fg=a;st.o.bg=c;renderOpts();saveLater();render();return}
  if(d.act){if(d.act=='https'){st.f.text.text='https://'+trimU(st.f.text.text);renderForm()}else if(d.act=='ech')st.o.ec='H';else if(d.act=='swap'){[st.o.fg,st.o.bg]=[st.o.bg,st.o.fg]}else if(d.act=='defcol'){st.o.fg=ODEF.fg;st.o.bg=ODEF.bg}renderOpts();saveLater();render();return}
  if(d.hopen){openHist(d.hopen);return}
  if(d.hcopy){const h=st.hist.find(x=>x.id==d.hcopy);if(h)copy(h.payload,b);return}
  if(d.hren){const h=st.hist.find(x=>x.id==d.hren);if(!h)return;const v=await promptBox('Nomini o‘zgartirish',h.label);if(v!=null&&v.trim()){h.label=v.trim().slice(0,80);save();renderHist()}return}
  if(d.hdel){const i=st.hist.findIndex(x=>x.id==d.hdel);if(i<0)return;const[h]=st.hist.splice(i,1);save();renderHist();toast('O‘chirildi: '+h.label,{undo:()=>{st.hist.splice(Math.min(i,st.hist.length),0,h);save();renderHist()}});return}
  switch(id){
  case 'qr-pwshow':{const i=$('qr-f-pass');const sh=i.type=='password';i.type=sh?'text':'password';b.textContent=sh?'Yashirish':'Ko‘rsatish';b.setAttribute('aria-pressed',sh);return}
  case 'qr-swap':[st.o.fg,st.o.bg]=[st.o.bg,st.o.fg];renderOpts();saveLater();render();return;
  case 'qr-oreset':st.o=Object.assign({},ODEF);renderOpts();saveLater();render();toast('Ko‘rinish sozlamalari tiklandi');return;
  case 'qr-retry':ensureLib();return;
  case 'qr-cimg':copyImg(b);return;
  case 'qr-ctxt':if(cur)copy(cur.payload,b);return;
  case 'qr-save':saveHist();return;
  case 'qr-geo':if(!navigator.geolocation){toast('Brauzer joylashuvni aniqlay olmaydi');return}b.disabled=true;b.textContent='Aniqlanmoqda…';
   navigator.geolocation.getCurrentPosition(p=>{b.disabled=false;b.textContent='Joriy joylashuvim';st.f.geo.lat=fmtCoord(p.coords.latitude);st.f.geo.lon=fmtCoord(p.coords.longitude);saveLater();renderForm();render()},
    ()=>{b.disabled=false;b.textContent='Joriy joylashuvim';toast('Joylashuvni aniqlab bo‘lmadi — ruxsat berilmagan yoki mavjud emas')},{enableHighAccuracy:true,timeout:15000});return;
  case 'qr-pick':$('qr-file').click();return;
  case 'qr-pclip':try{if(!navigator.clipboard||!navigator.clipboard.read)throw 0;const items=await navigator.clipboard.read();for(const it of items){const ty=it.types.find(x=>/^image\//.test(x));if(ty){decodeBlob(await it.getType(ty));return}}toast('Buferda rasm topilmadi')}catch(err){toast('Buferga kirish imkoni yo‘q — Ctrl + V bosing')}return;
  case 'qr-rcopy':if(readRes)copy(readRes.text,b);return;
  case 'qr-rpass':if(readRes)copy(readRes.p.f.pass,b);return;
  case 'qr-redit':if(!readRes)return;st.type=readRes.p.type;st.f[st.type]=Object.assign({},FDEF[st.type],readRes.p.f);save();renderForm();setTab('make');render();return;
  case 'qr-rsave':{if(!readRes)return;const p=readRes.p;const ex=st.hist.find(h=>h.payload==readRes.text);if(ex){toast('Bu kod tarixda bor');return}
   const h={id:uid(),type:p.type,label:labelOf(p.type,p.f)||'O‘qilgan kod',payload:readRes.text,f:p.f,o:Object.assign({},ODEF),at:Date.now(),src:'read'};st.hist.unshift(h);st.hist=st.hist.slice(0,HMAX);save();renderHist();toast('Tarixga saqlandi',{undo:()=>{st.hist=st.hist.filter(x=>x.id!==h.id);save();renderHist()}});return}
  case 'qr-hclr':{if(!await confirmBox(`Tarixdagi ${st.hist.length} ta kod o‘chirilsinmi?`,'Tozalash',true))return;const old=st.hist;st.hist=[];save();renderHist();toast('Tarix tozalandi',{undo:()=>{st.hist=old;save();renderHist()}});return}
  }});
 el.addEventListener('input',e=>{const t=e.target,id=t.id;
  if(t.dataset.f){const k=t.dataset.f,f=st.f[st.type];f[k]=t.type=='checkbox'?t.checked:t.value;
   if(st.type=='geo'&&k=='lat'&&/^\s*-?\d+(\.\d+)?\s*[,;\s]\s*-?\d+(\.\d+)?\s*$/.test(t.value)){const p=t.value.trim().split(/\s*[,;\s]\s*/);f.lat=p[0];f.lon=p[1];t.value=p[0];$('qr-f-lon').value=p[1]}
   if(k=='enc'){const l=$('qr-pwl');if(l)l.hidden=t.value=='nopass'}
   saveLater();renderLater();return}
  if(id=='qr-size'){st.o.size=+t.value;$('qr-sizeb').textContent=t.value+' px';saveLater();renderLater();return}
  if(id=='qr-mg'){st.o.margin=+t.value;$('qr-mgb').textContent=t.value+' modul';saveLater();renderLater();return}
  if(id=='qr-fg'||id=='qr-bg'){const k=id=='qr-fg'?'fg':'bg';if(setColor(k,t.value)){$(id+'t').value=st.o[k];saveLater();renderLater()}return}
  if(id=='qr-fgt'||id=='qr-bgt'){const k=id=='qr-fgt'?'fg':'bg';let v=t.value.trim();if(v&&v[0]!='#')v='#'+v;if(setColor(k,v)){$('qr-'+k).value=st.o[k];saveLater();renderLater()}return}
  if(id=='qr-label'){st.o.label=t.value;saveLater();renderLater();return}
  if(id=='qr-hq'){renderHist();return}});
 el.addEventListener('change',e=>{const t=e.target,id=t.id;
  if(t.dataset.f&&t.type=='checkbox'){st.f[st.type][t.dataset.f]=t.checked;saveLater();render();return}
  if(t.dataset.f=='enc'){st.f.wifi.enc=t.value;saveLater();render();return}
  if(id=='qr-transp'){st.o.transp=t.checked;saveLater();render();return}
  if(id=='qr-ht'){renderHist();return}
  if(id=='qr-fgt'||id=='qr-bgt'){t.value=st.o[id=='qr-fgt'?'fg':'bg']}
  if(id=='qr-file'){const f=t.files&&t.files[0];if(f)decodeBlob(f);t.value=''}});
 const drop=$('qr-drop');
 ['dragenter','dragover'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.add('over')}));
 ['dragleave','drop'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.remove('over')}));
 drop.addEventListener('drop',e=>{const f=[...(e.dataTransfer&&e.dataTransfer.files||[])].find(x=>/^image\//.test(x.type));if(f)decodeBlob(f);else rstat('<span class="bad">Rasm fayli topilmadi.</span>')});
 drop.addEventListener('keydown',e=>{if((e.key=='Enter'||e.key==' ')&&e.target==drop){e.preventDefault();$('qr-file').click()}});
 $('qr-tabs').addEventListener('keydown',e=>{if(e.key!='ArrowRight'&&e.key!='ArrowLeft')return;const T=['make','read','hist'];let i=T.indexOf(st.tab)+(e.key=='ArrowRight'?1:-1);i=(i+3)%3;setTab(T[i]);$$('#qr-tabs button',el)[i].focus()});
}

FI.app('qrkod',{
 init(e){el=e;buildHTML();bind();renderForm();renderOpts();$('qr-hn').textContent=st.hist.length;setTab(st.tab);ensureLib()},
 onShow(){document.addEventListener('paste',onPaste)},
 onHide(){document.removeEventListener('paste',onPaste);const i=$('qr-f-pass');if(i&&i.type=='text'){i.type='password';const b=$('qr-pwshow');if(b){b.textContent='Ko‘rsatish';b.setAttribute('aria-pressed','false')}}},
 summary(){const s=S.get(KEY,null);const n=s&&Array.isArray(s.hist)?s.hist.length:2;return n?{value:n+' ta kod',label:'Tarixda saqlangan QR-kodlar'}:{value:'QR',label:'Yaratish va rasmdan o‘qish'}}
});
})();
