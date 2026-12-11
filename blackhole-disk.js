/* Decorative animated brushwork for the homepage, based on approved local preview v5.
   Not a physical BHNS merger simulation. Replaces the old particle overlay.
   Drop-in replacement for blackhole-disk.js. Requires .hero-drawing > img.
   Published page markup and original illustration remain unchanged. */
(() => {
  'use strict';
  const wrapper = document.querySelector('.hero-drawing');
  const img = wrapper?.querySelector('img');
  if (!wrapper || !img || wrapper.querySelector('.bh-disk-canvas')) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'bh-disk-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block;mix-blend-mode:multiply;z-index:2;';
  wrapper.style.position = 'relative';
  wrapper.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Fixed local-preview choices: 125% matter, 1.0x base speed, counterclockwise.
  const matterAmount = 1.25, speed = 1, direction = -1;
  let visible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => { visible = entries[0].isIntersecting; }, {threshold:0}).observe(wrapper);
  }
 let t=0,last=performance.now(), targetBoost=1, boost=1;
 // Same hover falloff as the published blackhole-disk.js: image-space
 // distance from the painted black hole, eased into a 1x–3.8x boost.
 wrapper.addEventListener('pointermove', e=>{
   const rect=img.getBoundingClientRect();
   const x=(e.clientX-rect.left)/rect.width*470;
   const y=(e.clientY-rect.top)/rect.height*280;
   const distance=Math.hypot(x-178,y-151);
   const u=Math.max(0,Math.min(1,1-distance/175));
   const eased=u*u*(3-2*u);
   targetBoost=1+2.8*eased;
 },{passive:true});
 wrapper.addEventListener('pointerleave',()=>{targetBoost=1;});
 function resize(){
   const r=img.getBoundingClientRect(), dpr=Math.min(window.devicePixelRatio||1,2);
   if(!r.width || !r.height) return;
   // Keep the overlay matched to the visible img, even when its wrapper is larger.
   canvas.style.left = `${img.offsetLeft}px`;
   canvas.style.top = `${img.offsetTop}px`;
   canvas.style.width = `${r.width}px`;
   canvas.style.height = `${r.height}px`;
   canvas.width=Math.round(r.width*dpr);
   canvas.height=Math.round(r.height*dpr);
   ctx.setTransform(canvas.width/470,0,0,canvas.height/280,0,0);
 }
 if ('ResizeObserver' in window) new ResizeObserver(resize).observe(img);
 else window.addEventListener('resize',resize,{passive:true});
 if(img.complete) resize(); else img.addEventListener('load',resize,{once:true});
 function frame(now){const dt=Math.min(.045,(now-last)/1000);last=now;boost+=(targetBoost-boost)*Math.min(1,dt*5);
 if(!reduce && visible)t+=dt*speed*boost;
 if (!visible || !canvas.width || !canvas.height) { requestAnimationFrame(frame); return; }
 ctx.clearRect(0,0,470,280);
 const a=matterAmount;
 if(a>.001){
  // Many layered, tapered translucent curved brush marks, not line-segment particles.
  // Coordinates are fitted visually to the existing painting. Decorative only.
  ctx.save();
  ctx.translate(194,147);
  ctx.rotate(-0.30);
  // Counterclockwise, as in v5 default.
  for(let i=0;i<168;i++){
   const radial=0.66+0.57*((i*37%173)/173);
   const theta=i*2.39996323+direction*t*(.20+.23/radial);
   const rx=95*radial,ry=38*radial;
   const px=rx*Math.cos(theta),py=ry*Math.sin(theta);
   const gx=194+px*Math.cos(-.30)-py*Math.sin(-.30);
   const gy=147+px*Math.sin(-.30)+py*Math.cos(-.30);
   if((gx-190)**2+(gy-146)**2<30**2)continue;
   const segmentLength=.10+.13*((i*19%37)/37);
      const side=i%2===0?1:-1;
   // Follow a genuine elliptical arc instead of drawing a tangent line.
   const p0=[rx*Math.cos(theta-segmentLength),ry*Math.sin(theta-segmentLength)];
   const p1=[rx*Math.cos(theta),ry*Math.sin(theta)];
   const p2=[rx*Math.cos(theta+segmentLength),ry*Math.sin(theta+segmentLength)];
   const n=[Math.cos(theta),Math.sin(theta)];
   const width=1.7+2.1*((i*11%23)/23);
   const opacity=Math.min(.47, a*(.075+.125*((i*7%29)/29)));
   const dark=i%7===0;
   ctx.save();
   ctx.globalAlpha=opacity;
   ctx.fillStyle=dark?'rgb(99,44,95)':'rgb(182,53,112)';
   ctx.shadowColor=dark?'rgba(104,47,100,.45)':'rgba(215,78,145,.38)';
   ctx.shadowBlur=3.3;
   // Tapered crescent-shaped ribbon, with no straight stroke segments.
   ctx.beginPath();
   ctx.moveTo(p0[0],p0[1]);
   ctx.quadraticCurveTo(p1[0]+n[0]*width*side,p1[1]+n[1]*width*side,p2[0],p2[1]);
   ctx.quadraticCurveTo(p1[0]-n[0]*width*.48*side,p1[1]-n[1]*width*.48*side,p0[0],p0[1]);
   ctx.closePath();
   ctx.fill();
   ctx.restore();
  }
  ctx.restore();
 }
 requestAnimationFrame(frame)}
 requestAnimationFrame(frame);
})();
