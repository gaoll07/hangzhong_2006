// Short synthesized cues. The ladle, school bell and hot oil have distinct timbres.
export function audio(){
 let ctx,bus
 function unlock(){
  try{
   if(!ctx){
    ctx=new (window.AudioContext||window.webkitAudioContext)()
    bus=ctx.createGain();bus.connect(ctx.destination)
   }
   if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  }catch{}
 }
 function note(hz,len=.13,after=0,type='sine',v=.11,end=hz){
  const start=ctx.currentTime+after,osc=ctx.createOscillator(),gain=ctx.createGain()
  osc.type=type;osc.frequency.setValueAtTime(hz,start)
  osc.frequency.exponentialRampToValueAtTime(end,start+len)
  gain.gain.setValueAtTime(.0001,start)
  gain.gain.linearRampToValueAtTime(v,start+.008)
  gain.gain.exponentialRampToValueAtTime(.0001,start+len)
  osc.connect(gain);gain.connect(bus);osc.start(start);osc.stop(start+len)
 }
 function play(kind){
  if(!ctx||!bus||!bus.gain.value)return
  switch(kind){
   case 'sizzle':{
    const buf=ctx.createBuffer(1,Math.round(ctx.sampleRate*.6),ctx.sampleRate)
    const data=buf.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=.041*(Math.random()*2-1)*(1-i/data.length)
    const src=ctx.createBufferSource();src.buffer=buf;src.connect(bus);src.start()
    note(155,.21,0,'triangle',.13,420);break
   }
   case 'bell':case 'clang':{
    const bell=kind==='bell'
    for(let i=0;i<3;i++)for(const k of [1,1.93,3.12])note((bell?943:347)*k,.62,i*.12,'sine',.09/k)
    break
   }
   case 'finish':case 'serve':case 'ding':case 'clean':{
    const ns=kind==='finish'?[523,659,784,1047,784,1047]:kind==='serve'?[659,880,1047]:[880,1319]
    ns.forEach((f,j)=>note(f,.33,j*.085));break
   }
   case 'burn':case 'miss':case 'wrong':
    note(264,.42,0,'triangle',.24,81);note(197,.41,.17,'triangle',.16,73);break
   case 'crowd':
    for(let i=0;i<4;i++)note(470,.29,.24*i,'triangle',.18,910)
    break
   case 'scoop':note(379,.18,0,'sine',.18,806);break
   case 'tick':note(620,.13,0,'triangle');break
   default:note(356,.12,0,'sine',.09,539)
  }
 }
 return {play,unlock,mute(value){if(bus)bus.gain.value=value?0:1}}
}
