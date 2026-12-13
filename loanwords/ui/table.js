import { escapeHtml } from './dom.js';
import { buildGroupDeck } from '../engine/table.js';
import { headwordOf, meaningOf } from '../engine/schema.js';
import { centuryLabel, languageLabel, pairCode, pathLabel } from './components.js';

function availablePairs(pairs) {
  return (pairs || []).filter((pair) => pair.status === 'available' && pair.entry_count > 0);
}

function wordSizeClass(word) {
  const length = Array.from(String(word || '')).length;
  if (length > 12) return 'xlong';
  if (length > 7) return 'long';
  return '';
}

function deckButton(pair) {
  const source = languageLabel(pair.source_language || pair.source_code, pair.source_language);
  return `<button class="lw-deck" type="button" data-action="start-group" data-pair="${escapeHtml(pair.id)}">
    <span class="lw-deck-code" aria-hidden="true">${escapeHtml(pairCode(pair))}</span>
    <span class="lw-deck-name">${escapeHtml(source)}</span>
  </button>`;
}

export function renderTableSetup({ pairs, t, offline }) {
  const decks = availablePairs(pairs);
  return `<section class="lw-group-setup" aria-labelledby="lw-group-setup-title">
    <p class="lw-eyebrow">${escapeHtml(t('table_eyebrow', null, 'Play together'))}</p>
    <h1 class="lw-h1" id="lw-group-setup-title">${escapeHtml(t('table_title', null, 'One word. One phone.'))}</h1>
    <p class="lw-lead">${escapeHtml(t('table_subtitle', null, 'The host reads the word aloud. Everyone guesses the donor language. Tap the card to reveal the answer.'))}</p>
    <h2 class="lw-h3 lw-group-deck-title">${escapeHtml(t('table_pair', null, 'Choose a deck'))}</h2>
    <div class="lw-decks">${decks.map((pair) => deckButton(pair)).join('')}</div>
    <button class="lw-btn secondary lw-group-surprise" type="button" data-action="start-group" data-pair="">${escapeHtml(t('group_surprise', null, 'Surprise me'))}</button>
    ${offline ? `<p class="lw-small">${escapeHtml(t('offline_notice', null, 'Offline: showing the cached database.'))}</p>` : ''}
  </section>`;
}

export function groupCardModel(entry, t) {
  const original = String(entry.original_word || entry.transliteration || '').trim();
  const script = String(entry.original_script || '').trim();
  const sources = Array.isArray(entry.sources)
    ? entry.sources.map((source) => source.author).filter(Boolean)
    : [];
  return {
    word: headwordOf(entry),
    language: languageLabel(entry.source_language_code || entry.source_language, entry.source_language),
    original,
    script: script && script !== original ? script : '',
    meaning: meaningOf(entry),
    century: centuryLabel(entry.century_of_borrowing),
    path: pathLabel(entry.direct_or_indirect, t),
    intermediate: entry.intermediate_language || '',
    sources,
  };
}

export class TableSession {
  constructor(options) {
    this.root = options.root;
    this.t = options.t;
    this.pair = options.pair;
    this.entries = options.entries || [];
    this.rng = options.rng || Math.random;
    this.count = options.count || 10;
    this.onReplay = options.onReplay || (() => {});
    this.onChangeSetup = options.onChangeSetup || (() => {});
    this.onHome = options.onHome || (() => {});
    this.isTableSession = true;
    this.index = 0;
    this.flipped = false;
    this.finished = false;
    this.deck = this.buildDeck();
    this.keyHandler = (event) => this.handleKey(event);
  }

  get score() {
    return 0;
  }

  get entry() {
    return this.deck[this.index] || null;
  }

  buildDeck() {
    return buildGroupDeck({ entries: this.entries, count: this.count, rng: this.rng });
  }

  start() {
    if (!this.deck.length) {
      this.root.innerHTML = `<div class="lw-card lw-stack"><p>${escapeHtml(this.t('table_no_cards', null, 'No verified, undisputed cards match these settings.'))}</p>
        <button class="lw-btn" type="button" data-action="open-table">${escapeHtml(this.t('table_change_setup', null, 'Change deck'))}</button></div>`;
      return;
    }
    document.addEventListener('keydown', this.keyHandler);
    this.render();
  }

  destroy() {
    document.removeEventListener('keydown', this.keyHandler);
  }

  render() {
    if (this.finished || !this.entry) {
      this.finished = true;
      this.renderDone();
      return;
    }
    this.root.innerHTML = this.flipped ? this.renderBack() : this.renderFront();
    const panel = this.root.querySelector('.lw-group-back');
    if (panel) panel.focus({ preventScroll: true });
  }

  renderTop() {
    return `<div class="lw-group-top">
      <button class="lw-btn ghost small" type="button" data-action="table-quit">${escapeHtml(this.t('group_end', null, 'End'))}</button>
      <span class="lw-group-progress">${this.index + 1} / ${this.deck.length}</span>
    </div>`;
  }

  renderFront() {
    const word = headwordOf(this.entry);
    return `<section class="lw-group" aria-labelledby="lw-group-title">
      ${this.renderTop()}
      <button class="lw-group-card lw-group-front" type="button" data-action="group-flip" aria-label="${escapeHtml(this.t('group_tap', null, 'Tap the card to reveal'))}">
        <span class="lw-group-word ${wordSizeClass(word)}" id="lw-group-title">${escapeHtml(word)}</span>
      </button>
      ${this.index === 0 ? `<p class="lw-group-hint">${escapeHtml(this.t('group_tap', null, 'Tap the card to reveal'))}</p>` : ''}
    </section>`;
  }

  renderBack() {
    const model = groupCardModel(this.entry, this.t);
    const last = this.index + 1 >= this.deck.length;
    const path = model.intermediate ? `${model.path} · ${model.intermediate}` : model.path;
    return `<section class="lw-group" aria-labelledby="lw-group-title">
      ${this.renderTop()}
      <div class="lw-group-card lw-group-back" role="region" aria-labelledby="lw-group-title" tabindex="-1">
        <p class="lw-group-language">${escapeHtml(model.language)}</p>
        <h1 class="lw-group-original ${wordSizeClass(model.original || model.script)}" id="lw-group-title">${escapeHtml(model.original || model.script || '—')}</h1>
        ${model.script && model.original ? `<p class="lw-group-script">${escapeHtml(model.script)}</p>` : ''}
        <div class="lw-group-meaning">
          <span class="lw-group-label">${escapeHtml(this.t('entry_meaning_ru', null, 'Meaning in Russian'))}</span>
          <p>${escapeHtml(model.meaning)}</p>
        </div>
        <dl class="lw-group-facts">
          <div><dt>${escapeHtml(this.t('entry_century', null, 'Borrowed'))}</dt><dd>${escapeHtml(model.century)}</dd></div>
          <div><dt>${escapeHtml(this.t('entry_path', null, 'Borrowing path'))}</dt><dd>${escapeHtml(path)}</dd></div>
        </dl>
        <p class="lw-group-sources">${escapeHtml(this.t('play_sources', null, 'Sources'))}: ${escapeHtml(model.sources.slice(0, 4).join(' · '))}</p>
      </div>
      <div class="lw-group-actions">
        <button class="lw-btn" type="button" data-action="group-next">${escapeHtml(last ? this.t('group_finish', null, 'Finish') : this.t('group_next', null, 'Next card'))}</button>
      </div>
    </section>`;
  }

  renderDone() {
    this.root.innerHTML = `<section class="lw-group-done" aria-labelledby="lw-group-done-title">
      <p class="lw-eyebrow">${escapeHtml(this.t('table_eyebrow', null, 'Play together'))}</p>
      <h1 class="lw-h1" id="lw-group-done-title">${escapeHtml(this.t('group_done_title', null, 'Deck finished'))}</h1>
      <p class="lw-lead">${escapeHtml(this.t('group_done_sub', null, 'Play again or choose another language.'))}</p>
      <div class="lw-row lw-group-done-actions">
        <button class="lw-btn" type="button" data-action="table-replay">${escapeHtml(this.t('table_replay', null, 'Play again'))}</button>
        <button class="lw-btn secondary" type="button" data-action="open-table">${escapeHtml(this.t('table_change_setup', null, 'Change deck'))}</button>
        <button class="lw-btn ghost" type="button" data-action="home">${escapeHtml(this.t('results_home', null, 'Back to home'))}</button>
      </div>
    </section>`;
  }

  flip() {
    if (this.finished || this.flipped) return;
    this.flipped = true;
    this.render();
  }

  next() {
    if (this.finished) return;
    if (!this.flipped) {
      this.flip();
      return;
    }
    this.index += 1;
    this.flipped = false;
    if (this.index >= this.deck.length) this.finished = true;
    this.render();
  }

  requestQuit() {
    if (this.finished) return;
    const message = this.t('table_quit_confirm', null, 'End this deck?');
    if (typeof window !== 'undefined' && typeof window.confirm === 'function' && !window.confirm(message)) return;
    this.destroy();
    this.onHome();
  }

  replay() {
    this.destroy();
    this.deck = this.buildDeck();
    this.index = 0;
    this.flipped = false;
    this.finished = false;
    if (!this.deck.length) {
      this.start();
      return;
    }
    document.addEventListener('keydown', this.keyHandler);
    this.render();
  }

  handleKey(event) {
    if (this.finished) return;
    const tag = event.target && event.target.tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || (event.target && event.target.isContentEditable)) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      this.requestQuit();
      return;
    }
    if (event.key === ' ' || event.key === 'Enter' || event.key === 'ArrowRight') {
      event.preventDefault();
      if (this.flipped) this.next();
      else this.flip();
    }
  }
}
