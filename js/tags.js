/* Tags. There are two separate sets, and they are never mixed:

     1. Event tags (Meta Staple, Bait, Closer ...) are worked out from ONE event's results. They are shown on that event's own
        pages and beside the featured legends on the home page, never when several events are added together.
     2. Overall tags (Rising, Falling, Previous Winner) are worked out from whichever events are chosen on All Legend Rankings.

   After changing a rule, run tools/update.py: the featured legends in events.js are picked by their event tags. */
(function () {
  'use strict';
  const RB = window.RB;
  const P = RB.PILOT;
  const { esc, percent, record } = RB;

  /* ================= 1. event tags ================= */

  /* name, colour of the label, colour of its text, what it means at a Championship or Qualifier, and what it means at a Showdown
     (only where that differs). @CUT, @POO and @CROWD are filled in with the event's own numbers. */
  const DARK = '#17181b';
  RB.EVENT_TAGS = [
    { name: 'Winner', background: '#e0b341', colour: DARK, meaning: 'Won the event (1st place finish)' },
    {
      name: 'Secret OP',
      background: '#7a45c9',
      meaning: 'Niche, but converts to Day 2 far above the event rate',
      showdown:
        'Niche (under 4% of the field), but 2+ pilots made the cash prize cutoff (@CUT) and it converts far above the event rate (1.5× baseline)',
    },
    {
      name: 'Meta Monster',
      background: '#cf4315',
      meaning: 'At least 15% of the field and converts to Day 2 far above the event rate',
      showdown: 'At least 15% of the field and makes the cash prize cutoff (@CUT) far above the event rate (1.5× baseline)',
    },
    {
      name: 'Meta Staple',
      background: '#f0cd4b',
      colour: DARK,
      meaning: 'Well played and converts to Day 2 far above the event rate',
      showdown: 'Well played (4%+) and makes the cash prize cutoff (@CUT) far above the event rate (1.5× baseline)',
    },
    {
      name: 'Bait',
      background: '#bd2141',
      meaning: 'Well played but converts far below the event rate, or none of its pilots reached the top 64',
      showdown: 'Well played (3%+) but converts far below the event rate (0.6× baseline), or none of its pilots made the cash prize cutoff',
    },
    {
      name: 'Pilot Dependant',
      background: '#0e7490',
      meaning: 'Niche, converts far below the event rate, but one pilot still finished top 50',
      showdown: 'Niche, converts far below the event rate, but one pilot still finished top 16',
    },
    {
      name: 'Secret Sauce',
      background: '#25803a',
      meaning:
        'Niche, converts far below the event rate, yet 2+ pilots in the top 20 or a top 8. Or a tiny deck whose only Day 2 pilot made top 8',
      showdown:
        'Niche, converts far below the event rate, yet 2+ pilots in the top 16 or a top 8. Or a tiny deck whose only cash pilot made top 8',
    },
    { name: 'Overhyped', background: '#b8560e', meaning: 'Heavily played, but wins under 50% of its matches against the field' },
    {
      name: 'Meta Shitter',
      background: '#69761d',
      meaning: 'At least 15% of the field, wins under 50% of its matches against the field, and converts to Day 2 below the event rate',
      showdown:
        'At least 15% of the field, wins under 50% of its matches against the field, and makes the cash prize cutoff below the event rate',
    },
    {
      name: 'Meta Punisher',
      background: '#a8248c',
      meaning:
        'Beats the dominant meta (the 3 most-played legends, or just the 1-2 that dominate a concentrated field) and has a Day 2 qualifier',
      showdown:
        'Beats the dominant meta at 55%+ over 15+ games (10+ vs a single dominant legend) and has a pilot inside the cash prize cutoff',
    },
    {
      name: 'Closer',
      background: '#0d7d70',
      meaning: 'Turns Day 2 runs into top 8s far more often than the field, or has a top 8 that won the event',
      showdown:
        'Turns cash finishes into top 8s far more often than the field (3+ cash finishes, 2+ top 8s, 1.5× the event rate), or has a top 8 that won the event',
    },
    {
      name: 'Griefer',
      background: '#3257c4',
      meaning: 'Wins a lot and converts far above the event rate, but no top 8 and fewer than 3 top-20 finishes',
      showdown:
        'Wins a lot (+3pp) and converts far above the event rate with 3+ cash finishes, but no top 8 and fewer than 3 top-16 finishes',
    },
    {
      name: 'So Close',
      background: '#9a6400',
      meaning: 'Same as Griefer but with 3+ top-20 finishes: everything but the top 8',
      showdown: 'Same as Griefer but with 3+ top-16 finishes: everything but the top 8',
    },
    { name: 'Rising', background: '#4f7f12', meaning: 'Play share 5+ percentage points above its average across all events in the set' },
    { name: 'Fading', background: '#5a5fae', meaning: 'Play share 5+ percentage points below its average across all events in the set' },
    {
      name: 'Grinder',
      background: '#b83672',
      meaning: 'Draws far more often than the field',
      showdown: 'Draws far more often than the field (1.5× the event draw rate, 45+ matches)',
    },
    {
      name: 'Unproven',
      background: '#e9eaec',
      colour: DARK,
      meaning:
        'Very few players, but solid results (win % and conversion above the event) that are not carried by one pilot, with no other standout tag',
      showdown:
        'Very few players (2.5% or less), but solid results over 18+ matches (win % and conversion above the event, 1+ cash finish) that are not carried by one pilot, with no other standout tag',
    },
    {
      name: 'Poo',
      background: '#8a5a2b',
      meaning: 'Under 7% of its pilots made Day 2 (3+ pilots)',
      showdown: 'Converts under half the event rate with enough pilots (@POO+) that it is not just bad luck',
    },
    {
      name: 'Ultra Poo',
      background: '#643312',
      meaning: 'A real crowd played it and nobody made Day 2',
      showdown:
        'A real crowd played it (@CROWD+ pilots, so 0 cash finishes is under a 1-in-10 fluke) and nobody made the cash prize cutoff',
    },
    {
      name: 'Secret Ugandan Meta???',
      background: '#b32318',
      meaning: 'Poo overall, but the best Meta Staple crusher of the Poos',
      showdown: 'Poo overall, but the best Meta Staple crusher of the Poos (50%+ win rate vs them)',
    },
    {
      name: 'Average Andy',
      background: '#666b76',
      meaning: 'A solid crowd, middling conversion (10%+), and no other tag',
      showdown: 'A solid crowd (2.5%+), middling conversion (0.5×–1.5× the event rate), and no other tag',
    },
  ];

  const joinTags = (tags) => tags.map((t) => RB.tagChip(t)).join('');
  RB.tagChips = (tagsByLegend, id) => joinTags(tagsByLegend[id] || []);
  /* tag: { name, tip?, label? } */
  RB.tagChip = function (tag) {
    const look = [...RB.EVENT_TAGS, ...RB.OVERALL_TAGS].find((t) => t.name === tag.name) || { background: '#666b76' };
    return RB.chip(tag.label || tag.name, { background: look.background, colour: look.colour, tip: tag.tip });
  };
  const tipText = (name, meaning, why) => `<b>${name}</b><span class="tip-meaning">${meaning}</span><div class="tip-detail">${why}</div>`;

  /* "Top 64", or a general description when several Showdowns are added together */
  RB.prizeCutoff = (ds) => (ds.cash && ds.cash.cutoff ? 'Top ' + ds.cash.cutoff : "each event's cash prize cutoff");
  RB.eventTagMeaning = function (ds, name) {
    const tag = RB.EVENT_TAGS.find((t) => t.name === name);
    if (!ds.showdown || !tag.showdown) return tag.meaning;
    const { pooPilots, crowdPilots } = RB.eventTags(ds);
    return tag.showdown.replace('@CUT', RB.prizeCutoff(ds)).replace('@POO', pooPilots).replace('@CROWD', crowdPilots);
  };

  /* RB.eventTags(ds).byLegend[legend id] = [{ name, tip }] for one event. A legend can have several tags.
     Shares and rates are fractions (0.04 = 4%); "points" are percentage points. */
  RB.eventTags = function (ds) {
    if (ds.eventTags) return ds.eventTags;
    const totals = RB.totals(ds);
    const { rows, won, drawn } = totals;
    const showdown = ds.showdown;
    const byLegend = {};
    const result = (ds.eventTags = { byLegend });

    /* the event's own averages, which every legend is compared with */
    const played = rows.filter((x) => x.pilots > 0);
    const sum = (field) => played.reduce((total, x) => total + x[field], 0);
    const matchesPlayed = sum('wins') + sum('losses') + sum('draws');
    const field = {
      pilots: sum('pilots'),
      conversion: sum('converted') / (sum('pilots') || 1),
      closing: sum('converted') ? sum('top8') / sum('converted') : 0, // top 8s per converted pilot
      draws: matchesPlayed ? sum('draws') / matchesPlayed : 0,
      winRate: sum('wins') + sum('losses') ? sum('wins') / (sum('wins') + sum('losses')) : 0.5,
    };

    /* far above / far below the event's conversion rate. Championships and Qualifiers: 5 points (10 with under 8 pilots).
       Showdowns, where the rate is much lower: 1.5 times / 0.6 times the rate (2 times / 0.4 times with under 8 pilots). */
    const farAbove = (x) =>
      x.conversion >= (showdown ? field.conversion * (x.pilots < 8 ? 2 : 1.5) : field.conversion + (x.pilots < 8 ? 0.1 : 0.05));
    const farBelow = (x) =>
      x.conversion <= (showdown ? field.conversion * (x.pilots < 8 ? 0.4 : 0.6) : field.conversion - (x.pilots < 8 ? 0.1 : 0.05));
    const underHalf = (x) => x.fieldWinRate != null && +(x.fieldWinRate * 100).toFixed(1) < 50;
    const allWinRate = (x) => (x.wins + x.losses > 0 ? x.wins / (x.wins + x.losses) : null);
    const matchCount = (x) => x.wins + x.losses + x.draws;

    /* Poo and Ultra Poo. At a Showdown: the smallest crowd for which zero prize finishes would be a 1-in-4 (Poo) or 1-in-10
       (Ultra Poo) piece of bad luck. */
    const crowdFor = (luck, atLeast) => {
      if (!(field.conversion > 0)) return Infinity;
      if (field.conversion >= 1) return atLeast;
      return Math.max(atLeast, Math.ceil(Math.log(luck) / Math.log(1 - field.conversion)));
    };
    const pooPilots = (result.pooPilots = showdown ? crowdFor(0.25, 6) : 3);
    const crowdPilots = (result.crowdPilots = showdown ? crowdFor(0.1, 8) : Math.max(4, Math.ceil(0.01 * field.pilots)));
    const pooLine = showdown ? 0.5 * field.conversion : 0.07;
    const poo = {};
    rows.forEach((x) => {
      if (x.pilots >= pooPilots && x.conversion < pooLine) poo[x.id] = x.converted === 0 && x.pilots >= crowdPilots ? 'Ultra Poo' : 'Poo';
    });

    /* wording used in the explanations */
    const goal = showdown ? 'Cash Prize Cutoff' : 'Day 2';
    const shareText = (x) => `${x.pilots} pilots, ${percent(x.share)} of the field`;
    const conversionText = (x) => `${goal}: ${percent(x.conversion)} (${x.converted} of ${x.pilots})`;
    const conversionVsField = (x) => `${conversionText(x)} vs ${percent(field.conversion)} event rate`;
    const winsText = (x) => `Win %: ${percent(allWinRate(x))} (${record(x.wins, x.losses, x.draws)})`;
    const winsVsEvent = (x) => `${winsText(x)} vs ${percent(field.winRate)} event average`;
    const vsFieldText = (x) => `Win % vs field: ${percent(x.fieldWinRate)} (${record(x.fieldWins, x.fieldLosses, x.fieldDraws)})`;
    const lateRanks = ds.rankProxy ? '<br><span class="muted">Ranks 9+ use the standings after the last reported round</span>' : '';

    const add = (x, name, why) => (byLegend[x.id] ||= []).push({ name, why });
    const has = (x, ...names) => (byLegend[x.id] || []).some((t) => names.includes(t.name));

    rows.forEach((x) => {
      const winners = x.pilotRows.filter((p) => p[P.RANK] === 1);
      if (!winners.length) return;
      const who = winners.map((p) => `<b>${esc(ds.players[p[P.PLAYER]])}</b> (${record(p[P.WINS], p[P.LOSSES], p[P.DRAWS])})`);
      add(x, 'Winner', '1st place finish<br>' + who.join('<br>'));
    });

    const byPopularity = played.slice().sort((a, b) => b.pilots - a.pilots || a.id - b.id);
    /* legends that dominate the event in their own right (used by Meta Punisher) */
    const giants = new Set(
      rows
        .filter((x) => x.pilots >= 3 && x.share >= 0.15 && x.fieldWinRate != null)
        .filter((x) => (!poo[x.id] && farAbove(x)) || (underHalf(x) && x.conversion < field.conversion))
        .map((x) => x.id),
    );

    rows.forEach((x) => {
      if (x.pilots < 3) return;
      const isPoo = !!poo[x.id];
      const niche = x.share < 0.04;
      const above = farAbove(x);
      const below = farBelow(x);
      const finishes = (place) => x.pilotRows.filter((p) => p[P.RANK] > 0 && p[P.RANK] <= place).length;
      const highPlace = showdown ? 16 : 20;
      const highFinishes = finishes(highPlace);
      const okPlace = showdown ? 16 : 50;
      const okFinishes = finishes(okPlace);
      const top64 = ds.hasTop64 ? x.top64 : finishes(64);
      const wonEvent = finishes(1) > 0;

      const monster = !isPoo && x.share >= 0.15 && above;
      const staple = !isPoo && !monster && x.share >= 0.04 && above;
      const shitter = x.share >= 0.15 && !monster && underHalf(x) && x.conversion < field.conversion;
      const closesOften = x.converted >= 3 && x.top8 >= 2 && x.top8 / x.converted >= 1.5 * field.closing;
      const closer = !isPoo && (closesOften || (x.top8 >= 1 && wonEvent));

      if (monster) add(x, 'Meta Monster', shareText(x) + '<br>' + conversionVsField(x));
      else if (staple) add(x, 'Meta Staple', shareText(x) + '<br>' + conversionVsField(x));
      else if (!isPoo && niche && above && x.converted >= (showdown ? 2 : 3))
        add(x, 'Secret OP', shareText(x) + '<br>' + conversionVsField(x));

      if (x.share >= 0.03 && below) add(x, 'Bait', shareText(x) + '<br>' + conversionVsField(x));
      else if (x.share >= 0.03 && (showdown ? x.converted === 0 : top64 === 0))
        add(
          x,
          'Bait',
          shareText(x) +
            (showdown
              ? `<br>No pilots made the Cash Prize Cutoff (${RB.prizeCutoff(ds)})`
              : '<br>No pilots in the top 64' + (ds.hasTop64 ? '' : lateRanks)),
        );
      else if (!isPoo && niche && below && (highFinishes >= 2 || x.top8 >= 1))
        add(
          x,
          'Secret Sauce',
          `${shareText(x)}<br>${conversionVsField(x)}<br>Top ${highPlace} finishes: ${highFinishes}, top 8s: ${x.top8}${lateRanks}`,
        );
      else if (!isPoo && x.share <= 0.02 && x.converted === 1 && x.top8 >= 1 && x.conversion >= field.conversion)
        add(
          x,
          'Secret Sauce',
          `${shareText(x)}<br>${conversionVsField(x)}<br>Its only ${showdown ? 'cash' : 'Day 2'} pilot made the top 8${lateRanks}`,
        );
      else if (niche && below && okFinishes >= 1)
        add(x, 'Pilot Dependant', `${shareText(x)}<br>${conversionVsField(x)}<br>Top ${okPlace} finishes: ${okFinishes}${lateRanks}`);

      if (shitter) add(x, 'Meta Shitter', `${shareText(x)}<br>${vsFieldText(x)}<br>${conversionVsField(x)}`);
      else if (x.share >= 0.05 && underHalf(x) && !staple && !monster && !closer)
        add(x, 'Overhyped', `${shareText(x)}<br>${vsFieldText(x)}`);

      const punished = metaPunisher(x, isPoo);
      if (punished) add(x, 'Meta Punisher', punished);

      if (closer)
        add(
          x,
          'Closer',
          closesOften
            ? `Top 8s from ${showdown ? 'cash finishes' : 'Day 2'}: ${x.top8} of ${x.converted} (${percent(x.top8 / x.converted)}) vs ${percent(field.closing)} event rate`
            : `Won the event, ${x.top8} top 8${x.top8 === 1 ? '' : 's'}${lateRanks}`,
        );
      if (!isPoo && x.converted >= 3 && x.top8 === 0 && above && allWinRate(x) != null && allWinRate(x) >= field.winRate + 0.03)
        add(
          x,
          highFinishes >= 3 ? 'So Close' : 'Griefer',
          `${winsVsEvent(x)}<br>${conversionVsField(x)}<br>No top 8, ${highFinishes} top ${highPlace} finish${highFinishes === 1 ? '' : 'es'}${lateRanks}`,
        );

      const change = x.vsSetAverage;
      if (change != null && change >= 5)
        add(x, 'Rising', `Play share ${percent(x.share)}, ${change.toFixed(1)} percentage points above its set average`);
      else if (change != null && change <= -5)
        add(x, 'Fading', `Play share ${percent(x.share)}, ${(-change).toFixed(1)} percentage points below its set average`);

      const enoughMatches = showdown
        ? matchCount(x) >= 45
        : matchCount(x) >= 30 || (x.pilots >= Math.ceil(0.015 * field.pilots) && matchCount(x) >= 10);
      if (enoughMatches && field.draws > 0 && x.draws / matchCount(x) >= 1.5 * field.draws)
        add(
          x,
          'Grinder',
          `Draw rate: ${percent(x.draws / matchCount(x))} (${x.draws} of ${matchCount(x)} matches) vs ${percent(field.draws)} event average`,
        );
    });

    /* Beats the most-played legends. In a concentrated field only the one or two that dominate it count, otherwise the top 3. */
    function metaPunisher(x, isPoo) {
      const others = byPopularity.filter((o) => o.id !== x.id);
      const concentrated =
        others.length > 0 &&
        (others[0].share >= 0.2 ||
          (others[0].share >= 0.15 && giants.has(others[0].id)) ||
          (others.length > 1 && others[0].share + others[1].share >= 0.3));
      let targets = others.slice(0, 3);
      if (concentrated) {
        targets = others.filter((o) => o.share >= 0.15).slice(0, 3);
        if (!targets.length) {
          let covered = 0;
          for (const o of others.slice(0, 3)) {
            targets.push(o);
            covered += o.share;
            if (covered >= 0.3) break;
          }
        }
      }
      const r = { wins: 0, losses: 0, draws: 0, ahead: 0 };
      const lines = targets.map((o) => {
        const [w, l, d] = [won(x.id, o.id), won(o.id, x.id), drawn(x.id, o.id)];
        r.wins += w;
        r.losses += l;
        r.draws += d;
        if (w > l) r.ahead++;
        return `${esc(ds.legends[o.id].short)} ${record(w, l, d)}`;
      });
      const games = r.wins + r.losses + r.draws;
      const needed = targets.length === 1 ? (showdown ? 10 : 8) : showdown ? 15 : 12;
      if (isPoo || x.converted < 1 || !targets.length || (!concentrated && targets.length < 3)) return '';
      if (games < needed || r.wins / games < 0.55 || r.ahead < Math.ceil(targets.length / 2)) return '';
      const against = concentrated
        ? `Vs the dominant ${targets.length === 1 ? 'legend' : targets.length + ' legends'}`
        : 'Vs the 3 most-played';
      return (
        `${against}: ${record(r.wins, r.losses, r.draws)}, ${percent(r.wins / games)} over ${games} games<br>${lines.join(', ')}<br>` +
        `${x.converted} ${showdown ? 'cash' : 'Day 2'} pilot${x.converted === 1 ? '' : 's'}`
      );
    }

    /* Unproven: few pilots, good results, and not the work of a single player */
    const standout = [
      'Secret OP',
      'Secret Sauce',
      'Pilot Dependant',
      'Meta Staple',
      'Meta Monster',
      'Meta Shitter',
      'Bait',
      'Overhyped',
      'Griefer',
      'So Close',
      'Closer',
    ];
    rows.forEach((x) => {
      if (x.pilots < 3 || poo[x.id] || x.share > 0.025) return;
      const winRate = allWinRate(x);
      if (matchCount(x) < (showdown ? 18 : 10) || winRate == null || winRate < field.winRate + 0.04) return;
      if (x.converted < (showdown ? 1 : 2) || x.conversion < field.conversion || has(x, ...standout)) return;
      const mostWins = Math.max(...x.pilotRows.map((p) => p[P.WINS]));
      if (x.wins <= 0 || mostWins / x.wins > 0.5) return;
      add(
        x,
        'Unproven',
        `${shareText(x)}<br>${winsVsEvent(x)}<br>${conversionVsField(x)}<br>Best pilot has ${mostWins} of its ${x.wins} wins, so no single player carries it`,
      );
    });

    rows.forEach((x) => {
      if (!poo[x.id]) return;
      const wins = allWinRate(x) == null ? '' : '<br>' + winsText(x);
      if (poo[x.id] === 'Ultra Poo')
        add(x, 'Ultra Poo', `${shareText(x)}, none made ${showdown ? 'the Cash Prize Cutoff' : 'Day 2'}${wins}`);
      else add(x, 'Poo', `${shareText(x)}<br>${conversionText(x)}${wins}`);
    });

    rows.forEach((x) => {
      const middling = showdown
        ? x.conversion >= 0.5 * field.conversion && x.conversion < 1.5 * field.conversion
        : x.conversion >= 0.1 && x.conversion < field.conversion + 0.05;
      if (x.pilots >= 3 && x.share >= 0.025 && middling && !byLegend[x.id])
        add(x, 'Average Andy', `${shareText(x)}<br>${conversionVsField(x)}<br>Win %: ${percent(allWinRate(x))}`);
    });

    /* Secret Ugandan Meta???: the Poo legend with the best record against the event's Meta Staples */
    const staples = rows.filter((x) => has(x, 'Meta Staple', 'Meta Monster'));
    let crusher = null;
    if (staples.length >= 3)
      rows
        .filter((x) => poo[x.id])
        .forEach((x) => {
          const r = { x, wins: 0, losses: 0, draws: 0, beat: 0 };
          const lines = staples
            .filter((s) => s.id !== x.id)
            .map((s) => {
              const [w, l, d] = [won(x.id, s.id), won(s.id, x.id), drawn(x.id, s.id)];
              r.wins += w;
              r.losses += l;
              r.draws += d;
              if (w > 0) r.beat++;
              return `${esc(ds.legends[s.id].short)} ${record(w, l, d)}`;
            });
          r.games = r.wins + r.losses + r.draws;
          r.winRate = r.wins / r.games;
          r.lines = lines.join(', ');
          if (r.beat < 3 || r.games < 8 || (showdown && r.winRate < 0.5)) return;
          if (!crusher || r.winRate > crusher.winRate || (r.winRate === crusher.winRate && r.games > crusher.games)) crusher = r;
        });
    if (crusher)
      add(
        crusher.x,
        'Secret Ugandan Meta???',
        `Vs Meta Staples: ${record(crusher.wins, crusher.losses, crusher.draws)}, ${percent(crusher.winRate)} over ${crusher.games} games, ` +
          `beat ${crusher.beat} of ${staples.length}<br>${crusher.lines}`,
      );

    result.conversion = field.conversion;
    Object.values(byLegend).forEach((tags) => tags.forEach((t) => (t.tip = tipText(t.name, RB.eventTagMeaning(ds, t.name), t.why))));
    return result;
  };

  /* ================= 2. overall tags, for All Legend Rankings ================= */

  RB.OVERALL_TAGS = [
    {
      name: 'Previous Winner',
      background: '#e0b341',
      colour: DARK,
      meaning: 'Won a Championship or Qualifier among the events shown. Showdown wins do not count',
    },
    {
      name: 'Rising',
      background: '#4f7f12',
      meaning: 'Doing well at the newest events shown: a win rate clearly above average, and clearly better than at the earlier ones',
    },
    {
      name: 'Falling',
      background: '#a63d36',
      meaning: 'Did well at the earlier events shown, but its win rate has clearly dropped at the newest ones',
    },
  ];

  /* RB.overallTags(ds)[legend id] = [{ name, label, tip }], worked out again for every choice of events.
     The limits for Rising and Falling are in RB.FORM (js/stats.js). */
  RB.overallTags = function (ds) {
    if (ds.overallTags) return ds.overallTags;
    const byLegend = {};
    const meaning = (name) => RB.OVERALL_TAGS.find((t) => t.name === name).meaning;
    const add = (id, name, why, label) => (byLegend[id] ||= []).push({ name, label, tip: tipText(name, meaning(name), why) });

    RB.totals(ds).rows.forEach((x) => {
      const titles = x.pilotRows.filter((p) => p[P.RANK] === 1 && RB.isRegional(ds.events[p[P.EVENT]].type));
      if (!titles.length) return;
      const lines = titles.map((p) => {
        const event = RB.eventBySlug(ds.events[p[P.EVENT]].slug);
        return `${esc(event.title)}, ${esc(ds.players[p[P.PLAYER]])} (${esc(RB.eventDate(event))})`;
      });
      add(x.id, 'Previous Winner', lines.join('<br>'), titles.length > 1 ? `Previous Winner ×${titles.length}` : '');
    });

    const form = RB.form(ds);
    if (form) {
      const line = (when, period) =>
        `${when}: ${period.games ? `${percent(period.winRate)} win rate vs field (${RB.count(period.games, 'game')})` : 'not played'}`;
      const recentLabel = form.recent.length === 1 ? 'Newest event' : `${form.recent.length} newest events`;
      const beforeLabel = form.before.length === 1 ? 'Event before' : `${form.before.length} events before`;
      ds.legends.forEach(({ id }) => {
        const { recent, before, rising, falling } = form.legends[id];
        if (rising || falling) add(id, rising ? 'Rising' : 'Falling', line(recentLabel, recent) + '<br>' + line(beforeLabel, before));
      });
    }
    return (ds.overallTags = byLegend);
  };
})();
