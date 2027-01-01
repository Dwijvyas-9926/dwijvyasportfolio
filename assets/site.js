/* ─────────────────────────────────────────────────────────────
   Dwij Vyas — shared site script
   Loads content (same precedence the /admin editor expects),
   renders the shared header and contact block, and provides
   helpers each page uses: Site.ready(fn), Site.esc, Site.cards …
   ───────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const page = document.body.dataset.page || 'home';

  // ── content: 1. unpublished /admin draft (only in a tab the editor opened), 2. cloud row, 3. content.json ──
  const DRAFT_KEY = 'dwij.portfolio.content.v1';
  const valid = c => c && typeof c === 'object' && c.profile && Array.isArray(c.projects);
  // the editor opens the site with ?draft=1; that tab keeps showing the draft from page to page, every other visit is live
  const DRAFT_TAB = 'dwij.portfolio.draftview';
  const draftView = (() => {
    const u = new URL(location.href); const asked = u.searchParams.has('draft');
    try {
      if (asked) { sessionStorage.setItem(DRAFT_TAB, '1'); u.searchParams.delete('draft'); u.searchParams.delete('v'); history.replaceState(null, '', u); }
      return sessionStorage.getItem(DRAFT_TAB) === '1';
    } catch (e) { return asked; }
  })();
  async function loadContent() {
    try {
      const raw = draftView && localStorage.getItem(DRAFT_KEY);
      if (raw) { const c = JSON.parse(raw); if (valid(c)) return { c, draft: true }; }
    } catch (e) {}
    const cloud = window.PORTFOLIO_CLOUD || {};
    if (cloud.url && cloud.key) {
      try {
        const ac = new AbortController(); const to = setTimeout(() => ac.abort(), 3500);
        const base = String(cloud.url).replace(/\/+$/, '');
        const r = await fetch(`${base}/rest/v1/${cloud.table || 'portfolio_content'}?id=eq.${cloud.row || 1}&select=content`,
          { headers: { apikey: cloud.key, Authorization: `Bearer ${cloud.key}` }, signal: ac.signal, cache: 'no-store' });
        clearTimeout(to);
        if (r.ok) { const j = await r.json(); if (j && j[0] && valid(j[0].content)) return { c: j[0].content }; }
      } catch (e) {}
    }
    const early = window.__content && await window.__content;
    if (valid(early)) return { c: early };
    const r = await fetch('./content.json');
    return { c: await r.json() };
  }

  // ── helpers ──────────────────────────────────────────────────────────
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const rich = s => esc(s).replace(/&lt;(\/?)strong&gt;/g, '<$1strong>');
  const bind = (k, html, root = document) => { const el = $(`[data-bind="${k}"]`, root); if (el) el.innerHTML = html; return el; };
  const splitKind = s => String(s || '').split(/\s*[·|•]\s*|\s+:\s+/).map(x => x.trim()).filter(Boolean);
  const linkLabel = href => !href ? '' : /github\.com/i.test(href) ? 'Source on GitHub' : /drive\.google\.com/i.test(href) ? 'Project files' : 'Open live project';
  const ext = href => /^https?:/i.test(href) ? ' target="_blank" rel="noopener"' : '';
  const safeHref = h => /^(https?:|mailto:|tel:|\.?\/|#)/i.test(String(h || '')) ? String(h) : '#';
  // small version of a project image for lists and previews; falls back to the original if there is none
  const thumb = src => { const m = /^(\.\/assets\/img\/)([^/]+\.webp)$/.exec(String(src || '')); return m ? `${m[1]}thumb/${m[2]}` : src; };
  const tImg = (src, alt = '') => `<img src="${esc(thumb(src))}" data-full="${esc(src)}" onerror="this.onerror=null;this.src=this.dataset.full" alt="${esc(alt)}" loading="lazy" decoding="async">`;
  const projectUrl = id => `./project.html?p=${encodeURIComponent(id)}`;
  const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>';

  // disciplines used for the Work filters, matched from each project's "kind"
  const DISCIPLINES = [
    ['Robotics', /robot|uav|drone|pixhawk|autonom/i],
    ['Embedded', /embedded|firmware|esp32|arduino|pcb/i],
    ['Digital logic', /digital|cpu|logic|fpga|verilog/i],
    ['Software & AI', /\bai\b|software|vision|decision|data|machine/i],
  ];
  const disciplinesOf = p => DISCIPLINES.filter(([, re]) => re.test(`${p.kind} ${p.sub}`)).map(([n]) => n);

  let C = null;
  const resultFor = x => {
    const t = String(x.title || '').toLowerCase();
    const m = (C.milestones || []).find(m => m.emphasis && t &&
      ((m.note || '').toLowerCase().includes(t) || (m.title || '').toLowerCase().includes(t) || (x.link && m.link === x.link)));
    return m ? `${m.emphasis}, ${m.title}` : '';
  };
  const milestoneFor = x => {
    const t = String(x.title || '').toLowerCase();
    return (C.milestones || []).find(m => t &&
      ((m.note || '').toLowerCase().includes(t) || (m.title || '').toLowerCase().includes(t) || (x.link && m.link === x.link)));
  };
  const yearFor = x => { if (x.year) return String(x.year).trim(); const m = milestoneFor(x); return m && m.when ? String(m.when).trim() : ''; };
  const projects = () => (C.projects || []).filter(x => x && x.title && x.id);

  // project card, used on Home and Work
  function card(x, { wide = false, n = 0 } = {}) {
    const im = (x.images || [])[0];
    const cat = splitKind(x.kind)[0] || '';
    const res = resultFor(x);
    const ds = disciplinesOf(x).join('|');
    return `
    <a class="pcard${wide ? ' pcard--wide' : ''} fade" href="${projectUrl(x.id)}" data-d="${esc(ds)}">
      <div class="pcard__img">${n ? `<span class="pcard__n">${String(n).padStart(2, '0')}</span>` : ''}${im ? tImg(im.src, im.caption || x.title) : ''}
        <span class="pcard__go">${ARROW}</span></div>
      <div class="pcard__body">
        ${wide ? `<span class="pcard__cat">${esc(cat)}</span>` : ''}
        <h3 class="pcard__t">${esc(x.title)}</h3>
        ${!wide && cat ? `<span class="pcard__cat">${esc(cat)}</span>` : ''}
        <p class="pcard__s">${esc(x.sub)}</p>
        ${wide && x.desc ? `<p class="pcard__d">${esc(x.desc)}</p>` : ''}
        ${res ? `<p class="pcard__res">${esc(res)}</p>` : ''}
      </div>
    </a>`;
  }

  // editorial index row (home + work list view)
  function row(x, n) {
    const im = (x.images || [])[0];
    const cat = splitKind(x.kind).slice(0, 2).join(' · ');
    const res = resultFor(x), yr = yearFor(x);
    return `
    <li class="row fade" data-d="${esc(disciplinesOf(x).join('|'))}">
      <a class="row__a" href="${projectUrl(x.id)}" data-cursor="View" data-peek="${im ? esc(thumb(im.src)) : ''}" data-peek-full="${im ? esc(im.src) : ''}">
        <span class="row__n mono">${String(n).padStart(2, '0')}</span>
        <span class="row__t"><span class="row__title">${esc(x.title)}</span><span class="row__s">${esc(x.sub)}</span></span>
        <span class="row__m mono">${esc(cat)}</span>
        <span class="row__y mono">${esc(yr || '')}</span>
        <span class="row__r">${res ? `<span class="mono">${esc(res)}</span>` : ''}<i>${ARROW}</i></span>
        ${im ? `<span class="row__thumb">${tImg(im.src)}</span>` : ''}
      </a>
    </li>`;
  }
  // selected work on the home page: picture, how far it has got, name, one line. `lead` is the large first one.
  const statusTag = x => x.status ? `<span class="st${/\bnot\b|design|plan|concept|progress/i.test(x.status) ? ' st--open' : ''}">${esc(x.status)}</span>` : '';
  const wImg = (src, alt, sizes, attrs) => `<img src="${esc(src)}"${thumb(src) !== src ? ` srcset="${esc(thumb(src))} 720w, ${esc(src)} 1280w" sizes="${sizes}" onerror="this.onerror=null;this.removeAttribute('srcset')"` : ''} alt="${esc(alt)}" ${attrs}>`;
  function pick(x, { lead = false } = {}) {
    const im = (x.images || [])[0], res = resultFor(x), yr = yearFor(x);
    const img = !im ? '' : lead ? wImg(im.src, im.caption || x.title, '(max-width:820px) 92vw, 60vw', 'loading="lazy" decoding="async"') : tImg(im.src, im.caption || x.title);
    return `
    <a class="pj${lead ? ' pj--lead' : ''}" href="${projectUrl(x.id)}" data-cursor="View">
      <div class="pj__img">${img}</div>
      <div class="pj__b">
        <p class="facts">${statusTag(x)}${yr ? `<span>${esc(yr)}</span>` : ''}</p>
        <h3 class="pj__t">${esc(x.title)}</h3>
        <p class="pj__s">${esc(x.sub)}</p>
        ${lead && x.desc ? `<p class="pj__d">${esc(x.desc)}</p>` : ''}
        <p class="pj__k">${esc(res || splitKind(x.kind).join(', '))}</p>
      </div>
    </a>`;
  }

  // ── shared chrome: header + contact block ───────────────────────────
  function header() {
    const here = { work: 'work', project: 'work', about: 'about' }[page] || '';
    return `
    <header class="hdr" id="hdr">
      <div class="pillnav">
        <a class="pillnav__me" href="./" aria-label="Dwij Vyas, home">
          <img src="./assets/avatar.webp" alt="" width="34" height="34"><span data-bind="mark">Dwij Vyas</span>
        </a>
        <nav class="nav" id="nav" aria-label="Main">
          <a href="./"${page === 'home' ? ' aria-current="page"' : ''}>Home</a>
          <a href="./work.html"${here === 'work' ? ' aria-current="page"' : ''}>Work</a>
          <a href="./about.html"${here === 'about' ? ' aria-current="page"' : ''}>About</a>
          <a href="#contact">Contact</a>
        </nav>
        <span class="status" data-bind="status">Open to internships</span>
        <a class="btn btn--primary btn--sm" href="./resume.html"${page === 'resume' ? ' aria-current="page"' : ''}>Résumé</a>
        <button class="menu-btn" id="menuBtn" aria-expanded="false" aria-controls="nav">Menu</button>
      </div>
    </header>`;
  }
  function contactBlock() {
    return `
    <section class="contact" id="contact" aria-labelledby="contact-h">
      <img class="vbg contact__v" src="./assets/video/assembly.jpg" alt="" loading="lazy" decoding="async" aria-hidden="true">
      <div class="wrap">
        <div class="contact__grid">
          <div class="contact__head">
            <h2 class="contact__h rv" id="contact-h"><span class="line"><span>Let’s build</span></span><span class="line"><span>something real.</span></span></h2>
            <p class="contact__intro" data-bind="contactIntro"></p>
          </div>
          <form class="note" id="note" novalidate aria-labelledby="note-h">
            <div class="note__body">
              <h3 class="note__h" id="note-h">Send me a message</h3>
              <div class="note__row"><span class="note__k">To</span><span class="note__to" data-bind="noteTo"></span></div>
              <div class="note__row"><label class="note__k" for="n-name">Name</label><div><input id="n-name" name="name" type="text" autocomplete="name" maxlength="100" required aria-describedby="n-name-e"><p class="note__e" id="n-name-e"></p></div></div>
              <div class="note__row"><label class="note__k" for="n-email">Email</label><div><input id="n-email" name="email" type="email" autocomplete="email" inputmode="email" maxlength="200" required aria-describedby="n-email-e"><p class="note__e" id="n-email-e"></p></div></div>
              <fieldset class="note__row note__row--about"><legend class="note__k">About</legend><div class="note__opts">
                <label><input type="radio" name="about" value="Internship" checked><span>Internship</span></label><label><input type="radio" name="about" value="Project"><span>Project</span></label><label><input type="radio" name="about" value="Something else"><span>Something else</span></label>
              </div></fieldset>
              <div class="note__row note__row--msg"><label class="note__k" for="n-msg">Message</label><div><textarea id="n-msg" name="message" rows="5" maxlength="3000" required aria-describedby="n-msg-e" data-lenis-prevent></textarea><p class="note__e" id="n-msg-e"></p></div></div>
              <input class="note__hp" name="leave_empty" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">
              <div class="note__wire" aria-hidden="true"><svg viewBox="0 0 512 20" preserveAspectRatio="none"><path d="M0,16H512"/></svg><span class="mono"></span></div>
              <div class="note__end">
                <button class="btn btn--accent" type="submit">Send message</button>
                <p class="note__by">Goes straight to my inbox.</p>
              </div>
              <div class="note__fail" role="alert"></div>
            </div>
            <div class="note__done" role="status" tabindex="-1" hidden></div>
          </form>
          <div class="contact__side">
            <div class="clinks" data-bind="clinks"></div>
            <a class="btn btn--ghost" href="./resume.html">See my résumé</a>
          </div>
        </div>
        <footer class="foot">
          <span data-bind="copyright">© Dwij Vyas. All rights reserved.</span>
          <span><span data-bind="place"></span> · <span data-clock></span></span>
          <nav aria-label="Footer"><a href="./">Home</a><a href="./work.html">Work</a><a href="./about.html">About</a><a href="./resume.html">Résumé</a></nav>
          <span class="foot__tools"><button type="button" data-sound aria-pressed="true">Sound on</button><button type="button" data-keys aria-controls="keys">Keys ?</button><span class="mono">v3 — Nov 2026</span></span>
        </footer>
      </div>
      <p class="wordmark" aria-hidden="true" data-bind="wordmark">Dwij Vyas<span>.</span></p>
    </section>
    <div class="keys" id="keys" role="dialog" aria-label="Keyboard shortcuts" hidden>
      <p class="keys__h">Keyboard</p>
      <dl><div><dt><kbd>H</kbd></dt><dd>Home</dd></div><div><dt><kbd>W</kbd></dt><dd>Work</dd></div><div><dt><kbd>A</kbd></dt><dd>About</dd></div><div><dt><kbd>C</kbd></dt><dd>Contact</dd></div><div><dt><kbd>R</kbd></dt><dd>Résumé</dd></div><div><dt><kbd>?</kbd></dt><dd>This list</dd></div></dl>
    </div>`;
  }
  function lightbox() {
    return `
    <div class="lb" id="lb" role="dialog" aria-modal="true" aria-label="Image viewer" hidden>
      <button class="lb__x" data-lb="close">Close</button>
      <button class="lb__nav lb__prev" data-lb="prev" aria-label="Previous image"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
      <img id="lbImg" alt="">
      <p id="lbCap"></p>
      <button class="lb__nav lb__next" data-lb="next" aria-label="Next image"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
    </div>`;
  }
  const INTRO_KEY = 'dwij.intro.v1';
  let showIntro = false;
  try { showIntro = !reduced && !sessionStorage.getItem(INTRO_KEY) && page === 'home'; } catch (e) {}
  // loading screen: a scope trace that goes from bits, to a carrier, to the modulated signal
  function bootTrace() {
    const mid = 120, pts = [];
    const bits = [1, 0, 1, 1, 0, 1, 0, 0], bw = 400 / bits.length;
    let d = `M0,${mid + 46}`;
    bits.forEach((b, i) => { const y = b ? mid - 46 : mid + 46; d += ` V${y} H${((i + 1) * bw).toFixed(1)}`; });
    d += ` V${mid}`;
    for (let x = 400; x <= 800; x += 2) pts.push([x, mid - Math.sin((x - 400) / 400 * Math.PI * 2 * 9) * 46]);
    for (let x = 802; x <= 1200; x += 2) { const u = (x - 800) / 400; pts.push([x, mid - Math.sin(u * Math.PI * 2 * 9) * 46 * (0.55 + 0.45 * Math.cos(u * Math.PI * 2 * 1.5 + Math.PI)) / 1]); }
    return d + pts.map(p => ` L${p[0]},${p[1].toFixed(1)}`).join('');
  }
  const intro = showIntro ? `<div class="boot" id="boot" aria-hidden="true">
    <div class="boot__top mono"><span>Dwij Vyas</span><span id="bootS">Acquiring signal</span></div>
    <div class="boot__scope">
      <svg id="bootSvg" viewBox="0 0 1200 240" preserveAspectRatio="none"><path id="bootP" d="${bootTrace()}"/></svg>
      <i id="bootDot"></i>
      <p class="boot__lbl mono"><span>Bits</span><span>Carrier</span><span>Modulated</span></p>
    </div>
    <div class="boot__bot"><p class="boot__n"><span id="bootN">00</span><span>%</span></p><p class="mono">Electronics &amp; Communication Engineering</p></div>
  </div>` : '';
  document.body.insertAdjacentHTML('afterbegin', intro + '<a class="skip" href="#main">Skip to content</a>' + header() + '<div class="grain" aria-hidden="true"></div><div class="prog" aria-hidden="true"><i id="prog"></i></div>' + (fine && !reduced ? '<div class="cur" id="cur" aria-hidden="true"><i></i><span id="curL"></span></div>' : ''));
  const main = $('#main');
  main.insertAdjacentHTML('afterend', contactBlock() + lightbox());

  function renderChrome() {
    const p = C.profile || {};
    const name = String(p.name || '').trim();
    bind('mark', esc(name));
    if (p.availability) bind('status', /internship/i.test(p.availability) ? 'Open to internships' : 'Open to work');
    bind('contactIntro', esc(p.availability ? `${p.availability}. Write to me here, or use any of the links.` : 'Write to me here, or use any of the links.'));
    bind('copyright', `© ${new Date().getFullYear()} ${esc(name)}. All rights reserved.`);
    bind('place', esc(p.location || ''));
    bind('wordmark', `${esc(name)}<span>.</span>`);
    const K = { email: 'Email', linkedin: 'LinkedIn', phone: 'Phone', github: 'GitHub' };
    const mail = (C.contact || []).find(c => /^mailto:/i.test(c.href || ''));
    bind('noteTo', esc(name));
    bind('clinks', (C.contact || []).map(c => `
      <div class="crow"><a class="clink" href="${esc(safeHref(c.href))}"${ext(c.href)}>
        <small>${esc(K[c.id] || K[c.icon] || c.id || '')}</small>
        <span>${esc(/^https?:/i.test(c.href) && /linkedin|github/i.test(c.href) ? c.href.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '') : c.label)}</span>
      </a>${c === mail ? '<button class="crow__copy" type="button" data-copy aria-live="polite">Copy address</button>' : ''}</div>`).join(''));
  }

  // ── behaviour ────────────────────────────────────────────────────────
  // smooth scroll
  let lenis = null;
  if (!reduced && window.Lenis) {
    lenis = new Lenis({ lerp: 0.16, wheelMultiplier: 1.05 });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').length < 2) return;
    let el = null; try { el = document.querySelector(a.getAttribute('href')); } catch (err) {}
    if (!el) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(el, { offset: -24 }); else el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  });

  // the preloader counts to 100 while the hero assets arrive, then lifts
  const introWait = [];
  let introDone = !showIntro;
  function afterIntro(fn) { introDone ? fn() : introWait.push(fn); }
  if (showIntro) {
    document.body.classList.add('is-pre');
    const n = $('#bootN'), pre = $('#boot'), path = $('#bootP'), svg = $('#bootSvg'), dot = $('#bootDot'), lbl = $$('.boot__lbl span'), t0 = performance.now(), D = 950;
    const len = path.getTotalLength();
    const finish = () => {
      try { sessionStorage.setItem(INTRO_KEY, '1'); } catch (err) {}
      pre.classList.add('is-done'); document.body.classList.remove('is-pre'); sfx('land');
      introDone = true; introWait.forEach(f => f()); introWait.length = 0;
      setTimeout(() => pre.remove(), 800);
    };
    const tick = now => {
      const x = Math.min(1, (now - t0) / D), e = x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
      n.textContent = String(Math.round(e * 100)).padStart(2, '0');
      const p = path.getPointAtLength(e * len);
      svg.style.clipPath = `inset(-10% ${(100 - p.x / 12).toFixed(2)}% -10% 0)`;
      dot.style.left = (p.x / 12).toFixed(2) + '%'; dot.style.top = (p.y / 2.4).toFixed(2) + '%';
      lbl.forEach((l, k) => l.classList.toggle('on', p.x >= k * 400));
      if (x < 1) requestAnimationFrame(tick);
      else { $('#bootS').textContent = 'Signal locked'; pre.classList.add('is-locked'); setTimeout(finish, 160); }
    };
    requestAnimationFrame(tick);
  }

  // reading progress hairline
  const prog = $('#prog');
  const onProg = () => { const h = document.documentElement; const m = h.scrollHeight - innerHeight; prog.style.transform = `scaleX(${m > 0 ? (scrollY / m).toFixed(4) : 0})`; };
  addEventListener('scroll', onProg, { passive: true }); addEventListener('resize', onProg);

  // cursor: a dot that grows into a label over links that ask for one
  const cur = $('#cur');
  if (cur) {
    const lab = $('#curL'); let cx = 0, cy = 0, tx = 0, ty = 0, shown = false;
    let going = false;
    const run = () => { cx += (tx - cx) * 0.22; cy += (ty - cy) * 0.22; cur.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`; if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.1) requestAnimationFrame(run); else going = false; };
    addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; if (!shown) { shown = true; cx = tx; cy = ty; cur.classList.add('is-on'); } if (!going) { going = true; requestAnimationFrame(run); } }, { passive: true });
    document.addEventListener('pointerover', e => { const a = e.target.closest('[data-cursor]'); if (a) { lab.textContent = a.dataset.cursor; cur.classList.add('is-label'); } });
    document.addEventListener('pointerout', e => { if (e.target.closest('[data-cursor]') && !(e.relatedTarget && e.relatedTarget.closest('[data-cursor]'))) cur.classList.remove('is-label'); });
    document.addEventListener('mouseleave', () => cur.classList.remove('is-on'));
    document.addEventListener('mouseenter', () => cur.classList.add('is-on'));
  }

  // hover preview that follows the pointer over the index rows
  function peek(root = document) {
    if (!fine || reduced) return;
    $$('.rows', root).forEach(list => {
      if (list.dataset.peek) return; list.dataset.peek = '1';
      const pk = document.createElement('li'); pk.className = 'peek'; pk.setAttribute('aria-hidden', 'true'); pk.innerHTML = '<img alt="" decoding="async">';
      list.appendChild(pk);
      const img = pk.firstChild; let px = 0, py = 0, tx = 0, ty = 0, on = false;
      list.addEventListener('pointerover', e => { const a = e.target.closest('[data-peek]'); if (a && a.dataset.peek) { if (img.dataset.k !== a.dataset.peek) { img.dataset.k = a.dataset.peek; img.onerror = () => { img.onerror = null; img.src = a.dataset.peekFull; }; img.src = a.dataset.peek; } on = true; pk.classList.add('is-on'); go(); } });
      list.addEventListener('pointerleave', () => { on = false; pk.classList.remove('is-on'); });
      list.addEventListener('pointermove', e => { const r = list.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; }, { passive: true });
      let going = false; const go = () => { if (!going) { going = true; requestAnimationFrame(run); } };
      const run = () => { if (!on) { going = false; return; } px += (tx - px) * 0.12; py += (ty - py) * 0.12; pk.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) rotate(${((tx - px) * 0.04).toFixed(2)}deg)`; requestAnimationFrame(run); };
    });
  }

  // the project image you click carries over into the case page's cover (cross-document view transition)
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href*="project.html"]'); if (!a || reduced) return;
    $$('[style*="view-transition-name"]').forEach(el => el.style.viewTransitionName = '');
    const img = a.querySelector('img') || (a.dataset.peek && $('.peek.is-on img'));
    if (img) img.style.viewTransitionName = 'cover';
  });
  addEventListener('pagereveal', e => { if (e.viewTransition) document.documentElement.classList.add('vt'); });

  // ── sound: a quiet synthesized click set, off with one switch ──
  const SFX_KEY = 'dwij.sound';
  let sfxOn = true; try { sfxOn = localStorage.getItem(SFX_KEY) !== 'off'; } catch (e) {}
  let sctx = null, gestured = false;
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, () => { gestured = true; }, { once: true, passive: true }));
  function sfx(kind) {
    if (!sfxOn || reduced || !gestured) return;
    try {
      sctx = sctx || new (window.AudioContext || window.webkitAudioContext)();
      if (sctx.state === 'suspended') sctx.resume();
      const t = sctx.currentTime, o = sctx.createOscillator(), g = sctx.createGain();
      const f = { tick: [1800, 0.018], click: [900, 0.035], land: [520, 0.12] }[kind] || [900, 0.03];
      o.type = kind === 'land' ? 'sine' : 'triangle'; o.frequency.setValueAtTime(f[0], t);
      o.frequency.exponentialRampToValueAtTime(f[0] * 0.6, t + f[1]);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + f[1]);
      o.connect(g); g.connect(sctx.destination); o.start(t); o.stop(t + f[1] + 0.02);
    } catch (e) {}
  }
  document.addEventListener('click', e => {
    if (e.target.closest('[data-sound]')) { sfxOn = !sfxOn; try { localStorage.setItem(SFX_KEY, sfxOn ? 'on' : 'off'); } catch (err) {} $$('[data-sound]').forEach(b => { b.setAttribute('aria-pressed', String(sfxOn)); b.textContent = sfxOn ? 'Sound on' : 'Sound off'; }); if (sfxOn) sfx('click'); return; }
    if (e.target.closest('.seg button, .filters button, .views button')) sfx('tick');
    else if (e.target.closest('a.btn, .nav a, .row__a, .pj, .pcard, .next__a')) sfx('click');
  });

  // ── keyboard shortcuts: H W A C, ? for the list ──
  const KEYS = { h: './', w: './work.html', a: './about.html', c: '#contact', r: './resume.html' };
  document.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey || /input|textarea|select/i.test(e.target.tagName)) return;
    const k = e.key.toLowerCase();
    if (k === '?') { const h = $('#keys'); if (h) { h.hidden = !h.hidden; } return; }
    if (k === 'escape') { const h = $('#keys'); if (h && !h.hidden) h.hidden = true; return; }
    if (!KEYS[k] || $('#lb').classList.contains('is-open')) return;
    if (KEYS[k].startsWith('#')) { const el = $(KEYS[k]); if (el) lenis ? lenis.scrollTo(el, { offset: -24 }) : el.scrollIntoView({ behavior: 'smooth' }); }
    else location.href = KEYS[k];
  });

  // copy the email address
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-copy]'); if (!b) return;
    const mail = (C && C.contact || []).find(c => /^mailto:/i.test(c.href || ''));
    const addr = mail ? mail.href.replace(/^mailto:/i, '') : 'dwijgvyas@gmail.com';
    try { await navigator.clipboard.writeText(addr); b.textContent = 'Copied'; } catch (err) { b.textContent = addr; }
    setTimeout(() => { b.textContent = 'Copy address'; }, 1800);
  });

  // the message form: posts to /api/message, which emails it to the address in content.json.
  // Nothing is shown as sent unless the service says so; if it fails, the text stays and can be
  // sent from the visitor's own email app instead.
  const note = $('#note');
  if (note) {
    const F = { name: note.elements.name, email: note.elements.email, message: note.elements.message };
    const btn = $('[type="submit"]', note), fail = $('.note__fail', note), done = $('.note__done', note), body = $('.note__body', note);
    const wire = $('.note__wire path', note), bits = $('.note__wire span', note);
    const to = () => { const m = (C && C.contact || []).find(c => /^mailto:/i.test(c.href || '')); return m ? m.href.replace(/^mailto:/i, '').split('?')[0] : ''; };
    const wrong = {
      name: v => v ? '' : 'Please add your name.',
      email: v => !v ? 'Please add your email so I can reply.' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'That address looks incomplete.',
      message: v => v ? '' : 'Please write a message.',
    };
    const check = k => {
      const m = wrong[k](F[k].value.trim());
      $(`#${F[k].id}-e`).textContent = m; F[k].setAttribute('aria-invalid', String(!!m)); return !m;
    };
    Object.keys(F).forEach(k => F[k].addEventListener('input', () => { if (F[k].getAttribute('aria-invalid') === 'true') check(k); }));
    // the line above the button is the message itself: its last eight letters, bit by bit
    F.message.addEventListener('input', () => {
      const t = F.message.value, B = [...t.slice(-8)].map(ch => (ch.codePointAt(0) & 255).toString(2).padStart(8, '0'));
      let d = 'M0,16', x = 0; B.join('').split('').forEach(b => { d += `V${b === '1' ? 4 : 16}`; x += 8; d += `H${x}`; });
      wire.setAttribute('d', d + 'V16H512');
      const last = t.slice(-1); bits.textContent = last.trim() ? `${last} = ${B[B.length - 1]}` : '';
    });
    const subject = () => `${note.elements.about.value}: message from ${F.name.value.trim()}`;
    const say = why => {
      const href = `mailto:${to()}?subject=${encodeURIComponent(subject())}&body=${encodeURIComponent(F.message.value.trim() + '\n\n' + F.name.value.trim())}`;
      fail.innerHTML = `<p>${esc(why)} Your message is still here.</p><a class="btn btn--ghost btn--sm" href="${esc(safeHref(href))}">Send it from your email app</a>`;
    };
    let busy = false;
    note.addEventListener('submit', async e => {
      e.preventDefault(); if (busy) return;
      fail.textContent = '';
      const bad = Object.keys(F).filter(k => !check(k)); if (bad.length) { F[bad[0]].focus(); return; }
      busy = true; btn.setAttribute('aria-disabled', 'true'); btn.textContent = 'Sending…'; note.classList.add('is-sending');
      const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 15000);
      try {
        const v = { name: F.name.value.trim(), email: F.email.value.trim(), about: note.elements.about.value, message: F.message.value.trim() };
        const r = await fetch('/api/message', {
          method: 'POST', signal: stop.signal, headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...v, leave_empty: note.elements.leave_empty.value }),
        });
        const j = await r.json().catch(() => ({}));
        if (r.ok && j.ok === true) {
          done.innerHTML = `<h3 class="note__h">Message sent.</h3><p>Thank you, ${esc(v.name)}. It is on its way to my inbox. My reply will come to ${esc(v.email)}.</p><button class="btn btn--ghost btn--sm" type="button" data-again>Write another</button>`;
          body.inert = true; note.classList.add('is-sent'); done.hidden = false; done.focus({ preventScroll: true });
          F.message.value = ''; F.message.dispatchEvent(new Event('input'));
        } else say({ setup: 'The form is not connected to my inbox yet.', busy: 'Too many messages have been sent just now. Please try again in a few minutes.', invalid: 'Something in the form was not accepted. Please check your email address.' }[j.error] || 'The mail service did not accept that.');
      } catch (err) { say(navigator.onLine === false ? 'You appear to be offline.' : stop.signal.aborted ? 'The mail service took too long to answer.' : 'The connection failed.'); }
      clearTimeout(timer); busy = false; btn.removeAttribute('aria-disabled'); btn.textContent = 'Send message'; note.classList.remove('is-sending');
    });
    note.addEventListener('click', e => { if (!e.target.closest('[data-again]')) return; body.inert = false; note.classList.remove('is-sent'); done.hidden = true; F.message.focus({ preventScroll: true }); });
  }

  document.addEventListener('click', e => { if (e.target.closest('[data-keys]')) { const h = $('#keys'); h.hidden = !h.hidden; } else if (e.target.closest('#keys')) { $('#keys').hidden = true; } });
  // sound switch reflects the stored choice
  $$('[data-sound]').forEach(b => { b.setAttribute('aria-pressed', String(sfxOn)); b.textContent = sfxOn ? 'Sound on' : 'Sound off'; });

  // header hides on the way down, returns on the way up
  const hdr = $('#hdr'); let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    if (y > lastY + 4 && y > 240 && !document.body.classList.contains('is-locked')) hdr.classList.add('is-hidden');
    else if (y < lastY - 4 || y < 240) hdr.classList.remove('is-hidden');
    lastY = y;
  }, { passive: true });

  // mobile menu
  const nav = $('#nav'), mbtn = $('#menuBtn');
  const setMenu = o => { nav.classList.toggle('is-open', o); mbtn.setAttribute('aria-expanded', o); mbtn.textContent = o ? 'Close' : 'Menu'; };
  mbtn.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });

  // reveals, once each
  const once = new IntersectionObserver(ents => ents.forEach(en => {
    if (!en.isIntersecting) return;
    once.unobserve(en.target);
    en.target.classList.add('in');
    if (en.target.dataset.count) countUp(en.target);
  }), { rootMargin: '0px 0px -4% 0px' });
  const observe = (root = document) => $$('.rv, .fade, [data-count]', root).forEach(el => once.observe(el));
  function countUp(el) {
    const to = parseFloat(el.dataset.count), dec = +el.dataset.dec || 0;
    if (reduced || !isFinite(to)) return;
    const t0 = performance.now();
    const step = now => {
      const x = Math.min(1, (now - t0) / 1400), e = 1 - Math.pow(1 - x, 4);
      el.textContent = (to * e).toFixed(dec);
      if (x < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // magnetic primary buttons
  function magnetic(root = document) {
    if (!fine || reduced) return;
    $$('[data-magnetic]', root).forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.28}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  // background videos: load when near, play only while visible; poster only for reduced motion or data saver
  function videos() {
    const save = navigator.connection && navigator.connection.saveData;
    $$('video[data-src]').forEach(v => {
      if (reduced || save) return;
      new IntersectionObserver(([en]) => {
        if (en.isIntersecting) {
          if (!v.src) { v.src = v.dataset.src; v.load(); }
          const pl = v.play(); if (pl && pl.catch) pl.catch(() => {});
        } else if (v.src) v.pause();
      }, { rootMargin: '200px 0px' }).observe(v);
    });
  }

  // once the page has settled, fetch the images further down (and the hover previews) so they are
  // already there when you reach them, and let the browser prefetch the next page on hover
  function warm() {
    if (navigator.connection && navigator.connection.saveData) return;
    const idle = window.requestIdleCallback || (f => setTimeout(f, 300));
    const go = () => idle(() => {
      const urls = new Set();
      $$('img[loading="lazy"]').forEach(i => urls.add(i.getAttribute('src')));
      $$('a[data-peek]').forEach(a => a.dataset.peek && urls.add(a.dataset.peek));
      [...urls].filter(Boolean).slice(0, 40).forEach(u => { const im = new Image(); im.decoding = 'async'; im.src = u; });
    });
    // on the first scroll, move or key press, or a few seconds after loading if there is none
    let t = 0; const evs = ['scroll', 'pointermove', 'touchstart', 'keydown'];
    const first = () => { clearTimeout(t); evs.forEach(e => removeEventListener(e, first)); go(); };
    const arm = () => { evs.forEach(e => addEventListener(e, first, { passive: true })); t = setTimeout(first, 4000); };
    document.readyState === 'complete' ? arm() : addEventListener('load', arm, { once: true });
    if (HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {
      const s = document.createElement('script'); s.type = 'speculationrules';
      s.textContent = JSON.stringify({ prefetch: [{ where: { and: [{ href_matches: '/*' }, { not: { href_matches: '/admin*' } }, { not: { href_matches: '/*.pdf' } }] }, eagerness: 'moderate' }] });
      document.head.appendChild(s);
    }
  }

  // live local time
  function clocks() {
    const els = $$('[data-clock]');
    const tick = () => { try { const v = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata', hour12: true }).format(new Date()) + ' IST'; els.forEach(c => c.textContent = v); } catch (e) {} };
    tick(); setInterval(tick, 20000);
  }

  // lightbox
  const lb = $('#lb'); let lbList = [], lbI = 0, lbReturn = null;
  function lbShow(i) {
    lbI = (i + lbList.length) % lbList.length;
    const im = lbList[lbI];
    $('#lbImg').src = /^(https?:|\.?\/|data:image\/)/i.test(im.src || '') ? im.src : ''; $('#lbImg').alt = im.caption || '';
    $('#lbCap').textContent = im.caption ? `${im.caption} (${lbI + 1} of ${lbList.length})` : `${lbI + 1} of ${lbList.length}`;
    $$('.lb__nav', lb).forEach(b => b.hidden = lbList.length < 2);
  }
  function lbOpen(list, i) {
    if (!list || !list.length) return;
    lbList = list; lbReturn = document.activeElement;
    lb.hidden = false; lb.classList.add('is-open'); document.body.classList.add('is-locked');
    if (lenis) lenis.stop();
    lbShow(i); $('.lb__x', lb).focus();
  }
  function lbClose() {
    lb.classList.remove('is-open'); lb.hidden = true; document.body.classList.remove('is-locked');
    if (lenis) lenis.start();
    if (lbReturn) lbReturn.focus({ preventScroll: true });
  }
  lb.addEventListener('click', e => {
    const b = e.target.closest('[data-lb]');
    if (b) { const a = b.dataset.lb; a === 'close' ? lbClose() : lbShow(lbI + (a === 'next' ? 1 : -1)); }
    else if (e.target === lb) lbClose();
  });
  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') lbClose();
    else if (e.key === 'ArrowRight') lbShow(lbI + 1);
    else if (e.key === 'ArrowLeft') lbShow(lbI - 1);
    else if (e.key === 'Tab') {
      const f = $$('button:not([hidden])', lb); const i = f.indexOf(document.activeElement);
      e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  // ── boot ─────────────────────────────────────────────────────────────
  const waiting = [];
  let loaded = false;
  window.Site = {
    ready(fn) { if (!loaded) return void waiting.push(fn); fn(C); observe(); magnetic(); peek(); },
    $, $$, esc, rich, bind, splitKind, linkLabel, ext, projectUrl, card, row, pick, projects, resultFor, disciplinesOf, DISCIPLINES, sfx,
    observe, magnetic, lbOpen, reduced, fine, ARROW, yearFor, afterIntro, peek, safeHref, thumb, tImg,
  };
  // content can arrive before the page's own script has registered, so wait for the document first
  const domReady = new Promise(res => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', res, { once: true }) : res());
  Promise.all([loadContent(), domReady]).then(([{ c, draft }]) => {
    C = c; loaded = true;
    renderChrome();
    waiting.forEach(fn => { try { fn(C); } catch (e) { console.error(e); } });
    document.body.classList.add('is-loaded');
    observe(); magnetic(); clocks(); videos(); peek(); onProg(); warm();
    // on touch screens a tap brings a film frame into colour; a second tap follows the link
    if (!fine) document.addEventListener('click', e => { const f = e.target.closest('.strip__f'); if (f && !f.classList.contains('is-color')) { e.preventDefault(); $$('.strip__f.is-color').forEach(x => x.classList.remove('is-color')); f.classList.add('is-color'); } });
    if (draft) {
      const d = document.createElement('p'); d.className = 'draft';
      d.innerHTML = 'Showing your unpublished draft from the editor <button type="button">See the live site</button>';
      d.querySelector('button').addEventListener('click', () => { try { sessionStorage.removeItem(DRAFT_TAB); } catch (e) {} location.reload(); });
      document.body.appendChild(d);
    }
  }).catch(err => {
    console.error(err); document.body.classList.add('is-loaded');
    main.insertAdjacentHTML('afterbegin', '<p class="wrap" style="padding:160px 0 40px">Content could not be loaded. Refresh the page to try again.</p>');
  });
})();
