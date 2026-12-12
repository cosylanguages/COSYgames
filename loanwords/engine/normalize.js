// Text normalisation shared by answer checking and search.
// Works for any script: combining marks are folded, but base letters are kept,
// so Cyrillic and Greek words stay distinct while "café" and "cafe" match.

const APOSTROPHES = /[\u2018\u2019\u02bc\u02bb\u0060\u00b4]/g;

const CYRILLIC = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z',
  и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r',
  с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh',
  щ: 'shch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
};

// Latin spelling for Cyrillic headwords, so "vokzal" finds вокзал. Other
// scripts pass through unchanged, which keeps a future pair searchable.
export function transliterateHeadword(value) {
  return [...String(value || '').toLowerCase()].map((char) => CYRILLIC[char] ?? char).join('');
}

export const transliterateRussian = transliterateHeadword;

export function foldText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(APOSTROPHES, "'")
    .toLowerCase();
}

export function normalizeAnswer(value) {
  return foldText(value)
    .replace(/ς/g, 'σ')
    .replace(/ё/g, 'е')
    .replace(/[^\p{L}\p{N}]+/gu, '');
}

// Every spelling a player may legitimately type for the original word.
export function answerVariants(entry) {
  const variants = new Set();
  for (const field of ['original_word', 'original_script', 'transliteration']) {
    const value = entry && entry[field];
    if (typeof value === 'string' && value.trim()) variants.add(value);
  }
  // "Vauxhall" and "Vaux-hall" should both be accepted.
  return [...variants].map(normalizeAnswer).filter(Boolean);
}

export function isCorrectAnswer(entry, response) {
  const normalized = normalizeAnswer(response);
  return normalized !== '' && answerVariants(entry).includes(normalized);
}

// Levenshtein distance, capped for the "almost" hint. Small strings only.
export function editDistance(a, b) {
  const s = normalizeAnswer(a);
  const t = normalizeAnswer(b);
  if (s === t) return 0;
  if (!s.length) return t.length;
  if (!t.length) return s.length;
  let previous = Array.from({ length: t.length + 1 }, (_, i) => i);
  for (let i = 1; i <= s.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= t.length; j += 1) {
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (s[i - 1] === t[j - 1] ? 0 : 1),
      );
    }
    previous = current;
  }
  return previous[t.length];
}

export function isNearMiss(entry, response) {
  const normalized = normalizeAnswer(response);
  if (!normalized) return false;
  return answerVariants(entry).some((variant) => {
    const distance = editDistance(normalized, variant);
    return distance > 0 && distance <= Math.max(1, Math.floor(variant.length / 4));
  });
}
