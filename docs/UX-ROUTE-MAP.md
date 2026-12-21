# SciQuest7 — Page Map & Game Experience

This document describes the intended role of each application area. Keep pages focused: show the information and actions needed for that task, and link to a dedicated detail page rather than repeating the same analytics or instructions.

## Public pages

| Route | Page purpose | Keep visible |
| --- | --- | --- |
| `/` | Beranda | Product introduction, three core material topics, and the two game experiences. |
| `/belajar` | Ruang Belajar | Existing learning invitation and material-selection experience; separate from the minimal Beranda. |
| `/tentang` | Tentang | Short explanation of SciQuest7, its audience, and learning approach. |
| `/materi` | Katalog Materi | Three topic collections and their subchapter index. |
| `/materi/zat-dan-perubahannya` | Materi Zat | Complete learning content and its learning activities. |
| `/materi/klasifikasi-makhluk-hidup` | Materi Klasifikasi | Complete learning content and its learning activities. |
| `/materi/ekologi-dan-keanekaragaman-hayati` | Materi Ekologi | Complete learning content and its learning activities. |
| `/materi/pengalaman` | Pengalaman Subbab | Lesson content, learning completion, and linked mission/game entry. |
| `/quiz` | Quiz | Topic list, per-quiz briefing, answering flow, result, and saved attempts. |
| `/login`, `/register` | Authentication | Focused forms, validation, and safe return-to navigation. |

## Student pages

| Route | Page purpose | Keep visible |
| --- | --- | --- |
| `/dashboard/siswa` | Student dashboard | Welcome, XP/progress snapshot, continue learning, materials, quiz, both game modes, and recent activity. |
| `/tantangan` | Science Adventure Map | Three worlds, mission availability, prerequisites, mission briefing, and achievements. |
| `/tantangan/dunia/:worldId` | World mission map | World story, progress, locked/available/completed missions, and mini-game entry. |
| `/expedition` | The Science Expedition | Free-roam 2D exploration, objectives, controls, inventory, journal, map, pause, and field report. |
| `/progres` | Learning analytics | Detailed material progress, XP history, activities, quiz results, challenge results, and next steps. |
| `/profil` | Student profile | Account identity, compact learning summary, badge collection, and expandable detail panels. |
| `/pengaturan` | Settings | Account preferences and accessibility/audio controls. |

## Admin pages

Admin subroutes are rendered through the shared admin dashboard module. Keep each route task-focused and preserve role guards.

- Dashboard: `/dashboard/admin`
- Users: `/admin/pengguna`, `/admin/pengguna/tambah`, `/admin/pengguna/:id`, `/admin/pengguna/:id/edit`
- Materials: `/admin/materi`, `/admin/materi/tambah`, `/admin/materi/:id`, `/admin/materi/:id/edit`, `/admin/materi/:id/submateri/tambah`, `/admin/submateri/:id/edit`, `/admin/submateri/:id/editor`
- Quizzes: `/admin/kuis`, `/admin/kuis/tambah`, and the detail/edit/questions/settings/preview/results routes for a quiz ID
- Challenges: `/admin/tantangan`, `/admin/tantangan/tambah`, `/admin/tantangan/:id`, `/admin/tantangan/:id/edit`, `/admin/tantangan/:id/preview`
- Monitoring: `/admin/monitoring`, `/admin/monitoring/:studentId`

## Game experience: keep the modes distinct

### Science Adventure Map — mission-based

1. Choose a world aligned with the science topic.
2. Choose an available mission and review its prerequisites and reward.
3. Read the game-specific briefing and play the mini-game.
4. Submit answers; the server grades the attempt and records pass status, stars, and eligible XP/achievements.

Eight mini-game formats are supported: Science Detective, True or False Arena, Unlock the Lab, Science Sorting Lab, Memory Match, Sequence Mission, Science Escape Room, and Science Boss Battle.

An in-progress challenge session is abandoned and replaced when the student starts that mission again. The interface must say “Mulai ulang sesi”, not “Continue”, unless a real resume endpoint is added.

### The Science Expedition — free-roam story

1. Meet Mentor Raka and collect the three specimens in Living Kingdom.
2. Bring the ice sample to Matter Laboratory and complete the melting experiment.
3. Collect cleanup equipment and restore the river habitat in Eco Adventure.
4. Review the field report and saved objectives.

Controls: WASD/arrow keys to move, E/Space to interact, I for inventory, J for journal, M for map, Escape to pause; mobile users use the left joystick and on-screen controls.

**Reward policy:** the current Expedition completion endpoint returns 0 XP and no official badge. XP, stars, and achievements are earned through the mission-based Adventure Map unless a server-side Expedition reward transaction is implemented.

## UX and implementation rules

- Keep educational lesson content complete; shorten repeated marketing copy, not learning material.
- Do not duplicate detailed progress analytics on every page. Use concise snapshots with a link to `/progres`.
- Every internal anchor must point to a section that exists on the current page.
- Every protected game route must preserve its return-to destination through login.
- Keep game scoring, challenge passing, and XP authoritative on the server.
- Do not treat client-submitted Expedition flags as proof of a trusted grade or reward.
