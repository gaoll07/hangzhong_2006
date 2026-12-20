// Pointer capture keeps the stick, camera and held actions independent, even
// when a finger slides over another control or leaves the original button.
const icons={
 face:['转向','M12 2 21 22 12 17 3 22Z'],
 jump:['跳跃','M12 17V3m-6 6 6-6 6 6M4 19v2h16v-2'],
 duck:['蹲下','M5 7h14M7 13l5 5 5-5M12 7v11'],
 aim:['瞄准','M12 2v5m0 10v5M2 12h5m10 0h5M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0Z'],
 throw:['投掷','M2 10 22 2l-7 20-5-8-8-4Z M10 14 22 2M10 14l-2 5 4-2'],
 recall:['召回','M4 10a8 8 0 1 1 1 7M4 4v6h6'],
 follow:['跟机','M1 12Q12-3 23 12 12 27 1 12ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z'],
 wind:['观风','M2 12h17a3 3 0 1 0-3-3M3 8h6a3 3 0 1 0-3-3M4 16h10a3 3 0 1 1-3 3'],
 fold:['折翼','M2 6h20L7 21l-5-15 12 6M22 6l-8 6'],
 swap:['换肩','M3 8h18l-5-5M21 16H3l5 5'],
 fire:['快门','M3 7h4l2-3h6l2 3h4v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z'],
 auto:['自动站位','M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5M8 17q4-7 8 0M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z'],
 exit:['退出取景','M18 6 6 18M6 6l12 12']
}
export function touchControls(canvas,turn,action,unlock){
 const parent=document.getElementById('chapter')
 const pad=document.createElement('div')
 pad.id='touchPad'
 pad.innerHTML='<div id="moveDisk" aria-label="移动摇杆"><i></i></div>'
 parent.insertBefore(pad,document.getElementById('blink'))
 const disk=pad.firstChild,knob=disk.firstChild
 const buttons={},held=new Map()
 for(const [key,[label,path]] of Object.entries(icons)){
  const b=document.createElement('button')
  b.dataset.pad=key
  b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg><span>'+label+'</span>'
  pad.append(b);buttons[key]=b
 }
 const axis={x:0,y:0,run:false}
 function stick(x,y,r){
  const d=Math.hypot(x,y),u=d/r
  const speed=Math.min(1,Math.max(0,(u-.1)/.58))/(d||1)
  axis.x=x*speed;axis.y=-y*speed
  // A small gap between start and stop prevents flicker at the rim.
  axis.run=u>(axis.run ? .82 : .96)
  disk.classList.toggle('fast',axis.run)
  const scale=r/Math.max(r,d)
  knob.style.transform='translate('+x*scale+'px,'+y*scale+'px)'
 }
 function move(e){
  const p=held.get(e.pointerId)
  if(!p)return
  if(p.key==='stick')stick(e.clientX-p.x,e.clientY-p.y,p.r)
  if(p.key==='look'||p.key==='throw'){
   const scale=Math.min(2.65,1024/Math.min(innerWidth,innerHeight))
   turn((e.clientX-p.x)*scale,(e.clientY-p.y)*scale)
   p.x=e.clientX;p.y=e.clientY
  }
 }
 function end(id,cancel){
  const p=held.get(id)
  if(!p)return
  held.delete(id)
  if(p.key==='stick')stick(0,0,1)
  if(p.key==='throw'||p.key==='wind'||p.key==='follow')action(p.key,cancel?'cancel':'up')
  if(p.el.hasPointerCapture(id))p.el.releasePointerCapture(id)
 }
 function down(e){
  if(e.button!==0||e.currentTarget===canvas&&e.pointerType==='mouse')return
  const el=e.currentTarget===canvas?canvas:e.target.closest('button,#moveDisk')
  if(!el)return
  e.preventDefault()
  const key=el===canvas?'look':el===disk?'stick':el.dataset.pad
  for(const p of held.values())if(p.key===key)return
  unlock()
  const p={key,el,x:e.clientX,y:e.clientY}
  el.setPointerCapture(e.pointerId)
  held.set(e.pointerId,p)
  if(key==='stick'){
   const {x,y,width:r}=disk.getBoundingClientRect()
   p.x=x+r/2;p.y=y+r/2;p.r=r*.39
   move(e)
  }else if(key!=='look')action(key,'down')
 }
 for(const el of [pad,canvas]){
  el.addEventListener('pointerdown',down)
  el.addEventListener('pointermove',move)
  el.addEventListener('pointerup',e=>end(e.pointerId,false))
  for(const type of ['pointercancel','lostpointercapture'])el.addEventListener(type,e=>end(e.pointerId,true))
  el.oncontextmenu=e=>e.preventDefault()
 }
 function update({stage,photo,flight,aim,charging,charge,duck,sharp,observing,s,framing,target}){
  const ready=!!stage&&!photo&&!flight
  const show=(key,visible,on=false)=>{
   const el=buttons[key],hidden=!visible
   if(el.hidden!==hidden)el.hidden=hidden
   el.classList.toggle('lit',!!on)
  }
  show('face',!photo&&target)
  show('jump',!photo)
  show('duck',!photo,duck)
  show('aim',ready,aim)
  show('throw',ready)
  show('recall',flight&&!photo)
  show('follow',flight?.status==='flying'&&!s.prefs.still,heldFollow())
  show('wind',stage&&!photo,observing)
  show('fold',ready&&stage>=2&&!aim,sharp)
  show('swap',ready&&aim)
  show('fire',photo?.time===null||photo?.time===Infinity,framing)
  show('auto',photo&&!photo.auto)
  show('exit',photo)
  const hideDisk=!!photo&&(photo.time===null||photo.auto)
  if(disk.hidden!==hideDisk)disk.hidden=hideDisk
  if(charging)buttons.throw.style.setProperty('--charge',Math.round(charge*360)+'deg')
  buttons.throw.classList.toggle('charging',charging)
  const label=buttons.duck.lastChild,text=duck?'起立':'蹲下'
  if(label.textContent!==text)label.textContent=text
 }
 function heldFollow(){
  for(const p of held.values())if(p.key==='follow')return true
  return false
 }
 return {axis,update,reset(){for(const id of held.keys())end(id,true)}}
}
