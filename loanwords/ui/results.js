import { escapeHtml, formatMs, formatPercent } from './dom.js';
import { badgesFor, languageLabel, pairTitle } from './components.js';
import { averageAnswerMs } from '../engine/stats.js';
import { headwordOf } from '../engine/schema.js';

function headline(result, t) {
  const ratio = result.answers ? result.correct / result.answers : 0;
  if (ratio >= 0.9) return t('results_good', null, 'Outstanding — you know your loanwords.');
  if (ratio >= 0.6) return t('results_ok', null, 'Solid work. The details are worth a second look.');
  return t('results_low', null, 'Every etymology card is a small history lesson. Try again.');
}

export function renderResults({ result, pair, entryById, t, isBest, dailyRows }) {
  const accuracy = result.answers ? result.correct / result.answers : 0;
  const avgMs = averageAnswerMs(result.log);
  const review = result.log
    .map((row) => {
      const entry = entryById.get(row.entryId);
      if (!entry) return '';
      return `<div class="lw-review-item">
        <div>
          <div class="lw-review-word">${row.correct ? '✓' : '✗'} ${escapeHtml(headwordOf(entry))}</div>
          <div class="lw-review-source">${escapeHtml(languageLabel(entry.source_language_code || entry.source_language, entry.source_language))} · ${escapeHtml(entry.original_script)}</div>
        </div>
        <button class="lw-btn ghost small" type="button" data-action="open-entry" data-pair="${escapeHtml(pair ? pair.id : '')}" data-entry="${escapeHtml(entry.id)}">${escapeHtml(t('results_open', null, 'Open card'))}</button>
      </div>`;
    })
    .join('');

  const leaderboard = dailyRows && dailyRows.length
    ? `<section class="lw-card lw-stack" aria-labelledby="lw-board-title">
        <h2 class="lw-h3" id="lw-board-title">${escapeHtml(t('stats_leaderboard', null, 'Daily leaderboard'))}</h2>
        <table class="lw-table">
          <thead><tr><th>#</th><th>${escapeHtml(t('results_score', null, 'Score'))}</th><th>${escapeHtml(t('results_correct', null, 'Correct'))}</th><th>${escapeHtml(t('results_date', null, 'Date'))}</th></tr></thead>
          <tbody>${dailyRows.map((row, index) => `<tr><td>${index + 1}</td><td>${row.score}</td><td>${row.correct}/${row.answers}</td><td>${escapeHtml(row.date)}</td></tr>`).join('')}</tbody>
        </table>
        <p class="lw-small">${escapeHtml(t('stats_leaderboard_note', null, 'Scores are stored on this device only. There is no account and no server.'))}</p>
      </section>`
    : '';

  return `<section class="lw-stack" aria-labelledby="lw-results-title">
    <div class="lw-results-hero">
      <p class="lw-eyebrow">${escapeHtml(pair ? pairTitle(pair) : '')} · ${escapeHtml(t(`mode.${result.mode}.name`, null, result.mode))}</p>
      <h1 class="lw-h1" id="lw-results-title">${escapeHtml(t('results_title', null, 'Session complete'))}</h1>
      ${isBest ? `<p class="lw-badge good">${escapeHtml(t('results_new_best', null, 'New personal best'))}</p>` : ''}
      <p class="lw-score-big">${result.score}</p>
      <p class="lw-lead" style="margin:0 auto">${escapeHtml(headline(result, t))}</p>
    </div>

    <div class="lw-metrics">
      <div class="lw-metric"><strong>${formatPercent(accuracy)}</strong><span>${escapeHtml(t('results_accuracy', null, 'Accuracy'))}</span></div>
      <div class="lw-metric"><strong>${result.correct}/${result.answers}</strong><span>${escapeHtml(t('results_correct', null, 'Correct'))}</span></div>
      <div class="lw-metric"><strong>${escapeHtml(formatMs(avgMs))}</strong><span>${escapeHtml(t('results_avg_time', null, 'Average response'))}</span></div>
      <div class="lw-metric"><strong>${result.bestStreak}</strong><span>${escapeHtml(t('results_best_streak', null, 'Best streak'))}</span></div>
      <div class="lw-metric"><strong>${escapeHtml(formatMs(result.durationMs))}</strong><span>${escapeHtml(t('results_duration', null, 'Time played'))}</span></div>
    </div>

    <div class="lw-row">
      <button class="lw-btn" type="button" data-action="replay">${escapeHtml(t('results_replay', null, 'Play again'))}</button>
      <button class="lw-btn secondary" type="button" data-action="open-setup">${escapeHtml(t('results_settings', null, 'Change settings'))}</button>
      <button class="lw-btn ghost" type="button" data-action="home">${escapeHtml(t('results_home', null, 'Back to home'))}</button>
    </div>

    ${review ? `<section class="lw-card lw-stack" aria-labelledby="lw-review-title">
      <h2 class="lw-h3" id="lw-review-title">${escapeHtml(t('results_review', null, 'This session'))}</h2>
      <div class="lw-review">${review}</div>
    </section>` : ''}

    ${leaderboard}
  </section>`;
}
