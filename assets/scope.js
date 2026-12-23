/* The modulator on the home page: an educational demo, computed live.
   One screen is 1 ms (0.1 ms per division).
     message  m(t) = sin(2π·fm·t), fm = 2 kHz   (PSK: 8 kbit/s data)
     AM       s(t) = [1 + μ·m(t)]·cos(2π·fc·t)
     FM       s(t) = cos(2π·fc·t − β·cos(2π·fm·t)), so its frequency is fc + β·fm·m(t)
     BPSK     s(t) = b(t)·cos(2π·fc·t), b = ±1
   The lower screen is the spectrum of the same signal, from the closed forms:
   AM has a carrier and two sidebands of μ/2; FM has lines Jn(β) every fm;
   BPSK with random data has a sinc shape with nulls at fc ± bit rate.
   Bandwidth: AM 2fm, FM by Carson's rule 2(β+1)fm, BPSK null to null 2Rb.
   The picture holds still and is redrawn when a control changes. It moves only while Listen is on
   and it is on screen, and never when reduced motion is asked for. */
(function () {
  'use strict';
  const root = document.querySelector('[data-lab]');
  if (!root) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = root.querySelector('[data-scope]'), sp = root.querySelector('[data-spectrum]');
  const ctx = cv.getContext('2d'), stx = sp.getContext('2d');
  const FM = 2, RB = 8, FMAX = 48, BITS = [1, 0, 1, 1, 0, 0, 1, 0];
  const S = { mod: 'am', fc: 20, depth: 0.6 };
  const beta = () => S.depth * 5;
  const ORANGE = '#F05627', BLUE = '#9DB4DA';
  const bitAt = ms => BITS[((Math.floor(ms * RB) % 8) + 8) % 8];

  function besselJ(n, x) { // series; accurate for the small β used here
    let term = 1; for (let k = 1; k <= n; k++) term *= x / 2 / k;
    let sum = term; for (let k = 1; k < 30; k++) { term *= -(x * x / 4) / (k * (k + n)); sum += term; }
    return sum;
  }
  const signal = (ms, ph) => {
    const wc = 2 * Math.PI * S.fc * ms, wm = 2 * Math.PI * FM * ms + ph;
    if (S.mod === 'am') return (1 + S.depth * Math.sin(wm)) / (1 + S.depth) * Math.cos(wc);
    if (S.mod === 'fm') return Math.cos(wc - beta() * Math.cos(wm));
    return (bitAt(ms + ph) ? 1 : -1) * Math.cos(wc);
  };
  const message = (ms, ph) => S.mod === 'psk' ? (bitAt(ms + ph) ? 1 : -1) : Math.sin(2 * Math.PI * FM * ms + ph);

  let W = 0, H = 0, SW = 0, SH = 0, running = false, visible = false, src = null;
  function fit(c, x) { const r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); c.width = Math.round(r.width * d); c.height = Math.round(r.height * d); x.setTransform(d, 0, 0, d, 0, 0); return [r.width, r.height]; }
  let drift = 0, last = 0;
  function drawScope(now) {
    // with sound on, the picture drifts slowly, like a scope that is not quite triggered
    if (last) drift += now - last; last = running ? now : 0; now = drift;
    const ph = S.mod === 'psk' ? now / 1000 * 0.06 : now / 1000 * 0.7;
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.beginPath();
    for (let i = 1; i < 10; i++) { const x = Math.round(i * W / 10) + .5; ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    for (let j = 1; j < 8; j++) { const y = Math.round(j * H / 8) + .5; ctx.moveTo(0, y); ctx.lineTo(W, y); }
    ctx.stroke();
    const trace = (f, y0, a, col, w) => { ctx.beginPath(); for (let x = 0; x <= W; x += 0.75) { const y = y0 - a * f(x / W); x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); };
    trace(u => signal(u, ph), H * 0.38, H * 0.23, ORANGE, 1.6);
    trace(u => message(u, ph), H * 0.8, H * 0.095, BLUE, 1.8);
    ctx.font = '500 14px Barlow, system-ui, sans-serif';
    ctx.fillStyle = '#fff'; ctx.fillText(`${{ am: 'AM', fm: 'FM', psk: 'BPSK' }[S.mod]} signal`, 14, 24);
    ctx.fillText(S.mod === 'psk' ? 'Data 10110010' : 'Message, 2 kHz', 14, H - 12);
    ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillText('0.1 ms per division', W - 14, H - 12); ctx.textAlign = 'left';
  }
  function lines() {
    if (S.mod === 'am') return [[S.fc, 1], [S.fc - FM, S.depth / 2], [S.fc + FM, S.depth / 2]];
    const L = []; for (let n = -12; n <= 12; n++) { const a = Math.abs(besselJ(Math.abs(n), beta())); if (a > 0.01) L.push([S.fc + n * FM, a]); } return L;
  }
  const band = () => S.mod === 'am' ? 2 * FM : S.mod === 'fm' ? 2 * (beta() + 1) * FM : 2 * RB;
  function drawSpec() {
    const x = f => 14 + f / FMAX * (SW - 28), base = SH - 30, top = 44, h = base - top;
    stx.clearRect(0, 0, SW, SH);
    stx.font = '500 14px Barlow, system-ui, sans-serif';
    const b = band(), a = x(S.fc - b / 2), z = x(S.fc + b / 2);
    stx.fillStyle = 'rgba(240,86,39,.16)'; stx.fillRect(a, top - 8, z - a, base - top + 8);
    stx.strokeStyle = 'rgba(255,255,255,.35)'; stx.lineWidth = 1; stx.beginPath(); stx.moveTo(14, base + .5); stx.lineTo(SW - 14, base + .5); stx.stroke();
    stx.fillStyle = 'rgba(255,255,255,.7)'; stx.textAlign = 'center';
    for (let f = 0; f <= FMAX; f += SW < 480 ? 16 : 8) { stx.textAlign = f === 0 ? 'left' : f === FMAX ? 'right' : 'center'; stx.fillText(f === FMAX ? '48 kHz' : String(f), x(f), SH - 10); }
    stx.strokeStyle = ORANGE; stx.lineWidth = 2; stx.beginPath();
    if (S.mod === 'psk') for (let px = 14; px <= SW - 14; px += 1) { const u = ((px - 14) / (SW - 28) * FMAX - S.fc) / RB, v = u === 0 ? 1 : Math.abs(Math.sin(Math.PI * u) / (Math.PI * u)); px === 14 ? stx.moveTo(px, base - v * h) : stx.lineTo(px, base - v * h); }
    else lines().forEach(([f, v]) => { stx.moveTo(x(f), base); stx.lineTo(x(f), base - v * h); });
    stx.stroke();
    stx.textAlign = 'left'; stx.fillStyle = '#fff'; stx.fillText('Spectrum', 14, 24);
    stx.textAlign = 'right'; stx.fillStyle = 'rgba(255,255,255,.7)'; stx.fillText('shaded: bandwidth', SW - 14, 24); stx.textAlign = 'left';
  }
  const out = (k, v) => { root.querySelector(`[data-out="${k}"]`).textContent = v; };
  const SAY = {
    am: () => `The carrier’s height follows the message. The two side lines are the message itself, copied ${FM} kHz above and below the carrier.`,
    fm: () => `The carrier keeps its height and changes its frequency: tightest where the message peaks. A deeper swing spreads power into more side lines, so it needs more bandwidth.`,
    psk: () => `Each data bit sets the carrier’s phase: a 0 flips it by 180°. Faster data would push the first nulls further from the carrier.`,
  };
  function readout() {
    out('fc', `${S.fc.toFixed(1)} kHz`);
    out('idx', S.mod === 'am' ? `μ = ${S.depth.toFixed(2)}` : S.mod === 'fm' ? `β = ${beta().toFixed(2)}` : '8 kbit/s');
    out('bw', `${band().toFixed(1)} kHz`);
    root.querySelector('[data-k="idx"]').textContent = S.mod === 'psk' ? 'Data rate' : 'Modulation index';
    root.querySelector('[data-k="bw"]').textContent = S.mod === 'fm' ? 'Bandwidth (Carson’s rule)' : S.mod === 'psk' ? 'Bandwidth (null to null)' : 'Bandwidth';
    root.querySelector('[data-say]').textContent = SAY[S.mod]();
  }
  const loop = now => { if (!running) return; drawScope(now); requestAnimationFrame(loop); };
  const paint = () => { drawSpec(); readout(); if (!running) drawScope(performance.now()); };
  const update = () => { const on = !!src && visible && !document.hidden && !reduced; if (on && !running) { running = true; requestAnimationFrame(loop); } else if (!on) { running = false; last = 0; } };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; update(); }).observe(cv);
  document.addEventListener('visibilitychange', () => { if (document.hidden) listen(false); });
  new ResizeObserver(() => { [W, H] = fit(cv, ctx); [SW, SH] = fit(sp, stx); paint(); }).observe(cv);

  // Listen: the same three equations, two seconds long, with every frequency scaled down
  // into the audible range (carrier 300 to 900 Hz, message 55 Hz, data 10 bit/s)
  let ac = null, gain = null, timer = 0;
  const btn = root.querySelector('[data-listen]');
  function sound() {
    const sr = ac.sampleRate, N = sr * 2, buf = ac.createBuffer(1, N, sr), d = buf.getChannelData(0);
    const fc = Math.round(300 + (S.fc - 14) / 18 * 600), fm = 55;
    for (let i = 0; i < N; i++) {
      const t = i / sr, w = 2 * Math.PI * fc * t, m = 2 * Math.PI * fm * t;
      const v = S.mod === 'am' ? (1 + S.depth * Math.sin(m)) / (1 + S.depth) * Math.cos(w) : S.mod === 'fm' ? Math.cos(w - beta() * Math.cos(m)) : (BITS[Math.floor(t * 10) % 8] ? 1 : -1) * Math.cos(w);
      d[i] = v * Math.min(1, i / 400, (N - i) / 400);
    }
    if (src) { src.stop(); src.disconnect(); }
    src = ac.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(gain); src.start();
  }
  function listen(on) {
    if (!on && !src) return;
    btn.setAttribute('aria-pressed', String(on)); btn.textContent = on ? 'Stop sound' : 'Listen';
    if (on) {
      if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); gain = ac.createGain(); gain.gain.value = 0.1; gain.connect(ac.destination); }
      if (ac.state === 'suspended') ac.resume();
      sound();
    } else { src.stop(); src.disconnect(); src = null; }
    update();
  }
  btn.addEventListener('click', () => listen(!src));
  const changed = () => { paint(); if (src) { clearTimeout(timer); timer = setTimeout(() => src && sound(), 160); } };
  root.querySelectorAll('[data-mod]').forEach(b => b.addEventListener('click', () => {
    S.mod = b.dataset.mod;
    root.querySelectorAll('[data-mod]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    root.querySelector('[data-ctl="depth"]').disabled = S.mod === 'psk';
    changed();
  }));
  root.querySelectorAll('[data-ctl]').forEach(i => i.addEventListener('input', () => { S[i.dataset.ctl] = +i.value; changed(); }));
  root.querySelectorAll('[data-ctl]').forEach(i => { S[i.dataset.ctl] = +i.value; });
  window.__lab = { signal, message, besselJ, band, S };
})();
