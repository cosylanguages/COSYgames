'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');

const themes = require('../theme-crossword/data/themes.js');
const engine = require('../theme-crossword/crossword-engine.js');

test('theme crossword data is valid and every theme has six CEFR levels', () => {
  assert.deepEqual(engine.validateThemes(themes), []);
  assert.equal(themes.length, 12);

  const themeIds = new Set();
  for (const theme of themes) {
    assert.ok(!themeIds.has(theme.id), `duplicate theme id: ${theme.id}`);
    themeIds.add(theme.id);
    assert.deepEqual(theme.levels.map((level) => level.cefr), ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
    assert.deepEqual(
      theme.levels.map((level) => level.name),
      ['Starter', 'Elementary', 'Intermediate', 'Upper Intermediate', 'Advanced', 'Proficiency']
    );

    for (const level of theme.levels) {
      assert.equal(level.words.length, 6, `${theme.id} L${level.level} should have six words`);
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

      const numbers = [...new Set(puzzle.words.map((word) => word.number))].sort((a, b) => a - b);
      assert.deepEqual(numbers, Array.from({ length: numbers.length }, (_, index) => index + 1), `${label}: numbering is not sequential`);
    }
  }
});
