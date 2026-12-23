/* What the home page, the globe and the event menu say about a finished event: number of pilots, winner, most played legends,
   three featured legends and a one-line summary. All of it follows from the event's data file.

   tools/update.py runs RB.summarise() for every event and stores the results in events.js, so that visitors of the home page do not
   have to load every data file. It is only a shortcut: an entry without these fields works too (RB.completeEntry fills them in as
   soon as the event's data file is loaded, and js/app.js loads the files of such events before it shows the home page). */
(function () {
  'use strict';
  const RB = window.RB;
  const { esc, percent } = RB;
  const P = RB.PILOT;

  RB.completeEntry = function (entry, ds) {
    if (!entry.featured) Object.assign(entry, RB.summarise(ds));
  };

  /* Which tags can be featured, best first. The three places go to: at most two of the first group, one Secret OP, then the rest. */
  const STAPLES = ['Meta Monster', 'Meta Staple'];
  const OTHERS = [
    ...[
      'Meta Punisher',
      'Closer',
      'So Close',
      'Griefer',
      'Secret Sauce',
      'Rising',
      'Pilot Dependant',
      'Unproven',
      'Secret Ugandan Meta???',
    ],
    ...['Overhyped', 'Bait', 'Meta Shitter', 'Grinder', 'Fading', 'Ultra Poo', 'Poo', 'Average Andy', 'Winner'],
  ];
  function featuredLegends(ds) {
    const { byLegend } = RB.eventTags(ds);
    const byPilots = RB.totals(ds)
      .rows.slice()
      .sort((a, b) => b.pilots - a.pilots || a.id - b.id);
    const chosen = [];
    const take = (tag, atMost) => {
      for (const { id } of byPilots) {
        if (chosen.length >= atMost) return;
        if ((byLegend[id] || []).some((t) => t.name === tag) && !chosen.some((c) => c.id === id)) chosen.push({ id, tag });
      }
    };
    STAPLES.forEach((tag) => take(tag, 2));
    take('Secret OP', chosen.length + 1);
    OTHERS.forEach((tag) => take(tag, 3));
    return chosen;
  }

  RB.summarise = function (ds) {
    const { rows } = RB.totals(ds);
    const legend = (id) => ds.legends[id];
    const byPilots = rows.slice().sort((a, b) => b.pilots - a.pilots || a.id - b.id);
    const leader = byPilots[0];
    const winner = ds.pilots.find((p) => p[P.RANK] === 1);
    const winningLegend = winner && legend(winner[P.LEGEND]);
    const best = rows.filter((x) => x.pilots >= 5 && x.fieldGames).sort((a, b) => b.fieldWinRate - a.fieldWinRate)[0];
    const featured = featuredLegends(ds);
    const king = RB.mirrorKings(ds)[0];

    const line = (label, text) => `<b>${label}</b> ${text}`;
    const short = (id) => esc(legend(id).short);
    const ticker = [
      line(
        'Most played',
        byPilots
          .slice(0, 3)
          .map((x) => `${short(x.id)} ${percent(x.share)}`)
          .join(' · '),
      ),
      winningLegend && line('Winner', `${esc(ds.players[winner[P.PLAYER]])} (${esc(winningLegend.short)})`),
      best && line('Best win rate vs the field', `${short(best.id)} ${percent(best.fieldWinRate)} (${best.pilots} pilots)`),
      ...featured.map((f) => line(f.tag, short(f.id))),
      king &&
        line(
          'Mirror King',
          `${esc(ds.players[king.player])}, ${short(king.legend)} ${king.wins}-${king.losses}${king.draws ? '-' + king.draws : ''}`,
        ),
    ];
    const monster = featured.some((f) => f.id === leader.id && f.tag === 'Meta Monster') ? ', a Meta Monster' : '';
    let summary = `${legend(leader.id).short} led the field at ${percent(leader.share)}${monster}`;
    summary += winningLegend ? `; ${ds.players[winner[P.PLAYER]]} won it with ${winningLegend.short}.` : '.';
    if (best && best.id !== leader.id)
      summary += ` ${legend(best.id).short} had the best win rate vs the field (${percent(best.fieldWinRate)} from ${best.pilots} pilots).`;

    return {
      pilots: ds.pilots.length,
      matches: ds.matches.length,
      legends: ds.legends.length,
      winner: winner ? ds.players[winner[P.PLAYER]] : '',
      winnerLegend: winningLegend ? winningLegend.name : '',
      winnerImg: winningLegend ? winningLegend.img : '',
      featured: featured.map(({ id, tag }) => ({ legend: legend(id).name, short: legend(id).short, img: legend(id).img, tag })),
      top: byPilots.slice(0, 4).map((x) => ({ short: legend(x.id).short, img: legend(x.id).img, share: +x.share.toFixed(4) })),
      ticker: ticker.filter(Boolean), // lines of the globe's card, "<b>label</b> text"
      summary,
    };
  };
})();
