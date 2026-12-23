/* The maths. Nothing in this file touches the page: every function takes a dataset (see js/data.js) and returns numbers.
   Results are kept on the dataset, so each one is worked out once.

   "vs field" always means: against other legends, without mirror matches and without opponents whose legend is unknown.
   Win % is wins / (wins + losses + draws). */
(function () {
  'use strict';
  const RB = window.RB;
  const M = RB.MATCH;
  const P = RB.PILOT;

  /* ---------- totals for every legend ----------
     RB.totals(ds).rows[legend id] has:
       pilots, share, popularity (1 = most played)
       wins, losses, draws        the pilots' full records, as in the standings
       winRate                    wins / (wins + losses), only for legends with 10 or more pilots
       fieldWins, fieldLosses, fieldDraws, fieldGames, fieldWinRate
       converted, conversion      pilots who made Day 2 (or the prizes at a Showdown), and their share
       top8, top64, top64Rate, points, avgPoints
       bestPilot, bestRank, secondRank, topScorer, pilotRows (best finish first)
       vsSetAverage               play share compared with the legend's average in the set, in percentage points (from the data file)
     won(a, b), drawn(a, b), games(a, b) give one pairing; a mirror match counts once. */
  RB.totals = function (ds) {
    if (ds.totals) return ds.totals;
    const n = ds.legends.length;
    const wins = new Int32Array(n * n); // wins[a * n + b]: matches legend a won against legend b
    const draws = new Int32Array(n * n); // the same for draws, written down for both sides
    for (const m of ds.matches) {
      const a = m[M.LEGEND_A];
      const b = m[M.LEGEND_B];
      if (a < 0 || b < 0) continue;
      if (m[M.RESULT] === 0) wins[a * n + b]++;
      else if (m[M.RESULT] === 1) wins[b * n + a]++;
      else {
        draws[a * n + b]++;
        draws[b * n + a]++;
      }
    }
    const won = (a, b) => wins[a * n + b];
    const drawn = (a, b) => (a === b ? draws[a * n + a] / 2 : draws[a * n + b]);
    const games = (a, b) => won(a, b) + drawn(a, b) + (a === b ? 0 : won(b, a));

    const rows = ds.legends.map((legend) => ({
      id: legend.id,
      pilotRows: [],
      pilots: 0,
      points: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      converted: 0,
      top8: 0,
      top64: 0,
    }));
    let pilots = 0;
    for (const p of ds.pilots) {
      const x = rows[p[P.LEGEND]];
      if (!x) continue;
      pilots++;
      x.pilotRows.push(p);
      x.pilots++;
      x.points += p[P.POINTS];
      x.wins += p[P.WINS];
      x.losses += p[P.LOSSES];
      x.draws += p[P.DRAWS];
      x.converted += p[P.CONVERTED];
      x.top8 += p[P.TOP8];
      x.top64 += p[P.TOP64];
    }

    const rankOf = (p) => p[P.RANK] || 1e9; // 0 means no final place is known
    rows.forEach((x) => {
      x.fieldWins = x.fieldLosses = x.fieldDraws = 0;
      for (let other = 0; other < n; other++) {
        if (other === x.id) continue;
        x.fieldWins += won(x.id, other);
        x.fieldLosses += won(other, x.id);
        x.fieldDraws += drawn(x.id, other);
      }
      x.fieldGames = x.fieldWins + x.fieldLosses + x.fieldDraws;
      x.fieldWinRate = x.fieldGames ? x.fieldWins / x.fieldGames : null;
      x.share = pilots ? x.pilots / pilots : null;
      x.avgPoints = x.pilots ? x.points / x.pilots : null;
      x.conversion = x.pilots ? x.converted / x.pilots : null;
      x.top64Rate = x.pilots ? x.top64 / x.pilots : null;
      x.winRate = x.pilots >= 10 && x.wins + x.losses > 0 ? x.wins / (x.wins + x.losses) : null;

      x.pilotRows.sort((a, b) => rankOf(a) - rankOf(b) || b[P.POINTS] - a[P.POINTS]);
      const placed = x.pilotRows.filter((p) => p[P.RANK] > 0);
      x.bestPilot = placed[0] || null;
      x.bestRank = x.bestPilot ? x.bestPilot[P.RANK] : 0;
      x.secondRank = (placed.find((p) => p[P.RANK] > x.bestRank) || [])[P.RANK] || 0;
      x.topScorer = x.pilotRows.slice().sort((a, b) => b[P.POINTS] - a[P.POINTS] || rankOf(a) - rankOf(b))[0] || null;
      x.vsSetAverage = (ds.setAverages[x.id] || [])[2] ?? null;
    });
    rows
      .slice()
      .sort((a, b) => b.pilots - a.pilots || a.id - b.id)
      .forEach((x, i) => (x.popularity = i + 1));

    return (ds.totals = { rows, pilots, won, drawn, games });
  };

  /* one legend against everyone it met: [{ id, games, wins, losses, draws, winRate }] */
  RB.opponents = function (ds, id) {
    const { won, drawn, games } = RB.totals(ds);
    return ds.legends
      .filter((other) => other.id !== id && games(id, other.id) > 0)
      .map((other) => ({
        id: other.id,
        games: games(id, other.id),
        wins: won(id, other.id),
        losses: won(other.id, id),
        draws: drawn(id, other.id),
        winRate: won(id, other.id) / games(id, other.id),
      }));
  };
  RB.byBestWinRate = (a, b) => b.winRate - a.winRate || b.games - a.games;
  RB.byWorstWinRate = (a, b) => a.winRate - b.winRate || b.games - a.games;

  /* two legends against each other, in total and split into Day 1 and Day 2 (at a Showdown without a Day 2: Swiss and top cut) */
  RB.headToHead = function (ds, a, b) {
    const empty = () => ({ games: 0, wins: 0, losses: 0, draws: 0 }); // seen from legend a
    const result = { total: empty(), day1: empty(), day2: empty() };
    for (const m of ds.matches) {
      const straight = m[M.LEGEND_A] === a && m[M.LEGEND_B] === b;
      if (!straight && !(m[M.LEGEND_A] === b && m[M.LEGEND_B] === a)) continue;
      for (const part of [result.total, m[M.DAY] === 1 ? result.day1 : result.day2]) {
        part.games++;
        if (m[M.RESULT] === 2) part.draws++;
        else if (a === b) {
          part.wins++; // a mirror match is always one win and one loss
          part.losses++;
        } else if ((m[M.RESULT] === 0) === straight) part.wins++;
        else part.losses++;
      }
    }
    return result;
  };

  /* Mirror Kings: per legend, the pilot with the best record in mirror matches (3 or more), best king first */
  RB.mirrorKings = function (ds) {
    const pilotRow = {}; // player -> pilot row
    ds.pilots.forEach((p) => (pilotRow[p[P.PLAYER]] = p));
    /* result as one player saw it: 0 = won, 1 = lost, 2 = drew */
    const seenBy = (m, player) => (m[M.RESULT] === 2 ? 2 : m[M.PLAYER_A] === player ? m[M.RESULT] : 1 - m[M.RESULT]);
    const add = (record, seen) => record[['wins', 'losses', 'draws'][seen]]++;

    const mirror = {}; // player -> record in mirror matches
    for (const m of ds.matches) {
      if (m[M.LEGEND_A] < 0 || m[M.LEGEND_A] !== m[M.LEGEND_B]) continue;
      for (const player of [m[M.PLAYER_A], m[M.PLAYER_B]]) {
        mirror[player] ||= { player, legend: m[M.LEGEND_A], wins: 0, losses: 0, draws: 0 };
        add(mirror[player], seenBy(m, player));
      }
    }

    /* more mirror wins per match, then more mirror wins, then the better event record, then more wins at the event */
    const better = (a, b) =>
      b.winRate - a.winRate || b.wins - a.wins || b.eventWinRate - a.eventWinRate || b.pilot[P.WINS] - a.pilot[P.WINS];
    const kings = {};
    Object.values(mirror).forEach((k) => {
      k.games = k.wins + k.losses + k.draws;
      k.pilot = pilotRow[k.player];
      if (k.games < 3 || !k.pilot) return;
      const played = k.pilot[P.WINS] + k.pilot[P.LOSSES] + k.pilot[P.DRAWS];
      k.winRate = k.wins / k.games;
      k.eventWinRate = played ? k.pilot[P.WINS] / played : 0;
      if (!kings[k.legend] || better(k, kings[k.legend]) < 0) kings[k.legend] = k;
    });

    return Object.values(kings)
      .sort(better)
      .map((king) => {
        const faced = {}; // legend -> the king's record against it
        for (const m of ds.matches) {
          if (m[M.PLAYER_A] !== king.player && m[M.PLAYER_B] !== king.player) continue;
          const legend = m[M.PLAYER_A] === king.player ? m[M.LEGEND_B] : m[M.LEGEND_A];
          faced[legend] ||= { legend, wins: 0, losses: 0, draws: 0 };
          add(faced[legend], seenBy(m, king.player));
        }
        const total = (r) => r.wins + r.losses + r.draws;
        king.faced = Object.values(faced).sort((a, b) => total(b) - total(a) || b.wins - a.wins || a.legend - b.legend);
        return king;
      });
  };

  /* ---------- event by event, for All Legend Rankings ----------
     RB.perEvent(ds)[event number] = { event, pilots, conversion, averageWinRate, legends: { legend id: row } }
     A row has pilots, share, converted, top8, wins, losses, draws, games, winRate (all vs field) and best (pilot row or null). */
  RB.perEvent = function (ds) {
    if (ds.perEvent) return ds.perEvent;
    const tables = ds.events.map((event) => ({ event, pilots: 0, converted: 0, wins: 0, games: 0, legends: {} }));
    const rowOf = (table, legend) =>
      (table.legends[legend] ||= { pilots: 0, converted: 0, top8: 0, wins: 0, losses: 0, draws: 0, games: 0, best: null });

    for (const p of ds.pilots) {
      if (p[P.LEGEND] < 0) continue;
      const table = tables[p[P.EVENT]];
      const row = rowOf(table, p[P.LEGEND]);
      table.pilots++;
      table.converted += p[P.CONVERTED];
      row.pilots++;
      row.converted += p[P.CONVERTED];
      row.top8 += p[P.TOP8];
      if (p[P.RANK] > 0 && (!row.best || p[P.RANK] < row.best[P.RANK])) row.best = p;
    }
    for (const m of ds.matches) {
      const [a, b] = [m[M.LEGEND_A], m[M.LEGEND_B]];
      if (a < 0 || b < 0 || a === b) continue;
      const table = tables[m[M.EVENT]];
      const [rowA, rowB] = [rowOf(table, a), rowOf(table, b)];
      if (m[M.RESULT] === 2) {
        rowA.draws++;
        rowB.draws++;
      } else {
        const [winner, loser] = m[M.RESULT] === 0 ? [rowA, rowB] : [rowB, rowA];
        winner.wins++;
        loser.losses++;
        table.wins++;
      }
      rowA.games++;
      rowB.games++;
      table.games += 2; // one game for each side
    }
    tables.forEach((table) => {
      table.conversion = table.pilots ? table.converted / table.pilots : 0;
      table.averageWinRate = table.games ? table.wins / table.games : 0; // a little under 50%, because of draws
      Object.values(table.legends).forEach((row) => {
        row.share = table.pilots ? row.pilots / table.pilots : 0;
        row.winRate = row.games ? row.wins / row.games : null;
      });
    });
    return (ds.perEvent = tables);
  };

  /* ---------- form: is a legend doing better or worse than it used to? ----------
     The chosen events are put in date order and cut in two: the newest third is "recent", the rest is "before". Events on the same
     day stay together. Form is how far a legend's win % vs field is above (+) or below (-) the average at the same events, in
     percentage points. Change these numbers to make Rising and Falling stricter or looser: */
  RB.FORM = {
    recentPart: 1 / 3, // how much of the chosen events counts as recent
    steadyGames: 100, // average games mixed into every form figure, so a lucky run over a few games does not count as form
    margin: 2, // points above average that count as "doing well", and the size of change that is needed
    minGames: 40, // games a legend needs in the period that is judged
    minShare: 0.005, // Rising also needs this share of the recent players
  };

  /* RB.form(ds) = { recent: [event numbers], before: [event numbers], since: date, legends: { id: { recent, before, rising, falling } } }
     or null when the chosen events cannot be split into earlier and later (one event, or all on one day) */
  RB.form = function (ds) {
    if (ds.form !== undefined) return ds.form;
    const tables = RB.perEvent(ds); // oldest first
    const firstRecent = tables[Math.max(0, tables.length - Math.ceil(tables.length * RB.FORM.recentPart))];
    const since = firstRecent.event.dateSort;
    const recent = tables.filter((t) => t.event.dateSort >= since);
    const before = tables.filter((t) => t.event.dateSort < since);
    if (!before.length) return (ds.form = null);

    const period = (list, id) => {
      const sum = { pilots: 0, games: 0, wins: 0, expected: 0, field: 0 };
      list.forEach((table) => {
        const row = table.legends[id];
        sum.field += table.pilots;
        if (!row) return;
        sum.pilots += row.pilots;
        sum.games += row.games;
        sum.wins += row.wins;
        sum.expected += row.games * table.averageWinRate; // wins an average legend would have had
      });
      return {
        pilots: sum.pilots,
        games: sum.games,
        share: sum.field ? sum.pilots / sum.field : 0,
        winRate: sum.games ? sum.wins / sum.games : null,
        form: (100 * (sum.wins - sum.expected)) / (sum.games + RB.FORM.steadyGames),
      };
    };
    const { margin, minGames, minShare } = RB.FORM;
    const legends = {};
    ds.legends.forEach(({ id }) => {
      const now = period(recent, id);
      const then = period(before, id);
      legends[id] = {
        recent: now,
        before: then,
        rising: now.games >= minGames && now.share >= minShare && now.form >= margin && now.form - then.form >= margin,
        falling: then.games >= minGames && then.form >= margin && now.form < margin && then.form - now.form >= margin,
      };
    });
    return (ds.form = { recent, before, since, legends });
  };
})();
