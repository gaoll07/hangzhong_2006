import {r,box,star,label,person,glint,ink,white} from './sprites.js'
import {scenery,sheet} from './campus.js'
import {tracks} from './tracks.js'

// The card is composed on the device. No network requests or player names.
export function ticket(data,total){
 const backdrop=scenery(0,true)
 const pic=sheet(360,480,c=>{
  backdrop(c,360,480,0,0,1)
  r(0,224,360,256,'#c55946')
  for(let i=0;i<11;i++)r(0,232+i*25,360,2,'#ffe79f')
  label('航 中 快 跑 ！    /    2 0 0 6',180,27,12,'#fffccf',ink)
  label(data.open===6?'放 学 通 行 证':'闯 关 纪 念 卡',180,64,28,white,ink)
  glint(61,61,5,'#fff861');glint(298,61,5,'#fff861')
  box(13,215,334,251,ink,ink,3)
  box(13,211,334,251,'#fff4d5',ink,3)
  box(19,217,322,239,'#fff4d5','#efbf80')
  person(53,217,1,data.hero,1,'rise',2,total===18)
  person(304,217,2,1-data.hero,-1,'run',2,total===18)
  box(103,198,154,26,'#ffc333',ink,2)
  label('星章   '+total+'  /  18',180,211,14,ink)
  label('遵义航天中学  ·  宁波路 176 号',180,242,13,'#af4035')
  for(const [i,[name]] of tracks.entries()){
   const y=269+27*i
   r(32,y-13,296,1,'#cd9c6e')
   label('0'+(i+1)+'   '+name,38,y,12,ink,'','left')
   for(let j=0;j<3;j++)star(181+23*j,y,.9,data.stars[i]&(1<<j))
   label(data.times[i]?data.times[i].toFixed(1)+' 秒':'—',319,y,12,ink,'','right')
  }
  r(32,418,296,1,'#cd9c6e')
  label(total===18?'全星毕业 · 金色校服已解锁':'重德勤学     精心育人',180,436,13,'#af4035')
 })
 const output=sheet(1080,1440,c=>c.drawImage(pic,0,0,1080,1440))
 const a=document.createElement('a')
 a.download='航中快跑-我的战绩.png';a.href=output.toDataURL('image/png');a.click()
}
