import test from "node:test";
import assert from "node:assert/strict";
import {reverseRound,connection,pinScore,distance,portraitCosts} from "../js/discovery.js";
import {points,shift,challenge,levels} from "../js/daily.js";
import {progress} from "../js/progress.js";
import people from "../data/people.js";
test("geodesic across date line and scoring limits",()=>{
 const a={latitude:0,longitude:179};
 assert.equal(distance(a,a),0);
 assert.equal(Math.round(distance(a,{latitude:0,longitude:-179})),222);
 assert.deepEqual([0,10,50,200,500,1000,2000,3000,3001].map(pinScore),[100,100,95,85,70,50,30,10,0]);
});
test("daily selection and single-answer connections",()=>{
 for(let i=0;i<60;i++){
  const date=shift("2026-12-18",i);
  const picks=reverseRound(people,date);
  assert.deepEqual(picks,reverseRound(people,date));
  assert.equal(new Set(picks.map(p=>p.id)).size,5);
  assert(picks.every(p=>p.portrait));
  for(const mode of Object.keys(levels))assert(!challenge(people,date,mode).some(p=>picks.includes(p)));
  const quiz=connection(picks,date);
  if(i%3===0)assert(quiz);
  if(quiz){assert.equal(new Set(quiz.choices).size,4);assert(quiz.choices.includes(quiz.answer))}
 }
});
test("image costs, combined hints and bonus without double counting",()=>{
 assert.deepEqual(portraitCosts.map(portraitCost=>points({correct:true,hints:0,portraitCost})),[100,85,70,50,25]);
 assert.equal(points({correct:true,hints:1,portraitCost:50}),25);
 const log={reverse:{day:[{id:"a",correct:true,km:[0,0],score:100},{correct:false,km:[4000,4000],score:0,bonus:100}]}};
 assert.equal(progress(log).xp,200);
 assert.equal(progress(log).xp,200);
});
test("shared years avoid uncertain boundary dates",()=>{
 const lives=[1801,1803,1808,1810,1812].map(birth_year=>({name:"test",birth_year,death_year:1861}));
 const date=["2026-12-18","2026-12-19"].find(d=>Date.parse(d)/86400000%2===0);
 const quiz=connection(lives,date);
 assert.equal(quiz.answer,"All five were alive in 1815");
 assert.equal(quiz.choices.filter(c=>lives.every(p=>p.birth_year<Number(c.slice(-4))&&p.death_year>Number(c.slice(-4)))).length,1);
});
