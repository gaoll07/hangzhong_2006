// Face atlas. The front of each head projects to one tile without a seam at the nose.
// Coordinates in the drawings are 1/1600 m. Skin tone, lid, brow and iris vary by role.
export const looks={
 pilot:   [0x222441,0x585d99,0x304b8f,'#157da1','#7bfff3',0],
 camera:  [0x623644,0xb76550,0x245673,'#ba531e','#ffe284',1],
 books:   [0x36233f,0x79516a,0x384b94,'#ac4738','#ffc455',2],
 racket:  [0x28324a,0x49718b,0x24538b,'#2b8b88','#95fdda',3],
 captain: [0x242946,0x53608b,0x354383,'#5557a0','#bcbfff',4],
 sports:  [0x613630,0xc56b42,0x285596,'#975525','#ffcd79',5],
 jazz:    [0x40314c,0x805884,0x393b85,'#8552ac','#f9a4e3',6],
 plum:    [0x452748,0x9d5883,0x524889,'#8e3d88','#ff96b4',7],
 sky:     [0x242c49,0x586d9b,0x295887,'#4261ad','#8bfeff',8],
 maple:   [0x723c3b,0xc87553,0x394b86,'#357b63','#baf898',9],
 guard:   [0x29283a,0x66617b,0x242e46,'#62403a','#cf9860',10],
 clerk:   [0x493442,0x8b5a50,0x236d65,'#773d29','#fac476',11]
}
export function paintFaces(texture){
 return texture(2048,2048,c=>{
  const oval=(x,y,w,h,color,r=0)=>{
   c.beginPath();c.ellipse(x,y,w,h,r,0,Math.PI*2);c.fillStyle=color;c.fill()
  }
  function ink(path,color,width){
   const shape=new Path2D(path)
   if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke(shape)}
   else{c.fillStyle=color;c.fill(shape)}
  }
  function gradient(top,bot,colors){
   const grad=c.createLinearGradient(0,top,0,bot)
   colors.forEach((color,i)=>grad.addColorStop(i/(colors.length-1),color))
   return grad
  }
  const tiles=[...Object.keys(looks),'pilot','camera']
  for(const [tile,key] of tiles.entries()){
   const [,,,iris,shine,id]=looks[key]
   const girl=['books','sky','plum','maple','clerk'].includes(key)
   const guard=key==='guard',tan=guard||key==='sports',smile=['sports','jazz','camera','maple'].includes(key)
   const line=girl?'#3b1a33':'#2b1c35'
   c.save()
   c.translate((id%4)*512+256,Math.floor(tile/4)*512)
   c.beginPath();c.rect(-256,0,512,512);c.clip()
   c.lineCap='round'
   c.fillStyle=gradient(155,530,tan?['#bf7772','#f5b296','#ffcfaa','#f1ae91']:['#d58b91','#ffddd0','#fff0df','#ffd6c3'])
   c.fillRect(-256,0,512,512)
   for(const s of [-1,1]){
    c.save();c.scale(s,1)
    const blush=c.createRadialGradient(120,361,1,120,361,83)
    blush.addColorStop(0,girl?'#ff60666b':'#f86e6944');blush.addColorStop(1,'#ff7c7900')
    oval(120,361,93,45,blush)
    if(girl)for(let n=0;n<3;n++)oval(112+n*11,362-n*1.5,1.7,6,'#bd4f585c',.52)
    c.translate(92,312)
    c.rotate((girl?.015:-.105)+(id%3-1)*.055)
    c.scale(girl?1:.966,girl?.99:guard?.59:.77)
    // Brows, lash taper and a painted strip of shade under the upper lid.
    ink(girl?'M-57 -70 Q-5 -102 54 -73 Q-3 -91 -51 -61Z':'M-61 -67 Q-24 -75 25 -95 L61 -91 Q20 -90 -9 -71 Q-52 -53 -61 -67Z',guard?'#281b2b':'#68394c')
    ink('M-53 -30 Q-9 -67 45 -42 Q-9 -62 -53 -26','#c8756c')
    if(tile>=12){
     ink('M-57 5 Q-10 33 56 1 Q-4 50 -57 5',line)
     c.restore()
     continue
    }
    const white=new Path2D('M-59 5 Q-27 -54 51 -27 Q57 20 29 33 Q-22 49 -58 14Z')
    c.fillStyle=gradient(-36,31,['#ad859d','#fff8fc','#fffeff']);c.fill(white)
    c.save();c.clip(white)
    c.translate(-5,-1)
    oval(0,0,36,46,line)
    oval(0,1,32,42,gradient(-26,39,['#211d43',iris,iris,shine]))
    oval(0,-2,16,26,'#201834')
    oval(0,3,10,19,gradient(0,21,['#1c153a',iris]))
    ink('M-25 14 Q-7 42 24 16 Q8 50 -17 31Z',shine)
    for(let i=0;i<7;i++){
     const a=.24+i*.43
     oval(Math.cos(a)*26,Math.sin(a)*30,1.5,4,shine,a-1.57)
    }
    oval(0,-22,32,16,'#30224850')
    oval(-14*s,-13,9,10,'#fff')
    oval(-23*s,-5,4,4,'#fffef6')
    oval(15*s,17,5,4,'#fffbe0',-.4)
    oval(-19*s,18,2.3,2.3,'#fff')
    c.restore()
    ink('M-64 9 Q-28 -60 43 -41 L69 -50 L54 -32 L63 -32 L50 -17 Q28 -31 2 -30 Q-40 -28 -64 9Z',line)
    ink('M47 -31 Q63 -13 41 20 Q50 -3 41 -28Z',line)
    if(girl){
     ink('M26 -37 Q51 -44 58 -59 Q58 -41 44 -35 M43 -25 L74 -28 L48 -16Z',line)
     ink('M24 34 L40 30 L43 36 L34 33 L26 38Z',line)
    }
    ink('M-26 36 Q8 47 39 24',line,2.6)
    ink('M-62 15 L-53 20','#a05355',3)
    c.restore()
   }
   ink('M-1 345 L-6 371 L4 376 L-1 371Z','#cd7a74')
   oval(1,360,2,5,'#fffeea')
   if(smile){
    ink('M-38 418 Q-2 431 41 412 Q8 453 -25 433Z','#943d50')
    ink('M-32 421 Q2 430 35 416 Q4 435 -27 426Z','#fff8ee')
   }else{
    ink(guard?'M-34 424 Q1 418 34 426':'M-34 418 Q-4 433 34 416','#964653',3.4)
    ink('M-12 436 Q0 439 11 435','#fff6e5',3)
   }
   if(guard)ink('M-45 411 L-7 394 L0 399 L7 394 L44 411 L10 405 L0 410 L-12 405Z','#50333d')
   if(key==='plum')oval(112,367,3,3,line)
   c.restore()
  }
 })
}
