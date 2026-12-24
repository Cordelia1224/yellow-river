'use strict';
// Local motion belongs to the depicted water, canopy and mist, and follows the camera frame.
(() => {
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const flockSprites=[1,2,3,4].map(n=>{const image=new Image();image.src='assets/final/white-bird-original-'+n+'.png';image.decoding='async';return image});
 const curtains=document.querySelector('.cover-mist-curtains');
 const mistLeft=document.querySelector('.mist-curtain-left'),mistRight=document.querySelector('.mist-curtain-right');
 const coverFog=document.querySelector('.drop-mist');
 const clamp=(v)=>Math.max(0,Math.min(1,v));
 const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
 const at=(f,x,y)=>[f.x+x*f.w,f.y+y*f.h];
 function ring(c,x,y,rx,ry,time,alpha){
  for(let i=0;i<4;i++){
   const t=(time/3900+i*.25)%1,fade=Math.sin(t*Math.PI)*alpha;
   c.strokeStyle=`rgba(253,255,230,${fade})`;c.lineWidth=.8;
   c.beginPath();c.ellipse(x,y,rx*(.16+1.5*t),ry*(.16+1.5*t),-.06,0,Math.PI*2);c.stroke();
  }
 }
 const quad=(a,b,c,t)=>[(1-t)*(1-t)*a[0]+2*(1-t)*t*b[0]+t*t*c[0],(1-t)*(1-t)*a[1]+2*(1-t)*t*b[1]+t*t*c[1]];
 function gate(c,f,time,alpha){
  c.save();c.globalAlpha=alpha;c.lineCap='round';
  // Short moving highlights follow the sloping apron from the sluice lip to the pool.
  for(let i=0;i<38;i++){
   const u=i/37,t=(time/1450+i*.137)%1;
   const a=at(f,.435+.455*u,.505-.013*u),b=at(f,.383+.435*u,.547+.014*u),end=at(f,.325+.48*u,.574+.033*u);
   c.strokeStyle=`rgba(255,255,235,${.40+(i%4)*.09})`;c.lineWidth=Math.max(.6,f.w/1050);
   c.beginPath();let first=true;
   for(let j=0;j<=6;j++){const p=quad(a,b,end,Math.max(0,t-.18)+j*Math.min(.18,t)/6);if(first){c.moveTo(...p);first=false}else c.lineTo(...p)}c.stroke();
  }
  // Foam flickers only at the foot of the fall; ripples then travel into the quiet pool.
  for(let i=0;i<24;i++){
   const u=(i*.618033)%1,t=(time/1700+i*.41)%1,p=at(f,.30+.51*u,.581+.028*u+.012*t);
   c.strokeStyle=`rgba(255,255,237,${Math.sin(t*Math.PI)*.67})`;c.lineWidth=.65;
   c.beginPath();c.ellipse(...p,(1.4+t*3)*f.w/941,(.7+t*1.4)*f.w/941,0,0,Math.PI*2);c.stroke();
  }
  const p=at(f,.52,.642);ring(c,...p,f.w*.18,f.h*.020,time,.48);
  const p2=at(f,.72,.676);ring(c,...p2,f.w*.095,f.h*.012,time+1800,.30);
  for(let i=0;i<40;i++){
   const y=.64+((i*.043+time*.000009)%1)*.29,x=.42+((i*.317)%1)*.51;
   if(y>.77&&x<.56)continue;
   const p=at(f,x,y),len=(5+i%9)*f.w/941,fade=(.5+.5*Math.sin(time*.0013+i))*.36;
   c.strokeStyle=`rgba(255,255,228,${fade})`;c.lineWidth=.75;c.beginPath();c.moveTo(p[0]-len,p[1]);c.quadraticCurveTo(p[0],p[1]-1.5,p[0]+len,p[1]+.3);c.stroke();
  }
  c.restore();
 }
 function willow(c,f,time,alpha){
  c.save();
  for(let i=0;i<9;i++){
   const t=(time/(10500+i%3*1400)+i*.117)%1;
   const x=.84+(i%4)*.035-.14*t+.022*Math.sin(t*7+i),y=.55+(i%3)*.035+.25*t;
   const p=at(f,x,y),length=(9+i%4*2)*Math.min(f.w/650,1.7),a=Math.sin(t*Math.PI)*.65*alpha;
   c.save();c.translate(...p);c.rotate(-.6+Math.sin(t*6+i)*1.2);c.fillStyle=['#9caf69','#b3bc6a','#819d61'][i%3];c.globalAlpha=a;
   c.beginPath();c.moveTo(-length/2,0);c.quadraticCurveTo(-length*.08,-length*.25,length/2,0);c.quadraticCurveTo(length*.05,length*.19,-length/2,0);c.fill();
   c.strokeStyle='#dae0a3';c.lineWidth=.4;c.beginPath();c.moveTo(-length/2,0);c.lineTo(length/2,0);c.stroke();c.restore();
  }
  c.restore();
 }
 function originalBird(c,x,y,scale,pose,rotation,alpha){
  const image=flockSprites[pose%flockSprites.length];if(!image.complete||!image.naturalWidth)return;
  const width=27*scale,height=width*image.naturalHeight/image.naturalWidth;
  c.save();c.translate(x,y);c.rotate(rotation);c.globalAlpha=alpha;
  c.drawImage(image,-width/2,-height/2,width,height);c.restore();
 }
 function flock(c,time,w,h,alpha){
  if(reduced)return;
  const phase=((time+3600)%19000)/11800;if(phase>1)return;
  const fade=smooth(0,.14,phase)*(1-smooth(.87,1,phase))*alpha;
  const baseX=(-.20+phase*1.57)*w,baseY=h*.62-Math.sin(phase*Math.PI)*h*.10,s=Math.min(w/340,1.85);
  for(let i=0;i<7;i++){
   const arm=Math.ceil(i/2),side=i%2?1:-1,x=baseX-arm*30*s,y=baseY+side*arm*13*s+Math.sin(time*.0015+i)*2;
   originalBird(c,x,y,(.70+((i*3)%5)*.065)*s,i,Math.sin(time*.001+i)*.055,fade*(.86+(i%2)*.1));
  }
 }
 function cover(q){
  if(!curtains)return;
  const open=smooth(.075,.46,q),alpha=smooth(.065,.14,q)*(1-smooth(.28,.53,q));
  curtains.style.opacity=reduced?0:alpha*.73;mistLeft.style.transform=`translateX(${-open*94}%)`;mistRight.style.transform=`translateX(${open*94}%)`;
  curtains.dataset.open=open.toFixed(3);if(coverFog)coverFog.style.opacity=1-smooth(.15,.34,q);
 }
 window.SceneEffects={paint(c,f,time,alpha){if(reduced||alpha<.01)return;if(f.art==='gate-close')gate(c,f,time,alpha);if(f.art==='jinan')willow(c,f,time,alpha)},flock,cover};
})();
