import {historyLevel,rankOf} from './eras.js'

// Use the profile role as well as catalogue occupations: a ruler can also
// be a military commander. Within the subject filter, any match qualifies.
export const subjects={
  'Royalty':/monarch|king|queen|emperor|empress|prince|princess|sultan|pharaoh|caliph|tsar|royalty|duke|khan|ruler/,
  'Politics':/politic|president|chancellor|statesman|stateswoman|minister|diplomat|dictator|governor|senator|revolutionary/,
  'Military':/military|soldier|admiral|general|naval|commander|army|warrior|field marshal/,
  'Art & design':/paint|sculpt|artist|architect|illustrator|photograph|designer|engraver/,
  'Writers':/writ|author|novelist|playwright|poet|diarist|journalist|essayist|historian|literature/,
  'Science':/scientist|biolog|geneticist|physicist|chemist|naturalist|astronom|mathematic|geolog|anthropolog|psycholog|physician|medicine|nurse|doctor|surgeon|astronaut|botanist/,
  'Exploration':/explor|cartograph|navigat|aviat|astronaut|expedition|mountaineer|geographer/,
  'Inventions':/invent|engineer|industrialist|computer|programmer|entrepreneur/,
  'Ideas & faith':/philosoph|theolog|religio|pope|bishop|monk|priest|cardinal|prophet|preacher|reformer|economist|rabbi|saint/,
  'Activism':/activist|abolitionist|suffrag|civil rights|humanitarian|campaigner/,
  'Music':/musician|compos|pianist|guitarist|conductor|singer|songwriter|rapper|vocalist|violinist/,
  'Film & stage':/actor|actress|film|director|comedian|dancer|theatre/,
  'Sport':/athlete|player|football|sport|tennis|boxer|driver|swimmer|cyclist|skier|gymnast|runner|wrestler/
}
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
export function indexLives(people,facts){
  return people.map(p=>{
    const role=facts[p.id]?.[0]||''
    const terms=[role,...p.occupations].map(x=>normalize(x))
    const tags=Object.entries(subjects).filter(([,re])=>terms.some(t=>re.test(t))).map(([label])=>label)
    if(!tags.length)tags.push('Other')
    const locations=[p.birth_place,p.death_place].map(q=>normalize(q.name+' '+q.country))
    return {p,tags,locations,name:normalize([p.name,...p.answers].join(' • ')),level:historyLevel(p)}
  }).sort((a,b)=>rankOf(a.p)-rankOf(b.p)||a.p.name.localeCompare(b.p.name,'en'))
}
export function screen(index,{year,event='alive',level='',name='',place='',tags=[],sort='familiar'}){
  const needle=normalize(name),location=normalize(place)
  const counts={}
  const hits=[]
  for(const row of index){
    const {p}=row
    if(event==='birth'?p.birth_year!==year:event==='death'?p.death_year!==year:p.birth_year>year||p.death_year<year)continue
    if(level&&row.level!==level||needle&&!row.name.includes(needle))continue
    if(location&&!row.locations.some(s=>s.includes(location)))continue
    for(const tag of row.tags)counts[tag]=(counts[tag]||0)+1
    if(!tags.length||row.tags.some(tag=>tags.includes(tag)))hits.push(p)
  }
  if(sort==='name')hits.sort((a,b)=>a.name.localeCompare(b.name,'en'))
  if(sort==='oldest')hits.sort((a,b)=>a.birth_year-b.birth_year)
  if(sort==='youngest')hits.sort((a,b)=>b.birth_year-a.birth_year)
  return {hits,counts}
}
