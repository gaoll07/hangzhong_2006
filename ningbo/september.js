import {gait} from './stride.js'
import {site,sampleWind,clamp} from './flight.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const {PI,sin,cos}=Math

export function scenery(g,group){
 const {T,world,cast,texture,sun,sky,skyMat,cam,r,mirror}=g
 let seed=217,random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const at=(o,x,y,z,parent=group)=>{parent.add(o);o.position.set(x,y,z);return o}
 const lit=(color,options)=>new T.MeshLambertMaterial({color,side:T.DoubleSide,...options})
 const plain=(color,options)=>new T.MeshBasicMaterial({color,side:T.DoubleSide,...options})
 const mesh=(geo,m,...args)=>at(new T.Mesh(geo,m),...args)
 const block=(w,h,d,color,...args)=>mesh(new T.BoxGeometry(w,h,d),lit(color),...args)
 const red=0xe85936,indigo=0x184862
 // Batch the repeated ground details and moving leaves separately.
 function batch(geometry,material,count){
  const inst=at(new T.InstancedMesh(geometry,material,count),0,0,0)
  const temp=new T.Object3D()
  const put=(i,x,y,z,a,b,c,sx,sy,color)=>{
   temp.position.set(x,y,z);temp.rotation.set(a,b,c);temp.scale.set(sx,sy,1);temp.updateMatrix()
   inst.setMatrixAt(i,temp.matrix)
   if(color)inst.setColorAt(i,new T.Color(color))
  }
  return {inst,put}
 }
 function sheet(pts,mat,parent){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  geo.computeVertexNormals()
  return mesh(geo,mat,0,0,0,parent)
 }
 function paper(){
  const plane=at(new T.Group(),0,0,0)
  for(const s of [-1,1]){
   sheet([0,0,.36,s*.307,.018,-.22,s*.023,0,-.15],lit(0xffcf6e,{emissive:0x5e4319}),plane)
   sheet([0,.002,.36,s*.023,.002,-.15,0,-.112,-.207],lit(0xe6792c),plane)
   sheet([s*.12,.012,.107,s*.22,.017,-.07,s*.21,.019,-.175],plain(0xfff4cf),plane)
   for(let i=0;i<4;i++){
    const line=block(.07+i*.006,.003,.008,0x25456a,s*.091,.009,-.006-i*.031,plane)
    line.rotation.y=s*.23
   }
  }
  return plane
 }
 const plane=paper(),folded=paper()
 const landing=mesh(new T.RingGeometry(.24,.27,32),plain(0xcbeff3,{transparent:true,opacity:.63}),0,0,0)
 landing.rotation.x=-PI/2
 const trail=new T.BufferGeometry()
 const trailData=new T.BufferAttribute(new Float32Array(1086*3),3)
 trail.setAttribute('position',trailData)
 const prediction=at(new T.LineSegments(trail,new T.LineBasicMaterial({color:0xffef99})),0,0,0)
 prediction.frustumCulled=false
 const line=points=>{
  let i=0
  for(let k=0;k<points.length-1;k+=3){
   trailData.setXYZ(i++,...points[k]);trailData.setXYZ(i++,...points[Math.min(k+2,points.length-1)])
  }
  trailData.needsUpdate=true;trail.setDrawRange(0,i)
 }
 const dark=texture(64,64,c=>{
  const t=c.createRadialGradient(32,32,6,32,32,32);t.addColorStop(0,'#1d292dbb');t.addColorStop(1,'#14263400')
  c.fillStyle=t;c.fillRect(0,0,64,64)
 })
 const shadow=()=>{const obj=mesh(new T.PlaneGeometry(1.28,.81),plain(0xffffff,{map:dark,transparent:true,depthWrite:false}),0,0,0)
 obj.rotation.x=-PI/2;return obj}
 const shadows=[shadow(),shadow(),shadow()]
 const paperTrail=[]
 for(const [j,pos] of ['launch','short','tripod','pair'].entries()){
  const {x,y,z}=site[pos]
  const mark=texture(256,256,c=>{
   c.strokeStyle=j===1?'#85edff':'#fff1b0';c.lineWidth=6;c.setLineDash([26,8]);c.beginPath();c.arc(128,128,110,0,PI*2);c.stroke()
   c.setLineDash([]);c.beginPath()
   if(j===2){c.rect(63,90,130,83);c.moveTo(152,130);c.arc(128,130,24,0,PI*2)}
   else if(j===3){c.ellipse(109,100,12,30,.25,0,PI*2);c.moveTo(166,153);c.ellipse(153,153,12,30,-.25,0,PI*2)}
   else{c.moveTo(128,46);for(const p of [[192,161],[135,144],[128,180],[118,141],[63,161],[128,46],[128,178]])c.lineTo(...p)}
   c.stroke()
  })
  const m=mesh(new T.PlaneGeometry(1.56,1.56),plain(0xffffff,{map:mark,transparent:true,opacity:.89,depthWrite:false}),x,y+(j===1?.016:.085),z)
  m.rotation.set(-PI/2,0,j===1?PI/2:PI)
  paperTrail.push(m)
 }
 // Fixed tripod and a small event camera. Its front is hidden while shooting.
 const stand=at(new T.Group(),site.tripod.x,.068,site.tripod.z)
 for(let i=0;i<3;i++){
  const leg=at(new T.Group(),0,1.22,0,stand)
  leg.rotation.y=i*PI*2/3
  block(.028,1.31,.03,0x353834,0,-.61,.215,leg).rotation.x=-.34
 }
 block(.148,.19,.31,indigo,0,1.34,0,stand)
 block(.095,.13,.14,0x222329,-.09,1.34,0,stand)
 block(.03,.047,.066,0xfff5e4,-.072,1.41,-.111,stand)
 // Narrow drains and wet patches. A tiny tinted environment map is painted
 // from the local pier and sky colours rather than reflecting the whole scene.
 const water=texture(256,128,(c,w,h)=>{
  const gradient=c.createLinearGradient(0,0,0,h)
  gradient.addColorStop(0,'#7299a2');gradient.addColorStop(.58,'#e1f2ef');gradient.addColorStop(1,'#73a3ae')
  c.fillStyle=gradient;c.fillRect(0,0,w,h)
  for(let x of [23,166]){
   c.fillStyle='#dfcfb5';c.fillRect(x,0,38,88)
   for(let k=0;k<10;k++){c.fillStyle='#75665088';c.fillRect(x,k*9,38,1)}
  }
  for(let i=0;i<260;i++){c.fillStyle='#fffee93d';c.fillRect(random()*w,random()*h,random()*33,1)}
 })
 const wet=[]
 for(const [x,z,a,b] of [[-65,-35,1.73,.72],[-63,-36,.42,.94],[-51.1,-39.9,1.61,.42],[-8.4,-33.71,.88,.29]]){
  const geo=new T.CircleGeometry(1,40)
  const p=geo.attributes.position
  for(let k=1;k<=41;k++){const d=1+.13*sin(k*PI*.25)+.064*cos(k*PI*.55);p.setXY(k,p.getX(k)*d,p.getY(k)*d)}
  const pond=mesh(geo,plain(0xffffff,{map:water,transparent:true,opacity:.55,depthWrite:false}),x,x>-10?.123:.088,z)
  pond.scale.set(a,b,1);pond.rotation.x=-PI/2;wet.push(pond)
 }
 const drains=batch(new T.BoxGeometry(.045,.013,.56),lit(0x646463),40)
 for(let side of [-1,1]){
  const z=-36+side*7.4
  mesh(new RoundedBoxGeometry(2.06,4.3,2.95,2,.068),lit(0xe4d8b8),-66,2.12,z).position.x+=.04
  block(2.08,.13,3.02,0xa7a69d,-65.99,.11,z)
  for(let j=0;j<20;j++)drains.put((side+1)*10+j,-63.1+.117*j,.077,-36+side*3.9,0,0,0,1,1)
 }
 // Additional reading depth at the corridor and classroom entry.
 const fallen=batch(new T.CircleGeometry(.053,5),lit(0xffffff),66)
 for(let j=0;j<3;j++){
  const y=.18+j*3.65
  block(19.9,.12,.14,0x789a97,-5.17,y+.062,-18.49)
  block(20,.08,.14,0x6b8281,-5.24,y+3.14,-20.46)
  for(let i=0;i<5;i++){
   block(.86,.055,.072,0xd4e1d7,-9.1+i*1.62,y+1.32,-18.58)
  }
  for(let i=0;i<22;i++){
   fallen.put(j*22+i,-10+random()*12,y+.014,-20.3+random()*.71,-PI/2,0,random()*6,1.87,1,i%2?0xd79247:0x927839)
  }
 }
 // A hinged transom on the 3rd-floor gallery. Its future wind is sampled by
 // the paper, the cloth and the leaf field through the same function.
 const sash=at(new T.Group(),-5.35,8.9,-18.67)
 block(1.09,1.28,.052,0x386461,.55,.64,0,sash)
 mesh(new T.PlaneGeometry(.95,1.13),plain(0xcdeeee,{transparent:true,opacity:.58}),.55,.64,-.034,sash)
 block(.05,1.16,.08,0xfff6dd,.55,.64,0,sash)
 block(.1,.43,.06,red,.99,.16,-.069,sash)
 const curtain=mesh(new T.PlaneGeometry(.64,1.27,5,7),lit(0x76b8be),-4.75,9.55,-18.5)
 const cloth=at(new T.Group(),-5.69,8.68,-20.97)
 for(let i=0;i<2;i++){
  const tail=mesh(new T.PlaneGeometry(.225,1.45-i*.46,4,10),lit(i?0xea2411:0xcc170a,{emissive:0x6b0906}),i*.15,0,0,cloth)
  tail.geometry.translate(0,-(.725-i*.23),0)
 }
 const flags=[]
 for(let i=0;i<11;i++){
  const x=-11.8+i*1.09
  if(Math.abs(x+6)<1.65)continue
  const flag=sheet([-.36,0,0,.36,0,0,.04,-.64,0],lit([0xffad40,0x31b0af,0xfff9b1][i%3]),group)
  flag.position.set(x,4.82,-21.03);flags.push(flag)
 }
 block(11.8,.024,.028,0x875739,-6.4,4.82,-21.01)
 const leaves=batch(new T.CircleGeometry(.068,5),plain(0xffffff),52)
 leaves.inst.frustumCulled=false
 for(let i=0;i<52;i++)leaves.inst.setColorAt(i,new T.Color([0xffcf54,0xefe994,0xe89833,0xcfe77b][i%4]))
 const stream=[]
 for(let i=0;i<8;i++){
  const geo=new T.BufferGeometry().setFromPoints([[-.16,-.23,0],[0,0,0],[.16,-.23,0],[0,0,0],[0,-.83,0]].map(p=>new T.Vector3(...p)))
  stream.push(at(new T.Line(geo,new T.LineBasicMaterial({color:0xfffcb6})),0,0,0))
 }
 const scraps=[0,1,2].map(()=>mesh(new T.PlaneGeometry(.25,.334),lit(0xfff7dc),0,0,0))
 const skyA=new T.Color(0x8cabbf),skyB=new T.Color(0xa08aa6),fogA=new T.Color(0xe2ebed),fogB=new T.Color(0xffdfbf)
 const tintA=new T.Color(0xfff8df),tintB=new T.Color(0xffb46b),glowA=new T.Color(0xf5f7ed),glowB=new T.Color(0xffcc82)
 sun.position.set(-212,194,-173);sun.shadow.camera.left=-93;sun.shadow.camera.right=93;sun.shadow.camera.top=85;sun.shadow.camera.bottom=-85;sun.shadow.camera.updateProjectionMatrix()
 sky.color.setHex(0xcde4ff)
 sun.target.position.set(-23,0,-31);world.add(sun.target)
 r.shadowMap.needsUpdate=true
 const bounce=new T.DirectionalLight(0xffdeb1,0)
 bounce.position.set(28,13,9);world.add(bounce)
 let low=null
 function update(t,gold,s,charge,motion){
  const prefs=s.prefs
  if(prefs.low!==low){low=prefs.low;studentsVisible(!low);r.shadowMap.needsUpdate=true}
  mirror.visible=!low&&cam.position.x< -48.3&&cam.position.x> -62&&Math.abs(cam.position.z+36)<8
  sun.color.lerpColors(tintA,tintB,gold)
  sun.intensity=1.56+gold*1.22;sky.intensity=1.99-.2*gold
  bounce.intensity=.14+gold*1.22
  skyMat.uniforms.high.value.lerpColors(skyA,skyB,gold)
  skyMat.uniforms.low.value.lerpColors(glowA,glowB,gold)
  world.fog.color.lerpColors(fogA,fogB,gold);world.fog.density=.0047
  water.offset.x=cam.position.x*.037
  const open=!!s.windows.length
  sash.rotation.y=open?.91:0
  const breeze=sampleWind([-5,9,-19.2],t,open)
  const cp=curtain.geometry.attributes.position
  for(let i=0;i<cp.count;i++)cp.setZ(i,.04*cos(i*2)+(.05-.092*breeze[2])*(1-cp.getY(i))*(.36*sin(t*3+i*.2)-.54))
  cp.needsUpdate=true
  for(const [idx,m] of paperTrail.entries())m.visible=idx<2?motion.phase<2:motion.phase>=3&&motion.phase<5
  stand.visible=motion.phase>=4&&!motion.photo
  flags.forEach((o,i)=>{
   const w=sampleWind([o.position.x,4.8,-21.03],t,open)
   o.rotation.set(-.38-.18*sin(t*4+i)-.22*w[2],0,.35*sin(i+t*2)+.45*w[0])
  })
  cloth.visible=motion.phase>=2
  for(const tail of cloth.children){
   const p=tail.geometry.attributes.position
   for(let i=0;i<p.count;i++)p.setZ(i,.028*sin((i%5)*2.3)+p.getY(i)*(.23+.12*cos(t*4+Math.floor(i/5)*.4)+.24*open))
   p.needsUpdate=true;tail.geometry.computeVertexNormals();tail.rotation.z=.19+.2*sin(t*2)+breeze[0]*.32
  }
  leaves.inst.count=low?18:52
  for(let i=0;i<leaves.inst.count;i++){
   const j=low?3*i:i
   const a=14*j/52+t*1.4,jitter=sin(3.72*j)
   const h=((j/52*2.93+t*.38)%1)*8.88+.32
   const pos=[-6+1.72*sin(a)+.46*jitter,h,-27+4.4*cos(13*j)+sin(a)*.61]
   const w=sampleWind(pos,t,open)
   leaves.put(i,pos[0]+.17*w[0],pos[1],pos[2]+w[2]*.18,a+t*3,j+t*1.9,a,1.88,.8+.55*motion.observe)
  }
  leaves.inst.instanceMatrix.needsUpdate=true
  stream.forEach((o,i)=>{
   o.visible=!!motion.observe
   if(!o.visible)return
   const pos=[-6+(i%4-1.5)*1.13,1.4+(t*3+i*2.06)%7.45,-28+(i%2)*2]
   const v=sampleWind(pos,t,open)
   o.position.set(...pos)
   o.rotation.z=-Math.atan2(v[0],v[1])
  })
  scraps.forEach((o,i)=>{
   const u=(t*.4+i/3)%1
   o.position.set(-6.6+.5*i,.24+u*u*1.3,-33.5+1.63*u)
   o.rotation.x=t*5+i
  })
  const {moving,step,duck,releasing,aiming,wave,catching,air,sprint}=motion
  for(const [j,rig] of [cast.pilot,cast.friend].entries()){
   const {arms,hands,legs,knees,shoes,body,head,root}=rig
   const stride=j?0:moving,run=j?0:sprint
   const down=!j&&duck,leap=!j&&air
   const toss=j?0:releasing,point=!j&&aiming
   const {feet,sink}=gait(step,stride,run,down,leap)
   const swing=feet[0].arm
   const pose=motion.photo&&stride<.02
   rig.blink.value=+(!prefs.still&&!motion.photo&&(t+1.36*j+.92)%(j?3.83:4.19)<.11)
   const lean=j?(wave?.12:catching?.18:.014):down?.66:.047*stride+.19*run+.18*toss
   body.parent.position.y=.945+sink+.004*sin(t*2.8+j)
   body.parent.rotation.set(lean,.13*swing+.16*toss,-.034*swing)
   head.parent.rotation.set(j&&wave?.22:point?-.69*motion.pitch:-lean*.7,
    j?.1*sin(t*1.5):-.075*swing,pose?(j?.105:-.066):j?-.055:.027*swing)
   for(let i=0;i<2;i++){
    const sign=i?1:-1
    const {knee,thigh,ankle,arm:armSwing}=feet[i]
    const hip=legs[i].parent
    hip.position.y=.91+sink
    hip.rotation.set(thigh,0,sign*(.067-.044*stride))
    knees[i].parent.rotation.x=knee
    shoes[i].parent.rotation.set(ankle,.085*sign,0)
    const arm=arms[i].parent,elbow=hands[i].parent
    arm.rotation.set(j?-.085:.09+armSwing*(.55+.36*run)-.36*(+down),0,sign*(.105+.079*run))
    elbow.rotation.set(j?-.16:-.25-stride*(.48+.73*run),0,0)
    if(pose&&j&&i===0){
     arm.rotation.set(-.63,0,-1.02)
     elbow.rotation.set(-1.96,0,-.32)
    }else if(j){
     if(!i&&wave){
      arm.rotation.set(-2.08,0,-.79)
      elbow.rotation.set(-.91,0,.38+.41*sin(t*6))
     }else if(catching){
      arm.rotation.set(-1.36,0,sign*.19);elbow.rotation.set(-.34,0,0)
     }else elbow.rotation.set(-.15,0,0)
    }else if(!i){
     if(point||toss){
      arm.rotation.set(point?-1.21-charge*.2:-1.58*toss,0,-.06)
      elbow.rotation.x=point?-.68:-toss*.39
     }else if(motion.held&&!motion.photo){
      arm.rotation.x-=.39
      elbow.rotation.x-=.28
     }
    }
   }
   shadows[j].position.copy(root.position);shadows[j].position.y+=.023
   shadows[j].visible=root.visible
  }
  const hand=cast.pilot.hands[0]
  hand.updateWorldMatrix(true,false)
  folded.position.set(-.258,.864,.07).applyMatrix4(hand.matrixWorld)
  if(aiming)folded.position.fromArray(motion.releasePoint)
  folded.rotation.set(-motion.pitch,cast.pilot.root.rotation.y,charge*.045*sin(29*t),'YXZ')
  folded.scale.set(motion.sharp?.53:.81,.86,motion.sharp?1.18:.86)
  folded.visible=motion.held&&!motion.photo
  shadows[2].visible=motion.phase===0
  shadows[2].position.set(site.paper.x,.116,site.paper.z)
 }
 function studentsVisible(visible){g.students.visible=visible}
 return {plane,folded,landing,line,update,stand}
}
