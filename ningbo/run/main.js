import {ticket} from './ticket.js'
import {race,step} from './engine.js'
import {tracks} from './tracks.js'
import {painter} from './paint.js'
import {pen,star,note,person} from './sprites.js'
import {audio} from './sound.js'
const $=s=>document.querySelector(s)
const pad=$('#pad'),panel=$('#panel'),view=painter($('#field')),sound=audio()
const touch=navigator.maxTouchPoints||matchMedia('(any-pointer:coarse)').matches
const icons={
 left:'M20 2 7 12l13 10V2z',right:'M5 2v20l13-10L5 2z',jump:'M2 13 12 2l10 11h-6v9H8v-9z',
 dash:'M2 3l8 9-8 9h6l8-9-8-9z M12 3l8 9-8 9h5l7-9-7-9z',pause:'M4 3h6v18H4zM14 3h6v18h-6z',
 levels:'M2 2h8v8H2zM14 2h8v8h-8zM2 14h8v8H2zM14 14h8v8h-8z',
 heart:'M1 5h3V2h6v3h4V2h6v3h3v8h-3v3h-3v3h-3v3h-4v-3H7v-3H4v-3H1z',
 sound:'M1 8h5l7-6v20l-7-6H1zM16 7h2v2h2v6h-2v2h-2v-3h2v-4h-2zM19 3h2v2h2v14h-2v2h-2v-3h2V6h-2z',
 mute:'M1 8h5l7-6v20l-7-6H1zM15 7h2l2 3 2-3h2v2l-2 3 2 3v2h-2l-2-3-2 3h-2v-2l2-3-2-3z'
}
const icon=(k,color='currentColor')=>'<svg aria-hidden="true" style="color:'+color+'" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'
for(const el of pad.children){
 const k=el.dataset.key
 el.innerHTML=icon(k)+(k==='jump'?'<span>跳跃</span>':k==='dash'?'<span>冲刺</span>':'')
}
$('#pause').innerHTML=icon('pause')
$('[data-act=levels]').innerHTML=icon('levels')+'选关'
const memory='hz.run.v1'
let saved=true
const data={hero:0,run:false,muted:false,open:0,stars:[0,0,0,0,0,0],times:[],points:[]}
try{
 const raw=JSON.parse(localStorage.getItem(memory))
 if(raw&&Array.isArray(raw.stars)&&raw.stars.length===6&&Number.isInteger(raw.open)&&raw.open>=0&&raw.open<=6)Object.assign(data,raw)
}catch{saved=false}
function save(){try{localStorage.setItem(memory,JSON.stringify(data))}catch{saved=false}}
function audioSetting(){
 sound.enable(!data.muted)
 $('#sound').innerHTML=icon(data.muted?'mute':'sound')
 $('#sound').setAttribute('aria-label',data.muted?'打开声音':'关闭声音')
}
const count=m=>(m&1)+((m&2)>>1)+((m&4)>>2)
const collected=()=>data.stars.reduce((s,m)=>s+count(m),0)
const special=()=>collected()===18
const two=n=>String(n).padStart(2,'0')
const seconds=t=>t.toFixed(1)+' 秒'
const write=(s,t)=>{const el=$(s);if(el.textContent!==t)el.textContent=t}
function rating(canvas,mask){
 const ctx=canvas.getContext('2d')
 pen(ctx);ctx.clearRect(0,0,canvas.width,canvas.height)
 for(let i=0;i<3;i++)star(13+i*26,11,1,mask&(1<<i))
}
function face(){
 const el=$('#face'),ctx=el.getContext('2d')
 pen(ctx);ctx.clearRect(0,0,el.width,el.height);person(14,40,0,data.hero)
}
pen($('#music').getContext('2d'));note(7,9)
function title(){
 const n=Math.min(5,data.open)
 $('#start').innerHTML=icon('right')+(!data.open?'开始闯关':data.open===6?'再跑一轮':'继续第 '+(n+1)+' 关')
 $('#homeHint').textContent=touch?'左右移动 · 二段跳 · 纸翼冲刺':'← → 移动　空格二段跳　X 冲刺　Enter 开始'
 if(data.open===6)$('#homeHint').textContent='放学铃已响  ·  '+collected()+' / 18 星章'+(special()?'  ·  金色校服已解锁':'')
 face()
}
let g=null,state='home',overlay='',anim=0,clock=performance.now(),acc=0,endDelay=0,headline='',until=0
let prevHp=-1,prevStars=-1,prevStage=''
let queuedJump=false,queuedDash=false
const keys=new Set(),pointers=new Map()
const held=k=>keys.has(k)||[...pointers.values()].includes(k)
function pulse(key){
 if(key==='jump')queuedJump=true
 else if(key==='dash')queuedDash=true
}
function clear(){
 keys.clear();pointers.clear();queuedDash=queuedJump=false
 for(const e of pad.children)e.classList.remove('held')
}
function display(){
 const home=state==='home'
 $('#home').hidden=$('#homeHint').hidden=$('#help').hidden=!home
 $('#hud').hidden=$('#pause').hidden=$('#tip').hidden=home
 pad.hidden=!touch||state!=='play'||!!overlay
 $('#shade').hidden=!overlay
 $('#screen').inert=!!overlay
 if(home)title()
 clear();acc=0;clock=performance.now()
}
function toast(msg,d=1.6){headline=msg;until=g.time+d}
function event(k,x,y,v){
 view.event(k,x,y,v)
 sound.cue(k,v)
 if(k==='save')toast('存档旗点亮 · 体力回满')
 if(k==='star')toast('星章  '+count(g.stars)+' / 3')
 if(k==='back')toast(g.checkpoint?'从存档旗继续':'再来一次！')
 if(k==='boss')toast('拖堂闹钟来了，冲刺撞它！',2)
 if(k==='break')toast('闹钟敲响了！跑到终点',4)
 if(k==='win'){
  state='finish';endDelay=.64;clear();pad.hidden=true
  const n=g.map.n
  data.open=Math.max(n+1,data.open)
  data.stars[n]|=g.stars;data.times[n]=Math.min(data.times[n]||Infinity,g.time)
  data.points[n]=Math.max(data.points[n]||0,g.points)
  save()
 }
}
function start(n){
 if(n<0||n>5||n>data.open)return
 g=race(n,event);state='play';overlay='';until=0;endDelay=0
 prevHp=prevStars=-1;prevStage=''
 view.event('back',52,224)
 toast(data.run?'自动跑开启 · 暂停可关闭':tracks[n][1],n?3:2.4)
 display();hud();sound.cue('start')
}
function home(){state='home';overlay='';g=null;display()}
function hud(){
 if(!g)return
 const {p,time,map,stars,melody,boss}=g,n=map.n
 if(prevHp!==p.hp){
  $('#hp').innerHTML=[0,1,2].map(i=>icon('heart',i<p.hp?'#ff5350':'#5a6183')).join('')
  prevHp=p.hp
 }
 if(prevStars!==stars){rating($('#stars'),stars);prevStars=stars}
 const stage=boss?'拖堂闹钟 '+('♥'.repeat(boss.hp)):'<b>0'+(n+1)+'</b>'+tracks[n][0]
 if(stage!==prevStage){$('#stage').innerHTML=stage;prevStage=stage}
 write('#clock',Math.floor(time/60)+':'+two(Math.floor(time)%60))
 write('#notes',two(melody));write('#score',String(g.points).padStart(5,'0'))
 $('#bar i').style.width=(boss?100*boss.hp/3:Math.min(100,100*p.x/map.end))+'%'
 $('#bar i').style.background=boss?'#ff5f50':'#57e7b0'
 const ctrl=touch?'左手方向 · 右手跳跃 / 冲刺':'A D 移动 · 空格二段跳 · X 冲刺 · Esc 暂停'
 const guide=boss?'冲刺撞钟或从上方踩它':n===0&&p.x<431?(touch?'按住 → 跑，连按两次跳跃':'按住 → 跑，连按两次空格'):n===0&&p.x<985?'跳起踩怪，或直接冲刺撞开':p.cd>0?'纸翼充能中…':data.run&&!boss?'自动跑 · 按 ← 回头':ctrl
 write('#tip',time<until?headline:guide)
 $('[data-key=dash]').classList.toggle('cool',p.cd>0)
}
const btn=(action,text,theme='')=>'<button class="'+theme+'" data-act="'+action+'">'+text+'</button>'
const starsEl=m=>'<canvas class="rating" width="78" height="22" data-stars="'+m+'"></canvas>'
function pop(which){
 if(!which){overlay='';display();return}
 overlay=which
 const n=g?.map.n||0
 let heading='',body='',buttons='',tag='遵义航天中学　/　2006'
 if(which==='help'){
  heading='放学铃去哪儿了？'
  body='<p>拖堂闹钟偷走了放学铃！穿过老校区，在主席台敲响它。</p><div class="how"><p><b>奔跑</b>　'+(touch?'左手按住方向，右手点跳跃。':'方向键或 A / D 移动，空格或 W 跳跃。')+'长按跳得更高，空中还能再跳一次。</p><p><b>纸翼</b>　'+(touch?'点冲刺':'按 X 或 Shift')+'变成纸飞机，能撞开敌人、飞过沟。也可以从上方踩怪借力。</p><p><b>收集</b>　十个音符回一颗心。每关三枚星章，集齐十八枚解锁金色校服。</p><p><b>存档</b>　碰到小旗回满体力，本局可从旗子复活。到终点保存最快时间和星章。</p></div>'
  buttons=btn('close','知道了','sun')+'<a href="./PaperFlight.html">3D 冒险</a><a href="./Zunyi2006.html">校园漫游</a>'
 }else if(which==='levels'){
  heading='选择关卡'
  tag='星章　'+collected()+' / 18　 ·　'+(special()?'已获得金色校服':'集齐解锁金色校服')
  body='<div id="levels">'+tracks.map(([name,,,par],i)=>'<button data-act="play'+i+'" '+(i>data.open?'disabled':'')+'><span><b>0'+(i+1)+'</b> '+name+'</span>'+starsEl(data.stars[i])+'<small>'+(i>data.open?'通过前一关解锁':data.times[i]?(data.times[i]<=par?'闪电达成 · ':'最佳 ')+seconds(data.times[i]):'挑战 '+par+' 秒')+'</small></button>').join('')+'</div>'
  buttons=btn('home','返回首页')+(data.open?btn('ticket','保存战绩卡','sun'):'')
 }else if(which==='pause'){
  heading=tracks[n][0];tag='第 '+(n+1)+' 关　 ·　 已暂停'
  body='<p>'+tracks[n][1]+'</p><p>本关星章 '+count(g.stars)+' / 3　 ·　 用时 '+seconds(g.time)+'</p>'
  body+='<p>自动跑会一直往右，决战时自动停用。</p>'
  buttons=btn('close','继续','sun')+btn('run','自动跑 · '+(data.run?'开':'关'),'sky')+btn('again','重新开始')+btn('levels','选关')+btn('home','首页')
 }else if(which==='finish'){
  tag=tracks[n][0]+'　 ·　 '+(n===5?'全六关通关':'闯关成功')
  heading=n===5?'叮铃铃，放学啦！':'第 '+(n+1)+' 关完成！'
  body=starsEl(g.stars)+'<p>纪念品　'+tracks[n][2]+'</p><p>'+seconds(g.time)+'　·　'+g.points+' 分　·　'+(g.time<=tracks[n][3]?'闪电达成':'挑战 '+tracks[n][3]+' 秒')+'</p><p>最快 '+seconds(data.times[n])+'　·　总星章 '+collected()+' / 18</p>'
  if(n===5)body+='<p>吴杰收起《体坛周报》，李兴龙抱起篮球。<br>丁彦超在门口喊你，一起回家吧！</p>'
  if(special())body+='<p>收集完成！金色校服已解锁。</p>'
  buttons=(n<5?btn('next','下一关 ›','sun'):btn('ticket','保存战绩卡','sun')+btn('home','回到校门'))+btn('again','再跑一次')+btn('levels','选关')
 }
 panel.innerHTML='<div class="eyebrow">'+tag+'</div><h2>'+heading+'</h2>'+body+(saved?'':'<small>存储不可用，进度仅本页有效。</small>')+'<div class="actions">'+buttons+'</div>'
 for(const el of panel.querySelectorAll('[data-stars]'))rating(el,+el.dataset.stars)
 display();panel.scrollTop=0
}
function act(k){
 if(!data.muted)sound.activate()
 if(k==='sound'){
  data.muted=!data.muted
  if(!data.muted)sound.activate()
  audioSetting();save();sound.cue('note');return
 }
 if(k==='ticket'){ticket(data,collected());return}
 if(k==='run'){data.run=!data.run;save();pop('pause');return}
 if(k==='start')start(data.open%6)
 else if(k==='switch'){data.hero=1-data.hero;save();face();sound.cue('note')}
 else if(k==='home')home()
 else if(k==='again')start(g.map.n)
 else if(k==='next')start(g.map.n+1)
 else if(k.startsWith('play'))start(+k.slice(4))
 else if(k==='close')pop('')
 else if(k==='pause'&&state==='play')pop('pause')
 else if(k==='levels'||k==='help')pop(k)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]')
 if(b&&!b.disabled){b.blur();act(b.dataset.act)}
})
pad.onpointerdown=e=>{
 const b=e.target.closest('[data-key]')
 if(!b||e.button!==0||state!=='play'||overlay)return
 e.preventDefault()
 b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,b.dataset.key)
 pulse(b.dataset.key);b.classList.add('held')
}
pad.onpointermove=e=>{
 const old=pointers.get(e.pointerId)
 if(old!=='left'&&old!=='right')return
 const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-key]')
 if(b&&['left','right'].includes(b.dataset.key)&&old!==b.dataset.key){
  pointers.set(e.pointerId,b.dataset.key)
  $('[data-key='+old+']').classList.toggle('held',held(old));b.classList.add('held')
 }
}
function release(e){
 const k=pointers.get(e.pointerId)
 if(!k)return
 pointers.delete(e.pointerId)
 if(!held(k))$('[data-key='+k+']').classList.remove('held')
}
for(const name of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(name,release)
pad.oncontextmenu=e=>e.preventDefault()
const bindings={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyW:'jump',ArrowUp:'jump',Space:'jump',KeyX:'dash',ShiftLeft:'dash',ShiftRight:'dash'}
addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return
 const key=bindings[e.code]
 if(e.target.closest('button,a')&&['Space','Enter'].includes(e.code))return
 if(key)e.preventDefault()
 if(e.repeat)return
 if(e.code==='Escape'||e.code==='KeyP'){
  if(overlay==='finish'||overlay==='levels')home()
  else if(overlay)pop('')
  else if(state==='play')pop('pause')
  return
 }
 if(e.code==='Enter'){
  if(overlay==='finish')act(g.map.n<5?'next':'home')
  else if(overlay==='pause'||overlay==='help')pop('')
  else if(!overlay&&state==='home')act('start')
  return
 }
 if(key&&!overlay&&state==='play'){keys.add(key);pulse(key)}
})
addEventListener('keyup',e=>keys.delete(bindings[e.code]))
function blur(){clear();if(!overlay&&state==='play')pop('pause')}
addEventListener('blur',blur)
document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()})
addEventListener('resize',()=>{clear();view.resize();view.paint(g,data.hero,anim,0,special())})
function frame(now){
 const dt=Math.min(.09,Math.max(0,(now-clock)/1000));clock=now
 if(!overlay){
  anim+=dt
  if(state==='play'){
   sound.music(g.map.n,!!g.boss)
   acc+=dt
   const dir=held('left')?-1:held('right')||data.run&&!g.boss?1:0
   const input={dir,held:held('jump'),jump:queuedJump,dash:queuedDash}
   while(acc+1e-9>=step&&!g.won){
    g.tick(step,input);acc-=step
    input.jump=queuedJump=false;input.dash=queuedDash=false
   }
   hud()
  }
  view.paint(g,data.hero,anim,dt,special())
  if(state==='finish'){endDelay-=dt;if(endDelay<=0)pop('finish')}
 }
 requestAnimationFrame(frame)
}
audioSetting();display();requestAnimationFrame(frame)
