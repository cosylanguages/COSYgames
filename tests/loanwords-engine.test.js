const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const { normalizeAnswer, transliterateRussian, transliterateHeadword, answerVariants } = require('../loanwords/engine/normalize.js');
const { buildQuestions, filterEntries, isQuestionCorrect, makeQuestion, pointsFor } = require('../loanwords/engine/quiz.js');
const { buildGroupDeck, buildTableDeck, tableEligible, tablePool, tableScore, tableSummary } = require('../loanwords/engine/table.js');
const { headwordOf, validateEntry, centuryKey } = require('../loanwords/engine/schema.js');
const { buildSearchIndex, searchEntries, facets } = require('../loanwords/engine/search.js');
const {
  emptyProfile,
  recordAnswer,
  recordGame,
  dailyLeaderboard,
  isMastered,
  accuracy,
  averageAnswerMs,
} = require('../loanwords/engine/stats.js');
const { dailyQuestions, dailyChallengeKey, dateKey } = require('../loanwords/engine/daily.js');

const DATA = JSON.parse(
  fs.readFileSync(path.join(__dirname, '..', 'loanwords', 'languages', 'russian-english', 'entries.json'), 'utf8'),
).entries;
const BY_WORD = new Map(DATA.map((entry) => [entry.russian, entry]));
const LANGUAGE_DIR = path.join(__dirname, '..', 'loanwords', 'languages');
const ALL_DATA = fs.readdirSync(LANGUAGE_DIR)
  .map((folder) => path.join(LANGUAGE_DIR, folder, 'entries.json'))
  .filter((file) => fs.existsSync(file))
  .flatMap((file) => JSON.parse(fs.readFileSync(file, 'utf8')).entries || []);

test('Russian transliteration makes Cyrillic headwords searchable', () => {
  assert.equal(transliterateRussian('вокзал'), 'vokzal');
  assert.equal(transliterateRussian('бульвар'), 'bulvar');
});

test('answer variants accept the original spelling, script and transliteration', () => {
  const entry = BY_WORD.get('вокзал');
  const variants = answerVariants(entry);
  assert.ok(variants.includes(normalizeAnswer('Vauxhall')));
  assert.ok(variants.includes(normalizeAnswer('Vaux-hall')));
  assert.ok(isQuestionCorrect({ kind: 'type' }, entry, 'vauxhall'));
});

test('a future pair can ship generic headword fields without engine changes', () => {
  const generic = {
    ...BY_WORD.get('вокзал'),
    headword: 'gare',
    meaning_headword: 'station',
  };
  delete generic.russian;
  delete generic.meaning_in_russian;
  assert.deepEqual(validateEntry(generic), []);
  assert.equal(headwordOf(generic), 'gare');
  assert.equal(makeQuestion(generic, [generic], () => 0.5, 'type').prompt, 'gare');
  assert.equal(transliterateHeadword('вокзал'), 'vokzal');
});

test('choice questions have four unique options and include the answer', () => {
  const questions = buildQuestions({
    entries: DATA,
    mode: 'choice',
    count: 5,
    rng: () => 0.42,
  });
  assert.equal(questions.length, 5);
  for (const question of questions) {
    assert.equal(question.kind, 'choice');
    assert.equal(question.options.length, 4);
    assert.equal(new Set(question.options.map((option) => option.value)).size, 4);
    assert.ok(question.options.some((option) => option.value === question.answer));
  }
});

test('small filtered pools borrow distractors from the wider dataset', () => {
  const questions = buildQuestions({
    entries: DATA,
    mode: 'category',
    filters: { categories: ['Food'] },
    count: 10,
    rng: () => 0.2,
  });
  assert.ok(questions.length > 0);
  for (const question of questions) {
    assert.equal(question.options.length, 4);
    assert.equal(new Set(question.options.map((option) => option.value)).size, 4);
  }
});

test('question order is deterministic for a fixed seed', () => {
  const seed = () => {
    let a = 12345;
    return () => {
      a = (a * 1103515245 + 12345) % 2147483648;
      return a / 2147483648;
    };
  };
  const first = buildQuestions({ entries: DATA, mode: 'choice', count: 6, rng: seed() });
  const second = buildQuestions({ entries: DATA, mode: 'choice', count: 6, rng: seed() });
  assert.deepEqual(first, second);
});

test('match boards pair every Russian word with one original', () => {
  const boards = buildQuestions({ entries: DATA, mode: 'match', count: 2, rng: () => 0.3 });
  assert.ok(boards.length >= 1);
  for (const board of boards) {
    assert.equal(board.kind, 'match');
    assert.equal(board.left.length, board.right.length);
    assert.deepEqual(
      new Set(board.left.map((item) => item.entryId)),
      new Set(board.right.map((item) => item.entryId)),
    );
  }
});

test('filters restrict the pool by category and difficulty', () => {
  const transport = filterEntries(DATA, { categories: ['Transport'] });
  assert.ok(transport.length > 0);
  assert.ok(transport.every((entry) => entry.categories.includes('Transport')));
  const easy = filterEntries(DATA, { difficulties: ['Easy'] });
  assert.ok(easy.length > 0);
  assert.ok(easy.every((entry) => entry.difficulty === 'Easy'));
});

test('search finds words by Russian spelling and transliteration', () => {
  const index = buildSearchIndex(DATA);
  assert.equal(searchEntries(index, 'вокзал')[0].russian, 'вокзал');
  assert.equal(searchEntries(index, 'vokzal')[0].russian, 'вокзал');
  assert.ok(searchEntries(index, 'English').every((entry) => entry.source_language === 'English'));
});

test('search filters by source language and century', () => {
  const index = buildSearchIndex(DATA);
  const english = searchEntries(index, '', { language: 'en' });
  assert.ok(english.length > 0);
  assert.ok(english.every((entry) => entry.source_language_code === 'en'));
  const nineteenth = searchEntries(index, '', { century: '19th' });
  assert.ok(nineteenth.length > 0);
  assert.ok(nineteenth.every((entry) => /19th/i.test(entry.century_of_borrowing)));
});

test('facets count categories, difficulties, languages and centuries', () => {
  const result = facets(buildSearchIndex(DATA));
  assert.ok(result.categories.length > 0);
  assert.ok(result.difficulties.some((item) => item.value === 'Easy'));
  assert.ok(result.languages.some((item) => item.value === 'en'));
  assert.ok(result.centuries.every((item) => /\d/.test(item.value)));
});

test('recordAnswer updates accuracy, streaks and mastery thresholds', () => {
  const entry = BY_WORD.get('вокзал');
  const profile = emptyProfile();
  for (let i = 0; i < 3; i += 1) {
    recordAnswer(profile, { entry, pairId: 'russian-english', correct: true, elapsedMs: 1000 });
  }
  assert.equal(profile.answers, 3);
  assert.equal(profile.correct, 3);
  assert.equal(accuracy(profile), 1);
  assert.equal(profile.bestStreak, 3);
  assert.equal(isMastered(profile.words[entry.id]), true);
});

test('average answer time uses per-question timings, not total session time', () => {
  assert.equal(averageAnswerMs([{ elapsedMs: 1000 }, { elapsedMs: 3000 }]), 2000);
  assert.equal(averageAnswerMs([]), 0);
});

test('recordGame stores a daily result under the date used by the leaderboard', () => {
  const profile = emptyProfile();
  const day = dateKey(new Date(2026, 11, 12));
  const key = dailyChallengeKey(day, 'russian-english');
  recordGame(profile, {
    pairId: 'russian-english',
    mode: 'daily',
    score: 80,
    correct: 8,
    answers: 10,
    dailyKey: key,
  });
  const rows = dailyLeaderboard(profile, day);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].score, 80);
  assert.equal(rows[0].pairId, 'russian-english');
  assert.equal(dailyLeaderboard(profile, '2026-12-13').length, 0);
});

test('daily questions are stable for a date and pair', () => {
  const first = dailyQuestions(DATA, '2026-12-12', 'russian-english', 10);
  const second = dailyQuestions(DATA, '2026-12-12', 'russian-english', 10);
  assert.deepEqual(first, second);
  assert.equal(first.length, 10);
  assert.notDeepEqual(first, dailyQuestions(DATA, '2026-12-13', 'russian-english', 10));
});

test('points reward speed and streaks without breaking the base score', () => {
  assert.equal(pointsFor({ correct: false }), 0);
  assert.equal(pointsFor({ correct: true }), 10);
  assert.ok(pointsFor({ correct: true, elapsedMs: 1000, streak: 3 }) > 10);
});

test('table decks keep only sourced, undisputed entries and never leak the answer', () => {
  const deck = buildTableDeck({ entries: ALL_DATA, allEntries: ALL_DATA, count: 10, rng: () => 0.31 });
  assert.equal(deck.length, 10);
  for (const round of deck) {
    assert.equal(round.options.length, 4);
    assert.ok(round.options.some((option) => option.value === round.answer));
    assert.equal(round.transliteration, transliterateHeadword(round.prompt));
    assert.equal(tableScore(round, round.answer), true);
    assert.equal(tableScore(round, '__wrong__'), false);
  }
});

test('table eligibility rejects disputed and under-sourced entries', () => {
  const disputed = { ...DATA[0], id: 'disputed', disputed: true };
  const underSourced = { ...DATA[0], id: 'under-sourced', sources: [DATA[0].sources[0]] };
  assert.equal(tableEligible(disputed), false);
  assert.equal(tableEligible(underSourced), false);
  const pool = tablePool([disputed, underSourced, DATA[0]]);
  assert.deepEqual(pool.map((entry) => entry.id), [DATA[0].id]);
});

test('table summary reports a winner or a draw', () => {
  assert.equal(tableSummary({ table: 7, host: 3 }).winner, 'table');
  assert.equal(tableSummary({ table: 2, host: 8 }).winner, 'host');
  assert.equal(tableSummary({ table: 5, host: 5 }).winner, 'draw');
});

test('linguist mode mixes spelling, source language, century and route questions', () => {
  const questions = buildQuestions({
    entries: ALL_DATA,
    allEntries: ALL_DATA,
    mode: 'linguist',
    count: 10,
    rng: () => 0.37,
  });
  const kinds = new Set(questions.map((question) => question.kind));
  assert.ok(kinds.has('type'));
  assert.ok(kinds.has('language'));
  assert.ok(kinds.has('path'));
  assert.ok(kinds.has('century'));
  for (const question of questions) {
    if (question.kind === 'century') {
      assert.ok(centuryKey({ century_of_borrowing: question.answer }) === question.answer);
      assert.ok(question.options.some((option) => option.value === question.answer));
    }
    if (question.kind === 'path') {
      assert.ok(['direct', 'indirect'].includes(question.answer));
      assert.equal(question.options.length, 2);
    }
  }
});

test('table language variant asks for the donor language', () => {
  const languageEntries = [
    { source_language: 'English' },
    { source_language: 'French' },
    { source_language: 'German' },
    { source_language: 'Italian' },
  ];
  const deck = buildTableDeck({
    entries: ALL_DATA,
    allEntries: [],
    languageEntries,
    mode: 'language',
    count: 6,
    rng: () => 0.22,
  });
  assert.equal(deck.length, 6);
  for (const round of deck) {
    assert.equal(round.kind, 'language');
    assert.equal(round.options.length, 4);
    assert.ok(round.options.some((option) => option.value === round.answer));
  }
});

test('group deck keeps only eligible entries and caps the deck', () => {
  const deck = buildGroupDeck({ entries: ALL_DATA, count: 5, rng: () => 0.42 });
  assert.equal(deck.length, 5);
  assert.equal(new Set(deck.map((entry) => entry.id)).size, 5);
  assert.ok(deck.every(tableEligible));
});

test('group card front shows only the Russian word', async () => {
  const { TableSession } = await import('../loanwords/ui/table.js');
  const entry = BY_WORD.get('вокзал');
  const session = new TableSession({
    root: {},
    t: (key, params, fallback) => fallback || key,
    pair: { id: 'russian-english' },
    entries: [entry],
    count: 1,
  });
  const front = session.renderFront();
  const back = session.renderBack();
  assert.match(front, /вокзал/);
  assert.doesNotMatch(front, /English|Vauxhall|vokzal|station|century/i);
  assert.match(back, /English/);
  assert.match(back, /Vauxhall/);
});

test('group session flips, advances and finishes the deck', async () => {
  const { TableSession } = await import('../loanwords/ui/table.js');
  const root = { innerHTML: '', querySelector: () => null };
  const session = new TableSession({
    root,
    t: (key, params, fallback) => fallback || key,
    pair: { id: 'russian-english' },
    entries: [BY_WORD.get('вокзал')],
    count: 1,
  });
  assert.equal(session.flipped, false);
  session.flip();
  assert.equal(session.flipped, true);
  assert.match(root.innerHTML, /Vauxhall/);
  session.next();
  assert.equal(session.finished, true);
  assert.match(root.innerHTML, /Deck finished/);
});

test('group keyboard flips the card, then advances', async () => {
  const { TableSession } = await import('../loanwords/ui/table.js');
  const root = { innerHTML: '', querySelector: () => null };
  const session = new TableSession({
    root,
    t: (key, params, fallback) => fallback || key,
    pair: { id: 'russian-english' },
    entries: [BY_WORD.get('вокзал')],
    count: 1,
  });
  const event = (key, tagName = 'BODY') => ({ key, target: { tagName }, preventDefault() {} });
  session.handleKey(event(' ', 'SELECT'));
  assert.equal(session.flipped, false);
  session.handleKey(event(' '));
  assert.equal(session.flipped, true);
  session.handleKey(event('Enter'));
  assert.equal(session.finished, true);
});
