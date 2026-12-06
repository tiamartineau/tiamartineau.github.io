/* Pink black-hole disk for Tia Martineau's homepage.
   Automatically enhances the existing .hero-drawing image.
   No libraries, no HTML layout changes. */
(() => {
  'use strict';
  const wrapper = document.querySelector('.hero-drawing');
  const img = wrapper?.querySelector('img');
  if (!wrapper || !img || wrapper.querySelector('.bh-disk-canvas')) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'bh-disk-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block;';
  wrapper.style.position = 'relative';
  wrapper.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Geometry in the original 470 × 280 image coordinates.
  // These are the parameters of the disk-material version you liked.
  const C = {
    x: 178, y: 151, tilt: -0.35, axisRatio: 0.37,
    inner: 34, outer: 143, count: 100, omega: -0.50,
    maxMouseBoost: 3.8,       // Maximum speed multiplier near black hole
    mouseInfluenceRadius: 175 // Distance from hole center in image pixels
  };
  const TAU = Math.PI * 2;
  const ct = Math.cos(C.tilt), st = Math.sin(C.tilt);
  const rand = (i,k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453123; return v - Math.floor(v); };
  const particles = Array.from({length:C.count}, (_,i) => {
    const u = rand(i+1,1);
    return {
      r: Math.sqrt(C.inner**2 + u * (C.outer**2 - C.inner**2)),
      theta: TAU * rand(i+1,2),
      size: 1.1 + 1.9*rand(i+1,3),
      alpha: 0.44 + 0.45*rand(i+1,4)
    };
  });

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let w = 470, h = 280, scale = 1, mask = null, last = 0;
  let targetBoost = 1, boost = 1, near = false, visible = true;

  function setup() {
    if (!img.naturalWidth) return;
    const rect = img.getBoundingClientRect();
    w = rect.width; h = rect.height;
    if (!w || !h) return;
    scale = w / 470;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w*dpr);
    canvas.height = Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    try {
      const off = document.createElement('canvas');
      off.width=470;off.height=280;
      const o = off.getContext('2d', {willReadFrequently:true});
      o.drawImage(img,0,0,470,280);
      mask=o.getImageData(0,0,470,280).data;
    } catch (_) { mask=null; }
  }

  function blackAt(x,y) {
    if (!mask) return false;
    const ix=Math.round(x), iy=Math.round(y);
    if(ix<0||iy<0||ix>=470||iy>=280) return false;
    const j=(iy*470+ix)*4;
    return mask[j]<65 && mask[j+1]<65 && mask[j+2]<65 && mask[j+3]>150;
  }

  function pos(p,theta) {
    const x=p.r*Math.cos(theta), y=p.r*C.axisRatio*Math.sin(theta);
    return {x:C.x+x*ct-y*st, y:C.y+x*st+y*ct};
  }

  function paint() {
    ctx.clearRect(0,0,w,h);
    if(!w||!h) return;
    for (const p of particles) {
      const q=pos(p,p.theta);
      if (blackAt(q.x,q.y)) continue;
      const alpha=p.alpha*(near?0.97:0.73);
      const prev=pos(p,p.theta+0.035*Math.pow(75/p.r,1.5));
      if(!blackAt(prev.x,prev.y)) {
        ctx.beginPath();ctx.moveTo(prev.x*scale,prev.y*scale);
        ctx.lineTo(q.x*scale,q.y*scale);
        ctx.strokeStyle=`rgba(173,88,114,${alpha*0.40})`;
        ctx.lineWidth=p.size*0.75*scale;
        ctx.lineCap='round';ctx.stroke();
      }
      ctx.beginPath();ctx.arc(q.x*scale,q.y*scale,Math.max(0.75,p.size*scale),0,TAU);
      ctx.fillStyle=`rgba(173,88,114,${alpha})`;
      ctx.fill();
    }
  }

  // Cursor distance to actual painted hole. Far away = baseline speed.
  function pointerMove(e) {
    const r=img.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width*470;
    const y=(e.clientY-r.top)/r.height*280;
    const d=Math.hypot(x-C.x,y-C.y);
    const t=Math.max(0,Math.min(1,1-d/C.mouseInfluenceRadius));
    const smooth=t*t*(3-2*t);
    targetBoost=1+(C.maxMouseBoost-1)*smooth;
    near = t>0.05;
  }
  wrapper.addEventListener('pointermove',pointerMove,{passive:true});
  wrapper.addEventListener('pointerleave',()=>{targetBoost=1;near=false;});
  // Avoid burning CPU when this portion of the page is not visible.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;},{threshold:0}).observe(wrapper);
  }
  function frame(now) {
    const dt=Math.min((now-last||16.7)/1000,0.05);last=now;
    if(visible) {
      if(!reduced.matches) {
        boost += (targetBoost-boost)*Math.min(1,dt*5);
        for(const p of particles) {
          p.theta=(p.theta+C.omega*dt*Math.pow(85/p.r,1.5)*boost)%TAU;
        }
      }
      paint();
    }
    requestAnimationFrame(frame);
  }
  if(img.complete && img.naturalWidth) setup();
  else img.addEventListener('load',setup,{once:true});
  window.addEventListener('resize',setup,{passive:true});
  requestAnimationFrame(frame);
})();
