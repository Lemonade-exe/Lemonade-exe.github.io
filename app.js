"use strict";
const $=id=>document.getElementById(id);
const root=document.documentElement;
function load(key){try{return localStorage.getItem(key)}catch{return null}}
function save(key,value){try{localStorage.setItem(key,value);return true}catch{return false}}
let profile={...DEFAULT_PROFILE};try{profile={...profile,...JSON.parse(load("tasnim-profile-v1")||"{}")}}catch{}
if(profile.bio==='I moved from Bangladesh to New York during my freshman year, and discovered a world of new possibilities through computer science. My passion for understanding how things work led me from Python research to building robots, mentoring students, and exploring artificial intelligence.')profile.bio=DEFAULT_PROFILE.bio;
if(!profile.photo||String(profile.photo).endsWith("/images/tasnim-portrait.webp"))profile.photo=DEFAULT_PROFILE.photo;
const themeModes=["light","dark","favorite"];
const themeNames={light:"Light mode",dark:"Dark mode",favorite:"Personal favorite"};
const themeIcons={light:"☀",dark:"☾",favorite:"✿"};
let theme=load("tasnim-theme")||"dark";if(!themeModes.includes(theme))theme="dark";
const color=n=>getComputedStyle(root).getPropertyValue(n).trim();
function switchTheme(){
 root.dataset.theme=theme;
 const next=themeModes[(themeModes.indexOf(theme)+1)%themeModes.length];
 $("theme").textContent=themeIcons[theme];
 $("theme").setAttribute("aria-label","Switch to "+themeNames[next]);
 $("theme").title=themeNames[theme]+" · click to cycle";
 $("themeHome").value=String(themeModes.indexOf(theme));
 $("themeHome").setAttribute("aria-valuetext",themeNames[theme]);
 document.querySelectorAll("[data-theme-stop]").forEach(stop=>stop.classList.toggle("selected",stop.dataset.themeStop===theme));
 drawAll();
}
function setTheme(next){if(!themeModes.includes(next))return;theme=next;save("tasnim-theme",theme);switchTheme()}
root.dataset.theme=theme;
$("theme").onclick=()=>setTheme(themeModes[(themeModes.indexOf(theme)+1)%themeModes.length]);
$("themeHome").addEventListener("input",e=>setTheme(themeModes[Number(e.target.value)]));
function safeURL(value){try{const u=new URL(value);return ["https:","http:"].includes(u.protocol)?u.href:""}catch{return ""}}
function renderProfile(){
 document.querySelectorAll("[data-field]").forEach(el=>el.textContent=profile[el.dataset.field]);
 const photo=safeURL(profile.photo);$("photo").hidden=!photo;$("photoPlaceholder").hidden=!!photo;$("avatar").hidden=!photo;$("avatarFallback").hidden=!!photo;
 if(photo){$("photo").src=photo;$("avatar").src=photo;$("photo").onerror=()=>{$("photo").hidden=true;$("photoPlaceholder").hidden=false};$("avatar").onerror=()=>{$("avatar").hidden=true;$("avatarFallback").hidden=false}}
 const list=$("contactLinks");list.replaceChildren();
 for(const [key,label] of [["email","Email"],["github","GitHub"],["linkedin","LinkedIn"],["resume","Résumé"]]){
 const val=key==="email"&&profile.email?"mailto:"+profile.email:safeURL(profile[key]);const el=document.createElement(val?"a":"button");el.textContent=label;
 if(val){el.href=val;if(key!=="email"){el.target="_blank";el.rel="noopener noreferrer"}}else{el.type="button";el.onclick=openEdit;const status=document.createElement("span");status.textContent="Not added";el.append(status)}
 list.append(el)}
}
function openEdit(){for(const key of Object.keys(DEFAULT_PROFILE))$("profileForm").elements[key].value=profile[key]||"";$("editStatus").textContent="";$("editDialog").showModal()}
$("editHome").onclick=openEdit;
$("profileForm").onsubmit=e=>{e.preventDefault();const next=Object.fromEntries(new FormData(e.currentTarget));for(const key of ["photo","github","linkedin","resume"]){if(next[key]&&!safeURL(next[key])){$("editStatus").textContent="Please enter a valid http or https URL.";return}}profile=next;const persisted=save("tasnim-profile-v1",JSON.stringify(profile));renderProfile();if(persisted)$("editDialog").close();else $("editStatus").textContent="Updated for this session; browser storage is unavailable."};
$("export").onclick=()=>{const values=Object.fromEntries(new FormData($("profileForm")));const u=URL.createObjectURL(new Blob([JSON.stringify(values,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=u;a.download="tasnim-profile.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),500)};
$("reset").onclick=()=>{if(!confirm("Reset the profile to its original content?"))return;profile={...DEFAULT_PROFILE};save("tasnim-profile-v1",JSON.stringify(profile));renderProfile();$("editDialog").close()};
renderProfile();
$("feedbackMessage").addEventListener("input",()=>{$("feedbackCount").textContent=$("feedbackMessage").value.length+" / 2000"});
function openDetail(key){const d=STUDIES[key],box=$("detailContent");box.replaceChildren();const h=document.createElement("h2");h.textContent=d.title;box.append(h);const p=document.createElement("p");p.textContent=d.description;if(d.mentor){const link=document.createElement("a");link.className="mentor-link";link.href=d.mentor.url;link.target="_blank";link.rel="noopener noreferrer";link.textContent=d.mentor.name;p.append(" · Mentor: ",link)}box.append(p);if(d.image){const photo=document.createElement("img");photo.className="detail-project-photo";photo.src=d.image.src;photo.alt=d.image.alt;box.append(photo)}for(const [title,copy] of d.sections){const h3=document.createElement("h3");h3.textContent=title;const paragraph=document.createElement("p");if(d.mentor&&copy.includes("Dr. Yusuf Danisman")){const [before,after]=copy.split("Dr. Yusuf Danisman");const a=document.createElement("a");a.className="mentor-link";a.href=d.mentor.url;a.target="_blank";a.rel="noopener noreferrer";a.textContent="Dr. Yusuf Danisman";paragraph.append(before,a,after)}else{paragraph.textContent=copy}box.append(h3,paragraph)}if(d.resources){const h3=document.createElement("h3");h3.textContent="Research materials";const row=document.createElement("div");row.className="detail-resources";for(const [title,href] of d.resources){const link=document.createElement("a");link.className="outline small";link.textContent=title;link.href=href;if(href.endsWith(".pptx"))link.download="";else{link.target="_blank";link.rel="noopener noreferrer"}row.append(link)}box.append(h3,row)}if(d.missing){const placeholder=document.createElement("div");placeholder.className="detail-placeholder";placeholder.textContent=d.missing;box.append(placeholder)}$("detailDialog").showModal()}
document.querySelectorAll("[data-detail]").forEach(b=>b.onclick=()=>openDetail(b.dataset.detail));
document.querySelectorAll("[data-filter]").forEach(b=>b.onclick=()=>{document.querySelectorAll("[data-filter]").forEach(el=>{el.classList.toggle("active",el===b);el.setAttribute("aria-pressed",String(el===b))});document.querySelectorAll(".project").forEach(p=>p.hidden=b.dataset.filter!=="all"&&p.dataset.type!==b.dataset.filter)});
function setupCanvas(id){const el=$(id),dpr=Math.min(devicePixelRatio||1,2),w=el.clientWidth,h=el.clientHeight;if(!w||!h)return null;let width=Math.round(w*dpr),height=Math.round(h*dpr);if(el.width!==width||el.height!==height){el.width=width;el.height=height}const ctx=el.getContext("2d");ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);return{ctx,w,h}}
let seed=4321;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
let nodes=Array.from({length:94},()=>({x:rand(),y:rand(),z:rand(),r:rand()})),pointer=null,frame=0;
function drawNetwork(t=0){const v=setupCanvas("network");if(!v)return;const {ctx,w,h}=v;const angle=t*.00012;const min=Math.min(w,h);const points=nodes.map((n,i)=>{let phi=2*Math.PI*n.x+angle,polar=Math.acos(2*n.y-1),radius=min*.39*(.66+.34*n.z);return{x:w*.5+Math.cos(phi)*Math.sin(polar)*radius,y:h*.48+Math.cos(polar)*radius,z:Math.sin(phi)*Math.sin(polar),r:n.r}});const accent=theme==="favorite"?"#c4d9bc":"#c9c9c9",green=theme==="favorite"?"#fff2d8":"#ffffff";
for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++){let a=points[i],b=points[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<min*.19){ctx.strokeStyle=accent;ctx.globalAlpha=(1-d/(min*.19))*.33;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}
for(const p of points){ctx.globalAlpha=.38+.5*(p.z+1)/2;ctx.fillStyle=p.r>.83?green:accent;ctx.beginPath();ctx.arc(p.x,p.y,1.4+p.r*2.1,0,Math.PI*2);ctx.fill();if(pointer&&Math.hypot(pointer.x-p.x,pointer.y-p.y)<min*.23){ctx.globalAlpha=.56;ctx.strokeStyle=green;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(pointer.x,pointer.y);ctx.stroke()}}ctx.globalAlpha=1}
$("network").addEventListener("pointermove",e=>{const r=e.currentTarget.getBoundingClientRect();pointer={x:e.clientX-r.left,y:e.clientY-r.top};if(reduced)drawNetwork(0)});$("network").addEventListener("pointerleave",()=>{pointer=null;if(reduced)drawNetwork(0)});
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
function animate(t){drawNetwork(t);frame=requestAnimationFrame(animate)}
let sampleSeed=2839, sample=[];
function createSample(){seed=sampleSeed;sample=Array.from({length:80},()=>{const norm=()=>Math.sqrt(-2*Math.log(Math.max(rand(),1e-9)))*Math.cos(2*Math.PI*rand());return[norm(),norm()]})}
createSample();
function scatter(id,r,preview=false){const v=setupCanvas(id);if(!v)return;const{ctx,w,h}=v;const l=preview?20:42,top=18,right=18,bottom=preview?18:34;const pw=w-l-right,ph=h-top-bottom;if(pw<=0||ph<=0)return;const X=x=>l+(x+3.5)/7*pw,Y=y=>top+(3.5-y)/7*ph;ctx.strokeStyle=id==="homeScatter"?"#515151":color("--line");ctx.lineWidth=1;for(let i=-3;i<=3;i++){ctx.beginPath();ctx.moveTo(X(i),top);ctx.lineTo(X(i),h-bottom);ctx.stroke();ctx.beginPath();ctx.moveTo(l,Y(i));ctx.lineTo(w-right,Y(i));ctx.stroke()}ctx.fillStyle=color("--muted");ctx.font="11px monospace";if(!preview){for(let i=-3;i<=3;i+=3){ctx.fillText(i,X(i)-5,h-bottom+14);ctx.fillText(i,13,Y(i)+4)}ctx.fillText("X",w-12,h-bottom+17);ctx.fillText("Y",15,12)}
const obs=sample.map(([a,b])=>[a,r*a+Math.sqrt(Math.max(0,1-r*r))*b]);ctx.fillStyle=id==="homeScatter"?"#e8e8e8":color("--accent2");ctx.globalAlpha=.82;for(const [x,y] of obs){ctx.beginPath();ctx.arc(X(x),Y(y),preview?2.3:3.1,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;
if(!preview){let mx=0,my=0;for(const [x,y] of obs){mx+=x;my+=y}mx/=obs.length;my/=obs.length;let cov=0,vx=0,vy=0;for(const [x,y] of obs){cov+=(x-mx)*(y-my);vx+=(x-mx)**2;vy+=(y-my)**2}$("sampleR").textContent="Sample r = "+(cov/Math.sqrt(vx*vy)).toFixed(2)}}
function drawML(){const v=setupCanvas("mlPreview");if(!v)return;const{ctx,w,h}=v;ctx.strokeStyle=color("--line");for(let i=1;i<6;i++){let y=i*h/6;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}for(let i=1;i<10;i++){let x=i*w/10;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}for(let line=0;line<3;line++){ctx.strokeStyle=color(line===0?"--accent2":"--accent");ctx.globalAlpha=line===2?.45:1;ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<17;i++){let x=20+i*(w-40)/16;let y=h*.55-Math.sin(i*.45+line)*h*.18-line*12+Math.sin(i*2.1+line)*7;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke()}ctx.globalAlpha=1}
function drawPlot(){let r=Number($("correlation").value)/100;$("rvalue").textContent=(r>=0?"+":"")+r.toFixed(2);scatter("correlationPlot",r)}
$("correlation").oninput=drawPlot;$("regenerate").onclick=()=>{sampleSeed=(sampleSeed+1009)>>>0;createSample();drawAll()};
function drawAll(){drawNetwork(0);drawPlot()}
window.addEventListener("resize",drawAll);switchTheme();if(!reduced)frame=requestAnimationFrame(animate);

// Tablet apps share a persistent, clipped screen and fixed device frame.
const screens=[...document.querySelectorAll("main section[id]")];
const routeIds=new Set(screens.map(section=>section.id));
const home=$("home"), appWindow=$("appWindow"), appScroll=$("appScroll"), tabletScreen=$("tabletScreen");
const appNames={about:"About me",research:"Research Lab",projects:"Projects & Robotics",experience:"Experiences & Leadership",impact:"Academic Highlights",journey:"Journey",terminal:"Feedback",references:"Professional References",contact:"Contact"};
let currentRoute="home",routeBusy=false,launcherScroll=0,lastTile=null;
function routeFromHash(){const id=location.hash.slice(1);return routeIds.has(id)?id:"home"}
function updateRoute(id){
 currentRoute=id;document.body.dataset.route=id;
 const heading=$(id).querySelector("h1,h2");
 document.title=id==="home"?"Tasnim Jannat | Tasnim's Lab — Personal Portfolio":(heading?.textContent||id)+" | Tasnim Jannat";
 $("appName").textContent=appNames[id]||"";
}
function prepareApp(id){
 for(const section of screens)if(section!==home)section.hidden=section.id!==id;
 $("appName").textContent=appNames[id]||"";
 appWindow.hidden=false;appScroll.scrollTop=0;requestAnimationFrame(drawAll);
}
function finishRoute(id,{focus=true}={}){
 updateRoute(id);
 if(id==="home"){appWindow.hidden=true;home.hidden=false;home.inert=false;home.scrollTop=launcherScroll;for(const section of screens)if(section!==home)section.hidden=true}
 else{prepareApp(id);home.hidden=true;home.inert=true}
 if(focus){
  const target=id==="home"?(lastTile?.querySelector("a")||lastTile||home):$(id);
  target.focus({preventScroll:true});
 }
 requestAnimationFrame(drawAll);
}
function findTile(id){const a=home.querySelector('a[href="#'+id+'"]');return a?.closest(".tile")||a?.closest(".quick-tile a")||null}
function tileBounds(tile){
 const screen=tabletScreen.getBoundingClientRect(),rect=tile?.getBoundingClientRect();
 if(!screen.width||!screen.height)return null;
 const x=rect?Math.max(0,Math.min(screen.width-12,rect.left-screen.left)):screen.width*.42;
 const y=rect?Math.max(0,Math.min(screen.height-12,rect.top-screen.top)):screen.height*.42;
 const w=rect?Math.max(12,Math.min(rect.right-screen.left,screen.width)-x):screen.width*.16;
 const h=rect?Math.max(12,Math.min(rect.bottom-screen.top,screen.height)-y):screen.height*.16;
 return {x,y,w,h,sw:screen.width,sh:screen.height,tile,rect,radius:parseFloat(getComputedStyle(tabletScreen).borderRadius)||16};
}
const ease="cubic-bezier(.22,.8,.21,1)";
function spring(t){
 if(t===0||t===1)return t;
 return 1-Math.exp(-5.6*t)*(Math.cos(4.4*t)+(5.6/4.4)*Math.sin(4.4*t));
}
function progress(t,opening){return opening?spring(t):spring(1-t)}
const clamp01=n=>Math.min(1,Math.max(0,n));
function smoothstep(n){n=clamp01(n);return n*n*(3-2*n)}
function makeLaunchPreview(bounds){
 const {tile,rect,x,y,w,h}=bounds;
 if(!tile||!rect||!rect.width||!rect.height)return null;
 const preview=document.createElement("div");
 preview.className="launch-preview bento-grid";preview.setAttribute("aria-hidden","true");preview.inert=true;
 Object.assign(preview.style,{left:x+"px",top:y+"px",width:w+"px",height:h+"px"});
 const clone=tile.cloneNode(true);
 const originals=[tile,...tile.querySelectorAll("*")],copies=[clone,...clone.querySelectorAll("*")];
 copies.forEach((el,i)=>{
  const original=originals[i];
  if(el.id){const style=getComputedStyle(original);for(const key of ["objectFit","objectPosition","transform","transformOrigin","position","inset","width","height","display"])el.style[key]=style[key];el.removeAttribute("id")}
  if(el instanceof HTMLCanvasElement){el.width=original.width;el.height=original.height;if(el.width&&el.height)el.getContext("2d").drawImage(original,0,0)}
 });
 if(!tile.classList.contains("tile"))clone.classList.add("launch-quick-link");
 preview.append(clone);tabletScreen.append(preview);
 return preview;
}
async function animateApp(bounds,opening,gesture=null){
 if(!bounds)return;
 const {x,y,w,h,sw,sh,radius}=bounds;
 const preview=makeLaunchPreview(bounds);
 // The whole app is a composited window: move, scale and crossfade the
 // clicked tile into it with a lightly underdamped, reversible spring.
 const frames=[],launcherFrames=[],contentFrames=[],previewFrames=[];
 const count=60;
 for(let i=0;i<=count;i++){
  const t=i/count,p=progress(t,opening),q=clamp01(p);
  const end=gesture||{x:0,y:0,w:sw,h:sh};
  const px=x+(end.x-x)*p,py=y+(end.y-y)*p,ww=w+(end.w-w)*p,hh=h+(end.h-h)*p;
  const sx=Math.max(.01,ww/sw),sy=Math.max(.01,hh/sh);
  const r=12+((gesture?.radius??radius)-12)*q;
  frames.push({offset:t,transform:"translate("+px+"px,"+py+"px) scale("+sx+","+sy+")",borderRadius:(r/sx)+"px / "+(r/sy)+"px"});
  launcherFrames.push({offset:t,opacity:1-(gesture?.dim??.35)*q,transform:"scale("+(1-(gesture?.recession??.035)*q)+")"});
  const reveal=smoothstep((q-.12)/.54);
  contentFrames.push({offset:t,opacity:preview?reveal:Math.max(.12,reveal)});
  previewFrames.push({offset:t,transform:"translate("+(px-x)+"px,"+(py-y)+"px) scale("+Math.max(.01,ww/w)+","+Math.max(.01,hh/h)+")",borderRadius:(r/Math.max(.01,ww/w))+"px / "+(r/Math.max(.01,hh/h))+"px",opacity:1-smoothstep((q-.08)/.45)});
 }
 const options={duration:opening?620:540,easing:"linear",fill:"both"};
 const animations=[];
 try{
  animations.push(appWindow.animate(frames,options),home.animate(launcherFrames,options),appScroll.animate(contentFrames,options),appWindow.querySelector(".app-toolbar").animate(contentFrames,options));
  if(preview)animations.push(preview.animate(previewFrames,options));
  await Promise.all(animations.map(animation=>animation.finished));
 }finally{animations.forEach(a=>a.cancel());preview?.remove()}
}
async function navigate(id,{origin=null,historyMode="push",animate=true,gesture=null}={}){
 if(!routeIds.has(id)||id===currentRoute||routeBusy)return;
 if(historyMode==="push")history.pushState(null,"","#"+id);
 const from=currentRoute,tile=origin?.closest(".tile")||origin?.closest(".quick-tile a")||findTile(id);
 const motion=animate&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&typeof Element.prototype.animate==="function";
 routeBusy=true;tabletScreen.classList.add("transitioning");
 try{
  if(from==="home"&&id!=="home"){
   launcherScroll=home.scrollTop;lastTile=tile;home.inert=true;
   const bounds=tileBounds(tile);
   prepareApp(id);
   if(motion)await animateApp(bounds,true);
  }else if(id==="home"){
   home.hidden=false;home.inert=true;home.scrollTop=launcherScroll;
   const target=lastTile||findTile(from);
   if(target&&!lastTile){target.scrollIntoView({block:"nearest",inline:"nearest",behavior:"instant"});launcherScroll=home.scrollTop}
   if(motion){
    // Measure the destination in its resting layout, not the dimmed/shifted launcher.
    const previousTransform=home.style.transform;home.style.transform="";
    const bounds=tileBounds(target);home.style.transform=previousTransform;
    await animateApp(bounds,false,gesture);
   }
  }else{
   prepareApp(id);
   if(motion)await $(id).animate([{opacity:0,transform:"translateY(9px)"},{opacity:1,transform:"none"}],{duration:280,easing:ease}).finished;
  }
 }catch{/* Keep navigation usable if animations are interrupted. */}
 finally{
  clearGestureStyles();finishRoute(id);routeBusy=false;tabletScreen.classList.remove("transitioning");
  if(routeFromHash()!==currentRoute)navigate(routeFromHash(),{historyMode:"none",animate:false});
 }
}
function selectImpactView(view){
 const panels={honors:"honorPanel",academics:"academicsPanel"};
 const selected=Object.hasOwn(panels,view)?view:"honors";
 for(const [key,id] of Object.entries(panels))$(id).hidden=key!==selected;
 document.querySelectorAll("[data-impact-view]").forEach(button=>{
  const active=button.dataset.impactView===selected;
  button.classList.toggle("active",active);button.setAttribute("aria-pressed",String(active));
 });
 if(currentRoute==="impact")appScroll.scrollTop=0;
}
document.querySelectorAll("[data-impact-view]").forEach(button=>button.addEventListener("click",()=>selectImpactView(button.dataset.impactView)));
document.addEventListener("click",event=>{
 if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
 const link=event.target.closest('a[href^="#"]');
 if(!link||!routeIds.has(link.hash.slice(1)))return;
 event.preventDefault();if(link.hash==="#impact")selectImpactView(link.dataset.impactDefault||"honors");navigate(link.hash.slice(1),{origin:link});
});
$("openFeedback").onclick=()=>navigate("terminal");
window.addEventListener("popstate",()=>navigate(routeFromHash(),{historyMode:"none"}));
window.addEventListener("hashchange",()=>navigate(routeFromHash(),{historyMode:"none"}));
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&currentRoute!=="home"&&!document.querySelector("dialog[open]"))navigate("home")});
finishRoute(routeFromHash(),{focus:false});

// Editable professional references (local to this browser, like the profile editor).
let references=DEFAULT_REFERENCES.map(r=>({...r}));
try{
 const current=JSON.parse(load("tasnim-references-v3")||"null");
 const previous=JSON.parse(load("tasnim-references-v2")||"null");
 const stored=Array.isArray(current)?current:Array.isArray(previous)?previous:JSON.parse(load("tasnim-references-v1")||"null");
 if(Array.isArray(stored)){
  references=stored.filter(r=>r&&typeof r.name==="string"&&r.name.trim()&&typeof r.role==="string");
  if(!Array.isArray(current)){
   for(const ref of Array.isArray(previous)?DEFAULT_REFERENCES.slice(-1):DEFAULT_REFERENCES.slice(1)){
    const existing=references.find(r=>r.name.trim().toLowerCase()===ref.name.toLowerCase());
    if(existing){
     for(const key of ["email","phone","url","organization"])if(!existing[key]&&ref[key])existing[key]=ref[key];
     if(ref.name==="Thomas O’Neill"&&existing.role==="Professional reference")existing.role=ref.role;
    }else if(!Array.isArray(previous))references.push({...ref});
   }
   save("tasnim-references-v3",JSON.stringify(references));
  }
 }
}catch{}
function referenceEmail(value){return typeof value==="string"&&/^[^\s@?#&]+@[^\s@?#&]+\.[^\s@?#&]+$/.test(value)?value:""}
function referencePhone(value){return typeof value==="string"&&/^\+?[\d(). -]+$/.test(value)&&value.replace(/\D/g,"").length>=7?value.replace(/[^+\d]/g,""):""}
let referenceIndex=-1;
const referenceForm=$("referenceForm");
function renderReferences(){
 const list=$("referenceList");list.replaceChildren();
 if(!references.length){const empty=document.createElement("p");empty.className="reference-empty";empty.textContent="No professional references listed yet.";list.append(empty)}
 references.forEach(ref=>{
  const card=document.createElement("article");card.className="reference-card";
  const initials=document.createElement("div");initials.className="reference-monogram";initials.setAttribute("aria-hidden","true");initials.textContent=ref.name.replace(/^Dr\.\s*/i,"").trim().split(/\s+/).slice(0,2).map(part=>part[0]).join("").toUpperCase();
  const body=document.createElement("div"),name=document.createElement("h3");name.textContent=ref.name;
  const role=document.createElement("p");role.className="reference-role";role.textContent=ref.role;
  const org=document.createElement("p");org.textContent=ref.organization||"";
  body.append(name,role);if(org.textContent)body.append(org);
  const href=safeURL(ref.url);if(href){const a=document.createElement("a");a.className="outline small";a.href=href;a.target="_blank";a.rel="noopener noreferrer";a.textContent="View professional profile";body.append(a)}
  const contacts=document.createElement("div");contacts.className="reference-contact-links";
  const phone=referencePhone(ref.phone),email=referenceEmail(ref.email);
  if(phone){const a=document.createElement("a");a.href="tel:"+phone;a.textContent=ref.phone;contacts.append(a)}
  if(email){const a=document.createElement("a");a.href="mailto:"+email;a.textContent=email;contacts.append(a)}
  if(contacts.childElementCount)body.append(contacts);
  card.append(initials,body);list.append(card)
 });
}
function resetReferenceForm(){referenceIndex=-1;referenceForm.reset();$("saveReference").textContent="Add reference";$("cancelReferenceEdit").hidden=true}
function renderReferenceEditor(){
 const list=$("referenceEditorList");list.replaceChildren();
 references.forEach((ref,i)=>{
  const row=document.createElement("div");row.className="reference-editor-row";
  const label=document.createElement("span");label.textContent=ref.name;
  const edit=document.createElement("button");edit.className="outline small";edit.type="button";edit.textContent="Edit";edit.onclick=()=>{referenceIndex=i;for(const key of ["name","role","organization","url","phone","email"])referenceForm.elements[key].value=ref[key]||"";$("saveReference").textContent="Save reference";$("cancelReferenceEdit").hidden=false;referenceForm.elements.name.focus()};
  const remove=document.createElement("button");remove.className="outline small";remove.type="button";remove.textContent="Remove";remove.onclick=()=>{if(!confirm("Remove "+ref.name+" from your references?"))return;references.splice(i,1);resetReferenceForm();persistReferences()};
  row.append(label,edit,remove);list.append(row)
 });
}
function persistReferences(){const ok=save("tasnim-references-v3",JSON.stringify(references));renderReferences();renderReferenceEditor();$("referenceStatus").textContent=ok?"Saved in this browser.":"Updated for this session only."}
$("editReferences").onclick=()=>{resetReferenceForm();renderReferenceEditor();$("referenceStatus").textContent="";$("referenceDialog").showModal()};
$("cancelReferenceEdit").onclick=resetReferenceForm;
referenceForm.onsubmit=e=>{e.preventDefault();const entry=Object.fromEntries(new FormData(referenceForm));for(const key in entry)entry[key]=entry[key].trim();if(!entry.name||!entry.role){$("referenceStatus").textContent="Enter a name and role.";return}if(entry.url&&!safeURL(entry.url)){$("referenceStatus").textContent="Enter a valid public https or http link.";return}if(entry.email&&!referenceEmail(entry.email)){$("referenceStatus").textContent="Enter a valid email address.";return}if(entry.phone&&!referencePhone(entry.phone)){$("referenceStatus").textContent="Enter a valid phone number.";return}if(referenceIndex<0)references.push(entry);else references[referenceIndex]=entry;resetReferenceForm();persistReferences()};
renderReferences();

// The bottom handle supports both tap/click and a direct-manipulation swipe.
const indicator=$("homeIndicator");
let drag=null,suppressClickUntil=0;
function clearGestureStyles(){
 appWindow.style.transform="";appWindow.style.borderRadius="";home.style.opacity="";home.style.transform="";
}
function gestureGeometry(distance){
 const r=tabletScreen.getBoundingClientRect(),amount=Math.min(1,Math.max(0,distance)/240),scale=1-.18*amount;
 return {x:r.width*(1-scale)/2,y:r.height*(1-scale)/2-60*amount,w:r.width*scale,h:r.height*scale,scale,radius:16+12*amount,dim:.35*amount,recession:.035*amount};
}
function updateGesture(state,dy){
 if(!state.active){state.active=true;home.hidden=false;home.inert=true;home.scrollTop=launcherScroll;requestAnimationFrame(drawAll)}
 state.geometry=gestureGeometry(dy);
 const g=state.geometry;
 if(!matchMedia("(prefers-reduced-motion: reduce)").matches){appWindow.style.transform="translate("+g.x+"px,"+g.y+"px) scale("+g.scale+")";appWindow.style.borderRadius=(g.radius/g.scale)+"px";home.style.opacity=String(1-g.dim);home.style.transform="scale("+(1-g.recession)+")"}
}
async function cancelGesture(state){
 if(!state?.active)return;
 routeBusy=true;tabletScreen.classList.add("transitioning");
 const animations=[];
 try{
  if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&typeof Element.prototype.animate==="function"){
   const duration=230,options={duration,easing:"cubic-bezier(.2,.8,.2,1)",fill:"both"};
   animations.push(appWindow.animate([{transform:appWindow.style.transform||"none",borderRadius:appWindow.style.borderRadius||"16px"},{transform:"none",borderRadius:getComputedStyle(tabletScreen).borderRadius}],options));
   animations.push(home.animate([{opacity:Number(home.style.opacity||1),transform:home.style.transform||"none"},{opacity:.65,transform:"scale(.965)"}],options));
   await Promise.all(animations.map(a=>a.finished));
  }
 }catch{}finally{animations.forEach(a=>a.cancel());clearGestureStyles();home.hidden=true;home.inert=true;routeBusy=false;tabletScreen.classList.remove("transitioning");if(routeFromHash()!==currentRoute)navigate(routeFromHash(),{historyMode:"none",animate:false})}
}
indicator.addEventListener("pointerdown",e=>{
 if(!e.isPrimary||e.button!==0||currentRoute==="home"||routeBusy||document.querySelector("dialog[open]"))return;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,time:performance.now(),dy:0,active:false,geometry:null};
 try{indicator.setPointerCapture(e.pointerId)}catch{}
});
indicator.addEventListener("pointermove",e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const dy=drag.y-e.clientY,dx=Math.abs(e.clientX-drag.x);
 drag.dy=dy;
 if(!drag.active&&(dy<7||dx>dy*1.5))return;
 e.preventDefault();updateGesture(drag,dy);
});
function endGesture(e,cancelled=false){
 if(!drag||drag.id!==e.pointerId)return;
 const state=drag;drag=null;
 const dy=state.y-e.clientY,dx=Math.abs(e.clientX-state.x),speed=dy/Math.max(1,performance.now()-state.time);
 const close=!cancelled&&dy>dx*.65&&(dy>=55||(dy>=26&&speed>.55));
 if(!state.active&&!close)return;
 if(close)updateGesture(state,dy);
 suppressClickUntil=performance.now()+450;
 if(close){navigate("home",{gesture:state.geometry});}
 else cancelGesture(state);
}
indicator.addEventListener("pointerup",e=>endGesture(e));
indicator.addEventListener("pointercancel",e=>endGesture(e,true));
indicator.addEventListener("lostpointercapture",e=>{if(drag?.id===e.pointerId)endGesture(e,true)});
indicator.addEventListener("click",e=>{if(performance.now()<suppressClickUntil&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation()}},true);

// Cursor-reactive neural fields: overlapping fades, one shared animation loop.
(()=>{
 const buttonSelector='button,a.tile,.quick-tile a,a.outline,a.primary,a.textbtn,.project-pill,.app-back,.home-indicator,.contact-links a,.tablet-brand,.poster-preview,a.project-visual,.tile:has(.tile-link)';
 const reduceMotion=matchMedia("(prefers-reduced-motion: reduce)");
 const states=new Map();
 let active=null,frameId=0,last=0;
 function remove(state){
  state.canvas.remove();
  if(state.positionClass)state.el.classList.remove("neural-rel");
  if(active===state)active=null;
  states.delete(state.el);
 }
 function stop(){
  cancelAnimationFrame(frameId);frameId=0;last=0;
  for(const state of states.values())remove(state);
 }
 function leave(){if(active){active.target=0;active=null}}
 function controlFor(target){
  if(!(target instanceof Element)||target.closest("img,picture"))return null;
  const el=target.closest(buttonSelector);
  // Photographs and poster previews keep their unobstructed appearance.
  if(!el||el.matches(":disabled,[aria-disabled='true'],.neural-tile,.image-tile,.portrait-tile,.poster-preview,.project-visual")||el.closest(".launch-preview"))return null;
  return el;
 }
 function fit(state){
  const {el,canvas,ctx}=state;
  const w=el.clientWidth,h=el.clientHeight;if(w<2||h<2)return false;
  if(state.w===w&&state.h===h)return true;
  state.w=w;state.h=h;
  const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
  const count=Math.max(10,Math.min(64,Math.round(Math.sqrt(w*h)/3.8)));
  state.points=Array.from({length:count},()=>({x:Math.random()*w,y:Math.random()*h,dx:(Math.random()-.5)*.3,dy:(Math.random()-.5)*.3,phase:Math.random()*Math.PI*2}));
  return true;
 }
 function move(state,e){
  const {el,w,h,pointer}=state,r=el.getBoundingClientRect();
  pointer.x=Math.max(0,Math.min(w,(e.clientX-r.left)*w/Math.max(1,r.width)));
  pointer.y=Math.max(0,Math.min(h,(e.clientY-r.top)*h/Math.max(1,r.height)));
 }
 function start(el,e){
  if(reduceMotion.matches||e.pointerType==="touch")return;
  if(active?.el===el){move(active,e);return}
  leave();if(!el)return;
  let state=states.get(el);
  if(state&&!el.contains(state.canvas)){remove(state);state=null}
  if(!state){
   const canvas=document.createElement("canvas");canvas.className="button-neural-field";canvas.setAttribute("aria-hidden","true");
   const ctx=canvas.getContext("2d");if(!ctx)return;
   const computed=getComputedStyle(el),positionClass=computed.position==="static";
   if(positionClass)el.classList.add("neural-rel");
   canvas.style.borderRadius=computed.borderRadius;canvas.style.opacity="0";
   state={el,canvas,ctx,positionClass,w:0,h:0,points:[],pointer:{x:0,y:0},focus:{x:0,y:0},ink:computed.color,fade:0,target:1};
   el.append(canvas);states.set(el,state);if(!fit(state)){remove(state);return}
   move(state,e);state.focus={...state.pointer};
  }else move(state,e);
  state.target=1;active=state;
  if(!frameId){last=0;frameId=requestAnimationFrame(draw)}
 }
 function render(state,t,elapsed){
  const {ctx,w,h,points,pointer,focus,ink}=state;
  focus.x+=(pointer.x-focus.x)*.26;focus.y+=(pointer.y-focus.y)*.26;
  ctx.clearRect(0,0,w,h);ctx.lineWidth=.75;
  const reach=Math.max(22,Math.min(66,Math.sqrt(w*h)*.28)),influence=reach*1.28;
  for(const p of points){
   p.x+=p.dx*elapsed;p.y+=p.dy*elapsed;
   const dx=focus.x-p.x,dy=focus.y-p.y,dist=Math.hypot(dx,dy);
   if(dist<influence&&dist>9){const pull=(1-dist/influence)*.19*elapsed;p.x+=dx/dist*pull;p.y+=dy/dist*pull}
   if(p.x<0||p.x>w)p.dx*=-1;if(p.y<0||p.y>h)p.dy*=-1;
   p.x=Math.max(0,Math.min(w,p.x));p.y=Math.max(0,Math.min(h,p.y));
  }
  ctx.strokeStyle=ink;ctx.fillStyle=ink;
  for(let i=0;i<points.length;i++){
   const p=points[i],cursorDistance=Math.hypot(p.x-focus.x,p.y-focus.y);
   for(let j=i+1;j<points.length;j++){
    const q=points[j],d=Math.hypot(p.x-q.x,p.y-q.y);
    if(d<reach){ctx.globalAlpha=(1-d/reach)*(.13+.17*Math.max(0,1-cursorDistance/influence));ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke()}
   }
   if(cursorDistance<influence){ctx.globalAlpha=(1-cursorDistance/influence)*.42;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(focus.x,focus.y);ctx.stroke()}
   ctx.globalAlpha=.24+.18*(.5+.5*Math.sin(t*.004+p.phase));ctx.beginPath();ctx.arc(p.x,p.y,1.05+.65*Math.max(0,1-cursorDistance/influence),0,Math.PI*2);ctx.fill()
  }
  ctx.globalAlpha=.68;ctx.beginPath();ctx.arc(focus.x,focus.y,1.9,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
 }
 function draw(t){
  frameId=0;if(reduceMotion.matches){stop();return}
  const dt=last?Math.min(50,t-last):16.67;last=t;
  if(active&&!active.el.matches(":hover"))leave();
  for(const state of states.values()){
   if(!state.el.isConnected||!state.el.contains(state.canvas)||!fit(state)){remove(state);continue}
   const {target}=state;
   state.fade=target?Math.min(1,state.fade+dt/240):Math.max(0,state.fade-dt/320);
   if(!target&&state.fade===0){remove(state);continue}
   const f=state.fade;state.canvas.style.opacity=String(.76*f*f*(3-2*f));
   render(state,t,Math.min(2,dt/16.67));
  }
  if(states.size)frameId=requestAnimationFrame(draw);else last=0;
 }
 const onPointer=e=>{if(e.pointerType!=="touch")start(controlFor(e.target),e)};
 document.addEventListener("pointerover",onPointer,{passive:true});
 document.addEventListener("pointermove",onPointer,{passive:true});
 document.addEventListener("pointerout",e=>{if(active&&(!(e.relatedTarget instanceof Node)||!active.el.contains(e.relatedTarget)))leave()},{passive:true});
 document.addEventListener("pointerdown",stop,true);
 document.addEventListener("click",stop,true);
 document.addEventListener("pointercancel",stop,true);
 document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()});
 window.addEventListener("blur",stop);
 reduceMotion.addEventListener?.("change",stop);
})();
