import {pages,modes} from '../../js/traffic.mjs';
export async function onRequest({request,env}) {
  const reply=(status,data)=>new Response(data?JSON.stringify(data):null,{status,headers:{
    'Cache-Control':'private, no-store','Content-Type':'application/json'}});
  if(!env.TRAFFIC_DB || !/^[0-9a-f]{64}$/.test(env.TRAFFIC_HASH))return reply(503);
  if(request.method==='GET'){
    const token=request.headers.get('Authorization')?.match(/^Bearer ([0-9a-f]{64})$/)?.[1];
    if(!token)return reply(401);
    const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token));
    const hash=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
    if(hash!==env.TRAFFIC_HASH)return reply(401);
    const {results}=await env.TRAFFIC_DB.prepare("SELECT * FROM traffic WHERE day>=date('now','-29 days') ORDER BY day DESC").all();
    const games=await env.TRAFFIC_DB.prepare("SELECT * FROM game_counts WHERE day>=date('now','-29 days')").all();
    return reply(200,{games:games.results,today:new Date().toISOString().slice(0,10),results});
  }
  if(request.method!=='POST')return reply(405);
  if(request.headers.get('Origin')!=='https://histoglyph.com' ||
     new URL(request.url).origin!=='https://histoglyph.com' ||
     request.headers.get('Content-Type')!=='application/json' ||
     /bot|crawler|spider|headless/i.test(request.headers.get('User-Agent')||''))return reply(403);
  const event=await request.json().catch(()=>null);
  if(modes.includes(event?.mode)&&['start','finish'].includes(event.event)){
    await env.TRAFFIC_DB.prepare(`INSERT INTO game_counts VALUES(date('now'),?,?,?)
      ON CONFLICT(day,mode) DO UPDATE SET starts=starts+excluded.starts,finishes=finishes+excluded.finishes`)
      .bind(event.mode,Number(event.event==='start'),Number(event.event==='finish')).run();
    return reply(204);
  }
  if(!pages.includes(event?.page)||typeof event.entry!=='boolean')return reply(400);
  await env.TRAFFIC_DB.prepare(`INSERT INTO traffic VALUES(date('now'),?,1,?)
    ON CONFLICT(day,page) DO UPDATE SET views=views+1,entries=entries+excluded.entries`)
    .bind(event.page,Number(event.entry)).run();
  return reply(204);
}
