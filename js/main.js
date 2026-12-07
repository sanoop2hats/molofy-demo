/* =========================================================
   MOLOFY – Core: shared components, helpers and page bootstrap
   Loaded first on every page. Exposes the `Molofy` namespace.
   ========================================================= */
(function () {
  'use strict';

  const Molofy = (window.Molofy = window.Molofy || {});
  Molofy.pages = Molofy.pages || {};

  /* ---------- Icon sprite (inline so it also works from file://) ---------- */
  const ICONS = {
    anchor: '<path d="M12 22V8"/><path d="M5 12H2a10 10 0 0 0 20 0h-3"/><circle cx="12" cy="5" r="3"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
    'arrow-left': '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    'chevron-left': '<path d="m15 18-6-6 6-6"/>',
    'chevron-right': '<path d="m9 18 6-6-6-6"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    'map-pin': '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    user: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    ship: '<path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1 .6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M19.38 20A11.6 11.6 0 0 0 21 14l-9-4-9 4c0 2.9.94 5.34 2.81 7.76"/><path d="M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6"/><path d="M12 10v4M12 2v3"/>',
    sailboat: '<path d="M22 18H2a4 4 0 0 0 4 4h12a4 4 0 0 0 4-4Z"/><path d="M21 14 10 2 3 14h18Z"/><path d="M10 2v16"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    'check-circle': '<circle cx="12" cy="12" r="10"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    'badge-check': '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m9 12 2 2 4-4"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
    wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    tag: '<path d="M12 2H2v10l9.29 9.29a1 1 0 0 0 1.41 0l8.59-8.59a1 1 0 0 0 0-1.41Z"/><circle cx="7" cy="7" r="1.5"/>',
    'cloud-sun': '<path d="M12 2v2M4.93 4.93l1.41 1.41M20 12h2M19.07 4.93l-1.41 1.41M15.95 12.65a4 4 0 0 0-5.93-4.13"/><path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z"/>',
    headset: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/>',
    facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3Z"/>',
    youtube: '<path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3Z"/>',
    minus: '<path d="M5 12h14"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
    camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z"/><circle cx="12" cy="13" r="3"/>',
    utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
    wine: '<path d="M8 22h8M7 10h10M12 15v7M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5Z"/>',
    waves: '<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>',
    compass: '<circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12Z"/>',
    ruler: '<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2M11.5 9.5l2-2M8.5 6.5l2-2M17.5 15.5l2-2"/>',
    gauge: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    expand: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',
    'life-buoy': '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path d="m4.93 4.93 4.24 4.24M14.83 9.17l4.24-4.24M14.83 14.83l4.24 4.24M9.17 14.83l-4.24 4.24"/>',
    sparkles: '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2Z"/><path d="M19 3v4M17 5h4"/>',
    printer: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    edit: '<path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    droplet: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7Z"/>',
    umbrella: '<path d="M22 12a10.06 10.06 1 0 0-20 0Z"/><path d="M12 12v8a2 2 0 0 0 4 0M12 2v1"/>',
    fish: '<path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z"/><path d="M18 12v.5M16 17.93a9.77 9.77 0 0 1 0-11.86M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33"/>',
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16M8 16H3v5"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 12h10"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    star: '<path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2Z"/>'
  };

  function injectSprite() {
    if (document.getElementById('molofy-sprite')) return;
    const symbols = Object.keys(ICONS)
      .map((name) => `<symbol id="i-${name}" viewBox="0 0 24 24">${ICONS[name]}</symbol>`)
      .join('');
    const wrap = document.createElement('div');
    wrap.innerHTML = `<svg id="molofy-sprite" xmlns="http://www.w3.org/2000/svg" style="display:none">${symbols}</svg>`;
    document.body.prepend(wrap.firstChild);
  }

  Molofy.icon = function (name, cls) {
    return `<svg class="icon${cls ? ' ' + cls : ''}" aria-hidden="true" focusable="false"><use href="#i-${name}"></use></svg>`;
  };

  /* ---------- Small DOM + string helpers ---------- */
  Molofy.$ = (sel, root) => (root || document).querySelector(sel);
  Molofy.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  Molofy.escape = function (value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  };

  Molofy.param = (name) => new URLSearchParams(window.location.search).get(name);

  /* ---------- Storage (localStorage with in-memory fallback) ---------- */
  const memory = {};
  const PREFIX = 'molofy:';
  Molofy.store = {
    get(key, fallback = null) {
      try {
        const raw = window.localStorage.getItem(PREFIX + key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) {
        return key in memory ? memory[key] : fallback;
      }
    },
    set(key, value) {
      try {
        window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
      } catch (e) {
        memory[key] = value;
      }
      return value;
    },
    remove(key) {
      try { window.localStorage.removeItem(PREFIX + key); } catch (e) { /* ignore */ }
      delete memory[key];
    }
  };

  /* ---------- Dates & formatting ---------- */
  const money = new Intl.NumberFormat('en-IE', {
    style: 'currency', currency: 'EUR', minimumFractionDigits: 0, maximumFractionDigits: 0
  });

  Molofy.date = {
    toISO(d) {
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${d.getFullYear()}-${m}-${day}`;
    },
    parse(iso) {
      if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
      const [y, m, d] = iso.split('-').map(Number);
      return new Date(y, m - 1, d);
    },
    today() {
      const t = new Date();
      return new Date(t.getFullYear(), t.getMonth(), t.getDate());
    },
    addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); },
    addMonths(d, n) { return new Date(d.getFullYear(), d.getMonth() + n, d.getDate()); }
  };

  Molofy.fmt = {
    money: (n) => money.format(Math.round(n || 0)),
    date(iso, opts) {
      const d = Molofy.date.parse(iso);
      if (!d) return '';
      return d.toLocaleDateString('en-GB', opts || { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
    },
    dateShort(iso) {
      return Molofy.fmt.date(iso, { weekday: 'short', day: 'numeric', month: 'short' });
    },
    plural(n, one, many) { return `${n} ${n === 1 ? one : many}`; }
  };

  /* ---------- Navigation (header and footer markup live in each HTML page) ---------- */
  const NAV = [
    { key: 'home', label: 'Home', hash: '#top' },
    { key: 'boats', label: 'Our Boats', hash: '#boats' },
    { key: 'about', label: 'About Us', hash: '#about' },
    { key: 'gallery', label: 'Gallery', hash: '#gallery' },
    { key: 'contact', label: 'Contact', hash: '#contact' }
  ];

  /* Only English content exists in this demo; the other languages announce their translation */
  const TRANSLATION_SOON = {
    de: 'Die deutsche Version folgt in Kürze. Diese Demo ist derzeit nur auf Englisch verfügbar.',
    it: 'La versione italiana arriverà presto. Questa demo è al momento disponibile solo in inglese.'
  };

  function initLangSwitch() {
    const menu = Molofy.$('.lang-menu');
    if (!menu) return;
    const toggle = Molofy.$('.lang-toggle', menu);
    const list = Molofy.$('.lang-list', menu);
    const setOpen = (open) => {
      list.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
    };

    toggle.addEventListener('click', () => setOpen(list.hidden));
    list.addEventListener('click', (e) => {
      const option = e.target.closest('[data-lang]');
      if (!option) return;
      const message = TRANSLATION_SOON[option.dataset.lang];
      setOpen(false);
      toggle.focus();
      if (message) Molofy.toast(message);
    });
    document.addEventListener('click', (e) => { if (!menu.contains(e.target)) setOpen(false); });
    menu.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || list.hidden) return;
      setOpen(false);
      toggle.focus();
    });
  }

  function initNav() {
    const toggle = Molofy.$('.nav-toggle');
    const nav = Molofy.$('#mainNav');
    const backdrop = Molofy.$('.nav-backdrop');
    if (!toggle || !nav) return;

    const setOpen = (open) => {
      document.body.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      backdrop.hidden = !open;
      if (open) Molofy.$('.nav-close', nav).focus();
    };

    toggle.addEventListener('click', () => setOpen(!document.body.classList.contains('nav-open')));
    Molofy.$('.nav-close', nav).addEventListener('click', () => { setOpen(false); toggle.focus(); });
    backdrop.addEventListener('click', () => setOpen(false));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && document.body.classList.contains('nav-open')) { setOpen(false); toggle.focus(); }
    });
    window.matchMedia('(min-width: 981px)').addEventListener('change', (e) => { if (e.matches) setOpen(false); });
  }

  function initHeaderScroll() {
    const top = Molofy.$('#siteTop');
    if (!top) return;
    const root = document.documentElement;
    const measure = () => {
      if (!top.classList.contains('is-scrolled')) root.style.setProperty('--top-h', `${top.offsetHeight}px`);
    };
    const onScroll = () => {
      top.classList.toggle('is-scrolled', window.scrollY > 40);
    };
    measure();
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  }

  /* Highlight the nav item for the section in view (home page only) */
  function initScrollSpy() {
    if (document.body.dataset.page !== 'home' || !('IntersectionObserver' in window)) return;
    const links = Molofy.$$('.nav-link[data-nav]');
    const sections = NAV.map((n) => document.getElementById(n.hash.slice(1))).filter(Boolean);
    const setActive = (id) => links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === `#${id}`));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) setActive(entry.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => observer.observe(s));
  }

  /* ---------- Footer ---------- */
  /* ---------- Scroll reveal ---------- */
  let revealObserver = null;
  Molofy.observeReveal = function (root) {
    const items = Molofy.$$('.reveal:not(.is-visible)', root);
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    }
    items.forEach((el) => revealObserver.observe(el));
  };

  /* ---------- Lightbox (event-delegated: works for rendered content) ---------- */
  function initLightbox() {
    let box = null;
    let group = [];
    let index = 0;
    let lastFocus = null;

    const build = () => {
      box = document.createElement('div');
      box.className = 'lightbox';
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-label', 'Image viewer');
      box.hidden = true;
      box.innerHTML = `
        <button class="lightbox-btn lightbox-close" type="button" aria-label="Close">${Molofy.icon('close')}</button>
        <button class="lightbox-btn lightbox-prev" type="button" aria-label="Previous image">${Molofy.icon('chevron-left')}</button>
        <figure class="lightbox-figure">
          <img alt="">
          <figcaption><span class="lightbox-caption"></span><span class="lightbox-count"></span></figcaption>
        </figure>
        <button class="lightbox-btn lightbox-next" type="button" aria-label="Next image">${Molofy.icon('chevron-right')}</button>`;
      document.body.appendChild(box);
      box.addEventListener('click', (e) => {
        if (e.target === box || e.target.closest('.lightbox-close')) close();
        else if (e.target.closest('.lightbox-prev')) show(index - 1);
        else if (e.target.closest('.lightbox-next')) show(index + 1);
      });
    };

    const show = (i) => {
      index = (i + group.length) % group.length;
      const item = group[index];
      const img = Molofy.$('img', box);
      img.src = item.getAttribute('href');
      img.alt = Molofy.$('img', item) ? Molofy.$('img', item).alt : '';
      Molofy.$('.lightbox-caption', box).textContent = item.dataset.caption || img.alt;
      Molofy.$('.lightbox-count', box).textContent = `${index + 1} / ${group.length}`;
      box.classList.toggle('is-single', group.length < 2);
    };

    const open = (link) => {
      if (!box) build();
      const name = link.dataset.lightbox;
      group = Molofy.$$(`[data-lightbox="${name}"]`);
      lastFocus = document.activeElement;
      box.hidden = false;
      document.body.classList.add('no-scroll');
      show(Math.max(0, group.indexOf(link)));
      requestAnimationFrame(() => box.classList.add('is-open'));
      Molofy.$('.lightbox-close', box).focus();
    };

    const close = () => {
      box.classList.remove('is-open');
      document.body.classList.remove('no-scroll');
      setTimeout(() => { box.hidden = true; }, 200);
      if (lastFocus) lastFocus.focus();
    };

    document.addEventListener('click', (e) => {
      const link = e.target.closest('[data-lightbox]');
      if (!link) return;
      e.preventDefault();
      open(link);
    });

    document.addEventListener('keydown', (e) => {
      if (!box || box.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
    });

    Molofy.openLightbox = (name, i = 0) => {
      const first = Molofy.$$(`[data-lightbox="${name}"]`)[i];
      if (first) open(first);
    };
  }

  /* ---------- Toast ---------- */
  Molofy.toast = function (message, type = 'info') {
    let host = Molofy.$('.toast-host');
    if (!host) {
      host = document.createElement('div');
      host.className = 'toast-host';
      host.setAttribute('aria-live', 'polite');
      document.body.appendChild(host);
    }
    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.innerHTML = `${Molofy.icon(type === 'error' ? 'alert' : type === 'success' ? 'check-circle' : 'info')}<span>${Molofy.escape(message)}</span>`;
    host.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('is-visible'));
    setTimeout(() => {
      toast.classList.remove('is-visible');
      setTimeout(() => toast.remove(), 300);
    }, 4200);
  };

  /* ---------- Info dialogs (legal placeholders) ---------- */
  const DIALOGS = {
    terms: {
      title: 'Terms & Conditions',
      body: `<p>This is a demonstration website. The booking flow is simulated: no contract is concluded, no payment is taken and no seat is reserved with a provider.</p>
        <p>In the live service, bookings for fixed-date leisure activities are not subject to the 14-day right of withdrawal (§ 312g(2) No. 9 BGB). A 10% deposit is paid online; the remaining amount is paid on board in cash or by card.</p>
        <p>Weather cancellation by the provider: full refund. Cancellation or no-show by the customer: the deposit is forfeited.</p>`
    },
    privacy: {
      title: 'Privacy Policy',
      body: `<p>This demo stores the details you enter only in your own browser (localStorage) so that you can move between booking steps without losing them. Nothing is sent to a server.</p>
        <p>You can remove the stored data at any time by clearing your browser’s site data.</p>`
    }
  };

  function initDialogs() {
    let dialog = null;
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-dialog]');
      if (!trigger) return;
      e.preventDefault();
      const content = DIALOGS[trigger.dataset.dialog];
      if (!content) return;
      if (!dialog) {
        dialog = document.createElement('dialog');
        dialog.className = 'info-dialog';
        document.body.appendChild(dialog);
        dialog.addEventListener('click', (ev) => {
          if (ev.target === dialog || ev.target.closest('[data-close]')) dialog.close();
        });
      }
      dialog.innerHTML = `
        <div class="info-dialog__inner">
          <button class="info-dialog__close" type="button" data-close aria-label="Close">${Molofy.icon('close')}</button>
          <h2>${content.title}</h2>
          ${content.body}
          <button class="btn btn-navy btn-sm" type="button" data-close>Close</button>
        </div>`;
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    });
  }

  /* ---------- Bootstrap ---------- */
  injectSprite();

  document.addEventListener('DOMContentLoaded', () => {
    initNav();
    initLangSwitch();
    initHeaderScroll();
    initLightbox();
    initDialogs();

    const init = Molofy.pages[document.body.dataset.page];
    if (typeof init === 'function') init();

    initScrollSpy();
    Molofy.observeReveal(document);
  });
})();
