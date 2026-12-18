import test from "node:test";
import assert from "node:assert/strict";
import people from "../data/people.js";
import {week,weeklyChallenge} from "../js/weekly.js";
import {challenge,shift,levels} from "../js/daily.js";
import {badges} from "../js/badges.js";
test("Monday rotation across year boundaries and no daily spoilers",()=>{
  assert.equal(week("2027-01-03").start,"2026-12-28");
  assert.equal(week("2027-01-04").start,"2027-01-04");
  for(let i=0;i<52;i++){
    const start=shift("2026-12-14",7*i);
    const picks=weeklyChallenge(people,start);
    assert.deepEqual(picks,weeklyChallenge(people,shift(start,6)));
    const ids=new Set(picks.map(p=>p.id));
    assert.equal(ids.size,5);
    for(const p of picks)assert(p.occupations.some(o=>week(start).roles.includes(o)));
    for(let d=0;d<7;d++)for(const mode of Object.keys(levels))
      assert(!challenge(people,shift(start,d),mode).some(p=>ids.has(p.id)));
  }
});
test("weekly awards and historic daily streaks are independent",()=>{
  const rows=people.slice(0,5).map(p=>({id:p.id,correct:true,hints:0}));
  const logs={easy:{},medium:{},hard:{},weekly:{"2026-12-14":rows}};
  const unlocked=()=>badges(logs,people,"2026-12-18").filter(a=>a.earned).map(a=>a.name);
  assert(unlocked().includes("Weekly scholar"));
  assert(!unlocked().includes("Triple crown"));
  for(let i=0;i<7;i++)logs.easy[shift("2026-12-18",-i)]=rows;
  logs.medium["2026-12-18"]=logs.hard["2026-12-18"]=rows;
  assert(unlocked().includes("Triple crown"));
  assert(unlocked().includes("A week in history"));
});
