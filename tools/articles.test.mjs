import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {render,sitemap} from '../js/articles.mjs'
const read=f=>readFileSync(f,'utf8')
const posts=JSON.parse(read('articles.json'))
test('article pages, covers and sitemap are in sync',()=>{
  const header=read('articles.html').match(/<header class="mast">[\s\S]*?<\/header>/)[0]
  const files=render(posts,header)
  for(const p of posts) assert.ok(existsSync(p.image))
  for(const [name,html] of Object.entries(files)) assert.equal(read(name),html)
  assert.equal(sitemap(read('sitemap.xml'),files),read('sitemap.xml'))
})
test('reject duplicate addresses and unsafe links, escape article markup',()=>{
  const p=posts[0]
  assert.throws(()=>render([p,p],''))
  assert.throws(()=>render([{...p,imageSource:'javascript:alert(1)'}],''))
  assert.ok(render([{...p,body:'<script>'}],'')['read-'+p.slug+'.html'].includes('&lt;script&gt;'))
})
