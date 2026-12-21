import {excluded} from "./daily-exclusions.js";
// Recognition adjustments for mixed-era rounds. Keep the original ranks in the
// source catalogue so earlier daily, weekly and Reverse games remain playable.
export const eraStart="2026-12-19";
export const atlasStart="2026-12-23";
const changes=new Map();
function promote(rank,names){
  for(const name of names.split("|"))changes.set(name,rank);
}
promote(1,"Nefertiti|Marcus Aurelius|Constantine the Great|Vlad the Impaler|Mary, Queen of Scots|Florence Nightingale|Alexander Fleming|Cicero|Saladin|Ferdinand Magellan|Peter the Great|Richard I of England|Voltaire|Eleanor Roosevelt|Nicholas II");
promote(2,"Aesop|Hammurabi|Caligula|Hippocrates|Herodotus|Vasco da Gama|Richard III of England|Niccolò Machiavelli|René Descartes|Amerigo Vespucci|Francis of Assisi|Fibonacci|John Locke|Gustavus Adolphus|Catherine of Aragon|Henry V of England|Eleanor of Aquitaine|Thomas Cromwell|Frederick II of Prussia|Catherine de' Medici|Charles I of England|Henry VII of England|John Adams|James Watt|Maximilien Robespierre|Hernán Cortés|Adam Smith|Raphael|Simón Bolívar|Johannes Kepler|Tycho Brahe|Franz Joseph I|Roald Amundsen|Harriet Tubman|Ulysses S. Grant");
promote(3,"Alfred the Great|Aeschylus|Akbar|Ashoka|Avicenna|Averroes|Aristophanes|Benedict Arnold|Benedictus de Spinoza|Claudius|Democritus|Denis Diderot|Diego Velázquez|Edward I of England|Epicurus|Eratosthenes|Euripides|Francisco Pizarro|Frederick Barbarossa|Geoffrey Chaucer|Giordano Bruno|Giotto|Gottfried Wilhelm Leibniz|Hadrian|Hildegard of Bingen|Horace|Ibn Battuta|Isabella I of Castile|Jacques Cartier|James Monroe|Jan Hus|John Calvin|John Milton|John Quincy Adams|Justinian I|Katsushika Hokusai|Mary Wollstonecraft|Mehmed II|Michel de Montaigne|Nebuchadnezzar II|Paul Revere|Petrarch|Qin Shi Huang|Rumi|Samuel Adams|Suleiman the Magnificent|Thomas Hobbes|Thomas More|Thomas Paine|Thucydides|Tiberius|Antoine Lavoisier|Benedict of Nursia|John, King of England|John Hancock|Arthur Wellesley, 1st Duke of Wellington|Friedrich Schiller|Heraclitus|Demosthenes|Solon|Thales|Thomas the Apostle");
export function rankOf(person){return changes.get(person.name)??person.difficulty}

// Recognition for history players, including ancient, medieval and modern history.
promote(2,"Aeschylus|Akhenaten|Albrecht Dürer|Alfred the Great|Andrew Jackson|Blaise Pascal|Claudius|Cyrus the Great|Daniel Defoe|Donatello|Erasmus|Francis Bacon|Francisco Goya|Frederick Barbarossa|Hadrian|Horatio Nelson|Isabella I of Castile|Jean-Jacques Rousseau|Johann Wolfgang von Goethe|John Calvin|Justinian I|Lord Byron|Michael Faraday|Miguel de Cervantes|Moctezuma II|Molière|Saint Nicholas|Saint Peter|Suleiman the Magnificent|Thomas Aquinas|Thomas More|Tiberius|Giacomo Casanova|Anders Celsius|Charles II of England|Charles V, Holy Roman Emperor|Ada Lovelace|Douglas MacArthur|Erwin Rommel|Fyodor Dostoyevsky|George VI|George S. Patton|Gregor Mendel|H. G. Wells|Helen Keller|Hermann Göring|Ho Chi Minh|James Joyce|Leon Trotsky|Louis Braille|Neville Chamberlain|Niels Bohr|Nikita Khrushchev|Robert E. Lee|T. E. Lawrence|Virginia Woolf|Wilhelm II|Woodrow Wilson|Fridtjof Nansen|Robert Falcon Scott|Edwin Hubble|Francisco Franco|Gavrilo Princip|Gustave Eiffel|Giuseppe Garibaldi|Napoleon III|Frederick Douglass|Ivan Pavlov|Max Planck|Mata Hari");
promote(3,"Abbas the Great|Abdul Hamid II|Abu Bakr|Al-Biruni|Alexander VI|Alī ibn Abī Ṭālib|Atahualpa|Aurangzeb|Babur|B. R. Ambedkar|Bernard Montgomery|Calvin Coolidge|Cato the Elder|Catullus|Chandragupta Maurya|Charles Baudelaire|Charles I of Austria|Chester W. Nimitz|Clement Attlee|David Lloyd George|Douglas Haig|Emmeline Pankhurst|Epictetus|Erich Ludendorff|Erich von Manstein|Ernest Rutherford|Ferdinand Foch|François Rabelais|Frederick II, Holy Roman Emperor|Friedrich Paulus|Fritz Haber|George C. Marshall|Georges Clemenceau|Georgy Zhukov|Giovanni Boccaccio|Grover Cleveland|Haile Selassie I|Heinz Guderian|Henry David Thoreau|Herbert Hoover|Herbert Kitchener|Hideki Tojo|Honoré de Balzac|Ibn Khaldun|Imhotep|Isoroku Yamamoto|James A. Garfield|James Buchanan|James Clerk Maxwell|James K. Polk|Jean de La Fontaine|John J. Pershing|Jorge Luis Borges|José de San Martín|Joseph Smith|Josephus|Josip Broz Tito|Juan Perón|Kangxi Emperor|Karl Dönitz|Li Bai|Louisa May Alcott|Ludwig Wittgenstein|Martha Washington|Max Weber|Maxim Gorky|Millard Fillmore|Mohammad Ali Jinnah|Nathaniel Hawthorne|Ned Kelly|Omar Bradley|Omar Khayyám|Osman I|Otto I the Great|Patrick Henry|Paul von Hindenburg|Philippe Pétain|Ralph Waldo Emerson|Robert Frost|Roger Bacon|Samuel Johnson|Septimius Severus|Shah Jahan|Sun Yat-sen|Susan B. Anthony|Thomas Mann|Timur|Tokugawa Ieyasu|Toussaint Louverture|Trajan|Vespasian|Wilfred Owen|William Faulkner|William Howard Taft|William McKinley|Xenophon|Xerxes I|Zheng He|Zhou Enlai|Innocent III|Julius II|Louis IX of France|Martin Van Buren|John Tyler|Gregory VII|Anselm of Canterbury|John Chrysostom|George Mason|Ahmed I|Constantine the African|Anaxagoras|Anaximander|Boethius|Chaim Weizmann|Du Fu|Gustave Flaubert|Harriet Beecher Stowe|Heinrich Heine|Hermann Hesse|John McCrae|José Rizal|Lucretius|Omar al-Mukhtar|Plotinus|Protagoras|Seti I|Toyotomi Hideyoshi|Urban II|Washington Irving|Wilhelmina of the Netherlands|William James|William of Ockham|Yuan Shikai|Andrew Johnson|David Hilbert|Edith Cavell|Catherine of Alexandria|Ferdowsi|Hipparchus|Ibn al-Haytham|Mimar Sinan|Shah Jahan|Srinivasa Ramanujan|Vladimir Mayakovsky|William Makepeace Thackeray|Ismail I|Abdul Hamid I|Afonso I of Kongo|Anacreon|Aryabhata|Bayezid I|Brahmagupta|Francisco de Miranda|Ibn Arabi|Jahangir I|Leon Battista Alberti|Macrinus|Nader Shah");
export function dailyEligible(p){return !excluded.has(p.name)}

const cache=new WeakMap();
export function eraChallenge(people,date,mode,oldDraw,shuffle){
  const day=(Date.parse(date)-Date.parse(eraStart))/86400000;
  let decks=cache.get(people);
  if(!decks){decks={};cache.set(people,decks)}
  if(!decks[mode]){
    const gap={easy:65,medium:105,hard:64}[mode];
    const last=new Map();
    for(let i=1;i<gap;i++){
      for(const p of oldDraw(Date.parse(eraStart)/86400000-i)){
        if(!last.has(p.id))last.set(p.id,gap-i);
      }
    }
    const eligible=people.filter(p=>dailyEligible(p)&&historyLevel(p)===mode);
    const pool=eligible.filter(p=>p.added!==atlasStart);
    const additions=shuffle(eligible.filter(p=>p.added===atlasStart));
    const group=(a,b)=>shuffle(pool.filter(p=>p.birth_year>=a&&p.birth_year<b));
    // Four chronological bands and one modern figure. Split the populous
    // nineteenth century evenly so that earlier periods always get two seats.
    const industrial=group(1800,1900).sort((a,b)=>(last.get(a.id)||0)-(last.get(b.id)||0));
    const bands=[group(-Infinity,1500),group(1500,1800),industrial.filter((_,i)=>!(i%2)),
      industrial.filter((_,i)=>i%2),group(1900,Infinity)];
    // Keep the published prefix and the previous no-repeat spacing intact.
    const extra=bands.map(()=>[]);
    for(const person of additions){
      const y=person.birth_year;
      const band=y<1500?0:y<1800?1:y>=1900?4:extra[2].length<=extra[3].length?2:3;
      extra[band].push(person);
    }
    const prefix=(Date.parse(atlasStart)-Date.parse(eraStart))/86400000;
    decks[mode]=bands.map((deck,band)=>{
      const slots=Array(deck.length);
      const waiting=deck.filter(p=>last.has(p.id)).sort((a,b)=>last.get(b.id)-last.get(a.id));
      for(const p of waiting){
        let index=last.get(p.id);
        while(slots[index])index++;
        slots[index]=p;
      }
      if(slots.length!==deck.length)throw Error("Insufficient people for "+mode+" repeat interval "+deck.length+" / "+slots.length);
      const fresh=shuffle(deck.filter(p=>!last.has(p.id)));
      for(let i=0;i<slots.length;i++)if(!slots[i])slots[i]=fresh.pop();
      const newcomers=extra[band];
      for(let i=newcomers.length-1;i>=0;i--){
        const offset=Math.floor(i*(deck.length-prefix)/newcomers.length);
        slots.splice(prefix+offset,0,newcomers[i]);
      }
      return slots;
    });
  }
  const picks=decks[mode].map(deck=>deck[day%deck.length]);
  for(let i=picks.length-1;i>0;i--){
    const j=((day+1)*31+i*17)%(i+1);
    [picks[i],picks[j]]=[picks[j],picks[i]];
  }
  return picks;
}
export function historyLevel(p){
  const rank=rankOf(p);
  return rank<=2?"easy":rank===3?"medium":"hard";
}
