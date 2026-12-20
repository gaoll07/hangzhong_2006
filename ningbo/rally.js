// The static court is still rendered by Three. Project the moving shuttle into the
// same pinhole view on a transparent canvas, so low-end phones only redraw the rally.
export function volley(canvas,view,ui,done){
 const c=canvas.getContext('2d')
 const clamp=(n,l,h)=>Math.min(h,Math.max(l,n))
 const {sin,cos,PI}=Math
 let round=0,hits=0,raf,prev=0,elapsed=0,follow=0,hit=false,active=true,progress=0,stage=0
 let w,h,scale,lens,pitch,side
 const xyz=(x,y,z)=>{
  const dy=y-1.62,d=Math.max(.1,z*cos(pitch)+dy*sin(pitch))
  return [w*.5+x*lens/d,h*.5-(dy*cos(pitch)-z*sin(pitch))*lens/d,lens/d]
 }
 function shape(list,color,edge='',width=1){
  c.beginPath()
  list.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
  if(color){c.closePath();c.fillStyle=color;c.fill()}
  if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
 }
 function shuttle(t){
  const b=t*t
  // Perspective slows the incoming shot at a distance. Approximate drag on descent.
  const z=13.65-17*t+4.54*b
  const x=(1-t)*.91*side+t*.19*side
  const y=2.19+4.2*t-5.06*b
  const [a,f,k]=xyz(x,y,z),[u,v]=xyz(x-.072*side,y+.42-.98*t,z-1)
  const angle=Math.atan2(v-f,u-a)
  c.save();c.translate(a,f);c.rotate(angle+(hit&&follow>0?PI:0));c.scale(Math.max(1.17,k*.023),Math.max(1.17,k*.023))
  c.lineJoin='round'
  shape([[-.32,-.54],[-3.47,-1.79],[-3.47,1.79],[-.32,.54]],'#fffcec','#37565a',.105)
  for(let i=-3;i<=3;i++)shape([[-.53,i*.14],[-3.6,i*.53]],null,'#b7c6c7',.125)
  shape([[-2.6,-1.43],[-2.6,1.43]],null,'#e2dfc8',.19)
  shape([[-.3,-.63],[-.65,-.68],[-.65,.68],[-.3,.63]],'#258559')
  c.beginPath();c.arc(.1,0,.72,0,PI*2);c.fillStyle='#fff8c8';c.fill();c.lineWidth=.12;c.strokeStyle='#664f3c';c.stroke();c.restore()
 }
 function racket(t){
  const size=Math.min(h,w*1.32)
  const swing=follow>0?Math.sin(Math.min(1,(.42-follow)/.36)*PI):0
  const x=w*.5+side*Math.min(w*.34,size*.36)*(1-.67*swing)
  const y=h*(.51-.22*swing-.022*t)
  c.save();c.translate(x,y);c.scale(size/795,size/795)
  c.rotate(-side*(.27+swing*.88))
  c.lineCap='round'
  shape([[0,95],[0,440]],null,'#20313a',9)
  shape([[0,112],[0,392]],null,'#e1e3d0',4)
  shape([[0,299],[0,440]],null,'#2b5673',23)
  c.beginPath();c.ellipse(0,0,78,101,0,0,2*PI)
  c.strokeStyle='#17232b';c.lineWidth=10;c.stroke()
  c.strokeStyle='#d25332';c.lineWidth=6;c.stroke()
  c.clip()
  for(let i=-10;i<=10;i++){
   shape([[-82,i*10],[82,i*10]],null,'#f6fbddea',1.25)
   shape([[i*10,-104],[i*10,104]],null,'#f6fbddea',1.25)
  }
  c.restore()
 }
 function label(){
  ui.tally.textContent='第 '+(round+1)+' / 5 球　·　已接 '+hits+' 球'
 }
 function loop(now){
  if(!active)return
  const dt=prev?clamp((now-prev)/1000,0,.065):0;prev=now
  if(w!==innerWidth||h!==innerHeight){
   w=innerWidth;h=innerHeight;scale=Math.min(devicePixelRatio,1.5)
   canvas.width=w*scale;canvas.height=h*scale
   c.scale(scale,scale)
  }
  const camera=view()
  pitch=camera.pitch;lens=.5*h/Math.tan(camera.fov*PI/360)
  c.clearRect(0,0,w,h)
  side=[1,-1,-1,1,-1][round]
  if(follow>0){
   follow-=dt
   if(follow<=0){
    if(++round===5){active=false;done(hits);return}
    elapsed=0;hit=false;label()
   }
  }else if(!document.hidden)elapsed+=dt
  progress=(elapsed/(1.95-.128*round))%1.19
  const flying=progress<=1.03
  let t=progress
  if(follow>0)t=hit?Math.max(0,stage-(.42-follow)*2.15):Math.min(1.18,stage+(.42-follow)*1.52)
  if((flying||follow>0)&&t<=1.13)shuttle(t)
  racket(t)
  ui.marker.style.left=(Math.min(progress,1)*100)+'%'
  const ready=progress>=.739&&progress<=.986
  ui.button.textContent=follow>0?(hit?'接到了！':'挥空了'):(ready?'现在挥拍！':'挥拍　SPACE')
  ui.button.classList.toggle('ready',ready)
  raf=requestAnimationFrame(loop)
 }
 label();raf=requestAnimationFrame(loop)
 return {
  swing(){
   if(!active||follow>0)return
   hit=progress>=.739&&progress<=.986
   if(hit)hits++
   stage=progress;follow=.42
  },
  stop(){active=false;cancelAnimationFrame(raf)}
 }
}
