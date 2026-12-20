import {pen,c} from './art.js'
import {geometry,background} from './room.js'
import {kitchen,starsFor} from './kitchen.js'
import {menu} from './menu.js'
import {gameView} from './view.js'
import {audio} from './sound.js'

const root=document.querySelector('main'),canvas=document.querySelector('canvas')
pen(canvas.getContext('2d',{alpha:false}))
const store='hz.canteen.v1',save={high:[0,0,0,0],stars:[0,0,0,0],mute:false}
try{
 const obj=JSON.parse(localStorage.getItem(store))
 if(obj&&[obj.high,obj.stars].every(a=>Array.isArray(a)&&a.length===4&&a.every(Number.isFinite)))Object.assign(save,obj)
}catch{}
const persist=()=>{try{localStorage.setItem(store,JSON.stringify(save))}catch{}}
const sound=audio(),keys=new Set(),use=[false,false],buttons=new Map(),zones=[]
const ui={screen:'home',save,team:false,g:null,geom:null,t:0,pop:[],pressed:'',hover:'',
 hit:(key,label,x,y,w,h)=>zones.push({key,label,x,y,w,h})}
let backing,scale,prevTime,helpReturn='home',frozen=false,lastTick
function resize(){
 const w=root.clientWidth,h=root.clientHeight
 if(w<=0||h<=0)return
 const unit=w/h>1.19?Math.min(w/960,h/610):Math.min(w/560,h/810)
 const dpr=Math.min(window.devicePixelRatio||1,2,Math.sqrt(3350000/(w*h)))
 scale=unit*dpr
 canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
 c.setTransform(scale,0,0,scale,0,0);pen(c)
 ui.geom=geometry(w/unit,h/unit)
 if(ui.g)ui.g.tall=ui.geom.tall
 backing=null;draw()
}
function sync(){
 const {w,h}=ui.geom
 for(const z of zones){
  let b=buttons.get(z.key)
  if(!b){
   b=document.createElement('button');b.dataset.key=z.key
   root.append(b);buttons.set(z.key,b)
  }
  if(b.getAttribute('aria-label')!==z.label)b.setAttribute('aria-label',z.label)
  const hit=[(z.x-z.w/2)*100/w,(z.y-z.h/2)*100/h,z.w*100/w,z.h*100/h].map(x=>x.toFixed(3)+'%')
  if(b.dataset.hit!==hit.join(',')){
   b.dataset.hit=hit.join(',')
   const [left,top,width,height]=hit
   Object.assign(b.style,{left,top,width,height})
  }
 }
 for(const [k,b] of buttons)if(!zones.some(z=>z.key===k)){b.remove();buttons.delete(k)}
}
function draw(){
 const home=!ui.g,{w,h}=ui.geom
 if(!backing||backing.home!==home)backing={home,image:background(ui.geom,home,scale)}
 c.drawImage(backing.image,0,0,w,h)
 zones.length=0
 if(ui.g)gameView(ui)
 if(ui.screen!=='game')zones.length=0
 menu(ui);sync()
}
function clear(){
 keys.clear();use.fill(false);ui.pressed='';ui.hover=''
}
function show(screen){
 clear();ui.screen=screen
 if(screen==='home'){ui.g=null;ui.team=false}
}
function event(kind,k,value){
 const {g}=ui
 sound.play(kind)
 const pop=(target,label,good=true)=>ui.pop.push({k:target,label,good,born:g.anim})
 switch(kind){
  case 'serve':pop(4+k,'+'+value);break
  case 'burn':pop(k,'糊啦！',false);break
  case 'scoop':pop(k,'装好啦');break
  case 'ding':pop(k,'出锅！');break
  case 'wrong':pop(k+4,'哎呀！',false);break
  case 'clang':pop(4+k,'+80');break
  case 'finish':
   save.high[g.level]=Math.max(g.score,save.high[g.level])
   save.stars[g.level]=Math.max(save.stars[g.level],starsFor(g.level,g))
   persist();show('end');break
 }
}
function start(level){
 ui.g=kitchen(level,{team:ui.team,emit:event,seed:Math.floor(Math.random()*1000)})
 ui.g.tall=ui.geom.tall;ui.pop=[];lastTick=11
 show('game');sound.play('bell')
}
function activate(key){
 const g=ui.g
 sound.unlock();sound.mute(save.mute)
 if(key==='sound'){save.mute=!save.mute;persist();sound.mute(save.mute);sound.play('tap')}
 else if(key==='help'){helpReturn=ui.screen;show('help')}
 else if(key==='start'){ui.team=false;start(0)}
 else if(key==='restart')start(g.level)
 else if(key==='next')start(g.level+1)
 else if(key==='select'||key==='team'){
  ui.team=key==='team'||!!g?.team;show('select')
 }else if(key.startsWith('level'))start(Number(key.slice(-1)))
 else if(key==='resume')show('game')
 else if(key==='home')show('home')
 else if(key==='close'||key==='closeHelp'){
  show(ui.screen==='help'?helpReturn:ui.screen==='pause'?'game':ui.screen==='select'&&g?'end':'home')
 }else if(ui.screen==='game'){
  if(key==='pause')show('pause')
  if(key==='undo')g.discard(g.active)
  if(key.startsWith('tray')){g.active=Number(key.slice(-1));sound.play('tap')}
  if(key==='aunt'||key==='clang')g.whistle()
  if(key.startsWith('pot'))g.enqueue(Number(key.slice(-1)),g.active)
  if(key.startsWith('win'))g.enqueue(4+Number(key.slice(-1)),g.active)
 }
 draw()
}
const target=e=>e.target.dataset.key||''
root.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')ui.hover=target(e)})
root.addEventListener('pointerout',()=>{ui.hover=''})
root.addEventListener('pointerdown',e=>{ui.pressed=target(e)})
for(const k of ['pointerup','pointercancel'])window.addEventListener(k,()=>{ui.pressed=''})
root.addEventListener('click',e=>{if(target(e))activate(target(e))})
root.addEventListener('contextmenu',e=>e.preventDefault())
const fast=['Digit1','Digit2','Digit3','Digit4','KeyJ','KeyK','KeyL']
const moves=['KeyA','KeyD','KeyW','KeyS','ArrowLeft','ArrowRight','ArrowUp','ArrowDown']
window.addEventListener('keydown',e=>{
 const k=e.code
 if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return
 if(k==='Escape'||k==='KeyP'){
  if(!e.repeat&&ui.screen!=='home')activate(ui.screen==='game'?'pause':'close')
  return
 }
 if(ui.screen!=='game'){
  if(k==='Enter'&&e.target===document.body&&!e.repeat){
   if(ui.screen==='home')activate('start')
   else if(ui.screen==='pause')activate('resume')
  }
  return
 }
 if(!moves.includes(k)&&!fast.includes(k)&&!['KeyF','Space','KeyQ','Backspace','Enter','KeyR'].includes(k))return
 e.preventDefault()
 if(e.repeat)return
 keys.add(k)
 if(fast.includes(k))ui.g.enqueue(fast.indexOf(k))
 if(k==='KeyQ'||k==='Backspace')ui.g.discard(+(ui.team&&k==='Backspace'))
 if(k==='KeyR')ui.g.whistle()
 if(k==='KeyF'||k==='Space'||k==='Enter')use[+(ui.team&&k==='Enter')]=true
})
window.addEventListener('keyup',e=>keys.delete(e.code))
function blur(){
 clear()
 if(ui.screen==='game'){show('pause');draw()}
}
window.addEventListener('blur',blur)
document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()})
function step(dt){
 ui.t+=dt
 if(ui.screen!=='game')return
 const input=ui.g.players.map((p,i)=>{
  const pressed=j=>keys.has(moves[i*4+j])||(!ui.team&&keys.has(moves[4+j]))
  return {x:+pressed(1)-pressed(0),y:+pressed(3)-pressed(2),use:use[i]}
 })
 ui.g.tick(dt,input);use.fill(false)
 const remaining=Math.ceil(ui.g.left)
 if(remaining>0&&remaining<lastTick){lastTick=remaining;sound.play('tick')}
 ui.pop=ui.pop.filter(e=>ui.g.anim-e.born<1)
}
function advance(dt){
 while(dt>0){const part=Math.min(dt,1/60);step(part);dt-=part}
}
function frame(now){
 if(!frozen&&!document.hidden&&(!prevTime||now-prevTime>=1000/61)){
  advance(prevTime?Math.min(.16,(now-prevTime)/1000):0)
  draw();prevTime=now
 }else if(frozen||document.hidden)prevTime=now
 requestAnimationFrame(frame)
}
if(new URLSearchParams(location.search).has('qa')){
 window.canteenQA={ui,freeze(on){frozen=on},advance(dt){advance(dt);draw()}}
}
window.addEventListener('resize',resize)
if(window.ResizeObserver)new ResizeObserver(resize).observe(root)
resize();requestAnimationFrame(frame)
