import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EXPEDITION_WORLD_SCALE,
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
