// npm install --prefix <external-directory> playwright
// Import playChapter(page) from any Playwright driver. The page must have
// loaded PaperFlight.html?debug, with empty storage. No position writes here.
import fs from 'node:fs'
import assert from 'node:assert/strict'
const route=JSON.parse(fs.readFileSync(new URL('route.json',import.meta.url)))
export async function playChapter(p,mode='wind',record=async()=>{}){
 const log=[]
 await p.waitForFunction(()=>window.wing)
 await p.evaluate(()=>wing.freeze())
 const action=k=>p.keyboard.press(k)
 const step=async(seconds,render=true)=>p.evaluate(([seconds,render])=>{
  let moving=0
  for(let i=0;i<Math.round(seconds*60);i++)moving=wing.simulate(1/60)
  if(render)wing.draw(seconds,moving)
 },[seconds,render])
 const mark=async(name)=>{
  const {h,stage,t,panel,here,ok,photo,flight}=await p.evaluate(()=>wing.read())
  const row=[name,stage,+t.toFixed(2),...[h.x,h.y,h.z].map(n=>+n.toFixed(2)),panel,here,ok,photo?.time,flight?.status]
  log.push(row);console.log(row.join(' '))
  await record(name)
  return stage
 }
 const walk=async(name)=>{
  const result=await p.evaluate(points=>{
   const w=wing,h=w.h
   for(const [x,z] of points){
    w.keys.add('KeyW');w.keys.add('ShiftLeft')
    for(let k=0;k<360;k++){
     if(Math.hypot(x-h.x,z-h.z)<.274)break
     if(k===359)return [x,z,h.x,h.z,h.y]
     w.rotate(Math.atan2(x-h.x,h.z-z),-.08)
     w.simulate(1/60)
    }
    w.keys.clear()
    for(let k=0;k<19;k++)w.simulate(1/60)
   }
   w.draw(.24,0);return null
  },route[name])
  assert.equal(result,null,JSON.stringify(result))
 }
 const toss=async()=>{
  await action('t');await action('i');await p.keyboard.down('j')
  await step(.55,false)
  await p.keyboard.up('j')
  await step(.37);await mark('air')
  await step(3.6);assert.equal(await mark('caught'),2)
  await action('i')
 }
 await step(.16)
 assert.equal(await mark('gate'),0)
 await walk('intro')
 if(mode!=='early'){
  await action('e');assert.equal(await mark('paper'),1);await action('e')
 }
 await walk('yard');await mark('yard')
 if(mode==='wind')await toss()
 if(mode==='hand'){
  for(let i=0;i<3;i++){
   await p.evaluate(()=>wing.rotate(0,-.82))
   await action('j');await step(.8,false);await action('r')
  }
 }
 await walk('stair');await mark('gallery')
 if(mode==='early'){
  await walk('talk');await action('e');await mark('early')
  await action('e');await walk('stairEnd')
 }
 if(['short','early'].includes(mode))await toss()
 await walk('talk')
 if(mode==='hand'){
  await action('e');await p.click('[data-do="hand"]')
  assert.equal(await mark('hand'),2)
 }
 await action('e')
 assert.equal(await mark('sketch'),3);await action('e')
 await walk('back')
 await action('e');await step(.35)
 assert.equal(await mark('camera'),4)
 await action('Space')
 if(mode==='short'){
  await step(8.1);assert.equal(await mark('empty'),4)
  await p.click('[data-do="auto"]');await step(1.1)
 }else{
  await p.keyboard.down('w')
  await step(2.86);await p.keyboard.up('w')
  await p.keyboard.down('a');await step(.26);await p.keyboard.up('a')
  await step(.45);await mark('pair')
  await step(4.55)
 }
 assert.equal(await mark('finish'),5)
 await p.waitForSelector('[data-do="download"]')
 return log
}
route.stairEnd=[route.stair.at(-1)]
