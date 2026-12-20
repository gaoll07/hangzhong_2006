// The same little drawings are used in the queue, on tickets and on the tray.
export let c
export const ink='#382238',paper='#fff3d8',red='#dd3332',dark='#203c51',teal='#097f7b'
const {cos,sin,PI}=Math
export function pen(ctx){c=ctx;c.lineCap=c.lineJoin='round'}
export function layer(x,y,s,fn,rot=0,flip=1){
 c.save();c.translate(x,y);c.rotate(rot);c.scale(s*flip,s);fn();c.restore()
}
export function paint(fill,line,w=3,p){
 if(fill){c.fillStyle=fill;p?c.fill(p):c.fill()}
 if(line){c.strokeStyle=line;c.lineWidth=w;p?c.stroke(p):c.stroke()}
}
const paths=new Map()
export function path(d,fill,line=ink,w=3){
 if(!paths.has(d))paths.set(d,new Path2D(d))
 paint(fill,line,w,paths.get(d))
}
export function oval(x,y,rx,ry,color,stroke,width=3,rot=0){
 c.beginPath();c.ellipse(x,y,rx,ry,rot,0,PI*2);paint(color,stroke,width)
}
export function rect(x,y,w,h,r,color,stroke,width=3){
 c.beginPath()
 if(r&&c.roundRect)c.roundRect(x,y,w,h,r)
 else c.rect(x,y,w,h)
 paint(color,stroke,width)
}
export function grad(y,h,...colors){
 const g=c.createLinearGradient(0,y,0,y+h)
 colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
}
export function text(str,x,y,size,color=ink,edge='',sw=4,width=1000,align='center',weight=900){
 c.textAlign=align;c.textBaseline='middle'
 c.font=weight+' '+size+'px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",system-ui,sans-serif'
 if(edge){c.lineWidth=sw;c.strokeStyle=edge;c.strokeText(str,x,y,width)}
 c.fillStyle=color;c.fillText(str,x,y,width)
}
export function sparkle(x,y,s=1,color='#ffed7c'){
 layer(x,y,s,()=>path('M0 -12Q2 -2 9 0Q2 2 0 12Q-2 2 -9 0Q-2 -2 0 -12',color,null))
}
export function steam(x,y,t,s=1){
 layer(x,y,s,()=>{
  for(let i=-1;i<2;i++){
   const v=(t*1.2+i*.3+5)%1
   layer(i*12+sin(i+t*4)*3,-v*26,1-v*.35,()=>{
    path('M0 0 Q-6 -7 0 -13 T0 -27',null,'rgba(255,254,235,'+(.8-v*.8)+')',4)
   })
  }
 })
}
const skin='#ffce95',blush='#f69168'
const hair=[['#22213a','#494665'],['#49263a','#9a5145'],['#172c49','#385371'],['#662a30','#b95340'],['#3d273c','#775067']]
function eyes(mode,girl,glasses){
 for(const d of [-1,1])layer(0,0,1,()=>{
  oval(24,10,7.5,4,blush)
  if(mode==='happy'||mode==='shout'){
   path(mode==='happy'?'M7 4Q15 -11 23 3':'M22 -6L10 1L22 6',null,ink,4)
   if(mode==='shout')oval(29,2,4,6,'#81eafb',ink,1.6,-.6)
  }else if(mode==='sleep')path('M8 2Q14 7 22 1',null,ink,3)
  else if(mode==='mad'){
   path('M4 -5L27 -12Q30 3 22 5Q11 8 4 -5','#fffcea',ink,2)
   oval(14,0,3.8,5,ink)
   path('M5 -5L25 -14',null,ink,4)
  }else if(mode==='star'){
   oval(15,0,10,12,ink);sparkle(15,0,.94,'#ffd83e')
  }else{
   oval(15,0,8,10,'#fff7e9',ink,1.6)
   oval(13,-1,6.6,9,'#332637')
   oval(14,4,4,3,girl?'#c47656':'#557fc0')
   oval(11,-5,2.7,3.1,'#fff')
   oval(16,0,1.4,1.4,'#fff')
   if(girl)path('M7 -7Q14 -13 21 -8L25 -10',null,ink,3)
   if(mode==='sad')path('M7 -16Q14 -11 22 -13',null,ink,2.3)
  }
  if(glasses){
   rect(3,-10,25,20,6,'#96ffff17',dark,3);path('M4 -4H0M28 -4L33 -6',null,dark,2.5)
  }
 },0,d)
 if(mode==='mad')path('M-6 15Q1 7 7 15',null,ink,3)
 else if(mode==='sad')oval(0,14,6,4,ink)
 else if(mode==='sleep')path('M-4 13Q0 15 4 13',null,ink,2)
 else{
  const loud=mode==='star'||mode==='shout'||mode==='happy'
  layer(0,13,loud?1:.68,()=>{
   path('M-9 -3Q0 0 9 -3Q8 10 0 10Q-8 10 -9 -3','#9a3246',ink,2.7)
   path('M-5 5Q0 1 5 5Q0 11 -5 5','#ff7770',null)
  })
 }
}
function head(id,mode,t){
 const girl=[3,5,7,9,10].includes(id)
 const [a,b]=hair[id%5]
 if(girl){
  layer(-30,-18,1,()=>{
   path('M4 12Q-7 -25 -21 -3Q-27 9 -26 19Q-28 28 -39 30Q-17 49 -9 36Q0 29 4 12',a)
   path('M-10 -3Q-21 6 -20 17',null,b,6)
   oval(-3,4,7,7,'#f34245',ink,2)
  },sin(t*8)*.14)
 }else if(id%3===1){
  path('M-29 -25Q-4 -52 -5 -35L14 -42L14 -27',a)
 }
 oval(0,-9,39,37,a,ink,3.5)
 for(const d of [1,-1])oval(33*d,4,8,9,skin,ink,3)
 path('M-33 -13Q-36 12 -27 19Q-17 30 0 29Q18 30 28 20Q36 12 33 -14Q22 -36 0 -35Q-20 -37 -33 -13',skin,ink,3.5)
 path('M-28 17Q0 33 28 17Q20 27 0 27Q-18 26 -28 17','#f5a879',null)
 eyes(mode,girl,id%4===0)
 if(girl){
  path('M-37 6Q-52 -37 -13 -43Q31 -58 39 -19L36 11L25 -18L7 -12L8 -28Q4 -16 -13 -11L-11 -25Q-14 -12 -28 -11L-33 11Z',a)
  path('M-28 -26Q-19 -39 1 -36M9 -36L15 -35',null,b,6)
  path('M22 -26L33 -19',null,'#ffd241',4)
 }else{
  path('M-35 9Q-38 2 -43 -14L-39 -11L-46 -24L-38 -23Q-39 -41 -15 -41Q5 -56 23 -41L38 -43L34 -36Q47 -29 41 -13L38 -16L35 8L29 -11L21 -8L22 -22Q15 -15 1 -15L5 -26Q-7 -12 -23 -9L-18 -18Q-31 -16 -35 9',a)
  path('M-32 -27Q-20 -38 -10 -33L0 -38L12 -35L21 -37L31 -30L19 -33L11 -30L-1 -32L-15 -28L-20 -30Z',b,null)
  if(id%3===1){
   path('M-37 -22Q-7 -34 38 -25L36 -17Q-4 -25 -36 -14Z','#f64036',ink,2)
   rect(-6,-25,10,7,2,'#ffecae')
  }
 }
}
export function student(x,y,s,id,t,mode='star',pose='run',tilt=0,flip=1){
 layer(x,y,s,()=>{
  const run=pose==='run'?sin(t*15+id):0
  for(const d of [-1,1])layer(9*d,-29,1,()=>{
   rect(-6,-2,14,26,6,'#2a579b',ink,3)
   rect(-3,2,3,17,1,'#d7eaff')
   rect(-9,17,23,11,5,'#fff3d7',ink,3)
  },d*run*.78)
  rect(-22,-63,44,44,13,'#1f58a2',ink,3.5)
  path('M-20 -47V-54Q-20 -62 -8 -63L0 -51L8 -63Q21 -62 20 -49L20 -41L0 -45L-20 -41','#fdf2df',ink,2)
  path('M0 -50V-21',null,'#9fc4ff',2.5)
  rect(8,-40,9,5,1,'#ed4c38')
  for(const d of [-1,1])layer(d*19,-50,1,()=>{
   rect(-7,-2,16,28,7,'#2770c2',ink)
   rect(-4,1,4,20,2,paper)
   oval(1,26,8,9,skin,ink,2.5)
  },pose==='wave'?-d*2.24:d*(.58+run*.6))
  layer(0,-78-absRun(run)*2,1,()=>head(id,mode,t),.08*run)
  if(pose==='bowl'){
   bowl(0,-30,.75,true)
   for(const d of [-1,1])oval(d*21,-28,8,8,skin,ink,2.5)
  }
 },tilt,flip)
}
const absRun=Math.abs
function hat(){
 path('M-36 -38Q-59 -43 -54 -61Q-50 -76 -33 -72Q-21 -91 -3 -78Q18 -92 32 -74Q52 -79 56 -60Q58 -48 41 -41L37 -21Q0 -29 -36 -21Z',grad(-83,58,'#ffffff','#fff6da','#bbd3db'),ink,4)
 path('M-34 -23L-36 -38Q-6 -46 39 -38L36 -22Q6 -27 -34 -23Z','#fff5dc',ink,3)
 path('M-25 -45L-28 -55M25 -45L29 -56M1 -46V-62',null,'#c9d2da',4)
}
export function ladle(x,y,s,rot=0){
 layer(x,y,s,()=>{
  rect(-4,-90,9,99,4,'#c5d5d5',ink,2.5)
  rect(-5,-16,11,36,5,'#a54d2f',ink,2.6)
  oval(0,-91,20,22,grad(-112,45,'#fff','#c9e2e4','#748caa'),ink,3.4)
  oval(1,-93,14,15,grad(-108,30,'#75869b','#e2f4f2'),'#527286',1.5)
  path('M0 -79Q12 -82 12 -92',null,'#fff',3)
  sparkle(-13,-106,.84,'#fffbee')
 },rot)
}
export function aunt(x,y,s,t,mode='stern'){
 const loud=mode==='angry'
 layer(x,y,s,()=>{
  oval(0,35,55,40,'#f25a33',ink,4)
  rect(-30,30,60,47,7,paper,ink,3)
  path('M-31 26L-24 11L-14 16L-20 32M31 26L24 11L14 16L20 32',paper,ink,3)
  rect(-25,38,50,27,5,'#df3935',ink,2)
  text('值 班',0,52,16,'#fff7bb')
  oval(43,34,15,19,skin,ink,3)
  path('M39 31L45 36L51 33',null,'#b95d46',2)
  layer(0,-4+sin(4*t),1,()=>{
   oval(0,-9,45,43,'#492a37',ink,4)
   for(const d of [-1,1])oval(d*38,3,9,9,'#ffa472',ink,3)
   path('M-34 -20Q-42 1 -39 13Q-35 31 -22 32Q0 41 22 32Q44 27 38 3L35 -25Q0 -43 -34 -20',grad(-23,59,'#ffda9f','#ffc188','#ee9567'),ink,4)
   for(const d of [-1,1])for(let j=0;j<3;j++)oval(d*(36-j*4),-11-j*8,9,10,'#492a37')
   if(mode==='happy')eyes('happy',false,false)
   else{
    for(const d of [-1,1])layer(0,0,1,()=>{
     oval(26,11,8,5,'#fa7361')
     path('M4 -5L28 -9Q29 6 18 7Q8 9 4 -5','#fffbea',ink,2.5)
     oval(14,0,loud?3.8:5,5.6,ink)
     path('M4 -5L28 -15',null,ink,5)
     if(!loud)rect(3,-5,26,15,6,'#a1f3fd45','#822e3e',2)
    },0,d)
    if(loud){
     oval(0,18,13,11,'#823144',ink,3)
     oval(0,23,8,4,'#ff6564')
     path('M-10 13Q0 10 10 13',null,white,3)
    }else path('M-11 21Q0 11 10 21',null,ink,4)
    oval(1,10,5,3,'#ec8159')
    oval(27,18,2.3,2.3,ink)
   }
   hat()
   if(loud)path('M27 -43Q28 -33 17 -34M35 -43Q34 -34 44 -34M18 -26Q29 -28 27 -17M35 -17Q33 -28 44 -26',null,'#ed3531',4)
  },.045*sin(t*3))
  ladle(-52,33,1, -.58+sin(t*(loud?15:3))*(loud?.42:.07))
  oval(-51,35,14,13,skin,ink,3.5)
  path('M-59 31L-54 34M-60 37L-55 40',null,'#b36853',2)
 })
}
const white='#fffdf0'
export function bowl(x,y,s,empty=false){
 layer(x,y,s,()=>{
  rect(-13,16,26,8,4,'#c5e3ed',ink,3)
  path('M-31 -6Q-29 20 0 20Q29 20 31 -6Z',grad(-6,25,'#fcfffb','#e2ecdb','#90b8c7'),ink,3)
  path('M-27 3Q0 13 27 3',null,'#4883b4',4)
  oval(0,-6,31,7,'#e1ecf2',ink,3)
  if(empty)oval(0,-6,26,4,'#8cafb8')
  else{
   path('M-29 -6Q-31 -14 -23 -16Q-21 -24 -13 -23Q-6 -31 3 -26Q10 -31 19 -20Q26 -20 27 -12Q31 -11 28 -5Q0 4 -29 -6',white,ink,2.7)
   for(let k=0;k<9;k++)oval(-20+k*5,-10-sin(k*4)*6,2.7,1.3,'#e6d6b9',null,0,-.5)
   for(let k=0;k<3;k++)rect(k*6-6,-23+k%2*5,4,4,1,'#56a248')
  }
 })
}
function portion(i){
 if(i===1){
  for(let j=0;j<12;j++){
   const x=cos(j*2.4)*Math.sqrt(j)*7,y=sin(j*2.4)*Math.sqrt(j)*4
   if(j%3===1)layer(x,y,1,()=>{
    path('M-11 -5Q-2 -10 11 -7Q10 10 1 9Q-9 8 -11 -5','#f73b24','#a22c28',1.8)
    path('M-7 -2Q-3 9 6 -1',null,'#ff9461',2.5)
   },j)
   else{oval(x,y,10,6,'#ffb51b','#df7627',1.6,j);oval(x-2,y-2,7,3,'#ffe258',null,0,j)}
  }
 }else if(i===2){
  for(let j=0;j<15;j++){
   const x=cos(j*2.4)*Math.sqrt(j)*6,y=sin(j*2.4)*Math.sqrt(j)*3.7
   layer(x,y,1,()=>{
    rect(-7,-6,14,12,4,j%2?'#de6b24':'#ad3f18','#78232a',2)
    rect(-5,-5,8,4,2,'#ffab4a')
   },j)
  }
  for(let j=0;j<5;j++)layer(j*11-22,sin(j*5)*10,1,()=>path('M-10 6Q-1 2 4 -5Q11 -6 8 1Q2 7 -10 6','#ff2918','#b32b22',1.5),sin(j)*2)
 }else{
  for(let j=0;j<19;j++)layer(cos(j*13)*13,sin(j*3)*12,1,()=>{
   rect(-12,-3,28,6,2,'#ffc039','#ca711c',1)
   rect(-12,-3,26,3,1,'#ffef85')
  },sin(j)*.84)
 }
 for(let j=0;j<8;j++)layer(cos(j*2)*20,sin(j*2.6)*13,1,()=>rect(-3,-2,8,4,1,j%2?'#48a23e':'#91cc2c'),j)
}
export function dish(i,x,y,s=1){
 if(!i)return bowl(x,y,s)
 layer(x,y,s,()=>{
  oval(0,6,34,19,'#91a9b4',ink,3)
  oval(0,1,34,20,white,ink,3)
  oval(0,1,29,16,'#f0ca8c','#da9762',1.6)
  portion(i)
 })
}
export function wok(x,y,s,i,mode,t){
 layer(x,y,s,()=>{
  if(mode==='cooking'){
   for(let j=-2;j<3;j++)oval(j*14,14,12,16+sin(t*15+j)*6,'#ff6d17','#ce3923',2)
   oval(0,20,34,11,'#ffd735')
  }
  layer(0,-8+sin(t*19)*(mode==='cooking'?2:0),1,()=>{
   rect(22,-15,40,12,6,'#88422c',ink,4)
   rect(37,-12,22,4,2,'#cd7546')
   path('M-43 0Q-35 32 0 32Q35 32 43 0',grad(0,32,'#8a8792','#484364','#302d46'),ink,4)
   oval(0,0,43,23,'#444054',ink,4);oval(0,0,38,18,'#292337','#97919d',2)
   if(mode==='empty')layer(0,0,.87,()=>{c.globalAlpha=.54;portion(i)})
   if(mode==='ready'||mode==='cooking')layer(0,mode==='ready'?0:-Math.max(0,sin(t*9))*14,1.05,()=>portion(i),mode==='ready'?0:.12*sin(t*7))
   if(mode==='burnt'){
    for(let j=0;j<10;j++)oval(cos(j*2)*18,sin(j*4)*9,10,7,'#19192a','#604036',2)
    for(const d of [-1,1])layer(d*11,-2,1,()=>path('M-4 -4L4 4M4 -4L-4 4',null,paper,3))
   }
  })
 })
}

export function chef(x,y,s,id,p,t){
 layer(x,y,s,()=>{
  oval(0,2,31,8,'#57293244')
  for(const d of [-1,1])oval(d*11,-6+sin(p.walk)*d*6,11,7,'#513346',ink,3)
  layer(0,-(p.bob?Math.abs(sin(p.walk))*5:0),1,()=>{
   const band=id?'#15a2ab':'#ef4933'
   rect(-26,-47,52,39,15,white,ink,4)
   rect(-21,-35,42,27,6,band,ink,3)
   layer(0,-65,.73,()=>{head(id?5:2,p.wait?'sleep':'ready',t);hat()})
   oval(0,-23,44,14,'#a3c9d5',ink,4);oval(0,-26,42,11,'#ebf6ed',ink,2)
   p.bag.forEach((k,j)=>dish(k,(j-(p.bag.length-1)*.5)*22,-31,.441))
   for(const d of [-1,1])oval(d*32,-21,8,7,skin,ink,2)
   rect(-17,-121,34,21,7,band,ink,2);text(id?'2P':'1P',0,-110,16,'white')
  },p.bob?.08*sin(p.walk):0)
 })
}
export function clock(x,y,s,t){
 layer(x,y,s,()=>{
  oval(0,4,37,37,'#80393288')
  oval(0,0,37,37,'#d5543b',ink,3)
  oval(0,0,31,31,'#fff6d8',ink,2.5)
  for(let i=0;i<12;i++)oval(cos(i*PI/6)*26,sin(i*PI/6)*26,1.5,1.5,ink)
  path('M-1 -17L0 0L-6 -23',null,ink,3.7)
  layer(0,0,1,()=>path('M0 5V-27',null,'#df3a32',1.5),t*.3);oval(0,0,3,3,red)
 })
}
export function ribbon(x,y,s,str){
 layer(x,y,s,()=>{
  for(const d of [-1,1])layer(0,0,1,()=>path('M-100 -10L-162 -6L-149 10L-158 29L-100 24Z','#da422d',ink,3.2),0,d)
  rect(-129,-20,258,43,10,ink,ink,4)
  rect(-129,-23,258,42,10,grad(-23,42,'#ff5841','#d62e2a'),ink,4)
  text(str,0,-1,23,'#fffada','',0,200)
  for(const d of [-1,1])sparkle(d*110,-1,.83)
 },-.045)
}
export function star(x,y,s,on=true){
 layer(x,y,s,()=>{
  c.beginPath()
  for(let i=0;i<10;i++){
   const len=i%2?12:23
   c.lineTo(sin(i*PI/5)*len,-cos(i*PI/5)*len)
  }
  c.closePath();paint(on?grad(-20,40,'#fff38a','#ffcf21','#f38220'):'#967887',ink,3)
  if(on)path('M-13 -4L-5 -5L-1 -14',null,'#fff9bb',3)
 })
}
