import {shift} from "./daily.js";

export function showHistory(today){
  const panel=document.querySelector("#almanac");
  const [back,next,reset]=panel.querySelectorAll("button");
  const [main,more]=panel.querySelectorAll(".events");
  const time=panel.querySelector("time");
  const details=panel.querySelector("details");
  const months=new Map();
  const [monthInput,dayInput]=panel.querySelectorAll("select");
  for(let m=1;m<=12;m++){
    const name=new Date(2000,m-1,1).toLocaleDateString("en-US",{month:"long"});
    monthInput.add(new Option(name,String(m).padStart(2,"0")));
  }
  function sync(date){
    const month=date.slice(5,7);
    monthInput.value=month;
    const count=new Date(2000,Number(month),0).getDate();
    dayInput.replaceChildren();
    for(let d=1;d<=count;d++)dayInput.add(new Option(d,String(d).padStart(2,"0")));
    dayInput.value=date.slice(-2);
    reset.disabled=date.slice(5)===today.slice(5);
  }
  let selected=today;
  function choose(){
    const m=monthInput.value;
    const day=Math.min(Number(dayInput.value),new Date(2000,Number(m),0).getDate());
    const year=m==="02"&&day===29?"2000":today.slice(0,4);
    render(year+"-"+m+"-"+String(day).padStart(2,"0"));
  }
  monthInput.onchange=dayInput.onchange=choose;
  reset.onclick=()=>render(today);
  async function render(date){
    selected=date;
    sync(date);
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
      if(selected===date){selected=time.dateTime||today;sync(selected)}
      console.error(error);
    }
  }
  back.onclick=()=>render(shift(selected,-1));
  next.onclick=()=>render(shift(selected,1));
  return render(today);
}
