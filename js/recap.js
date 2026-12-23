import {DetailedWorldMap,projectRobinson} from "./offline-world-map.js";
import {portrait} from "./gallery.js";
import {shownPoints} from "./daily.js";
const svgNS="http://www.w3.org/2000/svg";
export function connect(map,positions,color){
  const [a,b]=positions;
  if(!b)return;
  const svg=document.createElementNS(svgNS,"svg");
  svg.setAttribute("class","journey");
  const line=document.createElementNS(svgNS,"line");
  for(const [i,pos] of positions.entries()){
    line.setAttribute("x"+(i+1),pos.x+"%");
    line.setAttribute("y"+(i+1),pos.y+"%");
  }
  line.setAttribute("stroke",color);
  line.setAttribute("pathLength",1);
  svg.append(line);
  map.scene.insertBefore(svg,map.markerLayer);
}
export function recap(people,results,year,training=false){
  const root=document.getElementById("recap-map");
  const map=new DetailedWorldMap(root);
  const list=document.getElementById("lives");
  const all=document.getElementById("all-lives");
  all.after(root.querySelector(".offline-map-controls"));
  const entries=[];
  const rows=people.map((p,i)=>{
    const row=document.createElement("button");
    row.innerHTML="<b></b><small></small><small></small><strong></strong>";
    row.querySelector("b").textContent=(i+1)+" · "+p.name;
    row.lastChild.textContent=training?(results[i].correct?"Correct":"Revealed"):shownPoints(results[i])+" pts";
    row.prepend(portrait(p));
    row.onclick=()=>select(i);
    list.append(row);
    const pair=["birth","death"].map((kind,k)=>{
      const place=p[kind+"_place"];
      const text=year(p[kind+"_year"])+" · "+[place.name,place.country].filter(Boolean).join(", ");
      row.querySelectorAll("small")[k].textContent=(k?"Died ":"Born ")+text+(results[i].km?" · "+Math.round(results[i].km[k])+" km off":"");
      const pin=document.createElement("button");
      pin.className="life-pin offline-map-marker "+kind;
      pin.textContent=i+1;
      pin.title=p.name+" · "+(k?"Died ":"Born ")+text;
      pin.setAttribute("aria-label",pin.title);
      pin.onclick=()=>select(i);
      root.append(pin);
      const position=projectRobinson(place.latitude,place.longitude);
      entries.push({i,place,pin,position});
      return position;
    });
    connect(map,pair,"#6e4524");
    return row;
  });
  const credits=document.createElement("details");
  credits.id="recap-credits";
  credits.innerHTML="<summary>Portrait credits</summary>";
  for(const person of people.filter(p=>p.portrait)){
    const line=document.createElement("p");
    line.textContent=person.name+" · "+person.credit;
    for(const [text,href] of [["Source",person.source],["Licence",person.licenseUrl]]){
      if(!href)continue;
      const link=document.createElement("a");
      link.textContent=text;link.href=href;link.target="_blank";link.rel="noopener";
      line.append(" · ",link);
    }
    credits.append(line);
  }
  if(credits.children.length>1)list.after(credits);
  const lines=[...root.querySelectorAll(".journey")];
  let selected=-1;
  map.onViewChange=()=>{
    const used=[];
    for(const {pin,position,i} of entries){
      pin.hidden=selected!==-1&&selected!==i;
      if(pin.hidden)continue;
      const pt=map.getScreenPoint(position);
      let x=pt.x,y=pt.y;
      // Spread close pins and keep a fine leader to the exact location.
      for(let j=1;j<150&&used.some(q=>Math.hypot(q.x-x,q.y-y)<24);j++){
        const r=24*Math.ceil(j/8);
        x=pt.x+r*Math.cos(j*2.4); y=pt.y+r*Math.sin(j*2.4);
        if(x<12||x>root.clientWidth-12||y<12||y>root.clientHeight-12){x=pt.x;y=pt.y}
      }
      used.push({x,y});
      pin.style.left=x+"px";pin.style.top=y+"px";
      pin.style.setProperty("--length",Math.hypot(pt.x-x,pt.y-y)+"px");
      pin.style.setProperty("--angle",Math.atan2(pt.y-y,pt.x-x)+"rad");
    }
  };
  function select(index){
    selected=index;
    all.setAttribute("aria-pressed",index===-1);
    rows.forEach((row,i)=>{
      row.setAttribute("aria-pressed",i===index);
      lines[i].style.display=index===-1||index===i?"":"none";
    });
    map.fitToLocations(entries.filter(e=>index===-1||e.i===index).map(e=>e.place),false);
  }
  all.onclick=()=>select(-1);
  select(-1);
}
