import {SUPABASE_URL as url, SUPABASE_PUBLISHABLE_KEY as apikey} from '../supabase-config.js';
import people from '../data/people.js';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {setTimeout as wait} from 'node:timers/promises';
const dir = process.argv[2];
mkdirSync(dir+'/images',{recursive:true});
const extra = existsSync(dir+'/extra.json') ? JSON.parse(readFileSync(dir+'/extra.json')) : {};
const queue = [...new Set([...Object.keys(extra), ...(process.argv.includes("--extra-only") ? [] : people.map(p=>p.name))])];
let count=0, failed=0;
async function get(path, image=false) {
  for(let i=0;i<3;i++){
    try {
      const r=await fetch(url+path,{headers:image?{}:{apikey},signal:AbortSignal.timeout(15000)});
      if(!r.ok) throw Error('HTTP '+r.status);
      if(!image) return await r.json();
      const bytes=Buffer.from(await r.arrayBuffer());
      if(bytes.toString('ascii',8,12)!=='WEBP') throw Error('Expected WebP');
      return bytes;
    } catch(e) { if(i===2) throw e; await wait(1000*(i+1)); }
  }
}
async function worker(){
  while(queue.length){
    const name=queue.shift();
    try{
      const p=await get('/rest/v1/rpc/get_homepage_featured_person?p_name='+encodeURIComponent(name));
      if(!p) continue;
      if(p.name.toLowerCase()!==name.toLowerCase())throw Error('Incorrect name');
      writeFileSync(dir+'/records.jsonl',JSON.stringify(p)+'\n',{flag:'a'});
      if(p.image_path){
        if(!/^persons\/[\da-f-]+\/[\da-f-]+\.webp$/i.test(p.image_path))throw Error('Unexpected image path');
        const target=dir+'/images/'+p.image_path.split('/').pop();
        if(!existsSync(target))writeFileSync(target,await get('/storage/v1/object/public/person-images/'+p.image_path,true));
      }
      count++;
    }catch(error){console.error(name,error.message);failed++}
  }
}
writeFileSync(dir+'/records.jsonl','');
await Promise.all(Array.from({length:5},worker));
console.log({count,failed});
if(failed)process.exitCode=1;
