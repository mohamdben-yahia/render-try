import * as T from 'three'
import {track} from './features.js'

// Drive shoulder then forearm toward an intermittent grip. Work in parent space
// for mirrored skeletons. Reset to the FK keys before solving each frame.
export function reachFor(wrist,goal,strength){
 if(strength<=0)return
 const elbow=wrist.parent,shoulder=elbow.parent
 const target=new T.Vector3(),src=new T.Vector3(),origin=new T.Vector3()
 const q=new T.Quaternion()
 for(let iteration=0;iteration<5;iteration++){
  for(const bone of [elbow,shoulder]){
   const local=bone.parent
   local.worldToLocal(wrist.getWorldPosition(src))
   local.worldToLocal(target.copy(goal))
   origin.copy(bone.position)
   q.setFromUnitVectors(src.sub(origin).normalize(),target.sub(origin).normalize())
   const limited=new T.Quaternion().rotateTowards(q,.13)
   bone.quaternion.premultiply(limited)
  }
 }
}
// Positions on the spill arc relative to the cup. The wrist follows the
// fingertips with a short delay, followed by a small overrun and release.
const gather=[[16.51,1.32,-.32,.18],[17.16,1.21,.54,.04],[17.93,1.55,.72,-.18],
 [18.43,1.48,.62,-.13],[18.98,.41,.38,-.08],[19.36,1.26,.54,-.14],
 [19.84,.37,.38,-.04],[20.14,1.08,.49,-.02],[20.55,.4,.35,.03],[20.96,.86,-.34,.05]]
export function collect(wrist,cup,t,strength){
 if(strength<=0)return
 const target=new T.Vector3(...track(t-.047,gather)).add(cup.position)
 const before=[wrist.parent.quaternion.clone(),wrist.parent.parent.quaternion.clone()]
 reachFor(wrist,target,strength)
 wrist.parent.quaternion.slerp(before[0],1-strength)
 wrist.parent.parent.quaternion.slerp(before[1],1-strength)
}
// Evaluate a damped response to acceleration without frame history.
export function followThrough(path,t){
 let nod=0,roll=0
 for(let i=0;i<9;i++){
  const at=t-.038*i
  const key=track(at,path),prev=track(at-.038,path),next=track(at+.038,path)
  const gain=Math.sin(i*.67)*Math.exp(-.29*i)
  nod+=gain*(next[1]+.55*next[3]-2*key[1]-1.1*key[3]+prev[1]+.55*prev[3])
  roll+=gain*(next[2]-2*key[2]+prev[2])
 }
 return [T.MathUtils.clamp(nod,-.09,.09),T.MathUtils.clamp(roll,-.055,.055)]
}
