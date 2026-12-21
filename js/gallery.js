import {reverseKey,dailyKeyFor,rewardLog} from "./records.js";
import {badges} from "./badges.js";
import {today} from "./daily.js";
import {progress,medals} from "./progress.js";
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
export function profile(){return progress(logs())}
export function meter(node,p){
  node.innerHTML='<strong></strong><span></span><progress max="1000"></progress>';
  node.children[0].textContent="Level "+p.level+" · "+p.title;
  node.children[1].textContent=p.xp.toLocaleString("en-US")+" XP · "+(1000-p.xp%1000)+" to next level";
  node.lastChild.value=p.xp%1000;
}
export function refresh(){
  const p=profile();
  get("gallery-open").textContent="Collection · Lv "+p.level;
  meter(get("home-progress"),p);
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
  meter(get("gallery-progress"),p);
  get("rank-next").textContent=p.next?"Next title · "+p.next[1]+" at level "+p.next[0]:"Highest title reached";
  get("counts").textContent=owned.length+" / "+people.length+" collected · "+medals.slice(1).reverse().map((m,i)=>owned.filter(a=>p.cards.get(a.id)===3-i).length+" "+m).join(" · ");
  filter.replaceChildren(new Option("All occupations",""));
  for(const role of [...new Set(owned.flatMap(a=>a.occupations))].sort())filter.add(new Option(role.replaceAll("-"," "),role));
  function render(){
    grid.replaceChildren();
    const list=owned.filter(a=>(!filter.value||a.occupations.includes(filter.value))&&(!get("grade").value||medals[p.cards.get(a.id)]===get("grade").value));
    if(!list.length)grid.textContent=owned.length?"No matching portraits.":"Play Classic or Twin Pins to unlock your first portrait.";
    for(const a of list){
      const card=document.createElement("details");
      const grade=medals[p.cards.get(a.id)];
      card.className=grade;
      card.innerHTML="<summary><b></b><small></small></summary><p></p>";
      card.firstChild.prepend(portrait(a));
      card.querySelector("b").textContent=a.name;
      card.querySelector("small").textContent=grade;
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
  get("grade").value="";
  filter.onchange=get("grade").onchange=render;
  render();
  dialog.showModal();
  dialog.scrollTop=0;
}
document.querySelectorAll("[data-gallery]").forEach(b=>b.onclick=openGallery);
refresh();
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

document.querySelectorAll("[data-badges]").forEach(button=>button.onclick=async()=>{
  const {default:people}=await import("../data/people.js");
  const awards=badges(logs(),people,today());
  get("badge-count").textContent=awards.filter(a=>a.earned).length+" of "+awards.length+" unlocked";
  const grid=get("badge-list");
  grid.replaceChildren();
  for(const a of awards){
    const item=document.createElement("article");
    item.classList.toggle("unlocked",a.earned);
    item.innerHTML="<span aria-hidden='true'></span><strong></strong><p></p><progress></progress><small></small>";
    item.firstChild.textContent=a.earned?"★":"☆";
    item.querySelector("strong").textContent=a.name;
    item.querySelector("p").textContent=a.description;
    const bar=item.querySelector("progress");
    bar.max=a.target;bar.value=a.value;bar.setAttribute("aria-label",a.name);
    item.lastChild.textContent=a.earned?"Unlocked":a.value+" / "+a.target;
    grid.append(item);
  }
  get("achievements").showModal();
  try{localStorage.removeItem("histoglyph.newAward")}catch{}
  document.querySelectorAll(".new-award").forEach(el=>el.classList.remove("new-award"));
  get("achievements").scrollTop=0;
});
