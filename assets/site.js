/* ─────────────────────────────────────────────────────────────
   Dwij Vyas: shared site script
   Loads content (same precedence the /admin editor expects),
   renders the shared header and contact block, and provides the
   helpers each page uses: Site.ready(fn), Site.esc, Site.card …
   ───────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const page = document.body.dataset.page || 'home';

  // ── content: 1. unpublished /admin draft, 2. cloud row, 3. content.json ──
  const DRAFT_KEY = 'dwij.portfolio.content.v1';
  const valid = c => c && typeof c === 'object' && c.profile && Array.isArray(c.projects);
  async function loadContent() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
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
  // full picture with its 720 px copy as the smaller choice; pictures without a copy use the original
  const wImg = (src, alt, sizes, attrs) => `<img src="${esc(src)}"${thumb(src) !== src ? ` srcset="${esc(thumb(src))} 720w, ${esc(src)} 1280w" sizes="${sizes}" onerror="this.onerror=null;this.removeAttribute('srcset')"` : ''} alt="${esc(alt)}" ${attrs}>`;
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

  // status: a short line from content.json ("Built and flown"). Open marker while it is not finished.
  const statusTag = x => x.status ? `<span class="st${/\bnot\b|design|plan|concept|progress/i.test(x.status) ? ' st--open' : ''}">${esc(x.status)}</span>` : '';

  // project card: picture, status, name, one line, disciplines. `lead` is the large first one.
  function card(x, { lead = false } = {}) {
    const im = (x.images || [])[0], res = resultFor(x), yr = yearFor(x);
    const img = !im ? '' : lead ? wImg(im.src, im.caption || x.title, '(max-width:820px) 92vw, 60vw', 'loading="lazy" decoding="async"') : tImg(im.src, im.caption || x.title);
    return `
    <a class="pj${lead ? ' pj--lead' : ''}" href="${projectUrl(x.id)}">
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
  // Work list row
  function row(x) {
    const im = (x.images || [])[0], res = resultFor(x), yr = yearFor(x);
    return `
    <li data-d="${esc(disciplinesOf(x).join('|'))}">
      <a class="wl__a" href="${projectUrl(x.id)}">
        <div class="pj__img">${im ? tImg(im.src) : ''}</div>
        <div><h3 class="pj__t">${esc(x.title)}</h3><p class="pj__s">${esc(x.sub)}</p></div>
        <div class="wl__m">${statusTag(x)}${yr ? `<span>${esc(yr)}</span>` : ''}<span>${esc(splitKind(x.kind).join(', '))}</span>${res ? `<span>${esc(res)}</span>` : ''}</div>
      </a>
    </li>`;
  }

  // skill areas from content.json, each with the projects that use them
  const USED = {
    embedded: /embedded|esp32|arduino|stm32|firmware/i, robotics: /robot|uav|drone|pixhawk|ardupilot|arducopter/i,
    logic: /digital logic|cpu|digital electronics/i, software: /typescript|opencv|react|software|\bai\b/i, fab: /pcb|fusion|cad|3d print|easyeda|kicad/i,
  };
  const areas = () => (C.domains || []).filter(d => d.id !== 'all' && (d.skills || []).length).map(d => {
    const by = USED[d.id] ? projects().filter(x => USED[d.id].test([x.kind, x.sub, ...(x.tech || [])].join(' '))).slice(0, 5) : [];
    return `<div><dt>${esc(d.label)}</dt><dd>${d.skills.map(esc).join(', ')}</dd><dd>${by.map(x => `<a href="${projectUrl(x.id)}">${esc(x.title)}</a>`).join('')}</dd></div>`;
  }).join('');

  // ── shared chrome: header + contact block ───────────────────────────
  function header() {
    const here = { work: 'work', project: 'work', about: 'about' }[page] || '';
    return `
    <header class="hdr" id="hdr">
      <div class="pillnav">
        <a class="pillnav__me" href="./">
          <img src="./assets/avatar.webp" alt="" width="36" height="36"><span data-bind="mark">Dwij Vyas</span><span class="sr">, home</span>
        </a>
        <nav class="nav" id="nav" aria-label="Main">
          <a href="./"${page === 'home' ? ' aria-current="page"' : ''}>Home</a>
          <a href="./work.html"${here === 'work' ? ' aria-current="page"' : ''}>Work</a>
          <a href="./about.html"${here === 'about' ? ' aria-current="page"' : ''}>About</a>
          <a href="#contact">Contact</a>
        </nav>
        <span class="avl" data-bind="status">Open to internships</span>
        <a class="btn btn--primary btn--sm" href="./resume.html"${page === 'resume' ? ' aria-current="page"' : ''}>Résumé</a>
        <button class="menu-btn" id="menuBtn" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
      </div>
    </header>`;
  }
  function contactBlock() {
    return `
    <footer class="contact" id="contact" aria-labelledby="contact-h">
      <div class="wrap">
        <div class="contact__top">
          <h2 id="contact-h">Let’s build something real.</h2>
          <div>
            <p class="contact__intro" data-bind="contactIntro"></p>
            <div class="contact__cta">
              <a class="btn btn--accent" data-bind="mailBtn" href="mailto:dwijgvyas@gmail.com">Email me</a>
              <button class="btn btn--ghost" type="button" data-copy aria-live="polite">Copy address</button>
              <a class="btn btn--ghost" href="./resume.html">See my résumé</a>
            </div>
          </div>
        </div>
        <div class="clinks" data-bind="clinks"></div>
        <div class="foot">
          <span data-bind="copyright">© Dwij Vyas</span>
          <span data-bind="place"></span>
          <nav aria-label="Footer"><a href="./">Home</a><a href="./work.html">Work</a><a href="./about.html">About</a><a href="./resume.html">Résumé</a></nav>
        </div>
      </div>
      <p class="wordmark" aria-hidden="true" data-bind="wordmark">Dwij Vyas<i>.</i></p>
    </footer>`;
  }
  function lightbox() {
    return `
    <div class="lb" id="lb" role="dialog" aria-modal="true" aria-label="Image viewer" hidden>
      <button class="lb__x" data-lb="close">Close</button>
      <button class="lb__nav lb__prev" data-lb="prev" aria-label="Previous image"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
      <img id="lbImg" alt="">
      <p id="lbCap"></p>
      <button class="lb__nav lb__next" data-lb="next" aria-label="Next image"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
    </div>`;
  }
  document.body.insertAdjacentHTML('afterbegin', '<a class="skip" href="#main">Skip to content</a>' + header());
  const main = $('#main');
  main.tabIndex = -1;
  main.insertAdjacentHTML('afterend', contactBlock() + lightbox());

  function renderChrome() {
    const p = C.profile || {};
    const name = String(p.name || '').trim();
    bind('mark', esc(name));
    if (p.availability) bind('status', /internship/i.test(p.availability) ? 'Open to internships' : 'Open to work');
    bind('contactIntro', esc(p.availability ? `${p.availability}. Email is the quickest way to reach me.` : 'Email is the quickest way to reach me.'));
    bind('copyright', `© ${new Date().getFullYear()} ${esc(name)}`);
    bind('place', esc(p.location || ''));
    bind('wordmark', `${esc(name)}<i>.</i>`);
    const K = { email: 'Email', linkedin: 'LinkedIn', phone: 'Phone', github: 'GitHub' };
    const mail = (C.contact || []).find(c => /^mailto:/i.test(c.href || ''));
    const mb = $('[data-bind="mailBtn"]'); if (mail && mb) mb.href = safeHref(mail.href);
    bind('clinks', (C.contact || []).map(c => `
      <a class="clink" href="${esc(safeHref(c.href))}"${ext(c.href)}>
        <small>${esc(K[c.id] || K[c.icon] || c.id || '')}</small>
        <span>${esc(/^https?:/i.test(c.href) && /linkedin|github/i.test(c.href) ? c.href.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '') : c.label)}</span>
      </a>`).join(''));
  }

  // ── behaviour ────────────────────────────────────────────────────────
  // copy the email address
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-copy]'); if (!b) return;
    const mail = (C && C.contact || []).find(c => /^mailto:/i.test(c.href || ''));
    const addr = mail ? mail.href.replace(/^mailto:/i, '') : 'dwijgvyas@gmail.com';
    try { await navigator.clipboard.writeText(addr); b.textContent = 'Copied'; } catch (err) { b.textContent = addr; }
    setTimeout(() => { b.textContent = 'Copy address'; }, 1800);
  });

  // header hides on the way down, returns on the way up
  const hdr = $('#hdr'); let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    if (y > lastY + 4 && y > 240) hdr.classList.add('is-hidden');
    else if (y < lastY - 4 || y < 240) hdr.classList.remove('is-hidden');
    lastY = y;
  }, { passive: true });

  // mobile menu
  const nav = $('#nav'), mbtn = $('#menuBtn');
  const setMenu = o => { nav.classList.toggle('is-open', o); mbtn.setAttribute('aria-expanded', String(o)); mbtn.textContent = o ? 'Close' : 'Menu'; };
  mbtn.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); mbtn.focus(); } });
  document.addEventListener('pointerdown', e => { if (nav.classList.contains('is-open') && !e.target.closest('.hdr')) setMenu(false); });

  // the project picture you click carries over into the case page's cover (cross-document view transition)
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href*="project.html"]'); if (!a || reduced) return;
    $$('[style*="view-transition-name"]').forEach(el => el.style.viewTransitionName = '');
    $$('.case__cover img').forEach(i => i.style.viewTransitionName = 'none');
    const img = a.querySelector('img'); if (img) img.style.viewTransitionName = 'cover';
  });

  // let the browser prefetch the page behind a link you are about to follow
  function prefetch() {
    if (navigator.connection && navigator.connection.saveData) return;
    if (HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {
      const s = document.createElement('script'); s.type = 'speculationrules';
      s.textContent = JSON.stringify({ prefetch: [{ where: { and: [{ href_matches: '/*' }, { not: { href_matches: '/admin*' } }, { not: { href_matches: '/*.pdf' } }] }, eagerness: 'moderate' }] });
      document.head.appendChild(s);
    }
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
    lbShow(i); $('.lb__x', lb).focus();
  }
  function lbClose() {
    lb.classList.remove('is-open'); lb.hidden = true; document.body.classList.remove('is-locked');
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
    ready(fn) { if (!loaded) return void waiting.push(fn); fn(C); },
    $, $$, esc, rich, bind, splitKind, linkLabel, ext, projectUrl, card, row, areas, statusTag, projects, resultFor, disciplinesOf, DISCIPLINES,
    lbOpen, reduced, yearFor, safeHref, thumb, tImg, wImg,
  };
  // content can arrive before the page's own script has registered, so wait for the document first
  const domReady = new Promise(res => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', res, { once: true }) : res());
  Promise.all([loadContent(), domReady]).then(([{ c, draft }]) => {
    C = c; loaded = true;
    renderChrome();
    waiting.forEach(fn => { try { fn(C); } catch (e) { console.error(e); } });
    document.body.classList.add('is-loaded');
    if (location.hash.length > 1) { let el = null; try { el = document.querySelector(location.hash); } catch (e) {} if (el) el.scrollIntoView(); }
    prefetch();
    if (draft) {
      const d = document.createElement('p'); d.className = 'draft';
      d.textContent = 'Showing your unpublished draft from the editor';
      document.body.appendChild(d);
    }
  }).catch(err => {
    console.error(err);
    document.body.classList.add('is-loaded');
    main.insertAdjacentHTML('afterbegin', '<p class="wrap" style="padding-top:160px">The content did not load. Check your connection and refresh the page.</p>');
  });
})();
