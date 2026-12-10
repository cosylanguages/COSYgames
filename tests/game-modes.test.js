const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');

test('roleplay offers general and exam modes', () => {
  const html = read('roleplay/index.html');
  const js = read('roleplay/game.js');
  const css = read('roleplay/roleplay.css');
  assert.match(html, /data-mode="general"/);
  assert.match(html, /data-mode="exam"/);
  assert.match(js, /state\.mode === 'exam'.*track === 'exam'/s);
  assert.match(js, /activity === 'role-play'/);
  assert.match(js, /params\.get\('mode'\) === 'exam'/);
  assert.match(js, /return \/\^\(A1\|A2\|B1\|B2\|C1\|C2\)\$\/\.test\(value\) \? value : null/);
  assert.doesNotMatch(js, /value === 'B1' \|\| value === 'B2'.*B1-B2/);
  assert.match(css, /\.rp-header \.go-meta/);
  assert.match(css, /var\(--surface-color\)/);
  assert.match(css, /var\(--game-accent/);
  assert.doesNotMatch(css, /var\(--card-bg\)/, 'roleplay should use the global surface token');
  assert.doesNotMatch(css, /var\(--cosy-signal-/, 'roleplay should not depend on signal tokens absent from the games theme');
});

test('interview deck offers general and exam modes', () => {
  const js = read('100-questions/game.js');
  assert.match(js, /interviewMode/);
  assert.match(js, /s-mode-general/);
  assert.match(js, /s-mode-exam/);
  assert.match(js, /state\.deckKey === 'interview' && state\.interviewMode === 'general'/);
  assert.match(js, /urlParams.get\('mode'\) === 'general'/);
  assert.match(js, /<label for="s-deck"/);
  assert.match(js, /<label for="s-lang"/);
});

test('photo description uses real photos and general/exam tasks', () => {
  const js = read('scene-match/game.js');
  const html = read('scene-match/index.html');
  assert.match(html, /<title>Photo &amp; Chart Description/);
  assert.match(js, /const PHOTO_CARDS = \[/);
  assert.match(js, /<img class="sm-photo"/);
  assert.match(js, /setPhotoTrack\('general'\)/);
  assert.match(js, /setPhotoTrack\('exam'\)/);
  assert.match(js, /<label for="sm-s-lang"/);
  assert.match(js, /<label for="sm-s-mode"/);
  assert.match(js, /<label for="sm-s-level"/);
  const sources = [...js.matchAll(/src: '\.\.\/(images\/scenes\/[^']+)'/g)].map((m) => m[1]);
  assert.ok(sources.length >= 3, 'expected several photo cards');
  for (const source of sources) {
    assert.ok(fs.existsSync(path.join(ROOT, source)), `${source} should exist`);
  }
});

test('chart description uses accessible chart assets and exam/general tasks', () => {
  const js = read('scene-match/game.js');
  const css = read('scene-match/scene-match.css');
  assert.match(js, /const CHART_CARDS = \[/);
  assert.match(js, /setMode\('chart'\)/);
  assert.match(js, /renderChartGame\(\)/);
  assert.match(js, /chartPrompt\(this\.activeLevel, this\.photoTrack\)/);
  assert.match(js, /chartFollowUps\(card, this\.activeLevel, this\.photoTrack\)/);
  assert.match(css, /\.sm-photo\.sm-chart/);

  const charts = [...js.matchAll(/src: '\.\.\/(images\/charts\/[^']+)'/g)].map((m) => m[1]);
  assert.ok(charts.length >= 3, 'expected several chart cards');
  for (const chart of charts) {
    const file = path.join(ROOT, chart);
    assert.ok(fs.existsSync(file), `${chart} should exist`);
    const svg = fs.readFileSync(file, 'utf8');
    assert.match(svg, /<title[^>]*>/, `${chart} needs a title`);
    assert.match(svg, /<desc[^>]*>/, `${chart} needs a description`);
  }
});

test('open-licensed scene photos carry credits', () => {
  const js = read('scene-match/game.js');
  const credits = read('images/scenes/CREDITS.md');
  const photos = [...js.matchAll(/src: '\.\.\/(images\/scenes\/open-[^']+)'/g)].map((m) => m[1]);
  assert.ok(photos.length >= 3, 'expected open-licensed photo cards');
  for (const photo of photos) {
    assert.ok(fs.existsSync(path.join(ROOT, photo)), `${photo} should exist`);
    assert.ok(credits.includes(path.basename(photo)), `${photo} should be listed in CREDITS.md`);
  }
  assert.match(credits, /CC0 1\.0/);
  assert.match(credits, /commons\.wikimedia\.org/);
});
