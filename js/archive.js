import {calendarLog} from "./records.js";
import people from "../data/people.js";
import {stats,shift,shownTotal} from './daily.js';

export function setupArchive(log,practice,now,date,mode) {
  const dialog=document.querySelector('#archive');
  dialog.querySelector("h2").textContent=mode[0].toUpperCase()+mode.slice(1)+" · Daily record";
  dialog.querySelector("p:last-child").textContent=mode==="easy"?"Easy averages use the 5,000-point scale. Earlier rounds retain their original scores. Finish all five to extend your streak.":"100 points per person. Each clue costs 25 points. Wrong guesses are free.";
  const s=stats(calendarLog(mode,log),now);
  const metrics=document.querySelector('#metrics');
  metrics.replaceChildren();
  for(const [label,value] of Object.entries({'Days played':s.days,'Current streak':s.current,'Best streak':s.best,'Avg. points':s.average*(mode==='easy'?10:1),'Perfect days':s.perfect})){
    const item=document.createElement('div');
    const strong=document.createElement('strong');
    strong.textContent=value;
    item.append(strong,label);
    metrics.append(item);
  }
  const eras=document.querySelector("#eras");
  eras.replaceChildren();
  const byId=new Map(people.map(person=>[person.id,person.birth_year]));
  const groups=new Map([["Before 500",[]],["500–1499",[]],["1500–1799",[]],["1800–1899",[]],["1900 onwards",[]]]);
  for(const rows of Object.values(log)){
    if(rows.length!==5)continue;
    for(const row of rows){
      const year=byId.get(row.id);
      if(year===undefined)continue;
      groups.get(year<500?"Before 500":year<1500?"500–1499":year<1800?"1500–1799":year<1900?"1800–1899":"1900 onwards").push(row);
    }
  }
  for(const [label,rows] of groups){
    if(!rows.length)continue;
    const line=document.createElement("div");
    const count=rows.filter(r=>r.correct).length;
    const bar=document.createElement("meter");
    bar.max=rows.length;
    bar.value=count;
    bar.setAttribute("aria-label",label);
    line.append(label,bar,count+" / "+rows.length);
    eras.append(line);
  }
  eras.parentElement.hidden=!eras.childElementCount;
  const calendar=document.querySelector('#calendar');
  calendar.replaceChildren();
  for(let i=0;i<35;i++){
    const d=shift(now,-i);
    const a=document.createElement('a');
    a.href='?level='+mode+(i?'&date='+d:'');
    const rows=log[d]?.length===5?log[d]:practice[d]||log[d]||[];
    a.textContent=i?new Date(d).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short'}):'Today';
    const score=document.createElement('strong');
    score.textContent=rows.length===5?shownTotal(rows)+' pts':rows.length?'Resume':'Play';
    a.append(score);
    if(d===date)a.setAttribute('aria-current','date');
    if(rows.length===5)a.className='done';
    calendar.append(a);
  }
  for(const button of document.querySelectorAll('[data-archive]'))button.onclick=()=>dialog.showModal();
  document.querySelector('#close-archive').onclick=()=>dialog.close();
}
