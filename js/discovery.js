import {atlasStart,eraStart,historyLevel,dailyEligible} from "./eras.js";
import {challenge,levels} from "./daily.js";
import {weeklyChallenge} from "./weekly.js";
const dayNumber=date=>Date.parse(date)/86400000;
export const portraitCosts=[0,25,50,75];
// Preserve what players already spent in the old four-stage portrait system.
export function restorePortrait(saved){
  const stage=saved.stage||0;
  if(saved.portraitVersion===2)return {stage,spent:saved.spent??portraitCosts[stage]};
  return {stage:[0,1,1,2,3][stage],spent:[0,15,30,50,75][stage]};
}
export function distance(a,b){
  const rad=Math.PI/180;
  const h=Math.sin((a.latitude-b.latitude)*rad/2)**2+
    Math.cos(a.latitude*rad)*Math.cos(b.latitude*rad)*Math.sin((a.longitude-b.longitude)*rad/2)**2;
  return 12742*Math.asin(Math.sqrt(Math.min(1,h)));
}
export function pinScore(km){
  for(const [limit,score] of [[10,100],[50,95],[200,85],[500,70],[1000,50],[2000,30],[3000,10]])if(km<=limit)return score;
  return 0;
}
const groups=[
  ["They were assassinated","Abraham Lincoln|John F. Kennedy|Robert F. Kennedy|Olof Palme|Julius Caesar|John Lennon|Martin Luther King Jr.|Malcolm X|Mahatma Gandhi|Archduke Franz Ferdinand|Gustav III of Sweden|Alexander II of Russia"],
  ["They received a Nobel Prize","Marie Curie|Albert Einstein|Ernest Hemingway|Winston Churchill|Nelson Mandela|Mother Teresa|Martin Luther King Jr.|Rudyard Kipling|Selma Lagerlöf|Theodore Roosevelt|Jimmy Carter|Mikhail Gorbachev|Henry Kissinger|Dag Hammarskjöld"],
  ["They won an acting Oscar","Ingrid Bergman|Marlon Brando|Heath Ledger|Audrey Hepburn|Sean Connery|Maggie Smith|Robin Williams|Elizabeth Taylor|Sidney Poitier|Philip Seymour Hoffman|James Stewart|Grace Kelly"],
  ["They wrote books for children","Roald Dahl|Astrid Lindgren|Tove Jansson|Dr. Seuss|A. A. Milne|Lewis Carroll|C. S. Lewis|J. R. R. Tolkien|Hans Christian Andersen|Rudyard Kipling|Mark Twain|Terry Pratchett"],
  ["They died before turning 40","Amy Winehouse|Jimi Hendrix|Janis Joplin|Kurt Cobain|James Dean|Heath Ledger|Marilyn Monroe|Anne Frank|Tupac Shakur|Wolfgang Amadeus Mozart|Frédéric Chopin|Vincent van Gogh|Alexander the Great|Bruce Lee|Diana, Princess of Wales|Avicii"]
].map(([label,names])=>[label,new Set(names.split("|"))]);
function shuffle(list,seed){
  for(let i=list.length-1;i>0;i--){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const j=seed%(i+1);
    [list[i],list[j]]=[list[j],list[i]];
  }
  return list;
}
export function reverseRound(people,date,difficulty="easy"){
  // Weekly exclusions look ahead to Sunday. Keep the entire earlier roster
  // for pre-expansion rounds so future additions cannot change those draws.
  if(date<atlasStart)people=people.filter(p=>p.added!==atlasStart);
  const day=dayNumber(date);
  const blocked=new Set([...Object.keys(levels).flatMap(m=>challenge(people,date,m)),...weeklyChallenge(people,date)].map(p=>p.id));
  const available=people.filter(p=>p.portrait&&!blocked.has(p.id));
  const offset=day-dayNumber("2026-12-18");
  if(date<eraStart){
    const pool=available.filter(p=>p.difficulty<=2);
    if(offset%3===0){
      const index=((offset/3)%groups.length+groups.length)%groups.length;
      const matches=pool.filter(p=>groups[index][1].has(p.name));
      if(matches.length>=5)return shuffle(matches,day).slice(0,5);
    }
    return shuffle(pool,day).slice(0,5);
  }
  const pool=available.filter(p=>dailyEligible(p)&&historyLevel(p)===difficulty);
  const candidates=shuffle(pool,day+Object.keys(levels).indexOf(difficulty)*7919);
  // On connection days, draw contemporaries around a historical event.
  if(offset%3===0){
    const year=sharedYear(candidates,day);
    if(year)return candidates.filter(p=>p.birth_year<year&&p.death_year>year).slice(0,5);
  }
  const take=(from,to)=>{
    const index=candidates.findIndex(p=>p.birth_year>=from&&p.birth_year<to);
    return candidates.splice(index<0?0:index,1)[0];
  };
  return shuffle([take(-Infinity,1500),take(1500,1800),take(1800,1900),take(1900,Infinity),take(-Infinity,1800)],day+13);
}
function sharedYear(people,day){
  const years=[1066,1215,1453,1492,1517,1588,1648,1689,1776,1789,1815,1848,1865,1889,1914,1939,1945,1969];
  return shuffle(years,day+33).find(year=>people.filter(p=>p.birth_year<year&&year<p.death_year).length>=5);
}
export function connection(rounds,date){
  if(date>=eraStart && (dayNumber(date)-dayNumber("2026-12-18"))%3===0){
    const year=sharedYear(rounds,dayNumber(date));
    if(year){
      const before=Math.min(...rounds.map(p=>p.birth_year))-1;
      const first=Math.max(...rounds.map(p=>p.birth_year))-1;
      const last=Math.min(...rounds.map(p=>p.death_year))+1;
      const choices=[year,Math.floor(before/10)*10,Math.floor(first/10)*10+1,last].map(y=>"All five were alive in "+(y<0?-y+" BC":y));
      return {answer:choices[0],choices:shuffle(choices,dayNumber(date)+77)};
    }
  }
  const match=groups.find(([,names])=>rounds.every(p=>names.has(p.name)));
  if(!match){
    // Use whole years strictly inside every lifespan to avoid guessing birthdays.
    const first=Math.max(...rounds.map(p=>p.birth_year));
    const last=Math.min(...rounds.map(p=>p.death_year));
    const shared=Math.ceil((first+1)/5)*5;
    if(dayNumber(date)%2!==0 || shared>=last || shared<1)return null;
    const years=[shared,Math.floor((first-1)/5)*5,Math.ceil((last+1)/5)*5,Math.ceil((last+21)/5)*5];
    if(years.some(y=>y<1||y>Number(date.slice(0,4))))return null;
    const choices=years.map(y=>"All five were alive in "+y);
    return {answer:choices[0],choices:shuffle(choices,dayNumber(date)+37)};
  }
  const others=groups.filter(g=>g!==match).map(g=>g[0]);
  const seed=dayNumber(date);
  return {answer:match[0],choices:shuffle([match[0],...shuffle(others,seed).slice(0,3)],seed+77)};
}
