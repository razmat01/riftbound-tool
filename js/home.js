/* Home page: title and totals, "Next up", the globe, and the list of finished events.
   Everything comes from events.js and upcoming.js; a new entry there is all a new event needs. */
(function () {
  'use strict';
  const RB = window.RB;
  const { $, esc, num } = RB;

  RB.pages.home = {
    show(container, route, dataset, signal) {
      const total = (field) => RB.events.reduce((sum, e) => sum + (e[field] || 0), 0);

      container.innerHTML = `
        <div class="content">
          <section class="hero">
            <div class="hero-text">
              <h1>Raj’s<br> Riftbound Tool</h1>
              <p class="hero-intro">Legend rankings, matchups and best decks from Riftbound’s biggest tournaments, all in one place.</p>
              <p class="hero-totals"><b>${RB.events.length}</b> events, <b>${num(total('pilots'))}</b> pilots and <b>${num(total('matches'))}</b> matches so far.</p>
              ${RB.upcoming.length ? nextUpHTML() : ''}
            </div>
            <div class="hero-globe" aria-label="Event globe">
              <div class="globe" id="globe-box"><canvas id="globe" role="img" aria-label="Globe of Riftbound events. Drag to spin, hover or tap a dot for details."></canvas><div id="globe-card" role="dialog" aria-label="Event" aria-live="polite"></div></div>
              <div class="globe-bar">
                <button type="button" class="toggle" id="globe-meta" style="${RB.setColours(RB.setByName(RB.events[0]?.set))}" aria-pressed="false" title="Highlight only the events played in the current meta (${esc(RB.currentMeta.label)})"><i aria-hidden="true"></i><span>Current meta only</span></button>
                <span class="globe-key"><i class="finished"></i>Completed, sized by pilots</span><span class="globe-key"><i class="upcoming"></i>Upcoming</span>
                <span id="globe-hint">Drag to spin, ${RB.touch ? 'tap' : 'hover'} a dot</span>
              </div>
            </div>
          </section>
          <section>
            <div class="events-head"><h2>Events</h2><div class="options" id="events-sort" role="group" aria-label="Sort events by"></div></div>
            <div class="events-columns" aria-hidden="true"><span>Event</span><span>Players</span><span>Featured legends</span><span>Winner</span></div>
            <div class="events-list" id="events-list"></div>
          </section>
          <footer class="site-footer">Data from <a href="https://rift.yomis-place.de" target="_blank" rel="noopener">rift.yomis-place.de</a>, <a href="https://boundrift.com" target="_blank" rel="noopener">boundrift.com</a> and <a href="https://riftdecks.com" target="_blank" rel="noopener">riftdecks.com</a>. Event dates from <a href="https://playriftbound.com" target="_blank" rel="noopener">playriftbound.com</a>.</footer>
        </div>`;

      let sortBy = SORTS[RB.saved.get('rb-home-sort')] ? RB.saved.get('rb-home-sort') : 'date';
      const draw = () => {
        $('events-sort').innerHTML =
          `<span class="options-label">Sort by</span>${RB.options(Object.entries(SORTS).map(sortLabel), sortBy)}`;
        $('events-list').dataset.sort = sortBy;
        $('events-list').innerHTML = SORTS[sortBy].list();
      };
      $('events-sort').onclick = (e) => {
        const button = e.target.closest('button');
        if (!button) return;
        RB.saved.set('rb-home-sort', (sortBy = button.dataset.value));
        draw();
      };
      draw();

      $('next-up-all')?.addEventListener('click', (e) => {
        $('next-up-list').classList.add('all');
        e.target.remove();
      });
      /* a region name in the list, or a line under "Next up", turns the globe to that event */
      container.onclick = (e) => {
        const button = e.target.closest('[data-globe]');
        if (button) RB.showOnGlobe(button.dataset.globe);
      };
      RB.startGlobe(signal);
      return {};
    },
  };

  const upcomingName = (u) => u.name.replace(/^Riftbound\s+/, '');
  RB.upcomingName = upcomingName;

  const nextUpHTML = () =>
    '<div class="next-up"><h2>Next up</h2><ol id="next-up-list">' +
    RB.upcoming
      .map((u) => {
        const line = `<span class="next-up-date">${esc(u.date)}</span><b>${esc(upcomingName(u))}</b><span class="next-up-city">${esc(u.city)}</span>`;
        return u.lat == null
          ? `<li><div>${line}</div></li>`
          : `<li><button type="button" data-globe="${esc(u.name)}" title="Show on globe">${line}</button></li>`;
      })
      .join('') +
    `</ol>${RB.upcoming.length > 5 ? `<button type="button" class="link" id="next-up-all">Show all ${RB.upcoming.length} upcoming events</button>` : ''}</div>`;

  /* ---------- one event in the list ---------- */

  function eventRow(e) {
    const set = RB.setByName(e.set);
    const continent = RB.continentOf(e);
    const place = continent
      ? `<button type="button" class="region" data-globe="${esc(e.slug)}" title="Show on globe (${continent})" aria-label="${esc(e.region || continent)}: show ${esc(RB.eventName(e))} on the globe">${RB.continentIcon(continent)}<span>${esc(e.region || continent)}</span></button>`
      : `<span class="region">${esc(e.region || '')}</span>`;
    const featured = (e.featured || [])
      .map(
        (f) =>
          `<li>${RB.portrait(f.img, 'size-40')}<span class="featured-name${f.short.length > 14 ? ' long' : ''}">${esc(f.short)}</span>${RB.tagChip({ name: f.tag })}</li>`,
      )
      .join('');
    return (
      `<article class="event-row tier-${RB.eventTier(e).id}" style="${RB.setColours(set)}">` +
      `<div class="event-main"><p class="event-chips">${RB.eventTypeChip(e)}<span class="event-set">${RB.setMark(set, 'small')}${set?.code ? `<span class="set-code">${esc(set.code)}</span>` : ''}</span>${RB.banBadge(e)}${RB.currentMetaMark(e)}</p>` +
      `<h3><a href="${RB.address({ page: 'event', slug: e.slug })}" data-go="event" data-event="${esc(e.slug)}">${RB.eventTitleHTML(e)}</a></h3>` +
      `<p class="event-where"><span>${esc(RB.eventDate(e))}</span><span>${esc(e.city || e.location || '')}</span>${place}</p></div>` +
      `<div class="event-count"><b>${num(e.pilots)}</b><span>pilots</span><small>${num(e.matches)} matches</small></div>` +
      `<ul class="event-featured" aria-label="Featured legends">${featured}</ul>` +
      (e.summary ? `<p class="event-summary">${esc(e.summary)}</p>` : '') +
      `<div class="event-winner"><small>Winner</small><b>${esc(e.winner || '—')}</b><span title="${esc(e.winnerLegend || '')}">${esc(RB.splitName(e.winnerLegend)[0])}</span></div>` +
      `<div class="event-art">${e.winnerImg ? RB.portrait(e.winnerImg, 'wide') : ''}</div></article>`
    );
  }

  /* ---------- sorting: each entry gives the list as html, with headings where they help ---------- */

  const sortLabel = ([id, { label, phoneLabel }]) => [
    id,
    phoneLabel ? `<span class="wide-text">${label}</span><span class="phone-text">${phoneLabel}</span>` : label,
  ];

  /* a heading with the set's logo (when there is a set), a name and a small remark */
  function heading({ set, name = '', remark = '' }) {
    const mark = set ? RB.setMark(set, 'medium') + (set.code ? `<span class="set-code">${esc(set.code)}</span>` : '') : '';
    return (
      `<h3 class="group" style="${RB.setColours(set)}">${mark}${name ? `<span class="group-name">${esc(name)}</span>` : ''}` +
      `${remark ? `<small>${esc(remark)}</small>` : ''}</h3>`
    );
  }
  const grouped = (key, order, head) => {
    const groups = new Map();
    RB.events.forEach((e) => groups.set(key(e), [...(groups.get(key(e)) || []), e]));
    return [...groups]
      .sort(([a], [b]) => order(a, b))
      .map(([k, list]) => head(k, list) + list.map(eventRow).join(''))
      .join('');
  };
  const events = (list) => RB.count(list.length, 'event');
  const byName = (a, b) => (a < b ? -1 : 1);
  const TYPES = ['World Championship', 'Regional Championship', 'Regional Qualifier']; // then the others, by name
  const typeOrder = (type) => (TYPES.indexOf(type) + 99) % 99;
  const longDate = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' });

  const SORTS = {
    date: {
      label: 'Date',
      list() {
        let set = null;
        let after = null; // whether the event above was played after the ban list
        return RB.events
          .map((e) => {
            let head = '';
            if (e.set !== set) {
              const data = RB.setByName(e.set);
              head = heading({ set: data, remark: data?.released ? 'Set released ' + longDate(data.released) : '' });
              after = null;
            } else if (after && e.postBans === false) head = `<p class="ban-line"><span>${esc(e.banNote || 'Ban list update')}</span></p>`;
            set = e.set;
            if (e.postBans != null) after = e.postBans;
            return head + eventRow(e);
          })
          .join('');
      },
    },
    type: {
      label: 'Event type',
      phoneLabel: 'Type',
      list: () =>
        grouped(
          (e) => e.eventType || 'Other',
          (a, b) => typeOrder(a) - typeOrder(b) || byName(a, b),
          (type, list) => heading({ name: type, remark: events(list) }),
        ),
    },
    players: {
      label: 'Player count',
      phoneLabel: 'Players',
      list: () =>
        RB.events
          .slice()
          .sort((a, b) => b.pilots - a.pilots)
          .map(eventRow)
          .join(''),
    },
    region: {
      label: 'Region',
      list: () =>
        grouped(
          (e) => e.region || 'Other',
          byName,
          (region, list) => heading({ name: region, remark: events(list) }),
        ),
    },
    meta: {
      label: 'Meta / Set',
      phoneLabel: 'Meta',
      list: () =>
        RB.metas
          .map(({ slugs }) => {
            const list = slugs.map(RB.eventBySlug).sort((a, b) => b.pilots - a.pilots);
            const { set, postBans, banNote } = list[0];
            const remark = postBans == null || !banNote ? '' : postBans ? banNote : 'Before the ' + banNote;
            return (
              heading({ set: RB.setByName(set), name: postBans == null ? '' : postBans ? 'Post bans' : 'Pre-bans', remark }) +
              list.map(eventRow).join('')
            );
          })
          .join(''),
    },
  };
})();
