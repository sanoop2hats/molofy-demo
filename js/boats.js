/* =========================================================
   MOLOFY – Boat data, boat cards, home page and boat details page
   Sample data for the frontend. The day excursion
   (MLF-BOAT-0008) follows the project brief; the other boats
   are realistic placeholders for the same archipelago.
   ========================================================= */
(function () {
  'use strict';

  const Molofy = (window.Molofy = window.Molofy || {});
  const { icon, escape, fmt } = Molofy;

  const IMG = 'assets/images/';

  Molofy.locations = [
    { key: 'palau', label: 'Hafen von Palau' },
    { key: 'cannigione', label: 'Cannigione' },
    { key: 'porto-cervo', label: 'Porto Cervo' }
  ];

  Molofy.boatTypes = [
    { key: 'tour', label: 'Bootstour' },
    { key: 'sailing', label: 'Segelyacht' },
    { key: 'motor-yacht', label: 'Motoryacht' }
  ];

  const COMMON_GUIDELINES = [
    'Bitte finden Sie sich 20 Minuten vor der Abfahrt am Treffpunkt ein. Das Boot kann auf verspätete Gäste nicht warten.',
    'Bringen Sie einen gültigen Lichtbildausweis, Badekleidung, ein Handtuch, Sonnenschutz und eine leichte Jacke für die Rückfahrt mit.',
    'Kinder sind willkommen; Kinderschwimmwesten sind an Bord. Bitte teilen Sie uns ihr Alter in Ihren besonderen Wünschen mit.',
    'Der Skipper kann die Route am Tag selbst an Wind, Seegang und die Vorschriften des Nationalparks anpassen.',
    'Der Archipel von La Maddalena ist ein Nationalpark: Bitte keinen Müll hinterlassen und keinen Sand, keine Muscheln und keine Steine sammeln.'
  ];

  const POLICY = [
    'Kostenlose Stornierung: Stornieren Sie mindestens 24 Stunden vor der Abfahrt, um Ihre Online-Anzahlung vollständig erstattet zu bekommen.',
    'Späte Stornierung oder Nichterscheinen: Die Online-Anzahlung wird nicht erstattet.',
    'Wetterbedingte Stornierung: Wird das Erlebnis vom Anbieter wegen schlechten Wetters abgesagt, unterstützt MOLOFY Sie bei der Erstattung oder Umbuchung.',
    'Stornierung oder Buchungsänderungen: Bitte wenden Sie sich für Unterstützung an MOLOFY.'
  ];

  Molofy.boats = [
    {
      id: 'mlf-boat-0008',
      name: 'Die Karibik Europas entdecken',
      headline: 'Ihr Tagesausflug in die Karibik Europas beginnt hier!',
      type: 'tour',
      vessel: 'Motoryacht',
      location: 'palau',
      isNew: true,
      capacity: 12,
      priceAdult: 150,
      priceChild: 130,
      languages: ['DE', 'EN', 'IT'],
      included: ['Skipper', 'Treibstoff', 'Mittagessen und Getränke', 'Schnorchelausrüstung'],
      bring: ['Badekleidung', 'Handtuch', 'Sonnencreme', 'Leichte Jacke'],
      itinerary: ['Abfahrt in Palau', 'Besuch der umliegenden Inseln', 'Stopps zum Schwimmen und Schnorcheln', 'Mittagspause', 'Rückkehr nach Palau'],
      requirements: [
        'Erwachsene sind 9 bis 99 Jahre alt; Kinder von 2 bis 8 Jahren reisen zum Kinderpreis und müssen von einem Erwachsenen begleitet werden.',
        'Schwimmwesten für alle Altersgruppen sind an Bord. Nichtschwimmer sind willkommen, sollten bei Badestopps aber an Deck bleiben.',
        'Bitte teilen Sie uns Allergien, eingeschränkte Mobilität oder eine Schwangerschaft in Ihren besonderen Wünschen mit.'
      ],
      image: IMG + 'gallery-molofy-01.jpg',
      gallery: [
        'gallery-molofy-01.jpg', 'gallery-molofy-02.jpg', 'gallery-molofy-03.jpg', 'gallery-molofy-04.jpg',
        'gallery-molofy-05.jpg', 'gallery-molofy-06.jpg', 'gallery-molofy-07.jpg', 'gallery-molofy-08.jpg',
        'gallery-molofy-09.jpg', 'gallery-molofy-10.jpg'
      ],
      short: 'Entdecken Sie die wunderschönen Inseln, das kristallklare Wasser und die Strände des Archipels von La Maddalena.',
      intro: 'Entdecken Sie die wunderschönen Inseln, das kristallklare Wasser und die Strände des Archipels von La Maddalena.',
      description: [
        'Unsere Bootsfahrt ist mehr als ein einfacher Ausflug – sie ist ein unvergessliches Erlebnis. Tauchen Sie ein in eine Welt voller Schönheit, Spaß und Entdeckungen.',
        'Wir legen um 09:30 Uhr in Palau ab und besuchen die umliegenden Inseln, mit Stopps zum Schwimmen und Schnorcheln sowie einer Mittagspause an Bord. Um 16:30 Uhr sind wir zurück in Palau.'
      ],
      specs: {
        'Bootstyp': 'Motoryacht',
        'Dauer': '7 Stunden',
        'Abfahrtszeit': '09:30',
        'Rückkehrzeit': '16:30',
        'Skipper inklusive': 'Ja',
        'Abfahrt': 'Palau, Sardinien (allgemeiner Abfahrtsbereich)',
        'Sprachen': 'Deutsch, Englisch, Italienisch'
      },
      amenities: [],
      time: '09:30 – 16:30',
      duration: '7 Stunden'
    },
    {
      id: 'mlf-boat-0003',
      name: 'Segeltag Maddalena',
      headline: 'Segeln zwischen Granitinseln unter weißen Segeln',
      type: 'sailing',
      vessel: 'Segelyacht',
      location: 'cannigione',
      capacity: 8,
      priceAdult: 135,
      priceChild: 95,
      languages: ['EN', 'IT'],
      included: ['Leichtes Mittagessen', 'Schnorchelausrüstung'],
      image: IMG + 'gallery-molofy-16.jpg',
      gallery: [
        'gallery-molofy-16.jpg', 'gallery-molofy-11.jpg', 'gallery-molofy-12.jpg',
        'gallery-molofy-13.jpg', 'gallery-molofy-14.jpg', 'gallery-molofy-15.jpg'
      ],
      short: 'Ein ruhiger Tag unter Segeln auf einer klassischen Segelyacht, mit Badestopps in den ruhigsten Buchten.',
      intro: 'Spüren Sie, wie sich das Boot in den Wind legt, wenn Ihr Skipper Kurs auf die äußeren Inseln nimmt – kein Motorenlärm, nur Wind, Wasser und gelegentliches Plätschern.',
      description: [
        'Ab Cannigione segeln wir nach Nordosten in Richtung Caprera und Santo Stefano. Gern dürfen Sie das Steuer übernehmen oder beim Trimmen der Segel helfen – oder sich einfach auf dem Vorschiff ausstrecken und die Inseln vorbeiziehen sehen.',
        'Wir werfen zweimal zum Schwimmen und Schnorcheln den Anker, und im Cockpit wird ein leichtes Mittagessen mit lokalem Brot, Käse und Obst serviert.'
      ],
      specs: {
        'Bootstyp': 'Segelyacht (Slup)',
        'Länge': '14 m',
        'Kabinen': '3 (Schatten und Umkleide)',
        'Skipper inklusive': 'Ja',
        'Abfahrt': 'Yachthafen Cannigione',
        'Sprachen': 'Englisch, Italienisch'
      },
      amenities: [
        ['sailboat', 'Segeln lernen'], ['utensils', 'Leichtes Mittagessen'], ['fish', 'Schnorchelausrüstung'], ['umbrella', 'Schattiges Cockpit'],
        ['droplet', 'Süßwasserdusche'], ['life-buoy', 'Sicherheitsausrüstung']
      ],
      time: '9:00 – 17:30',
      duration: '8,5 Stunden'
    },
    {
      id: 'mlf-boat-0005',
      name: 'Private Motoryacht',
      headline: 'Ihre eigene Yacht samt Crew für einen Tag',
      type: 'motor-yacht',
      vessel: 'Motoryacht',
      location: 'porto-cervo',
      capacity: 12,
      priceAdult: 240,
      priceChild: 160,
      languages: ['EN', 'IT', 'FR'],
      included: ['Mittagessen', 'Getränke', 'Handtücher'],
      image: IMG + 'gallery-molofy-08.jpg',
      gallery: [
        'gallery-molofy-08.jpg', 'gallery-molofy-17.jpg', 'gallery-molofy-18.jpg',
        'gallery-molofy-19.jpg', 'gallery-molofy-04.jpg', 'gallery-molofy-06.jpg'
      ],
      short: 'Großzügige Decks, eine eigene Crew und eine auf Ihre Gruppe zugeschnittene Route – die Premium-Art, die Gegend zu erkunden.',
      intro: 'Feiern, entspannen oder einfach den Luxus von viel Platz genießen: auf einer modernen Motoryacht, auf der eine professionelle Crew sich um jedes Detail kümmert.',
      description: [
        'Ab Porto Cervo an der Costa Smeralda bringt die Yacht Sie, wohin der Tag Sie ruft: zum berühmten rosa Sand von Budelli (vom Wasser aus betrachtet), zu den Lagunen von Spargi oder zu einem ruhigen Ankerplatz, den nur Einheimische kennen.',
        'Das Mittagessen wird an Bord zubereitet und auf dem Achterdeck serviert, dazu gibt es den ganzen Tag gekühlte Getränke. Paddleboards und Schnorchelausrüstung stehen bereit, sobald Sie ins Wasser möchten.'
      ],
      specs: {
        'Bootstyp': 'Flybridge-Motoryacht',
        'Länge': '18 m',
        'Motoren': '2 × 800 PS',
        'Reisegeschwindigkeit': '22 Knoten',
        'Skipper inklusive': 'Ja',
        'Abfahrt': 'Yachthafen Porto Cervo',
        'Sprachen': 'Englisch, Italienisch, Französisch'
      },
      amenities: [
        ['utensils', 'Mittagessen an Bord zubereitet'], ['wine', 'Getränke inklusive'], ['sun', 'Flybridge-Sonnendeck'], ['waves', 'Paddleboards'],
        ['fish', 'Schnorchelausrüstung'], ['droplet', 'Dusche und WC'], ['music', 'Soundsystem'], ['life-buoy', 'Schwimmwesten für alle Altersgruppen']
      ],
      time: '9:30 – 17:30',
      duration: '8 Stunden'
    }
  ].map((boat) => Object.assign({ guidelines: COMMON_GUIDELINES, policy: POLICY }, boat));

  Molofy.getBoat = (id) => Molofy.boats.find((b) => b.id === id) || null;
  Molofy.typeLabel = (key) => (Molofy.boatTypes.find((t) => t.key === key) || {}).label || key;
  Molofy.locationLabel = (key) => (Molofy.locations.find((l) => l.key === key) || {}).label || key;
  Molofy.boatUrl = (boat) => `boat-details.html?id=${encodeURIComponent(boat.id)}`;

  /* ---------- Boat card (opts.book links straight to the booking page) ---------- */
  Molofy.renderBoatCard = function (boat, opts = {}) {
    const url = opts.book ? `booking.html?boat=${encodeURIComponent(boat.id)}` : Molofy.boatUrl(boat);
    const cta = opts.book ? 'Jetzt buchen' : 'Details ansehen';
    const avail = opts.date ? Molofy.getAvailability(boat, opts.date) : null;
    let availNote = '';
    if (avail) {
      const cls = avail.free === 0 ? 'is-full' : avail.status === 'few' ? 'is-few' : 'is-ok';
      const text = avail.free === 0 ? 'Nicht verfügbar' : `${avail.free} ${avail.free === 1 ? 'Platz' : 'Plätze'} frei`;
      availNote = `<p class="boat-card__avail ${cls}">${icon('calendar')}${text} am ${fmt.dateShort(opts.date)}</p>`;
    }

    return `
      <article class="boat-card reveal">
        <a class="boat-card__media" href="${url}" tabindex="-1" aria-hidden="true">
          <img src="${boat.image}" alt="" loading="lazy" width="800" height="560">
          <span class="chip chip--glass">${escape(Molofy.typeLabel(boat.type))}</span>
          ${boat.isNew ? '<span class="chip chip--gold">Neu bei MOLOFY</span>' : ''}
        </a>
        <div class="boat-card__body">
          <p class="boat-card__loc">${icon('map-pin')}${escape(Molofy.locationLabel(boat.location))}</p>
          <h3 class="boat-card__title"><a href="${url}">${escape(boat.name)}</a></h3>
          <p class="boat-card__desc">${escape(boat.short)}</p>
          <ul class="boat-card__meta">
            <li>${icon('users')}Bis zu ${boat.capacity} Gäste</li>
            <li>${icon('ship')}${escape(boat.vessel)}</li>
            <li>${icon('clock')}${escape(boat.time)}</li>
          </ul>
          ${availNote}
          <div class="boat-card__foot">
            <p class="price"><span class="price__from">Ab</span><strong>${fmt.money(boat.priceAdult)}</strong><span class="price__unit">/ Person</span></p>
            <a class="btn btn-outline btn-sm" href="${url}" aria-label="${cta}: ${escape(boat.name)}">${cta} ${icon('arrow-right')}</a>
          </div>
        </div>
      </article>`;
  };

  /* =========================================================
     HOME PAGE
     ========================================================= */
  Molofy.pages.home = function () {
    const form = Molofy.$('#heroSearch');
    const error = Molofy.$('.search-error', form);
    const dateInput = form.date;
    dateInput.min = Molofy.date.toISO(Molofy.date.addDays(Molofy.date.today(), 1));
    dateInput.max = Molofy.date.toISO(Molofy.date.addMonths(Molofy.date.today(), 12));

    Molofy.$('#boatGrid').innerHTML = Molofy.boats.map((b) => Molofy.renderBoatCard(b)).join('');
    Molofy.observeReveal(Molofy.$('#boatGrid'));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const guests = parseInt(form.guests.value, 10);
      const date = form.date.value;
      let message = '';
      if (!guests || guests < 1 || guests > 12) message = 'Bitte geben Sie zwischen 1 und 12 Gäste ein.';
      else if (date && (date < dateInput.min || date > dateInput.max)) message = 'Bitte wählen Sie ein Datum ab morgen bis maximal 12 Monate im Voraus.';
      error.textContent = message;
      error.hidden = !message;
      form.guests.toggleAttribute('aria-invalid', message.includes('Gäste'));
      form.date.toggleAttribute('aria-invalid', message.includes('Datum'));
      if (message) return;

      window.location.href = `boats.html?${new URLSearchParams(date ? { date, guests } : { guests })}`;
    });

  };

  /* =========================================================
     BOATS LISTING PAGE (boats.html?date=YYYY-MM-DD&guests=N)
     ========================================================= */
  Molofy.pages.boats = function () {
    const grid = Molofy.$('#boatGrid');
    const empty = Molofy.$('#boatEmpty');
    const summary = Molofy.$('#searchSummary');

    const minDate = Molofy.date.toISO(Molofy.date.addDays(Molofy.date.today(), 1));
    const maxDate = Molofy.date.toISO(Molofy.date.addMonths(Molofy.date.today(), 12));
    const dateParam = Molofy.param('date') || '';
    const date = dateParam >= minDate && dateParam <= maxDate ? dateParam : '';
    const guestsParam = parseInt(Molofy.param('guests'), 10);
    const guests = guestsParam >= 1 && guestsParam <= 12 ? guestsParam : 0;

    Molofy.store.set('search', { date, guests });

    const list = Molofy.boats.filter((boat) => {
      if (guests && boat.capacity < guests) return false;
      return !date || Molofy.getAvailability(boat, date).free >= (guests || 1);
    });
    grid.innerHTML = list.map((b) => Molofy.renderBoatCard(b, { date })).join('');
    empty.hidden = list.length > 0;
    Molofy.observeReveal(grid);

    if (date || guests) {
      const parts = [];
      if (guests) parts.push(fmt.plural(guests, 'Gast', 'Gäste'));
      if (date) parts.push(fmt.date(date));
      summary.innerHTML = `
        <p>${icon('search')}<span><strong>${list.length} von ${Molofy.boats.length}</strong> Erlebnisse passen zu Ihrer Suche: ${escape(parts.join(' · '))}</span></p>
        <a class="link-btn" href="boats.html">Suche zurücksetzen</a>`;
      summary.hidden = false;
    }
  };

  /* =========================================================
     BOAT DETAILS PAGE
     ========================================================= */
  Molofy.pages.details = function () {
    const root = Molofy.$('#boatDetails');
    const boat = Molofy.getBoat(Molofy.param('id'));
    const crumb = Molofy.$('#crumbName');

    if (!boat) {
      crumb.textContent = 'Nicht gefunden';
      root.innerHTML = `
        <div class="container">
          <div class="state-card card">
            ${icon('compass', 'state-card__icon')}
            <h1>Dieses Boot konnten wir nicht finden</h1>
            <p>Der Link ist möglicherweise veraltet. Werfen Sie stattdessen einen Blick auf alle unsere Erlebnisse.</p>
            <a class="btn btn-gold" href="boats.html">Alle Boote ansehen ${icon('arrow-right')}</a>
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

    const galleryHtml = boat.gallery.map((file, i) => `
      <a class="dg-item${i === 0 ? ' dg-main' : ''}" href="${IMG + file}" data-lightbox="boat" data-caption="${escape(boat.name)}">
        <img src="${IMG + file}" alt="${escape(boat.name)} – Foto ${i + 1}" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}>
      </a>`).join('');

    const specsHtml = Object.entries(boat.specs).map(([k, v]) => `
      <div class="spec"><dt>${escape(k)}</dt><dd>${escape(v)}</dd></div>`).join('');

    const amenitiesHtml = boat.amenities.map(([ic, label]) => `
      <li>${icon(ic)}<span>${escape(label)}</span></li>`).join('');

    root.innerHTML = `
      <section class="container detail-gallery" aria-label="Fotogalerie">
        <div class="dg-grid">${galleryHtml}</div>
        <button type="button" class="btn btn-light btn-sm dg-all" data-open-gallery="boat">${icon('grid')} Alle ${boat.gallery.length} Fotos ansehen</button>
      </section>

      <div class="container detail-layout">
        <article class="detail-main">
          <header class="detail-head reveal">
            <span class="badge-navy">${escape(Molofy.typeLabel(boat.type))}</span>
            <h1 class="detail-title">${escape(boat.headline)}</h1>
            <p class="detail-loc">${icon('map-pin')}${escape(boat.specs['Abfahrt'])}</p>
            ${boat.isNew ? '<p class="detail-meta"><span>Neu bei MOLOFY</span></p>' : ''}
          </header>

          <ul class="detail-facts reveal">
            <li>${icon('tag')}<span>Preis</span><strong>${fmt.money(boat.priceAdult)} <small>/ Person</small></strong></li>
            <li>${icon('clock')}<span>Zeit</span><strong>${escape(boat.time)} <small>${escape(boat.duration)}</small></strong></li>
            <li>${icon('users')}<span>Max. Gäste</span><strong>${boat.capacity} Personen</strong></li>
            <li>${icon('globe')}<span>Sprachen</span><strong>${boat.languages.join(' · ')}</strong></li>
          </ul>

          <section class="detail-section reveal">
            <h2>${escape(boat.name)}</h2>
            <p class="lead">${escape(boat.intro)}</p>
            <div class="readmore" id="readMore">
              ${boat.description.map((p) => `<p>${escape(p)}</p>`).join('')}
            </div>
            <button type="button" class="link-btn readmore-toggle" aria-expanded="false" aria-controls="readMore">Mehr lesen ${icon('chevron-down')}</button>
          </section>

          ${boat.itinerary ? `
          <section class="detail-section reveal">
            <h2>Ablauf / Stopps</h2>
            <ol class="itinerary">${boat.itinerary.map((stop) => `<li>${escape(stop)}</li>`).join('')}</ol>
          </section>` : ''}

          <section class="detail-section reveal">
            <div class="checklists">
              <div>
                <h2>Das ist inklusive</h2>
                <ul class="checklist">${boat.included.map((i) => `<li>${icon('check')}${escape(i)}</li>`).join('')}</ul>
              </div>
              ${boat.bring ? `
              <div>
                <h2>Das sollten Sie mitbringen</h2>
                <ul class="checklist checklist--muted">${boat.bring.map((i) => `<li>${icon('check')}${escape(i)}</li>`).join('')}</ul>
              </div>` : ''}
            </div>
          </section>

          <section class="detail-section reveal">
            <h2>Eckdaten</h2>
            <dl class="specs">${specsHtml}<div class="spec"><dt>Maximale Kapazität</dt><dd>Bis zu ${boat.capacity} Gäste</dd></div></dl>
          </section>

          ${boat.amenities.length ? `
          <section class="detail-section reveal">
            <h2>Ausstattung &amp; Annehmlichkeiten</h2>
            <ul class="amenities">${amenitiesHtml}</ul>
          </section>` : ''}

          ${boat.requirements ? `
          <section class="detail-section reveal">
            <h2>Teilnahmevoraussetzungen</h2>
            <ul class="guidelines">${boat.requirements.map((r) => `<li>${icon('check-circle')}<span>${escape(r)}</span></li>`).join('')}</ul>
          </section>` : ''}

          <section class="detail-section reveal">
            <h2>Zeit, Dauer &amp; Preise</h2>
            <div class="table-wrap">
              <table class="options-table">
                <thead><tr><th scope="col">Zeit</th><th scope="col">Dauer</th><th scope="col">Erwachsene (9–99)</th><th scope="col">Kinder (2–8)</th></tr></thead>
                <tbody>
                  <tr>
                    <th scope="row">${escape(boat.time)}</th>
                    <td>${escape(boat.duration)}</td>
                    <td><strong>${fmt.money(boat.priceAdult)}</strong> <span class="muted">pro Erwachsenem</span></td>
                    <td>${fmt.money(boat.priceChild)} <span class="muted">pro Kind</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p class="note">${icon('info')}Zahlen Sie online eine Anzahlung von 20 %, um Ihre Buchung zu sichern, und begleichen Sie den Restbetrag vor dem Einsteigen direkt beim Anbieter. Die Preise sind saisonabhängig und können sich von Monat zu Monat ändern – der Endpreis wird bei der Buchung angezeigt, ohne zusätzliche Kosten.</p>
          </section>

          <section class="detail-section reveal">
            <h2>Wichtige Informationen &amp; Hinweise</h2>
            <ul class="guidelines">${boat.guidelines.map((g) => `<li>${icon('check-circle')}<span>${escape(g)}</span></li>`).join('')}</ul>
            <div class="policy">
              <h3>${icon('cloud-sun')}Wetter &amp; Stornierung</h3>
              <ul>${boat.policy.map((p) => `<li>${escape(p)}</li>`).join('')}</ul>
            </div>
          </section>
        </article>

        <aside class="detail-aside">
          <div class="book-card card" id="bookCard">
            <p class="book-card__price"><strong>${fmt.money(boat.priceAdult)}</strong><span>pro Person</span></p>
            <dl class="book-card__facts">
              <div><dt>Zeit</dt><dd>${escape(boat.time)} <small>${escape(boat.duration)}</small></dd></div>
              <div><dt>Abfahrtshafen</dt><dd>${escape(Molofy.locationLabel(boat.location))}</dd></div>
              <div><dt>Max. Gäste</dt><dd>${boat.capacity} Personen</dd></div>
              <div><dt>Sprachen</dt><dd>${boat.languages.join(' · ')}</dd></div>
            </dl>
            <ul class="pill-list">${boat.included.map((i) => `<li>${icon('check')}${escape(i)}</li>`).join('')}</ul>
            <div class="book-card__cal">
              <p class="book-card__label">Verfügbarkeit prüfen</p>
              <div id="miniCalendar"></div>
              <p class="book-card__selected" id="selectedDateText" aria-live="polite"></p>
            </div>
            <a class="btn btn-gold btn-block btn-lg" id="bookBtn" href="${bookUrl}">Dieses Boot buchen ${icon('arrow-right')}</a>
            <ul class="trust-list">
              <li>${icon('badge-check')}Handverlesenes Erlebnis</li>
              <li>${icon('wallet')}20 % Anzahlung · Rest an Bord</li>
              <li>${icon('globe')}Crew spricht ${boat.languages.join(', ')}</li>
              <li>${icon('cloud-sun')}Wird das Erlebnis vom Anbieter wegen schlechten Wetters abgesagt, unterstützt MOLOFY Sie bei der Erstattung oder Umbuchung.</li>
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
      toggle.innerHTML = `${open ? 'Weniger anzeigen' : 'Mehr lesen'} ${icon('chevron-down')}`;
    });


    /* Mini availability calendar */
    const selectedText = Molofy.$('#selectedDateText');
    const bookBtn = Molofy.$('#bookBtn');
    const updateSelected = () => {
      if (selectedDate) {
        const a = Molofy.getAvailability(boat, selectedDate);
        selectedText.innerHTML = `${icon('calendar')}<span><strong>${fmt.date(selectedDate)}</strong> · ${a.free} ${a.free === 1 ? 'Platz' : 'Plätze'}</span>`;
      } else {
        selectedText.innerHTML = `<span class="muted">Wählen Sie ein grünes Datum, um Ihre Buchung vorauszufüllen.</span>`;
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
      <p><strong>${fmt.money(boat.priceAdult)}</strong> <span>/ Person</span></p>
      <a class="btn btn-gold" href="${bookUrl}">Dieses Boot buchen</a>`;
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
