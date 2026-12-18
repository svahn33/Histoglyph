import {portraitCosts} from "./discovery.js";
const canvas=document.getElementById("mystery-photo");
const button=document.getElementById("portrait-hint");
const labels=["Silhouette","Pixelated portrait","Partial portrait","Full portrait"];
let image;
export function loadPortrait(person,render){
  image=new Image();
  image.onload=render;
  if(person.portrait)image.src="assets/portraits/"+person.portrait;
}
export function paintPortrait(stage,hints){
  const remaining=100-hints*25-portraitCosts[stage];
  const cost=portraitCosts[stage+1]-portraitCosts[stage];
  const ready=image?.naturalWidth>0;
  button.hidden=!ready;
  canvas.hidden=!ready||!stage;
  button.disabled=stage===4||remaining-cost<25;
  button.textContent=(stage===4?"Portrait revealed":button.disabled?"Portrait limit":labels[stage]+" · −"+cost)+" · "+remaining+" pts left";
  if(canvas.hidden)return;
  const w=canvas.width=stage===2?10:240;
  const h=canvas.height=stage===2?12:288;
  const ctx=canvas.getContext("2d");
  const scale=Math.max(w/image.width,h/image.height);
  const dw=image.width*scale,dh=image.height*scale;
  ctx.drawImage(image,(w-dw)/2,(h-dh)*.25,dw,dh);
  canvas.style.imageRendering=stage===2?"pixelated":"auto";
  if(stage===1){
    // Use a soft, high-contrast cutout, including for rectangular painted portraits.
    const source=document.createElement("canvas");
    source.width=w;source.height=h;
    const c=source.getContext("2d");
    c.filter="blur(12px)";
    c.drawImage(canvas,0,0);
    const frame=c.getImageData(0,0,w,h),data=frame.data;
    let mean=0;
    for(let i=0;i<data.length;i+=4)mean+=data[i+1]/(w*h);
    for(let i=0;i<data.length;i+=4){
      const dark=data[i+1]<mean;
      data[i]=dark?23:237;data[i+1]=dark?59:219;data[i+2]=dark?58:183;data[i+3]=255;
    }
    ctx.putImageData(frame,0,0);
  }
  if(stage===3){
    ctx.fillStyle="#17413e";
    ctx.fillRect(0,0,w,h*.23);
    ctx.fillRect(0,h*.57,w,h*.43);
  }
  if(stage===4){
    ctx.clearRect(0,0,w,h);
    const fit=Math.min(w/image.width,h/image.height);
    ctx.drawImage(image,(w-image.width*fit)/2,(h-image.height*fit)/2,image.width*fit,image.height*fit);
  }
}
