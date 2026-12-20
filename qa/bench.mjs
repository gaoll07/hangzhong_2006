import fs from 'node:fs'
const route=JSON.parse(fs.readFileSync(new URL('route.json',import.meta.url)))
// Fixed-step, real campus movement, no teleports inside the 90-second sample.
// Force marker visits in the same order on both slow and fast GPUs.
export async function benchmark(p,low,record=()=>{}){
 const points=['intro','yard','stair','talk','back','group'].flatMap(id=>route[id])
 await p.evaluate(({points,low})=>{
  const w=window.wing
  w.freeze()
  w.restore(2,'gate');w.execute('low',low)
  for(const id of ['gate','launch','middle','short','talk','tripod']){
   w.spawn(id);w.draw(.18,w.simulate(.18))
  }
  w.measure=async()=>{
   w.spawn('gate')
   const h=w.h,times=[]
   let i=0,steps=0,motion=0,minArm=3.2
   const start=performance.now()
   let last=start
   while(performance.now()-start<90000){
    await new Promise(requestAnimationFrame)
    const begin=performance.now()
    const goal=Math.min(5400,Math.round(.06*(begin-start)))
    while(steps<goal){
     if(i<points.length){
      const [x,z]=points[i]
      if(Math.hypot(h.x-x,h.z-z)<.135)i++
      w.keys.add('KeyW')
      w.rotate(Math.atan2(x-h.x,h.z-z),h.y>.19?-.12:-.055)
     }else w.keys.clear()
     motion=w.simulate(1/60);steps++
    }
    const simulated=performance.now()
    w.draw(Math.min(.25,(begin-last)/1000),motion)
    const state=w.read()
    minArm=Math.min(minArm,state.distance)
    const end=performance.now()
    times.push([end-last,simulated-begin,end-simulated,w.r.info.render.calls,w.r.info.render.triangles,i])
    last=end
   }
   const frames=times.map(row=>row[0]).sort((a,b)=>a-b)
   const c=w.r.domElement
   return {width:c.width,height:c.height,dpr:devicePixelRatio,n:frames.length,elapsed:last-start,visits:i,total:points.length,
    minArm,median:1000/frames[frames.length>>1],p95:frames[Math.floor(frames.length*.95)],times}
  }
 },{points,low})
 const results=[]
 for(let i=0;i<(low?1:3);i++){
  const r=await p.evaluate(()=>wing.measure())
  results.push(r);record(results)
  console.log(r.width,r.height,r.visits,r.total,r.n,r.median,r.p95,r.minArm)
 }
 return results
}
