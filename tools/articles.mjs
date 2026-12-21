import {readFileSync,writeFileSync} from 'node:fs'
import {render,sitemap} from '../js/articles.mjs'
const read = f=>readFileSync(f,'utf8')
const header=read('index.html').match(/<header class="mast">[\s\S]*?<\/header>/)[0].replace(/<div class="game-tools">[\s\S]*?<\/div>\s*/,'').replace('href="articles.html"','href="articles.html" aria-current="page"')
const files=render(JSON.parse(read('articles.json')),header)
files['sitemap.xml']=sitemap(read('sitemap.xml'),files)
for(const [file,html] of Object.entries(files)) writeFileSync(file,html)
