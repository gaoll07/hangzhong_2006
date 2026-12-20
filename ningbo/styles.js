import {looks} from './portrait.js'
import {blend} from './tailor.js'
const {sin,cos,PI}=Math
const gold=0xffcf69,petal=0xfe5f63,ruby=0xb5234c,ink=0x261b3b
export const girls=['books','sky','maple','plum','clerk']

export function styleHead(builder,name){
 const {rings,sweep,oval,seam}=builder
 const [base,gloss,,, ,id]=looks[name]
 const girl=girls.includes(name),guard=name==='guard',hat=guard||name==='clerk'
 const tousled=['pilot','racket','sports','jazz'].includes(name)
 const shadow=blend(base,0x0c0a25,.55),mid=blend(base,gloss,.25)
 const skin=name==='sports'||guard?0xf9c399:0xffe0cf
 // Rounded temples, tapered jaw, small raised bridge. The fringe is separate from the face.
 rings([[0,.009,.011,.09],[.012,.039,.044,.076],[.038,.079,.086,.047],
  [.065,.106,.111,.028],[.103,.125,.126,.014],[.135,.128,.132,.009],
  [.172,.13,.127,.004],[.218,.122,.12,0],[.26,.086,.088,-.01],[.29,.001,.001,0]],0xffffff,32,id)
 for(const s of [-1,1]){
  oval(.125*s,.096,0,.021,.031,.018,skin)
  oval(.133*s,.096,.012,.011,.019,.007,0xe9978a)
 }
 // A close hairline at the temples rises over the forehead. Tufts are swept
 // away from the parting, with narrow ink edges and specular colour bands.
 rings([[.111,.118,.106,-.021,0,.077],[.135,.144,.143,-.017,0,.08],
  [.192,.15,.153,-.012,0,.044],[.245,.135,.14,-.011,0,.015],
  [.284,.098,.11,-.009],[.307,.056,.064,-.012],[.316,.002,.003,-.012]],
  (u,j)=>j<2?shadow:j<4?base:mid,24)
 const lock=(points,normal,tone=base,shine=true)=>{
  const glint=blend(tone,gloss,.66),highlight=blend(tone,gloss,.17)
  sweep(points,(u,t)=>{
   if(t>.91||u>.29&&u<.78)return shadow
   if(shine&&t>=.32&&t<.49&&u<.27)return glint
   return u>.7||t>.66?tone:highlight
  },normal,.34,8,10)
 }
 // Nape, crown and overlapping swept locks, visible from the chase camera.
 const bob=name==='plum',long=name==='sky'||name==='maple'
 const n=18
 for(let i=0;i<n;i++){
  const a=1.10+(PI*2-2.2)*i/(n-1)
  const side=Math.sign(a-PI)
  const e=sin(i*31+id*77),tuft=(i%3===0)
  const length=long?-.235+.055*e:bob?-.019+.037*e:.027+.035*e
  const point=(t,h,r,w)=>[sin(t)*r,h,cos(t)*r-.012,w]
  const endRadius=long?.206+e*.04:bob?.145:tousled?.168+e*.027:.133+e*.018
  lock([point(a-.19,.277,.065,.017),point(a-.13,.231,.124,.048),
   point(a,.151,.146,.05),point(a+.062,.075,.139,.034),
   point(a+.10+side*.09*e,length,endRadius,.0007)],[sin(a),0,cos(a)],tuft?mid:base,false)
  const tilt=tousled?.15:.07
  lock([point(a-.25,.306,.028,.018),point(a-.09,.281,.10,.039),
   point(a+.04,.222,.15,.046),point(a+tilt,.161+.014*e,.159,.031),
   point(a+2*tilt,.096+e*.039,tousled?.197+e*.022:.164,.0005)],
   [sin(a),0,cos(a)],i%3===1?base:mid,i%3!==2)
 }
 if(!hat){
  // Light, outward-pointing tufts break the outline at different elevations.
  for(let i=0;i<(tousled?11:4);i++){
   const a=1.22+i*2.41,h=cos(i*3.78+id)*.023
   const pt=(v,y,r,w)=>[r*sin(v),y,r*cos(v),w]
   lock([pt(a,.257,.05,.024),pt(a+.23,.286,.089,.032),
    pt(a+.34,.276+h,.141,.024),pt(a+.54,.24+h,.186,.0003)],
    [sin(a),.44,cos(a)],i%3?base:mid,false)
  }
  const s=id%2?1:-1
  if(tousled||name==="books")lock([[.006,.275,0,.022],[s*.028,.319,.015,.016],[s*.086,.343,.004,.009],[s*.137,.328,.006,.0006]],[0,0,1],mid)
  if(tousled)lock([[0,.271,.01,.018],[-s*.02,.32,.011,.014],[-s*.056,.339,.034,.0004]],[0,0,1])
 }
 // Asymmetric bangs, layered over the crown. The eyes sit at Y .125.
 const part=[-.035,.041,-.03,.022,-.052,.008,.042,.006,-.014,-.041,.03,-.02][id]
 for(const s of [-1,1]){
  const tip=girl?.019:.073
  lock([[s*.061,.272,.041,.036],[s*.118,.236,.07,.039],
    [s*.135,.161,.061,.037],[s*.131,.106,.061,.022],[s*.118,tip,.081,.001]],[s*.7,0,.7],base)
  for(let j=0;j<3;j++){
   const k=2-j
   const edge=part*(1-k/3)+s*(.025+.051*k)
   const low=k===0?.145+(s===1?.025:0):k===1?.179:.093
   const ty=hat?.196:name==='sports'?.159+.042*(j%2):low+.012*sin(67*(id+j)+s)
   const front=k===2?.106:k===1?.144:.154
   lock([[part*.5,.3,-.014,.018],[part*.88+s*.026*k,.293,.077,.035],
    [part*.84+s*(.013+k*.041),.246,front*.88+.015,.037],
    [edge-s*.008,.213,front,.03],[edge+s*.01,ty+.023,front+.007,.014],
    [edge+s*(k===2?.029:tousled?.024:-.004),ty,front+.009,.0002]],
    [s*k*.32,.22,1],(j+id)%3===1?mid:base)
  }
 }
 if(name!=='sports'&&!hat){
  const flip=part>0?1:-1
  lock([[part,.304,.022,.021],[part*.65,.279,.113,.025],[-.018*flip,.228,.154,.036],
  [-.023*flip,.174,.161,.015],[-.008*flip,.122,.16,.0003]],[0,0,1],mid)
 }
 if(!hat){
  for(const s of [-1,1]){
   const dir=(id%2?1:-1)
   const x=part*.7+s*.043
   lock([[part*.66,.27,.101,.014],[x,.227,.148,.018],
    [x+s*.022,.193,.155,.009],[x+s*.009,.15+dir*s*.018,.159,.0005]],[.14*s,.03,1],mid,false)
   lock([[s*.115,.21,.081,.012],[s*.122,.157,.099,.012],
    [s*.128,.103,.092,.005],[s*.113,girl?.039:.07,.084,.0003]],[.5*s,.1,1],mid,false)
  }
 }
 if(['camera','captain'].includes(name)){
  for(const s of [-1,1]){
   const points=[]
   for(let i=0;i<=24;i++){
    const a=i*PI/12
    points.push([s*(.059+.047*cos(a)),.121+.034*sin(a),.155-.012*cos(a)])
   }
   seam(points,.0029,name==='camera'?0x653645:ink)
   seam([[.106*s,.13,.142],[s*.14,.131,.071],[.138*s,.11,.012]],.0026,ink)
   oval(.109*s,.131,.143,.005,.004,.004,gold)
  }
  seam([[-.012,.128,.167],[0,.13,.17],[.012,.128,.167]],.0023,ink)
 }
 if(name==='sports')rings([[.167,.16,.161,-.009],[.179,.161,.162,-.009],[.184,.161,.163,-.009],[.202,.16,.162,-.009]],(u,j)=>j===1?0x497bb1:0xfff8e7,24)
 if(girl&&!hat){
  const clip=name==='books'?petal:name==='sky'?0x82e4ff:gold
  for(let i=0;i<2;i++)seam([[.095,.187+i*.016,.142],[.128,.16+i*.016,.114],[.15,.151+i*.016,.07]],.0041,clip)
  if(name==='books'){
   // High ponytail, grosgrain ribbon, two fine side strands.
   for(let j=0;j<10;j++){
    const a=PI*2*j/10,s=sin(a),b=cos(a)
    lock([[0,.223,-.14,.022],[.041*s,.271+b*.026,-.216,.04],
      [.069*s,.16,-.25+b*.05,.045],[.06*s,-.019,-.23+b*.049,.043],
      [.093*s,-.195,-.232+b*.033,.024],[.12*s+.061,-.25+b*.055,-.3,.0007]],
      [s,0,b],j%2?base:mid)
   }
   for(const s of [-1,1]){
    sweep([[0,.221,-.156,.021],[s*.078,.263,-.172,.034],[s*.088,.276,-.139,.007]],ruby,[0,.4,-1],.5)
    sweep([[0,.216,-.164,.013],[.092*s,.157,-.199,.019],[.122*s,.016,-.203,.013],[.135*s,-.02,-.221,.002]],petal)
   }
   oval(0,.24,-.165,.037,.049,.04,petal)
  }
 }
 if(hat){
  const hue=guard?0x242941:0xfff4dc
  rings([[.16,.157,.17,0],[.19,.175,.182,-.003],[.239,.186,.19,0],[.29,.157,.165],[.323,.085,.088],[.342,.001,.001]],hue,24)
  oval(0,.177,.13,.163,.017,.112,guard?0x161b2e:hue)
  oval(0,.229,.187,.021,.029,.006,guard?gold:petal)
 }
}
