import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {wardrobe} from './wardrobe.js'
import {materials} from './tailor.js'

// Model forward is +Z. The standing cast shares a small wardrobe of cached meshes.
// Keep the class props on the existing campus transform, including their labels.
export function characters(g,setParent,students,avatar){
 const {T,rod,box,at,cyl,item,texture,plain,rand,dark}=g
 const pi=Math.PI,q=pi/2
 const oval=new T.SphereGeometry(.5,12,8),hoop=new T.TorusGeometry(.125,.008,6,30)
 const white=0xfffcf3,blue=0x2152ae,navy=0x192c43,red=0xdb463e
 const mats=materials(texture),templates=new Map()
 const passers=[['track','violet','copper','indigo'],['plum','maple','sky','pony']]
 let person=0
 function costume(role){
  if(templates.has(role))return templates.get(role)
  const rig=wardrobe(role,mats)
  rig.root.updateMatrixWorld(true)
  const geometry=mergeGeometries(rig.pieces.map(m=>m.geometry.applyMatrix4(m.matrixWorld)))
  const near=new T.Group()
  near.add(new T.Mesh(geometry,mats.color),new T.Mesh(geometry,mats.ink))
  const model=new T.LOD()
  model.addLevel(near,0)
  model.addLevel(new T.Mesh(geometry,mats.color),7)
  const far=geometry.clone()
  const coarse=[],offsets=rig.pieces.map(m=>m.geometry)
  let start=0
  for(const piece of offsets){
   for(const i of piece.userData.coarse)coarse.push(start+i)
   start+=piece.attributes.position.count
  }
  far.setIndex(coarse)
  model.addLevel(new T.Mesh(far,mats.color),18)
  templates.set(role,model)
  return model
 }
 function actor(x,z,angle,girl=false,role='',y=.067){
  const extra=role==='extra',choices=passers[+girl]
  const look=extra?choices[person++%choices.length]:role==='self'?'pilot':role
  const model=costume(look).clone()
  const scale=extra?.919+.078*(.5+.5*Math.sin(x*5+z)):girl?.951:1
  model.position.set(x,y,z);model.rotation.y=-angle;model.scale.setScalar(scale)
  const parent=role==='self'?avatar:students
  parent.add(model)
  at(x,z,angle,()=>{
   if(role!=='self')dark(0,0,1.05,.92,y+.009)
   const ball=(X,Z,Y,w,d,h,c)=>item(oval,X,Z,y+Y-h/2,w,d,h,c)
   const put=(geom,X,Z,Y,c,a=0,mat=plain,w=1,d=1,h=1)=>item(geom,X,Z,y+Y-h/2,w,d,h,c,a,mat)
   const hips=girl?.858:.911,neck=hips+.536
   if(role==='books'){
    for(let k of [0,1,2]){
     box(.013,.166+k*.026,y+hips+.132,.208,.028,.293,[0xeeb96e,0xfff3ca,0x3a7a89][k],-.12)
    }
    box(.014,.241,y+hips+.336,.117,.006,.037,0xecdeba,-.12)
   }else if(role==='captain'){
    box(0,.175,y+1.03,.235,.045,.323,0x645132)
    box(0,.201,y+1.04,.212,.009,.293,white)
    g.sign(0,.209,y+1.285,.2,.055,'点名册','#244367')
    for(let i=0;i<8;i++)box(0,.208,y+1.07+.024*i,.17,.003,.003,0x526577)
    cyl(-.224,.017,y+1.2,.172,.09,red)
    g.sign(-.224,.112,y+1.247,.113,.05,'班长','#ffecab')
   }else if(role==='sports'){
    ball(0,.26,1.145,.248,.248,.248,0xe6742f)
    for(let a of [0,q])put(hoop,0,.26,1.145,0x38291c,a,plain,.99,.5,.99)
    item(hoop,0,.26,y+1.145-.24,.99,.99,.48,0x38291c,0,plain,q)
    for(let i of [-1,1])rod(.083*i,.105,y+1.426,0,.144,y+1.292,.008,navy)
    box(0,.143,y+1.264,.034,.055,.042,0xe3debd)
   }else if(role==='jazz'){
    box(0,.181,y+.996,.312,.026,.347,0xfff5dc)
    g.sign(0,.202,y+1.294,.294,.07,'体坛周报','#b42820','#fff6dc')
    for(let i=0;i<12;i++)for(let j of [-1,1])box(j*.071,.199,y+1.03+i*.018,.124,.003,.005,0x585357)
    const gold=0xe9ad39
    rod(.16,.054,y+1.401,.255,.154,y+1.37,.025,gold)
    rod(.255,.154,y+1.37,.306,.126,y+.826,.054,gold)
    for(let j=0;j<8;j++)ball(.27+j*.005,.17,1.26-j*.047,.028,.025,.026,white)
    rod(.306,.126,y+.826,.404,.14,y+.84,.067,gold)
    rod(.404,.14,y+.84,.415,.194,y+1.029,.064,gold)
    item(new T.CylinderGeometry(.5,.19,1,20),.416,.207,y+1.004,.174,.174,.147,gold,0,plain,.32)
    ball(.416,.232,1.145,.136,.118,.022,0x79441a)
   }else if(role==='racket'){
    rod(.245,.211,y+hips+.155,.347,-.007,y+neck+.14,.023,navy)
    rod(.347,-.007,y+neck+.14,.405,-.11,y+neck+.37,.012,white)
    put(hoop,.408,-.11,neck+.367,red,.53,plain,1,1,1.22)
    for(let i=-4;i<5;i++){
     const l=.125*Math.sqrt(1-i*i/25)
     rod(.408-l,-.111-.55*l,y+neck+.37+i*.027,.408+l,-.111+.55*l,y+neck+.37+i*.027,.004,white)
     rod(.408+i*.023,-.11+i*.012,y+neck+.37-l*1.2,.408+i*.023,-.11+i*.012,y+neck+.37+l*1.2,.004,white)
    }
   }
  })
 }
 if(g.story){
  const pilot=wardrobe('pilot',mats),friend=wardrobe('camera',mats)
  g.world.add(pilot.root,friend.root)
  g.cast={pilot,friend}
  setParent(students)
  actor(-68.07,-25.21,q,false,'guard',.233)
  actor(-59,-40.83,q,true,'books')
  actor(-61,-31.03,-q,false,'extra')
  actor(-11,-23,pi,true,'extra')
  actor(-14,-21.55,pi,false,'captain')
  actor(-9,-22.7,pi,false,'jazz')
  actor(13,40,pi,false,'sports')
  actor(-31.59,-39.45,-2.37,false,'racket',7.51)
  actor(13.47,84.1,pi,true,'clerk',.2)
  actor(2,-24,q,false,'extra')
  setParent(g.world);return
 }
 setParent(students)
 actor(-68.07,-24.7,q,false,'guard',.233)
 actor(13.47,84.1,pi,true,'clerk',.2)
 for(let z of [88.5,91,93.7])actor(43.01,z,q,true,'clerk',.18)
 actor(-3,-23.6,q,true,'books')
 actor(-31.59,-39.45,-2.37,false,'racket',7.51)
 const passer=(x,z,a=rand()*6.28,y)=>actor(x,z,a,rand()<.48,'extra',y)
 for(let x of [18,35.6,52.2])for(let i=0;i<5;i++)passer(x+rand()*10-5,40+rand()*24,i*1.7)
 for(let s of [-1,1])for(let j=0;j<4;j++)passer(-60+j*3.51,-36+s*(3.3+(j%2)*1.53),j%3?q:-q)
 for(let i=0;i<14;i++){let x=rand()*51-12;passer(x,8.1-.9*x+rand()*3-1.5,i%3===2?-.72:2.4)}
 for(let x of [-16,-11,8]){passer(x,-24);passer(x+.8,-24.65)}
 for(let i=0;i<5;i++)passer(39+rand(),86+i*2.3,-q,.18)
 for(let i=0;i<4;i++)passer(-8+1.37*i,-19.55,pi*.35,7.48)
 actor(-14,-21.55,pi,false,'captain')
 actor(13,40,pi,false,'sports')
 actor(-9,-22.7,pi,false,'jazz')
 setParent(avatar);actor(0,0,0,false,'self',0)
 setParent(g.world)
}
