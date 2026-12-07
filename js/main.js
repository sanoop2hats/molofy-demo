/* =========================================================
   MOLOFY – Core: shared components, helpers and page bootstrap
   Loaded first on every page. Exposes the `Molofy` namespace.
   ========================================================= */
(function () {
  'use strict';

  const Molofy = (window.Molofy = window.Molofy || {});
  Molofy.pages = Molofy.pages || {};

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
    { key: 'about', label: 'About Us', hash: '#about' },
    { key: 'gallery', label: 'Gallery', hash: '#gallery' },
    { key: 'contact', label: 'Contact', hash: '#contact' }
  ];

  /* Only English content exists yet; the other languages announce their translation */
  const TRANSLATION_SOON = {
    de: 'Die deutsche Version folgt in Kürze.',
    it: 'La versione italiana arriverà presto.'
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
      body: `<p>The booking flow is simulated: no contract is concluded, no payment is taken and no seat is reserved with a provider.</p>
        <p>In the live service, bookings for fixed-date leisure activities are not subject to the 14-day right of withdrawal (§ 312g(2) No. 9 BGB). A 10% deposit is paid online; the remaining amount is paid on board in cash or by card.</p>
        <p>Free cancellation: Cancel at least 24 hours before departure to receive a full refund of your online deposit.</p>
        <p>Late cancellation or no-show: The online deposit is non-refundable.</p>
        <p>Weather-related cancellation: If the experience is cancelled by the operator due to bad weather, MOLOFY will assist with the applicable refund or rebooking.</p>
        <p>Cancellation or booking changes: Please contact MOLOFY for assistance.</p>`
    },
    privacy: {
      title: 'Privacy Policy',
      body: `<p>The details you enter are stored only in your own browser (localStorage) so that you can move between booking steps without losing them. Nothing is sent to a server.</p>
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
