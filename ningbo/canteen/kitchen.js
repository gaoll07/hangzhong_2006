export const foods=[
 {name:'米饭',time:0,color:'#569eca'},
 {name:'番茄蛋',time:2.5,color:'#f45e39'},
 {name:'辣子鸡',time:3.4,color:'#ce4933'},
 {name:'土豆丝',time:2,color:'#e79a29'}
]
export const shifts=[
 {name:'高三先下课',count:2,seconds:75,goal:6,menu:[3,5,3,5,5,3],patience:21,grace:12,swarm:15},
 {name:'体育课下课',count:3,seconds:85,goal:9,menu:[5,9,3,9,7,5,11,3,13],patience:19,grace:9,swarm:13},
 {name:'全校抢饭',count:3,seconds:100,goal:12,menu:[7,9,5,13,3,11,9,5,13,7],patience:17,grace:7.5,swarm:11},
 {name:'饭点无穷尽',count:3,seconds:Infinity,goal:Infinity,menu:[3,5,9,3,5,7,11,9,13],patience:19,grace:9,swarm:14}
]
const pick=(a,n)=>a[n%a.length]
export const students=['丁彦超','李兴龙','吴杰','小满','小林','小雨','小周','阿勇','小马','小高','小叶','小陈']
const cheers=['阿姨，您是我唯一的姐！','这勺下去，数学能多考十分！','肉！我看见肉了！','这哪是打饭，这是救命！','我宣布，今天不用吃泡面了！','这分量，体育老师都说好！','来得早不如碗大！','冲进食堂前三名，终于有奖了！']
const classmates=['班长点名，全班的胃都到了！','百米跑没赢，抢饭不能输！','再等我就吹萨克斯催菜了！']
export const stampede=['我就打个汤！','我帮全班带！','我碗在前面！','老师让我先吃！','让我闻一口！']
const quips=['你端的啥子？人家点的是这个吗！','看单子！食堂不兴开盲盒！','看清楚，打饭也要审题！','同学，你这叫答非所问！']
const nag=['快点嘛！我饿得能啃黑板！','我的胃刚刚响了下课铃！','阿姨，勺子莫抖，我在抖！','我能先闻一口吗？','排到我时怕是要高考了！','再等下去我就吃饭卡了！']
export const full=mask=>[0,1,2,3].filter(i=>mask&(1<<i))
export const clamp=(n,min,max)=>Math.min(max,Math.max(min,n))
export const stationX=(i,n)=>n===3?(i+.5)/3:(i+.5)/4
export const windowX=(i,n,tall)=>(i+.5)*(tall?1:.765)/n
export const starsFor=(level,s)=>level===3?+(s.served>=6)+ +(s.served>=14)+ +(s.served>=24):
 +(s.served>=shifts[level].goal)+ +(s.served>=shifts[level].goal+2)+ +(s.served>=shifts[level].goal+4&&s.missed<=1)
export function kitchen(level,{team=false,training=level===0,emit=()=>{},seed=1}={}){
 const rules=shifts[level],size=level===0?3:4
 const players=Array.from({length:team?2:1},(_,i)=>({x:team?.38+.25*i:.45,y:.58,bag:[],queue:[],face:1,walk:0,bob:0,act:0,wait:false,near:null}))
 const pans=foods.slice(0,size).map((f,i)=>({id:i,mode:i?'empty':'rice',elapsed:0}))
 const g={level,rules,size,players,pans,training:training&&!level,team,active:0,tall:false,orders:[],seq:0,
  time:0,left:rules.seconds,anim:0,served:0,score:0,chain:0,best:0,missed:0,burnt:0,wrong:0,saves:0,ended:false,
  rush:null,swarmIn:rules.swarm,calm:0,wave:0,shout:0,flash:0,nextCall:6,call:null,voice:'打饭要快，勺子要稳！',mood:'stern',voiceTime:3}
 const say=(text,mood='stern',hold=2.8)=>{
  g.voice=text;g.mood=mood;g.voiceTime=hold
 }
 function guest(i){
  const id=g.seq++,first=id<rules.count
  const recipe=pick(rules.menu,id<2?id:id+(seed%rules.menu.length))
  const patience=(rules.patience-Math.min(level===3?7:2,g.time/24))*(team?.89:1)+(recipe>5?3:0)+(first?i*2:0)
  return {id,i,who:first?id:(id*5+seed)%students.length,recipe,patience,remaining:patience,age:first?1:0,leave:0,react:'',bump:0}
 }
 for(let i=0;i<rules.count;i++)g.orders.push(guest(i))
 const counter=i=>windowX(i,rules.count,g.tall)
 const locate=k=>k<size?{x:stationX(k,size),y:1}:{x:counter(k-4),y:0}
 function resetChain(){g.chain=0;g.score=Math.max(0,g.score-20)}
 function discard(id=0){
  if(g.ended)return
  const p=players[id]
  p.queue=[];p.wait=false
  if(p.bag.length){
   const f=p.bag.pop()
   if(f)pans[f].mode==='empty'&&Object.assign(pans[f],{mode:'ready',elapsed:0})
   say('放回去！一粒米都不许浪费。')
   emit('return',id)
  }
 }
 function enqueue(k,id=0){
  if(g.ended||!players[id]||!Number.isInteger(k)||k<0||k>=rules.count+4||k>=size&&k<4)return
  const p=players[id]
  if(p.queue.length>=5){say('你才两只手，先忙完这几步！');return}
  if(p.queue.at(-1)===k&&(k===0||k>=4||p.queue.at(-2)===k))return
  p.queue.push(k);emit('tap',k)
 }
 function cook(p,i,id){
  const pan=pans[i],food=foods[i]
  if(pan.mode==='burnt'){
   pan.mode='empty';pan.elapsed=0;emit('clean',i);say('刷干净了！再点一下，重炒！');return
  }
  if(pan.mode==='empty'){
   pan.mode='cooking';pan.elapsed=0;emit('sizzle',i)
   return
  }
  if(pan.mode==='cooking')return 'wait'
  if(p.bag.includes(i)){
   say(i?'一份就够！你在食堂搞批发啊？':'饭都堆成凤凰山了，莫加了！')
   return
  }
  if(p.bag.length>=3){say('盘子满了，先送餐！');return}
  p.bag.push(i)
  if(i)Object.assign(pan,{mode:'empty',elapsed:0})
  emit('scoop',i,id)
 }
 function send(p,i,id){
  const o=g.orders[i]
  if(o.leave>0)return
  const meal=p.bag.reduce((m,k)=>m|(1<<k),0)
  if(meal!==o.recipe){
   o.bump=.4
   const extra=meal&~o.recipe
   if(!g.training&&extra){resetChain();g.wrong++}
   say(extra?pick(quips,g.wrong):'还差'+full(o.recipe&~meal).map(k=>foods[k].name).join('、')+'！','angry')
   emit('wrong',i)
   return
  }
  p.bag.length=0;g.served++;g.chain++;g.best=Math.max(g.chain,g.best)
  const value=100+Math.ceil(40*o.remaining/o.patience)+Math.min(g.chain-1,8)*15
  g.score+=value
  o.leave=1.2;o.react='happy'
  emit('serve',i,value,id)
  g.call={i,text:pick(cheers,o.id),left:1.5}
  if(g.training){
   g.training=false;g.nextCall=4
   say('可以嘛！正式开饭，窗口都归你了！','happy',3.3)
  }else if(g.chain%3===0){
   g.calm=Math.max(g.calm,2.5)
   say(g.chain+' 连单！大妈镇场，耐心暂停！','happy')
  }else say(pick(['漂亮！下一个！','把勺子传给你，我放心！','哟，今天手没抖嘛！','饭可以多，队不能乱！'],g.served),'happy',1.6)
 }
 function whistle(){
  if(g.ended)return
  if(g.training){say('先把一号窗的饭打好！');return}
  if(!g.rush){
   if(g.calm>0)return
   say('排得好好的，敲啥子盆！');emit('tap',-1);return
  }
  g.saves++;g.flash=.26;g.score+=80
  emit('clang',g.rush.i)
  if(--g.rush.count>0)return
  g.rush=null;g.shout=1.25
  g.calm=Math.max(3,g.calm)
  for(const o of g.orders){o.remaining=Math.min(o.patience,o.remaining+2);o.bump=.48}
  say(pick(['跑得快？二百米去操场报到！','挤啥子！食堂又不得跑！','再挤，喊你班主任来端盘子！','插队的！去后头排到遵义会议会址！'],g.saves),'angry',3)
 }
 function handle(p,i,input,dt){
  const dx=input?.x||0,dy=input?.y||0
  const speed=g.tall?1.58:1.15
  const walk=(mx,my)=>{
   if(Math.abs(mx)>.001)p.face=Math.sign(mx)
   p.x=clamp(p.x+mx,.045,.955);p.y=clamp(p.y+my,0,1)
   p.walk+=Math.hypot(mx,my*.36)*20;p.bob=.095
  }
  p.wait=false;p.act=Math.max(0,p.act-dt);p.bob=Math.max(0,p.bob-dt)
  if(dx||dy){
   p.queue.length=0
   const m=Math.hypot(dx,dy)
   walk(dx*dt*speed/m,dy*dt*3.1/m)
  }
  const near=()=>p.y<.35&&p.x<(g.tall?1:.79)?4+Math.min(g.orders.length-1,Math.floor(p.x/(g.tall?1:.765)*g.orders.length)):p.y>.66?Math.min(size-1,Math.floor(p.x*size)):null
  p.near=near()
  if(input?.use&&p.near!==null)p.queue=[p.near]
  if(!p.queue.length||p.act>0)return
  const k=p.queue[0],dest=locate(k)
  const vx=dest.x-p.x,vy=dest.y-p.y
  const t=Math.hypot(vx/speed,vy/3.1)
  if(t>dt){walk(vx*dt/t,vy*dt/t);return}
  p.x=dest.x;p.y=dest.y
  if(k<4){
   if(cook(p,k,i)==='wait'){p.wait=true;return}
  }else send(p,k-4,i)
  p.queue.shift();p.act=.095
 }
 function end(){
  g.ended=true
  for(const p of players)p.queue=[]
  emit('finish',starsFor(level,g))
 }
 function tick(dt,inputs=[]){
  if(g.ended)return
  g.anim+=dt
  for(const k of ['voiceTime','flash','calm','shout'])g[k]=Math.max(0,g[k]-dt)
  if(g.call&&(g.call.left-=dt)<=0)g.call=null
  if(!g.training){
   g.time+=dt;g.left=Math.max(0,rules.seconds-g.time)
   if(g.left<=0){end();return}
   g.swarmIn-=dt
   if(!g.rush&&g.swarmIn<=0){
    const i=(g.wave+seed)%rules.count
    const ttl=level===0?6:4.8
    const count=Math.min(++g.wave,level+1,3)
    g.rush={i,ttl,left:ttl,count,excuse:(g.wave-1)%stampede.length}
    g.swarmIn=rules.swarm;g.call=null
    emit('crowd',i)
   }
   if(g.rush){
    g.rush.left-=dt
    if(g.rush.left<=0){
     const target=g.rush.i
     g.rush=null;g.flash=.25
     for(const o of g.orders)if(!o.leave)o.remaining=Math.max(.2,o.remaining-4)
     resetChain();say('谁让他插队的？耐心减四秒！','angry')
     emit('wrong',target)
    }
   }
   if(g.time>g.nextCall&&!g.call&&!g.rush){
    g.nextCall=g.time+5
    const hungriest=g.orders.filter(o=>!o.leave).sort((a,b)=>a.remaining-b.remaining)[0]
    if(hungriest)g.call={i:hungriest.i,text:classmates[hungriest.who]||pick(nag,hungriest.id+Math.floor(g.time/4)),left:2.4}
   }
  }
  for(const pan of pans){
   if(pan.mode==='cooking'){
    pan.elapsed+=dt
    if(pan.elapsed>=foods[pan.id].time){pan.elapsed=0;pan.mode='ready';emit('ding',pan.id)}
   }else if(pan.mode==='ready'&&!g.training){
    pan.elapsed+=dt
    if(pan.elapsed>=rules.grace){
     pan.mode='burnt';g.burnt++;resetChain();g.flash=.19
     say('炒菜还是烧煤？点黑锅刷锅！','angry',3.5);emit('burn',pan.id)
    }
   }
  }
  for(const o of g.orders){
   o.age+=dt;o.bump=Math.max(0,o.bump-dt)
   if(o.leave>0){
    o.leave-=dt
    if(o.leave<=0)g.orders[o.i]=guest(o.i)
   }else if(!g.training&&!g.calm){
    o.remaining-=dt
    if(o.remaining<=0){
     o.remaining=0;o.leave=1.4;o.react='sad';g.missed++;resetChain()
     g.call={i:o.i,text:'算了！我去小卖部啃干脆面！',left:1.4}
     say('饿跑一个！要我给你开家长会？','angry');emit('miss',o.i)
     if(level===3&&g.missed>=5){end();return}
    }
   }
  }
  players.forEach((p,i)=>handle(p,i,inputs[i],dt))
 }
 return Object.assign(g,{tick,discard,enqueue,whistle,counter,locate})
}
export function guide(g){
 const p=g.players[g.active]
 if(g.training){
  if(p.bag.some(k=>k>1))return [-2,'点「撤回」放回多打的菜']
  if(g.pans[1].mode==='empty'&&!p.bag.includes(1))return [1,'先点番茄锅，开火炒蛋！']
  if(!p.bag.includes(0))return [0,'炒菜不用守着，点米饭盛一勺']
  if(!p.bag.includes(1))return [1,'再点番茄锅，把菜装进盘子']
  return [4,'点上方 1 号窗口，送出第一份！']
 }
 if(g.rush)return [-1,g.rush.count>1?'有人插队！再敲 '+g.rush.count+' 下！':'有人插队！快点大妈敲盆！']
 if(g.pans.some(a=>a.mode==='burnt'))return [null,'点黑锅清理，再点一次重炒']
 if(p.wait)return [null,g.team?'等出锅，点餐盘切换厨师':'等出锅中 · 可以提前点下一步']
 if(g.calm)return [null,'大妈镇场！学生耐心暂停 '+Math.ceil(g.calm)+' 秒']
 if(g.chain>1)return [null,g.chain+' 连单！下一份趁热送']
 return [null,'点锅开炒，再点装盘，点窗口出餐']
}
