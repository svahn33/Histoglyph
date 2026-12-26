import {createHash} from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {onRequest} from '../functions/api/traffic.js';
import {current,gameProgress} from '../js/traffic.mjs';
test('private report, aggregate counters and validated pages',async()=>{
 const db=new DatabaseSync(':memory:');
 db.exec(readFileSync('database/traffic-d1.sql','utf8'));
 const secret='a'.repeat(64);
 const env={TRAFFIC_HASH:createHash('sha256').update(secret).digest('hex'),TRAFFIC_DB:{prepare(sql){
  const stmt=db.prepare(sql);
  return {bind:(...args)=>({run:()=>stmt.run(...args)}),all:()=>({results:stmt.all()})};
 }}};
 const call=(event,key='',origin='https://histoglyph.com')=>onRequest({env,request:new Request('https://histoglyph.com/api/traffic',{method:event?'POST':'GET',body:JSON.stringify(event),headers:{Origin:origin,Authorization:'Bearer '+key,'Content-Type':'application/json'}})});
 assert.equal((await call()).status,401);
 assert.equal((await call(undefined,env.TRAFFIC_HASH)).status,401);
 assert.equal((await call({page:'secret',entry:true})).status,400);
 assert.equal((await call({page:'play',entry:true},'','https://other.example')).status,403);
 for(const entry of [true,false])assert.equal((await call({page:'play',entry})).status,204);
 assert.equal((await call({mode:'unknown',event:'start'})).status,400);
 for(const event of ['start','start','finish'])assert.equal((await call({mode:'classic',event})).status,204);
 const {results,games,today}=await (await call(undefined,secret)).json();
 assert.deepEqual(games,[{day:today,mode:'classic',starts:2,finishes:1}]);
 assert.deepEqual(results,[{day:today,page:'play',entries:1,views:2}]);
 assert.equal(current('/','#reverse'),'reverse');
 assert.equal(current('/articles.html',''),'articles');
 db.close();
});
test('first and final submissions only, including resumed and open-ended games',()=>{
 const events=[];
 const send=e=>events.push(e);
 for(let i=1;i<=5;i++)gameProgress('classic',i,5,send);
 for(let i=7;i<=10;i++)gameProgress('weekly',i,10,send);
 for(let i=1;i<=30;i++)gameProgress('training',i,Infinity,send);
 assert.deepEqual(events,[{mode:'classic',event:'start'},{mode:'classic',event:'finish'},
  {mode:'weekly',event:'finish'},{mode:'training',event:'start'}]);
});
