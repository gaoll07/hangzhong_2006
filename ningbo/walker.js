// Both adventures and free-roam use the same pace. The framed selfie has its own short approach.
export const pace=Object.freeze({walk:4.2,run:8.4,duck:1.8,frame:2.3})
// Boxes are expanded in X/Z at build time. Use short integration steps so
// low frame rates don't let a player pass through a thin wall or stair riser.
export function walker(walls,options={}){
 const grid=new Map()
 const cell=(x,z)=>Math.floor(x/8)+256*Math.floor(z/8)
 for(const b of walls){
  const [x,z,w,d,c,s]=b,dx=w*Math.abs(c)+d*Math.abs(s),dz=w*Math.abs(s)+d*Math.abs(c)
  for(let u=Math.floor((x-dx)/8);u<=Math.floor((x+dx)/8);u++)
   for(let v=Math.floor((z-dz)/8);v<=Math.floor((z+dz)/8);v++){
    const k=u+256*v
    if(!grid.has(k))grid.set(k,[])
    grid.get(k).push(b)
   }
 }
 const hero={x:0,z:0,y:0,vy:0,grounded:true,crouch:false,eye:1.62}
 const eps=.0001
 let buffer=0,grace=0,body=1.8,visualY=0
 function bounds(x,z,foot,step){
  let floor=.048,ceiling=Infinity
  for(const b of grid.get(cell(x,z))||[]){
   const dx=x-b[0],dz=z-b[1]
   if(Math.abs(dx*b[4]+dz*b[5])>=b[2]||Math.abs(dz*b[4]-dx*b[5])>=b[3])continue
   if(b[7]<=foot+step+eps)floor=Math.max(floor,b[7])
   else ceiling=Math.min(ceiling,b[6])
  }
  return {floor,ceiling}
 }
 function spawn(x,z,startY=0){
  const h=bounds(x,z,startY,.24)
  if(h.ceiling-h.floor<1.8)throw new Error('Blocked viewpoint '+x+','+z)
  visualY=h.floor;body=1.8;buffer=0;grace=.08
  Object.assign(hero,{x,z,y:h.floor,vy:0,eye:h.floor+1.62,crouch:false,grounded:true})
 }
 function attempt(x,z){
  if(options.inside&&!options.inside(x,z))return
  if(Math.abs(x)>99||Math.abs(z)>171)return
  const {floor,ceiling}=bounds(x,z,hero.y,hero.grounded?.238:0)
  if(ceiling-Math.max(hero.y,floor)<body-eps)return
  hero.x=x;hero.z=z
  if(hero.grounded&&Math.abs(hero.y-floor)<.242)hero.y=floor
 }
 function update(dt,side,forward,yaw,run,duck){
  const p=hero
  const t0=p.y,oldEye=p.eye,oldX=p.x,oldZ=p.z
  const steps=Math.max(1,Math.ceil(dt*120)),t=dt/steps
  for(let i=0;i<steps;i++){
   let h=bounds(p.x,p.z,p.y,0)
   p.crouch=duck||h.ceiling-p.y<1.8-eps
   body=p.crouch?1.09:1.8
   if(p.grounded)grace=.1
   if(buffer>0&&grace>0&&h.ceiling-p.y>body+.08){
    p.vy=p.crouch?4.1:5.45;p.grounded=false;buffer=grace=0
   }
   buffer-=t;grace-=t
   const speed=(p.crouch?pace.duck:run?(options.run??pace.run):(options.speed??pace.walk))*t/Math.max(1,Math.hypot(side,forward))
   const dx=(side*Math.cos(yaw)+forward*Math.sin(yaw))*speed
   const dz=(side*Math.sin(yaw)-forward*Math.cos(yaw))*speed
   if(dx)attempt(p.x+dx,p.z)
   if(dz)attempt(p.x,p.z+dz)
   h=bounds(p.x,p.z,p.y,0)
   p.vy-=17.8*t
   p.y+=p.vy*t
   if(p.y+body>h.ceiling){p.y=h.ceiling-body;p.vy=0}
   p.grounded=p.y<=h.floor+eps
   if(p.grounded){p.y=h.floor;p.vy=0}
   // Smooth stair transitions separately from the ballistic jump.
   visualY+=(p.y-visualY)*(p.grounded?1-Math.exp(-21*t):1)
   if(Math.abs(p.y-visualY)<.0002)visualY=p.y
   const target=visualY+(p.crouch?.94:1.62)
   p.eye+=(target-p.eye)*(1-Math.exp(-24*t))
   p.eye=Math.min(p.eye,h.ceiling-.12)
   if(Math.abs(p.eye-target)<.0002)p.eye=target
  }
  return oldX!==p.x||oldZ!==p.z||oldEye!==p.eye||t0!==p.y
 }
 return {hero,spawn,update,jump:()=>buffer=.12,stop:()=>buffer=0}
}
