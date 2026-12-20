// Drive the chapter through Chromium touch events, including camera swipes.
// The debug interface reads positions and advances the fixed-step clock.
import {readFileSync,statSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const route=JSON.parse(readFileSync(new URL('route.json',import.meta.url)))
export async function mobileChapter(p,out){
 const cdp=await p.context().newCDPSession(p)
 const event=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
 const down=(...a)=>event('touchStart',...a)
 const move=(...a)=>event('touchMove',...a)
 const up=()=>event('touchEnd')
 const cancel=()=>event('touchCancel')
 const tap=id=>p.locator(id).tap({timeout:9000})
 const center=async(selector,id=1)=>{
  const r=await p.locator(selector).boundingBox()
  assert.ok(r,selector)
  return {x:r.x+r.width/2,y:r.y+r.height/2,id}
 }
 const read=()=>p.evaluate(()=>wing.read())
 const shot=async name=>{
  const {stage,h,here,panel}=await read()
  console.log(name,stage,h.x.toFixed(2),h.y.toFixed(2),h.z.toFixed(2),here,panel)
  await p.screenshot({path:join(out,'phone-'+name+'.jpg'),quality:93,animations:'disabled'})
 }
 const step=(seconds=.1,draw=true)=>p.evaluate(([seconds,draw])=>{
  let m
  for(let i=0;i<Math.round(seconds*60);i++)m=wing.simulate(1/60)
  if(draw)wing.draw(seconds,m)
 },[seconds,draw])
 const size=async(width,height)=>{
  await p.setViewportSize({width,height})
  await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>ok())))
  await step(.5)
 }
 const push=async(dx=0,dy=-1)=>{
  const pt=await center('#moveDisk')
  await down(pt)
  await move({...pt,x:pt.x+65*dx,y:pt.y+65*dy})
 }
 const steer=async(x,z)=>{
  const {width,height}=p.viewportSize()
  const sensitivity=.00256*Math.min(2.65,1024/Math.min(width,height))
  const {h,yaw,pitch}=await read()
  const angle=Math.atan2(x-h.x,h.z-z)-yaw
  const dx=Math.atan2(Math.sin(angle),Math.cos(angle))/sensitivity
  const dy=(pitch+.08)/sensitivity
  const swipes=Math.max(1,Math.ceil(Math.abs(dx)/(width*.68)))
  for(let i=0;i<swipes;i++){
   const pt={x:width/2-dx/swipes/2,y:height*.48,id:1}
   await down(pt)
   await move({...pt,x:pt.x+dx/swipes,y:pt.y+dy/swipes})
   await up()
  }
  assert.equal((await read()).flight,null,'a camera swipe must never throw the plane')
 }
 const walk=async name=>{
  for(const [x,z] of route[name]){
   await steer(x,z)
   await push()
   const result=await p.evaluate(([x,z])=>{
    const w=wing,h=w.h
    for(let k=0;k<360;k++){
     if(Math.hypot(x-h.x,z-h.z)<.274)return null
     w.simulate(1/60)
    }
    return [x,z,h.x,h.z,h.y]
   },[x,z])
   await up()
   assert.equal(result,null,JSON.stringify(result))
   await step(19/60,false)
  }
  await step(.15)
 }
 await step(.1);await shot('gate')
 assert.equal((await read()).stage,0)
 assert.equal(await p.locator('#chapter.touch').count(),1)
 await tap('[data-pad=duck]');await step(.1,false)
 assert.ok((await read()).h.crouch)
 await tap('[data-pad=duck]');await tap('[data-pad=jump]');await step(.1,false)
 assert.ok(!(await read()).h.grounded)
 await step(.7,false)
 const stick=await center('#moveDisk'),other={x:202,y:420,id:2}
 const fwd={...stick,y:stick.y-55}
 const before=await read()
 await down(stick);await move(fwd)
 await down(fwd,other)
 await move(fwd,{...other,x:270,y:392})
 await step(.4,false)
 const after=await read()
 assert.ok(after.velocity>8.3&&after.yaw>before.yaw+.2&&after.pitch>before.pitch,'simultaneous sprint and camera')
 await cancel();await step(.45,false)
 assert.ok((await read()).velocity<.01)
 await tap('[data-pad=face]')
 await walk('intro')
 await shot('pickup')
 await down(stick)
 await down(stick,await center('#use',2))
 await up()
 assert.equal((await read()).stage,1)
 await shot('letter')
 await tap('[data-do=resume]');await step()
 await walk('yard');await shot('yard')
 await tap('#use');await tap('[data-pad=aim]')
 await step(.35)
 await shot('aim')
 const plane=await center('[data-pad=throw]')
 await down(plane);await step(.53,false);await cancel()
 await step(.08,false)
 assert.equal((await read()).flight,null)
 await down(plane);await step(.4,false)
 await down(plane,await center('[data-do=pause]',2));await up()
 assert.equal((await read()).panel,'pause')
 await tap('[data-do=resume]');await step()
 assert.equal((await read()).flight,null)
 await tap('#use');await tap('[data-pad=aim]')
 await down(plane);await step(.55,false);await up()
 await step(.37);await shot('air')
 assert.equal((await read()).flight.status,'flying')
 await down(await center('[data-pad=follow]'));await step(.24);await up()
 await step(3.6)
 assert.equal((await read()).stage,2)
 await shot('caught')
 await tap('[data-pad=fold]');await step(.1)
 assert.equal(await p.locator('#speak').innerText(),'尖翼 · 更快，下沉也更快')
 await tap('[data-pad=throw]');await step(.1)
 await tap('[data-pad=recall]');await step(.1)
 assert.equal((await read()).flight,null)
 await size(844,390)
 await walk('stair');await shot('gallery')
 await walk('talk')
 await tap('#use')
 assert.equal((await read()).stage,3)
 await shot('sketch')
 const swipe={x:385,y:258,id:1}
 await down(swipe);await move({...swipe,y:200});await move({...swipe,y:96});await up()
 await p.waitForFunction(()=>document.querySelector('#mat section').scrollTop>0,null,{timeout:4000})
 await tap('[data-do=resume]');await step()
 await walk('back')
 await tap('#use');await step(.35)
 assert.equal((await read()).stage,4)
 await shot('camera')
 await tap('[data-pad=fire]');await step(.05)
 await push();await step(2.86,false);await up()
 await push(-1,0);await step(.26,false);await up()
 await step(.45);await shot('pair')
 assert.ok((await read()).ok)
 await step(4.55)
 assert.equal((await read()).stage,5)
 await shot('finish')
 const file=p.waitForEvent('download')
 await tap('[data-do=download]')
 const path=join(out,'phone-photo.jpg')
 await (await file).saveAs(path)
 assert.ok(statSync(path).size>5000)
 await tap('[data-do=photo]');await size(390,844)
 await tap('[data-pad=auto]');await step(1)
 assert.equal(await p.locator('#mat h2').innerText(),'九月 · 两人合影')
 await shot('portrait')
 await tap('[data-do=resume]');await step()
 await push();await size(812,375);await up()
 assert.ok((await read()).velocity<.01)
 await size(390,844)
 console.log('Mobile adventure, multitouch, throw cancellation, running, manual and auto photos, rotation OK')
}
