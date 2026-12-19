import {eraStart} from "./eras.js";
export const reverseKey=level=>"histoglyph.reverse.v2."+level;
export const dailyKeyFor=level=>"histoglyph.daily.v3."+level;
export function previousKey(mode){
  if(mode==="reverse")return "histoglyph.reverse.v1";
  if(mode.startsWith("reverse-"))return null;
  return "histoglyph.daily.v2."+mode;
}
export function readLog(key){
  try{return key?JSON.parse(localStorage.getItem(key))||{}:{}}catch{return {}}
}
// Previous weeks stay in the calendar. Results from the changeover day
// are retained separately, so a new round never overwrites an earned card.
export function combinedLog(mode,key){
  const previous=readLog(previousKey(mode));
  const history=Object.fromEntries(Object.entries(previous).filter(([d])=>d<eraStart));
  return {...history,...readLog(key)};
}
export function rewardLog(mode,key){
  const previous=readLog(previousKey(mode));
  const log=combinedLog(mode,key);
  for(const [date,rows] of Object.entries(previous)){
    if(date>=eraStart)log["prior-"+date]=rows;
  }
  return log;
}
// Count a completed earlier edition once until the replacement is finished.
export function calendarLog(mode,current){
  const calendar={...current};
  for(const [date,rows] of Object.entries(readLog(previousKey(mode)))){
    if(rows?.length===5 && calendar[date]?.length!==5)calendar[date]=rows;
  }
  return calendar;
}
