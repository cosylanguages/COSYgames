import { escapeHtml } from './dom.js';
import { pairTitle } from './components.js';

const BIBLIOGRAPHY = [
  {
    title: 'Этимологический словарь русского языка',
    author: 'Макс Фасмер',
    year: '1964–1973',
    publisher: 'Прогресс, Москва',
    note: 'Four volumes; translated from German by O. N. Trubachyov. The primary authority for the Russian side of every entry.',
    noteKey: 'about_note_vasmer',
    url: 'https://gufo.me/dict/vasmer',
  },
  {
    title: 'Школьный этимологический словарь русского языка',
    author: 'Н. М. Шанский, Т. А. Боброва',
    year: '1971 (and later editions)',
    publisher: 'Просвещение, Москва',
    note: 'Used as a second, independent Russian authority and for first-attestation dates.',
    noteKey: 'about_note_shansky',
    url: 'https://gufo.me/dict/shansky',
  },
  {
    title: 'Trésor de la langue française informatisé / CNRTL',
    author: 'ATILF — CNRS / Université de Lorraine',
    year: 'ongoing',
    note: 'French donor-language authority.',
    noteKey: 'about_note_cnrlf',
    url: 'https://www.cnrtl.fr/etymologie/',
  },
  {
    title: 'Vocabolario Treccani',
    author: 'Istituto della Enciclopedia Italiana',
    year: 'ongoing',
    note: 'Italian donor-language authority.',
    noteKey: 'about_note_treccani',
    url: 'https://www.treccani.it/vocabolario/',
  },
  {
    title: 'Duden — Das Herkunftswörterbuch',
    author: 'Dudenredaktion',
    year: 'ongoing',
    note: 'German donor-language authority.',
    noteKey: 'about_note_duden',
    url: 'https://www.duden.de/',
  },
  {
    title: 'Oxford English Dictionary',
    author: 'Oxford University Press',
    year: 'ongoing',
    note: 'English donor-language authority.',
    noteKey: 'about_note_oed',
    url: 'https://www.oed.com/',
  },
  {
    title: 'Diccionario de la lengua española',
    author: 'Real Academia Española',
    year: 'ongoing',
    note: 'Spanish donor-language authority.',
    noteKey: 'about_note_rae',
    url: 'https://dle.rae.es/',
  },
  {
    title: 'Dicionário da Língua Portuguesa / Vocabulário Ortográfico',
    author: 'Academia das Ciências de Lisboa',
    year: 'ongoing',
    note: 'Portuguese donor-language authority.',
    noteKey: 'about_note_portuguese',
    url: 'https://www.acad-ciencias.pt/',
  },
];

export function renderAbout({ pairs, t }) {
  const coverage = pairs.map((pair) => `<tr>
      <td>${escapeHtml(pairTitle(pair))}</td>
      <td>${pair.status === 'available' ? escapeHtml(t('about_available', null, 'Available')) : escapeHtml(t('about_soon', null, 'Awaiting verification'))}</td>
      <td>${pair.entry_count || 0}</td>
      <td>${escapeHtml(pair.last_reviewed || '—')}</td>
    </tr>`).join('');

  return `<section class="lw-prose lw-stack" aria-labelledby="lw-about-title">
    <div>
      <p class="lw-eyebrow">${escapeHtml(t('about_eyebrow', null, 'Methodology and sources'))}</p>
      <h1 class="lw-h1" id="lw-about-title">${escapeHtml(t('about_title', null, 'How this game is verified'))}</h1>
      <p class="lw-lead">${escapeHtml(t('about_intro', null, 'Guess the Loanword is an etymology game, not a word-guessing toy. Every playable entry has a documented borrowing path and at least two scholarly sources.'))}</p>
    </div>

    <section>
      <h2 class="lw-h2">${escapeHtml(t('about_rules_title', null, 'Editorial rules'))}</h2>
      <ul>
        <li>${escapeHtml(t('about_rule_1', null, 'No etymology is written from memory or inferred by the game. Each claim is copied from, or paraphrased after, a published scholarly source.'))}</li>
        <li>${escapeHtml(t('about_rule_2', null, 'Every entry cites at least two sources: a Russian etymological dictionary and a donor-language authority where one exists.'))}</li>
        <li>${escapeHtml(t('about_rule_3', null, 'If scholars disagree, the entry is either marked “disputed” with the competing views or excluded from play until resolved.'))}</li>
        <li>${escapeHtml(t('about_rule_4', null, 'Wiktionary is used only as a cross-check. It is never the primary authority and never the only source.'))}</li>
        <li>${escapeHtml(t('about_rule_5', null, 'Page numbers are printed only when they have been checked. Missing data is left blank rather than invented.'))}</li>
      </ul>
    </section>

    <section>
      <h2 class="lw-h2">${escapeHtml(t('about_record_title', null, 'What each record contains'))}</h2>
      <p>${escapeHtml(t('about_record_p', null, 'Each entry records the modern Russian word, its donor language, the original spelling and script, a transliteration, IPA where verified, the original and modern meanings, part of speech, categories, difficulty, the century of borrowing, whether the route was direct or indirect, any intermediary language, a short etymology, a verification block and the full source list.'))}</p>
      <p class="lw-small">${escapeHtml(t('about_record_json', null, 'The database is plain JSON under languages/<pair>/entries.json, so it can be checked, quoted and reused without running the game.'))}</p>
    </section>

    <section>
      <h2 class="lw-h2">${escapeHtml(t('about_biblio_title', null, 'Reference works'))}</h2>
      <ul class="lw-sources">
        ${BIBLIOGRAPHY.map((work) => `<li class="lw-source">
          <div class="lw-source-title"><a href="${escapeHtml(work.url)}" target="_blank" rel="noopener">${escapeHtml(work.title)}</a></div>
          <div class="lw-source-meta">${escapeHtml([work.author, work.year, work.publisher].filter(Boolean).join(' · '))}</div>
          <div class="lw-source-meta">${escapeHtml(t(work.noteKey, null, work.note))}</div>
        </li>`).join('')}
      </ul>
    </section>

    <section>
      <h2 class="lw-h2">${escapeHtml(t('about_coverage_title', null, 'Coverage'))}</h2>
      <table class="lw-table">
        <thead><tr>
          <th>${escapeHtml(t('about_pair', null, 'Pair'))}</th>
          <th>${escapeHtml(t('about_status', null, 'Status'))}</th>
          <th>${escapeHtml(t('about_entries', null, 'Entries'))}</th>
          <th>${escapeHtml(t('about_reviewed', null, 'Last reviewed'))}</th>
        </tr></thead>
        <tbody>${coverage}</tbody>
      </table>
      <p class="lw-small">${escapeHtml(t('about_coverage_note', null, 'Pairs with no verified entries are listed but cannot be played. The project prefers an empty pair to an invented one.'))}</p>
    </section>

    <section>
      <h2 class="lw-h2">${escapeHtml(t('about_engine_title', null, 'Language-independent engine'))}</h2>
      <p>${escapeHtml(t('about_engine_p', null, 'All game logic lives in engine/. A language pair is only a folder of data with a manifest and an entries file. Adding French–English or English–Japanese means adding data, not code.'))}</p>
      <p class="lw-small">${escapeHtml(t('about_engine_path', null, 'Structure: engine/ · ui/ · languages/<pair>/index.json · languages/<pair>/entries.json'))}</p>
    </section>

    <section>
      <h2 class="lw-h2">${escapeHtml(t('about_privacy_title', null, 'Privacy and offline use'))}</h2>
      <p>${escapeHtml(t('about_privacy_p', null, 'There are no accounts, no analytics and no server-side profile. Statistics and daily scores live in localStorage on your device. A service worker caches the app and the datasets you have opened so the game works offline.'))}</p>
    </section>

    <section>
      <h2 class="lw-h2">${escapeHtml(t('about_errors_title', null, 'Found an error?'))}</h2>
      <p>${escapeHtml(t('about_errors_p', null, 'Accuracy is the point. If a source has been misread or a better authority exists, open an issue with the entry id and the reference.'))}</p>
      <p><a class="lw-btn secondary" href="https://github.com/cosylanguages/COSYgames/issues" target="_blank" rel="noopener">${escapeHtml(t('about_report', null, 'Report an issue on GitHub'))}</a></p>
    </section>
  </section>`;
}
