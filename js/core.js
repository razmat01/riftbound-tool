/* Shared helpers: text formatting, icons, saved settings, the light/dark switch and the message bar.
   Everything the files share hangs off one global object, RB. */
(function () {
  'use strict';
  const RB = (window.RB = window.RB || {});
  const root = document.documentElement;

  RB.$ = (id) => document.getElementById(id);

  /* ---------- text ---------- */

  /* Names come from outside sources, so every piece of text goes through esc() before it is put into HTML. */
  RB.esc = (text) => String(text ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  /* RB.tip(html) gives the attribute data-tip="...", which makes an element show that html as a tooltip (js/widgets.js) */
  RB.tip = (html) => (html ? ` data-tip="${html.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"` : '');
  RB.num = (n) => (n || 0).toLocaleString('en-AU');
  RB.percent = (x, decimals = 1) => (x == null || !isFinite(x) ? '—' : (x * 100).toFixed(decimals) + '%');
  RB.count = (n, one, many = one + 's') => `${RB.num(n)} ${n === 1 ? one : many}`;
  RB.ordinal = (n) => {
    const teen = n % 100 >= 11 && n % 100 <= 13;
    return n + (teen ? 'th' : { 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th');
  };
  /* "14W 2L 1D" with small letters */
  RB.record = (wins, losses, draws) => `${wins}<i>W</i> ${losses}<i>L</i> ${draws}<i>D</i>`;

  /* ---------- small settings kept in the visitor's browser (they may be blocked, hence the try) ---------- */
  RB.saved = {
    get(key) {
      try {
        return localStorage.getItem(key);
      } catch (e) {
        return null;
      }
    },
    /* the same for settings stored as { ... } */
    object(key) {
      try {
        return JSON.parse(localStorage.getItem(key)) || {};
      } catch (e) {
        return {};
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch (e) {
        /* private mode: the setting simply is not remembered */
      }
    },
  };

  /* ---------- icons ---------- */
  const svg = (box, body, cls = '') =>
    `<svg${cls && ` class="${cls}"`} viewBox="0 0 ${box} ${box}" aria-hidden="true" focusable="false">${body}</svg>`;
  const line = (d, width = 1.7) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${width}"/>`;
  RB.icons = {
    /* the site's mark: a card split in two, blue side and red side */
    logo: svg(
      28,
      '<path class="logo-blue" d="M6 4.5h11.2L12 23.5H6A1.5 1.5 0 0 1 4.5 22V6A1.5 1.5 0 0 1 6 4.5Z"/>' +
        '<path class="logo-red" d="M19.6 4.5H22A1.5 1.5 0 0 1 23.5 6V22A1.5 1.5 0 0 1 22 23.5H14.4Z"/>',
      'logo',
    ),
    chevron: svg(12, line('M2 4.2 6 8.2 10 4.2', 1.8), 'chevron'),
    swap: svg(20, line('M3 7h12.5M12 3.5 15.8 7 12 10.5M17 13H4.5M8 9.5 4.2 13 8 16.5')),
    external: svg(12, line('M4 2.5h5.5V8M9.3 2.7 2.7 9.3', 1.5), 'external'),
    calendar: svg(20, line('M3.5 5.5h13v11h-13zM3.5 9h13M7 3v4M13 3v4')),
    ranking: svg(20, line('M3.5 16.5v-6h4v6M8 16.5v-12h4v12M12.5 16.5v-8.5h4v8.5M2.5 16.5h15', 1.6)),
    close: svg(20, line('m5 5 10 10M15 5 5 15', 1.8)),
    sun: svg(
      20,
      '<circle cx="10" cy="10" r="3.6" fill="currentColor"/>' +
        line('M10 1.8v2.4M10 15.8v2.4M1.8 10h2.4M15.8 10h2.4M4.2 4.2l1.7 1.7M14.1 14.1l1.7 1.7M4.2 15.8l1.7-1.7M14.1 5.9l1.7-1.7'),
    ),
    moon: svg(20, '<path d="M16.8 12.3A7.3 7.3 0 0 1 7.7 3.2a7.3 7.3 0 1 0 9.1 9.1Z" fill="currentColor"/>'),
  };

  /* ---------- light and dark ---------- */

  /* index.html sets data-theme before the page is drawn; the button in the header changes it */
  RB.isLight = () => root.getAttribute('data-theme') === 'light';
  RB.themeButton = function () {
    const button = RB.$('theme');
    button.innerHTML = (RB.isLight() ? RB.icons.moon : RB.icons.sun) + `<span>${RB.isLight() ? 'Dark' : 'Light'}</span>`;
    button.onclick = () => {
      const next = RB.isLight() ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      RB.saved.set('rb-theme', next);
    };
  };
  /* whoever changes the theme, the button, the browser's own bar and the globe follow */
  new MutationObserver(() => {
    RB.themeButton();
    document.querySelector('meta[name=theme-color]').content = RB.isLight() ? '#ffffff' : '#17181b';
    if (RB.globe) RB.globe.recolour();
  }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  /* ---------- page width without the scrollbar, for bands that run edge to edge (100vw would slide under it) ---------- */
  let lastWidth = 0;
  function measure() {
    if (root.clientWidth === lastWidth) return;
    lastWidth = root.clientWidth;
    root.style.setProperty('--page-width', lastWidth + 'px');
  }
  measure();
  new ResizeObserver(() => requestAnimationFrame(measure)).observe(root);

  /* ---------- messages ---------- */

  /* RB.notice('Text') shows a message at the bottom of the window until it is closed */
  RB.notice = function (text) {
    document.querySelector('.notice')?.remove();
    const box = document.createElement('div');
    box.className = 'notice';
    box.setAttribute('role', 'alert');
    box.innerHTML = `<span>${RB.esc(text)}</span><button type="button">Close</button>`;
    box.querySelector('button').onclick = () => box.remove();
    document.body.append(box);
  };

  RB.reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  RB.isPhone = () => innerWidth <= 760; // the same width the css files use for their phone rules
})();
