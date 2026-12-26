import {gameProgress} from "./traffic.mjs";
import {personalBest,bestLabel,finishBest} from "./best.js"
import {subjects,indexLives,screen} from './world.js'
import {historyLevel} from './eras.js'
import people from '../data/people.js'
import facts from '../data/facts.js'
import {categories,categoryDeck} from './categories.js'
import {profile} from './gallery.js'
import {distance} from './discovery.js'
import {DetailedWorldMap,projectRobinson} from './offline-world-map.js'

const year=y=>y===0?'c. 1 BC':y<0?-y+' BC':String(y)
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const byName=name=>people.find(p=>p.name===name)
const years=p=>year(p.birth_year)+' – '+year(p.death_year)
const place=q=>[q.name,q.country].filter(Boolean).join(', ')
function card(p,detail=''){
  return `<details class="life"><summary>${p.portrait?`<img loading="lazy" src="assets/portraits/${esc(p.portrait)}" alt="" title="${esc(p.credit)}">`:''}<span><b>${esc(p.name)}</b><small>${years(p)} · ${esc(facts[p.id]?.[0]||p.occupations[0])}</small>${esc(detail)}</span></summary>
  <p>${esc(facts[p.id]?.[1])}</p><small>Born · ${esc(place(p.birth_place))}<br>Died · ${esc(place(p.death_place))}</small></details>`
}
function list(node,rows){
  node.innerHTML='<div class="life-grid"></div><button>Show more</button>'
  let n=0
  const more=node.lastChild
  more.onclick=()=>{
    node.firstChild.insertAdjacentHTML('beforeend',rows.slice(n,n+8).join(''))
    n+=8
    more.hidden=n>=rows.length
  }
  more.click()
}
const points=people.flatMap(p=>['birth','death'].map(type=>({p,type,...p[type+'_place']}))).filter(x=>Number.isFinite(x.latitude)&&Number.isFinite(x.longitude))
const cities=new Map(points.map(q=>[place(q),q]))
function nearby(root){
  root.innerHTML=`<h2>History Around You</h2><p>Find births and deaths near a town in the collection. Distances are approximate. Your location stays on this device.</p>
  <form><input type="search" aria-label="Town" list="towns" value="Stockholm" required><datalist id="towns"></datalist>
  <select aria-label="Radius">${[10,50,100,500].map(r=>`<option value="${r}" ${r===50?'selected':''}>${r} km</option>`).join('')}</select>
  <button>Search</button><button type="button">Use my location</button></form><p role="status"></p><div></div>`
  const form=root.querySelector('form'),[input,radius,,locate]=form.elements
  const status=form.nextElementSibling,out=root.lastChild
  let gps,request=0
  const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'')
  const names=[...cities.keys()].sort()
  for(const name of names)form.querySelector('datalist').append(new Option(name,name))
  function show(q){
    const hits=points.map(x=>({...x,km:distance(q,x)})).filter(x=>x.km<=+radius.value).sort((a,b)=>a.km-b.km)
    status.textContent=hits.length+' records within '+radius.value+' km of '+(q===gps?'your location':place(q))
    list(out,hits.map(x=>card(x.p,(x.type==='birth'?'Born':'Died')+' in '+x.name+' · '+Math.round(x.km)+' km')))
  }
  form.onsubmit=e=>{
    e?.preventDefault();request++
    const term=normalize(input.value.trim())
    const matches=names.filter(s=>normalize(s.split(',')[0])===term)
    const q=cities.get(input.value)||cities.get(names.find(s=>normalize(s)===term))||(matches.length===1&&cities.get(matches[0]))
    if(!q){status.textContent='Select a town and country from the suggestions.';out.replaceChildren();return}
    input.value=place(q);show(q)
  }
  input.oninput=()=>{request++;gps=null}
  radius.onchange=()=>gps?show(gps):form.onsubmit()
  locate.onclick=()=>{
    const token=++request
    status.textContent='Finding your location…'
    const fail=()=>{if(token===request)status.textContent='Location unavailable. Choose a town instead.'}
    if(!navigator.geolocation)return fail()
    navigator.geolocation.getCurrentPosition(({coords})=>{
      if(token!==request)return
      gps=coords;input.value='';input.placeholder='Your location';show(coords)
    },fail,{timeout:10000})
  }
  form.onsubmit()
}
function plotted(rows,caption){
  if(!rows.length)return ''
  const places=new Map()
  for(const [p,q] of rows){
    const key=place(q)
    if(!places.has(key))places.set(key,{q,names:[]})
    places.get(key).names.push(p.name)
  }
  return `<figure class="dot-map"><div>${Array.from(places,([label,{q,names}])=>{
    const {x,y}=projectRobinson(q.latitude,q.longitude)
    return `<i style="left:${x}%;top:${y}%" title="${esc(label+' · '+names.join(', '))}"></i>`
  }).join('')}</div><figcaption>${caption}</figcaption></figure>`
}
let calendar
function yearNotes(node,y){
  calendar??=Promise.all(Array.from({length:12},async(_,i)=>{
    const month=String(i+1).padStart(2,'0')
    const response=await fetch('data/history/'+month+'.json')
    if(!response.ok)throw Error('Missing calendar')
    const data=await response.json()
    return Object.entries(data).flatMap(([day,items])=>items.map(([date,text])=>({date,text,stamp:new Date(2000,i,+day).toLocaleDateString('en-GB',{month:'long',day:'numeric'})})))
  })).then(all=>all.flat())
  calendar.then(all=>{
    const matches=all.filter(event=>event.date===y)
    if(!matches.length)return
    node.innerHTML='<details class="year-notes"><summary>On the calendar · '+matches.length+' events</summary>'+matches.map(({stamp,text})=>`<p><b>${stamp}</b> · ${esc(text)} <a href="https://en.wikipedia.org/wiki/Wikipedia:Selected_anniversaries/${stamp.split(' ').reverse().join('_')}">Source</a></p>`).join('')+'<small>Adapted from Wikipedia contributors · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></small></details>'
  }).catch(()=>{calendar=null})
}
let lifeIndex
function world(root){
  lifeIndex??=indexLives(people,facts)
  const max=new Date().getFullYear()
  const labels=[...Object.keys(subjects),'Other']
  root.innerHTML=`<section class="world-screen">
  <header><div><h2>The World in…</h2><p>Who was alive in your chosen year? Use negative years for BC.</p></div>
  <div class="year-step"><button aria-label="Previous year">−</button><input aria-label="Year" type="number" min="-2800" max="${max}" value="1492" required><button aria-label="Next year">+</button></div></header>
  <input aria-label="Timeline" type="range" min="-2800" max="${max}" value="1492">
  <div class="quick-years">${[-44,1066,1492,1789,1914,1969].map(y=>`<button data-year="${y}">${year(y)}</button>`).join('')}</div>
  <button class="jump-to-lives">View results ↓</button>
  <form><div class="screen-fields">
  <label>Show<select name="event"><option value="alive">Alive in this year</option><option value="birth">Born this year</option><option value="death">Died this year</option></select></label>
  <label>Difficulty<select name="level"><option value="">All levels</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label>
  <label>Name<input name="person" type="search" placeholder="Search people"></label>
  <label>Birth or death place<input name="place" type="search" placeholder="Town or country"></label>
  </div>
  <fieldset><legend>Categories · match any selected</legend><div class="screen-tags">${labels.map(t=>`<button type="button" aria-pressed="false">${esc(t)} <span></span></button>`).join('')}</div></fieldset>
  <div class="screen-result"><strong role="status"></strong><select name="sort" aria-label="Sort people"><option value="familiar">Best known first</option><option value="name">Name A–Z</option><option value="oldest">Oldest first</option><option value="youngest">Youngest first</option></select><button type="reset">Clear filters</button></div>
  </form>
  <small>Dates can be approximate. Places refer to birth or death, not where people lived that year. Some records only list a town.</small>
  <div class="calendar-results"></div><div class="world-layout"><div class="screen-list"></div><div class="world-plot"></div></div></section>`
  const find=s=>root.querySelector(s)
  const input=find('[aria-label=Year]'),range=find('[type=range]'),form=find('form'),fields=form.elements
  const buttons=[...root.querySelectorAll('.screen-tags button')]
  const tags=new Set(),out=find('.screen-list'),plot=find('.world-plot'),status=find('[role=status]'),notes=find('.calendar-results')
  const jump=find('.jump-to-lives')
  jump.onclick=()=>find('.screen-result').scrollIntoView({block:'start'})
  const steps=root.querySelectorAll('.year-step button')
  function update(){
    const y=input.valueAsNumber
    const valid=input.validity.valid&&y!==0
    input.setAttribute('aria-invalid',String(!valid))
    jump.disabled=!valid
    if(!valid){
      jump.textContent='Choose a year'
      status.textContent='Choose a year from 2800 BC to '+max+', excluding zero.'
      notes.replaceChildren();out.replaceChildren();plot.replaceChildren()
      return
    }
    range.value=y
    steps[0].disabled=y===+input.min;steps[1].disabled=y===max
    for(const button of root.querySelectorAll('[data-year]'))button.setAttribute('aria-pressed',String(+button.dataset.year===y))
    const event=fields.namedItem('event').value
    const {hits,counts}=screen(lifeIndex,{year:y,event,level:fields.level.value,name:fields.person.value,place:fields.place.value,tags:[...tags],sort:fields.sort.value})
    buttons.forEach((b,i)=>{
      const tag=labels[i]
      b.setAttribute('aria-pressed',String(tags.has(tag)))
      b.lastChild.textContent=counts[tag]||0
      b.disabled=!counts[tag]&&!tags.has(tag)
    })
    const total=hits.length+(hits.length===1?' person':' people')
    status.textContent=year(y)+' · '+total
    jump.textContent='View '+total+' ↓'
    if(notes.firstChild?.dataset.year!==String(y)){
      const block=document.createElement('div')
      block.dataset.year=y
      notes.replaceChildren(block)
      yearNotes(block,y)
    }
    const death=event==='death'
    plot.innerHTML=plotted(hits.map(p=>[p,death?p.death_place:p.birth_place]),death?'Places of death':'Birthplaces')
    if(!hits.length){out.textContent='No matches. Try another year or clear the filters.';return}
    list(out,hits.map(p=>{
      const level=historyLevel(p)
      const age=y-p.birth_year
      const detail=event!=='alive'?'':age===0?' · Born this year':' · Age ≈ '+age
      return card(p,level[0].toUpperCase()+level.slice(1)+detail)
    }))
  }
  function change(y){input.value=y;update()}
  steps.forEach((b,i)=>b.onclick=()=>{
    const delta=i?1:-1
    change(Math.min(max,Math.max(+input.min,(+input.value+delta)||delta)))
  })
  for(const button of root.querySelectorAll('[data-year]'))button.onclick=()=>change(+button.dataset.year)
  buttons.forEach((b,i)=>b.onclick=()=>{
    const tag=labels[i]
    if(tags.has(tag))tags.delete(tag);else tags.add(tag)
    update()
  })
  input.oninput=update
  range.oninput=()=>change(+range.value||(+input.value<0?1:-1))
  form.oninput=update
  form.onsubmit=e=>{e.preventDefault();update()}
  form.onreset=()=>{tags.clear();queueMicrotask(update)}
  update()
}
const chains=[
 ['From Athens to Macedon','Socrates','taught','Plato','founded the Academy where this student studied','Aristotle','tutored','Alexander the Great'],
 ['The Tudor court','Henry VIII','married','Anne Boleyn','was the mother of','Elizabeth I of England','reigned during the early career of','William Shakespeare'],
 ['The age of Napoleon','Horatio Nelson','defeated the French fleet in Egypt during the campaign of','Napoleon','was defeated at Waterloo by allied armies including that led by','Arthur Wellesley, 1st Duke of Wellington'],
 ['A shared birthday','Charles Darwin','was born on the same day, 12 February 1809, as','Abraham Lincoln']
]
function connections(root){
  root.innerHTML='<h2>Historical Connections</h2><p>Follow a chain of people. Open any portrait to read about their life.</p><select aria-label="Choose a connection"></select><div class="chain"></div>'
  const menu=root.querySelector('select')
  chains.forEach(([title],i)=>menu.add(new Option(title,i)))
  menu.onchange=()=>root.lastChild.innerHTML=chains[menu.value].slice(1).map((text,i)=>i%2?'<p>↓ '+text+'</p>':card(byName(text))).join('')
  menu.onchange()
}
function passport(root){
  const {cards}=profile()
  const found=people.filter(p=>cards.has(p.id))
  const countries=new Set(found.flatMap(p=>[p.birth_place.country,p.death_place.country]).filter(Boolean))
  root.innerHTML='<p>Portraits: '+found.length+' · Countries and territories: '+countries.size+'. Unlock portraits in scored games.</p>'+plotted(found.flatMap(p=>[[p,p.birth_place],[p,p.death_place]]),'Birthplaces and places of death of your collected figures')+'<div class="life-grid"></div>'
  for(const [key,[title]] of Object.entries(categories)){
    const deck=categoryDeck(people,facts,key,1)
    if(!deck.length)continue
    const collected=deck.filter(p=>cards.has(p.id))
    root.lastChild.insertAdjacentHTML('beforeend',`<details class="stamp"><summary>${collected.length===deck.length?'★ ':''}${title} · ${collected.length}/${deck.length}<progress max="${deck.length}" value="${collected.length}"></progress></summary><p>${collected.map(p=>esc(p.name)).join(' · ')||'No portraits yet.'}</p><a href="?category=${key}">Practise this category →</a></details>`)
  }
}

const events=[
 ['1066','The Battle of Hastings',50.91,.49,'Battle, England','William’s victory opened the way to his coronation at Westminster.'],
 ['79','The eruption that buried Pompeii',40.82,14.43,'Vesuvius, Italy','Ash and other volcanic material buried towns around the Bay of Naples.'],
 ['1815','Napoleon’s final battlefield',50.68,4.41,'Waterloo, Belgium','The defeat ended Napoleon’s return to power after exile on Elba.'],
 ['1914','The assassination of Archduke Franz Ferdinand',43.858,18.43,'Sarajevo, Bosnia and Herzegovina','The assassination triggered the July Crisis that led to the First World War.'],
 ['1773','The Boston Tea Party',42.35,-71.05,'Boston, USA','Protesters threw tea into the harbour to challenge British policy.'],
 ['1945','The signing of the United Nations Charter',37.78,-122.42,'San Francisco, USA','Representatives of 50 countries signed the charter in June.'],
 ['1453','The fall of Constantinople',41.01,28.98,'Istanbul, Türkiye','Mehmed II’s conquest ended the Byzantine Empire.'],
 ['1912','Titanic strikes an iceberg',41.73,-49.95,'North Atlantic, approximate position','The collision happened late on 14 April. Titanic sank early the next morning.'],
 ['1922','The discovery of the steps to Tutankhamun’s tomb',25.74,32.6,'Valley of the Kings, Egypt','A staircase in the rock led Howard Carter’s team to a sealed doorway.'],
 ['1869','Opening of the Suez Canal · northern entrance',31.26,32.31,'Port Said, Egypt','The canal linked the Mediterranean and Red Sea, shortening routes between Europe and Asia.'],
 ['1969','Apollo 11 lifts off',28.61,-80.6,'Kennedy Space Center, Florida','A Saturn V carried Armstrong, Aldrin and Collins towards the Moon.'],
 ['1788','The First Fleet establishes a settlement at Sydney Cove',-33.86,151.21,'Sydney, Australia','The British established a penal colony on Gadigal land.']
]
function eventGame(root){
  root.innerHTML=`<p>Five events · 500 points. Pin the place, then check your answer. This round is separate from your daily streak.</p>
  <div class="event-prompt" aria-live="polite"></div><div class="offline-vector-map" tabindex="0" aria-label="Tap to place a pin or use the arrow keys"></div>
  <div class="event-bottom"><span role="status"></span><button disabled>Check pin</button></div><div class="event-results"></div>`
  const frame=root.querySelector('.offline-vector-map'),prompt=frame.previousElementSibling,action=root.querySelector('.event-bottom button'),status=action.previousElementSibling
  const map=new DetailedWorldMap(frame)
  let deck,guess,score,results,priorBest,record
  function select(pos){
    guess={...pos,type:'death',year:'You',label:'Your guess'}
    map.setGameLocations([guess])
    action.disabled=false
    status.textContent=pos.latitude.toFixed(1)+'°, '+pos.longitude.toFixed(1)+'°'
  }
  frame.onkeydown=e=>{
    if(!map.options.onPick||!e.key.startsWith('Arrow'))return
    e.preventDefault()
    const {latitude,longitude}=guess||{latitude:0,longitude:0},step=e.shiftKey?1:5
    select({latitude:Math.max(-90,Math.min(90,latitude+step*((e.key==='ArrowUp')-(e.key==='ArrowDown')))),longitude:(longitude+540+step*((e.key==='ArrowRight')-(e.key==='ArrowLeft')))%360-180})
  }
  function round(){
    const [when,title,latitude,longitude,answer,info]=deck[results.length]
    prompt.innerHTML='<small>Event '+(results.length+1)+' of 5 · '+score+' points · '+bestLabel('events',priorBest)+'</small><h2>'+when+' · '+title+'</h2>'
    guess=null;map.clearMarkers();map.zoomToRegion('world',false);map.container.dataset.pick="place";map.options.onPick=select
    action.textContent='Check pin';action.disabled=true;status.textContent='Tap the map or use the arrow keys.'
    action.onclick=()=>{
      delete map.container.dataset.pick;map.options.onPick=null
      const target={latitude,longitude,type:'birth',year:'Answer',label:answer}
      const km=Math.round(distance(guess,target)),points=Math.round(100*Math.exp(-km/1600))
      score+=points
      results.push('<li>'+title+' · '+answer+' · '+km+' km · '+points+'/100</li>')
      gameProgress('events',results.length,5)
      if(results.length===5)record=finishBest('events',score,priorBest)
      map.setGameLocations([guess,target]);map.fitToLocations([guess,target])
      status.textContent='Green pin · '+answer+' · '+km.toLocaleString('en')+' km away · +'+points+' points. '+info
      action.textContent=results.length===5?'See results':'Next event →'
      action.onclick=results.length===5?finish:round
    }
  }
  function finish(){
    frame.hidden=true;status.textContent=record
    prompt.innerHTML='<h2>'+score+' / 500 points</h2><ol>'+results.join('')+'</ol><a href="#play">← Back to Play</a>'
    action.textContent='Play again';action.onclick=start
  }
  function start(){
    priorBest=personalBest('events')
    frame.hidden=false;deck=[...events];results=[];score=0
    for(let i=deck.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]
    }
    round()
  }
  start()
}
export function openTool(key,target){
  const show={year:world,nearby,connections,profile:passport,events:eventGame}
  show[key](target)
}
