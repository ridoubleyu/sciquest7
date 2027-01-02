import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import {
  EXPEDITION_WORLD_SCALE,
  EXPEDITION_AVATAR_MODEL_URL,
  expeditionMapToWorld,
  expeditionWorldToMap,
  expeditionCameraRelativeInput,
  createExpeditionThreeScene,
} from './expedition-three.js';

test('single map scale keeps legacy save coordinates reversible on the X-Z plane', () => {
  assert.equal(EXPEDITION_WORLD_SCALE, 0.04);
  for (const [x, y] of [[500,1240],[430,1190],[1470,1120],[2910,770],[2910,1900]]) {
    const world = expeditionMapToWorld(x, y);
    assert.equal(world.x, x * EXPEDITION_WORLD_SCALE);
    assert.equal(world.z, -y * EXPEDITION_WORLD_SCALE);
    assert.deepEqual(expeditionWorldToMap(world.x, world.z), { x, y });
  }
});

test('camera-relative WASD vectors rotate with the third-person camera', () => {
  assert.deepEqual(expeditionCameraRelativeInput(0, -1, 0), { dx: 0, dy: -1 });
  assert.deepEqual(expeditionCameraRelativeInput(1, 0, 0), { dx: 1, dy: 0 });
  const rotated = expeditionCameraRelativeInput(0, -1, Math.PI / 2);
  assert.ok(Math.abs(rotated.dx - 1) < 1e-10);
  assert.ok(Math.abs(rotated.dy) < 1e-10);
});

test('renderer safely declines headless environments', () => {
  assert.equal(createExpeditionThreeScene(null, null, 'boy'), null);
});


test('bundled CC0 explorer GLB is valid and includes idle, walk, and interaction clips', async () => {
  assert.match(EXPEDITION_AVATAR_MODEL_URL, /sciquest7-explorer\.glb\.gz\.b64$/);
  const encoded = await readFile(new URL('../../../public/assets/models/sciquest7-explorer.glb.gz.b64', import.meta.url), 'utf8');
  assert.ok(encoded.length > 5000, 'compressed model is bundled with the frontend');
  const glb = gunzipSync(Buffer.from(encoded.trim(), 'base64'));
  assert.equal(glb.toString('ascii', 0, 4), 'glTF');
  assert.equal(glb.readUInt32LE(8), glb.length, 'GLB header length matches the payload');
  assert.equal(glb.toString('ascii', 16, 20), 'JSON');
  const jsonLength = glb.readUInt32LE(12);
  const model = JSON.parse(glb.subarray(20, 20 + jsonLength).toString('utf8'));
  assert.deepEqual(model.animations.map((clip) => clip.name).sort(), ['Idle', 'Interact', 'Walk']);
  assert.ok(model.nodes.some((node) => node.name === 'MentorHat'));
  assert.ok(model.nodes.some((node) => node.name === 'Backpack'));
});
