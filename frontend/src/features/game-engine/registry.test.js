import test from 'node:test';
import assert from 'node:assert/strict';
import { GAME_TYPES, gameAnswerComplete, gameDefinition } from './registry.js';

const required=['science_detective','true_false_arena','unlock_the_lab','science_sorting','memory_match','sequence_mission','science_escape_room','science_boss_battle'];

test('registry maps all eight requested mini-games to validated adapters',()=>{
  assert.deepEqual(required.filter((type)=>!GAME_TYPES[type]),[]);
  for(const type of required){assert.ok(gameDefinition(type).title);assert.ok(gameDefinition(type).mode);}
});

test('adapter answer completeness handles structured sorting and memory data',()=>{
  assert.equal(gameAnswerComplete('science_sorting',{one:'biotic'}),true);
  assert.equal(gameAnswerComplete('science_sorting',{}),false);
  assert.equal(gameAnswerComplete('memory_match',{a:'b',b:'a'}),true);
  assert.equal(gameAnswerComplete('memory_match',{}),false);
  assert.equal(gameAnswerComplete('sequence_mission',['1','2']),true);
  assert.equal(gameAnswerComplete('true_false_arena','false'),true);
  assert.equal(gameAnswerComplete('unlock_the_lab',''),false);
});
