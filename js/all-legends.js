/* All Legend Rankings: every legend over many events at once. Address: ?page=all-legends (plus &events=slug,slug when some are picked).

   The page works on the dataset of the chosen events (all of them at first). Everything on it, the tags included, is worked out
   again for every choice, from the events' own data files. Nothing here is stored or generated beforehand. */
(function () {
  'use strict';
  const RB = window.RB;
  const { $, esc, num, percent, record, count, ordinal } = RB;
  const P = RB.PILOT;
  let ds; // dataset of the chosen events
  let sort;
  let opened; // ids of the legends whose details are open

  const html = `
    <section class="masthead" id="legends-masthead"></section>
    <div class="content">
      <div class="picker-slot"><div id="legends-picker"></div></div>
      <div class="controls">
        <label class="control">Rank by <select class="wide-field" id="legends-basis"></select></label>
        <label class="control">Min pilots <input type="number" id="legends-min" min="1" max="999" value="1"></label>
        <p class="note" id="legends-note"></p>
        <label class="control push">Tag <select id="legends-tag"><option value="">All</option>${RB.OVERALL_TAGS.map((t) => `<option>${t.name}</option>`).join('')}</select></label>
      </div>
      <div class="table-wrap"><table class="table board" id="legends-table"></table></div>
      <div class="tag-key" id="legends-key"></div>
    </div>`;

  /* ---------- the figures of one legend over the chosen events ----------
     rows: what RB.totals() gives, plus
       events, titles      number of events it was played at, pilot rows of the events it won
       recent, before      its results at the newest third of the events and at the rest (see RB.form)
       conversionIndex     converted pilots compared with what an average legend would have at the same events: 1.5 = half as many again.
                           Needed because Day 2 rates (about 1 in 5) and prize cutoffs at Showdowns (about 1 in 12) are not comparable
       history             one entry per event: { table, row } from RB.perEvent, row is undefined when nobody played it there */
  function legendRows() {
    if (ds.legendRows) return ds.legendRows;
    const tables = RB.perEvent(ds);
    const form = RB.form(ds);
    return (ds.legendRows = RB.totals(ds)
      .rows.filter((x) => x.pilots > 0)
      .map((x) => {
        const history = tables.map((table) => ({ table, row: table.legends[x.id] }));
        const expected = history.reduce((sum, { table, row }) => sum + (row ? row.pilots * table.conversion : 0), 0);
        return {
          ...x,
          history,
          events: history.filter((h) => h.row?.pilots).length,
          titles: x.pilotRows.filter((p) => p[P.RANK] === 1),
          conversionIndex: expected > 0 ? x.converted / expected : null,
          recent: form?.legends[x.id].recent || null,
          before: form?.legends[x.id].before || null,
        };
      }));
  }

  /* ---------- what "Rank by" offers. needsPilots: legends under "Min pilots" are faded and go last ---------- */
  const BASES = {
    'Most Played': { score: (x) => x.pilots, note: 'Number of pilots on the legend at the events shown.' },
    'Win Rate vs Field': {
      score: (x) => x.fieldWinRate,
      needsPilots: true,
      note: 'Match win % vs other legends (W / (W+L+D)); mirrors and Unknown opponents excluded.',
    },
    'Recent Win Rate': {
      score: (x) => x.recent?.winRate,
      needsPilots: true,
      note: 'Win % vs field at the newest third of the events shown.',
    },
    'Conversion vs Field': {
      score: (x) => x.conversionIndex,
      needsPilots: true,
      note: 'Pilots who made Day 2 (or the prizes at a Showdown), compared with an average legend at the same events.',
    },
    'Top 8s': {
      score: (x) => x.top8 * 1000 + x.titles.length * 10 + x.pilots / 1000,
      note: 'Top 8 finishes at the events shown, then event wins, then pilots.',
    },
  };
  const basis = () => BASES[$('legends-basis').value];
  const enough = (x) => x.pilots >= Math.max(1, +$('legends-min').value || 1);
  const faded = (x) => sort.column == null && basis().needsPilots && !enough(x);

  /* ---------- the columns (see RB.board in js/widgets.js) ---------- */
  function columns() {
    const tags = RB.overallTags(ds);
    const mostShare = Math.max(...legendRows().map((x) => x.share));
    const muted = (text) => `<span class="muted">${text}</span>`;
    const legendCell = (x, place) =>
      `<button type="button" class="legend-cell" data-details="${x.id}" aria-expanded="${opened.has(x.id)}" title="Show ${esc(ds.legends[x.id].short)} event by event">` +
      `<span class="phone-place">${place}</span>${RB.legendPortrait(ds.legends[x.id], 'size-40')}${RB.legendName(ds.legends[x.id])}${RB.icons.chevron}</button>` +
      `<div class="phone-tags">${RB.tagChips(tags, x.id)}</div>`;
    const recentCell = (x) => {
      if (!x.recent || x.recent.winRate == null) return muted('—');
      const change = x.before.winRate == null ? null : (x.recent.winRate - x.before.winRate) * 100;
      const arrow = change == null || Math.abs(change) < 0.05 ? '' : change > 0 ? '<span class="good">▲' : '<span class="bad">▼';
      return `${percent(x.recent.winRate)} ${arrow ? `${arrow} ${Math.abs(change).toFixed(1)}</span>` : ''}`;
    };
    return [
      { title: '#', cls: 'center col-place', cell: (x, place) => RB.place(place, faded(x)) },
      { title: 'Legend', cls: 'col-legend', value: (x) => ds.legends[x.id].name, cell: legendCell },
      { title: 'Tags', cls: 'col-tags', cell: (x) => RB.tagChips(tags, x.id) },
      { title: 'Players', cls: 'number', value: (x) => x.pilots, cell: (x) => num(x.pilots) },
      { title: 'Players %', cls: 'number has-bar', value: (x) => x.share, cell: (x) => percent(x.share) + RB.cellBar(x.share / mostShare) },
      ds.several && {
        title: 'Events',
        hint: 'Events the legend was played at, out of the events shown.',
        cls: 'number',
        value: (x) => x.events,
        cell: (x) => `${x.events}<small>/${ds.events.length}</small>`,
      },
      {
        title: 'Record vs field',
        cls: 'number',
        value: (x) => x.fieldWins,
        cell: (x) => record(num(x.fieldWins), num(x.fieldLosses), num(x.fieldDraws)),
      },
      {
        title: 'Win % vs field',
        hint: 'Wins / (wins + losses + draws) against other legends. Mirror matches and unknown legends are left out.',
        cls: 'number has-bar',
        value: (x) => x.fieldWinRate,
        cell: (x) => percent(x.fieldWinRate) + RB.winRateBar(x.fieldWinRate),
      },
      RB.form(ds) && {
        title: 'Recent win %',
        hint: 'Win % vs field at the newest third of the events shown. The arrow says how many points that is above or below the events before.',
        cls: 'number',
        value: (x) => x.recent.winRate,
        cell: recentCell,
        tip: recentTip,
      },
      ds.several && {
        title: 'Win % by event',
        hint: 'One bar for each event, the oldest on the left. Up is above 50%, down is below, faded is under 10 games.',
        cls: 'col-form',
        cell: formChart,
      },
      {
        title: 'Conversion',
        hint: 'Pilots who made Day 2, or the cash prize cutoff at a Showdown. In brackets: how many made it and how many missed.',
        cls: 'number',
        value: (x) => x.conversion,
        cell: (x) => `${percent(x.conversion)} ${RB.madeMissed(x)}`,
        tip: conversionTip,
      },
      {
        title: 'vs average',
        hint: 'Conversion compared with an average legend at the same events. 1.50× is half as many again, 0.50× is half as many.',
        cls: 'number',
        value: (x) => x.conversionIndex,
        cell: (x) =>
          x.conversionIndex == null
            ? muted('—')
            : `<span class="${x.conversionIndex >= 1.15 ? 'good' : x.conversionIndex <= 0.85 ? 'bad' : ''}">${x.conversionIndex.toFixed(2)}×</span>`,
        tip: conversionTip,
      },
      { title: 'Top 8', cls: 'number', value: (x) => x.top8, cell: (x) => x.top8 || muted('0') },
      {
        title: 'Event wins',
        hint: 'All events won, Showdowns included. The Previous Winner tag counts Championships and Qualifiers only.',
        cls: 'number',
        value: (x) => x.titles.length,
        cell: (x) => x.titles.length || muted('0'),
        tip: titlesTip,
      },
      {
        title: 'Best finish',
        cls: 'number',
        value: (x) => (x.bestRank ? -x.bestRank : null),
        cell: (x) => (x.bestRank ? ordinal(x.bestRank) : '—'),
        tip: bestTip,
      },
    ].filter(Boolean);
  }

  const eventOf = (table) => RB.eventBySlug(table.event.slug);
  const name = (x) => `<b>${esc(ds.legends[x.id].short)}</b>`;
  const conversionTip = (x) =>
    `${name(x)}: ${x.converted} of ${num(x.pilots)} pilots made Day 2, or the cash prize cutoff at a Showdown.` +
    (x.conversionIndex > 0
      ? `<br>An average legend at the same events would have had ${(x.converted / x.conversionIndex).toFixed(1)}.`
      : '');
  const recentTip = (x) => {
    const { recent, before } = RB.form(ds);
    const line = (list, period) =>
      `${count(list.length, 'event')}: ${period.games ? `${percent(period.winRate)} over ${count(period.games, 'game')}` : 'not played'}`;
    return `${name(x)}, win % vs field<br>Newest ${line(recent, x.recent)}<br>Earlier ${line(before, x.before)}`;
  };
  const pilotLine = (p) => `${esc(RB.eventName(RB.eventBySlug(ds.events[p[P.EVENT]].slug)))}, ${esc(ds.players[p[P.PLAYER]])}`;
  const titlesTip = (x) =>
    x.titles.length ? `${name(x)} won<br>${x.titles.map(pilotLine).join('<br>')}` : `${name(x)} has not won an event shown here`;
  const bestTip = (x) => (x.bestPilot ? `${ordinal(x.bestRank)}: ${pilotLine(x.bestPilot)}` : `${name(x)} has no recorded finish`);

  /* tiny chart: one column per event, oldest on the left; up = above 50%, down = below, faded = under 10 games */
  function formChart(x) {
    const bars = x.history
      .map(({ table, row }) => {
        const title = esc(RB.eventName(eventOf(table)));
        if (!row?.games) return `<i class="not-played"${RB.tip(title + ': not played')}></i>`;
        const height = Math.min(50, Math.abs(row.winRate - 0.5) * 250).toFixed(0);
        const cls = (row.winRate >= 0.5 ? 'up' : 'down') + (row.games < 10 ? ' few' : '');
        return `<i class="${cls}" style="--height:${height}%"${RB.tip(`${title}: <b>${percent(row.winRate)}</b> (${count(row.games, 'game')})`)}></i>`;
      })
      .join('');
    return `<span class="form-chart">${bars}</span>`;
  }

  /* ---------- details of one legend: its results event by event, best and toughest matchups ---------- */
  function detailsHTML(x) {
    const rows = x.history
      .slice()
      .reverse() // newest first
      .map(({ table, row }) => {
        const event = eventOf(table);
        const link = `<a href="${RB.address({ page: 'event', slug: event.slug, left: ds.legends[x.id].name })}" data-go="event" data-event="${esc(event.slug)}" data-left="${esc(ds.legends[x.id].name)}">${esc(RB.eventName(event))}</a>`;
        const place = `<th scope="row">${link}<small>${esc(RB.eventDate(event))}</small></th>`;
        if (!row?.pilots) return `<tr class="not-played">${place}<td colspan="5">Not played</td></tr>`;
        const goal = RB.isShowdown(table.event.type) ? 'cash' : 'Day 2';
        return (
          `<tr>${place}<td class="number">${row.pilots}<small>${percent(row.share)}</small></td>` +
          `<td class="number">${percent(row.winRate)}${RB.winRateBar(row.winRate)}</td><td class="number record-column">${record(row.wins, row.losses, row.draws)}</td>` +
          `<td class="number converted-column">${row.converted}<small>${goal}, ${percent(row.converted / row.pilots, 0)}</small></td>` +
          `<td>${row.best ? `<b>${ordinal(row.best[P.RANK])}</b> ${esc(ds.players[row.best[P.PLAYER]])}` : '—'}</td></tr>`
        );
      })
      .join('');
    return (
      '<div class="legend-details"><table class="history"><thead><tr><th scope="col">Event</th><th scope="col" class="number">Pilots</th><th scope="col" class="number">Win % vs field</th>' +
      `<th scope="col" class="number record-column">Record vs field</th><th scope="col" class="number converted-column">Converted</th><th scope="col">Best finish</th></tr></thead><tbody>${rows}</tbody></table>` +
      `<div class="best-matchups"><h2>Best matchups</h2>${RB.matchupList(ds, x.id, RB.byBestWinRate, minGames())}</div>` +
      `<div class="toughest-matchups"><h2>Toughest matchups</h2>${RB.matchupList(ds, x.id, RB.byWorstWinRate, minGames())}</div></div>`
    );
  }
  const minGames = () => (ds.several ? 10 : 5); // games a matchup needs to be listed

  function showDetails(id, open) {
    const row = $('legends-table').querySelector(`tr[data-legend="${id}"]`);
    if (!row) return;
    row.classList.toggle('open', open);
    row.querySelector('[data-details]').setAttribute('aria-expanded', open);
    if (row.nextElementSibling?.classList.contains('details-row')) row.nextElementSibling.remove();
    if (!open) return;
    const x = legendRows().find((l) => l.id === id);
    row.insertAdjacentHTML('afterend', `<tr class="details-row"><td colspan="${row.cells.length}">${detailsHTML(x)}</td></tr>`);
  }

  /* ---------- drawing ---------- */

  function drawTable() {
    const { score, needsPilots, note } = basis();
    $('legends-note').textContent = note;
    const value = (x) => ((needsPilots && !enough(x)) || score(x) == null ? -Infinity : score(x));
    const ranked = legendRows()
      .slice()
      .sort((a, b) => (value(a) === value(b) ? a.id - b.id : value(b) - value(a)));
    const wanted = $('legends-tag').value;
    const tags = RB.overallTags(ds);
    const shown = columns();
    if (!shown.some((c) => c.title === sort.column)) sort = { column: null }; // some columns need several events
    RB.board($('legends-table'), {
      columns: shown,
      rows: ranked.filter((x) => !wanted || (tags[x.id] || []).some((t) => t.name === wanted)),
      sort,
      rowClass: (x) => (faded(x) ? 'faded' : ''),
      emptyText: wanted
        ? `No legend is ${wanted === 'Previous Winner' ? 'a Previous Winner' : wanted} at the events shown.`
        : 'No legends.',
      onSort: (next) => {
        sort = next;
        drawTable();
      },
    });
    opened.forEach((id) => showDetails(id, true));
    drawMasthead(ranked[0]);
  }

  /* title, the figures, and the art of the legend in first place */
  function drawMasthead(first) {
    const facts = [
      `<b>${legendRows().length}</b> legends`,
      `<b>${ds.events.length}</b> ${ds.events.length === 1 ? 'event' : 'events'}`,
      `<b>${num(ds.pilots.length)}</b> pilots`,
      `<b>${num(ds.matches.length)}</b> matches`,
    ];
    const [short, epithet] = first ? RB.splitName(ds.legends[first.id].name) : [];
    $('legends-masthead').innerHTML =
      `<div class="masthead-main"><h1>All Legend Rankings</h1><p class="masthead-facts">${facts.map((f) => `<span>${f}</span>`).join('')}</p></div>` +
      (first
        ? `<div class="masthead-winner"><p><small>${esc($('legends-basis').selectedOptions[0].textContent)}</small><b>${esc(short)}</b><span>${esc(epithet)}</span></p>` +
          `<div class="masthead-art">${RB.portrait(ds.legends[first.id].img, 'wide', { now: true })}</div></div>`
        : '');
  }

  /* below the table: what the tags and the less obvious columns mean */
  function drawKey() {
    const form = RB.form(ds);
    const date = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' });
    const now = form
      ? `Right now the newest ${count(form.recent.length, 'event')} (since ${date(form.since)}) ${form.recent.length === 1 ? 'is' : 'are'} compared with the ${count(form.before.length, 'event')} before.`
      : 'Rising and Falling need at least two events on different dates, so nothing is marked for this choice.';
    $('legends-key').innerHTML =
      `<h2>What the tags mean</h2><p class="lead">Tags follow the events shown. ${now}</p><dl>` +
      RB.OVERALL_TAGS.map((t) => `<div><dt>${RB.tagChip({ name: t.name })}</dt><dd>${t.meaning}.</dd></div>`).join('') +
      '</dl><h2>What the columns mean</h2><dl>' +
      columns()
        .filter((c) => c.hint)
        .map((c) => `<div><dt><b>${c.title}</b></dt><dd>${c.hint}</dd></div>`)
        .join('') +
      '</dl>';
  }

  /* ---------- the page ---------- */

  /* RB.pages['all-legends'].show() is called by js/app.js once the data of the chosen events has arrived */
  RB.pages['all-legends'] = {
    show(container, route, dataset) {
      ds = dataset;
      sort = { column: null };
      opened = new Set();
      container.innerHTML = html;

      const all = RB.events.map((e) => e.slug);
      let progress = '';
      let picked = ds.slugs;
      const picker = RB.eventPicker($('legends-picker'), {
        quick: [
          { label: `All Events (${all.length})`, slugs: all },
          { label: `Current Meta (${RB.currentMeta.slugs.length})`, slugs: RB.currentMeta.slugs },
        ],
        picked,
        summary: () => progress || summary(),
        onPick: pick,
      });
      async function pick(slugs) {
        picked = slugs;
        progress = 'Loading…';
        picker.refresh();
        try {
          const next = await RB.loadDataset(slugs, (done, total) => {
            progress = `Loading ${done} of ${total} events…`;
            if (picked === slugs) picker.refresh();
          });
          if (picked !== slugs) return; // another choice was made in the meantime
          ds = next;
        } catch (error) {
          if (picked !== slugs) return;
          RB.notice(error.message);
          picked = ds.slugs;
        }
        progress = '';
        opened.clear(); // legend ids belong to one dataset
        picker.show(picked);
        RB.remember({ picked });
        drawTable();
        drawKey();
      }

      $('legends-basis').innerHTML = Object.keys(BASES)
        .map((b) => `<option>${b}</option>`)
        .join('');
      $('legends-basis').onchange = () => {
        sort = { column: null };
        drawTable();
      };
      $('legends-min').onchange = $('legends-tag').onchange = drawTable;
      $('legends-table').onclick = (e) => {
        if (e.target.closest('.details-row, thead, .chip')) return;
        const id = +e.target.closest('tr')?.dataset.legend;
        if (Number.isNaN(id)) return;
        opened.has(id) ? opened.delete(id) : opened.add(id);
        showDetails(id, opened.has(id));
      };
      drawTable();
      drawKey();

      return {
        /* a matchup in the details opens the head to head, on the newest event shown, with the same events added together */
        headToHead(left, right) {
          const slugs = RB.selection(ds.slugs);
          RB.go({
            page: 'event',
            slug: slugs[0],
            tab: 'dashboard',
            left: ds.legends[left].name,
            right: ds.legends[right].name,
            picked: slugs,
          });
        },
      };
    },
  };

  const summary = () =>
    `${ds.several ? `<b>${ds.events.length} events added together</b>` : `Only <b>${esc(RB.eventName(RB.eventBySlug(ds.slugs[0])))}</b>`}. ` +
    'Click a legend to see it event by event.';
})();
