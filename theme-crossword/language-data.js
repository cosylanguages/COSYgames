/**
 * theme-crossword/language-data.js
 * Optional COSYdictionary vocabulary loader for the non-English theme crosswords.
 */
(function (root) {
  'use strict';

  const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const LEVEL_ORDER = LEVELS.reduce(function (map, level, index) {
    map[level] = index;
    return map;
  }, {});

  const indexCache = new Map();
  const fileCache = new Map();
  const themeCache = new Map();

  function apiBase() {
    return root.COSY_DICTIONARY_BASE || 'https://cosylanguages.github.io/COSYdictionary/vocabulary';
  }

  function getLanguage(code) {
    const list = root.THEME_CROSSWORD_LANGUAGES || [];
    return list.find(function (lang) { return lang.code === code; }) || null;
  }

  function fetchJson(url, timeout) {
    return new Promise(function (resolve) {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = controller ? setTimeout(function () { controller.abort(); }, timeout || 12000) : null;
      fetch(url, controller ? { signal: controller.signal } : {})
        .then(function (response) {
          if (!response.ok) throw new Error('HTTP ' + response.status);
          return response.json();
        })
        .then(function (json) { resolve(json); })
        .catch(function () { resolve(null); })
        .then(function () { if (timer) clearTimeout(timer); });
    });
  }

  function normalizeLevel(value) {
    const match = String(value || '').toUpperCase().match(/\b([A-C][12])\b/);
    return match ? match[1] : 'A1';
  }

  function levelOfPath(path) {
    return normalizeLevel(String(path || '').split('/')[0]);
  }

  function pathMatches(path, patterns) {
    const parts = String(path || '').toLowerCase().split('/');
    const base = parts[parts.length - 1].replace(/\.json$/, '');
    return patterns.some(function (pattern) {
      const p = String(pattern).toLowerCase();
      return parts.indexOf(p) !== -1 || base === p || base.indexOf(p) !== -1;
    });
  }

  function normalizeWord(value, lang) {
    let text = String(value || '').normalize('NFC').toUpperCase();
    if (lang === 'el') {
      // Greek answers conventionally drop the tonos in uppercase, while
      // diaeresis remains meaningful (προϊόν / προιον are different words).
      text = text.normalize('NFD').replace(/\u0301/g, '').normalize('NFC');
    }
    return text.replace(/[^\p{L}\p{M}]/gu, '');
  }

  function definitionFor(entry) {
    const views = entry && entry.cefr_views;
    if (views && typeof views === 'object') {
      const candidates = [normalizeLevel(entry.level)].concat(LEVELS);
      for (let i = 0; i < candidates.length; i++) {
        const view = views[candidates[i]];
        const defs = view && view.definitions;
        if (Array.isArray(defs) && defs.length) {
          const first = defs[0];
          const text = typeof first === 'string' ? first : first && first.text;
          if (text && text.indexOf('<') === -1 && text.indexOf('>') === -1) return text;
        }
      }
    }
    const direct = entry && entry.definitions;
    if (Array.isArray(direct) && direct.length) {
      const first = direct[0];
      const text = typeof first === 'string' ? first : first && first.text;
      if (text && text.indexOf('<') === -1 && text.indexOf('>') === -1) return text;
    }
    return '';
  }

  function hash(value) {
    let h = 2166136261;
    const text = String(value || '');
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function selectWords(entries, requestedLevel, lang) {
    const reqOrder = LEVEL_ORDER[normalizeLevel(requestedLevel)] || 0;
    const seen = new Set();
    const candidates = [];

    (entries || []).forEach(function (entry) {
      if (!entry || !entry.word) return;
      const raw = String(entry.word).trim();
      if (!/^[\p{L}\p{M}]+(?:[-'’][\p{L}\p{M}]+)*$/u.test(raw)) return;
      const word = normalizeWord(raw, lang);
      if (word.length < 3 || word.length > 16 || seen.has(word)) return;
      const clue = definitionFor(entry);
      if (!clue) return;
      seen.add(word);
      const level = normalizeLevel(entry.level);
      candidates.push({
        word: word,
        clue: clue,
        level: level,
        distance: Math.abs((LEVEL_ORDER[level] || 0) - reqOrder),
        rank: hash(entry.id || word)
      });
    });

    candidates.sort(function (a, b) {
      return a.distance - b.distance || a.rank - b.rank;
    });
    return candidates.slice(0, 20).map(function (item) {
      return { word: item.word, clue: item.clue, level: item.level, source: 'cosydictionary' };
    });
  }

  function loadIndex(lang) {
    if (indexCache.has(lang)) return indexCache.get(lang);
    const promise = fetchJson(apiBase() + '/' + lang + '/index.json').then(function (json) {
      return json && typeof json === 'object' && !Array.isArray(json) ? json : null;
    });
    indexCache.set(lang, promise);
    return promise;
  }

  function loadFile(lang, path) {
    const key = lang + '/' + path;
    if (fileCache.has(key)) return fileCache.get(key);
    const promise = fetchJson(apiBase() + '/' + lang + '/' + path).then(function (json) {
      return Array.isArray(json) ? json : [];
    });
    fileCache.set(key, promise);
    return promise;
  }

  async function loadThemeWords(lang, requestedLevel, themeId) {
    const config = getLanguage(lang);
    if (!config || config.source !== 'cosydictionary') return null;
    const patterns = config.themePaths && config.themePaths[themeId];
    if (!patterns || !patterns.length) return null;

    const cacheKey = [lang, requestedLevel, themeId].join(':');
    if (themeCache.has(cacheKey)) return themeCache.get(cacheKey);

    const promise = (async function () {
      const index = await loadIndex(lang);
      if (!index) return null;

      const reqOrder = LEVEL_ORDER[normalizeLevel(requestedLevel)] || 0;
      const paths = Array.from(new Set(Object.values(index)))
        .filter(function (path) { return pathMatches(path, patterns); })
        .sort(function (a, b) {
          return Math.abs((LEVEL_ORDER[levelOfPath(a)] || 0) - reqOrder) -
            Math.abs((LEVEL_ORDER[levelOfPath(b)] || 0) - reqOrder) ||
            String(a).localeCompare(String(b));
        });
      if (!paths.length) return null;

      const entries = [];
      let widened = false;
      const limit = Math.min(paths.length, 24);
      for (let i = 0; i < limit; i += 6) {
        const batch = paths.slice(i, Math.min(i + 6, limit));
        const files = await Promise.all(batch.map(function (path) { return loadFile(lang, path); }));
        files.forEach(function (file) { entries.push.apply(entries, file); });
        const selected = selectWords(entries, requestedLevel, lang);
        if (selected.length >= 20) {
          const result = { words: selected, source: 'cosydictionary', widened: widened };
          themeCache.set(cacheKey, result);
          return result;
        }
      }

      const selected = selectWords(entries, requestedLevel, lang);
      if (selected.length >= 20) {
        widened = selected.some(function (item) {
          return (LEVEL_ORDER[item.level] || 0) > reqOrder;
        });
        const result = { words: selected, source: 'cosydictionary', widened: widened };
        themeCache.set(cacheKey, result);
        return result;
      }
      return null;
    })();

    themeCache.set(cacheKey, promise);
    return promise;
  }

  root.ThemeCrosswordLanguageData = {
    getLanguage: getLanguage,
    loadThemeWords: loadThemeWords
  };
})(typeof window !== 'undefined' ? window : globalThis);
