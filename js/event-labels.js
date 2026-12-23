/* How an event is described everywhere: its type, title, set, ban list and "current meta" mark.
   Used by the event list and globe on the home page, the event menu and the event pages. */
(function () {
  'use strict';
  const RB = window.RB;
  const { esc } = RB;

  /* gold for Championships, silver for Qualifiers, plain for everything else (class tier-gold, tier-silver, tier-plain) */
  RB.eventTier = function (event) {
    const type = event.eventType || '';
    if (/championship/i.test(type)) return { id: 'gold', name: type };
    if (/qualifier/i.test(type)) return { id: 'silver', name: type };
    return { id: 'plain', name: type || 'Showdown Series' };
  };
  RB.eventTypeChip = function (event) {
    const tier = RB.eventTier(event);
    return RB.chip(tier.name, { cls: tier.id });
  };

  /* "Showdown Series: Budapest (Delta 1 Esports)" becomes { place: "Budapest", host: "Delta 1 Esports" }; the type is on the chip */
  RB.eventTitle = function (event) {
    let title = String(event.title || '').replace(/^Riftbound\s+/, '');
    const colon = title.indexOf(': ');
    if (colon > 0 && title.slice(0, colon).toLowerCase() === String(event.eventType).toLowerCase()) title = title.slice(colon + 2);
    const parts = /^(.*?)\s*\(([^()]*)\)\s*$/.exec(title);
    return parts ? { place: parts[1], host: parts[2] } : { place: title, host: '' };
  };
  RB.eventTitleHTML = function (event) {
    const { place, host } = RB.eventTitle(event);
    return esc(place) + (host ? ` <span class="host">${esc(host)}</span>` : '');
  };

  /* the set's logo, or its name if it has none. Pages and rows take the set's colour from --set-dark and --set-light */
  RB.setMark = function (set, size) {
    if (!set) return '';
    if (set.logo) return `<img class="set-logo ${size}" src="${esc(RB.src(set.logo))}" alt="${esc(set.name)}">`;
    return `<b class="set-name ${size}">${esc(set.name)}</b>`;
  };
  RB.setColours = (set) => (set ? `--set-dark:${set.color};--set-light:${set.light || set.color}` : '');

  /* postBans in events.js: true = played after the set's ban list, false = before it, null = the set has none */
  RB.banBadge = function (event) {
    if (event.postBans == null) return '';
    const list = esc(event.banNote || 'ban list update');
    return event.postBans
      ? `<span class="ban after" title="Played after the ${list}">Post bans</span>`
      : `<span class="ban" title="Played before the ${list}">Pre-bans</span>`;
  };

  /* the current meta is simply the meta of the newest event, so this mark moves by itself */
  RB.inCurrentMeta = (event) => event.metaKey === RB.currentMeta.key;
  RB.currentMetaMark = (event) =>
    RB.inCurrentMeta(event)
      ? `<span class="current-meta" title="Played in the current meta (${esc(event.metaLabel)})">Current meta</span>`
      : '';
})();
