// Daily challenge: the same date and pair always produce the same questions on
// every device, so players can compare scores without a server.

import { buildQuestions, hashString, mulberry32 } from './quiz.js';

export function dateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function dailySeed(key, pairId) {
  return hashString(`${key}|${pairId}`);
}

export function dailyQuestions(entries, key, pairId, count = 10, allEntries = entries) {
  const rng = mulberry32(dailySeed(key, pairId));
  return buildQuestions({ entries, mode: 'daily', rng, count, allEntries });
}

export function dailyChallengeKey(key, pairId) {
  return `${key}|${pairId}`;
}

export function msUntilTomorrow(now = new Date()) {
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return tomorrow.getTime() - now.getTime();
}
