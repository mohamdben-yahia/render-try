// Coordinates in the cup frame. Each finger follows the taper of the paper
// sleeve, with a compressed pad on the inside and a rounder dorsal surface.
import * as T from 'three'
const {sin,cos,PI,exp}=Math
const anchor=new T.Vector3(.269,-.129,-.325)
export function makeGrip(cup,grid,ell,mat){
 const flesh=mat(0xce8665,.68),nail=mat(0xda9178,.44)
 const dermis=mat(0xffffff,.59,0,{vertexColors:true,side:T.DoubleSide})
 const palm=ell(cup,flesh,.337,-.029,-.132,.151,.254,.224)
 palm.rotation.y=-.45
 ell(cup,flesh,.266,-.095,-.315,.164,.193,.153)
 ell(cup,flesh,.177,.015,-.302,.147,.154,.124).rotation.z=.6
 for(let i=0;i<5;i++){
  const thumb=i===4,r=[.067,.069,.064,.056,.078][i]
  const span=[1.617,1.708,1.646,1.425,1.14][i]
  const arc=t=>thumb?-1.05-span*t:-.365+span*t
  const level=t=>thumb?.036+.138*t+.031*sin(PI*t):.164-.122*i-.052*(1-t)**2-.026*t*t+.012*sin(PI*t)
  const radius=y=>Math.max(.2775+.0995*y,.286+.087*y)+.003
  grid(cup,dermis,24,40,(u,t)=>{
   const y=level(t),a=arc(t),v=u*2*PI
   const fold=exp(-(((t-.38)/.026)**2))+exp(-(((t-.71)/.021)**2))
   const pad=Math.sqrt(Math.max(.0001,1-Math.max(0,(t-.88)/.12)**2))
   const w=r*pad*(1-.106*t-.047*fold)
   const h=y+w*.94*sin(v),rho=radius(h)+r*(.91-.09*t)+w*cos(v)
   const col=new T.Color(0xd99370).lerp(new T.Color(0xbd573e),.16+.23*t+.28*fold)
   col.multiplyScalar(.79+.24*cos(v)+.12*sin(v))
   return [rho*cos(a),h,rho*sin(a),col]
  })
  const a=arc(.854),h=level(.854),rho=radius(h)+1.785*r
  const n=ell(cup,nail,rho*cos(a),h,rho*sin(a),.008,r*.50,r*.654)
  n.rotation.y=-a
 }
}
export function hold(cup,wrist,tilt,pitch,yaw){
 cup.rotation.set(pitch,yaw,tilt,'ZXY')
 cup.position.copy(wrist.getWorldPosition(new T.Vector3())).sub(anchor.clone().applyQuaternion(cup.quaternion))
}
