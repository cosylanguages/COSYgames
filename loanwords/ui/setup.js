import { escapeHtml } from './dom.js';
import { categoryLabel, difficultyLabel, pairCode, pairTitle } from './components.js';
import { CATEGORIES, DIFFICULTIES } from '../engine/schema.js';
import { MODE_CONFIG, filterEntries } from '../engine/quiz.js';
import { MODES } from './home.js';

function modeMeta(mode, t) {
  const config = MODE_CONFIG[mode] || {};
  if (config.seconds) return t('setup_seconds', { count: config.seconds }, `${config.seconds} seconds`);
  if (config.lives) return t('setup_lives', { count: config.lives }, `${config.lives} life`);
  if (config.boards) return t('setup_boards', { count: config.boards }, `${config.boards} boards`);
  if (config.endless) return t('setup_endless', null, 'Open-ended');
  return t('setup_questions', { count: config.questions || 10 }, `${config.questions || 10} questions`);
}

export function renderSetup({ pairs, pair, entries, t, settings, allPoolCount, offline }) {
  const mode = settings.mode || 'choice';
  const config = MODE_CONFIG[mode] || MODE_CONFIG.choice;
  const isLanguageMode = mode === 'language';
  const pool = filterEntries(entries || [], {
    categories: settings.categories,
    difficulties: settings.difficulties,
  });
  const poolCount = isLanguageMode ? allPoolCount : pool.length;
  const canStart = poolCount > 0 && (mode !== 'category' || (settings.categories || []).length > 0);
  const fixedLength = ['choice', 'type', 'language', 'daily', 'category', 'linguist'].includes(mode);
  const lengthCount = Math.min(config.questions || 10, poolCount);
  const lengthLabel = fixedLength
    ? (lengthCount === 1
      ? t('setup_question_one', null, '1 question')
      : t('setup_questions', { count: lengthCount }, `${lengthCount} questions`))
    : modeMeta(mode, t);
  const filterText = [
    ...(settings.categories || []).map((category) => categoryLabel(category, t)),
    ...(settings.difficulties || []).map((difficulty) => difficultyLabel(difficulty, t)),
  ].join(', ') || t('setup_any', null, 'Any');

  return `
  <section class="lw-stack" aria-labelledby="lw-setup-title">
    <div>
      <p class="lw-eyebrow">${escapeHtml(t('setup_eyebrow', null, 'Session setup'))}</p>
      <h1 class="lw-h1" id="lw-setup-title">${escapeHtml(t('setup_title', null, 'Choose your challenge'))}</h1>
      <p class="lw-lead">${escapeHtml(t('setup_subtitle', null, 'Pick a language pair, a mode and, if you like, a semantic field. Every question comes from the verified database.'))}</p>
    </div>

    <div class="lw-setup">
      <div class="lw-stack">
        <fieldset class="lw-fieldset">
          <legend>${escapeHtml(t('setup_pair', null, 'Language pair'))}</legend>
          <div class="lw-pair-grid">
            ${pairs.map((item) => {
              const available = item.status === 'available' && item.entry_count > 0;
              return `<button class="lw-pair ${item.id === (pair && pair.id) ? 'active' : ''}" type="button" data-action="select-pair" data-pair="${escapeHtml(item.id)}" ${available ? '' : 'disabled'} aria-pressed="${item.id === (pair && pair.id) ? 'true' : 'false'}">
                <span class="lw-pair-code" aria-hidden="true">${escapeHtml(pairCode(item))}</span>
                <span class="lw-pair-text">
                  <span class="lw-pair-name">${escapeHtml(pairTitle(item))}</span>
                  <span class="lw-pair-meta">${escapeHtml(available ? t('pair_entries', { count: item.entry_count }, `${item.entry_count} entries`) : t('pair_soon', null, 'Awaiting verified entries'))}</span>
                </span>
              </button>`;
            }).join('')}
          </div>
        </fieldset>

        <fieldset class="lw-fieldset">
          <legend>${escapeHtml(t('setup_mode', null, 'Mode'))}</legend>
          <div class="lw-chips">
            ${MODES.map((id) => `<button class="lw-chip ${id === mode ? 'active' : ''}" type="button" data-action="select-mode" data-mode="${id}" aria-pressed="${id === mode ? 'true' : 'false'}">
              ${escapeHtml(t(`mode.${id}.name`, null, id))}
              <span class="lw-small" style="font-weight:600">· ${escapeHtml(modeMeta(id, t))}</span>
            </button>`).join('')}
          </div>
          ${isLanguageMode ? `<p class="lw-hint">${escapeHtml(t('setup_language_note', null, 'Guess the Language draws on every available pair, so the donor language is never obvious from the selection.'))}</p>` : ''}
          ${mode === 'category' ? `<p class="lw-hint">${escapeHtml(t('setup_category_note', null, 'Categories mode needs at least one semantic field selected below.'))}</p>` : ''}
          ${mode === 'linguist' ? `<p class="lw-hint">${escapeHtml(t('setup_linguist_note', null, 'Linguist mode mixes original spellings, donor languages, centuries and direct or indirect routes. It is built for language nerds.'))}</p>` : ''}
        </fieldset>

        <fieldset class="lw-fieldset">
          <legend>${escapeHtml(t('setup_categories', null, 'Semantic fields'))}</legend>
          <div class="lw-chips">
            ${CATEGORIES.map((category) => {
              const active = (settings.categories || []).includes(category);
              return `<button class="lw-chip ${active ? 'active' : ''}" type="button" data-action="toggle-category" data-category="${escapeHtml(category)}" aria-pressed="${active ? 'true' : 'false'}">${escapeHtml(categoryLabel(category, t))}</button>`;
            }).join('')}
          </div>
        </fieldset>

        <fieldset class="lw-fieldset">
          <legend>${escapeHtml(t('setup_difficulty', null, 'Difficulty'))}</legend>
          <div class="lw-chips">
            ${DIFFICULTIES.map((difficulty) => {
              const active = (settings.difficulties || []).includes(difficulty);
              return `<button class="lw-chip ${active ? 'active' : ''}" type="button" data-action="toggle-difficulty" data-difficulty="${escapeHtml(difficulty)}" aria-pressed="${active ? 'true' : 'false'}">${escapeHtml(difficultyLabel(difficulty, t))}</button>`;
            }).join('')}
          </div>
          <p class="lw-hint">${escapeHtml(t('setup_difficulty_note', null, 'Difficulty reflects how familiar the word is, how transparent the borrowing looks, and how old it is.'))}</p>
        </fieldset>
      </div>

      <aside class="lw-summary lw-card" aria-label="${escapeHtml(t('setup_summary', null, 'Session summary'))}">
        <h2 class="lw-h3">${escapeHtml(t('setup_summary', null, 'Session summary'))}</h2>
        <div class="lw-summary-list">
          <div class="lw-spread"><span>${escapeHtml(t('summary_pair', null, 'Pair'))}</span><span>${escapeHtml(pair ? pairTitle(pair) : '—')}</span></div>
          <div class="lw-spread"><span>${escapeHtml(t('summary_mode', null, 'Mode'))}</span><span>${escapeHtml(t(`mode.${mode}.name`, null, mode))}</span></div>
          <div class="lw-spread"><span>${escapeHtml(t('summary_length', null, 'Length'))}</span><span>${escapeHtml(lengthLabel)}</span></div>
          <div class="lw-spread"><span>${escapeHtml(t('summary_pool', null, 'Playable words'))}</span><span>${poolCount}</span></div>
          <div class="lw-spread"><span>${escapeHtml(t('summary_filter', null, 'Filters'))}</span><span>${escapeHtml(filterText)}</span></div>
        </div>
        ${poolCount === 0 ? `<p class="lw-badge warn">${escapeHtml(t('setup_empty', null, 'No verified entries match these filters. Clear a filter and try again.'))}</p>` : ''}
        ${offline ? `<p class="lw-small">${escapeHtml(t('offline_notice', null, 'Offline: showing the cached database.'))}</p>` : ''}
        <button class="lw-btn" type="button" data-action="start-session" ${canStart ? '' : 'disabled'}>${escapeHtml(t('setup_start', null, 'Start session'))}</button>
        <button class="lw-btn ghost small" type="button" data-action="clear-filters">${escapeHtml(t('setup_clear', null, 'Clear filters'))}</button>
      </aside>
    </div>
  </section>`;
}
