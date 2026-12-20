// Original two-voice chip music. The clock only starts on a player gesture.
const score=[0,4,7,9,7,-1,4,2,0,4,7,12,9,-1,7,-1,5,9,12,14,12,9,7,5,4,-1,2,4,7,2,0,-1]
const bass=[0,0,-3,-3,-7,-7,-5,-5]
export function audio(){
 let a,live=false,next=0,beat=0,master
 function activate(){
  if(!a&&window.AudioContext){
   a=new AudioContext();master=a.createGain();master.connect(a.destination)
   master.gain.value=.22
  }
  if(a?.state==='suspended')a.resume().catch(()=>{})
 }
 function tone(k,duration,gain=.18,delay=0,wave='square',slide){
  if(!a||!live)return
  const src=a.createOscillator(),g=a.createGain()
  const at=a.currentTime+delay
  src.type=wave;src.frequency.value=330*2**(k/12)
  if(slide)src.frequency.exponentialRampToValueAtTime(slide,at+duration)
  g.gain.value=.0001;g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(gain,at+.008)
  g.gain.exponentialRampToValueAtTime(.0001,at+duration)
  src.connect(g);g.connect(master);src.start(at);src.stop(at+duration)
 }
 const scale={note:[12],star:[7,11,14,19],save:[0,7,12],heal:[7,14],spring:[-4,4,11],double:[7,12],pop:[-6,4],ouch:[-2,-7,-14],win:[0,4,7,12,7,16,19,24],break:[-6,-2,0,4,7],clang:[1,8],warn:[-5,-5],start:[0,4,7],boss:[-12,-10,-8],crumble:[-19,-13]}
 function cue(kind,v=0){
  if(!live)return
  if(kind==='jump')tone(-7,.19,.27,0,'square',780)
  if(kind==='dash')tone(9,.23,.22,0,'sawtooth',79)
  scale[kind]?.forEach((n,i)=>tone(n+(kind==='note'?v%5:0),.21,.23,i*(kind==='win'?.105:.061)))
 }
 return {activate,cue,enable(on){live=on;if(master)master.gain.value=on?.22:0},
  music(n,fight){
   if(!a||!live||a.state!=='running')return
   if(a.currentTime<next-.02)return
   const duration=fight?.112:.155-n*.004
   next=Math.max(a.currentTime,next)+duration
   const shift=[0,2,5,0,3,-2][n],i=beat++%32
   const k=score[(i+n*4)%32]
   if(k!==-1)tone(k+shift,.17,.085,0,'square')
   if(i%2===0)tone(bass[Math.floor(i/4)]+shift-12,.25,.26,0,'triangle')
   if(i%4===0)tone(-14,.09,.33,0,'sine',37)
  }}
}
