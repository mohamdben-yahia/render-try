import * as T from 'three'
// A broad secondary reflection and a narrow, offset glint follow the strand tangent.
// Tangents are sampled along each guide, independent of the clump's twist.
export function strand(mesh,curve){
 const g=mesh.geometry,axis=[]
 for(let i=0;i<g.attributes.position.count;i++){
  const t=g.attributes.uv.getY(i)
  axis.push(...curve.getTangentAt(t).toArray())
 }
 g.setAttribute('flow',new T.Float32BufferAttribute(axis,3))
 const m=mesh.material
 m.onBeforeCompile=sh=>{
 sh.vertexShader='attribute vec3 flow; varying vec3 vFiber; varying vec2 strandUV;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 vFiber = normalize(normalMatrix*flow); strandUV=uv;`)
 sh.fragmentShader='varying vec3 vFiber; varying vec2 strandUV;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 tangentFlow=normalize(vFiber);
 vec3 eyeRay=normalize(vViewPosition);
 vec3 windowLight=normalize(mat3(viewMatrix)*vec3(-0.72,0.48,0.53));
 vec3 farLight=normalize(mat3(viewMatrix)*vec3(.51,.72,-.64));
 float along=dot(tangentFlow,normalize(eyeRay+windowLight));
 float silk=exp(-14.*pow(abs(along+.115),2.0));
 float rimSilk=exp(-27.*pow(abs(dot(tangentFlow,normalize(eyeRay+farLight))-.1),2.0));
 float wrapped=.45+.55*dot(normal,windowLight);
 float groove=sin(297.*strandUV.x+2.7*sin(strandUV.y*5.));
 float filaments=.79+.21*groove;
 float shaft=smoothstep(.0,.48,strandUV.y);
 vec3 natural=diffuseColor.rgb*(.57+wrapped*.75+.18*shaft);
 vec3 sheen=(vec3(.105,.070,.045)*silk*wrapped+vec3(.19,.132,.096)*rimSilk*max(.0,dot(normal,farLight)))*filaments;
 outgoingLight=mix(natural,outgoingLight,.41)+sheen;
 outgoingLight=min(outgoingLight,vec3(.70,.63,.56));
 #include <opaque_fragment>`)
 }
}
// A single curved cornea. The iris is drawn inside the globe so it cannot float in profile.
export function eye(old){
 const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.66})
 const state={look:{value:new T.Vector2()},lid:{value:1},pupil:{value:.48},tone:{value:new T.Color(old?0x745338:0x714129)}}
 mat.userData.eye=state
 mat.onBeforeCompile=sh=>{
 Object.assign(sh.uniforms,state)
 sh.vertexShader='varying vec3 sphere;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsphere=position;')
 sh.fragmentShader='varying vec3 sphere; uniform vec2 look; uniform float lid,pupil; uniform vec3 tone;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 vec3 sp=normalize(sphere);
 vec3 gazeDir=normalize(vec3(look,1.));
 vec3 sideDir=normalize(cross(vec3(0.,1.,0.),gazeDir));
 vec2 irisCoord=vec2(dot(sp,sideDir)*2.29,dot(sp,cross(gazeDir,sideDir))*1.88);
 float r=length(irisCoord);
 float a=atan(irisCoord.y,irisCoord.x);
 float stria=.14*sin(72.*a+4.*r)+.063*sin(129.*a-7.*r)+.12*sin(37.*a+sin(15.*r));
 vec3 iris=tone*(.82+stria-.29*irisCoord.y)+vec3(.065,.022,.006)*(1.-smoothstep(.47,.69,r));
 iris=mix(iris,vec3(.033,.014,.009),smoothstep(.79,.96,r));
 iris=mix(vec3(.012,.006,.005),iris,smoothstep(pupil-.027,pupil+.026,r));
 vec3 sclera=mix(vec3(.86,.781,.689),vec3(.70,.405,.32),smoothstep(.53,.99,abs(sp.x)));
 float shadowLid=1.-.51*smoothstep(.45*lid-.29,.84*lid-.1,sp.y);
 diffuseColor.rgb=mix(iris,sclera,smoothstep(.96,1.02,r))*shadowLid;`)
 sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 cornea=reflect(-normalize(vViewPosition),normal);
 float catchlight=length((cornea.xy-vec2(-.315,.39))*vec2(.86,1.12));
 float low=length(cornea.xy-vec2(.45,.03));
 float pane=length((irisCoord-vec2(-.31,.35))*vec2(.89,1.17));
 float reflected=.67*(1.-smoothstep(.075,.156,pane))+(1.-smoothstep(.066,.126,catchlight))+.35*(1.-smoothstep(.026,.064,low));
 outgoingLight+=vec3(1.,.94,.82)*reflected*1.67*max(0.,cornea.z);
 outgoingLight+=vec3(.041,.051,.068)*smoothstep(.04,.48,cornea.y)*max(0.,cornea.z);
 #include <opaque_fragment>`)
 }
 return mat
}
// Hand-keyed fixations, in head space. Blink times follow changes of attention.
export function fixate(old,t,side,down,glance,lead,s,opening,shock){
 const smooth=(a,b)=>T.MathUtils.smoothstep(t,a,b)
 const focus=smooth(2.82,2.98)-smooth(10.12,10.26)+smooth(11.06,11.19)-smooth(13.19,13.36)
 const back=old?smooth(14.4,14.55):smooth(20.59,20.73)-smooth(28.65,28.78)
 const attend=Math.max(focus,back),sign=old?1:-1
 const flick=.03*(smooth(4.77,4.84)-smooth(5.24,5.33))-.044*(smooth(7.43,7.54)-smooth(7.8,7.91))
 const x=sign*(.078+.223*attend+.119*glance+.237*down)+flick+.28*lead-.245*s
 const y=(old?-.056:.098)*attend-.137*down-.083*glance+.018*Math.sin(3.7*t)
 return [x,y]
}
