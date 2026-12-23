/* Legend pictures: where the face is on each card, and which two domains the card has. */
(function () {
  'use strict';
  const RB = window.RB;
  const { esc } = RB;

  /* One line per legend. The key is the picture's file name in assets/legends without ".webp".
       [face x, face y, zoom, 'domain domain']
     face x and y: middle of the face in % of the card's width and height. zoom: 1 is normal, 1.1 is closer, 0.9 shows more.
     domains: fury, calm, mind, body, chaos or order, in the order printed at the top left of the card.
     A new legend works without a line here, but its picture may sit off-centre and its colour band stays grey. */
  // prettier-ignore
  RB.LEGEND_ART = {
    'ahri-nine-tailed-fox':             [43, 22, 1, 'calm mind'],
    'akali-rogue-assassin':             [56, 21, 1.05, 'fury calm'],
    'ambessa-matriarch-of-war':         [55, 14, 1, 'body order'],
    'annie-dark-child':                 [52, 24, 0.95, 'fury chaos'],
    'azir-emperor-of-the-sands':        [55, 20, 0.9, 'calm order'],
    'darius-hand-of-noxus':             [49, 20, 1.05, 'fury order'],
    'diana-scorn-of-the-moon':          [53, 14, 1.1, 'mind chaos'],
    'draven-glorious-executioner':      [63, 26, 1, 'fury chaos'],
    'ekko-boy-who-shattered-time':      [51, 18, 1.05, 'fury mind'],
    'evelynn-agony-s-embrace':          [57, 14, 1.05, 'body chaos'],
    'ezreal-prodigal-explorer':         [46, 23, 1, 'mind chaos'],
    'fiora-grand-duelist':              [56, 24, 1.1, 'body order'],
    'garen-might-of-demacia':           [32, 19, 1.1, 'body order'],
    'irelia-blade-dancer':              [48, 16, 1.1, 'calm chaos'],
    'ivern-green-father':               [53, 25, 0.9, 'calm order'],
    'jarvan-iv-exemplar-of-demacia':    [49, 17, 1.05, 'body order'],
    'jax-grandmaster-at-arms':          [65, 39, 0.95, 'calm body'],
    'jayce-defender-of-tomorrow':       [49, 16, 1.1, 'mind body'],
    'jhin-virtuoso':                    [54, 16, 1.05, 'fury mind'],
    'jinx-loose-cannon':                [51, 18, 1.1, 'fury chaos'],
    'k-sante-pride-of-nazumah':         [71, 14, 1.1, 'calm body'],
    'kai-sa-daughter-of-the-void':      [67, 21, 1, 'fury mind'],
    'kennen-heart-of-the-tempest':      [55, 24, 0.85, 'chaos order'],
    'kha-zix-voidreaver':               [47, 37, 0.9, 'body chaos'],
    'leblanc-deceiver':                 [38, 23, 1.05, 'mind order'],
    'lee-sin-blind-monk':               [50, 22, 1, 'calm body'],
    'leona-radiant-dawn':               [54, 19, 1.05, 'calm order'],
    'lillia-bashful-bloom':             [47, 20, 1.05, 'calm mind'],
    'lucian-purifier':                  [49, 15, 1.05, 'fury body'],
    'lux-lady-of-luminosity':           [52, 16, 1.1, 'mind order'],
    'master-yi-wuju-bladesman':         [60, 23, 1, 'calm body'],
    'master-yi-wuju-master':            [66, 17, 1.1, 'calm body'],
    'mel-soul-s-reflection':            [58, 17, 1.05, 'mind chaos'],
    'miss-fortune-bounty-hunter':       [61, 22, 1, 'body chaos'],
    'mordekaiser-iron-revenant':        [52, 17, 0.95, 'fury order'],
    'nasus-curator-of-the-sands':       [40, 19, 0.95, 'calm mind'],
    'orianna-lady-of-clockwork':        [50, 12, 1.1, 'calm mind'],
    'ornn-fire-below-the-mountain':     [52, 24, 0.85, 'calm mind'],
    'poppy-keeper-of-the-hammer':       [60, 36, 1, 'body order'],
    'pyke-bloodharbor-ripper':          [62, 29, 1, 'fury chaos'],
    'rek-sai-void-burrower':            [51, 19, 0.9, 'fury order'],
    'renata-glasc-chem-baroness':       [50, 17, 1.05, 'mind order'],
    'renekton-butcher-of-the-sands':    [65, 23, 0.9, 'fury body'],
    'rengar-pridestalker':              [46, 23, 0.95, 'fury body'],
    'riven-the-exile':                  [63, 14, 1.1, 'calm chaos'],
    'rumble-mechanized-menace':         [48, 37, 0.95, 'fury mind'],
    'seraphine-starry-eyed-songstress': [43, 15, 1.1, 'mind order'],
    'sett-the-boss':                    [46, 17, 1.05, 'body order'],
    'shen-eye-of-twilight':             [51, 16, 1.05, 'calm order'],
    'sivir-battle-mistress':            [53, 20, 1.05, 'body chaos'],
    'teemo-swift-scout':                [47, 34, 0.85, 'mind chaos'],
    'vex-gloomist':                     [51, 43, 0.85, 'calm chaos'],
    'vi-piltover-enforcer':             [50, 18, 1.05, 'fury order'],
    'viktor-herald-of-the-arcane':      [47, 23, 0.95, 'mind order'],
    'volibear-relentless-storm':        [52, 18, 0.95, 'fury body'],
    'yasuo-unforgiven':                 [50, 23, 1.05, 'calm chaos'],
    'zed-master-of-shadows':            [53, 15, 0.9, 'fury chaos'],
    'ziggs-hexplosives-expert':         [68, 31, 0.8, 'fury chaos'],
  };

  const DOMAINS = ['fury', 'calm', 'mind', 'body', 'chaos', 'order'];

  /* 'assets/legends/vex-gloomist.webp' becomes 'vex-gloomist' */
  const artKey = (img) =>
    String(img || '')
      .split('/')
      .pop()
      .replace(/\.\w+(\?.*)?$/, '');

  function faceStyle(img) {
    const art = RB.LEGEND_ART[artKey(img)];
    if (!art) return '';
    const [x, y, zoom, domains] = art;
    const colours = domains.split(' ').map((d, i) => (DOMAINS.includes(d) ? `;--domain-${i + 1}:var(--${d})` : ''));
    return `--face-x:${x};--face-y:${y};--face-zoom:${zoom}${colours.join('')}`;
  }

  /* where a picture is loaded from (the one-file preview replaces this with pictures stored inside the page) */
  RB.src = (path) => path || '';

  /* a picture that fails: try the official web copy once, then show the legend's initials */
  RB.pictureFailed = function (img) {
    const fallback = img.dataset.fallback;
    img.dataset.fallback = '';
    if (fallback) img.src = fallback;
    else img.parentNode.classList.add('no-image');
  };

  /* A legend's face, cropped from its card, with its two domain colours as a band underneath.
       cls       'size-22' to 'size-72', or a class from the css files
       fallback  web address to use if our own copy is missing
       initials  shown if there is no picture at all
       now       true for pictures at the very top of a page (others wait until they are scrolled near) */
  RB.portrait = function (img, cls, { fallback = '', initials = '', now = false } = {}) {
    const loading = now ? 'decoding="sync"' : 'loading="lazy" decoding="async"';
    return (
      `<span class="portrait ${cls}" style="${faceStyle(img)}">` +
      `<img ${loading} alt="" src="${esc(RB.src(img) || fallback)}" data-fallback="${esc(img ? fallback : '')}" onerror="RB.pictureFailed(this)">` +
      (initials ? `<span class="initials">${esc(initials)}</span>` : '') +
      '</span>'
    );
  };

  /* "Diana, Scorn of the Moon" becomes ["Diana", "Scorn of the Moon"] */
  RB.splitName = function (name) {
    const comma = String(name || '').indexOf(',');
    return comma < 0 ? [String(name || ''), ''] : [name.slice(0, comma), name.slice(comma + 1).trim()];
  };
  RB.initials = function (name) {
    const words = RB.splitName(name)[0]
      .replace(/[^A-Za-z' ]/g, '')
      .split(/\s+/)
      .filter(Boolean);
    const first = words[0] || '?';
    return (first[0] + (words[1] ? words[1][0] : first[1] || '')).toUpperCase();
  };

  /* ---------- the same for a legend object of a dataset (see js/data.js) ---------- */

  RB.legendPortrait = function (legend, cls) {
    if (!legend) return `<span class="portrait ${cls} unknown"></span>`;
    const tiny = ['size-22', 'size-28', 'size-cell'].includes(cls);
    return RB.portrait(legend.img, cls, { fallback: legend.url, initials: tiny ? '' : RB.initials(legend.name) });
  };

  /* the full card */
  RB.legendCard = (legend) =>
    `<div class="card-art"><img alt="${esc(legend.name)} card" src="${esc(RB.src(legend.img) || legend.url)}" ` +
    `data-fallback="${esc(legend.img ? legend.url : '')}" onerror="RB.pictureFailed(this)">` +
    `<span class="initials">${RB.initials(legend.name)}</span></div>`;

  /* name in two parts, "Diana" and "Scorn of the Moon"; the crown sticks to the last word, so it never lands on its own line */
  RB.legendName = function (legend, { crown = true } = {}) {
    const [first, epithet] = RB.splitName(legend.name);
    const words = first.split(' ');
    const last = words.pop();
    return (
      `<span class="legend-name"><b>${words.length ? esc(words.join(' ')) + ' ' : ''}` +
      `<span class="nowrap">${esc(last)}${crown ? RB.crown(legend) : ''}</span></b>` +
      `${epithet ? `<span class="epithet">${esc(epithet)}</span>` : ''}</span>`
    );
  };

  /* small crown: a metal "Best Of" card of this legend could be won at the event */
  RB.crown = function (legend) {
    if (!legend.crown) return '';
    const tip = 'Metal Best Of card available';
    return (
      `<span class="crown ${legend.crown}" role="img" aria-label="${tip}"${RB.tip(tip)}>` +
      '<svg viewBox="0 0 16 12" aria-hidden="true" focusable="false">' +
      '<path d="M1.4 3.4L4.8 6.4 8 1.6l3.2 4.8 3.4-3-1.4 6.2H2.8z"/><path d="M2.9 10.3h10.2v1.5H2.9z"/></svg></span>'
    );
  };

  /* ---------- slanted label, drawn like the keywords printed on Riftbound cards ---------- */
  RB.chip = function (text, { background, colour = '#fff', cls = '', tip = '' } = {}) {
    const style = background ? ` style="--chip:${background};--chip-text:${colour}"` : '';
    return `<span class="chip ${cls}"${style}${RB.tip(tip)}><span>${esc(text)}</span></span>`;
  };
})();
