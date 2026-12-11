const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('Roleplay opens the exact COSYpractice card from ?card=', () => {
    const js = read('roleplay/game.js');
    assert.match(js, /params\.get\('card'\)/, 'reads the card parameter');
    assert.match(js, /item\.id === state\.cardId/, 'finds the exact card');
    assert.match(js, /state\.cards = items\.filter/, 'still builds the next-card pool');
    assert.match(js, /state\.cardId = null/, 'consumes the deep link after the exact card');
});

test('100 Questions opens the exact daily interview card', () => {
    const js = read('100-questions/game.js');
    assert.match(js, /state\.dailyCardId/, 'keeps the requested card id');
    assert.match(js, /entry\.id === state\.dailyCardId/, 'finds the exact card in COSYpractice');
    assert.match(js, /renderDailyCard/, 'renders the exact card and its follow-ups');
});

test('Scene Match opens the exact daily prompt and starts automatically', () => {
    const js = read('scene-match/game.js');
    assert.match(js, /urlParams\.get\('card'\)/, 'reads the card parameter');
    assert.match(js, /fetchDailyCard/, 'loads the card from COSYpractice');
    assert.match(js, /this\.dailyCard/, 'renders the exact task');
    assert.match(js, /params\.has\('card'\)/, 'auto-starts a handoff URL');
});
