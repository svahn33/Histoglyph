import {current,sendTraffic} from './traffic.mjs';
if(location.hostname==='histoglyph.com' && !navigator.globalPrivacyControl && navigator.doNotTrack!=='1'){
  let last;
  function count(){
    if(document.visibilityState!=='visible')return;
    const page=current(location.pathname,location.hash);
    if(!page || page===last)return;
    const entry=!last && !document.referrer.startsWith(location.origin+'/') &&
      (performance.getEntriesByType('navigation')[0]?.type??'navigate')==='navigate';
    last=page;
    sendTraffic({page,entry});
  }
  addEventListener('hashchange',count);
  document.addEventListener('visibilitychange',count);
  count();
}
