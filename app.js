(()=>{
"use strict";
const T=window.TECHS, P=window.PARTS;
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const nbsp=s=>s.replace(/ ([?!:;»])/g,"\u00a0$1").replace(/« /g,"«\u00a0");

/* ---------- sons (synthétisés, désactivés par défaut) ---------- */
let actx=null,soundOn=false;
function tone(f1,f2,dur,type,vol,delay){
  if(!soundOn||!actx)return;
  const t=actx.currentTime+(delay||0),o=actx.createOscillator(),g=actx.createGain();
  o.type=type||"sine";o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g).connect(actx.destination);o.start(t);o.stop(t+dur+.02);
}
const sfx={
  key(){tone(1800+Math.random()*300,1200,.03,"square",.008)},
  send(){tone(520,840,.13,"sine",.07)},
  recv(){tone(660,660,.09,"triangle",.05);tone(880,880,.14,"triangle",.05,.09)},
  note(){tone(988,1318,.2,"sine",.045);tone(1480,1480,.2,"sine",.03,.08)},
  tick(){tone(320,260,.05,"triangle",.03)}
};
const snd=$("#snd");
snd.addEventListener("click",()=>{
  if(!actx){try{actx=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}}
  if(actx.state==="suspended")actx.resume();
  soundOn=!soundOn;snd.setAttribute("aria-pressed",soundOn);
  snd.setAttribute("aria-label",soundOn?"Couper les sons de la démo":"Activer les sons de la démo");
  if(soundOn)sfx.recv();
});

/* ---------- moteur de téléphone ---------- */
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
function Phone(root){
  const chat=$(".chat",root),ft=$(".ft",root),field=$(".field",root),name=$(".who strong",root),sub=$(".who small",root),av=$(".avatar",root);
  let token=0,clock=17*60+56;
  const hhmm=()=>{clock+=1+Math.floor(Math.random()*2);return String(Math.floor(clock/60)).padStart(2,"0")+":"+String(clock%60).padStart(2,"0")};
  function setWho(w){name.textContent=w;av.textContent=w.replace(/[^\p{L}]/gu,"").charAt(0).toUpperCase()||"K"}
  function bubble(kind,text){
    const d=document.createElement("div");d.className="msg "+kind;
    if(text.startsWith("🎤")){
      const bars=Array.from({length:22},(_,i)=>`<i style="height:${30+Math.abs(Math.sin(i*1.7))*70}%"></i>`).join("");
      d.innerHTML=`<div class="voice"><span class="pl">▶</span><span class="wv">${bars}</span><span>${text.replace("🎤","").trim()}</span></div>`;
    }else{const p=document.createElement("p");p.textContent=nbsp(text);d.appendChild(p)}
    const t=document.createElement("time");t.innerHTML=hhmm()+(kind==="out"?" <i>✓✓</i>":"");d.appendChild(t);
    chat.appendChild(d);trim();return d;
  }
  function trim(){while(chat.children.length>9)chat.removeChild(chat.firstChild)}
  function note(text){const n=document.createElement("div");n.className="note";n.innerHTML="<b>Pourquoi ça marche</b>";n.append(nbsp(text));chat.appendChild(n);trim()}
  function reset(){chat.innerHTML="";ft.textContent="";field.classList.remove("typing");sub.textContent="en ligne"}
  function still(t){reset();setWho(t.who);clock=17*60+56;for(const[k,x]of t.steps){if(k==="n")note(x);else bubble(k,x)}}
  async function play(t,o){
    o=o||{};const my=++token;const live=()=>my===token;
    reset();setWho(t.who);clock=17*60+56+Math.floor(Math.random()*4);
    if(RM){still(t);if(o.onDone)o.onDone();return}
    await sleep(o.start||350);if(!live())return;
    for(const[k,x]of t.steps){
      if(k==="o"){
        field.classList.add("typing");
        const per=Math.max(14,Math.min(34,1500/x.length));
        for(let i=1;i<=x.length;i++){ft.textContent=x.slice(0,i);if(i%2===0)sfx.key();await sleep(per);if(!live())return}
        await sleep(260);if(!live())return;
        field.classList.remove("typing");ft.textContent="";bubble("out",x);sfx.send();
        await sleep(520);
      }else if(k==="i"){
        sub.textContent="écrit…";
        const ty=document.createElement("div");ty.className="msg in typing";ty.innerHTML="<b></b><b></b><b></b>";chat.appendChild(ty);
        await sleep(950+Math.min(900,x.length*9));if(!live())return;
        ty.remove();sub.textContent="en ligne";bubble("in",x);sfx.recv();if(o.onIn)o.onIn(t);
        await sleep(560);
      }else{
        await sleep(450);if(!live())return;
        note(x);sfx.note();await sleep(1500);
      }
      if(!live())return;
    }
    if(live()&&o.onDone)o.onDone();
  }
  return{play,still,stop(){token++}};
}

/* ---------- canvas : bulles qui montent ---------- */
function bubbles(cv){
  const ctx=cv.getContext("2d");let w=0,h=0,dpr=1,items=[],raf=0,vis=false,last=0;
  const TXT=["Salut","Tu fais quoi ?","😂","Poulet braisé ?","Samedi 16h ?","Devinette !","Bonne nuit 🌙","Haha","Vu ✓✓","Tu es là ?","Ok 😊","Dis-moi tout","Alors ?","😏"];
  function size(){w=cv.clientWidth;h=cv.clientHeight;dpr=Math.min(2,devicePixelRatio||1);cv.width=w*dpr;cv.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    items=Array.from({length:w<700?9:16},()=>mk(true));draw(0)}
  function mk(init){const s=.75+Math.random()*.9;return{x:Math.random()*w,y:init?Math.random()*h:h+70,s,t:TXT[Math.random()*TXT.length|0],out:Math.random()<.5,v:10+Math.random()*22,a:.05+Math.random()*.07,ph:Math.random()*6.3}}
  function rr(x,y,bw,bh,r){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,bw,bh,r);else ctx.rect(x,y,bw,bh)}
  function draw(dt){
    ctx.clearRect(0,0,w,h);
    for(const b of items){
      b.y-=b.v*dt;b.ph+=dt*.6;const x=b.x+Math.sin(b.ph)*14;
      ctx.font=`${600} ${15*b.s}px Instrument, sans-serif`;
      const tw=ctx.measureText(b.t).width,bw=tw+26*b.s,bh=34*b.s;
      ctx.globalAlpha=b.a;ctx.fillStyle=b.out?"#2fd18b":"#ffffff";rr(x,b.y,bw,bh,[14*b.s,14*b.s,b.out?3:14*b.s,b.out?14*b.s:3]);ctx.fill();
      ctx.globalAlpha=Math.min(.4,b.a*3);ctx.fillStyle=b.out?"#06251a":"#0B1128";ctx.textBaseline="middle";ctx.fillText(b.t,x+13*b.s,b.y+bh/2+1);
      if(b.y<-60)Object.assign(b,mk(false),{x:Math.random()*w});
    }
    ctx.globalAlpha=1;
  }
  function loop(ts){if(!vis)return;const dt=Math.min(.05,(ts-last)/1000||0);last=ts;draw(dt);raf=requestAnimationFrame(loop)}
  size();addEventListener("resize",()=>{size()});
  if(RM)return;
  new IntersectionObserver(es=>{vis=es[0].isIntersecting;cancelAnimationFrame(raf);if(vis){last=performance.now();raf=requestAnimationFrame(loop)}}).observe(cv);
}
$$(".bg-canvas").forEach(bubbles);

/* ---------- hero ---------- */
const heroPhone=Phone($("#heroPhone")),heroChip=$("#heroChip"),toast=$("#heroToast"),heroEl=$("#hero");
const HERO=[0,5,11,18];let hi=0,heroOn=false;
function heroNext(){
  if(!heroOn)return;
  const t=T[HERO[hi%HERO.length]];hi++;
  heroChip.textContent=`Technique n°${t.n} · ${nbsp(t.title.length>34?t.title.split(" ").slice(0,5).join(" ")+"…":t.title)}`;
  $(".who strong",$("#heroPhone")).textContent=t.who;
  heroPhone.play(t,{
    onIn(){toast.querySelector("b").textContent=t.who;toast.classList.add("on");setTimeout(()=>toast.classList.remove("on"),1500)},
    onDone(){setTimeout(heroNext,RM?1e9:2600)}
  });
}
new IntersectionObserver(es=>{const v=es[0].isIntersecting;if(v&&!heroOn){heroOn=true;heroNext()}else if(!v&&heroOn){heroOn=false;heroPhone.stop()}},{threshold:.15}).observe(heroEl);

/* inclinaison au pointeur */
function tilt(el,max){
  if(RM||!matchMedia("(hover:hover)").matches)return;
  const host=el.parentElement;
  host.addEventListener("pointermove",e=>{const r=host.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.transform=`rotateY(${x*max}deg) rotateX(${-y*max}deg)`});
  host.addEventListener("pointerleave",()=>{el.style.transform=""});
}
tilt($("#heroTilt"),12);tilt($("#coverTilt"),14);

/* ---------- showcase épinglé ---------- */
const show=$("#techniques"),showPhone=Phone($("#showPhone")),rail=$$("#rail button"),sNum=$("#sNum"),sTitle=$("#sTitle"),sTip=$("#sTip"),sPart=$("#sPart"),sHint=$("#sHint");
let cur=-1,debounce=0;
function setTech(i,force){
  if(i===cur&&!force)return;
  const first=cur===-1;cur=i;const t=T[i];
  show.dataset.p=t.part;
  sNum.textContent=String(t.n).padStart(2,"0");sTitle.textContent=nbsp(t.title);sTip.textContent=nbsp(t.tip);
  sPart.textContent=`Partie ${t.part+1} · ${P[t.part].name}`;
  rail.forEach((b,k)=>{b.classList.toggle("on",k===i);b.classList.toggle("done",k<i)});
  const box=show.querySelector(".s-text");box.classList.remove("swap");void box.offsetWidth;box.classList.add("swap");
  if(!first)sfx.tick();
  if(i>0)sHint.style.opacity=0;else sHint.style.opacity="";
  clearTimeout(debounce);
  if(RM){showPhone.still(t);return}
  showPhone.stop();
  debounce=setTimeout(()=>showPhone.play(t,{start:200}),first?0:140);
}
function onScroll(){
  const r=show.getBoundingClientRect(),total=show.offsetHeight-innerHeight;
  const p=Math.min(.9999,Math.max(0,-r.top/total));
  setTech(Math.floor(p*T.length));
}
let ticking=false;
addEventListener("scroll",()=>{if(!ticking){ticking=true;requestAnimationFrame(()=>{ticking=false;onScroll()})}},{passive:true});
addEventListener("resize",onScroll);
function goTo(i){
  const top=scrollY+show.getBoundingClientRect().top,total=show.offsetHeight-innerHeight;
  scrollTo({top:top+(i+.5)/T.length*total,behavior:RM?"auto":"smooth"});
}
rail.forEach(b=>b.addEventListener("click",()=>goTo(+b.dataset.i)));
$$(".toc button").forEach(b=>b.addEventListener("click",()=>goTo(+b.dataset.i)));
setTech(0,true);

/* ---------- onglets ---------- */
const tabPhone=Phone($("#tabPhone"));
const tabs=$$("[role=tab]"),panels=tabs.map(t=>$("#"+t.getAttribute("aria-controls")));
function pick(i){
  tabs.forEach((t,k)=>{t.setAttribute("aria-selected",k===i);t.tabIndex=k===i?0:-1;panels[k].hidden=k!==i});
  if(i===2)tabPhone.still(T[5]);
}
tabs.forEach((t,i)=>{t.addEventListener("click",()=>pick(i));t.addEventListener("keydown",e=>{
  const k=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;if(!k)return;e.preventDefault();const n=(i+k+tabs.length)%tabs.length;pick(n);tabs[n].focus()})});

/* ---------- prix : FCFA ou euros selon le pays ---------- */
(()=>{
  const RATE=655.957;let tz="";try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch(e){}
  let cur=/^Africa\//.test(tz)?"XOF":"EUR";
  const nf=(n,d)=>n.toLocaleString("fr-FR",{minimumFractionDigits:d,maximumFractionDigits:d}).replace(/[\u202f\u00a0 ]/g,"\u00a0");
  function render(){
    $$("[data-fcfa]").forEach(el=>{
      const v=+el.dataset.fcfa;
      if(cur==="XOF"){el.textContent=nf(v,0)+"\u00a0FCFA"}
      else{const e=v/RATE;el.textContent=(v===4999?nf(e,2):nf(Math.round(e),0))+"\u00a0€"}
    });
    $("#curName").textContent=cur==="XOF"?"FCFA":"euros";$("#curOther").textContent=cur==="XOF"?"€":"FCFA";
  }
  $("#curBtn").addEventListener("click",()=>{cur=cur==="XOF"?"EUR":"XOF";render()});
  render();
})();

/* ---------- suivi des vidéos (UTM) ---------- */
(()=>{
  const KEYS=["utm_source","utm_medium","utm_campaign","utm_content"];
  let u={};try{u=JSON.parse(sessionStorage.getItem("utm")||"{}")}catch(e){}
  const q=new URLSearchParams(location.search);let fresh=false;
  KEYS.forEach(k=>{if(q.get(k)){u[k]=q.get(k).slice(0,60);fresh=true}});
  if(fresh){try{sessionStorage.setItem("utm",JSON.stringify(u))}catch(e){}}
  const vid=u.utm_content||"direct";
  const ev=(name,data)=>{try{window.va&&window.va("event",{name,data})}catch(e){}};
  ev("visit_video",{video:vid});
  $$("[data-buy]").forEach(a=>{
    try{const url=new URL(a.href);KEYS.forEach(k=>{if(u[k])url.searchParams.set(k,u[k])});a.href=url.toString()}catch(e){}
    a.addEventListener("click",()=>ev("buy_click",{video:vid,place:a.closest("section,header,.sticky")?.id||a.closest(".sticky")&&"sticky"||"page"}));
  });
  let maxP=0;
  addEventListener("scroll",()=>{const p=scrollY/(document.documentElement.scrollHeight-innerHeight);[.25,.5,.75,.95].forEach(m=>{if(p>=m&&maxP<m){maxP=m;ev("scroll_"+Math.round(m*100),{video:vid})}})},{passive:true});
})();

/* ---------- divers ---------- */
const topbar=$("#topbar"),sticky=$("#sticky"),offer=$("#offre");
function bars(){topbar.classList.toggle("solid",scrollY>40);sticky.classList.toggle("on",scrollY>innerHeight*.9)}
addEventListener("scroll",bars,{passive:true});bars();
const ghost=$("#ghost");
new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){setTimeout(()=>ghost.classList.add("on"),700);o.disconnect()}},{threshold:.6}).observe(ghost);
})();
