import { escapeHtml } from './dom.js';
import { pairCode, pairTitle } from './components.js';
import { hashString, mulberry32 } from '../engine/quiz.js';
import { headwordOf } from '../engine/schema.js';

export const MODES = [
  'choice',
  'type',
  'language',
  'match',
  'speed',
  'survival',
  'endless',
  'daily',
  'category',
  'linguist',
];

const icon = (paths) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

const MODE_ICONS = {
  choice: icon('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/>'),
  type: icon('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h.01M11 10h.01M15 10h.01M17 10h.01M7 14h10"/>'),
  language: icon('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.4 4 5.6 4 9s-1.4 6.6-4 9c-2.6-2.4-4-5.6-4-9s1.4-6.6 4-9z"/>'),
  match: icon('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
  speed: icon('<path d="M13 2 4.5 13.5H11l-1 8.5L19.5 10H13z"/>'),
  survival: icon('<path d="M20.8 5.6a5.4 5.4 0 0 0-7.7 0L12 6.7l-1.1-1.1a5.4 5.4 0 0 0-7.7 7.7L12 22l8.8-8.7a5.4 5.4 0 0 0 0-7.7z"/>'),
  endless: icon('<path d="M8.5 9.5c-1.4-1.4-3.6-1.4-5 0s-1.4 3.6 0 5 3.6 1.4 5 0l7-5c1.4-1.4 3.6-1.4 5 0s1.4 3.6 0 5-3.6 1.4-5 0l-7-5z"/>'),
  daily: icon('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18M8 15h.01M12 15h.01M16 15h.01"/>'),
  category: icon('<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
  linguist: icon('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M8 7h8M8 11h6M8 15h4"/>'),
};

function wordOfDay(entries, pairId, dateKey) {
  if (!entries || !entries.length) return null;
  const rng = mulberry32(hashString(`${dateKey}|${pairId}|word`));
  return entries[Math.floor(rng() * entries.length)];
}

function modeCard(mode, t, disabled) {
  return `<button class="lw-mode" type="button" data-action="start-mode" data-mode="${mode}" ${disabled ? 'disabled' : ''}>
    <span class="lw-mode-icon" aria-hidden="true">${MODE_ICONS[mode]}</span>
    <span class="lw-mode-name">${escapeHtml(t(`mode.${mode}.name`, null, mode))}</span>
    <span class="lw-mode-desc">${escapeHtml(t(`mode.${mode}.desc`, null, ''))}</span>
    <span class="lw-mode-meta">${escapeHtml(t(`mode.${mode}.meta`, null, ''))}</span>
  </button>`;
}

function pairCard(pair, active, t) {
  const available = pair.status === 'available' && pair.entry_count > 0;
  const meta = available
    ? t('pair_entries', { count: pair.entry_count }, `${pair.entry_count} verified entries`)
    : t('pair_soon', null, 'Awaiting verified entries');
  return `<button class="lw-pair ${active ? 'active' : ''}" type="button" data-action="select-pair" data-pair="${escapeHtml(pair.id)}" ${available ? '' : 'disabled'} aria-pressed="${active ? 'true' : 'false'}">
    <span class="lw-pair-code" aria-hidden="true">${escapeHtml(pairCode(pair))}</span>
    <span class="lw-pair-text">
      <span class="lw-pair-name">${escapeHtml(pairTitle(pair))}</span>
      <span class="lw-pair-meta">${escapeHtml(meta)}</span>
    </span>
  </button>`;
}

export function renderHome({ pairs, pair, entries, t, dateKey, dailyState, offline }) {
  const availablePairs = pairs.filter((item) => item.status === 'available' && item.entry_count > 0);
  const word = wordOfDay(entries, pair && pair.id, dateKey);
  const dailyDone = Boolean(dailyState && dailyState.bestScore > 0);
  const canPlay = Boolean(pair && pair.status === 'available' && entries && entries.length);

  const dailyWord = word
    ? `<p class="lw-hero-word">${escapeHtml(headwordOf(word))}</p>
       <p class="lw-small">${escapeHtml(t('home_word_hint', null, 'Do you know where this word came from?'))}</p>`
    : `<p class="lw-hero-word">—</p>
       <p class="lw-small">${escapeHtml(t('home_word_empty', null, 'Choose an available language pair to start.'))}</p>`;

  return `
  <section class="lw-hero">
    <div class="lw-hero-copy">
      <p class="lw-eyebrow">${escapeHtml(t('home_eyebrow', null, 'A table game of language contact · verified etymology'))}</p>
      <h1 class="lw-h1">${escapeHtml(t('home_title', null, 'Guess the Loanword'))}</h1>
      <p class="lw-hero-sub">${escapeHtml(t('home_subtitle', null, 'One native speaker reads the word. The table reconstructs where it came from. Every answer opens a documented etymology.'))}</p>
      <div class="lw-hero-actions">
        <button class="lw-btn" type="button" data-action="open-table" ${canPlay ? '' : 'disabled'}>${escapeHtml(t('home_table_cta', null, 'Play at the table'))}</button>
        <button class="lw-btn secondary" type="button" data-action="start-mode" data-mode="choice" ${canPlay ? '' : 'disabled'}>${escapeHtml(t('home_solo_cta', null, 'Solo practice'))}</button>
        <button class="lw-btn ghost" type="button" data-action="open-browse">${escapeHtml(t('home_cta_browse', null, 'Browse the database'))}</button>
        <button class="lw-btn ghost" type="button" data-action="open-stats">${escapeHtml(t('home_cta_stats', null, 'My statistics'))}</button>
      </div>
      ${offline ? `<p class="lw-small">${escapeHtml(t('offline_notice', null, 'Offline: showing the cached database.'))}</p>` : ''}
    </div>
    <div class="lw-hero-art">
      <div class="lw-hero-art-top">
        <span class="lw-badge" style="background:rgba(255,255,255,.35);border-color:transparent;color:inherit">${escapeHtml(t('home_word_of_day', null, 'Word of the day'))}</span>
        ${dailyWord}
      </div>
      <p class="lw-small">${escapeHtml(pair ? pairTitle(pair) : '')}</p>
    </div>
  </section>

  <section class="lw-daily" aria-labelledby="lw-daily-title">
    <div>
      <h2 class="lw-h3" id="lw-daily-title">${escapeHtml(t('daily_title', null, 'Daily challenge'))}</h2>
      <p class="lw-small">${escapeHtml(t('daily_desc', null, 'The same ten questions for everyone, every day. Your best score is kept on this device.'))}</p>
    </div>
    <div class="lw-row">
      ${dailyDone ? `<span class="lw-badge good">${escapeHtml(t('daily_done', { score: dailyState.bestScore }, `Today: ${dailyState.bestScore} points`))}</span>` : ''}
      <button class="lw-btn" type="button" data-action="start-mode" data-mode="daily" ${canPlay ? '' : 'disabled'}>${escapeHtml(dailyDone ? t('daily_replay', null, 'Play again') : t('daily_play', null, 'Start today’s challenge'))}</button>
    </div>
  </section>

  <section class="lw-section" aria-labelledby="lw-modes-title">
    <div class="lw-section-head">
      <h2 class="lw-h2" id="lw-modes-title">${escapeHtml(t('home_solo_title', null, 'Solo practice'))}</h2>
      <span class="lw-small">${escapeHtml(t('home_modes_note', null, 'Ten ways to practise, one verified database.'))}</span>
    </div>
    <div class="lw-grid">${MODES.map((mode) => modeCard(mode, t, !canPlay && mode !== 'language')).join('')}</div>
  </section>

  <section class="lw-section" aria-labelledby="lw-pairs-title">
    <div class="lw-section-head">
      <h2 class="lw-h2" id="lw-pairs-title">${escapeHtml(t('home_pairs_title', null, 'Language pairs'))}</h2>
      <span class="lw-small">${escapeHtml(t('home_pairs_note', null, 'Every pair is a separate, data-only edition.'))}</span>
    </div>
    <div class="lw-pair-grid">${pairs.map((item) => pairCard(item, pair && item.id === pair.id, t)).join('')}</div>
    ${availablePairs.length < pairs.length
      ? `<p class="lw-small" style="margin-top:.75rem">${escapeHtml(t('home_pairs_soon_note', null, 'Pairs marked as awaiting verification stay hidden from play until every entry has at least two scholarly sources. Accuracy comes before size.'))}</p>`
      : ''}
  </section>

  <section class="lw-section" aria-labelledby="lw-how-title">
    <h2 class="lw-h2" id="lw-how-title">${escapeHtml(t('home_how_title', null, 'How verification works'))}</h2>
    <div class="lw-steps">
      <div class="lw-step"><strong>${escapeHtml(t('how1_t', null, '1. A word in Russian'))}</strong><span>${escapeHtml(t('how1_d', null, 'You see the modern Russian spelling and meaning.'))}</span></div>
      <div class="lw-step"><strong>${escapeHtml(t('how2_t', null, '2. The historical source'))}</strong><span>${escapeHtml(t('how2_d', null, 'Each entry records the donor language, the original spelling, the borrowing route and the century.'))}</span></div>
      <div class="lw-step"><strong>${escapeHtml(t('how3_t', null, '3. The evidence'))}</strong><span>${escapeHtml(t('how3_d', null, 'Vasmer, Shansky and the donor language’s own historical dictionary are cited for every entry. Nothing is guessed.'))}</span></div>
    </div>
    <p class="lw-small" style="margin-top:.85rem">
      <button class="lw-btn ghost small" type="button" data-action="open-about">${escapeHtml(t('home_read_method', null, 'Read the methodology and source list →'))}</button>
    </p>
  </section>`;
}
