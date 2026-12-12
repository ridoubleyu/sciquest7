import test from 'node:test';
import assert from 'node:assert/strict';
import { gameTypeIds, gradeGameAnswer } from '../services/game-type-registry.js';
import { publicGameConfiguration } from '../services/game-configuration-service.js';

test('the registry contains all eight Adventure game identifiers',()=>{
  const adventure=['science_detective','true_false_arena','unlock_the_lab','science_sorting','memory_match','sequence_mission','science_escape_room','science_boss_battle'];
  assert.ok(adventure.every((type)=>gameTypeIds().includes(type)));
});

test('choice and boolean adapters calculate verified correctness',()=>{
  for(const type of ['science_detective','unlock_the_lab','science_escape_room','science_boss_battle']){
    assert.deepEqual(gradeGameAnswer(type,'B','B'),{correct:1,total:1,passed:true});
    assert.equal(gradeGameAnswer(type,'A','B').passed,false);
  }
  assert.equal(gradeGameAnswer('true_false_arena',true,'true').passed,true);
  assert.throws(()=>gradeGameAnswer('true_false_arena','yes','true'),/Boolean/);
});

test('sorting and memory adapters require complete valid mappings',()=>{
  const expected={water:'liquid',ice:'solid'};
  assert.deepEqual(gradeGameAnswer('science_sorting',{water:'liquid',ice:'solid'},expected),{correct:2,total:2,passed:true});
  assert.deepEqual(gradeGameAnswer('memory_match',{a:'b',b:'a'},{a:'b',b:'a'}),{correct:2,total:2,passed:true});
  assert.throws(()=>gradeGameAnswer('science_sorting',{water:'liquid'},expected),/exactly once/);
});

test('sequence adapter validates IDs and order without accepting partial submissions',()=>{
  assert.deepEqual(gradeGameAnswer('sequence_mission',['a','b','c'],['a','b','c']),{correct:3,total:3,passed:true});
  assert.deepEqual(gradeGameAnswer('sequence_mission',['b','a','c'],['a','b','c']),{correct:1,total:3,passed:false});
  assert.throws(()=>gradeGameAnswer('sequence_mission',['a','a'],['a','b']),/exactly once/);
});

test('public configuration strips answer keys and hidden pair mapping',()=>{
  const safe=publicGameConfiguration({id:1,gameType:'memory_match',questions:[{id:1,correctAnswer:{a:'b'},options:{cards:[{id:'a',pairId:'p1'},{id:'b',pairId:'p1'}]}}]});
  assert.equal('correctAnswer' in safe.questions[0],false);
  assert.equal('pairId' in safe.questions[0].options.cards[0],false);
});
