import * as T from 'three'
import {looks} from './portrait.js'
import {styleHead,girls} from './styles.js'
import {blend,tailor} from './tailor.js'

const {PI,sin,cos}=Math
const navy=0x1c2844,white=0xfffdf4,ice=0xc7dbf4,red=0xdf3c46,gold=0xffc569,leather=0x593649
const sides=[-1,1]

function pack(b){
 const {rings,oval,seam,sweep}=b
 for(const s of sides){
  const band=[[s*.139,1.013,.06,.018],[s*.153,1.182,.117,.023],[s*.141,1.376,.091,.024],
   [s*.131,1.434,.007,.024],[s*.13,1.37,-.14,.023],[s*.12,1.278,-.175,.021]]
  sweep(band,leather,[1,0,0],.44,9,16)
  seam([[s*.15,1.21,.14],[s*.142,1.33,.125],[s*.131,1.419,.073]],.0034,0xd8925f)
  oval(s*.152,1.22,.137,.019,.014,.007,gold)
 }
 // Gently rounded oilcloth bag with a contrasting yoke and two leather tabs.
 rings([[.884,.12,.055,-.186],[.899,.173,.086,-.185],[.943,.191,.108,-.184],
 [1.214,.177,.095,-.184],[1.298,.147,.072,-.182],[1.32,.092,.06,-.175],[1.324,.002,.001,-.17]],0x985136,20)
 rings([[.919,.157,.081,-.209],[.943,.177,.104,-.208],[1.058,.17,.101,-.204],
 [1.084,.132,.092,-.2],[1.088,.003,.001,-.186]],0xd89357,20)
 rings([[1.079,.074,.059,-.228],[1.102,.157,.096,-.221],[1.212,.189,.106,-.202],
 [1.285,.168,.088,-.188],[1.326,.143,.071,-.171],[1.341,.06,.043,-.157],[1.34,.001,.001,-.15]],0xb76a3b,20)
 seam([[-.166,1.17,-.26],[-.146,1.133,-.282],[-.085,1.112,-.309],[0,1.105,-.319],
   [.085,1.112,-.309],[.146,1.133,-.282],[.166,1.17,-.26]],.0035,0xffcf81)
 for(const s of sides){
  sweep([[s*.116,1.31,-.232,.016],[s*.111,1.228,-.289,.017],[s*.106,1.124,-.3,.017],
   [s*.105,1.038,-.294,.016],[s*.104,1.002,-.294,.003]],leather,[0,0,-1],.33)
  const x=.107*s
  seam([[x-.019,1.09,-.304],[x+.019,1.09,-.304],[x+.019,1.055,-.304],[x-.019,1.055,-.304],[x-.019,1.09,-.304]],.0046,gold)
  oval(x,1.04,-.3,.006,.006,.004,gold)
 }
 // A corner of squared notebook paper protrudes from the top flap.
 sweep([[.096,1.289,-.208,.044],[.105,1.372,-.201,.044],[.105,1.377,-.2,.044]],white,[0,0,-1],.073)
 for(let j=0;j<4;j++)seam([[.067,1.332+j*.011,-.207],[.145,1.332+j*.011,-.206]],.0014,0x729fcb)
 seam([[.123,1.326,-.208],[.128,1.375,-.207]],.0015,red)
 // A blue enamel badge and a folded plane picked out in brass.
 oval(0,1.202,-.313,.049,.046,.009,gold,16)
 oval(0,1.202,-.318,.043,.04,.007,0x29447d,16)
 seam([[-.031,1.226,-.326],[.028,1.207,-.326],[.004,1.197,-.326],[-.007,1.178,-.326],[-.031,1.226,-.326],[.004,1.197,-.326]],.0037,white)
 seam([[.174,1.194,-.22],[.204,1.091,-.22],[.216,1.02,-.217]],.003,gold)
 oval(.216,1.011,-.217,.014,.015,.014,red)
 sweep([[.216,1,-.217,.007],[.222,.957,-.221,.012],[.238,.917,-.226,.004]],red)
}
function uniform(b,name,role){
 const {seam,sweep,rings,oval}=b
 const [, ,blue]=looks[name],guard=name==='guard',shop=name==='clerk'
 const trim=guard?navy:shop?0x338579:white,deep=blend(blue,navy,.5)
 const girl=girls.includes(name),w=girl?.95:1
 const skin=guard||name==='sports'?0xefaf8a:0xffd3be
 rings([[.899,.12,.079],[.916,.171,.117],[.955,.176,.118],[.965,.19,.125],[1.008,.175,.121],
  [1.017,.185,.124],[1.084,.164*w,.103],[1.146,.158*w,.108],[1.24,.18*w,.115],
  [1.339,.195*w,.112],[1.39,.181*w,.091],[1.421,.103,.079],[1.435,.041,.046]],
  (u,j)=>j<=2?deep:j===3?blue:trim,24)
 // Raglan stripes follow the shoulder line over the back.
 for(const s of sides){
  sweep([[s*.073,1.418,.044,.024],[s*.124,1.398,.052,.028],[s*.183*w,1.37,.02,.05],
   [s*.196*w,1.304,.008,.054]],blue,[0,1,0],1.1,10,10)
  seam([[s*.062,1.403,.069],[s*.114,1.379,.084],[s*.152*w,1.35,.072],[s*.178*w,1.3,.046]],.013,blue)
  seam([[s*.086,1.381,-.087],[s*.14,1.33,-.088],[s*.173*w,1.29,-.058]],.012,blue)
  seam([[s*.104,1.007,.1],[s*.13,1.098,.069],[s*.148,1.123,.045]],.005,blue)
  if(!guard&&!shop){
   seam([[s*.112,1.388,.079],[s*.131,1.337,.093],[s*.172,1.302,.061]],.0043,ice)
   seam([[s*.133,1.048,.078],[s*.113,1.071,.085],[s*.152,1.086,.053]],.0035,ice)
  }
  seam([[s*.115,1.005,-.096],[s*.14,1.074,-.066],[s*.158,1.108,-.035]],.0062,ice)
 }
 rings([[1.373,.064,.061],[1.435,.058,.054],[1.515,.051,.052],[1.566,.074,.062]],skin,16)
 rings([[1.378,.087,.087,0,0,-.036],[1.426,.1,.088,0,0,-.029],[1.459,.092,.095,0,0,-.031],
  [1.468,.087,.088,0,0,-.029],[1.469,.065,.061,0,0,-.03]],(u,j)=>j===2?ice:blue,24)
 seam([[0,.916,.117],[0,1.02,.127],[0,1.085,.105],[0,1.145,.111],[0,1.24,.117],[0,1.34,.114],[0,1.395,.086]],.004,deep)
 oval(0,1.341,.123,.007,.018,.005,gold)
 oval(.081,1.297,.108,.031,.031,.009,deep)
 oval(.081,1.297,.112,.027,.026,.008,white)
 seam([[.062,1.292,.121],[.082,1.313,.121],[.096,1.287,.121],[.067,1.297,.121]],.0034,red)
 if(role==='pilot')pack(b)
 if(name==='camera'){
  for(const s of sides)seam([[.08*s,1.427,.067],[.102*s,1.325,.107],[.079*s,1.153,.175]],.007,navy)
  rings([[1.046,.045,.02,.162],[1.052,.103,.043,.16],[1.163,.103,.042,.16],[1.184,.076,.037,.16],[1.19,.001,.001,.16]],navy)
  oval(0,1.106,.211,.047,.047,.024,0x8892a2)
  oval(0,1.106,.23,.04,.04,.022,0x192539)
  oval(.007,1.115,.248,.017,.017,.005,0x52b2d5)
  oval(.064,1.139,.196,.018,.01,.008,white)
  for(const s of sides)sweep([[.003*s,1.381,.107,.012],[.059*s,1.388,.11,.026],[.095*s,1.383,.093,.022]],red)
 }
 if(shop){
  rings([[.913,.19,.136],[1.079,.181,.122],[1.234,.18,.125]],0xf0d8a6)
  for(const s of sides)seam([[.09*s,1.223,.11],[.119*s,1.396,.077],[.131*s,1.416,.023]],.016,0xf0d8a6)
 }
}
function limb(b,name,s,part){
 const {rings,oval,seam,sweep}=b
 const blue=looks[name][2],staff=['guard','clerk'].includes(name)
 const skin=name==='sports'||name==='guard'?0xe8ac87:0xffcfb4
 const tracks=blend(blue,navy,.42),x=s*.094
 if(part==='upper'){
  rings([[1.055,.022,.021,-.024,s*.24],[1.067,.061,.063,-.024,s*.24],
   [1.106,.065,.069,-.023,s*.237],[1.123,.071,.076,-.018,s*.235],
   [1.17,.067,.069,-.011,s*.23],[1.28,.075,.077,0,s*.216],
   [1.35,.078,.081,0,s*.201],[1.389,.055,.068,0,s*.195],[1.407,.019,.028,0,s*.17]],blue)
  for(const z of [-.023,.021])seam([[.24*s,1.396,z],[s*.278,1.354,z],[s*.29,1.27,z],[s*.297,1.166,z-.013],[s*.3,1.098,z-.022]],.007,white)
 }else if(part==='lower'){
  rings([[.884,.034,.034,.043,s*.251],[.896,.042,.039,.041,s*.251],[.936,.045,.042,.031,s*.251],
   [.95,.062,.059,.023,s*.248],[.978,.058,.056,.015,s*.247],[.99,.066,.064,.008,s*.245],
   [1.044,.064,.066,-.014,s*.242],[1.09,.066,.069,-.022,s*.24],[1.128,.039,.044,-.023,s*.236]],(u,j)=>j<3?tracks:blue)
  for(const z of [-.023,.02])seam([[s*.3,1.102,z-.022],[s*.303,1.04,z-.014],[s*.305,1,z+.007],[s*.3,.951,z+.022]],.0057,white)
  const a=s*.256
  oval(a,.867,.05,.029,.052,.039,skin)
  for(let i=0;i<4;i++)oval(a-s*.004,.826+Math.abs(i-1)*.004,.026+i*.015,.014,.033,.011,skin,7)
  oval(a-.016*s,.862,.084,.013,.031,.014,skin)
 }else if(part==='thigh'){
  rings([[.45,.042,.044,.009,x],[.48,.071,.073,.008,x],[.51,.08,.083,.011,x],
   [.537,.074,.076,.005,x],[.575,.079,.081,.001,x],[.73,.088,.092,0,x],
   [.898,.098,.101,.001,.89*x],[.962,.085,.095,0,.87*x],[.974,.051,.067,0,.8*x]],tracks)
  seam([[s*.169,.498,0],[s*.17,.57,0],[s*.181,.81,0],[s*.168,.933,0]],.009,ice)
 }else if(part==='shin'){
  rings([[.098,.044,.051,-.012,x],[.123,.063,.066,-.015,x],[.169,.059,.061,-.016,x],
   [.191,.076,.078,-.013,x],[.22,.062,.064,-.01,x],[.363,.068,.074,-.005,x],
   [.429,.065,.072,.008,x],[.464,.08,.081,.014,x],[.506,.065,.076,.014,x],[.537,.038,.043,.016,x]],tracks)
  seam([[s*.155,.164,-.01],[s*.166,.192,-.012],[s*.156,.216,-.012],[s*.161,.38,.001],[s*.171,.46,.013],[s*.168,.51,.015]],.007,ice)
 }else{
  const shoe=staff?navy:white
  rings([[.009,.067,.124,.042,x],[.017,.076,.136,.042,x],[.044,.078,.139,.042,x],
   [.065,.076,.137,.042,x],[.091,.071,.126,.038,x],[.116,.066,.089,.013,x],
   [.146,.058,.065,-.012,x],[.15,.052,.052,-.012,x]],(u,j)=>j===0?navy:j===2?ice:j===4&&Math.abs(u-.5)>.34?blue:shoe)
  for(const d of [-1,1])seam([[x+d*.058,.11,0],[x+d*.075,.066,.046],[x+d*.068,.082,.095]],.008,blue)
  for(let i=0;i<3;i++)seam([[x-.031,.12-.009*i,.07+.019*i],[x,.13-.01*i,.075+.019*i],[x+.031,.12-.009*i,.07+.019*i]],.004,staff?navy:ice)
 }
}

export function wardrobe(role,mats){
 const aliases={track:'racket',violet:'jazz',copper:'sports',pony:'books',indigo:'pilot'}
 const name=aliases[role]||role
 const root=new T.Group(),pieces=[]
 const live=role==='pilot'||role==='camera'
 // Pivots are nested. An elbow follows the upper arm, the ankle follows the knee.
 function joint(parent,at,build){
  const pivot=new T.Group(),child=new T.Group(),b=tailor()
  pivot.position.set(...at);child.position.copy(pivot.position).negate()
  parent.add(pivot);pivot.add(child)
  build(b)
  const geo=b.finish(),mesh=new T.Mesh(geo,mats.color)
  child.add(mesh);pieces.push(mesh)
  if(live)child.add(new T.Mesh(geo,mats.ink))
  return child
 }
 const body=joint(root,[0,.945,0],b=>uniform(b,name,role))
 const head=joint(body,[0,1.485,0],b=>styleHead(b,name))
 // The head is modelled relative to the point of the chin.
 for(const mesh of head.children)mesh.position.y=1.49
 const expression=live?mats.expression():null
 if(expression)head.children[0].material=expression
 const arms=[],legs=[],hands=[],knees=[],shoes=[]
 for(const s of sides){
  const add=(par,x,y,z,k)=>joint(par,[s*x,y,z],b=>limb(b,name,s,k))
  const arm=add(body,.197,1.35,0,'upper')
  const hand=add(arm,.24,1.09,-.021,'lower')
  const leg=add(root,.094,.91,0,'thigh')
  const knee=add(leg,.094,.5,.012,'shin')
  const shoe=add(knee,.094,.109,-.01,'shoe')
  arms.push(arm);legs.push(leg);hands.push(hand);knees.push(knee);shoes.push(shoe)
  if(!live){
   const holding=['books','captain','sports','jazz'].includes(role)
   arm.parent.rotation.z=s*.048
   arm.parent.rotation.x=holding?-.25:.07*s
   if(holding)hand.parent.rotation.set(-1.61,-s*.62,0,'YXZ')
   else if(role==='racket'&&s===1)hand.parent.rotation.x=-1.26
   else hand.parent.rotation.x=-.16
   leg.parent.rotation.z=s*.04
   shoe.parent.rotation.y=s*.132
  }
 }
 if(!live){
  const n=looks[name][5]
  head.parent.rotation.z=sin(n*5)*.055;head.parent.rotation.y=cos(n*3)*.087
  if(name==='books'||name==='jazz')head.parent.rotation.x=.092
 }
 return {root,head,body,arms,hands,legs,knees,shoes,pieces,blink:expression?.uniforms.blink}
}
