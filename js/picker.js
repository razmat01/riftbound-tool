/* The "Events shown" bar: which events the numbers come from. Used on the Dashboard, Matchups and Winrate Matrix tabs of an event
   and on All Legend Rankings.

   const picker = RB.eventPicker(element, {
     quick:    [{ label: 'This Event', slugs: ['sydney'] }, ...]   one-click choices
     picked:   ['sydney']                                          slugs shown now
     current:  'sydney'                                            the event whose page this is, or null
     summary:  () => html                                          one sentence saying what is shown
     fade:     (event) => 'why it is greyed' or ''                 greys an event in the list (it can still be ticked)
     onPick:   (slugs) => { ... }                                  called with the new choice
   });
   picker.show(slugs)   the bar now shows this choice       picker.refresh()   redraw, for instance after the summary changed

   The list of events and metas comes from events.js, so new events appear here by themselves. */
(function () {
  'use strict';
  const RB = window.RB;
  const { esc, num } = RB;

  RB.eventPicker = function (element, { quick, picked, current = null, summary, fade = () => '', onPick }) {
    let ticked = null; // slugs ticked in the open list, or null while the list is closed
    const same = (a, b) => RB.selectionKey(a) === RB.selectionKey(b);

    function draw() {
      const quickOn = quick.find((q) => same(q.slugs, picked));
      element.className = 'picker';
      element.innerHTML =
        '<div class="picker-row"><span class="picker-label">Events shown</span><div class="picker-choices" role="group" aria-label="Events shown">' +
        quick
          .map(
            (q, i) =>
              `<button type="button" data-quick="${i}" class="${q === quickOn ? 'active' : ''}" aria-pressed="${q === quickOn}">${esc(q.label)}</button>`,
          )
          .join('') +
        `<button type="button" data-choose class="${quickOn ? '' : 'active'}" aria-haspopup="dialog" aria-expanded="${!!ticked}">` +
        `${quickOn ? 'Choose events' : RB.count(picked.length, 'event') + ' chosen'}${RB.icons.chevron}</button></div>` +
        `<p class="picker-summary" aria-live="polite">${summary()}</p></div>` +
        (ticked ? list() : '');
      if (ticked) mark();
    }

    /* the list with a tick box for every meta and every event */
    const list = () =>
      '<div class="picker-list" role="dialog" aria-label="Choose events"><div class="picker-head"><p>Tick the events to add together.</p>' +
      '<button type="button" class="link" data-all>Tick all</button><button type="button" class="link" data-none>Untick all</button>' +
      '<button type="button" class="button solid" data-show></button></div>' +
      `<h3>Metas</h3><div class="picker-metas">${RB.metas
        .map(
          (m) =>
            `<label data-meta-row><input type="checkbox" data-meta="${esc(m.key)}"><span>${esc(m.label)} <i>(${m.slugs.length})</i></span></label>`,
        )
        .join('')}</div>` +
      `<h3>Events</h3><div class="picker-events">${RB.events
        .map((e) => {
          const here = e.slug === current;
          return (
            `<label data-event-row><input type="checkbox" data-event="${esc(e.slug)}"><span class="picker-event"><b>${esc(RB.eventName(e))}</b>` +
            `${here ? '<em>this event</em>' : ''}<span>${esc(e.metaLabel)}</span></span>` +
            `<span class="picker-date">${esc(RB.eventDate(e))}${e.matches ? `, ${num(e.matches)} matches` : ''}</span></label>`
          );
        })
        .join('')}</div></div>`;

    /* bring the tick boxes and the button in line with `ticked` */
    function mark() {
      const box = element.querySelector('.picker-list');
      const grey = (label, why) => {
        label.classList.toggle('faded', !!why);
        label.title = why;
      };
      box.querySelectorAll('[data-event]').forEach((input) => {
        input.checked = ticked.includes(input.dataset.event);
        grey(input.parentNode, fade(RB.eventBySlug(input.dataset.event)));
      });
      box.querySelectorAll('[data-meta]').forEach((input) => {
        const { slugs } = RB.metas.find((m) => m.key === input.dataset.meta);
        const on = slugs.filter((s) => ticked.includes(s)).length;
        input.checked = on === slugs.length;
        input.indeterminate = on > 0 && on < slugs.length;
        const reasons = slugs.map((s) => fade(RB.eventBySlug(s)));
        grey(input.parentNode, reasons.every(Boolean) ? reasons[0] : '');
      });
      const show = box.querySelector('[data-show]');
      show.disabled = !ticked.length;
      show.textContent = ticked.length ? `Show ${RB.count(ticked.length, 'event')}` : 'Tick at least 1 event';
    }

    function choose(slugs) {
      ticked = null;
      picked = RB.selection(slugs);
      draw();
      onPick(picked);
    }
    const close = () => {
      if (!ticked) return;
      ticked = null;
      draw();
    };

    element.onclick = (e) => {
      const button = e.target.closest('button');
      if (!button) return;
      if (button.dataset.quick) choose(quick[button.dataset.quick].slugs);
      else if ('choose' in button.dataset) {
        ticked = ticked ? null : picked.slice();
        draw();
        element.querySelector('[data-choose]').focus({ preventScroll: true });
      } else if ('all' in button.dataset || 'none' in button.dataset) {
        ticked = 'all' in button.dataset ? RB.events.map((ev) => ev.slug) : [];
        mark();
      } else if ('show' in button.dataset) choose(ticked);
    };
    element.onchange = (e) => {
      const { event, meta } = e.target.dataset;
      const changed = event ? [event] : RB.metas.find((m) => m.key === meta).slugs;
      ticked = ticked.filter((s) => !changed.includes(s)).concat(e.target.checked ? changed : []);
      mark();
    };
    RB.closeOnOutsideClick(element, close, () => element.querySelector('[data-choose]'));

    draw();
    return {
      show(slugs) {
        picked = RB.selection(slugs);
        draw();
      },
      refresh: draw,
    };
  };

  /* closes a pop-up when the visitor clicks elsewhere or presses Escape. backTo() is the button that gets the focus again */
  const open = [];
  RB.closeOnOutsideClick = (element, close, backTo) => {
    for (let i = open.length; i--;) if (!open[i].element.isConnected) open.splice(i, 1); // forget pages that are gone
    open.push({ element, close, backTo });
  };
  document.addEventListener('pointerdown', (e) => open.forEach((o) => o.element.contains(e.target) || o.close()));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const inside = open.find((o) => o.element.contains(document.activeElement));
    open.forEach((o) => o.close());
    inside?.backTo()?.focus();
  });
})();
