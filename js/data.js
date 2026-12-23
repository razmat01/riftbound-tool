/* Events: the list, loading an event's data, and adding several events together.

   events.js        the list of finished events (RIFTBOUND_EVENTS) and card sets (RIFTBOUND_SETS)
   data/<slug>.js   everything about one event

   There is no "combined" data file. Whenever several events are shown together (the event picker, All Legend Rankings),
   joinEvents() below adds up their own files on the spot. So a new event is part of every page and every combination as soon
   as its data file is in data/ and its entry is in events.js. */
(function () {
  'use strict';
  const RB = window.RB;

  /* ---------- the columns of the data files ---------- */

  /* One match:  [event, round, day, playerA, legendA, playerB, legendB, result, gamesA, gamesB, topCut]
       result: 0 = A won, 1 = B won, 2 = draw. Players and legends are positions in the file's lists; legend -1 = not recorded.
     Byes are left out. */
  RB.MATCH = {
    EVENT: 0,
    ROUND: 1,
    DAY: 2,
    PLAYER_A: 3,
    LEGEND_A: 4,
    PLAYER_B: 5,
    LEGEND_B: 6,
    RESULT: 7,
    GAMES_A: 8,
    GAMES_B: 9,
    TOP_CUT: 10,
  };

  /* One pilot:  [event, player, legend, converted, top8, rank, points, wins, losses, draws, top64]
       converted: 1 = made Day 2 (Championships and Qualifiers) or finished in the prizes (Showdowns). rank: final place, 1 = winner. */
  RB.PILOT = { EVENT: 0, PLAYER: 1, LEGEND: 2, CONVERTED: 3, TOP8: 4, RANK: 5, POINTS: 6, WINS: 7, LOSSES: 8, DRAWS: 9, TOP64: 10 };

  /* ---------- the event list ---------- */

  const newestFirst = (a, b) => (a.dateSort < b.dateSort ? 1 : a.dateSort > b.dateSort ? -1 : 0);
  RB.events = (window.RIFTBOUND_EVENTS || []).slice().sort(newestFirst);
  RB.sets = window.RIFTBOUND_SETS || [];
  /* announced events, soonest first; the ones whose date has passed drop out by themselves */
  const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD, the visitor's own date
  RB.upcoming = (window.RIFTBOUND_UPCOMING || []).filter((u) => u.dateSort >= today).sort((a, b) => newestFirst(b, a));
  RB.eventBySlug = (slug) => RB.events.find((e) => e.slug === slug);
  RB.eventName = (e) => e.shortName || e.title;
  RB.eventDate = (e) => e.dateLabel || e.date || '';
  RB.setByName = (name) => RB.sets.find((s) => s.name === name) || (name ? { name, color: '#c3c9d4', light: '#5c6068' } : null);

  /* Championships and Qualifiers count Day 2 as "converting". Every other type (Showdowns) counts finishing in the prizes. */
  RB.isRegional = (type) => /qualifier|championship|continental/i.test(type || '');
  RB.isShowdown = (type) => !!type && !RB.isRegional(type);

  /* A meta is a set, cut in two when the set got a ban list: "Vendetta", or "Pre-Ban Radiance" and "Post-Ban Radiance".
     It follows from set and postBans in events.js, unless the entry has its own metaKey and metaLabel. Newest first. */
  RB.metas = [];
  RB.events.forEach((e) => {
    const part = e.postBans == null ? '' : e.postBans ? 'Post-Ban' : 'Pre-Ban';
    e.metaLabel ||= `${part} ${e.set}`.trim();
    e.metaKey ||= `${e.set} ${part}`.trim().toLowerCase().replace(/ /g, '-');
    let meta = RB.metas.find((m) => m.key === e.metaKey);
    if (!meta) RB.metas.push((meta = { key: e.metaKey, label: e.metaLabel, slugs: [] }));
    meta.slugs.push(e.slug);
  });
  RB.currentMeta = RB.metas[0] || { key: '', label: '', slugs: [] };

  /* Position of a set in release order. Proving Grounds came out with Origins. Unknown sets give null. */
  RB.setOrder = function (name) {
    const wanted = /^proving grounds$/i.test(name || '') ? 'Origins' : name;
    const order = RB.sets.slice().sort((a, b) => ((a.released || '9') < (b.released || '9') ? -1 : 1));
    const i = order.findIndex((s) => s.name.toLowerCase() === String(wanted || '').toLowerCase());
    return i < 0 ? null : i;
  };

  /* ---------- loading ---------- */

  const loaded = {}; // slug -> dataset
  const waiting = {}; // slug -> { promise, done }

  /* every file in data/ calls this with its own slug and data */
  window.__rbRegisterEvent = function (slug, data) {
    loaded[slug] = toDataset(slug, data);
    RB.completeEntry(RB.eventBySlug(slug), loaded[slug]);
    waiting[slug]?.done(loaded[slug]);
  };

  /* a <script> tag instead of fetch(), so the site also works when index.html is opened straight from a folder */
  RB.loadScript = function (src, onFail) {
    const tag = document.createElement('script');
    tag.src = src;
    tag.onerror = onFail;
    document.head.append(tag);
  };

  /* RB.loadEvent(slug) gives a promise of that event's dataset */
  RB.loadEvent = function (slug) {
    if (loaded[slug]) return Promise.resolve(loaded[slug]);
    if (waiting[slug]) return waiting[slug].promise;
    const wait = (waiting[slug] = {});
    wait.promise = new Promise((done, fail) => {
      wait.done = done;
      RB.loadScript(RB.eventBySlug(slug).dataFile, () => {
        delete waiting[slug];
        fail(new Error(RB.eventName(RB.eventBySlug(slug)) + ' did not load. Check your connection and try again.'));
      });
    });
    return wait.promise;
  };

  /* RB.loadDataset(slugs) gives a promise of one dataset: the event itself, or several events added together.
     onProgress(done, total) is called as the files arrive. */
  const joined = {};
  RB.loadDataset = function (slugs, onProgress) {
    const key = RB.selectionKey(slugs);
    if (joined[key]) return Promise.resolve(joined[key]);
    const wanted = key.split(',');
    let done = 0;
    const parts = wanted.map((slug) =>
      RB.loadEvent(slug).then((part) => {
        done++;
        if (onProgress) onProgress(done, wanted.length);
        return part;
      }),
    );
    return Promise.all(parts).then((list) => (list.length === 1 ? list[0] : (joined[key] = joinEvents(list))));
  };
  /* the chosen events in a fixed order (newest first), whatever order they were ticked in */
  RB.selection = (slugs) => RB.events.filter((e) => slugs.includes(e.slug)).map((e) => e.slug);
  RB.selectionKey = (slugs) => RB.selection(slugs).join(',');

  /* ---------- datasets ----------
     Every page works on a dataset, never on the raw file:
       slugs      the events in it, oldest first          several   true when more than one event was added together
       events     { slug, name, date, dateSort, location, source, provider, type } for each of them
       legends    { id, name, short, img, url, set, crown }; id is the legend's position, used in the match and pilot rows
       players    names                                   matches, pilots   rows, columns as described at the top
       showdown   true when conversion means "in the prizes"                hasTop64   true when top 64 finishes are recorded
     and, for a single event only: cash, day1Rounds, rankProxy, setAverages, decks, about, generated */

  function toDataset(slug, data) {
    const entry = RB.eventBySlug(slug) || {};
    const type = data.eventType || entry.eventType || '';
    const crown = /qualifier|showdown/i.test(type) ? 'gold' : 'silver';
    return {
      slugs: [slug],
      several: false,
      title: data.title,
      events: data.events.map((e) => ({ ...e, slug, type, dateSort: entry.dateSort })),
      legends: data.legends.map((l, id) => ({
        id,
        name: l.n,
        short: l.s,
        img: l.img,
        url: l.url || '',
        set: l.set,
        crown: l.metal ? crown : '',
      })),
      players: data.players,
      matches: data.m,
      pilots: data.pilots,
      showdown: RB.isShowdown(type) && !!data.cash,
      hasTop64: data.pilots.some((p) => p[RB.PILOT.TOP64]),
      type,
      cash: data.cash || null,
      day1Rounds: data.day1Rounds || 8,
      rankProxy: !!data.rankProxy, // true when places 9 and lower are taken from the last reported round
      setAverages: (data.site || {})['0'] || {}, // per legend: [.., .., play share compared with its average in the set, ..]
      decks: data.decks || {},
      about: data.about || [],
      generated: data.generated || '',
    };
  }

  /* The same legend can be spelled slightly differently in two files ("Jax, Grandmaster At Arms"), so legends are matched on
     their letters only. Everything that belongs to one event (tags, crowns, prize cutoff) is left out of a joined dataset. */
  RB.legendKey = (name) => name.toLowerCase().replace(/[^a-z0-9]/g, '');

  function joinEvents(parts) {
    const { EVENT, LEGEND_A, LEGEND_B, PLAYER_A, PLAYER_B } = RB.MATCH;
    const P = RB.PILOT;
    const date = (part) => RB.eventBySlug(part.slugs[0]).dateSort;
    parts = parts.slice().sort((a, b) => (date(a) < date(b) ? -1 : date(a) > date(b) ? 1 : 0)); // oldest first
    const all = { slugs: [], several: true, events: [], legends: [], players: [], matches: [], pilots: [] };

    /* 1. one list with the legends of all events, most matches first (the event files use the same order) */
    const found = new Map(); // legendKey -> legend
    for (const part of parts) {
      const seats = part.legends.map(() => 0);
      for (const m of part.matches) for (const id of [m[LEGEND_A], m[LEGEND_B]]) if (id >= 0) seats[id]++;
      for (const legend of part.legends) {
        const key = RB.legendKey(legend.name);
        const known = found.get(key) || { ...legend, crown: '', seats: 0 };
        known.seats += seats[legend.id];
        if (legend.short.length > known.short.length) known.short = legend.short; // "Master Yi (Master)" beats "Master Yi"
        found.set(key, known);
      }
    }
    all.legends = [...found.values()].sort((a, b) => b.seats - a.seats);
    all.legends.forEach((legend, id) => (legend.id = id));

    /* 2. the matches and pilots of all events, with the numbers of events, players and legends changed to the new lists */
    parts.forEach((part, eventId) => {
      const firstPlayer = all.players.length;
      const newId = part.legends.map((legend) => found.get(RB.legendKey(legend.name)).id);
      const legendId = (id) => (id < 0 ? -1 : newId[id]);
      all.slugs.push(part.slugs[0]);
      all.events.push(part.events[0]);
      for (const name of part.players) all.players.push(name);
      for (const row of part.matches) {
        const m = row.slice();
        m[EVENT] = eventId;
        m[PLAYER_A] += firstPlayer;
        m[PLAYER_B] += firstPlayer;
        m[LEGEND_A] = legendId(m[LEGEND_A]);
        m[LEGEND_B] = legendId(m[LEGEND_B]);
        all.matches.push(m);
      }
      for (const row of part.pilots) {
        const p = row.slice();
        p[P.EVENT] = eventId;
        p[P.PLAYER] += firstPlayer;
        p[P.LEGEND] = legendId(p[P.LEGEND]);
        all.pilots.push(p);
      }
    });

    /* two legends that share a first name must not end up with the same short name */
    all.legends.forEach((a) => {
      const twins = all.legends.filter((b) => b.short === a.short);
      if (twins.length > 1) twins.forEach((t) => (t.short += ` (${t.name.split(' ').pop()})`));
    });
    all.showdown = parts.every((p) => RB.isShowdown(p.type));
    all.hasTop64 = parts.every((p) => p.hasTop64);
    all.type = '';
    all.cash = null;
    all.setAverages = {};
    return all;
  }
})();
