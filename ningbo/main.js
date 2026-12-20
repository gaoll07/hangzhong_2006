import {startStory} from './story.js'
import {characters} from './actors.js'
import {school} from './school.js'
import * as T from 'three'
import {ui} from './ui.js'
const $=s=>document.querySelector(s), canvas=$('#scene')
const storyRequested=location.hash==='#story'||(document.body.dataset.entry==='story'&&location.hash!=='#roam')
const touch=matchMedia('(pointer:coarse)').matches
const story=storyRequested&&!touch
function switchMode(hash){location.hash=hash;location.reload()}
$('#storyLink').onclick=()=>{if(touch)alert('第三人称冒险请用桌面浏览器和键鼠体验。手机可以继续漫游和学霸养成。');else switchMode('story')}
if(touch&&storyRequested)$('#storyLink').textContent='冒险需电脑'
if(story)document.body.classList.add('adventure')
let r
try{r=new T.WebGLRenderer({canvas,antialias:!story,preserveDrawingBuffer:true,powerPreference:"high-performance"})}
catch(e){document.body.classList.add('fallback');$('#load').innerHTML='当前浏览器未启用 WebGL 2，正在显示校园鸟瞰图。请用支持硬件加速的浏览器漫游。';throw e}
const world=new T.Scene(),cam=new T.PerspectiveCamera(46,1,.08,1900)
const sky=new T.HemisphereLight(0xfffaff,0xe8d7c7,1.73),sun=new T.DirectionalLight(0xffefcc,2.1)
world.add(sky,sun);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
sun.castShadow=true
const mobile=matchMedia('(pointer:coarse)').matches,S=story?2048:mobile?2048:4096
sun.shadow.mapSize.set(S,S)
Object.assign(sun.shadow.camera,{left:-190,right:190,top:184,bottom:-184,near:1,far:810})
sun.shadow.normalBias=.075;sun.shadow.bias=-.00023;sun.shadow.camera.updateProjectionMatrix()
r.shadowMap.autoUpdate=false
world.fog=new T.FogExp2(0xfff4df,.00255)
let seed=65536
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const pick=a=>a[Math.floor(rand()*a.length)],{sin,cos,hypot,atan2,PI}=Math,half=PI/2
function texture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
const ao=texture(128,128,c=>{let g=c.createRadialGradient(64,64,10,64,64,64);g.addColorStop(0,'#171d25aa');g.addColorStop(.52,'#17222550');g.addColorStop(1,'#18203000');c.fillStyle=g;c.fillRect(0,0,128,128)})
const floorMap=texture(512,512,(c,w,h)=>{
 c.fillStyle='#f8f6f3';c.fillRect(0,0,w,h)
 for(let x=0;x<w;x+=64)for(let y=0;y<h;y+=64){c.fillStyle='rgba(80,74,65,'+rand()*.055+')';c.fillRect(x,y,64,64);c.strokeStyle='#6d695939';c.lineWidth=1;c.strokeRect(x,y,64,64)}
 for(let i=0;i<26000;i++){c.fillStyle=rand()<.5?'#605f4922':'#ffffff67';c.fillRect(rand()*w,rand()*h,rand()*4,rand()*3)}
})
const cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(.5,0),round=new T.IcosahedronGeometry(.5,1),pole=new T.CylinderGeometry(.5,.5,1,10),pine=new T.ConeGeometry(.5,1,10),plane=new T.PlaneGeometry()
const shade=new T.MeshLambertMaterial({flatShading:true}),plain=new T.MeshLambertMaterial()
const contact=new T.MeshBasicMaterial({map:ao,transparent:true,depthWrite:false,opacity:.55})
const groups=new Map(),dummy=new T.Object3D(),walls=[],students=new T.Group()
world.add(students)
let floorY=0
function onLevel(j,fn){const restore=floorY;floorY+=3.65*j;fn(j);floorY=restore}
let parent=world,shadows=true,ox=0,oz=0,angle=0
function pos(x,z){return [ox+x*cos(angle)-z*sin(angle),oz+x*sin(angle)+z*cos(angle)]}
function at(x,z,a,fn){
 const save=[ox,oz,angle];[ox,oz]=pos(x,z);angle+=a;fn();[ox,oz,angle]=save
}
function item(g,x,z,y,w,d,h,c,a=0,m=plain,pitch=0,tilt=0,cast=shadows){
 const [X,Z]=pos(x,z)
 if(story&&parent===world){
  // Keep the existing silhouettes and mountains. Avoid sending tiny distant
  // details of neighbouring streets and the far end of campus to the GPU.
  const distance=hypot(Math.max(0,Math.abs(X+31)-50),Math.max(0,Math.abs(Z+34)-25))
  if(distance>65&&Math.max(w,d,h)<(distance>105?9:2.9))return
  if(distance>39&&Math.max(w,d,h)<1.5)return
  if(distance>5&&g===round&&w>1)g=ball
  if(distance>15)cast=false
 }
 const tile=story?41:cast?54:170
 const cell=(g===cube||g===round||g===ball||g===pole||g===pine)&&parent===world?[Math.floor(X/tile),Math.floor(Z/tile)]:[]
 const key=[parent.id,g.id,m.id,+cast,...cell].join('/')
 if(!groups.has(key))groups.set(key,{g,m,parent,cast,items:[]})
 dummy.position.set(X,floorY+y+h/2,Z);dummy.rotation.set(pitch,-angle-a,tilt,'YXZ');dummy.scale.set(w,h,d);dummy.updateMatrix()
 groups.get(key).items.push([dummy.matrix.clone(),new T.Color(c)])
}
function box(x,z,y,w,d,h,c,a=0){item(cube,x,z,y,w,d,h,c,a)}
function bar(x,z,X,Z,y,w,h,c){box((x+X)/2,(z+Z)/2,y,hypot(X-x,Z-z),w,h,c,atan2(Z-z,X-x))}
function rod(x,z,y,X,Z,Y,d,c){
 const L=hypot(X-x,Z-z,Y-y)
 item(pole,(x+X)/2,(z+Z)/2,(y+Y-L)/2,d,d,L,c,atan2(Z-z,X-x),plain,0,-Math.acos((Y-y)/L))
}
function cyl(x,z,y,d,h,c){item(pole,x,z,y,d,d,h,c)}
function solid(x,z,w,d,a=0,lo=0,hi=75,pad=.245){walls.push([...pos(x,z),w/2+pad,d/2+pad,cos(angle+a),sin(angle+a),lo+floorY,hi+floorY,pad])}
function blob(x,z,y,w,d,h,c,g=ball){item(g,x,z,y-h/2,w,d,h,c,rand()*6,shade,rand()*.35,rand()*.3)}
function flat(x,z,y,w,d,c,m=plain,a=0){item(plane,x,z,y-d/2,w,1,d,c,a,m,-half,0,false)}
function dark(x,z,w,d,y=.048){flat(x,z,y,w,d,0xffffff,contact)}
function paving(x,z,y,w,d,col,span=12){
 const map=floorMap.clone();map.repeat.set(w/span,d/span);map.needsUpdate=true
 flat(x,z,y,w,d,col,new T.MeshLambertMaterial({map}))
}
const ink=new Map()
function sign(x,z,y,w,h,txt,col='#873931',bg='',a=0,font='serif',weight=700){
 const key=[txt,col,bg,w,h].join('|')
 if(!ink.has(key)){
 const map=texture(Math.min(1536,Math.round(128*w/h)),128,(c,W,H)=>{
 if(bg){c.fillStyle=bg;c.fillRect(0,0,W,H)}
 c.font=weight+' 96px "STKaiti","KaiTi","Noto Serif CJK SC",'+font
 c.fillStyle=col;c.textBaseline='middle';c.textAlign='center'
 let space=Math.min(176,W/(txt.length+.28))
 for(let i=0;i<txt.length;i++)c.fillText(txt[i],W/2+(i-(txt.length-1)/2)*space,H*.49,space*.94)
 })
 ink.set(key,new T.MeshLambertMaterial({map,alphaTest:.37}))
 }
 item(plane,x,z,y-h/2,w,1,h,0xffffff,a,ink.get(key),0,0,false)
}
function bake(){
 const moving=story?new Set(Object.values(g.cast).map(actor=>actor.root)):null
 for(const {g,m,parent,cast,items} of groups.values()){
 const mesh=new T.InstancedMesh(g,m,items.length)
 items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
 mesh.receiveShadow=m!==contact;mesh.castShadow=cast&&!(story&&moving.has(parent.parent?.parent));parent.add(mesh)
 }
 groups.clear()
}
const ivory=0xf9f8f3,white=0xfffefa,stone=0xb6b7af,wall=0xeaece9,slate=0x52676a,metal=0x315559,wood=0x965339,green=0x29c4ac,red=0xb63524
const glasses=[0x46707b,0x415f6a,0x678788,0x456270,0x304d57,0x789493]
function windowPane(x,z,y,w,h,detail=true){
 box(x,z,y,w,.13,h,0xd9ded3)
 box(x,z+.076,y+.08,w-.13,.03,h-.16,pick(glasses))
 box(x,z+.112,y+h*.7,w,.052,.055,ivory)
 box(x,z+.1,y-.06,w+.15,.3,.1,stone)
 for(let i=1;i<(detail?3:2);i++)box(x+w*(i/(detail?3:2)-.5),z+.106,y,.05,.05,h,0xeae6d6)
 if(detail&&rand()<.19)box(x-w*.28,z+.107,y+.08,w*.25,.04,h*.62,0xc0bfa6)
}
function roof(w,d,y,c=0x99968a){
 box(0,0,y,w+.55,d+.5,.24,ivory);box(0,0,y+.24,w,d,.07,c)
 for(const s of [-1,1]){
 box(0,s*d/2,y+.2,w+.25,.24,.64,wall)
 box(s*w/2,0,y+.2,.24,d,.64,wall)
 box(0,s*d/2,y+.84,w+.44,.36,.08,white)
 for(let j=-1;j<=1;j+=2)box(j*(w/2-.48),s*(d/2-.48),y+.32,.65,.65,.09,slate)
 }
 for(let u=-w/2+3;u<w/2;u+=3)box(u,0,y+.31,.028,d,.01,0x736f63)
}
function stairTop(x,z,y,w,d){
 box(x,z,y,w,d,2.5,wall);box(x,z,y+2.49,w+.5,d+.4,.17,ivory)
 box(x,z,y+2.66,w,d,.06,0x9e998b)
 windowPane(x,z+d/2,y+1.1,w*.6,.88,false)
}
function block(x,z,w,d,n,a=0,style=0){
 at(x,z,a,()=>{
 const h=n*3.55,c=[wall,0xe4eae9,0xe4e1db,0xe9dfc7][style]
 dark(0,0,w*1.6,d*2.3);solid(0,0,w,d)
 box(0,0,0,w,d,h,c);box(0,0,.04,w+.16,d+.16,.68,stone)
 for(const s of [0,PI])at(0,0,s,()=>{
 let count=Math.max(2,Math.round(w/3.6)),step=(w-1.5)/count
 for(let j=0;j<n;j++){
 let y=j*3.55
 box(0,d/2+.06,y+3.26,w,.24,.23,ivory)
 if(style===1)box(0,d/2+.016,y+.83,w,.06,2.28,0xb2c5b7)
 for(let i=0;i<count;i++){
 let X=(i+.5-count/2)*step
 if(!j&&i===Math.floor(count/2)){
 box(X,d/2+.02,0,step*.74,.23,2.78,metal);box(X,d/2+.8,2.76,step+1,1.75,.22,ivory)
 box(X,d/2+.14,0,.08,.08,2.8,stone);box(X,d/2+.59,0,step+1,1.3,.17,stone)
 }else windowPane(X,d/2,y+1.03,step*(i%3===0?.53:.76),1.85,false)
 }
 }
 for(let i=0;i<=count;i+=3)box((i-count/2)*step,d/2+.1,0,.31,.43,h,ivory)
 })
 for(let s of [-half,half])at(0,0,s,()=>{
 box(0,w/2,.05,d*.34,.21,h-.1,style===1?0xcedad1:0xcfbda4)
 for(let j=0;j<n;j++)windowPane(0,w/2+.13,j*3.55+1.1,1.6,1.78,false)
 })
 roof(w,d,h);if(w>20)stairTop(w*.23,0,h+.31,5,4)
 })
}
// Classrooms face a recessed open gallery. Local +z points into the court.
function wing(x,z,w,d,n,a,no,room=false){
 at(x,z,a,()=>{
 const H=3.65,h=n*H,F=d/2,front=F-2.45,N=room?3:Math.round(w/8.4),span=w/N
 dark(0,0,w*1.4,d*2.3)
 if(!room){box(0,-1.225,0,w,d-2.45,h,wall);solid(0,-1.225,w,d-2.45)}
 else{
 box(span,-1.225,0,span,d-2.45,h,wall)
 solid(span,-1.225,span,d-2.45,0,0,h)
 solid(0,0,w,d,0,0,.18,.02)
 for(let u=0;u<n;u++){
  solid(0,front,span,.26,0,u*H+2.65,(u+1)*H)
  solid(0,-1.2,span,d-2.4,0,(u+1)*H-.05,(u+1)*H+.18,.014)
  if(u)solid(0,F-1.2,w,2.46,0,u*H-.3,u*H+.18,.012)
 }
 box(0,-F+.12,0,w,.24,h,ivory);solid(0,-F+.12,w,.24)
 for(let i=0;i<=N;i++){let X=(i-N/2)*span;box(X,-1.2,0,.2,d-2.4,h,white);solid(X,-1.2,.2,d-2.4)}
 }
 for(let j=0;j<n;j++){
 let y=j*H
 if(room&&j){
 box(span/2,0,y,w+.2-span,d+.26,.18,0xc3c8c5)
 box(-span,F-1.17,y,span+.04,2.6,.18,0xc3c8c5)
 }else box(0,0,y,w+.2,d+.26,.18,0xc3c8c5)
 box(0,F,y-.03,w+.27,.35,.22,white)
 box(0,F-1.19,y+H-.3,w,2.55,.29,ivory)
 if(j&&!(no==='④'&&j<=2)){
 box(0,F,y,w+.16,.19,.88,ivory)
 for(let k=0;k<3;k++)box(0,F,y+.91+k*.132,w,.049,.048,metal)
 for(let i=0;i<N*5;i++)box(-w/2+i*span/5,F,y+.8,.055,.056,.41,metal)
 }
 for(let i=0;i<N;i++){
 let X=(i+.5-N/2)*span
 if(room&&i===0)continue
 if(room&&i===1){
 let ww=span-1.5
 box(X+.6,front,y,ww,.22,H,ivory);if(!j)solid(X+.6,front,ww,.22)
 const door=X-span/2+.88
 box(X-span/2+.12,front,y,.24,.24,H,ivory)
 box(door,front,y+2.65,1.5,.26,1,ivory)
 box(X+.6,front+.13,y+.16,ww,.04,1.2,green)
 for(let s of [-1,1])box(door+.65*s,front,y+.16,.081,.32,2.55,metal)
 box(door,front,y+2.59,1.42,.34,.09,metal)
 box(door-.666,front-.68,y+.2,.076,1.17,2.37,wood)
 box(door-.618,front-.69,y+1.55,.035,.89,.73,0x436066)
 box(door-.596,front-1.09,y+1.17,.102,.077,.085,0xdab373)
 }else{
 box(X,front,y+.14,span,.14,H-.15,white)
 box(X,front+.09,y+.14,span,.07,1.45,green)
 box(X-span/2+.96,front+.15,y+.13,1.31,.16,2.74,metal)
 box(X-span/2+.96,front+.24,y+.16,1.15,.07,2.32,wood)
 box(X-span/2+.96,front+.29,y+1.46,.85,.04,.82,0x4b6265)
 }
 for(let k of [-1,1])windowPane(X+.76+k*span*.181,front+.16,y+1.39,span*.282,1.49)
 let grade=['一','二','三','三','三'][j],num=room?(i===1?[2,3,5][j]:[1,2,2][j]):1+i+({'①':3,'②':11,'④':15}[no]||0)
 box(X-span/2+.98,front+.23,y+2.745,1.48,.11,.39,0x215367)
 sign(X-span/2+.98,front+.301,y+2.94,1.41,.34,'高'+grade+'（'+num+'）班','#fffce1','#154849')
 if(room||i%2===0){
  let quote=['学而不思则罔，思而不学则殆  孔子','为中华之崛起而读书  周恩来','千里之行，始于足下  老子','博观而约取，厚积而薄发  苏轼','读书破万卷，下笔如有神  杜甫'][(j+i)%5]
  box(X+.68,front+.23,y+2.985,4.29,.09,.39,wood)
  sign(X+.68,front+.29,y+3.18,4.19,.343,quote,'#78311a','#ffedbe')
 }
 box(X,front+.97,y+H-.38,1.2,.18,.09,white)
 }
 at(0,0,PI,()=>{
 for(let i=0;i<N*3;i++)windowPane((i+.5-N*1.5)*span/3,F,y+.99,span*.25,2.02)
 box(0,F,y+H-.28,w,.48,.22,ivory)
 for(let i=0;i<=N;i++)box((i-N/2)*span,F,y,.31,.42,H,ivory)
 })
 }
 for(let i=0;i<=N;i++){box((i-N/2)*span,F-.24,0,.37,.42,h,white);solid((i-N/2)*span,F-.24,.37,.42)}
 for(let s of [-half,half])at(0,0,s,()=>{
 for(let j=0;j<n;j++)windowPane(0,w/2+.11,j*H+1.1,1.64,1.7)
 })
 roof(w,d,h,0x99998c);stairTop(-w*.33,-.85,h+.3,4.7,4.1)
 if(no)sign(0,F+.212,(n-2)*H+.43,5.6,.81,'教学楼'+no,'#9e692b')
 if(room)for(let j=0;j<3;j++)onLevel(j,()=>classroom(span,F,j))
 })
}

// 3号楼东端折返梯。位置与步数为漫游推想。可从庭院直达三层。
function stairwell(){
 const H=3.65,step=H/20
 at(5.33,-18.3,0,()=>{
  for(let side of [-1,1]){
   box(side*2.15,4.46,0,.22,9,3*H,ivory)
   solid(side*2.15,4.46,.22,9)
   box(side*3.64,0,0,3.05,.25,3*H,wall);solid(side*3.64,0,3.05,.25)
   for(let j=0;j<3;j++){
    let y=H*j+.18
    box(side*2.02,3.1,y,.06,6.2,1.22,green)
    box(side*3.64,-.14,y,3.08,.07,1.32,green)
    at(side*3.64,-.15,PI,()=>windowPane(0,0,y+1.35,2.12,1.54))
   }
  }
  box(0,5.32,0,4.12,.24,10.9,ivory);solid(0,5.32,4.12,.24)
  for(let j=0;j<3;j++){
   let y=j*H+.18
   box(0,-.03,y+2.68,4.2,.35,.75,ivory);solid(0,-.03,4.2,.35,0,y+2.68,y+3.43)
   sign(0,-.23,y+3.02,2.08,.44,'东梯  '+(j+1)+'F','#f7f2db','#205b59',PI)
   if(j===2)break
   let mid=y+H/2
   box(0,4.2,mid-.23,4.18,2,.23,0xbbc1b8)
   solid(0,4.2,4.18,2,0,mid-.23,mid,.015)
   at(0,5.165,PI,()=>windowPane(0,0,mid+.82,3.13,2.16))
   sign(-1.16,5.03,mid+.46,.55,.52,String(j+2)+' ↑','#fff8eb','#226863',PI)
   for(let s of [-1,1]){
    const x=s*1.05
    for(let i=0;i<10;i++){
     let h=y+(s===1?11+i:i+1)*step,z=s===1?3.04-i*.32:.16+i*.32
     box(x,z,h-.28,2,.323,.28,0xb7bab1)
     box(x,z+s*.14,h,1.97,.035,.008,slate)
     solid(x,z,2,.32,0,h-.28,h,.012)
     cyl(.098*s,z,h,.048,.94,metal)
    }
    const a=s===1?y+H: y,b=y+H/2
    rod(.098*s,0,a+.99,.098*s,3.2,b+.99,.084,wood)
    rod(1.97*s,0,a+.91,1.97*s,3.2,b+.91,.072,wood)
   }
  }
  // Central guard between the two flights
  solid(0,1.55,.17,3.1)
  box(0,1.6,.03,.09,3.2,H*2+.17,ivory)
  box(-1.05,0,H*2+.18,2,.16,1.08,green)
  solid(-1.05,0,2,.16,0,H*2+.18,H*2+1.26)
  box(1.05,0,.18,2,.17,1.06,green);solid(1.05,0,2,.17,0,.18,1.24)

 })
 for(let j of [1,2]){
  const y=j*H+.18
  solid(-5,-20.7,31,.24,0,y-.42,y+1.13)
  for(let x of [10.5]){
   box(x,-19.49,y,.15,2.45,1.1,ivory);solid(x,-19.49,.16,2.45,0,y-.18,y+1.1)
  }
 }
 solid(-5,-15,31,11.5,0,10.79,11.4)
}


const props={
 fans:[],on:[false,false,false],changed:false,
 flask:new T.Group(),board:new T.Group(),tvPicture:Array.from({length:3},()=>new T.Group()),
 toggle(k,level){
  this.changed=true
  if(k==='tv'){const screen=this.tvPicture[level];return screen.visible=!screen.visible}
  return this.on[level]=!this.on[level]
 },
 sync(lost,duty){
  const seen=lost<2
  if(this.flask.visible===seen&&this.board.visible===!duty)return
  this.flask.visible=seen;this.board.visible=!duty
  this.changed=true;r.shadowMap.needsUpdate=true
 }
}
props.tvPicture.forEach(screen=>screen.visible=false)
world.add(...props.tvPicture,props.board,props.flask)
function classroom(w,F,level){
 // Three representative rooms along the south gallery.
 const x=w/2-.14,z=-1.25
 box(x,z,1,.18,5.65,1.96,0xa36e40);box(x-.1,z,1.08,.048,5.48,1.8,0x1d4841)
 box(x-.18,z,1,.25,5.6,.08,stone)
 
 
 sign(x-.14,z,3.18,5.7,.5,'重德勤学   精心育人','#b8301a','',half)
 box(x-.88,z,.16,1.6,6,.16,0xb9986c)
 box(x-1.34,z,.3,.64,1.38,.89,wood);box(x-1.34,z,1.19,.76,1.5,.095,0xc0854e)
 solid(x-1.34,z,.7,1.5,0,0,1.29);solid(x-.88,z,1.6,6,0,0,.32)
 for(let i=0;i<5;i++)for(let j=0;j<6;j++){
 let X=1.92-i*1.06,Z=z+(j-2.5)*.74+(Math.floor(j/2)-1)*.55
 box(X,Z,.91,.5,.69,.067,0xd5a666)
 box(X,Z,.695,.45,.63,.22,0xad784c)
 box(X-.47,Z,.58,.36,.4,.061,wood)
 box(X-.63,Z,.7,.055,.4,.29,wood)
 for(let s of [-1,1]){
 box(X,Z+.28*s,.17,.34,.035,.55,metal)
 box(X-.47,Z+.16*s,.17,.26,.032,.43,metal)
 }
 if(rand()<.84){box(X,Z,.978,.23,.33,.04,pick([0x619cb0,0xeee7c1,0x9a5743]));box(X,Z,1.02,.17,.25,.01,ivory)}
 }
 for(let i=-1;i<=1;i++)solid(-.49,z+i*2.03,5.23,1.32,0,0,1.02)
 for(let i of [-2.2,0,2.2])for(let j of [-3, .5]){
 box(i,j,3.36,.21,1.4,.11,white);box(i,j,3.45,.04,1,.19,slate)
 }
 for(let i=0;i<3;i++)windowPane(-2.63+i*2.63,-F+.27,1.19,2.2,1.88)
 box(.65,F-2.6,.19,w-1.62,.14,1.1,0x35bfa3)
 for(let k=-1;k<=1;k++)for(let i=0;i<4;i++)box(k*2.63-1.25+i*.098,-F+.5+i%2*.06,.91,.11,.17,2.27,i%2?0x67958d:0x74aba8)
 for(let i=0;i<4;i++)box(x-.19,z-2.07+i*.16,1.08,.052,.125,.048,white)
 for(let i=0;i<6;i++)box(x-1.36,z-.35,1.286+i*.037,.31,.24,.035,i%2?0x769ca0:ivory)
 for(let i of [-2.1,2.1]){
 cyl(i,-1.28,3.12,.032,.54,slate);cyl(i,-1.28,3.04,.28,.11,slate)
 const blades=new T.Group(),[X,Z]=pos(i,-1.28)
 blades.position.set(X,3.087+floorY,Z);blades.userData.level=level;world.add(blades);props.fans.push(blades)
 const mat=new T.MeshLambertMaterial({color:0x476561})
 for(let j=0;j<3;j++){
  const a=j*2*Math.PI/3,blade=new T.Mesh(new T.BoxGeometry(.88,.021,.152),mat)
  blade.position.set(.52*Math.cos(a),0,.52*Math.sin(a));blade.rotation.y=-a
  blades.add(blade)
 }
 }
 for(let j of [-1,1])box(x-.12,z+2.97*j,.23,.16,.1,3.22,0xc4b8a4)
 
 for(let k=0;k<3;k++)at(-1.85+2.2*k,F-2.58,PI,()=>windowPane(0,.05,1.22,1.8,1.68))
 box(-w/2+.13,z,1,.11,5.4,1.94,0x21463c)
 sign(-w/2+.22,z,2.34,3,.42,['航中之春','青春驿站','高考加油'][level],'#fff5db','',-half)
}
// Square tile facings on the older gate and gallery. Tile count follows scale.
const grout=texture(256,256,c=>{
 c.fillStyle='#fff';c.fillRect(0,0,256,256)
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
  c.fillStyle='rgba(87,71,60,'+((j*7+i*3)%11*.004)+')';c.fillRect(i*32,j*32,32,32)
  c.strokeStyle='#b6afa9';c.lineWidth=1.2;c.strokeRect(i*32,j*32,32,32)
 }
})
const tileMats=new Map()
function tiles(x,z,y,w,d,h,color){
 const key=Math.round(w*6)+'/'+Math.round(h*6)
 if(!tileMats.has(key)){
  const map=grout.clone();map.repeat.set(Math.max(1,Math.round(w*6))/8,Math.max(1,Math.round(h*6))/8);map.needsUpdate=true
  tileMats.set(key,new T.MeshLambertMaterial({map}))
 }
 item(cube,x,z,y,w,d,h,color,0,tileMats.get(key))
}
function details(){
 const pink=0xf2c3c3
 // The corner gallery wraps around the exposed end wall on the left of the gate.
 at(-49.5,-54,half,()=>{
 for(let i=0;i<4;i++){
  const y=i*3.65
  tiles(0,1.65,y,11.9,3.25,.21,pink)
  if(i){
   tiles(0,3.18,y-.16,11.98,.24,1.05,pink)
   for(let j=0;j<3;j++)box(0,3.18,y+.91+.12*j,11.98,.06,.062,slate)
  }
  for(let s of [-1,1]){
   box(s*5.86,1.66,y, .3,3.36,.36,pink)
   if(i){
    box(s*5.86,1.66,y,.22,3.37,.84,pink)
    for(let j=0;j<3;j++)box(s*5.86,1.66,y+.9+j*.12,.05,3.37,.052,metal)
   }
   box(s*3.6,.13,y+.2,1.37,.19,2.72,0x68433c)
   box(s*3.6,.239,y+1.72,1.1,.05,.93,0x38515f)
  }
 }
 for(let x of [-5.78,-1.94,1.94,5.78]){
  tiles(x,3.04,0,.56,.58,14.84,pink);solid(x,3.04,.56,.58)
 }
 tiles(0,1.65,14.6,12.08,3.74,.3,pink);tiles(0,3.25,14.86,12.08,.26,.94,pink)
 box(0,3.27,15.8,12.22,.52,.1,white)
 for(let [y,label] of [[15.27,'创名校'],[11.23,'塑名师'],[7.56,'育英才']])sign(0,3.44,y,5.25,1.05,label,'#b22719')
 })
 for(let i=0;i<4;i++){
  const y=i*3.65
  tiles(-37,-48.05,y-.06,25.2,.18,i===3?.97:.24,pink)
  for(let x of [-49.25,-46.35,-33.35,-24.7])tiles(x,-48.2,y,.48,.56,3.65,pink)
 }
 tiles(-37,-48,14.58,25.4,.25,.84,pink)
 // Staggered return on the far side of the courtyard
 for(const [x,z,len] of [[15.48,-42.7,10.9],[8.46,-30.51,13.28]]){
  at(x,z,half,()=>{
   for(let j=0;j<3;j++){
    const y=j*3.65
    box(0,1.09,y,len,2.22,.19,ivory)
    box(0,.03,y+.18,len,.17,1.52,green)
    box(0,.03,y+1.7,len,.17,1.9,wall)
    for(let i of [-1,1])windowPane(i*len*.28,.16,y+1.48,1.78,1.41)
    box(0,.21,y+.18,1.37,.29,2.58,wood)
    box(0,.39,y+1.5,.91,.05,.94,0x4c6268)
    if(j)box(0,2.14,y-.27,len,.25,1.29,white)
    box(0,1.13,y+3.43,len,2.33,.24,ivory)
   }
   for(let side of [-1,1]){
    box(side*len*.49,2.04,0,.33,.32,10.95,ivory)
    solid(side*len*.49,2.04,.33,.32)
   }
   box(0,2.2,10.9,len,.22,.83,white)
   solid(0,.16,len,.38)
  })
 }
 // Garden path, low hedges and cycads visible from the bridge.
 for(let side of [-1,1]){
  bed(-7.9,-34+side*4.05,16,5.2)
  hedge(-15.4,-34+side*1.63,-.16,-34+side*1.63,.65,.65)
 }
 for(let i=0;i<15;i++)box(-15.3+1.06*i,-34,.06,1,2.25,.053,i%3===0?0xc8c9c2:0xdbd8cb)
 for(let [x,z] of [[-13,-31.5],[-11,-37],[-6,-31],[-2,-37.2]]){
  cyl(x,z,.39,.36,.62,0x79603b)
  for(let j=0;j<22;j++)at(x,z,j*2.40,()=>{
   let k=.7+.035*(j%9)
   item(pine,0,.61*k,.39+k*.34,.29,.09,k*1.52,j%2?0x307146:0x416c32,0,shade,.72+j%6*.09)
  })
 }
 // Blue sports mural and approach ramp at the long side of the yard.
 at(64.59,49,half,()=>{
 box(0,0,.04,41,.32,2.28,0x69adcf)
 solid(0,0,41,.32,0,0,2.32)
 for(let x=-20;x<=20;x+=4)box(x,.19,.15,.068,.05,2.15,0xd1dce2)
 box(0,0,2.31,41,.64,.13,0xbfc9c3)
 for(let i=0;i<4;i++){
  const X=-14+i*9
  for(let [u,v] of [[0,.4],[.91,-.16],[-.98,-.34]]){
   rod(X,.25,1.32,X+u,.25,1+v,.11,ivory)
  }
  rod(X,.25,1.32,X-.61,.25,1.67,.09,ivory)
  rod(X,.25,1.32,X+.75,.25,1.88,.098,ivory)
  blob(X,.25,1.59,.4,.12,.4,ivory,round)
 }
 for(let x of [-18,18])for(let i=0;i<7;i++){
  box(x,1+i*.42,.06,3.1,.44,(7-i)*.18,0xbebfba)
  solid(x,1+i*.42,3.1,.44,0,0,.06+(7-i)*.18,.05)
 }
 })
}


function gate(){
 at(-66,-36,half,()=>{
 // Gate piers, inset bronze plaque, stepped frame and glazed guard booth
 for(const s of [-1,1]){
 tiles(s*7.4,0,0,2.9,2,4.28,0xf2ecd8);solid(s*7.4,0,2.9,2)
 for(let j=0;j<7;j++)box(s*7.4,1.005,.5*j+.42,2.9,.015,.019,stone)
 for(let u of [-1,0,1]){
 let X=s*7.4+u*.69
 cyl(X,0,4.28,.07,.54,0xa6793c);blob(X,0,4.95,.42,.42,.66,white,round)
 }
 }
 for(let i=0;i<6;i++){
 box(5.8,3.45,1.05+i*.92,.82,.02,.015,stone)
 box(13.2,3.45,1.05+i*.92,.82,.02,.015,stone)
 }
 for(let i=0;i<3;i++)box(9.5,3.52,6.57+i*.19,7.3,.05,.042,stone)
 box(10.95,3.465,3.18,2.4,.13,.68,0x315269)
 sign(10.95,3.57,3.52,1.87,.43,'值班室','#fff0bf')
 box(-6.75,1.03,.31,.64,.06,3.67,0xd6b273)
 box(6.68,1.04,.29,.81,.08,3.7,0xb78c55)
 Array.from('遵义航天中学').forEach((t,i)=>sign(6.68,1.095,3.62-i*.54,.54,.54,t,'#551d14'))
 for(let x of [-12,-10.96,-9.92]){
 tiles(x,0,0,1.04,1.67,3.85,0xdfdecf);solid(x,0,1.04,1.67)
 box(x,.88,.28,.91,.07,3.3,0xb18e5c)
 box(x,.93,.34,.82,.07,3.18,ivory)
 }
 ;['省级示范性高中','绿色学校','航天教育'].forEach((name,j)=>Array.from(name).forEach((ch,i)=>sign(-12+j*1.04,.98,3.17-i*.412,.43,.43,ch,'#944d30')))
 Array.from('遵义航天中学').forEach((t,i)=>sign(-6.75,1.08,3.62-i*.54,.56,.53,t,'#371c10'))
 solid(-13,0,8,.27)
 for(let j=0;j<2;j++){
 let z=j*3
 for(let x of [5.8,13.2]){tiles(x,z,0,.83,.88,7,0xf4efda);solid(x,z,.83,.88)}
 tiles(9.5,z,6.43,8.24,1,.84,0xf4efda)
 }
 tiles(9.5,1.5,6.43,8.24,2.15,.84,0xf4efda)
 tiles(10.87,.18,0,5.44,5.84,1.02,0xd7dbdd);solid(10.87,.18,5.44,5.84)
 
 for(let j=-2;j<=2;j++)box(10.87+j*1.3,3.12,1,.07,.12,1.73,ivory)
 tiles(10.87,.18,2.65,5.98,6.51,1.14,0xe4e6e6)
 box(10.87,.18,3.78,6.02,6.55,.12,slate)
 for(let j of [-1,1]){
 for(let i=0;i<12;i++){
 let X=j*(5.87-i*.157)
 box(X,0,.12,.055,.53,1.15,slate)
 rod(X,.28,.26,X-.145*j,.28,1.17,.054,white)
 }
 solid(j*5.08,0,2,.54,0,0,1.34);box(4.97*j,0,1.26,1.94,.54,.076,ivory)
 }
 for(let y of [.21,1.2])box(-13,0,y,8,.16,.14,stone)
 for(let j=0;j<25;j++)box(-9-j*.31,0,.06,.052,.09,1.43,metal)
 box(-14,0,0,.6,.6,1.78,ivory)
 box(-8.07,1.07,2.47,.93,.08,.66,0x21507f)
 sign(-8.07,1.15,2.803,.87,.42,'176','#fff')
 for(let j of [-1,1]){solid(j*3,0,.17,.17,0,0,.7);cyl(j*3,0,0,.17,.69,slate);cyl(j*3,0,.53,.19,.1,0xf2ad32)}
 })
}
function campus(){
 // North edge, north courts and teaching wings
 block(-43,-129,37,25,2,0,2)
 for(let j=-1;j<=1;j+=2)for(let i=0;i<6;i++)box(-57+i*5.65,-129+j*4.12,8,1.41,2,.26,0xb1c2bc)
 block(23,-130,14,26,3,0,2);block(28,-110,25,10,2,0,2)
 wing(-21,-78,69,12,5,0,'①')
 block(21,-78,14,12,4);block(24,-63,21,10,4,half)
 wing(-11.5,-54,76,11.5,4,0,'④')
 wing(-5,-15,31,11.5,3,PI,'③',true)
 block(22,-41,13,13,4);block(15,-30,13,13,3);block(16.6,-20,12,12,3);stairwell()
 block(8,-5,9,8,3)
 wing(-29.14,-2.2,31.65,11.5,4,half,'②')
 gate();details()
 
 // South blocks, including the angled wings around the hard court
 block(-23,55,42,16,5,half,1);block(-23,85,17,15,3)
 block(-22,114,16,37,4,0,2)
 block(74,49,44,18,6,half,1)
 block(-1,112,35,13,5,.89,1)
 block(13.5,110,24,12,5,-.65,1)
 block(32,128,36,13,5,-.65,1)
 block(66,108,29,13,5,-.65,1)
 block(74,90,19,12,5,.91,1)
 block(-.5,94,10,13,4,.89)
 block(16,124,13,13,5,.89,1)
 block(51,113,10,8,4,-.65,1)
 block(45,158,45,13,4,0,2);block(4,158,29,13,4,0,2)
 block(74,148,13,32,4,0,2)
}
function arc(x,z,r,a,b,c,y=.077,w=.108){
 for(let i=0;i<40;i++){
 let p=a+(b-a)*i/40,q=p+(b-a)/40
 bar(x+r*cos(p),z+r*sin(p),x+r*cos(q),z+r*sin(q),y,w,.018,c)
 }
}
function court(x,z,north=false){
 at(x,z,0,()=>{
 const c=0xfff8df,t=0x276c67
 flat(0,0,.066,14.88,27.9,north?0x9f9d89:0x8a968b)
 for(let s of [-1,1]){
 box(s*7.5,0,.075,.11,28,.02,c)
 box(0,s*14,.075,15,.11,.02,c)
 flat(0,11.06*s,.071,4.6,5.82,north?0xb69478:0xb76f54)
 for(let j of [-1,1])box(j*2.3,11.06*s,.075,.1,5.82,.02,c)
 box(0,8.14*s,.075,4.65,.11,.02,c)
 arc(0,8.14*s,1.81,0,2*PI,c)
 arc(0,12.41*s,6.25,s>0?PI:0,s>0?2*PI:PI,c)
 for(let j of [-1,1])box(j*6.24,13.2*s,.075,.11,1.6,.02,c)
 box(0,s*15.8,0,1.25,1.93,.55,t);solid(0,s*15.8,1.25,1.93,0,0,.55);solid(0,16*s,.26,.26)
 rod(0,16*s,.42,0,14.75*s,3.41,.23,t);rod(0,14.7*s,3.42,0,12.8*s,3.42,.16,t)
 box(0,12.8*s,2.88,1.84,.13,1.12,white)
 for(let j of [-1,1]){
 box(0,12.71*s,3.28+j*.22,.62,.025,.054,red)
 box(.29*j,12.71*s,3.28,.045,.025,.44,red)
 }
 arc(0,s*12.44,.234,0,PI*2,red,3.05,.04)
 for(let j=0;j<8;j++)rod(.23*cos(j*.785),s*12.44+.23*sin(j*.785),3.05,.14*cos(j*.785),s*12.44+.14*sin(j*.785),2.69,.018,ivory)
 }
 box(0,0,.075,15,.12,.02,c);arc(0,0,1.8,0,2*PI,c)
 })
}
function field(){
 paving(36,46,.056,56,84,0xb3aea1,29)
 for(let x of [19,35.6,52.2])court(x,52)
 court(-7,-122,true)
 for(let x of [32,49]){
 for(let s of [-1,1]){
 box(x+6.7*s,13,.06,.09,24,.02,white)
 box(x,13+11.85*s,.06,13.4,.09,.027,white)
 }
 box(x,13,.06,13.4,.09,.03,white)
 }

}

const leaves=[0x408256,0x729f43,0xabb743,0x377658,0x89a94c,0x54975b,0x98ae4d]
function tree(x,z,h=9,kind=0){
 let t=h/10,c=pick(leaves),bark=0x69452b
 dark(x,z,11*t,11*t,.105)
 cyl(x,z,0,.43*t,h*.77,bark)
 if(shadows)solid(x,z,.42*t,.42*t)
 if(kind===1){
 if(h>=13&&x>-65&&x<22&&z<-10&&z>-52){
 const saved=seed
 cyl(x,z,h*.68,.18*t,h*.3,bark)
 for(let j=0;j<11;j++){
  const y=h*(.215+.069*j)
  for(let i=0;i<7;i++){
   const a=j*.85+i*.899, l=(.78+rand()*.28)*h*(.325-.026*j)
   const tip=y+h*(rand()*.055-.018)
   const dx=cos(a)*l,dz=sin(a)*l
   rod(x,z,y,x+dx*.83,z+dz*.83,tip,.064*t,bark)
   item(ball,x+dx*.65,z+dz*.65,tip-.33*t,l*1.09,l*.63,.67*t,pick([0x235441,0x306552,0x427b58,0x42765f]),a,shade,0,.06)
   blob(x+dx*.36,z+dz*.36,tip+.28*t,l*.63,l*.62,.76*t,0x396954)
  }
 }
 item(pine,x,z,h*.866,t*1.05,t*1.05,h*.145,0x3d7a59,0,shade)
 seed=saved;for(let j=0;j<7;j++)rand()
 }else for(let j=0;j<7;j++){
 let w=(7.6-j*.9)*t
 item(pine,x,z,h*(.23+.095*j),w,w,h*(.32-.02*j),pick([0x366953,0x305f4d,0x427357,0x577f58]),j,shade)
 }
 }else{
 let d=kind===2?.52:1
 for(let i=0;i<6;i++){
 let a=i*1.047+rand()*.4,X=x+cos(a)*2.18*t*d,Z=z+sin(a)*2.18*t*d,y=h*(.54+rand()*.19)
 rod(x,z,h*.23,X,Z,y,.17*t,bark)
 blob(X,Z,y,4.76*t*d,4.6*t*d,h*.49,i%2?c:pick(leaves),shadows?round:ball)
 if(shadows)blob(X+.8*t*cos(a),Z+.8*t*sin(a),y+h*.09,3.5*t*d,3.4*t*d,h*.25,c)
 }
 blob(x,z,h*.81,5.4*t*d,5.6*t*d,h*.46,c,round)
 }
}
function row(x,z,X,Z,n,h,kind=0){
 for(let i=0;i<n;i++)tree(x+(X-x)*i/(n-1),z+(Z-z)*i/(n-1),h*(.83+.32*rand()),kind)
}
function hedge(x,z,X,Z,h=1,w=1){
 let n=Math.ceil(hypot(X-x,Z-z))
 bar(x,z,X,Z,.04,w,h*.78,0x517147)
 for(let i=0;i<=n;i++)blob(x+(X-x)*i/n,z+(Z-z)*i/n,h*.69,w+.73,w+.56,h*.88,pick(leaves))
}
function bed(x,z,w,d){
 box(x,z,0,w,d,.35,ivory);box(x,z,.35,w-.42,d-.42,.08,0x819450)
 for(let i=0;i<w*d/4;i++){
 let X=x+(rand()-.5)*(w-1),Z=z+(rand()-.5)*(d-1)
 blob(X,Z,.65,2.28,2.25,.62,pick(leaves))
 if(i%3===0)blob(X,Z,.95,.52,.43,.34,pick([0xffba56,0xe47058,0xfbeda9]))
 }
}
function bench(x,z,a){
 at(x,z,a,()=>{
 for(let i of [-.85,.85]){box(i,0,0,.14,.64,.45,slate);box(i,-.27,.4,.11,.07,.58,slate)}
 for(let i=0;i<4;i++)box(0,-.21+.15*i,.44,2.41,.127,.083,wood)
 for(let i=0;i<3;i++)box(0,-.26,.62+.137*i,2.41,.07,.12,wood)
 solid(0,0,2.4,.6,0,0,.535);solid(0,-.26,2.4,.08,0,.54,1.03)
 })
}
function lamp(x,z,a=0){
 at(x,z,a,()=>{
 cyl(0,0,.04,.22,1.15,metal);cyl(0,0,1,.12,4.5,slate)
 rod(0,0,5.14,0,1,5.8,.092,slate);box(0,1.18,5.78,.36,.79,.12,slate);box(0,1.18,5.68,.33,.72,.12,white)
 })
}
function fence(path){
 for(let i=1;i<path.length;i++){
 const [x,z]=path[i-1],[X,Z]=path[i],n=Math.ceil(hypot(X-x,Z-z)/3.8)
 bar(x,z,X,Z,0,.35,1.87,0xc5b69e);bar(x,z,X,Z,1.86,.52,.19,ivory)
 solid((x+X)/2,(z+Z)/2,hypot(X-x,Z-z),.4,atan2(Z-z,X-x))
 for(let j=0;j<=n;j++)box(x+(X-x)*j/n,z+(Z-z)*j/n,0,.58,.58,2.14,ivory)
 }
}
function landscape(){
 box(0,0,-1,1500,1500,1,0xa59f8f)
 paving(-6,7,.019,150,320,0xc5beab,18)
 paving(-45,-35,.035,55,23,0xdfccaf)
 paving(-6,-33,.036,38,25,0xe1d4bd)
 for(let i of [-1,1])box(-47,-36+8.7*i,.042,43,.48,.01,0xac755c)
 fence([[-66,-52],[-70,-149],[24,-149],[51,-93],[65,-61],[67,18],[85,23],[87,167],[-32,167],[-33,30],[-69,30],[-66,-22]])
 for(let [x,z,w,d] of [[-47,3,33,49],[0,8,45,33],[46,-53,26,81],[61,-5,10,49],[-59,-83,10,55],[-31,-96,76,7],[-15,57,35,59]])box(x,z,.021,w,d,.018,0x95ac5b)
 tree(-8,-38,14,1)
 for(let [x,z] of [[-14,-38],[-3,-38],[-13,-31],[-2,-30]])tree(x,z,3.85)
 hedge(-15,-40,0,-40,.84);hedge(-15,-28,0,-28,.78)
 bench(-17.6,-37.6,-half);bench(-10,-26,PI);bench(-4,-26,PI)
 for(let i=0;i<26;i++)tree(-54+rand()*17,-18+rand()*41,7+rand()*7,i%3===0?1:0)
 tree(-61,-52,14);tree(-61.8,-20,18,1);tree(-54,-22,14,1)
 row(-62,-67,-62,-113,8,10);row(-57,-95,28,-95,13,10.4)
 row(-47,-66,-29,-66,4,5);row(-15,-66,12,-66,5,5.7)
 row(37,-77,37,-34,7,12);row(49,-75,56,-54,4,9)
 row(-10,35,-10,84,8,12);row(-4,65,-4,79,4,9)
 row(62,-42,62,21,10,11)
 row(64,29,64,63,7,8.2,2)
 for(let i=0;i<14;i++)tree(-17+rand()*22,-6+rand()*17,6+rand()*5,i%4===1?1:0)
 bed(-8,5,19,13)
 row(-17,17,3,0,4,7.2)
 bar(-22,28,56,-42,.04,7,.02,0xd8c6a7)
 for(let k of [-1,1]){
 bar(-22+2*k,28+2*k,56+2*k,-42+2*k,.061,.24,.05,0xeae1c6)
 row(-17+3*k,23+3*k,53+3*k,-40+3*k,15,10.3,k===1?0:1)
 }
 for(let i=0;i<5;i++){bench(-14+10*i,25-9*i,2.41);lamp(-18+13*i,20-11.6*i,-.72)}
 row(-23,22,-23,3,4,6.3,2)
 for(let j of [33,68,78]){lamp(5,j,-half);lamp(63,j,half)}
 for(let j of [-54,-39,-16,-2,12,25])if(j!==-39)lamp(-64,j,-half)
 row(-53,21,-29,21,5,9)
 for(let z of [-13,-6,2,10,17]){hedge(-65,z,-63,z+3,1,2);tree(-65,z,9,2)}
 row(34,-43,53,-73,7,7)
 row(-49,-104,-21,-104,5,7,2)
 row(16,-98,42,-98,5,7)
 row(23,-91,25,-88,2,7)
 for(let i=0;i<8;i++)tree(1+rand()*67,141+rand()*8,6+rand()*5)
 bed(-51,-45,6,2);bed(-51,-26,6,2)
 for(let x of [-53,-49])tree(x,-45,5.8,2)
 for(let x of [-53,-49])tree(x,-26,5,2)
 // bulletin boards
 solid(-48,-23.7,12,.24)
 for(let j=0;j<3;j++){
 let x=-52+j*4
 box(x,-23.7,.7,3.94,.19,1.77,metal);box(x,-23.82,.81,3.7,.08,1.52,0xe2c693)
 for(let i=0;i<5;i++)box(x+i*.68-1.36,-23.88,.97,.56,.05,1,pick([0xfff5db,0xc65d40,0xd5dfc7]))
 box(x,-23.7,2.41,4,.75,.18,0x316052)
 for(let s of [-1,1])cyl(x+1.93*s,-23.7,0,.12,2.5,metal)
 }
 sign(-48,-23.95,2.16,2.4,.32,'校园新闻','#852f24','',PI)
}
function street(){
 let pts=[[-124,287],[-105,139],[-84,28],[-83,-58],[-88,-143],[-103,-243]]
 for(let i=1;i<pts.length;i++){
 const [x,z]=pts[i-1],[X,Z]=pts[i],len=hypot(x-X,z-Z)
 at((x+X)/2,(z+Z)/2,atan2(Z-z,X-x),()=>{
 box(0,0,.005,len+2,28,.023,0xbdb7a7)
 box(0,0,.028,len+1.68,18,.015,0x656767)
 for(let s of [1,-1]){
 box(0,s*8.6,.046,len,.17,.01,white);box(0,s*9.15,.023,len,.33,.18,stone)
 box(0,s*.15,.05,len,.115,.013,0xebba63)
 for(let j=2;j<len;j+=6)box(j-len*.5,4.47*s,.058,3,.15,.015,ivory)
 for(let j=5;j<len;j+=8)if(Math.abs(pos(j-len*.5,s*11)[1]+36)>14){tree(j-len*.5,s*11,8+rand()*2.4);if(j%24===5)lamp(j-len*.5,s*10,s>0?PI:0)}
 }
 })
 }
 for(let j=0;j<10;j++)box(-92+j*1.94,-36,.064,.89,4.4,.012,white)
 for(let j of [-1,1]){box(-83,-36+4*j,.062,17,.29,.02,white)}
 for(let i=0;i<18;i++){
 let z=rand()*291-150,s=pick([-1,1])
 if(Math.abs(z+36)<11)continue
 let X=-83+Math.min(0,(z+58)*.06,-(z-28)*.192)
 at(X+5.8*s,z,half+(z>28?.19:z<-58?-.06:0),()=>{
 let c=pick([0x87ae97,0x984434,0xeed069,ivory,0x385464])
 box(0,0,.32,4.4,1.82,.76,c);box(-.18,0,1.08,2.72,1.72,.58,0x304655);box(-.2,0,1.65,2.69,1.77,.13,c)
 for(let s of [-1,1])for(let j of [-1,1])item(pole,1.39*s,.88*j,.25,.69,.69,.19,0x2c3135,0,plain,half)
 })
 }
}
function city(){
 const facades=[]
 for(let k=0;k<4;k++){
 let map=texture(512,512,(ctx,W,H)=>{
 let rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 for(let j=0;j<6;j++){
 let y=j*85.33
 rect(0,y,W,86,['#ddd0b9','#cfcaba','#e3d4c0','#c1c7be'][k]);rect(0,y,W,7,'#b3ac9e')
 for(let i=0;i<8;i++){
 let x=i*64
 rect(x+9,y+16,46,46,'#ece3d1');rect(x+12,y+19,40,41,pick(['#637170','#596667','#88938b','#97a6a1']))
 rect(x+32,y+19,2,41,'#dedacf');rect(x+12,y+30,40,2,'#dedacf')
 rect(x+9,y+62,46,4,'#aa9f8e')
 if(i%4===1||i%4===2){rect(x,y+47,64,29,'#b8ae9c');rect(x,y+45,64,6,'#ece1cb');rect(x,y+76,64,6,'#777565')}
 else if(rand()<.62){rect(x+43,y+56,20,15,'#958c77');rect(x+42,y+54,19,14,'#ddd8ca');rect(x+45,y+56,9,9,'#8a9085')}
 }
 }
 })
 facades.push(new T.MeshLambertMaterial({map}))
 }
 const rooftops=[0x9b9588,0x8d8c86,0xb6ab98,0x8b8277,0x948b7b,0x99928b]
 function home(x,z,w,d,h,a=0){
 at(x,z,a,()=>{
 if(shadows)solid(0,0,w,d)
 box(0,0,0,w,d,h,pick([0xdaceba,0xccc6b7,0xe3d7c0]))
 if(shadows)for(let a of [-half,half])at(0,0,a,()=>{
 box(0,w/2,0,3,.29,h,stone)
 for(let i=0;i<6;i++)box(0,w/2+.17,h*(i+.26)/6,1.4,.18,h/14,0x748688)
 })
 let m=pick(facades),N=Math.max(1,Math.round(w/26))
 for(let s of [-1,1]){
 for(let i=0;i<N;i++)item(plane,(i+.5-N/2)*w/N,(d/2+.04)*s,0,w/N,1,h,0xffffff,s===1?0:PI,m,0,0,false)
 for(let j=0;j<=N;j++)box((j-N/2)*w/N,s*d/2,0,.51,1,h,ivory)
 if(shadows)for(let j=0;j<N;j++)for(let u=1;u<6;u++){
 let X=(j+.5-N/2)*w/N
 box(X,s*(d/2+.47),u*h/6,w/N*.28,1.3,.19,stone)
 box(X,s*(d/2+1.1),u*h/6,w/N*.28,.14,.89,wall)
 }
 box(0,s*d/2,h,w+.36,.27,.75,stone)
 }
 box(0,0,h,w+.23,d+.2,.25,pick(rooftops))
 for(let j=0;j<N;j++){
 let X=(j+.43-N/2)*w/N
 box(X,0,h+.24,5,4,2.33,0xc0b29d)
 box(X,0,h+2.56,5.5,4.5,.12,pick(rooftops))
 for(let s of [-1,1])box(X+6*s,1,h+.24,3.3,3.3,.55,0xaba699)
 }
 if(rand()<.42){
 let col=pick([0xa56047,0x625f5a,0xac7960,0x526f78])
 for(let s of [-1,1])item(cube,0,s*d*.255,h+2.06,w+1,d*.56,.27,col,0,plain,s*.29)
 }
 })
 }
 for(let j=0;j<12;j++)home(132,-34+j*22,74,12,16+rand()*6,-.05)
 for(let j=0;j<5;j++)home(-50,45+j*22,25,13,13+rand()*6,.17)
 for(let j=0;j<6;j++)home(-133-Math.max(0,j-3)*6,-97+j*45,52,16,14+rand()*7,-.04)
 for(let j=0;j<3;j++)home(-37+j*45,-166,36,13,12+rand()*7)
 for(let j=0;j<4;j++)home(-30+j*63,201,53,15,16+rand()*6)
 for(let j=0;j<4;j++)for(let k=0;k<3;k++)home(75+j*28-(k===0?18:0),-142+k*27,24,18,7+rand()*10,-.34)
 for(let x of [-164,-105,89,174]){
 box(x,0,.015,7,470,.018,0x797b72)
 for(let s of [-1,1])box(x+s*3.4,0,.036,.17,470,.012,stone)
 }
 for(let z of [-155,176])box(48,z,.02,243,8,.02,0x7d817b)
 for(let z=-156;z<158;z+=10){
 tree(-101,z,7+rand()*7)
 tree(-111,z,6+rand()*8)
 tree(84,z,6+rand()*8)
 }
 for(let j=0;j<4;j++)row(-150,-72+45*j,-114,-72+45*j,6,10)
 for(let i=0;i<6;i++)row(-36+i*17,183,-30+i*17,183,2,9)
 for(let i=0;i<4;i++)row(59+i*7,-146,74+i*7,-50,12,8)
 for(let i=0;i<11;i++)home(-115,-111+19*i,12,13,6+rand()*5)
 for(let i=0;i<4;i++)home(-54,55+22*i,21,6,7+rand()*3,.13)
 for(let j=0;j<10;j++){row(92,-38+j*22,151,-38+j*22,7,6);tree(-109,-152+j*23,9)}
 shadows=false
 for(let j=-12;j<=12;j++)for(let k=-8;k<=8;k++){
 let x=k*58+rand()*9,z=j*32+rand()*4
 if(x>-198&&x<200&&z>-197&&z<230)continue
 for(let i=0;i<4;i++)blob(x-22+rand()*45,z+12,4+rand()*5,14,14,16,pick(leaves))
 home(x,z,32+rand()*19,14+rand()*6,10+rand()*25,rand()*.3-.15)
 }
 shadows=true
 for(let i=0;i<6;i++){
 let z=-75+i*18
 at(-108,z,-half,()=>{
 box(0,0,0,17.5,6,4,stone);box(0,3,0,16,.12,2.98,0x51646a)
 for(let j=-4;j<=4;j++)box(2*j,3.14,.05,.15,.22,3.1,ivory)
 box(0,3,2.92,17.55,1.6,.18,ivory)
 sign(0,3.85,3.66,15,1.46,['文具  书刊','遵义羊肉粉','红星照相馆','新华书店','小卖部','音像制品'][i],'#fff8d7',i%2?'#276762':'#a44231')
 })
 }
 shadows=false
 for(let j=0;j<68;j++){
 let a=j*2.4,R=520+rand()*360
 blob(R*cos(a),R*sin(a),-48,250+rand()*370,460,200+rand()*302,pick([0x658878,0x617969,0x688474,0x53756b]),round)
 }
 shadows=true
}
const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{high:{value:new T.Color()},low:{value:new T.Color()}},
 vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 dir;uniform vec3 high,low;void main(){float h=normalize(dir).y;gl_FragColor=vec4(mix(low,high,smoothstep(-.04,.66,h)),1.);
 #include <colorspace_fragment>
 }`})
world.add(new T.Mesh(new T.SphereGeometry(1200,36,20),skyMat))
function light(i){
 let [sunC,power,ambient,x,y,z,fog,density,blue,glow]=[
 [0xffe8bf,2.76,1.44,-136,307,-243,0xd4e5ef,.00213,0x52a4d1,0xc6e3ec],
 [0xffb468,2.75,1.24,-300,140,-135,0xffd6a4,.00275,0x817eaa,0xffbc76],
 [0xfffaff,1.06,2.07,120,310,95,0xe9f2ed,.0033,0x8cabbf,0xfff8f1]
 ][i]
 sky.color.setHex([0xc4e2ff,0xc9c2ed,0xe3eeff][i]);sky.intensity=ambient
 sun.color.setHex(sunC);sun.position.set(x,y,z);sun.intensity=power
 world.fog.color.setHex(fog);world.fog.density=density
 skyMat.uniforms.high.value.setHex(blue);skyMat.uniforms.low.value.setHex(glow)
 r.shadowMap.needsUpdate=true
}
const g={story,T,world,mobile,props,onLevel,under:(group,fn)=>{const prev=parent;parent=group;fn();parent=prev},box,rod,cyl,solid,bar,at,flat,tiles,paving,sign,windowPane,blob,item,pole,pine,ball,cube,round,plain,shade,texture,plane,rand,pick,metal,wood,wall,stone,green,ivory,slate,white,red,tree,bench,hedge,dark}
light(0);landscape();street();campus();field();city()
const mirror=school(g)
const avatar=new T.Group()
characters(g,p=>parent=p,students,avatar)
bake()
avatar.traverse(obj=>obj.layers.set(1))
world.add(avatar)
if(story)startStory({...g,sky,sun,skyMat,cam,r,students,light,walls,mirror,roam:()=>switchMode('roam')})
else ui({world,cam,r,students,light,walls,T,mirror,avatar,props})
