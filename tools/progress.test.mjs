import test from "node:test";
import assert from "node:assert/strict";
import {progress,reward} from "../js/progress.js";
const row=hints=>({id:"a",correct:true,hints});
test("daily medals, multipliers and per-answer rounding",()=>{
  assert.deepEqual([0,1,2,3].map(h=>reward(row(h),"medium").xp),[150,113,75,38]);
  assert.deepEqual([0,1,2,3].map(h=>reward(row(h),"easy").grade),[3,2,1,1]);
  assert.deepEqual(reward({correct:false},"hard"),{xp:0,grade:0});
});
test("best medal survives repeats and recalculation",()=>{
  const history={legacy:{a:[{correct:true,id:"a",hint:true}]},hard:{b:[row(0)],c:[row(2)]}};
  const p=progress(history);
  assert.equal(p.xp,375);
  assert.equal(p.cards.size,1);
  assert.equal(p.cards.get("a"),3);
  assert.deepEqual(progress(history),p);
});
test("title thresholds",()=>{
  assert.equal(progress({}).title,"Curious Traveller");
  assert.equal(progress({hard:{a:Array(20).fill(row(0))}}).title,"History Enthusiast");
  assert.equal(progress({hard:{a:Array(495).fill(row(0))}}).title,"Keeper of Time");
});
