import {shift} from "./daily.js";

export function showHistory(today){
  const panel=document.querySelector("#almanac");
  const [back,next]=panel.querySelectorAll("button");
  const [main,more]=panel.querySelectorAll(".events");
  const time=panel.querySelector("time");
  const details=panel.querySelector("details");
  const months=new Map();
  let selected=today;
  async function render(date){
    selected=date;
    const month=date.slice(5,7);
    try{
      if(!months.has(month)){
        const res=await fetch("data/history/"+month+".json");
        if(!res.ok)throw Error(res.status);
        months.set(month,await res.json());
      }
      if(date!==selected)return;
      const events=months.get(month)[date.slice(-2)];
      const label=new Date(date+"T12:00:00").toLocaleDateString("en-US",{month:"long",day:"numeric"});
      const cards=events.map(([year,text])=>{
        const item=document.createElement("article");
        const heading=document.createElement("h3");
        heading.textContent=year<0?(-year)+" BC":year;
        const story=document.createElement("p");
        story.textContent=text;
        item.append(heading,story);
        return item;
      });
      main.replaceChildren(...cards.slice(0,3));
      more.replaceChildren(...cards.slice(3));
      details.open=false;
      details.hidden=cards.length<=3;
      time.dateTime=date;
      time.textContent=label;
      const source=panel.querySelector("#day-source");
      source.href="https://en.wikipedia.org/wiki/Wikipedia:Selected_anniversaries/"+label.replace(" ","_");
      panel.hidden=false;
    }catch(error){
      if(selected===date)selected=time.dateTime||today;
      console.error(error);
    }
  }
  back.onclick=()=>render(shift(selected,-1));
  next.onclick=()=>render(shift(selected,1));
  return render(today);
}
