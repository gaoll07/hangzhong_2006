import assert from 'node:assert/strict'
import { test } from 'node:test'
import { walker, pace } from './walker.js'

test('jump, head clearance and landing',()=>{
 const p=walker([[0,0,3,3,1,0,2.3,3]])
 p.spawn(0,0)
 p.jump()
 p.update(.15,0,0,0,false,false)
 assert.ok(p.hero.y>.3&&p.hero.y<=.5)
 for(let i=0;i<60;i++)p.update(1/60,0,0,0,false,false)
 assert.equal(p.hero.y,.048)
 assert.ok(p.hero.grounded)
})

test('crouch can pass under the low ceiling, standing cannot',()=>{
 const p=walker([[0,-2,1,1,1,0,1.3,2]])
 p.spawn(0,0)
 for(let i=0;i<60;i++)p.update(1/60,0,1,0,false,false)
 assert.ok(p.hero.z>=-1)
 for(let i=0;i<40;i++)p.update(1/60,0,1,0,false,true)
 p.update(.1,0,0,0,false,false)
 assert.ok(p.hero.z<-2&&p.hero.crouch)
})

test('sprint cannot pass through a thin wall at a slow frame rate',()=>{
 const p=walker([[1,0,.12,3,1,0,0,4]])
 p.spawn(0,0)
 p.update(.24,1,0,0,true,false)
 assert.ok(p.hero.x>.7&&p.hero.x<.89)
})

test('stair tread contact while climbing and descending',()=>{
 const p=walker(Array.from({length:10},(_,i)=>[0,-(i+.5)*.32,1,.16,1,0,0,.18+i*.18]))
 for(const running of [false,true]){
  p.spawn(0,.2)
  // Travel one tread per update, at either speed. The top ends at z = -3.2.
  const dt=.32/(running?pace.run:pace.walk)
  for(let i=0;i<10;i++){
   p.update(dt,0,1,0,running,false)
   assert.ok(Math.abs(p.hero.y-(i+1)*.18)<.001)
  }
  for(let i=0;i<10;i++)p.update(dt,0,-1,0,running,false)
  assert.equal(p.hero.y,.048)
 }
})
