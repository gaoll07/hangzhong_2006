// Feet use absolute coordinates. All ledges can be crossed from below.
// Each section is built fresh, so falling chalk and moving lifts never leak between runs.
export const tracks=[
 ['宁波路校门','踩怪、捡星章，把放学铃找回来！','校门口的纸飞机',21],
 ['高三（2）班','粉笔台阶踩过就碎，别停太久！','吴杰的体坛周报',24],
 ['楼顶羽球场','踩上绿色球拍，借力飞过球网。','天台的羽毛球',26],
 ['食堂大作战','开水房的白汽会把你托起来。','小卖部的橘子汽水',27],
 ['操场接力赛','踩球借力，顺着跑道冲向主席台。','李兴龙的接力棒',29],
 ['决战主席台','用纸翼冲刺或踩头，敲响拖堂闹钟！','最后一声放学铃',31]
]
export const floor=224
export function course(n){
 const platforms=[],notes=[],stars=[],foes=[],jets=[],signs=[],cones=[],snacks=[]
 const tile=(x,y,w,type='ledge',extra={})=>platforms.push({x,y,w,type,x0:x,y0:y,...extra})
 const ground=(x,end,y=floor)=>tile(x,y,end-x,'road')
 const ledge=(x,y,w=66)=>tile(x,y,w)
 const chalk=(x,y,w=64)=>tile(x,y,w,'chalk',{age:0})
 const lift=(x,y,w,dx,dy=0)=>tile(x,y,w,'lift',{dx,dy})
 const bounce=(x,y=floor)=>tile(x,y-5,41,'bounce')
 const jet=(x,y=floor)=>jets.push({x,y})
 const enemy=(x,y=floor,kind='brush',range=36)=>foes.push({x,y,kind,base:y,at:x,range,phase:foes.length*2})
 const ball=(x,y=floor,r)=>enemy(x,y,'ball',r)
 const flyer=(x,y,r=44)=>enemy(x,y,'test',r)
 const spike=(x,y=floor,count=1)=>cones.push({x,y,w:count*16})
 const sign=(x,y,text)=>signs.push({x,y,text})
 const row=(x,y,len=4)=>{for(let i=0;i<len;i++)notes.push({x:x+i*20,y})}
 const arc=(x,y,w=96,h=41)=>{for(let i=0;i<5;i++)notes.push({x:x+w*i/4,y:y-h*Math.sin(i*Math.PI/4)})}
 const star=(x,y)=>stars.push({x,y})
 const food=(x,y=floor-15)=>snacks.push({x,y})
 let flag,end
 switch(n){
 case 0:
  ground(-100,600);ground(665,1150);ground(1226,1660);ground(1750,2120);ground(2204,2820)
  sign(138,224,'向右跑');row(105,211,4)
  ledge(206,182,76);ledge(311,144,78);row(221,162,3);star(350,116)
  enemy(427);arc(487,196,102,36);spike(528);arc(586,192,94)
  ledge(733,170);ledge(840,134);ledge(963,110,82);star(999,84)
  row(743,148,3);row(844,112,3);enemy(875);row(981,201,5)
  sign(1098,224,'再按一次跳');arc(1129,192,122,62)
  flag=1314;food(1381);ball(1481);ledge(1520,179);row(1531,156,3)
  bounce(1610);arc(1633,137,164,53);star(1739,75)
  ledge(1775,143,87);enemy(1870);spike(1973,224,2);row(1913,169,6)
  ledge(2075,178);arc(2117,147,129,35);enemy(2320);row(2400,199,6)
  end=2570;break
 case 1:
  ground(-100,414);ground(587,925);ground(1130,1460);ground(1659,2000);ground(2280,2616);ground(2700,3230)
  enemy(233);ledge(173,178);row(184,157,3);chalk(300,146);chalk(418,117);star(455,90)
  chalk(509,172);arc(383,176,172,29);enemy(698);ledge(698,168);flyer(843,128)
  sign(806,224,'粉笔会碎');chalk(939,190);chalk(1039,155);row(954,116,6);food(1185)
  ledge(1224,174);chalk(1339,139);star(1367,108);enemy(1302)
  flag=1422;chalk(1502,177);chalk(1607,145);enemy(1774);row(1668,200,4)
  ledge(1840,164);flyer(1952,127);row(1851,143,3)
  chalk(2002,194);chalk(2101,153);chalk(2206,118);star(2237,89);row(2040,123,4)
  spike(2391,224,3);ball(2510);ledge(2428,154);row(2439,129,3)
  arc(2597,197,119,46);enemy(2795);row(2864,200,4);end=3010;break
 case 2:
  ground(-100,352);ground(576,862);ground(1075,1466);ground(1704,1903);ground(2106,2516);ground(2815,3440)
  sign(163,224,'踩球拍起飞');row(112,199,5);bounce(298)
  arc(328,152,159,70);ledge(424,136,104);star(482,105);flyer(635,166)
  ball(754);bounce(810);ledge(932,134,101);row(973,112,3)
  arc(1024,126,125,34);spike(1206,224,2);food(1310);flag=1372
  bounce(1416);lift(1542,150,110,22);star(1599,95);arc(1466,153,119,60)
  ball(1776);bounce(1856);ledge(1983,137,88);row(2009,111,3)
  flyer(2195,141);spike(2319,224,3);row(2290,157,5)
  bounce(2468);ledge(2585,131,101);bounce(2626,131);star(2742,67)
  arc(2686,107,137,41);ball(2930);ball(3018);row(3080,200,5)
  end=3230;break
 case 3:
  ground(-100,384);ground(591,882);ground(1040,1338);ground(1552,1938);ground(2216,2454);ground(2704,2940);ground(3050,3590)
  sign(116,224,'借蒸汽上升');row(177,201,5);jet(318);ledge(454,130,87);star(492,96);row(353,122,4)
  enemy(689);food(765);jet(817);lift(945,151,76,0,37);row(962,105,3);flyer(1156,157)
  ledge(1210,170);jet(1278);chalk(1410,114,80);star(1448,82);row(1325,113,3)
  flag=1635;ball(1738);jet(1877);lift(2006,156,92,52);chalk(2140,185,60)
  row(2006,101,5);enemy(2310);jet(2390);ledge(2528,138,89);star(2580,90)
  lift(2642,170,72,0,36);row(2658,125,3);enemy(2808)
  bounce(2892);arc(2936,150,156,42);flyer(3211,137);spike(3151,224,3);row(3265,200,4)
  end=3390;break
 case 4:
  ground(-100,555);ground(728,1134);ground(1354,1706);ground(1930,2230);ground(2474,2811);ground(3000,3265);ground(3390,3940)
  sign(143,224,'踩球也能跳');row(158,202,4);ball(313);ball(431);lift(583,173,105,25)
  star(644,101);arc(523,169,176,60);spike(821,224,2);ball(963)
  ledge(960,150);row(973,126,3);bounce(1080);chalk(1246,120,86)
  flyer(1415,170);food(1494);flag=1584;row(1500,151,4)
  lift(1751,168,93,0,47);star(1805,85);ledge(1882,203)
  ball(2018);spike(2128,224,2);row(2069,165,5);bounce(2184)
  lift(2343,148,94,37);arc(2244,140,145,51);enemy(2572);ball(2665)
  ledge(2713,170);chalk(2852,124,92);star(2896,95);row(2771,129,3)
  ball(3099);flyer(3227,141);arc(3250,198,167,53);ball(3534);row(3590,198,5)
  end=3730;break
 case 5:
  ground(-100,370);ground(557,725);ground(940,1210);ground(1434,1594);ground(1760,2610)
  row(138,204,4);bounce(319);ledge(456,136,70);star(489,99)
  arc(340,131,134,55);jet(660);chalk(821,131,80);star(862,94)
  enemy(1050);ledge(1108,173);row(1117,143,3);lift(1250,158,107,31);star(1300,98)
  flyer(1502,138);bounce(1540);arc(1585,146,170,46)
  food(1787);flag=1864;sign(1923,224,'冲刺撞闹钟')
  end=2370;break
 }
 return {n,end,flag,platforms,notes,stars,foes,jets,signs,cones,snacks}
}
