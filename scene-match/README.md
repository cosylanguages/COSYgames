# Photo & Chart Description & Scene Match 🖼️

Photo description is the default mode: a real photograph appears with a general or exam speaking task at A1–C2, a timer and follow-up questions. Chart description uses original SVG data charts for IELTS Academic Task 1-style practice. Scene Match remains available as a third mode: an interactive visual vocabulary engine for 2D rooms, market stalls and navigation hubs.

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

- **Shared data:** `data/scenes/*.js`
- **External dependencies:** None listed
- **Discovery topics:** everyday-life, places-travel, learning-knowledge, work-future, nature-world, real-life-communication

**Contract**

This game does not import code or assets from another game. It may use the shared shell, the COSY turquoise brand layer, and shared COSYdictionary loaders.
See [`docs/ARCHITECTURE.md`](../docs/ARCHITECTURE.md) for the isolation contract and the design system.

*Generated from `games/index.json`, `GAMES_INVENTORY.json`, and `data/game-taxonomy.json` by `node scripts/sync-game-manifests.js`.*
<!-- cosy:manifest:end -->

---

## Modes

- **Photo description**: `?mode=photo&level=A2&track=exam` shows one of the photographs in `images/scenes/`, a general or exam task, follow-up questions and a one-minute timer. Open-licensed photos are credited under the image and in `images/scenes/CREDITS.md`.
- **Chart description**: `?mode=chart&level=B2&track=exam` shows an original SVG chart from `images/charts/` with a general or exam task, level-specific follow-up questions and the same timer.
- **Scene match**: `?mode=match&level=A1` keeps the original hotspot game over `data/scenes/*.js`.

## 🛠️ Internal Developer Tools

### Hotspot Editor Tool (`tools/hotspot-editor.html`)

An internal build-time web tool for content creators and developers to visually create or edit Scene Match dataset files (`data/scenes/*.js`).

#### Accessing the Editor:
- **Location**: [`tools/hotspot-editor.html`](tools/hotspot-editor.html)
- **Usage**: Open `scene_match/tools/hotspot-editor.html` directly in a browser (or via local web server at `http://localhost:8080/scene_match/tools/hotspot-editor.html`).

#### Features:
1. **Image Loading**: Upload a local background image (`.png`, `.jpg`, `.webp`) or supply a path/URL to an image artifact.
2. **Interactive Bounding Box Drawing**: Click and drag on the image canvas to draw rectangular hotspot bounds.
3. **Hotspot Inspector**: Assign `id`, coordinates (`x`, `y`, `width`, `height`, `labelX`, `labelY`), and multilingual translations (`en`, `fr`, `it`, `ru`, `el`, `es`, `de`).
4. **Live Code Generator**: Generates formatted JavaScript conforming to `window.COSY_SCENE_DATA['scene_id']` schema. Copy code directly with the "📋 Copy JS" button and save into `data/scenes/<scene_id>.js`.

*Note: This editor is an internal developer tool and is not linked from player-facing navigation.*

---

## 📐 Scene Data Schema (`data/scenes/`)

### Depth-Layer & Parallax Scene Rendering Pattern

Scenes support spatial diorama depth rendering by wrapping SVG background groups into 2-3 depth layers:

```html
<g class="sm-layer sm-layer-bg">
  <!-- Layer 1: Sky, Walls, Floors, Far Windows -->
</g>
<g class="sm-layer sm-layer-mid">
  <!-- Layer 2: Wall Decor, Shelves, Large Background Furniture -->
</g>
<g class="sm-layer sm-layer-fg">
  <!-- Layer 3: Foreground Furniture, Tables, Seating, Appliances -->
</g>
```

- **Desktop Interaction**: Mouse movements over `.sm-stage` dynamically apply smooth CSS `transform: translate(x, y)` offsets to `.sm-layer-bg`, `.sm-layer-mid`, and `.sm-layer-fg` at varying speeds (-8px, +10px, +20px).
- **Mobile/Phone Context**: On touch devices or under `data-context="phone"`, keyframe animations (`@keyframes sm-auto-drift-bg/mid/fg`) apply continuous subtle floating motion across layers.

Scenes are IIFE JavaScript files attached to `window.COSY_SCENE_DATA`:

```javascript
(function() {
    'use strict';

    window.COSY_SCENE_DATA = window.COSY_SCENE_DATA || {};
    window.COSY_SCENE_DATA['example_scene'] = {
        id: 'example_scene',
        type: 'room', // or 'hub'
        level: 'A1',
        imageUrl: 'images/scenes/example_scene.png',
        title: {
            en: "Example Scene Title",
            fr: "Titre d'exemple"
        },
        viewBox: "0 0 800 500",
        doors: [
            {
                targetSceneId: "target_scene",
                x: 15, y: 140, width: 35, height: 230, labelX: 32, labelY: 125,
                labels: { en: "🚪 Target Scene →" }
            }
        ],
        svgBackground: `<!-- Vector SVG artwork / fallback elements -->`,
        hotspots: [
            {
                id: "object_id",
                x: 100, y: 150, width: 120, height: 80, labelX: 160, labelY: 140,
                words: { en: "English Word", fr: "Mot en français" }
            }
        ]
    };
})();
```

Daily handoff: `?mode=photo&lang=en&card=en:speaking:c2` auto-starts Photo description with the exact daily prompt and follow-ups; `prompt=` is a fallback when the card cannot be fetched.
