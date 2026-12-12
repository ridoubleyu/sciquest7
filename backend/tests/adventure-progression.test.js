import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateStars, jakartaDate } from '../services/adventure-progression.js';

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
