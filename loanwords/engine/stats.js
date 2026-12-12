// Learner profile: statistics, mastery and the device-local daily leaderboard.
// All functions operate on a plain object so they can be unit-tested without a
// browser. Persistence is a thin adapter over localStorage.

export const PROFILE_KEY = 'cosygames_loanwords_profile_v1';
export const MASTERY_CORRECT = 3;
export const MASTERY_RATIO = 0.75;
export const LANGUAGE_MASTERY_RATIO = 0.8;
export const LANGUAGE_MASTERY_MIN_ENTRIES = 5;

export function emptyProfile() {
  return {
    version: 1,
    games: 0,
    answers: 0,
    correct: 0,
    responseMs: 0,
    bestStreak: 0,
    currentStreak: 0,
    lastPlayed: null,
    words: {},
    categories: {},
    languages: {},
    pairs: {},
    daily: {},
    leaderboard: [],
    settings: { pair: 'russian-english', mode: 'choice', theme: 'all', difficulty: 'all' },
  };
}

function bucket(map, key) {
  if (!map[key]) map[key] = { seen: 0, correct: 0 };
  return map[key];
}

export function recordAnswer(profile, { entry, pairId, correct, elapsedMs = 0 }) {
  profile.answers += 1;
  profile.responseMs += Math.max(0, Number(elapsedMs) || 0);
  const word = profile.words[entry.id] || {
    pair: pairId,
    seen: 0,
    correct: 0,
    wrong: 0,
    streak: 0,
    lastSeen: null,
  };
  word.seen += 1;
  word.lastSeen = new Date().toISOString();
  if (correct) {
    profile.correct += 1;
    profile.currentStreak += 1;
    word.correct += 1;
    word.streak += 1;
    profile.bestStreak = Math.max(profile.bestStreak, profile.currentStreak);
  } else {
    profile.currentStreak = 0;
    word.wrong += 1;
    word.streak = 0;
  }
  profile.words[entry.id] = word;

  bucket(profile.categories, entry.theme).seen += 1;
  if (correct) bucket(profile.categories, entry.theme).correct += 1;
  bucket(profile.languages, entry.source_language_code).seen += 1;
  if (correct) bucket(profile.languages, entry.source_language_code).correct += 1;

  if (pairId) {
    const pair = profile.pairs[pairId] || { games: 0, answers: 0, correct: 0, responseMs: 0, bestScore: 0 };
    pair.answers += 1;
    if (correct) pair.correct += 1;
    pair.responseMs += Math.max(0, Number(elapsedMs) || 0);
    profile.pairs[pairId] = pair;
  }
  return profile;
}

export function recordGame(profile, { pairId, mode, score = 0, correct = 0, answers = 0, dailyKey = '' }) {
  profile.games += 1;
  profile.lastPlayed = new Date().toISOString();
  if (pairId) {
    const pair = profile.pairs[pairId] || { games: 0, answers: 0, correct: 0, responseMs: 0, bestScore: 0 };
    pair.games += 1;
    pair.bestScore = Math.max(pair.bestScore || 0, score);
    profile.pairs[pairId] = pair;
  }
  if (dailyKey) {
    const day = profile.daily[dailyKey] || { plays: 0, bestScore: 0, bestCorrect: 0, answers: 0 };
    day.plays += 1;
    day.bestScore = Math.max(day.bestScore, score);
    day.bestCorrect = Math.max(day.bestCorrect, correct);
    day.answers = Math.max(day.answers, answers);
    profile.daily[dailyKey] = day;
    profile.leaderboard.push({
      date: dailyKey.split('|')[0],
      dailyKey,
      pairId: pairId || '',
      score,
      correct,
      answers,
      mode,
      at: new Date().toISOString(),
    });
    profile.leaderboard.sort((a, b) => b.score - a.score || b.correct - a.correct);
    profile.leaderboard = profile.leaderboard.slice(0, 20);
  }
  return profile;
}

export function accuracy(profile) {
  if (!profile.answers) return 0;
  return profile.correct / profile.answers;
}

export function averageResponseMs(profile) {
  if (!profile.answers) return 0;
  return Math.round(profile.responseMs / profile.answers);
}

export function averageAnswerMs(log = []) {
  const answered = log.filter((row) => Number.isFinite(Number(row.elapsedMs)));
  if (!answered.length) return 0;
  return Math.round(answered.reduce((sum, row) => sum + Number(row.elapsedMs), 0) / answered.length);
}

export function isMastered(word) {
  if (!word || word.correct < MASTERY_CORRECT) return false;
  return word.correct / Math.max(1, word.correct + word.wrong) >= MASTERY_RATIO;
}

export function masteredWords(profile) {
  return Object.entries(profile.words)
    .filter(([, word]) => isMastered(word))
    .map(([id]) => id);
}

export function masteredLanguages(profile, pairEntries) {
  // pairEntries: { [pairId]: [{id}, ...] }
  const mastered = new Set(masteredWords(profile));
  const out = [];
  for (const [pairId, entries] of Object.entries(pairEntries || {})) {
    if (!Array.isArray(entries) || entries.length < LANGUAGE_MASTERY_MIN_ENTRIES) continue;
    const done = entries.filter((entry) => mastered.has(entry.id)).length;
    if (done / entries.length >= LANGUAGE_MASTERY_RATIO) {
      out.push({ pairId, mastered: done, total: entries.length });
    }
  }
  return out;
}

export function favoriteCategories(profile, limit = 3) {
  return Object.entries(profile.categories)
    .sort((a, b) => b[1].seen - a[1].seen || b[1].correct - a[1].correct)
    .slice(0, limit)
    .map(([category, stats]) => ({ category, ...stats }));
}

export function dailyLeaderboard(profile, dateKey) {
  return profile.leaderboard.filter((row) => !dateKey || row.date === dateKey).slice(0, 10);
}

function storageOrNull(storage) {
  if (storage) return storage;
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch (error) {
    return null;
  }
}

export function loadProfile(storage) {
  const store = storageOrNull(storage);
  if (!store) return emptyProfile();
  try {
    const raw = store.getItem(PROFILE_KEY);
    if (!raw) return emptyProfile();
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 1) return emptyProfile();
    const profile = { ...emptyProfile(), ...parsed };
    profile.settings = { ...emptyProfile().settings, ...(parsed.settings || {}) };
    return profile;
  } catch (error) {
    return emptyProfile();
  }
}

export function saveProfile(profile, storage) {
  const store = storageOrNull(storage);
  if (!store) return false;
  try {
    store.setItem(PROFILE_KEY, JSON.stringify(profile));
    return true;
  } catch (error) {
    return false;
  }
}

export function resetProfile(storage) {
  const store = storageOrNull(storage);
  if (!store) return false;
  try {
    store.removeItem(PROFILE_KEY);
    return true;
  } catch (error) {
    return false;
  }
}
