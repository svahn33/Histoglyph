import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {editions,quizWeek,choices} from "../js/expeditions.js";
import {shift,total} from "../js/daily.js";
import {progress} from "../js/progress.js";
import {badges} from "../js/badges.js";
import {compileJourney} from "../js/journey-format.js";
test("every Monday features a real traveller, stable through Sunday, with ten questions",()=>{
  for(let week=0;week<165;week++){
    const start=shift("2026-12-14",week*7);
    const e=quizWeek(start);
    assert.equal(quizWeek(shift(start,6)).edition,e.edition);
    assert.notEqual(quizWeek(shift(start,7)).edition,e.edition);
    assert(e.traveller&&e.prologue&&e.source);
    assert.equal(e.questions.length,10);
    assert.equal(new Set(e.questions.map(r=>r[1])).size,10);
    e.questions.forEach((row,i)=>{
      const kind=row[9]?.type;
      assert(row[6]);
      if(kind==="pin"){
        assert(Number.isFinite(row[7])&&Number.isFinite(row[8])&&row[9].radius>0);
        return;
      }
      const options=choices(row,start,i);
      if(kind==="order"){
        assert.equal(new Set(options).size,3);
        assert.notEqual(options.join(" → "),row[2]);
        assert.equal(row[9].sequence.join(" → "),row[2]);
      }else{
        assert.equal(new Set(options).size,4);
        assert(options.includes(row[2]));
      }
      assert.deepEqual(options,choices(row,start,i));
    });
  }
});
test("the editor accepts ten route stops and rejects invalid points, missing pictures and unsafe sources",()=>{
  const draft={title:"Trip",traveller:"Traveller",prologue:"Once",period:"1840",source:"https://example.org/",stops:Array.from({length:10},(_,i)=>({place:"Stop",chapter:"Chapter",question:"Where?",type:"pin",lat:2,lon:i%2?175:-170,radius:100,fact:"Fact"}))};
  const e=compileJourney(draft);
  assert.equal(e.questions.length,10);
  assert(e.custom.track[1].includes(null));
  assert.throws(()=>compileJourney({...draft,source:"javascript:test"}));
  draft.stops[2].lat=95;
  assert.throws(()=>compileJourney(draft));
  draft.stops[2].lat=45;
  draft.stops[2].type="image";
  assert.throws(()=>compileJourney(draft));
});
test("weekly quiz XP and badges work alongside legacy scores without portrait rewards",()=>{
  const quiz=Array.from({length:10},()=>({correct:true,quiz:true}));
  const old=Array.from({length:5},()=>({correct:true}));
  const logs={easy:{},medium:{},hard:{},weekly:{new:quiz,old}};
  assert.equal(total(quiz),500);
  assert.equal(progress(logs).xp,1500);
  assert.equal(progress(logs).cards.size,0);
  delete logs.weekly.old;
  const earned=()=>badges(logs,[],"2026-12-19").filter(b=>b.earned).map(b=>b.name);
  assert(earned().includes("Weekly scholar"));
  quiz.pop();
  assert(!earned().includes("Theme explorer"));
});

import {illustration} from "../js/weekly-art.js";
import {lineFor} from "../js/voyage.js";
test("each voyage has ten distinct local images with a caption and provenance",()=>{
  for(const edition of Object.values(editions)){
    if(edition.custom)continue;
    const images=edition.questions.map((_,i)=>illustration(edition.topic,i));
    assert.equal(new Set(images.map(image=>image.src)).size,10);
    for(const image of images){
      assert(image.caption&&image.attribution);
      assert(image.url.startsWith("https://commons.wikimedia.org/wiki/File:"));
      assert(readFileSync(new URL("../"+image.src,import.meta.url)).length>1000);
    }
  }
});
test("crossing the antimeridian starts a separate line on the other side",()=>{
  const path=lineFor([["A",[-35,177],[-31,180],null,[-31,-180]],["B",[-21,-175]]]);
  assert.equal(path.replace(/[^ML]/g,""),"MLML");
  assert.doesNotMatch(path,/NaN/);
});
