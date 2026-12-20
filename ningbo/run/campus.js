import {pen,r,box,oval,line,stamp,ink,white,gold,label,glint} from './sprites.js'
const {sin,cos,round}=Math
export function random(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
let rand=random(2006)
const int=n=>Math.floor(rand()*n)
export function sheet(w,h,draw){
 const el=document.createElement('canvas')
 el.width=w;el.height=h
 const ctx=el.getContext('2d',{willReadFrequently:true})
 pen(ctx);draw(ctx);return el
}
// Rounded clusters with a rim of sunlight and little square flecks.
function leaves(x,y,a,b,colors){
 oval(x,y,a,b,colors[0])
 for(let k=0;k<3;k++){
  for(let j=0;j<a*.8;j++){
   const u=rand()*2-1
   const X=x+u*a*.92,Y=y-b*((k-1)*.37+.25)+b*(rand()-.56)*.58+b*u*u*.35
   oval(round(X),round(Y),3+int(6),3+int(5),colors[k+1])
   if(k===2){r(X-3,Y-5,4,2,colors[4]);r(X+2,Y-7,2,2,colors[4])}
  }
 }
}
const lime=['#14536a','#187164','#37a45c','#77c953','#c8e864']
const pine=['#153c58','#14605d','#1a8864','#4bb365','#97d76b']
const mist=['#306678','#438b86','#64ae7b','#8bc671','#c1db71']
function tree(x,y,h,distant=false){
 const pal=distant?mist:pine
 r(x-4,y-h+15,9,h-14,'#434056');r(x,y-h+15,3,h-15,'#956051')
 line(x,y-h*.43,x-20,y-h*.7,'#514050',4);line(x+1,y-h*.51,x+20,y-h*.8,'#514050',4)
 leaves(x-14,y-h+25,17,15,pal);leaves(x+14,y-h+21,18,19,pal);leaves(x,y-h,22,21,distant?mist:lime)
}
function fir(x,y,h){
 r(x-2,y-h,5,h,'#4a4550')
 for(let i=0;i<8;i++){
  const w=21-i*2,d=y-h*(.22+i*.104)
  for(let j=0;j<=14;j++){
   const a=round((14-j)*w/14)
   r(x-a,d-j,a*2,2,pine[1]);r(x-a,d-j,a,1,pine[2])
   if(j%4===1)r(x-a,d-j,Math.max(a-4,2),2,pine[3])
  }
 }
}
export function planter(x,y,w=44){
 box(x+3,y-11,w-6,12,'#bb5334','#67384a')
 r(x+6,y-8,w-14,6,'#df7f44');box(x,y-14,w,6,'#fc9d55','#67384a')
 r(x+3,y-13,w-6,1,'#ffc87a')
 for(let i=4;i<w-3;i+=5){
  const u=x+i,h=y-16-int(6)
  r(u,h,2,y-h-13,'#175046');oval(u-2,y-17,3,3,'#4e9a40');r(u-3,y-19,3,2,'#a0cd38')
  oval(u,h-2,2,3,int(2)?'#ff4756':'#ffe15f');r(u,h-3,2,1,'#fff5bd')
 }
}
function rail(x,y,w,h=10,col='#526880'){
 r(x,y,w,2,col);r(x,y+h-2,w,2,col)
 for(let i=0;i<w;i+=5)r(x+i,y,1,h,col)
}
function windowPane(x,y,w=22,h=19){
 box(x,y,w,h,'#b2e4ea','#637689')
 r(x+2,y+2,w-4,h-4,'#5988a0')
 r(x+2,y+2,w-4,3,'#3c667f');r(x+2,y+h-6,w-4,4,'#73b4c5')
 for(let k=0;k<w/3;k++)r(x+2+k*2,y+h-5-2*k,5,2,'#8acce0')
 r(x+1,y+6,w-2,1,'#d7f3e9');r(x+Math.floor(w/2),y+1,2,h-2,'#d7f3e9')
}
function building(x,y,w,f=3,pink=false){
 const lit=pink?'#ed9981':'#ffebbf',shade=pink?'#bc6467':'#d8a17f'
 r(x+3,y,w-6,f*30+5,shade);r(x,y,w,5,lit);r(x+3,y+5,w-6,3,shade);r(x,y,w,2,'#fff4dd')
 for(let j=0;j<f;j++){
  const yy=y+8+j*30
  r(x+3,yy,w-6,24,lit)
  for(let k=0;k<Math.floor((w-8)/26);k++)windowPane(x+7+26*k,yy+2,22,20)
  r(x+1,yy+24,w-2,3,'#fff1d9')
  for(let i=0;i<w;i+=56)r(x+4+i,yy-3,3,27,'#e3ae99')
 }
}
function school(x,y){
 const roof=y-99
 building(x-211,y-124,140,4,true);building(x+71,y-124,140,4,true)
 building(x-170,y-103,114,4);building(x+56,y-103,114,4)
 r(x-105,roof+9,210,92,'#b96164')
 r(x-99,roof+8,198,84,'#d88276')
 rail(x-99,roof-8,198,16,'#50717d')
 r(x-105,roof+6,210,5,'#fff3d3');r(x-104,roof+10,208,2,'#fbad86')
 for(let j=0;j<3;j++)for(let k=0;k<24;k++)r(x-96+8*k+j%2*3,roof+14+j*6,7,5,'#e58e7c')
 for(const [i,ch] of Array.from('遵义航天中学').entries()){
  const xx=x-71+28*i
  label(ch,xx+1,roof+24,16,'#713843','#994342');label(ch,xx,roof+22,16,'#ffe19b')
 }
 r(x-102,roof+34,204,4,'#fff3d6');r(x-98,roof+38,196,21,'#406779')
 for(let k=0;k<8;k++)windowPane(x-96+k*24,roof+38,24,19)
 r(x-102,roof+57,204,4,'#fff2d5');r(x-104,roof+61,208,2,'#b66960')
 for(const s of [-1,1]){
  r(x+s*83-14,roof+62,28,38,'#fff1d1')
  r(x+s*83-11,roof+63,22,37,'#ffc99a')
 }
 r(x-67,roof+63,134,37,'#395068');r(x-60,roof+65,120,8,'#243e5d')
 r(x-48,roof+75,96,24,'#87acb7')
 for(let j=-48;j<49;j+=16)r(x+j,roof+75,3,24,'#f6d99d')
 box(x-29,y-32,58,32,'#8ecbdb','#974438',3)
 for(let i=0;i<20;i++)r(x-26+i,y-8-i,8,2,'#c9f5f2')
 r(x-31,y-33,62,10,'#813840');label('仪容仪表镜',x,y-28,7,'#ffe79e')
}
function gatePost(x,y){
 box(x-16,y-84,32,84,'#f2cf9f','#996564')
 r(x-15,y-82,24,81,'#ffedc0');box(x-19,y-88,38,7,'#fff2c9','#af7663')
 box(x-11,y-79,14,74,'#dca25a','#a26145')
 Array.from('遵义航天中学').forEach((t,j)=>label(t,x-4,y-71+j*12,10,'#502c34'))
 box(x-39,y-50,23,13,'#1a5775','#f1e7ba')
 label('176',x-28,y-43,9,white)
}
function booth(x,y){
 r(x,y-79,72,78,'#f2d3ac')
 for(let j=0;j<3;j++)windowPane(x+3+j*22,y-54,21,31)
 box(x-6,y-83,84,9,'#ffeecc','#ab795b');r(x-7,y-84,86,2,'#ffeec4')
 box(x+10,y-72,52,15,'#28536b','#c69859');label('值 班 室',x+36,y-65,9,'#fff2be')
 r(x+49,y-40,11,13,'#efb180');r(x+46,y-44,17,5,navyBlue);r(x+43,y-40,17,2,ink)
 r(x+43,y-29,21,6,'#4e7aa1')
}
const navyBlue='#2d526d'
function corridor(x,y){
 r(x,64,390,165,'#f5dba7');r(x,66,390,11,'#b38464')
 r(x,76,390,7,'#c99a76');r(x,183,390,39,'#66a9a6')
 for(let i=0;i<3;i++){
  const u=x+8+i*130
  box(u,90,82,84,'#f9f2ce','#bc9876',2)
  for(let j=0;j<2;j++)windowPane(u+4+37*j,94,36,74)
  box(u+88,115,36,108,'#559fa2','#774946',3)
  windowPane(u+92,120,28,38);box(u+92,167,28,45,'#3d8b8b','#33667a',2)
  r(u+94,161,4,3,'#ffce73')
 }
 box(x+20,114,177,74,'#266562','#ac6d46',4)
 r(x+27,120,163,61,'#316e62');r(x+135,122,1,58,'#7eb4a0')
 box(x+25,92,166,20,'#ffe4ac','#ae714d')
 label('重 德 勤 学     精 心 育 人',x+108,102,11,'#ab4437')
 label('2006 届',x+80,138,15,'#f6f2cf')
 label('航中加油！',x+86,162,14,'#fde6a3')
 label('值日生',x+162,132,9,'#fff4b4')
 ;['李兴龙','张 政','陈 肃'].forEach((z,j)=>label(z,x+161,146+j*12,8,white))
 box(x-12,113,36,33,'#637581','#283e5c',3);box(x-8,116,28,22,'#3b5476','#253c5a')
 r(x-4,140,3,2,'#ff755d')
 box(x+206,119,40,58,'#fff3ce','#ae714d')
 label('眼保健操',x+226,126,8,'#9c4937')
 for(let i=0;i<6;i++){
  const u=x+217+i%2*18,v=139+16*Math.floor(i/2)
  oval(u,v,6,7,'#a3583c');oval(u,v+1,5,5,'#ffcb91')
  r(u-4,v,9,2,'#83543a');r(u-4,v+5,9,2,'#4b89a3')
 }
 box(x+276,92,67,16,'#256490','#ffe4ac');label('高三（2）班',x+310,100,10,white)
 for(let i=0;i<6;i++){
  const u=x+20+i*62
  r(u+2,203,4,20,'#754144');r(u+37,203,4,20,'#754144')
  box(u,198,43,13,'#c88449','#a25540');r(u-2,196,47,4,'#fdb954')
 }
}
function kiosk(x,y){
 building(x,y-90,208,3)
 box(x+4,y-88,199,25,'#b3413a','#ffcc87',2);label('航 中 学 生 食 堂',x+101,y-75,15,white)
 r(x,y-61,208,60,'#325363')
 for(let k=0;k<4;k++){
  const u=x+5+50*k
  windowPane(u,y-56,46,34)
  label((k+1)+' 号窗',u+23,y-48,9,white,navyBlue)
 }
 r(x,y-20,206,20,'#d8a67f')
 x+=226
 box(x,y-76,132,76,'#ebac74','#a45642')
 box(x+6,y-50,120,49,'#553e56','#fad780',3)
 box(x+14,y-93,104,24,'#238581','#ffe4bd',2);label('小  卖  部',x+66,y-81,14,white)
 for(let k=0;k<14;k++){
  const u=x-4+10*k
  r(u,y-67,10,16,k%2?'#f15948':'#ffeaba')
  oval(u+5,y-51,5,6,k%2?'#d03841':'#ffc995')
  for(let j=0;j<3;j++)r(u+5,y-14-j*11,6,9,['#f8ae36','#f05a54','#8ddad6'][int(3)])
 }
 r(x,y-14,132,14,'#ea7453')
 x+=150
 box(x,y-70,118,70,'#abdce3','#feeed4',2)
 label('开 水 供 应 处',x+59,y-57,12,'#bb493a')
 for(let k=0;k<6;k++){
  box(x+5+18*k,y-40,12,8,'#ecbd65','#426279')
  box(x+3+18*k,y-22,12,20,k%2?'#d55049':'#248875','#725057')
  r(x+6+18*k,y-26,6,4,'#edc686')
 }
}

function court(x,y,n){
 if(n===2){
  r(x,83,490,134,'#a5dddc45')
  for(let i=0;i<490;i+=10)r(x+i,83,1,135,'#49889780')
  for(let i=0;i<135;i+=10)r(x,i+83,490,1,'#49889780')
  for(let i=0;i<=490;i+=98)r(x+i,81,3,139,'#34747e')
  r(x,81,490,3,'#276474')
  for(let i=0;i<2;i++){
   const u=x+i*245+18
   box(u,143,5,84,'#eee0a3','#5a676d');box(u+200,143,5,84,'#eee0a3','#5a676d')
   for(let j=0;j<5;j++)r(u,145+6*j,201,1,'#2a5a73')
   for(let j=0;j<201;j+=6)r(u+j,145,1,25,'#2a5a73')
   r(u,143,201,3,'#f9fff8')
  }
 }else if(n===4){
  for(let j=0;j<2;j++){
   const u=x+j*245
   box(u+61,149,7,78,'#16747c','#175261')
   box(u+29,117,72,42,'#8ec6cc','#1e6575',3);box(u+47,130,35,26,'#8ec6cc','#f7e8c6',2)
   for(let i=0;i<6;i++)line(u+48+i*7,152,u+55+i*4,175,'#f9ffdb')
   for(let i=0;i<4;i++)r(u+50+i*2,151+i*7,31-i*3,1,'#f9ffdb')
   r(u+45,150,39,4,'#ce4535')
   box(u+134,162,93,42,'#323358','#ab453d',3)
   label('高三  ·  接力赛',u+180,174,10,'#ffe9bd')
   label('02   :   06',u+180,190,14,'#ff9c5f')
  }
 }else{
  r(x+240,42,4,184,navyBlue);r(x+240,43,2,170,'#ffeeac');oval(x+242,40,3,4,gold)
  box(x+243,49,55,36,'#f44939','#c54743')
  const mark=['   *   ','  ***  ','*******',' ***** ',' ** ** ']
  mark.forEach((row,j)=>Array.from(row).forEach((k,i)=>{if(k==='*')r(x+246+2*i,53+j*2,2,2,'#ffdf4d')}))
  for(const [u,v] of [[17,3],[21,7],[21,12],[17,16]])glint(x+246+u,50+v,1,'#ffdc45')
  box(x+82,135,320,84,'#ad574d','#84423e',4)
  r(x+85,119,314,51,'#9c3944');r(x+78,117,328,5,'#ffc795')
  label('遵义航天中学',x+243,139,18,'#ffe19e','#9c3939')
  label('团  结    ·    拼  搏    ·    超  越',x+243,158,9,white)
  for(let i=0;i<5;i++)r(x+76-i*10,178+i*9,332+i*20,7,'#fbaf80')
  for(const s of [0,360]){
   box(x+43+s,146,40,63,'#454667','#354468',3)
   for(const a of [164,192]){oval(x+63+s,a,12,13,ink);oval(x+63+s,a,7,8,'#6a6b8a')}
  }
 }
}
const skies=[
 ['#269bea','#81e0fa','#fff8cb','#b4d6f6','#64adbe'],
 ['#4ab2f3','#beeaf1','#fff1b8','#99c3df','#73b5ba'],
 ['#1c87db','#4cd7ff','#feefbd','#a4cae6','#548cb2'],
 ['#57bddd','#ffe0a5','#ffdfa7','#c0b7d1','#7f9ca8'],
 ['#8066c4','#fa9992','#ffca71','#d592aa','#845fa1'],
 ['#313e8b','#ac72c6','#ffb281','#805aa0','#584b88']
]
export function scenery(n,menu=false){
 rand=random(n+19017)
 const palette=skies[n],span=n===1?780:980
 const cloud=sheet(260,86,()=>{
  for(let a=0;a<28;a++){
   const x=int(166)+43,y=58-Math.round(30*Math.sin((x-40)*Math.PI/170)*rand())
   const radius=10+int(15)
   oval(x,y,radius,radius*.85|0,'#ffffff')
  }
  for(let a=0;a<24;a++)oval(int(154)+50,57+int(12),10+int(16),9+int(6),'#dbf6fe')
  r(12,62,230,7,white);r(32,69,190,9,'#dcf5fe');r(27,78,212,8,'#dcf5fe')
  r(0,66,32,3,'#f9ffff');r(52,60,120,12,'#fff')
 })
 const mountains=sheet(span,258,()=>{
  for(let a=0;a<2;a++){
   for(let i=0;i<span;i+=2){
    const u=i*Math.PI*2/span
    const v=136+a*21+20*sin(4*u+a)+8*cos(u*9)+3*cos(u*20)+int(3)
    r(i,v,2,110,palette[3+a])
   }
  }
  for(let i=0;i<65;i++){
   const h=int(36)+15,u=int(span)
   r(u,191-h,20,h+35,'#8dc6cd')
   for(let yy=196-h;yy<193;yy+=6)for(let xx=u+3;xx<u+17;xx+=5)r(xx,yy,3,3,'#cde1d8')
  }
  for(let x=0;x<span;x+=16)leaves(x,187+int(15),17,15,mist)
 })
 const scenery=sheet(span,250,()=>{
  if(n===0){
   building(357,108,252,4);tree(387,224,110,true)
   tree(573,224,128,true);
  }
  if(n===1){for(let i=0;i<3;i++)corridor(i*390,224)}
  else if(n===3){
   for(let i=0;i<2;i++){tree(220+i*510,224,120,true);kiosk(i*490+6,224)}
  }else if(n>0){
   for(let i=0;i<2;i++){
    const x=490*i
    if(n!==2)building(x-74,137,162,3)
    fir(x+112,224,116);fir(x+385,224,98)
    court(x,224,n)
    for(let j=0;j<14;j++){
     const u=x+35*j,v=96+Math.sin(j*.48)*6
     line(u,v,u+35,96+Math.sin((j+1)*.48)*6,navyBlue)
     for(let k=0;k<10;k++)r(u+6+k*.6,v+k,12-k,1,['#fff183','#f75853','#38b796','#fef2d5'][j%4])
    }
   }
  }
  if(n===0){
   for(const x of [245,735]){
    school(x,224)
    tree(x-187,225,111);fir(x+185,224,150)
    if(x===245){gatePost(x-119,224);booth(x+85,224)}
    else{tree(x-141,224,94);tree(x+135,224,90)}
    for(let k=-1;k<=1;k++)planter(x+k*46-19,223,38)
   }
  }
 })
 const near=sheet(span,245,()=>{
  if(n===1)return
  for(let x=12;x<span;x+=16){
   if(n===0&&Math.abs(x%490-245)<128)continue
   if(n===3&&x%490<180)continue
   if(n===5&&Math.abs(x%490-245)<165)continue
   if(rand()<.6)leaves(x,222,14,10+int(7),lime)
   if(rand()<.23)planter(x,224,37)
  }
  if(n===0){
   for(const x of [22,468,946])tree(x,227,132+int(31))
  }
 })
 const repeat=(ctx,img,x,w)=>{
  let u=-round(((x%span)+span)%span)
  for(;u<w;u+=span)ctx.drawImage(img,u,0)
 }
 return function(ctx,w,h,top,x,time){
  pen(ctx)
  const grad=ctx.createLinearGradient(0,-top,0,219)
  grad.addColorStop(0,palette[0]);grad.addColorStop(.56,palette[1]);grad.addColorStop(1,palette[2])
  r(0,-top,w,h,grad)
  const sun=round(w*.77)
  if(n>=4){
   oval(sun,97,32,33,'#ffeb9c4d');oval(sun,97,23,24,'#fff6b2')
   for(let i=0;i<45;i++)glint((i*277)%w,(i*131%(top+115))-top,1,white)
  }
  ctx.globalAlpha=n>3?.38:.88
  for(let i=-2;i<Math.ceil(w/146)+2;i++){
   const dx=i*146-((time*5+x*.08)%146)
   ctx.drawImage(cloud,round(dx),round(43+sin(i*2.5)*29),185,69)
   if(top>35)ctx.drawImage(cloud,round(dx+71),round(-top*.65+cos(i)*43),241,80)
  }
  ctx.globalAlpha=1
  repeat(ctx,mountains,x*.16,w)
  const bx=menu?245-w/2:n===5?(x+w/2-2140)*.54+245-w/2:92+x*.54
  repeat(ctx,scenery,bx,w)
  if(n>=4)r(0,0,w,225,n===4?'#db545b24':'#37328b4c')
  else if(!menu)r(0,0,w,225,n===1?'#b3d4f33b':'#fff1d524')
  repeat(ctx,near,menu?bx:x*.79+82,w)
  if(n!==1)for(let j=0;j<4;j++){
   const cx=(w+86)-((time*14+x*.12+j*53)%(w+120)),cy=42+j*11+6*sin(time+j)-top*.34
   const a=round(3*sin(time*6+j))
   line(cx-5,cy-a,cx,cy,'#3d5670');line(cx,cy,cx+5,cy-a,'#3d5670')
  }
 }
}
