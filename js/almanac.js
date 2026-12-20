import {shift} from "./daily.js";

export function showHistory(today){
  const panel=document.querySelector("#almanac");
  const [back,pick,next]=panel.querySelectorAll(".day-picker button");
  const calendar=panel.querySelector("#calendar-picker");
  const reset=calendar.querySelector(".today");
  const [main,more]=panel.querySelectorAll(".events");
  const time=panel.querySelector("time");
  const details=panel.querySelector("details");
  const months=new Map();
  const monthInput=calendar.querySelector("select");
  const days=calendar.querySelector(".calendar-days");
  for(let m=1;m<=12;m++){
    const name=new Date(2000,m-1,1).toLocaleDateString("en-US",{month:"long"});
    monthInput.add(new Option(name,String(m).padStart(2,"0")));
  }
  let selected=today;
  function showDays(){
    const month=monthInput.value;
    const count=new Date(2000,Number(month),0).getDate();
    days.replaceChildren();
    for(let d=1;d<=count;d++){
      const button=document.createElement("button");
      button.type="button";
      button.textContent=d;
      const key=month+"-"+String(d).padStart(2,"0");
      button.setAttribute("aria-label",monthInput.selectedOptions[0].text+" "+d);
      button.setAttribute("aria-pressed",selected.slice(5)===key);
      if(today.slice(5)===key)button.setAttribute("aria-current","date");
      button.onclick=()=>{
        calendar.close();
        // Keep leap day available even in non-leap years.
        render((key==="02-29"?"2000":today.slice(0,4))+"-"+key);
      };
      days.append(button);
    }
  }
  pick.onclick=()=>{
    monthInput.value=selected.slice(5,7);
    showDays();
    calendar.showModal();
  };
  monthInput.onchange=showDays;
  calendar.querySelector(".close-date").onclick=()=>calendar.close();
  reset.onclick=()=>{calendar.close();render(today)};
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
      pick.setAttribute("aria-label","Choose month and day, "+label);
      const source=panel.querySelector("#day-source");
      source.href="https://en.wikipedia.org/wiki/Wikipedia:Selected_anniversaries/"+label.replace(" ","_");
      panel.hidden=false;
    }catch(error){
      if(selected===date){selected=time.dateTime||today}
      console.error(error);
    }
  }
  back.onclick=()=>render(shift(selected,-1));
  next.onclick=()=>render(shift(selected,1));
  return render(today);
}
