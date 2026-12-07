/* =========================================================
   MOLOFY – Booking engine and booking-flow pages
   Availability is simulated (deterministic per boat + date) and
   every booking is stored only in the browser's localStorage.
   ========================================================= */
(function () {
  'use strict';

  const Molofy = (window.Molofy = window.Molofy || {});
  const { icon, escape, fmt, store, $, $$ } = Molofy;
  const D = Molofy.date;

  const DEPOSIT_RATE = 0.1;
  const BOOKING_WINDOW_MONTHS = 12;
  const FEW_PLACES_THRESHOLD = 3;

  /* ---------- Simulated availability ---------- */
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i += 1) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  Molofy.getAvailability = function (boat, iso) {
    const date = D.parse(iso);
    const today = D.today();
    if (!date || date <= today) return { status: 'past', free: 0 };
    if (date > D.addMonths(today, BOOKING_WINDOW_MONTHS)) return { status: 'past', free: 0 };

    const h = hash(`${boat.id}|${iso}`);
    const roll = h % 100;
    if (roll < 8) return { status: 'closed', free: 0 };
    if (roll < 18) return { status: 'full', free: 0 };
    const free = roll < 36 ? 1 + ((h >>> 8) % FEW_PLACES_THRESHOLD) : boat.capacity - ((h >>> 8) % 4);
    return { status: free <= FEW_PLACES_THRESHOLD ? 'few' : 'available', free };
  };

  /* ---------- Booking draft (persisted) ---------- */
  const EMPTY = { boatId: null, date: null, adults: 2, children: 0 };

  Molofy.booking = {
    get() {
      return Object.assign({}, EMPTY, store.get('booking') || {});
    },
    save(patch) {
      return store.set('booking', Object.assign(this.get(), patch, { updatedAt: Date.now() }));
    },
    clear() {
      store.remove('booking');
    },
    /* Start (or continue) a booking for a boat, carrying over guests and search date */
    startFor(boat, date) {
      const current = this.get();
      const search = store.get('search') || {};
      if (current.boatId !== boat.id) {
        let adults = search.guests || current.adults || 2;
        let children = search.guests ? 0 : current.children || 0;
        adults = Math.max(1, Math.min(adults, boat.capacity));
        children = Math.max(0, Math.min(children, boat.capacity - adults));
        const searchDateOk = search.date && Molofy.getAvailability(boat, search.date).free >= adults + children;
        this.save({
          boatId: boat.id,
          date: searchDateOk ? search.date : null,
          adults,
          children
        });
      }
      if (date) this.save({ date });
    },
    isComplete(draft, boat) {
      if (!boat || !draft.date) return false;
      const a = Molofy.getAvailability(boat, draft.date);
      return a.free >= draft.adults + draft.children && draft.adults >= 1;
    }
  };

  Molofy.guestText = (d) => {
    const parts = [fmt.plural(d.adults, 'Erwachsener', 'Erwachsene')];
    if (d.children) parts.push(fmt.plural(d.children, 'Kind', 'Kinder'));
    return parts.join(', ');
  };

  /* ---------- Pricing ---------- */
  Molofy.calcPrice = function (boat, draft) {
    const { priceAdult: adultPrice, priceChild: childPrice } = boat;
    const guests = draft.adults + draft.children;
    const lines = [];

    if (draft.adults) {
      lines.push({ label: fmt.plural(draft.adults, 'Erwachsener', 'Erwachsene'), detail: `${draft.adults} × ${fmt.money(adultPrice)}`, amount: draft.adults * adultPrice });
    }
    if (draft.children) {
      lines.push({ label: fmt.plural(draft.children, 'Kind', 'Kinder'), detail: `${draft.children} × ${fmt.money(childPrice)}`, amount: draft.children * childPrice });
    }

    const total = lines.reduce((sum, l) => sum + l.amount, 0);
    const deposit = Math.round(total * DEPOSIT_RATE);
    return { adultPrice, childPrice, guests, lines, total, deposit, onBoard: total - deposit };
  };

  /* ---------- Availability calendar ---------- */
  class Calendar {
    constructor(el, opts) {
      this.el = el;
      this.boat = opts.boat;
      this.selected = opts.selected || null;
      this.onSelect = opts.onSelect || function () {};
      this.compact = Boolean(opts.compact);

      const today = D.today();
      this.minMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      const last = D.addMonths(today, BOOKING_WINDOW_MONTHS);
      this.maxMonth = new Date(last.getFullYear(), last.getMonth(), 1);

      const start = D.parse(this.selected) || this.firstAvailable();
      this.view = new Date(start.getFullYear(), start.getMonth(), 1);

      this.el.addEventListener('click', (e) => this.handleClick(e));
      this.render();
    }

    firstAvailable() {
      const today = D.today();
      for (let i = 1; i < 120; i += 1) {
        const d = D.addDays(today, i);
        if (Molofy.getAvailability(this.boat, D.toISO(d)).free > 0) return d;
      }
      return D.addDays(today, 1);
    }

    select(iso) {
      this.selected = iso;
      const d = D.parse(iso);
      if (d) this.view = new Date(d.getFullYear(), d.getMonth(), 1);
      this.render();
    }

    handleClick(e) {
      const nav = e.target.closest('[data-cal]');
      if (nav && !nav.disabled) {
        const dir = nav.dataset.cal === 'next' ? 1 : -1;
        this.view = new Date(this.view.getFullYear(), this.view.getMonth() + dir, 1);
        this.render();
        const again = $(`[data-cal="${nav.dataset.cal}"]`, this.el);
        (again && !again.disabled ? again : $('[data-cal]:not([disabled])', this.el)).focus();
        return;
      }
      const day = e.target.closest('[data-date]');
      if (!day || day.disabled) return;
      this.selected = day.dataset.date;
      this.render();
      $(`[data-date="${this.selected}"]`, this.el).focus();
      this.onSelect(this.selected);
    }

    render() {
      const y = this.view.getFullYear();
      const m = this.view.getMonth();
      const offset = (new Date(y, m, 1).getDay() + 6) % 7;
      const days = new Date(y, m + 1, 0).getDate();
      const weekdays = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
      const label = this.view.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });

      let cells = '<span class="cal-empty"></span>'.repeat(offset);
      for (let d = 1; d <= days; d += 1) {
        const iso = D.toISO(new Date(y, m, d));
        const a = Molofy.getAvailability(this.boat, iso);
        const isSelected = iso === this.selected;
        const disabled = a.free === 0;
        let text = '';
        let status = '';
        if (a.status === 'past') status = 'nicht buchbar';
        else if (a.status === 'closed') { text = 'Keine Fahrt'; status = 'keine Fahrt an diesem Tag'; }
        else if (a.status === 'full') { text = '0 frei'; status = 'ausgebucht'; }
        else { text = `${a.free} frei`; status = text; }

        cells += `
          <button type="button" class="cal-day is-${a.status}${isSelected ? ' is-selected' : ''}" data-date="${iso}"
            ${disabled ? 'disabled' : ''} aria-pressed="${isSelected}"
            aria-label="${fmt.date(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}, ${status}">
            <span class="cal-num">${d}</span>${!this.compact && text ? `<span class="cal-free">${text}</span>` : ''}
          </button>`;
      }

      this.el.innerHTML = `
        <div class="cal${this.compact ? ' cal--compact' : ''}">
          <div class="cal-head">
            <button type="button" class="cal-nav" data-cal="prev" aria-label="Vorheriger Monat" ${this.view <= this.minMonth ? 'disabled' : ''}>${icon('chevron-left')}</button>
            <p class="cal-month" aria-live="polite">${label}</p>
            <button type="button" class="cal-nav" data-cal="next" aria-label="Nächster Monat" ${this.view >= this.maxMonth ? 'disabled' : ''}>${icon('chevron-right')}</button>
          </div>
          <div class="cal-grid">
            ${weekdays.map((w) => `<span class="cal-wd" aria-hidden="true">${w}</span>`).join('')}
            ${cells}
          </div>
          <ul class="cal-legend">
            <li><span class="dot dot--ok"></span>Verfügbar</li>
            <li><span class="dot dot--few"></span>Wenige Plätze</li>
            <li><span class="dot dot--full"></span>Ausgebucht</li>
          </ul>
        </div>`;
    }
  }
  Molofy.Calendar = Calendar;

  /* ---------- Shared flow UI ---------- */
  const STEPS = [
    { label: 'Boot wählen', href: 'boats.html' },
    { label: 'Datum & Gäste', href: 'booking.html' },
    { label: 'Ihre Daten', href: 'visitor-information.html' },
    { label: 'Prüfen & bestätigen', href: 'booking-summary.html' }
  ];

  Molofy.renderStepper = function (current) {
    const el = $('#flowStepper');
    if (!el) return;
    const draft = Molofy.booking.get();
    const gaps = STEPS.length - 1;
    el.style.setProperty('--progress', Math.min(current / gaps, 1));
    el.innerHTML = STEPS.map((step, i) => {
      const href = i === 0 && draft.boatId ? `boat-details.html?id=${draft.boatId}` : step.href;
      const state = i < current ? 'is-done' : i === current ? 'is-current' : '';
      const marker = `<span class="stepper__num">${i < current ? icon('check') : i + 1}</span><span class="stepper__label">${step.label}</span>`;
      const inner = i < current ? `<a href="${href}">${marker}</a>` : `<span ${i === current ? 'aria-current="step"' : ''}>${marker}</span>`;
      return `<li class="stepper__item ${state}" style="--p: ${i / gaps}">${inner}</li>`;
    }).join('');
  };

  function setBackLink(href, label) {
    const back = $('#backLink');
    if (!back) return;
    back.href = href;
    back.innerHTML = `${icon('arrow-left')} ${label}`;
  }

  function priceRows(price) {
    return price.lines.map((l) => `
      <div class="sum-row"><dt>${escape(l.label)} <small>${escape(l.detail)}</small></dt><dd>${fmt.money(l.amount)}</dd></div>`).join('');
  }

  function totalsHtml(price) {
    return `
      <dl class="sum-totals">
        <div class="sum-row sum-row--total"><dt>Gesamtpreis</dt><dd>${fmt.money(price.total)}</dd></div>
        <div class="sum-row"><dt>Anzahlung online (10 %)</dt><dd>${fmt.money(price.deposit)}</dd></div>
        <div class="sum-row"><dt>Vor Ort zu zahlen (bar oder Karte)</dt><dd>${fmt.money(price.onBoard)}</dd></div>
      </dl>
      <div class="sum-today"><span>Heute zu zahlen</span><strong>${fmt.money(price.deposit)}</strong></div>`;
  }

  /* Summary card used on the booking and visitor pages */
  Molofy.renderSummaryCard = function (boat, draft, opts = {}) {
    const price = Molofy.calcPrice(boat, draft);
    return `
      <div class="summary-card card">
        <div class="summary-card__media">
          <img src="${boat.image}" alt="${escape(boat.name)}">
          <span class="chip chip--glass">${escape(Molofy.typeLabel(boat.type))}</span>
        </div>
        <div class="summary-card__body">
          <h2 class="summary-card__title">${escape(boat.headline)}</h2>
          <dl class="sum-list">
            <div class="sum-row"><dt>Datum</dt><dd>${draft.date ? fmt.date(draft.date) : '<span class="muted">Datum wählen</span>'}</dd></div>
            <div class="sum-row"><dt>Gäste</dt><dd>${Molofy.guestText(draft)}</dd></div>
            <div class="sum-row"><dt>Uhrzeit</dt><dd>${escape(boat.time)}</dd></div>
            <div class="sum-row"><dt>Abfahrt</dt><dd>${escape(Molofy.locationLabel(boat.location))}</dd></div>
          </dl>
          <dl class="sum-lines">${priceRows(price)}</dl>
          ${totalsHtml(price)}
          <p class="sum-note">Die Preise können sich monatlich ändern. Der endgültige Preis wird bei der Buchung angezeigt. Alle Preise sind Endpreise, es fallen keine zusätzlichen Kosten an.</p>
          ${opts.editHref ? `<a class="link-btn sum-edit" href="${opts.editHref}">${icon('edit')} Buchung bearbeiten</a>` : ''}
          ${opts.action || ''}
        </div>
      </div>`;
  };

  function guardHtml(title, text, href, label, iconName) {
    return `
      <div class="state-card card">
        ${icon(iconName || 'compass', 'state-card__icon')}
        <h2>${title}</h2>
        <p>${text}</p>
        <a class="btn btn-gold" href="${href}">${label} ${icon('arrow-right')}</a>
      </div>`;
  }

  /* =========================================================
     BOOKING PAGE
     ========================================================= */
  Molofy.pages.booking = function () {
    const app = $('#bookingApp');
    Molofy.renderStepper(1);

    const urlBoat = Molofy.getBoat(Molofy.param('boat'));
    if (urlBoat) Molofy.booking.startFor(urlBoat);
    let draft = Molofy.booking.get();
    const boat = Molofy.getBoat(draft.boatId);

    if (!boat) {
      setBackLink('boats.html', 'Zurück zu den Booten');
      app.innerHTML = `
        <div class="section-head chooser-head">
          <span class="eyebrow">Boot auswählen</span>
          <h2 class="section-title">Welches Boot möchten Sie <em>buchen?</em></h2>
          <p class="section-text">Wählen Sie eines unserer Erlebnisse, um Ihre Buchung zu starten.</p>
        </div>
        <div class="boat-grid">${Molofy.boats.map((b) => Molofy.renderBoatCard(b, { book: true })).join('')}</div>`;
      Molofy.renderStepper(0);
      return;
    }

    setBackLink(Molofy.boatUrl(boat), 'Zurück zu den Bootsdetails');

    /* Sanitise stored values (e.g. a date that has passed since last visit) */
    if (draft.date && Molofy.getAvailability(boat, draft.date).free === 0) {
      draft = Molofy.booking.save({ date: null });
      Molofy.toast('Ihr zuvor gewähltes Datum ist nicht mehr verfügbar. Bitte wählen Sie ein neues.', 'info');
    }

    const guestRow = (key, label, ages) => `
      <div class="guest-row">
        <div class="counter">
          <button type="button" class="counter__btn" data-guest="${key}" data-dir="-1" aria-label="${label} verringern">${icon('minus')}</button>
          <div class="counter__value">
            <output id="${key}Out" aria-live="polite">${draft[key]}</output>
            <span>${label}</span>
            <small>(${ages})</small>
          </div>
          <button type="button" class="counter__btn" data-guest="${key}" data-dir="1" aria-label="${label} erhöhen">${icon('plus')}</button>
        </div>
        <p class="guest-price" id="${key}Price"></p>
      </div>`;

    app.innerHTML = `
      <div class="flow-layout">
        <div class="flow-main">
          <section class="card step-card" id="stepDate" aria-labelledby="stepDateTitle">
            <span class="step-label">Schritt 1</span>
            <h2 class="step-title" id="stepDateTitle">Datum wählen</h2>
            <div id="bookingCalendar"></div>
            <p class="step-error" id="dateError" role="alert" hidden></p>
            <div class="time-block">
              <h3 class="block-title">Uhrzeit &amp; Dauer</h3>
              <p class="time-info">${icon('clock')}<strong>${escape(boat.time)}</strong><span>${escape(boat.duration)}</span></p>
            </div>
          </section>

          <section class="card step-card" id="stepGuests" aria-labelledby="stepGuestsTitle">
            <span class="step-label">Schritt 2</span>
            <h2 class="step-title" id="stepGuestsTitle">Wie viele Gäste?</h2>
            ${guestRow('adults', 'Erwachsene', '9–99 J.')}
            ${guestRow('children', 'Kinder', '2–8 J.')}
            <p class="hint" id="guestNote"></p>
            <p class="step-error" id="guestError" role="alert" hidden></p>
          </section>

          <div class="flow-actions">
            <a class="btn btn-ghost" href="${Molofy.boatUrl(boat)}">${icon('arrow-left')} Bootsdetails</a>
          </div>
        </div>
        <aside class="flow-aside" id="summaryAside"></aside>
      </div>`;

    const dateError = $('#dateError');
    const guestError = $('#guestError');

    const maxGuests = () => {
      const free = draft.date ? Molofy.getAvailability(boat, draft.date).free : boat.capacity;
      return Math.min(boat.capacity, free);
    };

    const showError = (el, msg) => {
      el.innerHTML = msg ? `${icon('alert')}${msg}` : '';
      el.hidden = !msg;
      el.closest('.step-card').classList.toggle('has-error', Boolean(msg));
    };

    const update = () => {
      const price = Molofy.calcPrice(boat, draft);
      const total = draft.adults + draft.children;
      const max = maxGuests();

      $('#adultsOut').textContent = draft.adults;
      $('#childrenOut').textContent = draft.children;
      $('#adultsPrice').textContent = `${fmt.money(price.adultPrice)} pro Person`;
      $('#childrenPrice').textContent = `${fmt.money(price.childPrice)} pro Kind`;
      $('[data-guest="adults"][data-dir="-1"]').disabled = draft.adults <= 1;
      $('[data-guest="children"][data-dir="-1"]').disabled = draft.children <= 0;
      $$('[data-dir="1"]').forEach((b) => { b.disabled = total >= max; });

      $('#guestNote').innerHTML = `${icon('users')}<span>Max. ${boat.capacity} Gäste insgesamt${draft.date ? ` · <strong>${max} ${max === 1 ? 'Platz' : 'Plätze'} frei</strong> am ${fmt.dateShort(draft.date)}` : ''}</span>`;
      if (total > max) {
        showError(guestError, `Nur noch ${max} ${max === 1 ? 'Platz ist' : 'Plätze sind'} an diesem Datum frei. Bitte reduzieren Sie die Gästezahl oder wählen Sie ein anderes Datum.`);
      } else if (!guestError.hidden) {
        showError(guestError, '');
      }

      $('#summaryAside').innerHTML = Molofy.renderSummaryCard(boat, draft, {
        action: `<button type="button" class="btn btn-gold btn-block btn-lg" data-continue>Weiter ${icon('arrow-right')}</button>`
      });
    };

    new Calendar($('#bookingCalendar'), {
      boat,
      selected: draft.date,
      onSelect(iso) {
        draft = Molofy.booking.save({ date: iso });
        showError(dateError, '');
        update();
      }
    });

    app.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-guest]');
      if (btn) {
        const key = btn.dataset.guest;
        const dir = Number(btn.dataset.dir);
        const next = draft[key] + dir;
        const total = draft.adults + draft.children + dir;
        if (next < (key === 'adults' ? 1 : 0) || (dir > 0 && total > maxGuests())) return;
        draft = Molofy.booking.save({ [key]: next });
        update();
        return;
      }
      if (e.target.closest('[data-continue]')) proceed();
    });

    function proceed() {
      let firstError = null;
      if (!draft.date) {
        showError(dateError, 'Bitte wählen Sie ein Datum für Ihre Fahrt.');
        firstError = firstError || $('#stepDate');
      }
      const total = draft.adults + draft.children;
      if (draft.adults < 1) {
        showError(guestError, 'Für jede Buchung ist mindestens ein Erwachsener erforderlich.');
        firstError = firstError || $('#stepGuests');
      } else if (draft.date && total > maxGuests()) {
        firstError = firstError || $('#stepGuests');
      }
      if (firstError) {
        Molofy.toast('Bitte vervollständigen Sie die markierten Schritte, um fortzufahren.', 'error');
        firstError.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      Molofy.booking.save({});
      window.location.href = 'visitor-information.html';
    }

    update();
  };

  /* =========================================================
     VISITOR INFORMATION PAGE
     ========================================================= */
  Molofy.pages.visitor = function () {
    Molofy.renderStepper(2);
    setBackLink('booking.html', 'Zurück zu Datum & Gäste');

    const draft = Molofy.booking.get();
    const boat = Molofy.getBoat(draft.boatId);
    const layout = $('#visitorLayout');

    if (!Molofy.booking.isComplete(draft, boat)) {
      layout.innerHTML = boat
        ? guardHtml('Ihre Buchung ist noch nicht vollständig', 'Bitte wählen Sie ein Datum und die Anzahl der Gäste, bevor Sie Ihre Daten eingeben.', 'booking.html', 'Zurück zur Buchung', 'calendar')
        : guardHtml('Keine laufende Buchung', 'Wählen Sie ein Boot, um Ihre Buchung zu starten. Das dauert nur eine Minute.', 'boats.html', 'Unsere Boote entdecken', 'ship');
      return;
    }

    $('#bookingOverview').innerHTML = Molofy.renderSummaryCard(boat, draft, { editHref: 'booking.html' });
    $('#visitorCount').value = `${Molofy.guestText(draft)} (${draft.adults + draft.children} insgesamt)`;

    const form = $('#visitorForm');
    const saved = store.get('visitor') || {};
    Object.keys(Molofy.schemas.visitor).forEach((name) => {
      const el = form.elements[name];
      if (!el || saved[name] == null) return;
      if (el.type === 'checkbox') el.checked = Boolean(saved[name]);
      else el.value = saved[name];
    });

    const validator = new Molofy.FormValidator(form, {
      schema: Molofy.schemas.visitor,
      onSubmit(data) {
        store.set('visitor', data);
        window.location.href = 'booking-summary.html';
      }
    });

    /* Autosave so going back and forth never loses what was typed */
    const autosave = () => store.set('visitor', validator.getData());
    form.addEventListener('input', autosave);
    form.addEventListener('change', autosave);
  };

  /* =========================================================
     BOOKING SUMMARY / CONFIRMATION PAGE
     ========================================================= */
  function generateReference(isoDate) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const random = new Uint32Array(5);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(random);
    else random.forEach((_, i) => { random[i] = Math.floor(Math.random() * 1e9); });
    const code = Array.from(random, (n) => chars[n % chars.length]).join('');
    return `MLF-${isoDate.replace(/-/g, '').slice(2)}-${code}`;
  }

  function detailRow(label, value) {
    return `<div class="info-row"><dt>${label}</dt><dd>${value}</dd></div>`;
  }

  function visitorRows(v) {
    return [
      detailRow('Name', escape(`${v.firstName} ${v.lastName}`)),
      detailRow('E-Mail', escape(v.email)),
      detailRow('Telefon', escape(v.phone)),
      detailRow('Adresse', `${escape(v.street)}<br>${escape(v.postalCity)}<br>${escape(v.country)}`),
      detailRow('Wie haben Sie von uns erfahren?', escape(v.referral)),
      detailRow('Besondere Wünsche', v.requests ? escape(v.requests).replace(/\n/g, '<br>') : '<span class="muted">Keine</span>'),
      detailRow('Newsletter', v.newsletter ? 'Ja, senden Sie mir neue Erlebnisse (Double-Opt-in)' : 'Nein')
    ].join('');
  }

  function bookingRows(boat, draft, price) {
    return [
      detailRow('Datum', `<strong>${fmt.date(draft.date)}</strong>`),
      detailRow('Uhrzeit', `${escape(boat.time)} <span class="muted">(${escape(boat.duration)})</span>`),
      detailRow('Gäste', `${Molofy.guestText(draft)} <span class="muted">· ${price.guests} insgesamt</span>`),
      detailRow('Abfahrt', escape(boat.specs['Abfahrt']))
    ].join('');
  }

  function boatBlock(boat) {
    return `
      <div class="review-boat">
        <img src="${boat.image}" alt="${escape(boat.name)}">
        <div>
          <span class="badge-navy">${escape(Molofy.typeLabel(boat.type))}</span>
          <h3>${escape(boat.name)}</h3>
          <p>${escape(boat.headline)}</p>
          <ul class="review-boat__meta">
            <li>${icon('map-pin')}${escape(boat.specs['Abfahrt'])}</li>
            <li>${icon('ship')}${escape(boat.vessel)} · bis zu ${boat.capacity} Gäste</li>
          </ul>
        </div>
      </div>`;
  }

  Molofy.pages.summary = function () {
    const app = $('#summaryApp');
    const confirmation = store.get('confirmation');
    const ref = Molofy.param('ref');
    const draft = Molofy.booking.get();
    const boat = Molofy.getBoat(draft.boatId);
    const visitor = store.get('visitor');
    const visitorOk = visitor && Molofy.validateData(visitor, Molofy.schemas.visitor);
    const bookingOk = Molofy.booking.isComplete(draft, boat);

    if (confirmation && (ref === confirmation.reference || !draft.boatId)) {
      renderConfirmed(confirmation);
    } else if (bookingOk && visitorOk) {
      renderReview();
    } else if (bookingOk) {
      Molofy.renderStepper(2);
      setBackLink('visitor-information.html', 'Zurück zu Ihren Daten');
      app.innerHTML = guardHtml('Wir benötigen noch Ihre Kontaktdaten', 'Bitte füllen Sie das Formular mit den Gästedaten aus, damit wir Ihre abschließende Übersicht vorbereiten können.', 'visitor-information.html', 'Ihre Daten eingeben', 'user');
    } else {
      Molofy.renderStepper(boat ? 1 : 0);
      setBackLink(boat ? 'booking.html' : 'boats.html', 'Zurück');
      app.innerHTML = boat
        ? guardHtml('Ihre Buchung ist noch nicht vollständig', 'Bitte wählen Sie zuerst ein verfügbares Datum und die Anzahl der Gäste.', 'booking.html', 'Zurück zur Buchung', 'calendar')
        : guardHtml('Keine laufende Buchung', 'Wählen Sie ein Boot, um Ihre Buchung zu starten. Das dauert nur eine Minute.', 'boats.html', 'Unsere Boote entdecken', 'ship');
    }

    function renderReview() {
      Molofy.renderStepper(3);
      setBackLink('visitor-information.html', 'Zurück zu Ihren Daten');
      const price = Molofy.calcPrice(boat, draft);

      app.innerHTML = `
        <div class="flow-layout">
          <div class="flow-main">
            <section class="card review-card">
              <span class="step-label">Schritt 4 · Abschließende Vorschau</span>
              <h2 class="step-title">Bitte prüfen Sie Ihre Buchung</h2>
              <p class="muted">Prüfen Sie alle Angaben, bevor Sie bestätigen. Sie können noch alles ändern.</p>
              ${boatBlock(boat)}
            </section>

            <section class="card review-card">
              <header class="review-head">
                <h3>${icon('calendar')}Buchungsdetails</h3>
                <a class="link-btn" href="booking.html">${icon('edit')} Bearbeiten</a>
              </header>
              <dl class="info-list">${bookingRows(boat, draft, price)}</dl>
            </section>

            <section class="card review-card">
              <header class="review-head">
                <h3>${icon('user')}Gästedaten</h3>
                <a class="link-btn" href="visitor-information.html">${icon('edit')} Bearbeiten</a>
              </header>
              <dl class="info-list">${visitorRows(visitor)}</dl>
            </section>

            <section class="card review-card">
              <header class="review-head"><h3>${icon('cloud-sun')}Wetter &amp; Stornierung</h3></header>
              <ul class="policy-list">${boat.policy.map((p) => `<li>${icon('check')}${escape(p)}</li>`).join('')}</ul>
            </section>
          </div>

          <aside class="flow-aside">
            <div class="summary-card card">
              <div class="summary-card__body">
                <h2 class="summary-card__title">Preisübersicht</h2>
                <dl class="sum-list">
                  <div class="sum-row"><dt>Datum</dt><dd>${fmt.date(draft.date)}</dd></div>
                  <div class="sum-row"><dt>Gäste</dt><dd>${Molofy.guestText(draft)}</dd></div>
                  <div class="sum-row"><dt>Uhrzeit</dt><dd>${escape(boat.time)}</dd></div>
                </dl>
                <dl class="sum-lines">${priceRows(price)}</dl>
                ${totalsHtml(price)}
                <button type="button" class="btn btn-gold btn-block btn-lg" id="confirmBtn">Buchung bestätigen</button>
                <p class="legal">Mit Ihrer Buchung akzeptieren Sie unsere <button type="button" class="link-btn" data-dialog="terms">Allgemeinen Geschäftsbedingungen</button> und unsere <button type="button" class="link-btn" data-dialog="privacy">Datenschutzerklärung</button>.</p>
                <p class="legal">Für Freizeitdienstleistungen mit festem Termin besteht kein 14-tägiges Widerrufsrecht (§ 312g Abs. 2 Nr. 9 BGB). Mit Ihrem Klick stimmen Sie ausdrücklich der sofortigen und vollständigen Erbringung der Buchungs- und Vermittlungsleistung zu und nehmen zur Kenntnis, dass Ihr Widerrufsrecht dadurch erlischt (§ 356 Abs. 4 BGB).</p>
              </div>
            </div>
          </aside>
        </div>`;

      const btn = $('#confirmBtn');
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        btn.disabled = true;
        btn.classList.add('is-loading');
        btn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Wird bestätigt …';
        setTimeout(() => {
          const record = {
            reference: generateReference(draft.date),
            confirmedAt: new Date().toISOString(),
            boatId: boat.id,
            booking: draft,
            visitor,
            price
          };
          store.set('confirmation', record);
          Molofy.booking.clear();
          store.remove('visitor');
          window.history.replaceState(null, '', `booking-summary.html?ref=${record.reference}`);
          renderConfirmed(record);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 900);
      });
    }

    function renderConfirmed(record) {
      const cBoat = Molofy.getBoat(record.boatId);
      if (!cBoat) {
        app.innerHTML = guardHtml('Buchung nicht gefunden', 'Diese Buchung konnte nicht geladen werden.', 'index.html', 'Zurück zur Startseite');
        return;
      }
      Molofy.renderStepper(4);
      setBackLink('index.html', 'Zurück zur Startseite');
      $('.flow-title').textContent = 'Buchung bestätigt';
      document.title = `Buchung ${record.reference} – MOLOFY`;

      const v = record.visitor;
      const p = record.price;
      const b = record.booking;
      const leadGuest = `${v.firstName} ${v.lastName}`;
      const boardingTime = cBoat.time.split('–')[0].trim();
      const qr = Molofy.qr([
        'MOLOFY BORDKARTE (DEMO)',
        `Buchungsnummer: ${record.reference}`,
        `Boot: ${cBoat.name}`,
        `Datum und Uhrzeit: ${fmt.date(b.date)}, ${boardingTime} Uhr`,
        `Gäste: ${Molofy.guestText(b)}`,
        `Hauptgast: ${leadGuest}`
      ].join('\n'));

      app.innerHTML = `
        <section class="confirm-hero card">
          <div class="confirm-icon" aria-hidden="true">
            <svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg>
          </div>
          <span class="step-label">Buchung bestätigt</span>
          <h2 class="confirm-title">Vielen Dank, ${escape(v.firstName)}! Ihr Tag auf dem Wasser ist gebucht.</h2>
          <p class="confirm-text">Wir haben Ihre Buchung für <strong>${escape(cBoat.name)}</strong> am <strong>${fmt.date(b.date)}</strong> erhalten. Eine Bestätigung würde an <strong>${escape(v.email)}</strong> gesendet.</p>
          <div class="ref-box">
            <span>Buchungsnummer</span>
            <strong id="refCode">${record.reference}</strong>
            <button type="button" class="btn btn-light btn-sm" id="copyRef">${icon('copy')} Kopieren</button>
          </div>
        </section>

        <section class="card boarding-pass" aria-labelledby="passTitle">
          <div class="boarding-pass__qr">${Molofy.qrSvg(qr, `QR-Code zur Bordkarte für Buchung ${record.reference}`)}</div>
          <div class="boarding-pass__body">
            <span class="step-label">${icon('scan')} Bordkarte</span>
            <h3 id="passTitle">Zeigen Sie diesen QR-Code beim Einsteigen vor</h3>
            <p class="muted">Die Crew scannt ihn am Treffpunkt, um Ihre Gruppe einzuchecken. Speichern Sie ihn auf Ihrem Smartphone oder drucken Sie diese Seite aus.</p>
            <dl class="pass-list">
              <div><dt>Buchungsnummer</dt><dd>${record.reference}</dd></div>
              <div><dt>Datum</dt><dd>${fmt.dateShort(b.date)}</dd></div>
              <div><dt>Einstieg</dt><dd>${escape(boardingTime)}</dd></div>
              <div><dt>Gäste</dt><dd>${p.guests}</dd></div>
              <div><dt>Hauptgast</dt><dd>${escape(leadGuest)}</dd></div>
            </dl>
            <a class="btn btn-gold btn-sm" href="${Molofy.qrPng(qr, 12)}" download="molofy-boarding-${record.reference}.png">${icon('download')} QR-Code herunterladen</a>
          </div>
        </section>

        <div class="confirm-grid">
          <section class="card review-card">
            <header class="review-head"><h3>${icon('ship')}Gewähltes Boot</h3></header>
            ${boatBlock(cBoat)}
          </section>

          <section class="card review-card">
            <header class="review-head"><h3>${icon('calendar')}Buchungsdetails</h3></header>
            <dl class="info-list">${bookingRows(cBoat, b, p)}</dl>
          </section>

          <section class="card review-card">
            <header class="review-head"><h3>${icon('user')}Kontaktdaten</h3></header>
            <dl class="info-list">
              ${detailRow('Name', escape(`${v.firstName} ${v.lastName}`))}
              ${detailRow('E-Mail', escape(v.email))}
              ${detailRow('Telefon', escape(v.phone))}
              ${detailRow('Adresse', `${escape(v.street)}, ${escape(v.postalCity)}, ${escape(v.country)}`)}
              ${v.requests ? detailRow('Besondere Wünsche', escape(v.requests).replace(/\n/g, '<br>')) : ''}
            </dl>
          </section>

          <section class="card review-card">
            <header class="review-head"><h3>${icon('wallet')}Preisübersicht</h3></header>
            <dl class="sum-lines">${priceRows(p)}</dl>
            <dl class="sum-totals">
              <div class="sum-row sum-row--total"><dt>Gesamtbetrag der Buchung</dt><dd>${fmt.money(p.total)}</dd></div>
              <div class="sum-row"><dt>Anzahlung (online bezahlt)</dt><dd>${fmt.money(p.deposit)}</dd></div>
              <div class="sum-row sum-row--due"><dt>Vor Ort zu zahlen (bar oder Karte)</dt><dd>${fmt.money(p.onBoard)}</dd></div>
            </dl>
          </section>
        </div>

        <section class="card next-steps">
          <h3>Wie geht es weiter?</h3>
          <ol>
            <li><span>${icon('mail')}</span><div><strong>Prüfen Sie Ihr Postfach</strong><p>Ihre Buchungsbestätigung und die Angaben zum Treffpunkt würden per E-Mail eintreffen.</p></div></li>
            <li><span>${icon('map-pin')}</span><div><strong>20 Minuten früher da sein</strong><p>Der genaue Treffpunkt in ${escape(Molofy.locationLabel(cBoat.location))} wird 24 Stunden vor der Abfahrt mitgeteilt. Seien Sie vor ${escape(boardingTime)} da und zeigen Sie Ihren QR-Code zum Einsteigen vor.</p></div></li>
            <li><span>${icon('wallet')}</span><div><strong>Den Rest vor Ort bezahlen</strong><p>${fmt.money(p.onBoard)} bar oder mit Karte. Bringen Sie Badebekleidung, ein Handtuch und Sonnenschutz mit.</p></div></li>
          </ol>
        </section>

        <div class="confirm-actions">
          <a class="btn btn-gold btn-lg" href="index.html">${icon('arrow-left')} Zurück zur Startseite</a>
          <button type="button" class="btn btn-outline btn-lg" data-print>${icon('printer')} Übersicht drucken</button>
          <a class="btn btn-ghost btn-lg" href="boats.html">Weiteres Erlebnis buchen</a>
        </div>`;

      $('[data-print]', app).addEventListener('click', () => window.print());
      $('#copyRef').addEventListener('click', () => {
        const done = () => Molofy.toast('Buchungsnummer kopiert.', 'success');
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(record.reference).then(done, () => {});
        else {
          const range = document.createRange();
          range.selectNodeContents($('#refCode'));
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
          try { document.execCommand('copy'); done(); } catch (e) { /* ignore */ }
          sel.removeAllRanges();
        }
      });
    }
  };
})();
