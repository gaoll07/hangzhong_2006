// One cycle from first heel contact to the next. Angles in radians about local X.
// Channels are hip flexion, knee flexion, shoe pitch in world space and arm swing.
const cycle=[
 [-.55,.38,-.13,.78],[-.34,.55,.03,.44],[-.02,.55,.28,-.03],
 [.41,.35,.78,-.69],[.55,.66,1.2,-1],[.35,1.19,1.4,-.92],
 [-.03,1.59,1.23,-.78],[-.61,1.7,1.06,-.27],[-1.02,1.44,.67,.54],
 [-1.09,1.17,.23,.88],[-.91,.66,-.13,1],[-.72,.29,-.23,.92]
]
function channel(u,j){
 const i=Math.floor(u),t=u-i,n=cycle.length
 const a=cycle[(i+n-1)%n][j],b=cycle[i][j],c=cycle[(i+1)%n][j],d=cycle[(i+2)%n][j]
 return b+.5*t*((c-a)+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
}
function leg(u,stride,run,duck,air){
 const power=stride*(.71+.29*run),arm=channel(u,3)*stride
 const thigh=duck?-1.33-.16*arm:air?(u<6?.06:-1.09):channel(u,0)*power-.035*(1-stride)
 const knee=duck?2.63:air?(u<6?.68:1.25):.07*(1-stride)+channel(u,1)*power
 const toe=duck?0:air?.38:channel(u,2)*power
 const {sin,cos,abs}=Math
 // Distance between hip and the lowest point of the sole, including toe roll.
 const reach=.41*cos(thigh)+.012*sin(thigh)+.391*cos(thigh+knee)-.022*sin(thigh+knee)
  +.1*cos(toe)+.052*sin(toe)+.124*abs(sin(toe))
 return {thigh,knee,ankle:toe-thigh-knee,arm,reach}
}
export function gait(step,stride,run,duck,air){
 const u=(step/Math.PI*6)%12
 const feet=[leg(u,stride,run,duck,air),leg((u+6)%12,stride,run,duck,air)]
 const floor=Math.max(...feet.map(f=>f.reach))
 // At a sprint the aerial phase comes after toe-off, not on the first planted step.
 const flight=Math.sin(Math.PI*(u%6)/6)
 const rise=.823+.043*run*flight**2
 const pelvis=air?.82:duck?floor+.004:Math.max(floor+.005,rise)
 return {feet,sink:pelvis-.91}
}
