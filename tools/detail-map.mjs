// Run with Node 24. Optional argument: directory of cached <layer>.json files.
import {readFile,writeFile} from "node:fs/promises";
import {projectRobinson} from "../js/offline-world-map.js";

const width=100000,height=Math.round(width*719.98/1419.6);
const base="https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/";
async function layer(name){
  const cached=process.argv[2];
  const data=cached ? JSON.parse(await readFile(cached+"/"+name+".json","utf8"))
    : await fetch(base+"ne_10m_"+name+".geojson").then(r=>{
      if(!r.ok)throw Error(name+": "+r.status);
      return r.json();
    });
  return data.features;
}
function path(coords,closed){
  // Integer delta encoding keeps the high-resolution projection compact.
  let x,y,str="";
  for(const [lon,lat] of coords){
    const p=projectRobinson(lat,lon);
    const u=Math.round(p.x*width/100),v=Math.round(p.y*height/100);
    if(u===x&&v===y)continue;
    if(x===undefined)str="M"+u+" "+v+"l";
    else str+=(u-x)+" "+(v-y)+" ";
    x=u;y=v;
  }
  if(str.endsWith("l"))return "";
  return str.trimEnd()+(closed?"z":"");
}
const svg=[`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" stroke-linejoin="round" stroke-linecap="round">
<title>Histoglyph · Natural Earth 1:10m · Robinson projection</title>
<style>
@media (max-width: 8500px) { path {stroke-width:12} .tributary {stroke-width:7} }
@media (max-width: 4900px) { path {stroke-width:19} .tributary {stroke-width:10} }
@media (max-width: 2700px) { path {stroke-width:30} .tributary {stroke-width:14} }
@media (max-width: 1550px) { path {stroke-width:46} .tributary {stroke-width:22} }
</style>
<rect width="100%" height="100%" fill="#9bc9c9"/>`];
function draw(features,fill,stroke,size,kind=""){
  const paths=[];
  for(const {geometry:{type,coordinates}} of features){
    const closed=type.includes("Polygon");
    const rings=type==="MultiPolygon"?coordinates.flat():type==="LineString"?[coordinates]:coordinates;
    for(const ring of rings)paths.push(path(ring,closed));
  }
  svg.push(`<path class="${kind}" fill="${fill}" fill-rule="evenodd" stroke="${stroke}" stroke-width="${size}" d="${paths.join("")}"/>`);
}
draw((await layer("land")).filter(f=>f.properties.featurecla!=="Null island"),"#f9f1d9","#719e99",8);
draw(await layer("minor_islands"),"#f9f1d9","#719e99",7);
draw(await layer("admin_0_boundary_lines_land"),"none","#b9ac8e",8);
const rivers=(await layer("rivers_lake_centerlines")).filter(f=>f.properties.featurecla==="River");
draw(rivers.filter(f=>f.properties.scalerank>5),"none","#8bbdbe",5,"tributary");
draw(rivers.filter(f=>f.properties.scalerank<=5),"none","#67a9b0",8);
draw(await layer("lakes"),"#9bc9c9","#78aeb0",4);
svg.push("</svg>");
await writeFile(new URL("../assets/physical-map.svg",import.meta.url),svg.join("\n"));
