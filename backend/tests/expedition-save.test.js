import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeExpeditionSave } from '../services/expedition-save.js';

test('expedition save filters forged discoveries and derives region access from objectives', () => {
  const { value } = normalizeExpeditionSave({
    character: 'girl', player: { x: 2800, y: 400, pose: 'celebrating' },
    discovered: ['fern', 'mushroom', 'fake'], unlocked: ['eco'], matterComplete: true,
  });
  assert.deepEqual(value.discovered, ['fern', 'mushroom']);
  assert.deepEqual(value.unlocked, ['base', 'living']);
  assert.equal(value.player.x, 2100);
  assert.equal(value.character, 'girl');
});

test('only complete exploration and matter objectives open the linked eco region', () => {
  const base = { discovered: ['fern', 'mushroom', 'pond'], matterComplete: false };
  const forestDone = normalizeExpeditionSave(base).value;
  assert.deepEqual(forestDone.unlocked, ['base', 'living', 'matter']);
  const matterDone = normalizeExpeditionSave({ ...base, matterComplete: true, experiment: { temperature: 25, heatedOnce: true } }).value;
  assert.deepEqual(matterDone.unlocked, ['base', 'living', 'matter', 'eco']);
  const forgedMatterFlag = normalizeExpeditionSave({ ...base, matterComplete: true, experiment: { temperature: -4, heatedOnce: false } }).value;
  assert.deepEqual(forgedMatterFlag.unlocked, ['base', 'living', 'matter']);
});

test('expedition completion requires all restoration evidence and preserves valid legacy completion', () => {
  const complete = { discovered:['fern','mushroom','pond'], matterComplete:true, ecoComplete:true, ecoEvidence:{cleanupKit:true,trashCollected:true,seedlingCollected:true,riverRestored:true}, experiment:{temperature:25,heatedOnce:true} };
  assert.equal(normalizeExpeditionSave(complete).value.ecoComplete, true);
  assert.equal(normalizeExpeditionSave({...complete,ecoEvidence:{...complete.ecoEvidence,trashCollected:false}}).value.ecoComplete, false);
  assert.equal(normalizeExpeditionSave({...complete,ecoEvidence:undefined}).value.ecoComplete, true);
});
