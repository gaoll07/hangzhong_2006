import {journal} from './game.js'
import {walker} from './walker.js'
export function ui({world,cam,r,students,light,walls,T,mirror,avatar,props}){
const $=s=>document.querySelector(s),canvas=r.domElement,dialog=$('dialog')
const paths={
'鸟瞰':'M12 2 1.8 7.7 12 13.4 22.2 7.7Z M2 12l10 5.7L22 12M2 16.6 12 22 22 16.6',
'校门':'M2 21h20M4 21V6h16v15M2 4h20v3H2Z M8 21V11h8v10M12 11V7',
'内院':'M3 21V4h6v17M15 21V4h6v17M9 10h6m-6 4h6M2 21h20M6 8v1m0 4v1m12-6v1m0 4v1',
'教室':'M3 4h18v13H3z M12 17v4m-4 0h8M7 9h5m-5 4h9',
'林荫道':'M12 2 6 10h3l-5 7h16l-5-7h3Z M12 17v5',
'球场':'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M5 5l14 14M5 19 19 5M12 2Q12 12 22 12M2 12Q12 12 12 22',
'外廊':'M3 20h18M3 17h4v-4h5V9h5V5h4M3 10l8-7',
'漫游':'M9 5a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0 M10 9l-4 2-2 4m7-6-1 6 5 2 2 5m-7-7-2 4-3 3m7-13 4 4h4',
'晴日':'M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
'晚霞':'M2 17h20M6 21h12M6 16a6 6 0 0 1 12 0M12 3v4m-9 2 2 2m14 0 2-2',
'薄云':'M6 18a5 5 0 0 1 0-10 6 6 0 0 1 11 2 4 4 0 1 1 1 8Z',
'人物':'M5 21v-2a6 6 0 0 1 12 0v2M7 7a4 4 0 1 0 8 0 4 4 0 0 0-8 0M17 4q6 3 0 6m2 4q3 2 3 7',
'相机':'M2 7h5l2-3h6l2 3h5v13H2Z M8 13a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
'隐藏':'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5',
'显示':'M4 6h16M4 12h16M4 18h16',
'资料':'M4 20V4l5-2 6 2 5-2v18l-5 2-6-2Z M9 2v18M15 4v18',
'关闭':'M5 5l14 14M5 19 19 5'}
const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[name]+'"/></svg>'
function button(el,name,label,fn,txt=''){
 let b=document.createElement('button');b.innerHTML=icon(name)+txt;b.title=label;b.setAttribute('aria-label',label);b.onclick=fn;$(el).append(b);return b
}
let timer
function note(t){clearTimeout(timer);$('#hint').textContent=t;$('#hint').style.opacity=1;timer=setTimeout(()=>$('#hint').style.opacity=0,2700)}
let weather=0
const time=button('aside','晴日','切换光线',()=>{
 weather=(weather+1)%3;let title=['晴日','晚霞','薄云'][weather];light(weather);time.innerHTML=icon(title)+'<span>'+title+'</span>';dirty=true
},'<span>晴日</span>')
const actors=button('aside','人物','切换课间与空校',()=>{students.visible=!students.visible;actors.style.opacity=students.visible?1:.6;r.shadowMap.needsUpdate=true;dirty=true;note(students.visible?'课间 · 显示同学':'空校 · 隐藏同学')})
function shot(){render();const a=document.createElement('a');a.download='遵义航天中学-2006-'+names[place]+'.png';a.href=canvas.toDataURL('image/png');a.click();note('已生成校园照片')}
button('aside','相机','保存当前画面',shot)
const hide=()=>document.body.classList.toggle('hide')
button('aside','隐藏','隐藏界面 (H)',hide)
$('#clean').onclick=hide;$('#clean').innerHTML=icon('显示')
$('#info').innerHTML=icon('资料')+'复原依据';$('#info').onclick=()=>{release();clear();dialog.showModal()}
$('#close').innerHTML=icon('关闭');$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{let b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}
$('#save').onclick=shot;$('#full').onclick=async()=>{dialog.close();try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{note('浏览器未提供全屏，可使用隐藏界面')}} 
for(let a of dialog.querySelectorAll('a')){a.target='_blank';a.rel='noopener'}
let serial=0
document.querySelectorAll('#dates button').forEach((b,i)=>b.onclick=()=>{
 const token=++serial,source=[10768,10,12718][i],date=['2009-06-04','2010-05-02','2022-10-22'][i],c=$('#sat'),g=c.getContext('2d')
 c.style.display='block';g.fillStyle='#243534';g.fillRect(0,0,512,768)
 document.querySelectorAll('#dates button').forEach(t=>t.classList.toggle('on',t===b))
 let count=0,failed=0
 let u='https://livingatlas.arcgis.com/wayback/#mapCenter=106.92852%2C27.71552%2C17&mode=explore&active='+source
 function report(){
 $('#status').innerHTML=(count<2?'正在加载… ':failed?'有影像未能加载，请联网打开原图。 ':'')+'<a target="_blank" rel="noopener" href="'+u+'">Esri Wayback ↗</a> · '+(i===2?'Vantor':'DigitalGlobe')+' · '+date
 }
 report()
 for(let y=0;y<2;y++){
 // 17/104467/55026 is the start of the area. Crop around Ningbo Road.
 const im=new Image();let retries=0
 im.onload=()=>{if(token!==serial)return;g.drawImage(im,0,512*y-48,512,512);count++;report()}
 im.onerror=()=>{
 if(token!==serial)return
 if(retries<2){retries++;setTimeout(()=>{if(token===serial)im.src=im.src},retries*900);return}
 failed++;count++;report()
 g.fillStyle='#fff5e2';g.font='22px sans-serif';g.textAlign='center';g.fillText('影像加载失败，点击日期重试',256,y?625:225)
 }
 im.src='https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/'+source+'/17/'+(55026+y)+'/'+104467
 }
})
const {PI,sin,cos,min,max}=Math,clamp=(x,l,h)=>min(h,max(l,x))
const player=walker(walls)
let lastSpin=0,firstWalk=true,place=0,dirty=true,yaw=0,pitch=0,dist=0,tx=0,tz=0,eye=1.7,walk=false,fov=60,top=false
const names=['鸟瞰','校门','内院','教室','林荫道','球场','漫游','外廊','楼顶球场','食堂','小卖部','开水处','主席台','值班室','北梯','林小满','陆星野','南梯','班牌','值日表','高二（3）班','高三（5）班','丁彦超','李兴龙','吴杰','高三（2）班门口','入口大堂']
const spots=[null,[-83,-36,1.67,1.604,.099,64],[-19,-33.8,1.73,1.55,.21,80],[-.68,-13.95,1.8,-1.55,-.063,71],[-17.8,24,1.76,.839,.046,68],[9.5,31,1.79,2.25,.132,76],[-58,-36,1.7,1.57,.205,53],[5.7,-19.5,9.1,-.88,-.31,75,7.48],
 [-28.34,-43.57,9.1,3.14,-.143,72,7.48],[34,84.7,1.8,3.09,-.071,82],
 [13.5,78.6,1.7,Math.PI,.081,68],[55.5,83.8,1.67,Math.PI,-.01,70],[14,51,1.7,-1.57,.206,74],
 [-72.5,-24.7,1.7,1.57,.106,67],[-22.08,-41.85,1.7,1.57,.16,74],[-4.52,-23.6,1.67,1.57,-.203,50],
 [-30.44,-40.58,9.1,-2.36,-.16,50,7.48],[-22.08,-30.15,1.7,1.57,.16,74],[-1.9,-21.88,1.67,-2.87,.202,74],[-7.52,-15.62,1.8,-1.62,.04,65],[-.68,-13.95,5.45,-1.55,-.04,71,3.83],[-.68,-13.95,9.10,-1.55,-.04,71,7.48],[-14,-23.26,1.67,3.14,-.18,53],[13,38.3,1.67,3.14,-.18,53],[-9,-24.4,1.67,3.14,-.19,53],[-11.36,-19.96,9.1,3.14,.43,76,7.48],[-32,-36,1.67,1.57,.09,78]]
const tabs=names.slice(0,8).map((name,j)=>button('nav',name,j===6?'从前院自由漫游':name,()=>go(j),name))
function reset(){
 tx=-2;tz=0;yaw=1.26;pitch=-.78;fov=41
 dist=max(315,492/cam.aspect)
 if(top){yaw=0;pitch=-PI/2+.00001;dist=max(558,326/cam.aspect)}
 if(cam.aspect<.9&&!top){yaw=.126;pitch=-1.18;dist=max(500,310/cam.aspect);tz=8}
}
function go(j,plan=false){
 clear();if(!firstWalk)document.body.classList.remove('intro');place=j;walk=!!j;top=plan;dirty=true;$('#hint').style.opacity=0
 if(j){[tx,tz,eye,yaw,pitch,fov]=spots[j];if(cam.aspect<.7){fov=Math.min(96,fov+18);if(j===6)tx=-59}player.spawn(tx,tz,spots[j][6]);eye=player.hero.eye
 if(j===7)note("三号楼 · 三层外廊　　转身可沿东梯下楼")
 else if(firstWalk&&!coarse)document.body.classList.add('intro')
 else if(firstWalk)note(coarse?'左侧摇杆行走 · 右侧滑动转向':keyboardTip)
 firstWalk=false}
 else {release();reset()}
 book.locate(tx,tz,player.hero.y,walk)
 document.body.classList.remove('low')
 document.body.classList.toggle('walking',walk);document.body.classList.toggle('roam',j===6)
 tabs.forEach((b,i)=>b.setAttribute('aria-current',String(i===j)))
}
$('#map').onclick=()=>{dialog.close();go(0,true)}
const mini=$('#mini'),ctx=mini.getContext('2d')
function locate(){
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#e9dec4';ctx.fillRect(0,0,236,358)
 ctx.translate(119,173)
 ctx.fillStyle='#9aa480';ctx.fillRect(-63,-19,60,48);ctx.fillRect(31,-81,28,49)
 ctx.fillStyle='#b9ad96';ctx.fillRect(-94,-180,20,380)
 ctx.save();ctx.rotate(-.73);ctx.fillStyle='#82a16b';ctx.fillRect(-37,2,109,11);ctx.restore()
 ctx.fillStyle='#95aaa2';ctx.fillRect(10,34,52,37);ctx.fillRect(-15,-137,16,31)
 for(const [x,z,w,d,c,s] of walls){
 if(x<-70||x>88||z>168||z<-151||w<2.8||d<2.8)continue
 ctx.save();ctx.translate(x,z);ctx.rotate(Math.atan2(s,c));ctx.fillStyle='#556c66';ctx.fillRect(-w,-d,w*2,d*2);ctx.restore()
 }
 ctx.font='bold 16px sans-serif';ctx.fillStyle='#273f3e'
 ctx.fillText('北',78,-143);ctx.fillText('校门',-100,-33);ctx.fillText('球场',20,59)
 ctx.translate(tx,tz);ctx.rotate(yaw);ctx.fillStyle='#be3c22';ctx.strokeStyle='#fff';ctx.lineWidth=2.3;ctx.beginPath();ctx.moveTo(0,-16);ctx.lineTo(-9,10);ctx.lineTo(0,6);ctx.lineTo(9,10);ctx.closePath();ctx.fill();ctx.stroke()
}
function render(){
 book.locate(tx,tz,player.hero.y,walk)
 if(place===6)locate()
 cam.near=walk?.075:Math.max(.15,dist*.016);cam.fov=fov;cam.updateProjectionMatrix()
 if(walk){cam.position.set(tx,eye,tz);cam.rotation.set(pitch,-yaw,0,'YXZ')}
 else{
 cam.position.set(tx-dist*sin(yaw)*cos(pitch),-dist*sin(pitch)+4,tz+dist*cos(yaw)*cos(pitch))
 cam.lookAt(tx,4,tz)
 }
 world.fog.density=walk?[.00265,.0038,.0046][weather]:[.00086,.00115,.00138][weather]*Math.min(1,315/dist)
 avatar.position.set(tx,player.hero.y,tz);avatar.rotation.y=PI-yaw;avatar.scale.y=player.hero.crouch?.63:1
 mirror.visible=walk&&tx<-48.3&&tx>-65&&Math.abs(tz+36)<10;r.render(world,cam);dirty=false
}
function resize(){let wasNarrow=cam.aspect<.7;cam.aspect=innerWidth/innerHeight;if(walk&&wasNarrow!==(cam.aspect<.7))fov=spots[place][5]+(cam.aspect<.7?16:0);r.setPixelRatio(min(2,devicePixelRatio,Math.sqrt(3400000/(innerWidth*innerHeight))));r.setSize(innerWidth,innerHeight,false);if(!walk)reset();dirty=true}
let keys=new Set(),ptr=new Map(),joyX=0,joyY=0,toggled=false,runLock=false,last=0,dragged=false
const locked=()=>document.pointerLockElement===canvas
const coarse=matchMedia('(pointer:coarse)').matches
const jumpBtn=$('#jump'),duckBtn=$('#duck'),gain=$('#gain')
const keyboardTip='点击画面锁定鼠标　·　WASD 行走　·　Shift 奔跑　·　X 常跑　·　空格跳跃　·　C 蹲下'
function clear(){
 keys.clear();ptr.clear();joyX=joyY=0;$('#joy i').style.transform=''
 toggled=false;player.stop();last=performance.now()
}
function release(){if(locked())document.exitPointerLock()}
function lock(){
 if(!walk)go(1)
 if(locked()){release();return}
 const fallback=()=>note('当前浏览器未锁定鼠标，可按住画面拖动转向')
 if(!canvas.requestPointerLock)return fallback()
 try{canvas.requestPointerLock()?.catch(fallback)}catch{fallback()}
}
document.addEventListener('pointerlockchange',()=>{
 ptr.clear();document.body.classList.toggle('locked',locked())
 if(locked()){
  document.body.classList.remove('intro')
  if(!walk){release();return}
  note('鼠标转向　·　Shift 跑步　·　Esc 释放鼠标')
 }else{
  clear()
  if(walk)note('鼠标已释放　·　点击画面继续')
 }
})
function look(x,y){
 const rate=Number(gain.value)*.000023*fov/73
 yaw+=x*rate;pitch=clamp(pitch-y*rate,-1.52,1.52);dirty=true
}
document.addEventListener('mousemove',e=>{
 if(locked()&&walk&&!book.open()&&!dialog.open&&Math.abs(e.movementX)<innerWidth*.46&&Math.abs(e.movementY)<innerHeight*.46)look(e.movementX,e.movementY)
})
gain.oninput=()=>$('#sensitivity').textContent=gain.value+'%'
function tick(now){
 const dt=clamp((now-last)/1000,0,.25);last=now
 if(!dialog.open&&!book.open()&&!document.hidden){
  const axis=(x,y)=>+(keys.has(x)||keys.has(y))
  const u=axis('KeyD','ArrowRight')-axis('KeyA','ArrowLeft')+joyX,v=axis('KeyW','ArrowUp')-axis('KeyS','ArrowDown')-joyY
  if(walk){
   const crouch=toggled||keys.has('ControlLeft')||keys.has('ControlRight')
   const run=runLock||keys.has('ShiftLeft')||keys.has('ShiftRight')||Math.hypot(joyX,joyY)>.88
   const old=player.hero.crouch
   if(player.update(dt,u,v,yaw,run,crouch))dirty=true
   tx=player.hero.x;tz=player.hero.z;eye=player.hero.eye
   if(old!==player.hero.crouch||duckBtn.getAttribute('aria-pressed')!==String(player.hero.crouch)){
    duckBtn.setAttribute('aria-pressed',String(player.hero.crouch))
    duckBtn.lastChild.textContent=player.hero.crouch?'起身':'蹲下'
    document.body.classList.toggle('low',player.hero.crouch)
   }
  }else if(u||v)pan(-u*dt*innerHeight*.5,v*dt*innerHeight*.5)
 }
 const floor=Math.floor(player.hero.y/3.65)
 if(walk&&!book.open()&&!dialog.open&&!document.hidden&&props.on[floor]&&Math.abs(tx+5)<9&&Math.abs(tz+14)<8&&now-lastSpin>38){
  props.fans.forEach(f=>{if(f.userData.level===floor)f.rotation.y=now*.0036})
  lastSpin=now;dirty=true
 }
 if(props.changed){props.changed=false;dirty=true}
 if(dirty)render()
 requestAnimationFrame(tick)
}
const movement=['KeyW','KeyA','KeyS','KeyD','Space','KeyC','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']
addEventListener('keydown',e=>{
 if(dialog.open||book.open()||e.metaKey||e.altKey)return
 const k=e.code
 if(e.ctrlKey&&!movement.includes(k)&&!k.startsWith('Control'))return
 if(movement.includes(k)){document.body.classList.remove('intro');e.preventDefault()}
 if(e.repeat)return
 if(k==='KeyG'){book.show();return}
 if(k==='KeyE'){book.place();return}
 if(k==='KeyM'){book.atlas();return}
 if(k==='KeyF'){lock();return}
 if(k==='KeyH'){hide();return}
 if(k==='Escape'){
  if(locked())release()
  else document.body.classList.remove('hide')
  return
 }
 if(/^Digit[0-9]$/.test(k)){go((+k.at(-1)||10)-1);return}
 if(!walk&&['KeyW','KeyA','KeyS','KeyD','Space','KeyC'].includes(k))go(1)
 if(k==='Space')player.jump()
 if(k==='KeyC')toggled=!toggled
 if(k==='KeyX'&&walk){runLock=!runLock;note(runLock?'常跑开启 · 按 X 恢复行走':'常跑关闭 · 按住 Shift 奔跑')}
 keys.add(k)
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',clear)
document.addEventListener('visibilitychange',clear)
jumpBtn.onpointerdown=e=>{e.preventDefault();player.jump()}
duckBtn.onpointerdown=e=>{e.preventDefault();toggled=!toggled}

const joy=$('#joy')
function stick(e){
 const b=joy.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,L=max(b.width*.32,Math.hypot(x,y))
 joyX=x/L;joyY=y/L;$('#joy i').style.transform='translate('+joyX*29+'px,'+joyY*29+'px)'
}
joy.onpointerdown=e=>{joy.setPointerCapture(e.pointerId);stick(e)}
joy.onpointermove=e=>{if(joy.hasPointerCapture(e.pointerId))stick(e)}
joy.onlostpointercapture=()=>{joyX=joyY=0;$('#joy i').style.transform=''}
function zoom(k){if(walk)fov=clamp(fov*k,29,94);else dist=clamp(dist*k,26,1150);dirty=true}
function pan(x,y){let k=dist*.76/innerHeight;tx=clamp(tx-k*(x*cos(yaw)-y*sin(yaw)),-160,160);tz=clamp(tz-k*(x*sin(yaw)+y*cos(yaw)),-200,200)}
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY*.0013,-.28,.28)))}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{if(locked())return;document.body.classList.remove('intro');dragged=false;ptr.set(e.pointerId,e);canvas.setPointerCapture(e.pointerId)}
canvas.onpointercancel=e=>ptr.delete(e.pointerId)
canvas.onpointerup=e=>{
 const click=ptr.has(e.pointerId)&&!dragged&&walk&&e.pointerType==='mouse'&&e.button===0&&!locked()
 ptr.delete(e.pointerId)
 if(click)lock()
}
canvas.onpointermove=e=>{
 let p=ptr.get(e.pointerId);if(!p||locked())return
 let x=e.clientX-p.clientX,y=e.clientY-p.clientY
 if(Math.abs(x)+Math.abs(y)>1)dragged=true
 if(ptr.size===2){
 let other=[...ptr.values()].find(v=>v!==p),len=a=>max(5,Math.hypot(a.clientX-other.clientX,a.clientY-other.clientY))
 zoom(len(p)/len(e));if(!walk)pan(x*.5,y*.5)
 }else if(!walk&&(e.buttons===2||e.shiftKey))pan(x,y)
 else{
 let k=walk?fov*.000062*gain.value/100:.005
 yaw-=x*k;pitch=clamp(pitch+y*k,-PI/2+.00001,walk?1.45:-.055)
 }
 ptr.set(e.pointerId,e);dirty=true
}
const book=journal({go,clear,release,note,props,view:()=>({pitch,fov}),enablePeople:()=>{if(!students.visible)actors.click()}})
addEventListener('resize',resize);resize();go(1);render()
$('#load').style.opacity=0;setTimeout(()=>$('#load').remove(),420);requestAnimationFrame(tick)
}
