export const adventureAssets = Object.freeze({
  worlds: Object.freeze({
    matterLaboratory: { background: new URL('../../assets/images/backgrounds/bg-matter-lab.webp', import.meta.url).href, cover: new URL('../../assets/images/materials/zat-perubahan/cover-zat-perubahannya.jpg', import.meta.url).href },
    livingKingdom: { background: new URL('../../assets/images/backgrounds/bg-tropical-canopy.webp', import.meta.url).href, cover: new URL('../../assets/images/backgrounds/bg-tropical-canopy.webp', import.meta.url).href },
    ecoAdventure: { background: new URL('../../assets/images/backgrounds/bg-ecology-universe.webp', import.meta.url).href, cover: new URL('../../assets/images/materials/ekologi/cover-ekologi-keanekaragaman.webp', import.meta.url).href },
  }),
  games: Object.freeze({
    science_detective: new URL('../../assets/images/adventure/games/science-detective.svg', import.meta.url).href,
    true_false_arena: new URL('../../assets/images/adventure/games/true-false-arena.svg', import.meta.url).href,
    unlock_the_lab: new URL('../../assets/images/adventure/games/unlock-the-lab.svg', import.meta.url).href,
    science_sorting: new URL('../../assets/images/adventure/games/science-sorting.svg', import.meta.url).href,
    memory_match: new URL('../../assets/images/adventure/games/memory-match.svg', import.meta.url).href,
    sequence_mission: new URL('../../assets/images/adventure/games/sequence-mission.svg', import.meta.url).href,
    science_escape_room: new URL('../../assets/images/adventure/games/science-escape-room.svg', import.meta.url).href,
    science_boss_battle: new URL('../../assets/images/adventure/games/science-boss-battle.svg', import.meta.url).href,
  }),
  mascot: Object.freeze({ lumi: new URL('../../assets/images/brand/sciquest7-mascot.webp', import.meta.url).href }),
  rewards: Object.freeze({
    firstExplorer: new URL('../../assets/images/badges/badge-first-explorer.webp', import.meta.url).href,
    matterMaster: new URL('../../assets/images/badges/badge-material-master.webp', import.meta.url).href,
    curiousMind: new URL('../../assets/images/badges/badge-curious-mind.webp', import.meta.url).href,
    ecoObserver: new URL('../../assets/images/badges/badge-eco-observer.webp', import.meta.url).href,
    scienceChampion: new URL('../../assets/images/badges/badge-science-achiever.webp', import.meta.url).href,
  }),
});
