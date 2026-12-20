import {Reflector} from 'three/addons/objects/Reflector.js'

// Metric X east, Z south. All five connecting galleries share the same storey datum.
export function school(g){
 const {T,world,mobile,box,rod,cyl,solid,bar,at,flat,tiles,paving,sign,windowPane,blob,item,pole,pine,ball,plain,shade,texture,plane,rand,pick,metal,wood,wall,stone,green,ivory,slate,white,red,tree,bench,hedge,dark}=g
 const pi=Math.PI,q=pi/2,H=3.65,pink=0xf3b9b2,teal=0x29665d,cream=0xfff0cc,brick=0xbe5e38
 function slab(x,z,y,w,d,c=0xd3d4c9,t=.25){
  box(x,z,y-t,w,d,t,c);solid(x,z,w,d,0,y-t,y,.014)
 }
 function barrier(x,z,y,w,d,h=1.16,c=ivory){
  box(x,z,y,w,d,h-.26,c);solid(x,z,w,d,0,y-.07,y+h)
  for(let k=0;k<2;k++)box(x,z,y+h-.22+k*.19,w,.065+(d>.5?d:0),.052,teal)
  let n=Math.ceil(Math.max(w,d)/1.3)
  for(let i=0;i<=n;i++)box(x+(w>.5?w*(i/n-.5):0),z+(d>.5?d*(i/n-.5):0),y+h-.31,.055,.055,.31,teal)
 }
 function pot(x,z,y=0,scale=1){
  const c=pick([0xe64837,0xffb935,0xf78486,0xf1f0e4,0xc22636])
  item(planter,x,z,y,.54*scale,.54*scale,.46*scale,brick)
  cyl(x,z,y+.41*scale,.59*scale,.085*scale,0xe49162);cyl(x,z,y+.49*scale,.49*scale,.025,0x653e2a)
  for(let j=0;j<6;j++){
   let a=j*2.4,u=x+Math.cos(a)*.17*scale,v=z+Math.sin(a)*.17*scale,h=(.62+rand()*.14)*scale
   blob(u,v,h+y,.32*scale,.32*scale,.36*scale,pick([0x589635,0x478445,0x8ca341]))
   blob(u,v,y+h+.17*scale,.21*scale,.18*scale,.14*scale,c)
   blob(u,v,y+h+.228*scale,.077*scale,.078*scale,.064*scale,0xffd559)
  }
 }
 const planter=new T.CylinderGeometry(.5,.33,1,14)
 // A continuous west hall, with matching flights behind the mirror on both sides.
 function mainStair(side){
  const z=-36+side*6.82
  at(-19.5,z,-q,()=>{
   for(let level=0;level<2;level++){
    const y=.18+H*level
    slab(0,4.13,y+H/2,4.34,1.86,0xbcbcb1)
    for(let k of [-1,1]){
     const x=-side*k*1.07
     for(let i=0;i<10;i++){
      const h=y+(k===1?11+i:i+1)*H/20,b=k===1?3.04-i*.32:.16+i*.32
      slab(x,b,h,2.08,.322,0xc3bbae,.265)
      box(x,b+k*.128,h+.001,2,.036,.008,0x555858)
      for(let m of [.07,2.1])cyl(-side*k*m,b,h,.048,.9,teal)
     }
     for(let m of [.07,2.1])rod(-side*k*m,0,y+(k===1?H:0)+1,-side*k*m,3.2,y+H/2+1,.088,m===.07?wood:teal)
    }
    barrier(0,5,y+H/2,4.26,.14)
    for(let s of [-1,1])barrier(s*2.1,4.08,y+H/2,.13,1.84)
    // No invisible barrier across the half landing.
    for(let s of [-1,1])solid(s*2.14,1.59,.09,3.18,0,y,y+H+.91)
   }
   solid(0,1.55,.13,3.1)
   barrier(-side*1.05,0,.18,2.08,.13)
   barrier(side*1.05,0,7.48,2.08,.13)
   for(let j of [-1,1])for(let k of [-.1,5.08]){
    tiles(j*2.21,k,0,.37,.35,7.62,pink);solid(j*2.21,k,.37,.35)
   }
   for(let j=0;j<2;j++){
    const y=3.83+j*H
    tiles(0,-.1,y-.43,4.78,.46,.58,pink)
    sign(0,-.355,y-.16,3.17,.38,side<0?'北梯  ↑':'南梯  ↑','#fef5da','#185948',pi)
   }
  })
 }
 function halls(){
  for(let s of [-1,1]){
   mainStair(s)
   let z=-36+s*6.82,edge=-36+10.62*s
   // The stairs open sideways beyond the east end of the entrance hall.
   slab(-21.37,z,.18,3.76,4.44)
   tiles(-23.31,z,0,.38,4.52,3.54,ivory);solid(-23.31,z,.38,4.52,0,0,3.54)
   box(-23.52,z,.05,.06,4.5,1.18,0x76b8ad)
   sign(-23.57,z,2.14,3.37,.46,s<0?'重 德 勤 学':'精 心 育 人','#983926','',q)
   for(let y of [3.83,7.48]){
    slab(-21.37,z,y,3.76,4.44)
    slab(-32.98,edge,y,26.95,3.22)
    barrier(-21.37,-36+s*4.57,y,3.76,.14,1.15,pink)
    barrier(-19.5,edge,y,.13,3.21)
    barrier(-39.96,-36+s*9.05,y,12.94,.13)
    barrier(-46.49,edge,y,.15,3.21,1.17,pink)
    if(s>0)barrier(-19.95,-23.86,y,1.04,.13)
    if(s<0){
     // Join the full length of the north side gallery.
     slab(-11.32,-49.44,y,76.18,2.35)
     barrier(-48,-48.24,y,3,.19)
     barrier(1.73,-48.24,y,49.94,.19)
     for(let x of [-49.43,26.45])barrier(x,-49.49,y,.15,2.52)
    }else{
     // Clear span across the ground-level alley into the south wing.
     slab(-33.47,-19.46,y,25.98,2.67)
     slab(-33.47,-22.42,y,25.98,3.36)
     barrier(-33.45,-18.12,y,25.95,.13)
     barrier(-46.45,-21.2,y,.14,6.32,1.2,pink)
     barrier(-20.47,-22.33,y,.15,3.13)
     barrier(-21.77,-23.86,y,2.58,.13)
    }
   }
   for(let x of [-46.43,-33.33,-23.15]){
    box(x,-36+9*s,.05,.52,.54,7.48,pink);solid(x,-36+9*s,.52,.54)
   }
   // Tall tower fins visually tie the lower gate span into the classroom wings.
   for(let k=0;k<2;k++){
    const x=-46.4+k*12.88
    tiles(x,edge,0,.62,.61,11.04,pink);solid(x,edge,.62,.61)
   }
   box(-40,edge,10.86,13.44,3.5,.28,ivory)
   box(-40,edge-s*1.7,10.65,13.44,.19,.67,pink)
   for(let i=0;i<=5;i++)box(-46.4+2.57*i,edge-s*1.52,7.43,.21,.21,3.55,ivory)
  }
  paving(-28.32,-36,.081,10.24,17.86,0xd7cdbd,7)
  for(let side of [-1,1]){
   box(-28.32,-36+side*3.92,.085,10.24,.13,.01,0xa87963)
   box(-16.94,-36+side*4.55,.04,5.3,.19,7.61,ivory)
   solid(-16.94,-36+side*4.55,5.3,.19)
   box(-16.94,-36+side*4.43,0,5.3,.07,1.22,0x76b8ad)
   box(-18.76,-36+side*6.82,10.76,9.12,4.88,.24,ivory)
   for(let y of [3.83,7.48])barrier(-16.92,-36+side*9.08,y,5.2,.12)
   for(let x of [-22.8,-14.45])box(x,-36+side*9.08,0,.28,.3,10.8,ivory)
  }
  for(let x of [-31,-26]){
   box(x,-36,3.38,.28,3.4,.12,white)
  }
  box(-24,-36,2.67,.16,4.65,.56,teal)
  sign(-24.1,-36,2.95,4.44,.43,'← 北梯    南梯 →','#fff6df','',q)
  // Enclosed second-floor crossing. Long window band with both ends open.
  slab(-28.3,-36,3.83,10.24,18.08)
  slab(-28.3,-36,7.48,10.24,18.08,0xadafa3)
  for(let x of [-33.31,-23.31]){
   solid(x,-36,.24,18,0,3.54,7.48)
   tiles(x,-36,3.35,.4,18.06,1.34,pink)
   for(let i=0;i<18;i++){
    let z=-44.5+i
    box(x,z,4.69,.11,.94,2.07,pick([0x607786,0x7d939f,0x79909e,0x566c7c]))
    box(x,z+.46,4.68,.23,.064,2.25,white)
   }
   box(x,-36,6.14,.18,18,.07,ivory)
   tiles(x,-36,6.7,.54,18,1.08,pink)
   box(x,-36,3.22,.76,18.21,.15,cream)
   for(let z of [-40.55,-31.45]){box(x,z,0,.54,.54,3.4,ivory);solid(x,z,.54,.54)}
  }
  for(let y of [3.83,7.48])for(let x of [-33.35,-23.18])for(let s of [-1,1]){
   // The landings open into the crossing via both end bays.
   if(x<-30)box(x,-36+s*6.78,y-.28,.25,4,.28,white)
  }
  at(-33.42,-36,q,()=>{
   tiles(0,.04,6.9,18.7,.57,2.29,0xefafa4)
   box(0,.12,9.19,19.03,.92,.15,ivory)
   sign(0,.345,7.985,16.55,2.03,'遵义航天中学','#582810')
   sign(0,.393,8.08,16.55,2.02,'遵义航天中学','#ffe097')
  })
  // Stepped return gallery on the east, and north connection across the second light well.
  for(let j=1;j<=3;j++){
   const y=j*H+.18
   box(-24,-66,y-.32,4.8,13.6,.32,ivory)
   for(let x of [-26.31,-21.69]){
    box(x,-66,y,.14,13.6,1.04,ivory)
    for(let z of [-70,-62])box(x,z,y-H,.22,.32,H,ivory)
   }
   if(j===3)continue
   for(const [x,z,w,d] of [[10.17,-36.52,6.5,2.76],[13.87,-47.36,4.5,2.05],[7.1,-22.5,2.7,3.74]]){
    box(x,z,y-.34,w,d,.34,ivory);box(x,z+d/2,y-.05,w,.16,1.01,white)
   }
  }
  for(const [x,z,w,d,y] of [[-24,-66,5,13.7,14.6],[10.7,-36.5,9.5,3,10.94],[13.51,-47.12,4.3,2.5,10.94],[7.6,-22.4,4.3,3.4,10.94]]){
   box(x,z,y,w,d,.28,ivory);box(x,z,y+.28,w-.28,d-.18,.09,0x9a998e)
  }
 }
 function roofCourt(){
  const y=7.48
  at(-28.34,-36,0,()=>{
   flat(0,0,y+.015,9.37,17.45,0x51877b)
   flat(0,0,y+.024,6.1,13.39,0x387669)
   for(let s of [-1,1]){
    for(let x of [2.59,3.05])box(s*x,0,y+.034,.052,13.45,.012,white)
    for(let z of [1.98,5.94,6.7])box(0,s*z,y+.034,6.14,.05,.012,white)
    box(0,4.34*s,y+.034,.05,4.73,.012,white)
    cyl(s*3.13,0,y,.093,1.56,teal)
    box(s*3.13,0,y,.4,.64,.17,teal)
    for(let z of [-8.94,-5.98,-2.99,0,2.99,5.98,8.94])cyl(s*4.82,z,y,.075,3.05,teal)
    solid(s*4.83,0,.14,18.15,0,y-.02,y+3.05)
    box(s*4.83,0,y,.19,18,.96,ivory)
    for(let j=0;j<=13;j++)box(s*4.82,0,y+1+j*.15,.012,17.9,.012,teal)
    for(let j=0;j<=90;j++)box(s*4.82,-9+j*.2,y+.96,.013,.013,2.04,teal)
    for(let j of [1,3])box(s*4.82,0,y+j,.05,17.94,.046,teal)
   }
   box(0,0,y+1.49,6.33,.04,.063,white)
   for(let j=0;j<13;j++)box(0,0,y+.78+.059*j,6.22,.009,.011,metal)
   for(let j=0;j<90;j++)box(-3.1+j*.07,0,y+.78,.01,.011,.72,metal)
   solid(0,0,6.42,.16,0,y,y+1.56)
  })
 }
 function entry(){
  // Leave both side roads clear between the gate and the forest.
  paving(-57.6,-61,.066,5.15,64,0xbabab0,16)
  paving(-57.6,-3.9,.069,5.15,59,0xbcb8ac,16)
  paving(-41,25,.068,38,4.3,0xbfb8ac,16)
  for(let x of [-60.35,-54.85])for(let [z,d] of [[-66,44],[-2,49]])box(x,z,.064,.22,d,.085,ivory)
  for(let [z,s] of [[-48,-1],[-23,1]]){
   at(-57.63,z,0,()=>{bar(0,0,0,1.8*s,.077,.18,.013,white);for(let j of [-1,1])bar(.53*j,.97*s,0,1.8*s,.077,.15,.013,white)})
  }
  for(let s of [-1,1]){
   for(let i=0;i<12;i++)pot(-54+i*.98,-36+s*7.18,.06,.91+(i%3)*.12)
   for(let i=0;i<5;i++)pot(-53+i*.89,-36+s*2.13,.06,1)
   for(let x of [-61.5,-63.1])pot(x,-36+s*4.95,.05,1.41)
   for(let i=0;i<4;i++)pot(-37.5+i*1.15,-36+s*4.37,.05,1.22)
   solid(-51,-36+s*2.13,4.41,.54,0,0,.8)
  }
  // West-facing silvered mirror, with an actual reflected camera and avatar.
  at(-48,-36,q,()=>{
   solid(0,0,5.31,.67,0,0,3.28)
   box(0,0,0,5.48,1.14,.29,0x7e776f);box(0,0,.29,5.2,.37,2.89,wood)
   for(let s of [-1,1]){
    box(2.5*s,0,.29,.19,.58,2.91,0x813d26)
    box(2.5*s,.3,.38,.039,.02,2.5,0xedc98d)
   }
   box(0,.19,.35,4.86,.06,2.27,0xa5bec2)
   box(0,.24,2.68,4.92,.12,.41,0x783726)
   sign(0,.316,2.89,4.62,.41,'仪容仪表镜','#ffdf99')
   sign(0,-.205,1.84,4.55,.35,'重德勤学  精心育人','#ffe3ab','',pi)
   box(0,0,3.16,5.49,.84,.14,0x603b2d)
   for(let j=-3;j<=3;j++)pot(j*.73,.81,.05,.7)
  })
  const mirror=new Reflector(new T.PlaneGeometry(4.83,2.28),{textureWidth:mobile?512:896,textureHeight:mobile?384:576,clipBias:.002,multisample:0,color:0xb3b8bc})
  mirror.position.set(-48.23,1.49,-36);mirror.rotation.y=-q
  mirror.camera.layers.enable(1);world.add(mirror)
  return mirror
 }


 function auditorium(){
  at(-1.25,51,-q,()=>{
   // Local +Z points east over the hard courts. Pole on the western axis.
   slab(0,0,1.06,19.3,6.4,0xb06c56,1.05)
   paving(0,0,1.073,19.3,6.4,0xd5c3ae)
   box(0,3.17,.84,19.41,.22,.21,ivory)
   for(let s of [-1,1]){
    for(let j=0;j<5;j++)slab(s*7.27,3.42+j*.4,(5-j)*.17+.06,3.18,.42,0xc9c9bd,.18)
    barrier(s*9.45,0,1.06,.13,6.24)
    pot(s*5.14,2.45,1.06,1.55)
    box(5.52*s,-1,.99,.8,.85,1.47,0x26333c)
    for(let y of [1.36,2.02])blob(s*5.52,-.55,y,.55,.08,.54,0x142027)
   }
   barrier(0,-3,1.06,19,.12)
   for(let j=-5;j<=5;j++)pot(j*.92,3.85,.05,1.07)
   box(0,.65,1.06,6.95,1.06,.86,0x783629);solid(0,.65,6.95,1.06,0,1.06,2)
   box(0,.66,1.92,7.14,1.16,.07,0xb92e26)
   for(let i=-1;i<=1;i++){
    box(i*2,-.41,1.06,.54,.56,.46,wood);box(i*2,-.68,1.39,.54,.09,.65,wood)
    cyl(i*2-.54,.7,1.98,.12,.19,white);cyl(i*2-.54,.7,2.17,.14,.035,white)
    rod(i*2,.96,2,i*2,.58,2.39,.036,metal);blob(i*2,.57,2.4,.089,.18,.089,0x202524)
   }
   sign(0,1.2,1.54,5.21,.47,'遵义航天中学','#ffdda6')
   solid(0,-2.29,1.46,1.28,0,0,1.72)
   box(0,-2.29,1.06,1.46,1.28,.38,ivory);box(0,-2.29,1.44,1.1,1,.31,stone)
   cyl(0,-2.29,1.7,.145,15.5,0x9ea7a8);blob(0,-2.29,17.24,.28,.28,.28,0xeaaa36)
   box(1.73,-2.29,14.7,3.45,.042,2.29,0xe21d18)
   for(let s of [-1,1]){
    sign(.6,-2.29+s*.04,16.39,.74,.74,'★','#ffdf38','',s<0?pi:0)
    for(let j=0;j<4;j++)sign(1.01+Math.sin(j*pi/3)*.37,-2.29+s*.04,16.87-j*.31,.22,.23,'★','#ffdf38','',s<0?pi:0)
   }
  })
 }
 function dining(){
  // Centre line of entrance is X=34. Looking south, the serving line is on the left.
  at(34,91,0,()=>{
   slab(0,0,.18,30,16,0xddd8c7,.16)
   paving(0,0,.19,29.7,15.9,0xe7e6dc,6)
   for(let s of [-1,1]){
    box(s*14.9,0,.17,.22,16,4.51,wall);solid(s*14.9,0,.22,16)
    box(s*14.75,0,.19,.1,16,1.18,0x89beb4)
    for(let j=0;j<6;j++)at(14.73*s,6.32-2.53*j,s*q,()=>windowPane(0,.02,1.51,2.2,2.48))
    box(s*8.47,-7.94,.18,13,.26,4.42,wall);solid(s*8.47,-7.94,13,.26)
    box(s*8.47,-8.08,.16,13,.14,1.14,0x7e9f92)
    for(let j=0;j<4;j++)at((3.88+j*3.02)*s,-7.96,pi,()=>windowPane(0,.16,1.32,2.55,2.21))
    box(s*1.94,-7.89,.17,.16,.42,3.62,teal)
    box(s*1.96,-6.92,.16,.117,1.9,3.18,teal)
    box(s*1.96,-6.92,1.23,.17,1.72,1.88,0x627e80)
    solid(s*1.96,-6.92,.18,1.9)
    for(let z of [-9.38,-5.1,5.12]){
     box(s*9.21,z,.05,.39,.39,4.66,ivory);solid(s*9.21,z,.39,.39)
    }
    pot(s*2.83,-8.74,.07,1.4)
   }
   box(0,-7.94,3.43,4.22,.31,1.2,white)
   box(0,7.89,.17,30,.26,4.5,wall);solid(0,7.89,30,.26)
   box(0,7.7,.17,29.8,.11,1.2,0x7fb6ac)
   sign(-6.44,7.72,3.1,10.2,.68,'谁知盘中餐  粒粒皆辛苦','#b63523','',pi)
   for(let x of [-11,-5,1,7,13])for(let z of [-4,0,4]){
    box(x,z,4.17,.27,1.62,.12,slate)
    box(x,z,4.11,.21,1.52,.08,white)
    box(x,z,4.19,.04,1.2,.38,slate)
   }
   slab(0,-.85,4.83,31.34,18.86,ivory,.35)
   for(let s of [-1,1])item(g.cube,0,-.8+s*4.83,5.34,31.58,9.8,.25,0x798f8d,0,plain,s*.126)
   box(0,-10.24,4.12,31.47,.18,.69,teal)
   box(0,-10.4,4.17,9,.21,1.21,0xb93426)
   sign(0,-10.55,4.78,8.58,.99,'航中学生食堂','#ffedc3','',pi)
   // A serving counter full of steel trays and enamel bowls.
   box(8,.1,.18,1.23,13.15,.99,0x97bfb1);solid(8,.1,1.23,13.15)
   box(8,.1,1.17,1.44,13.32,.12,0xbfc9c8)
   box(8,.1,2.44,.25,13.31,2.05,ivory)
   for(let j=0;j<5;j++){
    let z=-5.1+2.6*j
    box(8,z-1.3,1.28,.27,.16,1.24,metal)
    sign(7.84,z,2.88,2.52,.58,['一窗  米饭','二窗  素菜','三窗  小炒','四窗  汤粉','五窗  汤'][j],'#fff6d8','#15796f',q)
    for(let k of [-1,0,1]){
     box(8,z+.68*k,1.29,.66,.59,.105,slate)
     box(8,z+.68*k,1.405,.58,.53,.04,[white,0x629049,0xc47138,0xf4d888,0xb1814b][j])
    }
    cyl(7.5,z-.29,1.3,.27,.21,white)
   }
   box(9.97,.12,1.66,.45,12.85,.49,0xe8e1cf)
   for(let j=0;j<4;j++)cyl(9.7,j*2.68-4,1.92,.29,.29,0xc3cbcf)
   sign(7.8,0,3.83,10.9,.58,'自觉排队    按需打饭    节约粮食','#ad3223','',q)
   for(let i=0;i<4;i++)for(let j=-2;j<=2;j++){
    let x=-12.94+i*3.38,z=j*2.79
    dark(x,z,3.2,2.8,.21)
    solid(x,z,1.91,1.74,0,.16,.99,.17)
    box(x,z,.94,1.87,.77,.073,0x62adba)
    box(x,z,.899,1.9,.79,.05,0xa0a7a4)
    for(let s of [-1,1]){
     box(x,z+.73*s,.61,1.83,.325,.084,0x40829b)
     box(x+.71*s,z,.26,.063,1.55,.067,slate)
     box(x+.71*s,z,.32,.073,.09,.61,slate)
     for(let k of [-1,1])box(x+.71*s,z+k*.73,.31,.066,.083,.31,slate)
    }
    if((i+j)%3===0){cyl(x-.32,z,1.02,.25,.13,ivory);box(x+.11,z,1.021,.29,.22,.033,0xd1dcdb);for(let u of [-.12,-.09])box(x+.33,z+u,1.04,.022,.28,.02,wood)}
   }
  })
  // Kiosk west of the entrance.
  at(13.5,86,0,()=>{
   slab(0,0,.2,8,5.5,0xb6ab92)
   box(0,2.56,.18,8,.25,3.2,ivory);solid(0,0,8,5.5)
   for(let s of [-1,1])box(3.86*s,0,.18,.28,5.26,3.3,0xc99b79)
   box(0,-2.54,.15,7.7,.38,.94,0x398476)
   box(0,-2.53,1.07,7.9,.79,.11,0xeece94)
   box(0,0,3.2,8.88,6.1,.41,slate)
   box(0,-3,2.89,8.55,.25,.91,red);sign(0,-3.15,3.35,7.32,.78,'航中小卖部','#ffe6ac','',pi)
   for(let i=0;i<19;i++)item(g.cube,-3.94+i*.438,-3.46,2.66,.439,1.41,.11,i%2?0xc03929:cream,0,plain,-.27)
   for(let i=0;i<4;i++){
    let y=.52+i*.657
    box(0,1.95,y,7.45,.94,.08,wood)
    for(let j=0;j<18;j++){
     let x=-3.4+j*.398,c=pick([0xc65527,0xf8bc3e,0x2685a0,0xe9e3bc,0x819442])
     if(i%2)box(x,1.72,y+.08,.28,.27,.43,c)
     else {cyl(x,1.73,y+.08,.23,.36,c);cyl(x,1.73,y+.44,.14,.1,ivory)}
    }
   }
   for(let i=0;i<10;i++){
    cyl(1+i*.27,-2.52,1.18,.2,.36,i%2?0xe09a26:0x8b3520)
    cyl(1+i*.27,-2.52,1.54,.11,.12,white)
   }
   box(-2.72,-3.39,.06,2.44,1.08,1,0x75bccc);solid(-2.72,-3.39,2.44,1.08,0,0,1.08)
   box(-2.72,-3.39,1.06,2.51,1.12,.1,ivory)
   sign(-2.72,-3.96,.61,1.86,.46,'冰 棍','#fffce3','#246a88',pi)
   sign(.03,-2.75,.67,4.41,.44,'文具  零食  汽水','#ffe4ac','',pi)
  })
  // Open hot-water station on the east. Old boiler, pipe manifold and thermoses.
  at(55.5,88,0,()=>{
   box(0,.8,.05,9,.4,3.09,0xb2ccbf);solid(0,.8,9,.4)
   box(0,0,.12,8.82,1.38,.53,stone);solid(0,0,8.82,1.38,0,0,.71)
   box(0,-.66,.62,8.77,.14,.14,ivory)
   box(0,.5,1.75,8.08,.14,.18,metal)
   box(0,0,3.12,10,4.9,.2,0x6e888f)
   sign(0,.56,2.56,6.33,.54,'开水供应处  当心烫伤','#b2331f','#fff8dc',pi)
   for(let s of [-1,1]){
    cyl(4.34*s,-1.85,0,.17,3.23,teal);solid(4.34*s,-1.85,.18,.18)
   }
   for(let j=-3;j<=3;j++){
    const x=j*1.13
    cyl(x,.44,1.35,.105,.46,0x99764d)
    rod(x,.44,1.35,x,-.14,1.35,.1,0xbd9965);cyl(x,-.14,1.21,.083,.16,slate)
    box(x,.11,1.38,.25,.058,.05,red)
    if(j%2)g.under(j===3?g.props.flask:world,()=>{
     const col=[0x438d82,0xd79440,0x4183a4,0xb72b22][(j+3)/2]
     cyl(x,-.14,.66,.31,.47,col)
     cyl(x,-.14,1.13,.19,.064,ivory)
     box(x+.21,-.14,.75,.04,.05,.31,col)
     for(let h of [.74,1.05])box(x+.16,-.14,h,.14,.052,.04,col)
     for(let h of [.69,1.08])cyl(x,-.14,h,.322,.04,0xdbc9a4)
    })
   }
   cyl(5.4,.45,.04,1.63,3.65,0x728080);solid(5.4,.45,1.63,1.63)
   cyl(5.4,.45,3.69,.37,1.73,0x44504b)
   for(let j of [.4,2,3.32])cyl(5.4,.45,j,1.68,.09,slate)
   rod(3.94,.49,1.75,5,.49,1.75,.16,slate)
  })
 }


 function guardhouse(){
  // Thin walls allow a clear view from both the pavement and the gate.
  at(-66,-36,q,()=>{
   for(let x of [8.22,13.51]){
    for(let z of [-2.6,-1.2,.15,1.6,3])box(x,z,1,.11,.11,1.7,metal)
    box(x,.2,2.42,.16,5.7,.24,slate)
   }
   box(10.88,-2.63,1,5.42,.12,1.65,0xa2b1a5)
   box(10.9,2.55,1.08,5.27,.79,.067,wood)
   box(10.87,3.09,2.39,5.46,.07,.24,metal)
   sign(10.92,-2.54,1.97,2.6,.38,'校 园 值 班 表','#793d20','#fff8df')
   box(10.14,2.54,1.15,.47,.31,.05,ivory)
   cyl(11.28,2.55,1.13,.17,.28,ivory);cyl(11.28,2.55,1.4,.182,.033,metal)
   box(12.4,2.6,1.15,.5,.29,.14,0x394340)
   box(12.4,2.6,1.29,.18,.41,.09,0x242621)
   for(let i=0;i<6;i++)box(8.8+i*.15,2.62,1.16,.116,.21,.32,i%2?teal:wood)
  })
 }
 function classroomDecor(level){
  // Looking toward the blackboard (west), left is south.
  at(-5,-15,pi,()=>{
   const z=-1.25
   g.under(level?world:g.props.board,()=>{
   sign(4.862,z-.77,2.29,3.2,.36,['新学期  新起点','等差数列','古诗文默写'][level],'#fff7d4','',q)
   sign(4.86,z-.73,1.83,3.03,.23,['二〇〇六年九月','aₙ = a₁ + (n−1)d','不积跬步，无以至千里'][level],'#ecf6df','',q)
   })
   sign(4.856,z+1.76,1.91,1.59,.25,'值日生','#ffdb88','',q)
   for(let j=0;j<3;j++)sign(4.856,z+1.8,1.65-.209*j,1.12,.213,['李兴龙','张 政','陈 肃'][(j+level)%3],'#fffbe5','',q)
   box(4.855,z+.9,1.11,.01,.011,1.71,0xc4dbbd)
   // CRT on a steel wall bracket, with a small animated scanline motif.
   at(4.52,-4.79,q,()=>{
    box(0,0,2.2,1.18,.81,.82,0x333b44)
    box(0,.424,2.24,1.11,.06,.71,0x171e22)
    box(-.053,.47,2.29,.87,.054,.61,0x4e6467)
    for(let i=0;i<9;i++)box(.467,.475,2.4+i*.046,.128,.02,.015,0x858f93)
    box(.461,.48,2.29,.032,.03,.024,red)
    g.under(g.props.tvPicture[level],()=>{
     const broadcast=texture(384,264,(ctx,w,h)=>{
      const grad=ctx.createLinearGradient(0,0,0,h)
      grad.addColorStop(0,'#132d8a');grad.addColorStop(.65,'#1978a7');grad.addColorStop(1,'#092367')
      ctx.fillStyle=grad;ctx.fillRect(0,0,w,h)
      ctx.fillStyle='#fdf0ba';ctx.font='bold 24px sans-serif';ctx.fillText('航中   01',16,33)
      ctx.font='bold 57px serif';ctx.fillText('校园新闻',74,139)
      ctx.strokeStyle='#fff4c1';ctx.lineWidth=3;ctx.strokeRect(67,82,245,77)
      ctx.fillStyle='#d24636';ctx.fillRect(0,203,w,42)
      ctx.fillStyle='white';ctx.font='bold 22px sans-serif';ctx.fillText('新学期  ·  欢迎高一新同学',49,231)
      ctx.fillStyle='#111e3447';for(let j=0;j<h;j+=4)ctx.fillRect(0,j,w,1)
     })
     item(plane,-.053,.5,2.29,.866,1,.61,white,0,new T.MeshBasicMaterial({map:broadcast}),0,0,false)
    })
    box(0,0,2.133,1.27,.92,.073,metal)
    for(let s of [-1,1])rod(s*.38,-.42,1.88,s*.38,.22,2.14,.054,slate)
    rod(.51,-.31,3,.51,-.31,3.56,.02,slate)
   })
   const map=texture(512,680,(c,W,H)=>{
    c.fillStyle='#fff4ce';c.fillRect(0,0,W,H)
    c.textAlign='center'
    c.fillStyle='#247870';c.font='bold 53px sans-serif';c.fillText('眼 保 健 操',256,73)
    for(let i=0;i<4;i++){
     let X=135+i%2*240,Y=218+Math.floor(i/2)*280
     const ellipse=(dx,dy,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(X+dx,Y+dy,rx,ry,0,0,pi*2);c.fill()}
     ellipse(0,-9,90,94,'#293b3b');ellipse(0,12,80,83,'#f0bb85')
     for(let j of [-1,1]){
      ellipse(j*34,3,19,4,'#4f3b2a')
      ellipse([20,15,32,72][i]*j,[0,20,38,1][i]+37,17,47,'#e99a65')
      ellipse([20,15,32,72][i]*j,[0,20,38,1][i],12,12,'#bd4438')
     }
     c.fillStyle='#6e4436';c.font='bold 27px sans-serif';c.fillText(['一  天应穴','二  睛明穴','三  四白穴','四  太阳穴'][i],X,Y+141)
    }
   })
   box(4.991,2.27,1.11,.035,1.15,1.53,wood)
   item(plane,4.955,2.27,1.16,1.06,1,1.43,white,q,new T.MeshLambertMaterial({map}),0,0,false)
   // Framed honour board and a class timetable next to the back door.
   sign(-4.917,1.93,2.32,1.83,.42,['高一（2）班','高二（3）班','高三（5）班'][level],'#7d3126','#fff6d2',-q)
   for(let i=0;i<4;i++)sign(-4.91,1.93,1.95-i*.195,1.66,.176,['一  二  三  四  五','语  数  英  化  物','数  史  物  英  语','体  音  语  美  数'][i],'#25494a','#fffbde',-q)
  })
 }
 halls();roofCourt();auditorium();dining();guardhouse();for(let i=0;i<3;i++)g.onLevel(i,classroomDecor)
 return entry()
}
