import {projectRobinson} from './offline-world-map.js'
import {matches} from './daily.js'
import {distance} from './discovery.js'
import {indexLives} from './world.js'
import people from '../data/people.js'
import facts from '../data/facts.js'
import places from '../data/landmarks.js'

export const steps=[1000,800,600,400,200,100]
export const potential=(step,misses)=>Math.max(100,steps[step]-50*misses)
const clean=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]/gu,'')
const tags=new Map(indexLives(people,facts).map(x=>[x.p,x.tags.filter(t=>t!=='Other')]))
const shared=(a,b)=>tags.get(a).find(t=>tags.get(b).includes(t))
export function identify(value){
  const key=clean(value)
  if(key.length<2||/^[ivxlcdm]+$/.test(key))return
  const exact=people.filter(p=>clean(p.name)===key)
  const hits=exact.length?exact:people.filter(p=>matches(p,value))
  if(hits.length===1)return hits[0]
}
export function compare(target,p){
  const gap=target.birth_year-p.birth_year
  const km=distance(target.birth_place,p.birth_place)
  const life=(target.death_year-target.birth_year)-(p.death_year-p.birth_year)
  const field=shared(target,p)
  return [gap===0?'Same birth year':'Born '+(Math.abs(gap)>100?'much ':'')+(gap>0?'later':'earlier'),
    field?'Both · '+field:'Different fields',
    km<20?'Same birth area':km<500?'Born within 500 km':km<2000?'Birthplaces 500–2,000 km apart':'Born over 2,000 km apart',
    Math.abs(life)<=5?'Similar lifespan':life>0?'Lived longer':'Lived less long']
}
export function choices(target,rounds,seed){
  const rank=p=>Math.abs(p.birth_year-target.birth_year)+Math.abs(p.death_year-target.death_year)/2+
    (shared(p,target)?0:65)+(facts[p.id][0]===facts[target.id][0]?0:25)+(p.difficulty>3?35:0)
  const pool=people.filter(p=>!rounds.includes(p)&&p!==target).map(p=>[p,rank(p)]).sort((a,b)=>a[1]-b[1])
  let hash=17
  for(const c of seed+target.id)hash=(Math.imul(hash,31)+c.charCodeAt(0))>>>0
  const options=pool.slice(0,3).map(([p])=>p)
  options.splice(hash%4,0,target)
  return options
}
export function easyControls({map,rounds,date,finish,save,portrait}){
  const el=id=>document.getElementById(id)
  const form=el('guess-form'),hint=el('hint-button'),last=el('reveal-button')
  const board=document.createElement('div')
  board.id='easy-board'
  board.innerHTML='<div class="stake"><span>Available points</span><strong aria-live="polite"></strong></div><div class="steps"></div><div class="trail-clues"></div><div class="comparisons" aria-live="polite"></div><div class="rescue"></div>'
  form.querySelector('.years').after(board)
  form.querySelector('.guess-help').textContent='New recognised misses cost 50 pts. Unrecognised names are free.'
  document.body.classList.add('easy-play')
  const text=(tag,str)=>{const n=document.createElement(tag);n.textContent=str;return n}
  const [stake,bar,clues,log,options]=board.children
  const note=text('p','')
  note.setAttribute('role','status')
  board.append(note)
  let person,step,wrong,place,locked
  function state(){return {easyVersion:1,step,wrong:wrong.map(p=>p.id),easyScore:potential(step,wrong.length)}}
  const gold=document.createElement('span')
  gold.className='offline-map-marker--landmark'
  function showPlace(){
    const [label,latitude,longitude]=place
    const here={latitude,longitude}
    const pos=projectRobinson(latitude,longitude)
    gold.title=label
    gold.setAttribute('aria-label','Historical location: '+label)
    gold.style.left=pos.x+'%'
    gold.style.top=pos.y+'%'
    map.markerLayer.append(gold)
    map.fitToLocations([person.birth_place,person.death_place,here],false)
  }
  function paint(){
    const score=potential(step,wrong.length)
    stake.lastChild.textContent=score.toLocaleString('en-US')+' pts'
    bar.replaceChildren(...steps.map((v,i)=>{
      const n=text('span',i===step?score:v)
      n.className=i===step?'current':i<step?'used':''
      return n
    }))
    const [role,bio]=facts[person.id]
    const initials=person.name.replace(/(\p{L})(\p{L}+)/gu,(_,first,rest)=>first+'·'.repeat(rest.length))
    const hints=[role,place?place[3]:'Places · '+person.birth_place.name+' → '+person.death_place.name,bio,person.portrait?'Portrait detail':initials]
    clues.replaceChildren(...hints.slice(0,Math.min(step,4)).map((s,i)=>{
      const line=text('p',s)
      if(i===1&&place){
        const button=text('button','● '+place[0]+' · View on map')
        button.type='button'
        button.onclick=()=>{showPlace();map.container.scrollIntoView({block:'center'})}
        line.append(button)
      }
      return line
    }))
    portrait(step>=4&&person.portrait?2:0)
    const next=['Occupation',place?'Map clue':'Place names','Personal clue',person.portrait?'Portrait detail':'Initials']
    hint.hidden=step>=4
    hint.disabled=step>=4
    if(step<4)hint.textContent=next[step]+' · −'+(score-potential(step+1,wrong.length))
    last.textContent=step===5?'Skip · 0 pts':'Last chance · 100 pts'
    last.title='Choose from four names. One attempt.'
    form.classList.toggle('choosing-name',step===5)
    el('guess-input').disabled=step===5
    options.replaceChildren()
    if(step===5){
      options.append(text('strong','One last chance · Choose one name'))
      for(const p of choices(person,rounds,date)){
        const button=text('button',p.name)
        button.type='button'
        button.onclick=()=>finish(p===person)
        options.append(button)
      }
    }
    log.replaceChildren(...[...wrong].reverse().map((p,i)=>{
      const item=document.createElement('details')
      item.open=i===0
      item.append(text('summary','Compared with '+p.name))
      for(const s of compare(person,p))item.append(text('span',s))
      return item
    }))
  }
  function advance(n){
    if(locked)return
    step=n;note.textContent=''
    save(state());paint()
    if(place&&step>=2&&!gold.isConnected)showPlace()
    if(step===5)options.querySelector('button').focus()
    else if(step===4)el('mystery-photo').scrollIntoView({block:'nearest'})
    else clues.scrollIntoView({block:'nearest'})
  }
  return {
    start(p,saved){
      person=p;place=places[p.id];locked=false
      step=saved.step||0
      wrong=(saved.wrong||[]).map(id=>people.find(q=>q.id===id)).filter(Boolean)
      note.textContent=''
      hint.onclick=()=>advance(step+1)
      last.onclick=()=>step===5?finish(false):advance(5)
      paint()
      if(step>=2&&place)showPlace()
    },
    guess(value){
      if(locked||step===5)return
      const p=identify(value)
      if(!p)note.textContent='Try a more specific name or check the spelling. No points lost.'
      else if(wrong.includes(p))note.textContent='Already compared. No points lost.'
      else{
        const before=state().easyScore
        wrong.push(p);save(state());paint()
        note.textContent='Different person · −'+(before-state().easyScore)+' pts'
      }
      el('guess-input').select()
    },
    finish(correct){
      locked=true;gold.remove()
      return {...state(),easyScore:correct?state().easyScore:0,hints:step,portraitStage:0,portraitCost:0}
    },
    redraw(){if(!locked&&step>=4)portrait(person.portrait?2:0)}
  }
}
