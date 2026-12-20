import drafts from "../data/guest-journeys.js";
import {compileJourney} from "./journey-format.js";
import {shift} from "./daily.js";

// Each row contains the chapter, question, answer, three alternatives,
// background and optional latitude/longitude for the revealed stop.
export const editions={
  "2026-12-14":{
    topic:"cook",title:"Cook’s last voyage",
    traveller:"James Cook",period:"1776–1779",
    prologue:"England, July 1776. James Cook is setting out on his third Pacific voyage. His orders are to find a passage between two oceans. To reach the Arctic, he must first sail deep into the southern hemisphere. Follow his logbook, one stop at a time.",
    intro:"Follow James Cook from an English harbour to the Arctic and back to Hawaiʻi. Can you retrace his route?",
    source:["Captain Cook Society · Third voyage chronology","https://www.captaincooksociety.com/cooks-life/overview/the-third-voyage"],
    questions:[
      ["July 1776","From which English port did Cook sail on 12 July?","Plymouth","Portsmouth","Liverpool","Bristol","Cook had received his instructions four days earlier. His ship, Resolution, left Plymouth and headed towards the Atlantic.",50.37,-4.14],
      ["The mission","What sea route was Cook ordered to seek from the Pacific side?","Northwest Passage","Northeast Passage","Strait of Magellan","Cape route to India","A northern passage across North America would connect the Pacific and Atlantic. Cook first had to sail halfway around the world."],
      ["August 1776","On which Canary Island did Resolution stop for supplies?","Tenerife","Lanzarote","Gran Canaria","La Palma","At Tenerife, Cook also watched tests of marine timekeepers. Accurate clocks helped navigators work out longitude.",28.47,-16.25],
      ["November 1776","Near the Cape of Good Hope, which ship joined Resolution under Charles Clerke?","Discovery","Endeavour","Adventure","Beagle","Clerke sailed separately from England. The two crews made repairs and restocked at the Cape before entering the Indian Ocean.",-33.91,18.43],
      ["January 1777","The expedition landed at Adventure Bay in Van Diemen’s Land. What is the island called today?","Tasmania","New Guinea","South Island","New Caledonia","Adventure Bay lies on Bruny Island, just off the southeast coast of Tasmania. The ships next headed towards New Zealand.",-43.36,147.33],
      ["February 1777","Where in New Zealand did the crews set up an observatory and collect fresh water?","Queen Charlotte Sound","Bay of Islands","Milford Sound","Otago Harbour","Ship Cove in Queen Charlotte Sound was a familiar anchorage from Cook’s earlier voyages.",-41.10,174.24],
      ["June 1777","At the harbour of Nukuʻalofa, Cook met the ruler of which island group?","Tonga","Fiji","Samoa","Tahiti","The ships anchored off Tongatapu. Cook spent weeks visiting islands in the Tongan archipelago.",-21.13,-175.2],
      ["January 1778","Cook landed at Waimea on Kauaʻi. Which archipelago had the ships reached?","Hawaiʻi","Marquesas Islands","Galápagos Islands","Aleutian Islands","Kauaʻi was already home to Hawaiian communities. From the islands the expedition sailed northeast towards North America.",21.96,-159.67],
      ["Spring 1778","At Nootka Sound the crews repaired their ships. Which island sheltered them?","Vancouver Island","Kodiak Island","Newfoundland","Prince Edward Island","The expedition spent nearly a month on the west coast of Vancouver Island, meeting and trading with the local Nuu-chah-nulth people.",49.6,-126.62],
      ["February 1779","After sailing through the Bering Strait, the ships returned to Hawaiʻi. At which bay was Cook killed?","Kealakekua Bay","Hanalei Bay","Hilo Bay","Kāneʻohe Bay","A damaged mast brought the ships back to the bay. Cook died in a violent confrontation with Hawaiians on 14 February. Charles Clerke assumed command.",19.48,-155.93]
    ]
  },
  "2026-12-21":{
    topic:"moon",title:"Apollo 11",
    traveller:"Neil Armstrong",period:"16–24 July 1969",
    prologue:"Neil Armstrong is strapped into a capsule above the launch pad. In the next eight days he and his crew will have to leave Earth, land on a world without air, then find their way back to a ship waiting in the Pacific.",
    intro:"Follow Neil Armstrong from the launch pad to the lunar surface and back to Earth.",
    source:["NASA · Apollo 11 mission overview","https://www.nasa.gov/missions/apollo/apollo-11/apollo-11-mission-overview/"],
    questions:[
      ["Countdown","In which year did Apollo 11 leave Earth?","1969","1967","1971","1972","The crew lifted off on 16 July 1969. Four days later, two astronauts landed on the Moon."],
      ["Launch","Which US state hosted the launch?","Florida","Texas","California","Virginia","Launch Complex 39A was at Kennedy Space Center in Florida. Mission Control was in Houston, Texas.",28.61,-80.6],
      ["Liftoff","Which rocket launched the crew?","Saturn V","Atlas V","Titan II","Saturn IB","The Saturn V used three stages. The third fired again in Earth orbit to send the astronauts towards the Moon."],
      ["Outbound","What was the name of the command module?","Columbia","Odyssey","Endeavour","Discovery","Columbia carried the crew on the journey out and was the only part of the spacecraft to return them to Earth."],
      ["Lunar orbit","Who stayed in orbit while the other two descended?","Michael Collins","Buzz Aldrin","Neil Armstrong","Jim Lovell","Collins piloted Columbia alone until the other two astronauts returned from the lunar surface."],
      ["Descent","What was the call sign of the lunar module?","Eagle","Falcon","Orion","Aquarius","Eagle separated from Columbia for the landing. Only its upper stage would return to orbit."],
      ["Touchdown","Where did the astronauts land?","Sea of Tranquility","Ocean of Storms","Sea of Serenity","Sea of Rains","The Sea of Tranquility is a plain of ancient lava. The crew named their landing site Tranquility Base."],
      ["Moonwalk","Who stepped onto the surface first?","Neil Armstrong","Buzz Aldrin","Michael Collins","Alan Shepard","Armstrong climbed down the ladder first. Aldrin followed him onto the surface shortly afterwards."],
      ["Homeward","Where did Columbia splash down?","Pacific Ocean","Atlantic Ocean","Indian Ocean","Gulf of Mexico","On 24 July the crew splashed down southwest of Hawaiʻi after more than 195 hours in space.",13.32,-169.15],
      ["Recovery","Which aircraft carrier recovered the crew?","USS Hornet","USS Yorktown","USS Essex","USS Intrepid","A helicopter carried the astronauts to Hornet, where they entered a mobile quarantine facility."]
    ]
  },
  "2026-12-28":{
    topic:"ship",title:"Titanic’s maiden voyage",
    traveller:"Edward Smith",period:"April 1912",
    prologue:"April 1912. Captain Edward Smith takes command of a new ocean liner. Before welcoming passengers, he must take Titanic through sea trials. Follow his route from the shipyard to the Atlantic, then discover what happened to the people he carried.",
    intro:"Join Captain Edward Smith on Titanic’s maiden voyage from the shipyard to the North Atlantic.",
    source:["HISTORY · Titanic by the numbers","https://www.history.com/articles/titanic-facts-construction-passengers-sinking-discovery"],
    questions:[
      ["Shipyard","Where did Harland and Wolff build Titanic?","Belfast","Glasgow","Liverpool","Bristol","Construction began in Belfast in 1909. The shipyard also built Titanic’s sister ship Olympic.",54.61,-5.9],
      ["The company","Which shipping company operated Titanic?","White Star Line","Cunard Line","Hamburg America Line","Red Star Line","White Star commissioned a trio of large liners to compete on the North Atlantic crossing."],
      ["Departure","Where did Titanic’s maiden voyage begin on 10 April 1912?","Southampton","London","Plymouth","Dover","Titanic left Southampton on England’s south coast and crossed the English Channel.",50.89,-1.4],
      ["France","At which French port did passengers board that evening?","Cherbourg","Calais","Brest","Le Havre","Small vessels ferried passengers from Cherbourg out to the liner.",49.65,-1.62],
      ["Ireland","Which port was the last stop before the Atlantic crossing?","Queenstown","Dublin","Galway","Waterford","Queenstown is now called Cobh. It was the last place passengers boarded Titanic.",51.85,-8.29],
      ["Destination","Which city was the liner scheduled to reach?","New York","Boston","Halifax","Philadelphia","The planned crossing ended in New York. Survivors would arrive there on a different ship."],
      ["14 April","At about what time did Titanic strike the iceberg, by the ship’s clock?","11:40 pm","9:15 pm","12:45 am","2:20 am","Lookouts spotted the iceberg late on Sunday evening. Water began entering several compartments."],
      ["Evacuation","How many lifeboats did Titanic carry, including the collapsible boats?","20","12","32","48","The twenty boats included four collapsibles. Even filled to capacity, they could not have held everyone aboard."],
      ["Rescue","Which vessel took the survivors aboard?","Carpathia","Olympic","Californian","Lusitania","Carpathia responded to the distress calls and reached the lifeboats in the early hours of 15 April."],
      ["The search","When was the wreck finally located?","1985","1965","1977","1997","A joint French and American expedition found the wreck more than seven decades after the sinking.",41.73,-49.95]
    ]
  }
};

// Keep original rows available for results saved before the new question types.
export const originalQuestions=Object.fromEntries(Object.entries(editions).map(([date,e])=>[date,e.questions.slice()]));
function special(topic,number,question,answer,options,explanation,kind){
  const rows=Object.values(editions).find(e=>e.topic===topic).questions;
  const old=rows[number-1];
  rows[number-1]=[old[0],question,answer,options[0],options[1],options[2],explanation,old[7],old[8],kind];
}
const image={type:"image"};
const pin=radius=>({type:"pin",radius});
function order(topic,n,question,sequence,explanation){
  special(topic,n,question,sequence.join(" → "),[],explanation,{type:"order",sequence});
}
special("cook",3,"Cook watched timekeepers being tested on Tenerife. What could sailors calculate with the instrument shown?","Longitude",["Water depth","Wind speed","Magnetic north"],"Harrison’s H4 kept reference time at sea. Comparing that time with local noon helped sailors work out how far east or west they were.",image);
special("cook",8,"Place a pin on Kauaʻi, the Hawaiian island where Cook landed at Waimea.","Waimea, Kauaʻi",[],"The expedition reached Hawaiʻi in January 1778. The next leg would take the ships northeast towards North America.",pin(950));
order("cook",9,"Before the repairs at Nootka Sound, in what order did Cook visit these places?",["Tenerife","Tonga","Kauaʻi"],"Cook stopped at Tenerife in 1776, Tonga in 1777 and Kauaʻi in 1778. He then reached Nootka Sound on Vancouver Island.");
special("moon",2,"Place a pin on Kennedy Space Center, on Florida’s Atlantic coast.","Kennedy Space Center",[],"Armstrong, Aldrin and Collins lifted off from Launch Complex 39A. The flight was controlled from Houston, Texas.",pin(600));
special("moon",8,"What made this distinctive pattern in the lunar soil?","An astronaut’s boot",["A rover tyre","A landing footpad","A sampling scoop"],"Buzz Aldrin photographed his bootprint to record how the fine lunar soil responded to pressure.",image);
order("moon",9,"Put these stages of Armstrong’s flight in order.",["Earth orbit","Lunar landing","Pacific splashdown"],"Apollo 11 first entered Earth orbit. Four days later Armstrong landed on the Moon. The crew returned to the Pacific on 24 July.");
special("ship",4,"While passengers boarded at Cherbourg, which first-class room could they use on board? Look at the equipment.","Gymnasium",["Dining saloon","Reading room","Wireless room"],"The gymnasium offered exercise machines for first-class passengers. The ship called at Cherbourg after leaving Southampton.",image);
special("ship",5,"Where was Queenstown, now Cobh, the liner’s final port in Ireland?","Cobh, Ireland",[],"Captain Smith left Queenstown on Ireland’s south coast and headed out into the Atlantic.",pin(350));
order("ship",8,"Put these events on Captain Smith’s route in order.",["Departure from Southampton","Stop at Queenstown","Collision with the iceberg"],"Titanic left Southampton, called at Cherbourg and Queenstown, and struck an iceberg on 14 April. The ship carried twenty lifeboats.");

const rotation=Object.keys(editions).sort();
for(const [date,draft] of Object.entries(drafts)){
  if(new Date(date).getUTCDay()!==1||editions[date])throw Error("Invalid journey date "+date);
  editions[date]=compileJourney(draft);
}
export function quizWeek(date){
  const start=shift(date,-((new Date(date).getUTCDay()+6)%7));
  const dates=rotation;
  const index=Math.round((Date.parse(start)-Date.parse(dates[0]))/604800000);
  const edition=editions[start]?start:dates[((index%dates.length)+dates.length)%dates.length];
  return {start,edition,...editions[edition]};
}
export function choices(row,start,index){
  const options=row[9]?.sequence?.slice()||row.slice(2,6);
  let seed=Number(start.replaceAll("-",""))+index*7919;
  for(let i=options.length-1;i>0;i--){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const j=Math.floor((seed/4294967296)*(i+1));
    [options[i],options[j]]=[options[j],options[i]];
  }
  if(row[9]?.sequence&&options.join(" → ")===row[2])options.push(options.shift());
  return options;
}
