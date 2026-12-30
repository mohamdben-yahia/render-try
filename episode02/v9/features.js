import * as T from 'three'
const {abs,sin,cos,exp,sqrt,max,min,PI}=Math
// Lip contours, enamel and tongue share one opening. Move the underlying
// cheek surface back inside that opening after sampling the undeformed skin.
export function lips(group,grid,mat,old,skinDepth,face){
 const sections=64,rows=10,layers=[]
 const skin=new T.Color(old?0xca8b70:0xd99573)
 const tones=[0x311219,0x964739,0xbc6251,0xf4e5ce,0xae4846].map(c=>new T.Color(c))
 for(let i=0;i<5;i++){
  const m=mat(0xffffff,[.92,.64,.42,.44,.56][i],0,{vertexColors:true,side:T.DoubleSide})
  const mesh=grid(group,m,sections,rows,()=>[0,0,0,skin])
  mesh.frustumCulled=false;mesh.castShadow=false
  layers.push(mesh.geometry)
 }
 const p=new T.Vector3(),base=face.geometry.attributes.position
 const support=[]
 for(let n=0;n<base.count;n++)
  if(abs(base.getX(n))<.48&&base.getZ(n)>.45&&base.getY(n)<-.36&&base.getY(n)>-1.04)support.push(n)
 return (jaw,smile,width,round,press,sad,fricative=0,tip=0,skew=0,live=false)=>{
  const across=(old?.274:.263)*width
  const angle=group.rotation.z,cs=cos(angle),sn=sin(angle)
  function contour(t){
   const r=max(0,1-t*t),fall=r**(.69+.19*round)
   const corner=(.064*smile-.048*sad-.009)*t*t+(.014*smile-.009*sad+skew)*t
   const bow=.006*sin(2*PI*abs(t))*r
   const center=corner-.006+bow-.013*fricative*r
   const hi=center+fall*(.047*jaw-.005*press+.011*fricative)
   const lo=center-fall*(.006*(1-press)+.169*jaw-.003*press)
   return {hi,lo,r,fall}
  }
  for(let i=0;i<=sections;i++){
   const t=2*i/sections-1,x=t*across
   const {hi,lo,r,fall}=contour(t)
   const gap=max(.0001,hi-lo)
   const z=.004+.008*fall+.029*round*r
   const exposure=T.MathUtils.smoothstep(gap,.018,.092)
   const crown=.5-.5*cos(PI*x/.041)
   const enamel=min(gap*.41,.043)*exposure*(1-.65*round)*fall*(.89+.11*crown)
   const tongue=min(.057,gap*(.18+.44*tip))*r*exposure
   for(let j=0;j<=rows;j++){
    const v=j/rows,bulge=sin(v*PI)*fall
    const points=[
     [lo+gap*v,z-.043*bulge*exposure],
     [hi+fall*v*(.033+.009*sin(abs(t)*PI*2)-.008*press),z*(1-v)+.014*bulge-.005*v*v],
     [lo-fall*v*(.042+.009*jaw-.009*press),z*(1-v)+.018*bulge-.005*v*v],
     [hi-enamel*v,z+.001-.014*exposure*v*r],
     [lo+tongue*v,z+.001-.018*exposure*v*r]]
    for(let k=0;k<5;k++){
     const [y,relief]=points[k],idx=j*(sections+1)+i
     const depth=skinDepth(x*cs-y*sn,group.position.y+y*cs+x*sn)
     const col=tones[k].clone()
     if(k===0)col.multiplyScalar(.47+.64*(1-v)*r)
     if(k===1||k===2)col.lerp(skin,T.MathUtils.smoothstep(v,.21,.95)*.93).multiplyScalar(.77+.23*fall)
     if(k===3)col.multiplyScalar((.47+.52*r)*(.63+.37*v)*(.92+.08*crown)*exposure)
     if(k===4)col.multiplyScalar(exposure*(.48+.44*bulge))
     const {position,color}=layers[k].attributes
     position.setXYZ(idx,x,y,depth-group.position.z+relief)
     color.setXYZ(idx,col.r,col.g,col.b)
    }
   }
  }
  for(const g of layers){g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true;g.computeVertexNormals()}
  // Blend vermilion normals into the surrounding skin at the outer edge.
  for(const k of [1,2]){
   const norm=layers[k].attributes.normal
   for(let j=0;j<=rows;j++)for(let i=0;i<=sections;i++){
    const idx=j*(sections+1)+i,t=2*i/sections-1
    p.fromBufferAttribute(norm,idx)
    const dir=k===1?1:-1
    const blend=.31+.64*T.MathUtils.smoothstep(j/rows,.24,.94)
    p.multiplyScalar(dir*(1-blend)).addScaledVector(new T.Vector3(.4*t,-.067,1),blend).normalize()
    norm.setXYZ(idx,dir*p.x,dir*p.y,dir*p.z)
   }
   norm.needsUpdate=true
  }
  if(!live)return
  for(const n of support){
   face.getVertexPosition(n,p)
   const dy=p.y-group.position.y,t=(cs*p.x+sn*dy)/across
   if(abs(t)>=1.06)continue
   const {hi,lo,r}=contour(t),y=cs*dy-sn*p.x
   const dist=abs(y-(hi+lo)/2),depth=T.MathUtils.smoothstep(hi-lo,.012,.092)
   const mask=1-T.MathUtils.smoothstep(dist,(hi-lo)*.4,(hi-lo)*.5+.027)
   base.setZ(n,base.getZ(n)-.094*mask*sqrt(r)*depth)
  }
  base.needsUpdate=true
  face.geometry.computeVertexNormals()
 }
}
// Smooth nonuniform keys. Each performance can be sampled from any render job.
export function track(time,keys){
 let i=keys.findIndex(p=>p[0]>=time)
 if(i<0)return keys.at(-1).slice(1)
 if(!i)return keys[0].slice(1)
 const [a,b,c,d]=[keys[Math.max(0,i-2)],keys[i-1],keys[i],keys[Math.min(i+1,keys.length-1)]]
 const span=c[0]-b[0],t=(time-b[0])/span
 return b.slice(1).map((n,k)=>{
 const j=k+1,u=.82*span*(c[j]-a[j])/(c[0]-a[0]),v=.82*span*(d[j]-b[j])/(d[0]-b[0])
 return n+t*(u+t*(3*(c[j]-n)-2*u-v+t*(2*(n-c[j])+u+v)))
 })
}
// Pelvis shift, lean, shoulder roll, chin elevation, turn.
export const professor=[[0,-.13,.01,.04,.09,-.25],[1.63,-.11,0,.02,.12,-.22],[2.15,.02,.195,-.11,.19,-.12],[2.49,.16,-.063,-.02,-.08,-.08],[3.32,.01,.016,.03,.06,.04],[5.19,.04,.037,-.02,.075,.11],[6.71,.085,.078,-.03,.06,.11],[7.68,.13,.079,-.049,.02,.16],[8.06,.19,.112,-.06,.064,.126],[8.86,.18,.074,-.039,-.068,.118],[9.61,.03,.006,0,.04,.03],[10.54,.16,.075,-.068,.141,.03],[11.16,.13,.019,-.03,.042,.08],[11.69,-.04,-.044,.023,-.07,-.12],[12.06,-.05,.003,.045,.04,-.17],[12.66,-.19,-.086,.048,-.145,-.19],[13.13,-.23,-.068,.071,-.077,-.17],[13.39,.07,.193,-.061,.11,-.08],[13.63,.106,.098,-.085,.157,-.06],[14.28,-.01,.02,0,.04,.07],[15.06,-.08,.018,.008,.083,.06],[16.12,.074,.062,-.052,-.082,.152],[17.4,.09,.046,-.028,-.026,.151],[18.94,.02,.021,.05,-.088,.116],[19.57,.01,.016,.039,.032,.065],[20.68,.18,.126,-.067,.024,.18],[22.6,.21,.062,-.054,-.017,.19]]
export const hero=[[0,.13,.092,.04,.16,.17],[1.8,.09,.079,.023,.12,.13],[2.27,-.14,.228,.107,.19,.11],[2.6,-.078,-.072,.031,-.1,-.09],[3.33,.086,.009,-.02,-.048,-.21],[4.77,.08,-.005,-.018,-.06,-.13],[5.38,-.024,.071,.061,-.11,-.19],[5.94,.04,.033,.029,-.052,-.13],[6.56,.113,-.05,-.04,-.067,-.144],[7.37,.02,.044,.06,-.04,-.117],[8.9,.044,.028,.057,-.1,-.123],[9.86,.114,-.056,-.031,-.072,-.107],[10.75,-.078,.077,.066,.176,.14],[12.54,-.123,.064,.068,-.039,-.094],[13.33,.175,-.096,-.117,-.106,-.07],[13.97,.246,-.076,-.09,.021,.113],[14.85,.081,.032,.06,.05,.086],[15.54,-.027,.096,.071,.064,.12],[16.73,.095,.025,-.062,-.12,.17],[18.09,-.064,.079,.081,-.098,.122],[18.83,-.11,.106,.067,.107,.059],[20.56,-.12,.135,.074,.151,.11],[21.07,.093,-.016,-.024,.061,-.037],[22.36,.173,-.067,-.066,-.073,-.076],[23.58,.079,.008,.036,-.024,.116],[24.27,.012,.043,.082,-.087,-.126],[25.05,-.065,.064,.056,-.101,-.106],[26.05,.023,-.008,0,-.076,-.14],[28.53,.114,-.044,-.054,-.047,-.115],[29.13,.012,.086,.043,.179,.31],[29.76,.065,.041,-.025,.127,.276]]
