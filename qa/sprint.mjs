// Play through the published single file with multitouch input. Only the
// browser animation clock is controlled, so record/replay has repeatable timing.
import {createRequire} from 'node:module'
import {mkdirSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {play} from './race-input.mjs'
const require=createRequire(import.meta.url),{chromium}=require('playwright')
const portable=process.env.USE_SPARTICUZ?require('@sparticuz/chromium'):null
const out=process.env.RECORDS||'qa-output/run'
mkdirSync(out,{recursive:true})
const url=process.env.GAME_URL||new URL('../HangzhongRun.html',import.meta.url).href
const browser=await chromium.launch(portable?{executablePath:await portable.executablePath(),args:portable.args}:{})
const landscape={width:844,height:390},portrait={width:390,height:844}
const p=await browser.newPage({viewport:landscape,hasTouch:true,isMobile:true})
const errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
const shot=name=>p.screenshot({path:join(out,name+'.png')})
async function center(s,id=1){
 const rect=await p.locator(s).boundingBox()
 assert.ok(rect,s)
 return {x:rect.x+rect.width/2,y:rect.y+rect.height/2,id}
}
async function tap(s){
 const {x,y}=await center(s)
 await p.touchscreen.tap(x,y)
}
const cdp=await p.context().newCDPSession(p)
const touches=(type,touchPoints=[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
const advance=frames=>p.evaluate(n=>window.advance(n),frames)
await p.addInitScript(()=>{
 const pending=[]
 let t=0
 performance.now=()=>t
 window.requestAnimationFrame=cb=>pending.push(cb)
 window.advance=n=>{
  while(n>0){
   const d=Math.min(n,4)
   t+=d*1000/60
   for(const fn of pending.splice(0))fn(t)
   n-=d
  }
 }
})
try{
 await p.goto(url)
 await advance(6)
 await shot('start')
 await tap('[data-act=levels]');await shot('locked')
 assert.equal(await p.locator('#levels button:disabled').count(),5)
 await tap('[data-act=home]')
 await tap('[data-act=switch]');await tap('#sound')
 await tap('#start');await advance(12);await shot('gate')
 await tap('#pause');await shot('pause')
 await tap('[data-act=again]')
 for(let n=0;n<6;n++){
  if(n>0)await tap('[data-act=next]')
  const {g,input,frame}=play(n)
  const buttons=await Promise.all(['left','right','jump','dash'].map((name,i)=>center('[data-key='+name+']',i+1)))
  let current=0,snapped=false
  const press=async(keys)=>{
   for(let i=1;i<=keys.length;i++)await touches('touchStart',keys.slice(0,i))
  }
  for(const {frame:at,dir,jump,dash} of input){
   if(at>current){
    await advance(at-current)
    await touches('touchEnd')
   }
   current=at
   if(at>(n===5?764:270)&&!snapped){await shot('level-'+(n+1));snapped=true}
   // Release and re-press jump for the next hop without adding a frame.
   // A held jump finger stays down until the next change of input.
   const keys=[buttons[dir===1?1:0]]
   if(jump)keys.push(buttons[2])
   if(dash)keys.push(buttons[3])
   await press(keys)
  }
  await advance(frame-current+55);await touches('touchEnd')
  const state=await p.evaluate(()=>JSON.parse(localStorage.getItem('hz.run.v1')))
  await shot('finish-'+(n+1))
  console.log('Stage',n+1,state.open,state.stars[n],state.times[n],state.points[n])
  assert.equal(state.open,n+1)
  assert.equal(state.stars[n],7)
  assert.equal(state.points[n],g.points)
 }
 const download=p.waitForEvent('download',{timeout:6000})
 await tap('[data-act=ticket]')
 await (await download).saveAs(join(out,'ticket.png'))
 await p.setViewportSize(portrait);await p.reload();await advance(10)
 await shot('portrait')
 await tap('[data-act=levels]');await shot('completed')
 assert.equal(await p.locator('#levels button:disabled').count(),0)
 await tap('[data-act=play3]');await advance(40)
 await shot('portrait-play')
 await touches('touchStart',[await center('[data-key=right]')]);await advance(18)
 await touches('touchCancel')
 await advance(6)
 await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
 assert.ok(await p.locator('#panel').isVisible())
 await tap('[data-act=run]')
 await tap('[data-act=close]');await advance(87)
 assert.ok(Number(await p.locator('#notes').innerText())>0,'auto-run should reach notes')
 assert.equal(await p.locator('#panel').isVisible(),false)
 assert.deepEqual(errors,[])
 console.log('All 6 touch stages, 18 stars, pause, restart, resize, blur, save and reload passed')
}catch(e){await shot('error');throw e}
finally{await browser.close()}
