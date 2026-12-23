/* "How a system comes together." — the AVION stack on the aircraft itself.
   The section is pinned; scrolling steps through three chapters. For each
   one the aircraft (assets/drone.js) turns to the pose that shows the
   parts involved, and callouts are drawn from those parts to tags set
   around the aircraft. Static on narrow screens and for reduced motion. */
(function () {
  'use strict';
  const sec = document.getElementById('sys');
  if (!sec) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const notes = [...sec.querySelectorAll('[data-note]')];
  const scene = sec.querySelector('.sys__scene'), canvas = sec.querySelector('#droneCanvas'), leads = sec.querySelector('.sys__leads');
  const NS = 'http://www.w3.org/2000/svg';
  const el = (n, a, parent) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); parent.appendChild(e); return e; };

  // the parts each step points at: [title, detail]
  const TAGS = {
    cam: ['RealSense D455', 'Depth and colour'],
    pi:  ['Raspberry Pi 4', 'OpenCV, DroneKit, Python'],
    px:  ['Pixhawk 2.4.8', 'ArduPilot attitude loop'],
    gps: ['GPS and IMU', 'Position and attitude'],
    esc: ['Four ESCs and motors', 'PWM at 400 Hz'],
    srv: ['Payload hook', 'Servo release'],
    bat: ['4S LiPo battery', '14.8 V power rail'],
  };
  // where each label sits for that pose: the end of its rule nearest the aircraft, measured from
  // the centre of the scene in scene heights. Labels left of the centre grow left, the others right.
  const CHAPTERS = [
    { pi: [0.17, -0.33], cam: [0.21, 0.36] },
    { px: [-0.07, -0.35], gps: [0.22, -0.27], esc: [-0.31, -0.19], bat: [-0.26, 0.33] },
    { pi: [0.17, -0.33], srv: [-0.11, 0.37], px: [0.17, 0.37] },
  ];

  let active = -2; // not set yet; -1 means every step is open
  function setChapter(i) {
    if (i === active) return; active = i;
    notes.forEach((n, k) => n.classList.toggle('is-on', i < 0 || k === i));
    sec.dataset.chapter = i < 0 ? 'all' : String(i);
    if (window.SysDrone) window.SysDrone.setChapter(i);
  }

  // callouts: the label stands on a rule, and one straight leader runs from the rule to the part
  const made = {};
  function make(k) {
    const g = el('g', { class: 'sys__lead' }, leads);
    const L = made[k] = { g, path: el('path', { fill: 'none' }, g), dot: el('circle', { r: 5 }, g), t1: el('text', { class: 'sys__lt' }, g), t2: el('text', { class: 'sys__ls' }, g) };
    L.t1.textContent = TAGS[k][0]; L.t2.textContent = TAGS[k][1];
    return L;
  }
  function draw() {
    const dr = window.SysDrone; if (!dr || !leads) return;
    const slots = active >= 0 ? CHAPTERS[active] : {};
    const W = canvas.clientWidth, H = canvas.clientHeight;
    if (W !== draw.w || H !== draw.h) { draw.w = W; draw.h = H; leads.setAttribute('viewBox', `0 0 ${W} ${H}`); }
    for (const k in made) if (!slots[k]) made[k].g.classList.remove('is-on');
    for (const k in slots) {
      const p = dr.project(k); if (!p) continue;
      const L = made[k] || make(k), side = slots[k][0] < 0 ? -1 : 1;
      if (!L.w) L.w = Math.ceil(Math.max(L.t1.getComputedTextLength(), L.t2.getComputedTextLength()));
      let x = W / 2 + slots[k][0] * H; const y = H / 2 + slots[k][1] * H;
      x = side < 0 ? Math.max(L.w + 8, x) : Math.min(W - L.w - 8, x); // keep the whole label inside the scene
      const far = x + side * L.w, tx = Math.min(x, far);
      L.path.setAttribute('d', `M${far.toFixed(1)},${y.toFixed(1)} H${x.toFixed(1)} L${p.x.toFixed(1)},${p.y.toFixed(1)}`);
      L.dot.setAttribute('cx', p.x.toFixed(1)); L.dot.setAttribute('cy', p.y.toFixed(1));
      L.t1.setAttribute('x', tx); L.t1.setAttribute('y', y - 30);
      L.t2.setAttribute('x', tx); L.t2.setAttribute('y', y - 10);
      L.g.classList.add('is-on');
    }
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { for (const k in made) made[k].w = 0; });
  sec.addEventListener('drone:ready', () => { if (window.SysDrone) window.SysDrone.setChapter(active); });

  let running = false, visible = false;
  const loop = () => { if (!running) return; draw(); requestAnimationFrame(loop); };
  const update = () => { const on = visible && !document.hidden && !reduced; if (on && !running) { running = true; requestAnimationFrame(loop); } else if (!on) running = false; };
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; update(); }, { rootMargin: '200px 0px' }).observe(sec);
  document.addEventListener('visibilitychange', update);

  const pinned = () => getComputedStyle(sec.querySelector('.sys__stage')).position === 'sticky';
  const WIN = [[0.0, 0.36], [0.36, 0.68], [0.68, 1.01]];
  function onScroll() {
    if (reduced || !pinned()) { setChapter(-1); return; }
    const r = sec.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
    const i = WIN.findIndex(([a, b]) => p >= a && p < b), [a, b] = WIN[i];
    setChapter(i);
    sec.style.setProperty('--step', Math.min(1, (p - a) / (Math.min(1, b) - a)).toFixed(3)); // how far through this step
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();
  sec.classList.add('sys--ready');
})();
