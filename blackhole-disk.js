/* V10: two painted flows, one following the large outer sweep, one the inner disk.
   Decorative artwork, not a physical BHNS simulation. */
(()=>{
 'use strict';
 const wrapper=document.querySelector('.hero-drawing'),img=wrapper?.querySelector('img');
 if(!wrapper||!img||wrapper.querySelector('.bh-disk-canvas'))return;
 const canvas=document.createElement('canvas');canvas.className='bh-disk-canvas';canvas.setAttribute('aria-hidden','true');img.insertAdjacentElement('afterend',canvas);
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const W=470,H=280;
 const paint=document.createElement('canvas');paint.width=W;paint.height=H;const b=paint.getContext('2d');
 const maskCanvas=document.createElement('canvas');maskCanvas.width=W;maskCanvas.height=H;const mask=maskCanvas.getContext('2d',{willReadFrequently:true});let masked=false;
 const clamp=(x,a=0,z=1)=>Math.max(a,Math.min(z,x));
 function makeMask(){
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});
  try {g.drawImage(img,0,0,W,H);let d=g.getImageData(0,0,W,H),out=g.createImageData(W,H);
   for(let i=0;i<d.data.length;i+=4){const r=d.data[i],gr=d.data[i+1],bl=d.data[i+2],a=d.data[i+3];
    const berry=clamp((r-gr-10)/32)*clamp((r-bl+2)/22);
    // Preserve pigment edges, yet exclude cream and the black center.
    let opacity=clamp(berry*1.3)*a/255;
    out.data[i]=255;out.data[i+1]=255;out.data[i+2]=255;out.data[i+3]=Math.round(255*opacity);
   }mask.putImageData(out,0,0);masked=true;
  }catch(e){console.warn('Art mask unavailable',e);masked=false;}
 }
 function resize(){const r=img.getBoundingClientRect();if(!r.width||!r.height)return;const pixelRatio=Math.min(window.devicePixelRatio||1,2);
  canvas.style.left=img.offsetLeft+'px';canvas.style.top=img.offsetTop+'px';canvas.style.width=r.width+'px';canvas.style.height=r.height+'px';
  canvas.width=Math.round(r.width*pixelRatio);canvas.height=Math.round(r.height*pixelRatio);ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
 }
 if('ResizeObserver' in window)new ResizeObserver(resize).observe(img);else window.addEventListener('resize',resize,{passive:true});
 if(img.complete&&img.naturalWidth){makeMask();resize();}else img.addEventListener('load',()=>{makeMask();resize()},{once:true});
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let visible=true;if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting}).observe(wrapper);
 let targetBoost=1,boost=1,last=performance.now(),time=0;
 wrapper.addEventListener('pointermove',e=>{const r=img.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;
  const proximity=clamp(1-Math.hypot(x-205,y-154)/190);targetBoost=1+2.0*(proximity*proximity*(3-2*proximity));},{passive:true});
 wrapper.addEventListener('pointerleave',()=>targetBoost=1);
 function hash(i,j){const v=Math.sin(i*127.1+j*311.7)*43758.5453;return v-Math.floor(v)}
 function cat(a,b,c,d,t){const t2=t*t,t3=t2*t;return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3)}
 // The centerline follows the actual hand-painted outer sweep rather than a perfect orbit.
 const outer=[[384,106],[379,83],[359,65],[319,49],[273,40],[217,47],[164,67],[124,93],[96,130],[78,169],[84,193],[116,203],[151,199],[188,178],[225,155],[258,133]];
 function outerPoint(u){u=clamp(u);let s=u*(outer.length-1),i=Math.min(outer.length-2,Math.floor(s)),t=s-i;
  const at=k=>outer[clamp(k,0,outer.length-1)];const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2);
  return [cat(a[0],b[0],c[0],d[0],t),cat(a[1],b[1],c[1],d[1],t)];}
 function innerPoint(u,offset){const phase=u*Math.PI*2;
  const radius=offset;const x=201+Math.cos(phase)*83*radius, y=160+Math.sin(phase)*31*radius;
  const a=-.27;return [201+(x-201)*Math.cos(a)-(y-160)*Math.sin(a),160+(x-201)*Math.sin(a)+(y-160)*Math.cos(a)]}
 function ribbon(p0,p1,p2,width,alpha,color){
  const dx=p2[0]-p0[0],dy=p2[1]-p0[1],n=Math.hypot(dx,dy)||1,nx=-dy/n,ny=dx/n;
  b.globalAlpha=alpha;b.fillStyle=color;b.beginPath();
  b.moveTo(p0[0],p0[1]);
  b.quadraticCurveTo(p1[0]+nx*width*.6,p1[1]+ny*width*.6,p2[0],p2[1]);
  b.quadraticCurveTo(p1[0]-nx*width*.5,p1[1]-ny*width*.5,p0[0],p0[1]);b.closePath();b.fill();
 }
 function flow(t){b.clearRect(0,0,W,H);b.save();
  // Most of the material runs along the thick, outside brushstroke.
  // Speed depends on position along the sweep; moving texture never leaves the painted path.
  for(let i=0;i<250;i++){
   const h=hash(i,1.1),h2=hash(i,2.6),h3=hash(i,3.8),h4=hash(i,4.9);
   const speed=.022+.025*h2; // deliberately slow, visible drift
   let u=(h+t*speed)%1;
   const length=.005+.014*h3;
   const p0=outerPoint(clamp(u-length)),p1=outerPoint(u),p2=outerPoint(clamp(u+length));
   const dv=outerPoint(clamp(u+.003)),dv2=outerPoint(clamp(u-.003));
   const nx=-(dv[1]-dv2[1])/(Math.hypot(dv[0]-dv2[0],dv[1]-dv2[1])||1);
   const ny=(dv[0]-dv2[0])/(Math.hypot(dv[0]-dv2[0],dv[1]-dv2[1])||1);
   const offset=(h4-.5)*24;
   const tweak=p=>[p[0]+nx*offset,p[1]+ny*offset];
   const fade=Math.min(1,Math.min(u,1-u)*13);
   ribbon(tweak(p0),tweak(p1),tweak(p2),.9+2.3*h2,(.33+.40*h3)*fade, h<.20?'#fff0f4':h<.58?'#e684b1':'#a83a70');
  }
  // A distinct, faster inner flow, intentionally broken into short patches.
  for(let i=0;i<105;i++){
   const h=hash(i,11.2),h2=hash(i,13.2),h3=hash(i,15.2),h4=hash(i,17.2);
   const radius=.70+.43*h;
   const speed=(.065+.040*(1.10-radius))*(1+.25*h3);
   const u=(h2-t*speed+100)%1;
   const du=.008+.024*h4;
   const a=innerPoint(u-du,radius),m=innerPoint(u,radius),c=innerPoint(u+du,radius);
   if(Math.hypot(m[0]-175,m[1]-151)<30)continue;
   ribbon(a,m,c,.7+1.4*h3,.28+.29*h4,h<.2?'#f2bad1':h<.56?'#d76e9e':'#923b69');
  }
  b.restore();b.globalAlpha=1;
  if(masked){b.save();b.globalCompositeOperation='destination-in';b.drawImage(maskCanvas,0,0);b.restore();}
 }
 function frame(now){let dt=Math.min(.05,(now-last)/1000);last=now;boost+=(targetBoost-boost)*Math.min(1,dt*2.1);
  if(!reduced&&visible)time+=dt*boost;
  if(visible&&canvas.width&&canvas.height){flow(time);ctx.clearRect(0,0,W,H);ctx.drawImage(paint,0,0)}
  requestAnimationFrame(frame);
 }requestAnimationFrame(frame);
})();
