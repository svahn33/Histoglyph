import people from '../data/people.js'
import facts from '../data/facts.js'
import {categories,categoryDeck} from './categories.js'
import {profile} from './gallery.js'
import {distance} from './discovery.js'
import {DetailedWorldMap,projectRobinson} from './offline-world-map.js'

const year=y=>y===0?'c. 1 BC':y<0?-y+' BC':String(y)
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const byName=name=>people.find(p=>p.name===name)
const ranked=[...people].sort((a,b)=>a.difficulty-b.difficulty)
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
function world(root){
  root.innerHTML=`<h2>The World in…</h2><p>Explore recorded lifetimes, births and deaths. Use negative years for BC. Early dates can be approximate.</p>
  <form><input aria-label="Year" type="number" min="-2800" max="2026" value="1492" required><button>Explore year</button><select aria-label="Life events"><option>Alive during the year</option><option>Born</option><option>Died</option></select></form>
  <input aria-label="Timeline" type="range" min="-2800" max="2026" value="1492"><p role="status"></p><div></div>`
  const form=root.querySelector('form'),[input,,filter]=form.elements,range=form.nextElementSibling
  function update(e){
    e?.preventDefault()
    if(!input.reportValidity())return
    const y=+input.value
    if(!y){range.nextElementSibling.textContent='There is no year zero. Choose −1 or 1.';root.lastChild.replaceChildren();return}
    range.value=y
    const hits=ranked.filter(p=>[p.birth_year<=y&&p.death_year>=y,p.birth_year===y,p.death_year===y][filter.selectedIndex])
    range.nextElementSibling.textContent=year(y)+' · '+hits.length+' people in the collection'
    const death=filter.selectedIndex===2
    root.lastChild.innerHTML='<div></div>'+plotted(hits.map(p=>[p,death?p.death_place:p.birth_place]),death?'Places of death':'Birthplaces · not necessarily where people lived in '+year(y))+'<div></div>'
    yearNotes(root.lastChild.firstChild,y)
    list(root.lastChild.lastChild,hits.map(p=>card(p)))
  }
  range.oninput=()=>{input.value=range.value;update()}
  form.onsubmit=filter.onchange=update
  update()
}
function together(root){
  root.innerHTML=`<h2>Who lived together?</h2><p>Compare the years of two lives. Sharing a year does not mean they met.</p>
  <form><input list="names" aria-label="First person" value="Napoleon"><input list="names" aria-label="Second person" value="Jane Austen"><datalist id="names"></datalist><button>Compare</button><button type="button">Surprise me</button></form><div aria-live="polite"></div>`
  const form=root.querySelector('form'),[a,b,,random]=form.elements
  for(const p of people)form.querySelector('datalist').append(new Option(p.name,p.name))
  form.onsubmit=e=>{
    e?.preventDefault()
    const pair=[a,b].map(i=>people.find(p=>p.name.toLowerCase()===i.value.trim().toLowerCase()))
    if(!pair.every(Boolean)||pair[0]===pair[1]){root.lastChild.textContent='Choose two different names from the suggestions.';return}
    const start=pair.map(p=>p.birth_year),end=pair.map(p=>p.death_year)
    const lo=Math.min(...start),hi=Math.max(...end),from=Math.max(...start),to=Math.min(...end)
    root.lastChild.innerHTML=`<h3>${from<=to?'Shared years · '+year(from)+' – '+year(to):'Their lifetimes did not overlap.'}</h3>`+
      pair.map(p=>`<p>${esc(p.name)} · ${years(p)}</p><div class="life-track"><i style="margin-left:${100*(p.birth_year-lo)/(hi-lo)}%;width:${100*(p.death_year-p.birth_year)/(hi-lo)}%"></i></div>`).join('')+'<div class="life-grid">'+pair.map(p=>card(p)).join('')+'</div>'
  }
  random.onclick=()=>{
    const pick=pool=>pool[Math.floor(Math.random()*pool.length)]
    const p=pick(ranked.slice(0,100))
    a.value=p.name;b.value=pick(ranked.filter(q=>q!==p&&q.birth_year<p.death_year&&q.death_year>p.birth_year).slice(0,60)).name
    form.onsubmit()
  }
  form.onsubmit()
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
  let deck,guess,score,results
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
    prompt.innerHTML='<small>Event '+(results.length+1)+' of 5 · '+score+' points</small><h2>'+when+' · '+title+'</h2>'
    guess=null;map.clearMarkers();map.zoomToRegion('world',false);map.options.onPick=select
    action.textContent='Check pin';action.disabled=true;status.textContent='Tap the map or use the arrow keys.'
    action.onclick=()=>{
      map.options.onPick=null
      const target={latitude,longitude,type:'birth',year:'Answer',label:answer}
      const km=Math.round(distance(guess,target)),points=Math.round(100*Math.exp(-km/1600))
      score+=points
      results.push('<li>'+title+' · '+answer+' · '+km+' km · '+points+'/100</li>')
      map.setGameLocations([guess,target]);map.fitToLocations([guess,target])
      status.textContent='Green pin · '+answer+' · '+km.toLocaleString('en')+' km away · +'+points+' points. '+info
      action.textContent=results.length===5?'See results':'Next event →'
      action.onclick=results.length===5?finish:round
    }
  }
  function finish(){
    frame.hidden=true;status.textContent='Round complete'
    prompt.innerHTML='<h2>'+score+' / 500 points</h2><ol>'+results.join('')+'</ol><a href="#play">← Back to Play</a>'
    action.textContent='Play again';action.onclick=start
  }
  function start(){
    frame.hidden=false;deck=[...events];results=[];score=0
    for(let i=deck.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]
    }
    round()
  }
  start()
}
export function openTool(key,target){
  const show={year:world,nearby,together,connections,profile:passport,events:eventGame}
  show[key](target)
}
