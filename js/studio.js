import {DetailedWorldMap,projectRobinson} from "./offline-world-map.js";
import {compileJourney} from "./journey-format.js";
const get=id=>document.getElementById(id);
const key="histoglyph.studio.v1";
let draft={stops:Array.from({length:10},()=>({type:"choice",radius:600}))},index=0;
try{draft=JSON.parse(localStorage.getItem(key))||draft}catch{}
const map=new DetailedWorldMap(get("map"));
map.maximumScale=18;
const pin=document.createElement("span");
pin.className="spot";map.scene.append(pin);
function mark(){
  const {lat,lon}=draft.stops[index];
  pin.hidden=lat==null||lon==null||lat===""||lon==="";
  if(pin.hidden)return;
  const pos=projectRobinson(+lat,+lon);
  pin.style.left=pos.x+"%";pin.style.top=pos.y+"%";
}
function store(){
  try{localStorage.setItem(key,JSON.stringify(draft));get("message").textContent="Utkast sparat på den här enheten."}
  catch{get("message").textContent="Kunde inte spara lokalt. Ladda ner utkastet."}
}
function field(parent,obj,name,label,options){
  const wrapper=document.createElement("label");
  wrapper.textContent=label;
  const control=document.createElement(options==="long"?"textarea":options?"select":"input");
  if(options&&options!=="long")for(const [v,t] of Object.entries(options))control.add(new Option(t,v));
  control.value=obj[name]??control.value;
  control.name=name;
  control.oninput=()=>{
    obj[name]=control.value;store();
    if(name==="type")answers();
    if(name==="lat"||name==="lon")mark();
  };
  wrapper.append(control);get(parent).append(wrapper);
}
function story(){
  get("story").replaceChildren();
  for(const [name,label] of Object.entries({title:"Titel",traveller:"Resenär",period:"Tidsperiod",prologue:"Kort prolog utan att avslöja svaren",source:"Historisk källa (https-länk)"}))field("story",draft,name,label,name==="prologue"?"long":null);
  field("story",draft,"transport","Färdsätt",{sea:"Till sjöss",land:"På land"});
}
function answers(){
  const s=draft.stops[index];
  get("answers").replaceChildren();
  if(s.type==="pin")field("answers",s,"radius","Godkänd radie i kilometer");
  else (s.type==="order"?["Först","Sedan","Sist"]:["Rätt svar","Fel svar 1","Fel svar 2","Fel svar 3"]).forEach((label,i)=>field("answers",s,"a"+i,label));
  field("answers",s,"fact","Kort förklaring efter svaret","long");
  get("art").open=s.type==="image";
}
function edit(i){
  index=i;
  const s=draft.stops[i];
  for(const id of ["stop","steps","picture","coords"])get(id).replaceChildren();
  draft.stops.forEach((v,n)=>{
    const btn=document.createElement("button");btn.textContent=n+1;
    btn.setAttribute("aria-current",i===n);
    btn.onclick=()=>edit(n);get("steps").append(btn);
  });
  field("stop",s,"place","Platsnamn");
  field("stop",s,"chapter","Datum eller kapitel");
  field("stop",s,"type","Frågetyp",{choice:"Flerval",image:"Bildfråga",order:"Tidsordning",pin:"Placera en nål"});
  field("stop",s,"question","Fråga","long");
  field("coords",s,"lat","Latitud");field("coords",s,"lon","Longitud");
  for(const [name,label] of Object.entries({image:"Bildlänk",caption:"Bildtext",by:"Fotograf eller upphovsperson och licens",credit:"Källänk till bilden"}))field("picture",s,name,label);
  answers();mark();get("next").hidden=i===9;
}
map.container.dataset.pick="place";
map.options.onPick=pos=>{
  for(const [key,value] of [["lat",pos.latitude],["lon",pos.longitude]]){
    draft.stops[index][key]=document.querySelector('[name="'+key+'"]').value=value.toFixed(4);
  }
  store();mark();
};
get("next").onclick=()=>{edit(index+1);get("steps").scrollIntoView()};
get("save").onclick=()=>{
  const link=document.createElement("a");
  link.href=URL.createObjectURL(new Blob([JSON.stringify(draft,null,2)],{type:"application/json"}));
  link.download="histoglyph-resa.json";link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
get("load").onchange=async e=>{
  try{
    const data=JSON.parse(await e.target.files[0].text());
    if(!Array.isArray(data.stops)||data.stops.length!==10||data.stops.some(s=>!s||typeof s!=="object"||Array.isArray(s)))throw Error();
    if(!confirm("Ersätt det lokala utkastet med filen?"))return;
    draft=data;story();edit(0);store();
  }catch{get("message").textContent="Välj en JSON-fil med tio stopp från redigeraren."}
};
get("preview").onclick=()=>{
  try{compileJourney(draft);sessionStorage.setItem("journey-preview",JSON.stringify(draft));location.href="./?level=weekly&preview=1"}
  catch(e){get("message").textContent=e.message}
};
story();edit(0);
