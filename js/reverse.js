import {projectRobinson} from "./offline-world-map.js";
import {connect} from "./recap.js";
import {distance,pinScore} from "./discovery.js";
const el=id=>document.getElementById(id);
const types=["birth","death"];
const colors=["#087453","#b13a34"];
const project=p=>projectRobinson(p.latitude,p.longitude);
export function reverseControls(map,submit){
  let selected,pins,person,active=false;
  const buttons=[...el("pin-controls").querySelectorAll("button")];
  const check=el("check-pins");
  function paint(){
    map.container.dataset.pick=types[selected];
    map.markerLayer.querySelectorAll(".guess-pin").forEach(n=>n.remove());
    buttons.forEach((b,i)=>{
      b.setAttribute("aria-pressed",selected===i);
      b.textContent=["Birth","Death"][i]+(pins[i]?" ✓":"");
      if(!pins[i])return;
      const pos=project(pins[i]);
      const pin=document.createElement("span");
      pin.className="offline-map-marker guess-pin";
      pin.textContent=i?"D":"B";
      pin.style.cssText="left:"+pos.x+"%;top:"+pos.y+"%;background:"+colors[i];
      map.markerLayer.append(pin);
    });
    check.disabled=!pins[0]||!pins[1];
    el("pin-tip").textContent=check.disabled?"Tap the map to place the "+(selected?"death":"birth")+" pin.":"Select a pin to move it, or check both guesses.";
  }
  buttons.forEach((b,i)=>b.onclick=()=>{selected=i;paint()});
  map.options.onPick=pos=>{
    if(!active)return;
    pins[selected]=pos;
    if(!pins[1-selected])selected=1-selected;
    paint();
  };
  check.onclick=()=>{
    if(!active||check.disabled)return;
    active=false;check.disabled=true;delete map.container.dataset.pick;
    const km=types.map((type,i)=>distance(pins[i],person[type+"_place"]));
    submit({km,pins,score:Math.round(km.reduce((n,k)=>n+pinScore(k),0)/2)});
  };
  return {
    async start(p){
      person=p;selected=0;pins=[null,null];
      map.clearMarkers();
      await map.zoomToRegion("world",false);
      el("target-photo").src="assets/portraits/"+p.portrait;
      el("target-photo").alt=p.name;
      el("target-credit").textContent=p.credit;
      el("target-name").textContent=p.name;
      el("target-years").textContent=[p.birth_year,p.death_year].map(y=>y<0?-y+" BC":y).join(" – ");
      active=true;paint();
    },
    async reveal(row){
      const truth=types.map(t=>person[t+"_place"]);
      await map.fitToLocations([...truth,...row.pins],false);
      types.forEach((_,i)=>connect(map,[project(row.pins[i]),project(truth[i])],colors[i]));
      el("result-metric").textContent=types.map((t,i)=>
        (i?"Death":"Birth")+" · "+truth[i].name+" · "+Math.round(row.km[i]).toLocaleString("en-US")+" km away · "+pinScore(row.km[i])+" pts").join("\n");
      el("result-status").textContent=row.score+" / 100 pts · +"+row.score+" XP";
    }
  };
}
