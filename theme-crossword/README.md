# Theme Crossword

One crossword per vocabulary theme. Pick a theme — jobs, furniture, hobbies, emotions, food, animals, travel, or weather — then solve its three levels from starter to intermediate.

<!-- cosy:manifest:start -->
**At a glance**

| Field | Value |
| --- | --- |
| Category | Vocab & Puzzles |
| Skill focus | vocabulary |
| CEFR levels | A1, A2, B1 |
| Learning languages | English 🇬🇧 |
| Modes | Solo |
| Duration | Varies by round settings; the setup screen shows the available modes. |
| Entry point | [`index.html`](index.html) |

**Data and dependencies**

- **Game data:** `data/themes.js`
- **External dependencies:** None listed
- **Discovery topics:** everyday-life, nature-world, places-travel, hobbies-entertainment, people-feelings, work-future

**Contract**

This game does not import code or assets from another game. It may use the shared shell, the COSY turquoise brand layer, and shared COSYdata loaders.
See [`docs/ARCHITECTURE.md`](../docs/ARCHITECTURE.md) for the isolation contract and the design system.

*Generated from `games/index.json`, `GAMES_INVENTORY.json`, and `data/game-taxonomy.json` by `node scripts/sync-game-manifests.js`.*
<!-- cosy:manifest:end -->

## How it works

Each theme owns three crosswords. A crossword is generated at play time from that level's word list, so the same level can produce a fresh layout on replay while keeping the same vocabulary and clues. Words cross at shared letters and every clue is answered on the grid.

- **Level 1 — Starter (A1):** short everyday words.
- **Level 2 — Elementary (A2):** longer words and more specific clues.
- **Level 3 — Intermediate (B1):** richer vocabulary and longer answers.

Players type with a physical keyboard or the on-screen keyboard. A hint fills one letter, Reveal fills the active word, and Check highlights wrong letters. Progress, best scores, and completion badges are stored locally in the browser.

## Development

The game is self-contained. It uses the shared shell, the COSY brand layer, and two game-owned scripts:

- `crossword-engine.js` — pure crossword builder and data validator (also runs in Node).
- `data/themes.js` — the theme and level word lists.

Run the game from a static server, or open `index.html` through the hub.
