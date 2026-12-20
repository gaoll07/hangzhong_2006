import {test} from 'node:test'
import assert from 'node:assert/strict'
import {kitchen,guide,full,starsFor} from './canteen/kitchen.js'

function advance(g,seconds,inputs=[]){
 for(let j=0;j<Math.round(seconds*60);j++)g.tick(1/60,inputs)
}
function queue(g,...keys){for(const k of keys)g.enqueue(k)}
test('a free first order remains fresh, patiently waits and then starts the shift',()=>{
 const g=kitchen(0)
 assert.equal(guide(g)[0],1)
 queue(g,1,0)
 advance(g,90)
 assert.equal(g.pans[1].mode,'ready')
 assert.equal(g.time,0)
 assert.equal(g.missed,0)
 assert.deepEqual(g.players[0].bag,[0])
 assert.equal(guide(g)[0],1)
 queue(g,1)
 advance(g,.6)
 assert.equal(guide(g)[0],4)
 queue(g,4)
 advance(g,1)
 assert.equal(g.served,1)
 assert.ok(g.time>0)
 assert.ok(g.score>=100)
 assert.equal(g.orders[0].react,'happy')
})
test('wrong orders stay on the tray and can be recovered, instructions adapt',()=>{
 const g=kitchen(0)
 queue(g,0,2,2,4)
 advance(g,6)
 assert.equal(g.served,0)
 assert.equal(g.mood,'angry')
 assert.equal(guide(g)[0],-2)
 g.discard()
 assert.deepEqual(g.players[0].bag,[0])
 assert.equal(g.pans[2].mode,'ready')
 queue(g,2,5)
 advance(g,1.5)
 assert.equal(g.served,1)
})
test('a held action waits at the wok, and a burned pan needs scrubbing',()=>{
 const g=kitchen(1)
 queue(g,1,1)
 advance(g,1)
 assert.ok(g.players[0].wait)
 advance(g,2)
 assert.deepEqual(g.players[0].bag,[1])
 queue(g,3)
 advance(g,12)
 assert.equal(g.pans[3].mode,'burnt')
 assert.equal(g.burnt,1)
 queue(g,3)
 advance(g,.3)
 assert.equal(g.pans[3].mode,'empty')
})
test('one clang per jumper, restoring patience only once all runners are gone',()=>{
 const g=kitchen(2)
 advance(g,11.3)
 assert.equal(g.rush.count,1)
 g.whistle()
 assert.equal(g.rush,null)
 advance(g,11)
 assert.equal(g.rush.count,2)
 g.whistle()
 assert.equal(g.rush.count,1)
 g.whistle()
 const left=g.orders[0].remaining
 advance(g,2)
 assert.equal(g.orders[0].remaining,left)
 assert.equal(g.saves,3)
 advance(g,9)
 assert.equal(g.rush.count,3)
 advance(g,g.rush.left-.1)
 const o=g.orders.find(o=>!o.leave&&o.remaining>5)
 const previous=o.remaining
 advance(g,.2)
 assert.ok(previous-o.remaining>=4)
 assert.equal(g.rush,null)
 assert.equal(g.mood,'angry')
})
test('two cooks can share a stove but cannot both take the same portion',()=>{
 const g=kitchen(0,{team:true})
 g.enqueue(1,0);g.enqueue(1,1)
 advance(g,3.5)
 assert.equal(g.pans[1].mode,'empty')
 assert.equal(g.players.filter(p=>p.bag.includes(1)).length,1)
 const other=g.players.findIndex(p=>!p.bag.length)
 g.enqueue(0,other)
 advance(g,1)
 assert.deepEqual(g.players[other].bag,[0])
 g.discard(other)
 assert.ok(g.players[1-other].bag.includes(1))
})
test('manual movement takes priority over a tapped route',()=>{
 const g=kitchen(0)
 queue(g,2,0)
 advance(g,.5,[{x:-1,y:1}])
 assert.equal(g.players[0].near,0)
 assert.deepEqual(g.players[0].queue,[])
 g.tick(1/60,[{use:true}])
 advance(g,.3)
 assert.deepEqual(g.players[0].bag,[0])
})
test('the bell closes each timed shift and endless ends at five lost students',()=>{
 for(const level of [0,1,2,3]){
  const g=kitchen(level,{training:false})
  advance(g,110)
  assert.equal(g.ended,true)
  if(level===3)assert.equal(g.missed,5)
  else assert.equal(g.left,0)
  const t=g.time
  queue(g,0);advance(g,2)
  assert.equal(t,g.time)
  assert.equal(starsFor(level,g),0)
 }
})
for(const level of [0,1,2]){
 test('shift '+(level+1)+' can reach three stars in both layouts using tap actions',()=>{
  for(const tall of [true,false])for(const seed of [0,2,4,9]){
   const g=kitchen(level,{seed})
   g.tall=tall
   for(let n=0;n<2500&&!g.ended;n++){
    if(g.rush)g.whistle()
    const p=g.players[0]
    if(!p.queue.length&&!p.bag.length){
     const o=g.orders.filter(o=>!o.leave).sort((a,b)=>a.remaining-b.remaining)[0]
     if(o){
      const dishes=full(o.recipe).slice(1)
      queue(g,...dishes,0,...dishes)
      if(dishes.length===1)g.enqueue(4+o.i)
     }
    }else if(!p.queue.length){
     const o=g.orders.find(o=>!o.leave&&o.recipe===p.bag.reduce((a,i)=>a|1<<i,0))
     assert.ok(o,'finished plate has a waiting student')
     g.enqueue(4+o.i)
    }
    advance(g,.1)
   }
   assert.equal(starsFor(level,g),3)
   assert.equal(g.burnt+g.missed+g.wrong,0)
   assert.ok(g.best>=g.rules.goal)
  }
 })
}
