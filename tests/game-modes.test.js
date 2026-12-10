const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');

test('roleplay offers general and exam modes', () => {
  const html = read('roleplay/index.html');
  const js = read('roleplay/game.js');
  assert.match(html, /data-mode="general"/);
  assert.match(html, /data-mode="exam"/);
  assert.match(js, /state\.mode === 'exam'.*track === 'exam'/s);
  assert.match(js, /activity === 'role-play'/);
  assert.match(js, /params\.get\('mode'\) === 'exam'/);
  assert.match(js, /return \/\^\(A1\|A2\|B1\|B2\|C1\|C2\)\$\/\.test\(value\) \? value : null/);
  assert.doesNotMatch(js, /value === 'B1' \|\| value === 'B2'.*B1-B2/);
});

test('interview deck offers general and exam modes', () => {
  const js = read('100-questions/game.js');
  assert.match(js, /interviewMode/);
  assert.match(js, /s-mode-general/);
  assert.match(js, /s-mode-exam/);
  assert.match(js, /state\.deckKey === 'interview' && state\.interviewMode === 'general'/);
  assert.match(js, /urlParams.get\('mode'\) === 'general'/);
});

test('photo description uses real photos and general/exam tasks', () => {
  const js = read('scene-match/game.js');
  const html = read('scene-match/index.html');
  assert.match(html, /<title>Photo Description/);
  assert.match(js, /const PHOTO_CARDS = \[/);
  assert.match(js, /<img class="sm-photo"/);
  assert.match(js, /setPhotoTrack\('general'\)/);
  assert.match(js, /setPhotoTrack\('exam'\)/);
  const sources = [...js.matchAll(/src: '\.\.\/(images\/scenes\/[^']+)'/g)].map((m) => m[1]);
  assert.ok(sources.length >= 3, 'expected several photo cards');
  for (const source of sources) {
    assert.ok(fs.existsSync(path.join(ROOT, source)), `${source} should exist`);
  }
});
