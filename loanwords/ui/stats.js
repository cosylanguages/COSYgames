import { escapeHtml, formatMs, formatPercent } from './dom.js';
import { categoryLabel, pairTitle } from './components.js';
import {
  accuracy,
  averageResponseMs,
  favoriteCategories,
  isMastered,
  masteredLanguages,
} from '../engine/stats.js';
import { headwordOf } from '../engine/schema.js';

export function renderStats({ profile, pairs, pairEntries, entryById, t }) {
  const mastered = Object.entries(profile.words || {})
    .filter(([, word]) => isMastered(word))
    .map(([id]) => entryById.get(id))
    .filter(Boolean);
  const languages = masteredLanguages(profile, pairEntries);
  const favorites = favoriteCategories(profile, 4);
  const daily = [...(profile.leaderboard || [])].slice(0, 10);

  return `<section class="lw-stack" aria-labelledby="lw-stats-title">
    <div>
      <p class="lw-eyebrow">${escapeHtml(t('stats_eyebrow', null, 'Your progress'))}</p>
      <h1 class="lw-h1" id="lw-stats-title">${escapeHtml(t('stats_title', null, 'Statistics'))}</h1>
      <p class="lw-lead">${escapeHtml(t('stats_subtitle', null, 'Everything is stored on this device. Clearing browser data clears the profile.'))}</p>
    </div>

    <div class="lw-stats-grid">
      <div class="lw-stat"><strong>${profile.games || 0}</strong><span>${escapeHtml(t('stats_games', null, 'Games played'))}</span></div>
      <div class="lw-stat"><strong>${formatPercent(accuracy(profile))}</strong><span>${escapeHtml(t('stats_accuracy', null, 'Accuracy'))}</span></div>
      <div class="lw-stat"><strong>${escapeHtml(formatMs(averageResponseMs(profile)))}</strong><span>${escapeHtml(t('stats_avg_time', null, 'Average response'))}</span></div>
      <div class="lw-stat"><strong>${profile.bestStreak || 0}</strong><span>${escapeHtml(t('stats_best_streak', null, 'Best streak'))}</span></div>
      <div class="lw-stat"><strong>${mastered.length}</strong><span>${escapeHtml(t('stats_mastered_words', null, 'Mastered words'))}</span></div>
      <div class="lw-stat"><strong>${languages.length}</strong><span>${escapeHtml(t('stats_mastered_languages', null, 'Mastered languages'))}</span></div>
    </div>

    <div class="lw-detail-grid">
      <section class="lw-card lw-stack" aria-labelledby="lw-fav-title">
        <h2 class="lw-h3" id="lw-fav-title">${escapeHtml(t('stats_favorite', null, 'Favourite categories'))}</h2>
        ${favorites.length
          ? `<table class="lw-table"><thead><tr><th>${escapeHtml(t('stats_category', null, 'Category'))}</th><th>${escapeHtml(t('stats_seen', null, 'Seen'))}</th><th>${escapeHtml(t('stats_correct', null, 'Correct'))}</th></tr></thead>
            <tbody>${favorites.map((row) => `<tr><td>${escapeHtml(categoryLabel(row.category, t))}</td><td>${row.seen}</td><td>${row.correct}</td></tr>`).join('')}</tbody></table>`
          : `<p class="lw-small">${escapeHtml(t('stats_none', null, 'No sessions yet. Play a round and the profile fills in.'))}</p>`}
      </section>

      <section class="lw-card lw-stack" aria-labelledby="lw-mastery-title">
        <h2 class="lw-h3" id="lw-mastery-title">${escapeHtml(t('stats_mastery', null, 'Mastery'))}</h2>
        <p class="lw-small">${escapeHtml(t('stats_mastery_note', null, 'A word is mastered after 3 correct answers with at least 75% accuracy. A pair is mastered when 80% of its words are.'))}</p>
        ${mastered.length
          ? `<div class="lw-chips">${mastered.slice(0, 24).map((entry) => `<button class="lw-chip" type="button" data-action="open-entry" data-pair="${escapeHtml(entry.pair || '')}" data-entry="${escapeHtml(entry.id)}">${escapeHtml(headwordOf(entry))}</button>`).join('')}</div>`
          : `<p class="lw-small">${escapeHtml(t('stats_no_mastery', null, 'No mastered words yet.'))}</p>`}
        ${languages.length
          ? `<ul class="lw-summary-list">${languages.map((row) => {
              const pair = pairs.find((item) => item.id === row.pairId);
              return `<li><span>${escapeHtml(pair ? pairTitle(pair) : row.pairId)}</span><span>${row.mastered}/${row.total}</span></li>`;
            }).join('')}</ul>`
          : ''}
      </section>
    </div>

    <section class="lw-card lw-stack" aria-labelledby="lw-board-title">
      <h2 class="lw-h3" id="lw-board-title">${escapeHtml(t('stats_leaderboard', null, 'Daily leaderboard'))}</h2>
      ${daily.length
        ? `<table class="lw-table"><thead><tr><th>#</th><th>${escapeHtml(t('results_score', null, 'Score'))}</th><th>${escapeHtml(t('results_correct', null, 'Correct'))}</th><th>${escapeHtml(t('results_date', null, 'Date'))}</th></tr></thead>
          <tbody>${daily.map((row, index) => `<tr><td>${index + 1}</td><td>${row.score}</td><td>${row.correct}/${row.answers}</td><td>${escapeHtml(row.date)}</td></tr>`).join('')}</tbody></table>`
        : `<p class="lw-small">${escapeHtml(t('stats_no_daily', null, 'No daily challenge results yet.'))}</p>`}
      <p class="lw-small">${escapeHtml(t('stats_leaderboard_note', null, 'Scores are stored on this device only. There is no account and no server.'))}</p>
    </section>

    <div class="lw-row">
      <button class="lw-btn secondary" type="button" data-action="open-setup">${escapeHtml(t('stats_play', null, 'Play a round'))}</button>
      <button class="lw-btn danger small" type="button" data-action="reset-stats">${escapeHtml(t('stats_reset', null, 'Reset statistics'))}</button>
    </div>
  </section>`;
}
