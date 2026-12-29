(function(){
"use strict";
/* ----- config: fill in when the booking inbox is ready ----- */
var CONFIG={endpoint:"",whatsapp:""}; // endpoint: a form URL (e.g. Formspree). whatsapp: number, international format, digits only.

var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};
var reduce=false;try{reduce=matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){}
function fitVh(){document.documentElement.style.setProperty("--vh",innerHeight+"px")}fitVh();addEventListener("resize",fitVh);

/* ----- scenes ----- */
var LOOKS=[
 {n:"Bordeaux Tip",note:"A soft nude base with a deep bordeaux French tip.",t:1.9},
 {n:"Gilded Swirl",note:"Liquid-gold swirls, sculpted by hand on a sheer nude.",t:3.2},
 {n:"Oxblood Accent",note:"Glossy oxblood, with a whisper of shimmer.",t:5.3}];
var CAPS=[[0,"Oxblood glaze"],[1,"Milk & pearl French"],[2.6,"Bordeaux French"],[5.5,"Gilded swirl"],[7.8,"Pearl glaze"],[10.2,"Oxblood glaze"]];
var S=[
 {el:$("#s0"),v:$("#v0"),dur:8.07,adv:7.5,tr:"iris"},
 {el:$("#s1"),v:$("#v1"),dur:7.07,adv:8.4,tr:"slide"},
 {el:$("#s2"),v:$("#v2"),dur:12,adv:12.4,tr:"rise"},
 {el:$("#s3"),v:$("#v3"),dur:8.07,adv:null,tr:"iris"}];
var cur=-1,auto=!reduce,paused=false,busy=false,tEnter=0,endedAt=0;
var nav=$("#nav"),segs=$$(".seg"),pp=$("#pp");

/* ----- video loading ----- */
S.forEach(function(s,i){
  s.v.addEventListener("loadedmetadata",function(){if(s.v.duration&&isFinite(s.v.duration))s.dur=s.v.duration});
  s.v.addEventListener("ended",function(){if(cur===i)endedAt=performance.now()});
  s.v.addEventListener("error",function(){s.failed=true});
});
function warm(i){var v=S[i]&&S[i].v;if(v&&v.preload!=="auto"){v.preload="auto";try{v.load()}catch(e){}}}
function warmChain(){warm(1);setTimeout(function(){warm(2)},1500);setTimeout(function(){warm(3)},3500)}
function play(v){var p;try{p=v.play()}catch(e){}if(p&&p.catch)p.catch(function(){needGesture=true})}
var needGesture=false;
function gesture(){if(needGesture&&cur>=0&&!paused){needGesture=false;play(S[cur].v)}}
["pointerdown","keydown","touchstart"].forEach(function(ev){addEventListener(ev,gesture,{passive:true})});

/* ----- transitions ----- */
function resetScene(i){
  var s=S[i],el=s.el;
  if(i===1){el.classList.remove("zoom","show");lookI=-1;setLook(0)}
  if(i===2){capI=-1;setCap(0)}
  if(i===3){el.classList.remove("shift");["fa","fl","fr"].forEach(function(k){$("#"+k).classList.remove("on")})}
}
function animateIn(s,prev){try{animateIn2(s,prev)}catch(e){}}
function animateIn2(s,prev){
  if(reduce||!s.el.animate)return;
  var o={duration:1250,easing:"cubic-bezier(.72,0,.18,1)"},bg=$(".bgv",s.el),pbg=prev&&$(".bgv",prev.el);
  if(s.tr==="iris"){s.el.animate([{clipPath:"circle(0% at 50% 62%)"},{clipPath:"circle(150% at 50% 62%)"}],o);
    if(bg)bg.animate([{scale:1.18},{scale:1}],{duration:1900,easing:"cubic-bezier(.2,.8,.2,1)"})}
  else if(s.tr==="slide"){s.el.animate([{clipPath:"inset(0 0 0 100%)"},{clipPath:"inset(0 0 0 0)"}],o);
    if(bg)bg.animate([{translate:"9% 0"},{translate:"0 0"}],{duration:1500,easing:"cubic-bezier(.2,.8,.2,1)"});
    if(prev)prev.el.animate([{translate:"0 0"},{translate:"-14% 0"}],o)}
  else{s.el.animate([{clipPath:"inset(100% 0 0 0)"},{clipPath:"inset(0 0 0 0)"}],o);
    if(bg)bg.animate([{translate:"0 7%"},{translate:"0 0"}],{duration:1500,easing:"cubic-bezier(.2,.8,.2,1)"});
    if(prev)prev.el.animate([{translate:"0 0"},{translate:"0 -10%"}],o)}
  if(prev&&pbg&&s.tr==="iris")pbg.animate([{scale:1},{scale:1.08}],{duration:1250,easing:"ease-in"});
}
function goTo(i,opt){
  opt=opt||{};if(i===cur||i<0||i>=S.length)return;
  var prev=cur>=0?S[cur]:null,s=S[i];
  resetScene(i);
  if(prev){prev.el.classList.remove("on");prev.el.classList.add("out");var pv=prev.v;setTimeout(function(){prev.el.classList.remove("out");if(cur!==S.indexOf(prev)){try{pv.pause()}catch(e){}}},1400)}
  s.el.classList.add("on");
  cur=i;busy=true;setTimeout(function(){busy=false},reduce?50:1250);
  document.body.className="s-"+i;
  $$(".nav-links a").forEach(function(a){a.classList.toggle("on",+a.dataset.to===i)});
  segs.forEach(function(b,k){b.classList.toggle("on",k===i)});
  tEnter=performance.now();endedAt=0;
  var v=s.v;warm(i);
  if(opt.skip&&i===3){try{v.currentTime=Math.max(0,(v.duration||s.dur)-.2)}catch(e){}s.el.classList.add("shift");
    ["fa","fl","fr"].forEach(function(k){$("#"+k).classList.remove("on")});try{v.pause()}catch(e){}}
  else{try{v.currentTime=0}catch(e){}if(!paused)play(v)}
  animateIn(s,prev);
  if(i===3&&opt.look){setLookTag(opt.look)}else if(i===3&&!opt.keepLook){setLookTag("")}
}
function step(d){goTo(clamp(cur+d,0,S.length-1))}
function userTook(){auto=false}
$$("[data-to]").forEach(function(a){a.addEventListener("click",function(e){e.preventDefault();closeDrawer();userTook();var i=+a.dataset.to;
  if(a.id==="lkBook"){state.service="Atelier Nail Art";pickService(state.service);goTo(3,{skip:true,look:LOOKS[Math.max(lookI,0)].n});setStep(1);return}
  goTo(i,{skip:i===3&&cur!==3})})});

/* ----- drawer ----- */
var drawer=$(".drawer"),burger=$(".burger");
function closeDrawer(){drawer.classList.remove("open");burger.setAttribute("aria-expanded","false");drawer.setAttribute("aria-hidden","true")}
burger.addEventListener("click",function(){var o=!drawer.classList.contains("open");drawer.classList.toggle("open",o);burger.setAttribute("aria-expanded",o);drawer.setAttribute("aria-hidden",!o)});

/* ----- pause / play ----- */
pp.addEventListener("click",function(){paused=!paused;pp.classList.toggle("paused",paused);pp.setAttribute("aria-label",paused?"Play":"Pause");
  var v=S[cur].v;if(paused){try{v.pause()}catch(e){}}else{if(v.ended){}else play(v);if(!auto&&false)auto=true}});

/* ----- user input: wheel, swipe, keys ----- */
var lock=0;
addEventListener("wheel",function(e){if(e.target.closest&&e.target.closest(".card"))return;if(Math.abs(e.deltaY)<28||performance.now()<lock)return;lock=performance.now()+1300;userTook();step(e.deltaY>0?1:-1)},{passive:true});
var tx=0,ty=0;
addEventListener("touchstart",function(e){var t=e.touches[0];tx=t.clientX;ty=t.clientY},{passive:true});
addEventListener("touchend",function(e){if(e.target.closest&&e.target.closest(".card,.drawer"))return;var t=e.changedTouches[0],dx=t.clientX-tx,dy=t.clientY-ty;if(performance.now()<lock)return;
  if(Math.abs(dy)>60&&Math.abs(dy)>Math.abs(dx)){lock=performance.now()+1300;userTook();step(dy<0?1:-1)}else if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)){lock=performance.now()+1300;userTook();step(dx<0?1:-1)}},{passive:true});
addEventListener("keydown",function(e){if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  if(e.key==="ArrowRight"||e.key==="ArrowDown"||e.key==="PageDown"){userTook();step(1)}else if(e.key==="ArrowLeft"||e.key==="ArrowUp"||e.key==="PageUp"){userTook();step(-1)}});
document.addEventListener("visibilitychange",function(){if(document.hidden){try{S[cur].v.pause()}catch(e){}}else if(!paused)play(S[cur].v)});

/* ----- try on ----- */
var lookI=-1,sws=$$(".swatches .sw"),tryEl=S[1].el;
function setLook(i){if(i===lookI)return;lookI=i;var L=LOOKS[i],nm=$("#lkName"),nt=$("#lkNote");
  nm.style.opacity=0;setTimeout(function(){nm.textContent=L.n;nt.textContent=L.note;nm.style.opacity=1},160);
  sws.forEach(function(b,k){b.classList.toggle("on",k===i);b.setAttribute("aria-checked",k===i)});$("#tryCount").textContent="0"+(i+1)+" / 03"}
function seekLook(i){userTook();var v=S[1].v;try{v.currentTime=LOOKS[i].t}catch(e){}endedAt=0;tEnter=performance.now();try{v.pause()}catch(e){}}
sws.forEach(function(b){b.addEventListener("click",function(){seekLook(+b.dataset.i)})});
$("#lkPrev").addEventListener("click",function(){seekLook((lookI+2)%3)});
$("#lkNext").addEventListener("click",function(){seekLook((lookI+1)%3)});

/* ----- gallery ----- */
var capI=-1,galCap=$("#galCap");
function setCap(i){if(i===capI)return;capI=i;galCap.style.opacity=0;galCap.style.transform="translateY(8px)";setTimeout(function(){galCap.textContent=CAPS[i][1];galCap.style.opacity=1;galCap.style.transform="none"},180);$("#galCount").textContent="0"+(i+1)+" / 06"}
function seekCap(i){userTook();var v=S[2].v;try{v.currentTime=Math.min(CAPS[i][0]+.35,(v.duration||12)-.1)}catch(e){}endedAt=0;if(!paused)play(v)}
$("#gPrev").addEventListener("click",function(){seekCap((capI+5)%6)});
$("#gNext").addEventListener("click",function(){seekCap((capI+1)%6)});

/* ----- master tick ----- */
function tick(){
  if(cur>=0){
    var s=S[cur],v=s.v,t=v.currentTime||0,hold=(v.ended&&endedAt)?(performance.now()-endedAt)/1000:0,T=t+hold;
    if(s.failed)T=(performance.now()-tEnter)/1000;
    if(cur===0){/* hero plays on its own */}
    if(cur===1){s.el.classList.toggle("zoom",t>1.15);s.el.classList.toggle("show",t>1.7);if(t>1.7)setLook(t<2.65?0:t<4.0?1:2)}
    if(cur===2){var ci=0;for(var k=0;k<CAPS.length;k++)if(t>=CAPS[k][0])ci=k;setCap(ci)}
    if(cur===3&&!s.el.classList.contains("shift")){
      $("#fa").classList.toggle("on",t>.3&&t<2.4);$("#fl").classList.toggle("on",t>4.0&&t<6.3);$("#fr").classList.toggle("on",t>4.2&&t<6.3);
      if(t>6.7){s.el.classList.add("shift");["fa","fl","fr"].forEach(function(k){$("#"+k).classList.remove("on")})}}
    /* progress bars */
    segs.forEach(function(b,k){var f=k<cur?1:k>cur?0:(k===3?clamp(t/s.dur,0,1):clamp(T/s.adv,0,1));b.style.setProperty("--f",f.toFixed(3))});
    /* tour auto-advance */
    if(auto&&!paused&&!busy&&s.adv!=null&&T>=s.adv&&cur<S.length-1)goTo(cur+1);
  }
  requestAnimationFrame(tick);
}

/* ----- booking ----- */
var state={service:"",look:"",day:null,time:"",step:0},form=$("#bookForm"),panes=$$(".pane",form),stepLis=$$("#stepsNav li");
var SVC=["Manucure Signature","Gel Manicure","Atelier Nail Art","French, Reimagined","Extensions & Sculpting","Pédicure"],chips=$("#svcChips");
SVC.forEach(function(s){var c=document.createElement("button");c.type="button";c.className="chip";c.textContent=s;c.addEventListener("click",function(){state.service=s;pickService(s)});chips.appendChild(c)});
function pickService(s){$$(".chip",chips).forEach(function(c){c.classList.toggle("on",c.textContent===s)});$("#e0").hidden=true}
function setLookTag(n){state.look=n||"";var t=$("#lookTag");t.hidden=!n;t.textContent=n?"✦ Your look: "+n:""}
var daysEl=$("#days"),timesEl=$("#times"),TIMES=["10:00","11:30","13:00","14:30","16:00","17:30"],today=new Date();
for(var d=1;d<=10;d++){(function(d){var dt=new Date(today.getFullYear(),today.getMonth(),today.getDate()+d),b=document.createElement("button");b.type="button";b.className="day";
  b.innerHTML="<small>"+dt.toLocaleDateString("en-GB",{weekday:"short"})+"</small><b>"+dt.getDate()+"</b><span>"+dt.toLocaleDateString("en-GB",{month:"short"})+"</span>";
  b.addEventListener("click",function(){state.day=dt;$$(".day",daysEl).forEach(function(x){x.classList.toggle("on",x===b)});$("#e1").hidden=true});daysEl.appendChild(b)})(d)}
TIMES.forEach(function(t){var b=document.createElement("button");b.type="button";b.className="time";b.textContent=t;b.addEventListener("click",function(){state.time=t;$$(".time",timesEl).forEach(function(x){x.classList.toggle("on",x===b)});$("#e1").hidden=true});timesEl.appendChild(b)});
function setStep(n){state.step=n;panes.forEach(function(p,i){p.classList.toggle("on",i===n)});stepLis.forEach(function(li,i){li.classList.toggle("on",i===n);li.classList.toggle("done",i<n||n===3)})}
$$("[data-next]",form).forEach(function(b){b.addEventListener("click",function(){
  if(state.step===0){if(!state.service){$("#e0").hidden=false;return}setStep(1)}
  else if(state.step===1){if(!state.day||!state.time){$("#e1").hidden=false;return}setStep(2)}})});
$$("[data-back]",form).forEach(function(b){b.addEventListener("click",function(){setStep(Math.max(0,state.step-1))})});
form.addEventListener("submit",function(e){e.preventDefault();var n=form.name.value.trim(),c=form.contact.value.trim();
  if(!n||!c){$("#e2").hidden=false;return}$("#e2").hidden=true;
  var dayTxt=state.day.toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"}),svc=state.service+(state.look?" · "+state.look:"");
  var payload={service:svc,date:dayTxt,time:state.time,name:n,contact:c,note:form.note.value.trim()};
  function done(){$("#tSvc").textContent=svc;$("#tDay").textContent=dayTxt;$("#tTime").textContent=state.time;$("#tWho").textContent=n;
    if(CONFIG.whatsapp){var a=$("#waLink");if(!a){a=document.createElement("a");a.id="waLink";a.className="pill solid";a.target="_blank";a.rel="noopener";a.innerHTML="<span>Confirm on WhatsApp</span><i>↗</i>";$(".done .row").prepend(a)}
      a.href="https://wa.me/"+CONFIG.whatsapp+"?text="+encodeURIComponent("Hello Maison Nails — I'd like to book "+svc+" on "+dayTxt+" at "+state.time+". Name: "+n)}
    setStep(3)}
  if(CONFIG.endpoint){fetch(CONFIG.endpoint,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(payload)}).then(function(r){if(!r.ok)throw 0;done()}).catch(function(){$("#e2").textContent="Something went wrong — please try again.";$("#e2").hidden=false})}
  else done()});
$("#again").addEventListener("click",function(){state.service="";setLookTag("");state.day=null;state.time="";form.reset();$$(".chip,.day,.time",form).forEach(function(x){x.classList.remove("on")});setStep(0)});
if(CONFIG.endpoint||CONFIG.whatsapp)$("#demoNote").hidden=true;
/* keep the form usable on touch: stop swipe/wheel from changing scene while typing */
$$("input,textarea",form).forEach(function(i){i.addEventListener("focus",function(){userTook()})});

/* ----- start: the film begins by itself ----- */
requestAnimationFrame(function(){requestAnimationFrame(function(){goTo(0)})});
requestAnimationFrame(tick);
var h=S[0].v;if(h.readyState>=3)warmChain();else{h.addEventListener("canplaythrough",warmChain,{once:true});setTimeout(warmChain,4000)}
})();
