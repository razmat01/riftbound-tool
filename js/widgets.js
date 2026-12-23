/* Parts used on several pages: the tooltip, slanted option buttons, long tables and the sortable board. */
(function () {
  'use strict';
  const RB = window.RB;
  const { $, esc, percent, record, count } = RB;

  /* ---------- tooltip ----------
     `<b${RB.tip('some html')}>...</b>` gives any element a tooltip: on hover with a mouse, on tap with a finger. */
  const tip = $('tooltip');
  let tipOwner = null;
  RB.touch = matchMedia('(hover: none)').matches; // true while the visitor is using a finger

  RB.hideTip = () => {
    tip.style.display = 'none';
    tipOwner = null;
  };
  function showTip(owner, x, y) {
    if (tipOwner !== owner) {
      tipOwner = owner;
      const pair = owner.tagName === 'TD' && owner.dataset.pair; // a cell of the matrix also opens a head to head
      const open = RB.touch
        ? `<button type="button" class="link tip-action" data-pair="${pair}">Open head to head</button>`
        : '<span class="tip-action">Click for the head to head</span>';
      tip.innerHTML = owner.dataset.tip + (pair ? open : '');
      tip.style.display = 'block';
    }
    const [w, h] = [tip.offsetWidth, tip.offsetHeight];
    let [left, top] = [x + 14, y + 16];
    if (RB.touch) {
      left = Math.min(Math.max(8, x - w / 2), innerWidth - w - 8);
      top = y - h - 14 < 8 ? y + 18 : y - h - 14;
    } else if (left + w > innerWidth - 8) left = x - w - 14;
    if (top + h > innerHeight - 8) top = RB.touch ? Math.max(8, innerHeight - h - 8) : y - h - 14;
    tip.style.left = left + 'px';
    tip.style.top = top + 'px';
  }
  document.addEventListener('pointerdown', (e) => (RB.touch = e.pointerType !== 'mouse'), { passive: true, capture: true });
  document.addEventListener('pointermove', (e) => e.pointerType === 'mouse' && (RB.touch = false), { passive: true, capture: true });
  document.addEventListener('mousemove', (e) => {
    if (RB.touch) return;
    const owner = e.target.closest?.('[data-tip]');
    if (owner) showTip(owner, e.clientX, e.clientY);
    else if (tipOwner) RB.hideTip();
  });
  document.addEventListener('mouseleave', () => RB.touch || RB.hideTip());
  document.addEventListener('click', (e) => {
    if (!RB.touch) return;
    const owner = e.target.closest('[data-tip]');
    RB.hideTip();
    if (owner && !e.target.closest('a, button, select, input, #tooltip')) showTip(owner, e.clientX, e.clientY);
  });
  document.addEventListener('scroll', () => RB.touch && RB.hideTip(), { passive: true, capture: true });

  /* ---------- slanted option buttons ----------
     RB.options([['date', 'Date'], ['type', 'Type']], 'date') gives the buttons; the chosen one is filled.
     Put them in an element with class "options" and listen for clicks on button[data-value]. */
  RB.options = (list, chosen) =>
    list
      .map(([value, label]) => {
        const on = value === chosen;
        return `<button type="button" data-value="${RB.esc(value)}" class="${on ? 'active' : ''}" aria-pressed="${on}">${label}</button>`;
      })
      .join('');

  /* ---------- long tables ----------
     The first rows are drawn at once and the rest in batches while the browser is idle, so switching tabs and typing in a filter
     stay instant. toHTML(row, index) returns one <tr>. */
  const whenIdle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 250 }) : (f) => setTimeout(f, 24);
  RB.fillRows = function (tbody, rows, toHTML, first = 60) {
    const job = (tbody.job = {}); // a newer call for the same table replaces this one
    let next = 0;
    const add = (howMany) => {
      const part = rows.slice(next, next + howMany);
      tbody.insertAdjacentHTML('beforeend', part.map((row, i) => toHTML(row, next + i)).join(''));
      next += part.length;
      if (next < rows.length) whenIdle(() => tbody.job === job && tbody.isConnected && add(90));
    };
    add(first);
  };

  /* ---------- sortable board (Legend Rankings and All Legend Rankings) ----------
     columns: [{ title, cls, value(row), cell(row, place), tip(row), hint }]
       value  what the column sorts by; leave it out and the column cannot be sorted
       cell   the html of one cell; place is 1 for the first row
       tip    tooltip of one cell, hint the tooltip of the heading; both optional
     sort: { column, down }, column = the title of the column, or null when the rows already come in the right order
     onSort(sort) is called when a heading is clicked. Text columns start A to Z, number columns start with the highest. */
  RB.board = function (table, { columns, rows, sort, onSort, rowClass = () => '', emptyText }) {
    let list = rows;
    if (sort.column != null) {
      const { value } = columns.find((c) => c.title === sort.column);
      const empty = (v) => v == null;
      list = rows.slice().sort((a, b) => {
        const [x, y] = [value(a), value(b)];
        if (empty(x) || empty(y)) return empty(x) - empty(y) || a.id - b.id; // rows without a value go last, either way round
        return (x < y ? -1 : x > y ? 1 : 0) * (sort.down ? -1 : 1) || a.id - b.id;
      });
    }
    const heading = (c, i) => {
      const on = sort.column === c.title;
      const arrow = on ? `<span class="arrow">${sort.down ? '▾' : '▴'}</span>` : '';
      const state = on ? ` aria-sort="${sort.down ? 'descending' : 'ascending'}"` : '';
      const text = c.value ? `<button type="button" data-column="${i}">${c.title}${arrow}</button>` : c.title;
      return `<th scope="col" class="${c.cls || ''}${on ? ' sorted' : ''}"${state}${RB.tip(c.hint)}>${text}</th>`;
    };
    const row = (x, i) =>
      `<tr class="${rowClass(x)}" data-legend="${x.id}">` +
      columns.map((c) => `<td class="${c.cls || ''}"${c.tip ? RB.tip(c.tip(x)) : ''}>${c.cell(x, i + 1)}</td>`).join('') +
      '</tr>';
    table.innerHTML =
      `<thead><tr>${columns.map(heading).join('')}</tr></thead><tbody>` +
      (list.length ? list.map(row).join('') : `<tr><td colspan="${columns.length}" class="empty">${emptyText}</td></tr>`) +
      '</tbody>';
    table.tHead.onclick = (e) => {
      const button = e.target.closest('button[data-column]');
      if (!button) return;
      const { title, cls } = columns[button.dataset.column];
      onSort({ column: title, down: sort.column === title ? !sort.down : /number/.test(cls) });
      table.querySelector(`button[data-column="${button.dataset.column}"]`)?.focus({ preventScroll: true });
      RB.fitTables();
    };
    RB.fitTables();
  };

  /* ---------- small pieces that show results ---------- */

  /* bar split into blue wins, grey draws and red wins, cut on the same slant as the band */
  RB.splitBar = function (wins, draws, losses, cls = '') {
    const total = wins + draws + losses;
    return (
      `<span class="split-bar ${cls}${total ? '' : ' no-matches'}" style="--cut:${total ? (wins / total).toFixed(4) : 0.5};--draws:${total ? (draws / total).toFixed(4) : 0}">` +
      '<i class="part-a"></i><i class="part-draws"></i><i class="part-b"></i></span>'
    );
  };

  /* five opponents with a bar each (Dashboard and All Legend Rankings) */
  RB.matchupList = function (ds, id, order, minGames) {
    const list = RB.opponents(ds, id)
      .filter((o) => o.games >= minGames)
      .sort(order)
      .slice(0, 5);
    if (!list.length) return `<p class="empty">No matchups with ${minGames}+ games.</p>`;
    return `<ol class="matchup-list">${list
      .map((o) => {
        const legend = ds.legends[o.id];
        return (
          `<li><button type="button" data-pair="${id},${o.id}"${RB.tip(RB.matchupTip(ds, id, o, minGames))}>${RB.legendPortrait(legend, 'size-34')}` +
          `<span class="matchup-name">${esc(legend.short)}<small>${count(o.games, 'game')}</small></span><b>${percent(o.winRate, 0)}</b>` +
          `<i style="width:${(o.winRate * 100).toFixed(1)}%"></i></button></li>`
        );
      })
      .join('')}</ol>`;
  };
  RB.matchupTip = (ds, id, o, minGames) =>
    `${esc(ds.legends[id].short)} vs <b>${esc(ds.legends[o.id].name)}</b><br>${record(o.wins, o.losses, o.draws)}, ${percent(o.winRate)} (${count(o.games, 'game')})` +
    (o.games < minGames ? "<br><span class='muted'>small sample</span>" : '');

  /* "(12-30)": 12 pilots converted, 30 did not */
  RB.madeMissed = (x) => `<span class="made-missed">(${x.converted}-${x.pilots - x.converted})</span>`;
  RB.conversionTip = (ds, x) =>
    `${esc(ds.legends[x.id].name)}: ${x.converted} of ${x.pilots} pilots made ${RB.conversionName(ds)} (${x.pilots - x.converted} missed)`;

  /* place number, bold for the first three */
  RB.place = (n, faded) => `<span class="place${n <= 3 && !faded ? ' top' : ''}">${n}</span>`;
  /* thin bar under a number; part is 0 to 1 */
  RB.cellBar = (part) => `<i class="cell-bar"><i style="width:${(part * 100).toFixed(1)}%"></i></i>`;
  /* the same, growing left (red) or right (green) from the middle = 50% */
  RB.winRateBar = function (rate) {
    if (rate == null) return '';
    const up = rate >= 0.5;
    const size = Math.min(50, Math.abs(rate - 0.5) * 250).toFixed(1);
    return `<i class="cell-bar centred ${up ? 'up' : 'down'}"><i style="${up ? 'left' : 'right'}:50%;width:${size}%"></i></i>`;
  };

  /* ---------- wide tables ----------
     Keeps the headings in view. A table that fits the window does that with plain css (class "fits"). A board that has to scroll
     sideways (phones, tablets, small windows) keeps its legend column in place, gets a floating copy of its headings, and fades out
     at the right for as long as there are more columns that way (class "more-right"). */
  const floating = document.createElement('div');
  floating.id = 'floating-head';
  floating.setAttribute('aria-hidden', 'true');
  floating.innerHTML = '<div></div>';
  document.body.append(floating);

  RB.fitTables = function () {
    document.documentElement.style.setProperty('--header-height', $('header').offsetHeight + 'px');
    document.querySelectorAll('.table-wrap').forEach((wrap) => {
      const table = wrap.firstElementChild;
      if (!wrap.offsetParent || !table.rows.length) return;
      wrap.classList.remove('fits');
      const space = parseFloat(getComputedStyle(table.rows[0].lastElementChild).paddingRight); // empty space in the last column
      const end = table.getBoundingClientRect().right + wrap.scrollLeft - space; // where the last column really ends
      if (!RB.isPhone() && end <= wrap.getBoundingClientRect().right - 12) wrap.classList.add('fits');
      markMoreRight(wrap);
    });
    floatHead();
  };
  const markMoreRight = (wrap) =>
    wrap.classList.toggle('more-right', !wrap.classList.contains('fits') && wrap.scrollLeft + wrap.clientWidth < wrap.scrollWidth - 8);
  function floatHead() {
    floating.style.display = 'none';
    const board = [...document.querySelectorAll('table.board')].find((t) => t.offsetParent && t.tHead);
    if (!board || board.parentNode.classList.contains('fits')) return;
    const wrap = board.parentNode;
    const area = wrap.getBoundingClientRect();
    const head = board.tHead.getBoundingClientRect();
    const top = $('header').offsetHeight - 1;
    if (head.top >= top - 1 || area.bottom <= top + head.height + 40) return;
    const copy = floating.firstChild;
    let start = 0; // where a column begins
    copy.innerHTML = [...board.tHead.rows[0].cells]
      .filter((cell) => cell.offsetWidth)
      .map((cell) => {
        /* the legend column stays in place while the rest scrolls */
        const stays = cell.classList.contains('col-legend');
        const place = stays ? `;position:relative;z-index:2;left:${Math.max(0, wrap.scrollLeft - start)}px` : '';
        start += cell.offsetWidth;
        return `<div class="${cell.className}" style="width:${cell.offsetWidth}px;height:${head.height}px${place}">${cell.innerHTML}</div>`;
      })
      .join('');
    copy.style.cssText = `width:${board.offsetWidth}px;transform:translateX(${-wrap.scrollLeft}px)`;
    copy.querySelectorAll('button').forEach((b) => (b.tabIndex = -1));
    floating.style.cssText = `display:block;left:${area.left}px;width:${area.width}px;top:${top}px;height:${head.height}px`;
  }
  floating.onclick = (e) => {
    const button = e.target.closest('button[data-column]');
    if (button)
      [...document.querySelectorAll('table.board')]
        .find((t) => t.offsetParent)
        ?.querySelector(`thead [data-column="${button.dataset.column}"]`)
        .click();
  };
  addEventListener(
    'scroll',
    (e) => {
      if (e.target.classList?.contains('table-wrap')) markMoreRight(e.target);
      floatHead();
    },
    { passive: true, capture: true }, // capture: also hears a table scrolling sideways
  );
  let resizing;
  let width = innerWidth;
  addEventListener('resize', () => {
    clearTimeout(resizing);
    resizing = setTimeout(() => {
      if (innerWidth !== width) RB.page?.resized?.(); // phones change only the height when their address bar slides away
      width = innerWidth;
      RB.fitTables();
    }, 150);
  });
})();
