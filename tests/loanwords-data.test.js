const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const { validateDataset, validatePair } = require('../loanwords/engine/schema.js');

const ROOT = path.join(__dirname, '..', 'loanwords');
const INDEX = JSON.parse(fs.readFileSync(path.join(ROOT, 'languages', 'index.json'), 'utf8'));

const REQUIRED_PAIRS = [
  'russian-english',
  'russian-french',
  'russian-italian',
  'russian-greek',
  'russian-german',
  'russian-spanish',
  'russian-portuguese',
  'russian-armenian',
  'russian-georgian',
  'russian-tatar',
  'russian-bashkir',
  'russian-chuvash',
];

function readJson(...parts) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, ...parts), 'utf8'));
}

test('the language index lists every first-edition pair exactly once', () => {
  assert.equal(INDEX.pairs.length, REQUIRED_PAIRS.length);
  const ids = INDEX.pairs.map((pair) => pair.id);
  assert.deepEqual([...ids].sort(), [...REQUIRED_PAIRS].sort());
  assert.equal(new Set(ids).size, ids.length, 'pair ids must be unique');
});

test('every pair manifest matches the index and follows the pair schema', () => {
  for (const indexed of INDEX.pairs) {
    const manifest = readJson('languages', indexed.id, 'index.json');
    assert.deepEqual(manifest, indexed, `${indexed.id}/index.json must match languages/index.json`);
    assert.deepEqual(validatePair(manifest), [], `${indexed.id} manifest is invalid`);
  }
});

test('available pairs ship valid, verified entries with at least two sources', () => {
  for (const pair of INDEX.pairs.filter((item) => item.status === 'available')) {
    const dataset = readJson('languages', pair.id, 'entries.json');
    assert.equal(dataset.pair, pair.id);
    assert.equal(dataset.source_language, pair.source_language);
    assert.equal(dataset.source_language_code, pair.source_code);
    assert.ok(Array.isArray(dataset.entries) && dataset.entries.length > 0, `${pair.id} has no entries`);
    assert.equal(dataset.entries.length, pair.entry_count, `${pair.id} entry_count is stale`);
    assert.deepEqual(
      validateDataset(dataset.entries, {
        sourceLanguage: pair.source_language,
        sourceLanguageCode: pair.source_code,
      }),
      [],
      `${pair.id} contains invalid entries`,
    );
    for (const entry of dataset.entries) {
      assert.equal(entry.verified, true, `${pair.id}/${entry.id} is not verified`);
      assert.ok(entry.sources.length >= 2, `${pair.id}/${entry.id} has fewer than two sources`);
      assert.ok(
        !/wiktionary/i.test(entry.sources[0].title),
        `${pair.id}/${entry.id} uses Wiktionary as its primary source`,
      );
    }
  }
});

test('pairs awaiting verification stay empty and explain why', () => {
  for (const pair of INDEX.pairs.filter((item) => item.status === 'awaiting-verification')) {
    assert.equal(pair.entry_count, 0);
    assert.ok(typeof pair.note === 'string' && pair.note.trim(), `${pair.id} needs a note`);
    const dataset = readJson('languages', pair.id, 'entries.json');
    assert.deepEqual(dataset.entries, [], `${pair.id} must not ship unverified entries`);
  }
});

test('Tatar entries name Tatar explicitly as the donor, not generic Turkic', () => {
  const dataset = readJson('languages', 'russian-tatar', 'entries.json');
  for (const entry of dataset.entries) {
    assert.match(
      entry.etymology_summary.toLowerCase(),
      /из татарского|заимствовано из татарского/,
      `${entry.russian} only supports a generic Turkic source`,
    );
  }
});

test('entry ids are unique across the whole database', () => {
  const ids = new Set();
  for (const pair of INDEX.pairs) {
    const dataset = readJson('languages', pair.id, 'entries.json');
    for (const entry of dataset.entries) {
      assert.ok(!ids.has(entry.id), `duplicate id ${entry.id}`);
      ids.add(entry.id);
    }
  }
});
