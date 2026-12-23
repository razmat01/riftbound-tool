/* Best Of Decks tab: every legend's three best finishes, or (Mirror Kings) its best pilot in mirror matches. This event only. */
(function () {
  'use strict';
  const RB = window.RB;
  const { $, esc, percent, record, ordinal } = RB;
  const P = RB.PILOT;
  let ds;
  let view = 'finishes';

  const html = `
    <div class="tab-head"><h2>Best of decks</h2><div class="options" id="best-view" role="group" aria-label="Show"></div><p class="lead" id="best-lead"></p></div>
    <div id="best-content"></div>`;

  function setup() {
    view = 'finishes';
    $('best-view').onclick = (e) => {
      const button = e.target.closest('button[data-value]');
      if (!button) return;
      view = button.dataset.value;
      draw(null, ds);
      RB.fitTables();
    };
  }

  function draw(page, dataset) {
    ds = dataset;
    $('best-view').innerHTML = RB.options(
      [
        ['finishes', 'Best finishes'],
        ['mirror', 'Mirror Kings'],
      ],
      view,
    );
    $('best-lead').textContent =
      view === 'mirror'
        ? 'For each legend, the pilot with the best record in mirror matches only (same legend on both sides), with their own spread against everyone they faced.'
        : "Each legend's best-placed pilot in the final standings, plus the next two, with the riftdecks.com decklist where one was published.";
    $('best-content').innerHTML = view === 'mirror' ? mirrorHTML() : finishesHTML();
  }

  const pilotRecord = (p) => record(p[P.WINS], p[P.LOSSES], p[P.DRAWS]);
  const legendHTML = (id, size) =>
    `<span class="legend-cell">${RB.legendPortrait(ds.legends[id], size)}${RB.legendName(ds.legends[id], { crown: false })}</span>`;
  const decklist = (player) => {
    const link = ds.decks['0|' + player]; // keyed "event|player"; a data file holds one event, number 0
    return link
      ? `<a class="decklist" href="${esc(link)}" target="_blank" rel="noopener">View list${RB.icons.external}</a>`
      : '<span class="no-decklist">No list available</span>';
  };
  const converted = (p) => {
    const words = ds.showdown ? ['Cash', 'Missed cash'] : ['Day 2', 'Day 1 only'];
    return `<span class="converted ${p[P.CONVERTED] ? 'yes' : 'no'}">${words[p[P.CONVERTED] ? 0 : 1]}</span>`;
  };

  function finishesHTML() {
    const placed = (x) => x.pilotRows.filter((p) => p[P.RANK] > 0);
    const rows = RB.totals(ds)
      .rows.filter((x) => x.bestRank)
      .sort(
        (a, b) =>
          a.bestRank - b.bestRank || b.bestPilot[P.POINTS] - a.bestPilot[P.POINTS] || (a.secondRank || 99999) - (b.secondRank || 99999),
      );
    const finish = (p, cls) => {
      if (!p) return `<td class="finish ${cls}"><span class="muted">—</span></td>`;
      return (
        `<td class="finish ${cls}"><div><b class="finish-place">${ordinal(p[P.RANK])}</b><span class="finish-player">${esc(ds.players[p[P.PLAYER]])}</span>` +
        `<p><span class="record">${pilotRecord(p)}</span>${cls === 'first' ? converted(p) : ''}${decklist(p[P.PLAYER])}</p></div></td>`
      );
    };
    return (
      '<div class="table-wrap"><table class="table best-table"><thead><tr><th class="center">#</th><th>Legend</th><th>Best finish</th><th>2nd best finish</th><th>3rd best finish</th></tr></thead><tbody>' +
      rows
        .map((x, i) => {
          const [first, second, third] = placed(x);
          return (
            `<tr><td class="center best-place">${RB.place(i + 1)}</td><td class="best-legend">${legendHTML(x.id, 'size-56')}</td>` +
            `${finish(first, 'first')}${finish(second, 'second')}${finish(third, 'third')}</tr>`
          );
        })
        .join('') +
      '</tbody></table></div><p class="footnote">Placements are final standings (top 8 decided by the top cut). Decklists are riftdecks.com pages matched to the pilot by name; ' +
      '"No list available" means riftdecks has no list for that pilot at this event.</p>'
    );
  }

  function mirrorHTML() {
    const kings = RB.mirrorKings(ds);
    if (!kings.length) return '<p class="empty">No legend has a pilot with 3+ mirror matches.</p>';
    const faced = (r) => {
      const legend = ds.legends[r.legend];
      return (
        `<span class="faced">${RB.legendPortrait(legend, 'size-22')}<b>${legend ? esc(legend.short) : 'Unknown'}</b> ` +
        `${r.wins}-${r.losses}${r.draws ? '-' + r.draws : ''}</span>`
      );
    };
    return (
      '<div class="table-wrap"><table class="table mirror-table"><thead><tr><th class="center">#</th><th>Legend</th><th>Pilot</th><th class="number">Mirror record</th>' +
      '<th>Event record</th><th>Decklist</th><th>Record vs each legend faced</th></tr></thead><tbody>' +
      kings
        .map(
          (k, i) =>
            `<tr><td class="center king-place">${RB.place(i + 1)}</td><td class="king-legend">${legendHTML(k.legend, 'size-40')}</td>` +
            `<td class="king-player">${esc(ds.players[k.player])}</td>` +
            `<td class="number king-mirror"><b>${record(k.wins, k.losses, k.draws)}</b><small>${percent(k.winRate, 0)}</small></td>` +
            `<td class="king-event">${pilotRecord(k.pilot)}<small>${k.pilot[P.RANK] ? ordinal(k.pilot[P.RANK]) : '—'}</small>${converted(k.pilot)}</td>` +
            `<td class="king-list">${decklist(k.player)}</td><td class="king-faced">${k.faced.map(faced).join('')}</td></tr>`,
        )
        .join('') +
      '</tbody></table></div><p class="footnote">One pilot per legend: the best mirror-match record (wins ÷ mirror matches), needing 3+ mirror matches; ties go to more mirror wins, ' +
      "then the better event record. The last column is that pilot's own record against each legend they faced (W-L, with -D when there were draws). " +
      'Decklists are riftdecks.com pages matched by pilot name; "No list available" means none was found for that pilot.</p>'
    );
  }

  RB.eventTabs.push({ id: 'bestof', title: 'Best Of Decks', html, setup, draw });
})();
