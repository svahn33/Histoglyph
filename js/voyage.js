import {DetailedWorldMap,projectRobinson} from "./offline-world-map.js";
import {illustration} from "./weekly-art.js";

// Intermediate waypoints sketch the route, not a reconstruction of a ship's log.
// A null breaks the route at the antimeridian or between distinct voyages.
const tracks={
  cook:[
    ["Plymouth",[50.37,-4.14]],
    ["North Atlantic",[49.7,-5.7],[46,-10]],
    ["Tenerife",[38,-13],[28.47,-16.25]],
    ["Cape of Good Hope",[17,-24],[-6,-30],[-24,-26],[-35,3],[-34,17],[-33.91,18.43]],
    ["Adventure Bay",[-36,20],[-44,43],[-49,69],[-47,98],[-46,140],[-44,148],[-43.36,147.33]],
    ["Ship Cove",[-42,153],[-40,171],[-41.10,174.24]],
    ["Tongatapu",[-35,177],[-31,180],null,[-31,-180],[-23,-169],[-21.13,-175.2]],
    ["Kauaʻi",[-17.5,-149.5],[1.9,-157.4],[21.96,-159.67]],
    ["Nootka Sound",[34,-148],[44.8,-124.4],[48.5,-126.5],[49.6,-126.62]],
    ["Kealakekua Bay",[54,-134],[58,-146],[55,-155],[53,-168],[60,-174],[66,-169],[70.5,-162],[67,-169],[60,-176],[53,-168],[38,-155],[19.48,-155.93]]
  ],
  ship:[
    ["Belfast",[54.61,-5.9]],["Sea trials",[54.67,-5.68]],
    ["Southampton",[54.6,-5.3],[52,-5.6],[50,-6.8],[49.6,-5.8],[50.5,-1],[50.89,-1.4]],
    ["Cherbourg",[50.5,-1],[49.65,-1.62]],
    ["Queenstown",[49.55,-4.6],[49.7,-6.1],[51.85,-8.29]],
    ["North Atlantic",[50,-15],[47,-28]],["Iceberg collision",[44,-42],[41.73,-49.95]],
    ["Lifeboats",[41.73,-49.95]],["Rescue area",[41.73,-49.95]],["Wreck site",[41.73,-49.95]]
  ],
  moon:[
    ["Countdown",[28.61,-80.6]],["Kennedy Space Center",[28.61,-80.6]],["Launch",[28.61,-80.6]],
    ["Outbound flight"],["Lunar orbit"],["Descent"],["Landing"],["Moonwalk"],
    ["Splashdown",null,[13.32,-169.15]],["Recovery",[13.32,-169.15]]
  ]
};
function node(tag,cls,text){
  const el=document.createElement(tag);
  el.className=cls;
  if(text)el.textContent=text;
  return el;
}
function action(text,fn){
  const el=node("button","",text);
  el.type="button";
  el.onclick=fn;
  return el;
}
function external(text,url){
  const a=node("a","",text);
  a.href=url;a.target="_blank";a.rel="noopener";
  return a;
}
const ns="http://www.w3.org/2000/svg";
function svg(name,attrs){
  const el=document.createElementNS(ns,name);
  for(const [key,val] of Object.entries(attrs))el.setAttribute(key,val);
  return el;
}
function points(leg){
  return leg.slice(1).map(pair=>pair&&projectRobinson(...pair));
}
export function lineFor(legs){
  let drawing=false;
  return legs.flatMap(points).map(p=>{
    if(!p){drawing=false;return ""}
    const cmd=drawing?"L":"M";
    drawing=true;
    return cmd+(p.x*10).toFixed(2)+" "+(p.y*5).toFixed(2);
  }).join(" ");
}

export function voyage(topic,holder){
  const track=tracks[topic];
  const atlas=node("section","route-panel");
  const frame=node("div","route-map offline-vector-map");
  const scene=node("div","route-scene");
  const caption=node("strong","route-caption");
  caption.setAttribute("aria-live","polite");
  const photo=node("img","archive-photo");
  const legend=node("span","photo-caption");
  const dialog=node("dialog","archive-viewer");
  const full=node("img","");
  const credit=node("div","archive-credit");
  const dismiss=action("Close ×",()=>dialog.close());
  dialog.append(dismiss,full,credit);
  holder.append(atlas,scene,dialog);
  const open=action("",()=>dialog.showModal());
  open.setAttribute("aria-label","Enlarge image and view source");
  open.append(photo,legend,node("span","enlarge-icon","⤢"));
  scene.append(open);
  const map=new DetailedWorldMap(frame);
  map.maximumScale=18;
  const layer=svg("svg",{viewBox:"0 0 1000 500",preserveAspectRatio:"none",class:"route-line"});
  map.scene.append(layer);
  const bar=node("div","route-bar");
  const globe=action("Full route",()=>draw(unlocked,true));
  const large=node("dialog","route-viewer");
  const close=action("Close ×",()=>large.close());
  large.append(close);
  holder.append(large);
  const expand=action("⤢",()=>{
    large.append(atlas);
    large.showModal();
    expand.hidden=true;
  });
  expand.setAttribute("aria-label","Enlarge route map");
  expand.className="expand-route";
  large.onclose=()=>{
    holder.prepend(atlas);
    expand.hidden=false;
    expand.focus({preventScroll:true});
  };
  const follow=action("Follow",()=>draw(selected,false));
  bar.append(caption,globe,follow,expand);
  atlas.append(frame,bar);
  const prompt=node("small","route-key",topic==="moon"?"Mission overview · not to scale":"Approximate route · zoom or drag to explore");
  atlas.append(prompt);
  const lunar=node("div","lunar-track");
  lunar.innerHTML='<svg viewBox="0 0 400 180" aria-label="Flight from Earth to the Moon and back"><circle fill="#66b6c1" cx="52" cy="94" r="36"/><path fill="#94cfa1" d="M22 78l18-14 17 9-5 11 15 13-21 27-4-25-16-5Z"/><circle fill="#ded6bd" cx="345" cy="94" r="23"/><circle cx="337" cy="88" r="7" fill="#bcb49f"/><path d="M84 81 Q210 -8 327 80 M327 107 Q210 183 84 107" stroke="#f9d79c" stroke-dasharray="5 5" fill="none"/><circle class="craft" r="6" fill="#f3b450" stroke="white" stroke-width="2"/><text x="52" y="152">Earth</text><text x="345" y="143">Moon</text></svg>';
  if(topic==="moon")atlas.prepend(lunar);
  let unlocked=0,selected=0;
  function draw(count,overview){
    const legs=track.slice(0,count);
    caption.textContent=selected?track[selected-1][0]:"Starting point";
    const inSpace=topic==="moon"&&(overview||count>=3&&count<9);
    lunar.hidden=!inSpace;frame.hidden=inSpace;
    if(inSpace){
      const [x,y]=[[52,95],[52,95],[52,95],[85,80],[201,39],[318,73],[326,83],[344,73],[350,75],[80,107],[52,95]][selected];
      const craft=lunar.querySelector(".craft");
      craft.setAttribute("cx",x);craft.setAttribute("cy",y);
    }
    const coords=legs.slice(0,selected).flatMap(points).filter(Boolean);
    layer.replaceChildren();
    const d=lineFor(legs);
    for(const [color,width] of [["#fffcf1",5],["#a64a23",2.5]]){
      layer.append(svg("path",{d,stroke:color,"stroke-width":width,fill:"none","vector-effect":"non-scaling-stroke","stroke-linejoin":"round"}));
    }
    for(const leg of legs){
      const p=points(leg).at(-1);
      if(!p)continue;
      const last=p.x===coords.at(-1)?.x&&p.y===coords.at(-1)?.y;
      const x=p.x*10,y=p.y*5;
      for(const [color,width] of [["#fff",last?16:10],[last?"#bb3e23":"#164842",last?11:6]]){
        layer.append(svg("path",{d:"M"+x+" "+y+"h.001",stroke:color,"stroke-width":width,"vector-effect":"non-scaling-stroke","stroke-linecap":"round"}));
      }
    }
    const current=coords.at(-1);
    const animate=!matchMedia("(prefers-reduced-motion: reduce)").matches;
    if(overview||!current){
      if(overview&&topic==="ship")map.setView(.437,.19,3.8,animate);
      else map.setView(.5,.5,1,animate);
    }else{
      const scale=topic==="ship"?(count<=5?13:5):topic==="moon"?2.2:count===1?4:2.55;
      map.setView(current.x/100,current.y/100,scale,animate);
    }
    globe.setAttribute("aria-pressed",overview);
    follow.setAttribute("aria-pressed",!overview);
  }
  function showPhoto(i){
    const art=illustration(topic,i);
    photo.src=full.src=art.src;
    photo.alt=full.alt=legend.textContent=art.caption;
    credit.replaceChildren(art.caption+" · ",external(art.attribution,art.url)," · ",art.shared?external("CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0/"):"Public domain");
  }
  return (i,count,overview=false)=>{
    unlocked=Math.max(unlocked,count);
    selected=count;
    showPhoto(i);
    draw(count,overview);
  };
}
