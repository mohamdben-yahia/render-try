import * as T from 'three'
const {abs,sin,cos,exp,sqrt,max,min,PI}=Math
// Lip surfaces share their commissures and follow the changing dental arch.
export function lips(group,grid,mat,old,skinDepth){
 const sections=48, layers=[]
 for(let i=0;i<5;i++){
 const m=mat([0x34131a,0x995347,0xc77664,0xe3cdb8,0xbc555c][i],i===2?.45:.66,0,{side:T.DoubleSide})
 const g=grid(group,m,sections,6,()=>[0,0,0])
 g.frustumCulled=false;g.castShadow=false
 layers.push(g.geometry)
 }
 return (jaw,smile,width,round,press,sad)=>{
 for(let i=0;i<=sections;i++){
 const t=2*i/sections-1,r=max(0,1-t*t),fall=r**.75
 const x=t*width*(old?.291:.285),z=.007+.008*r+.019*round*r
 const corner=(.057*smile-.051*sad-.011)*t*t+.026*t*smile-.007*t*sad
 const center=corner-.008+.004*sin(PI*abs(t)*2)
 const hi=center+fall*(.029*jaw-.004*press)
 const lo=center-fall*(.008+.14*jaw)
 const gap=hi-lo
 for(let j=0;j<=6;j++){
 const v=j/6,bulge=sin(v*PI)*fall
 const rows=[
 [lo+gap*v,z],
 [hi+fall*v*(.021+.009*sin(abs(t)*PI*2)),z+.004+.017*bulge-.017*v*v],
 [lo-fall*v*(.026+.007*jaw),z+.003+.022*bulge-.018*v*v],
 [hi-min(gap*.29,.029)*v*max(0,1-t**6),z+.003],
 [lo+gap*.24*v*r,z+.002]]
 for(let k=0;k<5;k++){
 const [y,relief]=rows[k],a=group.rotation.z
 const depth=skinDepth(x*cos(a)-y*sin(a),group.position.y+y*cos(a)+x*sin(a))
 layers[k].attributes.position.setXYZ(i+j*(sections+1),x,y,depth-group.position.z+relief)
 }
 }}
 for(const g of layers){g.attributes.position.needsUpdate=true;g.computeVertexNormals()}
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
