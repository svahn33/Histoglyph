import {points} from "./daily.js";
export const medals=["Locked","Bronze","Silver","Gold"];
const ranks=[[1,"Curious Traveller"],[5,"History Enthusiast"],[10,"Apprentice Historian"],[20,"Chronicler"],[30,"Scholar"],[40,"Historian"],[50,"Professor of History"],[75,"Grand Historian"],[100,"Keeper of Time"]];
export function reward(row,mode){
  const score=points(row);
  return {xp:Math.round(score*({easy:1,weekly:1.5,medium:1.5,hard:2}[mode]??1)),grade:score===100?3:score>=70?2:score?1:0};
}
export function progress(logs){
  const cards=new Map();
  let xp=0;
  for(const [mode,log] of Object.entries(logs)){
    for(const rows of Object.values(log)){
      if(!Array.isArray(rows))continue;
      for(const row of rows){
        if(row?.bonus===100)xp+=100;
        if(!row?.correct)continue;
        const earned=reward(row,mode);
        xp+=earned.xp;
        if(row.id)cards.set(row.id,Math.max(cards.get(row.id)||0,earned.grade));
      }
    }
  }
  const level=1+Math.floor(xp/1000);
  return {cards,xp,level,title:ranks.filter(([n])=>level>=n).at(-1)[1],next:ranks.find(([n])=>level<n)};
}
