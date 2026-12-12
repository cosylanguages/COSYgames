# Guess the Loanword

A table game of language contact for native Russian speakers: one host reads the word aloud, the table guesses its source, and every card opens a documented etymology and its scholarly sources.

<!-- cosy:manifest:start -->
**At a glance**

| Field | Value |
| --- | --- |
| Category | Vocab & Puzzles |
| Skill focus | vocab |
| CEFR levels | B1–C2 |
| Learning languages | Русский 🇷🇺 |
| Modes | Solo or Group |
| Duration | Varies by round settings; the setup screen shows the available modes. |
| Entry point | [`index.html`](index.html) |

**Data and dependencies**

- **Game data:** `languages/index.json`, `languages/*/index.json`, `languages/*/entries.json`
- **External dependencies:** `i18n/games/loanwords.js`
- **Discovery topics:** words-grammar, learning-knowledge, society-culture

**Contract**

This game does not import code or assets from another game. It may use the shared shell, the COSY turquoise brand layer, and shared COSYdata loaders.
See [`docs/ARCHITECTURE.md`](../docs/ARCHITECTURE.md) for the isolation contract and the design system.

*Generated from `games/index.json`, `GAMES_INVENTORY.json`, and `data/game-taxonomy.json` by `node scripts/sync-game-manifests.js`.*
<!-- cosy:manifest:end -->

## Table mode

Table mode is the social format. One native Russian speaker holds the device, reads the Russian headword aloud, and passes it to the table. The table discusses the word and chooses the source language, the original source word, or the direct/indirect borrowing route. The reveal card then shows the documented route, century, etymology summary and sources.

The host card is deliberately hidden from the table. The card, not the host, is the authority. This keeps the game honest when the host is not a linguist and makes the session work in mixed groups where only one person speaks Russian.

## Linguist mode

Linguist mode is the solo deep-dive. It mixes original spellings, donor languages, centuries of borrowing and direct/indirect routes. Century questions are generated only when the loaded dataset has at least three distinct documented centuries; otherwise the question falls back to a source-word choice rather than inventing a date.

## How the edition is built

Each language pair is a folder under `languages/` with an `index.json` manifest and an `entries.json` dataset. The shared engine reads headwords through `headwordOf()` and accepts either the Russian edition's `russian`/`meaning_in_russian` fields or generic `headword`/`meaning_headword` fields. A future pair therefore needs data only.

Every playable entry cites at least two sources. Where Vasmer or Shansky covers the word, they anchor the Russian side; a donor-language authority supplies the other side: OED, CNRTL and Rey for French, Treccani and DELI for Italian, Duden and Kluge for German, Beekes and Chantraine for Greek, RAE and Corominas for Spanish. Modern or specialist loanwords that are not yet in those etymological dictionaries are anchored by an academic explanatory dictionary plus a specialist donor-language dictionary or peer-reviewed study; Krysin's *Толковый словарь иноязычных слов* is the usual Russian-side authority for those newer entries. Chernykh's historical-etymological dictionary and the Academy's *Словарь русского языка XVIII века* supply additional Russian-side checks. English contact loans are also checked against Aristova's study of English-Russian contacts and Dyakov's *Словарь англицизмов русского языка*, and eighteenth-century French, German and Italian loans against Birzhakova, Voynova and Kutina's *Очерки по исторической лексикологии русского языка XVIII века*. Georgian entries use Akhvlediani's study of Georgian lexicon in Russian dictionaries and Goletiani's Georgian loanword dictionary. Pairs whose entries have not passed that bar are listed with `status: "awaiting-verification"` and cannot be played.

A donor label must also be explicit in the cited summary. Words that Vasmer describes only as generic Turkic, with Tatar or Chuvash given merely as a comparison, are not assigned to those pairs. That is why the Tatar and Chuvash pairs remain small, and why the Bashkir pair is still awaiting verification. The Armenian historical terms come from a dedicated study of Armenisms in Russian, not from a generic list of eastern loanwords.

When the immediate donor is disputed, the entry is left out rather than guessed. For example, Vasmer gives both German and French for кафе and German, English, or French for парк, so neither is playable until the route is resolved. галстук remains in the German pair because the modern form comes from German Halstuch; the earlier Dutch halsdoek is explained in the etymology, not presented as the direct source.

## Development

Run the game from a static server, or open `index.html` through the hub. The shared shell loads `shared/css/tokens.css`, `shared/css/brand.css`, and `_engine/scores.js`; this game owns its own CSS, JavaScript, and data.

```bash
python3 -m http.server 8000
# then open http://localhost:8000/loanwords/
```

Validate the data with the Node test suite:

```bash
node --test tests/loanwords-*.test.js
```
