import {eraStart,rankOf,publicFigure} from "../js/eras.js";
import assert from "node:assert/strict";
import {today, challenge, matches, streak} from "../js/daily.js";
import people from "../data/people.js";
const seen = new Set();
for (let i=0; i<3000; i++) {
  const date = new Date(Date.UTC(2026,11,17+i)).toISOString().slice(0,10);
  const ids=new Set();
  for(const [mode,pattern] of Object.entries({easy:[1,1,2,2,2],medium:[3,3,3,3,3],hard:[4,4,4,5,5]})){
    const group=challenge(people,date,mode);
    assert.deepEqual(group,challenge(people,date,mode));
    if(date>=eraStart&&mode==="easy"){
      assert(group.every(p=>rankOf(p)<=2));
      assert(group.some(publicFigure));
      assert(group.some(p=>rankOf(p)===1));
    }else assert.deepEqual(group.map(p=>date<eraStart?p.difficulty:rankOf(p)).sort(),pattern);
    if(date>=eraStart){
      assert.ok(group.filter(p=>p.birth_year<1900).length>=3);
      assert.ok(group.some(p=>p.birth_year<1800));
      assert.ok(group.some(p=>p.birth_year>=1800&&p.birth_year<1900));
      assert.ok(group.some(p=>p.birth_year>=1900));
    }
    for(const person of group){
      assert.ok(matches(person,person.name));
      assert.ok(!matches(person,"  "));
      ids.add(person.id);
      seen.add(person.id);
    }
  }
  assert.equal(ids.size,15);
}
assert.equal(seen.size,people.length);
const originalTZ = process.env.TZ;
try {
  for(const [zone,instant,expected] of [
    ["Europe/Stockholm","2026-06-30T22:00Z","2026-07-01"],
    ["America/New_York","2026-07-01T03:59:59Z","2026-06-30"],
    ["America/New_York","2026-07-01T04:00Z","2026-07-01"],
    ["Asia/Kathmandu","2026-12-31T18:15Z","2027-01-01"],
    ["Pacific/Auckland","2026-12-31T11:00Z","2027-01-01"],
    ["America/Los_Angeles","2026-03-09T07:00Z","2026-03-09"]
  ]){
    process.env.TZ=zone;
    assert.equal(today(new Date(instant)),expected,zone);
  }
} finally {
  if(originalTZ===undefined)delete process.env.TZ;
  else process.env.TZ=originalTZ;
}
assert.equal(streak({"2026-12-31":Array(5),"2027-01-01":Array(5)},"2027-01-01"),2);
const portraits = people.filter(p => p.portrait);
assert.ok(portraits.length>=1152);
for (const p of portraits) {
  assert.ok(p.credit && p.license);
  assert.ok((await import('node:fs')).existsSync(new URL('../assets/portraits/'+p.portrait,import.meta.url)));
}
assert.ok(matches(people.find(p=>p.name==='Leonardo da Vinci'),'da Vinci'));
import {stats,total,points} from "../js/daily.js";
import facts from "../data/facts.js";
assert.equal(new Set(Object.values(facts).map(f=>f[1])).size, people.length);
for(const p of people) {
  const [role,bio,url]=facts[p.id];
  assert.ok(role && bio && !bio.toLowerCase().includes(p.name.toLowerCase()),p.name);
  for(const link of [url,p.source,p.licenseUrl].filter(Boolean)) assert.equal(new URL(link).protocol,"https:");
}
const perfect=Array(5).fill({correct:true,hints:0});
assert.equal(total(perfect),500);
assert.equal(points({correct:true,hint:true}),75);
assert.equal(points({correct:false,hints:3}),0);
assert.deepEqual(stats({"2026-03-28":perfect,"2026-03-29":perfect,"2026-03-30":[]}, "2026-03-30"),{days:2,current:2,best:2,average:500,perfect:2});

import {expansionDate,shift} from "../js/daily.js";
import {readFileSync} from "node:fs";
const ranks=JSON.parse(readFileSync(new URL("../data/difficulty.json",import.meta.url)));
const original=people.filter(p=>!p.added);
const additions=people.filter(p=>p.added===expansionDate);
assert.equal(additions.length,502);
assert.equal(new Set(people.map(p=>p.id)).size,people.length);
for(const p of additions){
  assert.equal(p.difficulty,ranks[p.id]);
  assert.ok(p.portrait && p.source && facts[p.id][2]);
  assert.ok(p.birth_year<p.death_year);
  for(const place of [p.birth_place,p.death_place]){
    assert.ok(place.name && Number.isFinite(place.latitude) && Math.abs(place.latitude)<=90);
    assert.ok(Number.isFinite(place.longitude) && Math.abs(place.longitude)<=180);
  }
}
for(const [mode,min] of [['easy',65],['medium',105]]){
  const last=new Map();
  let shortest=Infinity;
  for(let i=-110;i<3000;i++){
    const date=shift(expansionDate,i);
    const group=challenge(people,date,mode);
    if(i<0) assert.deepEqual(group,challenge(original,date,mode));
    for(const person of group){
      if(i>=0 && last.has(person.id))shortest=Math.min(shortest,i-last.get(person.id));
      last.set(person.id,i);
    }
  }
  assert.ok(shortest>=min);
  console.log(mode, last.size, "people, minimum interval", shortest, "days");
}
