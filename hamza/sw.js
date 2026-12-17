/* همزة وصل — عامل الخدمة: إشعارات + عمل بلا إنترنت */
const C="hw-v7";
self.addEventListener("install",e=>{self.skipWaiting();if(/\/p\/\d{7}\/$/.test(self.registration.scope))return;e.waitUntil(caches.open(C).then(c=>c.addAll(["./","icon-192.png","fonts/cairo.woff2"])).catch(()=>{}))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin||!u.pathname.includes("/hamza/"))return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match("./"))))});
var HWC=(function(){
const te=new TextEncoder(),td=new TextDecoder(),cs=crypto.subtle;
const b64=u=>{u=new Uint8Array(u);let s="";for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
const ub=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const hex=async t=>Array.from(new Uint8Array(await cs.digest("SHA-256",te.encode(t))),b=>b.toString(16).padStart(2,"0")).join("");
const norm=c=>String(c||"").replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/[۰-۹]/g,d=>d.charCodeAt(0)-1776).replace(/\D/g,"");
const ok=c=>/^[1-9]\d{11}$/.test(c);
const KC={};
async function skey(c){if(KC[c])return KC[c];const b=await cs.importKey("raw",te.encode(c),"PBKDF2",false,["deriveKey"]);return KC[c]=await cs.deriveKey({name:"PBKDF2",salt:te.encode("hamza-wasl-1"),iterations:100000,hash:"SHA-256"},b,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])}
const rkey=r=>cs.importKey("raw",typeof r==="string"?ub(r):r,"AES-GCM",false,["encrypt","decrypt"]);
async function enc(k,o){const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await cs.encrypt({name:"AES-GCM",iv},k,te.encode(JSON.stringify(o)))),u=new Uint8Array(12+c.length);u.set(iv);u.set(c,12);return b64(u)}
async function dec(k,s){const u=ub(s);return JSON.parse(td.decode(await cs.decrypt({name:"AES-GCM",iv:u.subarray(0,12)},k,u.subarray(12))))}
const h=async c=>(await hex("hw1:"+c)).slice(0,24);
const ctopic=async(s,cl,se)=>"c_"+s+"_"+(await hex("hw1c:"+s+"|"+cl+"|"+se)).slice(0,12);
const roskey=async k=>rkey(new Uint8Array(await cs.digest("SHA-256",te.encode("hw1r:"+k))));
/* حدّ زمني: لا يبقى أي طلب معلّقاً إلى الأبد إن تأخر الخادم */
const post=(u,o,ms)=>{const c=ms&&typeof AbortController!=="undefined"?new AbortController():null,t=c?setTimeout(()=>c.abort(),ms):0;return fetch(u,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(o),signal:c?c.signal:undefined}).then(r=>r.json()).finally(()=>{if(t)clearTimeout(t)})};
return{b64,ub,hex,norm,ok,skey,rkey,enc,dec,h,ctopic,roskey,post}})();

/* مخزن صغير على الهاتف يتشاركه عامل الإشعارات والصفحة */
var IDB=(function(){let D=null;
const op=()=>D?Promise.resolve(D):new Promise((y,n)=>{const r=indexedDB.open("hw",1);r.onupgradeneeded=()=>r.result.createObjectStore("kv");r.onsuccess=()=>y(D=r.result);r.onerror=()=>n(r.error)});
const tx=(m,f)=>op().then(db=>new Promise((y,n)=>{const t=db.transaction("kv",m),q=f(t.objectStore("kv"));t.oncomplete=()=>y(q&&q.result);t.onerror=()=>n(t.error)}));
return{get:k=>tx("readonly",s=>s.get(k)),put:(k,v)=>tx("readwrite",s=>s.put(v,k)),del:k=>tx("readwrite",s=>s.delete(k))}})();

/* همزة وصل — قراءة بيانات الطالب المشفرة (مشتركة بين الصفحة وعامل الإشعارات) */
var HWR=(function(){
/* توزيع الدفعات على الأقساط: نسخة مطابقة لما في التطبيق */
function fal(sl, pl, pre, td) {
  const lns = (sl || []).filter(row => Array.isArray(row) && +row[2] > 0).map((row, idx) => ({ l: String(row[0] || ""), d: String(row[1] || ""), a: +row[2], o: row[3] ? String(row[3]) : "", i: idx }));
  const pays = (pl || []).filter(row => Array.isArray(row) && +row[1] > 0);
  let tot = lns.reduce((acc, row) => acc + row.a, 0), dsc = 0;
  const paid = pays.reduce((acc, row) => acc + (+row[1]), 0);
  if (pre && pre[0] && +pre[1] > 0 && tot > 0) {
   const byd = pays.filter(row => String(row[0]) <= String(pre[0])).reduce((acc, row) => acc + (+row[1]), 0);
   if (byd >= tot - (+pre[1])) {
    dsc = Math.min(+pre[1], tot);
    let rst = dsc;
    for (let idx = lns.length - 1; idx >= 0 && rst > 0; idx--) {
     const cut = Math.min(lns[idx].a, rst);
     lns[idx].a -= cut;
     rst -= cut
    }
    tot -= dsc
   }
  }
  const ord = lns.slice().sort((aa, bb) => aa.d < bb.d ? -1 : aa.d > bb.d ? 1 : aa.i - bb.i);
  let lft = paid;
  ord.forEach(row => {
   row.p = Math.min(row.a, lft);
   lft -= row.p;
   row.r = row.a - row.p;
   row.st = row.r <= 0 ? "ok" : row.d < td ? "late" : row.d === td ? "due" : "up"
  });
  const lts = ord.filter(row => row.st === "late");
  return {
   T: tot,
   pd: paid,
   rem: Math.max(0, tot - paid),
   cr: Math.max(0, paid - tot),
   ds: dsc,
   L: ord,
   late: lts.reduce((acc, row) => acc + row.r, 0),
   ld: lts.length ? Math.max(1, Math.round((Date.parse(td) - Date.parse(lts[0].d)) / 864e5)) : 0,
   nx: ord.find(row => row.st !== "ok") || null
  }
 }
/* دمج بطاقة الإدارة مع وصولات المحاسب */
function fmerge(a,F){const vd=a.vd||[],ids={},p=[],add=r=>{if(Array.isArray(r)&&r[2]&&+r[1]>0&&!ids[r[2]]&&!vd.includes(r[2])){ids[r[2]]=1;p.push(r)}};(a.p||[]).forEach(add);let no=Array.isArray(a.no)?a.no:null;F.forEach(f=>{(f.p||[]).forEach(add);if(Array.isArray(f.no)&&(!no||+f.no[0]>+no[0]))no=f.no});p.sort((x,y)=>String(x[0]).localeCompare(String(y[0])));const o=Object.assign({},a,{p,l:p.map(r=>[r[0],r[1]])});if(no)o.no=no;else delete o.no;return o}
async function read(r,c){
 const key=await HWC.skey(c),P=[];for(const s in r.p){try{P.push(await HWC.dec(key,r.p[s]))}catch(e){}}
 if(!P.length)return null;
 const m=(P.find(p=>p.m&&p.m.rk)||P[0]).m||{},g={},ab=[],ev=[],nt=[],TL=[],EX=[],HW=[],AC=[],ck=m.cl+"|"+m.se;let res=null,sch=null,fe=null,adm=null,FA=null;const py={},FP=[];
 P.forEach(p=>{if(p.g)Object.keys(p.g).forEach(sb=>{const o=g[sb]=g[sb]||{v:{},lo:p.lo||[],by:p.by||""};Object.assign(o.v,p.g[sb]);if(p.ge&&p.ge[sb]){o.e=o.e||{};Object.keys(p.ge[sb]).forEach(l=>{const x=p.ge[sb][l];if(x&&p.g[sb][l]!=null)o.e[l]=x})}});(p.ab||[]).forEach(a=>ab.push({d:a[0],sub:a[1]||p.sub||""}));(p.ev||[]).forEach(e=>ev.push(e));if(p.r)res=p.r;if(p.tt&&Array.isArray(p.tt.l))TL.push({t:+p.tt.t||0,l:p.tt.l,tm:p.tt.tm||[],by:p.by||"",sub:p.sub||""});(Array.isArray(p.ex)?p.ex:[]).forEach(e=>{if(e&&e.id&&Array.isArray(e.l))EX.push(e)});(Array.isArray(p.hw)?p.hw:[]).forEach(h=>{if(h&&h.id)HW.push(Object.assign({by:p.by||""},h))});(Array.isArray(p.ac)?p.ac:[]).forEach(a=>{if(a&&a.id)AC.push(Object.assign({by:p.by||""},a))});(Array.isArray(p.nt)?p.nt:[]).forEach(n=>{if(n&&n.id&&n.au===ck)nt.push(Object.assign({by:p.by||""},n))});if(p.fe&&p.fe.v===2&&Array.isArray(p.fe.s)){if(!FA||(+p.fe.u||0)>(+FA.u||0))FA=p.fe}else if(p.fe&&p.fe.a&&Array.isArray(p.fe.p))FP.push(p.fe);else if(p.fe&&+p.fe.t>0&&Array.isArray(p.fe.l))fe=p.fe;(Array.isArray(p.py)?p.py:[]).forEach(y=>{if(!y||typeof y.y!=="string")return;const o=py[y.y]=py[y.y]||{y:y.y,g:{},ab:0,cl:""};if(y.cl)o.cl=y.cl;o.ab+=+y.ab||0;Object.keys(y.g||{}).forEach(sb=>{const q=o.g[sb]=o.g[sb]||{v:{},lo:y.lo||[]};Object.assign(q.v,y.g[sb])})})});
 if(m.rk){const k=await HWC.rkey(m.rk);for(const s in r.n||{}){try{const o=await HWC.dec(k,r.n[s]);if(o.sch)sch=o.sch;if((o.tt||o.ex||o.x)&&(!adm||(+o.t||0)>(+adm.t||0)))adm=o;(o.l||[]).forEach(n=>{if(n.au==="all"||n.au===m.cl+"|"+m.se)nt.push(Object.assign({by:o.by},n))})}catch(e){}}}
 let tt=null;const at=adm&&adm.tt&&adm.tt[ck],ax=adm&&Array.isArray(adm.x)&&adm.x.includes(ck);
 if(at&&Array.isArray(at.l)&&at.l.length)tt={l:at.l,tm:adm.tm||[],t:+adm.t||0,a:1};
 else if(!ax&&TL.length){const S={};let tm=[],t=0;TL.sort((a,b)=>a.t-b.t).forEach(x=>{if(x.t>=t){t=x.t;if(x.tm&&x.tm.length)tm=x.tm}x.l.forEach(l=>{S[l[0]+"|"+l[1]]=[+l[0],+l[1],String(l[2]||""),x.by]})});const l=Object.values(S).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);if(l.length)tt={l,tm,t}}
 const exs={};(adm&&adm.ex&&adm.ex[ck]||[]).concat(EX).forEach(e=>{if(!exs[e.id])exs[e.id]=e});
 const hws={};HW.forEach(h=>hws[h.id]=h);const acs={};AC.forEach(a=>{if(!acs[a.id]||(a.ph&&!acs[a.id].ph))acs[a.id]=a});
 const nts={};nt.forEach(n=>{if(!nts[n.id])nts[n.id]=n});nt.length=0;Object.keys(nts).forEach(k=>nt.push(nts[k]));
 if(FA)fe=fmerge(FA,FP);
 ab.sort((a,b)=>b.d.localeCompare(a.d));ev.sort((a,b)=>b.id.localeCompare(a.id));nt.sort((a,b)=>b.id.localeCompare(a.id));
 return{m,g,ab,ev,nt,tt,ex:Object.keys(exs).map(k=>exs[k]),hw:Object.keys(hws).map(k=>hws[k]).sort((a,b)=>String(a.due).localeCompare(String(b.due))),ac:Object.keys(acs).map(k=>acs[k]).sort((a,b)=>String(b.d).localeCompare(String(a.d))),r:res,sch,fe,py:Object.keys(py).sort().reverse().map(k=>py[k]),ts:Date.now()}}
/* بصمة كل عنصر ونوعه، لمعرفة الجديد بين مرتين */
function keys(d){const K={};if(!d)return K;
 d.ev.forEach(e=>{K["e"+e.id]=e.t});d.nt.forEach(n=>{K["n"+n.id]="x"});d.ab.forEach(a=>{K["a"+a.d+a.sub]="a"});
 Object.keys(d.g).forEach(sb=>{const v=d.g[sb].v,e=d.g[sb].e||{};Object.keys(v).forEach(k=>{K["g"+sb+"|"+k+"|"+v[k]]="g"});Object.keys(e).forEach(k=>{if(v[k]!=null)K["u"+sb+"|"+k+"|"+e[k].t]="u"})});
 if(d.r)K["r"+d.r.v]="r";const hs=x=>{let h=5381;x=JSON.stringify(x);for(let i=0;i<x.length;i++)h=((h*33)^x.charCodeAt(i))>>>0;return h.toString(36)};if(d.tt&&d.tt.l&&d.tt.l.length)K["j"+hs(d.tt.l)]="j";(d.ex||[]).forEach(e=>{K["k"+e.id+hs(e.l)]="k"});(d.hw||[]).forEach(h=>{K["h"+h.id]="h"});(d.ac||[]).forEach(a=>{K["v"+a.id]="v"});const f=d.fe;if(f&&f.v===2){(f.p||[]).forEach(r=>{if(r[2]&&!/^o/.test(r[2]))K["y"+r[2]]="y"});if(f.rm&&f.rm.t)K["f"+f.rm.t]="f";if(Array.isArray(f.no)&&f.no[0])K["c"+f.no[0]]="c"}return K}
const ORD="sarekxqthvjnwfycpug",TT={s:"استدعاء ولي أمر",a:"تسجيل غياب",r:"النتيجة النهائية",e:"تبليغ امتحان",x:"إعلان من المدرسة",q:"رسالة من المدرسة",t:"شكر وتقدير",n:"ملاحظة من المدرسة",w:"الملخص الأسبوعي",f:"تذكير بقسط",y:"استلمنا دفعتك",c:"بخصوص الأقساط",p:"إذن استلام",g:"درجات جديدة",u:"تعديل درجة",j:"تغيّر جدول الحصص",k:"جدول الامتحانات",h:"واجب جديد",v:"نشاط جديد"};
/* عنوان الإشعار من الفرق: أهم نوع جديد أولاً */
function title(prev,now,name){let nw=Object.keys(now).filter(k=>!(k in prev));if(!nw.length)return null;const sl=k=>k.slice(1,k.lastIndexOf("|")),uS=nw.filter(k=>now[k]==="u").map(sl);nw=nw.filter(k=>!(now[k]==="g"&&uS.includes(sl(k))));
 const ks=nw.map(k=>now[k]).sort((a,b)=>(ORD.indexOf(a)+99)%99-(ORD.indexOf(b)+99)%99),t=TT[ks[0]]||"وصل جديد من المدرسة",fn=String(name||"").trim().split(/\s+/)[0]||"";
 const ik=nw.find(k=>now[k]===ks[0])||"",A=[t+(fn?" — "+fn:""),nw.length>1?"وصلت "+String(nw.length).replace(/\d/g,d=>"٠١٢٣٤٥٦٧٨٩"[d])+" تحديثات جديدة. افتح همزة وصل.":"افتح همزة وصل للاطلاع."];A.y=ks[0]==="g"||ks[0]==="u"?"gr":ks[0]==="a"?"ab":ks[0]==="x"?"nt":ks[0]==="j"||ks[0]==="k"?"tt":ks[0]==="v"?"ac":ks[0]==="f"||ks[0]==="y"||ks[0]==="c"?"fe":"new";A.i=ks[0]==="g"||ks[0]==="u"?"":ik;return A}
return{read,keys,title,TT,fal}})();
if(typeof module!=="undefined")module.exports=HWR;

/* الطرقة الفارغة: يجلب عامل الإشعارات الجديد بنفسه ويفكّه على الهاتف، ثم يكتب العنوان */
const SCH=()=>{const m=/\/p\/(\d{7})\/$/.exec(self.registration.scope);return m?m[1]:""};
async function knock(){const s=SCH(),S=s&&await IDB.get("s"+s);if(!S)return null;let best=null,n=0;
 for(const c of S.codes){try{const r=await HWC.post(S.u,{a:"get",s,h:await HWC.h(c)});if(!r||!r.ok)continue;
  const d=await HWR.read(r,c);if(!d)continue;const K=HWR.keys(d),P=(await IDB.get("v"+c))||null;await IDB.put("v"+c,K);
  if(!P)continue;const t=HWR.title(P,K,d.m.n);if(t){n++;if(!best)best=Object.assign(t,{c})}}catch(e){}}
 return best}
self.addEventListener("push",e=>{if(!SCH())return;
 e.waitUntil(knock().catch(()=>null).then(t=>clients.matchAll({type:"window",includeUncontrolled:true}).then(L=>{L.forEach(w=>{try{w.postMessage({hw:1,rf:1})}catch(x){}});return t}).catch(()=>t)).then(t=>self.registration.showNotification(t?t[0]:new Date().getDay()===4?"الملخص الأسبوعي":"وصل جديد من المدرسة",{body:t?t[1]:new Date().getDay()===4?"ملخص هذا الأسبوع جاهز. افتح همزة وصل.":"افتح همزة وصل للاطلاع.",icon:new URL("icon-192.png",self.location).href,badge:new URL("icon-192.png",self.location).href,dir:"rtl",lang:"ar",tag:"hw"+SCH()+(t&&t.c||"")+Date.now(),renotify:true,data:{c:t&&t.c||"",t:t&&t.y||"",i:t&&t.i||""}})))});
self.addEventListener("notificationclick",e=>{if(!SCH())return;e.notification.close();const D=e.notification.data||{},u=new URL("../../",self.registration.scope).href+(D.c?"#k="+D.c+(D.t?"&t="+D.t:"")+(D.i?"&i="+encodeURIComponent(D.i):""):"");
 e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(L=>{const w=L.find(x=>x.url.indexOf(new URL("../../",self.registration.scope).href)===0);if(w&&D.c){w.postMessage({hw:1,c:D.c,t:D.t||"",i:D.i||""});return w.focus()}return w?w.focus():clients.openWindow(u)}))});

/* هاتف المدير: إشعار واحد عند رسالة من وليّ أمر، بلا محتوى */
const ADS=()=>{const m=/\/a\/(\d{7})\/$/.exec(self.registration.scope);return m?m[1]:""};
self.addEventListener("push",e=>{if(!ADS())return;e.waitUntil(self.registration.showNotification("رسالة جديدة من وليّ أمر",{body:"افتح الأستاذ الرقمي ← همزة وصل للاطلاع والرد.",icon:new URL("icon-192.png",self.location).href,badge:new URL("icon-192.png",self.location).href,dir:"rtl",lang:"ar",tag:"hwa"+ADS(),renotify:true}))});
self.addEventListener("notificationclick",e=>{if(!ADS())return;e.notification.close()});

if(!/\/p\/\d{7}\/$/.test(self.registration.scope)){importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js","https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js");
firebase.initializeApp({"apiKey": "AIzaSyBE8VFj-TMmNbY-vRftqH51QAOZPaEOoBM", "authDomain": "digital-teacher-c7db9.firebaseapp.com", "projectId": "digital-teacher-c7db9", "storageBucket": "digital-teacher-c7db9.firebasestorage.app", "messagingSenderId": "766882495987", "appId": "1:766882495987:web:28b8cab69bfa557d5d6686"});
firebase.messaging();}
