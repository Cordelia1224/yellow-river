'use strict';
// One persistent viewport. Scroll changes its contents, never stacks a second page beneath it.
const viewport=$('#story-viewport'),paintingA=$('#painting-a'),paintingB=$('#painting-b');
const tracks=$$('.scene-track').map(el=>({el,cfg:JSON.parse(el.dataset.config),panel:$('#panel-'+el.dataset.scene)}));
const coverTrack=tracks[0],coverPanel=coverTrack.panel;
const size={timeline:[724,2172]};
const preload=new Map();
for(const t of tracks){if(!preload.has(t.cfg.art)){const img=new Image();img.src='assets/final/'+t.cfg.art+'.webp';img.onload=()=>schedule();preload.set(t.cfg.art,img)}}
let activeTrack=null,queued=false;
function schedule(){if(!queued){queued=true;requestAnimationFrame(renderStory)}}
function geometry(track,p){
 const {cfg}=track,w=viewport.clientWidth,h=viewport.clientHeight;
 const image=preload.get(cfg.art);const [iw,ih]=size[cfg.art]||[image?.naturalWidth||941,image?.naturalHeight||1672];
 if(cfg.kind==='timeline'||cfg.kind==='ecology'){
  const height=Math.max(h*cfg.pan,w*ih/iw),width=height*iw/ih;
  return {art:cfg.art,x:(w-width)/2,y:-(height-h)*smooth(.02,.88,p),w:width,h:height};
 }
 const a=cfg.from,b=cfg.to,t=reduced?0:Math.min(1,p/.84),s=a[0]+(b[0]-a[0])*t;
 const base=Math.max(w/iw,h/ih)*s,width=iw*base,height=ih*base;
 const x=a[1]+(b[1]-a[1])*t,y=a[2]+(b[2]-a[2])*t;
 return {art:cfg.art,x:(w-width)*x/100,y:(h-height)*y/100,w:width,h:height};
}
function putImage(el,frame){
 if(el.dataset.art!==frame.art){el.src='assets/final/'+frame.art+'.webp';el.dataset.art=frame.art}
 el.style.width=frame.w+'px';el.style.height=frame.h+'px';el.style.transform=`translate3d(${frame.x}px,${frame.y}px,0)`;
}
function fadeCopy(track,q){
 const copies=[...track.panel.querySelectorAll('.copy')],finish=track.cfg.kind==='finish';
 const u=finish?Math.min(q*2,1.6):q/.88*copies.length;
 for(let i=0;i<copies.length;i++){
  const enter=i===0?1:smooth(i-.015,i+.12,u);
  const leave=finish&&i===copies.length-1?1:1-smooth(i+.72,i+.97,u);
  const alpha=enter*leave,reading=alpha>.025;
  copies[i].style.opacity=alpha;copies[i].classList.toggle('reading',reading);copies[i].inert=!reading;copies[i].setAttribute('aria-hidden',String(!reading));
 }
}
function journey(track,q){
 const timeline=track.cfg.kind==='timeline',nodes=[...track.panel.querySelectorAll(timeline?'.river-node':'.eco-label')];
 const stops=timeline?[.025,.195,.365,.535,.705]:[.06,.34,.62];let current=-1;
 nodes.forEach((node,i)=>{
  const alpha=smooth(stops[i],stops[i]+.09,q)*(1-(timeline?smooth(.78,.85,q):smooth(.88,.96,q)));
  node.style.opacity=alpha;node.inert=alpha<.02;node.setAttribute('aria-hidden',String(alpha<.02));
  if(timeline){const lit=q>=stops[i]+.045;if(lit)current=i;node.classList.toggle('is-lit',lit);node.classList.remove('is-current');node.removeAttribute('aria-current')}
 });
 if(timeline&&current>=0){nodes[current].classList.add('is-current');nodes[current].setAttribute('aria-current','step')}
 const closing=track.panel.querySelector('.river-closing');if(closing){const alpha=smooth(.85,.91,q)*(1-smooth(.96,1,q));closing.style.opacity=alpha;closing.setAttribute('aria-hidden',String(alpha<.02))}
 const hint=track.panel.querySelector('.journey-hint');if(hint)hint.style.opacity=1-(timeline?smooth(.74,.8,q):smooth(.88,.96,q));
}
function renderCover(q){
 // Keep the whole portrait in wide windows; narrow phones may crop only the paper edges.
 const art=coverPanel.querySelector('.cover-art'),wide=viewport.clientWidth/viewport.clientHeight>.6;
 art.setAttribute('preserveAspectRatio',wide?'xMidYMid meet':'xMidYMin slice');
 coverPanel.classList.toggle('cover-wide',wide);
 const handoff=smooth(.006,.035,q);$('#cover-original').style.opacity=1-handoff;
 const title=coverPanel.querySelector('.cover-title');title.style.opacity=handoff*(1-smooth(.025,.11,q));
 title.removeAttribute('transform');
 const fall=smooth(.025,.33,q),s=reduced?1:1-.9*smooth(.12,.35,q),dy=reduced?0:fall*390;
 $('#cover-drop').setAttribute('transform',`translate(470 ${1080+dy}) scale(${s}) translate(-470 -1080)`);
 $('#cover-drop').style.opacity=1-smooth(.32,.39,q);
 coverPanel.querySelector('.cover-breath').style.opacity=(1-smooth(.02,.16,q))*.2;
 coverPanel.querySelector('.cover-shadow').style.opacity=1-smooth(.02,.11,q);
 coverPanel.querySelector('.cover-paper').style.opacity=1-smooth(.11,.24,q);
 const intro=coverPanel.querySelector('.cover-intro'),alpha=smooth(.42,.52,q)*(1-smooth(.8,.92,q));intro.style.opacity=alpha;intro.style.visibility=alpha>.001?'visible':'hidden';
 const start=$('#drop-start');start.inert=q>.08;start.style.pointerEvents=q>.08?'none':'auto';start.setAttribute('aria-hidden',String(q>.08));
 const impact=coverPanel.querySelector('.water-impact'),hit=clamp((q-.35)/.09);impact.style.opacity=reduced?0:Math.sin(hit*Math.PI)*.35;impact.style.transform=`translateX(-50%) scale(${.35+hit*.7})`;
}
function renderStory(){
 queued=false;let index=0;
 for(let i=0;i<tracks.length;i++)if(tracks[i].el.getBoundingClientRect().top<=1)index=i;
 const t=tracks[index],next=tracks[Math.min(index+1,tracks.length-1)],r=t.el.getBoundingClientRect();
 const span=Math.max(1,t.el.offsetHeight-(t.cfg.kind==='finish'?viewport.clientHeight:0));
 const q=clamp(-r.top/span);
 for(const item of tracks)if(item!==t)item.panel.classList.remove('peek');
 if(activeTrack!==t){
  if(activeTrack){activeTrack.panel.classList.remove('active');activeTrack.panel.inert=true;activeTrack.panel.setAttribute('aria-hidden','true')}
  t.panel.classList.remove('peek');t.panel.classList.add('active');t.panel.inert=false;t.panel.setAttribute('aria-hidden','false');activeTrack=t;
 }
 let a=geometry(t,q),b=geometry(next,0);
 const start=(t.cfg.kind==='timeline'||t.cfg.kind==='ecology')?.92:.84;
 let blend=t===next?0:smooth(start,1,q);
 if(a.art===b.art){for(const k of ['x','y','w','h'])a[k]+=(b[k]-a[k])*blend;blend=0}
 putImage(paintingA,a);putImage(paintingB,b);paintingA.style.opacity=1;paintingB.style.opacity=blend;
 if(t.cfg.kind==='cover')renderCover(q);
 else if(t.cfg.kind==='timeline'||t.cfg.kind==='ecology')journey(t,q);
 else if(t.cfg.kind==='compare'){t.panel.querySelector('.comparison').style.opacity=1-smooth(.97,1,q)}
 else fadeCopy(t,q);
 // Incoming copy fades in over the same persistent landscape, before the chapter boundary.
 if(q>.92&&t!==next&&['shot','finish'].includes(next.cfg.kind)&&!['timeline','ecology','compare'].includes(t.cfg.kind)){
  next.panel.classList.add('peek');
  [...next.panel.querySelectorAll('.copy')].forEach((copy,i)=>{const alpha=i===0?smooth(.92,1,q):0;copy.style.opacity=alpha;copy.classList.toggle('reading',alpha>.02)})
 }
 const wash=t.cfg.kind==='finish'?(.2+.65*smooth(.3,.7,q)):t.cfg.kind==='compare'?0:.08;
 $('#scene-wash').style.opacity=wash;
 const navVisible=t.cfg.kind!=='cover'||q>.95;$('.site-header').classList.toggle('visible',navVisible);$('.site-header').inert=!navVisible;$('.site-header').setAttribute('aria-hidden',String(!navVisible));
 const max=document.documentElement.scrollHeight-innerHeight;$('.read-progress i').style.width=(max>0?clamp(scrollY/max)*100:0)+'%';
 viewport.dataset.scene=t.cfg.key;viewport.dataset.progress=q.toFixed(4);
 window.RiverMotion?.update({frame:a,nextFrame:b,blend,track:t.cfg,q});
}
$('#drop-start').onclick=()=>scrollTo({top:coverTrack.el.offsetTop+coverTrack.el.offsetHeight*.57,behavior:reduced?'instant':'smooth'});
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);addEventListener('load',schedule);document.fonts.ready.then(schedule);schedule();
