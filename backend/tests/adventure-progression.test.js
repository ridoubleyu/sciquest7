import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateStars, jakartaDate, checkMissionAccess, calculateExpeditionAccess } from '../services/adventure-progression.js';

test('stars use backend pass state and configured thresholds',()=>{
  const config={star_two_score:70,star_three_score:90};
  assert.equal(calculateStars(100,false,config),0);
  assert.equal(calculateStars(65,true,config),1);
  assert.equal(calculateStars(70,true,config),2);
  assert.equal(calculateStars(90,true,config),3);
  assert.equal(calculateStars(84,true,{star_two_score:80,star_three_score:95}),2);
});

test('activity date follows Asia/Jakarta rather than UTC date',()=>{
  assert.equal(jakartaDate(new Date('2026-01-01T18:00:00.000Z')),'2026-01-02');
});


test('published challenges are playable without prerequisite locks',async()=>{
  const executor={execute:async()=>{throw new Error('published missions must not query prerequisite records');}};
  assert.deepEqual(await checkMissionAccess(executor,7,{status:'published',prerequisite_subchapter_id:99,prerequisite_challenge_ids:'[101,102]'}),{allowed:true,reason:''});
  assert.equal((await checkMissionAccess(executor,7,{status:'draft'})).allowed,false);
  assert.equal((await checkMissionAccess(executor,7,{status:'archived'})).allowed,false);
});

test('Expedition Game stays locked until every published subchapter has a completed challenge',()=>{
  const rows=[{id:1,title:'Subbab 1',completed:1,has_challenge:1},{id:2,title:'Subbab 2',completed:0,has_challenge:1},{id:3,title:'Subbab 3',completed:1,has_challenge:1}];
  const locked=calculateExpeditionAccess(rows);
  assert.equal(locked.unlocked,false);
  assert.equal(locked.completedSubchapters,2);
  assert.equal(locked.remainingSubchapters,1);
  assert.equal(locked.progressPercentage,67);
  const unlocked=calculateExpeditionAccess(rows.map(row=>({...row,completed:1})));
  assert.equal(unlocked.unlocked,true);
  assert.equal(unlocked.remainingSubchapters,0);
});

test('Expedition Game reports subchapters without a published challenge instead of silently skipping them',()=>{
  const access=calculateExpeditionAccess([{id:1,title:'Ada tantangan',completed:1,has_challenge:1},{id:2,title:'Tantangan belum dibuat',completed:0,has_challenge:0}]);
  assert.equal(access.unlocked,false);
  assert.equal(access.missingChallengeSubchapters,1);
  assert.deepEqual(access.missingSubchapterTitles,['Subbab #2']);
});
