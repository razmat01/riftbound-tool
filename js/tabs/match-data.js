/* Data tab: every single match of this event, with search and filters. */
(function () {
  'use strict';
  const RB = window.RB;
  const { $, esc, num } = RB;
  const M = RB.MATCH;
  let ds;
  let limit = 300; // rows shown; "Show more" adds 500

  const html = `
    <div class="tab-head"><h2>Match data</h2><p class="lead">Every match (byes excluded). Legend "Unknown" = the opponent has no legend recorded in the event data.</p></div>
    <div class="controls">
      <input type="search" id="data-search" placeholder="Search player or legend…" aria-label="Search player or legend">
      <label class="control">Legend <select class="wide-field" id="data-legend"></select></label>
      <label class="control"><span id="data-day-label">Day</span> <select id="data-day"></select></label>
      <label class="control">Round <select id="data-round"></select></label>
      <span class="count" id="data-count"></span>
    </div>
    <div class="table-wrap"><table class="table" id="data-table">
      <colgroup><col style="width:58px"><col style="width:66px"><col style="width:15.5%"><col><col style="width:70px"><col style="width:70px"><col style="width:15.5%"><col><col style="width:78px"></colgroup>
      <thead><tr><th class="center">Round</th><th>Day</th><th>Player A</th><th>Legend A</th><th class="center">Result</th><th class="center">Games</th><th>Player B</th><th>Legend B</th><th>Phase</th></tr></thead>
      <tbody></tbody>
    </table></div>
    <button type="button" class="button more" id="data-more">Show more</button>`;

  function setup({ own }) {
    ds = own;
    const option = (value, text) => `<option value="${value}">${esc(text)}</option>`;
    const legends = own.legends.slice().sort((a, b) => a.name.localeCompare(b.name));
    const rounds = Math.max(...own.matches.map((m) => m[M.ROUND]));
    const stages = RB.stageNames(own);
    $('data-legend').innerHTML = option('', 'All legends') + legends.map((l) => option(l.id, l.name)).join('') + option(-1, 'Unknown');
    $('data-day-label').textContent = stages[0] === 'Day 1' ? 'Day' : 'Stage';
    $('data-day').innerHTML = option('', 'All') + option(1, stages[0]) + option(2, stages[1]);
    $('data-round').innerHTML = option('', 'All') + Array.from({ length: rounds }, (_, i) => option(i + 1, i + 1)).join('');
    for (const id of ['data-search', 'data-legend', 'data-day', 'data-round'])
      $(id).oninput = () => {
        limit = 300;
        drawList();
      };
    $('data-more').onclick = () => {
      limit += 500;
      drawList();
    };
    limit = 300;
  }

  const legendName = (id) => (id < 0 ? 'Unknown' : ds.legends[id].name);

  function draw(page, dataset) {
    ds = dataset;
    drawList();
  }
  function drawList() {
    const typed = $('data-search').value.trim().toLowerCase();
    const [legend, day, round] = ['data-legend', 'data-day', 'data-round'].map((id) => $(id).value);
    const found = ds.matches.filter((m) => {
      if (day && m[M.DAY] !== +day) return false;
      if (round && m[M.ROUND] !== +round) return false;
      if (legend && m[M.LEGEND_A] !== +legend && m[M.LEGEND_B] !== +legend) return false;
      if (!typed) return true;
      return [ds.players[m[M.PLAYER_A]], ds.players[m[M.PLAYER_B]], legendName(m[M.LEGEND_A]), legendName(m[M.LEGEND_B])]
        .join(' ')
        .toLowerCase()
        .includes(typed);
    });
    $('data-count').textContent = `${num(found.length)} matches${found.length > limit ? `, showing ${num(limit)}` : ''}`;
    const body = $('data-table').tBodies[0];
    body.innerHTML = '';
    RB.fillRows(body, found.slice(0, limit), rowHTML);
    $('data-more').hidden = found.length <= limit;
    RB.fitTables();
  }

  function rowHTML(m) {
    const [letter, words] = [
      ['W', 'Player A won'],
      ['L', 'Player A lost'],
      ['D', 'Draw'],
    ][m[M.RESULT]];
    const legendCell = (id) => {
      if (id < 0) return '<span class="muted">Unknown</span>';
      const [first, epithet] = RB.splitName(ds.legends[id].name);
      return `<span class="legend-line">${RB.legendPortrait(ds.legends[id], 'size-22')}<span>${esc(first)}${epithet ? `<span class="epithet">, ${esc(epithet)}</span>` : ''}</span></span>`;
    };
    const winner = (result) => (m[M.RESULT] === result ? ' won' : '');
    return (
      `<tr><td class="center match-round">${m[M.ROUND]}</td><td class="match-day">Day ${m[M.DAY]}</td>` +
      `<td class="match-player-a${winner(0)}">${esc(ds.players[m[M.PLAYER_A]])}</td><td class="match-legend-a">${legendCell(m[M.LEGEND_A])}</td>` +
      `<td class="center match-result"><span class="outcome ${letter}" title="${words}">${letter}</span></td><td class="center match-games">${m[M.GAMES_A]}-${m[M.GAMES_B]}</td>` +
      `<td class="match-player-b${winner(1)}">${esc(ds.players[m[M.PLAYER_B]])}</td><td class="match-legend-b">${legendCell(m[M.LEGEND_B])}</td>` +
      `<td class="muted match-phase">${m[M.TOP_CUT] ? 'Top cut' : 'Swiss'}</td></tr>`
    );
  }

  RB.eventTabs.push({ id: 'data', title: 'Data', html, setup, draw });
})();
