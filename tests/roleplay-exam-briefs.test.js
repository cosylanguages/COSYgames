'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function loadBriefs() {
    const context = { window: {} };
    vm.createContext(context);
    vm.runInContext(read('roleplay/exam-briefs.js'), context);
    return context.window.COSY_ROLEPLAY_EXAM_BRIEFS || {};
}

const EXPECTED_EXAMS = [
    'IELTS',
    'Cambridge A2 Key',
    'Cambridge B1 Preliminary',
    'Cambridge B2 First',
    'Cambridge C1 Advanced',
    'Cambridge C2 Proficiency',
    'TOEFL iBT',
    'Trinity ISE',
    'ECPE',
    'DELF A2',
    'DELF B1',
    'DELF B2',
    'DALF C1',
    'DALF C2',
    'TCF',
    'CILS A2',
    'CILS B1',
    'CILS B2',
    'CILS C1',
    'CILS C2',
    'CELI 1',
    'CELI 2',
    'CELI 5',
    'ТБУ',
    'ТРКИ-1',
    'ТРКИ-2',
    'ТРКИ-3',
    'ТРКИ-4',
    'Ελληνομάθεια Α2',
    'Ελληνομάθεια Β1',
    'Ελληνομάθεια Β2',
    'Ελληνομάθεια Γ1',
    'Ελληνομάθεια Γ2'
];

test('every exam family the roleplay game can receive has an examiner brief', () => {
    const briefs = loadBriefs();
    for (const exam of EXPECTED_EXAMS) {
        const brief = briefs[exam];
        assert.ok(brief, `${exam} is missing a brief`);
        assert.ok(brief.examiner && brief.examiner.length > 20, `${exam} needs an examiner introduction`);
        assert.ok(Array.isArray(brief.marking) && brief.marking.length >= 3, `${exam} needs marking criteria`);
        assert.ok(brief.parts && Object.keys(brief.parts).length > 0, `${exam} needs at least one part`);
    }
});

test('every examiner part has a script, hints and timing', () => {
    const briefs = loadBriefs();
    const failures = [];
    for (const [exam, brief] of Object.entries(briefs)) {
        for (const [part, detail] of Object.entries(brief.parts || {})) {
            if (!detail.script || detail.script.length < 20) failures.push(`${exam} / ${part}: script`);
            if (!Array.isArray(detail.hints) || detail.hints.length < 2) failures.push(`${exam} / ${part}: hints`);
            if (!detail.timing) failures.push(`${exam} / ${part}: timing`);
        }
    }
    assert.deepStrictEqual(failures, []);
});

test('Greek briefs cover every part label used by the daily bank', () => {
    const briefs = loadBriefs();
    const expected = [
        'Ενότητα 4 · Περιγραφή',
        'Ενότητα 4 · Περιγραφή εικόνας',
        'Ενότητα 4 · Ανάπτυξη θέσης',
        'Ενότητα 4 · Αφήγηση',
        'Ενότητα 4 · Διάλογος σε κατάσταση',
        'Ενότητα 4 · Σύγκριση',
        'Ενότητα 4 · Ανάλυση',
        'Ενότητα 4 · Αξιολόγηση',
        'Ενότητα 4 · Σύνθεση και σχολιασμός',
        'Ενότητα 4 · Αντίκρουση',
        'Ενότητα 4 · Διατύπωση άποψης',
        'Ενότητα 4 · Πρόταση',
        'Ενότητα 4 · Προφορική εξέταση'
    ];
    for (const level of ['Ελληνομάθεια Α2', 'Ελληνομάθεια Β1', 'Ελληνομάθεια Β2', 'Ελληνομάθεια Γ1', 'Ελληνομάθεια Γ2']) {
        const parts = briefs[level].parts;
        for (const part of expected) {
            assert.ok(parts[part], `${level} is missing ${part}`);
        }
    }
});

test('roleplay loads the briefs and renders the examiner and student cards', () => {
    const html = read('roleplay/index.html');
    const js = read('roleplay/game.js');
    const css = read('roleplay/roleplay.css');

    assert.match(html, /<script src="exam-briefs\.js"><\/script>\s*<script src="game\.js"><\/script>/);
    assert.match(js, /findBrief/);
    assert.match(js, /findPartBrief/);
    assert.match(js, /rp-examiner/);
    assert.match(js, /rp-student/);
    assert.match(js, /state\.mode === 'exam' \|\| item\.track === 'exam'/);
    assert.match(js, /Your script and hints/);
    assert.match(js, /What to listen for/);
    assert.match(css, /\.rp-exam\s*\{/);
    assert.match(css, /\.rp-examiner\s*\{/);
    assert.match(css, /\.rp-student\s*\{/);
    assert.match(css, /@media \(max-width: 720px\)/);
});
