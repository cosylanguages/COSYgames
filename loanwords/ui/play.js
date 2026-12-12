import { escapeHtml } from './dom.js';
import { MODE_CONFIG, buildQuestions, isQuestionCorrect, pointsFor, displayOriginal } from '../engine/quiz.js';
import { dailyQuestions } from '../engine/daily.js';
import { isNearMiss } from '../engine/normalize.js';
import { centuryLabel, languageLabel, pathLabel } from './components.js';
import { meaningOf } from '../engine/schema.js';

const OPTION_KEYS = ['A', 'B', 'C', 'D', 'E', 'F'];

export class PlaySession {
  constructor(options) {
    this.root = options.root;
    this.t = options.t;
    this.pair = options.pair;
    this.entries = options.entries || [];
    this.allEntries = options.allEntries || this.entries;
    this.settings = options.settings || {};
    this.mode = this.settings.mode || 'choice';
    this.config = MODE_CONFIG[this.mode] || MODE_CONFIG.choice;
    this.onAnswer = options.onAnswer || (() => {});
    this.onFinish = options.onFinish || (() => {});
    this.onOpenEntry = options.onOpenEntry || (() => {});
    this.dateKey = options.dateKey;
    this.rng = options.rng || Math.random;

    this.index = 0;
    this.score = 0;
    this.correct = 0;
    this.answers = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.log = [];
    this.locked = false;
    this.finished = false;
    this.match = null;
    this.startedAt = Date.now();
    this.questionStartedAt = Date.now();
    this.timer = null;
    this.deadline = this.config.seconds ? Date.now() + this.config.seconds * 1000 : null;
    this.lives = this.config.lives || null;
    this.answeredThisBoard = 0;

    const pool = this.mode === 'language' ? this.allEntries : this.entries;
    this.questions = this.mode === 'daily'
      ? dailyQuestions(this.entries, this.dateKey, this.pair.id, 10, this.allEntries)
      : buildQuestions({
          entries: pool,
          mode: this.mode,
          rng: this.rng,
          filters: { categories: this.settings.categories, difficulties: this.settings.difficulties },
          allEntries: this.allEntries,
        });
    this.entryById = new Map([...this.entries, ...this.allEntries].map((entry) => [entry.id, entry]));
    this.keyHandler = (event) => this.handleKey(event);
  }

  start() {
    if (!this.questions.length) {
      this.root.innerHTML = `<div class="lw-card lw-stack"><p>${escapeHtml(this.t('play_no_questions', null, 'No verified questions match these settings.'))}</p>
        <button class="lw-btn" type="button" data-action="open-setup">${escapeHtml(this.t('play_change_settings', null, 'Change settings'))}</button></div>`;
      return;
    }
    document.addEventListener('keydown', this.keyHandler);
    this.render();
    if (this.deadline) this.timer = setInterval(() => this.tick(), 250);
  }

  destroy() {
    document.removeEventListener('keydown', this.keyHandler);
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  tick() {
    if (!this.deadline || this.finished) return;
    const remaining = Math.max(0, this.deadline - Date.now());
    const node = this.root.querySelector('#lw-timer');
    if (node) {
      node.textContent = `${Math.ceil(remaining / 1000)}s`;
      node.classList.toggle('low', remaining <= 10000);
    }
    const bar = this.root.querySelector('#lw-timer-bar');
    if (bar) bar.style.width = `${Math.max(0, Math.min(100, (remaining / (this.config.seconds * 1000)) * 100))}%`;
    if (remaining <= 0) this.finish('time');
  }

  get question() {
    return this.questions[this.index];
  }

  render() {
    const question = this.question;
    if (!question) {
      this.finish('complete');
      return;
    }
    this.locked = false;
    this.questionStartedAt = Date.now();
    const total = this.questions.length;
    const progress = this.config.seconds
      ? 100
      : Math.min(100, Math.round((this.index / total) * 100));
    const progressLabel = this.config.seconds
      ? `${escapeHtml(this.t('play_time_left', null, 'Time left'))}: <span id="lw-timer" class="lw-timer">${Math.ceil(Math.max(0, this.deadline - Date.now()) / 1000)}s</span>`
      : `${escapeHtml(this.t('play_question_of', { current: this.index + 1, total }, `Question ${this.index + 1} of ${total}`))}`;

    const lives = this.lives !== null
      ? `<span class="lw-lives" id="lw-lives" aria-label="${escapeHtml(this.t('play_lives', null, 'Lives'))}">${'❤️'.repeat(Math.max(0, this.lives)) || '💀'}</span>`
      : '';

    this.root.innerHTML = `
      <section class="lw-play" aria-labelledby="lw-question-title">
        <div class="lw-play-top">
          <div class="lw-row">
            <span class="lw-badge">${escapeHtml(this.t(`mode.${this.mode}.name`, null, this.mode))}</span>
            <span class="lw-small">${progressLabel}</span>
            ${lives}
          </div>
          <div class="lw-row">
            <span class="lw-small">${escapeHtml(this.t('play_score', null, 'Score'))}: <strong id="lw-score">${this.score}</strong></span>
            <span class="lw-small">${escapeHtml(this.t('play_streak', null, 'Streak'))}: <strong id="lw-streak">${this.streak}</strong></span>
            <button class="lw-btn ghost small" type="button" data-action="quit">${escapeHtml(this.t('play_quit', null, 'End session'))}</button>
          </div>
        </div>
        <div class="lw-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}">
          <span id="lw-timer-bar" style="width:${this.config.seconds ? 100 : progress}%"></span>
        </div>
        ${question.kind === 'match' ? this.renderMatch(question) : this.renderSingle(question)}
        <div id="lw-feedback" class="lw-feedback-slot" aria-live="polite"></div>
      </section>`;
    const heading = this.root.querySelector('#lw-question-title');
    if (heading) heading.focus({ preventScroll: true });
  }

  renderSingle(question) {
    const entry = this.entryById.get(question.entryId);
    const isLanguage = question.kind === 'language';
    const isType = question.kind === 'type';
    const isCentury = question.kind === 'century';
    const isPath = question.kind === 'path';
    const promptLabel = isLanguage
      ? this.t('play_prompt_language', null, 'Which language did Russian borrow this word from?')
      : isCentury
        ? this.t('play_prompt_century', null, 'When did Russian borrow this word?')
        : isPath
          ? this.t('play_prompt_path', null, 'How did the word enter Russian?')
          : isType
            ? this.t('play_prompt_type', null, 'Type the original word')
            : this.t('play_prompt_choice', null, 'Which word is the original source?');

    return `<div class="lw-card lw-question">
      <div class="lw-prompt-label" id="lw-question-title" tabindex="-1">${escapeHtml(promptLabel)}</div>
      <h2 class="lw-prompt">${escapeHtml(question.prompt)}</h2>
      <p class="lw-prompt-sub">${escapeHtml(entry ? meaningOf(entry) : '')}</p>
      ${isType ? `
        <form class="lw-type-row" data-form="type" autocomplete="off">
          <label class="lw-visually-hidden" for="lw-answer-input">${escapeHtml(this.t('play_type_label', null, 'Original spelling'))}</label>
          <input class="lw-input" id="lw-answer-input" name="answer" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${escapeHtml(this.t('play_type_placeholder', null, 'Type the original word…'))}">
          <button class="lw-btn" type="submit">${escapeHtml(this.t('play_check', null, 'Check'))}</button>
        </form>
        <p class="lw-hint">${escapeHtml(this.t('play_type_hint', null, 'Accents and case are ignored. The transliteration is also accepted.'))}</p>
      ` : `
        <div class="lw-options" role="group" aria-label="${escapeHtml(this.t('play_options_label', null, 'Answer options'))}">
          ${question.options.map((option, index) => `<button class="lw-option" type="button" data-action="answer" data-value="${escapeHtml(option.value)}">
            <span class="lw-key" aria-hidden="true">${OPTION_KEYS[index] || index + 1}</span>
            <span>${escapeHtml(isLanguage ? languageLabel(option.value, option.label) : isCentury ? centuryLabel(option.value) : isPath ? pathLabel(option.value, this.t) : option.label)}</span>
          </button>`).join('')}
        </div>
        <p class="lw-hint">${escapeHtml(this.t('play_keyboard_hint', null, 'Keyboard: 1–4 to answer, Enter to continue, Esc to end.'))}</p>
      `}
    </div>`;
  }

  renderMatch(question) {
    return `<div class="lw-card lw-question">
      <div class="lw-prompt-label" id="lw-question-title" tabindex="-1">${escapeHtml(this.t('play_match_prompt', null, 'Match each Russian word with its original'))}</div>
      <h2 class="lw-prompt" style="font-size:clamp(1.5rem,4vw,2.2rem)">${escapeHtml(this.t('play_match_board', { current: this.index + 1, total: this.questions.length }, `Board ${this.index + 1} of ${this.questions.length}`))}</h2>
      <div class="lw-match">
        <div class="lw-match-col left" role="group" aria-label="${escapeHtml(this.t('play_match_russian', null, 'Russian words'))}">
          ${question.left.map((item) => `<button class="lw-match-item" type="button" data-action="match-left" data-entry="${escapeHtml(item.entryId)}">${escapeHtml(item.label)}</button>`).join('')}
        </div>
        <div class="lw-match-col right" role="group" aria-label="${escapeHtml(this.t('play_match_original', null, 'Original words'))}">
          ${question.right.map((item) => `<button class="lw-match-item" type="button" data-action="match-right" data-entry="${escapeHtml(item.entryId)}">${escapeHtml(item.label)}</button>`).join('')}
        </div>
      </div>
      <p class="lw-hint">${escapeHtml(this.t('play_match_hint', null, 'Select a Russian word, then its original. Correct pairs stay matched.'))}</p>
    </div>`;
  }

  handleKey(event) {
    if (this.finished) return;
    const target = event.target;
    const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');
    if (event.key === 'Escape') {
      event.preventDefault();
      this.requestQuit();
      return;
    }
    if (event.key === 'Enter') {
      if (typing) return; // the form handles Enter
      if (this.locked) {
        event.preventDefault();
        this.next();
      }
      return;
    }
    if (typing || this.locked) return;
    const question = this.question;
    if (!question || !['choice', 'language', 'century', 'path'].includes(question.kind)) return;
    const index = Number(event.key) - 1;
    if (Number.isInteger(index) && index >= 0 && index < question.options.length) {
      event.preventDefault();
      this.answer(question.options[index].value);
      return;
    }
    const letter = String(event.key).toLowerCase();
    const letterIndex = 'abcd'.indexOf(letter);
    if (letterIndex >= 0 && letterIndex < question.options.length) {
      event.preventDefault();
      this.answer(question.options[letterIndex].value);
    }
  }

  answer(value) {
    if (this.locked || this.finished) return;
    const question = this.question;
    const entry = this.entryById.get(question.entryId);
    const elapsedMs = Date.now() - this.questionStartedAt;
    const correct = isQuestionCorrect(question, entry, value);
    this.locked = true;
    this.recordAnswer(entry, correct, elapsedMs);
    if (!correct && this.lives !== null) this.lives -= 1;

    const buttons = this.root.querySelectorAll('.lw-option');
    buttons.forEach((button) => {
      const optionValue = button.getAttribute('data-value');
      button.disabled = true;
      if (optionValue === question.answer) button.classList.add('correct');
      else if (optionValue === value) button.classList.add('wrong');
    });

    this.updateStats();
    this.showFeedback({ entry, correct, value, elapsedMs, question });
  }

  submitTyped(value) {
    if (this.locked || this.finished) return;
    const question = this.question;
    const entry = this.entryById.get(question.entryId);
    const elapsedMs = Date.now() - this.questionStartedAt;
    const correct = isQuestionCorrect(question, entry, value);
    this.locked = true;
    this.recordAnswer(entry, correct, elapsedMs);
    if (!correct && this.lives !== null) this.lives -= 1;
    this.updateStats();
    this.showFeedback({ entry, correct, value, elapsedMs, question });
  }

  updateStats() {
    const score = this.root.querySelector('#lw-score');
    if (score) score.textContent = String(this.score);
    const streak = this.root.querySelector('#lw-streak');
    if (streak) streak.textContent = String(this.streak);
    const lives = this.root.querySelector('#lw-lives');
    if (lives) lives.textContent = '❤️'.repeat(Math.max(0, this.lives)) || '💀';
  }

  recordAnswer(entry, correct, elapsedMs) {
    if (!entry) return;
    this.answers += 1;
    if (correct) {
      this.correct += 1;
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      this.score += pointsFor({ correct, elapsedMs, streak: this.streak });
    } else {
      this.streak = 0;
    }
    this.log.push({ entryId: entry.id, correct, elapsedMs, kind: this.question.kind });
    this.onAnswer({ entry, pairId: this.pair ? this.pair.id : '', correct, elapsedMs });
  }

  showFeedback({ entry, correct, value, elapsedMs, question }) {
    const slot = this.root.querySelector('#lw-feedback');
    if (!slot) return;
    const near = !correct && question.kind === 'type' && isNearMiss(entry, value);
    const title = correct
      ? this.t('play_correct', null, 'Correct')
      : near
        ? this.t('play_near', null, 'Almost — check the spelling')
        : this.t('play_wrong', null, 'Not quite');
    const answerLabel = question.kind === 'language'
      ? languageLabel(entry.source_language_code || entry.source_language, entry.source_language)
      : question.kind === 'century'
        ? centuryLabel(question.answer)
        : question.kind === 'path'
          ? pathLabel(question.answer, this.t)
          : displayOriginal(entry);
    const sources = (entry.sources || []).map((source) => source.author).filter(Boolean);
    const dead = !correct && this.lives !== null && this.lives <= 0;

    slot.innerHTML = `<div class="lw-feedback ${correct ? 'good' : 'bad'}">
      <p class="lw-feedback-title">${correct ? '✓' : '✗'} ${escapeHtml(title)}</p>
      <p>${escapeHtml(this.t('play_answer_was', null, 'Answer'))}: <span class="lw-answer">${escapeHtml(answerLabel)}</span>
        <span class="lw-small"> · ${escapeHtml(languageLabel(entry.source_language_code || entry.source_language, entry.source_language))} · ${escapeHtml(centuryLabel(entry.century_of_borrowing))}</span></p>
      <p>${escapeHtml(entry.etymology_summary)}</p>
      <p class="lw-small">${escapeHtml(this.t('play_sources', null, 'Sources'))}: ${escapeHtml(sources.join(', '))} · +${correct ? pointsFor({ correct, elapsedMs, streak: this.streak }) : 0} ${escapeHtml(this.t('play_points', null, 'points'))}</p>
      <div class="lw-row" style="margin-top:.6rem">
        <button class="lw-btn" type="button" data-action="${dead ? 'finish' : 'next'}">${escapeHtml(dead ? this.t('play_see_results', null, 'See results') : this.t('play_next', null, 'Next'))}</button>
        <button class="lw-btn secondary small" type="button" data-action="open-entry" data-pair="${escapeHtml(this.pair ? this.pair.id : '')}" data-entry="${escapeHtml(entry.id)}">${escapeHtml(this.t('play_view_entry', null, 'Full etymology'))}</button>
      </div>
    </div>`;
    const nextButton = slot.querySelector('[data-action="next"], [data-action="finish"]');
    if (nextButton) nextButton.focus({ preventScroll: true });
  }

  matchLeft(entryId) {
    if (this.locked || this.finished) return;
    this.match = this.match || { selectedLeft: null, selectedRight: null, matched: new Set(), wrong: new Set() };
    this.match.selectedLeft = entryId;
    this.paintMatch();
  }

  matchRight(entryId) {
    if (this.locked || this.finished) return;
    this.match = this.match || { selectedLeft: null, selectedRight: null, matched: new Set(), wrong: new Set() };
    this.match.selectedRight = entryId;
    if (!this.match.selectedLeft) {
      this.paintMatch();
      return;
    }
    const left = this.match.selectedLeft;
    const right = this.match.selectedRight;
    this.match.selectedLeft = null;
    this.match.selectedRight = null;
    const entry = this.entryById.get(left);
    if (left === right) {
      this.match.matched.add(left);
      const elapsedMs = Date.now() - this.questionStartedAt;
      this.recordAnswer(entry, true, elapsedMs);
      this.score += 5;
      this.paintMatch();
      if (this.match.matched.size === this.question.left.length) {
        this.locked = true;
        this.score += 10;
        const slot = this.root.querySelector('#lw-feedback');
        if (slot) {
          slot.innerHTML = `<div class="lw-feedback good"><p class="lw-feedback-title">✓ ${escapeHtml(this.t('play_board_complete', null, 'Board complete'))}</p>
            <button class="lw-btn" type="button" data-action="next">${escapeHtml(this.t('play_next', null, 'Next'))}</button></div>`;
        }
      }
    } else {
      this.recordAnswer(entry, false, Date.now() - this.questionStartedAt);
      this.match.wrong.add(left);
      this.paintMatch();
      setTimeout(() => {
        if (!this.match) return;
        this.match.wrong.clear();
        this.paintMatch();
      }, 550);
    }
  }

  paintMatch() {
    const match = this.match;
    if (!match) return;
    this.root.querySelectorAll('.lw-match-item').forEach((button) => {
      const entryId = button.getAttribute('data-entry');
      button.classList.toggle('selected', entryId === match.selectedLeft || entryId === match.selectedRight);
      button.classList.toggle('matched', match.matched.has(entryId));
      button.classList.toggle('miss', match.wrong.has(entryId));
      button.disabled = match.matched.has(entryId);
    });
  }

  next() {
    if (this.finished) return;
    this.locked = false;
    this.index += 1;
    this.match = null;
    if (this.index >= this.questions.length) {
      if (this.config.endless) {
        const extra = buildQuestions({
          entries: this.mode === 'language' ? this.allEntries : this.entries,
          mode: this.mode,
          rng: this.rng,
          filters: { categories: this.settings.categories, difficulties: this.settings.difficulties },
          allEntries: this.allEntries,
        });
        this.questions = this.questions.concat(extra);
      } else {
        this.finish('complete');
        return;
      }
    }
    this.render();
  }

  requestQuit() {
    if (this.finished) return;
    const message = this.t('play_quit_confirm', null, 'End this session and see your results?');
    if (typeof window !== 'undefined' && typeof window.confirm === 'function' && !window.confirm(message)) return;
    this.finish('quit');
  }

  finish(reason) {
    if (this.finished) return;
    this.finished = true;
    this.destroy();
    this.onFinish({
      pairId: this.pair ? this.pair.id : '',
      mode: this.mode,
      score: this.score,
      correct: this.correct,
      answers: this.answers,
      bestStreak: this.bestStreak,
      log: this.log,
      durationMs: Date.now() - this.startedAt,
      reason,
    });
  }
}
