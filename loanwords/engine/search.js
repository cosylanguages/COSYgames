// In-memory search index. A few hundred entries fit comfortably in memory, so
// the index is rebuilt when a dataset is loaded and queries are plain scans
// (microseconds). This keeps search instant and works offline.

import { foldText, transliterateHeadword } from './normalize.js';
import { headwordOf, meaningOf } from './schema.js';

const SEARCH_FIELDS = [
  'headword',
  'russian',
  'original_word',
  'original_script',
  'transliteration',
  'source_language',
  'meaning_headword',
  'meaning_in_russian',
  'meaning_original',
  'etymology_summary',
  'century_of_borrowing',
  'intermediate_language',
  'part_of_speech',
];

function haystackFor(entry) {
  const parts = [];
  for (const field of SEARCH_FIELDS) {
    if (typeof entry[field] === 'string') parts.push(entry[field]);
  }
  const headword = headwordOf(entry);
  parts.push(...(entry.categories || []), entry.difficulty, entry.theme, meaningOf(entry), transliterateHeadword(headword));
  return foldText(parts.join(' '));
}

export function buildSearchIndex(entries) {
  return entries.map((entry) => ({
    entry,
    hay: haystackFor(entry),
    headword: foldText(headwordOf(entry)),
    headwordTranslit: foldText(transliterateHeadword(headwordOf(entry))),
    original: foldText(entry.original_word),
  }));
}

export function searchEntries(index, query = '', filters = {}) {
  const tokens = foldText(query).split(/\s+/).filter(Boolean);
  const categories = filters.categories || [];
  const difficulties = filters.difficulties || [];
  const language = filters.language || '';
  const century = foldText(filters.century || '');

  const matches = index.filter(({ entry, hay }) => {
    if (language && entry.source_language_code !== language) return false;
    if (difficulties.length && !difficulties.includes(entry.difficulty)) return false;
    if (categories.length && !entry.categories.some((c) => categories.includes(c))) return false;
    if (century && !foldText(entry.century_of_borrowing).includes(century)) return false;
    return tokens.every((token) => hay.includes(token));
  });

  if (!tokens.length) return matches.map((match) => match.entry);

  const score = ({ headword, headwordTranslit, original }) => {
    const needle = tokens.join(' ');
    if (headword === needle) return 0;
    if (headword.startsWith(needle)) return 1;
    if (headwordTranslit === needle) return 2;
    if (headwordTranslit.startsWith(needle)) return 3;
    if (original === needle) return 4;
    if (original.startsWith(needle)) return 5;
    if (headword.includes(needle)) return 6;
    if (original.includes(needle)) return 7;
    return 8;
  };
  return matches
    .map((match) => ({ match, rank: score(match) }))
    .sort((a, b) => a.rank - b.rank || headwordOf(a.match.entry).localeCompare(headwordOf(b.match.entry)))
    .map((item) => item.match.entry);
}

export function facets(index) {
  const categories = new Map();
  const difficulties = new Map();
  const languages = new Map();
  const centuries = new Map();
  for (const { entry } of index) {
    for (const category of entry.categories || []) categories.set(category, (categories.get(category) || 0) + 1);
    difficulties.set(entry.difficulty, (difficulties.get(entry.difficulty) || 0) + 1);
    const languageKey = `${entry.source_language_code}|${entry.source_language}`;
    languages.set(languageKey, (languages.get(languageKey) || 0) + 1);
    const century = (entry.century_of_borrowing.match(/\d{1,2}(?:st|nd|rd|th)?\s+century/i) || [])[0];
    if (century) centuries.set(century.toLowerCase(), (centuries.get(century.toLowerCase()) || 0) + 1);
  }
  const byCount = (map) => [...map.entries()].sort((a, b) => b[1] - a[1]);
  return {
    categories: byCount(categories).map(([value, count]) => ({ value, count })),
    difficulties: byCount(difficulties).map(([value, count]) => ({ value, count })),
    languages: byCount(languages).map(([value, count]) => {
      const [code, label] = value.split('|');
      return { value: code, label, count };
    }),
    centuries: byCount(centuries).map(([value, count]) => ({ value, count })),
  };
}
