import assert from 'node:assert/strict'
import test from 'node:test'
import {pace,walker} from './walker.js'
import {gait} from './stride.js'

test('Walking, sprinting and crouching respect their speed limits in all directions',()=>{
 for(const hz of [30,60,120]){
  for(const [run,duck,target] of [[false,false,4.2],[true,false,8.4],[true,true,1.8]]){
   for(const side of [0,1]){
    const player=walker([])
    player.spawn(0,0)
    for(let i=0;i<hz;i++)player.update(1/hz,side,1,Math.PI/5,run,duck)
    assert.ok(Math.abs(Math.hypot(player.hero.x,player.hero.z)-target)<1e-6)
   }
  }
 }
 assert.equal(pace.frame,2.3)
})

test('Sprint has alternating foot contact, toe-off and a short aerial phase',()=>{
 const gaps=[]
 for(let j=0;j<120;j++){
  const phase=Math.PI*2*j/120
  const {feet,sink}=gait(phase,1,1,false,false)
  const opposite=gait(phase+Math.PI,1,1,false,false).feet[1]
  assert.ok(Math.abs(feet[0].knee-opposite.knee)<1e-6)
  gaps.push(.91+sink-Math.max(...feet.map(f=>f.reach)))
 }
 assert.ok(Math.min(...gaps)>=0)
 assert.ok(Math.max(...gaps)<.16)
 assert.ok(gaps.some(g=>g>.07))
 assert.ok(gaps.filter(g=>g<.01).length>=55)
})

test('Crouch bends legs without squashing the character',()=>{
 const pose=gait(0,0,0,true,false)
 assert.ok(pose.sink<-.48)
 assert.ok(pose.feet.every(f=>f.knee>2.3))
})
