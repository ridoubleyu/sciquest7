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


## Player-facing game experiences

SciQuest7 has two separate game routes and one reusable mini-game layer:

- **Science Adventure Map** (`/tantangan`) is mission-based. Students select a published world, choose an available challenge, read the mission briefing, play its mini-game adapter, and submit answers. The server grades the attempt and records passing status, stars, challenge XP, and eligible badges/achievements.
- **The Science Expedition** (`/expedition`) is a free-roam 3D exploration story rendered with Three.js. Gameplay saves and quest coordinates remain in the legacy map coordinate system; a 2D canvas fallback is retained for environments where WebGL cannot initialize. Its objectives are to meet Mentor Raka, collect three specimens in Living Kingdom, melt an ice sample in Matter Laboratory, and restore the river habitat in Eco Adventure. The player uses camera-relative keyboard movement or a touch joystick, can rotate the third-person camera by dragging, and has inventory, journal, map, and pause panels.
- **Mini-games** are the challenge formats launched from the Adventure Map; they are not a third progression system.

### Expedition controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move | WASD or arrow keys | Left-side joystick |
| Interact | E or Space | INTERAKSI button |
| Inventory | I | Bag |
| Journal | J | Journal |
| Map | M | Peta |
| Pause | Escape | Jeda |

Expedition saves are stored locally and synchronized to the authenticated student's save endpoint when available. Its completion endpoint currently verifies completion but returns xpAwarded: 0 and badgeAwarded: false; do not display Expedition as an XP/badge reward source unless a server-side reward transaction is implemented. XP, stars, and badges described as rewards belong to the mission-based challenge flow.
