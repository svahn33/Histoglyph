import {reverseKey,dailyKeyFor,rewardLog} from "./records.js";
const get=id=>document.getElementById(id);
function read(key){
  try{return JSON.parse(localStorage.getItem("histoglyph."+key))||{}}catch{return {}}
}
export function logs(){
  const all={weekly:read("weekly.v1"),legacy:read("daily.v1")};
  for(const [date,rows] of Object.entries(read("quiz.v1"))){
    all.weekly["quiz-"+date]=rows;
  }
  for(const level of ["easy","medium","hard"]){
    all[level]=rewardLog(level,dailyKeyFor(level));
    const key=level==="easy"?"reverse":"reverse-"+level;
    all[key]=rewardLog(key,reverseKey(level));
  }
  return all;
}
export function profile(){
  const cards=new Set()
  for(const log of Object.values(logs()))for(const rows of Object.values(log)){
    if(Array.isArray(rows))for(const row of rows)if(row?.correct&&row.id)cards.add(row.id)
  }
  return {cards}
}
export function portrait(person){
  const img=document.createElement(person.portrait?"img":"span");
  img.className="miniature";
  if(person.portrait){
    img.alt="";
    img.loading="lazy";
    img.src="assets/portraits/"+person.portrait;
    img.title=person.credit||person.name;
  }else img.textContent=person.name[0];
  return img;
}
async function openGallery(){
  const [{default:people},{default:facts}]=await Promise.all([import("../data/people.js"),import("../data/facts.js")]);
  const p=profile(),dialog=get("gallery"),grid=get("cards"),filter=get("category");
  const owned=people.filter(person=>p.cards.has(person.id));
  get("counts").textContent=owned.length+" / "+people.length+" collected";
  filter.replaceChildren(new Option("All occupations",""));
  for(const role of [...new Set(owned.flatMap(a=>a.occupations))].sort())filter.add(new Option(role.replaceAll("-"," "),role));
  function render(){
    grid.replaceChildren();
    const list=owned.filter(a=>!filter.value||a.occupations.includes(filter.value));
    if(!list.length)grid.textContent=owned.length?"No matching portraits.":"Play Classic or Twin Pins to unlock your first portrait.";
    for(const a of list){
      const card=document.createElement("details");
      card.innerHTML="<summary><b></b><small></small></summary><p></p>";
      card.firstChild.prepend(portrait(a));
      card.querySelector("b").textContent=a.name;
      card.querySelector("small").textContent=facts[a.id]?.[0]||"";
      card.querySelector("p").textContent=facts[a.id]?.[1]||"";
      for(const [url,label] of [[a.source,a.credit],[a.licenseUrl,"Licence"],[facts[a.id]?.[2],"Read more"]]){
        if(!label)continue;
        const link=document.createElement(url?"a":"small");
        if(url){link.href=url;link.target="_blank";link.rel="noopener"}
        link.textContent=label;
        card.append(link);
      }
      grid.append(card);
    }
  }
  filter.onchange=render;
  render();
  dialog.showModal();
  dialog.scrollTop=0;
}
document.querySelectorAll("[data-gallery]").forEach(b=>b.onclick=openGallery);
let audio;
const sound=get("sound");
sound.checked=read("sound")===true;
function ring(){
  if(!sound.checked||!window.AudioContext)return;
  audio??=new AudioContext();
  audio.resume().catch(()=>{});
  [523,659,784].forEach((hz,i)=>{
    const tone=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*.09;
    tone.frequency.value=hz;
    gain.gain.setValueAtTime(.035,t);
    gain.gain.exponentialRampToValueAtTime(.0001,t+.4);
    tone.connect(gain).connect(audio.destination);
    tone.start(t);tone.stop(t+.41);
  });
}
sound.onchange=()=>{try{localStorage.setItem("histoglyph.sound",JSON.stringify(sound.checked));ring()}catch{}};
export function celebrate(){try{ring()}catch{}}
