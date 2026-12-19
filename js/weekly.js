import {music} from "./music.js";
import {challenge,levels,shift} from "./daily.js";

export const themes=[
  ["Music legends","composer","singer","musician"],
  ["Crowns & kingdoms","monarch","King","Queen"],
  ["The inventors","inventor","engineer"],
  ["Stars of the screen","actor","filmmaker"],
  ["Great minds","philosopher","mathematician"],
  ["The art studio","painter","artist"],
  ["Voyages of discovery","explorer","astronomer"],
  ["Masters of the pen","writer","journalist"],
  ["Science pioneers","physicist","chemist","biologist"],
  ["On the front line","military-leader","military-commander","soldier"]
];
export function week(date){
  const start=shift(date,-((new Date(date).getUTCDay()+6)%7));
  const n=Math.round((Date.parse(start)-Date.parse("2026-12-14"))/604800000);
  const [title,...roles]=themes[((n%themes.length)+themes.length)%themes.length];
  return {start,title,roles,n};
}
export function weeklyChallenge(people,date,{legacy=false}={}){
  const {start,roles,n}=week(date);
  const blocked=new Set();
  for(let i=0;i<7;i++)for(const mode of Object.keys(levels)){
    for(const person of challenge(people,shift(start,i),mode,start==="2026-12-14"))blocked.add(person.id);
  }
  const pool=people.filter(p=>!blocked.has(p.id)&&p.occupations.some(o=>roles.includes(o)));
  let seed=n+23971;
  for(let i=pool.length-1;i>0;i--){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const j=seed%(i+1);
    [pool[i],pool[j]]=[pool[j],pool[i]];
  }
  if(!legacy && roles.includes("composer")){
    const familiar=pool.filter(p=>music.has(p.name));
    const hits=familiar.filter(p=>p.difficulty===1);
    const picks=hits.slice(0,3);
    return picks.concat(familiar.filter(p=>!picks.includes(p))).slice(0,5);
  }
  // Start with familiar faces where the theme permits.
  const picks=[];
  for(const rank of [1,2,2,3,4]){
    const distance=p=>Math.abs(p.difficulty-rank);
    pool.sort((a,b)=>distance(a)-distance(b));
    picks.push(pool.shift());
  }
  return picks;
}

export function weeklyHints(person,fact,theme){
  if(theme.roles.includes("composer") && music.has(person.name))return music.get(person.name);
  const places="From "+person.birth_place.name+" to "+person.death_place.name;
  const text=fact?.[1]?.trim();
  const names=[person.name,...person.answers,person.name.split(" ").at(-1)];
  const reveals=text && names.some(n=>n.length>=3&&text.toLowerCase().includes(n.toLowerCase()));
  if(text && !reveals && text.length>25)return [text,places];
  return [places,"The name begins with "+person.name[0]+" and contains "+person.name.replace(/[^\p{L}]/gu,"").length+" letters."];
}
