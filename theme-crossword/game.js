/**
 * theme-crossword/game.js
 * One themed crossword level at a time, with CEFR levels per theme.
 * The pure grid builder lives in crossword-engine.js; this file owns the UI.
 */
(function () {
  'use strict';

  const GAME_ID = 'theme-crossword';
  const STORAGE_KEY = 'cosy_theme_crossword_progress_v1';
  const LAYOUT_KEY = 'cosy_theme_crossword_layout_v1';
  const LANGUAGE_KEY = 'cosy_theme_crossword_language_v1';
  const THEMES = Array.isArray(window.THEME_CROSSWORD_THEMES) ? window.THEME_CROSSWORD_THEMES : [];
  const Engine = window.COSYCrosswordEngine;
  const BOARD_SPLITS = window.COSY_CROSSWORD_BOARD_SPLITS || {};
  const LANGUAGE_LABELS = typeof window.cosyLanguageLabels === 'function'
    ? window.cosyLanguageLabels(["en", "fr", "it", "ru", "el"])
    : [];
  const LANGUAGES = Array.isArray(window.THEME_CROSSWORD_LANGUAGES) && window.THEME_CROSSWORD_LANGUAGES.length
    ? window.THEME_CROSSWORD_LANGUAGES
    : [{ code: 'en', name: 'English', native: 'English', flag: '🇬🇧', source: 'authored' }];

  const state = {
    view: 'themes',
    themeId: null,
    levelIndex: 0,
    boards: [],
    activeBoard: 0,
    puzzle: null,
    cells: null,
    selected: null,
    direction: 'across',
    activeWordId: null,
    completedWords: new Set(),
    wrongWords: new Set(),
    score: 0,
    mistakes: 0,
    hints: 0,
    elapsed: 0,
    startedAt: 0,
    timerId: null,
    completeOpen: false,
    layoutMode: 'merged',
    practiceLang: 'en',
    languageFallback: false
  };

  let root = null;

  const cellKey = (r, c) => r + ',' + c;
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
  };

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getTheme(themeId) {
    return THEMES.find((theme) => theme.id === themeId) || null;
  }

  function practiceLanguage() {
    return LANGUAGES.find((lang) => lang.code === state.practiceLang) || LANGUAGES[0];
  }

  function languageLabel() {
    return practiceLanguage().native || practiceLanguage().name || 'English';
  }

  function themeName(theme) {
    const lang = practiceLanguage();
    const translated = lang.themeI18n && lang.themeI18n[theme.id];
    return translated && translated[0] ? translated[0] : theme.name;
  }

  function themeDescription(theme) {
    const lang = practiceLanguage();
    const translated = lang.themeI18n && lang.themeI18n[theme.id];
    return translated && translated[1] ? translated[1] : theme.description;
  }

  function loadPracticeLang() {
    try {
      const saved = localStorage.getItem(LANGUAGE_KEY);
      if (LANGUAGES.some(function (lang) { return lang.code === saved; })) return saved;
    } catch (error) {
      /* storage is optional */
    }
    return 'en';
  }

  function savePracticeLang() {
    try {
      localStorage.setItem(LANGUAGE_KEY, state.practiceLang);
    } catch (error) {
      /* storage is optional */
    }
  }

  function languagePickerHtml() {
    return `
      <label class="tc-practice-lang">
        <span>Practice language</span>
        <select id="tc-practice-lang" aria-label="Practice language">
          ${LANGUAGES.map(function (lang) {
            return `<option value="${escapeHtml(lang.code)}" ${lang.code === state.practiceLang ? 'selected' : ''}>${escapeHtml(lang.flag + ' ' + lang.native)}</option>`;
          }).join('')}
        </select>
      </label>`;
  }

  function getLevel() {
    const theme = getTheme(state.themeId);
    if (!theme) return null;
    return theme.levels[state.levelIndex] || null;
  }

  function currentBoard() {
    return state.boards[state.activeBoard] || null;
  }

  function activateBoard(index) {
    const board = state.boards[index];
    if (!board) return;
    state.activeBoard = index;
    state.puzzle = board.puzzle;
    state.cells = board.cells;
    state.selected = board.selected;
    state.direction = board.direction;
    state.activeWordId = board.activeWordId;
    state.completedWords = board.completedWords;
    state.wrongWords = board.wrongWords;
  }

  function syncBoard() {
    const board = currentBoard();
    if (!board) return;
    board.selected = state.selected;
    board.direction = state.direction;
    board.activeWordId = state.activeWordId;
    board.completedWords = state.completedWords;
    board.wrongWords = state.wrongWords;
  }

  function getWord(wordId, board) {
    board = board || currentBoard();
    if (!board) return null;
    return board.puzzle.words.find((word) => word.id === wordId) || null;
  }

  function getActiveWord(board) {
    board = board || currentBoard();
    return board ? getWord(board.activeWordId, board) : null;
  }

  function getCellState(pos, board) {
    board = board || currentBoard();
    return board && board.cells ? board.cells.get(cellKey(pos.r, pos.c)) || null : null;
  }

  function wordsAt(r, c, board) {
    board = board || currentBoard();
    if (!board) return [];
    return board.puzzle.words.filter((word) => word.cells.some((pos) => pos.r === r && pos.c === c));
  }

  function loadProgress() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (error) {
      return {};
    }
  }

  function saveProgress(progress) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (error) {
      /* storage is optional */
    }
  }

  function loadLayoutMode() {
    try {
      return localStorage.getItem(LAYOUT_KEY) === 'split' ? 'split' : 'merged';
    } catch (error) {
      return 'merged';
    }
  }

  function saveLayoutMode() {
    try {
      localStorage.setItem(LAYOUT_KEY, state.layoutMode);
    } catch (error) {
      /* storage is optional */
    }
  }

  function usesSingleBoard(theme) {
    return !!(theme && theme.singleBoard) || state.layoutMode === 'merged';
  }

  function levelResult(themeId, levelIndex) {
    const progress = loadProgress();
    const theme = progress[themeId];
    if (!theme || !theme.levels) return null;
    const result = theme.levels[state.practiceLang + ':' + levelIndex];
    if (result) return result;
    return state.practiceLang === 'en' ? theme.levels[String(levelIndex)] || null : null;
  }

  function themeCompletedCount(themeId) {
    const theme = getTheme(themeId);
    if (!theme) return 0;
    let done = 0;
    theme.levels.forEach(function (level, index) {
      const result = levelResult(themeId, index);
      if (result && result.completed) done++;
    });
    return done;
  }

  function isThemeComplete(themeId) {
    const theme = getTheme(themeId);
    return !!theme && themeCompletedCount(themeId) === theme.levels.length;
  }

  function bestOverall() {
    const progress = loadProgress();
    let best = 0;
    Object.keys(progress).forEach(function (themeId) {
      const levels = progress[themeId] && progress[themeId].levels;
      if (!levels) return;
      Object.keys(levels).forEach(function (key) {
        const score = Number(levels[key] && levels[key].bestScore) || 0;
        if (score > best) best = score;
      });
    });
    return best;
  }

  function saveLevelResult(themeId, levelIndex, score, time) {
    const progress = loadProgress();
    if (!progress[themeId]) progress[themeId] = { levels: {} };
    if (!progress[themeId].levels) progress[themeId].levels = {};
    const key = state.practiceLang + ':' + levelIndex;
    const legacy = state.practiceLang === 'en' ? progress[themeId].levels[String(levelIndex)] : null;
    const previous = progress[themeId].levels[key] || legacy || {};
    progress[themeId].levels[key] = {
      completed: true,
      bestScore: Math.max(Number(previous.bestScore) || 0, score),
      bestTime: previous.bestTime ? Math.min(Number(previous.bestTime), time) : time,
      lastScore: score,
      lastTime: time
    };
    saveProgress(progress);
  }

  function buildCells(puzzle) {
    const cells = new Map();
    for (let r = 0; r < puzzle.rows; r++) {
      for (let c = 0; c < puzzle.cols; c++) {
        const gridCell = puzzle.grid[r][c];
        if (!gridCell) continue;
        cells.set(cellKey(r, c), {
          letter: gridCell.letter,
          userLetter: '',
          revealed: false,
          correct: false,
          wrong: false
        });
      }
    }
    return cells;
  }

  function buildBoard(puzzle, index) {
    const board = {
      puzzle: puzzle,
      index: index,
      cells: buildCells(puzzle),
      selected: null,
      direction: 'across',
      activeWordId: null,
      completedWords: new Set(),
      wrongWords: new Set()
    };
    const first = puzzle.words[0];
    if (first) {
      board.direction = first.direction;
      board.activeWordId = first.id;
      board.selected = { r: first.cells[0].r, c: first.cells[0].c };
    }
    return board;
  }

  function renderThemes() {
    state.view = 'themes';
    stopTimer();
    const totalLevels = THEMES.reduce((sum, theme) => sum + theme.levels.length, 0);
    const totalCrosswords = THEMES.reduce(function (sum, theme) {
      return sum + theme.levels.length * (usesSingleBoard(theme) ? 1 : 2);
    }, 0);
    const completedLevels = THEMES.reduce((sum, theme) => sum + themeCompletedCount(theme.id), 0);

    root.innerHTML = `
      <div class="tc-shell">
        <section class="tc-hero">
          <div class="tc-hero-row">
            <div>
              <h2>Theme Crossword</h2>
              <p>One themed level at a time. Pick a theme, then work through its CEFR levels from starter to proficiency. Each level has twenty or more words in one themed crossword, with an optional two-grid split. ${escapeHtml(languageLabel())} vocabulary practice.</p>
            </div>
            <div class="tc-hero-actions">
              ${languagePickerHtml()}
              <button class="tc-btn tc-btn-ghost-light tc-btn-small" type="button" data-action="reset-progress">Reset progress</button>
            </div>
          </div>
          <div class="tc-hero-row" style="margin-top:1rem; align-items:center;">
            <div class="tc-progress-track" style="max-width:340px;">
              <div class="tc-progress-fill" style="width:${totalLevels ? Math.round((completedLevels / totalLevels) * 100) : 0}%;"></div>
            </div>
            <span class="tc-progress-text" style="font-size:0.8rem;font-weight:800;">${completedLevels} of ${totalLevels} levels complete</span>
          </div>
        </section>

        <section>
          <div class="tc-section-head">
            <h3>Choose a theme</h3>
            <p>${THEMES.length} themes · ${totalCrosswords} crosswords</p>
          </div>
          <div class="tc-theme-grid">
            ${THEMES.map(themeCardHtml).join('')}
          </div>
        </section>
      </div>`;

    updateSharedScore();
  }

  function themeStyle(theme) {
    return `--tc-theme-image:url('${escapeHtml(theme.art || '')}');--tc-theme-accent:${escapeHtml(theme.accent || '#0abbb5')};`;
  }

  function themeCardHtml(theme) {
    const done = themeCompletedCount(theme.id);
    const total = theme.levels.length;
    const percent = total ? Math.round((done / total) * 100) : 0;
    return `
      <button class="tc-theme-card" type="button" data-action="open-theme" data-theme="${escapeHtml(theme.id)}" style="${themeStyle(theme)}">
        <div class="tc-theme-top">
          <div class="tc-theme-icon" aria-hidden="true">${escapeHtml(theme.icon)}</div>
          <div class="tc-theme-name">${escapeHtml(themeName(theme))}</div>
        </div>
        <div class="tc-theme-desc">${escapeHtml(themeDescription(theme))}</div>
        <div class="tc-theme-foot">
          <div class="tc-progress-track"><div class="tc-progress-fill" style="width:${percent}%;"></div></div>
          <span class="tc-progress-text">${done}/${total}</span>
        </div>
      </button>`;
  }

  function renderLevels(themeId) {
    const theme = getTheme(themeId);
    if (!theme) {
      renderThemes();
      return;
    }
    state.view = 'levels';
    state.themeId = themeId;
    stopTimer();

    root.innerHTML = `
      <div class="tc-shell">
        <div class="tc-level-head tc-level-head-art" style="${themeStyle(theme)}">
          <div class="tc-level-title">
            <div class="tc-theme-icon" aria-hidden="true">${escapeHtml(theme.icon)}</div>
            <div>
              <h2>${escapeHtml(themeName(theme))}</h2>
              <p>${escapeHtml(themeDescription(theme))}</p>
            </div>
          </div>
          <div class="tc-level-head-actions">
            ${languagePickerHtml()}
            <button class="tc-btn" type="button" data-action="back-themes">← All themes</button>
          </div>
        </div>

        <div class="tc-section-head" style="${themeStyle(theme)}">
          <h3>Choose a level</h3>
          <div class="tc-level-head-actions">
            ${theme.singleBoard ? '' : `
            <div class="tc-layout-switch" role="group" aria-label="Crossword layout">
              <button class="tc-layout-option ${state.layoutMode === 'merged' ? 'is-active' : ''}" type="button" data-action="layout-merged" aria-pressed="${state.layoutMode === 'merged'}">One grid</button>
              <button class="tc-layout-option ${state.layoutMode === 'split' ? 'is-active' : ''}" type="button" data-action="layout-split" aria-pressed="${state.layoutMode === 'split'}">Two grids</button>
            </div>`}
            <p>${themeCompletedCount(theme.id)} of ${theme.levels.length} complete</p>
          </div>
        </div>

        <div class="tc-level-grid">
          ${theme.levels.map(function (level, index) {
            return levelCardHtml(theme, level, index);
          }).join('')}
        </div>
      </div>`;

    updateSharedScore();
  }

  function levelCardHtml(theme, level, index) {
    const result = levelResult(theme.id, index);
    const complete = !!(result && result.completed);
    const best = complete ? 'Best: ' + (Number(result.bestScore) || 0) : 'Not played yet';
    return `
      <button class="tc-level-card ${complete ? 'is-complete' : ''}" type="button" data-action="start-level" data-theme="${escapeHtml(theme.id)}" data-level="${index}">
        <div class="tc-level-card-top">
          <div class="tc-level-medal" aria-hidden="true">${complete ? '✓' : level.level}</div>
          <div>
            <div class="tc-level-name">${escapeHtml(level.name)}</div>
            <div class="tc-level-sub">${level.words.length} words · Level ${level.level}</div>
          </div>
        </div>
        <div class="tc-level-badges">
          <span class="tc-badge">CEFR ${escapeHtml(level.cefr)}</span>
          ${complete ? '<span class="tc-badge tc-badge-complete">Complete</span>' : ''}
        </div>
        <div class="tc-level-foot">
          <span>${escapeHtml(best)}</span>
          <span>Play →</span>
        </div>
      </button>`;
  }

  function puzzleScore(puzzle) {
    if (!puzzle || !puzzle.rows || !puzzle.cols) return Infinity;
    const aspect = Math.max(puzzle.rows, puzzle.cols) / Math.min(puzzle.rows, puzzle.cols);
    return puzzle.rows * puzzle.cols * (1 + (aspect - 1) * 0.85);
  }

  function generatePuzzle(words) {
    if (!Engine) return null;
    let best = null;
    let bestScore = Infinity;
    for (let attempt = 0; attempt < 6; attempt++) {
      const seed = (Date.now() + attempt * 7919) >>> 0;
      const puzzle = Engine.generate(words, {
        rng: Engine.mulberry32(seed),
        stepsPerFirst: 6000
      });
      if (!puzzle || puzzle.placedCount === 0) continue;
      const score = puzzleScore(puzzle);
      const moreWords = !best || puzzle.placedCount > best.placedCount;
      if (moreWords || (puzzle.placedCount === best.placedCount && score < bestScore)) {
        best = puzzle;
        bestScore = score;
      }
      if (best.placedCount === words.length && bestScore <= words.length * 14) break;
    }
    return best;
  }

  function prepareBoardPuzzle(words, index) {
    const puzzle = generatePuzzle(words);
    if (!puzzle) return null;
    const idMap = new Map();
    puzzle.words.forEach(function (word) {
      const nextId = 'b' + index + '-' + word.id;
      idMap.set(word.id, nextId);
      word.id = nextId;
    });
    puzzle.grid.forEach(function (row) {
      row.forEach(function (cell) {
        if (!cell) return;
        if (cell.acrossId) cell.acrossId = idMap.get(cell.acrossId) || cell.acrossId;
        if (cell.downId) cell.downId = idMap.get(cell.downId) || cell.downId;
      });
    });
    return puzzle;
  }

  function chunksFor(theme, level, words) {
    if (usesSingleBoard(theme)) return [words];
    const custom = state.practiceLang === 'en' && BOARD_SPLITS[theme.id] && BOARD_SPLITS[theme.id][theme.levels.indexOf(level)];
    if (custom) {
      return custom.map(function (indices) {
        return indices.map(function (wordIndex) { return words[wordIndex]; }).filter(Boolean);
      }).filter(function (chunk) { return chunk.length; });
    }
    const splitAt = Math.ceil(words.length / 2);
    return [words.slice(0, splitAt), words.slice(splitAt)].filter(function (chunk) {
      return chunk.length;
    });
  }

  async function wordsForLevel(theme, level) {
    state.languageFallback = false;
    if (state.practiceLang === 'en' || !window.ThemeCrosswordLanguageData) return level.words;
    const loaded = await window.ThemeCrosswordLanguageData.loadThemeWords(state.practiceLang, level.cefr, theme.id);
    if (loaded && loaded.words && loaded.words.length >= 20) return loaded.words;
    state.languageFallback = true;
    return level.words;
  }

  async function startLevel(themeId, levelIndex) {
    const theme = getTheme(themeId);
    if (!theme) return;
    const level = theme.levels[levelIndex];
    if (!level) return;

    stopTimer();
    state.view = 'loading';
    state.themeId = themeId;
    state.levelIndex = levelIndex;
    root.innerHTML = `
      <div class="tc-shell">
        <div class="tc-empty">
          <strong>Building ${escapeHtml(themeName(theme))}…</strong>
          <p>Loading ${escapeHtml(languageLabel())} words for ${escapeHtml(level.name)}.</p>
        </div>
      </div>`;

    const words = await wordsForLevel(theme, level);
    let chunks = chunksFor(theme, level, words);
    let puzzles = chunks.map(function (chunk, index) {
      return prepareBoardPuzzle(chunk, index);
    });
    if (puzzles.some(function (puzzle) { return !puzzle; }) && state.practiceLang !== 'en') {
      state.languageFallback = true;
      chunks = chunksFor(theme, level, level.words);
      puzzles = chunks.map(function (chunk, index) {
        return prepareBoardPuzzle(chunk, index);
      });
    }
    if (puzzles.some(function (puzzle) { return !puzzle; })) {
      renderFatal('This puzzle could not be built. Please try another level.');
      return;
    }

    state.view = 'play';
    state.boards = puzzles.map(function (puzzle, index) { return buildBoard(puzzle, index); });
    activateBoard(0);
    state.score = 0;
    state.mistakes = 0;
    state.hints = 0;
    state.elapsed = 0;
    state.completeOpen = false;

    renderPlay();
    startTimer();
  }

  function boardPanelHtml(board, index) {
    const across = board.puzzle.words.filter((word) => word.direction === 'across');
    const down = board.puzzle.words.filter((word) => word.direction === 'down');
    const label = state.boards.length === 1 ? 'Crossword' : 'Grid ' + String.fromCharCode(65 + index);
    return `
      <section class="tc-board-panel ${index === state.activeBoard ? 'is-active' : ''}" data-board-panel="${index}">
        <div class="tc-board-panel-head">
          <h3>${label}</h3>
          <span id="tc-board-count-${index}">${board.completedWords.size}/${board.puzzle.words.length}</span>
        </div>
        <div class="tc-board-card">
          <div class="tc-grid-wrap">
            <div class="tc-grid" id="tc-grid-${index}" style="grid-template-columns: repeat(${board.puzzle.cols}, minmax(0, 1fr));" aria-label="${label} grid">
              ${gridHtml(board, index)}
            </div>
          </div>
        </div>
        <div class="tc-clues tc-clues-compact">
          <div class="tc-clue-col">
            <h3>Across →</h3>
            <div class="tc-clue-list">${across.map((word) => clueHtml(board, word)).join('')}</div>
          </div>
          <div class="tc-clue-col">
            <h3>Down ↓</h3>
            <div class="tc-clue-list">${down.map((word) => clueHtml(board, word)).join('')}</div>
          </div>
        </div>
      </section>`;
  }

  function renderPlay() {
    const theme = getTheme(state.themeId);
    const level = getLevel();
    const board = currentBoard();
    if (!theme || !level || !board) return;

    const totalWords = state.boards.reduce(function (sum, item) {
      return sum + item.puzzle.words.length;
    }, 0);
    const active = getActiveWord();

    root.innerHTML = `
      <div class="tc-shell">
        <div class="tc-play-head tc-play-head-art" style="${themeStyle(theme)}">
          <div class="tc-play-title">
            <div class="tc-theme-icon" aria-hidden="true">${escapeHtml(theme.icon)}</div>
            <div>
              <h2>${escapeHtml(themeName(theme))}</h2>
              <p>${escapeHtml(level.name)} · CEFR ${escapeHtml(level.cefr)} · Level ${level.level} · ${escapeHtml(languageLabel())}</p>
            </div>
          </div>
          <div class="tc-play-tools">
            <button class="tc-btn tc-btn-small" type="button" data-action="back-levels">← Levels</button>
            <button class="tc-btn tc-btn-small" type="button" data-action="hint">Hint</button>
            <button class="tc-btn tc-btn-small" type="button" data-action="reveal">Reveal</button>
            <button class="tc-btn tc-btn-small" type="button" data-action="check">Check</button>
            <button class="tc-btn tc-btn-small" type="button" data-action="restart">Restart</button>
          </div>
        </div>

        <div class="tc-stats" aria-label="Puzzle progress">
          <div class="tc-stat"><span>Words</span><strong id="tc-words-stat">0/${totalWords}</strong></div>
          <div class="tc-stat"><span>Score</span><strong id="tc-score-stat">0</strong></div>
          <div class="tc-stat"><span>Time</span><strong id="tc-time-stat">00:00</strong></div>
          <div class="tc-stat"><span>Mistakes</span><strong id="tc-mistakes-stat">0</strong></div>
        </div>

        <div class="tc-active-clue" id="tc-active-clue">${active ? `<strong>${state.boards.length === 1 ? '' : String.fromCharCode(65 + state.activeBoard)}${active.number} ${active.direction.toUpperCase()}:</strong> ${escapeHtml(active.clue)}` : 'Select a clue to begin.'}</div>
        ${state.languageFallback ? '<div class="tc-lang-note">Target-language words are unavailable right now, so this level is showing the English list.</div>' : ''}

        <div class="tc-play-layout ${state.boards.length === 1 ? 'tc-play-layout-single' : 'tc-play-layout-multi'}" style="${themeStyle(theme)}">
          ${state.boards.map(boardPanelHtml).join('')}
        </div>

        <div class="tc-live" id="tc-live" role="status" aria-live="polite"></div>
        ${keyboardHtml()}
      </div>`;

    updateStats();
    updateHighlights();
    updateTabindex();
    updateSharedScore();
    focusCell(state.activeBoard, state.selected);
  }

  function gridHtml(board, index) {
    const puzzle = board.puzzle;
    let html = '';
    for (let r = 0; r < puzzle.rows; r++) {
      for (let c = 0; c < puzzle.cols; c++) {
        const gridCell = puzzle.grid[r][c];
        if (!gridCell) {
          html += '<div class="tc-cell black" aria-hidden="true"></div>';
          continue;
        }
        const cell = board.cells.get(cellKey(r, c));
        const classes = ['tc-cell'];
        if (isCellInActiveWord(r, c, board)) classes.push('active');
        if (board.selected && board.selected.r === r && board.selected.c === c) classes.push('selected');
        if (cell.correct) classes.push('correct');
        if (cell.revealed) classes.push('revealed');
        if (cell.wrong) classes.push('wrong');
        html += `
          <button class="${classes.join(' ')}" type="button" data-action="cell" data-board="${index}" data-r="${r}" data-c="${c}" aria-label="${cellAriaLabel(r, c, gridCell, cell)}">
            ${gridCell.number ? `<span class="tc-num">${gridCell.number}</span>` : ''}
            <span class="tc-letter">${escapeHtml(cell.userLetter)}</span>
          </button>`;
      }
    }
    return html;
  }

  function cellAriaLabel(r, c, gridCell, cell) {
    const parts = ['Row ' + (r + 1), 'column ' + (c + 1)];
    if (gridCell.number) parts.push('clue ' + gridCell.number);
    parts.push(cell.userLetter ? 'letter ' + cell.userLetter : 'empty');
    if (cell.correct) parts.push('correct');
    if (cell.revealed) parts.push('revealed');
    return parts.join(', ');
  }

  function clueHtml(board, word) {
    const complete = board.completedWords.has(word.id);
    const active = board.activeWordId === word.id;
    const prefix = state.boards.length === 1 ? '' : String.fromCharCode(65 + board.index);
    return `
      <button class="tc-clue ${active ? 'is-active' : ''} ${complete ? 'is-complete' : ''}" type="button" data-action="clue" data-board="${board.index}" data-word="${escapeHtml(word.id)}">
        <span class="tc-clue-num">${prefix}${word.number}.</span>
        <span>${escapeHtml(word.clue)}</span>
      </button>`;
  }

  function keyboardRows() {
    if (state.practiceLang === 'en') {
      return [
        ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
        ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
        ['Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACKSPACE']
      ];
    }
    const letters = new Set();
    state.boards.forEach(function (board) {
      board.puzzle.words.forEach(function (word) {
        Array.from(word.word).forEach(function (letter) { letters.add(letter); });
      });
    });
    const keys = Array.from(letters).sort(function (a, b) { return a.localeCompare(b); });
    const rows = [];
    for (let i = 0; i < keys.length; i += 10) rows.push(keys.slice(i, i + 10));
    if (rows.length) rows[rows.length - 1].push('BACKSPACE');
    return rows;
  }

  function keyboardHtml() {
    const rows = keyboardRows();
    return `
      <div class="tc-keyboard ${state.practiceLang === 'en' ? '' : 'tc-keyboard-target'}" aria-label="On-screen keyboard">
        ${rows.map(function (row) {
          return `<div class="tc-keyboard-row">${row.map(function (key) {
            if (key === 'BACKSPACE') {
              return '<button class="tc-key wide" type="button" data-action="key" data-key="BACKSPACE" aria-label="Delete letter">⌫ Delete</button>';
            }
            return `<button class="tc-key" type="button" data-action="key" data-key="${escapeHtml(key)}" aria-label="Letter ${escapeHtml(key)}">${escapeHtml(key)}</button>`;
          }).join('')}</div>`;
        }).join('')}
      </div>`;
  }

  function isCellInActiveWord(r, c, board) {
    const word = getActiveWord(board);
    return !!word && word.cells.some((pos) => pos.r === r && pos.c === c);
  }

  function getCellEl(index, r, c) {
    return root.querySelector('.tc-cell[data-board="' + index + '"][data-r="' + r + '"][data-c="' + c + '"]');
  }

  function focusCell(index, pos) {
    if (!pos) return;
    const el = getCellEl(index, pos.r, pos.c);
    if (el) el.focus({ preventScroll: true });
  }

  function updateTabindex() {
    root.querySelectorAll('.tc-cell[data-action="cell"]').forEach(function (el) {
      const index = Number(el.dataset.board);
      const board = state.boards[index];
      const r = Number(el.dataset.r);
      const c = Number(el.dataset.c);
      const selected = index === state.activeBoard && board.selected && board.selected.r === r && board.selected.c === c;
      el.tabIndex = selected ? 0 : -1;
    });
  }

  function updateCell(pos, board) {
    board = board || currentBoard();
    if (!board) return;
    const el = getCellEl(board.index, pos.r, pos.c);
    const cell = getCellState(pos, board);
    if (!el || !cell) return;
    const gridCell = board.puzzle.grid[pos.r][pos.c];
    el.classList.toggle('correct', !!cell.correct);
    el.classList.toggle('revealed', !!cell.revealed);
    el.classList.toggle('wrong', !!cell.wrong);
    const letterEl = el.querySelector('.tc-letter');
    if (letterEl) letterEl.textContent = cell.userLetter || '';
    el.setAttribute('aria-label', cellAriaLabel(pos.r, pos.c, gridCell, cell));
  }

  function updateBoardHighlights(board) {
    for (let r = 0; r < board.puzzle.rows; r++) {
      for (let c = 0; c < board.puzzle.cols; c++) {
        if (!board.puzzle.grid[r][c]) continue;
        const el = getCellEl(board.index, r, c);
        if (!el) continue;
        el.classList.toggle('active', isCellInActiveWord(r, c, board));
        el.classList.toggle('selected', !!(board.selected && board.selected.r === r && board.selected.c === c));
      }
    }
    root.querySelectorAll('[data-action="clue"][data-board="' + board.index + '"]').forEach(function (el) {
      const wordId = el.dataset.word;
      el.classList.toggle('is-active', board.activeWordId === wordId);
      el.classList.toggle('is-complete', board.completedWords.has(wordId));
    });
    const countEl = root.querySelector('#tc-board-count-' + board.index);
    if (countEl) countEl.textContent = board.completedWords.size + '/' + board.puzzle.words.length;
  }

  function updateHighlights() {
    if (!state.boards.length) return;
    syncBoard();
    state.boards.forEach(updateBoardHighlights);
    root.querySelectorAll('[data-board-panel]').forEach(function (el) {
      el.classList.toggle('is-active', Number(el.dataset.boardPanel) === state.activeBoard);
    });
    updateActiveClue();
    updateTabindex();
  }

  function updateActiveClue() {
    const el = root.querySelector('#tc-active-clue');
    if (!el) return;
    const word = getActiveWord();
    if (!word) {
      el.textContent = 'Select a clue to begin.';
      return;
    }
    const prefix = String.fromCharCode(65 + state.activeBoard);
    el.innerHTML = `<strong>${prefix}${word.number} ${word.direction.toUpperCase()}:</strong> ${escapeHtml(word.clue)}`;
  }

  function updateStats() {
    const wordsEl = root.querySelector('#tc-words-stat');
    const scoreEl = root.querySelector('#tc-score-stat');
    const timeEl = root.querySelector('#tc-time-stat');
    const mistakesEl = root.querySelector('#tc-mistakes-stat');
    if (wordsEl) {
      const done = state.boards.reduce(function (sum, board) { return sum + board.completedWords.size; }, 0);
      const total = state.boards.reduce(function (sum, board) { return sum + board.puzzle.words.length; }, 0);
      wordsEl.textContent = done + '/' + total;
    }
    if (scoreEl) scoreEl.textContent = String(state.score);
    if (timeEl) timeEl.textContent = formatTime(state.elapsed);
    if (mistakesEl) mistakesEl.textContent = String(state.mistakes);
    updateSharedScore();
  }

  function updateSharedScore() {
    const current = document.getElementById('current-score');
    const high = document.getElementById('high-score');
    if (current) {
      const latest = window.COSYScores && COSYScores.latest
        ? (COSYScores.latest(GAME_ID) || {}).score || 0
        : 0;
      current.textContent = String(state.view === 'play' ? state.score : latest);
    }
    if (high) {
      const sharedBest = window.COSYScores && COSYScores.bestAny
        ? (COSYScores.bestAny(GAME_ID) || {}).score || 0
        : 0;
      high.textContent = String(Math.max(bestOverall(), sharedBest));
    }
  }

  function setLive(message) {
    const el = root.querySelector('#tc-live');
    if (el) el.textContent = message;
  }

  function selectWord(wordId, index) {
    index = typeof index === 'number' ? index : state.activeBoard;
    if (index !== state.activeBoard) {
      syncBoard();
      activateBoard(index);
    }
    const word = getWord(wordId);
    if (!word) return;
    let target = word.cells.find(function (pos) {
      const cell = getCellState(pos);
      return cell && !cell.correct && !cell.revealed && !cell.userLetter;
    });
    if (!target) {
      target = word.cells.find(function (pos) {
        const cell = getCellState(pos);
        return cell && !cell.correct && !cell.revealed;
      });
    }
    if (!target) target = word.cells[0];
    state.activeWordId = word.id;
    state.direction = word.direction;
    state.selected = { r: target.r, c: target.c };
    syncBoard();
    updateHighlights();
    focusCell(state.activeBoard, target);
  }

  function selectCell(r, c, directionOverride, index) {
    index = typeof index === 'number' ? index : state.activeBoard;
    if (index !== state.activeBoard) {
      syncBoard();
      activateBoard(index);
    }
    if (!state.puzzle) return;
    const gridCell = state.puzzle.grid[r][c];
    if (!gridCell) return;

    const sameCell = state.selected && state.selected.r === r && state.selected.c === c;
    if (sameCell && !directionOverride) {
      if (gridCell.acrossId && gridCell.downId) {
        state.direction = state.direction === 'across' ? 'down' : 'across';
      }
    }
    if (directionOverride) state.direction = directionOverride;

    let wordId = null;
    if (state.direction === 'across' && gridCell.acrossId) wordId = gridCell.acrossId;
    else if (state.direction === 'down' && gridCell.downId) wordId = gridCell.downId;
    else wordId = gridCell.acrossId || gridCell.downId;

    state.selected = { r: r, c: c };
    state.activeWordId = wordId;
    const word = getWord(wordId);
    if (word) state.direction = word.direction;
    syncBoard();
    updateHighlights();
    focusCell(state.activeBoard, state.selected);
  }

  function toggleDirection() {
    if (!state.selected || !state.puzzle) return;
    const gridCell = state.puzzle.grid[state.selected.r][state.selected.c];
    if (!gridCell || !gridCell.acrossId || !gridCell.downId) return;
    state.direction = state.direction === 'across' ? 'down' : 'across';
    state.activeWordId = state.direction === 'across' ? gridCell.acrossId : gridCell.downId;
    updateHighlights();
  }

  function moveSelection(dr, dc) {
    if (!state.selected) return;
    let r = state.selected.r;
    let c = state.selected.c;
    for (let step = 0; step < Math.max(state.puzzle.rows, state.puzzle.cols); step++) {
      r += dr;
      c += dc;
      if (r < 0 || c < 0 || r >= state.puzzle.rows || c >= state.puzzle.cols) return;
      if (state.puzzle.grid[r][c]) {
        selectCell(r, c, dr !== 0 ? 'down' : 'across');
        return;
      }
    }
  }

  function moveToNextEditableInWord() {
    const word = getActiveWord();
    if (!word || !state.selected) return false;
    const index = word.cells.findIndex((pos) => pos.r === state.selected.r && pos.c === state.selected.c);
    for (let i = index + 1; i < word.cells.length; i++) {
      const cell = getCellState(word.cells[i]);
      if (cell && !cell.correct && !cell.revealed) {
        state.selected = { r: word.cells[i].r, c: word.cells[i].c };
        updateHighlights();
        focusCell(state.activeBoard, state.selected);
        return true;
      }
    }
    return false;
  }

  function moveToPreviousEditableInWord() {
    const word = getActiveWord();
    if (!word || !state.selected) return false;
    const index = word.cells.findIndex((pos) => pos.r === state.selected.r && pos.c === state.selected.c);
    for (let i = index - 1; i >= 0; i--) {
      const cell = getCellState(word.cells[i]);
      if (cell && !cell.correct && !cell.revealed) {
        state.selected = { r: word.cells[i].r, c: word.cells[i].c };
        updateHighlights();
        focusCell(state.activeBoard, state.selected);
        return true;
      }
    }
    return false;
  }

  function clearWrongAt(r, c) {
    wordsAt(r, c).forEach(function (word) {
      state.wrongWords.delete(word.id);
      word.cells.forEach(function (pos) {
        const cell = getCellState(pos);
        if (cell && cell.wrong) {
          cell.wrong = false;
          updateCell(pos);
        }
      });
    });
  }

  function typeLetter(letter) {
    if (!state.selected || state.view !== 'play' || state.completeOpen) return;
    let pos = state.selected;
    let cell = getCellState(pos);
    if (!cell) return;

    if (cell.correct || cell.revealed) {
      if (!moveToNextEditableInWord()) return;
      pos = state.selected;
      cell = getCellState(pos);
      if (!cell || cell.correct || cell.revealed) return;
    }

    cell.userLetter = letter;
    cell.wrong = false;
    clearWrongAt(pos.r, pos.c);
    updateCell(pos);

    const el = getCellEl(state.activeBoard, pos.r, pos.c);
    if (el) {
      el.classList.remove('pop');
      void el.offsetWidth;
      el.classList.add('pop');
      setTimeout(function () { el.classList.remove('pop'); }, 300);
    }

    const word = getActiveWord();
    const completed = checkWord(word, { silent: false });
    updateStats();
    if (!completed) moveToNextEditableInWord();
    updateHighlights();
  }

  function deleteLetter() {
    if (!state.selected || state.view !== 'play' || state.completeOpen) return;
    let pos = state.selected;
    let cell = getCellState(pos);
    if (!cell) return;

    if (!cell.userLetter || cell.correct || cell.revealed) {
      if (!moveToPreviousEditableInWord()) return;
      pos = state.selected;
      cell = getCellState(pos);
      if (!cell || cell.correct || cell.revealed) return;
    }

    cell.userLetter = '';
    cell.wrong = false;
    clearWrongAt(pos.r, pos.c);
    updateCell(pos);
    updateHighlights();
    setLive('');
  }

  function checkWord(word, options, board) {
    board = board || currentBoard();
    if (!board || !word || board.completedWords.has(word.id)) return false;
    const cells = word.cells.map(function (pos) { return getCellState(pos, board); });
    if (cells.some(function (cell) { return !cell || !cell.userLetter; })) return false;

    const guess = cells.map(function (cell) { return cell.userLetter; }).join('');
    if (guess === word.word) {
      board.completedWords.add(word.id);
      word.cells.forEach(function (pos) {
        const cell = getCellState(pos, board);
        if (!cell) return;
        cell.correct = true;
        cell.wrong = false;
        updateCell(pos, board);
      });

      const points = 10 * word.word.length + 25 * state.levelIndex;
      state.score += points;
      word.points = points;
      updateStats();
      updateHighlights();
      if (!options || options.silent !== true) setLive('Word correct: ' + word.word);

      const boardIndex = board.index;
      word.cells.forEach(function (pos, index) {
        setTimeout(function () {
          const el = getCellEl(boardIndex, pos.r, pos.c);
          if (!el) return;
          el.classList.remove('pop');
          void el.offsetWidth;
          el.classList.add('pop');
          setTimeout(function () { el.classList.remove('pop'); }, 300);
        }, index * 40);
      });

      maybeFinishLevel();
      return true;
    }

    if (!board.wrongWords.has(word.id)) {
      board.wrongWords.add(word.id);
      state.mistakes++;
      updateStats();
    }
    word.cells.forEach(function (pos) {
      const cell = getCellState(pos, board);
      if (cell && !cell.correct && !cell.revealed) {
        cell.wrong = true;
        updateCell(pos, board);
      }
    });
    if (!options || options.silent !== true) setLive('Not quite — try again.');
    if (!options || options.keepWrong !== true) {
      setTimeout(function () {
        word.cells.forEach(function (pos) {
          const cell = getCellState(pos, board);
          if (cell && cell.wrong) {
            cell.wrong = false;
            updateCell(pos, board);
          }
        });
      }, 750);
    }
    return false;
  }

  function findHintTarget() {
    const word = getActiveWord();
    if (!word) return null;
    const selected = state.selected ? { word: word, pos: state.selected } : null;
    if (selected) {
      const cell = getCellState(selected.pos);
      if (cell && !cell.correct && !cell.revealed && cell.userLetter !== cell.letter) {
        return { word: word, pos: selected.pos };
      }
    }
    const pos = word.cells.find(function (candidate) {
      const cell = getCellState(candidate);
      return cell && !cell.correct && !cell.revealed && cell.userLetter !== cell.letter;
    });
    return pos ? { word: word, pos: pos } : null;
  }

  function hintLetter() {
    if (state.view !== 'play' || state.completeOpen) return;
    let target = findHintTarget();
    if (!target) {
      const unsolved = state.puzzle.words.find((word) => !state.completedWords.has(word.id));
      if (!unsolved) return;
      selectWord(unsolved.id);
      target = findHintTarget();
    }
    if (!target) return;

    const cell = getCellState(target.pos);
    cell.userLetter = cell.letter;
    cell.revealed = true;
    cell.wrong = false;
    state.hints++;
    state.score = Math.max(0, state.score - 5);
    updateCell(target.pos);
    updateStats();
    setLive('Hint used.');
    checkWord(target.word, { silent: true });
    updateHighlights();
    focusCell(state.activeBoard, state.selected);
  }

  function revealWord() {
    if (state.view !== 'play' || state.completeOpen) return;
    let word = getActiveWord();
    if (!word) return;
    if (state.completedWords.has(word.id)) {
      word = state.puzzle.words.find((candidate) => !state.completedWords.has(candidate.id));
      if (!word) return;
      selectWord(word.id);
    }

    word.cells.forEach(function (pos) {
      const cell = getCellState(pos);
      if (!cell) return;
      cell.userLetter = cell.letter;
      cell.revealed = true;
      cell.wrong = false;
      updateCell(pos);
    });
    state.completedWords.add(word.id);
    state.hints += word.word.length;
    state.score = Math.max(0, state.score - 20);
    updateStats();
    updateHighlights();
    setLive('Word revealed.');
    focusCell(state.activeBoard, state.selected);

    maybeFinishLevel();
  }

  function checkAll() {
    if (state.view !== 'play' || state.completeOpen) return;
    let wrongLetters = 0;
    state.boards.forEach(function (board) {
      board.puzzle.words.forEach(function (word) {
        if (board.completedWords.has(word.id)) return;
        checkWord(word, { silent: true, keepWrong: true }, board);
      });
      board.puzzle.words.forEach(function (word) {
        if (board.completedWords.has(word.id)) return;
        word.cells.forEach(function (pos) {
          const cell = getCellState(pos, board);
          if (!cell || cell.correct || cell.revealed || !cell.userLetter) return;
          if (cell.userLetter !== cell.letter) {
            cell.wrong = true;
            wrongLetters++;
            updateCell(pos, board);
          }
        });
      });
    });
    updateStats();
    updateHighlights();
    focusCell(state.activeBoard, state.selected);
    if (wrongLetters > 0) setLive('Checked: wrong letters are highlighted.');
    else setLive('Checked: no wrong letters so far.');
    setTimeout(function () {
      state.boards.forEach(function (board) {
        board.puzzle.words.forEach(function (word) {
          word.cells.forEach(function (pos) {
            const cell = getCellState(pos, board);
            if (cell && cell.wrong) {
              cell.wrong = false;
              updateCell(pos, board);
            }
          });
        });
      });
    }, 1400);
  }

  function restartLevel() {
    if (!state.boards.length) return;
    closeModal();
    state.boards.forEach(function (board) {
      board.cells = buildCells(board.puzzle);
      board.completedWords = new Set();
      board.wrongWords = new Set();
      const first = board.puzzle.words[0];
      board.direction = first.direction;
      board.activeWordId = first.id;
      board.selected = { r: first.cells[0].r, c: first.cells[0].c };
    });
    activateBoard(0);
    state.score = 0;
    state.mistakes = 0;
    state.hints = 0;
    state.elapsed = 0;
    state.completeOpen = false;
    renderPlay();
    startTimer();
  }

  function maybeFinishLevel() {
    if (!state.boards.length) return;
    const complete = state.boards.every(function (board) {
      return board.completedWords.size === board.puzzle.words.length;
    });
    if (complete) setTimeout(finishLevel, 500);
  }

  function finishLevel() {
    if (state.completeOpen || state.view !== 'play') return;
    state.completeOpen = true;
    stopTimer();
    state.elapsed = Math.floor((Date.now() - state.startedAt) / 1000);
    const theme = getTheme(state.themeId);
    const level = getLevel();
    const bonus = Math.max(0, 100 + 50 * state.levelIndex - 5 * state.hints - 10 * state.mistakes);
    state.score += bonus;
    saveLevelResult(state.themeId, state.levelIndex, state.score, state.elapsed);
    if (window.COSYScores) COSYScores.save(GAME_ID, state.practiceLang, level.cefr, state.score);
    updateStats();
    updateSharedScore();

    const hasNext = state.levelIndex + 1 < theme.levels.length;
    const themeDone = isThemeComplete(theme.id);
    const nextAction = hasNext ? 'next-level' : 'back-themes';
    const nextLabel = hasNext ? 'Next level →' : 'Try another theme';
    const message = themeDone
      ? 'You finished every ' + escapeHtml(theme.name) + ' crossword!'
      : 'You finished ' + escapeHtml(theme.name) + ' — ' + escapeHtml(level.name) + '.';

    root.insertAdjacentHTML('beforeend', `
      <div class="tc-modal" role="dialog" aria-modal="true" aria-labelledby="tc-modal-title">
        <div class="tc-modal-card">
          <div class="tc-modal-icon" aria-hidden="true">🎉</div>
          <h2 id="tc-modal-title">Puzzle complete!</h2>
          <p>${message}</p>
          <div class="tc-modal-stats">
            <div class="tc-stat"><span>Score</span><strong>${state.score}</strong></div>
            <div class="tc-stat"><span>Time</span><strong>${formatTime(state.elapsed)}</strong></div>
            <div class="tc-stat"><span>Mistakes</span><strong>${state.mistakes}</strong></div>
            <div class="tc-stat"><span>Help</span><strong>${state.hints}</strong></div>
          </div>
          <div class="tc-modal-actions">
            <button class="tc-btn tc-btn-primary" type="button" data-action="${nextAction}">${nextLabel}</button>
            <button class="tc-btn" type="button" data-action="replay">Play again</button>
            <button class="tc-btn" type="button" data-action="back-levels">Back to levels</button>
          </div>
        </div>
      </div>`);

    const primary = root.querySelector('.tc-modal .tc-btn-primary');
    if (primary) primary.focus({ preventScroll: true });
  }

  function closeModal() {
    const modal = root.querySelector('.tc-modal');
    if (modal) modal.remove();
    state.completeOpen = false;
  }

  function resetProgress() {
    if (!window.confirm('Reset all Theme Crossword progress? This cannot be undone.')) return;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      /* storage is optional */
    }
    renderThemes();
  }

  function startTimer() {
    stopTimer();
    state.startedAt = Date.now();
    state.timerId = setInterval(function () {
      state.elapsed = Math.floor((Date.now() - state.startedAt) / 1000);
      const timeEl = root.querySelector('#tc-time-stat');
      if (timeEl) timeEl.textContent = formatTime(state.elapsed);
    }, 1000);
  }

  function stopTimer() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function handleOnScreenKey(key) {
    if (key === 'BACKSPACE') deleteLetter();
    else if (/^\p{L}$/u.test(key)) typeLetter(key);
  }

  function onChange(event) {
    if (!event.target || event.target.id !== 'tc-practice-lang') return;
    const next = event.target.value;
    if (!LANGUAGES.some(function (lang) { return lang.code === next; })) return;
    state.practiceLang = next;
    savePracticeLang();
    if (state.view === 'levels') renderLevels(state.themeId);
    else renderThemes();
  }

  function onClick(event) {
    const target = event.target.closest('[data-action]');
    if (!target || !root.contains(target)) return;
    const action = target.dataset.action;

    switch (action) {
      case 'open-theme':
        renderLevels(target.dataset.theme);
        break;
      case 'back-themes':
        closeModal();
        renderThemes();
        break;
      case 'start-level':
        startLevel(target.dataset.theme, Number(target.dataset.level));
        break;
      case 'layout-merged':
        state.layoutMode = 'merged';
        saveLayoutMode();
        renderLevels(state.themeId);
        break;
      case 'layout-split':
        state.layoutMode = 'split';
        saveLayoutMode();
        renderLevels(state.themeId);
        break;
      case 'back-levels':
        closeModal();
        renderLevels(state.themeId);
        break;
      case 'cell':
        selectCell(Number(target.dataset.r), Number(target.dataset.c), null, Number(target.dataset.board));
        break;
      case 'clue':
        selectWord(target.dataset.word, Number(target.dataset.board));
        break;
      case 'key':
        handleOnScreenKey(target.dataset.key);
        break;
      case 'hint':
        hintLetter();
        break;
      case 'reveal':
        revealWord();
        break;
      case 'check':
        checkAll();
        break;
      case 'restart':
        restartLevel();
        break;
      case 'reset-progress':
        resetProgress();
        break;
      case 'next-level':
        closeModal();
        startLevel(state.themeId, state.levelIndex + 1);
        break;
      case 'replay':
        closeModal();
        restartLevel();
        break;
      default:
        break;
    }
  }

  function onKeyDown(event) {
    if (state.view !== 'play') return;
    if (state.completeOpen) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
      }
      return;
    }
    const target = event.target;
    const tag = (target && target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || (target && target.isContentEditable)) return;

    const isGridCell = !!(target && target.classList && target.classList.contains('tc-cell'));
    if (!isGridCell && (tag === 'button' || tag === 'a')) return;

    if (event.key.length === 1 && /\p{L}/u.test(event.key)) {
      event.preventDefault();
      typeLetter(event.key.toUpperCase());
      return;
    }
    if (event.key === 'Backspace') {
      event.preventDefault();
      deleteLetter();
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      moveSelection(-1, 0);
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      moveSelection(1, 0);
      return;
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      moveSelection(0, -1);
      return;
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      moveSelection(0, 1);
      return;
    }
    if (event.key === ' ') {
      event.preventDefault();
      toggleDirection();
    }
  }

  function renderFatal(message) {
    root.innerHTML = `
      <div class="tc-shell">
        <div class="tc-empty">
          <strong>Theme Crossword could not start</strong>
          <p>${escapeHtml(message)}</p>
        </div>
      </div>`;
  }

  function init() {
    root = document.getElementById('theme-crossword-root');
    if (!root) return;
    const loader = document.getElementById('game-loader');
    if (loader) loader.hidden = true;

    if (!Engine || !THEMES.length) {
      renderFatal('The crossword data or engine did not load.');
      return;
    }

    const problems = Engine.validateThemes(THEMES);
    if (problems.length) console.warn('[theme-crossword] data problems:', problems);

    state.layoutMode = loadLayoutMode();
    state.practiceLang = loadPracticeLang();
    root.addEventListener('click', onClick);
    root.addEventListener('change', onChange);
    document.addEventListener('keydown', onKeyDown);
    renderThemes();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.ThemeCrossword = {
    state: state,
    startLevel: startLevel,
    renderThemes: renderThemes
  };
})();
