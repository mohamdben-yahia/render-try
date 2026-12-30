import * as T from 'three'
const {sin,cos,PI,exp,sqrt,max,min}=Math
const S=(a,b,t)=>T.MathUtils.smoothstep(t,a,b)
const pulse=(t,c,d)=>exp(-(((t-c)/d)**2))
const anchor=new T.Vector3(.269,-.129,-.325)
// Distance from the cup axis, including the rolled edges of the insulating band.
function sleeve(y){
 const wall=.2775+.0995*y
 const band=.286+.087*y
 const d=Math.abs(y)-.193
 const edging=.285+.1*Math.sign(y)*.193+sqrt(max(0,.015**2-d*d))
 return max(wall,band*(1-S(.19,.213,Math.abs(y))),edging*(1-S(.014,.033,Math.abs(d))))
}
// Finger pads flatten on the cup. The first and last digits can ease away
// independently while middle and ring support the weight.
export function makeGrip(cup,grid,ell,mat){
 const flesh=mat(0xcd8462,.68),skin=mat(0xffffff,.58,0,{vertexColors:true,side:T.DoubleSide})
 const nail=mat(0xffffff,.39,0,{vertexColors:true,side:T.DoubleSide})
 const palm=ell(cup,flesh,.331,-.029,-.132,.144,.264,.221)
 palm.rotation.y=-.45
 ell(cup,flesh,.266,-.095,-.315,.164,.193,.153)
 const thenar=ell(cup,flesh,.177,.015,-.302,.147,.154,.124)
 thenar.rotation.z=.6
 const fingers=[]
 for(let i=0;i<5;i++){
  const thumb=i===4,r=[.067,.071,.064,.054,.079][i]
  const base=[.147,.014,-.106,-.211,.032][i]
  const length=[1.678,1.829,1.696,1.354,1.26][i]
  const joint=[.35,.391,.387,.373,.47][i]
  const knuckle=ell(cup,flesh,thumb?.21:.339,base,thumb?-.309:-.085,r*1.26,r*1.25,r*1.36)
  const neutral=()=>[0,0,0,new T.Color()]
  const finger=grid(cup,skin,32,56,neutral),plate=grid(cup,nail,14,14,neutral)
  for(const m of [finger,plate])m.frustumCulled=false
  const rebuild=(mesh,n,k,fn)=>{
   const g=mesh.geometry,{position,color}=g.attributes
   for(let j=0;j<=k;j++)for(let l=0;l<=n;l++){
    const [x,y,z,c]=fn(l/n,j/k),idx=j*(n+1)+l
    position.setXYZ(idx,x,y,z);color.setXYZ(idx,c.r,c.g,c.b)}
   position.needsUpdate=color.needsUpdate=true
   g.computeVertexNormals()
   if(mesh===finger){
    // Weld the lighting at the cylinder seam and round off the fingertip.
    const normals=g.attributes.normal,q=new T.Vector3(),a=new T.Vector3()
    for(let j=0;j<=k;j++){
     const p=j*(n+1)
     q.fromBufferAttribute(normals,p).add(a.fromBufferAttribute(normals,p+n)).normalize()
     for(const index of [p,p+n])normals.setXYZ(index,q.x,q.y,q.z)
    }
    q.set(0,0,0)
    for(let i=0;i<n;i++)q.add(a.fromBufferAttribute(normals,(k-1)*(n+1)+i))
    q.normalize()
    for(let i=0;i<=n;i++)normals.setXYZ(k*(n+1)+i,q.x,q.y,q.z)
   }
  }
  fingers.push(time=>{
   const t=time-[.018,0,.027,.066,-.026][i]
   const P=(c,d)=>pulse(t,c,d)
   const squeeze=min(1,.78*P(2.24,.22)+.5*P(10.14,.33)+.36*P(12.55,.34)+P(13.27,.24)+.53*P(14.24,.38))
   const ease=(P(3.09,.44)+P(11.03,.37)+.65*P(15.23,.56)+.55*P(19.45,.58))*[.89,.04,.09,1,.32][i]
   // Middle finger remains planted while the index pad rolls off and reseats.
   const roll=P(10.67,.26)-.65*P(11.18,.25)+.42*P(2.72,.21)
   const flex=roll*[.099,.006,-.012,-.067,.061][i]
   const lift=r*(ease*.62+max(0,flex)*1.82)
   const tendon=.077*squeeze-.137*ease+.019*sin(2.77*t+i)
   knuckle.position.x=(thumb?.21:.339)+.012*squeeze
   function surface(u,v){
    const a=u*2*PI,k=sin(v*PI)
    const joint1=pulse(v,joint,.081),joint2=pulse(v,.701,.057)
    const fold=pulse(v,joint,.021)+pulse(v,.697,.019)
    const distal=S(.38,1,v)
    const angle=flex*S(.19,.73,v)+(thumb?-1.04-length*v-.13*tendon*v:-.381+length*v+tendon*distal+.028*sin(PI*3*v))
    const level=base+(thumb?.138*v+.038*k:-.041*(1-v)**2+[.012,-.016,-.034,-.057][i]*v+.023*k)
      +(.026*ease*(i===3?-1:1)-.009*squeeze+.193*flex)*distal
    const cap=sqrt(max(.000001,1-max(0,(v-.883)/.117)**2))
    const w=r*(1-.153*v+.091*joint1+.057*joint2-.041*fold+.053*distal)*cap
    const y=level+w*.908*sin(a)
    const pad=(1-.052*squeeze)*w*cos(a)
    const gap=sleeve(level)+r*(.942-.084*v)+pad-.007*squeeze-sleeve(y)
    const inner=sleeve(y)+.5*(gap+sqrt(gap*gap+.000078))
    const rho=inner+.021*(1-S(.04,.36,v))+lift*distal+.012*(joint1+joint2)*(1-distal*.73)
    const col=new T.Color(0xe49e7b).lerp(new T.Color(0xb64c39),.11+.18*distal+.23*fold+.09*joint1)
    col.lerp(new T.Color(0xf2b795),squeeze*distal*.37)
    col.multiplyScalar(.841+.119*cos(a)+.061*sin(a)-.095*fold-.068*pulse(v,.743,.027))
    return [rho*cos(angle),y,rho*sin(angle),col]
   }
   rebuild(finger,32,56,surface)
   // Follow the dorsal patch so the nail tilts with the distal phalanx.
   rebuild(plate,14,14,(u,v)=>{
    const lateral=(2*u-1),tip=2*v-1
    const [x,y,z]=surface((thumb?-1:1)*.101*lateral*sqrt(1-.48*tip*tip),.85+.081*tip*sqrt(1-.23*lateral*lateral))
    const layer=1.005+.006*(1-lateral*lateral)*(1-.57*tip*tip)
    const c=new T.Color(0xe2a58b).lerp(new T.Color(0xf5d3b3),.46*S(.78,1,v)+.16*(1-S(0,.25,v)))
    return [x*layer,y,z*layer,c]
   })
  })
 }
 return time=>{
  thenar.rotation.z=.6+.065*pulse(time,10.97,.41)-.056*pulse(time,13.33,.25)
  fingers.forEach(fn=>fn(time))
 }
}
export function hold(cup,wrist,tilt,pitch,yaw){
 cup.rotation.set(pitch,yaw,tilt,'ZXY')
 cup.position.copy(wrist.getWorldPosition(new T.Vector3())).sub(anchor.clone().applyQuaternion(cup.quaternion))
}
