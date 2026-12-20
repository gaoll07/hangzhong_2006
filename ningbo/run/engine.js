import {course,floor} from './tracks.js'

export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export const step=1/120
const {abs,cos,sin,PI}=Math
const arena=2140

export function race(n,emit=()=>{}){
 const map=course(n)
 const p={x:52,y:floor,vx:0,vy:0,dir:1,hp:3,grace:.1,air:true,ground:map.platforms[0],
  dash:0,cd:0,shield:0,flap:0,combo:0,comboTime:0,run:0,stun:0,boost:0}
 const game={map,p,time:0,melody:0,stars:0,falls:0,hits:0,checkpoint:false,won:false,
  boss:null,shots:[],defeated:false,recover:0,points:0,arena,lock:false}
 let buffer=0,action=0
 function fx(k,x=p.x,y=p.y,v){emit(k,x,y,v)}
 function home(){
  p.x=game.checkpoint?map.flag:52
  p.y=floor;p.vx=p.vy=p.dash=p.cd=p.stun=p.flap=p.boost=0
  p.air=true;p.grace=.1;p.shield=1.25;p.combo=0;p.dir=1
  p.ground=map.platforms.find(t=>t.type==='road'&&t.x<p.x&&t.x+t.w>p.x)
  if(game.boss){game.boss=null;game.shots.length=0;game.lock=false}
  for(const t of map.platforms)if(t.type==='chalk')t.age=0
  buffer=action=0
  fx('back')
 }
 function damage(x,fall=false){
  if(!fall&&(p.shield>0||p.dash>0))return
  game.hits++;p.hp--;p.combo=0;p.shield=1.5;p.dash=0
  fx('ouch')
  if(p.hp<=0||fall){
   if(!p.hp){p.hp=3;game.falls++}
   game.recover=.45
   return
  }
  p.vx=x>p.x?-107:107;p.vy=-192;p.stun=.17;p.ground=null;p.air=true
 }
 function rebound(){
  p.vy=-285;p.ground=null;p.air=true;p.grace=0;p.cd=0;p.flap=.11;p.boost=.24
 }
 function hit(x,y,w,h,from){
  const side=abs(p.x-x)<w+7
  if(!side||p.y-26>=y||p.y<y-h)return 0
  if(p.dash>0)return 2
  if(p.vy>=0&&from<=y-h+7)return 1
  return -1
 }
 function bump(x,y){
  p.combo++;p.comboTime=1.35;game.points+=100*p.combo
  fx('pop',x,y,p.combo)
 }
 function tickBoss(dt,from){
  if(n!==5||game.defeated)return
  if(!game.boss&&p.x>=arena-154){
   game.lock=true
   game.boss={x:arena+98,y:floor,hp:3,phase:0,clock:0,guard:0,dir:-1}
   fx('boss')
  }
  const b=game.boss
  if(!b)return
  b.guard-=dt;b.clock+=dt
  if(b.phase===0){
   b.y=floor-7*Math.abs(sin(b.clock*4))
   if(b.clock>.92){
    b.dir=b.x>arena?-1:1
    game.shots.push({x:b.x,y:floor-12,v:b.dir*(106+(3-b.hp)*18)})
    b.phase=1;b.clock=0;fx('warn',b.x,b.y)
   }
  }else if(b.phase===1){
   if(b.clock>.74){b.phase=2;b.clock=0;b.origin=b.x}
  }else{
   const progress=clamp(b.clock/(1.34+b.hp*.08),0,1)
   b.x=b.origin+progress*b.dir*196
   b.y=floor-Math.sin(progress*PI)*(b.hp===2?39:73)
   if(progress>=1){b.phase=0;b.clock=0}
  }
  const contact=hit(b.x,b.y,20,38,from)
  if(contact>0&&b.guard<=0){
   if(contact===1)rebound()
   b.guard=1.1;p.shield=.72;b.hp--;bump(b.x,b.y-25);fx('clang',b.x,b.y-25)
   if(b.hp<=0){
    game.defeated=true;game.boss=null;game.lock=false;game.shots.length=0
    fx('break',b.x,b.y-30)
   }
  }else if(contact<0&&b.guard<=0)damage(b.x)
  for(const a of game.shots){
   a.x+=a.v*dt
   const j=hit(a.x,a.y+9,8,17,from)
   if(j>0){if(j===1)rebound();a.dead=true;fx('pop',a.x,a.y)}
   if(j<0)damage(a.x)
  }
  game.shots=game.shots.filter(a=>!a.dead&&abs(a.x-arena)<192)
 }
 function tick(dt,input){
  if(game.won)return
  game.time+=dt
  if(game.recover>0){
   game.recover-=dt
   if(game.recover<=0)home()
   return
  }
  const time=game.time
  for(const t of map.platforms){
   if(t.type==='lift'){
    const dx=sin(time*2+t.x0)*t.dx+t.x0-t.x
    t.x+=dx;t.y=t.y0+t.dy*cos(time*2+t.x0)
    if(t===p.ground){p.x+=dx;p.y=t.y}
   }
   if(t.age>0){
    t.age+=dt
    if(t.age>2.3)t.age=0
    if(t.age>.64&&p.ground===t){p.ground=null;fx('crumble',t.x+t.w/2,t.y)}
   }
  }
  p.grace=p.ground?.105:p.grace-dt
  for(const k of ['dash','cd','shield','stun','flap','boost','comboTime'])if(p[k]>0)p[k]-=dt
  if(p.comboTime<=0)p.combo=0
  buffer=input.jump?.135:buffer-dt
  action=input.dash?.115:action-dt
  if(p.stun<=0&&p.dash<=0){
   const dir=input.dir||0
   if(dir)p.dir=dir
   const diff=dir*158-p.vx,accel=(p.ground?1740:1130)*dt
   p.vx+=clamp(diff,-accel,accel)
   if(buffer>0&&(p.grace>0||p.air)){
    const extra=p.grace<=0
    if(extra)p.air=false
    p.ground=null;p.grace=0;p.vy=extra?-290:-313;buffer=0;p.flap=extra?.22:.09;p.boost=.115
    fx(extra?'double':'jump')
   }
   if(action>0&&p.cd<=0){
    p.dash=.155;p.cd=.65;p.ground=null;p.vy=0;action=0;fx('dash')
   }
  }
  const from=p.y
  p.x+=dt*(p.dash>0?p.dir*440:p.vx)
  p.x=clamp(p.x,game.lock?arena-164:12,game.lock?arena+164:map.end+30)
  if(p.ground)p.run+=abs(p.vx)*dt
  if(p.dash<=0){
   if(!input.held&&p.vy< -170&&p.boost<=0)p.vy=-170
   p.vy=Math.min(485,p.vy+dt*850)
   for(const j of map.jets)if(abs(p.x-j.x)<26&&p.y>=j.y-112&&p.y<=j.y+3){
    if(p.vy>0&&p.y>j.y-50)fx('wind',p.x,p.y)
    p.vy=-241;p.air=true;p.grace=0;p.boost=.16
   }
  }
  p.y+=p.vy*dt
  if(p.y<39){p.y=39;p.vy=Math.max(0,p.vy)}
  let ground=null
  if(p.vy>=0)for(const t of map.platforms){
   if(t.age>.64||p.x<t.x-6||p.x>t.x+t.w+6||from>t.y+(t.type==='bounce'?6:1.25)||p.y<t.y)continue
   if(!ground||t.y<ground.y)ground=t
  }
  if(ground){
   if(!p.ground&&p.vy>170)fx('land',p.x,ground.y)
   p.y=ground.y;p.vy=0;p.air=true
   if(ground.type==='chalk'&&!ground.age)ground.age=.001
   if(ground.type==='bounce'&&p.dash<=0){
    p.vy=-480;p.flap=.28;p.boost=.58;p.cd=0;p.grace=0;ground.pulse=time
    ground=null;fx('spring')
   }
  }
  p.ground=ground
  if(p.y>294){damage(p.x,true);return}
  for(const c of map.cones)if(p.x>c.x-4&&p.x<c.x+c.w+4&&p.y>c.y-13&&p.y<c.y+21)damage(c.x+c.w/2)
  for(const e of map.foes){
   if(e.dead)continue
   e.x=e.at+sin(time*1.65+e.phase)*e.range
   if(e.kind==='ball')e.y=e.base-abs(sin(time*3.1+e.phase))*52
   if(e.kind==='test')e.y=e.base+sin(time*2.7+e.phase)*21
   if(abs(p.x-e.x)>28)continue
   const j=hit(e.x,e.y,10,e.kind==='brush'?17:20,from)
   if(j>0){
    e.dead=true;bump(e.x,e.y-12)
    if(j===1)rebound()
   }else if(j<0)damage(e.x)
  }
  if(game.recover>0)return
  const grab=(a,r)=>!a.got&&abs(a.x-p.x)<r&&abs(a.y-p.y+14)<r+7
  for(const a of map.notes)if(grab(a,12)){
   a.got=true;game.melody++;game.points+=10;fx('note',a.x,a.y,game.melody)
   if(game.melody%10===0&&p.hp<3){p.hp++;fx('heal')}
  }
  map.stars.forEach((a,i)=>{
   if(!grab(a,17))return
   a.got=true;game.stars|=1<<i;game.points+=300;fx('star',a.x,a.y)
  })
  for(const a of map.snacks)if(grab(a,16)&&p.hp<3){p.hp++;a.got=true;fx('heal')}
  if(p.x>=map.flag&&!game.checkpoint){
   game.checkpoint=true;p.hp=3;fx('save',map.flag,floor-45)
  }
  tickBoss(dt,from)
  if(p.x>=map.end&&(n!==5||game.defeated)){
   game.won=true;game.points+=p.hp*100;fx('win')
  }
 }
 return Object.assign(game,{tick})
}
