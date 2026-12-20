import {c,rect,layer,oval,grad,path,text,ink,teal,paper,red,dark,sparkle,dish,star,aunt} from './art.js'
import {introScene} from './room.js'
import {shifts,starsFor} from './kitchen.js'

const fills={cream:['#fffce6','#ffe6b3','#de9d59',ink],red:['#ff6844','#df2e28','#9c2034','#fff6cd'],
 green:['#35c2a9','#088580','#19536a','white'],gold:['#fff790','#ffbc38','#e87a24',ink]}
export function button(ui,key,label,x,y,w,h,color='cream',size=24){
 const [a,b,shadow,fg]=fills[color],active=ui.pressed===key,hover=ui.hover===key
 const r=h*.31
 layer(x,y+(active?4:0),1,()=>{
  rect(-w/2,-h/2+6,w,h,r,'#46193745')
  rect(-w/2,-h/2,w,h+(active?0:5),r,shadow,ink,3.7)
  rect(-w/2,-h/2,w,h-2,r,grad(-h/2,h,a,b),ink,3.7)
  rect(-w/2+r*.65,-h/2+4,w-r*1.3,4,3,'#ffffff68')
  if(hover)rect(-w/2+3,-h/2+3,w-6,h-8,r,'#ffffff18','#fff9cf',2)
  if(key==='sound'){
   layer(-4,-1,h/52,()=>{
    path('M-10 -6H-5L5 -14V14L-5 6H-10Z',ink)
    if(ui.save.mute)path('M11 -5L21 5M11 5L21 -5',null,red,4)
    else path('M11 -7Q17 0 11 7M17 -11Q27 0 17 11',null,ink,3)
   })
  }else if(key==='pause'){
   for(const d of [-1,1])rect(d*7-4,-13,8,24,2,ink)
  }else{
   text(label,0,-2,size,fg,color==='green'||color==='red'?'#5415224d':'',3,w-21)
  }
 })
 ui.hit(key,label,x,y,w,h+6)
}
export function sound(ui,x,y,size){
 button(ui,'sound',ui.save.mute?'开启声音':'关闭声音',x,y,size,size)
}
function home(ui){
 const {geom:g,t}=ui,{w,h,tall}=g,x=w/2
 introScene(g,t)
 const y=h*(tall?.735:.59),s=tall?Math.min(1.25,w/548,h/848):Math.min(1.25,h/620,w/970)
 const row=y+89*s
 const bounce=Math.sin(t*3)*2
 button(ui,'start','单人开饭',x,y+bounce,262*s,75*s,'red',37*s)
 for(const d of [-1,1])sparkle(x+d*105*s,y-2+bounce,s*.92,'#fff49a')
 button(ui,'select','选  关',x-91*s,row,146*s,57*s,'cream',25*s)
 button(ui,'team','双人合作',x+81*s,row,174*s,57*s,'green',25*s)
 const base=tall?Math.min(h-36,row+92*s):h*.916
 rect(x-178*s,base-19*s,356*s,38*s,18*s,'#6c2a25a3')
 text(ui.save.high.some(Boolean)?'食堂最高分   '+Math.max(...ui.save.high)+'   ·   再来一勺！':'宁波路 176 号   ·   下课铃就是发令枪',x,base-1,18*s,'#fff5d2','',0,320*s)
 sound(ui,w-44,80,54)
 button(ui,'help','?',w-112,80,54,54,'cream',33)
}
function modal(ui){
 const {screen,g,save,geom:{w,h,tall}}=ui
 const s=Math.min(tall?1.36:1.27,w/558,h/611),cx=w/2,cy=h/2
 rect(0,0,w,h,0,'#23132eb5')
 const btn=(key,label,x,y,width=195,color='cream',sz=24)=>button(ui,key,label,cx+x*s,cy+y*s,width*s,56*s,color,sz*s)
 const title=screen==='help'?'食堂上岗须知':screen==='select'?(ui.team?'双人合作 · 选关':'今天哪班先下课？'):screen==='pause'?'大妈去开会了':'午餐成绩单'
 layer(cx,cy,s,()=>{
  rect(-249,-250,498,526,27,'#3e183577')
  rect(-249,-262,498,525,27,'#db9156',ink,5)
  rect(-249,-262,498,516,27,grad(-260,511,'#fffdf0','#ffecbf'),ink,5)
  rect(-219,-227,438,42,15,'#ffce6d')
  text(title,-12,-208,31,ink,'',0,359)
 })
 button(ui,'close','×',cx+209*s,cy-218*s,50*s,50*s,'red',34*s)
 if(screen==='select'){
  shifts.forEach((a,i)=>{
   const y=-124+83*i,key='level'+i
   button(ui,key,a.name,cx,cy+y*s,425*s,69*s,i===3?'green':'cream',.01)
   layer(cx,cy+y*s,s,()=>{
    const fg=i===3?'white':ink
    text('0'+(i+1)+'   '+a.name,-187,-13,24,fg,'',0,226,'left')
    text(i===3?'跑掉 5 人就收摊':a.seconds+' 秒  ·  送出 '+a.goal+' 份',-185,13,17,fg,'',0,190,'left')
    for(let j=0;j<3;j++)star(71+j*44,-11,.76,save.stars[i]>j)
    text('最高 '+save.high[i]+' 分',115,14,16,fg)
   })
  })
  layer(cx,cy,s,()=>{
   text(ui.team?'点下方餐盘，切换正在指挥的厨师':'单人可点按，也可用键盘',0,182,20,dark,'',0,438)
   text(ui.team?'1P  WASD + F     2P  方向键 + 回车':'限时关多送 4 份，饿跑不超过 1 人可得三星',0,216,17,dark,'',0,438)
  })
 }else if(screen==='help'){
  layer(cx,cy,s,()=>{
   const lines=['看窗口配餐，每单都要盛米饭。','点锅开炒，再点同一口锅装盘。','点学生送餐，连送三单能暂停耐心。','插队？点大妈敲盆！糊锅？点锅刷。']
   lines.forEach((line,i)=>{
    const y=-137+i*52
    if(i<3)dish([0,1,2][i],-186,y,.65)
    else aunt(-178,y,.29,ui.t,'angry')
    text(line,-150,y,20,ink,'',0,357,'left')
   })
   rect(-214,47,428,104,15,'#ecd4ac')
   text('1P  WASD 移动 · F 操作 · Q 撤回 · R 敲盆',0,70,18,dark,'',0,403)
   text('快捷点按   1 – 4 备餐  /  J K L 出餐',0,99,18,dark)
   text('2P  方向键移动 · 回车操作 · 退格撤回',0,128,18,dark)
  })
  btn('closeHelp','知道了',0,195,280,'green')
 }else if(screen==='pause'){
  layer(cx,cy,s,()=>{
   text(g.rules.name+'  ·  '+(g.team?'双人':'单人'),0,-134,25,teal)
   text('“我回来之前，谁也不许偷吃！”',0,-87,21)
  })
  btn('resume','继续打饭',0,-12,327,'red',27)
  btn('restart','本关重来',0,67,327,'green')
  btn('help','玩法',-103,165,172)
  btn('home','回首页',103,165,172)
 }else{
  const n=starsFor(g.level,g),endless=g.level===3
  layer(cx,cy,s,()=>{
   for(let i=0;i<3;i++)star((i-1)*78,i===1?-140:-128,i===1?1.66:1.25,i<n)
   text(['留堂刷锅','合格打饭员','金牌大厨','航中勺神'][n]+'   '+g.score+' 分',0,-66,32,red)
   text('送出 '+g.served+(endless?' 份':' / '+g.rules.goal+' 份')+'   ·   最长连单 '+g.best+'   ·   拦下 '+g.saves+' 人',0,-17,20,ink,'',0,431)
   text('糊了 '+g.burnt+' 锅    饿跑 '+g.missed+' 人    打错 '+g.wrong+' 单',0,21,19,dark)
   const verdict=n===3?'要不明天你当大妈，我来排队？':g.burnt?'食堂的锅，黑得能当黑板了！':g.missed?'隔壁小卖部说了，多谢你的照顾！':n?'明天给你加个鸡腿，先别声张！':'这速度，米都能长成稻子了！'
   rect(-223,54,446,57,15,'#ffdc91')
   aunt(-177,81,.54,ui.t,n>1?'happy':'angry')
   text(verdict,30,81,19,ink,'',0,358)
  })
  btn('restart','再来一局',-107,151,194,'cream')
  btn(n&&!endless?'next':'select',n&&!endless?'下一关':'选关',107,151,194,'red')
  btn('home','回首页',0,216,174,'green',21)
 }
}
export function menu(ui){
 if(ui.screen==='home')home(ui)
 else if(ui.screen!=='game')modal(ui)
}
