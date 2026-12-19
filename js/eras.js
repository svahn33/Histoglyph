// Recognition adjustments for mixed-era rounds. Keep the original ranks in the
// source catalogue so earlier daily, weekly and Reverse games remain playable.
export const eraStart="2026-12-21";
const changes=new Map();
function promote(rank,names){
  for(const name of names.split("|"))changes.set(name,rank);
}
promote(1,"Nefertiti|Marcus Aurelius|Constantine the Great|Vlad the Impaler|Mary, Queen of Scots|Florence Nightingale|Alexander Fleming|Cicero|Saladin|Ferdinand Magellan|Peter the Great|Richard I of England|Voltaire|Eleanor Roosevelt|Nicholas II");
promote(2,"Aesop|Hammurabi|Caligula|Hippocrates|Herodotus|Vasco da Gama|Richard III of England|Niccolò Machiavelli|René Descartes|Amerigo Vespucci|Francis of Assisi|Fibonacci|John Locke|Gustavus Adolphus|Catherine of Aragon|Henry V of England|Eleanor of Aquitaine|Thomas Cromwell|Frederick II of Prussia|Catherine de' Medici|Charles I of England|Henry VII of England|John Adams|James Watt|Maximilien Robespierre|Hernán Cortés|Adam Smith|Raphael|Simón Bolívar|Johannes Kepler|Tycho Brahe|Franz Joseph I|Roald Amundsen|Harriet Tubman|Ulysses S. Grant");
promote(3,"Alfred the Great|Aeschylus|Akbar|Ashoka|Avicenna|Averroes|Aristophanes|Benedict Arnold|Benedictus de Spinoza|Claudius|Democritus|Denis Diderot|Diego Velázquez|Edward I of England|Epicurus|Eratosthenes|Euripides|Francisco Pizarro|Frederick Barbarossa|Geoffrey Chaucer|Giordano Bruno|Giotto|Gottfried Wilhelm Leibniz|Hadrian|Hildegard of Bingen|Horace|Ibn Battuta|Isabella I of Castile|Jacques Cartier|James Monroe|Jan Hus|John Calvin|John Milton|John Quincy Adams|Justinian I|Katsushika Hokusai|Mary Wollstonecraft|Mehmed II|Michel de Montaigne|Nebuchadnezzar II|Paul Revere|Petrarch|Qin Shi Huang|Rumi|Samuel Adams|Suleiman the Magnificent|Thomas Hobbes|Thomas More|Thomas Paine|Thucydides|Tiberius|Antoine Lavoisier|Benedict of Nursia|John, King of England|John Hancock|Arthur Wellesley, 1st Duke of Wellington|Friedrich Schiller|Heraclitus|Demosthenes|Solon|Thales|Thomas the Apostle");
export function rankOf(person){return changes.get(person.name)??person.difficulty}

// Some public figures have incidental film credits. Reserve a modern slot
// for people known chiefly for politics, science, exploration or public life.
const publicLife=new Set("Alan Turing|Andy Warhol|Anne Frank|Che Guevara|Diego Maradona|Elizabeth II|Fidel Castro|Frida Kahlo|George Orwell|J. Robert Oppenheimer|Jimmy Carter|John F. Kennedy|Malcolm X|Margaret Thatcher|Martin Luther King Jr.|Mikhail Gorbachev|Mother Teresa|Muhammad Ali|Neil Armstrong|Nelson Mandela|Osama bin Laden|Oskar Schindler|Pablo Escobar|Pelé|Pope Francis|John Paul II|Raoul Wallenberg|Richard Nixon|Ronald Reagan|Rosa Parks|Saddam Hussein|Salvador Dalí|Stephen Hawking|Steve Irwin|Yuri Gagarin|Astrid Lindgren|Bob Ross|Christian Dior|Diana, Princess of Wales|Franz Beckenbauer|Hugh Hefner|Ian Fleming|Jackie Robinson|Johan Cruyff|Karl Lagerfeld|Kobe Bryant|O. J. Simpson|Olof Palme|Queen Elizabeth the Queen Mother|Roald Dahl|Stan Lee|Steve Jobs|Sven-Göran Eriksson|Terry Pratchett|Adolf Eichmann|Anthony Bourdain|Charles Lindbergh|Dag Hammarskjöld|Douglas Adams|Dr. Seuss|Eva Braun|Harper Lee|Heinrich Himmler|Henning Mankell|Henry Kissinger|Howard Hughes|Ingvar Kamprad|Jacqueline Kennedy Onassis|Jacques Cousteau|John Glenn|Josef Mengele|Prince Philip, Duke of Edinburgh|Robert F. Kennedy|Sally Ride|Sylvia Plath|Tove Jansson|Truman Capote".split("|"));
export const publicFigure=p=>publicLife.has(p.name);
const cache=new WeakMap();
export function eraChallenge(people,date,mode,oldDraw,shuffle){
  const day=(Date.parse(date)-Date.parse(eraStart))/86400000;
  let decks=cache.get(people);
  if(!decks){decks={};cache.set(people,decks)}
  if(!decks[mode]){
    const gap={easy:65,medium:105,hard:64}[mode];
    const last=new Map();
    for(let i=1;i<gap;i++){
      const past=Date.parse(eraStart)/86400000-i;
      for(const p of oldDraw(past))if(!last.has(p.id))last.set(p.id,gap-i);
    }
    const group=(rank,from,to)=>shuffle(people.filter(p=>rankOf(p)===rank&&p.birth_year>=from&&p.birth_year<to));
    const build={
      easy:()=>{
        const modern=shuffle(people.filter(p=>rankOf(p)<=2&&p.birth_year>=1900));
        return [group(1,-Infinity,1900),modern.filter(publicFigure),group(2,-Infinity,1800),
          group(2,1800,1900),modern.filter(p=>!publicFigure(p))];
      },
      medium:()=>{
        const early=group(3,-Infinity,1800),industrial=group(3,1800,1900),modern=group(3,1900,Infinity);
        const mix=shuffle([...early.splice(106),...industrial.splice(106)]);
        return [early,industrial,mix.splice(0,108),modern,shuffle([...mix,...modern.splice(112)])];
      },
      hard:()=>[group(4,-Infinity,1800),group(4,1800,1900),group(4,1900,Infinity),group(5,-Infinity,1800),group(5,1800,Infinity)]
    };
    // Place a returning person no earlier than the end of their old cooldown.
    decks[mode]=build[mode]().map(deck=>{
      const slots=Array(deck.length);
      const waiting=deck.filter(p=>last.has(p.id)).sort((a,b)=>last.get(b.id)-last.get(a.id));
      for(const p of waiting){
        let index=last.get(p.id);
        while(slots[index])index++;
        slots[index]=p;
      }
      if(slots.length!==deck.length)throw Error("Insufficient people for the repeat interval");
      const fresh=deck.filter(p=>!last.has(p.id));
      for(let i=0;i<slots.length;i++)if(!slots[i])slots[i]=fresh.pop();
      return slots;
    });
  }
  const picks=decks[mode].map(deck=>deck[day%deck.length]);
  // Vary the order so a slot never gives away the century.
  for(let i=picks.length-1;i>0;i--){
    const j=((day+1)*31+i*17)%(i+1);
    [picks[i],picks[j]]=[picks[j],picks[i]];
  }
  return picks;
}
