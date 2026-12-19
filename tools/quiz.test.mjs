import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {editions,quizWeek,choices,calendarQuestions} from "../js/expeditions.js";
import {shift,total} from "../js/daily.js";
import {progress} from "../js/progress.js";
import {badges} from "../js/badges.js";
const months={};
const load=m=>months[m]??=JSON.parse(readFileSync(new URL("../data/history/"+m+".json",import.meta.url)));
test("a Monday quiz stays stable through Sunday, with ten unique questions and four distinct options",async()=>{
  for(let week=0;week<165;week++){
    const start=shift("2026-12-14",week*7);
    assert.equal(quizWeek(shift(start,6)).start,start);
    assert.notEqual(quizWeek(shift(start,7)).start,start);
    const rows=editions[start]?.questions||await calendarQuestions(start,load);
    assert.equal(rows.length,10);
    assert.equal(new Set(rows.map(r=>r[1])).size,10);
    rows.forEach((row,i)=>{
      const options=choices(row,start,i);
      assert.equal(new Set(options).size,4);
      assert(options.includes(row[2]));
      assert.deepEqual(options,choices(row,start,i));
      assert(row[6]&&(row[9]||editions[start]?.source));
    });
  }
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
