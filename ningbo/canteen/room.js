import {c,ink,paper,dark,pen,layer,grad,rect,path,oval,text,clock,sparkle,student,aunt,wok,dish,bowl,ribbon,ladle,steam} from './art.js'
const {sin,cos,PI}=Math
export function geometry(w,h){
 const tall=w<900
 const bar=tall?77:68
 const start=tall?bar+112:bar+4
 const pass=Math.round(tall?start+(h-start)*.305:Math.min(h*.383,295))
 const footer=tall?132:70
 const pan=h-footer-(tall?82:76)
 const top=pass+Math.min(200,(pan-pass)*.555),base=pan-68
 return {w,h,tall,bar,start,pass,pan,top,base,footer}
}
function tile(w,h,color,grout,s,skew=0){
 rect(0,0,w,h,0,color)
 for(let y=0;y<h;y+=s){
  rect(0,y,w,2,0,grout)
  for(let x=-s;x<w+s;x+=s){
   const u=x+skew*(y/s%2)
   rect(u,y,2,s,0,grout);rect(u+2,y+2,s-3,2,0,'#fff5')
   if((x/s+y/s)%4===0)rect(u+2,y+2,s-2,s-2,0,'#ffffff18')
  }
 }
}
function windowFrame(x,y,w,h){
 rect(x-4,y-4,w+8,h+14,6,'#36626b')
 rect(x,y,w,h,2,grad(y,h,'#63c9df','#fff7bf'),'#fcedb6',6)
 for(let k=0;k<3;k++){
  oval(x+50+w*.31*k,y+h-35,w*.17,39,'#7abd78')
  oval(x+49+w*.31*k,y+h-18,w*.15,34,'#459d71')
 }
 rect(x+4,y+h*.68,w-8,h*.32,0,'#ffa778')
 for(let i=0;i<w/28-1;i++)rect(x+7+i*28,y+h*.74,20,h*.23,0,'#8cc7c6')
 for(let i=0;i<3;i++)rect(x+i*w/3,y,7,h,0,paper)
 rect(x,y+h*.35,w,6,0,paper)
 rect(x-11,y+h,w+22,10,4,'#ffecbd',dark,3)
}
function bench(x,y,s){
 layer(x,y,s,()=>{
  for(const d of [-1,1]){
   rect(-49,d*40-10,98,16,6,'#b44c30',dark,3)
   rect(-49,d*40-12,98,11,5,'#ff8e47',dark,2)
  }
  rect(-55,-23,110,55,6,'#8e693e',dark,3)
  rect(-55,-28,110,53,6,'#ffe79b',dark,3);rect(-50,-24,101,4,2,'#fff7df')
  oval(34,4,8,9,'#fb7749',dark,2)
  oval(34,-1,8,6,'#ad4e36')
 })
}
function canteen(g){
 const {w,h,pass,pan,footer,start}=g
 tile(w,h,'#8bc7b7','#6ca5a0',53,26)
 rect(0,0,w,start+56,0,grad(0,start+55,'#cf643d','#ffbb68'))
 for(let i=0;i<w;i+=114){
  rect(i,start-20,53,53,10,'#ecad68','#d98b50',3)
  rect(i+2,start-20,53,5,2,'#ffe6a4')
 }
 for(let i=0;i<w;i+=146)bench(i+70,start+75,.91)
 rect(0,start,w,pass-start,0,'#61394c33')
 // Metal edging and varnished service counter.
 rect(-9,pass-19,w+18,62,8,'#934535',ink,4)
 rect(-9,pass-24,w+18,47,8,grad(pass-24,47,'#f7aa62','#ffdb96'),ink,4)
 rect(0,pass+20,w,6,0,'#ffedb2')
 rect(0,pass+31,w,4,0,'#bd5f39')
 for(let i=0;i<w;i+=65)oval(i,pass+34,3,3,'#733037')
 rect(0,pass+45,w,10,0,'#25566938')
 // Worn paint and a dashed keep-clear line in the kitchen.
 for(let x=2;x<w;x+=45)rect(x,pass+62,28,5,1,'#ffef9f9c')
 if(pan-pass>325){
  const y=pass+(pan-pass)*.44
  layer(w/2,y,1,()=>{
   c.globalAlpha=.47
   oval(0,0,133,63,null,'#fffbcf',5)
   oval(0,0,123,55,null,'#fffbcf',2)
   text('航 中 食 堂',0,-9,30,'#fffbcf')
   text('★   2 0 0 6   ★',0,22,19,'#fffbcf')
   for(const d of [-1,1])layer(0,0,1,()=>{
    for(let j=0;j<3;j++)rect(145,j*12-12,65-j*16,6,2,'#fffbcf')
   },0,d)
  })
 }
 rect(0,pan-56,w,h-pan+56,0,'#c5ad87',ink,4)
 rect(0,pan-50,w,90,0,grad(pan-50,90,'#fff4cc','#e9d6ab'))
 rect(0,pan-46,w,6,0,'#fffff1')
 rect(0,pan+40,w,50,0,'#c48b60')
 rect(0,h-footer,w,footer,0,grad(h-footer,footer,'#513347','#322133'))
 rect(0,h-footer,w,3,0,ink)
}
function dining(g){
 const {w,h,tall}=g
 const y=h*(tall?.56:.68)
 tile(w,h,'#f8d697','#eab979',72,36)
 windowFrame(25,y-256,w*.37,208);windowFrame(w*.62,y-256,w*.35,208)
 for(let d=0;d<2;d++){
  const u=d?w-79:79
  rect(u-51,y-245,102,140,4,'#ffe7a3','#ac633a',4)
  rect(u-46,y-239,92,38,0,'#dd4938')
  text(d?'节约粮食':'文明排队',u,y-219,19,paper)
  for(let k=0;k<5;k++)rect(u-35,y-186+k*13,62-k%2*12,5,2,'#bd9259')
 }
 rect(0,y-54,w,h,0,'#51a89e')
 for(let i=0;i<w;i+=135)bench(i,y,.88)
 for(let i=0;i<6;i++)rect(i*w/5,0,3,h,0,'#8d462b1c')
 // Radial print, like an old enamel sign.
 const cx=w*.5,cy=tall?h*.28:h*.40
 const glow=c.createRadialGradient(cx,cy,12,cx,cy,w*.73)
 glow.addColorStop(0,'#fff5a6');glow.addColorStop(.53,'#ffcc57c4');glow.addColorStop(1,'#eb522011')
 rect(0,0,w,h,0,glow)
 layer(cx,cy,1,()=>{
  for(let i=0;i<25;i++)layer(0,0,1,()=>path('M0 0L-90 -1400L87 -1400Z','#fff5c842',null),i*PI*2/25)
 })
 rect(0,0,w,16,0,'#9a3929')
 for(let i=0;i<w+29;i+=60){
  rect(i-16,0,61,48,17,i%120?'#f04b32':'#fff1b0',ink,3)
  rect(i-15,0,59,26,0,i%120?'#fc6941':'#ffefbc')
  rect(i-14,20,55,6,3,'#ffffff44')
 }
 rect(0,0,w,9,0,'#c24a30')
}
export function background(g,home,scale){
 const sprite=document.createElement('canvas')
 sprite.width=Math.round(g.w*scale);sprite.height=Math.round(g.h*scale)
 const was=c,ctx=sprite.getContext('2d')
 ctx.scale(scale,scale);pen(ctx)
 if(home)dining(g);else canteen(g)
 pen(was);return sprite
}
function heading(y,s){
 layer(0,y,s,()=>{
  c.transform(1,0,-.12,1,0,0)
  const title='抢饭啦!'
  const row=(dy,fill,edge,stroke)=>text(title,0,dy,111,fill,edge,stroke,403)
  row(10,paper,paper,30);row(-2,paper,paper,30)
  row(11,ink,ink,22);row(0,ink,ink,22)
  row(6,'#d83027','#ae3228',11);row(0,ink,ink,10)
  row(-2,'#fff4bd','#fff7b6',2.4)
  row(0,grad(-51,96,'#fffbe6','#fff8b2','#ffd64a','#ff9821'),null,0)
 },-.057)
}
export function introScene(g,t){
 const {w,h,tall}=g
 const y=h*(tall?.626:.725)
 const cap=tall?Math.min(1.16,w/536):Math.min(h/600,w/1000,1.3)
 const logoY=tall?Math.max(189,h*.238):h*.35
 for(let i=0;i<w/77+1;i++){
  const x=30+i*77
  student(x,y+39+sin(t*10+i)*7,.94,i%11,t,i%2?'star':'shout',i%2?'bowl':'wave',sin(t*4+i)*.09)
 }
 const hero=tall?Math.min(w/245,h/404):Math.min(w/404,h/225)
 student(w*.16,y+13,hero*.73,5,t,'shout','wave',-.19)
 student(w*(tall?.31:.19),y+10,hero,1,t,'star','bowl',-.11+sin(t*2.4)*.036)
 aunt(w*(tall?.738:.85),y-hero*47,hero*.91,t,sin(t*2.5)>-.68?'angry':'stern')
 if(tall&&h>1050){
  layer(w*.242,h*.364,1,()=>{
   rect(-97,-23,194,48,22,'#fff9dc',ink,3)
   path('M35 22L52 40L55 22','#fff9dc',ink,3)
   text('阿姨！手莫抖！',0,0,23)
  },-.1)
 }
 const width=w/2
 for(let i=0;i<19;i++){
  const a=i*7+t*.15,x=width+cos(a)*width*(.5+.4*sin(i)),py=logoY+sin(a)*136+sin(i*t*.1)*14
  sparkle(x,py,.8+.35*sin(t*3+i),'#fffdea')
 }
 rect(-8,y-5,w+16,h,0,grad(y,h-y,'#ffe3a5','#e9864c','#9e442b'),ink,6)
 for(let i=0;i<6;i++)rect(0,y+14+i*51,w,3,0,'#b958383d')
 for(const d of [-1,1])layer(d===1?w:0,y,1,()=>{
  const a=tall?.85:cap
  dish(d===1?1:2,35*a,43*a,1.68*a)
  bowl(29*a,119*a,1.65*a)
  if(!tall){wok(147*a,99*a,1.85*a,d===1?2:1,'cooking',t);steam(147*a,82*a,t,1.7*a)}
 },0,-d)
 layer(w*.5,logoY+sin(2.6*t)*2,cap,()=>{
  heading(0,1)
  ribbon(0,-93,.94,'航中食堂  ·  2006')
  for(const d of [-1,1]){sparkle(189*d,-59,1.45,'#fff');sparkle(202*d,-68,.6)}
 })
}
export function lidIcon(x,y,t,s=1){layer(x,y,s,()=>{
 oval(0,1,17,12,'#7b99a1',ink,2);oval(0,-3,17,8,'#c5dde1',ink,2)
 rect(-4,-14,9,7,3,'#ff5825',ink,2)
 ladle(10,-2,.24,.52+sin(t*5)*.25)
})}
