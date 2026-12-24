'use strict';
// Decorative motion is one lightweight overlay. It follows the same image geometry as the story.
(() => {
 const stage=document.querySelector('#story-viewport');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const canvas=document.createElement('canvas');canvas.id='river-life';canvas.setAttribute('aria-hidden','true');
 stage.insertBefore(canvas,document.querySelector('#scene-wash'));
 const ctx=canvas.getContext('2d');
 const compare=document.querySelector('.comparison');
 const compareCanvas=document.createElement('canvas');compareCanvas.className='compare-life';compareCanvas.setAttribute('aria-hidden','true');
 compare.insertBefore(compareCanvas,compare.querySelector('.dry-picture'));const cctx=compareCanvas.getContext('2d');
 const foreground=document.createElement('div');foreground.className='river-foreground';foreground.setAttribute('aria-hidden','true');
 foreground.innerHTML='<div class="reed-depth reed-near"><img src="assets/final/reeds-motion-v9.png" alt="" decoding="async"></div><div class="reed-depth reed-far"><img src="assets/final/reeds-motion-v9.png" alt="" decoding="async"></div>';
 stage.append(foreground);
 const touch=document.querySelector('.swan-water-touch');
 const dimensions={jinan:[941,1672],ecology:[941,1672],timeline:[724,2172],'wet-v4':[941,1672],'gate-close':[941,1672],'swan-close':[941,1672]};
 // y, river centre x, safe half-width. These are decorative water regions, not geographic data.
 const water={
  jinan:[[.31,.5,.015],[.36,.45,.07],[.42,.35,.12],[.48,.23,.15],[.55,.16,.15],[.62,.12,.12],[.72,.08,.07],[.85,.09,.08],[1,.11,.08]],
  'wet-v4':[[.345,.6,.018],[.37,.43,.14],[.4,.40,.2],[.44,.55,.17],[.47,.5,.24],[.52,.36,.25],[.57,.49,.32],[.63,.58,.34],[.7,.53,.40],[.8,.55,.42],[.9,.6,.32],[1,.59,.38]],
  ecology:[[.15,.5,.015],[.185,.69,.025],[.215,.5,.024],[.25,.66,.025],[.30,.45,.024],[.36,.65,.028],[.44,.34,.04],[.535,.61,.045],[.63,.31,.045],[.69,.59,.045],[.76,.35,.045],[.83,.69,.05],[.91,.77,.06],[.99,.45,.055]],
  timeline:[[0,.60,.025],[.07,.60,.04],[.125,.48,.035],[.20,.55,.07],[.25,.66,.055],[.31,.43,.065],[.37,.45,.06],[.43,.34,.06],[.495,.47,.07],[.58,.53,.09],[.65,.38,.045],[.71,.4,.04],[.76,.49,.07],[.82,.48,.09],[.9,.48,.13],[.99,.47,.13]]
 };
 const particles=Array.from({length:105},(_,i)=>({y:((i*73)%107)/107,x:Math.sin(i*7.13)*.86,speed:.0015+(i%7)*.00015,length:5+(i%9),phase:i*1.71}));
 let state=null,w=0,h=0,dpr=1,raf=0,last=0,start=performance.now(),lastCover=0,lastKey='',sceneEntered=performance.now(),ripples=[],pending=false;
 function resize(){
  const nw=stage.clientWidth,nh=stage.clientHeight,nd=Math.min(devicePixelRatio||1,1.6);
  if(nw===w&&nh===h&&nd===dpr)return;
  w=nw;h=nh;dpr=nd;for(const c of [canvas,compareCanvas]){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);c.style.width=w+'px';c.style.height=h+'px'}
 }
 function rowAt(rows,y){for(let i=1;i<rows.length;i++)if(y<=rows[i][0]){const a=rows[i-1],b=rows[i],q=(y-a[0])/(b[0]-a[0]);return [a[1]+(b[1]-a[1])*q,a[2]+(b[2]-a[2])*q]}return rows.at(-1).slice(1)}
 function world(frame,x,y){return [frame.x+frame.w*x,frame.y+frame.h*y]}
 function flow(c,frame,time,opacity=1){
  const rows=water[frame.art];if(!rows||opacity<.015)return;
  const lo=rows[0][0],hi=rows.at(-1)[0];
  c.save();c.lineCap='round';
  for(const p of particles){
   const y=lo+(hi-lo)*((p.y+time*p.speed*.0015)%1);
   if(frame.art==='timeline'&&((y>.15&&y<.19)||(y>.515&&y<.565)))continue;
   const [mid,half]=rowAt(rows,y),x=mid+half*p.x;
   const [px,py]=world(frame,x,y);if(py< -15||py>h+15||px<0||px>w)continue;
   const life=.5+.5*Math.sin(time*.0011+p.phase),len=Math.min(21,p.length*frame.w/650);
   c.strokeStyle=`rgba(255,252,216,${(.12+life*.27)*opacity})`;c.lineWidth=.65+life*.45;
   c.beginPath();c.moveTo(px-len/2,py);c.quadraticCurveTo(px,py-1.3,px+len/2,py+.3);c.stroke();
  }
  c.restore();
 }
 function waterRings(c,x,y,time,rx=40,opacity=.28){
  for(let i=0;i<3;i++){const f=((time/4400)+i/3)%1;c.strokeStyle=`rgba(248,255,237,${Math.sin(f*Math.PI)*opacity})`;c.lineWidth=.7;c.beginPath();c.ellipse(x,y,rx*(.35+f*1.5),rx*(.07+f*.18),-.035,0,Math.PI*2);c.stroke()}
 }
 function pond(c,frame,time,opacity){
  if(frame.art==='jinan')for(const [x,y,r] of [[.69,.80,25],[.82,.81,23],[.79,.76,20]]){const p=world(frame,x,y);waterRings(c,...p,time+x*5000,r*frame.w/941,opacity*.43)}
  if(frame.art==='swan-close'){const p=world(frame,.61,.651);waterRings(c,...p,time,230*frame.w/941,opacity*.32)}
 }
 function birds(c,time,opacity=1,compareMode=false){
  const flight=((time+4300)%19000)/8000;if(flight>1)return;
  const baseX=(-.17+flight*1.4)*w,baseY=h*(compareMode?.34:.49)-Math.sin(flight*Math.PI)*h*.12;
  c.save();c.strokeStyle=`rgba(90,126,96,${.27*opacity})`;c.fillStyle=`rgba(255,254,239,${.87*opacity})`;c.lineWidth=.55;
  for(let i=0;i<3;i++){
   const x=baseX-i*17,y=baseY+i*9,wing=Math.sin(time*.0046+i*.8),s=(compareMode?7:8)+i*.9;
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-s*.7,y-4-wing*3,x-s,y-6-wing*4);c.quadraticCurveTo(x-s*.35,y+1,x,y+2);c.quadraticCurveTo(x+s*.45,y+1,x+s,y-5-wing*4);c.quadraticCurveTo(x+s*.5,y-3-wing*3,x,y);c.fill();c.stroke();
  }
  c.restore();
 }
 function impact(x,y,amount=1){if(reduced)return;ripples.push({x,y,born:performance.now(),amount});if(ripples.length>5)ripples.shift();wake()}
 function drawImpacts(c,now){
  ripples=ripples.filter(r=>now-r.born<2100);
  for(const r of ripples)for(let i=0;i<3;i++){
   const p=(now-r.born-i*160)/1600;if(p<0||p>1)continue;
   const radius=(14+p*100)*Math.min(w/390,1.4)*r.amount;
   c.strokeStyle=`rgba(244,251,218,${Math.sin(p*Math.PI)*.65})`;c.lineWidth=1;c.beginPath();c.ellipse(r.x,r.y,radius,radius*.21,0,0,Math.PI*2);c.stroke();
   c.strokeStyle=`rgba(112,157,107,${Math.sin(p*Math.PI)*.34})`;c.lineWidth=.65;c.beginPath();c.ellipse(r.x,r.y+1.5,radius,radius*.21,0,0,Math.PI*2);c.stroke();
  }
 }
 function compareFrame(){const s=Math.max(w/941,h/1672);return {art:'wet-v4',x:(w-941*s)/2,y:(h-1672*s)/2,w:941*s,h:1672*s}}
 function draw(now){
  raf=0;if(document.hidden||reduced||!state||document.querySelector('#modal').open)return;
  if(now-last<32){raf=requestAnimationFrame(draw);return}last=now;resize();
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);cctx.setTransform(dpr,0,0,dpr,0,0);cctx.clearRect(0,0,w,h);
  const time=now-start,{frame,nextFrame,blend,track,q}=state;
  if(track.kind==='compare'){
   const split=Number(document.querySelector('#compare-control').value)/100;
   cctx.save();cctx.beginPath();cctx.rect(w*split,0,w*(1-split),h);cctx.clip();flow(cctx,compareFrame(),time,1.25);birds(cctx,time,.95,true);drawImpacts(cctx,now);cctx.restore();
  }else{
   let strength=track.kind==='cover'?smoothLocal(.15,.34,q):track.kind==='finish'?.25:1;
   flow(ctx,frame,time,strength*(1-blend));pond(ctx,frame,time,strength*(1-blend));window.SceneEffects?.paint(ctx,frame,time,strength*(1-blend));
   if(blend>.01){flow(ctx,nextFrame,time,strength*blend);pond(ctx,nextFrame,time,strength*blend);window.SceneEffects?.paint(ctx,nextFrame,time,strength*blend)}
   if(['jinan-bank','jinan-gate','jinan-swan'].includes(track.key)||(track.key==='ecology-river'&&q>.45))birds(ctx,time,.70*(1-blend));
   if(track.kind==='finish')window.SceneEffects?.flock(ctx,now-sceneEntered,w,h,.94*(1-blend));
   drawImpacts(ctx,now);
  }
  raf=requestAnimationFrame(draw);
 }
 function smoothLocal(a,b,v){const x=Math.max(0,Math.min(1,(v-a)/(b-a)));return x*x*(3-2*x)}
 function wake(){if(!raf&&!document.hidden&&!reduced)raf=requestAnimationFrame(draw)}
 function update(next){
  state=next;resize();const {track,q,frame}=next;if(lastKey!==track.key)sceneEntered=performance.now();
  if(track.kind==='cover'){
   window.SceneEffects?.cover(q);
   if(lastKey==='cover'&&q>=.34&&lastCover<.34&&q<.6)impact(w*.5,h*.879,1);
   lastCover=q;
  }
  const green=['contrast-return','ecology-river','ecology-policy','jinan-bank','jinan-gate','jinan-swan','future'].includes(track.key);
  const edge=smoothLocal(0,.12,q)*(1-smoothLocal(.82,.99,q));
  foreground.style.opacity=green?edge*(track.key==='jinan-swan'?.42:.67):0;
  foreground.style.setProperty('--near-y',(reduced?0:18-q*42)+'px');foreground.style.setProperty('--far-y',(reduced?0:8-q*14)+'px');
  foreground.dataset.mode=track.key;
  if(touch&&track.key==='jinan-swan'){const [x,y]=world(frame,.84,.65);touch.style.left=Math.max(36,Math.min(w-50,x))+'px';touch.style.top=Math.max(h*.52,Math.min(h*.82,y))+'px';touch.style.opacity=1-smoothLocal(.86,1,q)}
  lastKey=track.key;wake();
 }
 function feedback(button,event){
  const r=button.getBoundingClientRect(),bounds=stage.getBoundingClientRect(),x=(event?.clientX||r.left+r.width/2)-bounds.left,y=(event?.clientY||r.top+r.height/2)-bounds.top;
  impact(x,y,button.dataset.info==='swan'?.85:.5);
  button.classList.add('node-touched');setTimeout(()=>button.classList.remove('node-touched'),650);
  return !reduced&&button.dataset.info==='swan'?360:0;
 }
 const slider=document.querySelector('#compare-control');
 slider.addEventListener('input',()=>{compare.classList.add('is-dragging');clearTimeout(pending);pending=setTimeout(()=>compare.classList.remove('is-dragging'),350);wake()});
 slider.addEventListener('change',()=>{impact(w*Math.max(.08,Math.min(.9,Number(slider.value)/100+.12)),h*.63,.75);compare.classList.remove('is-dragging')});
 document.addEventListener('visibilitychange',()=>{document.body.classList.toggle('motion-sleep',document.hidden);if(document.hidden){cancelAnimationFrame(raf);raf=0}else wake()});
 new MutationObserver(()=>{const open=document.querySelector('#modal').open;document.body.classList.toggle('motion-reading',open);if(open){cancelAnimationFrame(raf);raf=0}else wake()}).observe(document.querySelector('#modal'),{attributes:true,attributeFilter:['open']});
 window.RiverMotion={update,feedback};
})();
