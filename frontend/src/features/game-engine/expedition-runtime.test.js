import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceExpeditionExperiment, normalizeExpeditionResumeState, expeditionCameraFollow, expeditionGateSpawn, expeditionIntersectsCollider, expeditionRegionAt, moveExpeditionPlayer, nearestExpeditionObject, expeditionWorld, mountExpedition } from './expedition-runtime.js';
import { EXPEDITION_TREE_LAYOUT } from './expedition-three.js';

test('expedition uses a roomy two-dimensional map with connected world areas', () => {
  assert.equal(expeditionWorld.width, 3800);
  assert.equal(expeditionWorld.height, 2600);
  assert.equal(expeditionWorld.regions.length, 4);
  assert.equal(expeditionRegionAt(500, 1290), 'base');
  assert.equal(expeditionRegionAt(1500, 1100), 'living');
  assert.equal(expeditionRegionAt(2900, 800), 'matter');
  assert.equal(expeditionRegionAt(2900, 1900), 'eco');
});

test('3D tree meshes and Base Camp props share accurate legacy-coordinate collision data', () => {
  const tree = EXPEDITION_TREE_LAYOUT[0];
  assert.ok(tree);
  assert.equal(expeditionIntersectsCollider(tree.x, tree.y, 23), true);
  assert.equal(expeditionIntersectsCollider(360, 1065, 23), true, 'tent');
  assert.equal(expeditionIntersectsCollider(650, 1240, 23), true, 'expedition board');
  assert.equal(expeditionIntersectsCollider(700, 1430, 23), true, 'equipment bench');
  assert.equal(expeditionIntersectsCollider(545, 1450, 23), true, 'campfire');
  assert.equal(expeditionIntersectsCollider(300, 1320, 23), true, 'supply crates');
  assert.equal(expeditionIntersectsCollider(245, 1210, 23), true, 'left lantern post');
  assert.equal(expeditionIntersectsCollider(785, 1360, 23), true, 'right lantern post');
  assert.equal(expeditionIntersectsCollider(790, 1080, 23), true, 'Base Camp flag');
  assert.equal(expeditionIntersectsCollider(500, 1240, 23), false, 'player spawn remains clear');
  assert.equal(expeditionIntersectsCollider(800, 1300, 23), false, 'main camp path remains clear');
});

test('locked gate colliders disappear only after their matching region unlocks', () => {
  assert.equal(expeditionIntersectsCollider(2220, 900, 23, ['base', 'living']), true);
  assert.equal(expeditionIntersectsCollider(2220, 900, 23, ['base', 'living', 'matter']), false);
  assert.equal(expeditionIntersectsCollider(2800, 1250, 23, ['base', 'living', 'matter']), true);
  assert.equal(expeditionIntersectsCollider(2800, 1250, 23, ['base', 'living', 'matter', 'eco']), false);
  assert.ok(EXPEDITION_TREE_LAYOUT.every((tree) => Math.hypot(tree.x - 2220, tree.y - 900) >= 165), 'Matter Lab gate corridor stays clear of trees');
  assert.ok(EXPEDITION_TREE_LAYOUT.every((tree) => Math.hypot(tree.x - 2800, tree.y - 1250) >= 165), 'Eco gate corridor stays clear of trees');
});

test('player movement stops at locked regions and colliders while keeping free paths walkable', () => {
  const freeMove = moveExpeditionPlayer({x:500,y:1180},1,0,.5,['base','living']);
  assert.ok(Math.abs(freeMove.x - 625) < 1e-8);
  assert.equal(freeMove.y, 1180);
  assert.deepEqual(moveExpeditionPlayer({x:2210,y:900},1,0,.4,['base','living']),{x:2210,y:900});
  assert.deepEqual(moveExpeditionPlayer({x:2210,y:900},1,0,.4,['base','living','matter']),{x:2310,y:900});
});

test('interaction range, gate spawns, and camera follow match the redesigned map', () => {
  assert.equal(nearestExpeditionObject(430,1190)?.id,'mentor');
  assert.equal(nearestExpeditionObject(1200,700)?.id,'fern');
  assert.deepEqual(expeditionGateSpawn('matter'),[2380,900]);
  assert.deepEqual(expeditionGateSpawn('eco'),[2900,1460]);
  const camera=expeditionCameraFollow(0,0,1200,1000,900,650,.2);
  assert.ok(camera.x>0 && camera.x<1200);
  assert.ok(camera.y>0 && camera.y<1000);
  assert.deepEqual(expeditionCameraFollow(3500,2400,3770,2570,900,650,.2),{x:2900,y:1950});
});

test('canvas runtime renders a frame and starts the mentor quest without browser globals', () => {
  const names=['window','Image','ResizeObserver','requestAnimationFrame','cancelAnimationFrame'];
  const old=Object.fromEntries(names.map((name)=>[name,globalThis[name]]));
  let renderFrame;
  const gradient={addColorStop(){}};
  const context=new Proxy({createLinearGradient:()=>gradient,roundRect(){},setTransform(){}},{get(target,key){return key in target?target[key]:()=>{};},set(target,key,value){target[key]=value;return true;}});
  globalThis.window={devicePixelRatio:1,addEventListener(){},removeEventListener(){},setTimeout:()=>1,clearTimeout(){}};
  globalThis.Image=class{constructor(){this.complete=false;this.naturalWidth=0;}set src(value){this.source=value;}};
  globalThis.ResizeObserver=class{observe(){}disconnect(){}};
  globalThis.requestAnimationFrame=(callback)=>{renderFrame=callback;return 1;};
  globalThis.cancelAnimationFrame=()=>{};
  const canvas={width:0,height:0,parentElement:{addEventListener(){},removeEventListener(){}},getContext:()=>context,getBoundingClientRect:()=>({width:900,height:650}),addEventListener(){},removeEventListener(){}};
  const assets={idle:'/idle.png',walking:'/walk.png',interacting:'/interact.png',celebrating:'/celebrate.png'};
  const game=mountExpedition(canvas,{character:'boy',characterAssets:assets,backgrounds:{},onUpdate(){}});
  try {
    assert.doesNotThrow(()=>renderFrame(16));
    game.interact();
    assert.equal(game.state.questStarted,true);
    assert.match(game.state.dialogue,/Mentor Raka/);
  } finally {
    game.dispose();
    for(const name of names){if(old[name]===undefined)delete globalThis[name];else globalThis[name]=old[name];}
  }
});


test('heating raises temperature toward its target and stops at the target', () => {
  const heated = advanceExpeditionExperiment(
    { temperature: -8, target: 25, phase: 'padat', heating: true, cooling: false, heatedOnce: true },
    1
  );
  assert.equal(heated.temperature, 6);
  assert.equal(heated.phase, 'cair');
  assert.equal(heated.heating, true);

  const reached = advanceExpeditionExperiment(
    { temperature: 20, target: 25, phase: 'cair', heating: true, cooling: false, heatedOnce: true },
    1
  );
  assert.equal(reached.temperature, 25);
  assert.equal(reached.heating, false);
});

test('heating and cooling never snap temperature in the wrong direction', () => {
  const heater = advanceExpeditionExperiment(
    { temperature: 25, target: 0, heating: true, cooling: false },
    0.04
  );
  assert.equal(heater.temperature, 25);
  assert.equal(heater.heating, false);

  const cooler = advanceExpeditionExperiment(
    { temperature: -8, target: 25, heating: false, cooling: true },
    0.04
  );
  assert.equal(cooler.temperature, -8);
  assert.equal(cooler.cooling, false);
});

test('cooling lowers temperature toward a lower target and stops at the target', () => {
  const cooled = advanceExpeditionExperiment(
    { temperature: 25, target: -5, heating: false, cooling: true },
    1
  );
  assert.equal(cooled.temperature, 11);
  assert.equal(cooled.cooling, true);

  const reached = advanceExpeditionExperiment(
    { temperature: 2, target: -5, heating: false, cooling: true },
    1
  );
  assert.equal(reached.temperature, -5);
  assert.equal(reached.phase, 'padat');
  assert.equal(reached.cooling, false);
});

test('pause freezes experiment and stops active equipment', () => {
  const paused = advanceExpeditionExperiment(
    { temperature: 8, target: 25, heating: true, cooling: false, heatedOnce: true },
    10,
    true
  );
  assert.equal(paused.temperature, 8);
  assert.equal(paused.heating, false);
});

test('resume clears transient overlays and running equipment but keeps scientific progress', () => {
  const resumed = normalizeExpeditionResumeState({
    worldVersion: 2,
    paused: true,
    panel: 'paused',
    dialogue: 'old popup',
    discovered: ['fern', 'mushroom'],
    experiment: { temperature: 5, target: 25, heating: true, cooling: true, heatedOnce: true },
  });
  assert.equal(resumed.paused, false);
  assert.equal(resumed.panel, '');
  assert.equal(resumed.dialogue, '');
  assert.equal(resumed.experiment.heating, false);
  assert.equal(resumed.experiment.cooling, false);
  assert.equal(resumed.experiment.temperature, 5);
  assert.deepEqual(resumed.discovered, ['fern', 'mushroom']);
});


test('legacy 2D save coordinates map to a reversible 3D X-Z world without changing stored coordinates', async () => {
  const { expeditionMapToWorld, expeditionWorldToMap } = await import('./expedition-three.js');
  const source = { x: 500, y: 1240 };
  const world = expeditionMapToWorld(source.x, source.y);
  assert.equal(world.x, 20);
  assert.equal(world.z, -49.6);
  assert.deepEqual(expeditionWorldToMap(world.x, world.z), source);
});

test('third-person camera-relative movement keeps forward and strafe directions intuitive', async () => {
  const { expeditionCameraRelativeInput } = await import('./expedition-three.js');
  assert.deepEqual(expeditionCameraRelativeInput(0, -1, 0), { dx: 0, dy: -1 });
  assert.deepEqual(expeditionCameraRelativeInput(1, 0, 0), { dx: 1, dy: 0 });
  const turned = expeditionCameraRelativeInput(0, -1, Math.PI / 2);
  assert.ok(Math.abs(turned.dx - 1) < 1e-10);
  assert.ok(Math.abs(turned.dy) < 1e-10);
});

test('the 3D renderer safely declines unsupported or headless environments', async () => {
  const { createExpeditionThreeScene } = await import('./expedition-three.js');
  assert.equal(createExpeditionThreeScene(null, null, 'boy'), null);
});
