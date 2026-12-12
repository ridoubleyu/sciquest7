# Task F — asset audit and production handoff

## Audit inventory

| Asset | Found in project | Use / status |
|---|---|---|
| SciQuest7 wordmark and symbol | `assets/images/brand/sciquest7-wordmark.webp`, `sciquest7-symbol.png` | Reuse; no replacement |
| Lumi mascot | `assets/images/brand/sciquest7-mascot.webp` and `.png` | Reuse same existing identity; one raster pose found |
| Matter world | `assets/images/backgrounds/bg-matter-lab.webp` | Reused as world background; 1600×900, contains science lab setting |
| Living Kingdom world | `assets/images/backgrounds/bg-tropical-canopy.webp` | Reused as world background; tropical botanical forest |
| Eco world | `assets/images/backgrounds/bg-ecology-universe.webp` | Reused as world background; forest, river, ecosystem notes |
| World covers | Matter material cover, tropical canopy, ecology material cover | Reused in world registry; chapter-specific server cover can override |
| Existing chapters / specimens | `assets/images/materials/`, `organisms/`, `ecosystem/` | Reuse in lessons; not dedicated mission key art |
| Badge art | six WebP badge files: first explorer, material master, eco observer, curious mind, science achiever, quiz champion | Reuse; no trophy or dedicated Living Kingdom / Perfect Mission art found |
| Type and scrapbook assets | Baloo 2 font, paper texture and existing page styles | Reuse; no separate washi / paper-clip library found |
| World/game thumbnails | backgrounds above; new 8 hand-drawn SVG game icons in `assets/images/adventure/games/` | Icons are bundled and used by game intro and question UI; dedicated intro/background/result illustration is still needed for each game |
| BGM | `audio/background/bgm-dashboard.mp3` (2,130,583 bytes), `bgm-learning.mp3` (2,466,622 bytes) | Imported into one audio manager; duration/listening check unavailable in this environment |
| SFX | `button-click` (15,882 B), `correct-answer` (18,720 B), `wrong-answer` (61,022 B), `achievement` (119,808 B), `celebration` (257,462 B), `xp-earned` (42,240 B) | Used for click, validated answer, confirmed mission/XP, increased star, and newly earned badge. Duration/content listening check unavailable |
| Animation | Existing CSS animation utilities, page transitions and motion preference | Extended with lightweight icon float, selection, success and gentle failure feedback; reduced-motion preference still overrides animation |

There is no audio generation or image generation tool available in this session. No MP3 or raster illustration was fabricated. Unavailable SFX remain unmapped (`null`) in `audio-service.js` and will stay silent until real files are produced.

## Audio mapping and production prompts

All prompts: instrumental only, no voice, dialog, lyrics, or human sounds; clean edit points, no clipping, moderate peak level consistent across the pack, MP3 44.1 kHz, mono is acceptable for short SFX.

| File | Current status | Production prompt |
|---|---|---|
| `game-start.mp3` | Missing; game-start currently silent apart from available button click | 0.7 s bright, gentle science-adventure start cue: two ascending glassy notes and a soft warm low pulse; energetic but quiet, clean short tail |
| `correct-answer.mp3` | Existing and integrated after server validation | If replacing: 0.45 s soft two-note marimba/glass chime, warm positive resolution, short decay, repeat-safe |
| `wrong-answer.mp3` | Existing and integrated after server validation | If replacing: 0.4 s gentle muted woodblock and soft descending note; encouraging, no buzzer, alarm, harsh dissonance or penalty feel |
| `card-flip.mp3` | Missing; no substitute | 0.18 s light paper card flick with a soft airy swish, no sharp transient |
| `drag-drop.mp3` | Missing; no substitute | 0.2 s rounded felt placement pop, soft tactile landing, no metallic click |
| `unlock-mission.mp3` | Missing; no substitute | 0.9 s warm three-note crystalline unlock shimmer with a small latch release; friendly and restrained |
| `mission-complete.mp3` | Existing `celebration.mp3` reused after server confirms pass and XP award | If replacing: 1.4 s uplifting short fanfare, soft mallet + airy pad, resolved cadence, no loud percussion |
| `star-reward.mp3` | Existing `xp-earned.mp3` reused only when best star count increases | If replacing: 0.6 s bright sparkle chime with a tiny upward sweep, gentle tail |
| `badge-unlocked.mp3` | Existing `achievement.mp3` reused only for a newly earned badge | If replacing: 1.4 s collectible achievement motif, richer than correct-answer, warm bell + subtle shimmer, no voice |

## Raster illustration production prompts

Shared art direction for every prompt: “SciQuest7 — The Science Explorer Journal”; premium educational science-adventure illustration, soft cinematic light, 2.5D miniature diorama, layered field-journal paper details used sparingly, dusty blue/lavender/warm cream/sage/muted terracotta palette, clear subject silhouette, no logos, no lettering, no watermark, scientifically plausible subjects, safe and friendly for grade 7. Export WebP, 16:9 artwork unless noted, keep key subject away from UI-safe edges.

### World mission art — five each

| World / file stem | Specific art direction |
|---|---|
| Matter `ice-detective` | Single clear ice specimen on a lab tray, magnifying glass and subtle condensation; microscope and notes in soft background |
| Matter `state-of-matter` | Three scientifically clear examples of solid, liquid and gas in a balanced triptych: ice cube, water in beaker, vapor particles spaced apart |
| Matter `heat-experiment` | Safe classroom heat experiment with beaker, thermometer and visible temperature change; no flame near hands |
| Matter `unlock-the-lab` | Friendly closed laboratory door, readable physical key mechanism and glassware silhouettes beyond it; no text or keypad digits |
| Matter `melting-mystery` | Ice cube melting in a shallow dish beside a thermometer, water droplets and observation notebook |
| Living `creature-detective` | Friendly butterfly and mushroom specimens under a magnifying glass, clear biological features, botanical journal nearby |
| Living `classification-match` | Distinct specimen cards for plant, animal and fungi examples, consistent scientific illustration and blank label tabs |
| Living `sort-the-species` | Botanical sorting table with plant leaves, a butterfly and mushroom specimens grouped into trays |
| Living `biodiversity-puzzle` | Several locally familiar organisms forming a gentle interlocking biodiversity puzzle; no organism repeated as a different species |
| Living `kingdom-guardian` | Friendly leaf-and-mushroom guardian representing biodiversity, welcoming expression, no monster anatomy |
| Eco `ecosystem-detective` | Forest-river ecosystem with visible biotic organisms and abiotic water, soil and rocks for observation |
| Eco `food-chain-match` | Accurate simple producer → herbivore → carnivore relationship, separate collectible cards with unambiguous organisms |
| Eco `save-the-ecosystem` | Healthy stream habitat and a student field journal showing habitat-care actions; no catastrophe imagery |
| Eco `build-the-food-web` | Ecologically plausible local food web with arrows from food to consumer; leave clear negative space for UI overlay |
| Eco `nature-guardian` | Friendly guardian formed from leaves, water and soil motifs protecting a diverse habitat; no fantasy predator features |

### Mini-game intro/result artwork — eight files

Use stems `science-detective`, `true-false-arena`, `unlock-the-lab`, `science-sorting`, `memory-match`, `sequence-mission`, `science-escape-room`, `science-boss-battle`; create one 4:3 mission-preview illustration per stem, separate compositions rather than recolors. Show respectively: specimen investigation board; two balanced decision panels; key opening a lab mechanism; labeled sorting trays; distinct specimen cards; ordered experiment steps; friendly clue room with cabinet; friendly science guardian in a challenge arena. Keep any answers, correct/incorrect marks, written clues and text out of generated artwork; UI supplies those states.

### SFX prompts (for an audio generator / sound designer)

Produce each of the nine filenames above to its stated duration and sound description. Additionally make the nine clips peak-normalized consistently, with no leading silence beyond 10 ms, clean tail fade, no clipping, no speech, no music bed, and audition each clip against its intended UI event before integration.

## Current implementation / remaining work

- `features/game-engine/assets.js` is the Vite-safe asset registry for three worlds, eight game icons, Lumi, and available badges.
- `features/game-engine/registry.js` now uses a distinct hand-authored SVG icon per requested game type.
- `services/audio-service.js` is the sole audio manager. It has master volume, BGM toggle, SFX toggle, route-sensitive existing BGM, browser gesture start, visibility handling, deduplicated events, and pauses BGM while an HTML video plays, then resumes after pause/end if it was previously playing.
- Settings expose master volume, BGM, SFX, and the existing motion preference. The stored preference key remains `sciquest7:preferences`.
- Gameplay audio fires only after server result feedback/reward fields confirm the event. Missing game-start/card-flip/drag-drop/unlock files are not mapped to unrelated SFX.
- Dedicated raster world covers, 15 mission art pieces, 8 game illustrations, trophy/world award/achievement emblem, and the three requested badge designs absent from the current library remain production gaps. Existing backgrounds and badge files are reused as recorded above.
- Browser playback, audio event audition, mute checks, and mobile performance require a browser/device walkthrough and are not claimed as passed here.
