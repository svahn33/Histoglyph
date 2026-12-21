import {render,sitemap} from './articles.mjs'

// Uncompressed ZIP. All entry names are ASCII, all text contents UTF-8.
function archive(files){
  const parts=[],directory=[]
  let offset=0
  const bytes=s=>new TextEncoder().encode(s)
  const word=n=>[n&255,n>>>8&255]
  const long=n=>[...word(n),...word(n>>>16)]
  for(const [key,value] of Object.entries(files)){
    const name=bytes(key),data=typeof value==='string'?bytes(value):value
    let crc=-1
    for(const byte of data){
      crc^=byte
      for(let i=0;i<8;i++) crc=crc&1 ? (crc>>>1)^0xedb88320 : crc>>>1
    }
    const fields=[20,0,0,0,0,0,0,0,33,0,...long(~crc),...long(data.length),...long(data.length),...word(name.length),0,0]
    const entry=new Uint8Array([80,75,3,4,...fields,...name])
    parts.push(entry,data)
    directory.push(new Uint8Array([80,75,1,2,20,0,...fields,...Array(10).fill(0),...long(offset),...name]))
    offset+=entry.length+data.length
  }
  const count=word(directory.length)
  return new Blob([...parts,...directory,new Uint8Array([80,75,5,6,0,0,0,0,...count,...count,...long(directory.reduce((n,x)=>n+x.length,0)),...long(offset),0,0])],{type:'application/zip'})
}
const form=document.querySelector('form'),frame=document.querySelector('iframe'),status=form.querySelector('output')
const key='articleDraft'
form.elements.date.value=new Date().toLocaleDateString('sv-SE')
const draft=JSON.parse(localStorage.getItem(key)||'{}')
for(const field of form.elements) if(field.name && typeof draft[field.name]==='string' && field.type!=='file') field.value=draft[field.name]
function fields(){
  const data=Object.fromEntries(new FormData(form))
  delete data.picture
  return data
}
form.oninput=()=>{frame.hidden=true;localStorage.setItem(key,JSON.stringify(fields()))}
async function load(path){
  const response=await fetch(path,{cache:'no-store'})
  if(!response.ok) throw Error('Kunde inte läsa '+path)
  return response.text()
}
form.onsubmit=async event=>{
  event.preventDefault()
  status.textContent='Förbereder…'
  try{
    const [json,html,xml]=await Promise.all(['articles.json','articles.html','sitemap.xml'].map(load))
    const posts=JSON.parse(json),p=fields(),image=form.elements.picture.files[0]
    const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[image.type]
    if(!ext||image.size>8e6) throw Error('Välj en JPG, PNG eller WebP under 8 MB.')
    p.slug=p.title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
    p.image='cover-'+p.slug+'.'+ext
    p.sources=p.sources.trim().split(/\n+/).map(line=>{
      const [name,url]=line.split('|').map(v=>v.trim())
      if(!name||!url?.startsWith('https://')) throw Error('Ange varje källa som Namn | https://…')
      return [name,url]
    })
    posts.unshift(p)
    const files=render(posts,html.match(/<header class="mast">[\s\S]*?<\/header>/)[0])
    if(event.submitter?.value==='zip'){
      files['sitemap.xml']=sitemap(xml,files)
      files['articles.json']=JSON.stringify(posts,null,2)+'\n'
      files[p.image]=new Uint8Array(await image.arrayBuffer())
      const a=document.createElement('a')
      a.href=URL.createObjectURL(archive(files))
      a.download=p.slug+'.zip'
      a.click()
      setTimeout(()=>URL.revokeObjectURL(a.href),30000)
      status.textContent='Paketet är klart. Följ anvisningarna nedan för att publicera.'
    }else{
      const preview=await new Promise((resolve,reject)=>{
        const reader=new FileReader()
        reader.onload=()=>resolve(reader.result)
        reader.onerror=()=>reject(reader.error)
        reader.readAsDataURL(image)
      })
      frame.srcdoc=files['read-'+p.slug+'.html'].replace('src="'+p.image+'"','src="'+preview+'"')
      frame.hidden=false
      frame.scrollIntoView()
      status.textContent=''
    }
  }catch(error){status.textContent=error.message}
}
load('articles.json').then(json=>{
  for(const topic of new Set(JSON.parse(json).map(p=>p.topic))) document.querySelector('datalist').append(new Option(topic,topic))
}).catch(error=>status.textContent=error.message)
