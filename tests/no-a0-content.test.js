'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const A0_TEXT = /(?<![A-Za-z0-9])a0(?![A-Za-z0-9])/i;
const A0_PATH = /(^|[-_/])a0($|[-_/.])/i;
const TEXT_EXTENSIONS = new Set(['.json', '.html', '.htm', '.md', '.txt', '.csv', '.xml', '.yml', '.yaml']);
const IGNORED_DIRS = new Set(['.git', 'node_modules', 'dist', 'build', 'coverage', 'images', 'img', 'fonts', 'audio', 'sounds']);
const IGNORED_ROOTS = new Set(['.git', '.github', 'docs', 'images', 'scripts', 'shared', 'templates', 'tests', '_engine']);

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!IGNORED_DIRS.has(entry.name)) walk(full, out);
    } else {
      out.push(full);
    }
  }
  return out;
}

test('game content has no CEFR A0 references', () => {
  const roots = fs.readdirSync(ROOT, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !IGNORED_ROOTS.has(entry.name))
    .map((entry) => path.join(ROOT, entry.name));
  const files = [
    ...roots.flatMap((dir) => walk(dir)),
    ...['GAMES_INVENTORY.json', 'site.config.json', 'index.html', 'sitemap.xml'].map((file) => path.join(ROOT, file))
  ];
  const offenders = [];

  for (const file of files) {
    const relative = path.relative(ROOT, file);
    if (A0_PATH.test(relative)) offenders.push(`${relative} (path)`);
    if (!TEXT_EXTENSIONS.has(path.extname(file).toLowerCase())) continue;
    if (A0_TEXT.test(fs.readFileSync(file, 'utf8'))) offenders.push(`${relative} (content)`);
  }

  assert.deepEqual(offenders, []);
});
