import { escapeHtml } from './dom.js';
import { displayOriginal } from '../engine/quiz.js';
import { headwordOf, meaningOf } from '../engine/schema.js';

export const CATEGORY_KEYS = {
  Food: 'cat.Food',
  Music: 'cat.Music',
  Art: 'cat.Art',
  Military: 'cat.Military',
  Politics: 'cat.Politics',
  Fashion: 'cat.Fashion',
  Medicine: 'cat.Medicine',
  Science: 'cat.Science',
  Technology: 'cat.Technology',
  Business: 'cat.Business',
  Architecture: 'cat.Architecture',
  Religion: 'cat.Religion',
  Sports: 'cat.Sports',
  Literature: 'cat.Literature',
  Cinema: 'cat.Cinema',
  Transport: 'cat.Transport',
  Education: 'cat.Education',
  Nature: 'cat.Nature',
};

export function categoryLabel(category, t) {
  return t(CATEGORY_KEYS[category] || category, null, category);
}

export function difficultyLabel(difficulty, t) {
  return t(`diff.${difficulty}`, null, difficulty);
}

export function confidenceLabel(confidence, t) {
  return t(`confidence.${confidence}`, null, confidence);
}

export function pathLabel(value, t) {
  if (value === 'direct') return t('entry_direct', null, 'Direct borrowing');
  if (value === 'indirect') return t('entry_indirect', null, 'Indirect borrowing');
  return value || '';
}

export function pairCode(pair) {
  return String((pair && pair.source_code) || '').toUpperCase();
}

const LANGUAGE_CODES = {
  English: 'en',
  French: 'fr',
  Italian: 'it',
  Greek: 'el',
  German: 'de',
  Spanish: 'es',
  Portuguese: 'pt',
  Armenian: 'hy',
  Georgian: 'ka',
  Tatar: 'tt',
  Bashkir: 'ba',
  Chuvash: 'cv',
  Russian: 'ru',
  Latin: 'la',
  Polish: 'pl',
  Dutch: 'nl',
  Turkish: 'tr',
  Arabic: 'ar',
  Persian: 'fa',
};

const LANGUAGE_FALLBACKS = {
  ba: { en: 'Bashkir', fr: 'bachkir', es: 'baskirio', de: 'Baschkirisch', it: 'baschiro', ru: 'башкирский', el: 'μπασκιρικά' },
  cv: { en: 'Chuvash', fr: 'tchouvache', es: 'chuvasio', de: 'Tschuwaschisch', it: 'ciuvascio', ru: 'чувашский', el: 'τσουβασικά' },
};

function uiLocale() {
  try {
    return localStorage.getItem('cosy_ui_lang') || document.documentElement.lang || 'en';
  } catch (error) {
    return (typeof document !== 'undefined' && document.documentElement.lang) || 'en';
  }
}

export function languageLabel(nameOrCode, fallback) {
  const code = LANGUAGE_CODES[nameOrCode] || nameOrCode;
  if (!code || !/^[a-z]{2,3}$/i.test(code)) return fallback || nameOrCode || '';
  try {
    const names = new Intl.DisplayNames([uiLocale()], { type: 'language' });
    const localized = names.of(code);
    if (localized && localized.toLowerCase() !== code.toLowerCase()) return localized;
    const shortLocale = uiLocale().slice(0, 2);
    return (LANGUAGE_FALLBACKS[code] && (LANGUAGE_FALLBACKS[code][shortLocale] || LANGUAGE_FALLBACKS[code].en)) || localized || fallback || nameOrCode;
  } catch (error) {
    return fallback || nameOrCode;
  }
}

function romanNumeral(number) {
  const table = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
    [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
    [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  let rest = number;
  let result = '';
  for (const [value, symbol] of table) {
    while (rest >= value) {
      result += symbol;
      rest -= value;
    }
  }
  return result;
}

const NOT_DATED = {
  en: 'not dated in the cited sources',
  fr: 'non daté dans les sources citées',
  es: 'sin fecha en las fuentes citadas',
  de: 'in den zitierten Quellen nicht datiert',
  it: 'non datato nelle fonti citate',
  ru: 'не датировано в указанных источниках',
  el: 'δεν χρονολογείται στις αναφερόμενες πηγές',
};

export function centuryLabel(value) {
  const text = String(value || '').trim();
  if (/^not dated/i.test(text)) return NOT_DATED[uiLocale().slice(0, 2)] || NOT_DATED.en;
  const match = /^(\d{1,2})(?:st|nd|rd|th)?\s+century$/i.exec(text);
  if (!match) return value;
  const number = Number(match[1]);
  const roman = romanNumeral(number);
  switch (uiLocale().slice(0, 2)) {
    case 'fr':
      return `${number === 1 ? 'Ier' : roman + 'e'} siècle`;
    case 'es':
      return `siglo ${roman}`;
    case 'de':
      return `${number}. Jahrhundert`;
    case 'it':
      return `${roman} secolo`;
    case 'ru':
      return `${roman} век`;
    case 'el':
      return `${number}ος αιώνας`;
    default: {
      const mod100 = number % 100;
      const suffix = mod100 >= 11 && mod100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[number % 10] || 'th');
      return `${number}${suffix} century`;
    }
  }
}

export function pairTitle(pair) {
  if (!pair) return '';
  const native = languageLabel(pair.native_language || pair.native_code);
  const source = languageLabel(pair.source_language || pair.source_code);
  return native && source ? `${native} ← ${source}` : pair.title;
}

export function badgesFor(entry, t, limit = 3) {
  const badges = [];
  badges.push(
    `<span class="lw-badge">${escapeHtml(languageLabel(entry.source_language_code || entry.source_language, entry.source_language))} · ${escapeHtml(difficultyLabel(entry.difficulty, t))}</span>`,
  );
  for (const category of (entry.categories || []).slice(0, limit)) {
    badges.push(`<span class="lw-badge neutral">${escapeHtml(categoryLabel(category, t))}</span>`);
  }
  if (entry.disputed) badges.push(`<span class="lw-badge warn">${escapeHtml(t('entry_disputed', null, 'Disputed'))}</span>`);
  return badges.join('');
}

export function verificationBadges(entry, t) {
  const verification = entry.verification || {};
  const statusKey = verification.status === 'verified' ? 'entry_verified' : 'entry_disputed';
  const cls = verification.status === 'verified' ? 'good' : 'warn';
  const sources = Array.isArray(entry.sources) ? entry.sources.length : 0;
  return [
    `<span class="lw-badge ${cls}">✔ ${escapeHtml(t(statusKey, null, verification.status || ''))}</span>`,
    `<span class="lw-badge neutral">${escapeHtml(t('entry_supporting', { count: sources }, `${sources} sources`))}</span>`,
    `<span class="lw-badge neutral">${escapeHtml(t('entry_confidence', { level: confidenceLabel(verification.confidence, t) }, `Confidence: ${verification.confidence}`))}</span>`,
    `<span class="lw-badge neutral">${escapeHtml(t('entry_reviewed', { date: verification.last_reviewed || '' }, `Reviewed ${verification.last_reviewed || ''}`))}</span>`,
  ].join('');
}

export function sourceList(entry, t) {
  const sources = Array.isArray(entry.sources) ? entry.sources : [];
  if (!sources.length) return '';
  return `<ul class="lw-sources">${sources
    .map((source) => {
      const meta = [source.author, source.year, source.publisher, source.volume, source.page ? `p. ${source.page}` : '']
        .filter(Boolean)
        .join(' · ');
      const link = source.url
        ? `<a href="${escapeHtml(source.url)}" target="_blank" rel="noopener">${escapeHtml(source.title)}</a>`
        : escapeHtml(source.title);
      return `<li class="lw-source">
        <div class="lw-source-title">${link}</div>
        <div class="lw-source-meta">${escapeHtml(meta)}</div>
        ${source.entry ? `<div class="lw-source-meta">${escapeHtml(t('entry_source_entry', { entry: source.entry }, `Entry: ${source.entry}`))}</div>` : ''}
      </li>`;
    })
    .join('')}</ul>`;
}

export function entryDetail(entry, pair, t) {
  const ipa = entry.ipa ? `<div class="lw-kv"><dt>${escapeHtml(t('entry_ipa', null, 'Pronunciation (IPA)'))}</dt><dd class="lw-mono">${escapeHtml(entry.ipa)}</dd></div>` : '';
  const ipaRu = entry.ipa_ru ? `<div class="lw-kv"><dt>${escapeHtml(t('entry_ipa_ru', null, 'Russian (IPA)'))}</dt><dd class="lw-mono">${escapeHtml(entry.ipa_ru)}</dd></div>` : '';
  const intermediate =
    entry.direct_or_indirect === 'indirect' && entry.intermediate_language
      ? `<div class="lw-kv"><dt>${escapeHtml(t('entry_intermediate', null, 'Via'))}</dt><dd>${escapeHtml(entry.intermediate_language)}</dd></div>`
      : '';
  const path = entry.direct_or_indirect === 'indirect'
    ? t('entry_indirect', null, 'Indirect borrowing')
    : t('entry_direct', null, 'Direct borrowing');

  return `
  <article class="lw-detail" aria-labelledby="lw-entry-title">
    <div class="lw-detail-head">
      <p class="lw-eyebrow">${escapeHtml(t('entry_eyebrow', null, 'Verified etymology'))}</p>
      <h1 class="lw-detail-word" id="lw-entry-title">${escapeHtml(headwordOf(entry))}</h1>
      <div class="lw-row">${badgesFor(entry, t, 4)}</div>
    </div>

    <div class="lw-detail-grid">
      <div class="lw-card lw-kv"><dt>${escapeHtml(t('entry_original', null, 'Original word'))}</dt><dd><strong>${escapeHtml(entry.original_script)}</strong></dd></div>
      <div class="lw-card lw-kv"><dt>${escapeHtml(t('entry_source_language', null, 'Source language'))}</dt><dd>${escapeHtml(languageLabel(entry.source_language_code || entry.source_language, entry.source_language))}</dd></div>
      <div class="lw-card lw-kv"><dt>${escapeHtml(t('entry_transliteration', null, 'Transliteration'))}</dt><dd class="lw-mono">${escapeHtml(entry.transliteration)}</dd></div>
      <div class="lw-card lw-kv"><dt>${escapeHtml(t('entry_meaning_original', null, 'Original meaning'))}</dt><dd>${escapeHtml(entry.meaning_original)}</dd></div>
      <div class="lw-card lw-kv"><dt>${escapeHtml(t('entry_meaning_ru', null, 'Meaning in Russian'))}</dt><dd>${escapeHtml(meaningOf(entry))}</dd></div>
      <div class="lw-card lw-kv"><dt>${escapeHtml(t('entry_pos', null, 'Part of speech'))}</dt><dd>${escapeHtml(entry.part_of_speech)}</dd></div>
      <div class="lw-card lw-kv"><dt>${escapeHtml(t('entry_century', null, 'Borrowed'))}</dt><dd>${escapeHtml(centuryLabel(entry.century_of_borrowing))}</dd></div>
      <div class="lw-card lw-kv"><dt>${escapeHtml(t('entry_path', null, 'Borrowing path'))}</dt><dd>${escapeHtml(path)}${intermediate}</dd></div>
      ${ipa}${ipaRu}
    </div>

    <section class="lw-card lw-stack" aria-labelledby="lw-etym-title">
      <h2 class="lw-h3" id="lw-etym-title">${escapeHtml(t('entry_etymology', null, 'Etymology'))}</h2>
      <p>${escapeHtml(entry.etymology_summary)}</p>
      ${entry.disputed ? `<p class="lw-small">${escapeHtml(t('entry_disputed_note', null, 'Scholars disagree about parts of this etymology. The competing views are listed in the sources.'))}</p>` : ''}
    </section>

    <section class="lw-card lw-stack ${entry.disputed ? 'lw-disputed' : ''}" aria-labelledby="lw-ver-title">
      <h2 class="lw-h3" id="lw-ver-title">${escapeHtml(t('entry_verification', null, 'Verification'))}</h2>
      <div class="lw-verification">${verificationBadges(entry, t)}</div>
      <p class="lw-small">${escapeHtml(t('entry_verification_note', null, 'Every claim on this card is traceable to the works listed below. Wiktionary is used only as a cross-check, never as the primary authority.'))}</p>
      <h3 class="lw-h3">${escapeHtml(t('entry_sources', null, 'Sources'))}</h3>
      ${sourceList(entry, t)}
    </section>

    <div class="lw-row" style="margin-top:1.25rem">
      <button class="lw-btn" type="button" data-action="start-mode" data-mode="choice" data-pair="${escapeHtml(pair ? pair.id : '')}">
        ${escapeHtml(t('entry_practice', null, 'Practise this language pair'))}
      </button>
      <button class="lw-btn secondary" type="button" data-action="open-browse">
        ${escapeHtml(t('entry_back_browse', null, 'Back to the database'))}
      </button>
    </div>
  </article>`;
}
