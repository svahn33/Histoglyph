import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import people from '../data/people.js'
import facts from '../data/facts.js'
import {indexLives,screen} from '../js/world.js'
import {atlasStart,historyLevel} from '../js/eras.js'
import {challenge,levels} from '../js/daily.js'
import {reverseRound} from '../js/discovery.js'
const index=indexLives(people,facts)
test('subject union, level, accent-insensitive search and place intersect',()=>{
  const results=screen(index,{year:1847,tags:['Writers','Science'],level:'easy',name:'Anne Bronte',place:'Thornton'})
  assert.deepEqual(results.hits.map(p=>p.name),['Anne Brontë'])
  assert.equal(results.counts.Writers,1)
  assert.equal(screen(index,{year:1847,tags:['Science'],name:'Anne Bronte'}).hits.length,0)
})
test('alive includes endpoint years; birth and death filters differ',()=>{
  const query={name:'Katherine Johnson'}
  for(const year of [1918,2020])assert.equal(screen(index,{year,...query}).hits.length,1)
  assert.equal(screen(index,{year:1918,event:'death',...query}).hits.length,0)
  assert.equal(screen(index,{year:2020,event:'death',...query}).hits.length,1)
  assert.equal(screen(index,{year:2021,...query}).hits.length,0)
})
test('new portraits, facts, dates, places and difficulty',()=>{
  const batch=people.filter(p=>p.added===atlasStart)
  assert.equal(batch.length,85)
  assert.equal(batch.filter(p=>historyLevel(p)==='easy').length,61)
  for(const p of batch){
    assert.ok(existsSync(new URL('../assets/portraits/'+p.portrait,import.meta.url)))
    assert.ok(p.credit&&p.source&&facts[p.id][2]&&p.birth_year<p.death_year)
    assert.equal(people.filter(x=>x.name===p.name).length,1)
    for(const q of [p.birth_place,p.death_place])assert.ok(q.name&&q.country&&Math.abs(q.latitude)<=90&&Math.abs(q.longitude)<=180)
  }
})
test('no change to already available Classic or Twin Pins draws',()=>{
  const before=people.filter(p=>p.added!==atlasStart)
  for(const date of ['2026-12-18','2026-12-19','2026-12-20','2026-12-21','2026-12-22']){
    for(const mode of Object.keys(levels))for(const draw of [challenge,reverseRound])
      assert.deepEqual(draw(people,date,mode),draw(before,date,mode))
  }
})
