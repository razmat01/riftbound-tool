/* Legend Rankings tab: every legend at THIS event, with its event tags.
   (The page that adds events together is js/all-legends.js.) */
(function () {
  'use strict';
  const RB = window.RB;
  const { $, esc, percent, record, ordinal } = RB;
  const P = RB.PILOT;
  let page;
  let ds;

  const html = `
    <div class="tab-head"><h2>Legend rankings</h2><p class="lead" id="rankings-lead"></p></div>
    <div class="controls">
      <label class="control">Rank by <select class="wide-field" id="rankings-basis"></select></label>
      <label class="control">Min pilots <input type="number" id="rankings-min-pilots" min="1" max="100" value="1"></label>
      <label class="control" id="rankings-min-games-label" title="Win Rate vs Field: legends need this many games vs the field to rank">Min games <input type="number" id="rankings-min-games" min="1" max="99" value="8"></label>
      <p class="note" id="rankings-note"></p>
      <label class="control push">Tag <select id="rankings-tag"><option value="">All</option><option value="*">Any tag</option></select></label>
    </div>
    <div class="table-wrap"><table class="table board" id="rankings-table"></table></div>
    <div class="tag-key" id="rankings-tag-key"></div>`;

  /* ---------- what "Rank by" offers ----------
     score: higher ranks higher. needsPilots: legends under "Min pilots" are faded and go last. */
  const BASES = {
    'Most Played': { score: (x) => x.pilots, note: () => 'Number of pilots on the legend.' },
    'Conversion Rate': {
      score: (x) => x.conversion,
      needsPilots: true,
      note: () =>
        ds.showdown
          ? `Share of the legend's pilots who finished inside the cash prize cutoff (${RB.prizeCutoff(ds)}). Brackets show (made-missed) pilots.`
          : `Share of the legend's pilots who made Day 2 (18+ points after round ${ds.day1Rounds}). Brackets show (made-missed) pilots.`,
    },
    'Win Rate': {
      score: (x) => (x.fieldGames && x.fieldGames >= minGames() ? x.fieldWinRate : null),
      needsPilots: true,
      note: () =>
        'Match win % vs other legends (W / (W+L+D)); mirrors and Unknown opponents excluded.' +
        (ds.showdown ? ` Legends need ${minGames()}+ games vs the field to rank (Min games); fewer sit below.` : ''),
    },
    'Best Of': {
      score: (x) => (x.bestRank ? -x.bestRank * 1e6 + x.bestPilot[P.POINTS] * 100 - Math.min(x.secondRank, 9999) / 1e4 : null),
      note: () => "Best final placing; ties broken by that pilot's points, then the legend's 2nd-best finish.",
    },
    'Avg Points': {
      score: (x) => x.avgPoints,
      needsPilots: true,
      note: () => 'Mean match points per pilot (3 per win incl. byes, 1 per draw).',
    },
    'Top 64': {
      score: (x) => x.top64 * 1000 + x.top8 * 10 + x.pilots,
      note: () => 'Pilots in the top 64 after round 13, then Top 8, then pilots.',
    },
  };
  const minPilots = () => Math.max(1, +$('rankings-min-pilots').value || 1);
  const minGames = () => (ds.showdown ? Math.max(1, +$('rankings-min-games').value || 1) : 0);

  /* ---------- the columns (see RB.board in js/widgets.js) ---------- */
  function columns() {
    const mostShare = Math.max(...RB.totals(ds).rows.map((x) => x.share || 0));
    const muted = (text) => `<span class="muted">${text}</span>`;
    const tags = (x) => RB.tagChips(RB.eventTags(ds).byLegend, x.id);
    const legendCell = (x, place) =>
      `<a class="legend-cell" href="#dashboard" data-pair="${x.id}," title="Open ${esc(ds.legends[x.id].short)} on the dashboard"><span class="phone-place">${place}</span>` +
      `${RB.legendPortrait(ds.legends[x.id], 'size-40')}${RB.legendName(ds.legends[x.id])}</a><div class="phone-tags">${tags(x)}</div>`;
    const setChange = (x) => {
      const v = x.vsSetAverage;
      if (v == null) return muted('—');
      return `<span class="${v > 0 ? 'good' : v < 0 ? 'bad' : 'muted'}">${v > 0 ? '+' : ''}${v.toFixed(1)} pp</span>`;
    };
    return [
      { title: '#', cls: 'center col-place', cell: (x, place) => RB.place(place, faded(x)) },
      { title: 'Legend', cls: 'col-legend', value: (x) => ds.legends[x.id].name, cell: legendCell },
      { title: 'Tags', cls: 'col-tags', cell: tags },
      { title: 'Players', cls: 'number', value: (x) => x.pilots, cell: (x) => x.pilots },
      { title: 'Players %', cls: 'number has-bar', value: (x) => x.share, cell: (x) => percent(x.share) + RB.cellBar(x.share / mostShare) },
      { title: 'vs Set Avg', cls: 'number', value: (x) => x.vsSetAverage, cell: setChange },
      { title: 'Avg Pts', cls: 'number', value: (x) => x.avgPoints, cell: (x) => (x.avgPoints == null ? '—' : x.avgPoints.toFixed(2)) },
      {
        title: 'Best',
        cls: 'number',
        value: (x) => (x.topScorer ? x.topScorer[P.POINTS] : null),
        cell: (x) => (x.topScorer ? record(x.topScorer[P.WINS], x.topScorer[P.LOSSES], x.topScorer[P.DRAWS]) : '—'),
      },
      { title: 'Results', cls: 'number', value: (x) => x.wins, cell: (x) => record(x.wins, x.losses, x.draws) },
      { title: 'Record vs field', cls: 'number', value: (x) => x.fieldWins, cell: (x) => record(x.fieldWins, x.fieldLosses, x.fieldDraws) },
      { title: 'Wins', cls: 'number', value: (x) => x.wins, cell: (x) => x.wins },
      {
        title: 'Win %',
        cls: 'number',
        value: (x) => x.winRate,
        cell: (x) => (x.winRate == null ? '<span class="muted" title="shown for 10+ pilots">—</span>' : percent(x.winRate)),
      },
      {
        title: 'Win % vs field',
        cls: 'number has-bar',
        value: (x) => x.fieldWinRate,
        cell: (x) => percent(x.fieldWinRate) + RB.winRateBar(x.fieldWinRate),
      },
      { title: ds.showdown ? 'Cash prize cutoff' : 'Day 2', cls: 'number', value: (x) => x.converted, cell: (x) => x.converted },
      {
        title: 'Conversion',
        cls: 'number',
        value: (x) => x.conversion,
        cell: (x) => (x.pilots ? `${percent(x.conversion)} ${RB.madeMissed(x)}` : '—'),
        tip: (x) => RB.conversionTip(ds, x),
      },
      ds.hasTop64 && { title: 'Top 64', cls: 'number', value: (x) => x.top64, cell: (x) => x.top64 },
      ds.hasTop64 && { title: 'Top 64 %', cls: 'number', value: (x) => x.top64Rate, cell: (x) => percent(x.top64Rate) },
      { title: 'Top 8', cls: 'number', value: (x) => x.top8, cell: (x) => x.top8 || muted('0') },
      {
        title: 'Best finish',
        cls: 'number',
        value: (x) => (x.bestRank ? -x.bestRank : null),
        cell: (x) => (x.bestRank ? ordinal(x.bestRank) : '—'),
      },
    ].filter(Boolean);
  }

  /* legends that do not meet the minimums of the chosen basis */
  let sort = { column: null };
  const enough = (x) => x.pilots >= minPilots();
  const faded = (x) => {
    const { basis } = page.settings;
    return sort.column == null && BASES[basis].needsPilots && (!enough(x) || (basis === 'Win Rate' && x.fieldGames < minGames()));
  };

  function setup(eventPage) {
    page = eventPage;
    sort = { column: null };
    $('rankings-basis').onchange = (e) => {
      page.settings.basis = e.target.value;
      page.save();
      sort = { column: null };
      drawTable();
    };
    for (const id of ['rankings-min-pilots', 'rankings-min-games', 'rankings-tag']) $(id).onchange = drawTable;
    $('rankings-tag').innerHTML += RB.EVENT_TAGS.map((t) => `<option>${esc(t.name)}</option>`).join('');
  }

  function draw(eventPage, dataset) {
    ds = dataset;
    if (!BASES[page.settings.basis] || (page.settings.basis === 'Top 64' && !ds.hasTop64)) page.settings.basis = 'Most Played';
    $('rankings-basis').innerHTML = Object.keys(BASES)
      .filter((b) => b !== 'Top 64' || ds.hasTop64)
      .map((b) => `<option value="${b}">${b === 'Win Rate' && ds.showdown ? 'Win Rate vs Field' : b}</option>`)
      .join('');
    $('rankings-basis').value = page.settings.basis;
    $('rankings-min-games-label').hidden = !ds.showdown;
    $('rankings-lead').innerHTML =
      `${RB.num(RB.totals(ds).pilots)} pilots with a legend. Click a column header to sort by it, or pick a ranking basis. ` +
      `For every event together, see <a href="${RB.address({ page: 'all-legends' })}" data-go="all-legends">All Legend Rankings</a>.`;
    drawTable();
    $('rankings-tag-key').innerHTML =
      '<h3>What the tags mean</h3><dl>' +
      RB.EVENT_TAGS.map((t) => `<div><dt>${RB.tagChip({ name: t.name })}</dt><dd>${RB.eventTagMeaning(ds, t.name)}</dd></div>`).join('') +
      '</dl>';
  }

  function drawTable() {
    const basis = BASES[page.settings.basis];
    $('rankings-min-pilots').value = minPilots();
    $('rankings-note').textContent = basis.note();
    const score = (x) => {
      const value = basis.needsPilots && !enough(x) ? null : basis.score(x);
      return value == null ? -Infinity : value;
    };
    const wanted = $('rankings-tag').value;
    const { byLegend } = RB.eventTags(ds);
    const tagged = (x) => !wanted || (byLegend[x.id] || []).some((t) => wanted === '*' || t.name === wanted);
    const rows = RB.totals(ds)
      .rows.filter(tagged)
      .sort((a, b) => (score(a) === score(b) ? a.id - b.id : score(b) - score(a)));
    RB.board($('rankings-table'), {
      columns: columns(),
      rows,
      sort,
      rowClass: (x) => (faded(x) ? 'faded' : ''),
      emptyText: 'No legends with this tag at this event.',
      onSort: (next) => {
        sort = next;
        drawTable();
      },
    });
  }

  RB.eventTabs.push({ id: 'rankings', title: 'Legend Rankings', html, setup, draw });
})();
