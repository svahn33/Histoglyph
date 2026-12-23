import {dailyKeyFor,reverseKey,readLog,rewardLog} from './records.js'
import {total} from './daily.js'

export function bestIn(log,count=5,scale=1){
  let best=null
  for(const rows of Object.values(log)){
    if(!Array.isArray(rows)||rows.length!==count)continue
    const score=total(rows)*scale
    if(Number.isFinite(score))best=Math.max(best??0,score)
  }
  return best
}
const storageKey=mode=>'histoglyph.best.v1.'+mode
export function personalBest(mode){
  if(mode==='weekly')return bestIn(readLog('histoglyph.quiz.v1'),10)
  if(mode==='events'||mode.startsWith('category.')){
    const {score}=readLog(storageKey(mode))
    return Number.isFinite(score)?score:null
  }
  const twin=mode.startsWith('reverse')
  return bestIn(rewardLog(mode,twin?reverseKey(mode.split('-')[1]||'easy'):dailyKeyFor(mode)),5,mode==='easy'?10:1)
}
export function bestLabel(mode,score=personalBest(mode)){
  return 'Personal best · '+(score==null?'—':score.toLocaleString('en-US'))
}
export function finishBest(mode,score,previous){
  const best=Math.max(score,previous??0,personalBest(mode)??0)
  if(mode==='events'||mode.startsWith('category.')){
    try{localStorage.setItem(storageKey(mode),JSON.stringify({score:best}))}catch{return 'Record could not be saved'}
  }
  return (best===score&&previous!=null&&score>previous?'New personal best! · ':'Personal best · ')+best.toLocaleString('en-US')
}
