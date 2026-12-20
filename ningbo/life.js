// The entire week is deterministic. Only committed actions alter the save.
export const people=['林小满','陆星野'],subjects=['语文','数学','英语']
export const times=['晨读','午间','课后','晚自习','放学'],days='一二三四五六日'
export const goods=[
 ['奶油冰棍',1,'吃掉补 15 精力，也可送人。'],
 ['方格笔记本',3,'永久装备。每次独立学习多得 2 分。'],
 ['叶脉书签',2,'夹在借来的书里，送给喜欢读书的人。'],
 ['白色羽毛球',2,'一只新球，送给常在屋顶练球的人。'],
 ['温水瓶',3,'买一次就能每天去开水处装水。'],
 ['温开水',0,'随身带的一瓶水，喝掉补 22 精力。']
]
// [question, answers, solution, short explanation]. Last row is reserved for Sunday.
const quiz=[
 [
 ['“海内存知己”的下句是？',['天涯共此时','天涯若比邻','天涯何处无芳草'],1,'王勃《送杜少府之任蜀州》以“若比邻”写出知己之近。'],
 ['“学而不思则罔”出自哪部书？',['《论语》','《孟子》','《庄子》'],0,'走廊上就挂着《论语·为政》里的这句话。下句是“思而不学则殆”。'],
 ['“落霞与孤鹜齐飞”中，“鹜”指什么？',['野马','白鹭','野鸭'],2,'“鹜”指鸭。王勃在《滕王阁序》中让秋水、长天与它相映。'],
 ['选出没有错别字的一项。',['再接再励','一筹莫展','迫不急待'],1,'另外两项应写作“再接再厉”和“迫不及待”。'],
 ['“春风又绿江南岸”里的“绿”在句中如何理解？',['使……变绿','绿色的','绿叶'],0,'形容词的使动用法。一个“绿”字写出了春风带来的变化。'],
 ['“但愿人长久，千里共婵娟”中的“婵娟”指？',['花朵','故人','明月'],2,'苏轼的《水调歌头》写于中秋，借明月寄相思。'],
 ['以下哪一篇是朱自清的作品？',['《故都的秋》','《荷塘月色》','《从百草园到三味书屋》'],1,'《故都的秋》作者是郁达夫，最后一篇是鲁迅的作品。'],
 ['“不积跬步，无以至千里”出自？',['《劝学》','《师说》','《逍遥游》'],0,'荀子的《劝学》用行路比喻日常积累。']
 ],[
 ['集合 A = {1, 2, 3}，B = {2, 3, 5}，A ∩ B 是？',['{1, 5}','{1, 2, 3, 5}','{2, 3}'],2,'交集只保留两个集合共有的元素。'],
 ['函数 y = x² − 4x + 7 的最小值是？',['3','4','7'],0,'配方得 (x − 2)² + 3，在 x = 2 时取得最小值 3。'],
 ['等差数列 2, 5, 8, … 的第十项是多少？',['32','29','27'],1,'从首项到第十项经过九个公差，2 + 9 × 3 = 29。'],
 ['两枚均匀硬币同时抛出，恰好一枚正面朝上的概率是？',['1/4','3/4','1/2'],2,'四个等可能结果里，正反、反正都符合条件。'],
 ['方程 |2x − 3| = 5 的两个解之和为？',['3','4','5'],0,'两个解分别为 4 和 −1。'],
 ['直线经过 (1, 3) 和 (3, 7)，斜率为？',['1/2','2','4'],1,'纵坐标差除以横坐标差，(7 − 3) / (3 − 1) = 2。'],
 ['若 a > 0，a 与 1/a 之和的最小值是？',['0','1','2'],2,'由 (a − 1)² ≥ 0 可得 a + 1/a ≥ 2，a = 1 时取等。'],
 ['集合 {1, 2, 3} 共有多少个子集？',['6','8','9'],1,'三个元素都可独立选择放入或不放入，包含空集，共 2³ 个。']
 ],[
 ['She ___ to school by bus every day.',['goes','go','going'],0,'every day 提示一般现在时，主语为第三人称单数。'],
 ['I have lived in Zunyi ___ 2001.',['for','in','since'],2,'since 接时间起点，for 接一段时间。'],
 ['There ___ two books on the desk.',['is','are','be'],1,'two books 是复数，there be 句型在这里用 are。'],
 ['Could you tell me ___?',['where the library is','where is the library','where the library'],0,'宾语从句用陈述语序，主语在谓语之前。'],
 ['Neither of the answers ___ correct.（书面语）',['are','were','is'],2,'正式书面语里 neither 作主语通常搭配单数谓语。'],
 ['Our classroom is ___ than theirs.',['bright','brighter','brightest'],1,'than 提示两者比较，bright 的比较级是 brighter。'],
 ['We enjoy ___ badminton after school.',['playing','play','to play'],0,'enjoy 后接动名词作宾语。'],
 ['If it ___ tomorrow, we will study indoors.',['will rain','rain','rains'],2,'真实条件句中主句用将来时，if 从句常用一般现在时。']
 ]
]
export const scenes=[
 [
 ['你也在找高一（2）班吗？我在楼梯口绕了两圈，结果跟着广播又走回了镜子前面。',['一起找吧，我记得门牌是蓝底的。','我刚刚也迷路了。'],['好！认得路的话，下次换我带你走。','原来不止我一个，哈哈。'],0],
 ['这片叶子掉在我的语文书里了。你说把它夹在哪一页好？',['放在最后一页吧。','就夹在《荷塘月色》那一页。'],['等读到最后，它会是什么颜色呢？','好呀，等秋天深了，再打开看。'],1],
 ['下课铃响之前，我一直在想，毕业以后会记得这里的什么。',['电扇吱呀响，还有你翻书的声音。','应该会记得那张周测卷吧。'],['那我以后翻慢一点。','那就祝你这次考个满分！'],0],
 ['要替班上给教师节黑板报起个题目，你想到了吗？',['《第一周》怎么样？','《窗外的九月》，把你画的树放上去。'],['挺合适的。下周就是第二周了。','你竟然还记得那张画。一起去拿彩色粉笔吧。'],1]
 ],[
 ['刚才差点把球打到楼下去。你有没有看清它落在哪儿了？',['还在场上呢。','在白线边，我陪你去捡。'],['幸好没砸到人。','谢了！下次发球换你来。'],1],
 ['风一吹，球就往网边飘。今天还练吗？',['练网前短球吧，我们一人一边。','等风停了再说。'],['说定了，输的人去接水！','那就坐这儿听会儿风。'],0],
 ['我把周测的错题都夹在球拍套里了。很怪吗？',['你倒是挺会收东西。','挺好，打累了就一起订正。'],['还好没有把试卷揉成团。','你帮我看英语，我教你反手发球。'],1],
 ['要是几年以后还能回到这里，你第一件事想做什么？',['上来看看那条白线还在不在。','先吃根冰棍。'],['我会带上球拍，等你。','小卖部的奶油味最抢手。'],0]
 ]
]
export const dates=[
 ['你们在外廊把两本错题本摊开。小满用红笔圈住一句诗，旁边画了两片小小的叶子。','晚霞把玻璃窗染得通红。你们交换了书签，说好下周一还坐同一张桌子。'],
 ['你们练完球，挤在台阶上对数学答案。星野指着最后一题，笑了好久。原来两个人错在同一步。','放学后绕操场走了一圈。他把那只写着日期的羽毛球轻轻放进你手里。']
]
const effort={leader:10,hoops:10,weekly:10,study:22,chat:6,date:13,letter:6,duty:12,stage:10,play:12}
export function fresh(){
 return {day:0,turn:0,energy:84,cash:18,marks:[42,42,42],questions:[0,0,0],bond:[0,0],chats:[0,0],dates:[0,0],
  bag:[0,0,0,0,0,0],partner:-1,today:{},lost:0,best:-1,stamps:[],exam:[],entries:[],correct:0}
}
export const final=s=>s.exam.length===3
export const sum=s=>s.marks.reduce((a,b)=>a+b,0)
export const question=(s,i)=>quiz[i][s.day===6?7:s.questions[i]%7]
export function timeLabel(s){return '周'+days[s.day]+' · '+(s.day===6?(final(s)?'放榜':'周测'):times[s.turn])}
export const story=(s,i)=>scenes[i][s.chats[i]%scenes[i].length]
export function outcome(s){
 const total=sum(s)
 const title=total>=270?'航中学霸':total>=240?'学习标兵':total>=180?'进步之星':'初来乍到'
 const ending=s.partner===0?'小满把那片叶子夹在你们的合照背后。九月的风一吹，翻开的正好是有你名字的那页。':s.partner===1?'星野在球场白线上用粉笔写了两个名字。临走前又回过头，“明早，老地方见。”':Math.max(...s.bond)>=45?'同桌递来一本同学录，扉页上是你们第一次一起做题的日期。':'晚自习的铃声从楼道尽头传来。书包里多了几张折过角的卷子，这一周也有了自己的故事。'
 return {total,title,ending}
}
function allowed(s,k,i){
 if(final(s))return '这周已经结束'
 if(s.day===6)return k==='exam'?'':'周测已经开始'
 if(k==='exam')return '周日才考试'
 const cost=effort[k]||0
 if(cost&&s.turn>=4)return '今天的时段已用完'
 if(s.energy<cost)return '精力不足，可用物品或休息'
 const once=['leader','hoops','weekly','water','meal','eyes','mirror','stage','duty','play','chat','gift','date']
 if(once.includes(k)&&s.today[k+(['chat','gift','date'].includes(k)?i:'')])return '今天已完成'
 if(k==='meal'&&s.cash<2)return '还差饭钱'
 if(k==='water'&&!s.bag[4])return '需要温水瓶'
 if(k==='water'&&s.bag[5])return '瓶中还有水'
 if(k==='buy'&&[1,4].includes(i)&&s.bag[i])return '已装备'
 if(k==='buy'&&s.cash<goods[i][1])return '零花钱不足'
 if(k==='use'&&!s.bag[i])return '书包里没有了'
 if(['meal','eyes','use'].includes(k)&&s.energy>=100)return '精力已满'
 if(k==='date'&&s.bond[i]<35)return '好感达到 35 解锁'
 if(k==='letter'){
  if(s.partner!==-1)return '已有心意相通的人'
  if(s.bond[i]<70||!s.dates[i])return '需 70 好感并赴约一次'
 }
 if(k==='lost'&&s.lost===3)return '已经物归原主'
 return ''
}
export {allowed}
export function act(s,k,i=0,choice=0){
 const why=allowed(s,k,i)
 if(why)return {error:why}
 const log=timeLabel(s)
 const name=people[i]
 const bond=n=>{const inc=Math.min(100-s.bond[i],n);s.bond[i]+=inc;return name+'好感 +'+inc}
 const gain=n=>{let delta=Math.min(n,100-s.energy);s.energy+=delta;return '精力 +'+delta}
 const grade=(j,n,cap=94)=>{let inc=Math.min(n,cap-s.marks[j]);s.marks[j]+=inc;return subjects[j]+' +'+inc}
 let result='',text=''
 switch(k){
  case 'next':
   s.day++;s.today={};s.turn=0;s.energy=84
   if(s.day<6){s.cash+=3;result='周'+days[s.day]+'早晨 · 零花钱 +3 元';text='校门口的第一趟公交车停了下来。你拎着书包，又看见了那排花。'}
   else {result='9 月 10 日 · 周测日';text='三张卷子已经发到桌上。每道题答对加 6 分，答错保留平时分。'}
   break
  case 'study':
  case 'exam':{
   const exam=k==='exam'
   if(exam&&(s.day!==6||s.exam.length!==i))return {error:'请按顺序作答'}
   const [,a,right,why]=question(s,i),ok=choice===right
   if(exam)s.exam.push(ok)
   else s.questions[i]++
   if(ok)s.correct++
   text='正确答案是「'+a[right]+'」。'+why
   result=(ok?'答对了':'再看一遍')+' · '+grade(i,exam?(ok?6:0):(ok?12:6)+s.bag[1]*2,exam?100:94)
   break
  }
  case 'chat':{
   const [,,reply,best]=story(s,i)
   text=reply[choice];result=bond(choice===best?19:12);s.chats[i]++;break
  }
  case 'date':{
   text=dates[i][Math.min(s.dates[i],1)];s.dates[i]++
   result='相约放学后 · '+bond(23)+' · '+grade(i,7);break
  }
  case 'gift':
   if(![0,2,3].includes(choice)||!s.bag[choice])return {error:'先去小卖部挑一件礼物'}
   s.bag[choice]--
   text=choice===i+2?(i?'正好缺一只新球。要不要一起试试？':'这片叶子透着光，连细细的脉络都看得到。谢谢你！'):'谢谢，这份心意我收下啦。'
   result='送出'+goods[choice][0]+' · '+bond(choice===i+2?17:8);break
  case 'letter':
   s.partner=i;result='两情相悦 · '+bond(20)
   text=i?'“我也是。”星野把信折得整整齐齐，“那从今天开始，放学一起走？”':'“我也喜欢你。”小满举起手里的信纸，偷偷笑了，“明天给你看我写的那封。”'
   break
  case 'duty':
   text='你帮李兴龙、张政和陈肃擦好黑板，排齐了靠窗那列歪歪扭扭的课桌。班里发了一张餐券。'
   result='值日 · 餐券折合 2 元 · '+grade(2,4);s.cash+=2;break
  case 'leader':
   text='丁彦超在名单上补了一个勾，把听写本推给你。你们轮流报单词，直到最后一个也拼对了。'
   result='和丁彦超分组自习 · '+grade(2,10);break
  case 'hoops':
   text='李兴龙指了指篮板上的小方框。你接到他的传球，瞄准右上角，球擦板进筐！'
   result='和李兴龙练打板 · '+grade(1,9);break
  case 'weekly':
   text='吴杰把报纸翻到足球版，让你给比赛改个标题。他把你写的那句念成了球赛解说，逗得路过的同学直笑。'
   result='和吴杰读报 · '+grade(0,9);break
  case 'stage':
   text='你把演讲稿放在红桌布上，对着空荡荡的球场念了一遍。第二遍，你终于敢抬头了。'
   result='“爱校杯”演讲练习 · '+grade(0,9);break
  case 'mirror':
   result='整理衣领 · '+gain(8)
   text='镜子里，身后是校门，眼前是刚刚系好的校服拉链。绕过花盆，穿过大堂，往左右两侧转才能看到楼梯。';break
  case 'eyes':
   result='课间休息 · '+gain(12);text='广播里响起熟悉的音乐。再睁开眼，窗外的树影已经落在书桌上。';break
  case 'meal':
   s.cash-=2;result='一荤一素 · −2 元 · '+gain(38);text='番茄炒蛋、炒土豆丝，外加一勺热汤。靠窗的连排凳子还空着两个位置。';break
  case 'buy':
   s.cash-=goods[i][1];s.bag[i]++;result='买到'+goods[i][0]+' · −'+goods[i][1]+' 元';text=goods[i][2];break
  case 'use':
   if(i!==0&&i!==5)return {error:'这件物品不能直接使用'}
   s.bag[i]--;result=goods[i][0]+' · '+gain(i===0?15:22);text=i===0?'冰棍纸上还沾着几颗碎冰。':'拔下软木塞，慢慢喝了几口。';break
  case 'water':
   s.bag[5]=1;result='书包里多了一瓶温开水';text='水龙头下的搪瓷盆叮当作响。拎好温水瓶，待会儿口渴了就能喝。';break
  case 'lost':
   text=['“有个同学落了一只红色温水瓶。你要去食堂的话，帮我看看东边开水台。”','最边上的龙头旁，有一只红色温水瓶。瓶底果然用白漆写着高一（2）班。带回门卫值班室吧。','“找到了！一会儿就广播招领。”门卫把失主留下的谢礼递给你。'][s.lost]
   result=['失物招领 · 前往开水处','找到红色温水瓶 · 回值班室','物归原主 · 叶脉书签和羽毛球各一份'][s.lost]
   if(++s.lost===3){s.bag[2]++;s.bag[3]++}
   break
  case 'play':
   s.best=Math.max(s.best,i);result='屋顶对练 · 接到 '+i+'/5 球 · '+grade(1,3+i*2)
   text='球网在风里轻轻晃动。'+(i>=3?'星野冲你比了个大拇指。':'“再早一点挥拍试试。”')+' 明天还可以再来。'
   result+=' · 星野好感 +'+Math.min(100-s.bond[1],i*2);s.bond[1]=Math.min(100,s.bond[1]+i*2);break
  default:return {error:'没有这项活动'}
 }
 if(effort[k]){s.energy-=effort[k];s.turn++;result+=' · 精力 −'+effort[k]}
 if(k!=='next')s.today[k+(['chat','gift','date'].includes(k)?i:'')]=true
 s.entries.unshift(log+'　'+result)
 return {result,text}
}
