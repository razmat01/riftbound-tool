/* Event pages: the event's title with the winner's art, the tabs, and everything the tabs share.

   Every tab is its own file in js/tabs/ and adds itself to RB.eventTabs:
     RB.eventTabs.push({
       id, title,        id is also the address (#matchups) and the id of its <section> (tab-matchups). Nothing else on the page may
                         have an element id like it, or browsers scroll to that element
       pooled,           true: works with the events chosen in the "Events shown" bar. Otherwise it always shows this event only
       html,             the fixed parts of the tab
       setup(page),      once per visit: connect buttons and fields
       draw(page, ds),   put the numbers in; ds is the dataset to show (see js/data.js)
     });
   The tabs appear in the order of their <script> tags in index.html.

   page, handed to every tab:
     page.event     the entry from events.js              page.own     this event's dataset
     page.settings  what the visitor chose (legends, minimum games, sorting ...)
     page.redraw()  draw the open tab again after a setting changed
     page.headToHead(leftId, rightId)   show two legends on the Dashboard */
(function () {
  'use strict';
  const RB = window.RB;
  const { $, esc, num } = RB;

  RB.pages = RB.pages || {}; // one entry for each kind of page: home, event, all-legends
  RB.eventTabs = [];

  /* ---------- wording that depends on the event ---------- */

  /* the two parts of an event. Showdowns without Day 2 rounds are split into Swiss and the top cut */
  RB.stageNames = function (ds) {
    const { DAY, TOP_CUT } = RB.MATCH;
    const noDay2 = !ds.several && ds.showdown && ds.matches.every((m) => m[DAY] === 1 || m[TOP_CUT] === 1);
    return noDay2 ? ['Swiss', 'Top ' + (ds.pilots.filter((p) => p[RB.PILOT.TOP8]).length || 8)] : ['Day 1', 'Day 2'];
  };
  RB.conversionName = (ds) => (ds.showdown ? 'the Cash Prize Cutoff' : 'Day 2');

  /* ---------- the title area ---------- */

  function mastheadHTML({ event, own }) {
    const set = event.set ? RB.setByName(event.set) : null;
    /* "LigaMagic, São Paulo, Brazil": the host in front of the city, unless the title or city already says it */
    const host = String(own.events[0].location || '').split(' · ')[0];
    const newHost = host && !(event.city || '').startsWith(host) && host !== event.region && !event.title.includes(host);
    const where = [newHost && host, event.city || host].filter(Boolean).join(', ');
    const facts = [
      esc(RB.eventDate(event)),
      esc(where),
      `<b>${num(own.pilots.length)}</b> pilots`,
      `<b>${num(own.matches.length)}</b> matches`,
      `<b>${own.legends.length}</b> legends`,
    ];
    return (
      `<section class="masthead tier-${RB.eventTier(event).id}"><div class="masthead-main">` +
      `<p class="masthead-chips">${RB.eventTypeChip(event)}${set ? RB.setMark(set, 'small') : ''}${RB.banBadge(event)}${RB.currentMetaMark(event)}</p>` +
      `<h1>${RB.eventTitleHTML(event)}</h1>` +
      `<p class="masthead-facts">${facts.map((f) => f && `<span>${f}</span>`).join('')}</p></div>` +
      (event.winner
        ? `<div class="masthead-winner"><p><small>Winner</small><b>${esc(event.winner)}</b><span>${esc(RB.splitName(event.winnerLegend)[0])}</span></p>` +
          `<div class="masthead-art">${event.winnerImg ? RB.portrait(event.winnerImg, 'wide', { now: true }) : ''}</div></div>`
        : '') +
      '</section>'
    );
  }

  /* ---------- the page ---------- */

  /* Starting values for the "Min games" and "Min matches" fields. They follow the "Events shown" bar until the visitor types
     a number: with several events there is enough data to hide pairings with fewer than 5 games. */
  const startingMinimums = (ds) => ({
    minGames: !ds.several && /championship|continental/i.test(ds.type) ? 1 : 5,
    minMatches: ds.several ? 5 : 1,
  });

  /* RB.pages.event.show() is called by js/app.js once the event's data has arrived.
     route: { slug, tab, left, right, picked }; left and right are legend names, picked are the slugs for "Events shown" */
  RB.pages.event = {
    show(container, route, own) {
      const event = RB.eventBySlug(route.slug);
      const saveKey = 'rb-event-' + event.slug;
      const saved = RB.saved.object(saveKey);
      const firstTwo = own.legends.map((l) => l.name).concat(own.legends[0].name);

      let pooled = own; // dataset of the events chosen in the "Events shown" bar
      let typed = {}; // minimums typed by the visitor
      const drawn = new Set(); // tabs that are up to date, so going back to one is instant
      let openTab = null;

      const page = {
        event,
        own,
        settings: {
          left: route.left || saved.left || firstTwo[0], // names of the chosen legends
          right: route.right || saved.right || firstTwo[1],
          basis: route.basis || saved.basis || 'Most Played',
          ...startingMinimums(own),
        },
        picked: [event.slug],

        save() {
          const { left, right, basis } = page.settings;
          RB.saved.set(saveKey, JSON.stringify({ left, right, basis }));
          RB.remember({ left, right });
        },
        redraw() {
          drawn.clear();
          drawOpenTab();
        },
        setMinimum(which, value) {
          typed[which] = page.settings[which] = Math.max(1, Math.round(+value) || 1);
          page.redraw();
        },
        /* the chosen legends as positions in a dataset; a legend nobody played there gives way to the first ones on the list */
        sides(ds) {
          const find = (name) => legendCalled(name, ds.legends);
          const second = Math.min(1, ds.legends.length - 1);
          const left = Math.max(0, find(page.settings.left));
          const right = find(page.settings.right);
          return [left, right >= 0 ? right : left === second ? 0 : second];
        },
        headToHead(leftId, rightId) {
          const ds = datasetFor(openTab);
          if (rightId == null) {
            const [, right] = page.sides(ds);
            rightId = right !== leftId ? right : leftId === 0 ? Math.min(1, ds.legends.length - 1) : 0;
          }
          page.settings.left = ds.legends[leftId].name;
          page.settings.right = ds.legends[rightId].name;
          page.save();
          drawn.clear();
          if (openTab.id !== 'dashboard') return page.open('dashboard');
          drawOpenTab();
          scrollTo({ top: 0, behavior: RB.reducedMotion() ? 'auto' : 'smooth' });
        },
        open(id, { toContent = false } = {}) {
          openTab = RB.eventTabs.find((t) => t.id === id) || RB.eventTabs[0];
          RB.markTab(openTab.id);
          container.querySelectorAll('.tab').forEach((s) => s.classList.toggle('open', s.id === 'tab-' + openTab.id));
          const slot = container.querySelector(`#tab-${openTab.id} .picker-slot`);
          if (slot) slot.prepend(pickerBar);
          drawOpenTab();
          /* a tab starts at its own top, without jumping back up to the event's title */
          const top = container.querySelector('.content').offsetTop - $('header').offsetHeight - 14;
          if (toContent || scrollY > top + 1) scrollTo(0, top);
        },
        resized() {
          drawn.delete('matrix'); // its cells are sized to the window
          drawOpenTab();
        },
      };

      const datasetFor = (tab) => (tab.pooled ? pooled : own);
      function drawOpenTab() {
        if (!drawn.has(openTab.id)) openTab.draw(page, datasetFor(openTab));
        drawn.add(openTab.id);
        RB.fitTables();
      }

      /* ---------- the "Events shown" bar ---------- */
      const pickerBar = document.createElement('div');
      let progress = '';
      const meta = RB.metas.find((m) => m.key === event.metaKey);
      const all = RB.events.map((e) => e.slug);
      const picker = RB.eventPicker(pickerBar, {
        quick: [
          { label: 'This Event', slugs: [event.slug] },
          { label: `This Meta (${meta.slugs.length})`, slugs: meta.slugs },
          { label: `All Events (${all.length})`, slugs: all },
        ].filter((q, i) => i !== 1 || q.slugs.length > 1),
        picked: page.picked,
        current: event.slug,
        summary: () => progress || pickedSummary(pooled),
        fade: (e) => notReleasedYet(e),
        onPick: pick,
      });

      async function pick(slugs) {
        const previous = page.picked;
        page.picked = slugs;
        progress = 'Loading…';
        picker.refresh();
        try {
          const ds = await RB.loadDataset(slugs, (done, total) => {
            progress = `Loading ${done} of ${total} events…`;
            if (page.picked === slugs) picker.refresh();
          });
          if (page.picked !== slugs) return; // another choice was made in the meantime
          pooled = ds;
          Object.assign(page.settings, startingMinimums(ds), typed);
        } catch (error) {
          if (page.picked !== slugs) return;
          page.picked = previous;
          RB.notice(error.message);
        }
        progress = '';
        picker.show(page.picked);
        RB.remember({ picked: page.picked });
        page.redraw();
      }

      /* On the dashboard, events from before one of the two legends came out are greyed in the list, because they cannot have it. */
      function notReleasedYet(e) {
        if (openTab?.id !== 'dashboard') return '';
        const legends = page.sides(pooled).map((id) => pooled.legends[id]);
        const newest = Math.max(...legends.map((l) => RB.setOrder(l.set) ?? -1));
        const eventSet = RB.setOrder(e.set);
        if (eventSet == null || eventSet >= newest) return '';
        const names = [...new Set(legends.filter((l) => RB.setOrder(l.set) === newest).map((l) => l.short))];
        return `${names.join(' and ')} ${names.length > 1 ? "weren't" : "wasn't"} released yet for ${e.set}`;
      }

      /* ---------- put it on the page ---------- */
      container.innerHTML =
        mastheadHTML(page) +
        `<div class="content">${RB.eventTabs.map((t) => `<section class="tab" id="tab-${t.id}">${t.html}</section>`).join('')}</div>`;
      RB.eventTabs.forEach((t) => t.setup?.(page));

      page.open(route.tab);
      if (route.picked && route.picked.join() !== event.slug) pick(RB.selection(route.picked));
      return page;
    },
  };

  /* position of a legend in a list, by its name, its short name or the beginning of its name; -1 if it is not there */
  function legendCalled(name, legends) {
    const wanted = RB.legendKey(name);
    const exact = legends.findIndex((l) => RB.legendKey(l.name) === wanted || RB.legendKey(l.short) === wanted);
    return exact >= 0 ? exact : legends.findIndex((l) => RB.legendKey(l.name).startsWith(wanted));
  }

  /* one sentence under the "Events shown" bar */
  function pickedSummary(ds) {
    if (!ds.several)
      return `Only <b>${esc(RB.eventName(RB.eventBySlug(ds.slugs[0])))}</b>: ${num(ds.matches.length)} matches, ${num(ds.pilots.length)} pilots.`;
    const showdowns = ds.events.some((e) => RB.isShowdown(e.type));
    return (
      `<b>${ds.events.length} events added together</b>: ${num(ds.matches.length)} matches, ${num(ds.pilots.length)} pilots. ` +
      `Day 1 and Day 2 follow each event’s own split.${showdowns ? ' Showdowns count their cash prize cutoff as conversion.' : ''}`
    );
  }

  /* anything with data-pair="left,right" opens that head to head (right may be empty) */
  document.addEventListener('click', (e) => {
    const target = e.target.closest('[data-pair]');
    if (!target || !RB.page?.headToHead || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (RB.touch && target.tagName === 'TD') return; // on touch screens a matrix cell first shows its tooltip, which has a button
    e.preventDefault();
    RB.hideTip();
    const [left, right] = target.dataset.pair.split(',');
    RB.page.headToHead(+left, right ? +right : null);
  });
})();
