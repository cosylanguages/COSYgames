(function (root, factory) {
  const api = factory();
  root.COSYCrosswordEngine = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const key = (r, c) => r + ',' + c;
  const cleanWord = (value) => String(value || '').normalize('NFC').toUpperCase().replace(/[^\p{L}\p{M}]/gu, '');

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a += 0x6D2B79F5;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function prepareWords(words) {
    const seen = new Set();
    const list = [];
    (words || []).forEach(function (item, index) {
      const word = cleanWord(item && item.word);
      if (word.length < 3 || word.length > 16 || seen.has(word)) return;
      seen.add(word);
      list.push({
        id: 'w' + index,
        word: word,
        clue: String((item && item.clue) || ''),
        source: item
      });
    });
    return list;
  }

  function emptyResult(total) {
    return {
      rows: 0,
      cols: 0,
      grid: [],
      words: [],
      totalCount: total,
      placedCount: 0,
      unplaced: []
    };
  }

  // Place one word into the current layout. Returns null when the word cannot
  // legally cross the layout.
  function tryPlacement(word, direction, row, col, cells) {
    const before = direction === 'down' ? key(row - 1, col) : key(row, col - 1);
    const after = direction === 'down' ? key(row + word.length, col) : key(row, col + word.length);
    if (cells.has(before) || cells.has(after)) return null;

    const positions = [];
    let intersections = 0;

    for (let i = 0; i < word.length; i++) {
      const r = direction === 'down' ? row + i : row;
      const c = direction === 'across' ? col + i : col;
      const existing = cells.get(key(r, c));

      if (existing) {
        if (existing.letter !== word[i]) return null;
        if (direction === 'across' && existing.across != null) return null;
        if (direction === 'down' && existing.down != null) return null;
        intersections++;
      } else if (direction === 'down') {
        if (cells.has(key(r, c - 1)) || cells.has(key(r, c + 1))) return null;
      } else if (cells.has(key(r - 1, c)) || cells.has(key(r + 1, c))) {
        return null;
      }

      positions.push({ r: r, c: c });
    }

    return { direction: direction, row: row, col: col, cells: positions, intersections: intersections };
  }

  function boundsAfter(cells, positions) {
    let minR = Infinity;
    let maxR = -Infinity;
    let minC = Infinity;
    let maxC = -Infinity;

    cells.forEach(function (cell) {
      if (cell.r < minR) minR = cell.r;
      if (cell.r > maxR) maxR = cell.r;
      if (cell.c < minC) minC = cell.c;
      if (cell.c > maxC) maxC = cell.c;
    });
    positions.forEach(function (pos) {
      if (pos.r < minR) minR = pos.r;
      if (pos.r > maxR) maxR = pos.r;
      if (pos.c < minC) minC = pos.c;
      if (pos.c > maxC) maxC = pos.c;
    });

    return { minR: minR, maxR: maxR, minC: minC, maxC: maxC };
  }

  function collectPlacements(word, placed, cells, rng) {
    const results = [];
    const seen = new Set();

    placed.forEach(function (existingWord) {
      existingWord.cells.forEach(function (pos) {
        const cell = cells.get(key(pos.r, pos.c));
        if (!cell || word.word.indexOf(cell.letter) === -1) return;

        for (let i = 0; i < word.word.length; i++) {
          if (word.word[i] !== cell.letter) continue;

          let direction;
          if (cell.across != null && cell.down != null) continue;
          if (cell.across != null) direction = 'down';
          else if (cell.down != null) direction = 'across';
          else direction = existingWord.direction === 'across' ? 'down' : 'across';

          const row = direction === 'down' ? pos.r - i : pos.r;
          const col = direction === 'across' ? pos.c - i : pos.c;
          const placementKey = direction + ':' + row + ':' + col;
          if (seen.has(placementKey)) continue;

          const candidate = tryPlacement(word.word, direction, row, col, cells);
          if (!candidate) continue;

          seen.add(placementKey);
          const box = boundsAfter(cells, candidate.cells);
          const area = (box.maxR - box.minR + 1) * (box.maxC - box.minC + 1);
          candidate.score = candidate.intersections * 1000 - area + rng() * 3;
          results.push(candidate);
        }
      });
    });

    results.sort(function (a, b) { return b.score - a.score; });
    return results;
  }

  function applyPlacement(word, placement, placed, cells) {
    const placedWord = {
      id: word.id,
      word: word.word,
      clue: word.clue,
      direction: placement.direction,
      cells: placement.cells
    };

    placement.cells.forEach(function (pos, index) {
      const k = key(pos.r, pos.c);
      let cell = cells.get(k);
      if (!cell) {
        cell = { r: pos.r, c: pos.c, letter: word.word[index], across: null, down: null };
        cells.set(k, cell);
      }
      if (placement.direction === 'across') cell.across = placedWord.id;
      else cell.down = placedWord.id;
    });

    placed.push(placedWord);
  }

  function cloneCells(cells) {
    const copy = new Map();
    cells.forEach(function (cell, k) {
      copy.set(k, { r: cell.r, c: cell.c, letter: cell.letter, across: cell.across, down: cell.down });
    });
    return copy;
  }

  function layoutStats(placed) {
    let minR = Infinity;
    let maxR = -Infinity;
    let minC = Infinity;
    let maxC = -Infinity;
    placed.forEach(function (word) {
      word.cells.forEach(function (pos) {
        if (pos.r < minR) minR = pos.r;
        if (pos.r > maxR) maxR = pos.r;
        if (pos.c < minC) minC = pos.c;
        if (pos.c > maxC) maxC = pos.c;
      });
    });
    const rows = maxR - minR + 1;
    const cols = maxC - minC + 1;
    const area = rows * cols;
    const aspect = Math.max(rows, cols) / Math.max(1, Math.min(rows, cols));
    return { rows: rows, cols: cols, area: area, aspect: aspect };
  }

  // Prefer complete, compact, near-square layouts. The aspect penalty keeps
  // long-word puzzles from turning into thin strips.
  function layoutScore(placed) {
    const stats = layoutStats(placed);
    return stats.area * (1 + (stats.aspect - 1) * 0.85);
  }

  function recordBest(budget, placed, cells) {
    const score = layoutScore(placed);
    if (!budget.best ||
        placed.length > budget.best.placed.length ||
        (placed.length === budget.best.placed.length && score < budget.best.score)) {
      budget.best = { placed: placed.slice(), cells: cells, score: score };
    }
  }

  function search(remaining, placed, cells, rng, budget) {
    if (budget.steps <= 0) return null;
    budget.steps--;
    recordBest(budget, placed, cells);
    if (!remaining.length) return { placed: placed, cells: cells };

    let chosen = null;
    let chosenCandidates = null;

    for (let i = 0; i < remaining.length; i++) {
      const candidates = collectPlacements(remaining[i], placed, cells, rng);
      if (!candidates.length) continue;
      if (!chosenCandidates || candidates.length < chosenCandidates.length) {
        chosen = remaining[i];
        chosenCandidates = candidates;
      }
    }

    if (!chosen) return null;

    const limit = Math.min(chosenCandidates.length, 24);
    for (let i = 0; i < limit; i++) {
      const nextCells = cloneCells(cells);
      const nextPlaced = placed.slice();
      applyPlacement(chosen, chosenCandidates[i], nextPlaced, nextCells);
      const nextRemaining = remaining.filter(function (word) { return word.id !== chosen.id; });
      const found = search(nextRemaining, nextPlaced, nextCells, rng, budget);
      if (found) return found;
    }

    return null;
  }

  function buildFromFirst(first, input, rng, steps) {
    const cells = new Map();
    const placed = [];
    const firstPlacement = {
      direction: 'across',
      row: 0,
      col: 0,
      cells: [],
      intersections: 0
    };
    for (let i = 0; i < first.word.length; i++) {
      firstPlacement.cells.push({ r: 0, c: i });
    }
    applyPlacement(first, firstPlacement, placed, cells);

    const budget = { steps: steps, best: null };
    recordBest(budget, placed, cells);
    const remaining = input.filter(function (word) { return word.id !== first.id; });
    return search(remaining, placed, cells, rng, budget) || budget.best;
  }

  function finalizeLayout(layout, total) {
    if (!layout.placed.length) return emptyResult(total);

    let minR = Infinity;
    let maxR = -Infinity;
    let minC = Infinity;
    let maxC = -Infinity;
    layout.cells.forEach(function (cell) {
      if (cell.r < minR) minR = cell.r;
      if (cell.r > maxR) maxR = cell.r;
      if (cell.c < minC) minC = cell.c;
      if (cell.c > maxC) maxC = cell.c;
    });

    const rows = maxR - minR + 1;
    const cols = maxC - minC + 1;
    const grid = [];
    for (let r = 0; r < rows; r++) {
      grid.push(new Array(cols).fill(null));
    }

    const words = layout.placed.map(function (word) {
      const shifted = word.cells.map(function (pos) {
        return { r: pos.r - minR, c: pos.c - minC };
      });
      return {
        id: word.id,
        word: word.word,
        clue: word.clue,
        direction: word.direction,
        cells: shifted,
        number: null
      };
    });

    const startKeys = new Set();
    words.forEach(function (word) {
      startKeys.add(key(word.cells[0].r, word.cells[0].c));
    });

    let nextNumber = 1;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!startKeys.has(key(r, c))) continue;
        const number = nextNumber++;
        words.forEach(function (word) {
          if (word.cells[0].r === r && word.cells[0].c === c) word.number = number;
        });
      }
    }

    words.forEach(function (word) {
      word.cells.forEach(function (pos) {
        const cell = layout.cells.get(key(pos.r + minR, pos.c + minC));
        const target = grid[pos.r][pos.c] || {
          letter: cell.letter,
          number: null,
          acrossId: null,
          downId: null
        };
        target.letter = cell.letter;
        target.acrossId = cell.across;
        target.downId = cell.down;
        grid[pos.r][pos.c] = target;
      });
    });

    words.forEach(function (word) {
      const start = word.cells[0];
      if (!grid[start.r][start.c].number) {
        grid[start.r][start.c].number = word.number;
      }
    });

    words.sort(function (a, b) {
      if (a.number !== b.number) return a.number - b.number;
      return a.direction === 'across' ? -1 : 1;
    });

    const placedWords = new Set(words.map(function (word) { return word.word; }));

    return {
      rows: rows,
      cols: cols,
      grid: grid,
      words: words,
      totalCount: total,
      placedCount: words.length,
      unplaced: [],
      placedWords: placedWords
    };
  }

  function generate(words, options) {
    const opts = options || {};
    const rng = opts.rng || Math.random;
    const input = prepareWords(words);
    if (!input.length) return emptyResult(0);

    const stepsPerFirst = typeof opts.stepsPerFirst === 'number' ? opts.stepsPerFirst : 5000;
    const byLength = input.slice().sort(function (a, b) { return b.word.length - a.word.length; });
    let bestLayout = null;
    let bestScore = Infinity;
    let bestCount = -1;

    byLength.forEach(function (first) {
      const layout = buildFromFirst(first, input, rng, stepsPerFirst);
      if (!layout || !layout.placed.length) return;
      const score = layoutScore(layout.placed);
      if (layout.placed.length > bestCount ||
          (layout.placed.length === bestCount && score < bestScore)) {
        bestLayout = layout;
        bestScore = score;
        bestCount = layout.placed.length;
      }
    });

    const result = finalizeLayout(bestLayout || { cells: new Map(), placed: [] }, input.length);
    const unplacedWords = input.filter(function (word) {
      return !result.placedWords || !result.placedWords.has(word.word);
    }).map(function (word) { return word.word; });

    return {
      rows: result.rows,
      cols: result.cols,
      grid: result.grid,
      words: result.words,
      totalCount: input.length,
      placedCount: result.placedCount,
      unplaced: unplacedWords
    };
  }

  function validateThemes(themes) {
    const problems = [];
    const themeIds = new Set();
    if (!Array.isArray(themes) || !themes.length) {
      return ['themes must be a non-empty array'];
    }

    themes.forEach(function (theme) {
      if (!theme.id || typeof theme.id !== 'string') problems.push('theme without an id');
      if (themeIds.has(theme.id)) problems.push('duplicate theme id: ' + theme.id);
      themeIds.add(theme.id);
      if (!theme.name) problems.push(theme.id + ': missing name');
      if (!theme.icon) problems.push(theme.id + ': missing icon');
      if (!Array.isArray(theme.levels) || !theme.levels.length) {
        problems.push(theme.id + ': missing levels');
        return;
      }
      const levelNumbers = new Set();
      theme.levels.forEach(function (level) {
        if (levelNumbers.has(level.level)) problems.push(theme.id + ': duplicate level ' + level.level);
        levelNumbers.add(level.level);
        if (!level.cefr) problems.push(theme.id + ' level ' + level.level + ': missing cefr');
        if (!Array.isArray(level.words) || level.words.length < 10) {
          problems.push(theme.id + ' level ' + level.level + ': needs at least 10 words');
          return;
        }
        const words = new Set();
        level.words.forEach(function (entry) {
          const word = cleanWord(entry && entry.word);
          if (word.length < 3) problems.push(theme.id + ' level ' + level.level + ': invalid word ' + entry.word);
          if (words.has(word)) problems.push(theme.id + ' level ' + level.level + ': duplicate word ' + word);
          words.add(word);
          if (!entry || !entry.clue) problems.push(theme.id + ' level ' + level.level + ': missing clue for ' + word);
        });
      });
    });

    return problems;
  }

  return {
    generate: generate,
    validateThemes: validateThemes,
    cleanWord: cleanWord,
    mulberry32: mulberry32
  };
});
