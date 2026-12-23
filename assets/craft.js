/* The hero drawing: AVION in plan, traced from the team's CAD model.
   It is layered by height (frame, propellers, body shell), so tilting it toward
   the cursor shows real depth. Moving the cursor or scrolling spins the
   propellers, and a soft lens under the cursor shows the model in colour.
   Only transforms change, and the loop stops as soon as everything has settled. */
(function () {
  'use strict';
  const box = document.getElementById('craft'); if (!box) return;
  const hero = box.closest('.hero'), tilt = box.querySelector('.craft__in'), frame = box.querySelector('.craft__f');
  const lens = box.querySelector('.craft__lens'), full = lens.firstElementChild;
  const arms = [...box.querySelectorAll('.craft__p')], props = arms.map(a => a.firstElementChild), shell = box.querySelector('.craft__s');
  // how far each layer stands above the frame, in px: what is higher shifts further as the drawing tilts
  const UP = { arm: 34, shell: 90 };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  const c = { rx: 0, ry: 0, x: 0, y: 0 }, t = { rx: 0, ry: 0, x: 0, y: 0 };
  let spin = 0, vel = 0, raf = 0, last = 0, visible = true, lensOn = false, size = 0;
  const measure = () => { size = box.offsetWidth; };

  function frameStep(now) {
    raf = 0;
    const k = Math.min(3, last ? (now - last) / 16.67 : 1); last = now;
    const e = 1 - Math.pow(0.91, k), l = 1 - Math.pow(0.8, k);
    c.rx += (t.rx - c.rx) * e; c.ry += (t.ry - c.ry) * e;
    c.x += (t.x - c.x) * l; c.y += (t.y - c.y) * l;
    vel *= Math.pow(0.972, k); spin = (spin + vel * k) % 360;
    tilt.style.transform = `rotateX(${c.rx.toFixed(2)}deg) rotateY(${c.ry.toFixed(2)}deg)`;
    const sx = Math.sin(c.ry / 57.3), sy = -Math.sin(c.rx / 57.3);
    const lift = h => `translate(${(sx * h).toFixed(1)}px,${(sy * h).toFixed(1)}px)`;
    shell.style.transform = lift(UP.shell); const a = lift(UP.arm); for (const el of arms) el.style.transform = a;
    for (let i = 0; i < props.length; i++) props[i].style.transform = `rotate(${(i === 0 || i === 3 ? spin : -spin).toFixed(2)}deg)`;
    if (lensOn) {
      const r = lens.offsetWidth / 2, x = c.x - r, y = c.y - r;
      lens.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      full.style.transform = `translate3d(${(-x).toFixed(1)}px,${(-y).toFixed(1)}px,0)`;
    }
    const moving = vel > 0.02 || Math.abs(t.rx - c.rx) + Math.abs(t.ry - c.ry) > 0.02 || Math.abs(t.x - c.x) + Math.abs(t.y - c.y) > 0.3;
    if (moving && visible) raf = requestAnimationFrame(frameStep); else last = 0;
  }
  const kick = () => { if (!raf && visible) raf = requestAnimationFrame(frameStep); };

  // fade in once the drawing has arrived and the loading screen has lifted
  const show = () => Site.afterIntro(() => { box.classList.add('is-ready'); if (!reduced) { vel = 9; kick(); } });
  frame.decode ? frame.decode().then(show, show) : show();
  if (reduced) return;

  measure(); addEventListener('resize', measure);
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) kick(); }).observe(hero);
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const d = Math.abs(scrollY - lastY); lastY = scrollY;
    if (!visible) return;
    box.style.translate = `-50% ${(scrollY * 0.22).toFixed(1)}px`;
    vel = Math.min(14, vel + d * 0.035); kick();
  }, { passive: true });

  if (!fine) return;
  let px = 0, py = 0, seen = false;
  hero.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const nx = e.clientX / innerWidth * 2 - 1, ny = e.clientY / innerHeight * 2 - 1;
    t.ry = nx * 11; t.rx = -ny * 9;
    // cursor position inside the drawing, whose centre stays put as it tilts
    const b = box.getBoundingClientRect();
    t.x = e.clientX - b.left; t.y = e.clientY - b.top;
    if (!seen) { seen = true; full.src = full.dataset.src; }
    else vel = Math.min(14, vel + Math.hypot(e.clientX - px, e.clientY - py) * 0.012);
    if (!lensOn) { lensOn = true; full.style.width = full.style.height = size + 'px'; c.x = t.x; c.y = t.y; lens.classList.add('is-on'); }
    px = e.clientX; py = e.clientY; kick();
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { t.rx = t.ry = 0; lens.classList.remove('is-on'); lensOn = false; kick(); });
  addEventListener('resize', () => { full.style.width = full.style.height = size + 'px'; });
})();
