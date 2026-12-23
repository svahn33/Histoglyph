import {points,stats,total} from "./daily.js";
import {progress} from "./progress.js";

export function badges(logs,people,now){
  const {cards,level}=progress(logs);
  const entries=people.filter(p=>cards.has(p.id));
  const daily=[logs.easy,logs.medium,logs.hard];
  const rounds=Object.values(logs).flatMap(log=>Object.values(log)).filter(rows=>rows?.length===(rows?.[0]?.quiz?10:5));
  const weeks=Object.values(logs.weekly).filter(rows=>rows.length===(rows[0]?.quiz?10:5));
  const best=Math.max(...daily.map(log=>stats(log,now).best));
  const triple=Math.max(0,...Object.keys(logs.easy).map(day=>daily.filter(log=>log[day]?.length===5).length));
  const count=fn=>entries.filter(fn).length;
  return [
    ["First discovery","Collect your first portrait",entries.length,1],
    ["Unassisted","Identify people without hints",entries.filter(p=>cards.get(p.id)===3).length,10],
    ["A week in history","Complete consecutive days at one difficulty",best,7],
    ["Perfect day","Earn full points in a single challenge",Math.max(0,...rounds.map(total)),500],
    ["Triple crown","Finish all daily difficulties on the same date",triple,3],
    ["Royal expert","Collect monarchs",count(p=>p.occupations.some(o=>/^(monarch|king|queen)$/i.test(o))),5],
    ["Ancient wisdom","Collect people born before AD 500",count(p=>p.birth_year<500),5],
    ["Century club","Collect different portraits",entries.length,100],
    ["Theme explorer","Finish a weekly challenge",weeks.length,1],
    ["Weekly scholar","Get every answer right in a weekly challenge",Math.max(0,...weeks.map(rows=>rows.filter(r=>points(r)>0).length/rows.length*100)),100],
    ["Time traveller","Finish four weekly challenges",weeks.length,4],
    ["Legendary","Reach level 50",level,50]
  ].map(([name,description,value,target])=>({name,description,value:Math.min(value,target),target,earned:value>=target}));
}
