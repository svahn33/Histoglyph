export const categories={
  politicians:["Politicians",/^(politician|president|general and president|prime minister|statesman|chancellor)$/i],
  painters:["Painters",/^painter$/i],
  musicians:["Musicians",/^(singer|opera singer|singer-songwriter|musician|guitarist|rapper|jazz pianist|pianist|composer)$/i],
  actors:["Actors",/^(film )?(actor|actress|actor and director)$/i],
  authors:["Writers",/^(writer|author|novelist|playwright|poet)$/i],
  scientists:["Scientists",/^(scientist|physicist|chemist|astronomer|.*biologist|naturalist|mathematician)$/i],
  monarchs:["Monarchs",/^(emperor|empress|king|queen|monarch|sultan|pharaoh)$/i],
  athletes:["Athletes",/^(footballer|.*ball player|boxer|tennis player|racing driver|golfer)$/i],
  explorers:["Explorers",/^explorer$/i],
  philosophers:["Philosophers",/^philosopher$/i],
  inventors:["Inventors",/^(inventor|artist and inventor)$/i],
  architects:["Architects",/^architect$/i]
};
const painters=new Set(["Leonardo da Vinci","Pablo Picasso","Andy Warhol","Georgia O'Keeffe","Henri Matisse","Michelangelo","Edgar Degas","El Greco","Hilma af Klint","Jean-Michel Basquiat","Marc Chagall","Paul Klee","Bruno Liljefors","Kazimir Malevich"]);
export function categoryDeck(people,facts,key,seed){
  const pool=people.filter(p=>{
    if(key==="painters"){
      if(painters.has(p.name))return true;
      if(p.name==="Sarah Bernhardt")return false;
    }
    return categories[key][1].test(facts[p.id]?.[0]||"");
  });
  // A shared link reproduces the same order. Advance by five to avoid repeats.
  for(let i=pool.length-1;i>0;i--){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const j=seed%(i+1);
    [pool[i],pool[j]]=[pool[j],pool[i]];
  }
  return pool;
}
export function categoryRound(people,facts,key){
  const url=new URL(location.href);
  const seed=Number(url.searchParams.get("seed"))>>>0 || 1+Math.floor(Math.random()*4294967294);
  const offset=Number(url.searchParams.get("offset"))>>>0;
  const deck=categoryDeck(people,facts,key,seed);
  url.searchParams.set("seed",seed);
  url.searchParams.set("offset",offset);
  history.replaceState(null,"",url);
  const next=new URL(url);
  next.searchParams.set("offset",offset+5);
  return {people:Array.from({length:5},(_,i)=>deck[(offset+i)%deck.length]),
    id:key+"."+seed+"."+offset,next:next.href};
}
