/* One recorded AVION approach, replayed from its flight log.
   Data: assets/data/avion-approach.json (log of 8 October 2026). Every value on the
   screen is a sample from that log; nothing is interpolated or simulated. */
(function () {
  'use strict';
  const root = document.querySelector('[data-flight]');
  if (!root) return;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (n, a, p, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; p.appendChild(e); return e; };
  const $ = s => root.querySelector(s);
  const svg = $('[data-chart]'), dots = $('[data-stops]'), slider = $('[data-scrub]'), play = $('[data-play]');
  const O = '#F05627', B = '#9DB4DA', G = 'rgba(255,255,255,.16)';
  let D = null, i = 0, raf = 0, m = {};

  function chart() {
    const W = Math.max(300, svg.parentElement.clientWidth), small = W < 640;
    const L = small ? 34 : 52, R = small ? 10 : 24, T1 = 26, H1 = small ? 190 : 280, gap = 58, H2 = small ? 70 : 92, H = T1 + H1 + gap + H2 + 34;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.textContent = '';
    const S = D.samples, tm = 12, x = t => L + t / tm * (W - L - R), y = r => T1 + H1 - r / 8 * H1, y2top = T1 + H1 + gap, y2 = s => y2top + H2 - s / 0.8 * H2;
    // range
    [0, 2, 4, 6, 8].forEach(r => { el('line', { x1: L, x2: W - R, y1: y(r), y2: y(r), stroke: G }, svg); el('text', { x: L - 8, y: y(r) + 4, 'text-anchor': 'end', class: 'num' }, svg, r); });
    el('text', { x: 0, y: 14, class: 'hi' }, svg, 'Range to the target, metres');
    el('line', { x1: L, x2: W - R, y1: y(1.5), y2: y(1.5), stroke: '#fff', 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, svg);
    el('text', { x: L + 8, y: y(1.5) - 8, class: 'hi' }, svg, 'Told to stop at 1.5 m');
    const step = (f, col) => el('path', { d: S.map((s, k) => `${k ? 'L' : 'M'}${x(s[0]).toFixed(1)},${f(s).toFixed(1)}`).join(''), fill: 'none', stroke: col, 'stroke-width': 2, 'stroke-linejoin': 'round' }, svg);
    step(s => y(s[1]), O);
    // speed
    [0, 0.4, 0.8].forEach(s => { el('line', { x1: L, x2: W - R, y1: y2(s), y2: y2(s), stroke: G }, svg); el('text', { x: L - 8, y: y2(s) + 4, 'text-anchor': 'end', class: 'num' }, svg, s); });
    el('text', { x: 0, y: y2top - 14, class: 'hi' }, svg, 'Commanded forward speed, metres per second');
    step(s => y2(s[2]), B);
    for (let t = 0; t <= tm; t += small ? 4 : 2) el('text', { x: x(t), y: H - 8, 'text-anchor': t === tm ? 'end' : 'middle', class: 'num' }, svg, t === tm ? '12 s' : t);
    m = { x, y, y2, L, R, W, tm };
    m.line = el('line', { y1: T1, y2: y2top + H2, stroke: 'rgba(255,255,255,.6)' }, svg);
    m.a = el('circle', { r: 6, fill: O, stroke: '#111214', 'stroke-width': 2 }, svg);
    m.b = el('circle', { r: 6, fill: B, stroke: '#111214', 'stroke-width': 2 }, svg);
    show(i);
  }
  function stops() {
    const W = Math.max(280, dots.parentElement.clientWidth), H = 132, L = 14, R = 14, lo = 1.40, hi = 1.55;
    const x = v => L + (v - lo) / (hi - lo) * (W - L - R), base = 92;
    dots.setAttribute('viewBox', `0 0 ${W} ${H}`); dots.textContent = '';
    el('line', { x1: L, x2: W - R, y1: base + .5, y2: base + .5, stroke: 'rgba(255,255,255,.4)' }, dots);
    for (let v = 140; v <= 155; v += 5) el('text', { x: x(v / 100), y: H - 16, 'text-anchor': v === 140 ? 'start' : v === 155 ? 'end' : 'middle', class: 'num' }, dots, (v / 100).toFixed(2) + (v === 155 ? ' m' : ''));
    el('line', { x1: x(1.5), x2: x(1.5), y1: 8, y2: base, stroke: '#fff', 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, dots);
    el('text', { x: x(1.5) + 10, y: 20, class: 'hi' }, dots, 'Set point');
    const n = {}; D.stops.forEach(([d, v]) => { const k = v.toFixed(2); n[k] = (n[k] || 0) + 1; const c = el('circle', { cx: x(v), cy: base + 5 - n[k] * 15, r: 6, fill: O }, dots); el('title', {}, c, `${v.toFixed(2)} m, ${d}`); });
  }
  function show(k) {
    i = Math.max(0, Math.min(D.samples.length - 1, k));
    const s = D.samples[i], X = m.x(s[0]);
    m.line.setAttribute('x1', X); m.line.setAttribute('x2', X);
    m.a.setAttribute('cx', X); m.a.setAttribute('cy', m.y(s[1])); m.b.setAttribute('cx', X); m.b.setAttribute('cy', m.y2(s[2]));
    $('[data-o="t"]').textContent = s[0].toFixed(1) + ' s'; $('[data-o="r"]').textContent = s[1].toFixed(2) + ' m'; $('[data-o="v"]').textContent = s[2].toFixed(2) + ' m/s';
    slider.value = i; slider.setAttribute('aria-valuetext', `${s[0].toFixed(1)} seconds, ${s[1].toFixed(2)} metres from the target, ${s[2].toFixed(2)} metres per second`);
  }
  const near = t => { let b = 0; D.samples.forEach((s, k) => { if (Math.abs(s[0] - t) < Math.abs(D.samples[b][0] - t)) b = k; }); return b; };
  function stop() { cancelAnimationFrame(raf); raf = 0; play.textContent = i >= D.samples.length - 1 ? 'Replay' : 'Play'; }
  function start() {
    if (i >= D.samples.length - 1) show(0);
    const t0 = performance.now() - D.samples[i][0] * 1000;
    play.textContent = 'Pause';
    const tick = now => { const t = (now - t0) / 1000; let k = i; while (k < D.samples.length - 1 && D.samples[k + 1][0] <= t) k++; show(k); if (k >= D.samples.length - 1) return stop(); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
  }
  play.addEventListener('click', () => raf ? stop() : start());
  slider.addEventListener('input', () => { const k = +slider.value; if (raf) stop(); show(k); stop(); });
  svg.addEventListener('pointermove', e => {
    if (!D || raf || e.pointerType === 'touch') return;
    const r = svg.getBoundingClientRect(), t = ((e.clientX - r.left) * m.W / r.width - m.L) / (m.W - m.L - m.R) * m.tm; show(near(t)); stop();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && raf) stop(); });

  fetch('./assets/data/avion-approach.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => {
    D = d; slider.max = d.samples.length - 1; i = d.samples.length - 1;
    new ResizeObserver(() => { chart(); stops(); }).observe(svg.parentElement);
    chart(); stops(); stop();
    const rows = []; for (let s = 0; s <= 11; s++) { const q = d.samples[near(s)]; rows.push(q); } rows.push(d.samples[d.samples.length - 1]);
    $('[data-table]').innerHTML = '<tr><th scope="col">Time</th><th scope="col">Range</th><th scope="col">Commanded speed</th></tr>' + rows.map(s => `<tr><td>${s[0].toFixed(1)} s</td><td>${s[1].toFixed(2)} m</td><td>${s[2].toFixed(2)} m/s</td></tr>`).join('');
  }).catch(e => { console.warn('[flight]', e); root.hidden = true; });
})();
