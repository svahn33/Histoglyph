const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const link = (url,label) => {
  if(new URL(url).protocol !== 'https:') throw Error('Använd https-länkar')
  return `<a href="${esc(url)}">${esc(label)}</a>`
}
const path = p => 'read-'+p.slug
const time = p => Math.max(1, Math.ceil(p.body.trim().split(/\s+/).length/210))+(p.lang==='sv'?' min läsning':' min read')
const photo = p => `<img class="cover ${p.slug}" src="${esc(p.image)}" alt="${esc(p.alt)}">`
const card = p => `<a class="story" href="${path(p)}.html" data-topic="${esc(p.topic)}">${photo(p)}
<div><small>${esc(p.topic)} · ${time(p)}</small><h2${p.lang==='sv'?' lang="sv"':''}>${esc(p.title)}</h2><p${p.lang==='sv'?' lang="sv"':''}>${esc(p.standfirst)}</p><b>${p.lang==='sv'?'Läs artikeln':'Read article'} →</b></div></a>`

function page(header,title,description,url,image,content){
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="assets/Histoglyph_image.png">
<title>${esc(title)} | Histoglyph</title>
<meta name="description" content="${esc(description)}">
<meta name="google-adsense-account" content="ca-pub-9513558430855383">
<link rel="canonical" href="https://histoglyph.com/${url}">
<meta property="og:title" content="${esc(title)}"><meta property="og:image" content="https://histoglyph.com/${esc(image)}">
<link rel="stylesheet" href="atlas.css"><link rel="stylesheet" href="home.css"><link rel="stylesheet" href="articles.css">
<script type="module" src="/js/visits.mjs"></script>
</head><body class="choosing press">${header}
<main>${content}</main><footer><a href="./#play">Play Histoglyph</a><a href="editorial.html">Editorial policy</a><a href="about.html">About</a><a href="privacy.html">Privacy</a></footer></body></html>\n`
}

export function render(posts,header){
  const files = {}
  for(const p of posts){
    if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug)||files[path(p)+'.html']) throw Error('Välj en unik adress med a–z, siffror och bindestreck.')
    if(!/^(assets\/[\w/-]+|cover-[\w-]+)\.(jpg|jpeg|png|webp)$/.test(p.image)) throw Error('Ogiltig bild')
    const body = p.body.trim().split(/\n\s*\n/).map(s=>s.startsWith('## ')?'<h2>'+esc(s.slice(3))+'</h2>':'<p>'+esc(s)+'</p>').join('\n')
    const sv=p.lang==="sv"
    const date = new Date(p.date+'T12:00Z').toLocaleDateString(sv?'sv-SE':'en-GB',{dateStyle:'long',timeZone:'UTC'})
    const next = posts.filter(x=>x!==p).sort((a,b)=>Number(b.topic===p.topic)-Number(a.topic===p.topic)).slice(0,2)
    files[path(p)+'.html']=page(header,p.title,p.standfirst,path(p),p.image,`
<article${sv?' lang="sv"':''}><div class="intro"><a href="articles.html">← ${sv?'Alla artiklar':'All articles'}</a> &nbsp; / &nbsp; ${esc(p.topic)}
<h1>${esc(p.title)}</h1><p>${esc(p.standfirst)}</p>
${sv?'Av':'By'} ${esc(p.author)} · ${date} · ${time(p)}</div>
<figure>${photo(p)}<figcaption>${link(p.imageSource,p.credit)}</figcaption></figure>
<div class="copy"><div id="fieldwork" data-story="${p.slug}"></div>${body}
<div id="reader-quiz"></div><script type="module" src="js/fieldwork.js"></script>
${p.slug==='napoleon-two-islands'?`<figure><img src="assets/articles/st-helena.jpg" alt="Historical chart of St Helena and its coastline"><figcaption>${link('https://commons.wikimedia.org/wiki/File:Thornton,_St_Helena.jpg','Chart of St Helena · John Thornton · Public domain')}</figcaption></figure>`:''}
<aside>${p.printSource?'<p>'+esc(p.printSource)+'</p>':'<h2>Sources &amp; further reading</h2>'}${p.sources.map(([label,url])=>link(url,label)).join('')}</aside></div></article>
<h2 class="more">${sv?'Läs vidare':'Keep reading'}</h2><div class="stories related">${next.map(card).join('')}</div>`)
  }
  files['articles.html']=page(header,'History articles','Explore history through the places people travelled, governed and called home.','articles',posts[0].image,`
<div class="press-heading"><h1>Articles</h1><div id="topics" role="group" aria-label="Filter by topic"><button aria-pressed="true">Latest articles</button>${[...new Set(posts.map(p=>p.topic))].map(t=>`<button aria-pressed="false">${esc(t)}</button>`).join('')}</div></div>
<div class="stories featured">${posts.map(card).join('\n')}</div>
<script>
document.querySelectorAll('#topics button').forEach(button=>button.onclick=()=>{
 const all=button===button.parentElement.firstElementChild
 for(const item of button.parentElement.children) item.setAttribute('aria-pressed',String(item===button))
 document.querySelector('.stories').classList.toggle('featured',all)
 for(const story of document.querySelectorAll('.story')) story.hidden=!all && story.dataset.topic!==button.textContent
})
</script>`)
  return files
}
export function sitemap(original,files){
  return original.replace(/.*<loc>https:\/\/histoglyph\.com\/(articles|read-[\w-]+)<\/loc>.*\n/g,'').replace('</urlset>',Object.keys(files).map(name=>'  <url><loc>https://histoglyph.com/'+name.slice(0,-5)+'</loc></url>').join('\n')+'\n</urlset>')
}
