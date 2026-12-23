import test from 'node:test'
import assert from 'node:assert/strict'
import {personalBest,bestIn,finishBest,bestLabel} from '../js/best.js'
const store=new Map()
globalThis.localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}
const save=(key,obj)=>store.set('histoglyph.'+key,JSON.stringify(obj))
const rows=(n,data)=>Array.from({length:n},()=>data)
test('only completed rounds count, including zero scores',()=>{
 assert.equal(bestIn({day:rows(4,{correct:true})}),null)
 assert.equal(bestIn({day:rows(5,{correct:false})}),0)
 assert.equal(bestLabel('events'),'Personal best · —')
})
test('Easy compares earlier scores on the new scale without changing the log',()=>{
 save('daily.v2.easy',{old:rows(5,{correct:true,hints:1})})
 save('daily.v3.easy',{today:rows(5,{correct:true,easyVersion:1,easyScore:700})})
 assert.equal(personalBest('easy'),3750)
 assert.equal(personalBest('medium'),null)
 assert.equal(personalBest('reverse'),null)
})
test('Twin Pins and weekly scores stay independent',()=>{
 save('reverse.v2.medium',{a:rows(5,{km:[1,5],score:75})})
 save('quiz.v1',{a:rows(10,{quiz:true,correct:true}),b:rows(9,{quiz:true,correct:true})})
 assert.equal(personalBest('reverse-medium'),375)
 assert.equal(personalBest('weekly'),500)
 assert.equal(personalBest('reverse-hard'),null)
})
test('event and category records only rise and ties are not new records',()=>{
 finishBest("category.explorers",0,null)
 assert.equal(personalBest("category.explorers"),0)
 finishBest('events',320,null)
 finishBest('events',250,320)
 assert.equal(personalBest('events'),320)
 assert.match(finishBest('events',400,320),/^New personal best/)
 assert(!finishBest('events',400,400).startsWith('New'))
 finishBest('category.painters',425,null)
 assert.equal(personalBest('category.painters'),425)
 assert.equal(personalBest('category.authors'),null)
})
