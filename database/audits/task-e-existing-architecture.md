# SciQuest7 Task E — Existing Database Audit

Audit run read-only against the configured `sciquest_db` on 2026-12-12. No credentials, environment values, student names, or email addresses are included here.

## Live data check

| Entity | Rows |
|---|---:|
| users | 4 |
| chapters | 3 |
| subchapters | 9 |
| challenges | 9 |
| challenge_questions | 27 |
| challenge_attempts | 2 |
| student_subchapter_progress | 1 |
| chapter_quizzes | 2 |
| quiz_questions | 18 |
| quiz_attempts | 0 |
| xp_transactions | 2 |
| badges / achievements | 7 / 4 definitions |

All 9 existing challenges are `multiple_choice` and `published`; both existing attempts are passed, use JSON array answers, have 3 stars, and refer to challenge 1. One student has 60 `total_xp`; their XP ledger sums to 60. Other users have zero XP and zero ledger entries. The aggregate database check found no XP balance discrepancy.

Verified world mapping (actual IDs, not title matching): chapter 1 `Zat dan Perubahannya`, chapter 2 `Klasifikasi Makhluk Hidup`, chapter 3 `Ekologi dan Keanekaragaman Hayati`; each has three subchapters.

## Existing structure and constraints

- `users`: integer auto-increment PK; unique email; role enum; nullable `total_xp`; auth hash and creation timestamp.
- `chapters`: integer auto-increment PK; title, description, order, optional cover/alt, publication flag and update timestamp.
- `subchapters`: integer auto-increment PK; indexed chapter FK; content, intro, summary, cover/alt, order and publication metadata.
- `challenges`: integer auto-increment PK; indexed subchapter FK; name, description, game type enum (8 requested types plus 3 legacy types), passing score, XP, order, publication status, required flag, prerequisite subchapter FK, prerequisite challenge JSON and star thresholds.
- `challenge_questions`: integer auto-increment PK; indexed challenge FK; question, JSON options, private answer text, explanation, image and order.
- `challenge_attempts`: integer auto-increment PK; user/challenge FKs and indexes; attempt number, score, passed, stars, JSON answers and timestamp. It had no start/session state or configuration-version FK before migration 013.
- `student_subchapter_progress`: integer auto-increment PK; user/subchapter FKs and indexes; completion flag and timestamp.
- `chapter_quizzes`: quiz metadata, chapter FK, publication/duration/attempt limits and a version field.
- `quiz_questions`: question type enum, JSON options, answer, points, image, material FK and order. The project also has quiz question-version/session tables.
- `quiz_attempts`: user/quiz FKs, quiz version, attempt number, score, pass state, JSON answers and timestamp.
- `xp_transactions`: user FK, source enum and ID, amount and timestamp. Its unique user/source/source-ID key makes mission XP one-time per challenge.

Foreign keys and indexes were read from `information_schema`. Challenge attempts reference users and challenges; questions reference challenges; challenge rows reference subchapters and prerequisite subchapters; progress rows reference users and subchapters; XP rows reference users. Existing delete behavior on challenge/question relationships means deleting content could affect dependents, so Task E preserves attempts and makes configuration history independent of mutable question rows.

## Existing backend logic

- `tantangan-controller.js` authenticates the student, checks published mission and prerequisites, validates all submitted question IDs, computes score and stars, persists answers/results, inserts XP idempotently, updates subchapter and mission progress, and evaluates badge/achievement rules in a transaction.
- The existing answer grader already handled scalar choice, boolean, object mappings (sorting/memory) and sequences. However, its validation/scoring lived in the request controller, game start only checked access, and no durable session or config version was recorded.
- Public question reads omitted `correct_answer`; admin-only preview and CMS reads are role-protected.
- `progres-controller`/`adventure-controller` return progression and reward state. `adventure-progression.js` owns prerequisites, Jakarta activity day, stars and rewards.
- Quiz has a separate version/session architecture that provides a local pattern, but challenge attempts do not yet use it.

## Before/after relationship diagrams

Existing:

```mermaid
erDiagram
  CHAPTERS ||--o{ SUBCHAPTERS : contains
  SUBCHAPTERS ||--o{ CHALLENGES : teaches
  CHALLENGES ||--o{ CHALLENGE_QUESTIONS : configures
  USERS ||--o{ CHALLENGE_ATTEMPTS : plays
  CHALLENGES ||--o{ CHALLENGE_ATTEMPTS : records
  USERS ||--o{ STUDENT_SUBCHAPTER_PROGRESS : tracks
  SUBCHAPTERS ||--o{ STUDENT_SUBCHAPTER_PROGRESS : tracks
  USERS ||--o{ XP_TRANSACTIONS : earns
```

Task E additions:

```mermaid
erDiagram
  CHAPTERS ||--o| ADVENTURE_WORLDS : maps
  CHAPTERS ||--o{ SUBCHAPTERS : contains
  SUBCHAPTERS ||--o{ CHALLENGES : teaches
  CHALLENGES ||--o{ CHALLENGE_CONFIGURATION_VERSIONS : versions
  CHALLENGES ||--o{ CHALLENGE_GAME_SESSIONS : starts
  USERS ||--o{ CHALLENGE_GAME_SESSIONS : owns
  CHALLENGE_CONFIGURATION_VERSIONS ||--o{ CHALLENGE_GAME_SESSIONS : pins
  CHALLENGE_CONFIGURATION_VERSIONS ||--o{ CHALLENGE_ATTEMPTS : used_by
  CHALLENGE_GAME_SESSIONS ||--o| CHALLENGE_ATTEMPTS : submits
  CHALLENGES ||--o{ CHALLENGE_ATTEMPTS : records
```

## Migration risk and compatibility

Migration 013 is additive. It does not change old IDs, questions, attempts, XP, or progress. Historical attempts are linked to a `legacy` config-version marker whose payload stays null because their original question snapshot cannot be proven from current question rows. New gameplay sessions pin a published immutable configuration snapshot. World rows are seeded using the verified chapter IDs via the audited `chapter_order` mapping. Existing `challenge_attempts` remains the result/history table.
