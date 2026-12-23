/* Matchups tab: every pairing of two legends in one long list, most played first. */
(function () {
  'use strict';
  const RB = window.RB;
  const { $, esc, percent } = RB;
  let page;
  let ds;

  const html = `
    <div class="picker-slot"></div>
    <div class="tab-head"><h2>Matchups</h2><p class="lead">Every legend pairing, both sides. Green marks the side that won more. Win % = wins / (wins + losses + draws).</p></div>
    <div class="controls">
      <input type="search" id="matchups-search" placeholder="Filter by legend…" aria-label="Filter by legend">
      <label class="control">Min matches <input type="number" id="matchups-min" min="1" max="999"></label>
      <label class="control checkbox"><input type="checkbox" id="matchups-hide-mirrors"> Hide mirrors</label>
      <span class="count" id="matchups-count"></span>
    </div>
    <div class="table-wrap"><table class="table" id="matchups-table">
      <colgroup><col style="width:42px"><col class="legend-width"><col style="width:64px"><col style="width:58px"><col><col style="width:58px"><col style="width:64px"><col class="legend-width"><col style="width:62px"><col style="width:74px"><col class="verdict-width"></colgroup>
      <thead><tr><th class="center">#</th><th class="number">Legend A</th><th class="number">A win %</th><th class="number">A wins</th><th><span class="visually-hidden">Wins of A, draws, wins of B</span></th><th>B wins</th><th>B win %</th><th>Legend B</th><th class="number">Draws</th><th class="number">Matches</th><th>Verdict</th></tr></thead>
      <tbody></tbody>
    </table></div>`;

  function setup(eventPage) {
    page = eventPage;
    $('matchups-search').oninput = $('matchups-hide-mirrors').onchange = drawList;
    $('matchups-min').onchange = (e) => page.setMinimum('minMatches', e.target.value);
  }

  function draw(eventPage, dataset) {
    ds = dataset;
    $('matchups-min').value = page.settings.minMatches;
    drawList();
  }

  function drawList() {
    const { games } = RB.totals(ds);
    const typed = $('matchups-search').value.trim().toLowerCase();
    const hideMirrors = $('matchups-hide-mirrors').checked;
    const matches = (legend) => legend.name.toLowerCase().includes(typed);
    const pairs = [];
    for (const a of ds.legends)
      for (const b of ds.legends.slice(a.id)) {
        const played = games(a.id, b.id);
        if (played < page.settings.minMatches || (hideMirrors && a === b)) continue;
        if (matches(a) || matches(b)) pairs.push({ a, b, played });
      }
    pairs.sort((x, y) => y.played - x.played || x.a.id - y.a.id || x.b.id - y.b.id);
    $('matchups-count').textContent = RB.count(pairs.length, 'pairing');
    const body = $('matchups-table').tBodies[0];
    body.innerHTML = '';
    RB.fillRows(body, pairs, rowHTML);
    RB.fitTables();
  }

  /* the class names (rate-a, wins-b ...) place the cells on phones, where each pairing becomes a small block */
  function rowHTML({ a, b, played }, i) {
    const { won, drawn } = RB.totals(ds);
    const pair = `data-pair="${a.id},${b.id}"`;
    const legend = (l, cls) =>
      `<td class="${cls}"><span class="legend-cell">${RB.legendPortrait(l, 'size-28')}${RB.legendName(l)}</span></td>`;
    const draws = drawn(a.id, b.id);
    const place = `<td class="center muted pair-place">${i + 1}</td>`;
    if (a === b) {
      const half = (played - draws) / 2;
      return (
        `<tr class="mirror" ${pair}>${place}${legend(a, 'legend-a')}<td class="number muted rate-a">—</td><td class="number muted wins-a">—</td>` +
        `<td class="pair-bar">${RB.splitBar(half, draws, half)}</td><td class="muted wins-b">—</td><td class="muted rate-b">—</td>${legend(b, 'legend-b')}` +
        `<td class="number draws">${draws}</td><td class="number matches"><b>${played}</b></td><td class="verdict muted"><a href="#dashboard" ${pair}>Mirror match</a></td></tr>`
      );
    }
    const [winsA, winsB] = [won(a.id, b.id), won(b.id, a.id)];
    const side = (mine, other) => (mine > other ? 'good' : mine < other ? 'behind' : '');
    const verdict =
      winsA === winsB ? 'Even' : `<b>${esc((winsA > winsB ? a : b).short)}</b> favoured, ${percent(Math.max(winsA, winsB) / played, 0)}`;
    const ahead = winsA > winsB ? 'a-ahead' : winsB > winsA ? 'b-ahead' : '';
    return (
      `<tr ${pair}>${place}${legend(a, 'legend-a')}` +
      `<td class="number rate-a ${side(winsA, winsB)}" data-wins="${winsA}"><b>${percent(winsA / played, 0)}</b></td><td class="number wins-a ${side(winsA, winsB)}">${winsA}</td>` +
      `<td class="pair-bar">${RB.splitBar(winsA, draws, winsB, ahead)}</td>` +
      `<td class="wins-b ${side(winsB, winsA)}">${winsB}</td><td class="rate-b ${side(winsB, winsA)}" data-wins="${winsB}"><b>${percent(winsB / played, 0)}</b></td>${legend(b, 'legend-b')}` +
      `<td class="number muted draws">${draws}</td><td class="number matches"><b>${played}</b></td><td class="verdict${winsA === winsB ? ' muted' : ''}"><a href="#dashboard" ${pair}>${verdict}</a></td></tr>`
    );
  }

  RB.eventTabs.push({ id: 'matchups', title: 'Matchups', pooled: true, html, setup, draw });
})();
