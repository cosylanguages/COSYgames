/*
 * Examiner briefs for the Roleplay exam mode.
 *
 * The examiner card is the teaching aid: what to say, how to run the part, what
 * to listen for, and the follow-up questions. The student card repeats the task
 * and the timing; it is not an answer key.
 *
 * Keys match the `exam` values in COSYpractice `data/daily/<lang>/speaking.json`.
 * Part keys match the `part` values; the renderer falls back to the exam-level
 * hints when a part has no dedicated entry.
 *
 * Formats checked 2026-12-12:
 * IELTS Speaking: https://takeielts.britishcouncil.org/what-is-ielts/how-it-works/test-format/speaking
 * Cambridge English: https://www.cambridgeenglish.org/exams-and-tests/
 * DELF/DALF: https://www.france-education-international.fr/diplome/delf-tout-public
 * CILS: https://cils.unistrasi.it/
 * CELI: https://www.unistrapg.it/
 * TORFL: https://www.torflrussian.com/
 * Ellinomatheia: https://www.greek-language.gr/certification/
 * Trinity ISE: https://www.trinitycollege.com/qualifications/english-language/ISE
 * TOEFL iBT: https://www.ets.org/toefl/test-takers/ibt/about/content/speaking.html
 */
(function () {
    'use strict';

    var MARK = {
        ielts: ['Fluency and coherence', 'Lexical resource', 'Grammatical range and accuracy', 'Pronunciation'],
        cambridgeA2: ['Grammar and vocabulary', 'Pronunciation', 'Interactive communication', 'Global achievement'],
        cambridge: ['Grammar and vocabulary', 'Discourse management', 'Pronunciation', 'Interactive communication', 'Global achievement'],
        trinity: ['Communicative effectiveness', 'Interactive listening', 'Language control', 'Delivery'],
        toefl: ['Delivery', 'Language use', 'Topic development'],
        delf: ['Task fulfilment', 'Coherence and cohesion', 'Lexical range', 'Grammatical accuracy', 'Pronunciation'],
        cils: ['Communicative effectiveness', 'Morphosyntactic accuracy', 'Lexical range', 'Pronunciation and intonation'],
        celi: ['Communicative effectiveness', 'Accuracy', 'Range', 'Pronunciation'],
        torfl: ['Task fulfilment', 'Fluency', 'Grammar', 'Vocabulary', 'Pronunciation'],
        greek: ['Task fulfilment', 'Fluency', 'Grammar', 'Vocabulary', 'Pronunciation']
    };

    var GREEK_PARTS = {
        'Ενότητα 4 · Περιγραφή': {
            script: 'Ask the candidate to describe the place, person or scene in the prompt. Prompt for details: where it is, who is there, what is happening, and why it matters.',
            hints: [
                'Let the candidate describe before you ask for an opinion.',
                'Use short prompts such as «Τι βλέπετε;», «Πού βρίσκεται;», «Γιατί σας αρέσει;».',
                'If the candidate stops, point to one detail and ask about it.',
                'Keep the pace calm; this is a description, not a debate.'
            ],
            timing: 'About 2–3 minutes.'
        },
        'Ενότητα 4 · Περιγραφή εικόνας': {
            script: 'Show the picture and ask the candidate to describe it. Move from the whole scene to details, then ask for a personal reaction.',
            hints: [
                'Ask what is in the foreground, the background and the middle of the picture.',
                'Prompt for people, actions, place and atmosphere.',
                'Then ask «Τι σας κάνει εντύπωση;» or «Πώς νιώθετε βλέποντας αυτή την εικόνα;».',
                'Do not ask the candidate to read text inside the picture.'
            ],
            timing: 'About 2–3 minutes.'
        },
        'Ενότητα 4 · Ανάπτυξη θέσης': {
            script: 'Ask the candidate to develop the topic and give a personal position. Encourage reasons and examples.',
            hints: [
                'Ask «Γιατί;» and «Μπορείτε να δώσετε ένα παράδειγμα;».',
                'Ask for the opposite view: «Ποια θα ήταν η αντίθετη άποψη;».',
                'Let the candidate finish before you challenge the position.',
                'Keep the topic at the level shown on the card.'
            ],
            timing: 'About 3–4 minutes.'
        },
        'Ενότητα 4 · Αφήγηση': {
            script: 'Ask the candidate to tell the story in the prompt. Prompt for time, place, people, events and feelings.',
            hints: [
                'Use «Πότε έγινε;», «Ποιοι ήταν εκεί;», «Τι συνέβη μετά;».',
                'Ask how the candidate felt at the key moment.',
                'Do not interrupt the story to correct grammar; note errors for the assessor.',
                'Ask one short question about the meaning of the story at the end.'
            ],
            timing: 'About 2–3 minutes.'
        },
        'Ενότητα 4 · Διάλογος σε κατάσταση': {
            script: 'Set the situation and play the other role. Start the exchange naturally and let the candidate lead where possible.',
            hints: [
                'Stay in role; do not explain the task mid-dialogue.',
                'Use natural reactions: «Μάλιστα», «Λυπάμαι», «Τι θα θέλατε να κάνουμε;».',
                'Give the candidate a problem to solve, not a script to recite.',
                'If the candidate is stuck, repeat your last line more slowly.'
            ],
            timing: 'About 2–3 minutes.'
        },
        'Ενότητα 4 · Σύγκριση': {
            script: 'Ask the candidate to compare the two options in the prompt. Prompt for similarities, differences and a preference.',
            hints: [
                'Ask «Ποιο είναι καλύτερο για εσάς και γιατί;».',
                'Push for at least one similarity and one difference.',
                'Ask what would change the answer: «Θα αλλάζατε γνώμη αν…;».',
                'Keep both options visible in the prompt.'
            ],
            timing: 'About 3 minutes.'
        },
        'Ενότητα 4 · Ανάλυση': {
            script: 'Ask the candidate to analyse the topic: causes, effects and what matters most.',
            hints: [
                'Ask «Ποια είναι τα αίτια;» and «Ποιες είναι οι συνέπειες;».',
                'Ask the candidate to separate the main point from the details.',
                'Challenge one generalisation with a concrete counter-example.',
                'Do not let the answer become a list; ask for links between points.'
            ],
            timing: 'About 3–4 minutes.'
        },
        'Ενότητα 4 · Αξιολόγηση': {
            script: 'Ask the candidate to evaluate the claim in the prompt. They should weigh arguments for and against, then take a position.',
            hints: [
                'Ask «Ποια επιχειρήματα είναι πιο δυνατά και γιατί;».',
                'Ask the candidate to name the weakest point in their own position.',
                'Use «Σε ποιες συνθήκες θα ίσχυε το αντίθετο;».',
                'Keep the evaluation balanced before asking for a final view.'
            ],
            timing: 'About 4 minutes.'
        },
        'Ενότητα 4 · Σύνθεση και σχολιασμός': {
            script: 'Ask the candidate to bring the ideas together and comment on them. They should show how the parts relate.',
            hints: [
                'Ask «Πώς συνδέονται αυτά τα σημεία;».',
                'Ask for a short synthesis before the commentary.',
                'Prompt for the consequence of the synthesis: «Τι σημαίνει αυτό για…;».',
                'Do not accept a summary without a comment.'
            ],
            timing: 'About 4 minutes.'
        },
        'Ενότητα 4 · Αντίκρουση': {
            script: 'Ask the candidate to challenge the assumptions behind the topic. They should question the premise, not just disagree.',
            hints: [
                'Ask «Ποιες παραδοχές κρύβονται πίσω από αυτό;».',
                'Ask the candidate to steel-man the opposite view before rejecting it.',
                'Use «Τι θα άλλαζε αν η παραδοχή ήταν λάθος;».',
                'Keep the challenge focused on the argument, not the person.'
            ],
            timing: 'About 4 minutes.'
        },
        'Ενότητα 4 · Διατύπωση άποψης': {
            script: 'Ask the candidate to state a clear position and justify it. They should show why the issue is not simple.',
            hints: [
                'Ask for the position in one sentence before the reasons.',
                'Ask «Ποιο είναι το πιο δύσκολο σημείο;».',
                'Prompt for an example and a counter-example.',
                'Ask the candidate to qualify the position rather than overstate it.'
            ],
            timing: 'About 3–4 minutes.'
        },
        'Ενότητα 4 · Πρόταση': {
            script: 'Ask the candidate to propose an original interpretation or solution, then test it against objections.',
            hints: [
                'Ask for the proposal in one sentence.',
                'Ask «Ποια είναι τα δύο πιο δυνατά αντεπιχειρήματα;».',
                'Ask the candidate to answer those objections.',
                'Accept a provisional answer if it is well argued.'
            ],
            timing: 'About 4 minutes.'
        },
        'Ενότητα 4 · Προφορική εξέταση': {
            script: 'Run the oral task shown on the card. Greet the candidate, explain the task briefly, and let them speak.',
            hints: [
                'Read the task and the follow-up questions as written.',
                'Give the candidate time to answer; do not correct during the task.',
                'Use the follow-ups to extend the conversation.',
                'Note strengths and errors for the assessor.'
            ],
            timing: 'Follow the time on the card.'
        }
    };

    function greek(level, examiner) {
        return {
            examiner: examiner,
            marking: MARK.greek,
            parts: GREEK_PARTS
        };
    }

    window.COSY_ROLEPLAY_EXAM_BRIEFS = {
        'IELTS': {
            examiner: 'You are the IELTS Speaking examiner. The test lasts 11–14 minutes, is recorded, and is marked on four equally weighted criteria.',
            marking: MARK.ielts,
            parts: {
                'Part 1 · Introduction and interview': {
                    script: 'Check the candidate’s identity. Introduce yourself and ask three or four questions about familiar topics: home, work or study, free time and family.',
                    hints: [
                        'Ask one short question at a time and let the candidate finish.',
                        'Add a simple «Why?» or «How often?» to extend an answer.',
                        'Do not correct errors during the test; note them for the assessor.',
                        'Move on after two or three answers so the part stays within 4–5 minutes.'
                    ],
                    timing: 'Part 1: 4–5 minutes.'
                },
                'Part 2 · Long turn (cue card)': {
                    script: 'Give the candidate the cue card, paper and a pencil. Say: «You have one minute to make notes. Then speak for one to two minutes.» Do not interrupt.',
                    hints: [
                        'Use the prompts on the card as the structure; do not add a new topic.',
                        'After one minute, invite the candidate to begin.',
                        'If they stop before one minute, wait a few seconds, then prompt gently.',
                        'Ask one or two short rounding-off questions at the end.'
                    ],
                    timing: 'Part 2: 3–4 minutes including 1 minute preparation.',
                    prep: '1 minute',
                    student: ['You have one minute to make notes.', 'Speak for one to two minutes.']
                },
                'Part 3 · Discussion': {
                    script: 'Ask four to seven abstract questions linked to the Part 2 topic. Push for comparison, speculation and justification.',
                    hints: [
                        'Use «Why?», «How might this change?», «What are the advantages?».',
                        'Let the candidate develop an idea before you move on.',
                        'Challenge politely: «But what about…?».',
                        'Keep the discussion abstract, not a report of personal experience.'
                    ],
                    timing: 'Part 3: 4–5 minutes.'
                }
            }
        },

        'Cambridge A2 Key': {
            examiner: 'You are the A2 Key speaking examiner. The test is 8–10 minutes in pairs. Smile, speak slowly and clearly, and give the candidate time to answer.',
            marking: MARK.cambridgeA2,
            parts: {
                'Part 1 · Interview': {
                    script: 'Greet the candidate. Ask their name, where they live, family, school or work, and free-time interests. Use short, concrete questions.',
                    hints: [
                        'Ask one question at a time and let the candidate finish.',
                        'Use «What?», «Where?», «When?», «Who?» rather than abstract «Why?».',
                        'If the candidate is stuck, repeat more slowly or offer a choice.',
                        'Do not correct errors during the test.'
                    ],
                    timing: 'Part 1: 3–4 minutes.'
                },
                'Part 2 · Collaborative task': {
                    script: 'Show the picture or task. Explain that you will discuss it together. Ask what the candidate can see, then ask them to choose and explain.',
                    hints: [
                        'Use the prompt as the task; do not add a new topic.',
                        'Ask «Why?» and «What about you?» to extend answers.',
                        'Let the candidate lead where possible; prompt only when they stop.',
                        'Keep the exchange friendly and concrete.'
                    ],
                    timing: 'Part 2: 5–6 minutes.'
                }
            }
        },

        'Cambridge B1 Preliminary': {
            examiner: 'You are the B1 Preliminary speaking examiner. The test is 10–12 minutes in pairs and has four parts.',
            marking: MARK.cambridge,
            parts: {
                'Part 1 · Interview': {
                    script: 'Ask personal information and everyday questions: home, school or work, hobbies, holidays.',
                    hints: ['Keep questions short and personal.', 'Ask one follow-up to extend an answer.', 'Do not correct during the test.'],
                    timing: 'Part 1: 2–3 minutes.'
                },
                'Part 2 · Extended turn': {
                    script: 'Give the candidate a photograph. Ask them to describe it, then ask one follow-up question about it.',
                    hints: ['Ask what they can see, where it is and what is happening.', 'Then ask a personal question linked to the photo.', 'Let the candidate speak without interruption.'],
                    timing: 'Part 2: about 3 minutes.'
                },
                'Part 3 · Collaborative task': {
                    script: 'Give the candidate a task with options. Discuss the options together and ask them to decide.',
                    hints: ['Ask for reasons for each choice.', 'Use «What do you think?» and «Why?».', 'Let the candidate lead the decision where possible.'],
                    timing: 'Part 3: about 4 minutes.'
                },
                'Part 4 · Discussion': {
                    script: 'Ask questions linked to the Part 3 topic. Move from personal experience to a wider view.',
                    hints: ['Ask for opinions and reasons.', 'Use «Do you think…?» and «Why?».', 'Keep the questions at B1 level.'],
                    timing: 'Part 4: about 3 minutes.'
                }
            }
        },

        'Cambridge B2 First': {
            examiner: 'You are the B2 First speaking examiner. The test is 14 minutes in pairs and has four parts.',
            marking: MARK.cambridge,
            parts: {
                'Part 1 · Interview': {
                    script: 'Ask personal and general questions about the candidate’s life, interests and plans.',
                    hints: ['Ask one or two follow-ups per topic.', 'Let the candidate answer fully before moving on.', 'Do not correct during the test.'],
                    timing: 'Part 1: 2 minutes.'
                },
                'Part 2 · Long turn': {
                    script: 'Give the candidate two photographs. Ask them to compare the photos and answer the question above them. The second candidate comments briefly.',
                    hints: ['Give the candidate about one minute.', 'Prompt for comparison, not just description.', 'Ask the second candidate a short comment question.'],
                    timing: 'Part 2: about 4 minutes.'
                },
                'Part 3 · Collaborative task': {
                    script: 'Give the candidate a mind map with a question and options. Discuss the options together and reach a decision.',
                    hints: ['Ask for reasons and examples.', 'Use «What do you think?» and «Shall we…?».', 'Let the candidates interact with each other, not only with you.'],
                    timing: 'Part 3: about 4 minutes.'
                },
                'Part 4 · Discussion': {
                    script: 'Ask abstract questions linked to the Part 3 topic. Push for opinions, comparison and speculation.',
                    hints: ['Use «Why?», «What might happen if…?», «How does this compare with…?».', 'Let the candidate develop the answer.', 'Challenge politely with a counter-example.'],
                    timing: 'Part 4: about 4 minutes.'
                }
            }
        },

        'Cambridge C1 Advanced': {
            examiner: 'You are the C1 Advanced speaking examiner. The test is 15 minutes in pairs and has four parts.',
            marking: MARK.cambridge,
            parts: {
                'Part 1 · Interview': {
                    script: 'Ask personal and general questions. Encourage the candidate to expand beyond one sentence.',
                    hints: ['Ask for reasons and examples.', 'Use «Why?» and «What do you mean?».', 'Do not correct during the test.'],
                    timing: 'Part 1: 2 minutes.'
                },
                'Part 2 · Long turn': {
                    script: 'Give the candidate three photographs. Ask them to compare two and answer the question. The second candidate comments briefly.',
                    hints: ['Give the candidate about one minute.', 'Prompt for comparison, speculation and evaluation.', 'Ask the second candidate a short comment question.'],
                    timing: 'Part 2: about 4 minutes.'
                },
                'Part 3 · Collaborative task': {
                    script: 'Give the candidate a task with a decision. Discuss the options together and decide.',
                    hints: ['Ask for reasons and trade-offs.', 'Use «What do you think?» and «What would you prioritise?».', 'Let the candidates interact with each other.'],
                    timing: 'Part 3: about 4 minutes.'
                },
                'Part 4 · Discussion': {
                    script: 'Ask abstract questions linked to the Part 3 topic. Push for nuanced positions and justification.',
                    hints: ['Use «To what extent…?», «What might be the consequences?», «How would you justify…?».', 'Ask the candidate to qualify a claim.', 'Challenge politely with a counter-example.'],
                    timing: 'Part 4: about 5 minutes.'
                }
            }
        },

        'Cambridge C2 Proficiency': {
            examiner: 'You are the C2 Proficiency speaking examiner. The test is 16 minutes in pairs and has three parts.',
            marking: MARK.cambridge,
            parts: {
                'Part 1 · Interview': {
                    script: 'Ask personal and general questions. Expect developed, precise answers.',
                    hints: ['Ask for reasons and examples.', 'Use «Why?» and «Could you expand on that?».', 'Do not correct during the test.'],
                    timing: 'Part 1: 2 minutes.'
                },
                'Part 2 · Collaborative task': {
                    script: 'Give the candidate a task with a decision. Discuss the options together and decide.',
                    hints: ['Ask for reasons and trade-offs.', 'Use «What would you prioritise?» and «Why?».', 'Let the candidates interact with each other.'],
                    timing: 'Part 2: about 4 minutes.'
                },
                'Part 3 · Long turn and follow-up': {
                    script: 'Give the candidate a topic. They speak for about two minutes, then answer follow-up questions.',
                    hints: ['Give the candidate time to organise the long turn.', 'Ask follow-ups that test precision and nuance.', 'Do not interrupt the long turn.'],
                    timing: 'Part 3: about 4 minutes.'
                }
            }
        },

        'TOEFL iBT': {
            examiner: 'You are the TOEFL iBT speaking rater. Responses are recorded and scored on delivery, language use and topic development.',
            marking: MARK.toefl,
            parts: {
                'Task 1 · Independent speaking': {
                    script: 'Present two options. The candidate has 15 seconds to prepare and 45 seconds to speak.',
                    hints: ['Read the prompt exactly as written.', 'Do not add a third option.', 'Keep to the 15-second preparation and 45-second response.'],
                    timing: '15 seconds preparation; 45 seconds speaking.',
                    prep: '15 seconds',
                    student: ['15 seconds to prepare.', '45 seconds to speak.']
                },
                'Task 2 · Read–Listen–Speak': {
                    script: 'The candidate reads a short passage, listens to a related recording, then speaks for 60 seconds.',
                    hints: ['Do not paraphrase the reading or lecture.', 'Prompt the candidate to summarise the relationship between the two sources.', 'Keep to 60 seconds.'],
                    timing: 'About 30 seconds preparation; 60 seconds speaking.',
                    prep: '30 seconds',
                    student: ['Summarise the reading and the recording.', 'Speak for 60 seconds.']
                },
                'Task 3 · Read–Listen–Speak': {
                    script: 'The candidate reads a short passage, listens to a related recording, then speaks for 60 seconds.',
                    hints: ['Focus on how the lecture illustrates or challenges the reading.', 'Do not ask for a personal opinion.', 'Keep to 60 seconds.'],
                    timing: 'About 30 seconds preparation; 60 seconds speaking.',
                    prep: '30 seconds',
                    student: ['Explain how the recording relates to the reading.', 'Speak for 60 seconds.']
                },
                'Task 4 · Listen–Speak': {
                    script: 'The candidate listens to a short lecture, then speaks for 60 seconds.',
                    hints: ['Ask the candidate to summarise the lecture’s main points.', 'Do not require reading.', 'Keep to 60 seconds.'],
                    timing: 'About 20 seconds preparation; 60 seconds speaking.',
                    prep: '20 seconds',
                    student: ['Summarise the lecture.', 'Speak for 60 seconds.']
                }
            }
        },

        'Trinity ISE': {
            examiner: 'You are the Trinity ISE examiner. The interview is one-to-one: a Topic task and a Conversation task, plus a Collaborative task at some levels.',
            marking: MARK.trinity,
            parts: {
                'Topic task': {
                    script: 'The candidate has prepared a topic. Ask questions, follow up on their points, and let them lead where possible. At ISE III and IV they give a short presentation first.',
                    hints: ['Use the candidate’s notes or topic form to ask about specific points.', 'Ask for opinions, reasons and examples.', 'Do not let the topic become a memorised speech; ask follow-up questions.'],
                    timing: 'About 4–8 minutes depending on the ISE level.'
                },
                'Conversation task': {
                    script: 'Choose a subject area from the ISE list and start a conversation. Elicit the language functions of the level.',
                    hints: ['Ask open questions that require explanation, opinion or speculation.', 'Let the candidate initiate where possible.', 'Keep the conversation natural, not an interrogation.'],
                    timing: 'About 2–4 minutes depending on the ISE level.'
                },
                'Collaborative task': {
                    script: 'Work through a scenario with the candidate. Ask them to lead the discussion and make suggestions.',
                    hints: ['Let the candidate ask you questions too.', 'Prompt for advantages, disadvantages and a decision.', 'Stay in the scenario.'],
                    timing: 'About 4 minutes.'
                }
            }
        },

        'ECPE': {
            examiner: 'You are the ECPE speaking examiner. The test has four parts: interview, presentation with options, extended discussion and expressing opinions.',
            marking: ['Fluency', 'Coherence', 'Vocabulary', 'Grammar', 'Pronunciation', 'Task fulfilment'],
            parts: {
                'Part 2 · Presentation with options': {
                    script: 'Give the candidate a prompt with options. They prepare briefly and present a position.',
                    hints: ['Give the candidate time to organise the presentation.', 'Ask for reasons and examples.', 'Do not interrupt the presentation.'],
                    timing: 'About 2–3 minutes.'
                },
                'Part 3 · Extended discussion': {
                    script: 'Discuss the topic with the candidate. Ask for reasons, examples and consequences.',
                    hints: ['Use «Why?», «What might happen if…?», «How does this compare with…?».', 'Let the candidate develop the answer.', 'Challenge politely.'],
                    timing: 'About 3–4 minutes.'
                },
                'Part 4 · Expressing opinions': {
                    script: 'Ask for a personal opinion on a related issue. Push for justification and qualification.',
                    hints: ['Ask «To what extent do you agree?».', 'Ask the candidate to consider the opposite view.', 'Keep the exchange at C1/C2 level.'],
                    timing: 'About 2–3 minutes.'
                }
            }
        },

        'DELF A2': {
            examiner: 'You are the DELF A2 examiner. The oral has three parts: guided interview, monologue and interaction. It lasts 6–8 minutes after 10 minutes’ preparation.',
            marking: MARK.delf,
            parts: {
                'Part 1 · Entretien dirigé': {
                    script: 'Ask simple personal questions: name, family, home, work or studies, hobbies.',
                    hints: ['Ask one question at a time.', 'Use short, concrete questions.', 'Do not correct during the test.'],
                    timing: 'About 2 minutes.'
                },
                'Part 2 · Monologue suivi': {
                    script: 'Ask the candidate to talk about a familiar topic for one to two minutes.',
                    hints: ['Give the topic clearly.', 'Prompt with «Pourquoi?» and «Par exemple?».', 'Let the candidate finish.'],
                    timing: 'About 2 minutes.'
                },
                'Part 3 · Exercice en interaction': {
                    script: 'Set a simple everyday situation (shop, station, doctor). Play the other role.',
                    hints: ['Stay in role.', 'Give the candidate a problem to solve.', 'Use natural, simple reactions.'],
                    timing: 'About 2–3 minutes.'
                }
            }
        },

        'DELF B1': {
            examiner: 'You are the DELF B1 examiner. The oral has three parts: guided interview, monologue and expression of a point of view. It lasts about 15 minutes after 10 minutes’ preparation.',
            marking: MARK.delf,
            parts: {
                'Part 1 · Entretien dirigé': {
                    script: 'Ask personal questions about the candidate’s life, studies, work and interests.',
                    hints: ['Ask one or two follow-ups per topic.', 'Let the candidate expand.', 'Do not correct during the test.'],
                    timing: 'About 3 minutes.'
                },
                'Part 2 · Monologue suivi': {
                    script: 'Ask the candidate to talk about a topic for two to three minutes.',
                    hints: ['Give the topic clearly.', 'Prompt for reasons and examples.', 'Let the candidate finish.'],
                    timing: 'About 3 minutes.'
                },
                'Part 3 · Expression d\'un point de vue': {
                    script: 'Give the candidate a short document. They react, give an opinion and defend it.',
                    hints: ['Ask the candidate to identify the theme first.', 'Ask for their position and reasons.', 'Challenge politely with a counter-argument.'],
                    timing: 'About 5–6 minutes.'
                },
                'Part 2 · Exercice en interaction': {
                    script: 'Set a short interaction task linked to the topic. Play the other role.',
                    hints: ['Stay in role.', 'Give the candidate a clear goal.', 'Use natural reactions.'],
                    timing: 'About 3 minutes.'
                }
            }
        },

        'DELF B2': {
            examiner: 'You are the DELF B2 examiner. The oral has two parts: a defended monologue and a debate. It lasts about 20 minutes after 30 minutes’ preparation.',
            marking: MARK.delf,
            parts: {
                'Part 1 · Monologue suivi': {
                    script: 'The candidate reads a short document, identifies the theme, frames a problématique, announces a plan and defends a viewpoint for 5–7 minutes.',
                    hints: ['Let the candidate present the whole argument before you intervene.', 'Note the plan and the examples.', 'Do not correct during the monologue.'],
                    timing: '5–7 minutes.'
                },
                'Part 2 · Débat': {
                    script: 'Challenge the candidate’s position. Ask them to qualify, defend and extend their ideas.',
                    hints: ['Use «Mais alors…?», «Comment expliquez-vous…?», «N’est-ce pas contradictoire?».', 'Let the candidate respond fully.', 'Keep the debate focused on the argument.'],
                    timing: 'About 10–13 minutes.'
                }
            }
        },

        'DALF C1': {
            examiner: 'You are the DALF C1 examiner. The oral has an exposé and a debate with the jury. It lasts up to 30 minutes after one hour’s preparation.',
            marking: MARK.delf,
            parts: {
                'Part 1 · Exposé': {
                    script: 'The candidate presents a synthesis of the dossier and a personal argument.',
                    hints: ['Let the candidate present the whole exposé.', 'Note the structure, the sources and the personal position.', 'Do not interrupt.'],
                    timing: 'About 10 minutes.'
                },
                'Part 2 · Débat': {
                    script: 'Question the candidate’s argument. Test the limits of the position and ask for justification.',
                    hints: ['Use «Sur quoi vous appuyez-vous?», «Que répondez-vous à…?», «Quelles sont les limites de votre analyse?».', 'Push for nuance.', 'Keep the exchange academic but humane.'],
                    timing: 'About 15–20 minutes.'
                },
                'Part 2 · Entretien': {
                    script: 'Question the candidate on the dossier and their argument.',
                    hints: ['Ask for clarification and justification.', 'Test the evidence behind the claims.', 'Keep the exchange academic but humane.'],
                    timing: 'About 15–20 minutes.'
                }
            }
        },

        'DALF C2': {
            examiner: 'You are the DALF C2 examiner. The oral includes a report on an audio document, a personal development and a debate. It lasts up to 30 minutes after one hour’s preparation.',
            marking: MARK.delf,
            parts: {
                'Part 1 · Compte rendu': {
                    script: 'The candidate reports on the audio document: main points, structure and implications.',
                    hints: ['Let the candidate report without interruption.', 'Note the accuracy of the report.', 'Ask one clarifying question at the end.'],
                    timing: 'About 5–8 minutes.'
                },
                'Part 2 · Développement argumenté': {
                    script: 'The candidate develops a personal argument on the issue raised by the document.',
                    hints: ['Let the candidate develop the argument.', 'Ask for evidence and nuance.', 'Do not interrupt the development.'],
                    timing: 'About 8–10 minutes.'
                },
                'Part 3 · Débat': {
                    script: 'Debate with the candidate. Challenge the position and test its limits.',
                    hints: ['Use «Quelles sont les limites de cette position?», «Que répondez-vous à…?».', 'Push for precision.', 'Keep the exchange at C2 level.'],
                    timing: 'About 10–12 minutes.'
                }
            }
        },

        'TCF': {
            examiner: 'You are the TCF speaking examiner. The oral has three tasks: guided interview, interaction and expression of a point of view.',
            marking: MARK.delf,
            parts: {
                'Tâche 1 · Entretien dirigé': {
                    script: 'Ask personal questions about the candidate’s life, studies, work and interests.',
                    hints: ['Ask one question at a time.', 'Let the candidate expand.', 'Do not correct during the test.'],
                    timing: 'About 2 minutes.'
                },
                'Tâche 2 · Exercice en interaction': {
                    script: 'Set an everyday situation and play the other role.',
                    hints: ['Stay in role.', 'Give the candidate a clear goal.', 'Use natural reactions.'],
                    timing: 'About 3–4 minutes.'
                },
                'Tâche 3 · Expression d\'un point de vue': {
                    script: 'Ask the candidate to give and defend an opinion on the topic.',
                    hints: ['Ask for a clear position first.', 'Prompt for reasons and examples.', 'Challenge politely with a counter-argument.'],
                    timing: 'About 4–5 minutes.'
                }
            }
        },

        'CILS A2': {
            examiner: 'You are the CILS A2 examiner. The oral has a dialogue and a monologue and is recorded.',
            marking: MARK.cils,
            parts: {
                'Parte 1 · Dialogo con l\'esaminatore': {
                    script: 'Start a simple conversation on the chosen topic. Ask short, concrete questions.',
                    hints: ['Ask one question at a time.', 'Use everyday situations.', 'Do not correct during the test.'],
                    timing: 'About 2–3 minutes.'
                },
                'Parte 2 · Monologo': {
                    script: 'Ask the candidate to speak for about one and a half minutes on the topic or picture.',
                    hints: ['Give the topic clearly.', 'Prompt with «Perché?» and «Per esempio?».', 'Let the candidate finish.'],
                    timing: 'About 1.5–2 minutes.'
                },
                'Parte 3 · Interazione': {
                    script: 'Set an everyday situation and play the other role.',
                    hints: ['Stay in role.', 'Give the candidate a clear goal.', 'Use natural, simple reactions.'],
                    timing: 'About 2–3 minutes.'
                }
            }
        },

        'CILS B1': {
            examiner: 'You are the CILS B1 examiner. The oral has a dialogue and a monologue and is recorded.',
            marking: MARK.cils,
            parts: {
                'Parte 1 · Dialogo con l\'esaminatore': {
                    script: 'Start a conversation on the chosen topic. Ask follow-up questions.',
                    hints: ['Ask for reasons and examples.', 'Let the candidate expand.', 'Do not correct during the test.'],
                    timing: 'About 2–3 minutes.'
                },
                'Parte 2 · Monologo': {
                    script: 'Ask the candidate to speak for about two minutes on the topic or picture.',
                    hints: ['Give the topic clearly.', 'Prompt for structure and examples.', 'Let the candidate finish.'],
                    timing: 'About 2 minutes.'
                },
                'Parte 3 · Interazione': {
                    script: 'Set a situation and play the other role.',
                    hints: ['Stay in role.', 'Give the candidate a problem to solve.', 'Use natural reactions.'],
                    timing: 'About 2–3 minutes.'
                },
                'Parte 3 · Argomentazione': {
                    script: 'Ask the candidate to argue a position on the topic.',
                    hints: ['Ask for a clear position first.', 'Prompt for reasons and examples.', 'Challenge politely with a counter-argument.'],
                    timing: 'About 2–3 minutes.'
                }
            }
        },

        'CILS B2': {
            examiner: 'You are the CILS B2 examiner. The oral has a dialogue and a monologue and is recorded.',
            marking: MARK.cils,
            parts: {
                'Parte 2 · Monologo': {
                    script: 'Ask the candidate to speak for about two minutes on the topic or picture.',
                    hints: ['Give the topic clearly.', 'Prompt for structure, reasons and examples.', 'Let the candidate finish.'],
                    timing: 'About 2 minutes.'
                },
                'Parte 3 · Argomentazione': {
                    script: 'Ask the candidate to argue a position on the topic.',
                    hints: ['Ask for a clear position first.', 'Prompt for evidence and counter-arguments.', 'Challenge politely.'],
                    timing: 'About 2–3 minutes.'
                }
            }
        },

        'CILS C1': {
            examiner: 'You are the CILS C1 examiner. The oral has a dialogue and a monologue and is recorded.',
            marking: MARK.cils,
            parts: {
                'Parte 2 · Monologo': {
                    script: 'Ask the candidate to speak for about two minutes on the topic or picture.',
                    hints: ['Give the topic clearly.', 'Prompt for structure, nuance and examples.', 'Let the candidate finish.'],
                    timing: 'About 2 minutes.'
                },
                'Parte 3 · Argomentazione': {
                    script: 'Ask the candidate to argue a position on the topic.',
                    hints: ['Ask for a clear position first.', 'Prompt for evidence, counter-arguments and consequences.', 'Challenge politely.'],
                    timing: 'About 2–3 minutes.'
                }
            }
        },

        'CILS C2': {
            examiner: 'You are the CILS C2 examiner. The oral has a dialogue and a monologue and is recorded.',
            marking: MARK.cils,
            parts: {
                'Parte 2 · Monologo': {
                    script: 'Ask the candidate to speak for about two minutes on the topic or picture.',
                    hints: ['Give the topic clearly.', 'Prompt for structure, nuance and a personal interpretation.', 'Let the candidate finish.'],
                    timing: 'About 2 minutes.'
                },
                'Parte 3 · Argomentazione': {
                    script: 'Ask the candidate to argue a position on the topic.',
                    hints: ['Ask for a clear position first.', 'Prompt for evidence, counter-arguments and consequences.', 'Challenge politely and expect nuance.'],
                    timing: 'About 2–3 minutes.'
                }
            }
        },

        'CELI 1': {
            examiner: 'You are the CELI 1 examiner. The oral includes a guided conversation, a monologue and a role-play or picture description.',
            marking: MARK.celi,
            parts: {
                'Prova orale · Dialogo': {
                    script: 'Start a simple conversation about the candidate’s life and everyday topics.',
                    hints: ['Ask one question at a time.', 'Use concrete situations.', 'Do not correct during the test.'],
                    timing: 'About 2–3 minutes.'
                },
                'Prova orale · Monologo': {
                    script: 'Ask the candidate to describe or narrate a familiar topic.',
                    hints: ['Give the topic clearly.', 'Prompt with «Perché?» and «Per esempio?».', 'Let the candidate finish.'],
                    timing: 'About 1–2 minutes.'
                },
                'Prova orale · Interazione': {
                    script: 'Set an everyday situation and play the other role.',
                    hints: ['Stay in role.', 'Give the candidate a clear goal.', 'Use natural, simple reactions.'],
                    timing: 'About 2–3 minutes.'
                }
            }
        },

        'CELI 2': {
            examiner: 'You are the CELI 2 examiner. The oral includes a guided conversation, a monologue and a role-play or picture description.',
            marking: MARK.celi,
            parts: {
                'Prova orale · Dialogo': {
                    script: 'Start a conversation about the candidate’s life, studies, work and interests.',
                    hints: ['Ask one or two follow-ups per topic.', 'Let the candidate expand.', 'Do not correct during the test.'],
                    timing: 'About 2–3 minutes.'
                },
                'Prova orale · Monologo': {
                    script: 'Ask the candidate to describe or narrate a topic for one to two minutes.',
                    hints: ['Give the topic clearly.', 'Prompt for reasons and examples.', 'Let the candidate finish.'],
                    timing: 'About 1–2 minutes.'
                },
                'Prova orale · Interazione': {
                    script: 'Set a situation and play the other role.',
                    hints: ['Stay in role.', 'Give the candidate a problem to solve.', 'Use natural reactions.'],
                    timing: 'About 2–3 minutes.'
                }
            }
        },

        'CELI 5': {
            examiner: 'You are the CELI 5 examiner. The oral includes a critical argumentation task.',
            marking: MARK.celi,
            parts: {
                'Prova orale · Argomentazione critica': {
                    script: 'Ask the candidate to argue a position and respond to counter-arguments.',
                    hints: ['Ask for a clear position first.', 'Prompt for evidence, nuance and consequences.', 'Challenge politely and expect a sustained argument.'],
                    timing: 'About 4–5 minutes.'
                }
            }
        },

        'ТБУ': {
            examiner: 'You are the ТБУ (TBL A2) examiner. The oral includes a conversation, a monologue, a role-play and a dialogue.',
            marking: MARK.torfl,
            parts: {
                'Задание 1 · Беседа по теме': {
                    script: 'Ask simple questions on the topic. Keep the questions short and concrete.',
                    hints: ['Ask one question at a time.', 'Let the candidate finish.', 'Do not correct during the test.'],
                    timing: 'About 2–3 minutes.'
                },
                'Задание 2 · Монолог': {
                    script: 'Ask the candidate to speak for one to two minutes on the topic.',
                    hints: ['Give the topic clearly.', 'Prompt with «Почему?» and «Например?».', 'Let the candidate finish.'],
                    timing: 'About 1–2 minutes.'
                },
                'Задание 2 · Монолог по картинке': {
                    script: 'Ask the candidate to describe the picture and say what is happening.',
                    hints: ['Ask what is in the picture, who is there and what they are doing.', 'Prompt for a personal reaction.', 'Let the candidate finish.'],
                    timing: 'About 1–2 minutes.'
                },
                'Задание 3 · Ролевая игра': {
                    script: 'Set a situation and play the other role.',
                    hints: ['Stay in role.', 'Give the candidate a clear goal.', 'Use natural, simple reactions.'],
                    timing: 'About 2–3 minutes.'
                },
                'Задание 4 · Диалог по ситуации': {
                    script: 'Start a dialogue based on the situation. Respond naturally and keep it going.',
                    hints: ['Stay in role.', 'Give the candidate a problem to solve.', 'Use natural reactions.'],
                    timing: 'About 2–3 minutes.'
                }
            }
        },

        'ТРКИ-1': {
            examiner: 'You are the ТРКИ-1 (TORFL-I, B1) examiner. The oral includes a monologue, a conversation and a role-play.',
            marking: MARK.torfl,
            parts: {
                'Задание 1 · Монолог по теме': {
                    script: 'Ask the candidate to speak for two to three minutes on the topic.',
                    hints: ['Give the topic clearly.', 'Prompt for structure, reasons and examples.', 'Let the candidate finish.'],
                    timing: 'About 2–3 minutes.'
                },
                'Задание 2 · Беседа по теме': {
                    script: 'Discuss the topic with the candidate. Ask for reasons and examples.',
                    hints: ['Use «Почему?», «Приведите пример», «Что вы думаете?».', 'Let the candidate expand.', 'Do not correct during the test.'],
                    timing: 'About 3–4 minutes.'
                },
                'Задание 2 · Дискуссия': {
                    script: 'Discuss the topic and ask the candidate to defend a position.',
                    hints: ['Ask for a clear position first.', 'Prompt for evidence and counter-arguments.', 'Challenge politely.'],
                    timing: 'About 3–4 minutes.'
                },
                'Задание 3 · Ролевая игра': {
                    script: 'Set a situation and play the other role.',
                    hints: ['Stay in role.', 'Give the candidate a clear goal.', 'Use natural reactions.'],
                    timing: 'About 2–3 minutes.'
                }
            }
        },

        'ТРКИ-2': {
            examiner: 'You are the ТРКИ-2 (TORFL-II, B2) examiner. The oral includes a monologue and a discussion.',
            marking: MARK.torfl,
            parts: {
                'Задание 1 · Монолог по теме': {
                    script: 'Ask the candidate to speak for two to three minutes on the topic.',
                    hints: ['Give the topic clearly.', 'Prompt for structure, reasons and examples.', 'Let the candidate finish.'],
                    timing: 'About 2–3 minutes.'
                },
                'Задание 2 · Дискуссия': {
                    script: 'Discuss the topic and ask the candidate to defend a position.',
                    hints: ['Ask for a clear position first.', 'Prompt for evidence, counter-arguments and consequences.', 'Challenge politely.'],
                    timing: 'About 4–5 minutes.'
                }
            }
        },

        'ТРКИ-3': {
            examiner: 'You are the ТРКИ-3 (TORFL-III, C1) examiner. The oral includes a monologue, a discussion and an extended statement.',
            marking: MARK.torfl,
            parts: {
                'Задание 1 · Монолог по теме': {
                    script: 'Ask the candidate to speak for two to three minutes on the topic.',
                    hints: ['Give the topic clearly.', 'Prompt for structure, nuance and examples.', 'Let the candidate finish.'],
                    timing: 'About 2–3 minutes.'
                },
                'Задание 2 · Дискуссия': {
                    script: 'Discuss the topic and ask the candidate to defend a position.',
                    hints: ['Ask for a clear position first.', 'Prompt for evidence, counter-arguments and consequences.', 'Challenge politely.'],
                    timing: 'About 4–5 minutes.'
                },
                'Задание 3 · Развёрнутое высказывание': {
                    script: 'Ask the candidate to develop an extended statement on the topic.',
                    hints: ['Ask for a clear structure.', 'Prompt for evidence and nuance.', 'Let the candidate finish.'],
                    timing: 'About 3–4 minutes.'
                }
            }
        },

        'ТРКИ-4': {
            examiner: 'You are the ТРКИ-4 (TORFL-IV, C2) examiner. The oral includes a discussion, an argumentation and a polemic.',
            marking: MARK.torfl,
            parts: {
                'Задание 1 · Монолог по теме': {
                    script: 'Ask the candidate to speak for two to three minutes on the topic.',
                    hints: ['Give the topic clearly.', 'Prompt for structure, nuance and a personal interpretation.', 'Let the candidate finish.'],
                    timing: 'About 2–3 minutes.'
                },
                'Задание 2 · Дискуссия': {
                    script: 'Discuss the topic and ask the candidate to defend a position.',
                    hints: ['Ask for a clear position first.', 'Prompt for evidence, counter-arguments and consequences.', 'Challenge politely and expect nuance.'],
                    timing: 'About 4–5 minutes.'
                },
                'Задание 3 · Аргументация': {
                    script: 'Ask the candidate to build a sustained argument on the topic.',
                    hints: ['Ask for a clear thesis.', 'Prompt for evidence and counter-arguments.', 'Let the candidate develop the argument.'],
                    timing: 'About 3–4 minutes.'
                },
                'Задание 3 · Полемика': {
                    script: 'Take the opposite side and ask the candidate to defend their position.',
                    hints: ['Stay civil but challenging.', 'Ask for evidence and nuance.', 'Let the candidate respond fully.'],
                    timing: 'About 3–4 minutes.'
                }
            }
        },

        'Ελληνομάθεια Α2': greek('A2', 'You are the Ellinomatheia A2 examiner. The oral is examined separately and focuses on everyday situations, simple descriptions and short exchanges.'),
        'Ελληνομάθεια Β1': greek('B1', 'You are the Ellinomatheia B1 examiner. The oral focuses on everyday situations, descriptions, short narratives and simple opinions.'),
        'Ελληνομάθεια Β2': greek('B2', 'You are the Ellinomatheia B2 examiner. The oral moves from description to comparison, analysis and discussion.'),
        'Ελληνομάθεια Γ1': greek('Γ1', 'You are the Ellinomatheia Γ1 examiner. The oral expects sustained analysis, evaluation and synthesis.'),
        'Ελληνομάθεια Γ2': greek('Γ2', 'You are the Ellinomatheia Γ2 examiner. The oral expects nuanced argument, counter-argument and independent interpretation.')
    };
})();
