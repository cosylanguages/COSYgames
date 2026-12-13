// Offline shell for Guess the Loanword. Datasets are cached the first time a
// pair is opened, so the game keeps working after the first visit.
const VERSION = 'loanwords-v18';
const SHELL = [
  './',
  './index.html',
  './loanwords.css',
  './game.js',
  './manifest.webmanifest',
  './engine/schema.js',
  './engine/normalize.js',
  './engine/quiz.js',
  './engine/table.js',
  './engine/search.js',
  './engine/stats.js',
  './engine/daily.js',
  './engine/store.js',
  './engine/router.js',
  './ui/dom.js',
  './ui/components.js',
  './ui/home.js',
  './ui/setup.js',
  './ui/play.js',
  './ui/results.js',
  './ui/table.js',
  './ui/browse.js',
  './ui/stats.js',
  './ui/about.js',
  './ui/app.js',
  './languages/index.json',
  '../shared/css/tokens.css',
  '../shared/css/motion.css',
  '../shared/css/games.css',
  '../shared/css/cosy-icons.css',
  '../shared/css/nav.css',
  '../shared/css/brand.css',
  '../shared/styles/game-styles.css',
  '../_engine/components.css',
  '../shared/utils/game-utils.js',
  '../shared/js/i18n.js',
  '../shared/js/game-strings.js',
  '../shared/js/nav.js',
  '../shared/js/auth-sso.js',
  '../shared/js/cms-editor.js',
  '../i18n/games/_common.js',
  '../i18n/games/loanwords.js',
  '../shared/images/cosylanguages-192.png',
  '../shared/images/cosygames-logo.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== VERSION).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Network-first so a new build replaces cached modules; the cache keeps the
  // last good copy for offline play.
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(VERSION).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request, { ignoreSearch: true })),
  );
});
