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
 float along=dot(tangentFlow,normalize(eyeRay+windowLight))+.042*sin(16.*strandUV.y+4.*strandUV.x);
 float ridge=exp(-42.*pow(abs(along-.215),2.))*smoothstep(.12,.82,strandUV.y);
 float silk=exp(-14.*pow(abs(along+.115),2.0));
 float rimSilk=exp(-27.*pow(abs(dot(tangentFlow,normalize(eyeRay+farLight))-.1),2.0));
 float wrapped=.45+.55*dot(normal,windowLight);
 float phase=226.*strandUV.x+2.*sin(strandUV.y*4.);
 float groove=sin(phase)*.62+.38*sin(1.72*phase+.7);
 float fine=1.-smoothstep(.5,3.1,fwidth(phase));
 groove*=fine;
 float fiberPhase=95.*strandUV.x+1.6*sin(strandUV.y*5.2);
 float breakup=sin(fiberPhase)*(1.-smoothstep(.8,3.,fwidth(fiberPhase)));
 float filamentShade=.91+.09*cos(51.*strandUV.x+.41*sin(7.*strandUV.y));
 float filaments=(.78+.13*groove+.15*breakup)*filamentShade;
 float glints=exp(-65.*pow(abs(along-.112+.024*breakup),2.))*smoothstep(.09,.65,wrapped);

 float shaft=smoothstep(.0,.48,strandUV.y);
 float backlit=pow(1.-max(0.,dot(eyeRay,normal)),2.0)*max(.0,dot(normal,farLight));
 vec3 natural=diffuseColor.rgb*(.31+wrapped*.78+.27*shaft)*(.97+.09*groove);
 vec3 sheen=(vec3(.105,.070,.045)*silk*wrapped+vec3(.19,.132,.096)*rimSilk*max(.0,dot(normal,farLight)))*filaments;
 outgoingLight=mix(natural,outgoingLight,.66)*(.94+.064*breakup)+sheen*.63+vec3(.07,.049,.028)*ridge*filaments*wrapped+vec3(.077,.059,.04)*glints*filaments+vec3(.52,.288,.13)*backlit;
 outgoingLight=min(outgoingLight,vec3(.97,.89,.79));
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
 vec2 irisCoord=vec2(dot(sp,sideDir)*2.28,dot(sp,cross(gazeDir,sideDir))*1.91);
 // Shallow iris parallax under the cornea.
 irisCoord+=.047*(normalize(vNormal).xy-normalize(vViewPosition).xy);
 float r=length(irisCoord);
 float a=atan(irisCoord.y,irisCoord.x);
 float stria=.14*sin(72.*a+4.*r)+.063*sin(129.*a-7.*r)+.12*sin(37.*a+sin(15.*r));
 stria*=1.-smoothstep(.03,.23,fwidth(a));
 vec3 iris=tone*(.82+stria-.29*irisCoord.y)+vec3(.065,.022,.006)*(1.-smoothstep(.47,.69,r));
 iris=mix(iris,vec3(.033,.014,.009),smoothstep(.79,.96,r));
 iris=mix(vec3(.006,.003,.002),iris,smoothstep(pupil-.027,pupil+.026,r));
 vec3 sclera=mix(vec3(.632,.554,.493),vec3(.52,.299,.23),smoothstep(.53,.99,abs(sp.x)));
 float contour=.95*lid*pow(max(0.,1.-sp.x*sp.x),.66)-.13+look.y*.5*lid;
 float shadowLid=1.-.69*smoothstep(contour-.57,contour+.055,sp.y);
 float cornerAO=smoothstep(.61,.97,abs(sp.x));
 shadowLid*=1.-.42*cornerAO;
 iris+=vec3(.047,.024,.006)*smoothstep(.15,.81,-irisCoord.y)*(1.-smoothstep(.78,.97,r));
 shadowLid*=1.-.23*smoothstep(.34,.65,-sp.y);
 float meniscus=exp(-pow(abs(sp.y+.49*lid+.106-.19*sp.x*sp.x)*32.,2.));
 sclera+=vec3(.16,.095,.071)*meniscus;
 float gold=exp(-pow(abs(r-.68)*8.,2.))*(.5+.5*cos(a*29.+r*14.));
 iris+=vec3(.061,.029,.006)*gold*(1.-smoothstep(.06,.16,fwidth(a)));
 float ring=exp(-pow(abs(r-pupil-.082)*15.,2.));
 iris+=ring*vec3(.028,.016,.006);
 diffuseColor.rgb=mix(iris,sclera,smoothstep(.96,1.02,r))*shadowLid;`)
 sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 cornea=reflect(-normalize(vViewPosition),normal);
 float catchlight=length((cornea.xy-vec2(-.315,.39))*vec2(.86,1.12));
 float low=length(cornea.xy-vec2(.45,.03));
 float pane=length((irisCoord-vec2(-.271,.294))*vec2(.89,1.17));
 vec2 glass=(cornea.xy-vec2(-.28,.41))*vec2(4.2,6.3);
 float windowPane=(1.-smoothstep(.8,1.12,max(abs(glass.x),abs(glass.y))))*smoothstep(.014,.16,abs(glass.x));
 float reflected=.122*windowPane+.88*(1.-smoothstep(.082,.18,pane))+(1.-smoothstep(.036,.092,catchlight))+.35*(1.-smoothstep(.026,.064,low));
 outgoingLight+=vec3(1.,.94,.82)*reflected*1.18*min(1.,shadowLid*1.48)*(.51+.49*max(0.,cornea.z));
 outgoingLight+=vec3(.016,.024,.032)*smoothstep(.04,.48,cornea.y)*max(0.,cornea.z);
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
 const x=sign*(.078+.256*attend+.169*glance+.237*down)+flick+.28*lead-.25*s
 const y=(old?-.121:.152)*attend-.189*down-.276*glance+.018*Math.sin(3.7*t)
 const scan=.039*(smooth(3.9,3.99)-smooth(4.33,4.46))-.061*(smooth(9.14,9.23)-smooth(9.73,9.84))
 const dart=.11*(smooth(23.36,23.45)-smooth(24.08,24.21))
 const target=old?0:dart+.088*(smooth(18.23,18.31)-smooth(19.06,19.15))
 return [x+scan+target,y+.33*target-.052*(1.-opening)]
}
