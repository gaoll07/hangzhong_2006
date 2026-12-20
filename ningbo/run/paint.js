import {pen,r,box,oval,line,label,glint,plane,note,person,stamp,star,ink,gold,white,foe,clockwork} from './sprites.js'
import {sheet,scenery} from './campus.js'
import {clamp} from './engine.js'
const {sin,cos,round,abs}=Math
function logo(){
 return sheet(354,110,c=>{
  c.save();c.translate(176,40);c.transform(1,-.045,-.17,1,0,0)
  c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.font='500 59px "Microsoft YaHei","Noto Sans CJK SC",sans-serif'
  const chars=Array.from('航中快跑!')
  function row(y,sw,col){
   c.lineWidth=sw
   chars.forEach((ch,i)=>{
    c.strokeStyle=c.fillStyle=col instanceof Array?col[i<2?0:1]:col
    const u=i===4?124:i*60-100
    c.strokeText(ch,u,y);c.fillText(ch,u,y)
   })
  }
  const gradient=(a,b,d)=>{
   const g=c.createLinearGradient(0,-27,0,28)
   g.addColorStop(0,a);g.addColorStop(.53,a);g.addColorStop(.54,b);g.addColorStop(1,d)
   return g
  }
  row(7,13,ink);row(1,13,ink);row(6,8,['#2482c1','#de5128']);row(3,8,ink)
  row(0,8,ink);row(-1,1,['#ffffff','#fff3a0'])
  row(0,1.1,[gradient('#fffcec','#b5f0ff','#72dcff'),gradient('#ffed57','#ffb323','#ff841f')])
  c.restore()
  for(const d of [-1,1]){
   for(let i=0;i<3;i++)r(d>0?320:14+i*6,32+8*i,20-i*6,4,white)
  }
  box(77,81,200,22,'#194887',ink,2);r(81,83,191,1,'#4d86ac')
  label('2006    /    放 学 铃 大 作 战',176,92,12,white)
  star(74,91,.78);star(280,91,.78)
 })
}
function road(x,y,w,n,h){
 const track=n>=4,wood=n===1
 const top=track?'#fd9059':wood?'#ffd875':'#b5e240'
 const mid=track?'#c84b49':wood?'#d98a4e':'#339059'
 const brick=wood?'#804433':track?'#873e49':'#6c4561'
 const wall=wood?'#452f42':track?'#512e4a':'#313451'
 r(x,y,w,h-y,wall);r(x,y,w,16,ink)
 for(let j=0;j<w-1;j+=20){
  const u=x+j,width=Math.min(20,w-j-1)
  r(u+1,y+14,width-1,10,brick);r(u+1,y+25,width-1,9,brick)
  r(u+2,y+14,width-2,2,'#cc7864')
  r(u+1,y+31,width-1,4,wall)
  r(u+1,y+41+sin(u)*6,Math.max(2,width-3),5,'#ffffff0e')
  r(u+1,y+1,width,10,mid)
  r(u+1,y+4,width,4,top)
  r(u+1,y+1,width,3,track?'#ffdb9d':'#fff3a4')
  r(u+3,y+2,8,1,white)
  if(!track&&!wood){
   r(u+1,y+9,6,4,mid);r(u+6,y+7,4,4,top)
   r(u+12,y+9,5,6,mid);r(u+14,y+2,3,2,'#7cc236')
  }else if(track)r(u+1,y+7,width,2,white)
 }
}
function platform(t,n,time,h){
 const {x,y,w,type,age}=t
 if(type==='road'){road(x,y,w,n,h);return}
 if(type==='bounce'){
  let dy=t.pulse&&time-t.pulse<.18?-5*sin((time-t.pulse)*17):0
  box(x+6,y+4,30,7,'#339081');box(x+10,y+8,23,4,ink)
  box(x,y+dy,w,8,'#3ccbaa',ink,2)
  r(x+3,y+dy+2,w-6,2,'#baff74')
  for(let j=4;j<w-2;j+=5)r(x+j,y+dy+2,2,4,white)
  for(let i=0;i<2;i++)for(const d of [-1,1]){
   const yy=y-17+i*6+sin(time*7)*2
   line(x+20,yy,x+20+5*d,yy+4,ink,4);line(x+21,yy+1,x+21+5*d,yy+5,'#ccff73',2)
  }
  return
 }
 if(age>.64){
  for(let i=4;i<w;i+=8)r(x+i,y,4,2,'#fffce1a0')
  return
 }
 const lift=type==='lift',chalk=type==='chalk'
 const front=lift?'#359ddd':chalk?'#ffe5e7':'#f78a39'
 const trim=lift?'#1e6997':chalk?'#d197af':'#a4462f'
 const u=age>0?x+sin(time*57)*1.4:x
 box(u+2,y+3,w-4,13,trim,ink,2)
 box(u,y,w,12,front,ink,2)
 r(u+3,y+2,w-6,2,lift?'#a5f9ff':chalk?'#fff':'#ffdf71')
 for(let i=6;i<w-4;i+=12){
  r(u+i,y+5,4,4,trim);r(u+i,y+5,3,2,white)
 }
 if(lift)for(const d of [-1,1]){
  const xx=u+w/2+10*d
  line(xx,y+4,xx+d*3,y+7,white,2);line(xx,y+10,xx+d*3,y+7,white,2)
 }
 if(chalk)for(let j=10;j<w;j+=20){
  line(u+j,y,u+j-4,y+6,trim,2);line(u+j-4,y+6,u+j+2,y+12,trim,2)
 }
}
function pennant(x,y,t,on){
 box(x-2,y-62,5,64,white)
 oval(x,y-62,4,4,ink);oval(x,y-62,3,3,gold)
 for(let i=0;i<29;i++){
  const v=y-59+round(sin(t*7-i*.23)*2),h=20-(i>18?i-18:0)
  r(x+3+i,v+(i>18?(i-18)*.5:0),1,h,on?'#2acfa2':'#fc4e43')
 }
 glint(x+14,y-49,5)
}
function bell(x,y,t){
 stamp(x,y,()=>{
  box(-26,-83,52,8,'#f26936',ink,2)
  box(-23,-75,6,75,'#ffcf72');box(18,-75,6,75,'#ffcf72')
  for(let j=0;j<4;j++)for(let i=0;i<2;i++)r(-10+5*j,-81+3*i,5,3,(j+i)%2?ink:white)
  r(-1,-75,3,16,ink)
  stamp(sin(t*5)*2,-44,()=>{
   oval(0,8,5,5,ink);oval(0,8,3,3,gold)
   oval(0,-4,12,13,ink);oval(0,-4,10,11,gold)
   r(-12,-3,25,11,ink);r(-10,-4,21,9,gold);r(-8,-8,4,11,'#fff3ac')
   box(-15,3,31,6,'#ff9a25',ink,2)
  })
  label('终点',0,-23,11,white,ink)
 })
}
function trackStart(cMain,w,h,top,t,hero,title){
 r(0,224,w,h,'#e16742');r(0,225,w,4,'#ffbe76')
 for(let j=0;j<10;j++){
  const y=222+j*18
  r(0,y,w,2,'#fff0be')
  for(let i=0;i<w/45;i++)r((i*45+23*j+9000-t*37%45)%w,y+10,14,1,'#ff9b60')
 }
 if(h-top>328){const v=cMain.createLinearGradient(0,280,0,h-top);v.addColorStop(0,'#84253300');v.addColorStop(1,'#772847');r(0,280,w,h-top-280,v)}
 const tall=h>365
 const s=2,gap=clamp(w*.28,119,189)
 for(const d of [-1,1]){
  const cx=w/2+d*gap,y=237
  for(let j=0;j<7;j++){
   const u=(t*2+j/7)%1
   r(cx+d*(21+u*43),y-3-j*5,round(14*(1-u)),2,white)
  }
  oval(round(cx),y,round(12*s),5,'#853a4280')
  person(cx,y,t*1.13+(d===1?2:0),d===-1?hero:1-hero,-d,'run',s)
 }
 const size=Math.min(1,w/374)
 const yy=round((tall?-top*.6:0)+(tall?8:10)+sin(t*2.2)*1.6)
 const span=round(title.width*size)
 cMain.drawImage(title,round(w/2-span/2),yy,span,round(title.height*size))
 for(const d of [-1,1]){
  const x=w/2+d*span*.423
  glint(x,yy+58+sin(t*4+d)*5,4,'#fffcb0')
  glint(x+d*9,yy+47+sin(t*4+d)*5,2,white)
 }
 plane(w/2+span*.438,yy+14+sin(t*4)*2,1,1)
 for(let i=0;i<14;i++){
  const x=(t*19+i*103)%(w+10),y=(t*12+i*51)%(top+240)-top
  stamp(x,y,()=>{r(0,0,4,2,i%2?'#ffd535':'#c4ec5b');r(3,-1,3,2,'#ffec8e')})
 }
}
export function painter(canvas){
 const c=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
 let w,h,top,back,title=logo(),last=-2,cam=0,shakes=0
 let particles=[]
 function resize(){
  const scale=Math.min(innerHeight/288,innerWidth/356)
  w=canvas.width=round(innerWidth/scale);h=canvas.height=round(innerHeight/scale)
  top=round((h-288)*.54)
  document.documentElement.style.setProperty('--u',scale+'px')
  c.imageSmoothingEnabled=false
 }
 function event(kind,x,y,value){
  if(kind==='ouch'||kind==='clang')shakes=.2
  if(kind==='back'){cam=Math.max(0,x-.32*w);particles=[]}
  const color=({pop:'#ff8145',crumble:'#ffe0e8',spring:'#b4f648',heal:'#f74b6c',double:'#82e3ff',ouch:'#ff6952',save:'#40ffac',dash:'#77ddff'})[kind]||'#ffe270'
  const count=kind==='win'||kind==='break'?70:kind==='note'?4:kind==='land'||kind==='jump'?3:15
  if(kind==='boss')return
  for(let i=0;i<count;i++){
   const dx=(Math.random()-.5)*135,dy=-Math.random()*145
   particles.push({x,y,dx,dy,t:count>50?1.5:.25+Math.random()*.32,color:i%3?color:white})
  }
  if(['star','heal','pop','save'].includes(kind))particles.push({x,y:y-6,dx:0,dy:-37,t:.7,color:white,text:{star:'★ +300',heal:'♥ +1',pop:'+'+100*(value||1),save:'已存档'}[kind]})
 }
 function paint(game,hero,t,dt,special){
  const n=game?game.map.n:-1
  if(last!==n){
   back=scenery(Math.max(0,n),n===-1);last=n;particles=[];cam=0
  }
  pen(c);c.save();c.translate(0,top)
  if(!game){
   back(c,w,h,top,0,t);trackStart(c,w,h,top,t,hero,title)
   c.restore();return
  }
  const {map,p,arena}=game
  const target=game.lock?arena-w/2:clamp(p.x-w*.32,0,map.end-w*.62)
  cam+=clamp((target-cam)*(1-Math.exp(-dt*9)),-32,32)
  cam=clamp(cam,Math.max(0,p.x-w+70),Math.max(0,p.x-39))
  const left=round(cam)
  back(c,w,h,top,left,t)
  if(n===1)for(let j=0;j<w/390+1;j++){
   const u=136+390*j-((left*.54+92)%390)
   box(u,75,4,11,navyColor);oval(round(u),85,round(2+26*abs(sin(t*12))),2,'#386679');oval(round(u),86,5,4,navyColor)
  }
  c.translate(-left,0);shakes=Math.max(0,shakes-dt)
  if(shakes>0)c.translate(round(sin(t*101)*shakes*10),round(cos(t*91)*shakes*10))
  const near=x=>x>=left-70&&x<=left+w+70
  r(left,250,w,h,'#16284c')
  for(let j=Math.floor(left/14)*14;j<left+w;j+=14){
   const hh=sin(t*4+j)*2
   r(j,241+hh,14,9,'#316980');r(j,241+hh,14,2,'#8ee8ed')
   r(j+3,246+hh,7,1,'#6cc3d7')
  }
  for(const l of map.platforms)if(l.x+l.w>left-20&&near(Math.max(l.x,left)))platform(l,n,game.time,h)
  if(h>375){
   const v=c.createLinearGradient(0,263,0,h-top)
   v.addColorStop(0,'#13214300');v.addColorStop(.68,'#112345');r(left,263,w,h-top-263,v)
   for(let j=0;j<37;j++)glint(left+(1249*j)%w,300+(57*j)%(h-top-270),1,'#ffe48145')
  }
  for(const a of map.signs)if(near(a.x)){
   box(a.x-3,a.y-38,6,38,'#efad63')
   const width=a.text.length*10+27
   box(a.x-width/2,a.y-48,width,21,'#245078',ink,2);r(a.x-width/2+2,a.y-46,width-4,1,'#78d3ed')
   label(a.text+' ›',a.x,a.y-37,10,white)
  }
  for(const a of map.jets)if(near(a.x)){
   box(a.x-26,a.y-6,52,8,'#43cbd6',ink,2)
   for(let k=0;k<25;k++){
    const f=(t*1.3+k*.473)%1
    c.globalAlpha=1-f
    oval(round(a.x+17*sin(k*7.24+t)),round(a.y-109*f),3+round(6*f),4,'#e0ffff')
   }
   c.globalAlpha=1
   for(let k=0;k<3;k++)for(const d of [-1,1]){
    const v=a.y-22-k*26+sin(t*7)*4
    line(a.x,v,a.x+d*7,v+6,'#146189',4);line(a.x+1,v,a.x+1+d*7,v+6,white,2)
   }
  }
  for(const a of map.cones)if(near(a.x)){
   for(let j=0;j<a.w;j+=16){
    const x=a.x+j
    for(let k=0;k<18;k++){
     const size=round(k*.37)
     r(x+7-size,a.y-18+k,3+size*2,1,ink)
     if(k>1)r(x+8-size,a.y-18+k,1+size*2,1,k>=8&&k<12?white:'#ff4e35')
    }
    r(x,a.y-3,16,3,ink)
   }
  }
  if(near(map.flag))pennant(map.flag,224,t,game.checkpoint)
  if(near(map.end)&&(!game.lock||game.defeated))bell(map.end,224,t)
  for(const a of map.notes)if(!a.got&&near(a.x))note(a.x,a.y+2*sin(t*5+a.x),.88)
  for(const a of map.stars)if(!a.got&&near(a.x)){
   const y=a.y+sin(t*4)*3
   oval(round(a.x),round(y),17,17,'#ffea6c44');star(a.x,y,1.13)
   glint(a.x+13*sin(t*4),y-13*cos(t*4),3)
  }
  for(const a of map.snacks)if(!a.got&&near(a.x)){
   stamp(a.x,a.y+sin(t*6)*2,()=>{
    box(-9,-4,19,9,'#fb4662');box(-6,-7,13,15,'#fb4662')
    r(-7,-4,14,8,'#fb4662');r(-6,-5,4,2,'#ffd7a6');r(-5,-9,5,3,'#a7df3a')
    r(-1,-4,3,9,white);r(-4,-1,9,3,white)
   })
  }
  for(const e of map.foes)if(!e.dead&&near(e.x))foe(e,t)
  if(game.boss){
   const b=game.boss
   if(b.guard>0&&Math.floor(t*14)%2)c.globalAlpha=.46
   clockwork(b.x,b.y,t,b.phase===1);c.globalAlpha=1
   game.shots.forEach(a=>{oval(round(a.x),round(a.y),10,11,ink);oval(round(a.x),round(a.y),9,10,'#f14b44');note(a.x,a.y,.8)})
  }
  if(game.recover<=0){
   if(p.ground)oval(round(p.x),round(p.y),12,2,'#19234470')
   if(p.shield>0&&Math.floor(t*13)%2)c.globalAlpha=.53
   if(p.dash>0){
    for(let j=0;j<6;j++)r(p.x-p.dir*(26+j*6),p.y-j*4-4,-p.dir*26,2,j%2?white:'#3bcfff')
    plane(p.x,p.y-16,p.dir,1.9)
   }else{
    if(p.flap>.1||p.boost>.14)for(const d of [-1,1])plane(p.x+d*11,p.y-13,d,.84)
    if(abs(p.vx)>130&&p.ground&&sin(t*36)>.1)r(p.x-p.dir*11,p.y-3,-p.dir*6,2,white)
    person(p.x,p.y,p.ground&&abs(p.vx)>10?p.run*.006:t,hero,p.dir,!p.ground?p.vy<0?'rise':'fall':abs(p.vx)>10?'run':'idle',1,special)
   }
   c.globalAlpha=1
  }
  for(const a of particles){
   a.t-=dt;a.x+=a.dx*dt;a.y+=a.dy*dt
   if(a.text)label(a.text,a.x,a.y,11,white,ink)
   else{a.dy+=dt*351;r(a.x,a.y,3,3,a.color)}
  }
  particles=particles.filter(a=>a.t>0)
  c.restore()
 }
 resize();return {resize,paint,event}
}
const navyColor='#315275'
