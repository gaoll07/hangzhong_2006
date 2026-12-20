// Exercise the same one-file game that Pages serves. Only the clock is stepped.
// All interactions go through the real touchscreen and keyboard event listeners.
import {createRequire} from 'node:module'
import {mkdirSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const require=createRequire(import.meta.url),{chromium}=require('playwright')
const portable=process.env.USE_SPARTICUZ?require('@sparticuz/chromium'):null
const out=process.env.RECORDS||'qa-output/canteen'
mkdirSync(out,{recursive:true})
const url=new URL(process.env.GAME_URL||new URL('../Canteen.html',import.meta.url))
url.searchParams.set('qa','1')
const browser=await chromium.launch(portable?{
 executablePath:await portable.executablePath(),args:[...portable.args,'--disable-accelerated-2d-canvas']
}:{})
try{
 const landscape={width:844,height:390},portrait={width:390,height:844}
 const p=await browser.newPage({viewport:portrait,hasTouch:true,isMobile:true,deviceScaleFactor:2})
 p.setDefaultTimeout(10000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const shot=name=>p.screenshot({path:join(out,name+'.png')})
 const tap=key=>p.locator('[data-key="'+key+'"]').tap()
 const step=t=>p.evaluate(dt=>window.canteenQA.advance(dt),t)
 const state=()=>p.evaluate(()=>{
  const {screen,g,save}=window.canteenQA.ui
  if(!g)return {screen,save}
  return {screen,save,level:g.level,team:g.team,served:g.served,time:g.time,score:g.score,
   stars:save.stars[g.level],missed:g.missed,rush:g.rush?.count||0,saves:g.saves,
   trays:g.players.map(p=>p.bag),orders:g.orders.map(o=>({i:o.i,recipe:o.recipe,left:o.remaining,leave:o.leave}))}
 })
 const open=async()=>{
  await p.goto(url.href,{waitUntil:'domcontentloaded'})
  await p.evaluate(()=>window.canteenQA.freeze(true))
  await step(0)
 }
 await open()
 await shot('home')
 await tap('help');await shot('instructions');await tap('closeHelp')
 await tap('sound');assert.ok((await state()).save.mute)
 await tap('start')
 await shot('first-order')
 await tap('pot1');await tap('pot0');await step(1.2)
 assert.deepEqual((await state()).trays,[[0]])
 await tap('pot1');await step(2)
 await shot('delivery')
 await tap('win0');await step(1.6)
 assert.equal((await state()).served,1)
 await p.setViewportSize(landscape)
 await tap('pause')
 const t=(await state()).time
 await step(7)
 assert.equal((await state()).time,t)
 await tap('help');await tap('closeHelp')
 assert.equal((await state()).screen,'pause')
 await tap('resume')
 // Each trip uses four touches, including the early second tap to wait for a wok.
 for(let j=0;j<16;j++){
  const s=await state()
  if(s.screen==='end')break
  if(s.rush){await shot('jumpers');await tap('clang')}
  const next=s.orders.filter(o=>!o.leave).sort((a,b)=>a.left-b.left)[0]
  const food=next.recipe===3?'pot1':'pot2'
  await tap(food);await tap('pot0');await tap(food);await tap('win'+next.i)
  await step(5.4)
 }
 const result=await state()
 assert.equal(result.screen,'end')
 assert.equal(result.stars,3)
 assert.ok(result.saves>=3)
 assert.equal(result.missed,0)
 await shot('report')
 await tap('next')
 assert.equal((await state()).level,1)
 await step(26.1)
 assert.equal((await state()).rush,2)
 await tap('aunt');await tap('clang')
 assert.equal((await state()).rush,0)
 await step(.3);await shot('clang')
 await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
 assert.equal((await state()).screen,'pause')
 await open()
 assert.ok((await state()).save.mute)
 assert.equal((await state()).save.high[0],result.score)
 await tap('sound')
 await p.setViewportSize({width:1280,height:720})
 await shot('desktop')
 await tap('team');await shot('select-team');await tap('level0')
 const kb=p.keyboard
 await kb.down('ArrowDown');await kb.down('ArrowLeft');await step(.45)
 await kb.up('ArrowLeft');await kb.up('ArrowDown')
 await kb.press('Enter');await kb.press('Digit2');await step(.7)
 assert.deepEqual((await state()).trays,[[],[0]])
 await kb.press('Digit2');await step(3)
 assert.deepEqual((await state()).trays,[[1],[0]])
 await shot('team')
 await kb.press('Backspace');await kb.press('KeyQ');await step(.2)
 assert.deepEqual((await state()).trays,[[],[]])
 await p.setViewportSize(portrait)
 await tap('tray1');await tap('pot1');await tap('tray0');await tap('pot0')
 await step(1.3)
 assert.deepEqual((await state()).trays,[[0],[1]])
 await shot('touch-switch')
 await p.setViewportSize({width:1280,height:720})
 await kb.press('Escape');await tap('home')
 await tap('select');await tap('level2')
 await tap('pot1');await tap('pot2');await tap('pot0');await step(1.7)
 await shot('kitchen')
 await tap('pause');await tap('home')
 await p.setViewportSize({width:568,height:320})
 await tap('select');await tap('level3')
 await shot('endless')
 await step(80)
 assert.equal((await state()).screen,'end')
 assert.equal((await state()).missed,5)
 assert.deepEqual(errors,[])
 console.log(JSON.stringify({origin:url.origin,served:result.served,score:result.score,saves:result.saves,
   stars:result.stars,missed:result.missed,team:true,endless:true,errors}))
}finally{await browser.close()}
