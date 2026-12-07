/* =========================================================
   MOLOFY – Boat data, boat cards, home page and boat details page
   Sample data for a frontend-only demo. The day excursion
   (MLF-BOAT-0008) follows the project brief; the other boats
   are realistic placeholders for the same archipelago.
   ========================================================= */
(function () {
  'use strict';

  const Molofy = (window.Molofy = window.Molofy || {});
  const { icon, escape, fmt } = Molofy;

  const IMG = 'assets/images/';

  Molofy.locations = [
    { key: 'palau', label: 'Port of Palau' },
    { key: 'cannigione', label: 'Cannigione' },
    { key: 'porto-cervo', label: 'Porto Cervo' }
  ];

  Molofy.boatTypes = [
    { key: 'tour', label: 'Boat tour' },
    { key: 'sailing', label: 'Sailing yacht' },
    { key: 'motor-yacht', label: 'Motor yacht' }
  ];

  const COMMON_GUIDELINES = [
    'Please arrive at the meeting point 20 minutes before departure. The boat cannot wait for late guests.',
    'Bring a valid photo ID, swimwear, a towel, sun protection and a light jacket for the return trip.',
    'Children are welcome; children’s life jackets are on board. Please tell us their ages in your special requests.',
    'Routes may be adapted by the skipper on the day to the wind, sea conditions and national park regulations.',
    'The La Maddalena archipelago is a national park: no littering, no collecting of sand, shells or stones.'
  ];

  const POLICY = [
    'Weather cancellation by the provider: full refund.',
    'Bad weather on your date: we suggest a free rebooking.',
    'Customer cancellation or no-show: the online deposit is forfeited.'
  ];

  Molofy.boats = [
    {
      id: 'mlf-boat-0008',
      provider: 'MLF-BOAT-0008',
      name: 'Discover the Caribbean of Europe',
      headline: 'Your one-day excursion to the Caribbean of Europe starts here!',
      type: 'tour',
      vessel: 'Motor yacht',
      location: 'palau',
      isNew: true,
      capacity: 12,
      priceAdult: 150,
      priceChild: 130,
      languages: ['DE', 'EN', 'IT'],
      included: ['Skipper', 'Fuel', 'Lunch and drinks', 'Snorkelling equipment'],
      bring: ['Swimwear', 'Towel', 'Sunscreen', 'Light jacket'],
      itinerary: ['Departure from Palau', 'Visit to the surrounding islands', 'Swimming and snorkelling stops', 'Lunch break', 'Return to Palau'],
      requirements: [
        'Adults are 9–99 years; children aged 2–8 travel at the child rate and must be accompanied by an adult.',
        'Life jackets for all ages are on board. Non-swimmers are welcome but should stay on deck during swimming stops.',
        'Please tell us about allergies, reduced mobility or pregnancy in your special requests.'
      ],
      image: IMG + 'boat-day-excursion.jpg',
      gallery: ['boat-day-excursion.jpg', 'gallery-cove.jpg', 'gallery-aerial-coast.jpg', 'gallery-shallows.jpg', 'gallery-on-deck.jpg', 'hero.jpg', 'gallery-cliff.jpg', 'gallery-anchorage.jpg', 'gallery-islet.jpg', 'gallery-sunset.jpg'],
      short: 'Discover the beautiful islands, crystal-clear waters and beaches of the La Maddalena archipelago.',
      intro: 'Discover the beautiful islands, crystal-clear waters and beaches of the La Maddalena archipelago.',
      description: [
        'Our boat trip is more than a simple excursion — it is an unforgettable experience. Immerse yourself in a world full of beauty, fun and discoveries.',
        'We depart from Palau at 09:30 and visit the surrounding islands, with stops for swimming and snorkelling and a lunch break on board. We return to Palau at 16:30.'
      ],
      specs: {
        'Boat type': 'Motor yacht',
        Duration: '7 hours',
        'Departure time': '09:30',
        'Return time': '16:30',
        Departure: 'Palau, Sardinia (general departure area)',
        Languages: 'German, English, Italian'
      },
      amenities: [],
      slots: [{ id: 'full-day', label: 'Full day', time: '09:30 – 16:30', duration: '7 hours', factor: 1 }],
      extras: []
    },
    {
      id: 'mlf-boat-0003',
      provider: 'MLF-BOAT-0003',
      name: 'Maddalena Sailing Day',
      headline: 'Sail between granite islands under white canvas',
      type: 'sailing',
      vessel: 'Sailing yacht',
      location: 'cannigione',
      capacity: 8,
      priceAdult: 135,
      priceChild: 95,
      languages: ['EN', 'IT'],
      included: ['Light lunch', 'Snorkel gear'],
      image: IMG + 'boat-sailing-yacht.jpg',
      gallery: ['boat-sailing-yacht.jpg', 'gallery-anchored.jpg', 'about-detail.jpg', 'gallery-sunset-sail.jpg', 'gallery-islet.jpg'],
      short: 'A quiet, wind-powered day on a classic sailing yacht, with swim stops in the calmest coves.',
      intro: 'Feel the boat lean into the breeze as your skipper sets course for the outer islands — no engine noise, just wind, water and the occasional splash.',
      description: [
        'Departing from Cannigione, we sail north-east towards Caprera and Santo Stefano. You are welcome to take the helm or help trim the sails, or simply stretch out on the foredeck and watch the islands drift past.',
        'We drop anchor twice for swimming and snorkelling, and a light lunch with local bread, cheeses and fruit is served in the cockpit.'
      ],
      specs: {
        'Boat type': 'Sailing yacht (sloop)',
        Length: '14 m',
        'Built / refit': '2016 / 2023',
        Cabins: '3 (shade and changing)',
        'Average speed': '6 – 7 knots',
        Crew: 'Licensed skipper',
        Departure: 'Cannigione marina',
        Languages: 'English, Italian'
      },
      amenities: [
        ['sailboat', 'Learn to sail'], ['utensils', 'Light lunch'], ['fish', 'Snorkel gear'], ['umbrella', 'Shaded cockpit'],
        ['droplet', 'Freshwater shower'], ['life-buoy', 'Safety equipment']
      ],
      slots: [
        { id: 'half-day', label: 'Half day', time: '9:00 – 13:00', duration: '4 hours', factor: 0.6 },
        { id: 'full-day', label: 'Full day', time: '9:00 – 17:30', duration: '8.5 hours', factor: 1 }
      ],
      extras: [
        { id: 'aperitivo', label: 'Aperitivo on deck', note: 'Prosecco and Sardinian snacks', price: 18, per: 'person' },
        { id: 'photo', label: 'Photo package', note: 'Digital photos of your day', price: 45, per: 'booking' }
      ]
    },
    {
      id: 'mlf-boat-0005',
      provider: 'MLF-BOAT-0005',
      name: 'Private Motor Yacht',
      headline: 'Your own yacht and crew for the day',
      type: 'motor-yacht',
      vessel: 'Motor yacht',
      location: 'porto-cervo',
      capacity: 12,
      priceAdult: 240,
      priceChild: 160,
      languages: ['EN', 'IT', 'FR'],
      included: ['Lunch', 'Drinks', 'Towels'],
      image: IMG + 'boat-motor-yacht.jpg',
      gallery: ['boat-motor-yacht.jpg', 'gallery-helm.jpg', 'gallery-deck-view.jpg', 'gallery-marina-yachts.jpg', 'gallery-mooring.jpg'],
      short: 'Spacious decks, a dedicated crew and a route shaped around your group — the premium way to explore.',
      intro: 'Celebrate, unwind or simply enjoy the luxury of space on a modern motor yacht with a professional crew looking after every detail.',
      description: [
        'From Porto Cervo on the Costa Smeralda, the yacht takes you wherever the day calls: the famous pink sand of Budelli (viewed from the water), the lagoons of Spargi or a quiet anchorage only the locals know.',
        'Lunch is prepared on board and served on the aft deck, with chilled drinks throughout the day. Paddle boards and snorkelling gear are ready whenever you want to get into the water.'
      ],
      specs: {
        'Boat type': 'Flybridge motor yacht',
        Length: '18 m',
        'Built / refit': '2018 / 2025',
        Engines: '2 × 800 hp',
        'Cruising speed': '22 knots',
        Crew: 'Captain, deckhand and host',
        Departure: 'Porto Cervo marina',
        Languages: 'English, Italian, French'
      },
      amenities: [
        ['utensils', 'Lunch prepared on board'], ['wine', 'Drinks included'], ['sun', 'Flybridge sun deck'], ['waves', 'Paddle boards'],
        ['fish', 'Snorkel gear'], ['droplet', 'Shower and WC'], ['music', 'Sound system'], ['life-buoy', 'Life jackets for all ages']
      ],
      slots: [
        { id: 'morning', label: 'Morning', time: '9:30 – 13:30', duration: '4 hours', factor: 0.6 },
        { id: 'afternoon', label: 'Afternoon', time: '14:30 – 18:30', duration: '4 hours', factor: 0.6 },
        { id: 'full-day', label: 'Full day', time: '9:30 – 17:30', duration: '8 hours', factor: 1 }
      ],
      extras: [
        { id: 'champagne', label: 'Champagne & fruit platter', note: 'For celebrations on board', price: 90, per: 'booking' },
        { id: 'transfer', label: 'Hotel transfer', note: 'Return transfer within 25 km of the marina', price: 60, per: 'booking' },
        { id: 'photo', label: 'Photo package', note: 'Digital photos of your day', price: 45, per: 'booking' }
      ]
    }
  ].map((boat) => Object.assign({ guidelines: COMMON_GUIDELINES, policy: POLICY }, boat));

  Molofy.getBoat = (id) => Molofy.boats.find((b) => b.id === id) || null;
  Molofy.typeLabel = (key) => (Molofy.boatTypes.find((t) => t.key === key) || {}).label || key;
  Molofy.locationLabel = (key) => (Molofy.locations.find((l) => l.key === key) || {}).label || key;
  Molofy.boatUrl = (boat) => `boat-details.html?id=${encodeURIComponent(boat.id)}`;
  Molofy.slotSummary = (boat) => (boat.slots.length === 1 ? boat.slots[0].time : boat.slots.map((s) => s.label).join(' · '));

  /* ---------- Boat card (opts.book links straight to the booking page) ---------- */
  Molofy.renderBoatCard = function (boat, opts = {}) {
    const url = opts.book ? `booking.html?boat=${encodeURIComponent(boat.id)}` : Molofy.boatUrl(boat);
    const cta = opts.book ? 'Book now' : 'View details';
    const fromPrice = Math.round(boat.priceAdult * Math.min(...boat.slots.map((s) => s.factor)));
    const avail = opts.date ? Molofy.getAvailability(boat, opts.date) : null;
    let availNote = '';
    if (avail) {
      const cls = avail.free === 0 ? 'is-full' : avail.status === 'few' ? 'is-few' : 'is-ok';
      const text = avail.free === 0 ? 'Not available' : `${avail.free} ${avail.free === 1 ? 'place' : 'places'} left`;
      availNote = `<p class="boat-card__avail ${cls}">${icon('calendar')}${text} on ${fmt.dateShort(opts.date)}</p>`;
    }

    return `
      <article class="boat-card reveal">
        <a class="boat-card__media" href="${url}" tabindex="-1" aria-hidden="true">
          <img src="${boat.image}" alt="" loading="lazy" width="800" height="560">
          <span class="chip chip--glass">${escape(Molofy.typeLabel(boat.type))}</span>
          ${boat.isNew ? '<span class="chip chip--gold">New on MOLOFY</span>' : ''}
        </a>
        <div class="boat-card__body">
          <p class="boat-card__loc">${icon('map-pin')}${escape(Molofy.locationLabel(boat.location))}</p>
          <h3 class="boat-card__title"><a href="${url}">${escape(boat.name)}</a></h3>
          <p class="boat-card__desc">${escape(boat.short)}</p>
          <ul class="boat-card__meta">
            <li>${icon('users')}Up to ${boat.capacity} guests</li>
            <li>${icon('ship')}${escape(boat.vessel)}</li>
            <li>${icon('clock')}${escape(Molofy.slotSummary(boat))}</li>
          </ul>
          ${availNote}
          <div class="boat-card__foot">
            <p class="price"><span class="price__from">From</span><strong>${fmt.money(fromPrice)}</strong><span class="price__unit">/ person</span></p>
            <a class="btn btn-outline btn-sm" href="${url}" aria-label="${cta}: ${escape(boat.name)}">${cta} ${icon('arrow-right')}</a>
          </div>
        </div>
      </article>`;
  };

  /* =========================================================
     HOME PAGE
     ========================================================= */
  Molofy.pages.home = function () {
    const grid = Molofy.$('#boatGrid');
    const empty = Molofy.$('#boatEmpty');
    const summary = Molofy.$('#searchSummary');
    const form = Molofy.$('#heroSearch');

    const state = Object.assign({ location: '', date: '', guests: 2, type: '' }, Molofy.store.get('search') || {});

    /* Populate hero selects from data */
    Molofy.$('#searchLocation').insertAdjacentHTML('beforeend',
      Molofy.locations.map((l) => `<option value="${l.key}">${l.label}</option>`).join(''));
    Molofy.$('#searchType').insertAdjacentHTML('beforeend',
      Molofy.boatTypes.map((t) => `<option value="${t.key}">${t.label}</option>`).join(''));

    const dateInput = Molofy.$('#searchDate');
    dateInput.min = Molofy.date.toISO(Molofy.date.addDays(Molofy.date.today(), 1));
    dateInput.max = Molofy.date.toISO(Molofy.date.addMonths(Molofy.date.today(), 12));
    if (state.date && state.date < dateInput.min) state.date = '';

    form.location.value = state.location;
    form.date.value = state.date;
    form.guests.value = state.guests;
    form.type.value = state.type;
    state.location = form.location.value;
    state.type = form.type.value;

    let searchActive = Boolean(state.location || state.date || state.type);

    const matches = (boat) => {
      if (state.type && boat.type !== state.type) return false;
      if (!searchActive) return true;
      if (state.location && boat.location !== state.location) return false;
      if (state.guests && boat.capacity < state.guests) return false;
      if (state.date) {
        const a = Molofy.getAvailability(boat, state.date);
        if (a.free < (state.guests || 1)) return false;
      }
      return true;
    };

    const render = () => {
      const list = Molofy.boats.filter(matches);
      grid.innerHTML = list.map((b) => Molofy.renderBoatCard(b, { date: searchActive ? state.date : '' })).join('');
      empty.hidden = list.length > 0;

      if (searchActive) {
        const parts = [`${fmt.plural(state.guests, 'guest', 'guests')}`];
        if (state.date) parts.push(fmt.date(state.date));
        if (state.location) parts.push(`from ${Molofy.locationLabel(state.location)}`);
        if (state.type) parts.push(Molofy.typeLabel(state.type));
        summary.innerHTML = `
          <p>${icon('search')}<span><strong>${list.length} of ${Molofy.boats.length}</strong> experiences match: ${escape(parts.join(' · '))}</span></p>
          <button type="button" class="link-btn" data-clear-search>Clear search</button>`;
        summary.hidden = false;
      } else {
        summary.hidden = true;
      }
      Molofy.observeReveal(grid);
    };

    document.addEventListener('click', (e) => {
      if (!e.target.closest('[data-clear-search]')) return;
      Object.assign(state, { location: '', date: '', type: '', guests: 2 });
      form.reset();
      form.guests.value = 2;
      searchActive = false;
      Molofy.store.set('search', state);
      render();
    });

    const error = Molofy.$('.search-error', form);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const guests = parseInt(form.guests.value, 10);
      const date = form.date.value;
      let message = '';
      if (!guests || guests < 1 || guests > 12) message = 'Please enter between 1 and 12 guests.';
      else if (date && (date < dateInput.min || date > dateInput.max)) message = 'Please choose a date from tomorrow up to 12 months ahead.';
      error.textContent = message;
      error.hidden = !message;
      form.guests.toggleAttribute('aria-invalid', message.includes('guests'));
      form.date.toggleAttribute('aria-invalid', message.includes('date'));
      if (message) return;

      Object.assign(state, { location: form.location.value, date, guests, type: form.type.value });
      searchActive = true;
      Molofy.store.set('search', state);
      render();
      document.getElementById('boats').scrollIntoView({ behavior: 'smooth' });
    });

    render();
    if (Molofy.initContactForm) Molofy.initContactForm();
  };

  /* =========================================================
     BOAT DETAILS PAGE
     ========================================================= */
  Molofy.pages.details = function () {
    const root = Molofy.$('#boatDetails');
    const boat = Molofy.getBoat(Molofy.param('id'));
    const crumb = Molofy.$('#crumbName');

    if (!boat) {
      crumb.textContent = 'Not found';
      root.innerHTML = `
        <div class="container">
          <div class="state-card card">
            ${icon('compass', 'state-card__icon')}
            <h1>We couldn’t find that boat</h1>
            <p>The link may be outdated. Take a look at all our experiences instead.</p>
            <a class="btn btn-gold" href="index.html#boats">See all boats ${icon('arrow-right')}</a>
          </div>
        </div>`;
      Molofy.$('#relatedSection').hidden = true;
      return;
    }

    document.title = `${boat.name} – MOLOFY`;
    crumb.textContent = boat.name;

    const draft = Molofy.booking.get();
    let selectedDate = draft.boatId === boat.id ? draft.date : null;
    const bookUrl = `booking.html?boat=${encodeURIComponent(boat.id)}`;
    const fromPrice = Math.round(boat.priceAdult * Math.min(...boat.slots.map((s) => s.factor)));
    const hasVariants = boat.slots.length > 1;

    const galleryHtml = boat.gallery.map((file, i) => `
      <a class="dg-item${i === 0 ? ' dg-main' : ''}" href="${IMG + file}" data-lightbox="boat" data-caption="${escape(boat.name)}">
        <img src="${IMG + file}" alt="${escape(boat.name)} – photo ${i + 1}" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}>
      </a>`).join('');

    const specsHtml = Object.entries(boat.specs).map(([k, v]) => `
      <div class="spec"><dt>${escape(k)}</dt><dd>${escape(v)}</dd></div>`).join('');

    const amenitiesHtml = boat.amenities.map(([ic, label]) => `
      <li>${icon(ic)}<span>${escape(label)}</span></li>`).join('');

    const slotsHtml = boat.slots.map((s) => `
      <tr>
        <th scope="row">${escape(s.label)}</th>
        <td>${escape(s.time)}</td>
        <td>${escape(s.duration)}</td>
        <td><strong>${fmt.money(boat.priceAdult * s.factor)}</strong> <span class="muted">adult</span></td>
        <td>${fmt.money(boat.priceChild * s.factor)} <span class="muted">child</span></td>
      </tr>`).join('');

    const extrasHtml = boat.extras.map((x) => `
      <li><span>${escape(x.label)} <small>${escape(x.note)}</small></span><strong>+${fmt.money(x.price)}${x.per === 'person' ? ' / person' : ''}</strong></li>`).join('');

    root.innerHTML = `
      <section class="container detail-gallery" aria-label="Photo gallery">
        <div class="dg-grid">${galleryHtml}</div>
        <button type="button" class="btn btn-light btn-sm dg-all" data-open-gallery>${icon('grid')} View all ${boat.gallery.length} photos</button>
      </section>

      <div class="container detail-layout">
        <article class="detail-main">
          <header class="detail-head reveal">
            <span class="badge-navy">${escape(Molofy.typeLabel(boat.type))}</span>
            <h1 class="detail-title">${escape(boat.headline)}</h1>
            <p class="detail-loc">${icon('map-pin')}${escape(boat.specs.Departure)}</p>
            <p class="detail-meta">${boat.isNew ? '<span>New on MOLOFY</span> · ' : ''}Offered by <strong>${escape(boat.provider)}</strong></p>
          </header>

          <ul class="detail-facts reveal">
            <li>${icon('tag')}<span>Price</span><strong>${fmt.money(fromPrice)}${hasVariants ? '+' : ''} <small>/ person</small></strong></li>
            <li>${icon('clock')}<span>Time</span><strong>${escape(Molofy.slotSummary(boat))}</strong></li>
            <li>${icon('users')}<span>Max. guests</span><strong>${boat.capacity} people</strong></li>
            <li>${icon('globe')}<span>Languages</span><strong>${boat.languages.join(' · ')}</strong></li>
          </ul>

          <section class="detail-section reveal">
            <h2>${escape(boat.name)}</h2>
            <p class="lead">${escape(boat.intro)}</p>
            <div class="readmore" id="readMore">
              ${boat.description.map((p) => `<p>${escape(p)}</p>`).join('')}
            </div>
            <button type="button" class="link-btn readmore-toggle" aria-expanded="false" aria-controls="readMore">Read more ${icon('chevron-down')}</button>
          </section>

          ${boat.itinerary ? `
          <section class="detail-section reveal">
            <h2>Itinerary / Stops</h2>
            <ol class="itinerary">${boat.itinerary.map((stop) => `<li>${escape(stop)}</li>`).join('')}</ol>
          </section>` : ''}

          <section class="detail-section reveal">
            <div class="checklists">
              <div>
                <h2>What’s included</h2>
                <ul class="checklist">${boat.included.map((i) => `<li>${icon('check')}${escape(i)}</li>`).join('')}</ul>
              </div>
              ${boat.bring ? `
              <div>
                <h2>What to bring</h2>
                <ul class="checklist checklist--muted">${boat.bring.map((i) => `<li>${icon('check')}${escape(i)}</li>`).join('')}</ul>
              </div>` : ''}
            </div>
          </section>

          <section class="detail-section reveal">
            <h2>Key details</h2>
            <dl class="specs">${specsHtml}<div class="spec"><dt>Maximum capacity</dt><dd>Up to ${boat.capacity} guests</dd></div></dl>
          </section>

          ${boat.amenities.length ? `
          <section class="detail-section reveal">
            <h2>Facilities &amp; amenities</h2>
            <ul class="amenities">${amenitiesHtml}</ul>
          </section>` : ''}

          ${boat.requirements ? `
          <section class="detail-section reveal">
            <h2>Participation requirements</h2>
            <ul class="guidelines">${boat.requirements.map((r) => `<li>${icon('check-circle')}<span>${escape(r)}</span></li>`).join('')}</ul>
          </section>` : ''}

          <section class="detail-section reveal">
            <h2>Pricing &amp; booking options</h2>
            <div class="table-wrap">
              <table class="options-table">
                <thead><tr><th scope="col">Option</th><th scope="col">Time</th><th scope="col">Duration</th><th scope="col">Adults (9–99)</th><th scope="col">Children (2–8)</th></tr></thead>
                <tbody>${slotsHtml}</tbody>
              </table>
            </div>
            ${boat.extras.length ? `
            <h3 class="sub-title">Optional extras</h3>
            <ul class="extras-list">${extrasHtml}</ul>` : ''}
            <p class="note">${icon('info')}Pay a 10% deposit online to secure your booking, then pay the remaining balance directly to the operator before boarding. Prices are seasonal and may change by month — the final price is shown when you book, with no additional charges.</p>
          </section>

          <section class="detail-section reveal">
            <h2>Important information &amp; guidelines</h2>
            <ul class="guidelines">${boat.guidelines.map((g) => `<li>${icon('check-circle')}<span>${escape(g)}</span></li>`).join('')}</ul>
            <div class="policy">
              <h3>${icon('cloud-sun')}Weather &amp; cancellation</h3>
              <ul>${boat.policy.map((p) => `<li>${escape(p)}</li>`).join('')}</ul>
            </div>
          </section>
        </article>

        <aside class="detail-aside">
          <div class="book-card card" id="bookCard">
            <p class="book-card__price"><strong>${fmt.money(fromPrice)}</strong><span>${hasVariants ? 'from ' : ''}per person</span></p>
            <dl class="book-card__facts">
              <div><dt>Time</dt><dd>${escape(boat.slots[0].time)}${hasVariants ? ` <small>+${boat.slots.length - 1} more</small>` : ''}</dd></div>
              <div><dt>Start</dt><dd>${escape(Molofy.locationLabel(boat.location))}</dd></div>
              <div><dt>Max. guests</dt><dd>${boat.capacity} people</dd></div>
              <div><dt>Languages</dt><dd>${boat.languages.join(' · ')}</dd></div>
            </dl>
            <ul class="pill-list">${boat.included.map((i) => `<li>${icon('check')}${escape(i)}</li>`).join('')}</ul>
            <div class="book-card__cal">
              <p class="book-card__label">Check availability</p>
              <div id="miniCalendar"></div>
              <p class="book-card__selected" id="selectedDateText" aria-live="polite"></p>
            </div>
            <a class="btn btn-gold btn-block btn-lg" id="bookBtn" href="${bookUrl}">Book this boat ${icon('arrow-right')}</a>
            <ul class="trust-list">
              <li>${icon('badge-check')}Verified provider</li>
              <li>${icon('wallet')}10% deposit · rest on board</li>
              <li>${icon('globe')}Crew speaks ${boat.languages.join(', ')}</li>
              <li>${icon('cloud-sun')}Bad weather: free rebooking</li>
            </ul>
          </div>
        </aside>
      </div>`;

    /* Read more */
    const readMore = Molofy.$('#readMore');
    const toggle = Molofy.$('.readmore-toggle');
    toggle.addEventListener('click', () => {
      const open = readMore.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.innerHTML = `${open ? 'Read less' : 'Read more'} ${icon('chevron-down')}`;
    });

    Molofy.$('[data-open-gallery]').addEventListener('click', () => Molofy.openLightbox('boat', 0));

    /* Mini availability calendar */
    const selectedText = Molofy.$('#selectedDateText');
    const bookBtn = Molofy.$('#bookBtn');
    const updateSelected = () => {
      if (selectedDate) {
        const a = Molofy.getAvailability(boat, selectedDate);
        selectedText.innerHTML = `${icon('calendar')}<span><strong>${fmt.date(selectedDate)}</strong> · ${a.free} ${a.free === 1 ? 'place' : 'places'} free</span>`;
      } else {
        selectedText.innerHTML = `<span class="muted">Select a green date to pre-fill your booking.</span>`;
      }
    };

    new Molofy.Calendar(Molofy.$('#miniCalendar'), {
      boat,
      selected: selectedDate,
      compact: true,
      onSelect(iso) {
        selectedDate = iso;
        updateSelected();
      }
    });
    updateSelected();

    const goBook = (e) => {
      e.preventDefault();
      Molofy.booking.startFor(boat, selectedDate);
      window.location.href = bookUrl;
    };
    bookBtn.addEventListener('click', goBook);

    /* Mobile sticky booking bar */
    const bar = Molofy.$('#mobileBookBar');
    bar.innerHTML = `
      <p><strong>${fmt.money(fromPrice)}</strong> <span>/ person</span></p>
      <a class="btn btn-gold" href="${bookUrl}">Book this boat</a>`;
    Molofy.$('a', bar).addEventListener('click', goBook);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => bar.classList.toggle('is-visible', !entry.isIntersecting))
        .observe(Molofy.$('#bookCard'));
    }

    /* Related boats */
    const related = Molofy.boats.filter((b) => b.id !== boat.id).slice(0, 3);
    Molofy.$('#relatedGrid').innerHTML = related.map((b) => Molofy.renderBoatCard(b)).join('');
  };
})();
