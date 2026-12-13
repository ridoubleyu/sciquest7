const SPECIMENS = Object.freeze({
  fern: { label: 'Sampel pakis', fact: 'Pakis berkembang biak dengan spora dan termasuk kelompok tumbuhan.' },
  mushroom: { label: 'Sampel jamur', fact: 'Jamur tidak berklorofil dan memperoleh nutrisi dari bahan organik.' },
  pond: { label: 'Sampel air kolam', fact: 'Air, cahaya, dan suhu merupakan faktor abiotik ekosistem.' },
});
const ITEMS = new Set(['Research notebook', 'Kaca pembesar', 'Sampel es', 'Peralatan pemulihan', 'Sampah sungai', 'Bibit tumbuhan lokal', ...Object.values(SPECIMENS).map((item) => item.label)]);
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

/** Whitelist and derive expedition progression before it is stored per student. */
export function normalizeExpeditionSave(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { error: 'Save ekspedisi tidak valid.' };
  const rawPlayer = input.player && typeof input.player === 'object' ? input.player : {};
  const discovered = [...new Set(Array.isArray(input.discovered) ? input.discovered.filter((id) => Object.hasOwn(SPECIMENS, id)) : [])];
  const foundAll = discovered.length === Object.keys(SPECIMENS).length;
  const rawTemperature = Number(input.experiment?.temperature);
  const temperature = clamp(Number.isFinite(rawTemperature) ? rawTemperature : -8, -20, 120);
  const heatedOnce = Boolean(input.experiment?.heatedOnce);
  const matterComplete = foundAll && input.matterComplete === true && heatedOnce && temperature >= 0 && temperature < 100;
  const legacyComplete = input.ecoComplete === true && !input.ecoEvidence;
  const rawEvidence = input.ecoEvidence && typeof input.ecoEvidence === 'object' ? input.ecoEvidence : {};
  const ecoEvidence = {
    cleanupKit: legacyComplete || rawEvidence.cleanupKit === true,
    trashCollected: legacyComplete || rawEvidence.trashCollected === true,
    seedlingCollected: legacyComplete || rawEvidence.seedlingCollected === true,
    riverRestored: legacyComplete || rawEvidence.riverRestored === true,
  };
  const ecoComplete = matterComplete && foundAll && Object.values(ecoEvidence).every(Boolean) && input.ecoComplete === true;
  let x = Number(rawPlayer.x), y = Number(rawPlayer.y);
  if (input.worldVersion !== 2 && Number.isFinite(x) && Number.isFinite(y) && x <= 3200 && y <= 900) {
    const oldRegion = x < 800 ? 'base' : x < 1600 ? 'living' : x < 2400 ? 'matter' : 'eco';
    const legacySpawns = { base:[500,1240], living:[1450,1040], matter:[2820,820], eco:[2900,1830] };
    [x,y] = legacySpawns[oldRegion];
  }
  x = clamp(Number.isFinite(x) ? x : 500, 40, 3760);
  y = clamp(Number.isFinite(y) ? y : 1240, 120, 2500);
  const currentRegion = ((x-520)/470)**2+((y-1290)/520)**2<=1 ? 'base' : ((x-2910)/720)**2+((y-770)/620)**2<=1 ? 'matter' : ((x-2910)/850)**2+((y-1900)/650)**2<=1 ? 'eco' : 'living';
  if (currentRegion === 'matter' && !foundAll) { x=2180; y=900; }
  if (currentRegion === 'eco' && !matterComplete) {
    if (foundAll) { x=2180; y=900; }
    else { x=2100; y=900; }
  }
  const player = {
    x,
    y,
    direction: ['up', 'down', 'left', 'right'].includes(rawPlayer.direction) ? rawPlayer.direction : 'down',
    pose: ['idle', 'walking', 'interacting', 'celebrating'].includes(rawPlayer.pose) ? rawPlayer.pose : 'idle',
  };
  const inventory = [...new Set(Array.isArray(input.inventory) ? input.inventory.filter((item) => ITEMS.has(item)) : [])];
  if (!inventory.includes('Research notebook')) inventory.unshift('Research notebook');
  if (discovered.length && !inventory.includes('Kaca pembesar')) inventory.push('Kaca pembesar');
  for (const id of discovered) if (!inventory.includes(SPECIMENS[id].label)) inventory.push(SPECIMENS[id].label);
  const journal = discovered.map((id) => ({ id, title: SPECIMENS[id].label, fact: SPECIMENS[id].fact }));
  if (matterComplete) journal.push({ title: 'Perubahan wujud', fact: 'Sampel es mencair. Partikel cair tetap berdekatan dan dapat bergerak.' });
  if (ecoComplete) journal.push({ title: 'Pemulihan sungai', fact: 'Sampah dibersihkan dan vegetasi lokal ditanam kembali di tepi habitat.' });
  const rawTarget = Number(input.experiment?.target);
  const target = clamp(Number.isFinite(rawTarget) ? rawTarget : 25, -20, 120);
  const phase = temperature < 0 ? 'padat' : temperature < 100 ? 'cair' : 'gas';
  const progression = {
    questStarted: Boolean(input.questStarted || discovered.length),
    discovered,
    questDone: foundAll,
    matterComplete,
    ecoComplete,
    ecoEvidence,
    achievements: [...(foundAll ? ['forest-researcher'] : []), ...(matterComplete ? ['matter-observer'] : []), ...(ecoComplete ? ['habitat-restorer'] : [])],
    unlocked: ['base', 'living', ...(foundAll ? ['matter'] : []), ...(matterComplete ? ['eco'] : [])],
    quest: ecoComplete ? 'Habitat sungai pulih. Ekspedisi konservasi selesai.' : matterComplete ? 'Pulihkan habitat sungai di Eco Adventure.' : foundAll ? 'Bawa sampel es ke meja eksperimen dan ubah menjadi air.' : discovered.length ? `Temukan tiga spesimen alam · ${discovered.length}/3` : 'Kumpulkan tiga spesimen alam di Living Kingdom.',
    experiment: { temperature, target, phase, heating: false, cooling: false, heatedOnce },
  };
  return { value: { worldVersion: 2, character: input.character === 'girl' ? 'girl' : 'boy', player, inventory, journal, ...progression } };
}
