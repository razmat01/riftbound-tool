/* Start-up: the header, the event menu, the addresses, and changing from one page to another.

   Addresses:   (nothing)                        home page
                ?event=<slug>#<tab>              an event, for instance ?event=sydney#matchups   (&l1= and &l2= preset two legends)
                ?page=all-legends                All Legend Rankings   (&events=<slug>,<slug> for some of the events)
   Inside the code an address is a route: { page: 'home' | 'event' | 'all-legends', slug, tab, left, right, picked }. */
(function () {
  'use strict';
  const RB = window.RB;
  const { $, esc, num } = RB;
  const container = $('page');

  /* ---------- addresses ---------- */

  /* settings that stay in the address when the page changes */
  const keep = () => {
    const theme = new URLSearchParams(location.search).get('theme');
    return theme ? { theme } : {};
  };
  RB.address = function (route) {
    const query = new URLSearchParams(keep());
    if (route.page === 'event') query.set('event', route.slug);
    if (route.page === 'all-legends') {
      query.set('page', 'all-legends');
      if (route.picked && route.picked.length < RB.events.length) query.set('events', route.picked.join(','));
    }
    const text = query.toString().replace(/%2C/g, ',');
    return location.pathname + (text ? '?' + text : '') + (route.tab ? '#' + route.tab : '');
  };
  function readAddress() {
    const query = new URLSearchParams(location.search);
    const slug = query.get('event');
    if (slug && RB.eventBySlug(slug))
      return {
        page: 'event',
        slug,
        tab: query.get('tab') || location.hash.slice(1),
        left: query.get('l1'),
        right: query.get('l2'),
        basis: query.get('basis'),
      };
    if (query.get('page') === 'all-legends')
      return { page: 'all-legends', picked: (query.get('events') || '').split(',').filter(RB.eventBySlug) };
    return { page: 'home' };
  }
  /* Browsers refuse to change the address of a page opened straight from a folder or shown in a preview. The route is kept in the
     history entry as well, so Back and Forward work there too. */
  function writeHistory(method, route) {
    try {
      history[method](route, '', RB.address(route));
    } catch (e) {
      try {
        history[method](route, '');
      } catch (e2) {
        /* no history at all: the page still changes */
      }
    }
  }
  /* note a change (chosen legends, chosen events, open tab) in the current history entry, so Back, Forward and reload restore it */
  RB.remember = (changes) => writeHistory('replaceState', (current = { ...current, ...changes }));

  /* ---------- changing pages ---------- */

  let current = null; // route on screen
  let leaving = null; // AbortController of the page on screen; its signal ends the page's own listeners (the globe)

  /* RB.go({ page: 'event', slug: 'sydney' }) opens a page and adds it to the browser history. picture: the art that was clicked, see below */
  RB.go = (route, picture) => open(route, { picture, remember: true });

  /* the data a page needs before it can be shown */
  function load(route) {
    const all = RB.events.map((e) => e.slug);
    if (route.page === 'event') return RB.loadDataset([route.slug]);
    if (route.page === 'all-legends') return RB.loadDataset(route.picked?.length ? route.picked : all);
    /* the home page only needs events.js, unless an entry there is not filled in yet (see js/event-summary.js) */
    const incomplete = RB.events.filter((e) => !e.featured);
    return Promise.all(incomplete.map((e) => RB.loadEvent(e.slug).catch((error) => RB.notice(error.message))));
  }

  async function open(route, { picture, remember } = {}) {
    const ticket = (open.last = {}); // if another page is asked for while this one loads, this one is dropped
    let dataset;
    document.documentElement.classList.add('loading');
    try {
      dataset = await load(route);
    } catch (error) {
      if (open.last === ticket) RB.notice(error.message);
      if (!current) open({ page: 'home' });
      return;
    } finally {
      if (open.last === ticket) document.documentElement.classList.remove('loading');
    }
    if (open.last !== ticket) return;
    if (remember) {
      if (current) RB.remember({ scroll: scrollY }); // Back returns to the same spot on the page
      writeHistory('pushState', route);
    }
    crossfade(() => show(route, dataset), picture);
  }

  function show(route, dataset) {
    leaving?.abort();
    leaving = new AbortController();
    current = route;
    RB.hideTip();
    document.body.className = 'page-' + route.page;
    const event = route.page === 'event' ? RB.eventBySlug(route.slug) : null;
    document.body.style.cssText = RB.setColours(event && RB.setByName(event.set)); // event pages take the colour of their set
    document.title =
      { home: "Raj's Riftbound Tool - Home Page", 'all-legends': "All Legend Rankings · Raj's Riftbound Tool" }[route.page] ||
      event.title + ' · Riftbound matchups';
    drawHeader(route, event);
    RB.page = null;
    RB.page = RB.pages[route.page].show(container, route, dataset, leaving.signal);
    RB.fitTables();
    scrollTo(0, route.scroll || 0);
  }

  /* Pages crossfade. When an event is opened by clicking its picture, the picture glides into the event's header: both carry the
     name "art" (the header's art has it in css/parts.css), and the browser does the rest. */
  function crossfade(change, picture) {
    if (!document.startViewTransition || document.hidden || RB.reducedMotion() || !container.innerHTML) return change();
    const box = picture?.isConnected && picture.getBoundingClientRect();
    if (box && box.width > 60 && box.bottom > 0 && box.top < innerHeight) picture.style.viewTransitionName = 'art';
    document.startViewTransition(change).ready.catch(() => {});
  }

  history.scrollRestoration = 'manual';
  addEventListener('popstate', (e) => {
    const route = e.state?.page ? e.state : readAddress();
    if (route.page === 'event' && current?.page === 'event' && route.slug === current.slug) return RB.page.open(route.tab); // a new #tab
    open(route);
  });

  /* links and buttons that change the page: data-go="home", "all-legends" or "event" with data-event="slug" */
  document.addEventListener('click', (e) => {
    const link = e.target.closest('[data-go]');
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    closeMenu();
    const { go, event, left } = link.dataset;
    if (go === current?.page && (go !== 'event' || event === current.slug)) return scrollTo({ top: 0, behavior: 'smooth' });
    const tab = go === 'event' && current?.page === 'event' ? RB.openTab : undefined; // another event opens on the same tab
    const row = link.closest('.event-row, .globe-card-event');
    RB.go({ page: go, slug: event, left, tab }, row?.querySelector('.event-art, .globe-card-art'));
  });

  /* ---------- header ---------- */

  const markCurrent = (element, on) => (on ? element.setAttribute('aria-current', 'page') : element.removeAttribute('aria-current'));

  function drawHeader(route, event) {
    $('event-button').innerHTML =
      `${RB.icons.calendar}<span>${event ? esc(RB.eventName(event)) : 'Choose an event'}</span>${RB.icons.chevron}`;
    $('event-button').title = event ? 'Choose another event' : 'Choose an event';
    $('home-link').href = RB.address({ page: 'home' });
    $('all-legends-link').href = RB.address({ page: 'all-legends' });
    markCurrent($('all-legends-link'), route.page === 'all-legends');
    $('tabs').hidden = !event;
    $('tabs').innerHTML = event ? RB.eventTabs.map((t) => `<button type="button" data-tab="${t.id}">${t.title}</button>`).join('') : '';
    $('event-menu').innerHTML = (event ? rankingsItem() : '') + RB.events.map(menuItem).join('');
  }
  $('tabs').onclick = (e) => {
    const button = e.target.closest('button');
    if (button) RB.page.open(button.dataset.tab, { toContent: RB.isPhone() });
  };
  /* called by the event page when a tab opens */
  RB.markTab = function (id) {
    RB.openTab = id;
    for (const button of $('tabs').children) {
      const on = button.dataset.tab === id;
      button.classList.toggle('active', on);
      markCurrent(button, on);
      if (on) $('tabs').scrollTo({ left: button.offsetLeft - $('tabs').offsetLeft - ($('tabs').clientWidth - button.offsetWidth) / 2 });
    }
    RB.remember({ tab: id });
  };

  /* ---------- event menu ---------- */

  /* on event pages the menu starts with All Legend Rankings, because there is no room for its button beside the tabs */
  const rankingsItem = () =>
    `<a class="menu-rankings" href="${RB.address({ page: 'all-legends' })}" data-go="all-legends">${RB.icons.ranking}<b>All Legend Rankings</b>` +
    '<span>Every legend, all events added together</span></a>';
  function menuItem(e) {
    const here = current.page === 'event' && e.slug === current.slug;
    const facts = [RB.eventDate(e), e.city || e.location, e.pilots && num(e.pilots) + ' pilots'].filter(Boolean).join(', ');
    return (
      `<a href="${RB.address({ page: 'event', slug: e.slug })}" data-go="event" data-event="${esc(e.slug)}"${here ? ' aria-current="true"' : ''}>` +
      `${RB.portrait(e.winnerImg, 'size-40')}<b>${esc(RB.eventName(e))}${here ? '<small>Viewing</small>' : ''}</b><span>${esc(facts)}</span>` +
      `${e.winner ? `<span class="menu-winner">Won by ${esc(e.winner)} with ${esc(RB.splitName(e.winnerLegend)[0])}</span>` : ''}</a>`
    );
  }
  const menu = $('event-menu');
  function openMenu() {
    const button = $('event-button').getBoundingClientRect();
    menu.hidden = false;
    menu.style.left = Math.max(8, Math.min(button.left, innerWidth - menu.offsetWidth - 8)) + 'px';
    menu.style.top = button.bottom + 8 + 'px';
    $('event-button').setAttribute('aria-expanded', 'true');
    (menu.querySelector('[aria-current]') || menu.firstElementChild)?.focus({ preventScroll: true });
  }
  function closeMenu() {
    menu.hidden = true;
    $('event-button').setAttribute('aria-expanded', 'false');
  }
  $('event-button').onclick = () => (menu.hidden ? openMenu() : closeMenu());
  RB.closeOnOutsideClick($('event-switch'), closeMenu, () => $('event-button'));
  menu.onkeydown = (e) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const items = [...menu.children];
    items[Math.max(0, Math.min(items.length - 1, items.indexOf(document.activeElement) + step))].focus();
  };
  let width = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth !== width) closeMenu(); // not for the address bar of a phone sliding away
    width = innerWidth;
  });

  /* ---------- start ---------- */
  $('home-link').insertAdjacentHTML('afterbegin', RB.icons.logo);
  $('all-legends-link').insertAdjacentHTML('afterbegin', RB.icons.ranking);
  RB.themeButton();
  const last = history.state; // after a reload: the same page with the same choices
  open(last?.page && (!last.slug || RB.eventBySlug(last.slug)) ? last : readAddress());
})();
