# Theme Crossword

One themed crossword level at a time. Pick a theme — jobs, furniture, hobbies, emotions, food, animals, travel, weather, months, seasons and weather, clothes, body and health, school and education, technology, city and places, nature and environment, sports and fitness, shopping and money, family and relationships, music and arts, science and discovery, or law and society — then solve its CEFR levels from starter to proficiency.

<!-- cosy:manifest:start -->
**At a glance**

| Field | Value |
| --- | --- |
| Category | Vocab & Puzzles |
| Skill focus | vocabulary |
| CEFR levels | A1, A2, B1, B2, C1, C2 |
| Learning languages | English 🇬🇧, Français 🇫🇷, Italiano 🇮🇹, Русский 🇷🇺, Ελληνικά 🇬🇷 |
| Modes | Solo |
| Duration | Varies by round settings; the setup screen shows the available modes. |
| Entry point | [`index.html`](index.html) |

**Data and dependencies**

- **Game data:** `data/themes.js`, `data/languages.js`, `language-data.js`
- **External dependencies:** `COSYdictionary vocabulary API`
- **Discovery topics:** everyday-life, nature-world, places-travel, hobbies-entertainment, people-feelings, work-future, learning-knowledge, society-culture

**Contract**

This game does not import code or assets from another game. It may use the shared shell, the COSY turquoise brand layer, and shared COSYdictionary loaders.
See [`docs/ARCHITECTURE.md`](../docs/ARCHITECTURE.md) for the isolation contract and the design system.

*Generated from `games/index.json`, `GAMES_INVENTORY.json`, and `data/game-taxonomy.json` by `node scripts/sync-game-manifests.js`.*
<!-- cosy:manifest:end -->

## How it works

English uses the hand-authored theme lists in `data/themes.js`. French, Italian, Russian and Greek pull twenty words and clues for the same theme and CEFR level from the COSYdictionary vocabulary API, so one theme stays one crossword in every language. If COSYdictionary cannot be reached, the level falls back to the English list and shows a short notice. Theme names and descriptions are translated in `data/languages.js`, and the practice-language selector is available on both the theme and level screens. Target-language levels also show an on-screen keyboard with the letters the answers actually use.

Most themes own six levels; Months, Seasons & Weather has two (A1 and A2). By default each level is one crossword, and the level screen can switch most themes to two mini-crosswords shown together on one page. Months, Seasons & Weather always uses one larger crossword per level (23 words at A1 and 21 at A2). The same level can produce a fresh set of layouts on replay while keeping the same vocabulary and clues. Each mini-grid is generated separately, with every word connected to the rest of that grid. Layouts are scored for compactness and a near-square shape, and blocked cells are left blank so the crossword shape stays clear. Each theme has a light, almost transparent illustrated background and accent colour; the art is used on theme cards and behind each crossword board, while level and play headers use the matching accent colour. `data/board-splits.js` holds a few A1 groupings that keep very short words easy to interlock.

- **Level 1 — Starter (A1):** short everyday words.
- **Level 2 — Elementary (A2):** longer words and more specific clues.
- **Level 3 — Intermediate (B1):** richer vocabulary and longer answers.
- **Level 4 — Upper Intermediate (B2):** more abstract and specialised words.
- **Level 5 — Advanced (C1):** precise, less frequent vocabulary.
- **Level 6 — Proficiency (C2):** nuanced and specialist words.

Players type with a physical keyboard or the on-screen keyboard. A hint fills one letter, Reveal fills the active word, and Check highlights wrong letters. Progress, best scores, and completion badges are stored locally in the browser, separately for each practice language.

## Development

The game is self-contained. It uses the shared shell, the COSY brand layer, and game-owned scripts:

- `crossword-engine.js` — pure crossword builder and data validator (also runs in Node).
- `data/themes.js` — the English theme and level word lists.
- `data/languages.js` — practice-language menu labels, COSYdictionary theme paths and translated theme names.
- `language-data.js` — COSYdictionary loader that selects and normalises target-language words and clues.
- `data/board-splits.js` — optional word groupings for mini-grids.
- `images/` — per-theme background art and image credits.

Run the game from a static server, or open `index.html` through the hub.
