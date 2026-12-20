import test from 'node:test'
import assert from 'node:assert/strict'
import {play} from '../qa/race-input.mjs'
import {race,step} from './run/engine.js'
import {tracks} from './run/tracks.js'
for(const [n,[name,,,target]] of tracks.entries()){
 test(name+' · three stars, no damage, beat target',()=>{
  const {g,events}=play(n)
  assert.ok(g.won)
  assert.equal(g.stars,7)
  assert.ok(g.checkpoint)
  assert.equal(g.hits,0)
  assert.ok(g.time<target)
  assert.equal(events.filter(a=>a.k==='win').length,1)
  if(n===5){
   assert.ok(g.defeated)
   assert.equal(events.filter(a=>a.k==='clang').length,3)
  }
 })
}
test('the third jump is refused, landing restores both jumps',()=>{
 const g=race(0)
 function tap(){
  g.tick(step,{jump:true,held:true})
  for(let i=0;i<40;i++)g.tick(step,{held:true})
 }
 tap();assert.ok(g.p.air)
 tap();assert.ok(!g.p.air)
 tap();assert.ok(g.p.vy>0)
 for(let i=0;i<95;i++)g.tick(step,{})
 assert.ok(g.p.air&&g.p.ground)
})
test('checkpoint recovery does not duplicate collectibles',()=>{
 const {input}=play(0)
 const g=race(0)
 for(let frame=0;!g.checkpoint&&frame<900;frame++){
  const control=input.find(c=>c.frame===frame)
  g.tick(step,{dir:1,held:true,...control})
  g.tick(step,{dir:1,held:true})
 }
 assert.ok(g.checkpoint)
 g.p.x=1689;g.p.ground=null
 for(let i=0;i<130;i++)g.tick(step,{dir:0})
 assert.equal(g.p.x,g.map.flag)
 assert.equal(g.stars,3)
 assert.equal(g.p.hp,2)
 assert.equal(g.map.stars.filter(s=>s.got).length,2)
})
test('no input at the gate is safe',()=>{
 for(let i=0;i<6;i++){
  const g=race(i)
  for(let t=0;t<900;t++)g.tick(step,{dir:0})
  assert.equal(g.p.x,52)
  assert.equal(g.hits,0)
 }
})
