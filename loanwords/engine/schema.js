// Entry schema for Guess the Loanword.
// The engine reads the headword through headwordOf(), so a future pair can use
// the generic headword/meaning_headword fields instead of the Russian edition's
// russian/meaning_in_russian names without touching engine code.

export function headwordOf(entry) {
  return (entry && (entry.headword || entry.russian)) || '';
}

export function meaningOf(entry) {
  return (entry && (entry.meaning_headword || entry.meaning_in_russian)) || '';
}

export function centuryKey(entry) {
  const text = String((entry && entry.century_of_borrowing) || '');
  const match = /\b(\d{1,2})(?:st|nd|rd|th)?\s+century\b/i.exec(text);
  if (!match) return '';
  const number = Number(match[1]);
  const mod100 = number % 100;
  const suffix = mod100 >= 11 && mod100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[number % 10] || 'th');
  return `${number}${suffix} century`;
}

export const CATEGORIES = [
  'Food',
  'Music',
  'Art',
  'Military',
  'Politics',
  'Fashion',
  'Medicine',
  'Science',
  'Technology',
  'Business',
  'Architecture',
  'Religion',
  'Sports',
  'Literature',
  'Cinema',
  'Transport',
  'Education',
  'Nature',
];

export const DIFFICULTIES = ['Easy', 'Medium', 'Hard', 'Expert'];
export const POS = [
  'noun',
  'verb',
  'adjective',
  'adverb',
  'interjection',
  'phrase',
  'proper noun',
];
export const DIRECTNESS = ['direct', 'indirect'];
export const CONFIDENCE = ['high', 'medium', 'low'];
export const VERIFICATION_STATUS = ['verified', 'disputed', 'excluded'];

export const MIN_SOURCES = 2;

const isText = (value) => typeof value === 'string' && value.trim() !== '';
const isArrayOfText = (value) =>
  Array.isArray(value) && value.length > 0 && value.every(isText);
const isIsoDate = (value) => isText(value) && /^\d{4}-\d{2}-\d{2}$/.test(value);

export function sourceLabel(source) {
  return [source.author, source.title, source.year].filter(isText).join(', ');
}

// Returns an array of human-readable problems. An empty array means valid.
export function validateEntry(entry, options = {}) {
  const problems = [];
  const fail = (message) => problems.push(message);
  if (!entry || typeof entry !== 'object') return ['entry is not an object'];

  for (const field of [
    'id',
    'source_language',
    'source_language_code',
    'original_word',
    'original_script',
    'transliteration',
    'meaning_original',
    'part_of_speech',
    'theme',
    'difficulty',
    'century_of_borrowing',
    'direct_or_indirect',
    'etymology_summary',
  ]) {
    if (!isText(entry[field])) fail(`missing required text field "${field}"`);
  }

  if (!isText(headwordOf(entry))) fail('missing required headword field (headword or russian)');
  if (!isText(meaningOf(entry))) fail('missing required meaning field (meaning_headword or meaning_in_russian)');

  if (isText(entry.id) && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.id)) {
    fail(`id "${entry.id}" must be lowercase kebab-case`);
  }
  if (isText(entry.part_of_speech) && !POS.includes(entry.part_of_speech)) {
    fail(`unknown part_of_speech "${entry.part_of_speech}"`);
  }
  if (!DIFFICULTIES.includes(entry.difficulty)) {
    fail(`difficulty must be one of ${DIFFICULTIES.join(', ')}`);
  }
  if (!DIRECTNESS.includes(entry.direct_or_indirect)) {
    fail(`direct_or_indirect must be one of ${DIRECTNESS.join(', ')}`);
  }
  if (entry.direct_or_indirect === 'indirect' && !isText(entry.intermediate_language)) {
    fail('indirect borrowings must name the intermediate_language');
  }
  if (entry.direct_or_indirect === 'direct' && isText(entry.intermediate_language)) {
    fail('direct borrowings must not name an intermediate_language');
  }
  if (!isText(entry.century_of_borrowing)) {
    fail('century_of_borrowing must be a non-empty string');
  } else if (!/\d/.test(entry.century_of_borrowing) && !/^not dated/i.test(entry.century_of_borrowing)) {
    fail('century_of_borrowing must contain a year or century number, or say "not dated in the cited sources"');
  }

  if (!isArrayOfText(entry.categories)) {
    fail('categories must be a non-empty array of category names');
  } else {
    for (const category of entry.categories) {
      if (!CATEGORIES.includes(category)) fail(`unknown category "${category}"`);
    }
    if (isText(entry.theme) && !entry.categories.includes(entry.theme)) {
      fail(`theme "${entry.theme}" must also appear in categories`);
    }
  }

  if (entry.verified !== true) fail('verified must be true; unverified entries may not ship');

  const verification = entry.verification;
  if (!verification || typeof verification !== 'object') {
    fail('missing verification block');
  } else {
    if (!VERIFICATION_STATUS.includes(verification.status)) {
      fail(`verification.status must be one of ${VERIFICATION_STATUS.join(', ')}`);
    }
    if (!CONFIDENCE.includes(verification.confidence)) {
      fail(`verification.confidence must be one of ${CONFIDENCE.join(', ')}`);
    }
    if (!isIsoDate(verification.last_reviewed)) {
      fail('verification.last_reviewed must be an ISO date (YYYY-MM-DD)');
    }
    if (verification.status === 'excluded') {
      fail('excluded entries must not be shipped in a playable dataset');
    }
    if (verification.status === 'disputed' && entry.disputed !== true) {
      fail('verification.status "disputed" requires disputed: true');
    }
    if (verification.status === 'verified' && entry.disputed === true) {
      fail('disputed: true requires verification.status "disputed"');
    }
  }

  if (!Array.isArray(entry.sources) || entry.sources.length < MIN_SOURCES) {
    fail(`at least ${MIN_SOURCES} sources are required`);
  } else {
    entry.sources.forEach((source, index) => {
      if (!source || typeof source !== 'object') {
        fail(`source #${index + 1} is not an object`);
        return;
      }
      for (const field of ['title', 'author', 'year']) {
        if (!isText(source[field])) fail(`source #${index + 1} is missing "${field}"`);
      }
      if (source.url !== undefined && source.url !== '' && !/^https?:\/\//.test(source.url)) {
        fail(`source #${index + 1} has a non-http url`);
      }
    });
  }

  if (options.sourceLanguage && entry.source_language !== options.sourceLanguage) {
    fail(`source_language "${entry.source_language}" does not match pair "${options.sourceLanguage}"`);
  }
  if (options.sourceLanguageCode && entry.source_language_code !== options.sourceLanguageCode) {
    fail(`source_language_code "${entry.source_language_code}" does not match pair "${options.sourceLanguageCode}"`);
  }

  return problems;
}

export function validateDataset(entries, options = {}) {
  const problems = [];
  if (!Array.isArray(entries)) return ['dataset must be an array'];
  const ids = new Set();
  const words = new Set();
  entries.forEach((entry, index) => {
    const headword = headwordOf(entry);
    const label = `entry #${index + 1}${headword ? ` (${headword})` : ''}`;
    for (const problem of validateEntry(entry, options)) problems.push(`${label}: ${problem}`);
    if (entry && isText(entry.id)) {
      if (ids.has(entry.id)) problems.push(`${label}: duplicate id "${entry.id}"`);
      ids.add(entry.id);
    }
    if (headword) {
      const key = headword.trim().toLowerCase();
      if (words.has(key)) problems.push(`${label}: duplicate headword "${headword}"`);
      words.add(key);
    }
  });
  return problems;
}

// Shape of a language-pair manifest (languages/<pair>/index.json).
export function validatePair(pair) {
  const problems = [];
  const fail = (message) => problems.push(message);
  if (!pair || typeof pair !== 'object') return ['pair manifest is not an object'];
  for (const field of ['id', 'title', 'native_code', 'source_code', 'source_language', 'status']) {
    if (!isText(pair[field])) fail(`missing "${field}"`);
  }
  if (!['available', 'awaiting-verification'].includes(pair.status)) {
    fail('status must be "available" or "awaiting-verification"');
  }
  if (pair.status === 'available' && !(Number.isInteger(pair.entry_count) && pair.entry_count > 0)) {
    fail('available pairs need a positive entry_count');
  }
  if (pair.status === 'awaiting-verification' && pair.entry_count !== 0) {
    fail('awaiting-verification pairs must have entry_count 0');
  }
  if (pair.status === 'awaiting-verification' && !isText(pair.note)) {
    fail('awaiting-verification pairs must explain why in "note"');
  }
  return problems;
}
