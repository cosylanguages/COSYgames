// Question generation and scoring. No DOM, no storage: every function is pure
// apart from the injected pseudo-random generator, which makes sessions
// reproducible (daily challenges, tests).

import { answerVariants, normalizeAnswer } from './normalize.js';
import { centuryKey, headwordOf } from './schema.js';

export const MODE_CONFIG = {
  type: { id: 'type', questions: 10, answer: 'type', timed: false },
  choice: { id: 'choice', questions: 10, answer: 'choice', timed: false },
  language: { id: 'language', questions: 10, answer: 'language', multiPair: true },
  match: { id: 'match', boards: 4, pairsPerBoard: 5, answer: 'match' },
  speed: { id: 'speed', seconds: 60, answer: 'choice', endless: true },
  survival: { id: 'survival', lives: 1, answer: 'choice', endless: true },
  endless: { id: 'endless', answer: 'choice', endless: true },
  daily: { id: 'daily', questions: 10, answer: 'choice', daily: true },
  category: { id: 'category', questions: 10, answer: 'choice', category: true },
  linguist: { id: 'linguist', questions: 10, answer: 'mixed', linguist: true },
};

export const LINGUIST_KINDS = ['type', 'language', 'century', 'path', 'choice'];

// Small, fast, deterministic PRNG. Same seed -> same session.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(value) {
  let hash = 2166136261;
  const text = String(value);
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function shuffle(items, rng) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function filterEntries(entries, filters = {}) {
  const categories = filters.categories || [];
  const difficulties = filters.difficulties || [];
  return entries.filter((entry) => {
    if (categories.length && !entry.categories.some((c) => categories.includes(c))) return false;
    if (difficulties.length && !difficulties.includes(entry.difficulty)) return false;
    return true;
  });
}

export function displayOriginal(entry) {
  return entry.original_script || entry.original_word;
}

function pickDistractors(entry, pool, count, rng, excludeIds = new Set(), excludeValues = new Set()) {
  const target = normalizeAnswer(displayOriginal(entry));
  const candidates = pool.filter((other) => {
    if (other.id === entry.id || excludeIds.has(other.id)) return false;
    const value = normalizeAnswer(displayOriginal(other));
    return value !== target && !excludeValues.has(value);
  });
  const score = (other) => {
    let value = rng();
    if (other.part_of_speech === entry.part_of_speech) value += 2;
    if (other.theme === entry.theme) value += 1.5;
    if (other.difficulty === entry.difficulty) value += 0.5;
    return value;
  };
  return candidates
    .map((other) => ({ other, value: score(other) }))
    .sort((a, b) => b.value - a.value)
    .slice(0, count)
    .map((item) => item.other);
}

// Filtered pools can be tiny (one category, a small pair). Fall back to the
// wider pool so a multiple-choice question never shows fewer than four options.
function choiceOptions(entry, pool, rng, count = 4, fallbackPool = pool) {
  const correct = displayOriginal(entry);
  const chosen = [];
  const chosenIds = new Set();
  const chosenValues = new Set([normalizeAnswer(correct)]);
  for (const source of [pool, fallbackPool]) {
    if (chosen.length >= count - 1) break;
    const distractors = pickDistractors(
      entry,
      source,
      count - 1 - chosen.length,
      rng,
      chosenIds,
      chosenValues,
    );
    for (const other of distractors) {
      chosen.push(other);
      chosenIds.add(other.id);
      chosenValues.add(normalizeAnswer(displayOriginal(other)));
    }
  }
  return shuffle([correct, ...chosen.map(displayOriginal)], rng).map((value) => ({ value, label: value }));
}

function choiceOptionsFrom(entry, pool, rng, count, allEntries, valueOf, labelOf) {
  const target = valueOf(entry);
  const values = new Set([target]);
  const options = [{ value: target, label: labelOf(target) }];
  const candidates = shuffle(pool, rng).concat(shuffle(allEntries, rng));
  for (const other of candidates) {
    if (options.length >= count) break;
    const value = valueOf(other);
    if (!value || values.has(value)) continue;
    values.add(value);
    options.push({ value, label: labelOf(value) });
  }
  return shuffle(options, rng);
}

function centuryQuestion(entry, pool, rng, allEntries) {
  const answer = centuryKey(entry);
  const centuries = [...new Set(allEntries.map(centuryKey).filter(Boolean))].filter((value) => value !== answer);
  if (!answer || centuries.length < 3) return null;
  const values = shuffle([answer, ...shuffle(centuries, rng).slice(0, 3)], rng);
  return {
    kind: 'century',
    entryId: entry.id,
    prompt: headwordOf(entry),
    answer,
    options: values.map((value) => ({ value, label: value })),
  };
}

function pathQuestion(entry) {
  if (entry.direct_or_indirect !== 'direct' && entry.direct_or_indirect !== 'indirect') return null;
  return {
    kind: 'path',
    entryId: entry.id,
    prompt: headwordOf(entry),
    answer: entry.direct_or_indirect,
    options: [
      { value: 'direct', label: 'direct' },
      { value: 'indirect', label: 'indirect' },
    ],
  };
}

export function makeQuestion(entry, pool, rng, kind = 'choice', allEntries = pool) {
  if (kind === 'century') {
    return centuryQuestion(entry, pool, rng, allEntries) || makeQuestion(entry, pool, rng, 'choice', allEntries);
  }
  if (kind === 'path') {
    return pathQuestion(entry) || makeQuestion(entry, pool, rng, 'choice', allEntries);
  }
  if (kind === 'language') {
    const correct = entry.source_language;
    const languages = [...new Set(allEntries.map((item) => item.source_language))]
      .filter((language) => language !== correct);
    const distractors = shuffle(languages, rng).slice(0, 3);
    return {
      kind: 'language',
      entryId: entry.id,
      prompt: headwordOf(entry),
      answer: correct,
      options: shuffle([correct, ...distractors], rng).map((value) => ({ value, label: value })),
    };
  }
  if (kind === 'type') {
    return {
      kind: 'type',
      entryId: entry.id,
      prompt: headwordOf(entry),
      answer: entry.original_word,
      answerVariants: answerVariants(entry),
      options: [],
    };
  }
  return {
    kind: 'choice',
    entryId: entry.id,
    prompt: headwordOf(entry),
    answer: displayOriginal(entry),
    options: choiceOptions(entry, pool, rng, 4, allEntries),
  };
}

export function makeMatchBoard(entries, rng, size = 5) {
  const picked = entries.slice(0, size);
  const left = picked.map((entry) => ({ entryId: entry.id, label: headwordOf(entry) }));
  const right = shuffle(
    picked.map((entry) => ({ entryId: entry.id, label: displayOriginal(entry) })),
    rng,
  );
  return {
    kind: 'match',
    entryId: picked[0].id,
    prompt: '',
    left,
    right,
    answer: picked.map((entry) => entry.id),
  };
}

function takeCycling(pool, count, rng) {
  if (!pool.length) return [];
  const out = [];
  let bag = [];
  while (out.length < count) {
    if (!bag.length) bag = shuffle(pool, rng);
    out.push(bag.pop());
  }
  return out;
}

// Builds the question queue for a session. `entries` must already be filtered.
export function buildQuestions({ entries, mode, rng = Math.random, filters = {}, count, allEntries = entries }) {
  const config = MODE_CONFIG[mode] || MODE_CONFIG.choice;
  const pool = filterEntries(entries, filters);
  if (!pool.length) return [];

  if (config.answer === 'mixed') {
    const total = Math.min(count || config.questions || 10, config.questions || 10);
    const picks = takeCycling(pool, total, rng);
    const centuryEntry = pool.find((entry) => centuryKey(entry));
    return picks.map((entry, index) => {
      const kind = LINGUIST_KINDS[index % LINGUIST_KINDS.length];
      // A mixed round must still contain a dated entry when the random draw
      // lands only on undated records.
      if (kind === 'century' && !centuryKey(entry) && centuryEntry) entry = centuryEntry;
      return makeQuestion(entry, pool, rng, kind, allEntries);
    });
  }

  if (config.answer === 'match') {
    const boards = Math.min(count || config.boards, Math.max(1, Math.floor(pool.length / 3)));
    const picks = takeCycling(pool, boards * config.pairsPerBoard, rng);
    const questions = [];
    for (let i = 0; i < boards; i += 1) {
      const slice = picks.slice(i * config.pairsPerBoard, (i + 1) * config.pairsPerBoard);
      if (slice.length >= 3) questions.push(makeMatchBoard(slice, rng, slice.length));
    }
    return questions;
  }

  const wanted = config.daily
    ? Math.min(config.questions, pool.length)
    : config.endless
      ? Math.min(120, Math.max(24, pool.length * 4))
      : Math.min(count || config.questions, pool.length);
  const picks = takeCycling(pool, wanted, rng);
  const kind = config.answer;
  return picks.map((entry) => makeQuestion(entry, pool, rng, kind, allEntries));
}

export function isQuestionCorrect(question, entry, response) {
  if (question.kind === 'type') {
    return answerVariants(entry).includes(normalizeAnswer(response));
  }
  if (question.kind === 'language') {
    return String(response) === question.answer;
  }
  if (question.kind === 'match') {
    return false; // match boards score per pair in the UI
  }
  return String(response) === question.answer;
}

export function pointsFor({ correct, elapsedMs = 0, streak = 0 }) {
  if (!correct) return 0;
  const speedBonus = elapsedMs > 0 && elapsedMs < 3000 ? 5 : elapsedMs > 0 && elapsedMs < 6000 ? 3 : 0;
  const streakBonus = Math.min(streak, 5) * 2;
  return 10 + speedBonus + streakBonus;
}
