import { escapeHtml } from './dom.js';
import { badgesFor, categoryLabel, centuryLabel, difficultyLabel, languageLabel, pairTitle } from './components.js';
import { CATEGORIES, DIFFICULTIES, headwordOf } from '../engine/schema.js';

function pairOptions(pairs, pairId, t) {
  return [`<option value="">${escapeHtml(t('browse_all_pairs', null, 'All language pairs'))}</option>`]
    .concat(
      pairs.map((pair) => `<option value="${escapeHtml(pair.id)}" ${pair.id === pairId ? 'selected' : ''} ${pair.status === 'available' ? '' : 'disabled'}>${escapeHtml(pairTitle(pair))} (${pair.entry_count})</option>`),
    )
    .join('');
}

function languageOptions(facets, language) {
  return [`<option value="">${escapeHtml('—')}</option>`]
    .concat(facets.languages.map((item) => `<option value="${escapeHtml(item.value)}" ${item.value === language ? 'selected' : ''}>${escapeHtml(languageLabel(item.value, item.label))} (${item.count})</option>`))
    .join('');
}

function centuryOptions(facets, century) {
  return [`<option value="">${escapeHtml('—')}</option>`]
    .concat(facets.centuries.map((item) => `<option value="${escapeHtml(item.value)}" ${item.value === century ? 'selected' : ''}>${escapeHtml(centuryLabel(item.value))} (${item.count})</option>`))
    .join('');
}

export function renderBrowseResults({ results, t, query }) {
  if (!results.length) {
    return `<div class="lw-card lw-stack">
      <p><strong>${escapeHtml(t('browse_no_results', null, 'No entries match this search.'))}</strong></p>
      <p class="lw-small">${escapeHtml(t('browse_no_results_hint', null, 'Try a Russian word, a transliteration such as “vokzal”, a source language, or a category.'))}</p>
      <button class="lw-btn secondary small" type="button" data-action="clear-filters">${escapeHtml(t('browse_clear', null, 'Clear filters'))}</button>
    </div>`;
  }
  return `<p class="lw-small" role="status">${escapeHtml(t('browse_results', { count: results.length }, `${results.length} entries`))}</p>
    <div class="lw-result-list">${results
      .map((entry) => `<button class="lw-result" type="button" data-action="open-entry" data-pair="${escapeHtml(entry.pair || '')}" data-entry="${escapeHtml(entry.id)}">
        <span class="lw-result-word">${escapeHtml(headwordOf(entry))}</span>
        <span class="lw-result-source"><strong>${escapeHtml(entry.original_script)}</strong> · ${escapeHtml(languageLabel(entry.source_language_code || entry.source_language, entry.source_language))}</span>
        <span class="lw-result-tags">${badgesFor(entry, t, 2)}</span>
      </button>`)
      .join('')}</div>`;
}

export function renderBrowse({ pairs, pairId, query, filters, facets, results, t, loadedCount, offline }) {
  return `<section class="lw-stack" aria-labelledby="lw-browse-title">
    <div>
      <p class="lw-eyebrow">${escapeHtml(t('browse_eyebrow', null, 'Searchable database'))}</p>
      <h1 class="lw-h1" id="lw-browse-title">${escapeHtml(t('browse_title', null, 'Browse every verified entry'))}</h1>
      <p class="lw-lead">${escapeHtml(t('browse_subtitle', null, 'Search by Russian word, original spelling, transliteration, language, category, difficulty or century. Every card shows its sources.'))}</p>
    </div>

    <div class="lw-card lw-stack">
      <div class="lw-search-row">
        <label class="lw-visually-hidden" for="lw-search-input">${escapeHtml(t('browse_search', null, 'Search'))}</label>
        <input class="lw-search" id="lw-search-input" type="search" value="${escapeHtml(query || '')}" placeholder="${escapeHtml(t('browse_search_placeholder', null, 'Search: вокзал, vokzal, English, Food, 18th century…'))}" autocomplete="off">
        <button class="lw-btn secondary" type="button" data-action="clear-filters">${escapeHtml(t('browse_clear', null, 'Clear'))}</button>
      </div>
      <div class="lw-row">
        <label class="lw-small" for="lw-pair-filter">${escapeHtml(t('browse_pair', null, 'Language pair'))}</label>
        <select class="lw-select" id="lw-pair-filter" data-filter="pair">${pairOptions(pairs, pairId, t)}</select>
        <label class="lw-small" for="lw-language-filter">${escapeHtml(t('browse_language', null, 'Source language'))}</label>
        <select class="lw-select" id="lw-language-filter" data-filter="language">${languageOptions(facets, filters.language)}</select>
        <label class="lw-small" for="lw-century-filter">${escapeHtml(t('browse_century', null, 'Century'))}</label>
        <select class="lw-select" id="lw-century-filter" data-filter="century">${centuryOptions(facets, filters.century)}</select>
      </div>
      <div>
        <p class="lw-small" style="margin:0 0 .35rem">${escapeHtml(t('browse_categories', null, 'Categories'))}</p>
        <div class="lw-chips">
          ${CATEGORIES.map((category) => {
            const active = (filters.categories || []).includes(category);
            return `<button class="lw-chip ${active ? 'active' : ''}" type="button" data-action="toggle-category" data-category="${escapeHtml(category)}" aria-pressed="${active ? 'true' : 'false'}">${escapeHtml(categoryLabel(category, t))}</button>`;
          }).join('')}
        </div>
      </div>
      <div>
        <p class="lw-small" style="margin:0 0 .35rem">${escapeHtml(t('browse_difficulty', null, 'Difficulty'))}</p>
        <div class="lw-chips">
          ${DIFFICULTIES.map((difficulty) => {
            const active = (filters.difficulties || []).includes(difficulty);
            return `<button class="lw-chip ${active ? 'active' : ''}" type="button" data-action="toggle-difficulty" data-difficulty="${escapeHtml(difficulty)}" aria-pressed="${active ? 'true' : 'false'}">${escapeHtml(difficultyLabel(difficulty, t))}</button>`;
          }).join('')}
        </div>
      </div>
      <p class="lw-small">${escapeHtml(t('browse_loaded', { count: loadedCount }, `${loadedCount} entries indexed`))}${offline ? ` · ${escapeHtml(t('offline_notice', null, 'Offline: showing the cached database.'))}` : ''}</p>
    </div>

    <div id="lw-browse-results">${renderBrowseResults({ results, t, query })}</div>
  </section>`;
}
