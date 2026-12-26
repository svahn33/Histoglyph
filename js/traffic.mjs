export const sections = ['play','reverse','weekly','events','free','profile','help','explore','nearby','year','connections','categories','training','almanac'];
export const pages = ['about','how-it-works','editorial','privacy','field-guide','articles','read-collins-lunar-rendezvous','read-franklin-ice','read-fraterns-pojkar','read-hampton-court-kitchens','read-keeping-time-at-sea','read-napoleon-two-islands','read-st-helena-then-now','read-titanic-last-port',...sections];
export function current(path,hash) {
  const name=path.replace(/^\//,'').replace(/\.html$/,'').replace(/\/$/,'');
  if(name && name!=='index') return pages.includes(name)?name:null;
  return sections.includes(hash.slice(1))?hash.slice(1):'play';
}
export const modes=['classic','reverse','weekly','events','categories','training','archive','journey'];
export function sendTraffic(data){
  if(typeof location==='undefined'||location.hostname!=='histoglyph.com'||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
  fetch('/api/traffic',{method:'POST',credentials:'omit',referrerPolicy:'origin',keepalive:true,
    headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}).catch(()=>{});
}
export function gameProgress(mode,count,total,send=sendTraffic){
  if(count===1)send({mode,event:'start'});
  if(count===total)send({mode,event:'finish'});
}
