import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {H,site,sampleWind,launch,stepPlane,predictThrow,catchBoxes,surfaces,sweep,freshStory,advance,stages} from './flight.js'
import {walker} from './walker.js'

// A compact analytic scene keeps npm's unit suite independent of a browser.
// Supply the runtime export as well for building-specific integration tests.
const actual=process.env.WING_WALLS
const walls=actual?JSON.parse(fs.readFileSync(actual)):null
const boxes=walls?surfaces(walls):[[-6,-20.7,14,.12,1,0,7.48,8.43]]
const env={boxes,targets:catchBoxes()}
const yard={...site.launch,pitch:.45,time:13,charge:.55}
const upper={...site.short,pitch:.11,charge:.55}
test('Both routes hit at 30, 60 and 120 Hz, on the exact predicted tick',()=>{
 for(const input of [yard,upper]){
  const expected=predictThrow(input,env)
  assert.equal(expected.flight.status,'caught')
  assert.equal(predictThrow(input,env,.45).points.length,28)
  for(const hz of [30,60,120]){
   let pool=0
   const f=launch(input,boxes)
   for(let j=0;j<hz*12&&f.status==='flying';j++){
    pool+=1/hz
    while(pool>=H){stepPlane(f,env);pool-=H}
   }
   assert.deepEqual(f,expected.flight)
  }
 }
})
test('Courtyard tolerates all nine combinations of lateral and angular error',()=>{
 for(const x of [-6.5,-6,-5.5])for(const angle of [-5,0,5]){
  const input={...yard,x,yaw:Math.PI+angle*Math.PI/180}
  assert.equal(predictThrow(input,env).flight.status,'caught')
 }
})
test('Solid hits win over the catch area, including swept thin and rotated walls',()=>{
 const wall=[-6,-22,4,.006,1,0,0,15]
 const hit=predictThrow(yard,{...env,boxes:[...boxes,wall]}).flight
 assert.notEqual(hit.status,'caught');assert.ok(hit.glanced)
 assert.equal(launch(yard,[[-6,-33.67,.5,.04,1,0,0,3]]).status,'blocked')
 const c=Math.SQRT1_2
 assert.ok(sweep([0,1,-1],[0,1,1],[[0,0,2,.005,c,c,0,2]],.07))
 assert.equal(sweep([0,3,-1],[0,3,1],[[0,0,2,.005,c,c,0,2]],.07),null)
 const f=launch({...yard,x:0,z:0,yaw:0,pitch:0},[])
 const barrier=[0,-.62,2,.02,1,0,0,9]
 stepPlane(f,{boxes:[barrier],targets:[barrier]})
 assert.equal(f.glanced,true)
})
test('A second collision lands, altitude and time return the plane',()=>{
 const f=launch({...yard,x:0,z:0,yaw:0,pitch:0},[])
 const slot={boxes:[-.69,-.19].map(z=>[0,z,2,.02,1,0,0,9])}
 for(let i=0;i<60;i++)stepPlane(f,slot)
 assert.ok(f.glanced);assert.equal(f.status,'landed')
 for(const pos of [{y:69},{x:97},{z:174},{y:34}]){
  const result=predictThrow({...yard,...pos},{boxes:[]})
  assert.equal(result.flight.status,'returned')
 }
})
test('Sash changes the crosswind and sharp folds glide differently',()=>{
 assert.equal(Math.abs(sampleWind([-5,9,-20],1,false)[2]),0)
 assert.equal(sampleWind([-5,9,-20],1,true)[2],-2.5)
 const wide=predictThrow(upper,{boxes:[]},.5).flight
 const sharp=predictThrow({...upper,sharp:true},{boxes:[]},.5).flight
 assert.ok(sharp.p[0]<wide.p[0])
 assert.notDeepEqual(predictThrow(upper,{boxes:[],open:true},.5).flight.p,wide.p)
})
test('30 throws and repeated event delivery issue only one unlock',()=>{
 const s=freshStory()
 assert.equal(advance(s,'photo'),false)
 advance(s,'paper')
 for(let i=0;i<30;i++){
  assert.equal(predictThrow({...yard,time:i},env).flight.status,'caught')
  assert.equal(advance(s,'caught'),i===0)
 }
 for(const id of stages.slice(2))advance(s,id)
 assert.deepEqual(s.folds,['wide','sharp']);assert.equal(s.ending,true)
 assert.deepEqual(JSON.parse(JSON.stringify(s)).events,stages)
})
test('Two uninterrupted gate–gallery–gate circuits through campus collision', {skip:!walls},()=>{
 const route=JSON.parse(fs.readFileSync(new URL('../qa/route.json',import.meta.url)))
 const w=walker(walls,{speed:2.3,run:5.2}),h=w.hero
 w.spawn(site.gate.x,site.gate.z)
 for(let i=0;i<2;i++)for(const [name,path] of Object.entries(route)){
  for(const [x,z] of path){
   for(let j=0;j<900&&Math.hypot(x-h.x,z-h.z)>.065;j++)w.update(H,0,1,Math.atan2(x-h.x,h.z-z),true,false)
   assert.ok(Math.hypot(x-h.x,z-h.z)<.066,name+' '+x+' '+z)
  }
  assert.ok(Math.abs(h.y-(['talk','stair'].includes(name)?7.48:.048))<.01)
 }
})
