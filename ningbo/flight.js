// Metres, Y up, Z south. All anchors are standing poses checked against the
// campus collision export. The catch volumes sit on either side of the rail.
const pi=Math.PI
export const H=1/60,clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const point=(label,x,y,z,yaw,pitch,r=1.9)=>({label,x,y,z,yaw,pitch,r,floor:1+Math.floor(y/3.65)})
export const site={
 gate:point('宁波路校门',-69.3,.048,-36,pi/2,.035),
 paper:point('雨后的纸飞机',-57.7,.048,-36,pi/2,.06,2.45),
 hall:point('大堂',-32,.048,-36,pi/2,.025),
 lane:point('内院石板路',-19,.048,-34,pi/2,.03),
 launch:point('粉笔纸翼',-6,.048,-34,pi,.43,1.55),
 east:point('东梯',4.31,.18,-19.45,pi,.085),
 middle:point('二层平台',5.6,3.83,-19.47,-pi/2,0),
 short:point('三层蓝线',1.12,7.48,-19.58,-pi/2,.105,1.35),
 friend:point('三楼栏杆',-6,7.48,-20.19,0,-.23,2.1),
 talk:point('外廊',-4.61,7.48,-19.54,-pi/2,-.09),
 tripod:point('取景框',.82,.048,-34,-pi/2,.03,1.65),
 pair:point('粉笔脚印',-5.8,.048,-33.39,pi/2,0,1.02)
}
export const windBox=[-6,5.5,-27.8,4.1,5.5,7.7]
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
export function sampleWind([x,y,z],t,open=false){
 const lift=ease((4.1-Math.abs(x+6))/1.8)*ease((7.7-Math.abs(z+27.8))/1.65)*ease((9.08-y)/1.38)
 const cross=open?ease((3.4-Math.abs(z+20))/1.7)*ease((4.1-Math.abs(x+5))/1.8)*ease((1.9-Math.abs(y-9))/.9):0
 return [.12*Math.sin(t*1.5+z*.31)-.8*(x+6)*lift,5.35*lift+.42*cross,-2.5*cross]
}
// Transform the swept segment into box-local coordinates. Return first contact
// and its world normal, including a conservative radius at corners.
export function sweep(a,b,boxes,r=0){
 let best=null
 const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
 for(const box of boxes){
  const [x,z,w,d,c,s,lo,hi]=box
  if(Math.min(a[1],b[1])>hi+r||Math.max(a[1],b[1])<lo-r)continue
  const X=a[0]-x,Z=a[2]-z
  if(Math.abs(X)>w+d+r+Math.abs(dx)||Math.abs(Z)>w+d+r+Math.abs(dz))continue
  let start=0,end=1,axis=0,sign=1
  for(let j=0;j<3;j++){
   const u=j===0?X*c+Z*s:j===1?a[1]-(lo+hi)/2:Z*c-X*s
   const v=j===0?dx*c+dz*s:j===1?dy:dz*c-dx*s
   const h=(j===0?w:j===1?(hi-lo)/2:d)+r
   if(Math.abs(v)<1e-9){if(Math.abs(u)>h){end=-1;break}continue}
   let entry=(-Math.sign(v)*h-u)/v
   if(entry>=start){axis=j;start=entry;sign=-Math.sign(v)}
   end=Math.min(end,(Math.sign(v)*h-u)/v)
   if(start>end)break
  }
  if(start>end||best&&start>=best.t)continue
  const n=axis===0?[c,0,s]:axis===1?[0,1,0]:[-s,0,c]
  best={t:start,n:n.map(v=>v*sign),box}
 }
 return best
}
export function surfaces(walls){
 const objects=walls.map(([x,z,w,d,c,s,l,h,p=.245])=>[x,z,Math.max(.01,w-p),Math.max(.01,d-p),c,s,l,h])
 // Planter edges, entrance sign, shallow lintels and the courtyard shrub line.
 for(const [x,z,w,d,l,h] of [[-7.9,-30,16,5.2,0,.8],[-7.9,-38,16,5.2,0,.8],[-24,-36,.16,4.65,2.67,3.23],[-33.42,-36,.65,18.7,6.9,9.3],[-28.3,-36,10,18,3.22,3.6],[-5,-19.5,31,2.5,10.55,10.95]]){
  objects.push([x,z,w/2,d/2,1,0,l,h])
 }
 return objects
}
export function catchBoxes(assist=false){
 const size=assist?1.62:.98
 return [[-6,-21.01,size,.39,1,0,8.59,assist?10.18:9.69],[-6,-19.9,.69,.99,1,0,8.19,9.72]]
}
export function launchPoint({x,y,z,yaw,duck=false}){
 return [x+.5*Math.sin(yaw)+.24*Math.cos(yaw),y+(duck?.93:1.52),z-.5*Math.cos(yaw)+.24*Math.sin(yaw)]
}
export function launch(input,boxes){
 const {x,y,z,yaw,pitch,charge=1,sharp=false,time=0}=input
 const p=launchPoint(input)
 const start=[x,p[1],z]
 const hit=sweep(start,p,boxes,.074)
 const speed=sharp?10+6*charge:6+4*charge,h=speed*Math.cos(pitch)
 return {p:hit?start:p,v:[Math.sin(yaw)*h,Math.sin(pitch)*speed,-Math.cos(yaw)*h],sharp,time,age:0,bank:0,glanced:false,status:hit?'blocked':'flying'}
}
export function stepPlane(f,env){
 if(f.status!=='flying')return
 const {p,v,sharp}=f
 const wind=sampleWind(p,f.time+f.age,env.open)
 const damp=Math.exp(-(sharp?.16:.24)*H),k=(sharp?.55:1.4)*H
 const heading=Math.atan2(v[0],v[2])
 for(const j of [0,2])v[j]=v[j]*damp+wind[j]*k
 const sc=Math.max(1,Math.hypot(v[0],v[2])/18)
 v[0]/=sc;v[2]/=sc
 f.bank=clamp(Math.sin(Math.atan2(v[0],v[2])-heading)*18,-.5,.5)
 v[1]+=(wind[1]*(sharp?.55:1)-(sharp?1.65:.85)-v[1])*(1-Math.exp(-2.5*H))
 const b=p.map((n,i)=>n+v[i]*H)
 const hit=sweep(p,b,env.boxes,.07)
 const goal=env.targets&&sweep(p,b,env.targets)
 const ok=goal&&(!hit||goal.t<hit.t)
 const t=ok?goal.t:hit?Math.max(0,hit.t-.005):1
 f.p=p.map((n,i)=>n+(b[i]-n)*t)
 f.age+=H
 if(ok){f.status='caught';return}
 if(f.p[1]<.13){f.p[1]=.13;f.status='landed'}
 else if(hit){
  if(f.glanced||hit.n[1]>.5)f.status='landed'
  else{
   const along=v.reduce((a,n,i)=>a+n*hit.n[i],0)
   f.v=v.map((n,i)=>.52*(n-1.26*along*hit.n[i]))
   f.glanced=true
  }
 }
 if(f.age>=12||Math.abs(f.p[0])>96||Math.abs(f.p[2])>173||f.p[1]>65)f.status='returned'
}
export function predictThrow(input,env,seconds=12){
 const flight=launch(input,env.boxes),points=[flight.p]
 for(let i=0;i<Math.ceil(seconds/H)&&flight.status==='flying';i++){
  stepPlane(flight,env);points.push(flight.p)
 }
 return {flight,points}
}
export function freshStory(){
 return {version:1,events:[],folds:['wide'],windows:[],safe:'gate',ending:false,misses:0,assisted:false,prefs:{volume:.42,subtitles:true,big:false,still:false,noClock:false,help:false,low:false}}
}
export const stages=['paper','caught','sketch','camera','photo']
export function advance(save,event){
 const i=stages.indexOf(event)
 if(i<0||i!==save.events.length)return false
 save.events.push(event)
 save.ending=event==='photo'
 if(event==='caught')save.folds.push('sharp')
 return true
}
