import test from "node:test";
import assert from "node:assert/strict";
import people from "../data/people.js";
import {dailyEligible,historyLevel,eraStart} from "../js/eras.js";
import {challenge,shift,levels} from "../js/daily.js";
import {reverseRound,connection} from "../js/discovery.js";
import {weeklyChallenge} from "../js/weekly.js";
import {calendarLog,combinedLog,rewardLog,dailyKeyFor} from "../js/records.js";
import {progress} from "../js/progress.js";
test("twentieth-century screen and music careers stay outside the daily pools",()=>{
 for(const name of ["Charlie Chaplin","Ingrid Bergman","Evert Taube","Freddie Mercury","Avicii","Louis Armstrong","Ronald Reagan","John Lennon","Sarah Bernhardt"])
   assert(!dailyEligible(people.find(p=>p.name===name)),name);
 for(const name of ["Nelson Mandela","Marie Curie","Henry VIII","Wolfgang Amadeus Mozart"])
   assert(dailyEligible(people.find(p=>p.name===name)),name);
});
test("three independent Reverse levels with portraits and no same-day spoilers",()=>{
 for(let day=0;day<365;day++){
   const date=shift(eraStart,day);
   const used=new Set([...Object.keys(levels).flatMap(mode=>challenge(people,date,mode)),...weeklyChallenge(people,date)].map(p=>p.id));
   for(const mode of Object.keys(levels)){
     const picks=reverseRound(people,date,mode);
     assert.equal(picks.length,5);
     for(const p of picks){
       assert(p.portrait&&dailyEligible(p)&&historyLevel(p)===mode&&!used.has(p.id),date+" "+p.name);
       used.add(p.id);
     }
     if(day%3===2)assert(connection(picks,date));
   }
 }
});
test("old scores retain XP across the switch without consuming the new round",()=>{
 const row=[{id:"old",correct:true,hints:0}];
 const previous=shift(eraStart,-1);
 const store={"histoglyph.daily.v2.medium":{[previous]:row,[eraStart]:row}};
 globalThis.localStorage={getItem:k=>JSON.stringify(store[k])};
 const key=dailyKeyFor("medium");
 assert.deepEqual(combinedLog("medium",key),{[previous]:row});
 assert.equal(progress({medium:rewardLog("medium",key)}).xp,300);
 store[key]={[eraStart]:row};
 assert.equal(progress({medium:rewardLog("medium",key)}).xp,450);
 store["histoglyph.daily.v2.medium"][eraStart]=Array(5).fill(row[0]);
 assert.equal(calendarLog("medium",store[key])[eraStart].length,5);
 const finished=Array(5).fill({id:"new"});
 assert.equal(calendarLog("medium",{[eraStart]:finished})[eraStart],finished);
 delete globalThis.localStorage;
});
