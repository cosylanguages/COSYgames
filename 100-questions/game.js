/**
 * games/100-questions/game.js
 * Standalone logic for 100 Questions game with Rolodex / Card-index identity,
 * touch-swipe deck navigation on phone, projector view, and remote follow-along sync.
 */
(function() {
    const GAME_ID = 'hundred_questions';
    const GAME_TITLE = '100 Questions 💬';

    // Core UI and State Controller Logic
    let state = {
        deckKey: 'friends', // 'friends', 'teacher', 'interview', 'student', 'family', 'civic'
        subgroup: 'mother', // 'mother', 'father', 'grandparents', 'sibling' (for family) or 'us'/'uk'/'canada'/'france'/'russia' (for civic)
        familyTarget: 'grandma', // 'grandma'/'grandpa' or 'brother'/'sister'
        lessonType: 'individual', // 'individual' / 'group'
        lang: 'en',        // 'en', 'ru', 'fr'
        interviewMode: 'exam', // 'exam' or 'general'
        currentLevelIdx: 0,
        currentQuestionIdx: 0,
        dailyCardId: null,
        dailyCard: null,
        passUsed: false,
        cardFlipped: false, // true if Adult-friendly back is revealed
        selectedAnswerIdx: null, // Tracks selected multiple-choice answer
        lastNavDir: 'next' // 'next' or 'prev' for slide animation direction
    };

    let touchStartX = 0;
    let touchStartY = 0;

    const UI_TEXTS = {
        en: {
            setup_title: "100 Questions 💬",
            setup_desc: "A game of deep conversations, genuine interest, and absolute honesty. Play with friends, partners, students, or family. (CEFR A2–C2)",
            deck_lbl: "Select Deck",
            lang_lbl: "Select Language",
            mode_lbl: "Interview mode",
            mode_general: "General conversation",
            mode_exam: "Exam interview",
            subgroup_lbl: "Select Subgroup",
            lesson_type_lbl: "Lesson Type",
            target_role_lbl: "Target Relation",
            region_lbl: "Select Country / Region",
            btn_continue: "Continue →",
            btn_back: "← Back",
            btn_start: "▶ Start Game",
            btn_prev: "⬅ Previous",
            btn_next: "Next ➡",
            btn_pass: "🤫 Pass Used",
            btn_pass_avail: "🤫 Use Pass",
            btn_levels: "🎓 Levels",
            rules_title: "Game Rules 📜",
            rules_intro: "Before you start, please read and agree to the rules:",
            rules_footer: "And finally... Friendship and family bonds are not killed by time. But by \"we already know everything\".",
            rules_bullets: [
                "One question per meeting: or in chat, wherever it leads.",
                "Both players answer. Or the whole group in a circle.",
                "Honesty must not offend. An answer is a gift, not evidence.",
                "Once per evening you can say \"pass\". Without explanation.",
                "Levels go from easy to difficult. Do not skip them.",
                "And most importantly: this is a way to get to know a person whom you \"already know\"."
            ],
            level_select_title: "Select Level 🗺️",
            level_select_desc: "Levels are carefully structured from safe and easy to deep and daring. Do not skip levels!",
            completion_title: "Level Complete! 🎉",
            completion_desc: "You have answered all questions in this level. You can select another level or deck.",
            completion_footer: "\"Friendship is not killed by time. But by 'we already know everything'.\"",
            q_of: "of",
            q_lbl: "Question",
            click_to_flip: "Click card to flip 🔄",
            front_badge: "Children-Friendly 👶",
            back_badge: "Adult-Friendly 🔥",
            swipe_hint: "👈 Swipe left / right to turn card 👉",
            share_btn: "🔗 Share / Follow Along",
            share_title: "Follow Along Link 📲",
            share_desc: "Remote participants can scan this QR code or open the link below to follow along on their own screen:",
            copy_link: "📋 Copy Sync Link"
        },
        ru: {
            setup_title: "100 Вопросов 💬",
            setup_desc: "Игра для глубоких разговоров, искреннего интереса и абсолютной честности. Играйте с друзьями, близкими, учениками или семьей. (CEFR A2–C2)",
            deck_lbl: "Выберите колоду",
            lang_lbl: "Язык вопросов",
            mode_lbl: "Режим интервью",
            mode_general: "Обычный разговор",
            mode_exam: "Экзаменационное интервью",
            subgroup_lbl: "Выберите подгруппу",
            lesson_type_lbl: "Тип урока",
            target_role_lbl: "Цель беседы",
            region_lbl: "Выберите страну / регион",
            btn_continue: "Продолжить →",
            btn_back: "← Назад",
            btn_start: "▶ Начать игру",
            btn_prev: "⬅ Предыдущий",
            btn_next: "Следующий ➡",
            btn_pass: "🤫 Пропуск использован",
            btn_pass_avail: "🤫 Сказать «пропускаю»",
            btn_levels: "🎓 Уровни",
            rules_title: "Правила игры 📜",
            rules_intro: "Перед началом игры, пожалуйста, ознакомьтесь с правилами:",
            rules_footer: "И последнее... Отношения убивает не время. А «мы и так всё знаем».",
            rules_bullets: [
                "Один вопрос за встречу: или в переписке, куда занесёт.",
                "Отвечают оба. Или вся компания по кругу.",
                "На честность нельзя обижаться. Ответ: подарок, а не улика.",
                "Раз за вечер можно сказать «пропускаю». Без объяснений.",
                "Уровни идут от лёгких к трудным. Не перескакивайте.",
                "И главное: это способ узнать человека, которого вы «и так знаете»."
            ],
            level_select_title: "Выберите уровень 🗺️",
            level_select_desc: "Уровни идут от легких к трудным. Рекомендуется проходить их последовательно!",
            completion_title: "Уровень пройден! 🎉",
            completion_desc: "Вы ответили на все вопросы этого уровня. Вы можете выбрать другой уровень или колоду.",
            completion_footer: "«Дружбу убивает не время. А 'мы и так всё знаем'.»",
            q_of: "из",
            q_lbl: "Вопрос",
            click_to_flip: "Нажмите для переворота 🔄",
            front_badge: "Детская сторона 👶",
            back_badge: "Взрослая сторона 🔥",
            swipe_hint: "👈 Смахните влево / вправо для смены карты 👉",
            share_btn: "🔗 Поделиться / Следить",
            share_title: "Ссылка для участников 📲",
            share_desc: "Удаленные участники могут отсканировать QR-код или открыть ссылку ниже:",
            copy_link: "📋 Скопировать ссылку"
        },
        fr: {
            setup_title: "100 Questions 💬",
            setup_desc: "Un jeu de conversations profondes, d'intérêt sincère et d'honnêteté absolue. Jouez avec des amis, des partenaires, des élèves ou la famille. (CEFR A2–C2)",
            deck_lbl: "Sélectionner le jeu",
            lang_lbl: "Sélectionner la langue",
            mode_lbl: "Mode entretien",
            mode_general: "Conversation générale",
            mode_exam: "Entretien d'examen",
            subgroup_lbl: "Sélectionner le sous-groupe",
            lesson_type_lbl: "Type de cours",
            target_role_lbl: "Relation cible",
            region_lbl: "Sélectionner le pays / région",
            btn_continue: "Continuer →",
            btn_back: "← Retour",
            btn_start: "▶ Commencer",
            btn_prev: "⬅ Précédent",
            btn_next: "Suivant ➡",
            btn_pass: "🤫 Passe utilisé",
            btn_pass_avail: "🤫 Passer",
            btn_levels: "🎓 Niveaux",
            rules_title: "Règles du jeu 📜",
            rules_intro: "Avant de commencer, veuillez lire et accepter les règles :",
            rules_footer: "Et enfin... L'amour et l'amitié ne sont pas tués par le temps. Mais par \"on sait déjà tout\".",
            rules_bullets: [
                "Une question par rencontre: ou par message, là où le vent vous mène.",
                "Les deux répondent. Ou tout le groupe à tour de rôle.",
                "L'honnêteté ne doit pas blesser. Une réponse est un cadeau, pas une preuve.",
                "Une fois par soirée, vous pouvez dire « je passe ». Sans explication.",
                "Les niveaux vont du plus facile au plus difficile. Ne sautez pas les étapes.",
                "C'est une façon de découvrir une personne que vous « connaissez déjà »."
            ],
            level_select_title: "Sélectionner le niveau 🗺️",
            level_select_desc: "Les niveaux sont structurés du plus simple au plus profond. Ne sautez pas les étapes !",
            completion_title: "Niveau terminé ! 🎉",
            completion_desc: "Vous avez répondu à toutes les questions de ce niveau. Vous pouvez choisir un autre niveau ou un autre jeu.",
            completion_footer: "\"L'amitié n'est pas tuée par le temps. Mais par 'on sait déjà tout'.\"",
            q_of: "sur",
            q_lbl: "Question",
            click_to_flip: "Cliquez pour retourner 🔄",
            front_badge: "Version Enfant 👶",
            back_badge: "Version Adulte 🔥",
            swipe_hint: "👈 Glissez vers la gauche / droite 👉",
            share_btn: "🔗 Partager / Suivre",
            share_title: "Lien de suivi 📲",
            share_desc: "Les participants à distance peuvent scanner ce QR code ou ouvrir le lien ci-dessous :",
            copy_link: "📋 Copier le lien"
        }
    };

    function esc(str) {
        if (!str) return '';
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    // Helper to dynamically adapt question text
    function adaptText(rawText, lang) {
        if (!rawText) return '';
        let t = rawText;

        if (state.deckKey === 'teacher' || state.deckKey === 'student') {
            if (state.lessonType === 'individual') {
                if (lang === 'en') {
                    t = t.replace(/{class_term}/g, 'our lessons together')
                         .replace(/{classroom}/g, 'our lessons')
                         .replace(/{companion}/g, 'me')
                         .replace(/{classmates}/g, 'me');
                } else if (lang === 'ru') {
                    t = t.replace(/{class_term}/g, 'наших занятий')
                         .replace(/{classroom}/g, 'нашем уроке')
                         .replace(/{companion}/g, 'меня')
                         .replace(/{classmates}/g, 'меня');
                } else if (lang === 'fr') {
                    t = t.replace(/{class_term}/g, 'nos cours particuliers')
                         .replace(/{classroom}/g, 'nos cours')
                         .replace(/{companion}/g, 'moi')
                         .replace(/{classmates}/g, 'moi');
                }
            } else {
                if (lang === 'en') {
                    t = t.replace(/{class_term}/g, 'our class')
                         .replace(/{classroom}/g, 'the classroom')
                         .replace(/{companion}/g, 'your classmates')
                         .replace(/{classmates}/g, 'classmates');
                } else if (lang === 'ru') {
                    t = t.replace(/{class_term}/g, 'нашего класса')
                         .replace(/{classroom}/g, 'классе')
                         .replace(/{companion}/g, 'твоих одноклассников')
                         .replace(/{classmates}/g, 'одноклассниками');
                } else if (lang === 'fr') {
                    t = t.replace(/{class_term}/g, 'notre classe')
                         .replace(/{classroom}/g, 'la classe')
                         .replace(/{companion}/g, 'tes camarades')
                         .replace(/{classmates}/g, 'camarades');
                }
            }
        }

        if (state.deckKey === 'family') {
            let r_en = 'mother', r_ru = 'мама', r_fr = 'mère';
            let rp_en = "mother's", rp_ru = 'мамин', rp_fr = 'de maman';
            let comp_en = 'your sibling', comp_ru = 'сиблинга', comp_fr = 'ton frère ou sœur';

            if (state.subgroup === 'mother') {
                r_en = 'mother'; r_ru = 'мама'; r_fr = 'maman';
                rp_en = "mother's"; rp_ru = 'мамы'; rp_fr = 'de maman';
            } else if (state.subgroup === 'father') {
                r_en = 'father'; r_ru = 'папа'; r_fr = 'papa';
                rp_en = "father's"; rp_ru = 'папы'; rp_fr = 'de papa';
            } else if (state.subgroup === 'grandparents') {
                if (state.familyTarget === 'grandpa') {
                    r_en = 'grandfather'; r_ru = 'дедушка'; r_fr = 'grand-père';
                    rp_en = "grandfather's"; rp_ru = 'дедушки'; rp_fr = 'de grand-père';
                } else {
                    r_en = 'grandmother'; r_ru = 'бабушка'; r_fr = 'grand-mère';
                    rp_en = "grandmother's"; rp_ru = 'бабушки'; rp_fr = 'de grand-mère';
                }
            } else if (state.subgroup === 'sibling') {
                if (state.familyTarget === 'brother') {
                    r_en = 'brother'; r_ru = 'брат'; r_fr = 'frère';
                    rp_en = "brother's"; rp_ru = 'брата'; rp_fr = 'de ton frère';
                } else {
                    r_en = 'sister'; r_ru = 'сестра'; r_fr = 'сестра';
                    rp_en = "sister's"; rp_ru = 'сестры'; rp_fr = 'de ta sœur';
                }
            }

            if (lang === 'en') {
                t = t.replace(/{role}/g, r_en)
                     .replace(/{role_possessive}/g, rp_en)
                     .replace(/{companion}/g, comp_en);
            } else if (lang === 'ru') {
                t = t.replace(/{role}/g, r_ru)
                     .replace(/{role_possessive}/g, rp_ru)
                     .replace(/{companion}/g, comp_ru);
            } else if (lang === 'fr') {
                t = t.replace(/{role}/g, r_fr)
                     .replace(/{role_possessive}/g, rp_fr)
                     .replace(/{companion}/g, comp_fr);
            }
        }

        if (state.deckKey === 'civic') {
            let c_name = 'the United States', l_title = 'President', motto_val = 'In God We Trust';
            if (state.subgroup === 'us') {
                c_name = lang === 'ru' ? 'США' : (lang === 'fr' ? 'les États-Unis' : 'the United States');
                l_title = lang === 'ru' ? 'президент' : (lang === 'fr' ? 'président' : 'President');
                motto_val = 'In God We Trust';
            } else if (state.subgroup === 'uk') {
                c_name = lang === 'ru' ? 'Великобритания' : (lang === 'fr' ? 'le Royaume-Uni' : 'the United Kingdom');
                l_title = lang === 'ru' ? 'премьер-министр' : (lang === 'fr' ? 'premier ministre' : 'Prime Minister');
                motto_val = 'Dieu et mon droit';
            } else if (state.subgroup === 'canada') {
                c_name = lang === 'ru' ? 'Канада' : (lang === 'fr' ? 'le Canada' : 'Canada');
                l_title = lang === 'ru' ? 'премьер-министр' : (lang === 'fr' ? 'premier ministre' : 'Prime Minister');
                motto_val = 'A Mari Usque Ad Mare';
            } else if (state.subgroup === 'france') {
                c_name = lang === 'ru' ? 'Франция' : (lang === 'fr' ? 'la France' : 'France');
                l_title = lang === 'ru' ? 'президент' : (lang === 'fr' ? 'président' : 'Président');
                motto_val = 'Liberté, Égalité, Fraternité';
            } else if (state.subgroup === 'russia') {
                c_name = lang === 'ru' ? 'Россия' : (lang === 'fr' ? 'la Russie' : 'Russia');
                l_title = lang === 'ru' ? 'президент' : (lang === 'fr' ? 'président' : 'President');
                motto_val = lang === 'ru' ? 'С нами Бог' : 'God with us';
            }

            t = t.replace(/{country_name}/g, c_name)
                 .replace(/{leader_title}/g, l_title)
                 .replace(/{motto_val}/g, motto_val);
        }

        return t;
    }

    function applyStateFromURL() {
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.has('lang')) {
            const l = urlParams.get('lang');
            if (['en', 'fr', 'ru'].includes(l)) state.lang = l;
        }
        if (urlParams.has('deck') && window.HUNDRED_QUESTIONS_DECKS && window.HUNDRED_QUESTIONS_DECKS[urlParams.get('deck')]) {
            state.deckKey = urlParams.get('deck');
        }
        if (urlParams.has('lvl')) {
            state.currentLevelIdx = parseInt(urlParams.get('lvl'), 10) || 0;
        }
        if (urlParams.get('mode') === 'general') state.interviewMode = 'general';
        const requestedCard = urlParams.get('card');
        if (requestedCard && /^[a-z]{2}:speaking:[A-Za-z0-9:_-]+$/.test(requestedCard)) {
            state.dailyCardId = requestedCard;
        }
        if (urlParams.has('level') && window.HUNDRED_QUESTIONS_DECKS) {
            const wanted = (urlParams.get('level') || '').toUpperCase();
            const deck = window.HUNDRED_QUESTIONS_DECKS[state.deckKey];
            const levels = deck && (state.deckKey === 'myself' ? deck[state.subgroup].levels : deck.levels);
            if (levels) {
                const idx = levels.findIndex(lvl => (lvl.cefr || '').toUpperCase() === wanted);
                if (idx >= 0) state.currentLevelIdx = idx;
            }
        }
        if (urlParams.has('subgroup')) {
            state.subgroup = urlParams.get('subgroup');
        }
        if (urlParams.has('q')) {
            state.currentQuestionIdx = parseInt(urlParams.get('q'), 10) || 0;
            return true; // Direct launch to question
        }
        return false;
    }

    function getDeckLevels() {
        const deck = window.HUNDRED_QUESTIONS_DECKS[state.deckKey];
        if (!deck) return [];
        const levels = state.deckKey === 'myself' ? deck[state.subgroup].levels : deck.levels;
        if (state.deckKey === 'interview' && state.interviewMode === 'general') {
            return levels.filter(lvl => ['A2', 'B1'].includes((lvl.cefr || '').toUpperCase()));
        }
        return levels;
    }

    async function loadDailyCard() {
        const body = document.getElementById('go-body');
        body.innerHTML = '<p style="text-align:center;padding:3rem 1rem;color:var(--ink-muted);">Loading today’s card…</p>';
        try {
            const lang = ['en', 'fr', 'ru'].includes(state.lang) ? state.lang : 'en';
            const response = await fetch(`https://cosylanguages.github.io/COSYpractice/data/daily/${lang}/speaking.json`, { cache: 'no-store' });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const items = await response.json();
            const item = items.find((entry) => entry && entry.id === state.dailyCardId);
            if (!item) throw new Error('card not found');
            state.lang = lang;
            state.dailyCard = item;
            renderDailyCard();
        } catch (error) {
            body.innerHTML = `<div style="max-width:640px;margin:0 auto;padding:3rem 1rem;text-align:center;">
                <p style="color:var(--ink-muted);">This daily card could not load. <a href="?deck=interview">Open the interview deck</a> instead.</p>
            </div>`;
        }
    }

    function renderDailyCard() {
        const item = state.dailyCard;
        const body = document.getElementById('go-body');
        const followUps = Array.isArray(item.follow_ups) ? item.follow_ups.filter(Boolean) : [];
        body.innerHTML = `
            <div class="daily-card-screen" style="max-width:720px;margin:0 auto;padding:2rem 1rem;">
                <a href="?deck=interview" style="display:inline-block;margin-bottom:1.2rem;font-size:.85rem;font-weight:700;color:var(--ink-muted);text-decoration:none;">← 100 Questions</a>
                <div style="background:var(--card-index-bg,#FFFDF9);border:2px solid var(--game-accent,#E05A47);border-radius:22px;padding:1.5rem;box-shadow:0 12px 30px rgba(0,0,0,.08);">
                    <div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:1rem;">
                        <span style="background:var(--game-accent,#E05A47);color:#fff;padding:4px 10px;border-radius:50px;font-size:.75rem;font-weight:800;">Today’s card</span>
                        ${item.level ? `<span style="background:var(--card-bg,#fff);color:var(--ink);padding:4px 10px;border-radius:50px;font-size:.75rem;font-weight:800;border:1px solid var(--border);">${esc(item.level)}</span>` : ''}
                        ${item.activity ? `<span style="background:var(--card-bg,#fff);color:var(--ink);padding:4px 10px;border-radius:50px;font-size:.75rem;font-weight:800;border:1px solid var(--border);">${esc(item.activity)}</span>` : ''}
                    </div>
                    <h2 style="font-family:Fraunces,serif;font-size:1.7rem;line-height:1.25;margin:0 0 .8rem;color:var(--ink);">${esc(item.task || 'Interview practice')}</h2>
                    <p style="font-size:1.08rem;line-height:1.65;margin:0;color:var(--ink);">${esc(item.prompt || '')}</p>
                    ${followUps.length ? `<div style="margin-top:1.4rem;padding-top:1rem;border-top:1px solid var(--border);">
                        <h3 style="font-size:.9rem;text-transform:uppercase;letter-spacing:.06em;color:var(--ink-muted);margin:0 0 .5rem;">Follow-up questions</h3>
                        <ul style="margin:0;padding-left:1.2rem;line-height:1.7;color:var(--ink);">${followUps.map((q) => `<li>${esc(q)}</li>`).join('')}</ul>
                    </div>` : ''}
                </div>
                <p style="text-align:center;color:var(--ink-muted);font-size:.82rem;margin-top:1rem;">This is the exact card from today’s COSYlanguages practice.</p>
            </div>`;
    }

    async function renderSetup() {
        if (window.COSYLoader && window.COSYLoader.getHandoffParams) {
            const { lang, level, topic } = window.COSYLoader.getHandoffParams();
            if (lang && ['en', 'fr', 'ru'].includes(lang)) state.lang = lang;
            if (topic && window.HUNDRED_QUESTIONS_DECKS && window.HUNDRED_QUESTIONS_DECKS[topic]) state.deckKey = topic;
            if (level) {
                const wanted = String(level).toUpperCase();
                const levels = state.deckKey === 'myself' && window.HUNDRED_QUESTIONS_DECKS[state.deckKey][state.subgroup]
                    ? window.HUNDRED_QUESTIONS_DECKS[state.deckKey][state.subgroup].levels
                    : (window.HUNDRED_QUESTIONS_DECKS[state.deckKey] || {}).levels;
                const idx = levels ? levels.findIndex(lvl => (lvl.cefr || '').toUpperCase() === wanted) : -1;
                const levelIdxMap = { 'A2': 0, 'B1': 1, 'B2': 2, 'C1': 3, 'C2': 4 };
                if (idx >= 0) state.currentLevelIdx = idx;
                else if (levelIdxMap[wanted] !== undefined) state.currentLevelIdx = levelIdxMap[wanted];
            }
        }

        const isDirectToQ = applyStateFromURL();
        if (state.dailyCardId) {
            await loadDailyCard();
            return;
        }
        if (isDirectToQ) {
            COSY_GAME.renderQuestion();
            return;
        }

        document.getElementById('go-title').textContent = GAME_TITLE;
        const body = document.getElementById('go-body');

        const label_deck = UI_TEXTS[state.lang].deck_lbl;
        const label_lang = UI_TEXTS[state.lang].lang_lbl;

        body.innerHTML = `
            <div class="setup-screen" style="max-width: 600px; margin: 0 auto; padding: 2rem 1rem;">
                <div style="font-size: 3rem; margin-bottom: 1rem; text-align: center;">💬</div>
                <h2 style="text-align: center; font-family: Fraunces, serif; font-size: 2rem; margin-bottom: 0.5rem; color: var(--ink);">100 Questions</h2>
                <p style="text-align: center; color: var(--ink-muted); margin-bottom: 2rem; font-size: 1rem; line-height: 1.5;">
                    ${UI_TEXTS[state.lang].setup_desc}
                </p>

                <div class="setup-field" style="margin-bottom: 1.5rem;">
                    <label for="s-deck" style="font-weight: 700; margin-bottom: 0.5rem; display: block; font-size: 0.9rem; color: var(--ink-muted); text-transform: uppercase;">
                        ${label_deck}
                    </label>
                    <select class="styled-sel" id="s-deck" style="width: 100%; padding: 12px; border-radius: 12px; border: 1px solid var(--border); background: var(--card-bg); color: var(--ink); font-size: 1rem; cursor: pointer;">
                        <option value="friends" ${state.deckKey === 'friends' ? 'selected' : ''}>👥 ${esc(window.HUNDRED_QUESTIONS_DECKS.friends.title[state.lang])}</option>
                        <option value="teacher" ${state.deckKey === 'teacher' ? 'selected' : ''}>🎓 ${esc(window.HUNDRED_QUESTIONS_DECKS.teacher.title[state.lang])}</option>
                        <option value="student" ${state.deckKey === 'student' ? 'selected' : ''}>🧑‍🎓 ${esc(window.HUNDRED_QUESTIONS_DECKS.student.title[state.lang])}</option>
                        <option value="family" ${state.deckKey === 'family' ? 'selected' : ''}>🏠 ${esc(window.HUNDRED_QUESTIONS_DECKS.family.title[state.lang])}</option>
                        <option value="myself" ${state.deckKey === 'myself' ? 'selected' : ''}>🪞 ${esc(window.HUNDRED_QUESTIONS_DECKS.myself.title[state.lang])}</option>
                        <option value="civic" ${state.deckKey === 'civic' ? 'selected' : ''}>🧭 ${esc(window.HUNDRED_QUESTIONS_DECKS.civic.title[state.lang])}</option>
                        <option value="netflix" ${state.deckKey === 'netflix' ? 'selected' : ''}>🎬 ${esc(window.HUNDRED_QUESTIONS_DECKS.netflix.title[state.lang])}</option>
                        <option value="interview" ${state.deckKey === 'interview' ? 'selected' : ''}>💼 ${esc(window.HUNDRED_QUESTIONS_DECKS.interview.title[state.lang])}</option>
                    </select>
                </div>

                <div id="dynamic-fields-container"></div>

                ${state.deckKey === 'interview' ? `
                <div class="setup-field" style="margin-bottom: 1.5rem;">
                    <label style="font-weight: 700; margin-bottom: 0.5rem; display: block; font-size: 0.9rem; color: var(--ink-muted); text-transform: uppercase;">${UI_TEXTS[state.lang].mode_lbl}</label>
                    <div style="display: flex; gap: 10px;">
                        <button type="button" id="s-mode-general" style="flex: 1; padding: 12px; border-radius: 12px; border: 1px solid var(--border); cursor: pointer; font-weight: 700; background: ${state.interviewMode === 'general' ? 'var(--game-accent, #E05A47)' : 'var(--card-bg)'}; color: ${state.interviewMode === 'general' ? '#fff' : 'var(--ink)'};">${UI_TEXTS[state.lang].mode_general}</button>
                        <button type="button" id="s-mode-exam" style="flex: 1; padding: 12px; border-radius: 12px; border: 1px solid var(--border); cursor: pointer; font-weight: 700; background: ${state.interviewMode === 'exam' ? 'var(--game-accent, #E05A47)' : 'var(--card-bg)'}; color: ${state.interviewMode === 'exam' ? '#fff' : 'var(--ink)'};">${UI_TEXTS[state.lang].mode_exam}</button>
                    </div>
                </div>` : ''}

                <div class="setup-field" style="margin-bottom: 2rem;">
                    <label for="s-lang" style="font-weight: 700; margin-bottom: 0.5rem; display: block; font-size: 0.9rem; color: var(--ink-muted); text-transform: uppercase;">
                        ${label_lang}
                    </label>
                    <select class="styled-sel" id="s-lang" style="width: 100%; padding: 12px; border-radius: 12px; border: 1px solid var(--border); background: var(--card-bg); color: var(--ink); font-size: 1rem; cursor: pointer;">
                        <option value="en" ${state.lang === 'en' ? 'selected' : ''}>English 🇬🇧</option>
                        <option value="fr" ${state.lang === 'fr' ? 'selected' : ''}>Français 🇫🇷</option>
                        <option value="ru" ${state.lang === 'ru' ? 'selected' : ''}>Русский 🇷🇺</option>
                    </select>
                </div>

                <button class="btn-start-game" onclick="COSY_GAME.goToRules()" style="width: 100%; padding: 14px; border-radius: 12px; font-weight: 700; font-size: 1.1rem; background: var(--game-accent, #E05A47); color: #fff; border: none; cursor: pointer; transition: transform 0.2s;">
                    ${UI_TEXTS[state.lang].btn_continue}
                </button>
            </div>
        `;

        updateDynamicFields();

        const selectLang = document.getElementById('s-lang');
        const selectDeck = document.getElementById('s-deck');
        if (selectLang) {
            selectLang.addEventListener('change', () => {
                state.lang = selectLang.value;
                renderSetup();
            });
        }
        if (selectDeck) {
            selectDeck.addEventListener('change', () => {
                state.deckKey = selectDeck.value;
                renderSetup();
            });
        }
        const modeGeneral = document.getElementById('s-mode-general');
        const modeExam = document.getElementById('s-mode-exam');
        if (modeGeneral) modeGeneral.addEventListener('click', () => { state.interviewMode = 'general'; state.currentLevelIdx = 0; renderSetup(); });
        if (modeExam) modeExam.addEventListener('click', () => { state.interviewMode = 'exam'; state.currentLevelIdx = 0; renderSetup(); });
    }

    function updateDynamicFields() {
        const selectDeck = document.getElementById('s-deck');
        if (selectDeck) state.deckKey = selectDeck.value;

        if (state.deckKey === 'myself') {
            if (state.subgroup !== 'current' && state.subgroup !== 'past' && state.subgroup !== 'future') {
                state.subgroup = 'current';
            }
        } else if (state.deckKey === 'family') {
            if (state.subgroup !== 'mother' && state.subgroup !== 'father' && state.subgroup !== 'grandparents' && state.subgroup !== 'sibling') {
                state.subgroup = 'mother';
            }
        }

        const container = document.getElementById('dynamic-fields-container');
        if (!container) return;

        let fieldsHTML = '';

        if (state.deckKey === 'teacher' || state.deckKey === 'student') {
            fieldsHTML = `
                <div class="setup-field" style="margin-bottom: 1.5rem;">
                    <label style="font-weight: 700; margin-bottom: 0.5rem; display: block; font-size: 0.9rem; color: var(--ink-muted); text-transform: uppercase;">
                        ${UI_TEXTS[state.lang].lesson_type_lbl}
                    </label>
                    <select class="styled-sel" id="s-lesson-type" style="width: 100%; padding: 12px; border-radius: 12px; border: 1px solid var(--border); background: var(--card-bg); color: var(--ink); font-size: 1rem; cursor: pointer;">
                        <option value="individual" ${state.lessonType === 'individual' ? 'selected' : ''}>🧑‍🎓 Individual Lesson</option>
                        <option value="group" ${state.lessonType === 'group' ? 'selected' : ''}>👥 Group Lesson</option>
                    </select>
                </div>
            `;
        } else if (state.deckKey === 'family') {
            fieldsHTML = `
                <div class="setup-field" style="margin-bottom: 1.5rem;">
                    <label style="font-weight: 700; margin-bottom: 0.5rem; display: block; font-size: 0.9rem; color: var(--ink-muted); text-transform: uppercase;">
                        ${UI_TEXTS[state.lang].subgroup_lbl}
                    </label>
                    <select class="styled-sel" id="s-subgroup" style="width: 100%; padding: 12px; border-radius: 12px; border: 1px solid var(--border); background: var(--card-bg); color: var(--ink); font-size: 1rem; cursor: pointer;">
                        <option value="mother" ${state.subgroup === 'mother' ? 'selected' : ''}>👩 Mother</option>
                        <option value="father" ${state.subgroup === 'father' ? 'selected' : ''}>👨 Father</option>
                        <option value="grandparents" ${state.subgroup === 'grandparents' ? 'selected' : ''}>👵👴 Grandparents</option>
                        <option value="sibling" ${state.subgroup === 'sibling' ? 'selected' : ''}>👧👦 Sibling</option>
                    </select>
                </div>
                <div id="family-target-container"></div>
            `;
        } else if (state.deckKey === 'myself') {
            let currentLbl = 'Current Self', pastLbl = 'Past Self', futureLbl = 'Future Self';
            if (state.lang === 'ru') {
                currentLbl = 'Настоящее я'; pastLbl = 'Прошлое я'; futureLbl = 'Будущее я';
            } else if (state.lang === 'fr') {
                currentLbl = 'Moi actuel'; pastLbl = 'Moi passé'; futureLbl = 'Moi futur';
            }
            fieldsHTML = `
                <div class="setup-field" style="margin-bottom: 1.5rem;">
                    <label style="font-weight: 700; margin-bottom: 0.5rem; display: block; font-size: 0.9rem; color: var(--ink-muted); text-transform: uppercase;">
                        ${UI_TEXTS[state.lang].subgroup_lbl}
                    </label>
                    <select class="styled-sel" id="s-subgroup" style="width: 100%; padding: 12px; border-radius: 12px; border: 1px solid var(--border); background: var(--card-bg); color: var(--ink); font-size: 1rem; cursor: pointer;">
                        <option value="current" ${state.subgroup === 'current' ? 'selected' : ''}>⏳ ${currentLbl}</option>
                        <option value="past" ${state.subgroup === 'past' ? 'selected' : ''}>🕰️ ${pastLbl}</option>
                        <option value="future" ${state.subgroup === 'future' ? 'selected' : ''}>🚀 ${futureLbl}</option>
                    </select>
                </div>
            `;
        } else if (state.deckKey === 'civic') {
            let regionOptions = '';
            if (state.lang === 'en') {
                regionOptions = `
                    <option value="us" ${state.subgroup === 'us' ? 'selected' : ''}>United States 🇺🇸</option>
                    <option value="uk" ${state.subgroup === 'uk' ? 'selected' : ''}>United Kingdom 🇬🇧</option>
                    <option value="canada" ${state.subgroup === 'canada' ? 'selected' : ''}>Canada 🇨🇦</option>
                `;
            } else if (state.lang === 'fr') {
                regionOptions = `
                    <option value="france" ${state.subgroup === 'france' ? 'selected' : ''}>France 🇫🇷</option>
                    <option value="canada" ${state.subgroup === 'canada' ? 'selected' : ''}>Canada 🇨🇦</option>
                `;
            } else {
                regionOptions = `
                    <option value="russia" ${state.subgroup === 'russia' ? 'selected' : ''}>Russia 🇷🇺</option>
                `;
            }

            fieldsHTML = `
                <div class="setup-field" style="margin-bottom: 1.5rem;">
                    <label style="font-weight: 700; margin-bottom: 0.5rem; display: block; font-size: 0.9rem; color: var(--ink-muted); text-transform: uppercase;">
                        ${UI_TEXTS[state.lang].region_lbl}
                    </label>
                    <select class="styled-sel" id="s-subgroup" style="width: 100%; padding: 12px; border-radius: 12px; border: 1px solid var(--border); background: var(--card-bg); color: var(--ink); font-size: 1rem; cursor: pointer;">
                        ${regionOptions}
                    </select>
                </div>
            `;
        }

        container.innerHTML = fieldsHTML;

        if (state.deckKey === 'teacher' || state.deckKey === 'student') {
            const selectLesson = document.getElementById('s-lesson-type');
            if (selectLesson) {
                selectLesson.addEventListener('change', () => { state.lessonType = selectLesson.value; });
            }
        } else if (state.deckKey === 'family') {
            const selectSubgroup = document.getElementById('s-subgroup');
            if (selectSubgroup) {
                selectSubgroup.addEventListener('change', () => {
                    state.subgroup = selectSubgroup.value;
                    updateFamilyTargetFields();
                });
            }
            updateFamilyTargetFields();
        } else if (state.deckKey === 'civic' || state.deckKey === 'myself') {
            const selectSubgroup = document.getElementById('s-subgroup');
            if (selectSubgroup) {
                selectSubgroup.addEventListener('change', () => { state.subgroup = selectSubgroup.value; });
            }
        }
    }

    function updateFamilyTargetFields() {
        const targetContainer = document.getElementById('family-target-container');
        if (!targetContainer) return;

        if (state.subgroup === 'grandparents') {
            targetContainer.innerHTML = `
                <div class="setup-field" style="margin-bottom: 1.5rem;">
                    <label style="font-weight: 700; margin-bottom: 0.5rem; display: block; font-size: 0.9rem; color: var(--ink-muted); text-transform: uppercase;">
                        ${UI_TEXTS[state.lang].target_role_lbl}
                    </label>
                    <select class="styled-sel" id="s-family-target" style="width: 100%; padding: 12px; border-radius: 12px; border: 1px solid var(--border); background: var(--card-bg); color: var(--ink); font-size: 1rem; cursor: pointer;">
                        <option value="grandma" ${state.familyTarget === 'grandma' ? 'selected' : ''}>👵 Ask Grandma</option>
                        <option value="grandpa" ${state.familyTarget === 'grandpa' ? 'selected' : ''}>👴 Ask Grandpa</option>
                    </select>
                </div>
            `;
        } else if (state.subgroup === 'sibling') {
            targetContainer.innerHTML = `
                <div class="setup-field" style="margin-bottom: 1.5rem;">
                    <label style="font-weight: 700; margin-bottom: 0.5rem; display: block; font-size: 0.9rem; color: var(--ink-muted); text-transform: uppercase;">
                        ${UI_TEXTS[state.lang].target_role_lbl}
                    </label>
                    <select class="styled-sel" id="s-family-target" style="width: 100%; padding: 12px; border-radius: 12px; border: 1px solid var(--border); background: var(--card-bg); color: var(--ink); font-size: 1rem; cursor: pointer;">
                        <option value="sister" ${state.familyTarget === 'sister' ? 'selected' : ''}>👧 Ask Sister</option>
                        <option value="brother" ${state.familyTarget === 'brother' ? 'selected' : ''}>👦 Ask Brother</option>
                    </select>
                </div>
            `;
        } else {
            targetContainer.innerHTML = '';
        }

        const selectTarget = document.getElementById('s-family-target');
        if (selectTarget) {
            selectTarget.addEventListener('change', () => { state.familyTarget = selectTarget.value; });
        }
    }

    function setupTouchSwipe() {
        const cardContainer = document.querySelector('.rolodex-container');
        if (!cardContainer) return;

        cardContainer.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
            touchStartY = e.changedTouches[0].screenY;
        }, { passive: true });

        cardContainer.addEventListener('touchend', (e) => {
            const touchEndX = e.changedTouches[0].screenX;
            const touchEndY = e.changedTouches[0].screenY;
            const diffX = touchEndX - touchStartX;
            const diffY = touchEndY - touchStartY;

            // Ensure horizontal gesture
            if (Math.abs(diffX) > 40 && Math.abs(diffX) > Math.abs(diffY)) {
                if (diffX < 0) {
                    COSY_GAME.nextQuestion();
                } else {
                    COSY_GAME.prevQuestion();
                }
            }
        }, { passive: true });
    }

    window.COSY_GAME = {
        reset() {
            renderSetup();
        },

        goToRules() {
            const selectLang = document.getElementById('s-lang');
            const selectDeck = document.getElementById('s-deck');
            const selectLesson = document.getElementById('s-lesson-type');
            const selectSubgroup = document.getElementById('s-subgroup');
            const selectTarget = document.getElementById('s-family-target');

            if (selectLang) state.lang = selectLang.value;
            if (selectDeck) state.deckKey = selectDeck.value;
            if (selectLesson) state.lessonType = selectLesson.value;
            if (selectSubgroup) state.subgroup = selectSubgroup.value;
            if (selectTarget) state.familyTarget = selectTarget.value;

            const t = UI_TEXTS[state.lang];
            const body = document.getElementById('go-body');

            body.innerHTML = `
                <div class="rules-screen" style="max-width: 600px; margin: 0 auto; padding: 2rem 1rem;">
                    <h2 style="font-family: Fraunces, serif; font-size: 2rem; margin-bottom: 0.5rem; text-align: center; color: var(--ink);">${t.rules_title}</h2>
                    <p style="color: var(--ink-muted); margin-bottom: 1.5rem; text-align: center; font-size: 1rem;">${t.rules_intro}</p>

                    <div style="background: var(--card-bg, rgba(255,255,255,0.7)); backdrop-filter: blur(12px); border: 1px solid var(--border); border-radius: 16px; padding: 20px; margin-bottom: 1.5rem;">
                        <ul style="list-style-type: none; padding: 0; margin: 0;">
                            ${t.rules_bullets.map(b => `
                                <li style="margin-bottom: 12px; padding-left: 28px; position: relative; line-height: 1.4; font-size: 0.95rem; color: var(--ink);">
                                    <span style="position: absolute; left: 0; top: 0; color: var(--game-accent, #E05A47); font-weight: bold;">✔</span>
                                    ${esc(b)}
                                </li>
                            `).join('')}
                        </ul>
                    </div>

                    <p style="text-align: center; font-style: italic; color: var(--ink-faint); margin-bottom: 2rem; font-size: 0.9rem; line-height: 1.4;">
                        ${esc(t.rules_footer)}
                    </p>

                    <div class="game-controls" style="display: flex; gap: 1rem;">
                        <button class="btn-g-secondary" onclick="COSY_GAME.reset()" style="flex: 1; padding: 12px; border-radius: 12px; border: 1px solid var(--border); background: transparent; cursor: pointer; font-weight: 700;">
                            ${t.btn_back}
                        </button>
                        <button class="btn-g-primary" onclick="COSY_GAME.goToLevels()" style="flex: 2; padding: 12px; border-radius: 12px; background: var(--game-accent, #E05A47); color: #fff; border: none; cursor: pointer; font-weight: 700;">
                            ${t.btn_start}
                        </button>
                    </div>
                </div>
            `;
        },

        goToLevels() {
            const t = UI_TEXTS[state.lang];
            const body = document.getElementById('go-body');
            const levels = getDeckLevels();

            body.innerHTML = `
                <div class="levels-screen" style="max-width: 600px; margin: 0 auto; padding: 2rem 1rem;">
                    <h2 style="font-family: Fraunces, serif; font-size: 2rem; margin-bottom: 0.5rem; text-align: center; color: var(--ink);">${t.level_select_title}</h2>
                    <p style="color: var(--ink-muted); margin-bottom: 2rem; text-align: center; font-size: 0.95rem; line-height: 1.4;">${t.level_select_desc}</p>

                    <div style="display: grid; grid-template-columns: 1fr; gap: 12px; margin-bottom: 2rem;">
                        ${levels.map((lvl, idx) => {
                            const name = lvl.name[state.lang] || lvl.name['en'] || 'Level';
                            const lvlLevelBadge = lvl.cefr ? ` · CEFR ${lvl.cefr}` : (state.deckKey === 'civic' ? ' · CEFR B1+' : '');
                            return `
                                <div class="lvl-card" onclick="COSY_GAME.startLevel(${idx})" style="background: var(--card-bg, rgba(255,255,255,0.7)); backdrop-filter: blur(12px); border: 1px solid var(--border); border-radius: 16px; padding: 16px; display: flex; justify-content: space-between; align-items: center; cursor: pointer; transition: transform 0.2s, border-color 0.2s;">
                                    <div>
                                        <div style="font-weight: 700; color: var(--ink); font-size: 1.05rem;">${esc(name)}</div>
                                        <div style="font-size: 0.8rem; color: var(--ink-muted); margin-top: 4px;">${t.q_lbl}s ${lvl.range}${lvlLevelBadge}</div>
                                    </div>
                                    <div style="font-size: 1.2rem; color: var(--game-accent, #E05A47);">▶</div>
                                </div>
                            `;
                        }).join('')}
                    </div>

                    <button class="btn-g-secondary" onclick="COSY_GAME.reset()" style="width: 100%; padding: 12px; border-radius: 12px; border: 1px solid var(--border); background: transparent; cursor: pointer; font-weight: 700;">
                        ${t.btn_back}
                    </button>
                </div>
            `;
        },

        startLevel(lvlIdx) {
            state.currentLevelIdx = lvlIdx;
            state.currentQuestionIdx = 0;
            state.passUsed = false;
            state.cardFlipped = false;
            state.selectedAnswerIdx = null;
            COSY_GAME.renderQuestion();
        },

        toggleCardFlip() {
            if (state.deckKey === 'student' || state.deckKey === 'family' || state.deckKey === 'myself') {
                state.cardFlipped = !state.cardFlipped;
                COSY_GAME.renderQuestion();
            }
        },

        selectAnswer(idx, correctIdx) {
            if (state.selectedAnswerIdx !== null) return;
            state.selectedAnswerIdx = idx;

            if (window.gameUtils && gameUtils.playGameSound) {
                if (idx === correctIdx) {
                    gameUtils.playGameSound('success');
                } else {
                    gameUtils.playGameSound('error');
                }
            }
            COSY_GAME.renderQuestion();
        },

        shareFollowAlong() {
            const url = new URL(window.location.href);
            url.searchParams.set('deck', state.deckKey);
            url.searchParams.set('lvl', state.currentLevelIdx);
            url.searchParams.set('q', state.currentQuestionIdx);
            url.searchParams.set('lang', state.lang);
            if (state.subgroup) url.searchParams.set('subgroup', state.subgroup);

            const shareUrl = url.toString();
            const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(shareUrl)}`;
            const t = UI_TEXTS[state.lang];

            const overlay = document.createElement('div');
            overlay.className = 'qr-modal-overlay';
            overlay.onclick = (e) => {
                if (e.target === overlay) overlay.remove();
            };

            overlay.innerHTML = `
                <div class="qr-modal-card">
                    <h3 style="margin-top:0; color:var(--game-accent,#E05A47); font-family:Fraunces,serif;">${t.share_title}</h3>
                    <p style="font-size:0.9rem; color:var(--ink-muted); margin-bottom:1rem;">${t.share_desc}</p>
                    <img src="${qrApiUrl}" alt="QR Code" style="width:180px; height:180px; border-radius:12px; margin-bottom:1rem; border:1px solid var(--border);" />
                    <input type="text" readonly value="${shareUrl}" style="width:100%; padding:8px; border-radius:8px; border:1px solid var(--border); font-size:0.8rem; margin-bottom:1rem; text-align:center; background:#F3F4F6;" />
                    <div style="display:flex; gap:10px;">
                        <button class="sync-bar-btn" style="flex:1; padding:10px;" onclick="navigator.clipboard.writeText('${shareUrl}'); alert('Copied!');">${t.copy_link}</button>
                        <button style="padding:10px 16px; border-radius:8px; border:1px solid var(--border); background:transparent; cursor:pointer; font-weight:700;" onclick="this.closest('.qr-modal-overlay').remove()">Close</button>
                    </div>
                </div>
            `;
            document.body.appendChild(overlay);
        },

        renderQuestion() {
            const t = UI_TEXTS[state.lang];
            const body = document.getElementById('go-body');
            const level = getDeckLevels()[state.currentLevelIdx];
            const q = level.questions[state.currentQuestionIdx];

            const lvlName = level.name[state.lang] || level.name['en'] || 'Level';
            const progressNum = state.currentQuestionIdx + 1;
            const progressMax = level.questions.length;
            const globalNum = parseInt(level.range.split(/[–-]/)[0]) + state.currentQuestionIdx;

            const hasTwoSides = Boolean(q && q.c);
            let qText = '';

            if (hasTwoSides) {
                const sideData = hasTwoSides && !state.cardFlipped ? q.c : (q.a || q.c);
                qText = sideData[state.lang] || sideData['en'] || '...';
            } else {
                qText = q[state.lang] || q['en'] || '...';
            }

            qText = adaptText(qText, state.lang);

            const animClass = state.lastNavDir === 'prev' ? 'motion-slide-chain-prev' : 'motion-slide-chain';

            const cardBorderColor = state.cardFlipped ? 'var(--coral, #f07167)' : 'var(--game-accent, #E05A47)';
            const cardBgColor = state.cardFlipped ? 'var(--coral-light, #fdf0ed)' : 'var(--card-index-bg, #FFFDF9)';
            const sideBadge = hasTwoSides
                ? `<span style="background: ${state.cardFlipped ? 'var(--coral, #f07167)' : 'var(--game-accent, #E05A47)'}; color: white; padding: 4px 10px; border-radius: 50px; font-size: 0.75rem; font-weight: bold;">
                    ${state.cardFlipped ? t.back_badge : t.front_badge}
                   </span>`
                : '';

            let optionsHTML = '';
            let qOptionsObj = q.options;
            if (qOptionsObj && qOptionsObj[state.subgroup]) {
                const subObj = qOptionsObj[state.subgroup];
                const optList = subObj[state.lang] || subObj['en'] || [];
                const correctIdx = subObj.correct;

                optionsHTML = `
                    <div class="word-options" style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 1.5rem;" onclick="event.stopPropagation()">
                        ${optList.map((opt, oIdx) => {
                            let statusClass = '';
                            let statusStyle = '';
                            if (state.selectedAnswerIdx !== null) {
                                if (oIdx === correctIdx) {
                                    statusClass = 'correct';
                                    statusStyle = 'border-color: var(--green, #10B981); background: rgba(16,185,129,0.1); color: var(--green, #10B981); font-weight: bold;';
                                } else if (oIdx === state.selectedAnswerIdx) {
                                    statusClass = 'wrong';
                                    statusStyle = 'border-color: var(--game-accent); background: var(--game-accent-dim); color: var(--game-accent); text-decoration: line-through;';
                                } else {
                                    statusStyle = 'opacity: 0.6; pointer-events: none;';
                                }
                            }
                            return `
                                <button class="word-opt ${statusClass}" onclick="COSY_GAME.selectAnswer(${oIdx}, ${correctIdx})" style="padding: 12px; border-radius: 12px; border: 1px solid var(--border); font-size: 0.95rem; cursor: pointer; text-align: left; transition: all 0.2s; ${statusStyle}">
                                    ${esc(opt)}
                                </button>
                            `;
                        }).join('')}
                    </div>
                `;
            }

            body.innerHTML = `
                <div class="gameplay-screen" style="max-width: 620px; margin: 0 auto; padding: 1rem;">
                    <!-- Follow Along Remote Sync Bar -->
                    <div class="sync-bar">
                        <span>📲 Remote Session Sync</span>
                        <button class="sync-bar-btn" onclick="COSY_GAME.shareFollowAlong()">${t.share_btn}</button>
                    </div>

                    <div class="score-bar" style="display: flex; justify-content: space-between; margin-bottom: 1rem; background: var(--card-bg, rgba(255,255,255,0.7)); backdrop-filter: blur(12px); border: 1px solid var(--border); border-radius: 12px; padding: 10px 16px;">
                        <div style="text-align: left;">
                            <div style="font-size: 0.8rem; font-weight: 700; color: var(--game-accent, #E05A47); text-transform: uppercase;">${esc(lvlName)}</div>
                            <div style="font-size: 0.9rem; font-weight: 600; color: var(--ink-muted); margin-top: 2px;">
                                ${t.q_lbl} ${progressNum} ${t.q_of} ${progressMax}
                            </div>
                        </div>
                        <div style="text-align: right;">
                            <div style="font-size: 0.8rem; font-weight: 700; color: var(--ink-faint); text-transform: uppercase;">Global #</div>
                            <div style="font-size: 1.1rem; font-weight: 800; color: var(--ink); margin-top: 2px;">${globalNum}</div>
                        </div>
                    </div>

                    <!-- Rolodex Index Card Stack -->
                    <div class="rolodex-container">
                        <div class="rolodex-stack">
                            <div class="stack-card-bg-3"></div>
                            <div class="stack-card-bg-2"></div>
                            <div class="rolodex-card ${animClass}" onclick="COSY_GAME.toggleCardFlip()" style="background: ${cardBgColor}; border-color: ${cardBorderColor}; cursor: ${hasTwoSides ? 'pointer' : 'default'};">
                                <div class="projector-card-counter" style="display:none;">Card ${progressNum} of ${progressMax}</div>

                                <div class="index-card-tab">
                                    🗂️ ${esc(deck.title[state.lang])} ${sideBadge}
                                </div>

                                <div class="index-card-text">
                                    "${esc(qText)}"
                                </div>

                                ${hasTwoSides ? `<div style="font-size: 0.8rem; color: var(--ink-muted); font-weight: 600; letter-spacing: 0.05em; margin-bottom: 1rem;">${t.click_to_flip}</div>` : ''}

                                ${optionsHTML}

                                <div style="display: flex; justify-content: center; gap: 10px; margin-top: 1rem;" onclick="event.stopPropagation()">
                                    <button onclick="COSY_GAME.speakQuestion()" style="background: var(--game-accent-dim); border: none; border-radius: 50px; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 1.2rem; color: var(--game-accent);" title="Listen">
                                        🔊
                                    </button>
                                </div>
                            </div>
                        </div>

                        <!-- Touch gesture swipe hint & phone zones -->
                        <div class="phone-swipe-hint">
                            ${t.swipe_hint}
                        </div>

                        <div class="phone-nav-zones">
                            <button class="phone-nav-btn" onclick="COSY_GAME.prevQuestion()" ${state.currentQuestionIdx === 0 ? 'disabled style="opacity:0.5;"' : ''}>
                                ⬅ Prev Card
                            </button>
                            <button class="phone-nav-btn" onclick="COSY_GAME.nextQuestion()">
                                Next Card ➡
                            </button>
                        </div>
                    </div>

                    <div style="margin-bottom: 1.5rem; display: flex; justify-content: center;">
                        <button id="pass-btn" class="${state.passUsed ? 'btn-g-secondary' : 'btn-g-danger'}" onclick="COSY_GAME.usePass()" ${state.passUsed ? 'disabled' : ''} style="padding: 8px 16px; border-radius: 50px; font-size: 0.85rem; font-weight: 700; cursor: pointer; transition: background 0.2s;">
                            ${state.passUsed ? t.btn_pass : t.btn_pass_avail}
                        </button>
                    </div>

                    <div class="game-controls" style="display: flex; gap: 1rem; justify-content: space-between;">
                        <button class="btn-g-secondary" onclick="COSY_GAME.prevQuestion()" ${state.currentQuestionIdx === 0 ? 'disabled' : ''} style="flex: 1; padding: 12px; border-radius: 12px; font-weight: 700; cursor: pointer;">
                            ${t.btn_prev}
                        </button>
                        <button class="btn-g-secondary" onclick="COSY_GAME.goToLevels()" style="padding: 12px 18px; border-radius: 12px; font-weight: 700; cursor: pointer;">
                            ${t.btn_levels}
                        </button>
                        <button class="btn-g-primary" onclick="COSY_GAME.nextQuestion()" style="flex: 1; padding: 12px; border-radius: 12px; background: var(--game-accent, #E05A47); color: #fff; border: none; cursor: pointer; font-weight: 700;">
                            ${t.btn_next}
                        </button>
                    </div>
                </div>
            `;

            setupTouchSwipe();
        },

        speakQuestion() {
            const level = getDeckLevels()[state.currentLevelIdx];
            const q = level.questions[state.currentQuestionIdx];
            const hasTwoSides = Boolean(q && q.c);

            let qText = '';
            if (hasTwoSides) {
                const sideData = hasTwoSides && !state.cardFlipped ? q.c : (q.a || q.c);
                qText = sideData[state.lang] || sideData['en'] || '';
            } else {
                qText = q[state.lang] || q['en'] || '';
            }

            qText = adaptText(qText, state.lang);

            if (window.gameUtils && gameUtils.speak) {
                gameUtils.speak(qText, state.lang);
            }
        },

        usePass() {
            if (state.passUsed) return;
            state.passUsed = true;
            if (window.COSY && COSY.showToast) {
                COSY.showToast("Pass used for this evening 🤫");
            } else {
                alert("Pass used for this evening 🤫");
            }
            COSY_GAME.renderQuestion();
        },

        prevQuestion() {
            if (state.currentQuestionIdx > 0) {
                state.currentQuestionIdx--;
                state.cardFlipped = false;
                state.selectedAnswerIdx = null;
                state.lastNavDir = 'prev';
                COSY_GAME.renderQuestion();
            }
        },

        nextQuestion() {
            const level = getDeckLevels()[state.currentLevelIdx];
            if (state.currentQuestionIdx < level.questions.length - 1) {
                state.currentQuestionIdx++;
                state.cardFlipped = false;
                state.selectedAnswerIdx = null;
                state.lastNavDir = 'next';
                COSY_GAME.renderQuestion();
            } else {
                COSY_GAME.renderCompletion();
            }
        },

        renderCompletion() {
            const t = UI_TEXTS[state.lang];
            const body = document.getElementById('go-body');

            body.innerHTML = `
                <div class="completion-screen" style="max-width: 600px; margin: 0 auto; padding: 3rem 1rem; text-align: center;">
                    <div style="font-size: 4rem; margin-bottom: 1.5rem;">🎉</div>
                    <h2 style="font-family: Fraunces, serif; font-size: 2.2rem; margin-bottom: 1rem; color: var(--ink);">${t.completion_title}</h2>
                    <p style="color: var(--ink-muted); margin-bottom: 2rem; font-size: 1.1rem; line-height: 1.5;">${t.completion_desc}</p>

                    <p style="font-style: italic; color: var(--ink-faint); margin-bottom: 3rem; font-size: 0.95rem; line-height: 1.4;">
                        ${t.completion_footer}
                    </p>

                    <div style="display: flex; gap: 1rem; justify-content: center; max-width: 400px; margin: 0 auto;">
                        <button class="btn-g-secondary" onclick="COSY_GAME.goToLevels()" style="flex: 1; padding: 12px; border-radius: 12px; border: 1px solid var(--border); background: transparent; cursor: pointer; font-weight: 700;">
                            ${t.btn_levels}
                        </button>
                        <button class="btn-g-primary" onclick="COSY_GAME.reset()" style="flex: 1; padding: 12px; border-radius: 12px; background: var(--game-accent, #E05A47); color: #fff; border: none; cursor: pointer; font-weight: 700;">
                            Decks ↺
                        </button>
                    </div>
                </div>
            `;
        }
    };

    document.addEventListener('DOMContentLoaded', renderSetup);
})();
