/* About tab: where this event's data comes from and how the numbers are defined. */
(function () {
  'use strict';
  const RB = window.RB;
  const { $, esc, percent } = RB;

  const html = '<div class="about" id="about-text"></div>';

  function draw(page, ds) {
    const link = (url, text) => `<a href="${esc(url)}" target="_blank" rel="noopener">${text}${RB.icons.external}</a>`;
    const list = (items) => `<ul>${items.map((item) => `<li>${item}</li>`).join('')}</ul>`;
    const section = (title, items) => `<section><h3>${title}</h3>${list(items)}</section>`;
    const event = ds.events[0];
    const provider = event.provider || 'rift.yomis-place.de';

    const eventLines = [`<b>${esc(event.name)}</b>`, esc(event.date), esc(event.location)];
    if (event.source) eventLines.push(link(event.source, `${esc(provider.replace(/^rift\./, ''))} event page`));

    const [first, second] = RB.stageNames(ds);
    const definitions = [
      first === 'Swiss'
        ? `Swiss = rounds 1–${ds.day1Rounds}; ${second} = the single-elimination top cut (no Day 2 Swiss cut at this event).`
        : `Day 1 = rounds 1–${ds.day1Rounds}; Day 2 = later Swiss rounds plus the top cut.`,
    ];
    if (ds.showdown) {
      const { conversion, pooPilots, crowdPilots } = RB.eventTags(ds);
      const proof = !ds.cash.verified
        ? ' (<b>unverified</b> fallback until the payout table is confirmed)'
        : ds.cash.source
          ? ` (organiser payout table: ${link(ds.cash.source, 'source')})`
          : '';
      definitions.push(
        `Cash Prize Cutoff = finished inside the ${esc(RB.prizeCutoff(ds))} of the final standings${proof}. Conversion = pilots inside the cash prize cutoff / pilots on the legend; this replaces Day 2 at Showdowns.`,
        `Showdown tags compare each legend to the event's cash-cutoff baseline (${percent(conversion)}): far above = 1.5× baseline, far below = 0.6× (2.0× / 0.4× under 8 pilots); ` +
          `Poo needs ${pooPilots}+ pilots and Ultra Poo ${crowdPilots}+ pilots with 0 cash finishes.`,
        'Legend Rankings default to Most Played (player count); Win Rate vs Field uses 8+ games vs the field (Min pilots 1).',
      );
    }
    definitions.push(
      'Head-to-head and matchup win % = wins / (wins + losses + draws). Mirror matches count once.',
      '"Vs field" figures exclude mirrors and opponents with no legend recorded (Unknown).',
      "Rankings columns follow the yomis-place Legends table; Win % there = pilots' match wins / (wins + losses), only for legends with 10+ pilots.",
      'Small samples: matchups under the min games are greyed in the matrix and faded in charts.',
    );

    const results =
      provider === 'rift.yomis-place.de'
        ? link('https://rift.yomis-place.de', provider)
        : `${link(event.source, esc(provider))} (round-by-round pairings and standings from the official UVS / playriftbound event data)`;
    const sources = [
      `Match results, standings and legend stats: ${results}`,
      `Decklists: ${link('https://riftdecks.com', 'riftdecks.com')}`,
      'Card art: official Riftbound card images (cmsassets.rgpub.io), embedded as small copies so they work offline.',
    ];

    $('about-text').innerHTML =
      `<h2>About &amp; sources</h2><p class="lead">Generated ${esc(ds.generated)}.</p>` +
      section('Event', [eventLines.filter(Boolean).join('<br>')]) +
      section('Definitions', definitions) +
      section('Sources', sources) +
      section(
        'Build notes',
        ds.about.flatMap((note) => buildNotes(note, event)),
      );
  }

  /* The notes in the data file are long lines, "EVENT name: a · b · c". They are shown as separate points, without the date and
     place that are already at the top. */
  function buildNotes(note, event) {
    const start = `EVENT ${event.name}: `;
    if (!note.startsWith(start)) return [esc(note)];
    let text = note.slice(start.length);
    const known = [event.date, event.location].filter(Boolean).join(' · ') + ' · ';
    if (text.startsWith(known)) text = text.slice(known.length);
    return text
      .split(' · ')
      .map((part) => esc(part).replace(/(https?:\/\/[^\s,)\]]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>'));
  }

  RB.eventTabs.push({ id: 'about', title: 'About', html, draw });
})();
