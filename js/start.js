import {reverseKey,dailyKeyFor,previousKey,readLog} from "./records.js";
import {eraStart} from "./eras.js";
import {categories} from "./categories.js";
import {week} from "./weekly.js";
import "./gallery.js";
import {watchDay, levels, shift, today, total} from "./daily.js";

const params = new URLSearchParams(location.search);
const now = today();
const date = Array.from({length:35}, (_,i)=>shift(now,-i)).includes(params.get("date"))
  ? params.get("date") : now;

function saved(key) {
  try { return JSON.parse(localStorage.getItem(key)) || {}; }
  catch { return {}; }
}

if (Object.hasOwn(categories,params.get("category")) || params.get("level")==="reverse" || params.get("level")==="weekly" || Object.hasOwn(levels,params.get("level"))) {
  document.body.classList.remove("choosing");
  await import("./game.js");
} else {
  import("./almanac.js").then(({showHistory})=>showHistory(now)).catch(console.error);
  const practice = date !== now;
  const descriptions = {
    easy: "Famous figures",
    medium: "History enthusiasts",
    hard: "Specialist knowledge"
  };
  document.querySelector("#rules-button").onclick=()=>document.querySelector("#rules").showModal();
  if(practice){
    document.querySelector("#daily-title").textContent="Archive practice";
    document.querySelector("#daily-copy").textContent="Choose a difficulty to play this date without changing your daily record.";
    document.querySelector("#other-games").hidden=true;
    document.querySelector("#choose .note").innerHTML='<a href="./">Back to today’s games →</a>';
  }
  document.querySelector("#start-date").textContent=
    new Date(date).toLocaleDateString("en-GB",{dateStyle:"long",timeZone:"UTC"});
  for(const [index,mode] of Object.keys(levels).entries()){
    const link=document.createElement("a");
    link.href="?level="+mode+(practice?"&date="+date:"");
    const rows=readLog(practice?"histoglyph.practice.v2."+mode:dailyKeyFor(mode))[date]||[];
    const status=rows.length===5?total(rows)+" / 500 · Results":rows.length?"Resume · "+rows.length+"/5":"Play";
    link.innerHTML='<span class="bars" aria-hidden="true"><i></i><i></i><i></i></span>'+
      '<strong>'+mode[0].toUpperCase()+mode.slice(1)+'</strong><span>'+descriptions[mode]+'</span>'+
      '<b>'+status+' →</b>';
    link.dataset.rank=index+1;
    document.querySelector("#levels").append(link);
  }
  if(!practice){
    const list=document.querySelector("#category-list");
    for(const [key,[title]] of Object.entries(categories)){
      const link=document.createElement("a");
      link.href="?category="+key;
      link.textContent=title;
      list.append(link);
    }

    const reverse=document.querySelector("#reverse");
    reverse.hidden=false;
    for(const level of Object.keys(levels)){
      const pins=readLog(reverseKey(level))[now]||[];
      const link=document.createElement("a");
      link.href="?level=reverse&difficulty="+level;
      const name=document.createElement("b");
      name.textContent=level[0].toUpperCase()+level.slice(1);
      const status=document.createElement("small");
      status.textContent=pins.length===5?total(pins)+"/500":pins.length?"Resume "+pins.length+"/5":"Play →";
      link.append(name,status);
      reverse.querySelector("nav").append(link);
    }
    const {start,title}=week(now);
    const rows=saved("histoglyph.weekly.v1")[start]||[];
    const link=document.querySelector("#weekly");
    link.hidden=false;
    link.querySelector("small").textContent=title+" · 1.5× XP";
    link.querySelector("b").textContent=rows.length===5?total(rows)+" / 500 · Results →":rows.length?"Resume "+rows.length+"/5 →":"Play →";
  }
  function openMode(){
    const panel=Array.from(document.querySelectorAll(".mode-list details")).find(el=>"#"+el.id===location.hash);
    if(panel&&!practice){
      panel.open=true;
      panel.scrollIntoView({block:"nearest"});
    }
  }
  openMode();
  window.addEventListener("hashchange",openMode);
  const legacy=document.querySelector("#legacy");
  for(const mode of [...Object.keys(levels),"reverse"]){
    for(const [day,rows] of Object.entries(readLog(previousKey(mode)))){
      if(day<eraStart||!rows?.length)continue;
      const line=document.createElement("p");
      line.textContent=day+" · "+mode+" · "+total(rows)+" pts · "+rows.length+"/5";
      legacy.querySelector("div").append(line);
      legacy.hidden=false;
    }
  }
  for(const [day,rows] of Object.entries(saved("histoglyph.daily.v1")).sort().reverse()){
    if(!Array.isArray(rows)||!rows.length)continue;
    const line=document.createElement("p");
    line.textContent=day+" · "+total(rows)+" pts · "+rows.length+"/5";
    legacy.querySelector("div").append(line);
    legacy.hidden=false;
  }
  watchDay(now,()=>location.replace("./"));
}
