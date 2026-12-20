const {sin}=Math
// Small pixel drawings in a shared local coordinate space.
export const ink='#192344',white='#fff7dc',navy='#2d4261',gold='#ffbe31'
let c
export function pen(ctx){c=ctx;c.imageSmoothingEnabled=false}
export function r(x,y,w,h,color){
 c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
}
export function box(x,y,w,h,fill,line=ink,s=1){
 r(x,y,w,h,line);r(x+s,y+s,w-s*2,h-s*2,fill)
}
export function oval(x,y,w,h,color){
 for(let i=-h+1;i<h;i++){
  const a=Math.round(w*Math.sqrt(1-i*i/(h*h)))
  r(x-a,y+i,a*2+1,1,color)
 }
}
export function line(x,y,u,v,color,s=1){
 const n=Math.ceil(Math.hypot(u-x,v-y))
 for(let j=0;j<=n;j++)r(x+(u-x)*j/(n||1),y+(v-y)*j/(n||1),s,s,color)
}
export function label(t,x,y,size,color,edge='',align='center'){
 c.textAlign=align;c.textBaseline='middle';c.font='900 '+size+'px "Microsoft YaHei", "Noto Sans CJK SC", sans-serif'
 if(edge){c.strokeStyle=edge;c.lineWidth=2;c.lineJoin='round';c.strokeText(t,Math.round(x),Math.round(y))}
 c.fillStyle=color;c.fillText(t,Math.round(x),Math.round(y))
}
export function stamp(x,y,fn,flip=1,s=1){
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(flip*s,s);fn();c.restore()
}
function grid(data,colors,x,y){
 for(let j=0;j<data.length;j++){
  const row=data[j]
  for(let i=0;i<row.length;i++)if(colors[row[i]])r(i+x,j+y,1,1,colors[row[i]])
 }
}
const hair=[
 '       ***   **       ',
 '     **bbb****b*      ',
 '    *bbddddddbbb**    ',
 '  **bdddhhddddddbb*   ',
 '  *bddhhhddddddhdbb*  ',
 ' *bddhdhddddhdddhdhb* ',
 ' *bddbdddddddddhdhdb* ',
 '*bbdbdddbdddbddddddb* ',
 '*bdbdbbbddbbbdddbddb* ',
 '*bbdbbbbd*bbbddbbbbb* ',
 ' *bbbbbb*oo*bb*o**bb* ',
 ' *bbbbbb*sss*bssoo**  ',
 ' *bbboob*ssss*sssss*  ',
 '*bbb*so*ss**ssss**s*  ',
 ' ***booss*wwssss*ws*  ',
 '  *bbb*ss*acssss*as*  ',
 '  *bbb*ss***ssss**s*  ',
 '   *bb*spppsssssspp*  ',
 '    **oossssss*sss*   ',
 '      **ooossssss*    ',
 '        *********     ']
const girlHair=[
 '       ***            ',
 '     **ddd*****       ',
 '  * *dddhhddddb**     ',
 ' *b*dddhhhhdddhdb**   ',
 ' *bdddhdhddddddhddb*  ',
 '*bdddhhdddddddddhhb*  ',
 '*bddhddbdddbdddddhd*  ',
 '*bbdddbdddbbddbddddb* ',
 ' *bbdbbdbbbbbdbbdddb* ',
 ' *bbbdbbdd*bdb*bbddb* ',
 ' *bbbbbdb*o*b*so*bbb* ',
 ' *bbbbbdb*ss*sssoo**  ',
 ' *bbbbbdb*sssss**ss*  ',
 ' *bbbbbdb***ssss***s* ',
 ' *bbbbbdb*wwsssss*ws* ',
 ' *bbbdbbb*acsssss*as* ',
 ' *bbbdbbb***sssss**s* ',
 ' *bbdbbbpppssswssspp* ',
 ' *bbb*bboosssss*sss*  ',
 ' *bb***boooossssss*   ',
 '  **  **b*********    ']
const palettes=[
 {'*':ink,b:'#242951',d:'#344577',h:'#5e78a6',o:'#e08e65',s:'#ffd19b',w:'#fffcec',p:'#fa8670',a:'#17638b',c:'#2d618d'},
 {'*':'#361e39',b:'#612943',d:'#9c4351',h:'#df745b',o:'#e78f70',s:'#ffdaac',w:'#fffcec',p:'#ff8877',a:'#ab5c3e',c:'#b85746'}
]
export function person(x,y,t,kind=0,dir=1,mood='idle',s=1,shine=false){
 const girl=kind===1,move=mood==='run',air=mood==='rise'||mood==='fall',blink=t%4>3.87
 const sway=move?Math.sin(t*10):0,bob=air?0:move?Math.abs(sway)*2:Math.sin(t*3)>.3?1:0
 const blue=shine?'#db7625':'#3265bc',bright=shine?'#ffc534':'#5298ed',dark=shine?'#9c4231':'#233a79'
 const colors=palettes[kind]
 stamp(x,y,()=>{
  function leg(rear){
   const d=rear?-1:1
   const dx=air?(rear?-6:6):move?d*sway*6:d*3
   const rise=air?(rear?1:4):move?Math.max(0,-d*sway*4):0
   line(-2,-11-bob,dx-2,-5-rise,ink,5);line(-1,-11-bob,dx-1,-5-rise,rear?dark:blue,3)
   line(0,-10-bob,dx,-5-rise,rear?blue:'#bdeaff')
   box(dx-2,-4-rise,7,5,ink);r(dx-1,-4-rise,4,2,white);r(dx-1,-2-rise,5,1,'#98cfdf')
  }
  leg(true);leg(false)
  stamp(0,-bob,()=>{
   const elbow=move?-sway*5:air?5:1
   line(2,-21,3+elbow,-16-(move?3:0),ink,5);box(4+elbow,-18-(move?3:0),5,5,'#ffc68d')
   box(-7,-22,13,13,dark);r(-5,-22,10,9,white);r(-5,-16,10,3,blue)
   r(2,-21,1,9,'#64b2ff');r(3,-18,2,2,'#f55841')
   box(-10,-21,5,12,'#e26935');box(-12,-19,6,10,'#f2862d');r(-11,-18,3,2,'#ffca54')
   r(-10,-14,2,2,white)
   const dx=move?-2+5*sway:air?-8:-6
   line(-6,-21,dx-2,-16,ink,6);line(-5,-20,dx-1,-15,bright,4);line(-5,-20,dx-1,-15,white,2)
   box(dx-2,-14-(move&&sway>0?3:0),5,5,'#ffc68d')
   r(-4,-21,9,3,blue);r(-5,-21,7,1,bright)
   stamp(move?2:0,-39,()=>{
    if(girl){
     const bend=move?-5:0
     oval(-12,7,5,6,ink);oval(-12,7,4,5,colors.d)
     line(-15,8,-16+bend,15+Math.sin(t*7)*2,ink,6)
     line(-14,8,-15+bend,15+Math.sin(t*7)*2,colors.b,4)
     box(-12,4,5,5,'#ff5a49')
    }
    grid(girl?girlHair:hair,colors,-10,0)
    if(girl){r(-7,9,5,2,'#ffc752');r(-5,8,2,4,white)}
    if(blink)for(const z of [0,6]){r(z-1,13,4,4,colors.s);r(z-1,15,3,1,ink)}
   })
  })
 },dir,s)
}
export function glint(x,y,n=3,col=white){
 r(x-n,y,n*2+1,1,col);r(x,y-n,1,n*2+1,col)
 if(n>=3)r(x-1,y-1,3,3,col)
}
export function star(x,y,s=1,active=true){
 stamp(x,y,()=>{
  const rows=[1,2,2,3,3,4,10,11,10,9,8,7,6,7,7,8,8,8,8,7]
  for(let i=0;i<rows.length;i++){
   const a=rows[i],gap=Math.max(0,(i-15)*1.6)
   r(-a,i-10,a-gap+1,1,ink);r(gap,i-10,a-gap+1,1,ink)
  }
  for(let i=2;i<18;i++){
   const a=Math.min(rows[i]-1,rows[i-1]+1,rows[i+1]),gap=Math.max(0,(i-14)*2)
   const color=active?(i<7?'#fff594':i<13?'#ffd234':'#ff9624'):'#506087'
   r(-a,i-10,a-gap+1,1,color);r(gap,i-10,a-gap+1,1,color)
  }
  if(active){
   r(-2,-5,2,3,'#fff');r(-6,-3,5,2,'#fff')
   r(-3,-1,2,4,'#8a4f38');r(2,-1,2,4,'#8a4f38')
  }
 },1,s)
}
export function note(x,y,s=1){
 stamp(x,y,()=>{
  box(0,-7,4,12,'#ffc01d');box(1,-7,6,5,'#ffba21')
  r(1,-6,4,1,'#fff9c4');oval(-1,4,5,5,ink);oval(-1,4,4,4,'#ff932e')
  oval(-1,3,4,3,'#ffdb35');r(-3,2,3,2,white)
 },1,s)
}
export function plane(x,y,d=1,s=1){
 stamp(x,y,()=>{
  for(let i=0;i<23;i++){
   let h=Math.round((23-i)*.35)
   r(i-11,-h-i*.16,1,h*2+1,ink)
   if(i&&i<20){
    r(i-11,1-h-i*.16,1,h*2-1,'#ffd143')
    r(i-11,1-h-i*.16,1,h,white)
    r(i-11,-i*.16,1,1,'#ce5a28')
   }
  }
 },d,s)
}
export function ball(x,y){
 oval(x,y,10,11,ink);oval(x,y,9,10,'#b64f32');oval(x-1,y-2,8,8,'#ff8436')
 r(x-8,y-1,17,2,'#633448');r(x-1,y-9,2,19,'#633448')
 for(const s of [-1,1])for(let i=-7;i<=7;i++)r(x+s*(5+i*i*.067),y+i,1,1,'#633448')
 r(x-5,y-7,3,2,'#ffdb70')
}
export function foe(e,t){
 const angry=(x,y)=>{
  for(const s of [-1,1]){
   r(x+3*s-2,y,5,5,white);r(x+2*s-1,y+1,2,4,ink)
   line(x+5*s-1,y-2,x+s-1,y,ink,2)
  }
 }
 stamp(e.x,e.y,()=>{
  if(e.kind==='ball'){ball(0,-10);angry(0,-12);return}
  if(e.kind==='test'){
   for(const s of [-1,1]){
    const y=-12+Math.sin(t*13)*4
    line(5*s,-15,14*s,y-5,ink,5);line(5*s,-14,14*s+1,y-4,white,3)
   }
   box(-9,-21,18,21,'#eefaff');r(-7,-19,8,1,'#5e90af')
   r(-7,-17,11,1,'#5e90af');r(4,-20,4,4,'#f56449')
   angry(0,-13);r(-3,-5,6,2,'#ed5842');return
  }
  const d=sin(t*15)*2
  box(-8,-6+d,6,6,navy);box(2,-6-d,6,6,navy)
  box(-12,-16,24,13,'#ad3861');box(-11,-18,22,10,'#f35461')
  r(-9,-17,18,2,'#ffac79');r(-10,-7,20,3,'#554a80')
  angry(0,-13)
 })
}
export function clockwork(x,y,t,warning){
 stamp(x,y,()=>{
  for(const s of [-1,1]){
   line(10*s,-10,16*s,-4,ink,4);box(s*16-4,-6,10,6,navy)
   stamp(s*14,-39,()=>{
    oval(0,0,10,8,ink);oval(0,-1,8,6,warning?white:'#ff684a')
    r(-4,-5,7,2,'#ffc46f');r(-10,2,20,3,ink)
   },s)
  }
  box(-3,-47,6,8,gold);box(-6,-50,12,5,'#ff633f')
  oval(0,-23,23,23,ink);oval(0,-23,21,21,'#e75148')
  oval(0,-24,20,19,warning?'#fff5b5':'#ff8654');oval(0,-23,17,17,ink);oval(0,-23,15,15,white)
  for(let i=0;i<12;i++)r(13*Math.sin(i*Math.PI/6)-1,-24+13*Math.cos(i*Math.PI/6),2,2,'#ac7057')
  for(const s of [-1,1]){
   r(s*6-2,-25,5,7,ink);r(s*6,-23,2,3,'#ff4736')
   line(s*10-1,-31,s*2-1,-26,ink,3)
  }
  line(0,-24,sin(t*3)*11,-24-Math.abs(Math.cos(t*3))*11,'#d73b45',2)
  r(-5,-16,10,3,ink);r(-3,-16,6,1,white)
  if(warning){r(-2,-66,5,9,'#ff522c');r(-2,-55,5,3,'#ff522c')}
 })
}
