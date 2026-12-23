import test from 'node:test'
import assert from 'node:assert/strict'
import people from '../data/people.js'
import places from '../data/landmarks.js'
import {historyLevel,dailyEligible} from '../js/eras.js'
import {potential,choices,identify,compare} from '../js/easy.js'
import {points,shownTotal,maximum} from '../js/daily.js'
import {reward} from '../js/progress.js'
const pool=people.filter(p=>historyLevel(p)==='easy'&&dailyEligible(p))
test('each current Easy figure has a mapped clue and four distinct choices',()=>{
 for(const person of pool){
  const [place,lat,lon,clue]=places[person.id]
  assert(place&&clue&&Math.abs(lat)<=90&&Math.abs(lon)<=180,person.name)
  const options=choices(person,[person],'2026-12-23')
  assert.equal(new Set(options.map(p=>p.name)).size,4)
  assert(options.includes(person))
 }
})
test('point floor, old scores and reward scale',()=>{
 assert.deepEqual([0,1,2,3,4,5].map(i=>potential(i,0)),[1000,800,600,400,200,100])
 assert.equal(potential(1,2),700)
 assert.equal(potential(5,12),100)
 const row={easyVersion:1,easyScore:950,correct:true}
 assert.equal(points(row),95)
 assert.deepEqual(reward(row,'easy'),{xp:95,grade:2})
 assert.equal(shownTotal([row]),950)
 assert.equal(maximum([row]),5000)
 assert.equal(maximum([{correct:true}]),500)
 assert.equal(shownTotal([{correct:true,hints:1}]),75)
})
test('recognise unambiguous people and compare without using the answer name',()=>{
 assert.equal(identify('Xyzzy'),undefined)
 assert.equal(identify('Brontë'),undefined)
 const target=identify('Napoleon')
 const feedback=compare(target,identify('Julius Caesar'))
 assert.equal(feedback.length,4)
 assert.match(feedback[0],/later/)
 assert(!feedback.join(' ').includes(target.name))
})
