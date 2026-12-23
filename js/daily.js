import {eraStart,eraChallenge,rankOf} from "./eras.js";
export function today(now = new Date()) {
  const pad = n => String(n).padStart(2, "0");
  return [now.getFullYear(), pad(now.getMonth()+1), pad(now.getDate())].join("-");
}

// A local calendar day can be shorter or longer than 24 hours.
export function watchDay(date, reset, period = day => day) {
  let timer;
  function check() {
    clearTimeout(timer);
    const now = new Date();
    if (period(today(now)) !== date) return reset();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()+1);
    timer = setTimeout(check, Math.min(60000, midnight-now));
  }
  for (const event of ["pageshow","focus"]) window.addEventListener(event,check);
  document.addEventListener("visibilitychange",check);
  check();
}

function shuffled(deck) {
  let seed = 20261217;
  for (let i = deck.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export const levels = {
  easy: [1, 1, 2, 2, 2],
  medium: [3, 3, 3, 3, 3],
  hard: [4, 4, 4, 5, 5]
};

// Keep earlier daily and archive lineups stable across the catalog expansion.
export const expansionDate = "2026-12-18";
const firstDay = Date.parse(expansionDate) / 86400000;

function draw(people, rank, count, day) {
  const pool = people.filter(p => p.difficulty === rank);
  const old = shuffled(pool.filter(p => !p.added));
  const take = (deck, offset) => Array.from({length: count}, (_, i) =>
    deck[(offset + i) % deck.length]);
  if (day < firstDay) return take(old, day * count);
  // New faces first, then resume the previous deck exactly where it left off.
  // This also extends the interval for people who played before the update.
  const next = firstDay * count % old.length;
  const fresh = shuffled(pool.filter(p => p.added === expansionDate));
  const deck = fresh.concat(old.slice(next), old.slice(0, next));
  return take(deck, (day - firstDay) * count);
}

export function challenge(people, date, mode, original=false) {
  if (!Object.hasOwn(levels, mode)) throw new Error("Choose a difficulty");
  const day = Date.parse(date) / 86400000;
  const pattern = levels[mode];
  const legacy=day=>[...new Set(pattern)].flatMap(rank => {
    const count = pattern.filter(n => n === rank).length;
    return draw(people, rank, count, day);
  });
  return original||date<eraStart?legacy(day):eraChallenge(people,date,mode,legacy,shuffled);
}

function normalize(value) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]/gu, "");
}

export function matches(person, guess) {
  const key = normalize(guess);
  const surname = person.name.match(/(?:^| )((?:da |van |von |de )?[^ ]+)$/i)?.[1];
  return !!key && [person.name, ...person.answers, surname || person.name, person.name.split(/\s+/).at(-1)].some(answer => normalize(answer) === key);
}

export function streak(history, date) {
  let days = 0;
  for (let t = Date.parse(date); history[new Date(t).toISOString().slice(0, 10)]?.length === 5; t -= 86400000) days++;
  return days;
}

export function points(r) {
  if(r.easyVersion)return r.easyScore/10;
  if(r.quiz)return r.correct?50:0;
  if(r.km)return r.score;
  return r.correct ? 100 - 25 * (r.hints ?? Number(!!r.hint)) - (r.portraitCost||0) : 0;
}
export function total(rows) { return rows.reduce((sum,r)=>sum+points(r),0); }
export function tile(r) { return !r.correct ? "🟥" : points(r)===100 ? "🟩" : "🟨"; }
export function shift(date,n) { return new Date(Date.parse(date)+86400000*n).toISOString().slice(0,10); }
export function stats(log, now) {
  const days=Object.keys(log).filter(d=>log[d]?.length===5 && d<=now).sort();
  const scores=days.map(d=>total(log[d]));
  let best=0,run=0;
  days.forEach((d,i)=>{run=i && shift(d,-1)===days[i-1]?run+1:1;best=Math.max(best,run)});
  return {days:days.length,best,current:streak(log,days.includes(now)?now:shift(now,-1)),
    average:days.length?Math.round(scores.reduce((a,b)=>a+b,0)/days.length):0,
    perfect:scores.filter(x=>x===500).length};
}

// A training session uses the full difficulty pool, independent of the daily schedule.
export function trainingDeck(people,mode,lastId){
  const deck=people.filter(p=>levels[mode].includes(rankOf(p)));
  for(let i=deck.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [deck[i],deck[j]]=[deck[j],deck[i]];
  }
  if(deck.length>1&&deck[0].id===lastId)deck.push(deck.shift());
  return deck;
}

// Historical statistics and personal bests use a common scale of 100 per person.
export function shownPoints(row){return row.easyVersion?row.easyScore:points(row)}
export function shownTotal(rows){return rows.reduce((sum,row)=>sum+shownPoints(row),0)}
export function maximum(rows){return rows[0]?.easyVersion?5000:500}
