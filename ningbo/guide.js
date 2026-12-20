const plane='<svg viewBox="0 0 40 40"><path d="M3 16 37 4 25 36 17 22 3 16ZM17 22 37 4 12 29l2-8" stroke="currentColor" stroke-width="2" fill="none"/></svg>'
const button=(k,s,c='')=>'<button class="'+c+'" data-do="'+k+'">'+s+'</button>'
const sketch=`<svg viewBox="0 0 420 172" class="sketch">
<g fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round">
<path d="M20 43 123 44 125 85 110 85 110 58 36 58 35 86 19 86Z M34 83 187 86 181 118 38 118Z M33 96 180 96 M40 104 172 104 M43 110 172 110 M42 85 48 46 M58 85 61 43 M78 86 81 43 M94 86 97 45 M27 38 120 39 M244 62 246 111 M249 69 253 112 M216 62 231 40 222 42 242 12 265 44 255 43 279 63 264 61 287 88 202 87 225 62Z M105 119 28 159 M158 117 392 159 M300 53 370 52 371 91 300 91Z M316 53 320 43 340 44 343 52 M334 93 311 143 M334 93 357 143"/>
<circle cx="334" cy="72" r="13"/><path stroke="#ba4934" d="M313 114 230 114 233 109 M230 114 235 121 M178 127 187 136 M186 127 178 136 M201 126 213 136 M213 126 201 136"/>
</g></svg>`
const first='这次拍照，记得把拍照的人也拍进去。'
const finalLine='以前的合影里总少一个人。今天齐了。'
const picture=sketch+'<p>从三楼往下看，杉树旁是通向门架的石板路。到路的东头架相机，镜头朝西，沿石板路跑回粉笔脚印。</p>'
const hints=['进门捡起纸飞机','让三楼的同学接住飞机','上三楼找红布','回到石板路东头','站进两个人的合影','合影留念 · 自由试飞']
const desktopControls='<p><b>WASD</b> 行走　<b>Shift</b> 奔跑　<b>X</b> 常跑　<b>空格</b> 跳　<b>C</b> 蹲　<b>E</b> 互动<br><b>F</b> 锁定鼠标　中键拖动转向　<b>T</b> 朝向路标　<b>Z</b> 换肩<br>右键或 <b>I</b> 瞄准，按住左键或 <b>J</b> 蓄力，松开投掷<br><b>B</b> 观察风　<b>R</b> 召回　<b>Q</b> 折纸　<b>V</b> 跟机　<b>Tab</b> 纸条</p>'
const phoneControls='<p><b>移动</b>　左下摇杆轻推走路，推满奔跑。滑动空白处看四周，点「转向」朝向路标。靠近物品或同学，点金色提示互动。</p><p><b>试飞</b>　按住「观风」看风向，点「瞄准」调整视角。长按「投掷」蓄力，松手飞出。飞行中按住「跟机」或点「召回」。</p><p><b>合影</b>　滑动取景，点「快门」后推摇杆入画，或点「自动站位」。</p>'
export function fieldGuide(run,mobile){
 const controls=mobile?phoneControls:desktopControls
 const div=document.createElement('div')
 div.id='chapter'
 if(mobile)div.classList.add('touch')
 div.innerHTML=`<div id="frameTitle"><span>${plane}</span><div><small>航中 2006　/　第一章</small><strong>三楼有人</strong><div id="goal"></div></div></div>
 <div id="corner">${button('note',mobile?'纸条':'纸条　Tab')}${button('pause',mobile?'暂停':'暂停　Esc')}</div>
 <div id="compass"><i></i><span></span></div><div id="speak" role="status"></div>
 <div id="ambient"></div><div id="walkHint"></div><button id="use" data-do="interact"></button><div id="sight"><i></i></div>
 <div id="viewfinder"><span></span><span></span><span></span><span></span><div id="timer"></div><div id="taking"></div></div>
 <div id="blink"></div><pre id="telemetry"></pre><div id="mat"><section></section></div>`
 document.body.append(div)
 const $=x=>div.querySelector(x),mat=$('#mat'),sheet=$('section')
 const write=(id,t)=>{const el=$(id);if(el.textContent!==t)el.textContent=t}
 const show=(id,visible)=>{const el=$(id),hidden=!visible;if(el.hidden!==hidden)el.hidden=hidden}
 mat.hidden=true;show('#telemetry',false)
 // A second finger or a tap after a swipe may not generate a click.
 // HUD buttons respond at once. Inside the notebook wait for a tap, so
 // scrolling over a button never confirms a choice.
 if(mobile){
  let tap=null
  div.onpointerdown=e=>{
   const b=e.target.closest('[data-do]')
   if(!b||e.button!==0)return
   if(mat.contains(b)){
    if(e.isPrimary)tap={id:e.pointerId,x:e.clientX,y:e.clientY,b}
   }else{e.preventDefault();run(b.dataset.do)}
  }
  mat.onpointercancel=()=>{tap=null}
  mat.onpointerup=e=>{
   if(tap?.id!==e.pointerId)return
   const {b,x,y}=tap;tap=null
   if(b.contains(e.target)&&Math.hypot(x-e.clientX,y-e.clientY)<12)run(b.dataset.do)
  }
 }
 div.onclick=e=>{
  const b=e.target.closest('[data-do]')
  if(b&&(!mobile||!e.detail))run(b.dataset.do)
 }
 div.oninput=e=>{const el=e.target;if(el.name)run(el.name,el.type==='checkbox'?el.checked:+el.value)}
 function panel(name,s,pic,saved){
  mat.hidden=!name
  if(!name)return
  sheet.className=name==='review'?'print':''
  const flag=(id,t)=>'<label><input name="'+id+'" type="checkbox" '+(s.prefs[id]?'checked':'')+'>'+t+'</label>'
  const close=button('resume',mobile?'继续':'继续　E','ink')
  let title='纸飞机上的字',body='',actions=close
  switch(name){
   case 'pause':
    title='停在这一页'
    body=controls+'<div class="options">'+flag('still','减少动态并停用跟机')+flag('big','大字幕')+flag('subtitles','声音字幕')+flag('noClock','不限时合影')+flag('low','低画质')+(s.misses>=3?flag('help','完整预测线与宽容接纸'):'')+'</div>'+
     '<label>音量 <input name="volume" type="range" min="0" max="1" step=".02" value="'+s.prefs.volume+'"></label><p class="saveText">'+(saved?'自动存档 · 从最近路标继续':'存储不可用 · 进度仅在当前页面有效')+'</p>'
    actions=close+button('roam','返回原漫游')+button('new','新游戏')
    break
   case 'confirm':
    title='从校门重新开始？'
    body='<p>这会替换本章的进度。已经下载的照片、原漫游和养成存档都会保留。</p>'
    actions=button('reset','从头开始')+close;break
   case 'offer':
    title='“我就在这里。”';body='<p>也可以到外廊蓝色纸翼处，沿栏杆横着投。</p>'
    actions=button('hand','当面递给他')+close;break
   case 'early':
    title='一张递来的纸条';body='<p>“你来得正好，试试从走廊另一头飞回来，我来接。”</p><blockquote>'+first+'</blockquote>';break
   case 'letter':
    body='<blockquote>'+first+'</blockquote><p>纸角画着一截三层栏杆。绕过镜子，穿过大堂，去石板小路上看看。</p>';break
   case 'sketch':
    title='“我总是站在镜头后面。”'
    body='<p>他把飞机递还给你，背面多了一张取景草图。</p>'+picture+'<p>“我先下去，你从东梯下来找我吧。”</p>';break
   case 'review':
    title=pic.ok?'九月 · 两人合影':'咦，旁边空了一块'
    body='<figure><img alt="刚拍下的校园合影" src="'+pic.image+'"><figcaption>'+(pic.ok?finalLine:'“等你站好，再来一张。”')+'</figcaption></figure>'
    actions=button('download','保存照片','ink')+button('photo','重拍')+(!pic.ok?button('auto','自动站位'):'')+button('resume','继续漫步')
    break
   default:
    title=hints[s.events.length]
    body=(s.ending?'<blockquote>'+finalLine+'</blockquote>':s.events.length?'<blockquote>'+first+'</blockquote>':'<p>雨停了。走过宁波路的校门，看看路面上那架橙色的纸飞机。</p>')+
     (s.events.length>=3?picture:s.events.length===2?'<p>从石板路东端右转，进三号楼东梯。向上两层，再沿外廊向西找红布。'+(mobile?'点「折翼」':'按 Q ')+'试试更快、下沉也更快的尖翼。</p>':s.events.length?'<p>方案一　站上院里石板路的纸翼，朝上升的叶子投。'+(mobile?'点「转向」':'按 T ')+'看向同学，半蓄力到满蓄力均可。</p><p>方案二　从石板路东头往南进东梯，每层折返。上三楼找蓝色纸翼，沿走廊横投。</p>':'')+controls
    if(pic?.ok)actions=button('show','回看照片')+actions
  }
  sheet.innerHTML='<small>宁波路 176 号　　 / 　　最后一架纸飞机</small><h2>'+title+'</h2>'+body+'<div class="choices">'+actions+'</div>'
  sheet.scrollTop=0
 }
 return {panel,prefs(p){div.classList.toggle('large',p.big);div.classList.toggle('still',p.still)},
  debug(b){show('#telemetry',b)},
  flash(){if(!div.classList.contains('still'))$('#blink').animate([{opacity:.75},{opacity:0}],400)},
  tell(t){write('#speak',t)},
  update(a){
   const {stage,photo,framing,s,h,cam,T,aim,sharp,charge,flight,target,here,prompt,t,observing,sinceTip,debug,lastResult,distance,history}=a
   div.classList.toggle('posing',!!photo)
   if(photo){
    const timer=photo.time
    write('#timer',timer===null?'取景':Number.isFinite(timer)?Math.ceil(timer)+'':'∞')
    const key=timer===null?'拖动构图 · 空格启动快门':framing?'已入画　'+(timer===Infinity?'按空格拍照':'看镜头！'):'按 W 远离相机，A / D 左右移动'
    const tip=timer===null?'拖动画面取景，点快门开始':photo.auto?'看镜头！':framing?(timer===Infinity?'已入画，点快门拍照':'已入画，看镜头！'):'向上推摇杆入画，左右微调'
    write('#taking',mobile?tip:key+'　 /　 X 自动站位')
   }
   write('#goal',hints[stage]+(a.runLock?' · 常跑':a.sprint>.45?' · 奔跑':''))
   const caption=h.x< -40&&t%1.34<.76?'〔远处 · 篮球落地〕':Math.abs(h.x+6)<4&&Math.abs(h.z+28)<7.3?'〔树叶沙沙向上〕':s.windows.length&&Math.abs(h.x+5)<3&&Math.abs(h.z+20)<3?'〔窗边 · 穿堂风〕':''
   show('#ambient',s.prefs.subtitles&&caption&&!photo)
   write('#ambient',caption)
   show('#speak',sinceTip>t)
   show('#sight',aim);$('#sight i').style.width=(100*charge)+'%'
   const usable=!!here&&(mobile?!a.charging&&!flight:!aim)
   show('#use',usable);write('#use',mobile?prompt:'E　'+prompt)
   const msg=flight?'R 召回　·　按住 V 跟机':stage===0?'WASD 移动　·　Shift 奔跑　·　X 常跑　·　F 锁定鼠标　·　T 转向':(sharp?'尖翼':'宽翼')+'　/　'+(aim?'长按左键蓄力，松开投出　·　Z 换肩':'右键瞄准　·　长按左键投出　·　T 看向目标')+(s.misses>=3?'　H 辅助'+(s.prefs.help?'开':'关'):'')
   const tip=!stage?'左摇杆推满奔跑 · 滑动屏幕转向':flight?'点召回取回纸飞机':aim?'按住投掷蓄力 · 松手飞出':stage===1?'点转向看路标 · 长按投掷':''
   write('#walkHint',observing?'↑ 上升风 · 跟着落叶的方向看':mobile?tip:msg)
   if(mobile)show('#walkHint',!usable&&(observing||!!tip&&(!stage||flight||aim||t<30)))
   const el=$('#compass')
   show('#compass',target&&!aim&&!photo&&!(mobile&&usable))
   if(target&&!el.hidden){
    const dest=new T.Vector3(target.x,target.y+(target.label==='三楼栏杆'?2.57:1.31),target.z)
    const d=dest.distanceTo(cam.position)
    dest.project(cam)
    if(dest.z>1){dest.x=dest.x>0?-2:2;dest.y=0}
    const off=Math.abs(dest.x)>.8||Math.abs(dest.y)>.66
    const margin=mobile?Math.min(28,7600/innerWidth):13
    el.style.left=Math.max(margin,Math.min(100-margin,50+dest.x*50))+'%'
    const top=mobile?Math.min(41,(innerHeight>innerWidth?22500:11000)/innerHeight):19
    el.style.top=Math.max(top,Math.min(mobile?60:70,50-dest.y*50))+'%'
    el.querySelector('i').style.transform='rotate('+(off?Math.atan2(-dest.y,dest.x)-Math.PI/2:0)+'rad)'
    write('#compass span',target.label+' · '+Math.round(Math.hypot(target.x-h.x,target.z-h.z,target.y-h.y))+' m')
   }
   if(debug)write('#telemetry','F'+(Math.floor(h.y/3.65)+1)+'  '+[h.x,h.y,h.z].map(n=>n.toFixed(2)).join(' / ')+'   '+(history.length>1?((history.at(-1)-history[0])/(history.length-1)).toFixed(1):'-')+' ms\n'+hints[stage]+' · '+(lastResult||'hand')+' · 镜头净距 '+distance.toFixed(2)+' m')
  }}
}

export function soundscape(prefs){
 let context,master,wind,traffic,pan,ball=0
 function volume(){if(master)master.gain.setTargetAtTime(prefs().volume,context.currentTime,.04)}
 function unlock(){
  if(!window.AudioContext)return
  if(context){if(context.state==='suspended')context.resume();volume();return}
  context=new AudioContext()
  master=context.createGain();master.connect(context.destination);volume()
  const buffer=context.createBuffer(1,context.sampleRate*2,context.sampleRate)
  const arr=buffer.getChannelData(0)
  for(let j=0;j<arr.length;j++)arr[j]=Math.random()*2-1
  const noise=hz=>{
   const src=context.createBufferSource(),tone=context.createBiquadFilter(),gain=context.createGain()
   src.buffer=buffer;src.loop=true;tone.type='bandpass';tone.frequency.value=hz
   gain.gain.value=0;src.connect(tone);tone.connect(gain);gain.connect(master);src.start();return gain
  }
  wind=noise(1550);traffic=noise(175)
  pan=context.createStereoPanner();pan.connect(master)
 }
 function cue(id,upper=false){
  if(!master)return
  const notes={catch:[1540,784,1046],end:[523,659,784,988,1046],upper:[587,698,880],foot:[96],paper:[1350,1860],tick:[740],shutter:[1830,250],ball:[121]}[id]
  notes.forEach((n,j)=>{
   const start=context.currentTime+j*(id==='paper'||id==='shutter'?.047:.142)
   const o=context.createOscillator(),a=context.createGain(),short=['foot','ball','paper','shutter'].includes(id)
   o.type=id==='paper'||id==='shutter'?'triangle':'sine'
   o.frequency.setValueAtTime(n,start)
   if(short)o.frequency.exponentialRampToValueAtTime(n*.38,start+.1)
   a.gain.setValueAtTime(.0001,start);a.gain.exponentialRampToValueAtTime(id==='ball'?.33:.16,start+.007)
   a.gain.exponentialRampToValueAtTime(.0001,start+(short?upper?.33:.127:.67))
   o.connect(a);a.connect(id==='ball'?pan:master);o.start(start);o.stop(start+.75)
  })
 }
 return {unlock,volume,cue,quiet(){if(master)master.gain.setTargetAtTime(0,context.currentTime,.1)},
  update(t,h,yaw,w){
   if(!context)return
   wind.gain.setTargetAtTime(.014+Math.abs(w[1])*.026+Math.abs(w[2])*.042,context.currentTime,.14)
   traffic.gain.setTargetAtTime(Math.max(0,-h.x-40)*.005,context.currentTime,.22)
   if(h.x< -40&&t>ball){
    ball=t+1.34;pan.pan.value=Math.sin(yaw)*.78;cue('ball')
   }
  }}
}
