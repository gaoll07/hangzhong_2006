// Model space faces +Z. Textured expressions use the same unwrapped head as the reflection.
export function characters(g, setParent, students, avatar){
 const {T,rod,box,at,cyl,item,texture,plain,pick,rand,round,dark}=g
 const pi=Math.PI,q=pi/2
 function form(rows,count=16) {
  const v=[],uv=[],ix=[],geom=new T.BufferGeometry()
  rows.forEach(([h,rx,rz,z=0,dy=0,x=0],j)=>{
   for(let i=0;i<=count;i++){
    const a=(i/count-.5)*2*pi,b=Math.cos(a)
    v.push(x+rx*Math.sin(a),h+dy*b,z+rz*b)
    uv.push(i/count,h/.334)
    let k=j*(count+1)+i
    if(j&&i)ix.push(k-count-2,k-count-1,k,k-count-2,k,k-1)
   }
  })
  geom.setAttribute('position',new T.Float32BufferAttribute(v,3))
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geom.setIndex(ix);geom.computeVertexNormals();return geom
 }
 function complexion(girl,adult){
  const map=texture(1024,400,c=>{
   const oval=(x,y,w,h,co,a=0)=>{c.fillStyle=co;c.beginPath();c.ellipse(x,y,w,h,a,0,2*pi);c.fill()}
   function pen(x,y,u,v,X,Y,w,co){
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u,v,X,Y);c.lineCap='round';c.lineWidth=w;c.strokeStyle=co;c.stroke()
   }
   c.fillStyle=adult?'#f3c7a4':'#ffdfc8';c.fillRect(0,0,1024,400)
   c.translate(512,0)
   for(let s of [-1,1]){
    c.save();c.scale(s,1);c.translate(72,222)
    const g=c.createRadialGradient(13,45,4,13,45,43)
    g.addColorStop(0,'#fc7d7666');g.addColorStop(1,'#f7606f00')
    oval(13,45,43,24,g)
    c.scale(1,girl?1:adult?.56:.83)
    pen(-39,-61,-9,girl?-86:-81,38,-69,6,'#613d35')
    oval(0,1,36,35,'#fffaf3')
    let iris=c.createLinearGradient(0,-25,0,30)
    iris.addColorStop(0,'#281f31');iris.addColorStop(.66,girl?'#975039':'#3f5d70');iris.addColorStop(1,girl?'#ffbf5d':'#9fc6c9')
    oval(-2,1,27,36,'#362331');oval(-2,0,24,33,iris);oval(-2,-5,14,22,'#271c2a')
    pen(-34,-14,-8,-56,39,-22,11,'#351f29');pen(39,-22,44,-15,37,-1,6,'#351f29')
    if(girl){pen(28,-28,40,-22,49,-33,5,'#351f29');pen(31,-21,44,-18,50,-23,4,'#351f29')}
    oval(9*s,-14,10,11,'#fff');oval(-11*s,16,5,5,'#fff9ee')
    pen(14,32,22,29,27,24,2,'#6b4942')
    c.restore()
   }
   pen(-2,267,-4,270,2,271,3,'#c9826b')
   pen(-27,300,-1,318,26,299,4,'#883f3e')
   if(adult)for(let i of [-1,1])pen(5*i,283,23*i,281,38*i,298,8,'#604139')
  })
  return new T.MeshLambertMaterial({map,emissive:0x271a17})
 }
 const face=[complexion(true,false),complexion(false,false),complexion(false,true)]
 const head=form([[0,.012,.018,.067],[.024,.069,.082,.041],[.078,.127,.128,.021],[.128,.148,.148,.009],[.21,.152,.148,.006],[.287,.12,.11],[.334,.008,.01]],32)
 const cap=form([[.066,.144,.109,-.053,.163],[.157,.168,.164,-.012,.082],[.233,.172,.18,-.006,.029],[.299,.149,.162,-.004],[.352,.093,.104,-.01],[.37,.001,.002,-.012]],24)
 const lock=form([[0,.002,.001,0,0,-.035],[.063,.029,.023,.006],[.139,.047,.037,-.023,0,.014],[.2,.012,.009,-.083]],7)
 const coat=form([[0,.159,.113],[.045,.19,.131],[.28,.172,.121],[.454,.209,.119],[.5,.174,.105],[.548,.067,.07]],12)
 const bottom=form([[0,.055,.063],[.04,.067,.078],[.12,.083,.09],[.385,.068,.079],[.422,.073,.083],[.756,.09,.097],[.839,.084,.101]],10)
 const tail=form([[0,.001,.001,-.114],[.078,.042,.044,-.125],[.235,.074,.068,-.09],[.433,.058,.066,-.11],[.545,.045,.053,-.054],[.563,0,0]],9)
 const oval=new T.SphereGeometry(.5,9,6), hoop=new T.TorusGeometry(.125,.008,6,30)
 const white=0xfffcf3,blue=0x2152ae,navy=0x192c43,red=0xdb463e,skin=0xffd2b7
 function actor(x,z,angle,girl=false,role='',y=.067,rig=null){
  at(x,z,angle,()=>{
   const guard=role==='guard',clerk=role==='clerk',extra=role==='extra'
   const hair=role==='camera'?0x53382f:girl?pick([0x4c2b29,0x342731,0x502f29]):pick([0x28212c,0x302732,0x1b1a29])
   const suit=role==='camera'?0x276686:guard?navy:clerk?0x35877b:blue,trim=guard?0x668299:clerk?white:0xeff6ff
   const ball=(X,Z,Y,w,d,h,c)=>item(extra?round:oval,X,Z,y+Y-h/2,w,d,h,c)
   const put=(geom,X,Z,Y,c,a=0,mat=plain,w=1,d=1,h=1)=>item(geom,X,Z,y+Y-h/2,w,d,h,c,a,mat)
   const hips=girl?.858:.911,neck=hips+.536
   if(!rig&&role!=='self')dark(0,0,1.05,.92,y+.009)
   for(let s of [-1,1]){
    const jog=extra&&x%2>.2
    const v=jog?s*.135:s*.026
    if(rig)setParent(rig.legs[s===1?1:0])
    at(s*.103,v,-s*.095,()=>{
     put(bottom,0,0,.083,suit,0,plain,1,1,hips/.86)
     if(!guard)box(s*.074,0,y+.165,.009,.025,hips-.185,white)
     ball(0,.038,.067,.152,.258,.138,guard?0x201c24:white)
     box(0,.042,y+.012,.138,.227,.035,guard?0x303037:0xc5d2da)
     if(!guard)box(0,.04,y+.075,.153,.027,.034,suit)
    })
    if(rig)setParent(rig.arms[s===1?1:0])
    const holding=['books','captain','sports','jazz'].includes(role),bx=.239*s,hand=holding||(role==='racket'&&s===1)
    const hx=(hand?(holding?.114:.237):.258)*s,hz=hand?.176:.015-v
    const hy=hips+(hand?.27:-.026),az=.201*s
    rod(az,0,y+hips+.436,bx,-.021,y+hips+.185,.138,suit)
    ball(az,0,hips+.436,.144,.17,.134,suit)
    ball(bx,-.021,hips+.185,.144,.14,.14,suit)
    rod(bx,-.021,y+hips+.185,hx,hz,y+hy,.118,suit)
    if(!extra)for(let m of [-1,1])rod(az+s*.067,m*.025,y+hips+.443,bx+s*.066,m*.025-.021,y+hips+.18,.011,white)
    ball(hx,hz,hy,.083,.101,.136,skin)
    ball(hx,hz-.013,hy+.049,.103,.107,.059,suit)
   }
   if(rig)setParent(rig.body)
   put(coat,0,0,hips,trim)
   box(0,.125,y+hips+.016,.011,.012,.472,suit)
   cyl(0,0,y+neck-.01,.127,.137,skin);cyl(0,0,y+neck-.05,.202,.088,suit)
   for(let s of [-1,1])rod(.082*s,.068,y+neck-.024,.008*s,.127,y+neck-.096,.021,suit)
   ball(-.104,.104,hips+.387,.069,.018,.069,suit)
   ball(-.104,.113,hips+.387,.048,.01,.044,white)
   if(role==='books'){
    for(let k of [0,1,2]){
     box(.013,.155+k*.026,y+hips+.132,.208,.028,.293,[0xeeb96e,0xfff3ca,0x3a7a89][k],-.12)
    }
    box(.014,.229,y+hips+.336,.117,.006,.037,0xecdeba,-.12)
   }else if(role==='captain'){
    box(0,.175,y+1.03,.235,.045,.323,0x645132)
    box(0,.201,y+1.04,.212,.009,.293,white)
    g.sign(0,.209,y+1.285,.2,.055,'点名册','#244367')
    for(let i=0;i<8;i++)box(0,.208,y+1.07+.024*i,.17,.003,.003,0x526577)
    cyl(-.213,0,y+1.207,.157,.091,red)
    g.sign(-.213,.087,y+1.253,.113,.05,'班长','#ffecab')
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
    rod(.21,.22,y+hips+.16,.347,-.007,y+neck+.14,.023,navy)
    rod(.347,-.007,y+neck+.14,.405,-.11,y+neck+.37,.012,white)
    put(hoop,.408,-.11,neck+.367,red,.53,plain,1,1,1.22)
    for(let i=-4;i<5;i++){
     const l=.125*Math.sqrt(1-i*i/25)
     rod(.408-l,-.111-.55*l,y+neck+.37+i*.027,.408+l,-.111+.55*l,y+neck+.37+i*.027,.004,white)
     rod(.408+i*.023,-.11+i*.012,y+neck+.37-l*1.2,.408+i*.023,-.11+i*.012,y+neck+.37+l*1.2,.004,white)
    }
   }else if(extra&&rand()<.52)box(0,-.14,y+hips+.03,.306,.169,.396,pick([red,navy,0xe5b466]))
   if(rig){
    if(role==='pilot'){
     for(let u of [-1,1]){
      rod(.13*u,.083,1.24,.157*u,.063,1.398,.034,0x845d43)
      rod(.157*u,.063,1.398,.126*u,-.184,1.296,.041,0x825b42)
     }
     box(0,-.162,.888,.363,.177,.394,0x906849)
     box(0,-.219,.932,.342,.082,.24,0xcda66e)
     box(0,-.252,1.113,.381,.055,.171,0xd8b27f)
     for(let u of [-1,1]){
      box(.118*u,-.283,1.018,.037,.014,.197,0x815237)
      box(.118*u,-.295,1.056,.052,.013,.045,0xf6c275)
     }
     box(-.122,-.188,1.255,.139,.022,.125,0xfff8e2)
     for(let k=0;k<6;k++)box(-.122,-.202,1.284+k*.015,.133,.004,.003,0x749eb3)
    }else{
     for(let u of [-1,1])rod(.12*u,.076,1.395,.066*u,.16,1.084,.018,navy)
     box(0,.16,1.027,.194,.09,.122,0x272834)
     ball(.03,.213,1.09,.102,.072,.102,0x70838d)
     box(0,.145,1.345,.226,.067,.075,0xe3482d)
    }
    setParent(rig.head)
   }
   const h=neck+.067
   put(head,0,0,h,white,0,face[guard?2:girl?0:1])
   put(cap,0,0,h,hair)
   for(let s of [-1,1])ball(s*.145,.01,h+.128,.051,.048,.086,skin)
   if(role==='captain'||role==='camera'){
    for(let side of [-1,1])put(hoop,.067*side,.158,h+.144,navy,0,plain,.469,.38,.383)
    box(0,.161,y+h+.147,.026,.009,.008,navy)
   }
   if(role==='sports'){
    cyl(0,.001,y+h+.224,.359,.041,white)
    cyl(0,.001,y+h+.236,.361,.012,blue)
   }
   for(let i=-3;i<=3;i++){
    if(role==='sports'&&Math.abs(i)<3)continue
    const a=i*.39
    put(lock,.158*Math.sin(a),.158*Math.cos(a),h+(i===0?.145:Math.abs(i)<3?.192:.107),hair,-a,plain,1.15,1,Math.abs(i)===3?1.2:.85)
   }
   if(girl&&!clerk){
    if(!extra||x%2>0){
     put(tail,.051,-.139,h-.254,hair)
     if(role==='books'){
      const sweep=form([[0,.003,.002,0,0,-.32],[.068,.061,.032,0,0,-.245],[.235,.062,.068,-.009,0,-.207],[.402,.089,.057,-.014,0,-.179],[.51,.057,.066,-.01,0,-.13],[.58,.012,.03,-.007,0,-.045]],11)
      put(sweep,0,-.176,h-.162,hair)
      ball(-.092,-.135,h+.361,.114,.077,.083,red)
      ball(-.037,-.126,h+.384,.068,.047,.071,red)
      for(let s of [-1,1])put(lock,.157*s,.067,h-.015,hair,-1.25*s,plain,.67,.8,1.44)
     }
     for(let s of [-1,1])ball(.057*s,-.174,h+.267,.109,.082,.084,red)
     for(let i=0;i<2;i++)rod(-.113,.13,y+h+.2+i*.026,-.152,.075,y+h+.187+i*.026,.014,red)
    }else ball(0,-.07,h+.085,.328,.232,.338,hair)
   }
   if(guard||clerk){
    cyl(0,0,y+h+.262,.361,.095,guard?navy:white)
    ball(0,.126,h+.266,.304,.244,.03,guard?0x161923:white)
    ball(0,0,h+.355,.399,.391,.065,guard?navy:white)
    ball(0,.181,h+.313,.047,.012,.053,0xffcb52)
    if(guard)for(let s of [-1,1])box(s*.164,0,y+neck-.042,.113,.104,.014,navy)
   }
  })
 }
 if(g.story){
  function student(role){
   const root=new T.Group()
   const part=(x,y)=>{
    const joint=new T.Group(),child=new T.Group()
    joint.position.set(x,y,0);child.position.set(-x,-y,0)
    root.add(joint);joint.add(child)
    return child
   }
   const rig={root,body:part(0,1),head:part(0,1.51),legs:[part(-.103,.893),part(.103,.893)],arms:[part(-.2,1.34),part(.2,1.34)]}
   setParent(rig.body);actor(0,0,0,false,role,0,rig)
   g.world.add(root);return rig
  }
  g.cast={pilot:student('pilot'),friend:student('camera')}
  setParent(students)
  actor(-68.07,-25.21,q,false,'guard',.233)
  actor(-59,-40.83,q,true,'books')
  actor(-61,-31.03,-q,false,'extra')
  actor(-11,-23,pi,true,'extra')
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
