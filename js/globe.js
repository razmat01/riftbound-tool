/* The globe on the home page. You should not have to change this file to add events: finished events come from events.js and
   announced ones from upcoming.js, both placed by their lat and lon.

   RB.startGlobe(signal)   called by js/home.js; signal ends everything when the visitor leaves the page
   RB.showOnGlobe(id)      turns the globe to an event (slug) or an announced event (name) and opens its card
   RB.globe                the running globe, or null */
(function () {
  'use strict';
  const RB = window.RB;
  const { $, esc } = RB;
  const RAD = Math.PI / 180;

  RB.globe = null;
  let wanted = null; // asked for before the globe was ready

  RB.showOnGlobe = function (id) {
    if (RB.globe) RB.globe.turnTo(id);
    else wanted = id;
  };
  RB.startGlobe = function (signal) {
    wanted = null;
    const start = () => {
      if (signal.aborted) return;
      RB.globe = createGlobe(signal);
      signal.addEventListener('abort', () => (RB.globe = null));
      if (wanted) RB.globe.turnTo(wanted);
    };
    if (window.RB_WORLD) start();
    else {
      const script = document.createElement('script'); // the land outlines, about 20 KB
      script.src = 'assets/world-110m.js';
      script.onload = start;
      script.onerror = () => ($('globe-hint').textContent = 'Globe data missing (assets/world-110m.js)');
      document.head.append(script);
    }
  };

  function createGlobe(signal) {
    const canvas = $('globe');
    const box = $('globe-box');
    const card = $('globe-card');
    const ctx = canvas.getContext('2d');
    const still = RB.reducedMotion();
    const on = (target, type, handler, options) => target.addEventListener(type, handler, { signal, ...options });

    /* ================= size and view ================= */

    let width, height, radius, centreX, centreY, pixels, canvasBox;
    let docked; // narrow screens: the card sits under the globe instead of beside the dot (css/home.css has the matching rules)
    let lowestTilt;
    const newest = RB.events[0] || {};
    const view = { lon: (newest.lon ?? -100) + 25, tilt: 18, spin: 0, tilting: 0, direction: -1 }; // degrees, degrees per ms
    const IDLE_SPIN = still ? 0 : 0.0024;

    function resize() {
      ({ width, height } = box.getBoundingClientRect());
      docked = innerWidth <= 960;
      lowestTilt = docked ? -66 : -35;
      pixels = Math.min(devicePixelRatio || 1, 2);
      radius = Math.min(height * 0.485, width * 0.47);
      centreX = width / 2;
      centreY = height / 2;
      canvas.width = Math.round(width * pixels);
      canvas.height = Math.round(height * pixels);
      canvasBox = canvas.getBoundingClientRect();
      lastDrawn = 0;
      dots.forEach((d) => (d.labelWidth = 0));
    }

    /* rotation for the current view: x to the right, y up, z towards the viewer */
    let turn = [];
    function updateRotation() {
      const [sinLon, cosLon] = [Math.sin(view.lon * RAD), Math.cos(view.lon * RAD)];
      const [sinTilt, cosTilt] = [Math.sin(view.tilt * RAD), Math.cos(view.tilt * RAD)];
      turn = [cosLon, 0, -sinLon, -sinTilt * sinLon, cosTilt, -sinTilt * cosLon, cosTilt * sinLon, sinTilt, cosTilt * cosLon];
    }
    const onSphere = (lon, lat) => [
      Math.cos(lat * RAD) * Math.sin(lon * RAD),
      Math.sin(lat * RAD),
      Math.cos(lat * RAD) * Math.cos(lon * RAD),
    ];
    /* a point on the sphere as a point on the screen; z > 0 is the side facing the viewer */
    function project([x, y, z]) {
      return {
        x: centreX + radius * (turn[0] * x + turn[2] * z),
        y: centreY - radius * (turn[3] * x + turn[4] * y + turn[5] * z),
        z: turn[6] * x + turn[7] * y + turn[8] * z,
      };
    }

    /* ================= the dots ================= */

    /* finished events are discs whose area follows the number of pilots; announced events are small rings */
    const city = (e) => String(e.city || '').split(',')[0];
    const mostPilots = Math.max(1, ...RB.events.map((e) => e.pilots || 0));
    const located = (list) => list.filter((e) => e.lat != null && e.lon != null);
    const dots = [
      ...located(RB.upcoming).map((e) => ({ id: e.name, finished: false, event: e, size: 3.6 })),
      ...located(RB.events)
        .map((e) => ({ id: e.slug, finished: true, event: e, size: 3.4 + 8 * Math.sqrt((e.pilots || 0) / mostPilots) }))
        .sort((a, b) => b.size - a.size),
    ].map((d) => ({
      ...d,
      label: city(d.event),
      point: onSphere(d.event.lon, d.event.lat),
      current: d.finished && RB.inCurrentMeta(d.event),
      labelShown: -1, // 0 to 1, fades; -1 = never drawn yet
      labelSide: 0,
      labelHidden: -1e9,
    }));
    /* names of big events go first when there is no room for all of them */
    const byImportance = dots
      .slice()
      .sort((a, b) => b.finished - a.finished || (a.finished ? b.size - a.size : a.event.dateSort < b.event.dateSort ? -1 : 1));
    let hits = []; // dots on the visible side, with their place on the screen

    /* "Current meta only" fades the other dots */
    let metaOnly = false;
    let fade = 0; // 0 to 1, follows metaOnly smoothly
    on($('globe-meta'), 'click', () => {
      metaOnly = !metaOnly;
      $('globe-meta').setAttribute('aria-pressed', metaOnly);
      $('globe-meta').classList.toggle('on', metaOnly);
      wake();
    });

    /* ================= colours ================= */

    let colour;
    function recolour() {
      const set = RB.setByName(newest.set);
      colour = RB.isLight()
        ? { sea: '#e9ecf0', land: '#c2c8d1', grid: 'rgba(255,255,255,.85)', dot: '#17181b', ring: '#5c6068', meta: set?.light || '#17181b' }
        : {
            sea: '#25272c',
            land: '#474b55',
            grid: 'rgba(255,255,255,.055)',
            dot: '#f4f3f0',
            ring: '#a8aab1',
            meta: set?.color || '#f4f3f0',
          };
      wake();
    }

    /* ================= land and grid lines ================= */

    /* Every outline is turned into points on the sphere once. Drawing a frame is then one rotation per point. */
    const outlines = [];
    let pointCount = 0;
    for (const ring of window.RB_WORLD || []) {
      let n = ring.length / 2;
      if (ring[0] === ring[2 * n - 2] && ring[1] === ring[2 * n - 1]) n--; // the last point repeats the first
      if (n < 3) continue;
      const points = new Float32Array(n * 3);
      const flat = []; // [lon, lat] with longitudes that run on past 180, to find out which way round the ring goes
      let lon = ring[0];
      let around = 0;
      let latSum = 0;
      for (let k = 0; k < n; k++) {
        points.set(onSphere(ring[2 * k], ring[2 * k + 1]), 3 * k);
        flat.push([lon, ring[2 * k + 1]]);
        latSum += ring[2 * k + 1];
        const next = (k + 1) % n;
        const step = ((ring[2 * next] - ring[2 * k] + 540) % 360) - 180;
        lon += step;
        around += step;
      }
      if (Math.abs(around) > 180) {
        const pole = latSum < 0 ? -90 : 90; // Antarctica goes right round, so it is closed through the pole
        flat.push([lon, pole], [ring[0], pole]);
      }
      let area = 0;
      flat.forEach(([x, y], i) => {
        const [x2, y2] = flat[(i + 1) % flat.length];
        area += x * y2 - x2 * y;
      });
      outlines.push({ points, count: n, first: pointCount, anticlockwise: area >= 0 });
      pointCount += n;
    }
    const turned = new Float32Array(pointCount * 3);
    function turnOutlines() {
      for (const { points, first } of outlines)
        for (let k = 0; k < points.length; k += 3) {
          const [x, y, z] = [points[k], points[k + 1], points[k + 2]];
          const at = first * 3 + k;
          turned[at] = turn[0] * x + turn[2] * z;
          turned[at + 1] = turn[3] * x + turn[4] * y + turn[5] * z;
          turned[at + 2] = turn[6] * x + turn[7] * y + turn[8] * z;
        }
    }

    /* Land that runs over the edge of the globe is cut exactly at the edge, and the cut is closed along the edge. */
    function traceLand() {
      const X = (at) => centreX + radius * turned[at];
      const Y = (at) => centreY - radius * turned[at + 1];
      ctx.beginPath();
      for (const { count, first, anticlockwise } of outlines) {
        const at = (k) => 3 * (first + (k % count));
        const seen = (k) => turned[at(k) + 2] > 0;
        let hidden = -1;
        let visible = 0;
        for (let k = 0; k < count; k++) {
          if (seen(k)) visible++;
          else if (hidden < 0) hidden = k;
        }
        if (!visible) continue;
        if (visible === count) {
          ctx.moveTo(X(at(0)), Y(at(0)));
          for (let k = 1; k < count; k++) ctx.lineTo(X(at(k)), Y(at(k)));
          ctx.closePath();
          continue;
        }
        /* walk round once, starting on the far side, and collect the visible stretches */
        const stretches = [];
        let stretch = null;
        for (let j = 0; j < count; j++) {
          const [a, b] = [at(hidden + j), at(hidden + j + 1)];
          const [fromSeen, toSeen] = [turned[a + 2] > 0, turned[b + 2] > 0];
          if (fromSeen !== toSeen) {
            const t = turned[a + 2] / (turned[a + 2] - turned[b + 2]);
            let x = turned[a] + t * (turned[b] - turned[a]);
            let y = turned[a + 1] + t * (turned[b + 1] - turned[a + 1]);
            const length = Math.hypot(x, y) || 1;
            [x, y] = [x / length, y / length];
            const edge = [centreX + radius * x, centreY - radius * y];
            const angle = Math.atan2(-y, x);
            if (toSeen) stretches.push((stretch = { enter: angle, leave: 0, path: [edge], used: false }));
            else {
              stretch.path.push(edge);
              stretch.leave = angle;
              stretch = null;
            }
          }
          if (toSeen) stretch.path.push([X(b), Y(b)]);
        }
        /* join each stretch to the next one along the edge */
        const FULL = 2 * Math.PI;
        for (const start of stretches) {
          if (start.used) continue;
          let s = start;
          ctx.moveTo(...s.path[0]);
          for (let guard = 0; guard <= stretches.length; guard++) {
            s.used = true;
            s.path.slice(1).forEach((p) => ctx.lineTo(...p));
            const distance = (other) => (((anticlockwise ? s.leave - other.enter : other.enter - s.leave) % FULL) + FULL) % FULL;
            const next = stretches.reduce((best, other) => (distance(other) < distance(best) ? other : best));
            ctx.arc(centreX, centreY, radius, s.leave, next.enter, anticlockwise);
            if (next === start || next.used) break;
            s = next;
          }
          ctx.closePath();
        }
      }
    }

    const grid = [];
    for (let lon = -180; lon < 180; lon += 30) grid.push(Array.from({ length: 41 }, (_, i) => onSphere(lon, -80 + i * 4)));
    for (let lat = -60; lat <= 60; lat += 30) grid.push(Array.from({ length: 91 }, (_, i) => onSphere(-180 + i * 4, lat)));
    function drawGrid() {
      ctx.beginPath();
      for (const lineOfPoints of grid) {
        let drawing = false;
        for (const point of lineOfPoints) {
          const p = project(point);
          if (p.z > 0) drawing ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
          drawing = p.z > 0;
        }
      }
      ctx.strokeStyle = colour.grid;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    /* ================= animation ================= */

    let frameId = 0;
    let lastFrame = 0;
    let lastDrawn = 0;
    let visible = true;
    let scrolling = false;
    let scrollTimer = 0;
    let hovering = false;
    let drag = null;

    function wake() {
      if (frameId || signal.aborted) return;
      lastFrame = performance.now();
      frameId = requestAnimationFrame(frame);
    }
    signal.addEventListener('abort', () => cancelAnimationFrame(frameId));
    const watch = (observer) => {
      observer.observe(box);
      signal.addEventListener('abort', () => observer.disconnect());
    };
    watch(
      new ResizeObserver(() => {
        resize();
        wake();
      }),
    );
    watch(
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) wake();
      }),
    );
    on(document, 'visibilitychange', () => document.hidden || wake());
    /* the globe rests while the page scrolls, and goes on shortly after */
    on(
      window,
      'scroll',
      () => {
        canvasBox = canvas.getBoundingClientRect();
        scrolling = true;
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(() => {
          scrolling = false;
          wake();
        }, 120);
      },
      { passive: true },
    );

    function frame(now) {
      frameId = 0;
      if (signal.aborted || (scrolling && !drag)) return;
      const passed = Math.min(50, now - lastFrame);
      lastFrame = now;
      if (focus?.pulsing && focus.until != null && now > focus.until) focus.pulsing = false;
      const holding = focus && (focus.moving || now < focus.hold);

      if (focus?.moving && !drag) moveToFocus(now);
      else if (!drag) {
        /* ease towards the idle spin (or a standstill) after a drag or a flick */
        const target = hovering || cardOpen || holding ? 0 : IDLE_SPIN * view.direction;
        view.spin += (target - view.spin) * (1 - Math.exp(-passed / (Math.abs(view.spin) > 0.05 ? 1500 : 700)));
        view.lon += view.spin * passed;
        view.tilt += view.tilting * passed;
        view.tilting *= Math.exp(-passed / 260);
        if (Math.abs(view.spin) < 0.02 && !cardOpen && !holding) view.tilt += (16 - view.tilt) * (1 - Math.exp(-passed / 5000));
        view.tilt = Math.max(lowestTilt, Math.min(35, view.tilt));
      }
      view.lon = halfTurn(view.lon);
      const fadeTo = metaOnly ? 1 : 0;
      fade += (fadeTo - fade) * (1 - Math.exp(-passed / 140));
      if (Math.abs(fadeTo - fade) < 0.003) fade = fadeTo;

      /* calm spinning is drawn about 30 times a second, everything else as often as the screen allows */
      const calm =
        !drag &&
        Math.abs(view.spin) <= IDLE_SPIN * 1.5 &&
        Math.abs(view.tilting) < 0.005 &&
        fade === fadeTo &&
        !focus?.moving &&
        !focus?.pulsing;
      if (!calm || now - lastDrawn >= 32) draw(now);
      if (visible && !document.hidden && !(scrolling && !drag)) frameId = requestAnimationFrame(frame);
    }
    const halfTurn = (degrees) => ((((degrees + 180) % 360) + 360) % 360) - 180; // -180 to 180

    /* ---------- turning to one event: move, pulse, open its card ---------- */
    let focus = null;
    const PULSE = 3000;

    function turnTo(id) {
      const dot = dots.find((d) => d.id === id);
      if (!dot) return;
      const area = box.getBoundingClientRect();
      const shown = (Math.min(area.bottom, innerHeight) - Math.max(area.top, 0)) / area.height;
      const scrollFirst = shown < 0.85;
      if (scrollFirst) box.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
      const { lat, lon } = dot.event;
      /* where the globe is too small for the dot and its card side by side, the dot stops left of the middle to leave room */
      const missing = 314 - width / 2;
      const aside = docked || missing <= 0 ? 0 : Math.asin(Math.min(0.62, missing / (radius * Math.cos(lat * RAD)))) / RAD;
      clearTimeout(focus?.closing);
      focus = {
        dot,
        born: performance.now(),
        started: null,
        scrollFirst,
        moving: true,
        pulsing: true,
        until: null,
        hold: Infinity,
        lon: halfTurn(lon + aside),
        tilt: Math.max(lowestTilt, Math.min(35, docked ? lat - 30 : lat)), // docked: the dot stops above the card
      };
      closeCard();
      view.spin = view.tilting = 0;
      wake();
      if (scrollFirst) setTimeout(wake, 260);
    }
    function moveToFocus(now) {
      const f = focus;
      if (f.started == null) {
        if (f.scrollFirst && now - f.born < 250) return;
        f.started = now;
        f.from = { lon: view.lon, tilt: view.tilt };
        f.by = { lon: halfTurn(f.lon - view.lon), tilt: f.tilt - view.tilt };
        const distance = Math.max(Math.abs(f.by.lon) / 180, Math.abs(f.by.tilt) / 70);
        f.duration = still ? 0 : 650 + 950 * Math.min(1, distance * 1.5);
      }
      const done = f.duration ? Math.min(1, (now - f.started) / f.duration) : 1;
      const eased = done < 0.5 ? 4 * done ** 3 : 1 - (-2 * done + 2) ** 3 / 2;
      view.lon = f.from.lon + f.by.lon * eased;
      view.tilt = f.from.tilt + f.by.tilt * eased;
      view.spin = view.tilting = 0;
      if (done < 1) return;
      f.moving = false;
      f.until = now + PULSE;
      f.hold = f.until + 400;
      updateRotation();
      const at = project(f.dot.point);
      openCard([{ dot: f.dot, x: at.x, y: at.y }]);
      f.closing = setTimeout(() => {
        if (focus === f && cardFor?.[0] === f.dot && !card.matches(':hover')) closeCard();
      }, PULSE + 1800);
    }

    /* ================= drawing ================= */

    function circle(x, y, r) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
    }

    function draw(now) {
      const passed = lastDrawn ? Math.min(80, now - lastDrawn) : 0;
      lastDrawn = now;
      updateRotation();
      turnOutlines();
      ctx.setTransform(pixels, 0, 0, pixels, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      circle(centreX, centreY, radius);
      ctx.fillStyle = colour.sea;
      ctx.fill();
      ctx.clip();
      drawGrid();
      traceLand();
      ctx.fillStyle = colour.land;
      ctx.fill();
      ctx.restore();

      hits = [];
      for (const d of dots) {
        const { x, y, z } = project(d.point);
        d.hit = null;
        if (z <= 0.03) {
          if (d.labelShown > 0) d.labelShown = 0;
          continue;
        }
        const nearEdge = Math.min(1, (z - 0.03) * 6); // dots fade in and out at the edge
        const r = d.size * (width < 460 ? 0.85 : 1);
        d.hit = { dot: d, x, y, r, reach: Math.max(14, r + 7), nearEdge, alpha: nearEdge * (1 - (d.current ? 0 : 0.82 * fade)) };
        hits.push(d.hit);
        ctx.globalAlpha = d.hit.alpha;
        circle(x, y, r);
        ctx.fillStyle = !d.finished ? colour.sea : d.current && fade > 0.5 ? colour.meta : colour.dot;
        ctx.fill();
        ctx.lineWidth = d.finished ? 1.5 : 1.8;
        ctx.strokeStyle = d.finished ? colour.sea : colour.ring;
        ctx.stroke();
        ctx.strokeStyle = colour.dot;
        if (cardFor?.includes(d)) {
          circle(x, y, r + 4);
          ctx.lineWidth = 1.8;
          ctx.stroke();
        }
        if (focus?.pulsing && d === focus.dot) {
          const ending = focus.until == null ? 1 : Math.max(0, Math.min(1, (focus.until - now) / 500));
          const phase = still ? 0.2 : ((now - focus.born) / 1100) % 1;
          ctx.globalAlpha = nearEdge * ending * (1 - phase);
          circle(x, y, r + 4 + phase * 24);
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      drawLabels(now, passed);
    }

    /* City names beside the dots. Each keeps its side while there is room, and fades out rather than jumps when there is not. */
    const FONT = (weight) => `${weight} 13px "Barlow SC", "Arial Narrow", sans-serif`;
    function drawLabels(now, passed) {
      const taken = []; // [left, top, right, bottom] of the names already placed
      const ease = passed ? 1 - Math.exp(-passed / 110) : 1;
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = colour.sea;
      const area = ({ x, y, r }, side, w) =>
        [
          [x + r + 5, y - 8, x + r + 5 + w, y + 8], // right
          [x - r - 5 - w, y - 8, x - r - 5, y + 8], // left
          [x - w / 2, y + r + 3, x + w / 2, y + r + 19], // below
          [x - w / 2, y - r - 19, x + w / 2, y - r - 3], // above
        ][side];
      const free = ([left, top, right, bottom], own) =>
        left >= 2 &&
        right <= width - 2 &&
        !taken.some((t) => left < t[2] && right > t[0] && top < t[3] && bottom > t[1]) &&
        !hits.some(
          (h) => h.dot !== own && h.nearEdge >= 0.2 && h.x + h.r > left && h.x - h.r < right && h.y + h.r > top && h.y - h.r < bottom,
        );

      for (const d of byImportance) {
        const { hit } = d;
        if (!hit || !d.label) continue;
        ctx.font = FONT(d.finished ? 600 : 500);
        d.labelWidth ||= ctx.measureText(d.label).width;
        const side = hit.alpha > 0.5 ? [d.labelSide, 0, 1, 2, 3].find((s) => free(area(hit, s, d.labelWidth), d)) : undefined;
        /* change sides only while the name is invisible, and wait a moment before it comes back */
        const show = side != null && !(side !== d.labelSide && d.labelShown > 0.05) && !(d.labelShown === 0 && now - d.labelHidden < 350);
        if (show) {
          d.labelSide = side;
          taken.push(area(hit, side, d.labelWidth));
        }
        if (d.labelShown < 0) d.labelShown = show ? 1 : 0;
        else {
          d.labelShown += ((show ? 1 : 0) - d.labelShown) * ease;
          if (!show && d.labelShown > 0 && d.labelShown < 0.03) {
            d.labelShown = 0;
            d.labelHidden = now;
          }
        }
        if (d.labelShown <= 0.03) continue;
        const [left, top, , bottom] = area(hit, d.labelSide, d.labelWidth);
        ctx.globalAlpha = d.labelShown * hit.alpha;
        ctx.strokeText(d.label, left, (top + bottom) / 2 + 0.5);
        ctx.fillStyle = !d.finished ? colour.ring : d.current && fade > 0.5 ? colour.meta : colour.dot;
        ctx.fillText(d.label, left, (top + bottom) / 2 + 0.5);
      }
      ctx.globalAlpha = 1;
    }

    /* ================= the card of an event ================= */

    let cardOpen = false;
    let cardFor = null; // dots the card is about
    let cardHits = []; // the same with their places; several when events share a spot
    let cardAt = [0, 0];
    let openedByTouch = 0;

    function openCard(list, touch) {
      openedByTouch = touch ? performance.now() : 0;
      cardHits = list;
      cardAt = [list[0].x, list[0].y];
      fillCard(list.length === 1 ? list[0].dot : null);
      card.classList.add('open');
      cardOpen = true;
    }
    function closeCard() {
      card.classList.remove('open');
      cardOpen = false;
      cardFor = null;
      hovered = '';
    }
    /* dot = null shows the list of events at this spot */
    function fillCard(dot) {
      cardFor = dot ? [dot] : cardHits.map((h) => h.dot);
      const back =
        dot && cardHits.length > 1 ? `<button type="button" class="back" data-back>Back to ${cardHits.length} events here</button>` : '';
      card.innerHTML = dot ? back + (dot.finished ? finishedHTML(dot.event) : upcomingHTML(dot.event)) : listHTML();
      placeCard();
    }
    function placeCard() {
      if (docked) {
        card.style.left = card.style.top = '';
        return;
      }
      const [x, y] = cardAt;
      const area = box.getBoundingClientRect();
      const [w, h] = [card.offsetWidth, card.offsetHeight];
      let left = x + 20 + w > width + 20 ? x - 20 - w : x + 20;
      if (left < 8 - area.left) left = Math.max(0, Math.min(width - w, x + 20));
      let top = Math.max(0, Math.min(height - h, y - h / 2));
      top = Math.max(66 - area.top, Math.min(innerHeight - 8 - h - area.top, top)); // the whole card stays in the window
      card.style.left = left + 'px';
      card.style.top = top + 'px';
    }

    const listHTML = () =>
      `<p class="globe-card-title">${cardHits.length} events here</p><div class="globe-card-list">` +
      cardHits
        .map(({ dot: { finished, event: e } }, i) => {
          const type = finished ? e.eventType : e.type;
          return (
            `<button type="button" data-pick="${i}"><small>${finished ? 'Completed' : 'Upcoming'}, ${esc(type)}</small>` +
            `<b>${esc(finished ? e.title : e.name)}</b><span>${esc(RB.eventDate(e))}, ${esc(e.city)}</span></button>`
          );
        })
        .join('') +
      '</div>';

    function upcomingHTML(e) {
      const set = e.set ? RB.setByName(e.set) : null;
      return (
        `<p class="globe-card-chips">${RB.chip(e.type || 'Event', { cls: 'plain' })}${RB.setMark(set, 'small')}</p><b class="globe-card-title">${esc(RB.upcomingName(e))}</b>` +
        `<p class="globe-card-where">Upcoming, ${esc(e.date)}<br>${esc(e.city)}${e.venue ? '<br>' + esc(e.venue) : ''}</p>`
      );
    }

    function finishedHTML(e) {
      const set = RB.setByName(e.set);
      const top = (e.top || []).slice(0, 4);
      return (
        `<a class="globe-card-event" href="${RB.address({ page: 'event', slug: e.slug })}" data-go="event" data-event="${esc(e.slug)}" style="${RB.setColours(set)}">` +
        (e.winnerImg ? `<span class="globe-card-art">${RB.portrait(e.winnerImg, 'wide')}</span>` : '') +
        `<p class="globe-card-chips">${RB.eventTypeChip(e)}${RB.setMark(set, 'small')}${RB.banBadge(e)}</p><b class="globe-card-title">${RB.eventTitleHTML(e)}</b>` +
        `<p class="globe-card-where"><span>Completed, ${esc(RB.eventDate(e))}</span> <span>${esc(e.city || e.location)}</span></p>` +
        tickerHTML(e, top.length > 2) +
        (top.length
          ? `<p class="globe-card-heading">Most played</p><ul class="globe-card-top">${top
              .map(
                (t) =>
                  `<li>${RB.portrait(t.img, 'size-40')}<span>${esc(t.short)}</span><span>${t.share == null ? '' : RB.percent(t.share)}</span></li>`,
              )
              .join('')}</ul>`
          : '') +
        '<span class="globe-card-open">Open event</span></a>'
      );
    }
    /* the "ticker" lines of events.js ("<b>Winner</b> Romani (Diana)") as a short list; lines with the same label are joined */
    function tickerHTML(e, hasPictures) {
      const lines = new Map();
      (e.ticker || []).forEach((text) => {
        const [, label, value] = /^\s*<b>(.*?)<\/b>\s*(.*)$/.exec(text) || [null, '', text];
        const tidy = value.replace(/ · /g, ', ').replace(/\b\d+-\d+(-\d+)?\b/g, '<span class="nowrap">$&</span>');
        lines.set(label, lines.has(label) ? lines.get(label) + ', ' + tidy : tidy);
      });
      if (!lines.size) return '';
      return `<dl>${[...lines]
        .map(([label, value]) => {
          const cls = hasPictures && label === 'Most played' ? ' class="also-in-pictures"' : '';
          return `<dt${cls}>${label}</dt><dd${cls}>${value}</dd>`;
        })
        .join('')}</dl>`;
    }

    /* ================= mouse and touch ================= */

    let hovered = '';
    let openTimer = 0;
    let closeTimer = 0;
    const laterClose = () => {
      clearTimeout(closeTimer);
      closeTimer = setTimeout(closeCard, 220);
    };
    /* the dots under a point, finished and newer ones first */
    const dotsAt = (x, y) =>
      hits
        .filter((h) => Math.hypot(h.x - x, h.y - y) <= h.reach)
        .sort((a, b) => b.dot.finished - a.dot.finished || (a.dot.event.dateSort < b.dot.event.dateSort ? 1 : -1));
    const position = (e) => [e.clientX - canvasBox.left, e.clientY - canvasBox.top];

    on(card, 'pointerenter', () => clearTimeout(closeTimer));
    on(card, 'pointerleave', (e) => e.pointerType === 'mouse' && laterClose());
    /* capture: a card that opened under a finger must not be pressed by that same tap */
    on(
      card,
      'click',
      (e) => {
        if (performance.now() - openedByTouch < 400) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        const pick = e.target.closest('[data-pick]');
        if (pick) fillCard(cardHits[pick.dataset.pick].dot);
        else if (e.target.closest('[data-back]')) fillCard(null);
      },
      { capture: true },
    );

    on(canvas, 'pointerenter', () => (canvasBox = canvas.getBoundingClientRect()));
    on(canvas, 'pointerdown', (e) => {
      canvasBox = canvas.getBoundingClientRect();
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (focus?.moving) Object.assign(focus, { moving: false, until: performance.now() + 1200, hold: 0 });
      const [x, y] = position(e);
      drag = {
        x,
        y,
        startX: x,
        startY: y,
        distance: 0,
        time: performance.now(),
        speedX: 0,
        speedY: 0,
        started: false,
        spinBefore: view.spin,
        touch: e.pointerType !== 'mouse',
      };
      view.tilting = 0;
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch (error) {
        /* the pointer is already gone */
      }
      clearTimeout(openTimer);
      wake();
    });
    on(canvas, 'pointermove', (e) => {
      const [x, y] = position(e);
      if (drag) return dragTo(x, y);
      if (e.pointerType !== 'mouse') return;
      const list = dotsAt(x, y);
      hovering = list.length > 0;
      canvas.classList.toggle('on-dot', hovering);
      const key = list.map((h) => h.dot.id).join('|');
      if (key === hovered) return;
      hovered = key;
      clearTimeout(openTimer);
      if (list.length) {
        clearTimeout(closeTimer);
        openTimer = setTimeout(() => openCard(list), 180);
      } else if (cardOpen) laterClose();
    });
    function dragTo(x, y) {
      const now = performance.now();
      const passed = Math.max(1, now - drag.time);
      const [dx, dy] = [x - drag.x, y - drag.y];
      drag.x = x;
      drag.y = y;
      drag.distance += Math.abs(dx) + Math.abs(dy);
      if (drag.distance <= 6) return; // a click that wobbled a little
      canvas.classList.add('dragging');
      if (cardOpen) closeCard();
      const degrees = 90 / (radius * 1.15); // per pixel
      view.lon -= dx * degrees;
      view.tilt = Math.max(lowestTilt, Math.min(35, view.tilt + dy * degrees));
      view.spin = 0;
      /* average speed over the last moments, so letting go flicks the globe on */
      const [speedX, speedY] = [(-dx * degrees) / passed, (dy * degrees) / passed];
      const weight = drag.started ? 1 - Math.exp(-passed / 80) : 0.5;
      drag.speedX += (speedX - drag.speedX) * weight;
      drag.speedY += (speedY - drag.speedY) * weight;
      drag.started = true;
      drag.time = now;
      wake();
    }
    on(canvas, 'pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return;
      hovering = false;
      hovered = '';
      clearTimeout(openTimer);
      canvas.classList.remove('on-dot');
      if (cardOpen) laterClose();
    });
    on(canvas, 'pointerup', () => endDrag(false));
    on(canvas, 'pointercancel', () => endDrag(true));
    function endDrag(cancelled) {
      if (!drag) return;
      const d = drag;
      drag = null;
      canvas.classList.remove('dragging');
      if (!cancelled && d.distance <= 6) return pressed(dotsAt(d.startX, d.startY), d.touch);
      const age = performance.now() - d.time;
      const left = age > 140 ? 0 : Math.exp(-age / 80); // no flick if the finger rested before letting go
      const carried = Math.sign(d.speedX) === Math.sign(d.spinBefore) && Math.abs(d.spinBefore) > IDLE_SPIN * 2 ? d.spinBefore * 0.6 : 0;
      view.spin = Math.max(-3, Math.min(3, d.speedX * left + carried));
      view.tilting = Math.max(-0.4, Math.min(0.4, d.speedY * left)) * 0.6;
      if (view.spin) view.direction = view.spin < 0 ? -1 : 1;
      wake();
    }
    function pressed(list, touch) {
      const single = list.length === 1 ? list[0].dot : null;
      const isOpen = cardOpen && single && cardFor[0] === single;
      if (!list.length) return cardOpen && closeCard();
      if (docked && touch && single && !isOpen) return turnTo(single.id); // moves the dot clear of the card first
      if (isOpen && single.finished && performance.now() - openedByTouch > 400)
        return RB.go({ page: 'event', slug: single.event.slug }, card.querySelector('.globe-card-art'));
      openCard(list, touch);
      hovered = list.map((h) => h.dot.id).join('|');
    }
    on(document, 'pointerdown', (e) => cardOpen && !e.target.closest('#globe-card, #globe') && closeCard());
    on(document, 'keydown', (e) => e.key === 'Escape' && cardOpen && closeCard());

    resize();
    recolour();
    /* city names are measured again once the font has arrived */
    const measureAgain = () => dots.forEach((d) => (d.labelWidth = 0));
    document.fonts?.load(FONT(600)).then(measureAgain, measureAgain);
    return {
      recolour,
      turnTo,
      /* for tests: where the event being shown is on the canvas */
      focusPoint: () => focus && { id: focus.dot.id, moving: focus.moving, ...project(focus.dot.point) },
    };
  }
})();
