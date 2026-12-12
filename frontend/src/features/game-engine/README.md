# SciQuest7 mini-game content contract

The existing challenge questions endpoint remains the shared public config endpoint. It returns `options` and never returns `correct_answer`. Student answers are submitted together to the existing authenticated attempt endpoint; the backend grades them and uses the existing XP transaction.

Question configuration formats for the structured adapters:

- `science_detective`: `options: { imageUrl?, clues: [], choices: [{value,label}] }`; answer is one choice value.
- `science_sorting`: `options: { categories: [{id,label}], items: [{id,label}] }`; answer is `{ itemId: categoryId }`.
- `memory_match`: `options: { cards: [{id,label}] }`; answer maps each card id to its matching card id.
- `sequence_mission`: `options: { items: [{id,label}] }`; answer is the ordered array of item ids.
- `science_escape_room` and `science_boss_battle`: one question per stage/round with `options: { clues?: [], choices: [{value,label}] }`; answer is one choice value.

`true_false_arena` stores `true` or `false`. `unlock_the_lab` uses ordinary choice questions. Multiple questions represent multiple rounds/stages. XP and passing score remain challenge metadata and are evaluated by the existing server transaction.

Database migrations 007–012 add the challenge CMS, mini-game types, progression summaries, attempt stars, activity-day tracking, badge/achievement records, and a history-derived collection backfill. Do not reset the database; all six migrations have been applied to the configured database.
