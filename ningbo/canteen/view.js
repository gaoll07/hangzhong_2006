import {c,ink,paper,red,dark,teal,layer,grad,rect,path,oval,text,sparkle,student,aunt,wok,dish,bowl,steam,chef,star} from './art.js'
import {foods,full,students,guide,stationX,clamp,stampede} from './kitchen.js'
import {button,sound} from './menu.js'
import {lidIcon} from './room.js'
const {sin,cos,min,max,round,ceil}=Math
const yellow='#ffe562'
function bar(x,y,w,h,pct,color){
 rect(x-w/2,y-h/2,w,h,h/2,'#592e38',ink,2.5)
 if(pct>.04)rect(x-w/2+1,y-h/2+1,(w-2)*min(1,pct),h-2,h/2,color)
}
function hud(ui){
 const {g,geom:{w,tall,bar:h}}=ui,y=h/2-2
 rect(0,0,w,h,0,'#47263b',ink,4)
 rect(0,0,w,5,0,'#714251')
 rect(0,h-6,w,6,0,'#b94d31')
 const right=w-147,space=tall?right/3:174
 if(!tall)text('第 '+(g.level+1)+' 关   '+g.rules.name,24,y,24,'#ffecd2','',0,235,'left')
 const start=tall?0:max(272,w*.44-210)
 const clock=g.level===3?Math.floor(g.time):ceil(g.left)
 const remain=g.level===3?'跑掉 '+g.missed+'/5':'目标 '+g.rules.goal+' 份'
 const columns=[[g.training?'试做中':clock+' 秒',g.training?'首单不限时':g.level===3?'已坚持':'倒计时'],
  [g.served+' 份',remain],[String(g.score),g.chain>1?g.chain+' 连单':'得分']]
 columns.forEach(([val,label],i)=>{
  const x=start+(i+.5)*space
  if(i)rect(x-space*.5,y-20,2,40,1,'#a57369')
  const hurry=!i&&g.left<11
  text(label,x,y-(tall?16:15),tall?18:16,'#ffd5af','',0,space-8)
  text(val,x,y+11,28,hurry?'#ff7463':i===2?yellow:'#fff9e4','',0,space-8)
 })
 if(!tall&&w>1170&&g.level!==3)text('饿跑 '+g.missed+' 人',w-217,y,21,'#ffc79f')
 sound(ui,w-106,y-1,48)
 button(ui,'pause','暂停',w-41,y-1,48,48)
}
function halo(x,y,w,h,t){
 const a=2+sin(t*6)*2
 rect(x-w/2-a,y-h/2-a,w+2*a,h+2*a,17,'#ffe75f4b','#fffbe2',8)
 rect(x-w/2-a,y-h/2-a,w+2*a,h+2*a,17,null,'#ffab1b',4)
}
function badge(g,k,x,y){
 const p=g.players[g.active],idx=p.queue.indexOf(k)
 if(idx!==-1){
  oval(x,y,16,16,g.active?teal:red,ink,3)
  text(String(idx+1),x,y,21,'#fff')
 }else if(g.players.some(p=>p.near===k&&!p.queue.length)){
  const id=g.players.findIndex(p=>p.near===k)
  oval(x,y,16,16,id?teal:red,ink,3)
  text(id?'2P':'1P',x,y,16,'white')
 }
}
function window(ui,o,hint){
 const {geom:{w,pass,start,tall},g}=ui,t=g.anim,x=g.counter(o.i)*w
 const gap=(tall?w:w*.765)/g.orders.length,span=min(265,gap-13)
 const k=4+o.i,rate=o.remaining/o.patience,hot=rate<.27
 const food=full(o.recipe),tray=g.players.findIndex(p=>p.bag.reduce((m,k)=>m|1<<k,0)===o.recipe)
 const h=pass-start,sc=min((h-58)/106,span/122,1.37)
 const shift=sin(t*32)*o.bump*15
 const waiting=!o.react
 const angry=hot||g.rush?.i===o.i
 const face=o.react||(angry?'mad':rate<.5?'shout':'star')
 const left=max(0,.27-o.age)*3.7+max(0,.44-o.leave)*2.25*+!!o.react
 const jolt=sin(t*(angry?21:6)+o.i)*(angry?6:3)
 // Kids behind the railing, and a front pupil who jumps up with an empty bowl.
 if(h>252){
  for(let j=-1;j<=1;j++){
   student(x+j*gap*.288+sin(t*5+o.i)*6,pass-87+sin(j+t*8)*5,.8,
     (o.who+j*3+8)%12,t,j?'mad':'star','wave',.13*sin(j+t*9))
  }
 }
 for(let j=-1;j<=1;j+=2){
  const backX=x+j*min(gap*.318,100),size=min(sc*.87,gap/245)
  student(backX,pass+3-(sc-size)*56-sin(t*7+o.i+j)*7,size,(o.who+5+j)%12,t,hot?'mad':'shout','wave',j*.12)
 }
 rect(x-gap/2,pass-38,gap,11,0,'#905335',ink,2)
 rect(x-gap/2,pass-36,gap,4,0,'#f8cf85')
 student(x+shift,pass+13+jolt+left*108,sc,o.who,t,face,angry?'wave':'bowl',.055*sin(t*5+o.i))
 const ticketW=min(span-4,food.length*62+49),ty=start+38
 const ok=tray>=0&&waiting
 const color=ok?'#098273':hot?red:ink
 if(hint===k||ok)halo(x,ty,ticketW,65,t)
 rect(x-ticketW/2,ty-33,ticketW,66,13,'#c38455',ink,3)
 rect(x-ticketW/2,ty-34,ticketW,62,13,ok?'#d1ffd9':'#fffae6',color,3.6)
 const step=min((ticketW-15)/food.length,62)
 food.forEach((f,j)=>{
  const u=x+(j-(food.length-1)/2)*step
  dish(f,u,ty-7,step/81)
  if(g.players[g.active].bag.includes(f))layer(u+step*.32,ty+5,.85,()=>{
   oval(0,0,11,11,teal,ink,2);path('M-5 0L-1 4L6 -4',null,'white',3)
  })
 })
 bar(x,ty+21,ticketW-19,11,rate,g.calm?'#42caff':hot?'#ff5845':rate<.55?'#ffba31':'#66d868')
 if(hot&&waiting)text('!',x+sc*46,pass-67+jolt,41,red,'#ffffda',5)
 // Cover feet with the counter edge. The visible nameplate is also a large delivery target.
 rect(x-gap*.5,pass-12,gap,32,0,'#ffcd84')
 rect(x-gap*.5,pass-12,gap,3,0,'#ffeac1')
 const name=o.react==='happy'?'开吃啦！':o.react==='sad'?'饿跑了！':ok?(g.team?(tray+1)+'P · ':'')+'快出餐！':students[o.who]
 const width=min(span-2,217),tag=ok?teal:hot?red:dark
 if(hint===k)halo(x,pass+3,width,39,t)
 rect(x-width/2,pass-14,width,38,13,tag,ink,3)
 text((o.i+1)+' 窗   '+name,x,pass+4,21,ok?yellow:'white','',0,width-12)
 badge(g,k,x+width/2-4,pass-16,t)
 ui.hit('win'+o.i,(o.i+1)+'号窗 '+students[o.who]+' 要'+food.map(f=>foods[f].name).join('、'),x,(pass+start+40)/2,gap,h+40)
}
function talk(str,x,y,w,maxLen,sz=19){
 const mid=Math.ceil(str.length/2)
 const line=str.length<=maxLen?[str]:[str.slice(0,mid),str.slice(mid)]
 const h=sz*line.length+19
 rect(x-w/2,y-h/2,w,h,12,'#fff8d9',ink,3)
 line.forEach((a,i)=>text(a,x,y+(i-(line.length-1)*.5)*(sz+3)-1,sz,ink,'',0,w-14))
}
function boss(ui){
 const {geom:{w,tall,pass,start,bar:height},g}=ui,t=g.anim
 const alarm=!!g.rush,mode=alarm?'angry':g.voiceTime>0?g.mood:'stern'
 const str=alarm?g.rush.count>1?'还有 '+g.rush.count+' 人！连敲！':'有人插队！敲盆！':g.voiceTime>0?g.voice:g.training?'第一单慢慢来，莫慌！':g.calm?'我看哪个敢动！':'莫挤！饭管够！'
 const span=.235*w,x=tall?w-84:w-span/2,y=tall?(height+start)/2:pass+4
 const bw=tall?147:min(194,span-25)
 if(tall){
  rect(0,height,w,start-height,0,alarm?'#fa6149':'#f39a52',ink,3)
  aunt(90,y+4,.64,t,mode)
  talk(str,w/2-15,y,w-311,11,21)
  ui.hit('aunt','让大妈敲盆',(w-160)/2,y,w-160,110)
 }else{
  rect(w-span,start-2,span,pass-start+45,0,alarm?'#ee5a42':'#ffb34c',ink,4)
  const scale=min(1.18,(pass-start-32)/149)
  aunt(x+22,pass-20-70*scale,scale,t,mode)
  talk(str,x,pass+87,min(span-16,285),11,19)
  ui.hit('aunt','让大妈敲盆',x,(pass+start)/2,span,pass-start)
 }
 if(alarm)halo(x,y,bw+3,55,t)
 button(ui,'clang',alarm?'敲盆 '+ceil(g.rush.left)+'s':g.calm?'镇场中':'敲盆',x+14,y,bw-30,48,alarm?'red':'gold',23)
 lidIcon(x-bw*.5+15,y,t,1.18)
}
function kettle(ui,p,hint){
 const {geom:{w,pan,tall},g}=ui,t=g.anim
 const i=p.id,x=w*stationX(i,g.size),f=foods[i],mode=p.mode,step=w/g.size
 const hot=mode==='ready',fire=mode==='cooking',burn=mode==='burnt'
 const width=min(step-13,245),s=min(1.22,width/122)
 const action=hot?'装盘':fire?'炒制中':burn?'刷锅':i?'开炒':'盛饭'
 const warn=hot&&g.rules.grace-p.elapsed<=3
 const color=warn||burn?red:hot?'#078875':fire?'#c45627':dark
 if(hint===i||hot)halo(x,pan+8,width,123,t)
 rect(x-width/2,pan-51,width,123,14,'#9b5442',ink,3)
 rect(x-width/2,pan-54,width,119,14,grad(pan-54,96,hot?'#eeffca':'#fffbe1',hot?'#90e4aa':'#ffcb76'),ink,3)
 oval(x,pan+15,width*.36,11,'#ac64374f')
 if(i){
  wok(x-5,pan-5,s,i,mode,t)
  if(hot||fire)steam(x,pan-23,t,s)
  if(burn)for(let j=0;j<4;j++){
   const v=(t*1.5+j*.26)%1
   oval(x+sin(v*4+j)*18,pan-24-v*35,8+v*6,8+v*6,'#39253388')
  }
 }else{bowl(x,pan-6,s*1.14);steam(x,pan-23,t,.8)}
 if(fire||hot&&!g.training)bar(x,pan+19,width-18,12,hot?1-p.elapsed/g.rules.grace:p.elapsed/f.time,warn?'#ff5e3c':hot?'#73e485':'#ffb429')
 rect(x-width/2+1,pan+27,width-2,39,10,color,ink,2.5)
 const label=f.name+(width<143?' ':' · ')+action
 text(label,x,pan+46,22,hot?yellow:paper,'',0,width-9)
 if(!tall)text(String(i+1),x-width/2+18,pan-34,19,'#79492c')
 if(hint===i){
  layer(x-width/2+22,pan-35+4*sin(t*6),.88,()=>{
   path('M-9 -20H9V-2H18L0 18L-18 -2H-9Z','#ffda36',ink,3.4)
  },-.36)
 }
 badge(g,i,x+width/2-16,pan-35,t)
 ui.hit('pot'+i,label,x,pan+7,step,134)
}
function floor(ui){
 const {geom:{w,top,base,pan,pass,tall},g}=ui,t=g.anim
 const s=min((top-pass-43)/128,1.12)
 const pos=p=>[p.x*w,top+(base-top)*p.y]
 const p=g.players[g.active]
 if(p.queue.length){
  c.save();c.beginPath();c.moveTo(...pos(p))
  for(const k of p.queue){
   const dest=g.locate(k)
   c.lineTo(...pos(dest));c.lineTo(dest.x*w,dest.y?pan-48:pass+36);c.moveTo(...pos(dest))
  }
  c.setLineDash([3,11]);c.lineDashOffset=-t*35
  c.strokeStyle='#fffad5';c.lineWidth=6;c.stroke();c.restore()
 }
 g.players.forEach((p,id)=>{
  let [x,y]=pos(p)
  if(g.team&&Math.abs(p.x-g.players[1-id].x)*w<80*s&&Math.abs(p.y-g.players[1-id].y)<.45)x=clamp(x+(id?36:-36)*s,s*40,w-s*40)
  chef(x,y,s,id,p,t)
 })
 if(g.rush){
  const {i,ttl,left}=g.rush,progress=(ttl-left)/ttl
  const end=g.counter(i)*w,from=i?0:w
  const x=from+(end-from)*min(1,progress*1.8)
  const y=pass+max(0,top-pass-5)-Math.abs(sin(t*9))*13
  for(let j=0;j<5;j++)rect(x+(i?-106:27),y-68+j*13,33+25*sin(t*16+j),4,2,'#fffaaf')
  for(let j=g.rush.count-1;j>=0;j--){
   student(x+(i?-1:1)*j*54,y,.78,(7+g.wave+j)%12,t,'mad','run',i?.26:-.26,i?1:-1)
  }
  text(stampede[g.rush.excuse],clamp(x+(i?120:-120),103,w-103),y-44,23,red,'#fff8d1',7)
 }else if(g.call){
  const u=g.counter(g.call.i)*w,z=clamp(u,136,tall?w-136:w*.765-139)
  const x=Math.abs(z-p.x*w)<172&&top-pass<182?(p.x>.5?145:(tall?w:w*.765)-145):z
  talk(g.call.text,x,pass+85,264,13,18)
 }
 if(g.shout>0){
  const f=g.shout/1.25,scale=.76+f*.4,x=tall?w/2:w*.55
  layer(x,pass+99,scale,()=>{
   c.globalAlpha=min(1,f*4)
   text('哐！排队！',0,6,54,ink,paper,14)
   text('哐！排队！',0,1,54,yellow,ink,8)
   for(const d of [-1,1])sparkle(d*133,2,2)
  },-.11)
 }
}
function footer(ui,hint,msg){
 const {g,geom:{w,h,footer,tall}}=ui
 const y=h-footer+(tall?42:35),split=tall?w/g.players.length:g.team?238:298
 g.players.forEach((p,i)=>{
  const x=i?tall?split:w-split:0
  const size=min((split-54)/3,tall?87:75)
  if(g.team){
   if(g.active===i)rect(x+4,y-30,split-8,60,14,i?'#057568':'#b43d2f',yellow,3)
   ui.hit('tray'+i,'切换到 '+(i+1)+'P',x+split/2,y,split,62)
  }
  text(g.team?i?'2P':'1P':'餐盘',x+29,y,20,i?'#82f3da':'#ffe3ae')
  for(let j=0;j<3;j++){
   const u=x+54+size*(j+.5)
   rect(u-size/2+3,y-25,size-6,50,13,'#724f58','#92665c',2)
   if(j<p.bag.length)dish(p.bag[j],u,y,size/84)
   else oval(u,y,4,4,'#cba485')
  }
 })
 const bx=tall?w-92:w-(g.team?321:95)
 const by=tall&&g.team?h-30:y-2
 if(hint===-2)halo(bx,by,133,49,g.anim)
 button(ui,'undo','撤回',bx,by,130,43,'cream',21)
 const x=tall?g.team?(w-180)/2:w/2:(split+bx-73)/2
 const width=tall?g.team?w-200:w-25:bx-86-split
 text(msg,x,tall?h-30:y,tall?23:22,hint!==null?yellow:'#fff6df','',0,width)
}
export function gameView(ui){
 const [hint,msg]=guide(ui.g)
 const {g,geom:{w,h,pass,pan}}=ui
 hud(ui)
 // Clip leaping and departing students at the edge of the serving hatch.
 c.save();c.beginPath();c.rect(0,ui.geom.start,w,pass+32-ui.geom.start);c.clip()
 for(const o of g.orders)window(ui,o,hint)
 c.restore()
 boss(ui)
 floor(ui)
 for(const pan of g.pans)kettle(ui,pan,hint)
 footer(ui,hint,msg)
 for(const e of ui.pop){
  const life=g.anim-e.born
  const x=w*(e.k<4?stationX(e.k,g.size):g.counter(e.k-4))
  const y=(e.k<4?pan-42:pass-28)-life*51
  layer(x,y,min(1,life*9+.5),()=>{
   c.globalAlpha=min(1,(1-life)*3)
   text(e.label,0,0,27,e.good?yellow:'#ff9f81',ink,7)
   for(const d of [-1,1])sparkle(d*63,0,.86)
  })
 }
 if(g.flash>0)rect(0,0,w,h,0,'rgba(255,109,37,'+g.flash*.61+')')
}
