(function () {
    'use strict';

    const API = 'https://cosylanguages.github.io/COSYpractice/data/daily/';
    const LANGS = ['en', 'fr', 'it', 'ru', 'el'];
    const languageLabels = typeof window.cosyLanguageLabels === 'function'
        ? window.cosyLanguageLabels(["en", "fr", "it", "ru", "el"])
        : [];
    if (languageLabels.length) {
        document.querySelectorAll('#rp-lang option').forEach((option) => {
            const label = languageLabels.find((item) => item.code === option.value);
            if (label && label.label) option.textContent = label.label;
        });
    }
    const BRIEFS = window.COSY_ROLEPLAY_EXAM_BRIEFS || {};
    const state = { lang: 'en', level: 'A2', mode: 'general', cards: [], current: null, cardId: null, timer: null, remaining: 0, timerSeconds: 60 };

    const el = (id) => document.getElementById(id);
    const escapeHtml = (value) => String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    function bandOf(level) {
        const value = String(level || '').toUpperCase();
        return /^(A1|A2|B1|B2|C1|C2)$/.test(value) ? value : null;
    }

    function initialParams() {
        const params = new URLSearchParams(window.location.search);
        if (LANGS.includes(params.get('lang'))) state.lang = params.get('lang');
        const requested = (params.get('level') || '').toUpperCase();
        const exact = requested === 'B1-B2' ? 'B1' : requested === 'C1-C2' ? 'C1' : requested;
        if (/^(A1|A2|B1|B2|C1|C2)$/.test(exact)) state.level = exact;
        if (params.get('mode') === 'exam') state.mode = 'exam';
        const requestedCard = params.get('card');
        if (requestedCard && /^[a-z]{2}:speaking:[A-Za-z0-9:_-]+$/.test(requestedCard)) {
            state.cardId = requestedCard;
        }
        el('rp-lang').value = state.lang;
    }

    function syncLevelButtons() {
        document.querySelectorAll('.rp-levels button').forEach((button) => {
            const active = button.dataset.level === state.level;
            button.classList.toggle('active', active);
            button.setAttribute('aria-pressed', String(active));
        });
        document.querySelectorAll('.rp-modes button').forEach((button) => {
            const active = button.dataset.mode === state.mode;
            button.classList.toggle('active', active);
            button.setAttribute('aria-pressed', String(active));
        });
    }

    async function loadCards() {
        const card = el('rp-card');
        card.innerHTML = '<p class="rp-status">Loading a roleplay card…</p>';
        try {
            const response = await fetch(`${API}${state.lang}/speaking.json`, { cache: 'no-store' });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const items = await response.json();
            state.cards = items.filter((item) => {
                if (!item || item.curated === false) return false;
                if (bandOf(item.level) !== bandOf(state.level)) return false;
                if (state.mode === 'exam') return item.track === 'exam';
                return item.track !== 'exam' && item.activity === 'role-play';
            });
            if (state.cardId) {
                const exact = state.cards.find((item) => item && item.id === state.cardId)
                    || items.find((item) => item && item.id === state.cardId);
                if (exact) {
                    state.current = exact;
                    state.cardId = null;
                    state.level = exact.level || state.level;
                    state.mode = exact.track === 'exam' ? 'exam' : 'general';
                    syncLevelButtons();
                    renderCard();
                    return;
                }
            }
            if (!state.cards.length) {
                card.innerHTML = `<p class="rp-status">No ${state.mode === 'exam' ? 'exam' : 'roleplay'} card is available at this level for this language yet. Try another level or mode.</p>`;
                return;
            }
            pickCard();
        } catch (error) {
            card.innerHTML = '<p class="rp-status">The roleplay cards could not load. Check your connection and try again.</p>';
        }
    }

    function pickCard() {
        if (!state.cards.length) return;
        let next = state.cards[Math.floor(Math.random() * state.cards.length)];
        if (state.cards.length > 1 && state.current) {
            while (next.id === state.current.id) {
                next = state.cards[Math.floor(Math.random() * state.cards.length)];
            }
        }
        state.current = next;
        renderCard();
    }

    function findBrief(exam) {
        if (!exam) return null;
        if (BRIEFS[exam]) return BRIEFS[exam];
        const key = Object.keys(BRIEFS).find((name) => exam.startsWith(name) || name.startsWith(exam));
        return key ? BRIEFS[key] : null;
    }

    function findPartBrief(brief, part) {
        if (!brief || !brief.parts || !part) return {};
        if (brief.parts[part]) return brief.parts[part];
        const key = Object.keys(brief.parts).find((name) => part.startsWith(name));
        return key ? brief.parts[key] : {};
    }

    function formatSeconds(seconds) {
        if (!seconds) return '';
        if (seconds < 60) return `${seconds} seconds`;
        const minutes = Math.round(seconds / 60 * 10) / 10;
        return `${minutes} minute${minutes === 1 ? '' : 's'}`;
    }

    function timerLabel(seconds) {
        return `Start ${formatSeconds(seconds)} timer`;
    }

    function metaChips(item, seconds) {
        return `
            <div class="rp-meta">
                <span class="rp-chip">${escapeHtml(state.level)}</span>
                <span class="rp-chip">${state.mode === 'exam' ? 'Exam speaking' : 'Role-play'}</span>
                ${item.exam ? `<span class="rp-chip">${escapeHtml(item.exam)}</span>` : ''}
                ${item.part ? `<span class="rp-chip">${escapeHtml(item.part)}</span>` : ''}
                <span class="rp-chip">Speak ${Math.round(seconds / 60 * 10) / 10} min</span>
            </div>
        `;
    }

    function renderGeneralCard(item, seconds, followUps) {
        el('rp-card').innerHTML = `
            ${metaChips(item, seconds)}
            <p class="rp-prompt">${escapeHtml(item.prompt || '')}</p>
            ${item.task && item.task !== item.prompt ? `<p class="rp-task">${escapeHtml(item.task)}</p>` : ''}
            ${followUps.length ? `
                <div class="rp-followups">
                    <h2>Follow-up questions</h2>
                    <ul>${followUps.map((question) => `<li>${escapeHtml(question)}</li>`).join('')}</ul>
                </div>
            ` : ''}
        `;
    }

    function renderExamCard(item, seconds, followUps) {
        const brief = findBrief(item.exam) || {};
        const part = findPartBrief(brief, item.part);
        const examiner = brief.examiner || 'You are the examiner. Greet the candidate, explain the task, and let them speak.';
        const script = part.script || '';
        const hints = part.hints || brief.hints || [
            'Read the task and the follow-up questions as written.',
            'Give the candidate time to answer; do not correct during the task.',
            'Use the follow-ups to extend the conversation.'
        ];
        const marking = part.marking || brief.marking || ['Task fulfilment', 'Fluency', 'Grammar', 'Vocabulary', 'Pronunciation'];
        const prep = part.prep || brief.prep || '';
        const studentNotes = part.student || brief.student || ['Read the task, organise your answer, and speak for the time shown.'];
        const timing = part.timing || brief.timing || '';
        el('rp-card').innerHTML = `
            ${metaChips(item, seconds)}
            <div class="rp-exam">
                <article class="rp-role rp-examiner">
                    <header class="rp-role-head">
                        <span class="rp-role-badge">Examiner</span>
                        <h2>${escapeHtml(item.exam || 'Examiner')}</h2>
                    </header>
                    <p class="rp-role-lede">${escapeHtml(examiner)}</p>
                    ${script ? `<p class="rp-script">${escapeHtml(script)}</p>` : ''}
                    ${timing ? `<p class="rp-timing">${escapeHtml(timing)}</p>` : ''}
                    <div class="rp-block">
                        <h3>Your script and hints</h3>
                        <ul class="rp-hints">${hints.map((hint) => `<li>${escapeHtml(hint)}</li>`).join('')}</ul>
                    </div>
                    ${followUps.length ? `
                        <div class="rp-block">
                            <h3>Follow-up questions</h3>
                            <ul class="rp-followups-list">${followUps.map((question) => `<li>${escapeHtml(question)}</li>`).join('')}</ul>
                        </div>
                    ` : ''}
                    <div class="rp-block">
                        <h3>What to listen for</h3>
                        <ul class="rp-marking">${marking.map((mark) => `<li>${escapeHtml(mark)}</li>`).join('')}</ul>
                    </div>
                </article>
                <article class="rp-role rp-student">
                    <header class="rp-role-head">
                        <span class="rp-role-badge">Student</span>
                        <h2>Your task</h2>
                    </header>
                    <p class="rp-prompt">${escapeHtml(item.prompt || '')}</p>
                    ${item.task && item.task !== item.prompt ? `<p class="rp-task">${escapeHtml(item.task)}</p>` : ''}
                    <p class="rp-timing">${prep ? `Preparation: ${escapeHtml(prep)} · ` : ''}Speaking: ${escapeHtml(formatSeconds(seconds))}</p>
                    ${studentNotes.length ? `<ul class="rp-student-notes">${studentNotes.map((note) => `<li>${escapeHtml(note)}</li>`).join('')}</ul>` : ''}
                    <p class="rp-note">You are the candidate. The examiner will ask the follow-up questions.</p>
                </article>
            </div>
        `;
    }

    function renderCard() {
        const item = state.current;
        if (!item) return;
        const seconds = Number(item.speak_seconds) > 0 ? Number(item.speak_seconds) : 60;
        state.remaining = seconds;
        state.timerSeconds = seconds;
        const followUps = Array.isArray(item.follow_ups) ? item.follow_ups.filter(Boolean) : [];
        if (state.mode === 'exam' || item.track === 'exam') {
            renderExamCard(item, seconds, followUps);
        } else {
            renderGeneralCard(item, seconds, followUps);
        }
        stopTimer();
        el('rp-timer').textContent = timerLabel(seconds);
    }

    function stopTimer() {
        if (state.timer) window.clearInterval(state.timer);
        state.timer = null;
    }

    function toggleTimer() {
        if (state.timer) {
            stopTimer();
            el('rp-timer').textContent = timerLabel(state.timerSeconds || 60);
            return;
        }
        state.remaining = state.timerSeconds || 60;
        el('rp-timer').textContent = `${state.remaining}s`;
        state.timer = window.setInterval(() => {
            state.remaining -= 1;
            el('rp-timer').textContent = `${state.remaining}s`;
            if (state.remaining <= 0) {
                stopTimer();
                el('rp-timer').textContent = 'Time! Next scene';
            }
        }, 1000);
    }

    function listen() {
        if (!state.current || !window.speechSynthesis) return;
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(state.current.prompt || '');
        utterance.lang = { en: 'en-GB', fr: 'fr-FR', it: 'it-IT', ru: 'ru-RU', el: 'el-GR' }[state.lang] || 'en-GB';
        window.speechSynthesis.speak(utterance);
    }

    function bind() {
        el('rp-lang').addEventListener('change', (event) => {
            state.lang = event.target.value;
            state.cardId = null;
            loadCards();
        });
        document.querySelectorAll('.rp-levels button').forEach((button) => {
            button.addEventListener('click', () => {
                state.level = button.dataset.level;
                state.cardId = null;
                syncLevelButtons();
                loadCards();
            });
        });
        document.querySelectorAll('.rp-modes button').forEach((button) => {
            button.addEventListener('click', () => {
                state.mode = button.dataset.mode;
                state.cardId = null;
                syncLevelButtons();
                loadCards();
            });
        });
        el('rp-next').addEventListener('click', pickCard);
        el('rp-timer').addEventListener('click', toggleTimer);
        el('rp-listen').addEventListener('click', listen);
    }

    initialParams();
    syncLevelButtons();
    bind();
    loadCards();
})();
