import {personalBest,bestLabel} from "./best.js";
import {reverseKey,dailyKeyFor,previousKey,readLog,combinedLog,calendarLog} from "./records.js";
import {eraStart} from "./eras.js";
import {categories} from "./categories.js";
import {quizWeek,editions} from "./expeditions.js";
import "./gallery.js";
import {shownTotal,maximum,stats,watchDay, levels, shift, today, total} from "./daily.js";

const params = new URLSearchParams(location.search);
const now = today();
const date = Array.from({length:35}, (_,i)=>shift(now,-i)).includes(params.get("date"))
  ? params.get("date") : now;

function saved(key) {
  try { return JSON.parse(localStorage.getItem(key)) || {}; }
  catch { return {}; }
}

if(params.get("level")==="weekly"){
  document.body.dataset.mode="weekly";
  await import("./quiz.js");
} else if (Object.hasOwn(categories,params.get("category")) || params.get("level")==="reverse" || Object.hasOwn(levels,params.get("level"))) {
  document.body.classList.remove("choosing");
  await import("./game.js");
} else {

  window.addEventListener("pageshow",event=>{if(event.persisted)location.reload()});
  const practice = date !== now;
  const descriptions = {
    easy: "Famous figures",
    medium: "History enthusiasts",
    hard: "Specialist knowledge"
  };
  document.querySelector("#show-rules").onclick=()=>document.querySelector("#rules").showModal();
  if(practice){
    document.querySelector("#daily-title").textContent="Archive practice";
    document.querySelector("#daily-copy").textContent="Choose a difficulty to play this date without changing your daily record.";
    document.querySelector(".play-tabs").hidden=true;
    document.querySelector("#choose .note").innerHTML='<a href="./">Back to today’s games →</a>';
  }
  document.querySelector("#start-date").textContent=
    new Date(date).toLocaleDateString("en-GB",{dateStyle:"long",timeZone:"UTC"});
  document.querySelector("#reverse-date").textContent=document.querySelector("#start-date").textContent;
  function levelCard(mode,index,href,rows=[]){
    const link=document.createElement("a");
    link.href=href;
    const status=rows.length===5?"✓ "+shownTotal(rows)+" / "+maximum(rows)+" · Results":rows.length?"Resume · "+rows.length+"/5":"Play";
    link.innerHTML='<span class="bars" aria-hidden="true"><i></i><i></i><i></i></span>'+
      '<strong>'+mode[0].toUpperCase()+mode.slice(1)+'</strong><span>'+descriptions[mode]+'</span>'+
      '<b>'+status+' →</b>';
    if(!practice){
      const game=href.includes("level=reverse")?(mode==="easy"?"reverse":"reverse-"+mode):mode;
      link.querySelector("span:not(.bars)").textContent=bestLabel(game);
    }
    link.dataset.rank=index+1;
    return link;
  }
  for(const [index,mode] of Object.keys(levels).entries()){
    const href="?level="+mode+(practice?"&date="+date:"");
    const rows=readLog(practice?"histoglyph.practice.v2."+mode:dailyKeyFor(mode))[date];
    document.querySelector("#levels").append(levelCard(mode,index,href,rows));
    if(!practice){
      const pins=readLog(reverseKey(mode))[now];
      document.querySelector("#reverse-levels").append(levelCard(mode,index,"?level=reverse&difficulty="+mode,pins));
    }
  }
  if(!practice){
    const list=document.querySelector("#category-list");
    for(const [key,[title]] of Object.entries(categories)){
      const link=document.createElement("a");
      link.href="?category="+key;
      link.textContent=title;
      const best=document.createElement("small");
      best.textContent=bestLabel("category."+key);
      link.append(best);
      list.append(link);
    }

    const {start,title,intro,topic,edition:activeEdition}=quizWeek(now);
    document.querySelector("#quiz-intro").textContent=intro;
    const rows=saved("histoglyph.quiz.v1")[start]||[];
    const weekly=document.querySelector('[data-view="weekly"]');
    weekly.querySelector("h1").textContent=title;
    if(["moon","ship","cook"].includes(topic))weekly.dataset.topic=topic;
    const shortDate=d=>new Date(d).toLocaleDateString("en-GB",{day:"numeric",month:"short",timeZone:"UTC"});
    weekly.querySelector(".week-print strong").textContent=shortDate(start)+" – "+shortDate(shift(start,6));
    for(let i=0;i<7;i++){
      const d=shift(start,i);
      const cell=document.createElement("span");
      cell.textContent=["M","T","W","T","F","S","S"][i];
      const day=document.createElement("b");
      day.textContent=Number(d.slice(-2));
      if(d===now)day.setAttribute("aria-current","date");
      cell.append(day);
      weekly.querySelector("#week-days").append(cell);
    }
    const complete=rows.length===10;
    document.querySelector("#week-status").textContent=complete?"Quiz complete":rows.length?rows.length+" of 10 answered":"Ten questions · 500 points";
    document.querySelector("#week-detail").textContent=rows.length?rows.filter(r=>r.correct).length+" correct · "+total(rows)+" points":"Follow the route, place pins and put events in order.";
    document.querySelector("#week-detail").append(" · "+bestLabel("weekly"));
    const archive=weekly.querySelector(".quiz-archive");
    for(const [date,edition] of Object.entries(editions)){
      if(date>=start||date===activeEdition)continue;
      archive.hidden=false;
      const link=document.createElement("a");
      link.href="?level=weekly&edition="+date;
      link.textContent=edition.title+" →";
      archive.querySelector("nav").prepend(link);
    }
    weekly.querySelector("a").textContent=complete?"Review answers →":rows.length?"Resume quiz →":"Start quiz →";
  }
  let historyLoaded=false;
  const tabs=document.querySelector(".play-tabs");
  const timer=document.querySelector("#countdown");
  const tools=["nearby","year","connections"];
  const routes={together:"explore",...Object.fromEntries(tools.map(k=>[k,"explore"])),categories:"free",training:"free",almanac:"explore",daily:"play"};
  function navigate(){
    const hash=location.hash.slice(1);
    const views=[...document.querySelectorAll("[data-view]")];
    const page=practice?"play":views.find(v=>v.dataset.view===(routes[hash]||hash))?.dataset.view||"play";
    const playing=["play","reverse","weekly","free","events"].includes(page);
    document.body.dataset.mode=playing?page:"";
    for(const view of views)view.hidden=view.dataset.view!==page;
    tabs.hidden=!playing||practice;
    timer.hidden=practice||!["play","reverse"].includes(page);
    for(const link of document.querySelectorAll(".main-links a,.play-tabs a,.help-link")){
      const active=link.closest(".main-links")&&playing?"play":page;
      if(link.hash==="#"+active)link.setAttribute("aria-current","page");
      else link.removeAttribute("aria-current");
    }
    if(page==="profile"){
      const list=document.querySelector("#best-list");
      list.replaceChildren();
      for(const [game,name] of [["easy","Classic · Easy"],["medium","Classic · Medium"],["hard","Classic · Hard"],["reverse","Twin Pins · Easy"],["reverse-medium","Twin Pins · Medium"],["reverse-hard","Twin Pins · Hard"],["weekly","Weekly"],["events","Events"],...Object.entries(categories).map(([id,[label]])=>["category."+id,label])]){
        const score=personalBest(game);
        if(game.startsWith("category.")&&score==null)continue;
        const row=document.createElement("div"),value=document.createElement("strong");
        value.textContent=score==null?"—":score.toLocaleString("en-US")+" / "+(game==="easy"?"5,000":"500");
        row.append(name,value);list.append(row);
      }
    }
    const heading=document.querySelector("[data-view]:not([hidden]) h1");
    document.querySelector("#choose").setAttribute("aria-label",heading.textContent);
    document.querySelector("#choose").removeAttribute("aria-labelledby");
    document.title=heading.textContent+" · Histoglyph";
    const tool=tools.includes(hash)?hash:"explore";
    document.querySelector("#day-home").hidden=tool!=="explore";
    document.querySelector("#discover").hidden=tool==="explore";
    for(const a of document.querySelectorAll(".tool-nav a")){
      if(a.hash==="#"+tool)a.setAttribute("aria-current","page");
      else a.removeAttribute("aria-current");
    }
    if(["profile","events"].includes(page)||tool!=="explore"){
      const target=document.querySelector(page==="profile"?"#passport div":page==="events"?"#event-game":"#discover");
      const key=page==="explore"?tool:page;
      if(target.dataset.key!==key){
        target.dataset.key=key;
        target.textContent="Loading…";
        import("./atlas-tools.js").then(m=>{if(target.dataset.key===key)m.openTool(key,target)}).catch(e=>{
          console.error(e);target.textContent="Unable to load. Please refresh the page.";delete target.dataset.key;
        });
      }
    }
    if(page==="explore"&&tool==="explore"&&!historyLoaded){
      historyLoaded=true;
      import("./almanac.js").then(({showHistory})=>showHistory(now)).then(()=>{
        historyLoaded=!document.querySelector("#almanac").hidden;
      }).catch(()=>{historyLoaded=false});
    }
    window.scrollTo(0,0);
    if(!practice&&["categories","training"].includes(hash))document.getElementById(hash).scrollIntoView();
  }
  navigate();
  window.addEventListener("hashchange",navigate);
  function tick(){
    if(timer.hidden)return;
    const time=new Date(),midnight=new Date(time);
    midnight.setHours(24,0,0,0);
    const seconds=Math.ceil((midnight-time)/1000);
    timer.textContent="Next challenge in "+[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,"0")).join(":");
  }
  tick();
  window.addEventListener("hashchange",tick);
  setInterval(tick,1000);
  for(const mode of Object.keys(levels)){
    const log=combinedLog(mode,dailyKeyFor(mode));
    const s=stats(calendarLog(mode,log),now);
    const button=document.createElement("button");
    button.innerHTML="<strong>"+mode[0].toUpperCase()+mode.slice(1)+" →</strong><span>"+s.days+" days played · "+s.current+" day streak</span>";
    button.onclick=async()=>{
      const {setupArchive}=await import("./archive.js");
      setupArchive(log,readLog("histoglyph.practice.v2."+mode),now,now,mode);
      document.querySelector("#archive").showModal();
    };
    document.querySelector("#records").append(button);
  }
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
  watchDay(now,()=>location.reload());
}
