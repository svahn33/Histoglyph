export function today(now = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Stockholm" }).format(now);
}

export function challenge(people, date) {
  const day = Date.parse(date) / 86400000;
  const deck = [...people];
  // Fixed Fisher-Yates shuffle. Walk five slots daily before wrapping.
  let seed = 20261217;
  for (let i = deck.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return Array.from({length: 5}, (_, i) => deck[(day * 5 + i) % deck.length]);
}

function normalize(value) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]/gu, "");
}

export function matches(person, guess) {
  const key = normalize(guess);
  return !!key && [person.name, ...person.answers, person.name.split(/\s+/).at(-1)].some(answer => normalize(answer) === key);
}

export function streak(history, date) {
  let days = 0;
  for (let t = Date.parse(date); history[new Date(t).toISOString().slice(0, 10)]?.length === 5; t -= 86400000) days++;
  return days;
}
