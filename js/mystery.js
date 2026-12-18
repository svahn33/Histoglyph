import {portraitCosts} from "./discovery.js";
const canvas=document.getElementById("mystery-photo");
const button=document.getElementById("portrait-hint");
const labels=["Pixelated portrait","Zoomed detail","Full portrait"];
let image,focus;
export function loadPortrait(person,render,seed){
  // Keep the crop near the facial area and stable across redraws and reloads.
  let hash=2166136261;
  for(const char of person.id+seed)hash=Math.imul(hash^char.charCodeAt(0),16777619)>>>0;
  focus=[.36+.28*(hash&65535)/65535,.27+.23*(hash>>>16)/65535];
  image=new Image();
  image.onload=render;
  if(person.portrait)image.src="assets/portraits/"+person.portrait;
}
export function paintPortrait(stage,hints,free,spent){
  const remaining=100-hints*25-spent;
  const cost=portraitCosts[stage+1]-spent;
  const ready=image?.naturalWidth>0;
  button.hidden=!ready;
  canvas.hidden=!ready||!stage;
  button.disabled=stage===3||(!free&&remaining-cost<25);
  const label=stage===3?"Portrait revealed":button.disabled?"Portrait limit":labels[stage];
  button.textContent=free?label:label+(button.disabled?"":" · −"+cost)+" · "+remaining+" pts left";
  if(canvas.hidden)return;
  const w=canvas.width=stage===1?10:240;
  const h=canvas.height=stage===1?12:288;
  const ctx=canvas.getContext("2d");
  canvas.style.imageRendering=stage===1?"pixelated":"auto";
  canvas.setAttribute("aria-label",labels[stage-1]);
  if(stage===2){
    const sw=Math.min(image.width,image.height*w/h)*.29,sh=sw*h/w;
    ctx.drawImage(image,image.width*focus[0]-sw/2,image.height*focus[1]-sh/2,sw,sh,0,0,w,h);
    return;
  }
  const scale=(stage===1?Math.max:Math.min)(w/image.width,h/image.height);
  const dw=image.width*scale,dh=image.height*scale;
  ctx.drawImage(image,(w-dw)/2,(h-dh)*(stage===1?.25:.5),dw,dh);
}
