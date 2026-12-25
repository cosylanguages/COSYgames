# Roleplay

<!-- cosy:manifest:start -->
**At a glance**

| Field | Value |
| --- | --- |
| Category | Speaking & Fluency |
| Skill focus | speaking |
| CEFR levels | A1, A2, B1, B2, C1, C2 |
| Learning languages | English 🇬🇧, Français 🇫🇷, Italiano 🇮🇹, Русский 🇷🇺, Ελληνικά 🇬🇷 |
| Modes | Solo or Group |
| Duration | Varies by round settings; the setup screen shows the available modes. |
| Entry point | [`index.html`](index.html) |

**Data and dependencies**

- None listed in `GAMES_INVENTORY.json`.
- **External dependencies:** `COSYpractice / data/daily/<lang>/speaking.json`
- **Discovery topics:** everyday-life, places-travel, work-future, real-life-communication

**Contract**

This game does not import code or assets from another game. It may use the shared shell, the COSY turquoise brand layer, and shared COSYdictionary loaders.
See [`docs/ARCHITECTURE.md`](../docs/ARCHITECTURE.md) for the isolation contract and the design system.

*Generated from `games/index.json`, `GAMES_INVENTORY.json`, and `data/game-taxonomy.json` by `node scripts/sync-game-manifests.js`.*
<!-- cosy:manifest:end -->

Take a real-life scene, speak your part, then answer the follow-up questions. The cards are the role-play prompts owned by COSYpractice and filtered by CEFR level.

**General** mode uses general `role-play` cards. **Exam** mode uses exam speaking cards and shows two cards: an **Examiner** card with the exam script, hints, follow-up questions and marking criteria, and a **Student** card with the task and timing. The examiner briefs live in `exam-briefs.js` and cover IELTS, Cambridge A2 Key–C2 Proficiency, Trinity ISE, TOEFL iBT, ECPE, DELF/DALF, TCF, CILS, CELI, ТБУ/ТРКИ and Ελληνομάθεια. Deep links accept `?level=A2&mode=exam`.

Daily handoff: `?level=B1&lang=en&card=en:speaking:gx3` opens that exact COSYpractice role-play card. The game falls back to another card at the same level when the player changes level or mode.
