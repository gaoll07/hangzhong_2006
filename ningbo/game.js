import {volley} from './rally.js'
import {people,subjects,times,days,goods,story,question,allowed,act,final,fresh,timeLabel,sum,outcome} from './life.js'

const classmates=[
 [22,'丁彦超','班长 · 教学楼下'],[23,'李兴龙','体育委员 · 篮球场'],[24,'吴杰','报纸与萨克斯 · 内院']
]
const areas=[
 ...classmates,[25,'高三（2）班','三层 · 班牌'], [26,'入口大堂','穿过大堂再上楼'],
 [13,'门卫值班室','失物招领'],[6,'仪容仪表镜','整理校服'],[14,'北侧楼梯','通往楼顶'],[17,'南侧楼梯','通往楼顶'],
 [3,'高一（2）班','答题 · 值日'],[20,'高二（3）班','二层 · 自习'],[21,'高三（5）班','三层 · 自习'],[18,'教室门口','近看班牌'],[19,'黑板前','近看值日表'],[7,'三层外廊','名言 · 班牌'],[8,'屋顶羽毛球场','接球练习'],[15,'林小满','内院 · 交谈'],
 [16,'陆星野','屋顶 · 交谈'],[12,'主席台','演讲练习'],[9,'学生食堂','打饭'],[10,'航中小卖部','买文具零食'],
 [11,'开水处','装水 · 找失物'],[4,'林荫道','散步'],[1,'宁波路校门','从头漫游'],[0,'校园全景','俯瞰老校区']
]
const names=Object.fromEntries(areas.map(a=>[a[0],a[1]]))
const verbs={22:'找丁彦超',23:'找李兴龙',24:'找吴杰',20:'高二（3）班自习',21:'高三（5）班自习',13:'和门卫说话',6:'照镜子',3:'进班学习',8:'练羽毛球',15:'和小满说话',16:'和星野说话',12:'上台演讲',9:'窗口打饭',10:'逛小卖部',11:'接开水',7:'读走廊名言'}
export function nearby(x,z,y){
 const near=(a,b,r)=>Math.hypot(x-a,z-b)<r
 if(y>6.9&&y<9&&x>-34&&x<-22&&z>-45&&z<-27)return near(-31.59,-39.45,2.92)?16:8
 if(y>3.6&&y<9&&x>-10&&x<.3&&z>-18.5&&z<-8.8)return y>7?21:20
 if(y>2.8&&y<9&&x>-23&&x<10&&z>-21&&z<-18)return 7
 if(y>2)return -1
 if(near(-14,-21.55,2.4))return 22
 if(near(13,40,2.55))return 23
 if(near(-9,-22.7,2.4))return 24
 if(near(-3,-23.6,3.45))return 15
 if((x>-10&&x<.3&&z>-18.6&&z<-8.8)||near(-.9,-19.1,3.19))return 3
 if(x>-59.5&&x<-47.9&&Math.abs(z+36)<4.6)return 6
 if(near(-68,-25,6.9))return 13
 if(x>18.8&&x<49.2&&z>81.4&&z<99)return 9
 if(near(13.5,84.4,7.9))return 10
 if(near(55.5,87.4,6.9))return 11
 if(x>=-4.5&&x<16.5&&z>41&&z<61)return 12
 return -1
}
const key='ningbo176.week.v3'
export function journal({go,clear,release,note,enablePeople,view,props}){
 const $=id=>document.getElementById(id)
 const d=$('book'),here=$('interact'),chip=$('life'),sound=$('result'),page=$('paper')
 let s=null,storeOK=true,area=-1,target=-1,training=null
 try{const data=JSON.parse(localStorage.getItem(key));if(data&&data.day>=0&&data.day<=6&&data.bag?.length===6&&data.marks?.length===3&&data.entries)s=data}catch{storeOK=false}
 const sync=()=>props.sync(s?.lost||0,s?.today?.duty||false)
 sync()
 const put=()=>{sync();try{localStorage.setItem(key,JSON.stringify(s));storeOK=true}catch{storeOK=false}}
 const tag=(t,cls='')=>'<span class="tag '+cls+'">'+t+'</span>'
 const b=(id,name,style='',why='')=>'<button type="button" data-do="'+id+'" class="'+style+'"'+(why?' disabled':'')+'>'+name+(why?'<small>'+why+'</small>':'')+'</button>'
 const row=(...children)=>'<div class="line">'+children.join('')+'</div>'
 const desc=t=>'<p class="desc">'+t+'</p>'
 const head=(t,a='')=>'<div class="sub">'+a+'</div><h2>'+t+'</h2>'
 const img=(i,cls='')=>'<div class="art pic p'+i+' '+cls+'" role="img" aria-label="'+people[i]+'"></div>'
 const primary=(id,t,why)=>b(id,t,'main',why)
 const switcher=(j,t)=>b('go/'+j,t||'去'+names[j],'go')
 const stat=(t,n,co='')=>'<div class="stat '+co+'"><div>'+t+'<b>'+n+'</b></div><meter min="0" max="100" value="'+n+'"></meter></div>'
 const studyStats=()=>'<div class="grades">'+s.marks.map((x,i)=>stat(subjects[i],x)).join('')+'</div>'
 const trigger=(k,t,i=0,v=0,style='')=>b('act/'+k+'/'+i+'/'+v,t,style,allowed(s,k,i))
 const button=(k,t,i=0,p='')=>b(k+'/'+i,t,p,allowed(s,k==='ball'?'play':k==='quiz'?'study':k,i))
 const storage=()=>'<small class="autosave">'+(storeOK?'进度自动保存在当前浏览器':'浏览器未开放存档，本次进度仅保留至关闭页面')+'</small>'
 const notice=()=>s&&s.day!==6?row(b('next',s.turn===4?'放学回家 →':'结束今天','sun'),s.turn===4?b('log','看看今天的收获'):b('bag','使用物品')):''
 function hud(){
  chip.innerHTML=s?'<kbd>G</kbd> '+(final(s)?'成绩单 · '+sum(s)+' 分':timeLabel(s)+'　精力 '+s.energy+'　¥'+s.cash):'<kbd>G</kbd> 学霸养成'
  here.hidden=area===-1
  if(area!==-1)here.innerHTML='<kbd>E</kbd> '+verbs[area]
  document.body.classList.toggle('has-action',area!==-1)
 }
 function locate(x,z,y,walk){
  const j=walk?nearby(x,z,y):-1
  if(j===area)return
  area=j;hud()
 }
 function close(){
  if(d.open)d.close()
  stopBall();clear()
 }
 function jump(j){
  if((j>=22&&j<=24)||j===15||j===16||j===13)enablePeople()
  close();go(j)
  if(!verbs[j])note(j===14||j===17?'向前上楼，在平台折返两次，沿外廊走到球场。':'按 M 查看地点 · 按 G 打开手账')
 }
 const tabs=[['home','手账'],['map','地点'],['friends','同学'],['bag','书包'],['log','日记']]
 function frame(name,content){
  stopBall()
  if(!d.open){
   release();clear();document.body.classList.remove('intro','hide')
   d.showModal()
  }
  $('topline').innerHTML='<strong>航中手账</strong>'+(s?'<span>9 月 '+(4+s.day)+' 日　'+timeLabel(s)+'</span><span class="vital">精力 '+s.energy+'　¥'+s.cash+'</span>':'<span>二〇〇六年 · 九月</span>')
  $('sections').innerHTML=tabs.filter(([k])=>s||['home','map'].includes(k)).map(([k,t])=>b(k,t,k===name?'selected':'')).join('')
  sound.textContent='';sound.hidden=true
  page.innerHTML=content
  page.scrollTop=0;d.scrollTop=0
  d.querySelector('#exitBook').focus({preventScroll:true})
  hud()
 }
 function home(){
  if(!s){
   frame('home','<div class="art summer"><div><small>高一（2）班　·　2006.09</small><h2>开学第一周</h2></div></div>'+
    desc('从宁波路 176 号走进校园。周一到周六每天四个时段，自己安排学习、交朋友和课后活动。周日三科总分达到 270，就能拿到「航中学霸」。')+
    row(primary('start',target!==-1?'开始这一周 · '+names[target]:'开始这一周　→'),b('map','只逛校园'))+
    desc('走近地点按 E 互动，按 M 选地点。两位同学和故事均为虚构。')+storage())
   return
  }
  if(final(s))return end()
  let goal=s.lost===0?'值班室的门卫好像在找人帮忙。':s.lost===1?'到食堂东边的开水台，找一只红温水瓶。':s.lost===2?'把红色温水瓶交给门卫。':'红温水瓶物归原主，谢礼已经放进书包。'
  let body=head('周'+days[s.day]+' · '+(s.day===6?'周测日':times[s.turn]),'9 月 '+(s.day+4)+' 日　 /　学霸目标 270 分')+
    studyStats()+row(tag('总分 '+sum(s)+' / 300'),tag('答对 '+s.correct+' 题'),tag('已访 '+s.stamps.length+' 处'))
  if(s.day===6){
   body+=desc('用三道题完成这周的考试。每科答对再得 6 分，答错保留平时分。')+row(primary('quiz/'+s.exam.length,'继续周测 · '+subjects[s.exam.length]))
  }else{
   body+='<div class="periods">'+times.slice(0,4).map((t,i)=>'<span class="'+(i===s.turn?'active':s.turn>i?'past':'')+'">'+(i<s.turn?'✓ ':'')+t+'</span>').join('')+'</div>'
   body+=row(area>=0?primary('place',verbs[area]):primary('go/3','去教室答题'),b('map','选择地点'),b('next',s.turn===4?'回家休息 →':'结束今天','sun'))
   if(s.turn===4||s.energy<22)body+=desc(s.turn===4?'今天的四个时段已经用完。睡一觉后重新出发。':'精力有点低。去食堂打饭，或看看书包里有没有冰棍。')
   body+='<div class="quest">'+tag(s.lost===3?'✓ 已完成':'失物招领　'+s.lost+' / 3','red')+'<p>'+goal+'</p>'+(s.lost===3?'':switcher(s.lost===1?11:13))+'</div>'
   body+=desc('主科平时分上限 94，答对一道周测题再加 6 分。读书、对话、赴约和活动各用一个时段，吃饭、购物、送礼和走路不耗时。')
  }
  frame('home',body+storage())
 }
 function atlas(){
  frame('map',head('去哪里？','宁波路 176 号　/　校园地点')+desc('点地点直接抵达。走近后按 E 或点屏幕上的提示互动。')+
   '<div class="atlas">'+areas.map(([j,t,h])=>b('go/'+j,'<strong>'+t+'</strong><small>'+h+(s?.stamps.includes(j)?'　✓':'')+'</small>',area===j?'current':'')).join('')+'</div>')
 }
 function log(){
  frame('log',head('我的第一周','9 月 4 日 — 9 月 10 日')+desc('屋顶最好成绩　'+(s.best<0?'尚未上场':s.best+' / 5 球')+'　 ·　答对 '+s.correct+' 题')+
   (s.entries.length?'<ol>'+s.entries.map(t=>'<li>'+t+'</li>').join('')+'</ol>':desc('试着从值班室开始这一天。'))+storage()+row(b('reset','重新开学')))
 }
 function friends(){
  frame('friends',head('课间十分钟','同学录')+people.map((t,i)=>'<div class="roster">'+img(i)+'<div><h3>'+t+(s.partner===i?'　♡':'')+'</h3>'+desc(i?'屋顶球场 · 喜欢羽毛球':'教学楼内院 · 喜欢收集树叶')+
   stat('好感',s.bond[i],'rose')+row(area===15+i?primary('place','聊一会儿'):switcher(15+i,'去见'+t))+'</div></div>').join('')+
   desc('每天可以和小满、星野各聊一次、送一件礼物。好感达到 35 可以相约，达到 70 且赴约过就能写信。')+
   '<h3>高三（2）班</h3>'+classmates.map(([j,t,h])=>row(area===j?primary('place','和'+t+'说话'):switcher(j,t+'　'+h))).join(''))
 }
 function bag(shop=false){
  const list=goods.map(([t,c,summary],i)=>{
   if(shop?i>4:!s.bag[i])return ''
   const a=shop?trigger('buy','¥'+c+'　购买',i):i===0||i===5?trigger('use',i?'喝水':'吃掉',i):i===4?switcher(11,'去装水'):i===1?tag('已装备'):b('friends','去送礼')
   return '<div class="goods"><div><b>'+t+'</b>　<small>× '+s.bag[i]+'</small><small>'+summary+'</small></div>'+a+'</div>'
  }).join('')
  frame('bag',head(shop?'航中小卖部':'帆布书包','手头还有 '+s.cash+' 元　·　精力 '+s.energy+' / 100')+(list||desc('书包空空的。食堂门口的小卖部有冰棍、文具和礼物。'))+
   row(shop?b('bag','打开书包'):area===10?b('place','接着买'):switcher(10),'')+notice())
 }
 function social(i){
  const q=story(s,i),body='<div class="roster">'+img(i)+'<div>'+head(people[i],(i?'屋顶球场':'教学楼内院')+(s.partner===i?'　♡ 心意相通':''))+stat('好感',s.bond[i],'rose')+
    desc(s.today['chat'+i]?'“今天说好的事情，可别忘了呀。”':'“'+q[0]+'”')+'</div></div>'
  const gifts=[0,2,3].filter(j=>s.bag[j])
  frame('friends',body+(!s.today['chat'+i]?'<h4>选一句回应　·　1 时段 / 6 精力</h4>'+row(...q[1].map((t,j)=>trigger('chat',t,i,j))):'')+
    row(button('date','放学后相约 · 13 精力',i),s.partner===-1?button('letter','递出情书 · 6 精力',i):'')+
    '<h4>送份礼物　·　不耗时段</h4>'+row(...(gifts.length?gifts.map(j=>trigger('gift',goods[j][0],i,j)):[switcher(10,'去小卖部挑礼物')]))+notice())
 }
 function place(){
  if(!s){target=area;return home()}
  if(s.day===6||area<0)return home()
  if(!s.stamps.includes(area)){s.stamps.push(area);put()}
  if(area===15||area===16)return social(area-15)
  if(area===10)return bag(true)
  let body=head(names[area],'9 月 '+(s.day+4)+' 日　·　'+timeLabel(s))
  if([3,20,21].includes(area)){
   const level=area===3?0:area-19
   body+=studyStats()+desc('选一科答题，每次用 1 时段和 22 精力。正确得 12 分，订正得 6 分。'+(s.bag[1]?'方格本额外加 2 分。':'小卖部的方格本能多加 2 分。'))+
   row(...subjects.map((t,i)=>button('quiz',t,i,'main')))+
   row(trigger('eyes','眼保健操 · +12 精力'),level?switcher(3,'回高一（2）班'):trigger('duty','值日 · +2 元 · −12 精力'))+
   row(b('fan',props.on[level]?'关电扇':'打开电扇'),b('tv',props.tvPicture[level].visible?'关电视':'打开电视'),level?b('close','继续漫步'):switcher(19,'看值日表'))+
   desc(['黑板右下角写着今天的值日生，李兴龙、张政、陈肃。','黑板上留着等差数列的通项公式。找个空位，温习一下数学。','抄在黑板上的《劝学》正是这周的语文考点。'][level])
  }
  if(area>=22&&area<=24){
   const i=area-22
   body+=tag('高三（2）班 · '+['班长','体育委员','调皮鬼'][i])+
   '<blockquote>'+['“我在核对点名册。你帮我把自习分组念一遍？念完一起看看今天的英语听写。”','“下节体育课我带队。来，站底线，咱俩传几个球，再练两次打板。”','“嘘，别告诉班长，我把《体坛周报》夹在数学书里啦。看完体育版，要不要听我吹段萨克斯？”'][i]+'</blockquote>'+
   row(trigger(['leader','hoops','weekly'][i],['帮班长分组 · 英语 +10','传球练习 · 数学 +9','一起读《体坛周报》 · 语文 +9'][i],0,0,'main'),i===2?b('sax','听吴杰吹萨克斯 ♪'):'')+
   desc('活动用 1 时段和 10 精力。对话为校园故事创作。')+row(...classmates.filter(a=>a[0]!==area).map(([j,t])=>switcher(j,'找'+t)))
  }
  if(area===13)body+=desc(['“同学，能不能帮忙找一件失物？”','“食堂东边那排水龙头，你再仔细瞧瞧。”','“找到那只红色的温水瓶了吗？”','“谢谢你啊！失主已经把瓶子领走啦。”'][s.lost])+
    row(s.lost===1?switcher(11):s.lost===3?switcher(6):trigger('lost',s.lost===0?'接下委托':'交还红温水瓶',0,0,'main'))
  if(area===6)body+=desc('花盆把路分成两边。先穿过校名下方的大堂，出大厅后左转进北梯，右转进南梯。')+row(trigger('mirror','整理仪容 · +8 精力',0,0,'main'),switcher(26),switcher(14),switcher(17))
  if(area===7)body+=desc('“学而不思则罔，思而不学则殆。”　—— 孔子')+desc('顺外廊向西能走到屋顶球场，从东梯下楼能回到高一（2）班。')+row(switcher(3),switcher(8))
  if(area===8)body+=desc('五次发球。等指针进了绿色区域再按空格，或点一下挥拍。接得越准，数学加分和星野好感越高。')+row(button('ball','上场练球 · 12 精力',0,'main'),switcher(16,'和星野说话'))
  if(area===12)body+=desc('你报名参加了“爱校杯”演讲比赛。趁操场人少，到旗杆前把稿子大声念一遍吧。')+row(trigger('stage','练习演讲 · 语文 +9 · −10 精力',0,0,'main'),switcher(9))
  if(area===9)body+=desc('进门左边排队打饭，右边有空桌。饭后可以去小卖部逛逛。')+row(trigger('meal','打饭 · 2 元 · +38 精力',0,0,'main'),switcher(10),switcher(11))
  if(area===11)body+=desc('温水瓶放在搪瓷盆边，拧开龙头，就听见瓶底咚咚响。')+row(s.lost===1?trigger('lost','查看红色温水瓶',0,0,'main'):s.lost===2?switcher(13,'交还失物'):'',trigger('water','装一瓶水'),s.bag[4]?b('bag','查看书包'):switcher(10,'去买温水瓶'))
  frame('home',body+notice())
 }
 function quiz(i){
  const [q,a]=question(s,i),exam=s.day===6
  frame('home',head(subjects[i]+(exam?'周测':'自习'),exam?'周日　/　第 '+(i+1)+' 科':'平时分 '+s.marks[i]+'　/　94')+'<blockquote>'+q+'</blockquote>'+
   '<div class="answers">'+a.map((t,j)=>trigger(exam?'exam':'study','ABC'[j]+'　'+t,i,j)).join('')+'</div>')
 }
 function perform(k,i,v){
  const out=act(s,k,i,v)
  if(out.error){place();sound.textContent=out.error;sound.hidden=false;return}
  put();hud()
  if(k==='buy'||k==='use'){
   bag(k==='buy');sound.textContent=out.result;sound.hidden=false;return
  }
  const npc=['chat','gift','date','letter'].includes(k)
  const next=s.day===6?(final(s)?primary('home','查看成绩单'):primary('quiz/'+s.exam.length,'开始'+subjects[s.exam.length]+'周测')):k==='next'?primary('home','打开手账'):s.turn>=4?primary('next','回家休息'):primary('place','继续互动')
  frame(npc?'friends':'home',(npc?'<div class="roster">'+img(i)+'<div>'+head(people[i],k==='letter'?'一封没有贴邮票的信':'课间记事')+stat('好感',s.bond[i],'rose')+'</div></div>':head(k==='next'?'又是新的一天':names[area]||'航中手账','九月　/　'+timeLabel(s)))+
   '<blockquote>'+out.text+'</blockquote><p class="reward">'+out.result+'</p>'+
   row(next,k==='lost'&&s.lost!==3?switcher(s.lost===1?11:13):b('map','选择地点'),b('close','继续漫步')))
 }
 function end(){
  const {title,total,ending}=outcome(s)
  frame('home','<div class="art summer finish"><div><small>9 月 10 日 · '+total+' / 300 分</small><h2>'+title+'</h2></div></div>'+
   studyStats()+desc(ending)+row(tag(s.partner===-1?'同窗时光':'♡ '+people[s.partner],'red'),tag('到访 '+s.stamps.length+' 处'),tag('答对 '+s.correct+' 题'))+
   row(primary('close','继续漫游'),b('log','翻日记'),b('reset','再玩一周')))
 }
 function stopBall(){
  if(!training)return
  training.stop();training=null;d.classList.remove('rally')
  document.body.classList.remove('match')
 }
 function ball(){
  if(allowed(s,'play'))return place()
  go(8)
  frame('home','<canvas id="volley"></canvas><div class="scorebar"><strong id="tally"></strong> <span>白线到绿区时挥拍</span></div>'+
   '<div class="court"><div id="zone"></div><i id="bird"></i></div>'+
   row(primary('hit','挥拍　SPACE'),b('place','退出练习')))
  d.classList.add('rally');document.body.classList.add('match')
  d.querySelector('[data-do=hit]').focus({preventScroll:true})
  training=volley($('volley'),view,{tally:$('tally'),marker:$('bird'),button:d.querySelector('[data-do=hit]')},score=>perform('play',score,0))
 }
 function hit(){training?.swing()}
 function confirmReset(){frame('log',head('重新开始这一周？')+desc('确认后会覆盖这份成绩和日记。')+row(b('home','保留进度'),primary('start','重新开学')))}
 function run(cmd){
  const [k,a,c,e]=cmd.split('/'),i=Number(a||0)
  if(k==='go')return jump(i)
  if(k==='map')return atlas()
  if(k==='close')return close()
  if(k==='start'){
   s=fresh();put();const to=target;target=-1
   if(to===area&&area>=0)return place()
   return home()
  }
  if(k==='home'||!s)return home()
  if(k==='place')return place()
  if(k==='reset'){target=-1;return confirmReset()}
  if(k==='friends')return friends()
  if(k==='log')return log()
  if(k==='bag')return bag()
  if(k==='quiz')return quiz(i)
  if(k==='ball')return ball()
  if(k==='sax'){
   const Audio=window.AudioContext||window.webkitAudioContext
   if(!Audio){sound.hidden=false;sound.textContent='浏览器不支持播放声音';return}
   const ctx=new Audio(),tone=ctx.createBiquadFilter()
   tone.type='lowpass';tone.frequency.value=1500;tone.connect(ctx.destination)
   const tune=[392,466.16,523.25,587.33,0,523.25,466.16,392,349.23,392]
   tune.forEach((f,j)=>{
    if(!f)return
    const osc=ctx.createOscillator(),amp=ctx.createGain(),t=ctx.currentTime+.04+j*.23,d=j===9?.6:.21
    osc.type='sawtooth';osc.frequency.setValueAtTime(f*.97,t);osc.frequency.linearRampToValueAtTime(f,t+.045)
    amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(.085,t+.035);amp.gain.linearRampToValueAtTime(0,t+d)
    osc.connect(amp);amp.connect(tone);osc.start(t);osc.stop(t+d+.02)
   })
   const play=d.querySelector('[data-do=sax]');play.disabled=true
   setTimeout(()=>{ctx.close();play.disabled=false},2900)
   sound.hidden=false;sound.textContent='♪ 吴杰的课间即兴曲 · 合成音色';return
  }
  if(k==='hit')return hit()
  if(k==='fan'||k==='tv'){
   close();const on=props.toggle(k,area===3?0:area-19)
   note((k==='fan'?'吊扇':'电视')+(on?'已打开':'已关闭'))
   return
  }
  if(k==='act')return perform(a,+c,+e)
  if(k==='next'){
   if(s.turn===4)return perform('next')
   return frame('home',head(s.day===5?'准备周测？':'今天就到这里？')+desc('还剩 '+(4-s.turn)+' 个时段。现在回家将放弃今天余下的时间。')+row(b('home','继续今天'),primary('act/next/0/0',s.day===5?'进入周测':'回家休息')))
  }
  if(k==='letter'||k==='date'){
   const letter=k==='letter'
   frame('friends',head(letter?'夹在作业本里的信':'放学后见',people[i])+desc(letter?'“每次放学都绕远路，其实是想和你多走一会儿。” 这周只能向一位同学表白。':i?'约星野打完球一起订正数学题。':'约小满在外廊一起背语文。')+
    row(trigger(k,letter?'把信递给'+people[i]:'发出邀请',i,0,'main'),b('place','再想想')))
  }
 }
 d.onclick=e=>{
  if(e.target.id==="volley")return hit()
  const t=e.target.closest('[data-do]')
  if(t){run(t.dataset.do);return}
  if(e.target===d){
   const r=d.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
  }
 }
 d.onclose=()=>{stopBall();clear()}
 addEventListener('keydown',e=>{
  if(!training||!d.open)return
  if(e.code==='Space'){e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)hit()}
  else if(e.code==='KeyG'){e.preventDefault();e.stopImmediatePropagation();close()}
 },true)
 d.onkeydown=e=>{
  if(e.code==='KeyG'&&!e.repeat)close()
  if(e.code==='KeyM'&&!e.repeat)atlas()
  e.stopPropagation()
 }
 const show=()=>{target=-1;home()}
 chip.onclick=show;$('places').onclick=atlas;here.onclick=place
 hud()
 return {locate,open:()=>d.open,show,atlas,place}
}
