(() => {
  'use strict';
  const canvas = document.querySelector('#binary-orbit');
  if (!canvas) return;
  const stage = canvas.closest('.hero-drawing');
  const ctx = canvas.getContext('2d', {alpha: true});
  if (!ctx) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let hover = false, focus = false, target = 0, closeness = 0;
  let theta = 0.34, last = performance.now();
  const ink = '#171512';
  const rose = '#ad5872';
  stage.addEventListener('pointerenter', (e) => {if (e.pointerType !== 'touch') hover = true;});
  stage.addEventListener('pointerleave', () => {hover = false;});
  stage.addEventListener('focusin', () => {focus = true;});
  stage.addEventListener('focusout', () => {focus = false;});
  stage.addEventListener('click', () => {if (matchMedia('(pointer: coarse)').matches) hover = !hover;});
  function frame(now) {
    const dt = Math.min((now-last)/1000, 0.05); last = now;
    const active = (hover || focus) && !reduced.matches;
    target = active ? 1 : 0;
    // The approach lasts several revolutions instead of finishing almost instantly.
    // Reset is faster but still smooth, so the idle binary feels responsive.
    const approachRate = active ? 0.36 : 0.95;
    closeness += (target-closeness) * (1-Math.exp(-dt * approachRate));
    if (!reduced.matches) {
      // Relaxed idle motion. Hover raises frequency smoothly while separation shrinks.
      const angularSpeed = 1.22 + 4.5 * closeness;
      theta += angularSpeed * dt;
    }
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const w = Math.max(1, Math.round(rect.width*dpr));
    const h = Math.max(1, Math.round(rect.height*dpr));
    if (canvas.width!==w || canvas.height!==h) {canvas.width=w;canvas.height=h;}
    ctx.clearRect(0, 0, w, h);
    const scale = Math.min(w/430, h/290); // consistent sphere size at all breakpoints
    const cx = w*.5, cy = h*.5;
    const separation = (118 - 58*closeness)*scale;
    const c=Math.cos(theta), s=Math.sin(theta);
    // Inclined projected orbit with barycentric radii; visible crossing swaps occlusion.
    const cosIncl=.76, sinIncl=Math.sqrt(1-cosIncl*cosIncl);
    const bh = {x:cx - .20*separation*c, y:cy - .20*separation*s*cosIncl,
      z:-.20*separation*s*sinIncl, r:30*scale, color:ink};
    const ns = {x:cx + .80*separation*c, y:cy + .80*separation*s*cosIncl,
      z:.80*separation*s*sinIncl, r:15.5*scale, color:rose};
    // Paint the farther body first, allowing real-looking front/back overlap.
    for (const body of [bh,ns].sort((a,b)=>a.z-b.z)) {
      ctx.beginPath();ctx.arc(body.x,body.y,body.r,0,Math.PI*2);
      ctx.fillStyle=body.color;ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
