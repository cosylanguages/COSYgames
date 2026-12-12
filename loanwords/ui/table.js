import { escapeHtml } from './dom.js';
import { displayOriginal } from '../engine/quiz.js';
import { buildTableDeck, tablePool, TABLE_COUNTS, TABLE_MODES } from '../engine/table.js';
import { headwordOf, meaningOf } from '../engine/schema.js';
import { transliterateHeadword } from '../engine/normalize.js';
import {
  categoryLabel,
  centuryLabel,
  difficultyLabel,
  languageLabel,
  pairCode,
  pairTitle,
  pathLabel,
  sourceList,
} from './components.js';
import { CATEGORIES, DIFFICULTIES } from '../engine/schema.js';

const OPTION_KEYS = ['A', 'B', 'C', 'D'];
function variantLabel(mode, t) {
  return t(`table_variant_${mode}`, null, mode);
}

function optionLabel(round, option, t) {
  if (round.kind === 'century') return centuryLabel(option.value);
  if (round.kind === 'path') return pathLabel(option.value, t);
  if (round.kind === 'language') return languageLabel(option.value, option.label);
  return option.label;
}

function answerLabel(round, entry, t) {
  if (round.kind === 'century') return centuryLabel(round.answer);
  if (round.kind === 'path') return pathLabel(round.answer, t);
  if (round.kind === 'language') return languageLabel(round.answer, entry && entry.source_language);
  return displayOriginal(entry || {});
}

function scoreboard(session) {
  return `<div class="lw-table-score" aria-label="${escapeHtml(session.t('table_score_label', null, 'Score'))}">
    <span>${escapeHtml(session.t('table_score_table', null, 'Table'))}: <strong>${session.tableScore}</strong></span>
    <span>${escapeHtml(session.t('table_score_host', null, 'Host'))}: <strong>${session.hostScore}</strong></span>
    <span>${escapeHtml(session.t('table_card_of', { current: session.index + 1, total: session.deck.length }, `Card ${session.index + 1} of ${session.deck.length}`))}</span>
  </div>`;
}

export function renderTableSetup({ pairs, pair, entries, t, settings, offline }) {
  const mode = TABLE_MODES.includes(settings.tableMode) ? settings.tableMode : 'language';
  const count = TABLE_COUNTS.includes(Number(settings.tableCount)) ? Number(settings.tableCount) : 10;
  const filters = { categories: settings.categories || [], difficulties: settings.difficulties || [] };
  const pool = tablePool(entries || [], { mode, filters });
  const canStart = pool.length >= (mode === 'origin' ? 2 : 1);
  const filterText = [
    ...(settings.categories || []).map((category) => categoryLabel(category, t)),
    ...(settings.difficulties || []).map((difficulty) => difficultyLabel(difficulty, t)),
  ].join(', ') || t('setup_any', null, 'Any');

  return `<section class="lw-stack lw-table-setup" aria-labelledby="lw-table-title">
    <div>
      <p class="lw-eyebrow">${escapeHtml(t('table_eyebrow', null, 'Table mode · native speaker host'))}</p>
      <h1 class="lw-h1" id="lw-table-title">${escapeHtml(t('table_title', null, 'Set the table'))}</h1>
      <p class="lw-lead">${escapeHtml(t('table_subtitle', null, 'One native speaker reads the word aloud. Everyone else reconstructs where it came from. The card, not the host, is the authority.'))}</p>
    </div>

    <div class="lw-steps">
      <div class="lw-step"><strong>${escapeHtml(t('table_how_1_title', null, '1. One host'))}</strong><span>${escapeHtml(t('table_how_1_desc', null, 'A native speaker of the headword language holds the device first.'))}</span></div>
      <div class="lw-step"><strong>${escapeHtml(t('table_how_2_title', null, '2. One table'))}</strong><span>${escapeHtml(t('table_how_2_desc', null, 'The others discuss the word and choose the source from the card.'))}</span></div>
      <div class="lw-step"><strong>${escapeHtml(t('table_how_3_title', null, '3. One reveal'))}</strong><span>${escapeHtml(t('table_how_3_desc', null, 'The card shows the documented route, century and sources.'))}</span></div>
    </div>

    <div class="lw-setup">
      <div class="lw-stack">
        <fieldset class="lw-fieldset">
          <legend>${escapeHtml(t('table_pair', null, 'Deck'))}</legend>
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
          <legend>${escapeHtml(t('table_variant', null, 'What does the table guess?'))}</legend>
          <div class="lw-chips">
            ${TABLE_MODES.map((id) => `<button class="lw-chip ${id === mode ? 'active' : ''}" type="button" data-action="select-table-mode" data-mode="${id}" aria-pressed="${id === mode ? 'true' : 'false'}">${escapeHtml(variantLabel(id, t))}</button>`).join('')}
          </div>
          <p class="lw-hint">${escapeHtml(t('table_variant_note', null, 'Start with the original word. Switch to century or route once the table knows the deck.'))}</p>
        </fieldset>

        <fieldset class="lw-fieldset">
          <legend>${escapeHtml(t('table_length', null, 'Cards in the session'))}</legend>
          <div class="lw-chips">
            ${TABLE_COUNTS.map((value) => `<button class="lw-chip ${value === count ? 'active' : ''}" type="button" data-action="select-table-count" data-count="${value}" aria-pressed="${value === count ? 'true' : 'false'}">${value}</button>`).join('')}
          </div>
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
        </fieldset>
      </div>

      <aside class="lw-summary lw-card" aria-label="${escapeHtml(t('table_summary', null, 'Table summary'))}">
        <h2 class="lw-h3">${escapeHtml(t('table_summary', null, 'Table summary'))}</h2>
        <div class="lw-summary-list">
          <div class="lw-spread"><span>${escapeHtml(t('summary_pair', null, 'Pair'))}</span><span>${escapeHtml(pair ? pairTitle(pair) : '—')}</span></div>
          <div class="lw-spread"><span>${escapeHtml(t('table_variant', null, 'What does the table guess?'))}</span><span>${escapeHtml(variantLabel(mode, t))}</span></div>
          <div class="lw-spread"><span>${escapeHtml(t('table_length', null, 'Cards in the session'))}</span><span>${count}</span></div>
          <div class="lw-spread"><span>${escapeHtml(t('table_eligible', null, 'Verified cards'))}</span><span>${pool.length}</span></div>
          <div class="lw-spread"><span>${escapeHtml(t('summary_filter', null, 'Filters'))}</span><span>${escapeHtml(filterText)}</span></div>
        </div>
        ${!canStart ? `<p class="lw-badge warn">${escapeHtml(t('table_empty', null, 'No verified, undisputed cards match these filters.'))}</p>` : ''}
        ${offline ? `<p class="lw-small">${escapeHtml(t('offline_notice', null, 'Offline: showing the cached database.'))}</p>` : ''}
        <button class="lw-btn" type="button" data-action="start-table" ${canStart ? '' : 'disabled'}>${escapeHtml(t('table_start', null, 'Set the table'))}</button>
        <button class="lw-btn ghost small" type="button" data-action="clear-filters">${escapeHtml(t('setup_clear', null, 'Clear filters'))}</button>
      </aside>
    </div>
  </section>`;
}

export class TableSession {
  constructor(options) {
    this.root = options.root;
    this.t = options.t;
    this.pair = options.pair;
    this.entries = options.entries || [];
    this.allEntries = options.allEntries || this.entries;
    this.languageEntries = options.languageEntries || this.allEntries;
    this.settings = options.settings || {};
    this.mode = options.mode || 'origin';
    this.count = options.count || 10;
    this.rng = options.rng || Math.random;
    this.onFinish = options.onFinish || (() => {});
    this.onReplay = options.onReplay || (() => {});
    this.onChangeSetup = options.onChangeSetup || (() => {});
    this.onHome = options.onHome || (() => {});
    this.isTableSession = true;
    this.index = 0;
    this.tableScore = 0;
    this.hostScore = 0;
    this.correct = 0;
    this.answers = 0;
    this.log = [];
    this.stage = 'handoff';
    this.locked = false;
    this.finished = false;
    this.questionStartedAt = Date.now();
    this.startedAt = Date.now();
    this.keyHandler = (event) => this.handleKey(event);
    this.entryById = new Map((this.allEntries || []).map((entry) => [entry.id, entry]));
    for (const entry of this.entries) this.entryById.set(entry.id, entry);
    this.deck = this.buildDeck();
  }

  get score() {
    return this.tableScore;
  }

  buildDeck() {
    return buildTableDeck({
      entries: this.entries,
      allEntries: this.allEntries,
      languageEntries: this.languageEntries,
      mode: this.mode,
      count: this.count,
      filters: { categories: this.settings.categories || [], difficulties: this.settings.difficulties || [] },
      rng: this.rng,
    });
  }

  start() {
    if (!this.deck.length) {
      this.root.innerHTML = `<div class="lw-card lw-stack"><p>${escapeHtml(this.t('table_no_cards', null, 'No verified, undisputed cards match these settings.'))}</p>
        <button class="lw-btn" type="button" data-action="open-table">${escapeHtml(this.t('table_change_setup', null, 'Change settings'))}</button></div>`;
      return;
    }
    document.addEventListener('keydown', this.keyHandler);
    this.render();
  }

  destroy() {
    document.removeEventListener('keydown', this.keyHandler);
  }

  get round() {
    return this.deck[this.index];
  }

  get entry() {
    const round = this.round;
    return round ? this.entryById.get(round.entryId) : null;
  }

  render() {
    if (!this.round && this.stage !== 'done') {
      this.finish('complete');
      return;
    }
    if (this.stage === 'done') {
      this.renderDone();
      return;
    }
    this.root.innerHTML = `<section class="lw-play lw-table" aria-labelledby="lw-table-stage-title">
      <div class="lw-play-top">
        <div class="lw-row">
          <span class="lw-badge">${escapeHtml(this.t('table_mode_name', null, 'Table mode'))}</span>
          <span class="lw-small">${escapeHtml(pairTitle(this.pair))} · ${escapeHtml(variantLabel(this.mode, this.t))}</span>
        </div>
        <div class="lw-row">
          ${scoreboard(this)}
          <button class="lw-btn ghost small" type="button" data-action="table-quit">${escapeHtml(this.t('play_quit', null, 'End session'))}</button>
        </div>
      </div>
      ${this.stage === 'handoff' ? this.renderHandoff() : ''}
      ${this.stage === 'host' ? this.renderHostCard() : ''}
      ${this.stage === 'table' ? this.renderTableCard() : ''}
      ${this.stage === 'reveal' ? this.renderReveal() : ''}
    </section>`;
    const heading = this.root.querySelector('#lw-table-stage-title');
    if (heading) heading.focus({ preventScroll: true });
  }

  renderHandoff() {
    return `<div class="lw-card lw-table-hero" role="status">
      <p class="lw-eyebrow">${escapeHtml(this.t('table_handoff_eyebrow', null, 'Pass the device'))}</p>
      <h1 class="lw-h2" id="lw-table-stage-title">${escapeHtml(this.t('table_handoff_title', null, 'Give the device to the native host'))}</h1>
      <p class="lw-lead">${escapeHtml(this.t('table_handoff_desc', null, 'The host reads the word aloud. The table must not see the answer card.'))}</p>
      <button class="lw-btn" type="button" data-action="table-host-ready">${escapeHtml(this.t('table_host_ready', null, 'I am the host — show the card'))}</button>
    </div>`;
  }



  renderHostCard() {
    const entry = this.entry;
    const answer = displayOriginal(entry);
    const sources = Array.isArray(entry.sources) ? entry.sources.map((source) => source.author).filter(Boolean) : [];
    return `<div class="lw-card lw-table-host-card">
      <p class="lw-eyebrow">${escapeHtml(this.t('table_host_card_eyebrow', null, 'Host card · do not show the table'))}</p>
      <h1 class="lw-table-word" id="lw-table-stage-title">${escapeHtml(headwordOf(entry))}</h1>
      <p class="lw-mono lw-small">${escapeHtml(transliterateHeadword(headwordOf(entry)))}</p>
      <p class="lw-lead">${escapeHtml(this.t('table_host_read', null, 'Read the word aloud. Do not explain the answer yet.'))}</p>
      <div class="lw-host-answer">
        <span class="lw-small">${escapeHtml(this.t('table_host_answer', null, 'Answer'))}</span>
        <strong>${escapeHtml(answer)}</strong>
        <span class="lw-small">${escapeHtml(languageLabel(entry.source_language_code || entry.source_language, entry.source_language))} · ${escapeHtml(centuryLabel(entry.century_of_borrowing))}</span>
      </div>
      <div class="lw-host-grid">
        <div class="lw-kv"><dt>${escapeHtml(this.t('entry_meaning_ru', null, 'Meaning in Russian'))}</dt><dd>${escapeHtml(meaningOf(entry))}</dd></div>
        <div class="lw-kv"><dt>${escapeHtml(this.t('entry_path', null, 'Borrowing path'))}</dt><dd>${escapeHtml(pathLabel(entry.direct_or_indirect, this.t))}${entry.intermediate_language ? ` · ${escapeHtml(entry.intermediate_language)}` : ''}</dd></div>
      </div>
      <details class="lw-host-details">
        <summary>${escapeHtml(this.t('table_host_script', null, 'Host script and sources'))}</summary>
        <p>${escapeHtml(entry.etymology_summary)}</p>
        <p class="lw-small">${escapeHtml(this.t('play_sources', null, 'Sources'))}: ${escapeHtml(sources.join(', '))}</p>
      </details>
      <button class="lw-btn" type="button" data-action="table-hide">${escapeHtml(this.t('table_hide', null, 'Hide the answer and pass the device'))}</button>
    </div>`;
  }

  renderTableCard() {
    const round = this.round;
    const prompt = round.kind === 'century'
      ? this.t('table_prompt_century', null, 'When did Russian borrow it?')
      : round.kind === 'language'
        ? this.t('table_prompt_language', null, 'Which language did Russian borrow this word from?')
        : round.kind === 'path'
        ? this.t('table_prompt_path', null, 'How did it enter Russian?')
        : this.t('table_prompt_origin', null, 'Which word is the original source?');
    return `<div class="lw-card lw-question">
      <div class="lw-prompt-label" id="lw-table-stage-title" tabindex="-1">${escapeHtml(this.t('table_table_eyebrow', null, 'Table card · listen to the host'))}</div>
      <h1 class="lw-table-word">${escapeHtml(round.prompt)}</h1>
      <p class="lw-mono lw-small">${escapeHtml(round.transliteration)}</p>
      <p class="lw-lead">${escapeHtml(prompt)}</p>
      <div class="lw-options" role="group" aria-label="${escapeHtml(this.t('play_options_label', null, 'Answer options'))}">
        ${round.options.map((option, index) => `<button class="lw-option" type="button" data-action="table-answer" data-value="${escapeHtml(option.value)}">
          <span class="lw-key" aria-hidden="true">${OPTION_KEYS[index] || index + 1}</span>
          <span>${escapeHtml(optionLabel(round, option, this.t))}</span>
        </button>`).join('')}
      </div>
      <p class="lw-hint">${escapeHtml(this.t('table_table_hint', null, 'Discuss first. The host is not allowed to give the answer away.'))}</p>
      <p class="lw-small">${escapeHtml(this.t('table_listen', null, 'Host says the word aloud; the table chooses.'))}</p>
    </div>`;
  }

  renderReveal() {
    const round = this.round;
    const entry = this.entry;
    const correct = this.lastCorrect;
    const answer = answerLabel(round, entry, this.t);
    const sources = Array.isArray(entry.sources) ? entry.sources.map((source) => source.author).filter(Boolean) : [];
    return `<div class="lw-card lw-question">
      <div class="lw-feedback ${correct ? 'good' : 'bad'}">
        <p class="lw-feedback-title">${correct ? '✓' : '✗'} ${escapeHtml(correct ? this.t('table_reveal_correct', null, 'The table got it') : this.t('table_reveal_wrong', null, 'The host stumped the table'))}</p>
        <p>${escapeHtml(this.t('play_answer_was', null, 'Answer'))}: <span class="lw-answer">${escapeHtml(answer)}</span></p>
        <p>${escapeHtml(headwordOf(entry))} · ${escapeHtml(meaningOf(entry))}</p>
        <p class="lw-small">${escapeHtml(languageLabel(entry.source_language_code || entry.source_language, entry.source_language))} · ${escapeHtml(centuryLabel(entry.century_of_borrowing))} · ${escapeHtml(pathLabel(entry.direct_or_indirect, this.t))}${entry.intermediate_language ? ` · ${escapeHtml(entry.intermediate_language)}` : ''}</p>
        <p>${escapeHtml(entry.etymology_summary)}</p>
        <p class="lw-small">${escapeHtml(this.t('play_sources', null, 'Sources'))}: ${escapeHtml(sources.join(', '))}</p>
        <details class="lw-host-details"><summary>${escapeHtml(this.t('entry_sources', null, 'Sources'))}</summary>${sourceList(entry, this.t)}</details>
      </div>
      <div class="lw-row" style="margin-top:1rem">
        <button class="lw-btn" type="button" data-action="table-next">${escapeHtml(this.index + 1 >= this.deck.length ? this.t('table_see_results', null, 'See table results') : this.t('play_next', null, 'Next'))}</button>
        <button class="lw-btn secondary small" type="button" data-action="open-entry" data-pair="${escapeHtml(this.pair ? this.pair.id : '')}" data-entry="${escapeHtml(entry.id)}">${escapeHtml(this.t('play_view_entry', null, 'Full etymology'))}</button>
      </div>
    </div>`;
  }

  renderDone() {
    const summary = { table: this.tableScore, host: this.hostScore, correct: this.correct, answers: this.answers };
    const verdict = summary.table > summary.host
      ? this.t('table_done_table', null, 'The table wins')
      : summary.host > summary.table
        ? this.t('table_done_host', null, 'The host wins')
        : this.t('table_done_draw', null, 'A draw');
    this.root.innerHTML = `<section class="lw-results-hero lw-table-done" aria-labelledby="lw-table-done-title">
      <p class="lw-eyebrow">${escapeHtml(pairTitle(this.pair))} · ${escapeHtml(this.t('table_mode_name', null, 'Table mode'))}</p>
      <h1 class="lw-h1" id="lw-table-done-title">${escapeHtml(verdict)}</h1>
      <div class="lw-table-final">
        <div class="lw-stat"><strong>${summary.table}</strong><span>${escapeHtml(this.t('table_score_table', null, 'Table'))}</span></div>
        <div class="lw-stat"><strong>${summary.host}</strong><span>${escapeHtml(this.t('table_score_host', null, 'Host'))}</span></div>
        <div class="lw-stat"><strong>${summary.correct}/${summary.answers}</strong><span>${escapeHtml(this.t('results_correct', null, 'Correct'))}</span></div>
      </div>
      <div class="lw-row" style="justify-content:center;margin-top:1.25rem">
        <button class="lw-btn" type="button" data-action="table-replay">${escapeHtml(this.t('table_replay', null, 'Play another table'))}</button>
        <button class="lw-btn secondary" type="button" data-action="open-table">${escapeHtml(this.t('table_change_setup', null, 'Change settings'))}</button>
        <button class="lw-btn ghost" type="button" data-action="home">${escapeHtml(this.t('results_home', null, 'Back to home'))}</button>
      </div>
    </section>`;
  }

  hostReady() {
    if (this.stage !== 'handoff') return;
    this.stage = 'host';
    this.render();
  }

  hideAndPass() {
    if (this.stage !== 'host') return;
    this.stage = 'table';
    this.locked = false;
    this.questionStartedAt = Date.now();
    this.render();
  }

  answer(value) {
    if (this.stage !== 'table' || this.locked || this.finished) return;
    const round = this.round;
    const entry = this.entry;
    const correct = String(value) === String(round.answer);
    const elapsedMs = Date.now() - this.questionStartedAt;
    this.locked = true;
    this.lastCorrect = correct;
    this.answers += 1;
    if (correct) {
      this.tableScore += 1;
      this.correct += 1;
    } else {
      this.hostScore += 1;
    }
    this.log.push({ entryId: entry.id, correct, elapsedMs, kind: round.kind });
    this.stage = 'reveal';
    this.render();
  }

  next() {
    if (this.stage !== 'reveal') return;
    this.index += 1;
    if (this.index >= this.deck.length) {
      this.finish('complete');
      return;
    }
    this.stage = 'handoff';
    this.render();
  }

  requestQuit() {
    if (this.finished) return;
    const message = this.t('table_quit_confirm', null, 'End this table and see the score?');
    if (typeof window !== 'undefined' && typeof window.confirm === 'function' && !window.confirm(message)) return;
    this.finish('quit');
  }

  finish(reason) {
    if (this.finished) return;
    this.finished = true;
    this.stage = 'done';
    this.onFinish({
      pairId: this.pair ? this.pair.id : '',
      mode: 'table',
      score: this.tableScore,
      correct: this.correct,
      answers: this.answers,
      table: this.tableScore,
      host: this.hostScore,
      bestStreak: 0,
      log: this.log,
      durationMs: Date.now() - this.startedAt,
      reason,
    });
    this.render();
  }

  replay() {
    this.destroy();
    this.index = 0;
    this.tableScore = 0;
    this.hostScore = 0;
    this.correct = 0;
    this.answers = 0;
    this.log = [];
    this.stage = 'handoff';
    this.locked = false;
    this.finished = false;
    this.startedAt = Date.now();
    this.questionStartedAt = Date.now();
    this.deck = this.buildDeck();
    document.addEventListener('keydown', this.keyHandler);
    this.render();
  }

  handleKey(event) {
    if (this.finished) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      this.requestQuit();
      return;
    }
    if (this.stage === 'handoff' && event.key === 'Enter') {
      event.preventDefault();
      this.hostReady();
      return;
    }
    if (this.stage === 'host' && event.key === 'Enter') {
      event.preventDefault();
      this.hideAndPass();
      return;
    }
    if (this.stage === 'reveal' && event.key === 'Enter') {
      event.preventDefault();
      this.next();
      return;
    }
    if (this.stage !== 'table' || this.locked) return;
    const index = Number(event.key) - 1;
    const option = this.round && this.round.options[index];
    if (option) {
      event.preventDefault();
      this.answer(option.value);
    }
  }
}
