import assert from 'node:assert/strict'
import {test} from 'node:test'
import {act,fresh,allowed,story,question,final,outcome} from './life.js'
import {nearby} from './game.js'
function play(s,...args){
 const result=act(s,...args)
 assert.equal(result.error,undefined,args+' '+result.error)
 return result
}
test('Gate, hall, stairs, roof and floor-specific interactions',()=>{
 assert.equal(nearby(-53,-36,.05),6)
 assert.equal(nearby(-28,-42,.05),-1)
 assert.equal(nearby(-28,-42,7.48),8)
 assert.equal(nearby(-30,-40,7.48),16)
 assert.equal(nearby(-1,-14,.18),3)
 assert.equal(nearby(-1,-14,3.83),20)
 assert.equal(nearby(-1,-14,7.48),21)
 assert.equal(nearby(-4.5,-23.6,.05),15)
 assert.equal(nearby(-72.5,-24.7,.05),13)
 assert.equal(nearby(15,51,.05),12)
 assert.equal(nearby(34,85,.18),9)
 assert.equal(nearby(13.5,79,.05),10)
 assert.equal(nearby(55,85,.05),11)
})
test('A perfect week is possible with either storyline and a companion',()=>{
 for(let i=0;i<2;i++){
  const s=fresh()
  play(s,'buy',1)
  assert.ok(allowed(s,'buy',1))
  for(let j=0;j<3;j++)play(s,'lost')
  assert.ok(allowed(s,'lost'))
  play(s,'gift',i,i+2)
  play(s,'chat',i,story(s,i)[3])
  assert.ok(allowed(s,'chat',i))
  assert.ok(allowed(s,'letter',i))
  play(s,'date',i)
  for(let day=0;day<6;day++){
   if(day===1){
    play(s,'chat',i,story(s,i)[3])
    play(s,'letter',i)
    assert.ok(allowed(s,'letter',1-i))
   }
   let n=0
   while(s.turn<4){
    if(s.energy<22)play(s,'eyes')
    const j=s.marks.indexOf(Math.min(...s.marks))
    play(s,'study',j,question(s,j)[2])
    assert.ok(++n<=4)
   }
   assert.ok(allowed(s,'study',0))
   play(s,'next')
  }
  assert.ok(allowed(s,'next'))
  for(let j=0;j<3;j++)play(s,'exam',j,question(s,j)[2])
  assert.equal(outcome(s).total,300)
  assert.equal(outcome(s).title,'航中学霸')
  assert.equal(s.partner,i)
  assert.ok(final(s))
  assert.ok(allowed(s,'exam',0))
 }
})
test('Energy, prices, water, school activities, limits and resets',()=>{
 const s=fresh()
 assert.ok(allowed(s,'water'))
 play(s,'buy',4);play(s,'water')
 assert.ok(allowed(s,'water'))
 play(s,'play',5);play(s,'stage');play(s,'duty')
 assert.equal(s.best,5)
 assert.equal(s.energy,50)
 assert.equal(s.cash,17)
 assert.equal(s.bond[1],10)
 play(s,'use',5)
 assert.equal(s.energy,72)
 assert.ok(allowed(s,'water'))
 play(s,'meal')
 assert.equal(s.energy,100)
 assert.equal(s.cash,15)
 play(s,'next')
 assert.equal(s.cash,18)
 assert.equal(s.energy,84)
 assert.equal(s.turn,0)
 play(s,'water')
 assert.equal(s.bag[5],1)
 play(s,'mirror')
 assert.ok(allowed(s,'mirror'))
})
test('Insufficient resources never change the save, wrong answers still teach',()=>{
 const s=fresh()
 const guess=(question(s,0)[2]+1)%3
 play(s,'study',0,guess)
 assert.equal(s.marks[0],48)
 assert.equal(s.correct,0)
 s.energy=2;s.cash=0
 let before=JSON.stringify(s)
 for(let a of [['buy',0],['meal'],['study',1,0],['chat',0,1],['gift',1,3],['exam',0,1]])assert.ok(act(s,...a).error)
 assert.equal(JSON.stringify(s),before)
})
test('All quiz rows have one answer index and an explanation, with distinct Sunday exams',()=>{
 for(let j=0;j<3;j++){
  const s=fresh(),qs=new Set()
  for(let n=0;n<8;n++){
   if(n===7)s.day=6
   s.questions[j]=n
   const [q,opts,k,why]=question(s,j)
   assert.equal(new Set(opts).size,3)
   assert.ok(opts[k]&&why);qs.add(q)
  }
  assert.equal(qs.size,8)
 }
})
test('Senior class 2 activities give credit once a day and preserve prior saves',()=>{
 const s=fresh()
 for(const [x,z,id,k] of [[-14,-23.26,22,'leader'],[13,38.3,23,'hoops'],[-9,-24.4,24,'weekly']]){
  assert.equal(nearby(x,z,.048),id)
  play(s,k)
  assert.ok(allowed(s,k))
 }
 assert.deepEqual(s.marks,[51,51,52])
 assert.equal(s.turn,3)
 play(s,'next')
 assert.equal(allowed(s,'weekly'),'')
})
