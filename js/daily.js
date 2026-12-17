export function today(now = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Stockholm" }).format(now);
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

export function challenge(people, date) {
  const day = Date.parse(date) / 86400000;
  const decks = [1,2,3,4,5].map(level =>
    shuffled(people.filter(p => p.difficulty === level)));
  const pick = (level, index) => {
    const deck = decks[level - 1];
    return deck[index % deck.length];
  };
  // Each five-day block ends with three medium, one hard and one expert pick.
  const block = Math.floor(day / 5);
  const slot = day % 5;
  const medium = block * 8 + [0,2,3,5,6][slot];
  const last = [3,4,3,5,3][slot];
  return [pick(1, day), pick(2, day * 2), pick(2, day * 2 + 1),
    pick(3, medium), pick(last, last === 3 ? medium + 1 : block)];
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
  return r.correct ? 100 - 25 * (r.hints ?? Number(!!r.hint)) : 0;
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
