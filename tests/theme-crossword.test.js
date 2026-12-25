'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const themes = require('../theme-crossword/data/themes.js');
const engine = require('../theme-crossword/crossword-engine.js');

test('theme crossword data is valid and every theme has its CEFR levels', () => {
  assert.deepEqual(engine.validateThemes(themes), []);
  assert.equal(themes.length, 21);

  const themeIds = new Set();
  for (const theme of themes) {
    assert.ok(!themeIds.has(theme.id), `duplicate theme id: ${theme.id}`);
    themeIds.add(theme.id);
    assert.match(theme.accent, /^#[0-9a-f]{6}$/i, `${theme.id}: missing accent colour`);
    assert.ok(
      fs.existsSync(path.join(__dirname, '..', 'theme-crossword', theme.art)),
      `${theme.id}: missing theme art ${theme.art}`
    );

    const expectedCefr = theme.singleBoard ? ['A1', 'A2'] : ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    const expectedNames = theme.singleBoard
      ? ['Starter', 'Elementary']
      : ['Starter', 'Elementary', 'Intermediate', 'Upper Intermediate', 'Advanced', 'Proficiency'];
    assert.deepEqual(theme.levels.map((level) => level.cefr), expectedCefr);
    assert.deepEqual(theme.levels.map((level) => level.name), expectedNames);

    const expectedWordCounts = theme.singleBoard ? [23, 21] : theme.levels.map(() => 20);
    for (const [index, level] of theme.levels.entries()) {
      assert.equal(
        level.words.length,
        expectedWordCounts[index],
        `${theme.id} L${level.level} has the wrong number of words`
      );
      const words = level.words.map((entry) => entry.word);
      assert.equal(new Set(words).size, words.length, `${theme.id} L${level.level} has duplicate words`);
      for (const entry of level.words) {
        assert.match(entry.word, /^[A-Z]{3,14}$/, `${theme.id}: invalid word ${entry.word}`);
        assert.ok(entry.clue && entry.clue.trim().length > 0, `${theme.id}: missing clue for ${entry.word}`);
      }
    }
  }
});

test('every theme level builds a complete, connected, consistent crossword', () => {
  for (const theme of themes) {
    for (const level of theme.levels) {
      const puzzle = engine.generate(level.words, { rng: engine.mulberry32(12345), stepsPerFirst: 6000 });
      const label = `${theme.id} L${level.level}`;

      assert.equal(puzzle.placedCount, level.words.length, `${label} did not place all words: ${puzzle.unplaced.join(', ')}`);
      assert.deepEqual(puzzle.unplaced, [], `${label} has unplaced words`);
      assert.deepEqual(
        puzzle.words.map((word) => word.word).sort(),
        level.words.map((entry) => entry.word).sort(),
        `${label} does not contain exactly the authored words`
      );

      for (const word of puzzle.words) {
        assert.ok(word.number > 0, `${label}: ${word.word} has no clue number`);
        assert.equal(
          word.cells.map((pos) => puzzle.grid[pos.r][pos.c].letter).join(''),
          word.word,
          `${label}: grid letters disagree with ${word.word}`
        );
        for (let i = 1; i < word.cells.length; i++) {
          const previous = word.cells[i - 1];
          const current = word.cells[i];
          const step = word.direction === 'across' ? current.c - previous.c : current.r - previous.r;
          assert.equal(step, 1, `${label}: ${word.word} is not contiguous`);
        }
        for (const pos of word.cells) {
          const cell = puzzle.grid[pos.r][pos.c];
          if (word.direction === 'across') assert.equal(cell.acrossId, word.id, `${label}: across link broken`);
          else assert.equal(cell.downId, word.id, `${label}: down link broken`);
        }
      }

      for (let r = 0; r < puzzle.rows; r++) {
        for (let c = 0; c < puzzle.cols; c++) {
          const cell = puzzle.grid[r][c];
          if (cell) assert.ok(cell.acrossId || cell.downId, `${label}: orphan letter at ${r},${c}`);
        }
      }

      const directions = ['across', 'down'];
      directions.forEach((direction) => {
        const words = puzzle.words.filter((word) => word.direction === direction);
        const used = new Set();
        words.forEach((word) => {
          word.cells.forEach((pos) => {
            const key = pos.r + ',' + pos.c;
            assert.ok(!used.has(key), `${label}: two ${direction} words overlap at ${key}`);
            used.add(key);
          });
        });
      });

      const graph = new Map(puzzle.words.map((word) => [word.id, new Set()]));
      const cellOwners = new Map();
      for (const word of puzzle.words) {
        for (const pos of word.cells) {
          const key = pos.r + ',' + pos.c;
          const owner = cellOwners.get(key);
          if (owner && owner !== word.id) {
            graph.get(word.id).add(owner);
            graph.get(owner).add(word.id);
          } else {
            cellOwners.set(key, word.id);
          }
        }
      }
      const seen = new Set([puzzle.words[0].id]);
      const queue = [puzzle.words[0].id];
      while (queue.length) {
        const current = queue.shift();
        for (const next of graph.get(current)) {
          if (!seen.has(next)) {
            seen.add(next);
            queue.push(next);
          }
        }
      }
      assert.equal(seen.size, puzzle.words.length, `${label}: words are not one connected grid`);

      const numbers = [...new Set(puzzle.words.map((word) => word.number))].sort((a, b) => a - b);
      assert.deepEqual(numbers, Array.from({ length: numbers.length }, (_, index) => index + 1), `${label}: numbering is not sequential`);
    }
  }
});

test('theme crossword offers English, French, Italian, Russian and Greek with theme metadata', () => {
  require('../theme-crossword/data/languages.js');
  const languages = globalThis.THEME_CROSSWORD_LANGUAGES || [];
  assert.deepEqual(languages.map((lang) => lang.code), ['en', 'fr', 'it', 'ru', 'el']);

  languages.filter((lang) => lang.code !== 'en').forEach((lang) => {
    assert.equal(lang.source, 'cosydictionary', `${lang.code} should read from COSYdictionary`);
    themes.forEach((theme) => {
      assert.ok(Array.isArray(lang.themePaths[theme.id]) && lang.themePaths[theme.id].length,
        `${lang.code}/${theme.id} needs at least one COSYdictionary theme path`);
      assert.equal(lang.themeI18n[theme.id].length, 2,
        `${lang.code}/${theme.id} needs a translated name and description`);
    });
  });
});

test('crossword engine accepts accented Latin, Greek and Cyrillic answers', () => {
  const sets = [
    ['ΣΠΙΤΙ', 'ΝΕΡΟ', 'ΨΩΜΙ', 'ΦΙΛΟΣ', 'ΠΟΛΗ', 'ΔΡΟΜΟΣ', 'ΒΙΒΛΙΟ', 'ΧΡΟΝΟΣ', 'ΚΑΡΔΙΑ', 'ΘΑΛΑΣΣΑ'],
    ['ДОМ', 'ВОДА', 'ХЛЕБ', 'ДРУГ', 'ГОРОД', 'ДОРОГА', 'КНИГА', 'ВРЕМЯ', 'СЕРДЦЕ', 'МОРЕ'],
    ['ÉCOLE', 'ÉLÈVE', 'FORÊT', 'HÔTEL', 'THÉÂTRE', 'CRÈME', 'DÉJÀ', 'NOËL', 'GARÇON', 'MAISON']
  ];

  sets.forEach((words) => {
    const puzzle = engine.generate(words.map((word) => ({ word: word, clue: 'sample clue' })), {
      rng: engine.mulberry32(7),
      stepsPerFirst: 6000
    });
    assert.ok(puzzle, 'expected a puzzle for a non-ASCII word set');
    assert.ok(puzzle.placedCount >= 8, `expected at least 8 placed words, got ${puzzle.placedCount}`);
  });
});
