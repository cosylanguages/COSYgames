/**
 * games/scene-match/game.js
 * Reusable engine logic for Scene Match activity across multiple rooms/scenes & CEFR levels.
 */
(function() {
    'use strict';

    const GAME_ID = 'scenematch';

    function renderSetup() {
        const body = document.getElementById('go-body');
        body.classList.remove('sm-photo-body');
        const lang = (window.COSY_I18N && window.COSY_I18N.currentLang) || 'en';

        const titleText = window.t('scene_match_title') || 'Photo Description 🖼️';

        document.getElementById('go-title').textContent = titleText;

        const LANG_OPTS = [
            { code: 'en', label: 'English 🇬🇧' },
            { code: 'fr', label: 'Français 🇫🇷' },
            { code: 'it', label: 'Italiano 🇮🇹' },
            { code: 'ru', label: 'Русский 🇷🇺' },
            { code: 'el', label: 'Ελληνικά 🇬🇷' }
        ];

        const LEVEL_OPTS = [
            { code: 'ALL', label: 'All Levels (Full Cozy Town Map) 🌍' },
            { code: 'A1', label: 'Level A1 · Starter Scenes 🏠' },
            { code: 'A2', label: 'Level A2 · Elementary Scenes 🏙️' },
            { code: 'B1', label: 'Level B1 · Intermediate Task Scenes ✈️' },
            { code: 'B2-C2', label: 'Level B2-C2 · Advanced Systems & Concepts 🧠' }
        ];

        body.innerHTML = `
            <div class="setup-screen">
              <h2>${titleText}</h2>
              <p>Choose Photo description for a real photo task, or Scene match for interactive illustrated rooms.</p>
              <div class="setup-field"><label for="sm-s-lang" data-i18n="ui_practice_language">Practice language</label>
                <select class="styled-sel" id="sm-s-lang">
                    ${LANG_OPTS.map(l => `<option value="${l.code}" ${l.code === lang ? 'selected' : ''}>${l.label}</option>`).join('')}
                </select>
              </div>
              <div class="setup-field"><label for="sm-s-mode">Game mode</label>
                <select class="styled-sel" id="sm-s-mode">
                    <option value="photo" selected>📷 Photo description</option>
                    <option value="match">🖼️ Scene match</option>
                </select>
              </div>
              <div class="setup-field"><label for="sm-s-level">CEFR Target Level</label>
                <select class="styled-sel" id="sm-s-level">
                    ${LEVEL_OPTS.map(lvl => `<option value="${lvl.code}">${lvl.label}</option>`).join('')}
                </select>
              </div>
              <button class="btn-start-game" type="button" onclick="COSY_GAME.start()">▶ <span data-i18n="ui_start_game">Start game</span></button>
            </div>`;
    }

    function shuffle(arr) {
        return [...arr].sort(() => Math.random() - 0.5);
    }

    const PHOTO_CARDS = [
        {
            src: '../images/scenes/Cafe.jpg',
            title: 'A café in the city',
            alt: 'A warm café with a wooden counter, a barista, tables, chairs, a coffee machine, cakes and large windows onto a city street.'
        },
        {
            src: '../images/scenes/City Street (outdoor hub).jpg',
            title: 'A city street',
            alt: 'A Paris-style street with a bakery, a pharmacy sign, a bus, a red car, a bicycle, trees, a bench and people walking.'
        },
        {
            src: '../images/scenes/Living Room (Home Hub).jpg',
            title: 'A living room',
            alt: 'A living room with a blue sofa, yellow cushions, a wooden coffee table, a rug, a bookshelf, a plant, a television and doors to a kitchen and bedroom.'
        },
        {
            src: '../images/scenes/Park & Nature.jpg',
            title: 'A park in the evening',
            alt: 'A green park with a pond, ducks, a small bridge, a fountain, a bicycle, flower beds, a bench and a large tree in golden evening light.'
        },
        {
            src: '../images/scenes/market-sub-scene-fruit-vegetable-stall.jpg',
            title: 'A market stall',
            alt: 'A wooden market stall filled with boxes of apples, bananas, oranges, tomatoes, carrots and potatoes, with an old metal scale.'
        }
    ];

    function photoPrompt(level, mode) {
        if (mode === 'general') {
            return 'Describe the photo for 60 seconds. Say what you can see, where it is and what is happening.';
        }
        const prompts = {
            A1: 'Look at the photo. Name five things you can see, then say where they are.',
            A2: 'Describe the photo in five sentences. Say what you see, where it is and what the people are doing.',
            B1: 'Describe the photo for one minute. Compare two parts of the scene and say what might happen next.',
            B2: 'Describe the photo and explain what it suggests about the place and the people. Give reasons for your ideas.',
            C1: 'Describe the photo in detail, then analyse the mood, the composition and the story it suggests.',
            C2: 'Describe the photo and discuss what it reveals about the society, values or moment it captures. Use precise language.'
        };
        return prompts[level] || prompts.A2;
    }

    function photoFollowUps(level) {
        if (level === 'A1' || level === 'A2') {
            return ['What is in the foreground?', 'What is in the background?', 'What would you do in this place?'];
        }
        return [
            'Which detail catches your eye first, and why?',
            'What might have happened just before this moment?',
            'How would the scene feel different at night or in the rain?'
        ];
    }

    window.COSY_GAME = {
        activeSceneId: 'apartment',
        activeLevel: 'ALL',
        activeMode: 'photo',
        photoTrack: 'general',
        photoIndex: 0,
        photoTimer: null,
        selectedWordId: null,
        sceneMatches: {},

        async start(sceneId, level) {
            const langSelect = document.getElementById('sm-s-lang');
            if (langSelect && langSelect.value) {
                this.activeLang = langSelect.value;
                if (window.setLanguage) {
                    await window.setLanguage(langSelect.value);
                }
            } else {
                this.activeLang = (window.COSY_I18N && window.COSY_I18N.currentLang) || 'en';
            }

            const levelSelect = document.getElementById('sm-s-level');
            const modeSelect = document.getElementById('sm-s-mode');
            const urlParams = new URLSearchParams(window.location.search);
            const urlLevel = (urlParams.get('level') || '').toUpperCase();
            const urlScene = urlParams.get('scene');
            const urlMode = urlParams.get('mode');
            this.activeMode = urlMode === 'match' || urlMode === 'photo' ? urlMode : (modeSelect && modeSelect.value) || 'photo';
            this.photoTrack = urlParams.get('track') === 'exam' ? 'exam' : 'general';
            this.activeLevel = level || urlLevel || (levelSelect && levelSelect.value) || 'ALL';

            if (this.activeMode === 'photo') {
                if (!['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(this.activeLevel)) this.activeLevel = 'A2';
                COSYGame.init(GAME_ID, this.activeLang, this.activeLevel);
                this.renderPhotoGame();
                return;
            }

            const allSceneKeys = Object.keys(window.COSY_SCENE_DATA);
            this.sceneMatches = {};
            allSceneKeys.forEach(key => {
                this.sceneMatches[key] = new Set();
            });

            // Set initial default scene based on level or URL handoff topic
            const handoff = window.COSYLoader && window.COSYLoader.getHandoffParams ? window.COSYLoader.getHandoffParams() : {};
            if (sceneId && window.COSY_SCENE_DATA[sceneId]) {
                this.activeSceneId = sceneId;
            } else if (urlScene && window.COSY_SCENE_DATA[urlScene]) {
                this.activeSceneId = urlScene;
            } else if (handoff.topic && window.COSY_SCENE_DATA[handoff.topic]) {
                this.activeSceneId = handoff.topic;
            } else if (this.activeLevel === 'A2') {
                this.activeSceneId = 'city';
            } else if (this.activeLevel === 'B1' || this.activeLevel === 'B2-C2') {
                this.activeSceneId = 'hospital';
            } else {
                this.activeSceneId = 'apartment';
            }

            this.selectedWordId = null;

            COSYGame.init(GAME_ID, this.activeLang, this.activeLevel);
            this.renderGame();
        },

        getFilteredSceneKeys() {
            const allSceneKeys = Object.keys(window.COSY_SCENE_DATA);
            if (this.activeLevel === 'ALL') {
                return allSceneKeys;
            }

            let filtered = allSceneKeys.filter(key => {
                const s = window.COSY_SCENE_DATA[key];
                if (this.activeLevel === 'B2-C2') {
                    return s.level === 'B1' || s.level === 'B2' || s.level === 'C1' || s.level === 'C2';
                }
                return s.level === this.activeLevel;
            });

            // Ensure activeSceneId is always included if navigated via door
            if (!filtered.includes(this.activeSceneId)) {
                filtered.push(this.activeSceneId);
            }

            return filtered;
        },

        setMode(mode) {
            this.activeMode = mode;
            if (mode === 'photo') {
                if (!['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(this.activeLevel)) this.activeLevel = 'A2';
                this.renderPhotoGame();
            } else {
                this.renderGame();
            }
        },

        setPhotoLevel(level) {
            this.activeLevel = level;
            this.renderPhotoGame();
        },

        setPhotoTrack(track) {
            this.photoTrack = track === 'exam' ? 'exam' : 'general';
            this.renderPhotoGame();
        },

        photoNext() {
            this.photoIndex = (this.photoIndex + 1) % PHOTO_CARDS.length;
            this.renderPhotoGame();
        },

        photoTimerToggle() {
            const button = document.getElementById('sm-photo-timer');
            if (this.photoTimer) {
                clearInterval(this.photoTimer);
                this.photoTimer = null;
                if (button) button.textContent = 'Start 1-minute timer';
                return;
            }
            let remaining = 60;
            if (button) button.textContent = '60s';
            this.photoTimer = setInterval(() => {
                remaining -= 1;
                if (button) button.textContent = remaining > 0 ? `${remaining}s` : 'Time!';
                if (remaining <= 0) {
                    clearInterval(this.photoTimer);
                    this.photoTimer = null;
                }
            }, 1000);
        },

        photoListen() {
            const card = PHOTO_CARDS[this.photoIndex % PHOTO_CARDS.length];
            if (!card || !window.speechSynthesis) return;
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(photoPrompt(this.activeLevel, this.activeMode));
            utterance.lang = { en: 'en-GB', fr: 'fr-FR', it: 'it-IT', ru: 'ru-RU', el: 'el-GR' }[this.activeLang] || 'en-GB';
            window.speechSynthesis.speak(utterance);
        },

        renderPhotoGame() {
            const body = document.getElementById('go-body');
            body.classList.add('sm-photo-body');
            const card = PHOTO_CARDS[this.photoIndex % PHOTO_CARDS.length];
            const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
            const followUps = photoFollowUps(this.activeLevel);
            body.innerHTML = `
              <div class="sm-photo-shell">
                <div class="sm-mode-tabs" role="group" aria-label="Game mode">
                  <button type="button" class="sm-mode-btn active" aria-pressed="true" onclick="COSY_GAME.setMode('photo')">📷 Photo description</button>
                  <button type="button" class="sm-mode-btn" aria-pressed="false" onclick="COSY_GAME.setMode('match')">🖼️ Scene match</button>
                </div>
                <div class="sm-photo-tracks" role="group" aria-label="Photo task type">
                  <button type="button" class="${this.photoTrack === 'general' ? 'active' : ''}" aria-pressed="${this.photoTrack === 'general'}" onclick="COSY_GAME.setPhotoTrack('general')">General practice</button>
                  <button type="button" class="${this.photoTrack === 'exam' ? 'active' : ''}" aria-pressed="${this.photoTrack === 'exam'}" onclick="COSY_GAME.setPhotoTrack('exam')">Exam task</button>
                </div>
                <div class="sm-photo-card">
                  <figure class="sm-photo-figure">
                    <img class="sm-photo" src="${card.src}" alt="${card.alt}">
                    <figcaption>${card.title}</figcaption>
                  </figure>
                  <div class="sm-photo-panel">
                    <div class="sm-photo-levels" role="group" aria-label="CEFR level">
                      ${levels.map(level => `<button type="button" class="${level === this.activeLevel ? 'active' : ''}" aria-pressed="${level === this.activeLevel}" onclick="COSY_GAME.setPhotoLevel('${level}')">${level}</button>`).join('')}
                    </div>
                    <p class="sm-photo-mode-label">${this.photoTrack === 'exam' ? 'Exam task' : 'General practice'} · ${this.activeLevel}</p>
                    <p class="sm-photo-prompt">${photoPrompt(this.activeLevel, this.photoTrack)}</p>
                    <div class="sm-photo-followups">
                      <strong>Follow-up questions</strong>
                      <ul>${followUps.map(q => `<li>${q}</li>`).join('')}</ul>
                    </div>
                    <div class="sm-photo-actions">
                      <button type="button" class="sm-photo-btn primary" onclick="COSY_GAME.photoNext()">New photo →</button>
                      <button type="button" class="sm-photo-btn" id="sm-photo-timer" onclick="COSY_GAME.photoTimerToggle()">Start 1-minute timer</button>
                      <button type="button" class="sm-photo-btn" onclick="COSY_GAME.photoListen()">🔊 Listen</button>
                    </div>
                  </div>
                </div>
              </div>`;
        },

        switchScene(sceneId) {
            if (!window.COSY_SCENE_DATA[sceneId]) return;
            this.activeSceneId = sceneId;
            this.selectedWordId = null;
            this.renderGame();
        },

        renderGame() {
            const body = document.getElementById('go-body');
            body.classList.remove('sm-photo-body');
            const data = window.COSY_SCENE_DATA[this.activeSceneId];
            const lang = this.activeLang;

            if (!data) {
                body.innerHTML = '<div class="game-card">Scene data not found! <button onclick="COSY_GAME.reset()">Back</button></div>';
                return;
            }

            const isHub = data.type === 'hub';
            const hotspots = data.hotspots || [];
            const currentMatched = this.sceneMatches[this.activeSceneId] || new Set();

            // Word bank words (shuffled)
            const wordsList = shuffle(hotspots.map(hs => ({
                id: hs.id,
                word: hs.words[lang] || hs.words['en'] || hs.id
            })));

            const instructionText = isHub
                ? (window.t('scene_match_hub_instruction') || '🧭 Hub Navigation Map: Click any region or doorway on the map to explore rooms or stalls!')
                : (window.t('scene_match_instruction') || 'Select a word from the bank, then click or press Enter on the matching object in the room!');
            const selectWordText = window.t('scene_match_select_word') || 'Select a word:';
            const progressLabel = window.t('scene_match_progress') || 'Matched';

            const activeSceneKeys = this.getFilteredSceneKeys();

            body.innerHTML = `
              <div class="sm-container">
                <div class="sm-header-card">
                  <!-- Room Switcher Tabs -->
                  <div class="sm-room-tabs">
                    ${activeSceneKeys.map(key => {
                        const sData = window.COSY_SCENE_DATA[key];
                        const sTitle = (sData.title && sData.title[lang]) || (sData.title && sData.title['en']) || key;
                        const sIsHub = sData.type === 'hub';
                        const sMatched = (this.sceneMatches[key] || new Set()).size;
                        const sTotal = sData.hotspots.length;
                        const sLvl = sIsHub ? 'HUB' : (sData.level || 'A1');
                        const sMetaStr = sIsHub ? `${sData.doors ? sData.doors.length : 0} portals` : `${sMatched}/${sTotal}`;
                        return `
                          <button class="sm-tab-btn ${key === this.activeSceneId ? 'active' : ''}"
                                  type="button"
                                  aria-label="View scene ${sTitle}"
                                  onclick="COSY_GAME.switchScene('${key}')">
                             <span class="sm-tab-lvl ${sIsHub ? 'hub' : ''}">[${sLvl}]</span> ${sTitle} (${sMetaStr})
                          </button>`;
                    }).join('')}
                  </div>

                  <div class="sm-instruction">${instructionText}</div>
                  <div class="sm-progress-bar-wrap">
                    <div class="sm-progress-track">
                      <div class="sm-progress-fill" id="sm-p-fill" style="width: ${isHub ? '100%' : '0%'}"></div>
                    </div>
                    <div class="sm-progress-text" id="sm-p-text">${isHub ? 'Navigation Hub Map 🧭' : `${progressLabel}: 0 / ${hotspots.length}`}</div>
                  </div>
                </div>

                <div class="sm-stage">
                  <svg class="sm-svg-scene" viewBox="${data.viewBox}" xmlns="http://www.w3.org/2000/svg">
                    ${data.imageUrl ? `<image href="${data.imageUrl}" x="0" y="0" width="100%" height="100%" preserveAspectRatio="xMidYMid slice"/>` : ''}
                    ${data.svgBackground || ''}
                    <g id="sm-cultural-overlay">${this.renderCulturalOverlay()}</g>

                    <!-- Hotspots overlay & labels container -->
                    <g id="sm-doors-group"></g>
                    <g id="sm-hotspots-group"></g>
                    <g id="sm-labels-group"></g>
                  </svg>
                </div>

                ${isHub ? `
                <div class="sm-word-bank-card sm-hub-card">
                  <div class="sm-bank-title">🧭 Hub Map Navigation</div>
                  <div class="sm-hub-hint">Select any of the ${data.doors ? data.doors.length : 0} interactive destinations above on the map or use the tabs to enter a scene.</div>
                </div>` : `
                <div class="sm-word-bank-card">
                  <div class="sm-bank-title">${selectWordText}</div>
                  <div class="sm-words-grid" id="sm-words-grid">
                    ${wordsList.map(w => {
                        const matched = currentMatched.has(w.id);
                        return `
                          <button class="sm-word-btn"
                                  id="word-btn-${w.id}"
                                  type="button"
                                  ${matched ? 'disabled' : ''}
                                  onclick="COSY_GAME.selectWord('${w.id}')">
                            ${w.word}
                          </button>`;
                    }).join('')}
                  </div>
                </div>`}
              </div>`;

            this.renderDoors();
            this.renderHotspots();
            this.renderExistingPinnedLabels();
            this.updateProgress();
            this.bindParallaxEvents();
        },

        bindParallaxEvents() {
            const stage = document.querySelector('.sm-stage');
            if (!stage) return;

            stage.removeEventListener('mousemove', this.handleParallaxMove);
            stage.removeEventListener('mouseleave', this.handleParallaxReset);

            stage.addEventListener('mousemove', this.handleParallaxMove);
            stage.addEventListener('mouseleave', this.handleParallaxReset);
        },

        handleParallaxMove(e) {
            const stage = e.currentTarget;
            const rect = stage.getBoundingClientRect();
            const relX = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 to 0.5
            const relY = (e.clientY - rect.top) / rect.height - 0.5;

            const bgLayer = stage.querySelector('.sm-layer-bg');
            const midLayer = stage.querySelector('.sm-layer-mid');
            const fgLayer = stage.querySelector('.sm-layer-fg');

            if (bgLayer) bgLayer.style.transform = `translate(${relX * -8}px, ${relY * -4}px)`;
            if (midLayer) midLayer.style.transform = `translate(${relX * 10}px, ${relY * 5}px)`;
            if (fgLayer) fgLayer.style.transform = `translate(${relX * 20}px, ${relY * 10}px)`;
        },

        handleParallaxReset(e) {
            const stage = e.currentTarget;
            const bgLayer = stage.querySelector('.sm-layer-bg');
            const midLayer = stage.querySelector('.sm-layer-mid');
            const fgLayer = stage.querySelector('.sm-layer-fg');

            if (bgLayer) bgLayer.style.transform = 'translate(0px, 0px)';
            if (midLayer) midLayer.style.transform = 'translate(0px, 0px)';
            if (fgLayer) fgLayer.style.transform = 'translate(0px, 0px)';
        },

        renderCulturalOverlay() {
            const lang = this.activeLang;
            if (lang === 'fr') {
                return `<g id="cult-fr" opacity="0.85">
                    <path d="M720 100 L780 100 L750 20 Z" fill="#475569" opacity="0.3"/>
                    <text x="740" y="140" fill="#3b82f6" font-size="10" font-family="sans-serif">🗼 Paris</text>
                </g>`;
            } else if (lang === 'it') {
                return `<g id="cult-it" opacity="0.85">
                    <path d="M710 120 Q740 90 770 120 Z" fill="#92400e" opacity="0.3"/>
                    <text x="730" y="140" fill="#10b981" font-size="10" font-family="sans-serif">🏛️ Roma</text>
                </g>`;
            } else if (lang === 'ru') {
                return `<g id="cult-ru" opacity="0.85">
                    <path d="M720 110 Q740 70 760 110 Z" fill="#b91c1c" opacity="0.3"/>
                    <text x="725" y="140" fill="#ef4444" font-size="10" font-family="sans-serif">🕌 Москва</text>
                </g>`;
            } else if (lang === 'el') {
                return `<g id="cult-el" opacity="0.85">
                    <rect x="720" y="100" width="50" height="30" fill="#0284c7" opacity="0.3"/>
                    <text x="725" y="140" fill="#0369a1" font-size="10" font-family="sans-serif">🏛️ Αθήνα</text>
                </g>`;
            } else if (lang === 'es') {
                return `<g id="cult-es" opacity="0.85">
                    <path d="M720 120 C720 90, 760 90, 760 120 Z" fill="#ea580c" opacity="0.3"/>
                    <text x="725" y="140" fill="#c2410c" font-size="10" font-family="sans-serif">🐻 Madrid</text>
                </g>`;
            } else if (lang === 'de') {
                return `<g id="cult-de" opacity="0.85">
                    <rect x="715" y="100" width="60" height="25" fill="#f59e0b" opacity="0.3"/>
                    <text x="720" y="140" fill="#d97706" font-size="10" font-family="sans-serif">🏛️ Berlin</text>
                </g>`;
            } else if (lang === 'hy') {
                return `<g id="cult-hy" opacity="0.85">
                    <path d="M710 130 L740 90 L770 130 Z" fill="#0284c7" opacity="0.3"/>
                    <text x="720" y="140" fill="#0369a1" font-size="10" font-family="sans-serif">🏔️ Երևան</text>
                </g>`;
            } else if (lang === 'ka') {
                return `<g id="cult-ka" opacity="0.85">
                    <rect x="720" y="105" width="50" height="20" fill="#16a34a" opacity="0.3"/>
                    <text x="720" y="140" fill="#15803d" font-size="10" font-family="sans-serif">🏰 თბილისი</text>
                </g>`;
            }
            return `<g id="cult-en" opacity="0.85">
                <text x="725" y="140" fill="#64748b" font-size="10" font-family="sans-serif">🇬🇧 London</text>
            </g>`;
        },

        renderDoors() {
            const doorsGroup = document.getElementById('sm-doors-group');
            const data = window.COSY_SCENE_DATA[this.activeSceneId];
            if (!doorsGroup || !data || !data.doors) return;

            const lang = this.activeLang;

            doorsGroup.innerHTML = data.doors.map(door => {
                const labelText = door.labels[lang] || door.labels['en'] || 'Door';
                const approxWidth = labelText.length * 7 + 16;
                const targetTitle = (window.COSY_SCENE_DATA[door.targetSceneId] && window.COSY_SCENE_DATA[door.targetSceneId].title && window.COSY_SCENE_DATA[door.targetSceneId].title[lang]) || door.targetSceneId;
                let bgX = door.labelX - approxWidth / 2;
                let textX = door.labelX;
                if (bgX < 4) { bgX = 4; textX = bgX + approxWidth / 2; }
                if (bgX + approxWidth > 796) { bgX = 796 - approxWidth; textX = bgX + approxWidth / 2; }
                return `
                  <g class="sm-door-hotspot"
                     tabindex="0"
                     role="button"
                     aria-label="Walkway to ${targetTitle}"
                     onclick="COSY_GAME.switchScene('${door.targetSceneId}')"
                     onkeydown="COSY_GAME.handleDoorKey(event, '${door.targetSceneId}')">
                    <rect x="${door.x}" y="${door.y}" width="${door.width}" height="${door.height}" rx="4" />
                    <g>
                      <rect class="sm-door-bg" x="${bgX}" y="${door.labelY - 12}" width="${approxWidth}" height="20" />
                      <text class="sm-door-label" x="${textX}" y="${door.labelY + 2}" text-anchor="middle">${labelText}</text>
                    </g>
                  </g>`;
            }).join('');
        },

        handleDoorKey(e, targetSceneId) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.switchScene(targetSceneId);
            }
        },

        renderHotspots() {
            const hsGroup = document.getElementById('sm-hotspots-group');
            if (!hsGroup) return;

            const data = window.COSY_SCENE_DATA[this.activeSceneId];
            if (!data.hotspots || data.type === 'hub') {
                hsGroup.innerHTML = '';
                return;
            }
            const currentMatched = this.sceneMatches[this.activeSceneId] || new Set();
            const lang = this.activeLang;

            hsGroup.innerHTML = data.hotspots.map(hs => {
                const isMatched = currentMatched.has(hs.id);
                const ariaName = hs.words[lang] || hs.words['en'] || hs.id;
                return `
                  <g class="sm-hotspot ${isMatched ? 'matched' : ''}"
                     id="hs-${hs.id}"
                     tabindex="${isMatched ? '-1' : '0'}"
                     role="button"
                     aria-label="${ariaName} hotspot"
                     onclick="COSY_GAME.handleHotspotClick('${hs.id}')"
                     onkeydown="COSY_GAME.handleHotspotKey(event, '${hs.id}')">
                    <rect class="hs-hit" x="${hs.x}" y="${hs.y}" width="${hs.width}" height="${hs.height}" rx="8" />
                  </g>`;
            }).join('');
        },

        renderExistingPinnedLabels() {
            const currentMatched = this.sceneMatches[this.activeSceneId] || new Set();
            currentMatched.forEach(hsId => {
                this.pinLabel(hsId);
            });
        },

        selectWord(id) {
            const currentMatched = this.sceneMatches[this.activeSceneId] || new Set();
            if (currentMatched.has(id)) return;

            this.selectedWordId = id;
            document.querySelectorAll('.sm-word-btn').forEach(btn => {
                btn.classList.remove('selected');
            });

            const activeBtn = document.getElementById(`word-btn-${id}`);
            if (activeBtn) {
                activeBtn.classList.add('selected');
            }
        },

        handleHotspotKey(e, hsId) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.handleHotspotClick(hsId);
            }
        },

        handleHotspotClick(hsId) {
            const currentMatched = this.sceneMatches[this.activeSceneId] || new Set();
            if (currentMatched.has(hsId)) return;

            if (!this.selectedWordId) {
                this.shakeHotspot(hsId);
                return;
            }

            if (this.selectedWordId === hsId) {
                // Correct Match
                currentMatched.add(hsId);
                COSYGame.addScore(10);

                // Disable word button
                const btn = document.getElementById(`word-btn-${hsId}`);
                if (btn) {
                    btn.classList.remove('selected');
                    btn.disabled = true;
                }

                // Pin label on scene
                this.pinLabel(hsId);

                // Re-render hotspots
                this.renderHotspots();

                this.selectedWordId = null;
                this.updateProgress();

                // Projector context: Show "Found by [player]!" toast notification via TurnBanner
                const currentMode = (window.ViewContext && typeof window.ViewContext.getMode === 'function')
                    ? window.ViewContext.getMode()
                    : (document.documentElement.dataset.context || 'projector');

                if (currentMode === 'projector' && window.TurnBanner) {
                    const hsData = window.COSY_SCENE_DATA[this.activeSceneId].hotspots.find(h => h.id === hsId);
                    const matchedWord = hsData ? (hsData.words[this.activeLang] || hsData.words['en'] || hsId) : hsId;

                    const toastContainer = document.createElement('div');
                    toastContainer.style.position = 'fixed';
                    toastContainer.style.top = '20px';
                    toastContainer.style.left = '50%';
                    toastContainer.style.transform = 'translateX(-50%)';
                    toastContainer.style.zIndex = '9999';
                    toastContainer.style.width = '90%';
                    toastContainer.style.maxWidth = '600px';
                    toastContainer.style.boxShadow = '0 10px 30px rgba(0,0,0,0.3)';

                    new window.TurnBanner(toastContainer, {
                        currentTurn: `🎯 Found ${matchedWord}!`,
                        label: 'PROJECTOR ANNOUNCEMENT',
                        nextTurn: 'Great Match!'
                    });

                    document.body.appendChild(toastContainer);
                    setTimeout(() => {
                        if (toastContainer.parentNode) toastContainer.parentNode.removeChild(toastContainer);
                    }, 3000);
                }

                // Check Completion across active scenes
                this.checkOverallCompletion();
            } else {
                // Wrong Match
                this.shakeHotspot(hsId);
            }
        },

        shakeHotspot(hsId) {
            const hsEl = document.getElementById(`hs-${hsId}`);
            if (hsEl) {
                hsEl.classList.add('shake');
                setTimeout(() => hsEl.classList.remove('shake'), 450);
            }
        },

        pinLabel(hsId, isNewMatch = false) {
            const labelsGroup = document.getElementById('sm-labels-group');
            const data = window.COSY_SCENE_DATA[this.activeSceneId];
            const hs = data && data.hotspots.find(h => h.id === hsId);
            if (!labelsGroup || !hs) return;

            if (document.getElementById(`pinned-label-${hsId}`)) return;

            const textStr = hs.words[this.activeLang] || hs.words['en'] || hs.id;
            const approxWidth = textStr.length * 8.5 + 24;

            const labelG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            labelG.setAttribute('id', `pinned-label-${hsId}`);

            // Radiating Ring Pulse
            const ring = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            ring.setAttribute('class', 'sm-pulse-ring');
            ring.setAttribute('cx', hs.x + hs.width / 2);
            ring.setAttribute('cy', hs.y + hs.height / 2);

            // Pin Marker with shared .motion-pin-drop utility class
            const pinG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            pinG.setAttribute('class', isNewMatch ? 'motion-pin-drop' : '');
            pinG.setAttribute('transform', `translate(${hs.x + hs.width / 2 - 12}, ${hs.y + hs.height / 2 - 28})`);

            const pinPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            pinPath.setAttribute('d', 'M12 0 C5.37 0 0 5.37 0 12 C0 21 12 32 12 32 C12 32 24 21 24 12 C24 5.37 18.63 0 12 0 Z');
            pinPath.setAttribute('fill', 'var(--game-accent, #0F9B8E)');
            pinPath.setAttribute('stroke', '#ffffff');
            pinPath.setAttribute('stroke-width', '2');

            const pinDot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            pinDot.setAttribute('cx', '12');
            pinDot.setAttribute('cy', '10');
            pinDot.setAttribute('r', '4');
            pinDot.setAttribute('fill', '#ffffff');

            pinG.appendChild(pinPath);
            pinG.appendChild(pinDot);

            // Label Rect & Text
            const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
            rect.setAttribute('class', 'sm-pinned-bg');
            rect.setAttribute('x', hs.labelX - approxWidth / 2);
            rect.setAttribute('y', hs.labelY - 14);
            rect.setAttribute('width', approxWidth);
            rect.setAttribute('height', 26);

            const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.setAttribute('class', 'sm-pinned-label');
            text.setAttribute('x', hs.labelX);
            text.setAttribute('y', hs.labelY + 4);
            text.setAttribute('text-anchor', 'middle');
            text.textContent = textStr;

            labelG.appendChild(ring);
            labelG.appendChild(pinG);
            labelG.appendChild(rect);
            labelG.appendChild(text);
            labelsGroup.appendChild(labelG);
        },

        updateProgress() {
            const data = window.COSY_SCENE_DATA[this.activeSceneId];
            if (!data) return;

            const isHub = data.type === 'hub';
            const hotspots = data.hotspots || [];
            const currentMatched = this.sceneMatches[this.activeSceneId] || new Set();
            const total = hotspots.length;
            const current = currentMatched.size;
            const percent = total > 0 ? Math.round((current / total) * 100) : 100;

            const fill = document.getElementById('sm-p-fill');
            const text = document.getElementById('sm-p-text');
            const progressLabel = window.t('scene_match_progress') || 'Matched';

            if (fill && fill.style) fill.style.width = isHub ? '100%' : `${percent}%`;
            if (text) text.textContent = isHub ? 'Navigation Hub Map 🧭' : `${progressLabel}: ${current} / ${total}`;

            // Update tab badge texts if present
            const activeSceneKeys = this.getFilteredSceneKeys();
            const tabBtns = document.querySelectorAll('.sm-tab-btn');
            tabBtns.forEach((btn, idx) => {
                const sKey = activeSceneKeys[idx];
                if (sKey) {
                    const sData = window.COSY_SCENE_DATA[sKey];
                    const sTitle = (sData.title && sData.title[this.activeLang]) || (sData.title && sData.title['en']) || sKey;
                    const sIsHub = sData.type === 'hub';
                    const sMatched = (this.sceneMatches[sKey] || new Set()).size;
                    const sTotal = sData.hotspots ? sData.hotspots.length : 0;
                    const sLvl = sIsHub ? 'HUB' : (sData.level || 'A1');
                    const sMetaStr = sIsHub ? `${sData.doors ? sData.doors.length : 0} portals` : `${sMatched}/${sTotal}`;
                    btn.innerHTML = `<span class="sm-tab-lvl ${sIsHub ? 'hub' : ''}">[${sLvl}]</span> ${sTitle} (${sMetaStr})`;
                }
            });
        },

        checkOverallCompletion() {
            const activeSceneKeys = this.getFilteredSceneKeys();
            const playableScenes = activeSceneKeys.filter(k => {
                const sData = window.COSY_SCENE_DATA[k];
                return sData && sData.type !== 'hub' && sData.hotspots && sData.hotspots.length > 0;
            });

            const allComplete = playableScenes.length > 0 && playableScenes.every(k => {
                const sData = window.COSY_SCENE_DATA[k];
                const sMatched = this.sceneMatches[k] || new Set();
                return sMatched.size === sData.hotspots.length;
            });

            if (allComplete) {
                setTimeout(() => this.renderEnd(), 600);
            }
        },

        reset: renderSetup,

        renderEnd() {
            const lang = this.activeLang;
            const level = this.activeLevel;
            COSYScores.save(GAME_ID, lang, level, COSYGame.score);
            const best = COSYScores.best(GAME_ID, lang);

            const compTitle = window.t('scene_match_complete_title') || 'Scene Match Complete! 🎉';
            const levelName = level === 'ALL' ? 'Cozy Town' : 'Level ' + level;
            const compMsg = window.t('scene_match_complete_msg').replace('{level}', levelName);
            const playAgainText = window.t('scene_match_play_again') || 'Play Again ↺';

            document.getElementById('go-body').innerHTML = `
                <div class="sm-completion-card">
                    <div class="sm-completion-icon">🏆</div>
                    <div class="sm-completion-title">${compTitle}</div>
                    <div class="sm-completion-msg">${compMsg}</div>
                    ${best ? `<div class="game-sub" style="margin-bottom:1.5rem">Personal best: ${best.score} pts</div>` : ''}
                    <div class="re-actions">
                        <button class="btn-g-primary" type="button" onclick="COSY_GAME.start('${this.activeSceneId}', '${level}')">${playAgainText}</button>
                        <button class="btn-g-secondary" type="button" onclick="COSY_GAME.reset()">Setup</button>
                    </div>
                </div>`;
        }
    };

    document.addEventListener('DOMContentLoaded', renderSetup);
})();
