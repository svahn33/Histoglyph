import {projectRobinson} from './offline-world-map.js'
const field=document.querySelector('#fieldwork')
const story=field.dataset.story
const routes={
  'napoleon-two-islands':[
    ['1769','Ajaccio',41.92,8.74,'Napoleon was born on Corsica, a short crossing from the Italian mainland.'],
    ['1798','Alexandria',31.2,29.92,'French troops took Alexandria at the beginning of the Egyptian campaign.'],
    ['1804','Paris',48.85,2.35,'Napoleon crowned himself emperor at Notre-Dame.'],
    ['1812','Moscow',55.75,37.62,'The French army entered Moscow before its disastrous retreat.'],
    ['1814','Elba',42.81,10.32,'Napoleon ruled this small island off Tuscany during his first exile.'],
    ['1815','Golfe-Juan',43.57,7.07,'He landed on the French coast and marched towards Paris.'],
    ['1815','Waterloo',50.68,4.41,'His last battle ended in defeat on 18 June.'],
    ['1821','St Helena',-15.95,-5.68,'He died at Longwood House after more than five years on the island.']
  ],
  'titanic-last-port':[
    ['10 April','Southampton',50.9,-1.4,'Titanic left England on her maiden voyage.'],
    ['10 April','Cherbourg',49.64,-1.62,'Smaller vessels brought passengers out from the French port.'],
    ['11 April','Queenstown',51.81,-8.28,'Today called Cobh, this was Titanic’s last port of call.'],
    ['14 April','North Atlantic',41.73,-49.95,'The collision happened late at night. The pin shows the approximate area.']
  ],
  'franklin-ice':[
    ['1845','Greenhithe',51.45,.28,'The two expedition ships left England.'],
    ['1845','Disko Bay',69.2,-52.5,'The supply ship turned back from Greenland.'],
    ['1845–46','Beechey Island',74.72,-91.83,'The expedition spent the winter here.'],
    ['1846–48','King William Island',69.95,-98.6,'The ships were trapped off the northwest coast. The expedition record puts their abandonment in April 1848.']
  ]
}
if(Object.hasOwn(routes,story)){
  const route=routes[story]
  field.innerHTML=`<section class="trail"><div class="view-port"><div class="chart"><i></i></div></div>
  <div class="stops"><button aria-label="Previous stop">←</button><select aria-label="Journey stop"></select><button aria-label="Next stop">→</button></div><p aria-live="polite"></p></section>`
  const [prev,next]=field.querySelectorAll('button'),menu=field.querySelector('select'),chart=field.querySelector('.chart')
  route.forEach(([date,name],i)=>menu.add(new Option(date+' · '+name,i)))
  function go(i){
    const [date,name,lat,lon,text]=route[i],{x,y}=projectRobinson(lat,lon)
    menu.selectedIndex=i
    prev.disabled=i===0;next.disabled=i===route.length-1
    chart.style.transform='scale(4) translate('+(50-x)+'%,'+(50-y)+'%)'
    chart.firstChild.style.cssText='left:'+x+'%;top:'+y+'%'
    field.querySelector('p').textContent=(i+1)+' / '+route.length+' · '+text
  }
  prev.onclick=()=>go(menu.selectedIndex-1);next.onclick=()=>go(menu.selectedIndex+1)
  menu.onchange=()=>go(menu.selectedIndex)
  go(0)
}
if(story==='st-helena-then-now'){
  const img=document.querySelector('figure img')
  field.innerHTML='<div class="stops"><button>Then · Sea chart</button><button>Now · From orbit</button></div><p>Different scales and orientations. <a href="https://commons.wikimedia.org/wiki/File:Jamestown_sv._Helena-E-14910.JPG">Orbital image · NASA, public domain</a></p>'
  const caption=document.querySelector('figcaption')
  const original=img.src,alt=img.alt
  img.parentElement.prepend(field)
  const buttons=field.querySelectorAll('button')
  buttons.forEach((b,i)=>b.onclick=()=>{
    img.src=i?'assets/articles/island.jpg':original
    img.alt=i?'St Helena photographed from orbit':alt
    caption.hidden=!!i
    buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)))
  })
  buttons[0].click()
}
const quizzes={
  'napoleon-two-islands':['Which island did Napoleon govern?','Elba','St Helena','Napoleon kept a small force and governed Elba during his first exile.'],
  'titanic-last-port':['How did passengers reach Titanic at Queenstown?','By tender','By gangway from the quay','Titanic anchored offshore. Smaller boats carried the passengers out.'],
  'st-helena-then-now':['Can you infer coastal erosion from these outlines alone?','No','Yes','Compare scale, orientation and survey technique before drawing conclusions.'],
  'franklin-ice':['Which evidence would you look for next?','A dated logbook','An ice drift model','A logbook might identify a returning crew. A model could test whether drifting alone was possible. Your choice is a hypothesis, not a verdict.'],
  'keeping-time-at-sea':['How much longitude corresponds to one hour?','15 degrees','30 degrees','Earth turns 360 degrees in roughly 24 hours.'],
  'hampton-court-kitchens':['How many sittings were needed for a meal in the Great Hall?','Two','Four','One group ate while another waited for the tables to be cleared.'],
  'collins-lunar-rendezvous':['Which spacecraft did Collins pilot?','Columbia','Eagle','Columbia stayed in lunar orbit as Eagle descended.']
}
if(Object.hasOwn(quizzes,story)){
  const box=document.querySelector('#reader-quiz'),[question,a,b,explanation]=quizzes[story]
  const opinion=story==='franklin-ice'
  box.innerHTML='<h2>'+question+'</h2><div class="stops"></div><p role="status"></p>'
  for(const answer of Math.random()<.5?[a,b]:[b,a]){
    const button=document.createElement('button')
    button.textContent=answer
    button.onclick=()=>{
      for(const other of box.querySelectorAll('button'))other.setAttribute('aria-pressed',String(button===other))
      box.lastChild.textContent=(opinion?'':answer===a?'Correct! ':'Try again. ')+explanation
    }
    box.querySelector('div').append(button)
  }
}
