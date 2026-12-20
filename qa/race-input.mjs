import {readFileSync} from 'node:fs'
import {race,step} from '../ningbo/run/engine.js'
const routes=JSON.parse(readFileSync(new URL('run-paths.json',import.meta.url)))
// Record a deterministic 60 Hz controller. The browser replays only changes
// of input, without access to the player position, internal clock or save.
export function play(n){
 const [leaps,boosts]=routes[n]
 const events=[],input=[]
 const g=race(n,(k,x,y)=>events.push({k,x,y,frame}))
 let j=0,d=0,frame=0,last=0
 for(;frame<3600&&!g.won;frame++){
  const {p,boss}=g
  let jump=p.x>=leaps[j],dash=p.x>=boosts[d],dir=1
  if(jump)j++
  if(dash)d++
  if(boss){
   dir=boss.x>p.x?1:-1
   if(boss.guard>0||p.cd>.02)dir=-dir
   dash=p.cd<=0&&boss.guard<=0&&Math.abs(boss.x-p.x)<86
   if(g.shots.length&&!dash&&p.ground)jump=true
  }
  if(last!==dir||jump||dash)input.push({frame,dir,jump,dash})
  last=dir
  g.tick(step,{dir,jump,dash,held:true})
  g.tick(step,{dir,held:true})
 }
 return {g,input,frame,events}
}
