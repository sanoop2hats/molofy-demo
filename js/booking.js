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
  const EMPTY = { boatId: null, date: null, slotId: null, adults: 2, children: 0, extras: [] };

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
          slotId: boat.slots[0].id,
          adults,
          children,
          extras: []
        });
      }
      if (date) this.save({ date });
    },
    isComplete(draft, boat) {
      if (!boat || !draft.date) return false;
      const a = Molofy.getAvailability(boat, draft.date);
      return a.free >= draft.adults + draft.children && draft.adults >= 1 &&
        boat.slots.some((s) => s.id === draft.slotId);
    }
  };

  Molofy.guestText = (d) => {
    const parts = [fmt.plural(d.adults, 'adult', 'adults')];
    if (d.children) parts.push(fmt.plural(d.children, 'child', 'children'));
    return parts.join(', ');
  };

  /* ---------- Pricing ---------- */
  Molofy.calcPrice = function (boat, draft) {
    const slot = boat.slots.find((s) => s.id === draft.slotId) || boat.slots[0];
    const adultPrice = Math.round(boat.priceAdult * slot.factor);
    const childPrice = Math.round(boat.priceChild * slot.factor);
    const guests = draft.adults + draft.children;
    const lines = [];

    if (draft.adults) {
      lines.push({ label: fmt.plural(draft.adults, 'Adult', 'Adults'), detail: `${draft.adults} × ${fmt.money(adultPrice)}`, amount: draft.adults * adultPrice });
    }
    if (draft.children) {
      lines.push({ label: fmt.plural(draft.children, 'Child', 'Children'), detail: `${draft.children} × ${fmt.money(childPrice)}`, amount: draft.children * childPrice });
    }
    boat.extras.filter((x) => (draft.extras || []).includes(x.id)).forEach((x) => {
      const perPerson = x.per === 'person';
      lines.push({
        label: x.label,
        detail: perPerson ? `${guests} × ${fmt.money(x.price)}` : 'per booking',
        amount: perPerson ? x.price * guests : x.price,
        extra: true
      });
    });

    const total = lines.reduce((sum, l) => sum + l.amount, 0);
    const deposit = Math.round(total * DEPOSIT_RATE);
    return { slot, adultPrice, childPrice, guests, lines, total, deposit, onBoard: total - deposit };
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
      const weekdays = this.compact ? ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const label = this.view.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

      let cells = '<span class="cal-empty"></span>'.repeat(offset);
      for (let d = 1; d <= days; d += 1) {
        const iso = D.toISO(new Date(y, m, d));
        const a = Molofy.getAvailability(this.boat, iso);
        const isSelected = iso === this.selected;
        const disabled = a.free === 0;
        let text = '';
        let status = '';
        if (a.status === 'past') status = 'not bookable';
        else if (a.status === 'closed') { text = 'No tour'; status = 'no tour on this day'; }
        else if (a.status === 'full') { text = '0 free'; status = 'fully booked'; }
        else { text = `${a.free} free`; status = `${a.free} ${a.free === 1 ? 'place' : 'places'} free`; }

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
            <button type="button" class="cal-nav" data-cal="prev" aria-label="Previous month" ${this.view <= this.minMonth ? 'disabled' : ''}>${icon('chevron-left')}</button>
            <p class="cal-month" aria-live="polite">${label}</p>
            <button type="button" class="cal-nav" data-cal="next" aria-label="Next month" ${this.view >= this.maxMonth ? 'disabled' : ''}>${icon('chevron-right')}</button>
          </div>
          <div class="cal-grid">
            ${weekdays.map((w) => `<span class="cal-wd" aria-hidden="true">${w}</span>`).join('')}
            ${cells}
          </div>
          <ul class="cal-legend">
            <li><span class="dot dot--ok"></span>Available</li>
            <li><span class="dot dot--few"></span>Few places</li>
            <li><span class="dot dot--full"></span>Fully booked</li>
          </ul>
        </div>`;
    }
  }
  Molofy.Calendar = Calendar;

  /* ---------- Shared flow UI ---------- */
  const STEPS = [
    { label: 'Choose boat', href: 'index.html#boats' },
    { label: 'Date & guests', href: 'booking.html' },
    { label: 'Your details', href: 'visitor-information.html' },
    { label: 'Review & confirm', href: 'booking-summary.html' }
  ];

  Molofy.renderStepper = function (current) {
    const el = $('#flowStepper');
    if (!el) return;
    const draft = Molofy.booking.get();
    el.innerHTML = STEPS.map((step, i) => {
      const href = i === 0 && draft.boatId ? `boat-details.html?id=${draft.boatId}` : step.href;
      const state = i < current ? 'is-done' : i === current ? 'is-current' : '';
      const marker = `<span class="stepper__num">${i < current ? icon('check') : i + 1}</span><span class="stepper__label">${step.label}</span>`;
      return `<li class="stepper__item ${state}">${i < current ? `<a href="${href}">${marker}</a>` : `<span ${i === current ? 'aria-current="step"' : ''}>${marker}</span>`}</li>`;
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
      <div class="sum-row${l.extra ? ' is-extra' : ''}"><dt>${escape(l.label)} <small>${escape(l.detail)}</small></dt><dd>${fmt.money(l.amount)}</dd></div>`).join('');
  }

  function totalsHtml(price) {
    return `
      <dl class="sum-totals">
        <div class="sum-row sum-row--total"><dt>Total price</dt><dd>${fmt.money(price.total)}</dd></div>
        <div class="sum-row"><dt>Deposit online (10%)</dt><dd>${fmt.money(price.deposit)}</dd></div>
        <div class="sum-row"><dt>On board (cash or card)</dt><dd>${fmt.money(price.onBoard)}</dd></div>
      </dl>
      <div class="sum-today"><span>Pay today</span><strong>${fmt.money(price.deposit)}</strong></div>`;
  }

  /* Summary card used on the booking and visitor pages */
  Molofy.renderSummaryCard = function (boat, draft, opts = {}) {
    const price = Molofy.calcPrice(boat, draft);
    const slot = price.slot;
    return `
      <div class="summary-card card">
        <div class="summary-card__media">
          <img src="${boat.image}" alt="${escape(boat.name)}">
          <span class="chip chip--glass">${escape(Molofy.typeLabel(boat.type))}</span>
        </div>
        <div class="summary-card__body">
          <h2 class="summary-card__title">${escape(boat.headline)}</h2>
          <dl class="sum-list">
            <div class="sum-row"><dt>Date</dt><dd>${draft.date ? fmt.date(draft.date) : '<span class="muted">Select a date</span>'}</dd></div>
            <div class="sum-row"><dt>Guests</dt><dd>${Molofy.guestText(draft)}</dd></div>
            <div class="sum-row"><dt>Time</dt><dd>${escape(slot.time)}${boat.slots.length > 1 ? ` <small>${escape(slot.label)}</small>` : ''}</dd></div>
            <div class="sum-row"><dt>Departure</dt><dd>${escape(Molofy.locationLabel(boat.location))}</dd></div>
            <div class="sum-row"><dt>Provider</dt><dd>${escape(boat.provider)}</dd></div>
          </dl>
          <dl class="sum-lines">${priceRows(price)}</dl>
          ${totalsHtml(price)}
          <p class="sum-note">Prices may change monthly. The final price is shown at booking. All prices are final — there are no additional charges.</p>
          ${opts.editHref ? `<a class="link-btn sum-edit" href="${opts.editHref}">${icon('edit')} Edit booking</a>` : ''}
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
      setBackLink('index.html#boats', 'Back to all boats');
      app.innerHTML = `
        <div class="section-head chooser-head">
          <span class="eyebrow">Choose your boat</span>
          <h2 class="section-title">Which boat would you like <em>to book?</em></h2>
          <p class="section-text">Choose one of our experiences to start your booking.</p>
        </div>
        <div class="boat-grid">${Molofy.boats.map((b) => Molofy.renderBoatCard(b, { book: true })).join('')}</div>`;
      Molofy.renderStepper(0);
      return;
    }

    setBackLink(Molofy.boatUrl(boat), 'Back to boat details');

    /* Sanitise stored values (e.g. a date that has passed since last visit) */
    const fixes = {};
    if (!boat.slots.some((s) => s.id === draft.slotId)) fixes.slotId = boat.slots[0].id;
    fixes.extras = (draft.extras || []).filter((id) => boat.extras.some((x) => x.id === id));
    if (draft.date && Molofy.getAvailability(boat, draft.date).free === 0) {
      fixes.date = null;
      Molofy.toast('Your previously selected date is no longer available. Please pick a new one.', 'info');
    }
    draft = Molofy.booking.save(fixes);

    const slotCards = boat.slots.map((s) => `
      <label class="option-card">
        <input type="radio" name="slot" value="${s.id}" ${s.id === draft.slotId ? 'checked' : ''}>
        <span class="option-card__body">
          <strong>${escape(s.label)}</strong>
          <span>${icon('clock')}${escape(s.time)}</span>
          <small>${escape(s.duration)} · ${fmt.money(boat.priceAdult * s.factor)} per adult</small>
        </span>
        <span class="option-card__check">${icon('check')}</span>
      </label>`).join('');

    const extraCards = boat.extras.map((x) => `
      <label class="option-card option-card--extra">
        <input type="checkbox" name="extras" value="${x.id}" ${draft.extras.includes(x.id) ? 'checked' : ''}>
        <span class="option-card__body">
          <strong>${escape(x.label)}</strong>
          <small>${escape(x.note)}</small>
        </span>
        <span class="option-card__price">+${fmt.money(x.price)}<small>${x.per === 'person' ? '/ person' : '/ booking'}</small></span>
        <span class="option-card__check">${icon('check')}</span>
      </label>`).join('');

    const guestRow = (key, label, singular, ages) => `
      <div class="guest-row">
        <div class="counter">
          <button type="button" class="counter__btn" data-guest="${key}" data-dir="-1" aria-label="Remove one ${singular}">${icon('minus')}</button>
          <div class="counter__value">
            <output id="${key}Out" aria-live="polite">${draft[key]}</output>
            <span>${label}</span>
            <small>(${ages})</small>
          </div>
          <button type="button" class="counter__btn" data-guest="${key}" data-dir="1" aria-label="Add one ${singular}">${icon('plus')}</button>
        </div>
        <p class="guest-price" id="${key}Price"></p>
      </div>`;

    app.innerHTML = `
      <div class="flow-layout">
        <div class="flow-main">
          <section class="card step-card" id="stepDate" aria-labelledby="stepDateTitle">
            <span class="step-label">Step 1</span>
            <h2 class="step-title" id="stepDateTitle">Choose your date</h2>
            <div id="bookingCalendar"></div>
            <p class="step-error" id="dateError" role="alert" hidden></p>
            <div class="slot-block">
              <h3 class="block-title">Time &amp; duration</h3>
              <div class="option-grid" role="radiogroup" aria-label="Time and duration">${slotCards}</div>
              ${boat.slots.length === 1 ? `<p class="hint">${icon('info')}This experience runs at a fixed time.</p>` : ''}
            </div>
          </section>

          <section class="card step-card" id="stepGuests" aria-labelledby="stepGuestsTitle">
            <span class="step-label">Step 2</span>
            <h2 class="step-title" id="stepGuestsTitle">How many guests?</h2>
            ${guestRow('adults', 'Adults', 'adult', '9–99 y.')}
            ${guestRow('children', 'Children', 'child', '2–8 y.')}
            <p class="hint" id="guestNote"></p>
            <p class="step-error" id="guestError" role="alert" hidden></p>
          </section>

          ${boat.extras.length ? `
          <section class="card step-card" aria-labelledby="stepExtrasTitle">
            <span class="step-label">Optional</span>
            <h2 class="step-title" id="stepExtrasTitle">Make it extra special</h2>
            <div class="option-grid option-grid--extras">${extraCards}</div>
          </section>` : ''}

          <div class="flow-actions">
            <a class="btn btn-ghost" href="${Molofy.boatUrl(boat)}">${icon('arrow-left')} Boat details</a>
            <button type="button" class="btn btn-gold btn-lg" data-continue>Continue to visitor information ${icon('arrow-right')}</button>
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
      $('#adultsPrice').textContent = `${fmt.money(price.adultPrice)} per person`;
      $('#childrenPrice').textContent = `${fmt.money(price.childPrice)} per child`;
      $('[data-guest="adults"][data-dir="-1"]').disabled = draft.adults <= 1;
      $('[data-guest="children"][data-dir="-1"]').disabled = draft.children <= 0;
      $$('[data-dir="1"]').forEach((b) => { b.disabled = total >= max; });

      $('#guestNote').innerHTML = `${icon('users')}<span>Max. ${boat.capacity} guests in total${draft.date ? ` · <strong>${max} ${max === 1 ? 'place' : 'places'} left</strong> on ${fmt.dateShort(draft.date)}` : ''}</span>`;
      if (total > max) {
        showError(guestError, `Only ${max} ${max === 1 ? 'place is' : 'places are'} left on this date. Please reduce the number of guests or choose another date.`);
      } else if (!guestError.hidden) {
        showError(guestError, '');
      }

      $('#summaryAside').innerHTML = Molofy.renderSummaryCard(boat, draft, {
        action: `<button type="button" class="btn btn-gold btn-block btn-lg" data-continue>Continue ${icon('arrow-right')}</button>`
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

    app.addEventListener('change', (e) => {
      if (e.target.name === 'slot') draft = Molofy.booking.save({ slotId: e.target.value });
      if (e.target.name === 'extras') {
        draft = Molofy.booking.save({ extras: $$('input[name="extras"]:checked', app).map((i) => i.value) });
      }
      update();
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
        showError(dateError, 'Please choose a date for your trip.');
        firstError = firstError || $('#stepDate');
      }
      const total = draft.adults + draft.children;
      if (draft.adults < 1) {
        showError(guestError, 'At least one adult is required for every booking.');
        firstError = firstError || $('#stepGuests');
      } else if (draft.date && total > maxGuests()) {
        firstError = firstError || $('#stepGuests');
      }
      if (firstError) {
        Molofy.toast('Please complete the highlighted steps to continue.', 'error');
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
    setBackLink('booking.html', 'Back to date & guests');

    const draft = Molofy.booking.get();
    const boat = Molofy.getBoat(draft.boatId);
    const layout = $('#visitorLayout');

    if (!Molofy.booking.isComplete(draft, boat)) {
      layout.innerHTML = boat
        ? guardHtml('Your booking isn’t complete yet', 'Please choose a date and the number of guests before entering your details.', 'booking.html', 'Back to booking', 'calendar')
        : guardHtml('No booking in progress', 'Choose a boat to start your booking. It only takes a minute.', 'index.html#boats', 'Explore our boats', 'ship');
      return;
    }

    $('#bookingOverview').innerHTML = Molofy.renderSummaryCard(boat, draft, { editHref: 'booking.html' });
    $('#visitorCount').value = `${Molofy.guestText(draft)} (${draft.adults + draft.children} in total)`;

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
      detailRow('Email', escape(v.email)),
      detailRow('Phone', escape(v.phone)),
      detailRow('Address', `${escape(v.street)}<br>${escape(v.postalCity)}<br>${escape(v.country)}`),
      detailRow('Found us via', escape(v.referral)),
      detailRow('Special requests', v.requests ? escape(v.requests).replace(/\n/g, '<br>') : '<span class="muted">None</span>'),
      detailRow('Newsletter', v.newsletter ? 'Yes, send me new experiences (double opt-in)' : 'No')
    ].join('');
  }

  function bookingRows(boat, draft, price) {
    const extras = price.lines.filter((l) => l.extra).map((l) => escape(l.label));
    return [
      detailRow('Date', `<strong>${fmt.date(draft.date)}</strong>`),
      detailRow('Time', `${escape(price.slot.time)} <span class="muted">(${escape(price.slot.duration)})</span>`),
      boat.slots.length > 1 ? detailRow('Option', escape(price.slot.label)) : '',
      detailRow('Guests', `${Molofy.guestText(draft)} <span class="muted">· ${price.guests} in total</span>`),
      detailRow('Departure', escape(boat.specs.Departure)),
      detailRow('Extras', extras.length ? extras.join(', ') : '<span class="muted">None</span>')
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
            <li>${icon('map-pin')}${escape(boat.specs.Departure)}</li>
            <li>${icon('ship')}${escape(boat.vessel)} · up to ${boat.capacity} guests</li>
            <li>${icon('badge-check')}Offered by ${escape(boat.provider)}</li>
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
      setBackLink('visitor-information.html', 'Back to your details');
      app.innerHTML = guardHtml('We still need your contact details', 'Please complete the visitor information form so we can prepare your final summary.', 'visitor-information.html', 'Enter your details', 'user');
    } else {
      Molofy.renderStepper(boat ? 1 : 0);
      setBackLink(boat ? 'booking.html' : 'index.html#boats', 'Back');
      app.innerHTML = boat
        ? guardHtml('Your booking isn’t complete yet', 'Please choose an available date and the number of guests first.', 'booking.html', 'Back to booking', 'calendar')
        : guardHtml('No booking in progress', 'Choose a boat to start your booking. It only takes a minute.', 'index.html#boats', 'Explore our boats', 'ship');
    }

    function renderReview() {
      Molofy.renderStepper(3);
      setBackLink('visitor-information.html', 'Back to your details');
      const price = Molofy.calcPrice(boat, draft);

      app.innerHTML = `
        <div class="flow-layout">
          <div class="flow-main">
            <section class="card review-card">
              <span class="step-label">Step 4 · Final preview</span>
              <h2 class="step-title">Please check your booking</h2>
              <p class="muted">Review every detail before you confirm. You can still change anything.</p>
              ${boatBlock(boat)}
            </section>

            <section class="card review-card">
              <header class="review-head">
                <h3>${icon('calendar')}Booking details</h3>
                <a class="link-btn" href="booking.html">${icon('edit')} Edit</a>
              </header>
              <dl class="info-list">${bookingRows(boat, draft, price)}</dl>
            </section>

            <section class="card review-card">
              <header class="review-head">
                <h3>${icon('user')}Visitor information</h3>
                <a class="link-btn" href="visitor-information.html">${icon('edit')} Edit</a>
              </header>
              <dl class="info-list">${visitorRows(visitor)}</dl>
            </section>

            <section class="card review-card">
              <header class="review-head"><h3>${icon('cloud-sun')}Weather &amp; cancellation</h3></header>
              <ul class="policy-list">${boat.policy.map((p) => `<li>${icon('check')}${escape(p)}</li>`).join('')}</ul>
            </section>
          </div>

          <aside class="flow-aside">
            <div class="summary-card card">
              <div class="summary-card__body">
                <h2 class="summary-card__title">Price breakdown</h2>
                <dl class="sum-list">
                  <div class="sum-row"><dt>Date</dt><dd>${fmt.date(draft.date)}</dd></div>
                  <div class="sum-row"><dt>Guests</dt><dd>${Molofy.guestText(draft)}</dd></div>
                  <div class="sum-row"><dt>Time</dt><dd>${escape(price.slot.time)}</dd></div>
                </dl>
                <dl class="sum-lines">${priceRows(price)}</dl>
                ${totalsHtml(price)}
                <button type="button" class="btn btn-gold btn-block btn-lg" id="confirmBtn">Confirm booking</button>
                <p class="legal">By booking you accept our <button type="button" class="link-btn" data-dialog="terms">terms and conditions</button> and <button type="button" class="link-btn" data-dialog="privacy">privacy policy</button>.</p>
                <p class="legal">Fixed-date leisure services have no 14-day withdrawal right (§ 312g(2) No. 9 BGB). By clicking, you expressly agree to the immediate and full provision of the booking and intermediary service, extinguishing any withdrawal right (§ 356(4) BGB).</p>
                <p class="demo-note">${icon('info')}Demo only: confirming does not take a payment or reserve a real seat.</p>
              </div>
            </div>
          </aside>
        </div>`;

      const btn = $('#confirmBtn');
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        btn.disabled = true;
        btn.classList.add('is-loading');
        btn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Confirming…';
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
        app.innerHTML = guardHtml('Booking not found', 'We couldn’t load this booking.', 'index.html', 'Back to home');
        return;
      }
      Molofy.renderStepper(4);
      setBackLink('index.html', 'Back to home');
      $('.flow-title').textContent = 'Booking confirmed';
      document.title = `Booking ${record.reference} – MOLOFY`;

      const v = record.visitor;
      const p = record.price;
      const b = record.booking;
      const leadGuest = `${v.firstName} ${v.lastName}`;
      const boardingTime = p.slot.time.split('–')[0].trim();
      const qr = Molofy.qr([
        'MOLOFY BOARDING PASS (DEMO)',
        `Ref: ${record.reference}`,
        `Boat: ${cBoat.name}`,
        `Date: ${b.date} ${boardingTime}`,
        `Guests: ${Molofy.guestText(b)}`,
        `Lead guest: ${leadGuest}`
      ].join('\n'));

      app.innerHTML = `
        <section class="confirm-hero card">
          <div class="confirm-icon" aria-hidden="true">
            <svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg>
          </div>
          <span class="step-label">Booking confirmed</span>
          <h2 class="confirm-title">Thank you, ${escape(v.firstName)}! Your day on the water is booked.</h2>
          <p class="confirm-text">We’ve received your booking for <strong>${escape(cBoat.name)}</strong> on <strong>${fmt.date(b.date)}</strong>. A confirmation would be sent to <strong>${escape(v.email)}</strong>.</p>
          <div class="ref-box">
            <span>Booking reference</span>
            <strong id="refCode">${record.reference}</strong>
            <button type="button" class="btn btn-light btn-sm" id="copyRef">${icon('copy')} Copy</button>
          </div>
          <p class="demo-note">${icon('info')}This is a demo confirmation: no real reservation was made, no payment was taken and no email was sent.</p>
        </section>

        <section class="card boarding-pass" aria-labelledby="passTitle">
          <div class="boarding-pass__qr">${Molofy.qrSvg(qr, `Boarding QR code for booking ${record.reference}`)}</div>
          <div class="boarding-pass__body">
            <span class="step-label">${icon('scan')} Boarding pass</span>
            <h3 id="passTitle">Show this QR code when you board</h3>
            <p class="muted">The crew scans it at the meeting point to check your group in. Save it to your phone or print this page.</p>
            <dl class="pass-list">
              <div><dt>Reference</dt><dd>${record.reference}</dd></div>
              <div><dt>Date</dt><dd>${fmt.dateShort(b.date)}</dd></div>
              <div><dt>Boarding</dt><dd>${escape(boardingTime)}</dd></div>
              <div><dt>Guests</dt><dd>${p.guests}</dd></div>
              <div><dt>Lead guest</dt><dd>${escape(leadGuest)}</dd></div>
            </dl>
            <a class="btn btn-navy btn-sm" href="${Molofy.qrPng(qr, 12)}" download="molofy-boarding-${record.reference}.png">${icon('download')} Download QR code</a>
            <p class="boarding-pass__note">Demo pass: not valid for real boarding.</p>
          </div>
        </section>

        <div class="confirm-grid">
          <section class="card review-card">
            <header class="review-head"><h3>${icon('ship')}Selected boat</h3></header>
            ${boatBlock(cBoat)}
          </section>

          <section class="card review-card">
            <header class="review-head"><h3>${icon('calendar')}Booking details</h3></header>
            <dl class="info-list">${bookingRows(cBoat, b, p)}</dl>
          </section>

          <section class="card review-card">
            <header class="review-head"><h3>${icon('user')}Visitor contact</h3></header>
            <dl class="info-list">
              ${detailRow('Name', escape(`${v.firstName} ${v.lastName}`))}
              ${detailRow('Email', escape(v.email))}
              ${detailRow('Phone', escape(v.phone))}
              ${detailRow('Address', `${escape(v.street)}, ${escape(v.postalCity)}, ${escape(v.country)}`)}
              ${v.requests ? detailRow('Special requests', escape(v.requests).replace(/\n/g, '<br>')) : ''}
            </dl>
          </section>

          <section class="card review-card">
            <header class="review-head"><h3>${icon('wallet')}Price breakdown</h3></header>
            <dl class="sum-lines">${priceRows(p)}</dl>
            <dl class="sum-totals">
              <div class="sum-row sum-row--total"><dt>Total booking amount</dt><dd>${fmt.money(p.total)}</dd></div>
              <div class="sum-row"><dt>Deposit (paid online)</dt><dd>${fmt.money(p.deposit)}</dd></div>
              <div class="sum-row sum-row--due"><dt>Due on board (cash or card)</dt><dd>${fmt.money(p.onBoard)}</dd></div>
            </dl>
          </section>
        </div>

        <section class="card next-steps">
          <h3>What happens next?</h3>
          <ol>
            <li><span>${icon('mail')}</span><div><strong>Check your inbox</strong><p>Your booking confirmation and meeting point details would arrive by email.</p></div></li>
            <li><span>${icon('map-pin')}</span><div><strong>Arrive 20 minutes early</strong><p>The exact meeting point in ${escape(Molofy.locationLabel(cBoat.location))} is sent 24 hours before departure. Be there before ${escape(boardingTime)} and show your boarding QR code.</p></div></li>
            <li><span>${icon('wallet')}</span><div><strong>Pay the rest on board</strong><p>${fmt.money(p.onBoard)} in cash or by card. Bring swimwear, a towel and sun protection.</p></div></li>
          </ol>
        </section>

        <div class="confirm-actions">
          <a class="btn btn-gold btn-lg" href="index.html">${icon('arrow-left')} Back to home</a>
          <button type="button" class="btn btn-outline btn-lg" data-print>${icon('printer')} Print summary</button>
          <a class="btn btn-ghost btn-lg" href="index.html#boats">Book another experience</a>
        </div>`;

      $('[data-print]', app).addEventListener('click', () => window.print());
      $('#copyRef').addEventListener('click', () => {
        const done = () => Molofy.toast('Booking reference copied.', 'success');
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
