import {walker,pace} from './walker.js'
import {H,site,windBox,clamp,surfaces,sweep,launchPoint,launch,stepPlane,predictThrow,catchBoxes,sampleWind,freshStory,advance} from './flight.js'
import {scenery} from './september.js'
import {fieldGuide,soundscape} from './guide.js'
import {touchControls} from './mobile.js'

const key='hangzhong.paper.1'
const {PI,cos,sin,atan2,hypot,exp}=Math
const delta=(a,b)=>atan2(sin(a-b),cos(a-b))
const debugMode=new URLSearchParams(location.search).has('debug')
const inside=(x,z)=>x>=-69.6&&x<64&&z>=-147&&z<=164&&!(z>30&&x< -32)&&!(z< -92&&x>48)&&!(x< -65&&Math.abs(z+36)>6)
export function startStory(g){
 const {world,T,cam,r,walls,cast}=g,canvas=r.domElement
 const V=(...a)=>new T.Vector3(...a)
 const boxes=surfaces(walls),user=walker(walls,{inside}),h=user.hero
 const root=new T.Group();world.add(root)
 const art=scenery(g,root),{plane}=art
 const clock=()=>performance.now()
 const pilot=cast.pilot.root,friend=cast.friend.root
 const keys=new Set()
 let saved=true,s=freshStory()
 try{
  const old=JSON.parse(localStorage.getItem(key))
  if(old?.version===1&&Array.isArray(old.events)&&site[old.safe])s={...s,...old,prefs:{...s.prefs,...old.prefs}}
 }catch{saved=false}
 const stage=()=>s.events.length
 const persist=()=>{try{localStorage.setItem(key,JSON.stringify(s))}catch{saved=false}}
 const sound=soundscape(()=>s.prefs)
 let flight=null,accum=0,launchTime=0,sharp=false,duck=false,aim=false,charging=false,charge=0,observing=false
 let runLock=false,sprint=0,velocity=0
 let t=0,last=clock(),step=0,vx=0,vz=0,lastStep=0,gold=stage()>=3?1:0
 let yaw=0,pitch=0,distance=3.2,shoulder=1,heading=0,freeLook=null
 let panel='',frozen=false,lastCast=null,photo=null,review=null,captured=null,dropTime=0,throwAt=-10,catchAt=-10
 let here=null,prompt='',target=null,sinceTip=0,arrived=false,firstUpper=false,frame=0,history=[],lastResult=""
 const now=(p)=>hypot(h.x-p.x,h.z-p.z)
 const near=(p,r=p.r)=>now(p)<r&&Math.abs(p.y-h.y)<1.25
 const guide=fieldGuide(execute,g.mobile)
 const touch=g.mobile?touchControls(canvas,turn,touchAction,sound.unlock):null
 const staticShots={A:[-70,1.668,-36,1.57,.075],B:[-6,1.668,-35.5,PI,.37],C:[-6,9.1,-19.75,0,-.37],D:[1,9.1,-19.55,-PI/2,0]}
 const position=(p)=>V(p.x,p.y,p.z)
 const groupView=(o)=>{cam.rotation.set(o.pitch,-o.yaw,0,'YXZ')}
 function hint(str,n=3){guide.tell(str);sinceTip=t+n}
 function clear(){
  touch?.reset()
  keys.clear();vx=vz=velocity=sprint=0;charging=aim=observing=false;charge=0;freeLook=null;user.stop()
 }
 function spawn(id){
  const p=site[id];user.spawn(p.x,p.z,p.y)
  yaw=p.yaw;pitch=p.pitch;heading=PI-yaw;runLock=false;distance=3.2;duck=false;clear()
 }
 function open(name){
  panel=name;clear()
  if(name){if(document.pointerLockElement===canvas)document.exitPointerLock();sound.quiet()}
  guide.panel(name,s,review,saved)
  last=clock()
 }
 function setStage(id,safe){
  if(!advance(s,id))return false
  if(safe)s.safe=safe
  persist();return true
 }
 function take(early){
  if(setStage('paper',early?'talk':'paper')){
   sound.cue('paper');open(early?'early':'letter')
  }
 }
 function caught(){
  if(setStage('caught')){
   catchAt=t;sound.cue('catch');flight=null;charging=false;aim=false
   hint(touch?'接住了！上三楼找红布。已解锁「折翼」。':'啪！他接住了　·　红布系在三楼栏杆上。按 Q 可折尖翼。',6)
  }
 }
 function discuss(){
  if(setStage('sketch','talk')){
   sound.cue('paper');open('sketch')
  }
 }
 function interact(){
  context()
  switch(here){
   case 'paper':take(false);break
   case 'friend':
    if(!stage())take(true)
    else if(stage()===1){
     if(s.misses>=3)open('offer')
     else hint('“往这边扔，我接得住！”　走回东梯旁的蓝色纸翼，面向我再投。',6)
    }else if(stage()===2)discuss()
    break
   case 'camera':setStage('camera','tripod');setupPhoto();break
   case 'window':s.windows=s.windows.length?[]:['sash'];persist();sound.cue('paper');hint(s.windows.length?'窗开了，穿堂风吹向院子。':'窗关上了。');break
   case 'look':face();break
   case 'retake':setupPhoto();break
   default:hint(touch?'点「转向」看路标，点「纸条」读提示。':'按 Tab 看纸条，按 T 看向下一处路标。')
  }
 }
 function face(){
  const p=target
  if(stage()===1&&near(site.launch,2.1)){
   yaw=atan2(-6-h.x,h.z+21)
   pitch=.45;hint(touch?'按住「投掷」蓄力，过半后松手':'看着飘起的叶子　·　按住左键蓄力，松手投出')
  }else if(stage()===1&&near(site.short,1.85)){
   yaw=atan2(-6-h.x,h.z+19.93);pitch=.11
  }else if(p){
   yaw=atan2(p.x-h.x,h.z-p.z)
   pitch=clamp(atan2(p.y-h.y,Math.max(2,now(p)))-.055,-.36,.5)
  }
 }
 function context(){
  const point=(x,z,label,y=.048)=>({x,z,label,y})
  const st=stage(),up=h.y>7
  here='';prompt=''
  const atFriend=near(site.friend,2.5)
  const highLane=up&&h.z> -21.3
  if(!st)target=site.paper
  else if(st===1){
   if(highLane)target=near(site.short,1.9)?site.friend:site.short
   else if(h.x< -53.7&&Math.abs(h.z+36)<3.6)target=point(-55,h.z<=-36?-40:-32,'绕过花盆')
   else if(h.x< -44.6)target=point(-44,h.z<=-36?-40:-32,'绕过镜子')
   else if(h.x< -41.5)target=point(-41,-36,'穿过大堂')
   else if(h.x< -21)target=point(-20,-36,'直穿大堂')
   else if(h.x< -17.75)target=point(-17.2,-34,'内院石板路')
   else if(near(site.launch,1.9))target=site.friend
   else target=site.launch
  }else if(st===2)target=site.friend
  else target=st===5?null:site.tripod
  // Approach each flight along its centreline. The two landings face opposite ways.
  const down=st===3||st===4
  if((st===2||st===1&&h.y>1)&&!highLane){
   if(h.x< -21)target=site.lane
   else if(h.z< -26&&h.x<1.45)target=point(2.2,-34,'石板路东端')
   else if(h.z< -24.44)target=point(2.2,-23.8,'右转去东梯')
   else if(h.z< -21&&h.x<3.8)target=point(4.31,-23.8,'三号楼东梯')
   else target=site.east
  }
  if((st===1||st===2)&&up&&h.z> -18.92&&h.x>5.3&&h.x<7.5)target=point(6.39,-19.51,'三楼外廊',7.48)
  if(down&&h.y>1)target=point(6.39,-19.51,'从东梯下楼',h.y)
  if(down&&h.y<1&&h.z> -33.2){
   if(h.z> -21.95)target=point(4.31,-22.82,'出东梯')
   else if(h.x>2.94&&h.z> -26)target=point(2.2,-22.82,'向左转')
   else target=point(2.2,-34,'沿树旁小路回院')
  }
  if(st>=1&&st<=4&&h.z> -21&&h.z< -12.6&&h.x>2.74&&h.x<8.5&&(down?h.y>.23||h.z> -18.5:!up)){
   const first=down?6.39:4.31,last=down?4.31:6.39
   const sideA=Math.abs(h.x-first)<.64
   const sideB=Math.abs(h.x-last)<.64
   if(h.z< -18.72&&!sideA)target=point(first,-19.5,'转入下一段',h.y)
   else if(h.z> -14.8&&!sideB)target=point(last,-14.14,'平台折返',h.y)
   else if(sideB)target=point(last,-19.51,down?'下楼':'上楼',h.y)
   else target=point(first,-14.14,down?'下楼':'上楼',h.y)
  }
  if(!st&&near(site.paper)){here='paper';prompt='捡起纸飞机'}
  else if(st<3&&atFriend){here='friend';prompt=st===2?'接过他的取景草图':'和挥手的同学说话'}
  else if(h.y>7&&h.y<8.8&&h.z> -20.28&&h.z< -18&&Math.abs(h.x+4.45)<1.3){
   here='window';prompt=s.windows.length?'关窗':'推开系布条的窗'
  }else if(st>=3&&near(site.tripod,1.29)){here=st===5?'retake':'camera';prompt=st===5?'再拍一张':'架好相机'}
  else if(st===1&&(near(site.launch,2.08)||near(site.short,1.55))){here='look';prompt='看向挥手的同学'}
  if(!st&&h.x> -51&&h.y<1)target=site.paper
  if(st===1&&s.misses>=3&&atFriend)prompt='交谈或当面递纸'
 }
 const env=()=>({boxes,targets:stage()===1?catchBoxes(s.prefs.help):null,open:!!s.windows.length})
 const inputs=()=>({x:h.x,y:h.y,z:h.z,duck:h.crouch,yaw,pitch,charge,sharp,time:t})
 function beginThrow(){
  if(!stage()){hint('先找到落在门口的纸飞机。');return}
  if(flight){hint(touch?'点「召回」取回飞机。':'按 R 召回纸飞机。');return}
  charging=true;charge=0;launchTime=clock()
 }
 function releaseThrow(){
  if(!charging)return
  charge=clamp(frozen?charge:Math.max(charge,(clock()-launchTime)/1000),0,1)
  lastCast=inputs();flight=launch(lastCast,boxes)
  charging=false;charge=0;throwAt=t;accum=0;sound.cue('paper')
  lastResult=flight.status
  if(flight.status==='blocked'){flight=null;hint('前面太窄，先退半步。')}
 }
 function recall(){
  if(!flight&&!charging)return
  if(flight&&flight.status==='flying'&&flight.age>.25)miss()
  flight=null;charging=false;charge=0;sound.cue('paper')
 }
 function miss(){
  if(stage()!==1)return
  s.misses++;persist()
  if(touch){hint(s.misses<3?'点「召回」再试，留意向上飘的叶子。':'暂停里可开完整预测线，也能上楼递纸。',5);return}
  hint(s.misses===1?'同学指了指院里的落叶。按 R 召回。':s.misses===2?'“看，树叶往楼上跑！”　按 R 再试。':'按 H 开关完整航线，也能上楼当面递纸。',5)
 }
 function physics(dt){
  accum+=dt
  while(accum>=H){
   accum-=H
   if(!flight||flight.status!=='flying')continue
   stepPlane(flight,env())
   lastResult=flight.status+(flight.glanced?' · 擦墙':'')
   if(flight.status==='caught'){if(s.prefs.help)s.assisted=true;caught();break}
   if(flight.status==='returned'){flight=null;miss();break}
   if(flight.status==='landed'){
    dropTime=t;art.landing.position.set(...flight.p);art.landing.position.y+=.01;art.landing.visible=true;miss()
   }
  }
  if(flight?.status==='landed'&&t-dropTime>6)flight=null
 }
 function setupPhoto(){
  flight=null;clear()
  photo={yaw:-PI/2,pitch:-.069,time:null,auto:false}
  review=null;open('');hint(touch?'滑动取景，点「快门」开始。':'拖动取景，按空格启动快门。',4)
 }
 function startTimer(auto=false){
  if(!photo||photo.time!==null)return
  clear();photo.auto=auto
  if(auto){photo.yaw=-PI/2;photo.pitch=-.069;user.spawn(site.pair.x,site.pair.z);heading=PI/2}
  photo.time=auto?.8:s.prefs.noClock?Infinity:8
  sinceTip=0;sound.cue('tick')
 }
 function checkFrame(o){
  for(const y of [.98,1.68]){
   const pt=o.position.clone();pt.y+=y
   const v=pt.clone().project(cam)
   if(v.z>1||v.z< -1||Math.abs(v.x)>.88||Math.abs(v.y)>.88||sweep(cam.position.toArray(),pt.toArray(),boxes,.03))return false
  }
  return true
 }
 function validPair(){
  return pilot.visible&&friend.visible&&checkFrame(pilot)&&checkFrame(friend)&&Math.abs(pilot.position.clone().project(cam).x-friend.position.clone().project(cam).x)>.092
 }
 function snap(){
  const ok=validPair()
  sound.cue('shutter')
  guide.flash()
  review={ok,image:canvas.toDataURL('image/jpeg',.97)}
  if(ok){
   setStage('photo','tripod')
   captured=review;sound.cue('end')
  }
  photo=null;open('review')
 }
 function execute(k,value){
  sound.unlock()
  if(k==='roam'){g.roam();return}
  if(k==='new'){open('confirm');return}
  if(k==='reset'){
   s=freshStory();persist();location.reload();return
  }
  if(k==='resume'){open('');return}
  if(k==='pause'){open('pause');return}
  if(k==='note'){open('note');return}
  if(k==='help'){s.prefs.help=!s.prefs.help;persist();hint(s.prefs.help?'完整航线已开启':'已恢复短航线');return}
  if(k==='hand'){if(stage()===1&&s.misses>=3&&near(site.friend,2.5)){s.assisted=true;caught()}open('');return}
  if(k==='photo'){setupPhoto();return}
  if(k==='auto'){open('');setupPhoto();startTimer(true);return}
  if(k==='fire'){if(photo?.time===Infinity&&validPair())photo.time=0;else startTimer();return}
  if(k==='download'){
   const pic=review||captured
   if(!pic)return
   const a=document.createElement('a');a.href=pic.image;a.download=pic.ok?'航中2006-今天齐了.jpg':'航中2006-等你入画.jpg';a.click();return
  }
  if(k==='show'){review=captured;open('review');return}
  if(k==='interact')interact()
  if(Object.hasOwn(s.prefs,k)){
   s.prefs[k]=value;persist()
   if(k==='low')resize()
   if(k==='volume')sound.volume()
   guide.prefs(s.prefs)
  }
 }
 function followCamera(dt){
  const close=aim||charging
  const look=V(Math.sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch))
  const side=V(cos(yaw),0,sin(yaw))
  const follow=flight?.status==='flying'&&keys.has('KeyV')&&!s.prefs.still
  let origin=V(h.x,h.eye-.14,h.z)
  let offset=look.clone().multiplyScalar(close?-2.18:-3.2).addScaledVector(side,(close?.69:near(site.launch,4)?.72:.37)*shoulder)
  offset.y+=close?.23:.49
  let view={yaw,pitch:pitch-(close?.02:.129)}
  if(follow){
   const dest=V(...flight.p),dir=V(...flight.v).normalize()
   const tail=dir.clone().multiplyScalar(-2.5);tail.y+=.62
   if(!sweep(dest.toArray(),dest.clone().add(tail).toArray(),boxes,.18)){
    origin=dest;offset=tail;view={yaw:atan2(dir.x,-dir.z),pitch:Math.asin(dir.y)-.13}
   }
  }
  const to=origin.clone().add(offset)
  const hit=sweep(origin.toArray(),to.toArray(),boxes,.164)
  const length=Math.max(.01,offset.length()*(hit?Math.max(0,hit.t-.02):1))
  distance=Math.min(length,distance+dt*4.8)
  cam.position.copy(origin).addScaledVector(offset.normalize(),distance)
  if(close&&origin.y===h.eye-.14){
   // Centre the sight on the release ray at throwing distance, even after swapping shoulders.
   const focus=V(...launchPoint(inputs())).addScaledVector(look,h.y>6?7:13).sub(cam.position)
   view={yaw:atan2(focus.x,-focus.z),pitch:atan2(focus.y,hypot(focus.x,focus.z))}
  }
  pilot.visible=distance>.57||origin.y!==h.eye-.14
  cast.pilot.head.visible=distance>1.05
  const wide=portraitFov()
  groupView(view);cam.fov+=((close?43+wide:52+wide+(s.prefs.still?0:sprint*4))-cam.fov)*(1-exp(-dt*12))
 }
 function actorFrame(dt,moving){
  const visualY=h.eye-(h.crouch?.94:1.62)
  pilot.position.set(h.x,Math.max(h.y-.24,visualY)+(near(site.launch,10)&&Math.abs(h.z+34)<1.21?.063:0),h.z)
  pilot.rotation.y=heading
  if(stage()>=3&&!arrived&&now(site.friend)>8){
   const screen=position(site.friend).project(cam)
   if(h.y<4.2||screen.z>1||Math.abs(screen.x)>1.15)arrived=true
  }
  if(stage()<3||!arrived){
   friend.position.set(-6,7.48,-20.24);friend.rotation.y=PI
   if(h.y>7&&Math.abs(h.z+19.6)<2)friend.rotation.y=h.x>-6?PI/2:-PI/2
  }else{
   friend.position.set(-5.8,.116,-34.63);friend.rotation.y=PI/2
  }
  friend.visible=true
  const u=t-throwAt
  const showFlight=flight||stage()===0
  plane.visible=!!showFlight
  if(!stage()){
   plane.position.set(site.paper.x+.1*sin(t*2),.22+.044*sin(t*2),site.paper.z)
   plane.rotation.set(-.09,1.16+.23*sin(t*2.4),.13*sin(t*3),'YXZ')
   plane.scale.setScalar(1.17)
  }else if(flight){
   plane.position.set(...flight.p)
   const [x,y,z]=flight.v
   plane.rotation.set(flight.status==='flying'?-atan2(y,hypot(x,z)):0,atan2(x,z),flight.bank,'YXZ')
   plane.scale.set(sharp?.62:1,1,sharp?1.28:1)
  }
  if(stage()&&!flight&&!photo&&(aim||charging)){
   const input=inputs()
   const preview=predictThrow(input,env(),s.prefs.help?12:.45)
   art.line(preview.points)
  }else art.line([])
  art.update(s.prefs.still?t*.28:t,gold,s,charge,{
   moving,step,sprint,air:!h.grounded,duck:h.crouch,phase:stage(),sharp,photo:!!photo,
   held:stage()>0&&!flight&&u>.21,aiming:aim||charging,releasing:u<.36?1-u/.36:0,
   releasePoint:launchPoint(inputs()),pitch,observe:observing?1:0,wave:stage()<2,catching:t-catchAt<1.17
  })
 }
 function frameScene(dt,moving){
  if(debugMode&&debug.helpers)debug.helpers.visible=debug.visible&&!photo
  if(photo){
   cam.position.set(.65,1.39,-34);cam.fov=clamp(31/Math.min(1,cam.aspect),31,60);groupView(photo)
   pilot.visible=cast.pilot.head.visible=now(site.tripod)>1.33
  }else followCamera(dt)
  cam.near=.045;cam.updateProjectionMatrix();cam.updateMatrixWorld()
  actorFrame(dt,moving)
  r.render(world,cam)
 }
 function checkpoint(){
  if(!h.grounded||flight||photo)return
  for(const id of ['gate','paper','hall','lane','launch','east','middle','short','talk','tripod']){
   const spot=site[id]
   if(s.safe!==id&&near(spot,1.28)&&Math.abs(h.y-spot.y)<.12){
    s.safe=id;persist();break
   }
  }
 }
 function simulate(dt){
  t+=dt
  if(stage()>=3)gold=Math.min(1,gold+dt/10)
  if(charging)charge=clamp(charge+dt,0,1)
  const held=(a,b)=>+(keys.has(a)||keys.has(b))
  let right=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+(touch?.axis.x||0)
  let forward=held('KeyW','ArrowUp')-held('KeyS','ArrowDown')+(touch?.axis.y||0)
  const axis=Math.max(1,hypot(right,forward)),boost=held('ShiftLeft','ShiftRight')
  const running=boost||!photo&&(runLock||touch?.axis.run)
  const speed=h.crouch||duck?pace.duck:photo?(boost?5.2:pace.frame):running?pace.run:pace.walk
  if(photo?.time===null||photo?.auto)right=forward=0
  const smooth=1-exp(-dt*(photo?19:right||forward?18:24))
  vx+=(right*speed/axis-vx)*smooth;vz+=(forward*speed/axis-vz)*smooth
  const dir=photo?photo.yaw:yaw
  const oldX=h.x,oldZ=h.z
  const rate=h.crouch||duck?pace.duck:pace.run
  user.update(dt,vx/rate,vz/rate,dir,true,duck)
  const moved=hypot(h.x-oldX,h.z-oldZ)
  velocity=moved/Math.max(dt,.0001)
  const motion=clamp(velocity/pace.walk,0,1)
  sprint+=(clamp((velocity-pace.walk)/(pace.run-pace.walk),0,1)-sprint)*(1-exp(-dt*14))
  // Distance drives the gait. A longer stride at speed avoids double-time leg swings.
  const stride=h.crouch?.66:.71+.55*motion+.56*sprint
  step+=moved*PI/stride
  if(step-lastStep>PI){if(h.grounded)sound.cue('foot',h.y>1);lastStep=step}
  let turn=heading
  if(photo)turn=motion>.1?PI-dir-atan2(vx,vz):PI-photo.yaw+PI
  else if(aim||charging||t-throwAt<.32)turn=PI-yaw
  else if(motion>.02)turn=PI-dir-atan2(vx,vz)
  heading+=delta(turn,heading)*(1-exp(-dt*17))
  if(!firstUpper&&h.y>=7.45){firstUpper=true;sound.cue('upper');hint('三层外廊　·　向西沿栏杆走',3)}
  physics(dt);checkpoint();context()
  if(photo&&Number.isFinite(photo.time)){
   const before=Math.ceil(photo.time);photo.time=Math.max(0,photo.time-dt)
   if(Math.ceil(photo.time)!==before)sound.cue('tick')
  }
  return motion
 }
 function draw(dt,motion){
  frameScene(dt,motion)
  const framing=photo&&validPair()
  sound.update(t,h,yaw,sampleWind([h.x,h.y+1,h.z],t,!!s.windows.length))
  const state={stage:stage(),photo,framing,s,h,cam,T,runLock,sprint,aim:aim||charging,charging,duck,sharp,charge,flight,target,here,prompt,t,observing,sinceTip,debug:debugMode&&debug.visible,lastResult,distance,frame,history}
  guide.update(state)
  touch?.update(state)
  if(photo&&photo.time===0)snap()
 }
 function touchAction(k,phase){
  if(k==='wind'){observing=phase==='down';return}
  if(k==='follow'){if(phase==='down')keys.add('KeyV');else keys.delete('KeyV');return}
  if(k==='throw'&&phase!=='down'){
   if(phase==='cancel'){charging=false;charge=0}
   else if(!panel&&!photo)releaseThrow()
   return
  }
  if(panel)return
  if(photo){
   if(k==='exit'){photo=null;open('pause')}
   else if(k==='fire'||k==='auto')execute(k)
   return
  }
  if(k==='jump')user.jump()
  if(k==='duck')duck=!duck
  if(k==='face'){context();face()}
  if(k==='swap')shoulder*=-1
  if(k==='aim')aim=!aim
  if(k==='throw')beginThrow()
  if(k==='recall')recall()
  if(k==='fold'&&!flight&&stage()>=2){sharp=!sharp;sound.cue('paper');hint(sharp?'尖翼 · 更快，下沉也更快':'宽翼 · 滑翔更远',2)}
 }
 function keydown(e){
  if(e.metaKey||e.altKey)return
  const k=e.code
  if(k==='Tab'||k==='Space'||k.startsWith('Arrow'))e.preventDefault()
  if(e.repeat)return
  sound.unlock()
  if(k==='Escape'){
   if(panel)open('')
   else if(photo){photo=null;open('pause')}
   else open('pause')
   return
  }
  if(k==='Tab'){open(panel?'':'note');return}
  if(panel){if(['KeyE','Enter','Space'].includes(k))open('');return}
  if(k==='KeyF'){lock();return}
  if(k==='KeyH'&&s.misses>=3){execute('help');return}
  if(debugMode&&debug.key(k))return
  if(photo){
   if(k==='Space'||k==='KeyE'){execute('fire');return}
   if(k==='KeyX'){execute('auto');return}
  }else{
   if(k==='KeyE')interact()
   if(k==='Space')user.jump()
   if(k==='KeyC')duck=!duck
   if(k==='KeyX'){runLock=!runLock;hint(runLock?'常跑开启　·　按 X 恢复行走':'常跑关闭　·　按住 Shift 奔跑',2)}
   if(k==='KeyQ'&&!flight){if(stage()>=2){sharp=!sharp;sound.cue('paper')}else hint('把飞机送到三楼，就能折尖翼。')}
   if(k==='KeyR')recall()
   if(k==='KeyT')face()
   if(k==='KeyZ')shoulder*=-1
   if(k==='KeyB')observing=true
   if(k==='KeyI')aim=!aim
   if(k==='KeyJ')beginThrow()
  }
  if(!panel)keys.add(k)
 }
 function lock(){
  if(document.pointerLockElement===canvas){document.exitPointerLock();return}
  const fallback=()=>hint('按住鼠标中键或右键拖动转向，I 瞄准，长按 J 投掷。',5)
  try{if(canvas.requestPointerLock)canvas.requestPointerLock()?.catch(fallback);else fallback()}catch{fallback()}
 }
 function turn(x,y){
  if(photo){
   if(photo.time===null){
    photo.yaw=clamp(photo.yaw+x*.002,-PI/2-.52,-PI/2+.52)
    photo.pitch=clamp(photo.pitch-y*.002,-.42,.32)
   }
  }else{
   const rate=(aim||charging)?.00156:.00256
   yaw+=x*rate;pitch=clamp(pitch-y*rate,-1.06,1.27)
  }
 }
 addEventListener('keydown',keydown)
 addEventListener('keyup',e=>{
  keys.delete(e.code)
  if(e.code==='KeyJ'&&!panel)releaseThrow()
  if(e.code==='KeyB')observing=false
 })
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onpointerdown=e=>{
  if(panel||e.pointerType!=='mouse')return
  sound.unlock()
  if(photo||e.button===1||e.button===2||e.button===0&&!stage()){
   freeLook=e.pointerId
   if(e.button===2&&!photo)aim=true
   if(!document.pointerLockElement)canvas.setPointerCapture(e.pointerId)
  }else if(e.button===0)beginThrow()
 }
 addEventListener('pointerup',e=>{
  if(panel||e.pointerType!=='mouse')return
  if(e.pointerId===freeLook)freeLook=null
  if(e.button===2)aim=false
  if(e.button===0&&!photo)releaseThrow()
 })
 addEventListener('mousemove',e=>{
  if(!panel&&(document.pointerLockElement===canvas||freeLook!==null)){
   if(Math.abs(e.movementX)<innerWidth*.6&&Math.abs(e.movementY)<innerHeight*.6)turn(e.movementX,e.movementY)
  }
 })
 document.addEventListener('pointerlockchange',()=>{
  if(!document.pointerLockElement&&!panel&&!photo)open('pause')
 })
 const blur=()=>{if(!panel){open('pause')}}
 addEventListener('blur',blur)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()})
 canvas.onpointercancel=e=>{if(e.pointerType==='mouse')clear()}
 function portraitFov(){return touch?clamp((1-cam.aspect)*26,0,15):0}
 function resize(){
  touch?.reset()
  cam.aspect=innerWidth/innerHeight
  const pixels=s.prefs.low?620000:touch?950000:2200000
  r.setPixelRatio(Math.min(devicePixelRatio,s.prefs.low?.72:touch?1.35:1.5,Math.sqrt(pixels/innerWidth/innerHeight)))
  r.setSize(innerWidth,innerHeight,false)
 }
 addEventListener('resize',resize)
 function tick(ms){
  requestAnimationFrame(tick)
  if(frozen||panel||document.hidden){last=ms;return}
  const dt=clamp((ms-last)/1000,0,.25);last=ms
  history.push(ms);if(history.length>75)history.shift()
  const motion=simulate(dt);draw(dt,motion);frame++
 }
 const debug=makeDebug()
 function makeDebug(){
  let gizmos
  function drawHelpers(){
   if(!gizmos){
    gizmos=new T.Group();world.add(gizmos)
    const geo=new T.EdgesGeometry(new T.BoxGeometry(1,1,1))
    function add(x,y,z,w,h,d,a,color){
     const obj=new T.LineSegments(geo,new T.LineBasicMaterial({color,transparent:true,opacity:.66}))
     obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.y=a;gizmos.add(obj)
    }
    const [x,y,z,w,a,d]=windBox
    add(x,y,z,w*2,a*2,d*2,0,0x62ffff)
    for(const [x,z,w,d,c,q,lo,hi] of boxes){
     if(x>17||x< -76||z< -48||z> -11||lo>11)continue
     add(x,(lo+hi)/2,z,w*2,hi-lo,d*2,-atan2(q,c),0xaf6755)
    }
    for(const [x,z,w,d,,,lo,hi] of catchBoxes())add(x,(lo+hi)/2,z,w*2,hi-lo,d*2,0,0xff66bb)
    for(const p of Object.values(site))add(p.x,p.y+.4,p.z,.4,.8,.4,0,0x93ff42)
   }
   api.helpers=gizmos;gizmos.visible=api.visible
  }
  const api={
   visible:false,key(k){
    if(k==='Backquote'){api.visible=!api.visible;guide.debug(api.visible);drawHelpers();return true}
    if(k==='KeyL'&&lastCast){flight=launch(lastCast,boxes);accum=0;return true}
    return false
   }
  }
  if(debugMode)Object.assign(window,{wing:Object.assign(api,{
   h,site,boxes,cam,r,world,guide,staticShots,cast,art,walls,
   read:()=>({h:{...h},yaw,pitch,t,stage:stage(),safe:s.safe,prefs:s.prefs,events:s.events,misses:s.misses,here,prompt,flight,runLock,sprint,velocity,lastResult,distance,assisted:s.assisted,photo,panel,target,frame,heading,lastCast,gold,history,ok:photo&&validPair()}),
   freeze(v=true){frozen=v;last=clock()},
   spawn,execute,context,face,interact,simulate,draw,turn,keys,open,
   rotate(y,p){yaw=y;pitch=p},
   restore(n,id){s=freshStory();for(const event of ['paper','caught','sketch','camera','photo'].slice(0,n))advance(s,event)
    s.safe=id;gold=n>=3?1:0;photo=null;flight=null;arrived=n>=4;open('');spawn(id);context();persist()},
   view(id){
    const [x,y,z,a,b]=staticShots[id];cam.fov=64;cam.position.set(x,y,z);groupView({yaw:a,pitch:b});cam.updateProjectionMatrix()
    pilot.visible=false;art.folded.visible=false;if(id==='C')friend.visible=false;r.render(world,cam)
   }
  })})
  return api
 }
 spawn(s.safe);context();resize();guide.prefs(s.prefs)
 art.landing.visible=false;cam.fov=52+portraitFov();draw(0,0)
 document.getElementById('load').remove()
 if(stage()===4&&near(site.tripod,2.5))setupPhoto()
 if(!stage())hint('雨刚停。门口那张纸，好像在动。',5)
 last=clock();requestAnimationFrame(tick)
}
