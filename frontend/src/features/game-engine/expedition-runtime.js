import { createExpeditionThreeScene, expeditionCameraRelativeInput, EXPEDITION_TREE_LAYOUT } from './expedition-three.js';
import { createExpeditionAudio } from './expedition-audio.js';

const WORLD = Object.freeze({ width: 3800, height: 2600, regions: [
  { id: 'base', name: 'Explorer Base Camp', x: 520, y: 1290, color: '#d9b779' },
  { id: 'living', name: 'Living Kingdom', x: 1470, y: 1120, color: '#4e8d59' },
  { id: 'matter', name: 'Matter Laboratory', x: 2910, y: 770, color: '#5886a1' },
  { id: 'eco', name: 'Eco Adventure', x: 2910, y: 1900, color: '#418d82' },
] });
const OBJECTS = Object.freeze([
  { id: 'mentor', x: 430, y: 1190, label: 'Mentor Raka', kind: 'npc' },
  { id: 'board', x: 650, y: 1240, label: 'Papan Ekspedisi', kind: 'board' },
  { id: 'tool', x: 700, y: 1430, label: 'Kaca pembesar', kind: 'tool' },
  { id: 'fern', x: 1220, y: 760, label: 'Sampel pakis', kind: 'specimen', fact: 'Pakis berkembang biak dengan spora dan termasuk kelompok tumbuhan.' },
  { id: 'mushroom', x: 1630, y: 1100, label: 'Sampel jamur', kind: 'specimen', fact: 'Jamur tidak berklorofil dan memperoleh nutrisi dari bahan organik.' },
  { id: 'pond', x: 1770, y: 1590, label: 'Sampel air kolam', kind: 'specimen', fact: 'Air, cahaya, dan suhu merupakan faktor abiotik ekosistem.' },
  { id: 'classification-table', x: 1480, y: 1870, label: 'Kebun klasifikasi', kind: 'station', fact: 'Bandingkan ciri tumbuhan, hewan, dan fungi yang ditemukan di habitat ini.' },
  { id: 'lab-gate', x: 2220, y: 900, label: 'Gerbang laboratorium', kind: 'gate', target: 'matter' },
  { id: 'ice', x: 2580, y: 760, label: 'Sampel es', kind: 'material', fact: 'Es adalah air dalam wujud padat.' },
  { id: 'matter-table', x: 2930, y: 900, label: 'Meja eksperimen', kind: 'station', fact: 'Eksperimen perubahan wujud tersedia pada meja penelitian.' },
  { id: 'molecular-chamber', x: 3370, y: 560, label: 'Ruang molekul', kind: 'station', fact: 'Saat zat berubah wujud, susunan dan gerak partikelnya ikut berubah.' },
  { id: 'eco-gate', x: 2800, y: 1250, label: 'Gerbang Eco Adventure', kind: 'gate', target: 'eco' },
  { id: 'cleanup-tool', x: 2440, y: 1730, label: 'Peralatan pemulihan', kind: 'tool' },
  { id: 'trash', x: 2820, y: 1570, label: 'Sampah di tepi sungai', kind: 'collectible' },
  { id: 'seedling', x: 3130, y: 2110, label: 'Bibit tumbuhan lokal', kind: 'collectible' },
  { id: 'river', x: 3470, y: 1830, label: 'Lokasi pemulihan sungai', kind: 'station', fact: 'Habitat pulih saat sumber gangguan dibersihkan dan vegetasi lokal ditanam.' },
]);
const FOREST_TREES = Object.freeze(EXPEDITION_TREE_LAYOUT.map(({ x, y, scale }) => Object.freeze({
  x, y, scale, w: 88 * scale, h: 112 * scale,
})));
const WORLD_COLLIDERS = Object.freeze([
  ...FOREST_TREES.map(({ x, y, scale }) => {
    const radius = 13 * scale;
    return { x: x - radius, y: y - radius, w: radius * 2, h: radius * 2 };
  }),
  // Base Camp meshes: tent, expedition board, equipment bench, fire ring and supply crates.
  { x: 270, y: 1013, w: 180, h: 104 },
  { x: 618, y: 1218, w: 64, h: 22 },
  { x: 660, y: 1410, w: 80, h: 40 },
  { x: 510, y: 1415, w: 70, h: 70 },
  { x: 268, y: 1304, w: 66, h: 34 },
  // New Base Camp flag and lantern posts; preserve clear spawn and central path.
  { x: 220, y: 1185, w: 50, h: 50 },
  { x: 760, y: 1335, w: 50, h: 50 },
  { x: 775, y: 1060, w: 30, h: 42 },
  // Gate bars block the route until the corresponding region is unlocked.
  { x: 2160, y: 888, w: 120, h: 24, target: 'matter' },
  { x: 2740, y: 1238, w: 120, h: 24, target: 'eco' },
]);

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function normalizeExpeditionResumeState(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  return {
    ...input,
    paused: false,
    panel: '',
    dialogue: '',
    experiment: input.experiment && typeof input.experiment === 'object'
      ? { ...input.experiment, heating: false, cooling: false }
      : input.experiment,
  };
}

export function advanceExpeditionExperiment(experiment, deltaSeconds, paused = false) {
  const rawTemperature = Number(experiment?.temperature);
  const rawTarget = Number(experiment?.target);
  const next = {
    ...experiment,
    temperature: Number.isFinite(rawTemperature) ? clamp(rawTemperature, -20, 120) : -8,
    target: Number.isFinite(rawTarget) ? clamp(rawTarget, -20, 120) : 25,
    heating: Boolean(experiment?.heating),
    cooling: Boolean(experiment?.cooling),
    heatedOnce: Boolean(experiment?.heatedOnce),
  };
  const delta = Math.max(0, Number.isFinite(Number(deltaSeconds)) ? Number(deltaSeconds) : 0);

  if (paused) {
    next.heating = false;
    next.cooling = false;
  } else {
    if (next.heating) {
      if (next.target <= next.temperature) {
        next.heating = false;
      } else {
        next.temperature = Math.min(next.target, next.temperature + delta * 14);
        if (next.temperature >= next.target) next.heating = false;
      }
    }
    if (next.cooling) {
      if (next.target >= next.temperature) {
        next.cooling = false;
      } else {
        next.temperature = Math.max(next.target, next.temperature - delta * 14);
        if (next.temperature <= next.target) next.cooling = false;
      }
    }
  }

  next.phase = next.temperature < 0 ? 'padat' : next.temperature < 100 ? 'cair' : 'gas';
  return next;
}
export function expeditionRegionAt(x, y) {
  if (((x-520)/470)**2+((y-1290)/520)**2 <= 1) return 'base';
  if (((x-2910)/720)**2+((y-770)/620)**2 <= 1) return 'matter';
  if (((x-2910)/850)**2+((y-1900)/650)**2 <= 1) return 'eco';
  return 'living';
}
export function expeditionIntersectsCollider(x, y, radius = 17, unlocked = ['base', 'living']) {
  return WORLD_COLLIDERS.some((box) => {
    if (box.target && unlocked.includes(box.target)) return false;
    const nearestX = clamp(x, box.x, box.x + box.w);
    const nearestY = clamp(y, box.y, box.y + box.h);
    return Math.hypot(x - nearestX, y - nearestY) < radius;
  });
}
export function moveExpeditionPlayer(player, dx, dy, dt, unlocked = ['base','living']) {
  const length = Math.hypot(dx, dy);
  if (!length) return { ...player };
  dx /= length; dy /= length;
  const distance = Math.max(0, 250 * Math.max(0, Number(dt) || 0));
  const steps = Math.max(1, Math.ceil(distance / 10));
  const stepX = dx * distance / steps, stepY = dy * distance / steps;
  let x = player.x, y = player.y;
  for (let index = 0; index < steps; index += 1) {
    const nextX = clamp(x + stepX, 40, WORLD.width - 40);
    if (!expeditionIntersectsCollider(nextX, y, 23, unlocked) && unlocked.includes(expeditionRegionAt(nextX, y))) x = nextX;
    const nextY = clamp(y + stepY, 120, WORLD.height - 100);
    if (!expeditionIntersectsCollider(x, nextY, 23, unlocked) && unlocked.includes(expeditionRegionAt(x, nextY))) y = nextY;
  }
  return { ...player, x, y };
}
export function expeditionCameraFollow(cameraX,cameraY,playerX,playerY,viewW,viewH,dt) {
  let targetX=cameraX,targetY=cameraY;
  const screenX=playerX-cameraX,screenY=playerY-cameraY;
  if(screenX<viewW*.38)targetX=playerX-viewW*.38;else if(screenX>viewW*.62)targetX=playerX-viewW*.62;
  if(screenY<viewH*.36)targetY=playerY-viewH*.36;else if(screenY>viewH*.64)targetY=playerY-viewH*.64;
  const follow=1-Math.exp(-Math.max(dt,.001)*7);
  return {x:clamp(cameraX+(targetX-cameraX)*follow,0,Math.max(0,WORLD.width-viewW)),y:clamp(cameraY+(targetY-cameraY)*follow,0,Math.max(0,WORLD.height-viewH))};
}
export function expeditionGateSpawn(target) { return target==='matter'?[2380,900]:target==='eco'?[2900,1460]:null; }
export function nearestExpeditionObject(x,y,range=94) {
  return OBJECTS.filter((item)=>dist({x,y},item)<range).sort((a,b)=>dist({x,y},a)-dist({x,y},b))[0]||null;
}

/** Persistent gameplay state stays in legacy map coordinates; Three.js renders the 3D world with a 2D fallback. */
export function mountExpedition(canvas, { character, characterAssets, backgrounds, initialState, save, onUpdate, onComplete }) {
  const ctx = canvas.getContext('2d');
  const expeditionAudio = createExpeditionAudio();
  let stepPulse = 0;
  let threeScene = null;
  try { threeScene = createExpeditionThreeScene(canvas.parentElement, canvas, character); }
  catch (error) { console.warn('[SciQuest7 Expedition] Three.js renderer unavailable; using the 2D fallback.', error); }
  const state = {
    worldVersion: 2, player: { x: 500, y: 1240, direction: 'down', pose: 'idle' },
    inventory: ['Research notebook'], journal: [], discovered: [],
    quest: 'Talk to Mentor Raka at the base camp.', questStarted: false, questDone: false,
    matterComplete: false, ecoComplete: false, ecoEvidence: { cleanupKit: false, trashCollected: false, seedlingCollected: false, riverRestored: false }, achievements: [], experiment: { temperature: -8, target: 25, phase: 'padat', heating: false, cooling: false, heatedOnce: false },
    unlocked: ['base', 'living'], paused: false, panel: '', dialogue: '',
  };
  try {
    const restoredState = normalizeExpeditionResumeState(initialState);
    const legacySave = Boolean(restoredState && restoredState.worldVersion !== 2);
    Object.assign(state, restoredState || {});
    const legacyX = Number(state.player?.x) || 180;
    if (legacySave) {
      const oldZone = legacyX < 800 ? 'base' : legacyX < 1600 ? 'living' : legacyX < 2400 ? 'matter' : 'eco';
      const spawns = { base:[500,1240], living:[1450,1040], matter:[2820,820], eco:[2900,1830] };
      [state.player.x,state.player.y]=spawns[oldZone];
    }
    state.worldVersion = 2;
    state.player = { ...state.player, x: clamp(Number(state.player?.x) || 500, 40, WORLD.width - 40), y: clamp(Number(state.player?.y) || 1240, 120, WORLD.height - 100) };
    for (const key of ['inventory', 'journal', 'discovered', 'unlocked']) if (!Array.isArray(state[key])) state[key] = [];
    state.discovered = state.discovered.filter((id) => ['fern', 'mushroom', 'pond'].includes(id));
    state.unlocked = ['base', 'living', ...(state.discovered.length===3||state.matterComplete?['matter']:[]), ...(state.matterComplete?['eco']:[])];
    state.ecoEvidence = initialState?.ecoEvidence && typeof initialState.ecoEvidence === 'object'
      ? { cleanupKit:Boolean(initialState.ecoEvidence.cleanupKit),trashCollected:Boolean(initialState.ecoEvidence.trashCollected),seedlingCollected:Boolean(initialState.ecoEvidence.seedlingCollected),riverRestored:Boolean(initialState.ecoEvidence.riverRestored) }
      : { cleanupKit:Boolean(state.ecoComplete),trashCollected:Boolean(state.ecoComplete),seedlingCollected:Boolean(state.ecoComplete),riverRestored:Boolean(state.ecoComplete) };
    if (!state.unlocked.includes(expeditionRegionAt(state.player.x,state.player.y))) {
      [state.player.x,state.player.y] = state.unlocked.includes('matter') ? [2180,900] : [2100,900];
    }
    const temperature=Number(state.experiment?.temperature),target=Number(state.experiment?.target);
    state.experiment = { temperature: clamp(Number.isFinite(temperature)?temperature:-8, -20, 120), target: clamp(Number.isFinite(target)?target:25, -20, 120), phase: state.experiment?.phase || 'padat', heating: Boolean(state.experiment?.heating), cooling: Boolean(state.experiment?.cooling), heatedOnce: Boolean(state.experiment?.heatedOnce) };
    state.achievements = Array.isArray(state.achievements) ? state.achievements.filter((id)=>['forest-researcher','matter-observer','habitat-restorer'].includes(id)) : [];
    state.questStarted = Boolean(state.questStarted || state.discovered.length);
    state.questDone = state.discovered.length === 3;
    state.matterComplete = Boolean(state.matterComplete && state.questDone && state.experiment.heatedOnce && state.experiment.temperature >= 0 && state.experiment.temperature < 100);
    state.ecoComplete = Boolean(state.ecoComplete && state.matterComplete && Object.values(state.ecoEvidence).every(Boolean));
    state.unlocked = ['base', 'living', ...(state.questDone ? ['matter'] : []), ...(state.matterComplete ? ['eco'] : [])];
    state.paused = false;
    state.panel = '';
    state.dialogue = '';
  } catch { /* Start a clean expedition. */ }
  const keys = new Set();
  const keyboardTarget = canvas.parentElement || window;
  const joystickRoot = canvas.parentElement?.querySelector?.('[data-expedition-joystick]');
  const joystickThumb = joystickRoot?.querySelector?.('[data-expedition-joystick-thumb]');
  const resetJoystickVisual = () => {
    joystickRoot?.classList.remove('is-active');
    if (joystickThumb) joystickThumb.style.transform = 'translate(0, 0)';
  };
  const images = {};
  for (const [id, url] of Object.entries(backgrounds)) images[id] = { image: new Image(), url, started: false };
  const poseImages = Object.fromEntries(Object.entries(characterAssets).map(([pose, url]) => { const image = new Image(); image.src = url; return [pose, image]; }));
  let frame = 0, lastRenderAt = 0, raf = 0, joystick = null, saveTimer = 0, lastSave = 0, disposed = false, lastRegion = '';
  let viewW = 800, viewH = 500, dpr = 1, cameraX = 0, cameraY = 0, cameraReady = false;
  let cameraYaw = ({ up: 0, right: Math.PI / 2, down: Math.PI, left: -Math.PI / 2 })[state.player.direction] ?? Math.PI;
  let cameraDrag = null;
  let poseUntil = 0;
  let ecoTransitionAt = 0;
  const restorationProgress = () => state.ecoComplete ? (ecoTransitionAt ? clamp((performance.now()-ecoTransitionAt)/1900,0,1) : 1) : 0;
  const resize = () => { const rect = canvas.getBoundingClientRect(); viewW = Math.max(1, rect.width); viewH = Math.max(1, rect.height); dpr = Math.min(1.5, window.devicePixelRatio || 1); canvas.width = Math.round(viewW * dpr); canvas.height = Math.round(viewH * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); threeScene?.resize(); };
  const regionAt = (x,y) => WORLD.regions.find((region) => region.id === expeditionRegionAt(x,y)) || WORLD.regions[1];
  lastRegion = regionAt(state.player.x,state.player.y).id;
  expeditionAudio.setRegion(lastRegion);
  const closestObject = () => nearestExpeditionObject(state.player.x,state.player.y);
  let completionSent = false;
  const emit = () => {
    const snapshot={ ...state, region: regionAt(state.player.x,state.player.y), nearby: closestObject(), character };
    onUpdate?.(snapshot);
    if(state.ecoComplete&&!completionSent){completionSent=true;onComplete?.({...state,player:{...state.player},character});}
    window.clearTimeout(saveTimer); saveTimer = window.setTimeout(() => save?.(state), 160);
  };
  const roundRect = (x, y, w, h, r, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); };

  function drawWorld(cameraX, cameraY, time) {
    const ground = ctx.createLinearGradient(0, 0, WORLD.width, WORLD.height);
    ground.addColorStop(0, '#749765'); ground.addColorStop(.48, '#86a66f'); ground.addColorStop(1, '#7caa79');
    ctx.fillStyle = ground; ctx.fillRect(0, 0, WORLD.width, WORLD.height);
    drawGroundDetails();
    drawBiomeBackdrops(cameraX,cameraY);
    drawTrails();
    drawRiver();
    for (const tree of FOREST_TREES) drawTree(tree);
    drawLandmarks();
    for (const item of OBJECTS) drawObject(item);
    if (regionAt(state.player.x, state.player.y) === 'matter') drawExperimentParticles(time);
    drawPlayer();
  }

  function drawGroundDetails() {
    for (let i = 0; i < 230; i += 1) {
      const x = (i * 317 + 91) % WORLD.width, y = (i * 197 + 137) % WORLD.height;
      const hue = i % 4;
      ctx.strokeStyle = hue === 0 ? '#d2d58b88' : hue === 1 ? '#426f4c55' : '#d2c18a66';
      ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 5, y - 9, x + ((i % 7) - 3), y - 15 - (i % 5)); ctx.stroke();
      if (i % 9 === 0) { ctx.fillStyle = '#f0d483'; ctx.beginPath(); ctx.arc(x + 5, y - 5, 3.2, 0, Math.PI * 2); ctx.fill(); }
    }
  }

  function drawZonePath(id) {
    ctx.beginPath();
    if (id === 'living') { ctx.moveTo(780,735);ctx.bezierCurveTo(960,820,1050,1030,1270,1010);ctx.bezierCurveTo(1480,990,1590,820,1830,850);ctx.bezierCurveTo(2020,880,2050,1050,2200,1080);ctx.lineTo(2200,1380);ctx.bezierCurveTo(1940,1370,1780,1280,1570,1320);ctx.bezierCurveTo(1280,1390,1130,1250,900,1110);ctx.closePath(); }
    else if (id === 'garden') { ctx.moveTo(890,1520);ctx.bezierCurveTo(1060,1380,1320,1450,1460,1530);ctx.bezierCurveTo(1630,1430,1900,1530,2040,1710);ctx.bezierCurveTo(2140,1900,1940,2180,1730,2250);ctx.bezierCurveTo(1470,2330,1120,2170,970,1980);ctx.bezierCurveTo(850,1830,820,1660,890,1520);ctx.closePath(); }
    else if (id === 'matter') { ctx.moveTo(2360,300);ctx.bezierCurveTo(2470,210,2630,240,2750,270);ctx.bezierCurveTo(2940,180,3190,250,3360,390);ctx.bezierCurveTo(3540,520,3540,970,3400,1090);ctx.bezierCurveTo(3230,1240,2930,1160,2780,1110);ctx.bezierCurveTo(2580,1200,2370,1050,2320,870);ctx.bezierCurveTo(2260,650,2260,430,2360,300);ctx.closePath(); }
    else if (id === 'molecular') { ctx.moveTo(3160,200);ctx.bezierCurveTo(3340,100,3580,180,3700,330);ctx.bezierCurveTo(3810,480,3730,730,3600,800);ctx.bezierCurveTo(3440,900,3190,810,3120,660);ctx.bezierCurveTo(3040,480,3060,300,3160,200);ctx.closePath(); }
    else if (id === 'eco') { ctx.moveTo(2330,1480);ctx.bezierCurveTo(2470,1320,2650,1390,2770,1460);ctx.bezierCurveTo(2960,1330,3230,1430,3390,1570);ctx.bezierCurveTo(3600,1760,3600,2100,3440,2260);ctx.bezierCurveTo(3290,2430,2990,2380,2810,2300);ctx.bezierCurveTo(2600,2420,2360,2230,2300,2030);ctx.bezierCurveTo(2230,1830,2240,1610,2330,1480);ctx.closePath(); }
    else if (id === 'restoration') { ctx.moveTo(2770,1695);ctx.bezierCurveTo(2900,1590,3090,1610,3190,1695);ctx.bezierCurveTo(3350,1615,3525,1700,3590,1840);ctx.bezierCurveTo(3680,2020,3560,2240,3420,2300);ctx.bezierCurveTo(3260,2390,3070,2290,2950,2240);ctx.bezierCurveTo(2800,2310,2660,2170,2680,1995);ctx.bezierCurveTo(2660,1840,2690,1760,2770,1695);ctx.closePath(); }
  }

  function drawBiomeBackdrops(cameraX,cameraY) {
    const zones = [
      ['living', 800, 550, 1430, 820, .29],
      ['garden', 850, 1430, 1330, 900, .35],
      ['matter', 2290, 250, 1190, 950, .3],
      ['molecular', 3080, 160, 700, 720, .32],
      ['eco', 2280, 1390, 1320, 1050, .32],
      ['restoration', 2750, 1630, 940, 760, .25],
    ];
    for (const [id, x, y, w, h, alpha] of zones) {
      if(x+w<cameraX||x>cameraX+viewW||y+h<cameraY||y>cameraY+viewH)continue;
      const source=images[id];if(!source)continue;
      if(!source.started){source.image.src=source.url;source.started=true;}
      const image=source.image;
      if (!image?.complete || !image.naturalWidth) continue;
      ctx.save(); drawZonePath(id); ctx.clip(); ctx.globalAlpha = alpha;
      const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight);
      const dw = image.naturalWidth * scale, dh = image.naturalHeight * scale;
      ctx.drawImage(image, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
      ctx.restore();
    }
    for (const [id, fill] of [['living','#2f604522'],['garden','#497c4430'],['matter','#497b9630'],['molecular','#385a7830'],['eco',state.ecoComplete?'#88bc7140':'#376d5a35'],['restoration',state.ecoComplete?'#a5c87935':'#49734a20']]) {
      ctx.save(); drawZonePath(id); ctx.fillStyle=fill; ctx.fill(); ctx.restore();
    }
  }

  function drawTrails() {
    const trails = [
      [[670,1320],[920,1290],[820,1000],[1040,900],[1330,900],[1540,1040],[1860,900],[2180,900]],
      [[1280,990],[1420,1200],[1250,1420],[1450,1610],[1470,1840]],
      [[2170,900],[2430,740],[2630,610],[2920,730],[3290,550]],
      [[2560,1020],[2710,1200],[2800,1250],[2890,1350],[3000,1510],[3210,1650],[3450,1810]],
      [[2900,1500],[2720,1710],[2870,1950],[3100,2070]],
    ];
    for (const points of trails) {
      ctx.beginPath(); ctx.moveTo(points[0][0], points[0][1]);
      for (let i=1;i<points.length-1;i+=1) ctx.quadraticCurveTo(points[i][0],points[i][1],(points[i][0]+points[i+1][0])/2,(points[i][1]+points[i+1][1])/2);
      const lastPoint=points.at(-1);ctx.lineTo(lastPoint[0],lastPoint[1]);
      ctx.strokeStyle='#6d593c66';ctx.lineWidth=82;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();
      ctx.strokeStyle='#a98252';ctx.lineWidth=70;ctx.stroke();
      ctx.strokeStyle='#c9a977';ctx.lineWidth=58;ctx.stroke();
      ctx.strokeStyle='#dfc49155';ctx.lineWidth=3;ctx.setLineDash([4,18]);ctx.stroke();ctx.setLineDash([]);
    }
    ctx.lineCap='butt';
  }

  function drawRiver() {
    ctx.beginPath();ctx.moveTo(2580,1450);ctx.bezierCurveTo(2670,1580,2820,1530,2900,1690);ctx.bezierCurveTo(3010,1870,2890,1990,3060,2180);ctx.bezierCurveTo(3170,2300,3350,2210,3500,2330);
    ctx.strokeStyle='#54735e';ctx.lineWidth=160;ctx.lineCap='round';ctx.stroke();
    ctx.strokeStyle='#3d96a7';ctx.lineWidth=132;ctx.stroke();
    if(state.ecoComplete){ctx.save();ctx.globalAlpha=restorationProgress();ctx.strokeStyle='#54b6bd';ctx.lineWidth=132;ctx.stroke();ctx.restore();}
    ctx.strokeStyle='#a8e3d680';ctx.lineWidth=5;ctx.setLineDash([34,26]);ctx.stroke();ctx.setLineDash([]);ctx.lineCap='butt';
    // Banks and reed beds help the water read as a place rather than a UI stripe.
    for (let i=0;i<18;i+=1) { const x=2580+i*51,y=1510+Math.sin(i*.7)*250;drawReed(x,y,i%2?1:-1); }
  }

  function drawReed(x,y,direction=1) {
    ctx.strokeStyle='#4d7650';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x,y+22);ctx.quadraticCurveTo(x+direction*7,y-3,x+direction*12,y-28);ctx.stroke();
    ctx.fillStyle='#7ea763';ctx.beginPath();ctx.moveTo(x+direction*5,y+3);ctx.quadraticCurveTo(x+direction*26,y-11,x+direction*24,y-24);ctx.quadraticCurveTo(x+direction*6,y-19,x+direction*5,y+3);ctx.fill();
  }

  function drawTree(tree) {
    const {x,y}=tree,s=tree.scale*1.7;
    ctx.fillStyle='#37513a55';ctx.beginPath();ctx.ellipse(x+9*s,y+9*s,47*s,24*s,-.1,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#73523b';ctx.beginPath();ctx.moveTo(x-15*s,y-10*s);ctx.lineTo(x-10*s,y-65*s);ctx.lineTo(x-5*s,y-78*s);ctx.lineTo(x+7*s,y-78*s);ctx.lineTo(x+14*s,y-50*s);ctx.lineTo(x+13*s,y-8*s);ctx.lineTo(x+30*s,y+13*s);ctx.lineTo(x+14*s,y+8*s);ctx.lineTo(x+2*s,y-2*s);ctx.lineTo(x-14*s,y+12*s);ctx.lineTo(x-9*s,y-1*s);ctx.closePath();ctx.fill();
    for (const [ox,oy,r,color] of [[-28,-72,35,'#315f43'],[5,-98,40,'#42774c'],[35,-69,32,'#376b46'],[-4,-56,38,'#568653'],[-36,-49,25,'#6c9858']]) {
      ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x+(ox-r)*s,y+oy*s);ctx.bezierCurveTo(x+(ox-r*1.1)*s,y+(oy-r*.4)*s,x+(ox-r*.55)*s,y+(oy-r)*s,x+ox*s,y+(oy-r*.82)*s);ctx.bezierCurveTo(x+(ox+r*.9)*s,y+(oy-r)*s,x+(ox+r*1.1)*s,y+(oy-r*.2)*s,x+(ox+r)*s,y+oy*s);ctx.bezierCurveTo(x+(ox+r*.6)*s,y+(oy+r*.75)*s,x+(ox-r*.5)*s,y+(oy+r*.72)*s,x+(ox-r)*s,y+oy*s);ctx.fill();
    }
    ctx.strokeStyle='#a7bd7766';ctx.lineWidth=3*s;ctx.beginPath();ctx.moveTo(x-22*s,y-60*s);ctx.quadraticCurveTo(x-8*s,y-93*s,x+7*s,y-115*s);ctx.stroke();
  }

  function drawLandmarks() {
    drawCamp(); drawResearchBench(650,1320); drawLabBuilding(2860,530); drawGlasshouse(1480,1790); drawBridge(3000,1530);
    if (state.ecoComplete) drawRestoredBanks();
  }

  function drawCamp() {
    const x=270,y=1010;ctx.fillStyle='#394b3855';ctx.beginPath();ctx.ellipse(x+180,y+174,230,42,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#7e573d';ctx.beginPath();ctx.moveTo(x,y+130);ctx.lineTo(x+173,y);ctx.lineTo(x+350,y+130);ctx.lineTo(x+326,y+145);ctx.lineTo(x+174,y+40);ctx.lineTo(x+25,y+145);ctx.closePath();ctx.fill();
    ctx.fillStyle='#b55c3c';ctx.beginPath();ctx.moveTo(x+18,y+128);ctx.lineTo(x+173,y+20);ctx.lineTo(x+328,y+128);ctx.lineTo(x+173,y+107);ctx.closePath();ctx.fill();
    ctx.fillStyle='#e1b877';ctx.beginPath();ctx.moveTo(x+28,y+130);ctx.lineTo(x+173,y+39);ctx.lineTo(x+173,y+158);ctx.lineTo(x+31,y+151);ctx.closePath();ctx.fill();
    ctx.fillStyle='#674936';ctx.beginPath();ctx.moveTo(x+173,y+39);ctx.lineTo(x+320,y+130);ctx.lineTo(x+310,y+153);ctx.lineTo(x+173,y+158);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#f6d8a1';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x+173,y+42);ctx.lineTo(x+173,y+155);ctx.moveTo(x+48,y+130);ctx.lineTo(x+173,y+112);ctx.stroke();
    ctx.fillStyle='#e5c58b';ctx.beginPath();ctx.arc(x+173,y+135,13,Math.PI,0);ctx.lineTo(x+186,y+157);ctx.lineTo(x+160,y+157);ctx.closePath();ctx.fill();
  }

  function drawResearchBench(x,y) {
    ctx.fillStyle='#65452f';ctx.beginPath();ctx.moveTo(x-90,y-20);ctx.lineTo(x+95,y-20);ctx.lineTo(x+112,y+4);ctx.lineTo(x-78,y+4);ctx.closePath();ctx.fill();
    ctx.fillStyle='#ba8954';ctx.beginPath();ctx.moveTo(x-92,y-24);ctx.lineTo(x+88,y-24);ctx.lineTo(x+105,y-8);ctx.lineTo(x-84,y-8);ctx.closePath();ctx.fill();
    ctx.fillStyle='#755137';ctx.fillRect(x-72,y+2,13,58);ctx.fillRect(x+72,y+1,13,60);
    ctx.fillStyle='#8dc4bf';ctx.beginPath();ctx.moveTo(x-47,y-31);ctx.lineTo(x-34,y-31);ctx.lineTo(x-31,y-14);ctx.lineTo(x-51,y-14);ctx.closePath();ctx.fill();
    ctx.fillStyle='#d8cb8f';ctx.beginPath();ctx.moveTo(x+4,y-37);ctx.lineTo(x+21,y-37);ctx.lineTo(x+26,y-14);ctx.lineTo(x,y-14);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#ece3c2';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-45,y-28);ctx.lineTo(x-38,y-28);ctx.moveTo(x+7,y-29);ctx.lineTo(x+22,y-29);ctx.stroke();
  }

  function drawLabBuilding(x,y) {
    ctx.fillStyle='#334e5a55';ctx.beginPath();ctx.ellipse(x+170,y+240,240,48,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#b8c9c5';ctx.beginPath();ctx.moveTo(x-20,y+98);ctx.lineTo(x+57,y+35);ctx.lineTo(x+296,y+35);ctx.lineTo(x+365,y+98);ctx.lineTo(x+354,y+218);ctx.lineTo(x-12,y+218);ctx.closePath();ctx.fill();
    ctx.fillStyle='#54798a';ctx.beginPath();ctx.moveTo(x-32,y+100);ctx.lineTo(x+58,y+13);ctx.lineTo(x+300,y+13);ctx.lineTo(x+382,y+100);ctx.lineTo(x+352,y+113);ctx.lineTo(x+291,y+56);ctx.lineTo(x+66,y+56);ctx.lineTo(x-8,y+117);ctx.closePath();ctx.fill();
    ctx.fillStyle='#456a79';ctx.fillRect(x+24,y+112,105,84);ctx.fillRect(x+223,y+112,105,84);
    for(const wx of [x+37,x+237]){ctx.fillStyle='#a8dbe0';ctx.fillRect(wx,y+122,78,58);ctx.strokeStyle='#e7f5ed';ctx.lineWidth=4;ctx.strokeRect(wx,y+122,78,58);ctx.beginPath();ctx.moveTo(wx+39,y+122);ctx.lineTo(wx+39,y+180);ctx.moveTo(wx,y+151);ctx.lineTo(wx+78,y+151);ctx.stroke();}
    ctx.fillStyle='#415d68';ctx.beginPath();ctx.moveTo(x+148,y+218);ctx.lineTo(x+148,y+131);ctx.quadraticCurveTo(x+182,y+90,x+216,y+131);ctx.lineTo(x+216,y+218);ctx.closePath();ctx.fill();
    ctx.fillStyle='#d6b86e';ctx.beginPath();ctx.arc(x+202,y+174,5,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#e5eee4';ctx.font='700 17px Baloo 2,sans-serif';ctx.textAlign='center';ctx.fillText('LABORATORIUM',x+180,y+91);ctx.textAlign='left';
  }

  function drawGlasshouse(x,y) {
    ctx.fillStyle='#5a795444';ctx.beginPath();ctx.ellipse(x+160,y+124,185,35,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#6a805f';ctx.beginPath();ctx.moveTo(x,y+110);ctx.lineTo(x+30,y+24);ctx.lineTo(x+292,y+24);ctx.lineTo(x+326,y+110);ctx.closePath();ctx.fill();
    ctx.fillStyle='#a9d0ba99';ctx.beginPath();ctx.moveTo(x+22,y+101);ctx.lineTo(x+45,y+34);ctx.lineTo(x+278,y+34);ctx.lineTo(x+304,y+101);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#597c67';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(x+20,y+104);ctx.lineTo(x+20,y+128);ctx.lineTo(x+305,y+128);ctx.lineTo(x+305,y+104);ctx.moveTo(x+47,y+34);ctx.lineTo(x+47,y+102);ctx.moveTo(x+162,y+34);ctx.lineTo(x+162,y+102);ctx.moveTo(x+279,y+34);ctx.lineTo(x+279,y+102);ctx.stroke();
    drawPlant(x+98,y+104,.75);drawPlant(x+214,y+104,.8);
  }

  function drawBridge(x,y) {
    ctx.fillStyle='#40584444';ctx.beginPath();ctx.ellipse(x+40,y+42,142,32,-.12,0,Math.PI*2);ctx.fill();
    for(let i=0;i<8;i++){ctx.fillStyle=i%2?'#b9824e':'#c6925b';ctx.beginPath();ctx.moveTo(x-82+i*33,y-12+i*4);ctx.lineTo(x-51+i*33,y-12+i*4);ctx.lineTo(x-47+i*33,y+44+i*4);ctx.lineTo(x-78+i*33,y+44+i*4);ctx.closePath();ctx.fill();ctx.strokeStyle='#76543a';ctx.lineWidth=2;ctx.stroke();}
    ctx.strokeStyle='#714e36';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(x-85,y-23);ctx.quadraticCurveTo(x+8,y-45,x+104,y-2);ctx.moveTo(x-80,y+35);ctx.quadraticCurveTo(x+12,y+9,x+109,y+55);ctx.stroke();
    for(let i=0;i<5;i++){const px=x-72+i*43;ctx.beginPath();ctx.moveTo(px,y-22+i*3);ctx.lineTo(px+2,y+21+i*3);ctx.stroke();}
  }

  function drawMolecularArch(x,y) {
    ctx.strokeStyle='#7595a4';ctx.lineWidth=17;ctx.beginPath();ctx.moveTo(x-75,y+93);ctx.lineTo(x-75,y-32);ctx.quadraticCurveTo(x,y-122,x+75,y-32);ctx.lineTo(x+75,y+93);ctx.stroke();
    ctx.strokeStyle='#d0e2d1';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x-54,y+85);ctx.lineTo(x-54,y-30);ctx.quadraticCurveTo(x,y-91,x+54,y-30);ctx.lineTo(x+54,y+85);ctx.stroke();
    for(const [dx,dy,color] of [[-34,-28,'#87d0c3'],[0,-54,'#ddbd70'],[34,-28,'#9bb7d0']]){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x+dx,y+dy,13,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#f1f0d8';ctx.lineWidth=3;ctx.stroke();}
  }

  function drawObject(item) {
    const collected = (item.kind === 'specimen' && state.discovered.includes(item.id)) || (item.id==='ice'&&state.inventory.includes('Sampel es')) || (item.id==='trash'&&state.inventory.includes('Sampah sungai')) || (item.id==='seedling'&&state.inventory.includes('Bibit tumbuhan lokal')) || (item.id==='river'&&state.ecoComplete);
    if (collected) ctx.globalAlpha = .3;
    if (item.id === 'mentor') drawMentor(item.x,item.y);
    else if (item.id === 'board') drawMissionBoard(item.x,item.y);
    else if (item.id === 'tool') drawMagnifier(item.x,item.y);
    else if (item.id === 'fern') drawPlant(item.x,item.y,.9);
    else if (item.id === 'mushroom') drawMushroom(item.x,item.y,1.12);
    else if (item.id === 'pond') drawWaterSample(item.x,item.y);
    else if (item.id === 'ice') drawIceSample(item.x,item.y);
    else if (item.id === 'matter-table') drawExperimentStation(item.x,item.y);
    else if (item.id === 'classification-table') drawResearchBench(item.x,item.y);
    else if (item.id === 'lab-gate') drawPortal(item.x,item.y,'matter');
    else if (item.id === 'eco-gate') drawPortal(item.x,item.y,'eco');
    else if (item.id === 'cleanup-tool') drawFieldKit(item.x,item.y);
    else if (item.id === 'trash') drawTrash(item.x,item.y);
    else if (item.id === 'seedling') drawPlant(item.x,item.y,1.1);
    else if (item.id === 'river') drawRiverMarker(item.x,item.y);
    else if (item.id === 'molecular-chamber') drawMolecularArch(item.x,item.y);
    ctx.globalAlpha=1;
  }

  function drawMentor(x,y) {
    ctx.fillStyle='#35443655';ctx.beginPath();ctx.ellipse(x,y+5,36,13,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#3f5961';ctx.beginPath();ctx.moveTo(x-23,y-60);ctx.quadraticCurveTo(x,y-76,x+23,y-60);ctx.lineTo(x+26,y-12);ctx.lineTo(x+18,y+4);ctx.lineTo(x-19,y+4);ctx.lineTo(x-27,y-12);ctx.closePath();ctx.fill();
    ctx.fillStyle='#bb7657';ctx.beginPath();ctx.arc(x,y-78,17,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#514236';ctx.beginPath();ctx.arc(x,y-84,18,Math.PI,Math.PI*2);ctx.lineTo(x+17,y-75);ctx.quadraticCurveTo(x,y-89,x-17,y-73);ctx.closePath();ctx.fill();
    ctx.fillStyle='#ead6aa';ctx.fillRect(x-12,y-47,24,5);
    ctx.strokeStyle='#bb7657';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(x-20,y-52);ctx.lineTo(x-35,y-21);ctx.moveTo(x+20,y-52);ctx.lineTo(x+34,y-27);ctx.stroke();
    ctx.fillStyle='#33474e';ctx.fillRect(x-20,y+1,15,23);ctx.fillRect(x+5,y+1,15,23);
  }

  function drawMissionBoard(x,y) {
    ctx.fillStyle='#55452f';ctx.beginPath();ctx.ellipse(x,y+12,37,12,0,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#755239';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(x-22,y+2);ctx.lineTo(x-20,y+58);ctx.moveTo(x+22,y+2);ctx.lineTo(x+20,y+58);ctx.stroke();
    ctx.fillStyle='#9b7049';ctx.beginPath();ctx.moveTo(x-43,y-53);ctx.lineTo(x+39,y-53);ctx.lineTo(x+43,y+4);ctx.lineTo(x-39,y+4);ctx.closePath();ctx.fill();
    ctx.fillStyle='#f0dda9';ctx.beginPath();ctx.moveTo(x-34,y-45);ctx.lineTo(x+31,y-45);ctx.lineTo(x+34,y-4);ctx.lineTo(x-31,y-4);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#8e6644';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-22,y-31);ctx.lineTo(x+21,y-31);ctx.moveTo(x-22,y-20);ctx.lineTo(x+12,y-20);ctx.stroke();
  }

  function drawMagnifier(x,y) {
    ctx.strokeStyle='#8e613d';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(x+9,y-9);ctx.lineTo(x+32,y+20);ctx.stroke();
    ctx.fillStyle='#c9a75b';ctx.beginPath();ctx.arc(x-2,y-23,25,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#9cd0c977';ctx.beginPath();ctx.arc(x-2,y-23,18,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#f3df9e';ctx.lineWidth=4;ctx.beginPath();ctx.arc(x-2,y-23,21,0,Math.PI*2);ctx.stroke();
    ctx.strokeStyle='#ffffffaa';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x-8,y-29,7,3.5,5.3);ctx.stroke();
  }

  function drawPlant(x,y,s=1) {
    ctx.fillStyle='#354d3655';ctx.beginPath();ctx.ellipse(x,y+8,31*s,11*s,0,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#587b45';ctx.lineWidth=5*s;ctx.beginPath();ctx.moveTo(x,y+5);ctx.quadraticCurveTo(x-5*s,y-24*s,x,y-55*s);ctx.stroke();
    for(let i=0;i<7;i++){const side=i%2?-1:1,yy=y-14*s-i*6*s;ctx.fillStyle=i%3?'#61964f':'#83aa5a';ctx.beginPath();ctx.moveTo(x,yy);ctx.quadraticCurveTo(x+side*11*s,yy-18*s,x+side*30*s,yy-13*s);ctx.quadraticCurveTo(x+side*26*s,yy+2*s,x,yy);ctx.fill();ctx.strokeStyle='#b2cc7d88';ctx.lineWidth=1.4*s;ctx.beginPath();ctx.moveTo(x,yy);ctx.lineTo(x+side*24*s,yy-10*s);ctx.stroke();}
    ctx.fillStyle='#d4c878';ctx.beginPath();ctx.arc(x,y-58*s,5*s,0,Math.PI*2);ctx.fill();
  }

  function drawMushroom(x,y,s=1) {
    ctx.fillStyle='#354d3655';ctx.beginPath();ctx.ellipse(x,y+7,33*s,12*s,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#ead9af';ctx.beginPath();ctx.moveTo(x-8*s,y+3);ctx.quadraticCurveTo(x-12*s,y-21*s,x-3*s,y-35*s);ctx.lineTo(x+8*s,y-35*s);ctx.quadraticCurveTo(x+14*s,y-18*s,x+8*s,y+3);ctx.closePath();ctx.fill();
    ctx.fillStyle='#b96248';ctx.beginPath();ctx.moveTo(x-34*s,y-29*s);ctx.quadraticCurveTo(x-27*s,y-58*s,x,y-55*s);ctx.quadraticCurveTo(x+30*s,y-58*s,x+36*s,y-29*s);ctx.quadraticCurveTo(x+20*s,y-17*s,x,y-23*s);ctx.quadraticCurveTo(x-20*s,y-17*s,x-34*s,y-29*s);ctx.closePath();ctx.fill();
    for(const [dx,dy,r] of [[-15,-36,4],[2,-45,4],[20,-35,3]]){ctx.fillStyle='#f4dfb7';ctx.beginPath();ctx.arc(x+dx*s,y+dy*s,r*s,0,Math.PI*2);ctx.fill();}
  }

  function drawWaterSample(x,y) {
    ctx.fillStyle='#405a4255';ctx.beginPath();ctx.ellipse(x,y+7,35,13,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#739f61';ctx.beginPath();ctx.ellipse(x,y,41,26,.1,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#4a9eaf';ctx.beginPath();ctx.ellipse(x,y-2,30,17,.1,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#bce0b4';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x-3,y-3,14,6,0,0,Math.PI*2);ctx.stroke();
    drawReed(x+33,y+8,1);drawReed(x-31,y+8,-1);
  }

  function drawIceSample(x,y) {
    ctx.fillStyle='#42607155';ctx.beginPath();ctx.ellipse(x,y+8,35,12,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#c8eff1';ctx.strokeStyle='#f4ffff';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x-24,y-5);ctx.lineTo(x-17,y-39);ctx.lineTo(x+8,y-50);ctx.lineTo(x+28,y-31);ctx.lineTo(x+21,y+1);ctx.lineTo(x-4,y+9);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.strokeStyle='#8ac9da';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-15,y-32);ctx.lineTo(x+8,y-20);ctx.lineTo(x+21,y-31);ctx.moveTo(x+8,y-20);ctx.lineTo(x+4,y+2);ctx.stroke();
  }

  function drawExperimentStation(x,y) {
    ctx.fillStyle='#3f596155';ctx.beginPath();ctx.ellipse(x,y+22,124,30,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#526e78';ctx.beginPath();ctx.moveTo(x-107,y-36);ctx.lineTo(x+99,y-36);ctx.lineTo(x+119,y-11);ctx.lineTo(x-94,y-11);ctx.closePath();ctx.fill();
    ctx.fillStyle='#b5c7c0';ctx.beginPath();ctx.moveTo(x-98,y-41);ctx.lineTo(x+91,y-41);ctx.lineTo(x+109,y-23);ctx.lineTo(x-88,y-23);ctx.closePath();ctx.fill();
    ctx.fillStyle='#526e78';ctx.beginPath();ctx.moveTo(x-83,y-22);ctx.lineTo(x-70,y-22);ctx.lineTo(x-65,y+37);ctx.lineTo(x-81,y+37);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(x+75,y-22);ctx.lineTo(x+90,y-22);ctx.lineTo(x+94,y+37);ctx.lineTo(x+78,y+37);ctx.closePath();ctx.fill();
    ctx.fillStyle='#bed5d2';ctx.beginPath();ctx.moveTo(x-26,y-53);ctx.lineTo(x-17,y-53);ctx.lineTo(x-12,y-30);ctx.lineTo(x-32,y-30);ctx.closePath();ctx.fill();
    ctx.fillStyle='#68b9c3';ctx.fillRect(x-29,y-38,14,7);ctx.fillStyle='#9baec1';ctx.fillRect(x+22,y-42,35,5);ctx.fillRect(x+28,y-37,5,15);ctx.fillRect(x+48,y-37,5,15);
  }

  function drawPortal(x,y,kind) {
    const glow=kind==='matter'?'#7ed7df':'#89d184';
    ctx.fillStyle='#364b3f55';ctx.beginPath();ctx.ellipse(x,y+17,79,24,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#536d69';ctx.beginPath();ctx.moveTo(x-62,y+10);ctx.lineTo(x-56,y-72);ctx.quadraticCurveTo(x,y-139,x+56,y-72);ctx.lineTo(x+62,y+10);ctx.lineTo(x+43,y+10);ctx.lineTo(x+40,y-69);ctx.quadraticCurveTo(x,y-115,x-40,y-69);ctx.lineTo(x-43,y+10);ctx.closePath();ctx.fill();
    ctx.fillStyle=glow+'77';ctx.beginPath();ctx.moveTo(x-35,y+2);ctx.lineTo(x-34,y-67);ctx.quadraticCurveTo(x,y-111,x+34,y-67);ctx.lineTo(x+35,y+2);ctx.closePath();ctx.fill();
    ctx.strokeStyle=glow;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x-27,y-3);ctx.quadraticCurveTo(x,y-127,x+27,y-3);ctx.stroke();
    ctx.fillStyle='#d9e6cc';ctx.font='700 14px Baloo 2,sans-serif';ctx.textAlign='center';ctx.fillText(kind==='matter'?'LAB':'ECO',x,y+32);ctx.textAlign='left';
  }

  function drawFieldKit(x,y) {
    ctx.fillStyle='#455b4855';ctx.beginPath();ctx.ellipse(x,y+11,40,14,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#4a7853';ctx.beginPath();ctx.moveTo(x-30,y-25);ctx.quadraticCurveTo(x-30,y-38,x-15,y-38);ctx.lineTo(x+15,y-38);ctx.quadraticCurveTo(x+30,y-38,x+30,y-25);ctx.lineTo(x+35,y+5);ctx.quadraticCurveTo(x,y+19,x-35,y+5);ctx.closePath();ctx.fill();
    ctx.fillStyle='#c69a53';ctx.fillRect(x-18,y-18,36,5);ctx.strokeStyle='#d6c18b';ctx.lineWidth=3;ctx.strokeRect(x-18,y-18,36,23);
    ctx.strokeStyle='#d8e3bd';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x-5,y-7);ctx.lineTo(x+4,y-7);ctx.moveTo(x,y-12);ctx.lineTo(x,y-2);ctx.stroke();
  }

  function drawTrash(x,y) {
    ctx.fillStyle='#40564255';ctx.beginPath();ctx.ellipse(x,y+8,29,12,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#775b4d';ctx.beginPath();ctx.moveTo(x-20,y-23);ctx.lineTo(x+17,y-27);ctx.lineTo(x+23,y+4);ctx.quadraticCurveTo(x,y+14,x-23,y+3);ctx.closePath();ctx.fill();
    ctx.fillStyle='#9b8064';ctx.beginPath();ctx.moveTo(x-15,y-27);ctx.quadraticCurveTo(x,y-37,x+18,y-27);ctx.lineTo(x+13,y-21);ctx.lineTo(x-13,y-19);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#c5ae88';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-8,y-19);ctx.lineTo(x-5,y+1);ctx.moveTo(x+3,y-20);ctx.lineTo(x+5,y+2);ctx.stroke();
  }

  function drawRiverMarker(x,y) {
    ctx.fillStyle='#f2dfad';ctx.beginPath();ctx.ellipse(x,y+4,37,12,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#6f573d';ctx.beginPath();ctx.moveTo(x-38,y-12);ctx.lineTo(x+36,y-12);ctx.lineTo(x+26,y+3);ctx.lineTo(x-28,y+3);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#735239';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x,y-13);ctx.lineTo(x,y-77);ctx.stroke();
    ctx.fillStyle='#ead49b';ctx.beginPath();ctx.moveTo(x+2,y-71);ctx.lineTo(x+49,y-71);ctx.lineTo(x+40,y-43);ctx.lineTo(x+2,y-43);ctx.closePath();ctx.fill();
    ctx.fillStyle='#5d8b55';ctx.beginPath();ctx.moveTo(x+13,y-57);ctx.quadraticCurveTo(x+22,y-68,x+35,y-60);ctx.quadraticCurveTo(x+28,y-49,x+13,y-57);ctx.fill();
    ctx.strokeStyle='#426f48';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+14,y-57);ctx.lineTo(x+32,y-60);ctx.stroke();
  }

  function drawRestoredBanks() {
    const progress=restorationProgress();
    for(const [x,y,s] of [[2680,1550,.8],[2970,1660,1],[3120,2140,1.15],[3370,1920,.9],[2760,2070,.8]]){ctx.save();ctx.globalAlpha=progress;drawPlant(x,y,s*progress);ctx.restore();}
    if(progress<1){ctx.save();ctx.globalAlpha=.55*(1-progress);for(let i=0;i<9;i++){const x=2700+(i*83)%690,y=1560+(i*59)%600+Math.sin(performance.now()/350+i)*8;ctx.fillStyle='#e7dfa0';ctx.beginPath();ctx.arc(x,y,2.2+(i%3),0,Math.PI*2);ctx.fill();}ctx.restore();}
  }

  function drawPlayer() {
    const image = poseImages[state.player.pose] || poseImages.idle;
    ctx.fillStyle = '#17352d66';ctx.beginPath();ctx.ellipse(state.player.x,state.player.y+5,31,11,-.08,0,Math.PI*2);ctx.fill();
    if (image?.complete && image.naturalWidth) {
      ctx.save();
      if (state.player.direction === 'left') { ctx.translate(state.player.x * 2, 0); ctx.scale(-1, 1); }
      ctx.drawImage(image,state.player.x-47,state.player.y-128,94,132);
      ctx.restore();
    } else {
      ctx.fillStyle='#315e4d';ctx.beginPath();ctx.ellipse(state.player.x,state.player.y-47,24,41,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#ba7658';ctx.beginPath();ctx.arc(state.player.x,state.player.y-91,20,0,Math.PI*2);ctx.fill();
    }
  }

  function drawExperimentParticles(time) {
    roundRect(2828,680,204,148,22,'#344e5466'); roundRect(2836,672,194,142,22,'#e4eee5');
    ctx.fillStyle='#b7d8d8';ctx.beginPath();ctx.moveTo(2895,717);ctx.lineTo(2910,717);ctx.lineTo(2914,733);ctx.lineTo(2948,787);ctx.quadraticCurveTo(2955,801,2938,805);ctx.lineTo(2870,805);ctx.quadraticCurveTo(2855,802,2865,785);ctx.lineTo(2892,736);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#fafff5';ctx.lineWidth=4;ctx.stroke();
    const {phase,temperature}=state.experiment;const count=phase==='gas'?11:phase==='cair'?13:16;
    for(let i=0;i<count;i++){
      let x,y;
      if(phase==='padat'){x=2876+(i%4)*13;y=790-Math.floor(i/4)*11;}
      else if(phase==='cair'){x=2874+((i*31+Math.sin(time/350+i)*9)%58);y=795-((i*19+Math.cos(time/290+i)*8)%45);}
      else{x=2870+((i*37+Math.sin(time/110+i)*22)%65);y=728+((i*23+Math.cos(time/120+i)*22)%67);}
      ctx.fillStyle=phase==='gas'?'#ba85d8':phase==='cair'?'#35a9cb':'#526eb0';ctx.beginPath();ctx.arc(x,y,4.5,0,Math.PI*2);ctx.fill();
    }
    ctx.fillStyle='#314e4a';ctx.font='700 13px Baloo 2,sans-serif';ctx.textAlign='center';ctx.fillText(`${Math.round(temperature)} °C · ${phase}`,2935,696);ctx.textAlign='left';
  }

  function completeMatterIfReady() {
    if (state.experiment.heatedOnce && state.experiment.phase === 'cair' && !state.matterComplete) {
      state.matterComplete = true;
      state.unlocked = ['base', 'living', 'matter', 'eco'];
      state.quest = 'Pulihkan habitat sungai di Eco Adventure.';
      state.journal.push({ title: 'Perubahan wujud', fact: `Sampel es mencair pada ${Math.round(state.experiment.temperature)} °C. Partikel cair tetap berdekatan dan bergerak.` });
      state.player.pose = 'celebrating';
      poseUntil = performance.now() + 1500;
      if (!state.achievements.includes('matter-observer')) state.achievements.push('matter-observer');
      state.dialogue = 'Eksperimen berhasil. Es telah mencair dan Eco Adventure terbuka melalui gerbang timur.';
      return true;
    }
    return false;
  }

  function updateExperiment(dt) {
    const previous = state.experiment;
    const next = advanceExpeditionExperiment(previous, dt, state.paused || state.panel !== 'experiment');
    state.experiment = next;
    const completed = completeMatterIfReady();
    if (completed) {
      state.experiment.heating = false;
      state.experiment.cooling = false;
    }
    if (completed || previous.phase !== next.phase || previous.heating !== next.heating || previous.cooling !== next.cooling) emit();
  }

  function stopExperiment() {
    state.experiment.heating = false;
    state.experiment.cooling = false;
    completeMatterIfReady();
  }

  const FRAME_INTERVAL_MS = window.matchMedia?.('(max-width: 780px)').matches ? 1000 / 30 : 1000 / 60;
  function render(time = 0) {
    if (disposed) return;
    if (lastRenderAt && time - lastRenderAt < FRAME_INTERVAL_MS) {
      raf = requestAnimationFrame(render);
      return;
    }
    const elapsed = lastRenderAt ? time - lastRenderAt : FRAME_INTERVAL_MS;
    lastRenderAt = time;
    const dt = Math.min(.04, Math.max(0, elapsed / 1000));
    // ResizeObserver already handles canvas dimensions; avoid a layout read every frame.
    if (!observer) resizeIfNeeded();
    if (!state.paused && !state.panel) updatePlayer(dt);
    updateExperiment(dt);
    const currentRegion = regionAt(state.player.x,state.player.y);
    if (currentRegion.id !== lastRegion) { lastRegion = currentRegion.id; expeditionAudio.setRegion(lastRegion); emit(); }
    if (time - lastSave > 1800) { save?.({ ...state, player: { ...state.player } }); lastSave = time; }
    if (!cameraReady) { cameraX=state.player.x-viewW/2;cameraY=state.player.y-viewH/2;cameraReady=true; }
    ({x:cameraX,y:cameraY}=expeditionCameraFollow(cameraX,cameraY,state.player.x,state.player.y,viewW,viewH,dt));
    const near = closestObject();
    if (threeScene) {
      threeScene.update(state, cameraYaw, dt, time);
      ctx.clearRect(0, 0, viewW, viewH);
    } else {
      ctx.clearRect(0, 0, viewW, viewH);
      ctx.save(); ctx.translate(-cameraX, -cameraY); drawWorld(cameraX, cameraY, time); ctx.restore();
      if (near && !state.paused && !state.panel) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        roundRect(viewW / 2 - 128, viewH - 55, 256, 38, 12, '#fff4d9ee');
        ctx.fillStyle = '#23493e'; ctx.font = '700 15px Baloo 2, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('[E / SPASI] ' + near.label, viewW / 2, viewH - 30); ctx.textAlign = 'left';
      }
    }
    frame = requestAnimationFrame(render);
  }
  let oldWidth = 0, oldHeight = 0;
  function resizeIfNeeded() { const rect = canvas.getBoundingClientRect(); if (rect.width !== oldWidth || rect.height !== oldHeight) { oldWidth = rect.width; oldHeight = rect.height; resize(); } }
  function updatePlayer(dt) {
    if (poseUntil && performance.now() >= poseUntil && ['interacting', 'celebrating'].includes(state.player.pose)) {
      state.player.pose = 'idle'; poseUntil = 0;
    }
    const horizontal = Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft'));
    const vertical = Number(keys.has('s') || keys.has('arrowdown')) - Number(keys.has('w') || keys.has('arrowup'));
    let dx = horizontal, dy = vertical;
    if (joystick) { dx = joystick.x; dy = joystick.y; }
    if (threeScene) ({ dx, dy } = expeditionCameraRelativeInput(dx, dy, cameraYaw));
    if (!dx && !dy) { if (state.player.pose === 'walking') state.player.pose = 'idle'; return; }
    const length = Math.hypot(dx, dy) || 1; dx /= length; dy /= length;
    state.player.direction = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
    state.player.pose = 'walking';
    const previousPosition = { x: state.player.x, y: state.player.y };
    state.player=moveExpeditionPlayer(state.player,dx,dy,dt,state.unlocked);
    if (state.player.x !== previousPosition.x || state.player.y !== previousPosition.y) {
      stepPulse += Math.max(0, Number(dt) || 0);
      if (stepPulse >= .34) {
        const surface = regionAt(state.player.x, state.player.y).id;
        expeditionAudio.playStep(surface === 'base' ? 'wood' : surface === 'living' ? 'grass' : surface === 'matter' ? 'stone' : 'soil');
        stepPulse = 0;
      }
    }
  }
  function interact() {
    if (state.paused || state.panel) return;
    const item = closestObject(); if (!item) return;
    expeditionAudio.unlock();
    expeditionAudio.playInteraction(item.kind === 'specimen' ? 'discovery' : 'soft');
    state.player.pose = 'interacting'; poseUntil = performance.now() + 900;
    if (item.id === 'mentor') {
      state.questStarted = true; state.quest = state.questDone ? 'Bawa sampel es ke meja eksperimen dan ubah menjadi air.' : 'Kumpulkan tiga spesimen alam di Living Kingdom.';
      state.dialogue = state.questDone ? 'Mentor Raka: Bagus, sampelmu sudah tercatat. Gerbang lab terbuka; bawa es ke meja eksperimen dan amati perubahan partikelnya.' : 'Mentor Raka: Ambil kaca pembesar di meja, lalu cari tiga spesimen di jalur hutan. Dekati objek dan tekan E.';
    } else if (item.id === 'board') {
      state.panel = 'journal'; state.dialogue = state.quest;
    } else if (item.id === 'tool' || item.id === 'cleanup-tool') {
      if(item.id==='cleanup-tool'&&!state.matterComplete){state.dialogue='Selesaikan eksperimen wujud zat untuk membuka ekspedisi konservasi.';emit();return;}
      if(item.id==='cleanup-tool'&&!state.inventory.includes('Peralatan pemulihan'))state.inventory.push('Peralatan pemulihan');
      if(item.id==='cleanup-tool')state.ecoEvidence.cleanupKit=true;
      if (item.id==='tool'&&!state.inventory.includes('Kaca pembesar')) state.inventory.push('Kaca pembesar');
      state.dialogue = item.id==='tool'?'Kaca pembesar ditambahkan ke inventory. Gunakan untuk memeriksa spesimen.':'Peralatan pemulihan siap digunakan di tepi sungai.';
    } else if (item.kind === 'specimen') {
      if (!state.questStarted) state.dialogue = 'Temui mentor di base camp untuk memulai quest ekspedisi.';
      else if (!state.inventory.includes('Kaca pembesar')) state.dialogue = 'Ambil kaca pembesar dari meja peralatan di base camp dahulu.';
      else if (!state.discovered.includes(item.id)) {
        state.discovered.push(item.id); state.inventory.push(item.label); state.journal.push({ title: item.label, fact: item.fact });
        state.dialogue = `${item.label} tersimpan di inventory dan journal. ${item.fact}`;
        if (state.discovered.length === 3) { state.questDone = true; state.quest = 'Bawa sampel es ke meja eksperimen dan ubah menjadi air.'; state.unlocked = ['base', 'living', 'matter']; state.player.pose = 'celebrating';poseUntil=performance.now()+1500;if(!state.achievements.includes('forest-researcher'))state.achievements.push('forest-researcher'); }
      } else state.dialogue = 'Spesimen ini sudah tercatat di journal.';
    } else if(item.id==='ice'){
      if(!state.questDone)state.dialogue='Mentor meminta kamu mengamati organisme terlebih dahulu.';
      else if(!state.inventory.includes('Sampel es')){state.inventory.push('Sampel es');state.journal.push({title:'Sampel es',fact:'Es merupakan air berwujud padat. Pemanasan menambah energi gerak partikel.'});state.dialogue='Sampel es masuk inventory. Bawa ke meja eksperimen.';}
      else state.dialogue='Kamu sudah membawa sampel es.';
    } else if(item.id==='matter-table'){
      if(!state.inventory.includes('Sampel es'))state.dialogue='Ambil sampel es di meja pendingin terlebih dahulu.';
      else {state.panel='experiment';state.dialogue='Atur suhu, nyalakan pemanas, lalu hentikan setelah es berubah menjadi cair.';}
    } else if(item.id==='classification-table'){
      state.dialogue='Meja klasifikasi: pakis termasuk tumbuhan, jamur berada pada kelompok fungi, dan sampel kolam menunjukkan komponen abiotik.';
    } else if(item.kind==='collectible'){
      if(!state.matterComplete)state.dialogue='Selesaikan eksperimen di laboratorium sebelum masuk ke area pemulihan.';
      else if(item.id==='trash'&&!state.inventory.includes('Sampah sungai')){state.inventory.push('Sampah sungai');state.ecoEvidence.trashCollected=true;state.dialogue='Sampah berhasil diangkat. Bawa ke lokasi pemulihan sungai.';}
      else if(item.id==='seedling'&&!state.inventory.includes('Bibit tumbuhan lokal')){state.inventory.push('Bibit tumbuhan lokal');state.ecoEvidence.seedlingCollected=true;state.dialogue='Bibit tumbuhan lokal tersimpan. Tanam di lokasi pemulihan.';}
      else state.dialogue='Objek ini sudah ada di inventory.';
    } else if(item.id==='river'){
      if(state.ecoComplete)state.dialogue='Sungai dan vegetasi tepi habitat sudah pulih.';
      else if(!state.inventory.includes('Peralatan pemulihan')||!state.inventory.includes('Sampah sungai')||!state.inventory.includes('Bibit tumbuhan lokal'))state.dialogue='Perlu peralatan pemulihan, sampah yang dikumpulkan, dan bibit lokal.';
      else{state.ecoEvidence.riverRestored=true;state.ecoComplete=state.matterComplete&&state.discovered.length===3&&Object.values(state.ecoEvidence).every(Boolean);if(state.ecoComplete)ecoTransitionAt=performance.now();state.inventory=state.inventory.filter((value)=>!['Sampah sungai','Bibit tumbuhan lokal'].includes(value));state.journal.push({title:'Pemulihan sungai',fact:'Sampah dibersihkan dan vegetasi lokal ditanam kembali di tepi habitat.'});state.quest='Habitat sungai pulih. Ekspedisi konservasi selesai.';state.player.pose='celebrating';poseUntil=performance.now()+1500;state.dialogue='Habitat berubah: sampah dibersihkan dan vegetasi lokal tumbuh kembali.';if(!state.achievements.includes('habitat-restorer'))state.achievements.push('habitat-restorer');if(state.ecoComplete)state.paused=true;}
    } else if (item.kind === 'gate') {
      if (state.unlocked.includes(item.target)) { const spawn=expeditionGateSpawn(item.target);state.player.x=spawn[0];state.player.y=spawn[1];state.dialogue = `Memasuki ${WORLD.regions.find((r) => r.id === item.target)?.name}.`; }
      else state.dialogue = item.target==='eco'?'Selesaikan eksperimen perubahan wujud untuk membuka Eco Adventure.':'Jalur ini terbuka setelah quest spesimen selesai.';
    } else { state.dialogue = item.fact || 'Stasiun penelitian.'; }
    emit();
  }
  function clearMovementInput() {
    keys.clear();
    joystick = null;
    resetJoystickVisual();
    cameraDrag = null;
  }
  function keyDown(event) {
    const key = String(event.key || '').toLowerCase();
    const target = event.target;
    const isEditable = target?.isContentEditable || target?.matches?.('input, textarea, select, [contenteditable="true"]');
    if (isEditable) return;
    if (['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','e',' '].includes(key)) expeditionAudio.unlock();

    if (key === 'escape') {
      clearMovementInput();
      if (state.paused || state.panel) {
        state.paused = false;
        state.panel = '';
      } else {
        state.paused = true;
        state.panel = 'paused';
      }
      stopExperiment();
      emit();
      event.preventDefault?.();
      return;
    }

    if (state.paused) return;
    const isActionControl = Boolean(target?.closest?.('button, a'));
    if (key === ' ' && isActionControl) return;
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault?.();

    if (key === 'i' || key === 'j' || key === 'm') {
      if (event.repeat) return;
      const requestedPanel = key === 'i' ? 'inventory' : key === 'j' ? 'journal' : 'map';
      const nextPanel = state.panel === requestedPanel ? '' : requestedPanel;
      if (nextPanel !== 'experiment') stopExperiment();
      state.panel = nextPanel;
      emit();
      return;
    }
    if (state.panel) return;

    if (['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(key)) {
      keys.add(key);
    } else if ((key === 'e' || key === ' ') && !event.repeat) {
      interact();
    }
  }
  function keyUp(event) { keys.delete(String(event.key || '').toLowerCase()); }
  function touchStart(event) {
    if (joystick || state.paused || state.panel) return;
    expeditionAudio.unlock();
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / Math.max(1, rect.width);
    const y = (event.clientY - rect.top) / Math.max(1, rect.height);
    if (x < .34 && y > .62 && event.pointerType !== 'mouse') {
      joystick = { x: 0, y: 0, startX: event.clientX, startY: event.clientY, pointerId: event.pointerId };
      joystickRoot?.classList.add('is-active');
      event.preventDefault?.();
      event.currentTarget.setPointerCapture?.(event.pointerId);
    } else if (threeScene) {
      cameraDrag = { pointerId: event.pointerId, lastX: event.clientX };
      event.currentTarget.setPointerCapture?.(event.pointerId);
    }
  }
  function touchMove(event) {
    if (joystick?.pointerId === event.pointerId) {
      joystick.x = clamp((event.clientX - joystick.startX) / 48, -1, 1);
      joystick.y = clamp((event.clientY - joystick.startY) / 48, -1, 1);
      if (joystickThumb) joystickThumb.style.transform = 'translate(' + (joystick.x * 27) + 'px, ' + (joystick.y * 27) + 'px)';
      return;
    }
    if (cameraDrag?.pointerId === event.pointerId) {
      cameraYaw -= (event.clientX - cameraDrag.lastX) * (event.pointerType === 'mouse' ? .006 : .008);
      cameraDrag.lastX = event.clientX;
      event.preventDefault?.();
    }
  }
  function touchEnd(event) {
    if (joystick?.pointerId === event.pointerId) { joystick = null; resetJoystickVisual(); }
    if (cameraDrag?.pointerId === event.pointerId) cameraDrag = null;
  }
  const onWindowBlur = () => clearMovementInput();
  const onVisibilityChange = () => {
    if (typeof document !== 'undefined' && document.hidden) { clearMovementInput(); expeditionAudio.suspend(); }
  }

  function buttonClick(event) {
    const action = event.target.closest?.('[data-expedition-action]')?.dataset?.expeditionAction;
    if (!action) return;
    if (action === 'interact') interact();
    else if (action === 'help') {
      state.panel = state.panel === 'help' ? '' : 'help';
      state.paused = false;
      emit();
    } else if (action === 'inventory' || action === 'journal' || action === 'map') {
      const nextPanel = state.panel === action ? '' : action;
      if (nextPanel !== 'experiment') stopExperiment();
      state.panel = nextPanel;
      state.paused = false;
      emit();
    } else if (action === 'heater') {
      state.experiment.heating = !state.experiment.heating;
      state.experiment.cooling = false;
      if (state.experiment.heating) state.experiment.heatedOnce = true;
      else completeMatterIfReady();
      emit();
    } else if (action === 'cooler') {
      state.experiment.cooling = !state.experiment.cooling;
      state.experiment.heating = false;
      emit();
    } else if (action === 'close-panel') {
      stopExperiment();
      state.panel = '';
      emit();
    } else if (action === 'resume') {
      state.paused = false;
      state.panel = '';
      emit();
    } else if (action === 'pause') {
      state.paused = !state.paused;
      if (state.paused) stopExperiment();
      state.panel = state.paused ? 'paused' : '';
      emit();
    }
  }
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
  observer?.observe(canvas);
  if (!observer) window.addEventListener('resize', resize);
  window.addEventListener('blur', onWindowBlur);
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onVisibilityChange);
  keyboardTarget.addEventListener('keydown', keyDown);
  keyboardTarget.addEventListener('keyup', keyUp);
  canvas.addEventListener('pointerdown', touchStart);
  canvas.addEventListener('pointermove', touchMove);
  canvas.addEventListener('pointerup', touchEnd);
  canvas.addEventListener('pointercancel', touchEnd);
  canvas.addEventListener('lostpointercapture', touchEnd);
  canvas.parentElement?.addEventListener('click', buttonClick);
  resize(); emit(); raf = requestAnimationFrame(render);
  return {
    state,
    interact,
    setTemperature(value) {
      const next = Number(value);
      state.experiment.target = clamp(Number.isFinite(next) ? next : 25, -20, 120);
    },
    setQuality(level) {
      return threeScene?.setQuality?.(level) || 'low';
    },
    getQuality() {
      return threeScene?.getQuality?.() || 'low';
    },
    returnToBaseCamp() {
      clearMovementInput();
      stopExperiment();
      state.player.x = 500;
      state.player.y = 1240;
      state.player.pose = 'idle';
      state.panel = '';
      state.paused = false;
      state.dialogue = 'Kembali ke Explorer Base Camp. Progress ekspedisi tetap tersimpan.';
      emit();
    },
    dispose() {
      disposed = true;
      clearMovementInput();
      save?.({ ...state, player: { ...state.player }, experiment: { ...state.experiment, heating: false, cooling: false } });
      cancelAnimationFrame(raf);
      window.clearTimeout(saveTimer);
      observer?.disconnect();
      threeScene?.dispose();
      expeditionAudio.dispose();
      if (!observer) window.removeEventListener('resize', resize);
      window.removeEventListener('blur', onWindowBlur);
      if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onVisibilityChange);
      keyboardTarget.removeEventListener('keydown', keyDown);
      keyboardTarget.removeEventListener('keyup', keyUp);
      canvas.removeEventListener('pointerdown', touchStart);
      canvas.removeEventListener('pointermove', touchMove);
      canvas.removeEventListener('pointerup', touchEnd);
      canvas.removeEventListener('pointercancel', touchEnd);
      canvas.removeEventListener('lostpointercapture', touchEnd);
      canvas.parentElement?.removeEventListener('click', buttonClick);
    }
  };
}

export const expeditionWorld = WORLD;
