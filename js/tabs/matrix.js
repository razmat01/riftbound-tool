/* Winrate Matrix tab: every legend against every other as a coloured grid. */
(function () {
  'use strict';
  const RB = window.RB;
  const { $, esc, percent, record, count } = RB;
  let page;
  let ds;

  const html = `
    <div class="picker-slot"></div>
    <div class="tab-head"><h2>Winrate matrix</h2><p class="lead">Row legend's win % against the column legend. Hover or tap a cell for the record. Cells under the minimum games are greyed.</p></div>
    <div class="controls">
      <label class="control">Min games <input type="number" id="matrix-min" min="1" max="99"></label>
      <label class="control">Order <select id="matrix-order"><option value="played">Most played</option><option value="rate">Win % vs field</option><option value="name">A–Z</option></select></label>
      <div class="scale">0% <i></i> 100%</div>
    </div>
    <div class="matrix-wrap" tabindex="0" role="region" aria-label="Winrate matrix"><table class="matrix" id="matrix-table"></table></div>`;

  function setup(eventPage) {
    page = eventPage;
    $('matrix-min').onchange = (e) => page.setMinimum('minGames', e.target.value);
    $('matrix-order').onchange = () => draw(page, ds);
    /* the headings of the row and column under the mouse are underlined */
    $('matrix-table').onmouseover = (e) => {
      const cell = e.target.closest('td');
      unmark();
      cell?.parentNode.classList.add('hovered');
      if (cell?.dataset.column) $('matrix-table').querySelectorAll('thead th')[cell.dataset.column].classList.add('hovered');
    };
    $('matrix-table').onmouseleave = unmark;
  }
  const unmark = () =>
    $('matrix-table')
      .querySelectorAll('.hovered')
      .forEach((el) => el.classList.remove('hovered'));

  /* the further from 50%, the stronger the green or red (0 to 100) */
  const strength = (rate) => Math.round(Math.min(1, Math.abs(rate - 0.5) * 2.2) * 100);
  const colour = (rate) =>
    `background:color-mix(in srgb, var(${rate >= 0.5 ? '--win-fill' : '--loss-fill'}) ${strength(rate)}%, var(--matrix-even))`;

  function draw(eventPage, dataset) {
    ds = dataset;
    const { rows, won, drawn, games } = RB.totals(ds);
    const { minGames } = page.settings;
    $('matrix-min').value = minGames;
    const orders = {
      played: (a, b) => b.pilots - a.pilots || a.id - b.id,
      rate: (a, b) => (b.fieldWinRate || 0) - (a.fieldWinRate || 0),
      name: (a, b) => ds.legends[a.id].name.localeCompare(ds.legends[b.id].name),
    };
    const list = rows.filter((x) => x.pilots > 0 || x.fieldGames > 0).sort(orders[$('matrix-order').value]);

    /* cells are as large as the window allows, between 23 and 38 pixels */
    const room = ($('tab-matrix').clientWidth || 1300) - 320;
    const size = RB.isPhone() ? 32 : Math.max(23, Math.min(38, Math.floor(room / list.length) - 1));
    $('matrix-table').style.setProperty('--cell', size + 'px');

    const legend = (x) => ds.legends[x.id];
    const cell = (x, y, column) => {
      const played = games(x.id, y.id);
      if (x === y)
        return `<td class="mirror" data-column="${column}"${RB.tip(`${esc(legend(x).name)} mirror, ${count(played, 'game')}`)}>${played ? 'M' : ''}</td>`;
      if (!played) return `<td class="none" data-column="${column}"></td>`;
      const rate = won(x.id, y.id) / played;
      const few = played < minGames;
      const tip =
        `<b>${esc(legend(x).short)}</b> vs <b>${esc(legend(y).short)}</b><br>${record(won(x.id, y.id), won(y.id, x.id), drawn(x.id, y.id))}, ${percent(rate)}, ${count(played, 'game')}` +
        (few ? `<br><span class='muted'>under ${minGames} games</span>` : '');
      return (
        `<td class="${few ? 'few' : strength(rate) >= 88 ? 'strong' : ''}" data-column="${column}" data-pair="${x.id},${y.id}"` +
        `${few ? '' : ` style="${colour(rate)}"`}${RB.tip(tip)}>${Math.round(rate * 100)}</td>`
      );
    };
    $('matrix-table').innerHTML =
      '<thead><tr><td class="corner"></td>' +
      list
        .map(
          (y) =>
            `<th class="column-head" scope="col" title="${esc(legend(y).name)}"><div>${esc(legend(y).short)}</div>${RB.legendPortrait(legend(y), 'size-cell')}</th>`,
        )
        .join('') +
      '<td class="gap"></td><th class="column-head field-head" scope="col"><div>Win % vs field</div></th><th class="column-head field-head" scope="col"><div>Matches vs field</div></th></tr></thead><tbody>' +
      list
        .map(
          (x) =>
            `<tr><th class="row-head" scope="row" title="${esc(legend(x).name)}"><span>${esc(legend(x).short)}</span>${RB.legendPortrait(legend(x), 'size-cell')}</th>` +
            list.map((y, column) => cell(x, y, column)).join('') +
            `<td class="gap"></td><td class="field"${RB.tip(`${esc(legend(x).name)} vs field: ${record(x.fieldWins, x.fieldLosses, x.fieldDraws)}`)}>${percent(x.fieldWinRate, 0)}</td>` +
            `<td class="field matches">${x.fieldGames}</td></tr>`,
        )
        .join('') +
      '</tbody>';
  }

  RB.eventTabs.push({ id: 'matrix', title: 'Winrate Matrix', pooled: true, html, setup, draw });
})();
