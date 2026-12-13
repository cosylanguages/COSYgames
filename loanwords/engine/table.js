// Table mode: one native host reads the headword, the table guesses the source.
// The engine is pure so the host/table/reveal flow can be unit-tested without a
// browser. Only verified, undisputed entries are eligible.

import { filterEntries, makeQuestion, shuffle } from './quiz.js';
import { centuryKey, headwordOf } from './schema.js';
import { transliterateHeadword } from './normalize.js';

export const TABLE_MODES = ['language', 'origin', 'path'];
export const TABLE_COUNTS = [5, 10, 15];

export function tableEligible(entry) {
  const verification = entry && entry.verification;
  return Boolean(
    entry
    && entry.verified === true
    && entry.disputed !== true
    && verification
    && verification.status === 'verified'
    && Array.isArray(entry.sources)
    && entry.sources.length >= 2,
  );
}

export function tablePool(entries, { mode = 'origin', filters = {} } = {}) {
  return filterEntries(entries || [], filters)
    .filter(tableEligible)
    .filter((entry) => mode !== 'century' || Boolean(centuryKey(entry)));
}

export function buildGroupDeck({ entries, count = 10, rng = Math.random } = {}) {
  const pool = (entries || []).filter(tableEligible);
  if (!pool.length) return [];
  const wanted = Math.max(1, Math.min(Number(count) || 10, pool.length));
  return shuffle(pool, rng).slice(0, wanted);
}

export function buildTableDeck({
  entries,
  allEntries = entries,
  languageEntries = allEntries,
  mode = 'origin',
  count = 10,
  filters = {},
  rng = Math.random,
} = {}) {
  const pool = tablePool(entries, { mode, filters });
  if (!pool.length) return [];
  const wanted = Math.max(1, Math.min(Number(count) || 10, pool.length));
  return shuffle(pool, rng).slice(0, wanted).map((entry) => {
    const kind = mode === 'origin' ? 'choice' : mode;
    const question = makeQuestion(entry, pool, rng, kind, kind === 'language' ? languageEntries : allEntries);
    return {
      entryId: entry.id,
      kind: question.kind,
      prompt: headwordOf(entry),
      transliteration: transliterateHeadword(headwordOf(entry)),
      answer: question.answer,
      options: question.options,
    };
  });
}

export function tableScore(round, response) {
  return String(response) === String(round.answer);
}

export function tableSummary({ table = 0, host = 0, correct = 0, answers = 0 } = {}) {
  return {
    table,
    host,
    correct,
    answers,
    winner: table === host ? 'draw' : table > host ? 'table' : 'host',
  };
}
