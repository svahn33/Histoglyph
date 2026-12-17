import assert from "node:assert/strict";
import {today, challenge, matches, streak} from "../js/daily.js";
import people from "../data/people.js";
const seen = new Set();
for (let i=0; i<3000; i++) {
  const date = new Date(Date.UTC(2026,11,17+i)).toISOString().slice(0,10);
  const group = challenge(people,date);
  assert.deepEqual(group,challenge(people,date));
  assert.equal(group.length,5);
  assert.deepEqual(group.slice(0,4).map(p=>p.difficulty), [1,2,2,3]);
  assert.ok([3,4,5].includes(group[4].difficulty));
  assert.equal(new Set(group.map(p=>p.id)).size,5);
  for (const person of group) {
    assert.ok(matches(person,person.name));
    assert.ok(!matches(person,"  "));
    seen.add(person.id);
  }
}
assert.equal(seen.size,people.length);
assert.equal(today(new Date("2026-06-30T22:00Z")),"2026-07-01");
assert.equal(today(new Date("2026-12-31T22:59Z")),"2026-12-31");
assert.equal(streak({"2026-12-31":Array(5),"2027-01-01":Array(5)},"2027-01-01"),2);
const portraits = people.filter(p => p.portrait);
assert.equal(portraits.length,94);
for (const p of portraits) {
  assert.ok(p.credit && p.license);
  assert.ok((await import('node:fs')).existsSync(new URL('../assets/portraits/'+p.portrait,import.meta.url)));
}
assert.ok(matches(people.find(p=>p.name==='Leonardo da Vinci'),'da Vinci'));
