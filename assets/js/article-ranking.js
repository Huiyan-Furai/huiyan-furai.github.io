/* Anonymous article signals; authors are deliberately not filtered out. */
(() => {
  'use strict';

  const script = document.currentScript;
  if (!script || window.location.host !== script.dataset.siteHost) return;

  const config = script.dataset;
  const articleId = /^\d{8}$/.test(config.articleId) ? config.articleId : null;
  const requiredSeconds = Number(config.readSeconds || 30);
  const requiredProgress = Number(config.readProgress || 0.5);
  const index = new Map();
  const queue = [];
  const observed = new WeakSet();
  const impressed = new Set();
  const exposureTimers = new WeakMap();
  let trackerTimer = null;
  let trackerAttempts = 0;

  const pathKey = (path) => path.replace(/\/+$/, '') || '/';
  const visible = () => document.visibilityState === 'visible';
  const active = () => visible() && document.hasFocus() && navigator.onLine;

  function flush() {
    window.clearTimeout(trackerTimer);
    trackerTimer = null;
    if (window.goatcounter && typeof window.goatcounter.count === 'function') {
      trackerAttempts = 0;
      while (queue.length && navigator.onLine) {
        const event = queue.shift();
        try {
          const { article_id: id, lang, ...details } = event.data;
          // GoatCounter has no arbitrary event-data object. Keep the stable
          // article/language identity in the event path and entry metadata in
          // its referrer field. Deduplication is left entirely to GoatCounter.
          window.goatcounter.count({
            path: `${event.name}:${lang}`,
            title: `${id} ${event.kind} (${lang})`,
            event: true,
            referrer: new URLSearchParams(details).toString()
          });
        } catch {
          // Analytics must never interrupt reading or navigation.
        }
      }
    } else if (++trackerAttempts < 40) {
      trackerTimer = window.setTimeout(flush, 500);
    }
  }

  function track(kind, id, data = {}) {
    // Offline readings are not backdated or replayed as current visits.
    if (!navigator.onLine) return false;
    if (queue.length >= 200) queue.shift();
    queue.push({
      name: `post-${kind}:${id}`,
      kind,
      data: { article_id: id, lang: config.lang, ...data }
    });
    if (!trackerTimer) {
      trackerAttempts = 0;
      flush();
    }
    return true;
  }

  function attribution() {
    let referrerHost = 'direct';
    try {
      if (document.referrer) referrerHost = new URL(document.referrer).hostname;
    } catch {
      // A missing or invalid referrer is not assigned a guessed source.
    }
    const data = { referrer_host: referrerHost };
    const params = new URLSearchParams(window.location.search);
    for (const name of ['utm_source', 'utm_medium', 'utm_campaign']) {
      if (params.has(name)) data[name] = params.get(name).slice(0, 100);
    }
    return data;
  }

  let lastActivity = Date.now();
  let lastTick = performance.now();
  let seconds = 0;
  let progress = 0;
  let viewSent = false;
  let readSent = false;
  const content = articleId && config.layout === 'post'
    ? document.querySelector('main article .content') : null;

  function recordView() {
    if (content && !viewSent && active()) {
      viewSent = track('view', articleId, attribution());
    }
  }

  function restartReading() {
    seconds = 0;
    progress = 0;
    viewSent = false;
    readSent = false;
    lastTick = performance.now();
    recordView();
  }

  function activity() {
    const now = Date.now();
    lastActivity = now;
    recordView();
  }

  function updateReading() {
    const now = performance.now();
    const elapsed = Math.min((now - lastTick) / 1000, 2);
    lastTick = now;
    if (!content || !active()) return;
    recordView();
    if (Date.now() - lastActivity > 60000) return;

    const bounds = content.getBoundingClientRect();
    if (bounds.height <= 0) return;
    // Measure the article body, not the full page, sidebar or footer.
    progress = Math.max(progress, Math.min(1, Math.max(0,
      (window.innerHeight - bounds.top) / bounds.height)));
    if (bounds.top < window.innerHeight && bounds.bottom > 0) seconds += elapsed;
    if (viewSent && !readSent && seconds >= requiredSeconds && progress >= requiredProgress) {
      readSent = track('read', articleId);
    }
  }

  for (const name of ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart']) {
    document.addEventListener(name, activity, { passive: true });
  }
  document.addEventListener('visibilitychange', () => {
    lastTick = performance.now();
    if (visible()) activity();
  });
  window.addEventListener('focus', activity);
  window.addEventListener('online', () => {
    restartReading();
    lastActivity = Date.now();
    flush();
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) restartReading();
    activity();
  });
  if (content) {
    recordView();
    window.setInterval(updateReading, 1000);
  }

  function entryFor(link) {
    if (!link) return null;
    try {
      const url = new URL(link.href, window.location.href);
      return url.origin === window.location.origin ? index.get(pathKey(url.pathname)) : null;
    } catch {
      return null;
    }
  }

  function sourceFor(link) {
    if (link.closest('#search-results')) return 'search';
    if (link.closest('#related-posts')) return 'related';
    if (link.closest('#post-list')) return 'home';
    if (/\/archives\//.test(location.pathname)) return 'archives';
    if (/\/categories\//.test(location.pathname)) return 'categories';
    if (/\/tags\//.test(location.pathname)) return 'tags';
    if (link.closest('main article .content')) return 'article-link';
    return 'site-link';
  }

  function positionFor(link) {
    const container = link.closest('#search-results, #related-posts, #post-list, main') || document;
    return Array.from(container.querySelectorAll('a[href]'))
      .filter((candidate) => entryFor(candidate)).indexOf(link) + 1;
  }

  function recordClick(event) {
    if (event.type === 'auxclick' && event.button !== 1) return;
    const link = event.target.closest && event.target.closest('a[href]');
    const entry = entryFor(link);
    if (!entry) return;
    track('click', entry.id, {
      source: sourceFor(link), position: positionFor(link), target_lang: entry.lang
    });
  }
  document.addEventListener('click', recordClick);
  document.addEventListener('auxclick', recordClick);

  const observer = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    for (const item of entries) {
      const link = item.target;
      if (!item.isIntersecting || item.intersectionRatio < 0.5) {
        window.clearTimeout(exposureTimers.get(link));
        exposureTimers.delete(link);
        continue;
      }
      if (exposureTimers.has(link)) continue;
      exposureTimers.set(link, window.setTimeout(() => {
        exposureTimers.delete(link);
        const entry = entryFor(link);
        if (!entry || !active()) return;
        const source = sourceFor(link);
        const position = positionFor(link);
        const key = `${source}:${position}:${entry.path}`;
        if (!impressed.has(key) && track('impression', entry.id, {
          source, position, target_lang: entry.lang
        })) impressed.add(key);
      }, 750));
    }
  }, { threshold: [0, 0.5] }) : null;

  function observeLinks() {
    if (!observer || !index.size) return;
    for (const link of document.querySelectorAll(
      '#post-list a[href], #related-posts a[href], #search-results a[href], main a[href]'
    )) {
      if (!observed.has(link) && entryFor(link)) {
        observed.add(link);
        observer.observe(link);
      }
    }
  }

  fetch(config.indexUrl, { credentials: 'same-origin', cache: 'no-cache' })
    .then((response) => {
      if (!response.ok) throw new Error('Article index unavailable');
      return response.json();
    })
    .then((entries) => {
      for (const entry of entries) index.set(pathKey(entry.path), entry);
      observeLinks();
      // Search result links are inserted by Chirpy after page load.
      const search = document.getElementById('search-results');
      if (search) new MutationObserver(observeLinks).observe(search, { childList: true, subtree: true });
    })
    .catch(() => {});
})();
