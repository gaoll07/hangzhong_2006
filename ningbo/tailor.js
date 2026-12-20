import * as T from 'three'
import {paintFaces} from './portrait.js'

const {PI,sin,cos}=Math
const pigments=new Map()
function rgb(code){
 if(!pigments.has(code))pigments.set(code,new T.Color(code).toArray())
 return pigments.get(code)
}
export const blend=(a,b,k)=>new T.Color(a).lerp(new T.Color(b),k).getHex()

// Two cool shadow bands, a soft key and a warm rim. Keep the ink on the face legible in shade.
export function materials(texture){
 const map=paintFaces(texture)
 map.wrapS=map.wrapT=T.ClampToEdgeWrapping
 const color=new T.ShaderMaterial({
  uniforms:{atlas:{value:map},blink:{value:0}},vertexColors:true,side:T.DoubleSide,
  vertexShader:`
  varying vec3 N, V, dye;
  varying vec2 tile;
  uniform float blink;
  void main(){
   vec4 v=modelViewMatrix*vec4(position,1.);
   gl_Position=projectionMatrix*v;
   V=-v.xyz;N=normalMatrix*normal;dye=color;tile=uv;tile.y-=blink*.75;
  }`,
  fragmentShader:`
  uniform sampler2D atlas;
  varying vec3 N,V,dye;
  varying vec2 tile;
  void main(){
   vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
   vec3 view=normalize(V);
   float light=dot(n,normalize(vec3(-.54,.72,.53)));
   float edge=1.-max(0.,dot(view,n));
   vec3 pigment=dye;
   vec3 shade=mix(vec3(.44,.43,.61),vec3(.72,.75,.94),smoothstep(-.26,-.20,light));
   shade=mix(shade,vec3(1.,.985,.99),smoothstep(.13,.18,light));
   shade+=vec3(.135,.112,.088)*smoothstep(.75,.86,light);
   if(tile.x>=0.){
    pigment=texture2D(atlas,tile).rgb;
    shade=mix(vec3(1.),shade,.23);
   }
   vec3 c=pigment*shade;
   float rim=smoothstep(.57,.97,edge)*smoothstep(.08,.52,light);
   c+=vec3(.26,.18,.145)*rim;
   c=mix(c,vec3(.40,.53,.64),smoothstep(24.,168.,V.z)*.52);
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`
 })
 const ink=new T.ShaderMaterial({
  side:T.BackSide,
  vertexShader:`void main(){
   vec4 v=modelViewMatrix*vec4(position,1.);
   v.xyz+=normalize(normalMatrix*normal)*clamp(-v.z*.00112,.00075,.0031);
   gl_Position=projectionMatrix*v;
  }`,
  fragmentShader:`void main(){
   gl_FragColor=vec4(.019,.012,.045,1.);
   #include <colorspace_fragment>
  }`
 })
 function expression(){
  const face=color.clone()
  face.uniforms.atlas.value=map
  return face
 }
 return {color,ink,expression}
}

// Coalesce all the cloth panels, seams and accessories belonging to a joint.
// Coordinates stay in standing model space until the pose is applied.
export function tailor(){
 const position=[],color=[],uv=[],idx=[],coarse=[]
 function strip(cols,rows,stride){
  const offset=position.length/3-(cols+1)*(rows+1)
  for(let j=0;j<rows;j+=stride)for(let i=0;i<cols;i+=stride){
   const a=offset+j*(cols+1)+i,b=a+Math.min(stride,cols-i)
   const c=a+(cols+1)*Math.min(stride,rows-j)
   coarse.push(a,b,c+b-a,a,c+b-a,c)
  }
 }
 function vertex(x,y,z,c,u=-1,v=-1){
  position.push(x,y,z);color.push(...rgb(c));uv.push(u,v)
 }
 function link(k,n){
  idx.push(k-n-1,k-n,k,k-n-1,k,k-1)
 }
 // Rows bottom to top: height, two radii, centre offsets, front hem rise.
 function rings(rows,c,n=16,tile=-1){
  for(let j=0;j<rows.length;j++){
   const [h,rx,rz,z=0,x=0,tilt=0]=rows[j]
   for(let i=0;i<=n;i++){
    const a=(i/n-.5)*PI*2,b=cos(a)
    const X=x+rx*sin(a),Y=h+tilt*b,Z=z+rz*b
    const dye=typeof c==='function'?c(i/n,j):c
    if(tile>=0)vertex(X,Y,Z,dye,(tile%4+.5+X/.32)/4,(3-Math.floor(tile/4)+Math.min(.99,Math.max(.01,Y/.32)))/4)
    else vertex(X,Y,Z,dye)
    if(i&&j)link(position.length/3-1,n+1)
   }
  }
  strip(n,rows.length-1,n>=12?3:2)
 }
 function oval(x,y,z,w,h,d,c,n=10){
  const rows=[]
  for(let i=0;i<=6;i++){
   const a=PI*(i/6-.5)
   rows.push([y+h*sin(a),w*cos(a),d*cos(a),z,x])
  }
  rings(rows,c,n)
 }
 // Tapered sweep. Variable-radius, elliptical sections follow a 3D curve.
 function sweep(pts,c,normal=[0,0,1],thickness=1,sides=7,smooth=0){
  const path=pts.map(p=>new T.Vector3(...p))
  const curve=smooth?new T.CatmullRomCurve3(path,false,'catmullrom',.56):null
  const steps=smooth||pts.length-1,ref=new T.Vector3(...normal)
  for(let j=0;j<=steps;j++){
   const t=j/steps,f=t*(pts.length-1),k=Math.min(pts.length-2,Math.floor(f))
   const r=pts[k][3]+(pts[k+1][3]-pts[k][3])*(f-k)
   const p=curve?curve.getPoint(t):path[j]
   const tangent=curve?curve.getTangent(t):path[Math.min(steps,j+1)].clone().sub(path[Math.max(0,j-1)]).normalize()
   const side=new T.Vector3().crossVectors(tangent,ref)
   if(side.lengthSq()<.00001)side.crossVectors(tangent,new T.Vector3(1,0,0))
   side.normalize()
   const front=new T.Vector3().crossVectors(side,tangent)
   for(let i=0;i<=sides;i++){
    const a=i*PI*2/sides
    const v=p.clone().addScaledVector(side,sin(a)*r).addScaledVector(front,cos(a)*r*thickness)
    vertex(v.x,v.y,v.z,typeof c==='function'?c(i/sides,t):c)
    if(j&&i)link(position.length/3-1,sides+1)
   }
  }
  if(pts.some(p=>p[3]>.011))strip(sides,steps,2)
 }
 function seam(points,r,c){
  sweep(points.map(p=>[...p,r]),c,[0,0,1],1,6)
 }
 function finish(){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.userData.coarse=coarse;geo.setIndex(idx);geo.computeVertexNormals()
  return geo
 }
 return {rings,oval,sweep,seam,finish}
}
