import { DataStore } from '../engine/store.js';
import {
  loadProfile,
  saveProfile,
  recordAnswer,
  recordGame,
  resetProfile,
  dailyLeaderboard,
} from '../engine/stats.js';
import { buildSearchIndex, searchEntries, facets } from '../engine/search.js';
import { parseHash, buildHash, navigate } from '../engine/router.js';
import { dateKey, dailyChallengeKey } from '../engine/daily.js';
import { escapeHtml, setHTML } from './dom.js';
import { entryDetail } from './components.js';
import { renderHome } from './home.js';
import { renderSetup } from './setup.js';
import { PlaySession } from './play.js';
import { renderResults } from './results.js';
import { renderBrowse, renderBrowseResults } from './browse.js';
import { renderStats } from './stats.js';
import { renderAbout } from './about.js';
import { renderTableSetup, TableSession } from './table.js';

const UI_LANGS = [
  ['en', 'English'],
  ['fr', 'Français'],
  ['es', 'Español'],
  ['de', 'Deutsch'],
  ['it', 'Italiano'],
  ['ru', 'Русский'],
  ['el', 'Ελληνικά'],
];

export async function startApp({ t, root }) {
  const store = new DataStore({ base: 'languages/' });
  const state = {
    pairs: [],
    pair: null,
    entries: [],
    allEntries: [],
    allLoaded: false,
    indexAll: [],
    facets: { categories: [], difficulties: [], languages: [], centuries: [] },
    profile: loadProfile(),
    session: null,
    sessionKey: '',
    lastResult: null,
    browse: { query: '', pairId: '', categories: [], difficulties: [], language: '', century: '' },
    loading: false,
    error: '',
  };
  const settings = state.profile.settings;
  settings.categories = Array.isArray(settings.categories) ? settings.categories : [];
  settings.difficulties = Array.isArray(settings.difficulties) ? settings.difficulties : [];
  settings.tableMode = ['language', 'origin', 'path'].includes(settings.tableMode) ? settings.tableMode : 'language';
  settings.tableCount = [5, 10, 15].includes(Number(settings.tableCount)) ? Number(settings.tableCount) : 10;

  function pairById(id) {
    return state.pairs.find((pair) => pair.id === id) || null;
  }

  function availablePairs() {
    return state.pairs.filter((pair) => pair.status === 'available' && pair.entry_count > 0);
  }

  function persist() {
    saveProfile(state.profile);
  }

  function setScoreDisplay() {
    const latest = typeof window.COSYScores !== 'undefined' ? window.COSYScores.latest('loanwords') : null;
    const score = state.session ? state.session.score : latest ? latest.score : 0;
    const current = document.getElementById('current-score');
    if (current) current.textContent = String(score);
    const high = document.getElementById('high-score');
    if (high) {
      const best = typeof window.COSYScores !== 'undefined' ? window.COSYScores.bestAny('loanwords') : null;
      high.textContent = String(best ? best.score : 0);
    }
    const storage = document.getElementById('lw-storage-state');
    if (storage) storage.textContent = storageAvailable() ? t('storage_local', null, 'on this device') : t('storage_unavailable', null, 'unavailable');
  }

  function storageAvailable() {
    try {
      localStorage.setItem('cosy_loanwords_probe', '1');
      localStorage.removeItem('cosy_loanwords_probe');
      return true;
    } catch (error) {
      return false;
    }
  }

  async function ensurePair(pairId) {
    const pair = pairById(pairId) || pairById(settings.pair) || availablePairs()[0] || state.pairs[0];
    if (!pair) throw new Error('No language pairs found');
    if (state.pair && state.pair.id === pair.id && state.entries.length) return pair;
    state.pair = pair;
    settings.pair = pair.id;
    state.entries = pair.status === 'available'
      ? (await store.pairEntries(pair.id)).map((entry) => ({ ...entry, pair: pair.id }))
      : [];
    return pair;
  }

  async function ensureAll() {
    if (state.allLoaded) return;
    const ids = availablePairs().map((pair) => pair.id);
    state.allEntries = await store.allEntries(ids);
    state.indexAll = buildSearchIndex(state.allEntries);
    state.facets = facets(state.indexAll);
    state.allLoaded = true;
  }

  function entryMap() {
    const map = new Map();
    for (const entry of state.entries) map.set(entry.id, entry);
    for (const entry of state.allEntries) map.set(entry.id, entry);
    return map;
  }

  function browseResults() {
    const filters = state.browse;
    let results = searchEntries(state.indexAll, filters.query, {
      categories: filters.categories,
      difficulties: filters.difficulties,
      language: filters.language,
      century: filters.century,
    });
    if (filters.pairId) results = results.filter((entry) => entry.pair === filters.pairId);
    return results;
  }

  function updateBrowseResults() {
    const container = document.getElementById('lw-browse-results');
    if (!container) return;
    setHTML(container, renderBrowseResults({ results: browseResults(), t, query: state.browse.query }));
  }

  function topbarControls() {
    const right = document.getElementById('go-topbar-right');
    if (!right || right.querySelector('#lw-ui-lang')) return;
    const options = UI_LANGS.map(([code, label]) => `<option value="${code}">${escapeHtml(label)}</option>`).join('');
    right.insertAdjacentHTML(
      'afterbegin',
      `<select class="lw-select" id="lw-ui-lang" aria-label="${escapeHtml(t('ui_language', null, 'Interface language'))}">${options}</select>
       <button class="lw-icon-btn" type="button" id="lw-theme" aria-label="${escapeHtml(t('toggle_theme', null, 'Toggle dark mode'))}" aria-pressed="false">🌓</button>`,
    );
    const langSelect = right.querySelector('#lw-ui-lang');
    try {
      langSelect.value = localStorage.getItem('cosy_ui_lang') || 'en';
    } catch (error) {
      langSelect.value = 'en';
    }
    langSelect.addEventListener('change', () => {
      if (typeof window.setLanguage === 'function') window.setLanguage(langSelect.value);
      renderRoute();
    });
    const themeButton = right.querySelector('#lw-theme');
    themeButton.addEventListener('click', () => {
      if (typeof window.toggleCosyGamesTheme === 'function') window.toggleCosyGamesTheme();
      const theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      document.body.classList.toggle('lw-dark', theme === 'dark');
      themeButton.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      themeButton.textContent = theme === 'dark' ? '☀️' : '🌓';
    });
    const theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    document.body.classList.toggle('lw-dark', theme === 'dark');
    themeButton.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    themeButton.textContent = theme === 'dark' ? '☀️' : '🌓';
  }

  function bindBackButton() {
    const back = document.querySelector('[data-lw-back]');
    if (!back || back.dataset.bound) return;
    back.dataset.bound = '1';
    back.addEventListener('click', () => {
      if (window.history.length > 1) window.history.back();
      else navigate('#/');
    });
  }

  function showError(message) {
    root.innerHTML = `<div class="lw-card lw-stack" role="alert">
      <h1 class="lw-h2">${escapeHtml(t('error_title', null, 'Something went wrong'))}</h1>
      <p>${escapeHtml(message)}</p>
      <div class="lw-row">
        <button class="lw-btn" type="button" data-action="retry">${escapeHtml(t('error_retry', null, 'Try again'))}</button>
        <button class="lw-btn secondary" type="button" data-action="home">${escapeHtml(t('results_home', null, 'Back to home'))}</button>
      </div>
    </div>`;
  }

  async function renderRoute() {
    const route = parseHash(location.hash);
    state.route = route;
    bindBackButton();
    topbarControls();
    if (state.session && route.name !== 'play' && route.name !== 'table') {
      state.session.destroy();
      state.session = null;
      state.sessionKey = '';
    }
    try {
      if (route.name === 'home' || route.name === '') {
        await ensurePair(settings.pair);
        const daily = state.profile.daily[dailyChallengeKey(dateKey(), state.pair.id)] || null;
        root.innerHTML = renderHome({
          pairs: state.pairs,
          pair: state.pair,
          entries: state.entries,
          t,
          dateKey: dateKey(),
          dailyState: daily,
          offline: store.offline,
        });
      } else if (route.name === 'setup') {
        await ensurePair(route.params.pair || settings.pair);
        if (route.params.mode) settings.mode = route.params.mode;
        root.innerHTML = renderSetup({
          pairs: state.pairs,
          pair: state.pair,
          entries: state.entries,
          t,
          settings,
          allPoolCount: availablePairs().reduce((sum, pair) => sum + pair.entry_count, 0),
          offline: store.offline,
        });
      } else if (route.name === 'play') {
        await startPlayRoute(route);
      } else if (route.name === 'table') {
        await startTableRoute(route);
      } else if (route.name === 'results') {
        renderResultsRoute();
      } else if (route.name === 'browse') {
        await ensureAll();
        if (route.params.q !== undefined) state.browse.query = route.params.q;
        root.innerHTML = renderBrowse({
          pairs: state.pairs,
          pairId: state.browse.pairId,
          query: state.browse.query,
          filters: state.browse,
          facets: state.facets,
          results: browseResults(),
          t,
          loadedCount: state.indexAll.length,
          offline: store.offline,
        });
      } else if (route.name === 'entry') {
        await ensureAll();
        const entry = state.allEntries.find((item) => item.id === route.params.id && (!route.params.pair || item.pair === route.params.pair));
        if (!entry) {
          root.innerHTML = `<div class="lw-card lw-stack"><p>${escapeHtml(t('entry_missing', null, 'That entry is not in the database.'))}</p>
            <button class="lw-btn" type="button" data-action="open-browse">${escapeHtml(t('entry_back_browse', null, 'Back to the database'))}</button></div>`;
        } else {
          const pair = pairById(entry.pair) || state.pair;
          root.innerHTML = entryDetail(entry, pair, t);
        }
      } else if (route.name === 'stats') {
        await ensureAll();
        const pairEntries = {};
        for (const pair of availablePairs()) {
          pairEntries[pair.id] = state.allEntries.filter((entry) => entry.pair === pair.id);
        }
        root.innerHTML = renderStats({
          profile: state.profile,
          pairs: state.pairs,
          pairEntries,
          entryById: entryMap(),
          t,
        });
      } else if (route.name === 'about') {
        root.innerHTML = renderAbout({ pairs: state.pairs, t });
      } else {
        navigate('#/', { replace: true });
        return;
      }
      setScoreDisplay();
      const main = document.getElementById('lw-main');
      if (main && route.name !== 'play') main.focus({ preventScroll: true });
      if (route.name !== 'play') window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      showError(error && error.message ? error.message : String(error));
    }
  }

  async function startPlayRoute(route) {
    const pairId = route.params.pair || settings.pair;
    const mode = route.params.mode || settings.mode || 'choice';
    const pair = await ensurePair(pairId);
    if (!pair || pair.status !== 'available' || !state.entries.length) {
      navigate(buildHash('setup', { pair: pair ? pair.id : '' }), { replace: true });
      return;
    }
    await ensureAll();
    settings.mode = mode;
    if (route.params.cat !== undefined) settings.categories = route.params.cat ? route.params.cat.split(',') : [];
    if (route.params.diff !== undefined) settings.difficulties = route.params.diff ? route.params.diff.split(',') : [];
    persist();

    const key = [pair.id, mode, (settings.categories || []).join(','), (settings.difficulties || []).join(','), route.params.r || ''].join('|');
    if (state.session && state.sessionKey === key) return;
    state.sessionKey = key;

    const session = new PlaySession({
      root,
      t,
      pair,
      entries: state.entries,
      allEntries: state.allEntries,
      settings: { mode, categories: settings.categories, difficulties: settings.difficulties },
      dateKey: dateKey(),
      onAnswer: ({ entry, pairId: answerPairId, correct, elapsedMs }) => {
        recordAnswer(state.profile, { entry, pairId: answerPairId, correct, elapsedMs });
        persist();
        setScoreDisplay();
      },
      onFinish: (result) => finishSession(result),
      onOpenEntry: (entry) => navigate(buildHash('entry', { pair: entry.pair || pair.id, id: entry.id })),
    });
    state.session = session;
    session.start();
    setScoreDisplay();
  }

  async function startTableRoute(route) {
    const pair = await ensurePair(route.params.pair || settings.pair);
    if (!pair || pair.status !== 'available' || !state.entries.length) {
      navigate(buildHash('table', { pair: pair ? pair.id : '' }), { replace: true });
      return;
    }
    if (route.params.pair) settings.pair = route.params.pair;
    if (route.params.mode) settings.tableMode = route.params.mode;
    if (route.params.count) settings.tableCount = Number(route.params.count);
    persist();

    if (!route.params.r) {
      if (state.session && state.session.isTableSession) {
        state.session.destroy();
        state.session = null;
        state.sessionKey = '';
      }
      root.innerHTML = renderTableSetup({
        pairs: state.pairs,
        pair,
        entries: state.entries,
        t,
        settings,
        offline: store.offline,
      });
      setScoreDisplay();
      return;
    }

    const mode = ['language', 'origin', 'path'].includes(route.params.mode) ? route.params.mode : settings.tableMode;
    const count = [5, 10, 15].includes(Number(route.params.count)) ? Number(route.params.count) : settings.tableCount;
    const key = ['table', pair.id, mode, String(count), route.params.r].join('|');
    if (state.session && state.sessionKey === key && state.session.isTableSession) return;
    if (state.session) state.session.destroy();

    const session = new TableSession({
      root,
      t,
      pair,
      entries: state.entries,
      allEntries: state.allEntries,
      languageEntries: state.pairs
        .filter((item) => item.status === 'available')
        .map((item) => ({ source_language: item.source_language, source_language_code: item.source_code })),
      settings: { categories: settings.categories, difficulties: settings.difficulties },
      mode,
      count,
      onFinish: (result) => finishTableSession(result),
      onReplay: () => navigate(buildHash('table', {
        pair: pair.id,
        mode,
        count,
        r: String(Date.now()),
      })),
      onChangeSetup: () => navigate(buildHash('table', { pair: pair.id })),
      onHome: () => navigate('#/'),
    });
    state.session = session;
    state.sessionKey = key;
    session.start();
    setScoreDisplay();
  }

  function finishTableSession(result) {
    recordGame(state.profile, {
      pairId: result.pairId,
      mode: 'table',
      score: result.score,
      correct: result.correct,
      answers: result.answers,
    });
    persist();
    if (window.COSYLoanwordScores) window.COSYLoanwordScores.save(result);
    setScoreDisplay();
  }

  function finishSession(result) {
    const previousBest = (state.profile.pairs[result.pairId] && state.profile.pairs[result.pairId].bestScore) || 0;
    const dailyKey = result.mode === 'daily' ? dailyChallengeKey(dateKey(), result.pairId) : '';
    recordGame(state.profile, {
      pairId: result.pairId,
      mode: result.mode,
      score: result.score,
      correct: result.correct,
      answers: result.answers,
      dailyKey,
    });
    persist();
    if (window.COSYLoanwordScores) window.COSYLoanwordScores.save(result);
    state.lastResult = { ...result, isBest: result.score > previousBest };
    state.session = null;
    state.sessionKey = '';
    setScoreDisplay();
    navigate('#/results');
  }

  function renderResultsRoute() {
    if (!state.lastResult) {
      navigate('#/', { replace: true });
      return;
    }
    const result = state.lastResult;
    const pair = pairById(result.pairId) || state.pair;
    const dailyRows = result.mode === 'daily' ? dailyLeaderboard(state.profile, dateKey()) : [];
    root.innerHTML = renderResults({
      result,
      pair,
      entryById: entryMap(),
      t,
      isBest: Boolean(result.isBest),
      dailyRows,
    });
  }

  function startSessionFromSettings() {
    const pairId = settings.pair || (availablePairs()[0] && availablePairs()[0].id) || '';
    const params = {
      pair: pairId,
      mode: settings.mode || 'choice',
      cat: (settings.categories || []).join(','),
      diff: (settings.difficulties || []).join(','),
      r: String(Date.now()),
    };
    navigate(buildHash('play', params));
  }

  function toggle(list, value) {
    const index = list.indexOf(value);
    if (index === -1) list.push(value);
    else list.splice(index, 1);
  }

  root.addEventListener('click', async (event) => {
    const target = event.target.closest('[data-action]');
    if (!target) return;
    const action = target.getAttribute('data-action');
    if (action === 'home') {
      navigate('#/');
    } else if (action === 'open-browse') {
      navigate(buildHash('browse', { q: state.browse.query || '' }));
    } else if (action === 'open-stats') {
      navigate('#/stats');
    } else if (action === 'open-about') {
      navigate('#/about');
    } else if (action === 'open-table') {
      navigate(buildHash('table', { pair: settings.pair || '' }));
    } else if (action === 'start-table') {
      const mode = settings.tableMode || 'origin';
      const count = settings.tableCount || 10;
      navigate(buildHash('table', {
        pair: settings.pair || '',
        mode,
        count,
        r: String(Date.now()),
      }));
    } else if (action === 'select-table-mode') {
      settings.tableMode = target.getAttribute('data-mode') || 'origin';
      persist();
      renderRoute();
    } else if (action === 'select-table-count') {
      settings.tableCount = Number(target.getAttribute('data-count')) || 10;
      persist();
      renderRoute();
    } else if (action === 'table-host-ready') {
      if (state.session && state.session.isTableSession) state.session.hostReady();
    } else if (action === 'table-hide') {
      if (state.session && state.session.isTableSession) state.session.hideAndPass();
    } else if (action === 'table-answer') {
      if (state.session && state.session.isTableSession) {
        state.session.answer(target.getAttribute('data-value'));
        setScoreDisplay();
      }
    } else if (action === 'table-next') {
      if (state.session && state.session.isTableSession) state.session.next();
    } else if (action === 'table-quit') {
      if (state.session && state.session.isTableSession) state.session.requestQuit();
    } else if (action === 'table-replay') {
      if (state.session && state.session.isTableSession) {
        state.session.replay();
        setScoreDisplay();
      } else navigate(buildHash('table', { pair: settings.pair || '', mode: settings.tableMode || 'origin', count: settings.tableCount || 10, r: String(Date.now()) }));
    } else if (action === 'open-setup') {
      navigate(buildHash('setup', { pair: settings.pair || '', mode: settings.mode || '' }));
    } else if (action === 'retry') {
      renderRoute();
    } else if (action === 'start-mode') {
      const mode = target.getAttribute('data-mode') || 'choice';
      const pair = target.getAttribute('data-pair');
      settings.mode = mode;
      if (pair) settings.pair = pair;
      persist();
      navigate(buildHash('setup', { pair: settings.pair || '', mode }));
    } else if (action === 'select-pair') {
      const pairId = target.getAttribute('data-pair');
      settings.pair = pairId;
      persist();
      await ensurePair(pairId);
      renderRoute();
    } else if (action === 'select-mode') {
      settings.mode = target.getAttribute('data-mode') || 'choice';
      persist();
      renderRoute();
    } else if (action === 'toggle-category') {
      const category = target.getAttribute('data-category');
      if (state.route && state.route.name === 'browse') {
        toggle(state.browse.categories, category);
        const active = state.browse.categories.includes(category);
        target.classList.toggle('active', active);
        target.setAttribute('aria-pressed', active ? 'true' : 'false');
        updateBrowseResults();
      } else {
        toggle(settings.categories, category);
        persist();
        renderRoute();
      }
    } else if (action === 'toggle-difficulty') {
      const difficulty = target.getAttribute('data-difficulty');
      if (state.route && state.route.name === 'browse') {
        toggle(state.browse.difficulties, difficulty);
        const active = state.browse.difficulties.includes(difficulty);
        target.classList.toggle('active', active);
        target.setAttribute('aria-pressed', active ? 'true' : 'false');
        updateBrowseResults();
      } else {
        toggle(settings.difficulties, difficulty);
        persist();
        renderRoute();
      }
    } else if (action === 'clear-filters') {
      if (state.route && state.route.name === 'browse') {
        state.browse = { query: '', pairId: '', categories: [], difficulties: [], language: '', century: '' };
        try { history.replaceState(null, '', '#/browse'); } catch (error) {}
        renderRoute();
      } else {
        settings.categories = [];
        settings.difficulties = [];
        persist();
        renderRoute();
      }
    } else if (action === 'start-session') {
      if (settings.mode === 'category' && !(settings.categories || []).length) return;
      startSessionFromSettings();
    } else if (action === 'answer') {
      if (state.session) state.session.answer(target.getAttribute('data-value'));
    } else if (action === 'match-left') {
      if (state.session) state.session.matchLeft(target.getAttribute('data-entry'));
    } else if (action === 'match-right') {
      if (state.session) state.session.matchRight(target.getAttribute('data-entry'));
    } else if (action === 'next') {
      if (state.session) state.session.next();
    } else if (action === 'finish') {
      if (state.session) state.session.finish('dead');
    } else if (action === 'quit') {
      if (state.session) state.session.requestQuit();
    } else if (action === 'replay') {
      if (state.lastResult) {
        navigate(buildHash('play', {
          pair: state.lastResult.pairId,
          mode: state.lastResult.mode,
          r: String(Date.now()),
        }));
      }
    } else if (action === 'open-entry') {
      const pair = target.getAttribute('data-pair') || settings.pair;
      const entryId = target.getAttribute('data-entry');
      if (entryId) navigate(buildHash('entry', { pair, id: entryId }));
    } else if (action === 'reset-stats') {
      if (window.confirm(t('stats_reset_confirm', null, 'Delete all statistics and daily scores on this device?'))) {
        resetProfile();
        state.profile = loadProfile();
        renderRoute();
      }
    }
  });

  root.addEventListener('submit', (event) => {
    const form = event.target.closest('[data-form="type"]');
    if (!form) return;
    event.preventDefault();
    const input = form.querySelector('input[name="answer"]');
    if (state.session && input) state.session.submitTyped(input.value);
  });

  root.addEventListener('input', (event) => {
    if (event.target.id !== 'lw-search-input') return;
    state.browse.query = event.target.value;
    updateBrowseResults();
  });

  root.addEventListener('change', (event) => {
    const filter = event.target.getAttribute('data-filter');
    if (!filter) return;
    if (filter === 'pair') state.browse.pairId = event.target.value;
    if (filter === 'language') state.browse.language = event.target.value;
    if (filter === 'century') state.browse.century = event.target.value;
    updateBrowseResults();
  });

  window.addEventListener('hashchange', () => renderRoute());

  try {
    state.pairs = await store.pairIndex();
    if (!state.pairs.length) throw new Error('The language-pair index is empty.');
    await ensurePair(settings.pair);
    state.route = parseHash(location.hash);
    await renderRoute();
    window.lwApp = { state, store };
  } catch (error) {
    showError(error && error.message ? error.message : String(error));
  }
}
