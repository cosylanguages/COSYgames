# 100 Questions

Pick a deck and answer deep, funny, or philosophical questions. Perfect for speaking practice.

The Interview deck has a **General conversation** mode (A2–B1 warm-up stages) and an **Exam interview** mode (the full A2–C2 sequence). Deep links accept `?deck=interview&mode=general`.

<!-- cosy:manifest:start -->
**At a glance**

| Field | Value |
| --- | --- |
| Category | Speaking & Fluency |
| Skill focus | speaking |
| CEFR levels | A2–C2 |
| Learning languages | English 🇬🇧, Français 🇫🇷, Русский 🇷🇺 |
| Modes | Solo or Group |
| Duration | Varies by round settings; the setup screen shows the available modes. |
| Entry point | [`index.html`](index.html) |

**Data and dependencies**

- **Game data:** `decks/civic.js`, `decks/family.js`, `decks/friends.js`, `decks/interview.js`, `decks/myself.js`, `decks/netflix.js`, `decks/student.js`, `decks/teacher.js`
- **External dependencies:** None listed
- **Discovery topics:** everyday-life, hobbies-entertainment, people-feelings, places-travel, opinions-ideas, society-culture, stories-mystery

**Contract**

This game does not import code or assets from another game. It may use the shared shell, the COSY turquoise brand layer, and shared COSYdictionary loaders.
See [`docs/ARCHITECTURE.md`](../docs/ARCHITECTURE.md) for the isolation contract and the design system.

*Generated from `games/index.json`, `GAMES_INVENTORY.json`, and `data/game-taxonomy.json` by `node scripts/sync-game-manifests.js`.*
<!-- cosy:manifest:end -->

## Development

Run the game from a static server, or open `index.html` through the hub. The shared shell loads `shared/css/tokens.css` and `shared/css/brand.css`; this game owns its own CSS, JavaScript, and data.

Daily handoff: `?deck=interview&lang=en&card=en:speaking:c1` opens the exact daily interview card, with its follow-up questions, instead of the deck chooser.
