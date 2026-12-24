/* Dashboard tab: two legends head to head.
   From top to bottom: the blue and red band (the cut sits where the matches split), best and toughest matchups beside the
   comparison table, and both legends against every opponent. Also holds the legend chooser that opens from the band: its
   legends can be sorted A–Z or by pilots. */
(function () {
  'use strict';
  const RB = window.RB;
  const { $, esc, num, percent, record, count, ordinal } = RB;
  const P = RB.PILOT;
  let page; // the event page this tab belongs to
  let ds; // the dataset on screen

  const html = `
    <h2 class="visually-hidden">Dashboard</h2>
    <div class="picker-slot"><label class="control push"><span>Min games<span class="wide-text"> for matchup lists</span></span> <input type="number" id="dash-min-games" min="1" max="99"></label></div>
    <div class="versus" id="versus">
      <i class="versus-blue" aria-hidden="true"></i><i class="versus-draws" aria-hidden="true"></i>
      <button type="button" class="versus-card blue" id="card-left" tabindex="-1" aria-hidden="true"></button>
      <div class="versus-side blue"><button type="button" class="legend-button" id="pick-left" aria-haspopup="dialog"></button><b class="versus-wins" id="wins-left"></b><span class="versus-rate" id="rate-left"></span></div>
      <div class="versus-middle"><p class="versus-verdict" id="versus-verdict" aria-live="polite"></p><p class="versus-facts" id="versus-facts"></p><button type="button" class="button" id="swap-legends" title="Swap legends">${RB.icons.swap}<span>Swap</span></button></div>
      <div class="versus-side red"><button type="button" class="legend-button" id="pick-right" aria-haspopup="dialog"></button><b class="versus-wins" id="wins-right"></b><span class="versus-rate" id="rate-right"></span></div>
      <button type="button" class="versus-card red" id="card-right" tabindex="-1" aria-hidden="true"></button>
    </div>
    <div class="dash-columns"><div class="dash-side blue" id="side-left"></div><div class="dash-middle" id="dash-middle"></div><div class="dash-side red" id="side-right"></div></div>
    <section class="opponents">
      <div class="opponents-head"><h3 id="opponents-title"></h3><div class="options" id="opponents-sort" role="group" aria-label="Sort opponents by"></div></div>
      <p class="lead" id="opponents-note"></p>
      <ol class="opponents-list short" id="opponents-list"></ol>
      <button type="button" class="button more opponents-more" id="opponents-more"></button>
    </section>
    <dialog class="legend-picker" id="legend-picker" aria-labelledby="legend-picker-title">
      <div class="legend-picker-head"><h2 id="legend-picker-title"></h2><input type="search" id="legend-search" placeholder="Type a name" aria-label="Type a legend name" autocomplete="off"><button type="button" class="button quiet" id="legend-picker-close" aria-label="Close">${RB.icons.close}</button></div>
      <div class="options legend-picker-sort" id="legend-picker-sort" role="group" aria-label="Sort legends by"></div>
      <div class="legend-grid" id="legend-grid"></div>
      <p class="empty" id="legend-none" hidden>No legend by that name at this event.</p>
    </dialog>`;

  function setup(eventPage) {
    page = eventPage;
    page.settings.opponentsBy = 'left-rate';
    $('dash-min-games').onchange = (e) => page.setMinimum('minGames', e.target.value);
    $('swap-legends').onclick = () => {
      const s = page.settings;
      [s.left, s.right] = [s.right, s.left];
      page.save();
      page.redraw();
    };
    $('opponents-sort').onclick = (e) => {
      const button = e.target.closest('button[data-value]');
      if (!button) return;
      page.settings.opponentsBy = button.dataset.value;
      drawOpponents();
    };
    $('opponents-more').onclick = () => $('opponents-list').classList.remove('short');
    setupLegendPicker();
  }

  function draw(eventPage, dataset) {
    ds = dataset;
    const { rows } = RB.totals(ds);
    const [left, right] = page.sides(ds);
    const versus = RB.headToHead(ds, left, right);
    $('dash-min-games').value = page.settings.minGames;
    drawBand(left, right, versus.total);
    $('dash-middle').innerHTML =
      `<div class="days">${RB.stageNames(ds)
        .map((name, i) => dayHTML(name, i ? versus.day2 : versus.day1, left === right))
        .join('')}</div>` + compareHTML(rows[left], rows[right]);
    $('side-left').innerHTML = sideHTML(left);
    $('side-right').innerHTML = sideHTML(right);
    drawOpponents();
  }

  /* ---------- the band ---------- */

  function drawBand(left, right, t) {
    const [a, b] = [ds.legends[left], ds.legends[right]];
    const mirror = left === right;
    const band = $('versus');
    band.classList.toggle('no-matches', !t.games);
    /* --cut: share of the band that is blue. --draws: width of the grey strip after it */
    const blue = mirror ? (t.games - t.draws) / 2 : t.wins;
    band.style.setProperty('--cut', t.games ? blue / t.games : 0.5);
    band.style.setProperty('--draws', t.games ? t.draws / t.games : 0);

    for (const [side, legend, wins] of [
      ['left', a, t.wins],
      ['right', b, t.losses],
    ]) {
      const [first, epithet] = RB.splitName(legend.name);
      $('pick-' + side).innerHTML = `<b>${esc(first)}</b>${RB.icons.chevron}${epithet ? `<span>${esc(epithet)}</span>` : ''}`;
      $('pick-' + side).title = 'Change ' + legend.short;
      const card = $('card-' + side);
      if (card.dataset.shown !== legend.name) card.innerHTML = RB.legendCard(legend);
      card.dataset.shown = legend.name;
      $('wins-' + side).textContent = wins;
      $('rate-' + side).textContent = !t.games ? 'no matches' : mirror ? '50%, wins = losses' : percent(wins / t.games) + ' win rate';
    }
    $('versus-verdict').innerHTML = mirror
      ? 'Mirror match: always 50/50'
      : !t.games
        ? 'No matches between these legends yet'
        : t.wins === t.losses
          ? `Dead even ${t.wins}–${t.losses}`
          : `${esc((t.wins > t.losses ? a : b).short)} leads <span class="nowrap">${Math.max(t.wins, t.losses)}–${Math.min(t.wins, t.losses)}</span>`;
    $('versus-facts').innerHTML = mirror
      ? `<span>${count(t.games, 'game')}, ${t.wins} decisive</span><span>${count(t.draws, 'draw')}</span><span class="versus-note">Every win for one pilot is a loss for the other</span>`
      : t.games
        ? `<span>${count(t.games, 'match', 'matches')}</span><span>${count(t.draws, 'draw')} (${percent(t.draws / t.games, 0)})</span>`
        : '';
  }

  function dayHTML(name, day, mirror) {
    const matches = !day.games
      ? 'no matches'
      : `${count(day.games, mirror ? 'mirror match' : 'match', mirror ? 'mirror matches' : 'matches')}, ${count(day.draws, 'draw')}`;
    const rate = (wins) => (!day.games ? '' : mirror ? '50%' : percent(wins / day.games));
    const half = (day.games - day.draws) / 2;
    const bar = mirror ? RB.splitBar(half, day.draws, half) : RB.splitBar(day.wins, day.draws, day.losses);
    return (
      `<div class="day"><p><b>${name}</b><span>${matches}</span></p><div class="day-row"><b class="blue-text">${day.wins}</b><small>${rate(day.wins)}</small>` +
      `${bar}<small>${rate(day.losses)}</small><b class="red-text">${day.losses}</b></div></div>`
    );
  }

  /* ---------- comparison table: one row per stat, the better value is brighter ---------- */

  function compareHTML(x, y) {
    const known = (v) => v != null;
    /* options: lowerWins, extra (small text after the value), tip, bar ('share' or 'rate': draws a bar under the numbers) */
    const row = (label, value, format, { lowerWins, extra = () => '', tip, bar } = {}) => {
      const values = [value(x), value(y)];
      const [a, b] = values;
      const scale = bar === 'share' ? Math.max(a || 0, b || 0, 0.0001) * 1.15 : 1;
      const cell = (legend, i) => {
        const mine = values[i];
        const other = values[1 - i];
        const better = known(a) && known(b) && a !== b ? ((lowerWins ? mine < other : mine > other) ? ' higher' : ' lower') : '';
        return (
          `<td class="value ${i ? 'red' : 'blue'}${better}"${tip ? RB.tip(tip(legend)) : ''}>${known(mine) ? format(mine) : '—'} ${extra(legend)}` +
          `${bar ? `<i class="value-bar" style="width:${Math.min(100, ((mine || 0) / scale) * 100).toFixed(1)}%"></i>` : ''}</td>`
        );
      };
      return `<tr>${cell(x, 0)}<th scope="row">${label}</th>${cell(y, 1)}</tr>`;
    };
    const textRow = (label, text) =>
      `<tr><td class="value blue">${text(x)}</td><th scope="row">${label}</th><td class="value red">${text(y)}</td></tr>`;

    const matchups = (legend) => {
      const all = RB.opponents(ds, legend.id);
      const enough = all.filter((o) => o.games >= page.settings.minGames);
      return {
        best: enough.slice().sort(RB.byBestWinRate)[0],
        worst: enough.slice().sort(RB.byWorstWinRate)[0],
        most: all.slice().sort((a, b) => b.games - a.games)[0],
      };
    };
    const found = { [x.id]: matchups(x), [y.id]: matchups(y) };
    const matchupLink = (legend, o) =>
      o
        ? `<button type="button" class="link" data-pair="${legend.id},${o.id}">${esc(ds.legends[o.id].short)}</button> <small>${percent(o.winRate, 0)}, ${count(o.games, 'game')}</small>`
        : '—';

    const name = (legend) => esc(ds.legends[legend.id].short);
    const conversion = ds.showdown ? 'Cash Cutoff conversion' : 'Day 2 conversion';
    return (
      '<table class="compare"><caption>Against the whole field</caption><colgroup><col style="width:38%"><col><col style="width:38%"></colgroup>' +
      `<thead class="visually-hidden"><tr><th scope="col">${name(x)}</th><td></td><th scope="col">${name(y)}</th></tr></thead><tbody>` +
      row('Pilots', (l) => l.pilots, num, { extra: (l) => `<small>#${l.popularity} of ${ds.legends.length}</small>` }) +
      row('Play share', (l) => l.share, percent1, { bar: 'share' }) +
      row('Win % vs field', (l) => l.fieldWinRate, percent1, { bar: 'rate' }) +
      textRow('Record vs field', (l) => record(l.fieldWins, l.fieldLosses, l.fieldDraws)) +
      row(conversion, (l) => l.conversion, percent1, { bar: 'rate', extra: RB.madeMissed, tip: (l) => RB.conversionTip(ds, l) }) +
      row(
        'Avg points',
        (l) => l.avgPoints,
        (n) => n.toFixed(2),
      ) +
      (ds.hasTop64
        ? row('Top 64', (l) => l.top64, num) + row('Top 64 rate', (l) => l.top64Rate, percent1, { bar: 'rate' })
        : row('Top 8', (l) => l.top8, num)) +
      row('Best finish', (l) => l.bestRank || null, ordinal, {
        lowerWins: true,
        extra: (l) => (l.bestPilot ? `<small>${esc(ds.players[l.bestPilot[P.PLAYER]])}</small>` : ''),
      }) +
      textRow('Best matchup', (l) => matchupLink(l, found[l.id].best)) +
      textRow('Toughest matchup', (l) => matchupLink(l, found[l.id].worst)) +
      textRow('Most played vs', (l) =>
        found[l.id].most ? `${esc(ds.legends[found[l.id].most.id].short)} <small>${count(found[l.id].most.games, 'game')}</small>` : '—',
      ) +
      '</tbody></table>'
    );
  }
  const percent1 = (n) => percent(n, 1);

  /* ---------- best and toughest matchups at the sides ---------- */

  function sideHTML(id) {
    /* event tags belong to one event, so they are left out when several events are shown together */
    const tags = ds.several ? '' : RB.tagChips(RB.eventTags(ds).byLegend, id);
    return (
      (tags ? `<div class="side-tags">${tags}</div>` : '') +
      `<h3>Best matchups</h3>${RB.matchupList(ds, id, RB.byBestWinRate, page.settings.minGames)}` +
      `<h3>Toughest matchups</h3>${RB.matchupList(ds, id, RB.byWorstWinRate, page.settings.minGames)}`
    );
  }

  /* ---------- both legends against every opponent ---------- */

  function drawOpponents() {
    const { rows } = RB.totals(ds);
    const [left, right] = page.sides(ds);
    const { minGames, opponentsBy } = page.settings;
    const byId = (list) => Object.fromEntries(list.map((o) => [o.id, o]));
    const results = { left: byId(RB.opponents(ds, left)), right: byId(RB.opponents(ds, right)) };

    /* "Kennen's win %", "Kennen's most played", and the same two for the other legend */
    const names = [left, right].map((id) => RB.splitName(ds.legends[id].name)[0]);
    const label = (i) => esc((names[0] === names[1] ? ds.legends[[left, right][i]].short : names[i]) + '’s');
    const options = [
      ['left-rate', `${label(0)} win %`],
      ['right-rate', `${label(1)} win %`],
      ['left-played', `${label(0)} most played`],
      ['right-played', `${label(1)} most played`],
    ].filter(([value]) => left !== right || value.startsWith('left'));
    const chosen = options.some(([value]) => value === opponentsBy) ? opponentsBy : 'left-rate';
    $('opponents-sort').innerHTML = `<span class="options-label">Sort by</span>${RB.options(options, chosen)}`;

    const [side, what] = chosen.split('-');
    const mine = results[side];
    const order = what === 'played' ? (a, b) => b.games - a.games || b.winRate - a.winRate : RB.byBestWinRate;
    const byPopularity = (a, b) => rows[b].pilots - rows[a].pilots || a - b;
    const ids = [...new Set([...Object.keys(results.left), ...Object.keys(results.right)].map(Number))].sort((a, b) => {
      if (mine[a] && mine[b]) return order(mine[a], mine[b]) || a - b;
      return (mine[b] ? 1 : 0) - (mine[a] ? 1 : 0) || byPopularity(a, b); // opponents this legend never met go last
    });

    const result = (id, o, opponent, colour) => {
      if (opponent === id) return `<span class="result ${colour} none"><em>mirror</em></span>`;
      if (!o) return `<span class="result ${colour} none"><em>no games</em></span>`;
      return (
        `<button type="button" class="result ${colour}${o.games < minGames ? ' few' : ''}" data-pair="${id},${opponent}"${RB.tip(RB.matchupTip(ds, id, o, minGames))}>` +
        `<small>${o.games}g</small><b>${percent(o.winRate, 0)}</b><span class="result-bar"><i style="width:${(o.winRate * 100).toFixed(1)}%"></i></span></button>`
      );
    };
    $('opponents-title').innerHTML =
      `<span class="blue-text">${esc(ds.legends[left].short)}</span> and <span class="red-text">${esc(ds.legends[right].short)}</span> against every legend`;
    $('opponents-note').textContent = `Win % for each side, g = games. The notch marks 50%; faded = under ${minGames} games.`;
    $('opponents-list').innerHTML = ids.length
      ? ids
          .map(
            (id) =>
              `<li>${result(left, results.left[id], id, 'blue')}<span class="opponent">${RB.legendPortrait(ds.legends[id], 'size-28')}<span>${esc(ds.legends[id].short)}</span></span>` +
              `${result(right, results.right[id], id, 'red')}</li>`,
          )
          .join('')
      : '<li class="empty">No matches.</li>';
    $('opponents-more').textContent = `Show all ${ids.length} legends`; // phones show 15 first
    if (ids.length <= 15) $('opponents-list').classList.remove('short');
  }

  /* ---------- legend chooser: a grid of faces, opened from either legend's name or card ---------- */

  function setupLegendPicker() {
    const dialog = $('legend-picker');
    const grid = $('legend-grid');
    const search = $('legend-search');
    const sortBox = $('legend-picker-sort');
    let side = 'left';
    /* 'name' (A–Z) or 'players'; remembered in the visitor's browser, like the theme */
    let sortBy = RB.saved.get('rb-legend-sort') === 'players' ? 'players' : 'name';
    let current = 0; // the legend on this side
    let other = 0; // the legend on the other side

    /* the legends in the chosen order: A–Z by name, or most pilots first (same count: A–Z).
       rows comes from the dataset on screen, so the pilot counts follow the "Events shown" bar */
    const ordered = () => {
      const { rows } = RB.totals(ds);
      const byName = (a, b) => a.name.localeCompare(b.name);
      return ds.legends.slice().sort(sortBy === 'players' ? (a, b) => rows[b.id].pilots - rows[a.id].pilots || byName(a, b) : byName);
    };
    const fillGrid = () => {
      const { rows } = RB.totals(ds);
      grid.innerHTML = ordered()
        .map(
          (l) =>
            `<button type="button" data-id="${l.id}" class="${l.id === current ? 'current' : l.id === other ? 'other-side' : ''}">${RB.legendPortrait(l, 'size-72')}` +
            `<b>${esc(l.short)}</b><small>${count(rows[l.id].pilots, 'pilot')}</small></button>`,
        )
        .join('');
      sortBox.innerHTML = `<span class="options-label">Sort by</span>${RB.options([['name', 'A–Z'], ['players', 'Players']], sortBy)}`;
      filter();
    };

    const openFor = (which) => {
      side = which;
      const [left, right] = page.sides(ds);
      [current, other] = side === 'left' ? [left, right] : [right, left];
      dialog.className = 'legend-picker ' + (side === 'left' ? 'blue' : 'red');
      $('legend-picker-title').textContent = `Choose the ${side === 'left' ? 'blue' : 'red'} side legend`;
      search.value = '';
      fillGrid();
      dialog.showModal();
      if (RB.touch) grid.querySelector('.current')?.focus({ preventScroll: true });
      else search.focus();
    };
    const choose = (id) => {
      dialog.close();
      page.settings[side] = ds.legends[id].name;
      page.save();
      page.redraw();
      $('pick-' + side).focus({ preventScroll: true });
    };
    const shown = () => [...grid.children].filter((b) => !b.hidden);

    for (const which of ['left', 'right']) $('pick-' + which).onclick = $('card-' + which).onclick = () => openFor(which);
    grid.onclick = (e) => {
      const button = e.target.closest('button[data-id]');
      if (button) choose(+button.dataset.id);
    };
    function filter() {
      const typed = search.value.trim().toLowerCase();
      for (const b of grid.children) {
        const legend = ds.legends[b.dataset.id];
        b.hidden = !`${legend.name} ${legend.short}`.toLowerCase().includes(typed);
      }
      $('legend-none').hidden = shown().length > 0;
    }
    search.oninput = filter;
    sortBox.onclick = (e) => {
      const button = e.target.closest('button[data-value]');
      if (!button || button.dataset.value === sortBy) return;
      sortBy = button.dataset.value;
      RB.saved.set('rb-legend-sort', sortBy);
      fillGrid();
      grid.scrollTop = 0;
      sortBox.querySelector('button.active').focus({ preventScroll: true });
    };
    dialog.onclick = (e) => {
      if (e.target === dialog || e.target.closest('#legend-picker-close')) dialog.close();
    };
    /* Enter picks the first match, arrow keys move through the grid */
    dialog.onkeydown = (e) => {
      const list = shown();
      if (!list.length) return;
      const at = list.indexOf(document.activeElement);
      if (document.activeElement === search) {
        if (e.key === 'Enter') choose(+list[0].dataset.id);
        else if (e.key === 'ArrowDown') list[0].focus();
        else return;
        return e.preventDefault();
      }
      const perRow = list.filter((b) => b.offsetTop === list[0].offsetTop).length;
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -perRow, ArrowDown: perRow }[e.key];
      if (at < 0 || !step) return;
      e.preventDefault();
      if (at + step < 0 && e.key === 'ArrowUp') search.focus();
      else list[at + step]?.focus();
    };
  }

  RB.eventTabs.push({ id: 'dashboard', title: 'Dashboard', pooled: true, html, setup, draw });
})();
