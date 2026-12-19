import {eraStart,rankOf} from "./eras.js";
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
export function reverseRound(people,date){
  const day=dayNumber(date);
  const blocked=new Set([...Object.keys(levels).flatMap(m=>challenge(people,date,m)),...weeklyChallenge(people,date)].map(p=>p.id));
  const pool=people.filter(p=>p.portrait&&(date<eraStart?p.difficulty:rankOf(p))<=2&&!blocked.has(p.id));
  const offset=day-dayNumber("2026-12-18");
  if(offset%3===0){
    const index=((offset/3)%groups.length+groups.length)%groups.length;
    const matches=pool.filter(p=>groups[index][1].has(p.name));
    if(matches.length>=5)return shuffle(matches,day).slice(0,5);
  }
  if(date<eraStart)return shuffle(pool,day).slice(0,5);
  const candidates=shuffle(pool,day);
  const take=(from,to)=>candidates.splice(candidates.findIndex(p=>p.birth_year>=from&&p.birth_year<to),1)[0];
  const picks=[take(-Infinity,1500),take(1500,1800),take(1800,1900),take(1900,Infinity),candidates[0]];
  return shuffle(picks,day+13);
}
export function connection(rounds,date){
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
