import {makeGrip,hold} from './grip.js'
import {collect,followThrough} from './acting.js'
import {strand,eye,fixate} from './portrait.js'
import {lips as buildLips,track,hero,professor} from './features.js'
import * as T from 'three'
import {makeTex,makeBumpTex,makeKnitTex,makeDenimTex,makeSeatFabricTex,rbox} from '../detail_kit.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
document.body.appendChild(R.domElement)
R.setSize(1920,1080);R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.87
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap
const scene=new T.Scene(), cam=new T.PerspectiveCamera(33,16/9,.1,90)
scene.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment()).texture;scene.environmentIntensity=.20
scene.background=new T.Color(0xffe3dd);scene.fog=new T.FogExp2(0xffbb98,.014)
const {sin,cos,PI,exp,pow,abs,max,min,sqrt}=Math,V=(...a)=>new T.Vector3(...a),S=(a,b,t)=>T.MathUtils.smoothstep(t,a,b)
let seed=37;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
function group(o,x=0,y=0,z=0){let g=new T.Group();o.add(g);g.position.set(x,y,z);return g}
const mat=(color,roughness=.69,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra})
function add(o,g,m,x=0,y=0,z=0){let a=new T.Mesh(g,m);a.position.set(x,y,z);o.add(a);a.castShadow=a.receiveShadow=true;return a}
const ball=new T.SphereGeometry(1,36,26)
function ell(o,m,x,y,z,w,h,d){let a=add(o,ball,m,x,y,z);a.scale.set(w,h,d);return a}
const box=(o,m,x,y,z,w,h,d,r=.06)=>add(o,rbox(w,h,d,r,3),m,x,y,z)
function grid(o,m,n,k,fn){
 let pos=[],idx=[],uv=[],cols=[]
 for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
 let u=i/n,v=j/k,a=fn(u,v);pos.push(...a.slice(0,3));uv.push(u,v)
 if(a[3])cols.push(...a[3].toArray())
 let l=j*(n+1)+i;if(i*j)idx.push(l-n-2,l-n-1,l,l-n-2,l,l-1)}
 let g=new T.BufferGeometry();for(let [key,a,size] of [['position',pos,3],['uv',uv,2],['color',cols,3]])if(a.length)g.setAttribute(key,new T.Float32BufferAttribute(a,size))
 g.setIndex(idx);g.computeVertexNormals();return add(o,g,m)
}
function sweep(o,m,pts,r,taper=false,groove=0){
 let path=new T.CatmullRomCurve3(pts.map(a=>V(...a))),n=groove?24:16,k=groove?48:12,F=path.computeFrenetFrames(n,false),P=path.getSpacedPoints(n)
 return grid(o,m,k,n,(u,v)=>{
 let i=Math.round(v*n),a=u*2*PI,w=r*(taper?.018+pow(sin(PI*pow(v,1.42)),.68):1)*(1+groove*(sin(a*11+v*5)+.4*cos(17*a-v*3)))
 return P[i].clone().addScaledVector(F.normals[i],w*cos(a)).addScaledVector(F.binormals[i],w*sin(a)).toArray()})
}
const ivory=mat(0xdac0b3,.38),dark=mat(0x27131a),lip=mat(0xac5549),rose=mat(0xd77b63),frame=mat(0x352523,.28,.52),glint=new T.MeshBasicMaterial({color:0xffffff}),brass=mat(0xb98547,.32,.68)
const skin=mat(0xe39a76),neck=mat(0xb87259),hair=[0x38221a,0x623d27,0x513020,0x794e30].map(c=>mat(c,.52)),grey=[0x979496,0xaaa3a5,0xc6babc,0x767378].map(c=>mat(c,.59))
const knit=mat(0xffffff,.88,0,{map:makeKnitTex('#d1ac82','#946f54','#ffe0ae'),bumpMap:makeBumpTex(256,256,1,8,4,'knit'),bumpScale:.021}),blue=mat(0x284f91,.86,0,{bumpMap:makeBumpTex(128,128),bumpScale:.012}),tee=mat(0xeadbd4),tie=mat(0x704334),denim=mat(0xffffff,.85,0,{map:makeDenimTex()})
const plaid=mat(0xffffff,.82,0,{map:makeTex(128,128,c=>{c.fillStyle='#f3dcc3';c.fillRect(0,0,128,128);c.fillStyle='#a08877';for(let i=0;i<128;i+=32){c.fillRect(i,0,1,128);c.fillRect(0,i,128,1)}},3,3)})
// Curved, tapered locks with a second layer of individually rooted fibres.
function groom(h,H,old){
 const fibres=[],tones=[],coat=group(h),bindings=[]
 const threads=makeTex(512,256,(c,w,h)=>{
 c.fillStyle='#ddd6cf';c.fillRect(0,0,w,h)
 for(let j=0;j<870;j++){
 const x=rand()*512
 c.strokeStyle=rand()<.6?'rgba(40,35,32,.36)':'rgba(255,245,237,.53)'
 c.lineWidth=.5+rand()*1.43
 c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+7*rand(),80,x-6*rand(),169,x+3,256);c.stroke()}
 })
 const locks4=mat(0xffffff,.86,0,{map:threads,vertexColors:true})
 function tuft(points,r,index,loose=.5){
 const c=new T.CatmullRomCurve3(points.map(p=>V(...p))),N=23,P=c.getSpacedPoints(N),F=c.computeFrenetFrames(N,false)
 let twist=(rand()-.5)*1.57,offset=rand()*6,paint=locks4.clone();paint.color.copy(H[index%4].color)
 paint.color.multiplyScalar(.82+.37*rand());paint.roughness=.86;paint.vertexColors=true
 function point(u,v,lift=0){
 let i=Math.round(v*N),a=2*PI*u+twist*v+.178*sin(v*6+offset)
 let w=r*(.004+pow(sin(PI*(v**.823)),.761))*(1+.029*sin(a*7+v*3)+.014*cos(a*12+v*3))
 return P[i].clone().addScaledVector(F.normals[i],(w+lift)*cos(a)).addScaledVector(F.binormals[i],(.68*w+lift)*sin(a))}
 const lock=grid(coat,paint,26,N,(u,v)=>{
 let b=.51+.034*cos(69*u+v*4)+.029*sin(117*u)+.61*sin(v*PI)+.14*v
 return [...point(u,v).toArray(),new T.Color(b,b,b)]})
 strand(lock,c)
 lock.userData.flex=.54+.34*sin(offset)
 lock.userData.start=points[0]
 bindings.push([lock,fibres.length/3,43*N*2])
 for(let i=0;i<43;i++){
 let u=rand(),lift=.003+rand()**3*r*loose*.76,k=rand()-.5,phase=rand()*6
 let col=paint.color.clone().multiplyScalar(.28+1.53*rand()**3)
 let prev
 for(let j=0;j<=N;j++){
 let v=j/N,q=point(u+.033*sin(v*4+phase),v,lift*sin(v*PI))
 q.y+=loose*k*.109*v*v;q.x+=lift*k*v;q.z+=.008*sin(v*12+phase)*sin(v*PI)
 if(prev){fibres.push(...prev.toArray(),...q.toArray());tones.push(...col.toArray(),...col.toArray())}prev=q}
 }}
 ell(coat,H[0],0,.476,-.255,.922,.818,.894)
 for(let s of [-1,1]){
 for(let i=0;i<15;i++){
 let t=i/14,j=rand(),q=.82-.68*t
 if(old)tuft([[s*.491,q+.069,.504],[s*.781,q+.177,.395],[s*.914,q+.076+.066*j,-.074],[s*.804,q-.226,-.476],[s*.562,q-.36,-.759]],.066+.056*j,i,.29)
 else tuft([[s*.56,.889,.383-.73*t],[s*.846,.718-.537*t,.392-.639*t],[s*.959,.311-.541*t,.187-.667*t],[s*(.852+.17*j),.032-.747*t,.035-.611*t]],.091+.069*j,i,.72)
 }
 for(let i=0;i<6;i++)tuft([[s*.67,.61,.497],[s*.817,.351,.318],[s*.853,-.089+.099*rand(),.201-i*.032]],.036+i*.004,i,.41)}
 if(old){
 for(let i=0;i<12;i++){
 let t=i/12
 tuft([[-.38,.944,.585],[-.623,.877-.36*t,.583],[-.859,.726-.387*t,.297],[-.918,.447-.315*t,-.078],[-.716,.147-.139*t,-.584]],.07+.037*rand(),i,.38)}
 for(let i=0;i<19;i++){
 let t=i/18,a=rand()
 tuft([[.621,.741,.36-.92*t],[.422,1.108+.162*t,.681-.88*t],[.036,1.031+.353*t,.711-.961*t],[-.355,1.195+.164*t,.516-.911*t],[-.786,.866-.229*t,.145-.536*t]],.104+.063*a,i,.34)}
 for(let i=0;i<17;i++){
 let t=i/16,j=rand()
 tuft([[-.33,1.069-.274*t,.58],[-.668,1.031-.456*t,.501],[-.91,.765-.413*t,.119],[-.858,.521-.446*t,-.274],[-.712,.352-.498*t,-.645]],.047+j*.065,i,.44)}
 for(let i=0;i<8;i++)tuft([[.604,.89,.43],[.259,.896+.102*rand(),.767],[-.058,.978,.732],[-.369,1.113,.587]],.045,i,.6)
 }else{
 const paths=[
 [[.621,.714,.381],[.298,1.267,.637],[-.171,1.38,.521],[-.48,1.51,.29],[-.515,1.698,.039]],
 [[.294,.945,.508],[-.239,1.253,.856],[-.66,1.131,.537],[-1.004,1.263,.307]],
 [[.32,.848,.54],[-.06,.992,.927],[-.475,.78,.886],[-.734,.624,.737],[-1.12,.743,.531]],
 [[.446,.868,.19],[.715,.944,.618],[.911,.518,.432],[.865,.14,.366]],

 [[.566,.704,.466],[.281,.947,.843],[-.265,.997,.899],[-.767,.806,.625],[-1.102,1.041,.391]],
 [[.428,.721,.55],[.071,.852,.917],[-.446,.743,.815],[-.883,.536,.587],[-1.195,.674,.411]],
 [[.369,.67,.651],[-.124,.683,.935],[-.636,.574,.708],[-.858,.303,.511]],
 [[.437,.724,.63],[.216,1.106,.781],[-.417,1.293,.578],[-.851,1.199,.475],[-1.042,1.403,.279]],
 [[.533,.858,.386],[.387,1.285,.354],[-.207,1.432,.22],[-.553,1.571,.071]],
 [[.436,.783,.488],[.26,1.062,.761],[-.23,1.065,.898],[-.592,1.351,.697]],
 [[.409,.698,.612],[.667,1.024,.609],[.981,1.069,.318],[1.162,.944,.143]],
 [[.46,.661,.642],[.747,.866,.643],[.962,.586,.419],[1.139,.36,.335]],
 [[.451,.72,.718],[.685,.564,.712],[.76,.275,.475],[.943,.083,.31]],
 [[.442,.694,.713],[.821,.63,.619],[.947,.261,.314],[1.068,-.063,.248]],
 [[.56,.82,.431],[.791,1.246,.3],[.668,1.336,.031]],
 [[.417,.758,.613],[.263,.573,.817],[.113,.544,.891]],
 [[-.259,1.118,.35],[-.712,1.121,.512],[-.948,.831,.294],[-1.159,.968,.193]]]
 for(let [i,p] of paths.entries())for(let j=0;j<6;j++){
 let b=rand()-.5,k=rand()-.5
 tuft(p.map(([x,y,z],m)=>[x+.117*b+.042*rand(),y+b*.316+.076*rand(),z+.24*k+.073*sin(m+j)]),(.052+.082*rand())*(i===11?.55:1),i+j,.92)}
 }
 // Wisps crossing the part, temples and fringe soften the silhouette.
 for(let j=0;j<31;j++){
 let t=j/30,b=rand()
 if(old)tuft([[-.382,.833+.195*t,.58],[-.702,.757+.206*t,.49],[-.931,.497+.22*t,-.063],[-.786,.151+.27*b,-.617]],.029+.042*b,j,.46)
 else tuft([[.452,.722+.243*t,.58],[.152,.689+.27*b,.858],[-.469,.658+.24*t,.879],[-.895,.435+.53*b,.563],[-1.026-.183*b,.65+.388*t,.315]],.032+.045*b,j,.76)
 }

 if(old){
 for(let side of [-1,1])for(let j=0;j<17;j++){
 const f=j/16
 tuft([[side*.42,1.02-.46*f,-.321],[side*.702,.942-.702*f,-.619],[side*.613,.672-.794*f,-.848],[side*.356,.365-.76*f,-1.013],[side*.12,.133-.743*f,-.998]],.074+.055*rand(),j,.43)}
 for(let j=0;j<24;j++){
 const a=j/23
 tuft([[.302,.842,.63-.64*a],[.586,1.016-.076*a,.49-.742*a],[.797,.942-.28*a,.213-.54*a],[.866,.562-.39*a,-.12-.304*a],[.721,.221-.34*a,-.457]],.061+.052*rand(),j,.41)}
 }else{
 for(let i=0;i<19;i++){
 const a=rand(),b=rand()
 tuft([[.48,.78,.55],[.16,.824+.141*b,.948],[-.24,.669+.124*b,.95],[-.59,.49+.31*a,.81],[-.76-.14*a,.335+.355*a,.58]],.022+.042*b,i,.85)}
 for(let side of [-1,1])for(let j=0;j<24;j++){
 const a=j/24,q=rand()
 tuft([[side*.39,1.02,.22-a*.97],[side*.692,.965-a*.36,.11-a*.914],[side*.899,.72-a*.52,-.09-a*.638],[side*(.937-.113*a),.343-.76*a,-.275-.427*a],[side*(.831-.104*a),-.047-.607*a,-.391-.242*a]],.087+.049*q,j,.57)}
 for(let j=0;j<12;j++){
 const a=rand(),b=rand()
 tuft([[.062,.81,.338],[.29,1.27,.55-a*.53],[.66,1.31+b*.156,.36-a*.42],[1.029,1.16-.53*a+.12*b,.175-a*.521]],.041+.085*a,j,.95)}
 coat.scale.set(.92,.931,.967)
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(fibres,3));geom.setAttribute('color',new T.Float32BufferAttribute(tones,3))
 coat.add(new T.LineSegments(geom,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.257,depthWrite:false})))
 // Transform wisps with the same guide as their parent lock.
 const pos=geom.attributes.position
 let rest
 const p=V()
 coat.sync=()=>{
  rest??=pos.clone()
  for(const [lock,start,count] of bindings){
   lock.updateMatrix()
   for(let j=start;j<start+count;j++){
    p.fromBufferAttribute(rest,j).applyMatrix4(lock.matrix)
    pos.setXYZ(j,p.x,p.y,p.z)
   }
  }
  pos.needsUpdate=true
 }
 return coat
}
function actor(old){
 let root=group(scene),body=group(root),h=group(body),wool=old?knit:blue,H=old?grey:hair,eyes=[]
 const gaussian=(x,a)=>exp(-(x*x)/(a*a)),width=old?.846:.804
 const base=new T.Color(old?0xca8b70:0xd99573)
 function surface(u,v){
 let y=2.42*v-1.21,a=(u-.5)*PI*2,f=max(0,cos(a)),r=pow(max(0,1-pow(abs(y/1.21),2.73)),.393)
 let jaw=S(.056,1.245,-y)
 const jawPlane=1-(old?.18:.207)*jaw+(old?.024:.059)*exp(-((y+.936)**2)/.042)
 let x=width*r*sin(a)*jawPlane,X=abs(x)
 y-=(!old?.076:.038)*S(.72,1.21,-y)*f
 let d=.869*r*cos(a)-.038+(old?.276:.289)*jaw+(old?.12:0)*S(.06,1.2,-y)*f+.046*S(.14,.74,-y)
 let G=(xx,yy,wx,wy)=>gaussian(X-xx,wx)*gaussian(y-yy,wy)
 // Distinguish a narrow bridge, rounded tip, columella and alar wings.
 const tip=exp(-pow(X/(old?.206:.184),2.58)-pow(abs(y+(old?.292:.263))/(old?.157:.122),2.76))
 let nose=G(0,-.097,.118,.338)*(old?.16:.118)
 nose+=tip*(old?.238:.117)+G(.15,-.298,.078,.064)*(old?.102:.079)
 nose+=G(0,-.328,.069,.057)*.055+G(0,-.264,.201,.175)*(old?.122:.047)
 d+=f*(nose-.078*G(.33,.038,.246,.162)+.071*G(.32,.25,.34,.146)+.079*G(.441,-.205,.23,.19)-.017*G(.52,-.59,.28,.239)+.014*G(0,-.49,.31,.156)-.052*G(0,-.613,.251,.079)+.091*G(0,-1.003,.351,.165)-.03*G(0,-.713,.21,.065))
 d+=f*(.013*G(.051,-.437,.031,.084)-.015*G(.286,-.607,.044,.053))
 d+=f*(.048*G(.46,-.288,.27,.23)-.018*G(.35,-.14,.17,.046)-.024*G(.088,-.356,.051,.024)+.032*G(.06,-.96,.28,.18)-.016*G(.32,.067,.174,.122))
 d+=f*(.029*G(.55,-.176,.175,.163)-.036*G(.563,-.478,.181,.174)+.036*G(.392,.249,.27,.123)-.018*G(.231,-.314,.036,.079))
 if(old){
 // Smooth union with a rounded nose tip in the profile view.
 const disk=(X/.207)**2+((y+.306)/.162)**2
 if(disk<1&&f>.64){
 const dome=1.137+.202*sqrt(max(.0,1-disk))
 const k=.062
 const blend=max(0,k-abs(d-dome))
 d+=S(.0,.29,1-disk)*(max(d,dome)+blend*blend/(4*k)-d)
 }}
 if(old)d-=.026*f*G(.214-.36*(y+.32),-.45,.035,.158)
 let col=base.clone().lerp(new T.Color(0xbf5143),f*(.37*G(.51,-.265,.23,.175)+.73*G(0,-.24,.219,.161)+.31*G(.33,-.127,.21,.048)))
 col.lerp(new T.Color(0x674642),(old?.245:.122)*S(.39,.79,-y)*(1-G(0,-.62,.276,.18)))
 col.multiplyScalar(1-.34*f*G(.32,.094,.246,.22)-.24*G(0,-.352,.191,.046)-.17*S(.34,.87,y)-.16*G(.23,-.626,.099,.077))
 let temple=G(.65,.14,.169,.35), crease=G(.321,-.135,.221,.046)
 col.multiplyScalar(1-.228*temple-.084*crease-.212*G(.474,.537,.356,.142)-.127*G(.235,-.701,.244,.044)-.203*G(.78,-.105,.09,.194))
 if(old) col.multiplyScalar(1-.125*G(.217-.367*(y+.32),-.463,.037,.163)-.21*G(0,-.49,.341,.141))
 const tint=G(0,-.338,.245,.103)+G(.52,-.22,.24,.146)
 col.lerp(new T.Color(0xd56050),.21*tint*f)
 const crease2=G(.38,-.13-.048*cos((X-.35)*8),.186,.014)+G(.545,.083,.067,.026)
 if(old)col.multiplyScalar(1-.15*crease2-.086*G(.26,.436+.022*sin(X*10),.217,.009))
 col.multiplyScalar(1+.019*sin(114*x+27*y)*cos(102*y)-.15*G(.095,-.353,.064,.028)-.14*G(.29,-.61,.045,.039))
 d+=f*(.043*G(.49,-.375,.185,.18)-.017*G(.397,-.593,.15,.142)+.028*G(.17,-.49,.233,.091))
 const socket=G(.342,.135,.213,.098),fold=G(.326,-.148-.023*cos(X*13),.171,.019)
 col.multiplyScalar(1-.158*socket-.091*fold-.14*G(.14,.666,.49,.19)-.061*G(.264,-.536,.12,.037))
 col.lerp(new T.Color(0xb84d3b),f*(.165*G(.165,-.288,.198,.094)+.125*G(.54,-.354,.217,.149)))
 if(!old){
 const stubble=S(.50-.315*X,.92-.352*X,-y)*(.105+.115*(.5+.5*sin(263*x+31*cos(y*78))*cos(221*y)))
 col.lerp(new T.Color(0x674233),stubble)
 }
 const orbit=G(.324,-.129-.028*cos(12*(X-.324)),.191,.024)
 const cheekPlane=G(.483,-.27,.19,.168)
 d+=f*(.023*cheekPlane-.013*orbit+.017*G(.311,-.124,.172,.071)-.015*G(.572,-.554,.138,.224))
 col.multiplyScalar(1-f*((old?.141:.075)*orbit+.091*G(.371,.243,.197,.055)))
 col.lerp(new T.Color(0xde715a),f*.166*cheekPlane)
 const smileLine=G(.20-.47*(y+.35),-.494,.032,.15)
 const underLip=G(0,-.752,.217,.042)
 d+=f*(.029*G(.41,-.29,.20,.165)-.018*smileLine-.018*underLip+.025*G(.13,-.305,.079,.041))
 col.multiplyScalar(1-f*(.125*smileLine+.201*underLip+.135*G(.36,.221,.24,.038)))
 col.lerp(new T.Color(0x89382e),f*.44*G(.09,-.345,.048,.024))
 return [x,y,d,col]}
 const faceMesh=grid(h,mat(0xffffff,.64,0,{vertexColors:true,bumpMap:makeBumpTex(256,256,.86,4,2,'skin'),bumpScale:.01}),208,144,surface)
 faceMesh.material.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
 float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.);
 vec3 V=normalize(vViewPosition);
 vec3 lightDir=normalize(mat3(viewMatrix)*vec3(-.98,.39,-.55));
 float wrap=pow(max(.0,dot(V,-lightDir)),2.)*smoothstep(-.48,.23,dot(normal,lightDir));
 outgoingLight+=vec3(.103,.043,.024)*edge+vec3(.164,.058,.025)*wrap;
 float grazing=1.-smoothstep(.12,.69,abs(dot(normal,V)));
 vec3 warm=vec3(.125,.043,.019)*grazing*max(.0,dot(normal,lightDir));
 outgoingLight+=diffuseColor.rgb*vec3(.044,.02,.017)+warm;
 #include <opaque_fragment>`)}
 const g=faceMesh.geometry,verts=g.attributes.position
 const lowerJaw=verts.clone(),cheek=verts.clone()
 for(let n=0;n<verts.count;n++){
 const x=verts.getX(n),y=verts.getY(n),z=verts.getZ(n)
 const open=S(.47,.925,-y)*S(-.15,.58,z)
 lowerJaw.setXYZ(n,x,y-.157*open,z-.038*open)
 const lift=exp(-(((abs(x)-.407)/.256)**2+((y+.282)/.246)**2))*S(.01,.41,z)
 cheek.setXYZ(n,x+.019*lift*Math.sign(x),y+.058*lift,z+.04*lift)}
 g.morphAttributes.position=[lowerJaw,cheek];faceMesh.updateMorphTargets()
 const muscles=buildMuscles(faceMesh)
 // Root the fine jaw hairs on the deforming cheek triangles.
 const follicles=[],roots=[]
 for(let n=0;n<verts.count;n++){
 const x=verts.getX(n),y=verts.getY(n),z=verts.getZ(n)
 if(z<.135||y>-.795+.64*abs(x)||abs(x)<.315&&y>-.834)continue
 const noise=(sin(n*133.15)*119.1)%1
 if(abs(noise)<(old?.91:.49))continue
 roots.push(n)
 follicles.push(x,y,z,x+.005*noise,y-.01-.008*noise,z+.01)}
 const fibreGeo=new T.BufferGeometry()
 const tuftPos=new T.Float32BufferAttribute(follicles,3)
 fibreGeo.setAttribute('position',tuftPos)
 const tuftMesh=new T.LineSegments(fibreGeo,new T.LineBasicMaterial({color:0x512a22,transparent:true,opacity:old?.16:.227,depthWrite:false}))
 h.add(tuftMesh)
 function comb(){
 const p=V()
 for(let j=0;j<roots.length;j++){
 faceMesh.getVertexPosition(roots[j],p)
 const r=(sin(roots[j]*13.37)+1)*.005
 tuftPos.setXYZ(j*2,p.x,p.y,p.z+.002)
 tuftPos.setXYZ(j*2+1,p.x+Math.sign(p.x)*r,p.y-.01-r,p.z+.006+r)}
 tuftPos.needsUpdate=true
 }

 const freckles=[]
 for(let i=0;i<310;i++){
 let a=(rand()-.5)*.31, y=-.209-.105*rand()-.048*sin(a*12)+.09*rand()
 const [x,b,z]=surface(.5+a,(y+1.21)/2.42)
 if(abs(x)>.226&&abs(x)<.39||rand()<.42)continue
 freckles.push(x,b,z+.003)}
 const spots=new T.BufferGeometry()
 spots.setAttribute('position',new T.Float32BufferAttribute(freckles,3))
 h.add(new T.Points(spots,new T.PointsMaterial({size:.028,color:0x87381f,opacity:.31,transparent:true,depthWrite:false})))
 let dots=[]
 for(let i=0;i<(old?285:0);i++){
 let a=(rand()-.5)*.54,y=-.369-rand()*.771
 let [x,b,z]=surface(.5+a,(y+1.21)/2.42)
 if(abs(x)<.28&&y>-.81||y>-.366- .341*(1-abs(x)/.8))continue
 dots.push(x,b,z+.001,x+.005*Math.sign(x),b-.007-rand()*.012,z+.007)}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(dots,3))
 const beard=new T.LineSegments(geo,new T.LineBasicMaterial({color:0x381717,transparent:true,opacity:.309}));h.add(beard)
 ell(body,neck,0,-1.198,-.045,.424,.815,.486)
 for(let s of [-1,1]){
 let ear=group(h,s*.852,-.083,.06);ear.rotation.y=s*.876;ear.scale.setScalar(old?1.258:1.173)
 grid(ear,mat(0xffffff,.71,0,{vertexColors:true,side:T.DoubleSide}),60,30,(u,v)=>{
 const a=2*PI*u,d=sin(v*PI*.49),w=.205*(1+.145*sin(a)),r=exp(-((d-.77)**2)/.028)
 const col=new T.Color(0x9e4433).lerp(new T.Color(0xd97c5c),.76*S(.14,.85,d)+.21*r)
 return [w*d*cos(a),.33*d*sin(a),.132*cos(v*PI*.49)-.091*exp(-d*d/.21)+.071*r,col]})
 ell(ear,rose,0,0,-.033,.201,.316,.075)
 sweep(ear,skin,[[-s*.06,-.17,.138],[s*.076,.037,.122],[s*.058,.163,.131],[-s*.106,.133,.093]],.035,true)
 ell(ear,rose,-s*.069,-.081,.141,.052,.067,.026)
 sweep(ear,rose,[[-s*.102,.123,.092],[s*.024,.207,.119],[s*.122,.148,.114],[s*.119,-.041,.11],[s*.045,-.165,.129]],.022,true)
 ell(h,mat(0x733527),s*.101,-.346,old?1.27:1.053,.029,.011,.014).rotation.z=s*.2
 let e=group(h,s*.319,old?.044:.021,old?.661:.654);e.rotation.y=s*.311;e.scale.set(old?.993:1.035,old?.966:1.033,1)
 const white=ell(e,eye(old),0,0,0,.209,.175,.159)
 white.castShadow=false
 const gaze=white.material.userData.eye
 let lids=[]
 for(let k of [-1,1]){
 let m=mat(0xffffff,.68,0,{vertexColors:true,side:T.DoubleSide})
 const n=44,w=18
 function vertex(u,v,open,aim=0){
 let a=(2*u-1),b=sqrt(max(0,1-a*a)),x=.215*a
 const taper=pow(b,1.32)
 let edge=(-.023+.005*a*a+taper*open*(k===1?.169-.019*s*a:-.107-.007*s*a))-.012*s*a
 edge-=.014*taper*(1-open)
 edge+=taper*aim*open*(k===1?.112:.045)
 let y=edge*(1-v)+v*k*(.183*b+.034)
 let z=.162*sqrt(max(.006,1-(x/.219)**2-(y/.181)**2))
 z+=.011+.013*sin(v*PI)-.085*v**2+.009*(1-min(1,open))
 z-=.012*b*exp(-(((v-.52)/.105)**2))
 z-=.019*S(.72,1,abs(a))
 let c=base.clone().lerp(new T.Color(0x943e36),.36*(1-v)+.23*exp(-((v-.58)**2)/.019))
 if(v<.045)c.lerp(new T.Color(k===1?0x311e18:0xce806b),.52+.48*b)
 if(k===1)c.multiplyScalar(.91+.09*v)
 if(k===1)c.multiplyScalar(1-.18*exp(-((v-.441)**2)/.0048))
 return [x*(1+.215*v),y,z,c]}
 const patch=grid(e,m,n,w,(u,v)=>vertex(u,v,1))
 // A tapered lash line and a finer, moist lower lid share the animated rim.
 const trim=grid(e,mat(k===1?0x452619:0xe89b83,k===1?.72:.26,0,{side:T.DoubleSide}),n,3,()=>[0,0,0])
 trim.castShadow=false;trim.frustumCulled=false
 let geo=patch.geometry;geo.attributes.position.setUsage(T.DynamicDrawUsage)
 lids.push((open,aim)=>{
 let pos=geo.attributes.position
 for(let j=0;j<=w;j++)for(let i=0;i<=n;i++){
 let [x,y,z]=vertex(i/n,j/w,open,aim)
 pos.setXYZ(j*(n+1)+i,x,y,z)}
 const edge=trim.geometry.attributes.position
 for(let i=0;i<=n;i++){
  const at=i/n,w=sin(PI*at)**.65
  for(let j=0;j<=3;j++){
   const v=j/3
   edge.setXYZ(j*(n+1)+i,pos.getX(i),pos.getY(i)+k*w*(v-.25)*(k===1?.009:.004),pos.getZ(i)+w*(.003+.0025*sin(v*PI)))
  }
 }
 edge.needsUpdate=true;trim.geometry.computeVertexNormals()
 pos.needsUpdate=true;geo.computeVertexNormals()})
 }
 let brow=group(h,s*.344,.324,.81);brow.rotation.y=s*.409;brow.scale.set(1.057,1.02,.61)
 for(let i=0;i<11;i++){
 let d=rand()*.018
 sweep(brow,H[i%4],[[-s*.236,d+i*.005,-.025],[-s*.155,.006+i*.011,.026],[s*.061,.019+i*.007,.011],[s*.231,-.051+d,-.054]],.022,true,.045)}
 for(let i=0;i<26;i++){
 let a=i/26,x=s*(a*.383-.213),y=.014+.036*sin(a*PI)
 sweep(brow,H[i%4],[[x,y,.026],[x+s*.049,y+.076*rand(),.046],[x+s*.064,y+.041+.031*rand(),.014]],.004,true)}
 eyes.push({white,e,gaze,brow,s,lids})
 if(old){
 let rim=add(h,new T.TorusGeometry(.275,.014,12,64),frame,s*.35,-.019,1.074);rim.rotation.y=s*.19;rim.rotation.x=-.24;rim.castShadow=false
 const lensGlass=ell(h,new T.MeshPhysicalMaterial({color:0xe7d3c5,metalness:.19,roughness:.071,transparent:true,opacity:.049,depthWrite:false}),s*.35,-.019,1.074,.277,.272,.022)
 lensGlass.rotation.copy(rim.rotation);lensGlass.castShadow=false
 sweep(h,frame,[[s*.618,0,1.049],[s*.82,.047,.431],[s*.872,.118,-.064],[s*.891,.06,-.205]],.016).castShadow=false
 // Fine swept hairs follow a continuous moustache volume on each side.
 const whisker=(t,r,h)=>{
 const w=sin(PI*(.12+.88*t))**.68
 return [s*(.002+.528*t),-.469-.089*sin(t*PI)+.112*t**5+w*r,
  1.232-.323*t+.065*sin(t*PI)+w*h]}
 const plume=grid(h,mat(0xffffff,.78,0,{side:T.DoubleSide,vertexColors:true}),32,30,(u,t)=>{
 const theta=u*2*PI
 const col=H[1].color.clone().multiplyScalar(.67+.25*sin(theta)+.16*sin(theta*13+.4*t))
 return [...whisker(t,.113*sin(theta),.091*cos(theta)),col]})
 for(let i=0;i<98;i++){
 const angle=2.7*rand()-1.35,tail=.78+.218*rand(),root=.13*rand()
 const points=Array.from({length:7},(_,j)=>{
 const t=root+(tail-root)*j/6,a=angle-.28*sin(t*PI)
 return whisker(t,.118*sin(a)+.009*sin(10*t+i),.098*cos(a))})
 const tuft=sweep(h,H[i%4],points,.004+rand()*.007,true)
 tuft.castShadow=false}
 }
 }
 if(old)sweep(h,frame,[[-.091,-.015,1.109],[0,.032,1.161],[.091,-.015,1.109]],.017)
 let mouth=group(h,0,-.604,.971)
 if(old)mouth.position.set(0,-.671,1.023)
 // Project the lip contour onto the animated face grid. Solve y then x
 // along the front meridian, retaining lip relief during asymmetric smiles.
 const sample=V(),row=V()
 function skinDepth(x,y){
 const point=(i,j)=>faceMesh.getVertexPosition(j*209+i,sample)
 let j=Math.floor((y+1.21)*144/2.42),i=104
 for(let pass=0;pass<2;pass++){
 while(point(i,j).y>y)j--
 while(point(i,j+1).y<y)j++
 while(point(i,j).x>x)i--
 while(point(i+1,j).x<x)i++}
 const at=k=>{
 row.copy(point(i,k))
 point(i+1,k)
 return row.lerp(sample,T.MathUtils.clamp((x-row.x)/(sample.x-row.x),0,1))}
 const low=at(j),z=low.z,b=low.y
 const hi=at(j+1)
 return z+(hi.z-z)*T.MathUtils.clamp((y-b)/(hi.y-b),0,1)}
 const articulate=buildLips(mouth,grid,mat,old,skinDepth,faceMesh)
 const coat=groom(h,H,old)
 if(!old){
 // Comb the front up at the part and expose the inner brows.
 for(const mesh of coat.children){
 const g=mesh.geometry
 if(!g||!g.attributes.position)continue
 if(g===ball)continue
 const pos=g.attributes.position
 for(let j=0;j<pos.count;j++){
 const x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j)
 const fall=exp(-(((x-.12)/.63)**2+((y-.55)/.295)**2))*S(.48,.82,z)
 pos.setY(j,y+.248*fall)
 const tuft=exp(-(((x+.84)/.38)**2+((y-.77)/.48)**2))*S(.22,.57,z)
 pos.setX(j,x+.013*fall+.148*tuft+.096*S(.33,.83,z)*S(.7,1.17,y))
 pos.setY(j,pos.getY(j)+.098*tuft-.134*S(1.19,1.77,y)+.107*S(.57,.85,z)*S(.34,.94,y)*exp(-(((x+.236)/.42)**2))-.135*S(.32,.84,x)*S(.31,.74,z)*S(.47,1,y))}
 if(mesh.isMesh)g.computeVertexNormals()}
 }
 // Short filaments around the brow and the cheek side of the sideburn.
 for(let side of [-1,1])for(let j=0;j<14;j++){
 const a=j/14
 sweep(coat,H[j%4],[[side*.746,.445,.382],[side*.803,.24,.348-a*.138],[side*.841,.148-.178*a,.243],[side*.836,.053-.192*a,.172]],.008,true)}
 function expression(open,smile,width){
   // Use displacement morphs so live facial edits keep their full weight.
   if(!g.morphTargetsRelative){
    for(const target of g.morphAttributes.position){
     for(let i=0;i<target.array.length;i++)target.array[i]-=verts.array[i]
     target.needsUpdate=true
    }
    g.morphTargetsRelative=true
   }
   faceMesh.morphTargetInfluences[0]=open
   faceMesh.morphTargetInfluences[1]=smile
   beard.position.y=-.07*open
   mouth.position.y=(old?-.677:-.601)-.004*open+.007*smile
   mouth.scale.setScalar(1)
   mouth.rotation.z=smile*.042
 }

 // Torso panels follow an elliptical chest, with ribbing running along the opening.
 let arms=[]
 const cloth=old?knit:blue
 const rib=cloth.clone(),panel=cloth.clone()
 panel.side=rib.side=T.DoubleSide
 const knitTex=makeTex(256,256,c=>{
 c.fillStyle='#9d7755';c.fillRect(0,0,256,256)
 for(let j=-1;j<33;j++)for(let i=0;i<16;i++){
 c.strokeStyle='#765336';c.lineWidth=5;c.beginPath();c.moveTo(i*16+1,j*8);c.lineTo(i*16+7,j*8+7);c.lineTo(i*16+13,j*8);c.stroke()
 c.strokeStyle='#ceab83';c.lineWidth=3.6;c.stroke()}},9,4.7)
 if(old){
 panel.map=knitTex;panel.bumpMap=knitTex;panel.bumpScale=.014
 rib.map=makeKnitTex('#bd966d','#765441','#e3c098');rib.map.repeat.set(.65,4)
 rib.map.rotation=PI/2;rib.bumpMap=rib.map;rib.bumpScale=.013
 }
 const shirt=(old?plaid:tee).clone();shirt.side=T.DoubleSide
 if(old){shirt.map=plaid.map.clone();shirt.map.repeat.set(1.9,4.8)}
 function torso(a,v){
 let y=-4.453+3.24*v,x=sin(a),z=cos(a)
 let fold=.012*sin(19*a+4*v)+.013*sin(12*a-8*v)+.062*sin(42*v+12*abs(x))*S(.55,.96,abs(x))*(1-S(.56,.81,v))
 let width=1.251+.075*cos(v*5.5)+.118*S(.54,.84,v)-.899*S(.78,1,v)
 return [x*(width+fold),y,z*(.741+.073*cos(v*5)+fold-.222*S(.78,1,v))-.11]}
 function gap(v){return old?.006+.762*pow(S(.449,1.13,v),1.04):.198+.728*S(.45,1.06,v)}
 grid(body,shirt,54,72,(u,v)=>{
 let a=(u-.5)*2.16,b=gap(v),z=.529+.018*sin(v*PI*3)
 let x=.621*sin(a),y=-4.45+v*(2.903+.211*(1-cos(a*1.39)))
 return [x,y,z-.263*(1-cos(a))-.044*S(.86,1,v)+.005*cos(23*a)*sin(PI*v)]})
 grid(body,shirt,54,8,(u,v)=>{
 let a=(u-.5)*2.16
 return [.621*sin(a),-1.547+.211*(1-cos(a*1.39))-.094*v,.502-.263*(1-cos(a))+.014*sin(v*PI)]})
 for(let s of [-1,1]){
 grid(body,panel,76,86,(u,v)=>{let a=gap(v);let [x,y,z]=torso(s*(a+u*(PI-a)),v);return [x+s*.064*S(.81,1,v)*(1-u),y,z-.173*S(.83,1,v)*(1-u)]})
 const edge=(u,v)=>{
 let [x,y,z]=torso(s*(gap(v)+u*(old?.214:.165)),v); x+=s*.069*S(.81,1,v); z-=.173*S(.83,1,v)
 return [x,y,z+.091+.021*sin(u*PI)]}
 grid(body,rib,12,88,edge)
 let seam=Array.from({length:18},(_,i)=>edge(.99,i/17))
 sweep(body,cloth,seam,.014)
 if(old){
 let corners=[[s*.439,-1.192,.047],[s*.036,-1.486,.565],[s*.257,-1.805,.647],[s*.526,-1.444,.453]]
 grid(body,shirt,18,24,(u,v)=>{
 let [a,b,c,d]=corners.map(p=>V(...p));let f=a.lerp(b,u).lerp(d.lerp(c,u),v);f.z+=.036*sin(u*PI);return f.toArray()})
 sweep(body,tee,corners.slice(1),.009)
 }else{
 ell(body,blue,s*.655,-1.567,.022,.389,.393,.476).rotation.z=s*.53
 let hood=[[s*.05,-1.067,-.699],[s*.565,-1.133,-.399],[s*.817,-1.315,.042],[s*.613,-1.548,.336],[s*.441,-1.981,.631],[s*.288,-2.482,.643]]
 sweep(body,blue,hood,.207,true)
 sweep(body,mat(0x263d71),hood.map(([x,y,z])=>[x*.882,y+.054,z+.073]),.1,true)
 sweep(body,blue,hood.map(([x,y,z])=>[x*.953,y+.089,z+.133]),.041,true)
 sweep(body,ivory,[[s*.526,-1.869,.813],[s*.571,-2.32,.761],[s*.594,-2.894,.741]],.018)
 for(let i=0;i<49;i++){
 let [x,y,z]=edge(.01,.202+i*.012)
 box(body,ivory,x,y,z+.024,.044,.019,.022,.004)}
 }
 for(let j=0;j<73;j++){
 let [x,y,z]=edge(.84,.08+.012*j)
 ell(body,old?knit:blue,x,y,z+.013,.009,.012,.009).castShadow=false}
 let sleeve=group(body,s*1.061,-1.922,-.132);arms.push(sleeve)
 const wrist=[s*(old?-.484:-.263),old?-1.313:-1.76,old?1.162:1.349]
 const path=new T.CatmullRomCurve3([[-s*.695,.248,-.122],[-s*.034,-.058,-.044],[s*.201,-.557,.062],[s*.251,-1.048,.301],[s*.108,-1.211,.704],wrist].map(p=>V(...p)))
 const F=path.computeFrenetFrames(84,false),P=path.getSpacedPoints(84)
 const sleeveMat=panel.clone()
 if(old){sleeveMat.map=panel.map.clone();sleeveMat.map.repeat.set(4.3,4.3);sleeveMat.bumpMap=sleeveMat.map}
 grid(sleeve,sleeveMat,56,84,(u,v)=>{
 let i=Math.round(v*84),a=2*PI*u,r=.382-.139*v+.046*sin(v*PI*2)+(.029*sin(66*v+4*sin(a))+.019*cos(81*v-3*a))*exp(-((v-.688)**2)/.025)+.014*sin(a*8+7*v)
 return P[i].clone().addScaledVector(F.normals[i],r*cos(a)).addScaledVector(F.binormals[i],r*sin(a)).toArray()})
 ell(sleeve,rib,...wrist,.256,.226,.172)
 let hand=group(sleeve,...wrist)
 ell(hand,skin,0,-.092,.135,.238,.161,.209)
 for(let i=0;i<4;i++){
 let x=(i-1.5)*.108,d=.013*abs(i-1.3)
 sweep(hand,skin,[[x*.86,-.051,.171],[x,-.102,.302],[x,-.226+d,.348],[x,-.345+2*d,.303]],.058)
 ell(hand,skin,x,-.345+2*d,.303,.058,.064,.058)
 ell(hand,mat(0xe9ac91),x,-.341+2*d,.357,.038,.039,.009)}
 ell(hand,skin,-s*.229,-.151,.167,.086,.154,.097).rotation.z=-s*.46
 if(!old){ell(body,denim,s*.663,-4.245,.651,.504,.483,1.183);ell(body,denim,s*.674,-5.328,1.492,.41,1.385,.41)}
 }
 if(old){
 ell(body,tie,0,-1.561,.582,.148,.168,.084)
 sweep(body,tie,[[0,-1.622,.562],[0,-1.939,.556],[0,-2.763,.587]],.092)
 for(let i=0;i<4;i++)ell(body,tie,0,-2.87-i*.39,.752,.077,.077,.034)}
 else sweep(body,tee,[[-.537,-1.348,.344],[-.357,-1.478,.448],[0,-1.55,.504],[.357,-1.478,.448],[.537,-1.348,.344]],.038)
 let bag=group(body,0,-4.184,1.276)
 bag.visible=old
 const leather=mat(0x643328,.47,0,{bumpMap:makeBumpTex(128,128,1,3,2,'leather'),bumpScale:.012})
 box(bag,leather,0,0,0,2.32,1.487,.61,.119)
 box(bag,mat(0x804532,.52),0,.321,.249,2.316,.781,.189,.08)
 for(let s of [-1,1]){
 box(bag,frame,s*.767,0,.354,.143,1.39,.054,.022)
 box(bag,brass,s*.767,-.145,.394,.202,.2,.052,.029)
 box(bag,leather,s*.767,-.14,.416,.132,.113,.03,.013)}
 for(let i=0;i<51;i++){
 let x=(i-25)*.042
 box(bag,mat(0xb07758),x,.013,.346,.026,.007,.007,.002)}
 box(bag,brass,0,-.052,.372,.312,.248,.075)
 ell(bag,frame,0,-.045,.421,.057,.047,.019)
 sweep(bag,frame,[[-.339,.672,0],[-.265,.94,0],[.265,.94,0],[.339,.672,0]],.071)
 return {comb,articulate,old,muscles,faceMesh,expression,coat,body,root,h,eyes,mouth,bag,arms}
}
const locks=makeTex(128,512,(c,w,h)=>{
 c.clearRect(0,0,w,h)
 for(let i=0;i<85;i++){
 let x=rand()*128;c.strokeStyle=rand()>.6?'#fff':'#bba9a2';c.lineWidth=.4+1.8*rand()
 c.beginPath();c.moveTo(x,0);c.quadraticCurveTo(x+rand()*11,260,x+rand()*14-7,512-48*rand());c.stroke()}
})
const prof=actor(true),kid=actor(false)
const bus=group(scene)
const teal=mat(0x669695),seat=mat(0x7fa7a1,.83,0,{bumpMap:makeSeatFabricTex(),bumpScale:.015}),rail=mat(0xd79947,.34,.32),trim=mat(0x91574c),wall=mat(0xe4c1a5)
box(bus,wall,0,3.48,-7,14,.28,27)
box(bus,frame,0,-7.15,-7,14,.28,27)
for(let s of [-1,1]){
 box(bus,teal,s*6,-4.896,-8,.37,5.34,28);box(bus,teal,s*6,2.483,-8,.34,1.76,28)
 for(let i=0;i<7;i++){
 let z=4-i*4
 box(bus,teal,s*6,0,z,.44,5.24,.307)
 box(bus,frame,s*6,0,z,.48,.132,4.1)
 box(bus,trim,s*5.5,2.344,z,.25,1.02,3.93)
 box(bus,wall,s*5.323,2.344,z,.17,.802,3.81)
 box(bus,rail,s*5.1,1.63,z,.12,.119,4.16)
 box(bus,mat([0xe6ac8b,0xa28d94,0xe3c3a0][i%3]),s*11,-4.1,z*1.8,3,7+2*rand(),6.9)
 for(let j=0;j<3;j++)box(bus,wall,s*9.45,-1,z*1.8-j*2,.08,1.69,1.24)
 }
 for(let i=0;i<5;i++){
 let z=-1.1-4.462*i
 for(let x of (s===-1?[3.416,5.92]:[1.97,4.516])){
 box(bus,seat,s*x,-2.95,z,2.478,3.642,.773,.38).rotation.x=-.106
 box(bus,teal,s*x,-4.976,z+1.097,2.484,.632,2.68,.28)
 box(bus,teal,s*x,-1.4,z+.137,2.46,.789,.803,.35)}
 if(i>0)sweep(bus,rail,[[s*(s===-1?2.26:.75),-3,z],[s*(s===-1?2.26:.75),3.37,z]],.069)
 }
}
for(let s of [-1,1])for(let i=0;i<4;i++){
 let z=-6.2-4.46*i
 ell(bus,[hair[0],grey[1],hair[1]][i%3],s*3.57,-.803,z,.835,.956,.858)
 ell(bus,i%2?blue:tie,s*3.57,-2.46,z,1.139,1.126,.648)
}
for(let s of [-1,1]){
 sweep(bus,rail,[[s*3.67,2.712,4],[s*3.67,2.712,-21]],.067)
 for(let i=0;i<6;i++){
 let z=2-i*4
 box(bus,trim,s*3.77,2.91,z,.16,.764,.17)
 box(bus,trim,s*4.77,2.362,z,1.376,.68,3.941).rotation.z=s*-.46
 box(bus,wall,s*4.68,2.315,z,1.389,.681,3.722).rotation.z=s*-.46
 box(bus,wall,s*1.441,3.24,z,2.77,.116,3.906)
 }
}
box(bus,trim,0,1.561,-19,12,3,1)
box(bus,trim,0,-4.564,-19,12,6,1)
box(bus,frame,0,-1,-18.91,.222,5,1)
for(let i=-1;i<=1;i++)box(bus,wall,i*2.071,-3.451,-16,2,3.8,.86,.36)
for(let s of [-1,1]){
 let pass=group(bus,s*(s<0?3.64:1.528),-1.112,-7.65);pass.rotation.set(.32,-.74,.21)
 ell(pass,skin,0,0,0,.776,1.038,.736)
 ell(pass,hair[1],0,.567,-.061,.864,.736,.866)
 for(let i of [-1,1]){
 ell(pass,frame,i*.285,.009,.709,.096,.019,.053)
 ell(pass,rose,i*.767,-.143,0,.127,.184,.11)}
 ell(pass,mat(0x835450),0,-1.968,0,1.153,1.36,.689)}
const green=mat(0x21534e),oak=mat(0x944529),gold=mat(0xeea32b,.24,.59),ink=mat(0x192636),red=mat(0xb71433),velvet=mat(0x791536),paper=mat(0xf4d8aa)
function card(o,w,h,x,y,z,paint){
 let tex=makeTex(1024,Math.round(1024*h/w),paint)
 let q=add(o,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}),x,y,z)
 q.castShadow=false;return q}
const inserts=group(scene);const dial=group(inserts),phone=group(inserts),ticket=group(inserts)
function disc(o,m,r,z){
 let d=add(o,new T.CylinderGeometry(r,r,.19,80),m,0,0,z);d.rotation.x=PI/2}
disc(dial,brass,1.7,0);disc(dial,ink,1.526,.131)
add(dial,new T.TorusGeometry(1.56,.062,12,84),gold,0,0,.227)
add(dial,new T.TorusGeometry(.326,.066,12,48),brass,0,1.914,0)
box(dial,blue,0,1.74,.05,.462,.33,.268)
for(let i=0;i<60;i++){
 let a=i*PI/30;box(dial,i%5?ivory:gold,1.332*sin(a),1.332*cos(a),.246,.027,i%5?.103:.25,.059).rotation.z=-a}
const pointer=group(dial,0,0,.276)
box(pointer,red,0,.553,0,.038,1.244,.038)
box(dial,ink,0,0,.338,2.286,.796,.08)
box(phone,frame,0,0,0,2.318,3.942,.22,.172)
box(ticket,paper,0,0,0,2.697,3.33,.058)
const drawables=[dial,phone,ticket]
let plate
function print(c,w,h,bg,fg,text,size){
 c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg;c.font='bold '+size+'px monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(text,w/2,h*.54,w*.92)}
function updateCard(r){
 let o=r.kind==='D'?phone:r.kind==='T'?ticket:dial
 for(let obj of drawables)obj.visible=obj===o
 if(plate){plate.removeFromParent();plate.geometry.dispose();plate.material.map.dispose();plate.material.dispose()}
 plate=card(o,o===dial?2.22:o===ticket?2.65:2.101,o===dial?.742:o===ticket?3.255:3.591,0,0,o===dial?.389:.129,(c,w,h)=>{
 if(o===dial)return print(c,w,h,'#0e1727','#ffce66',r.label,285)
 if(o===ticket){
 print(c,w,h,'#ffeac2','#b82529',r.label,174)
 c.fillStyle='#352226';c.font='bold 69px monospace';c.fillText('BANQUE DU TEMPS',512,174);c.fillText('ÉCHÉANCE • 18 H',512,933)
 for(let j=0;j<94;j++)c.fillRect(118+j*8.5,1023,rand()*7,103)
 c.fillText('-------------------',512,374);return}
 print(c,w,h,'#183254','#fff2da',r.label||r.role,137)
 c.font='bold 63px sans-serif';c.fillText('MESSAGES',512,201);c.fillStyle='#e89425';c.beginPath();c.arc(512,542,179,0,7);c.fill()
 c.fillStyle='#fff';c.font='bold 182px sans-serif';c.fillText((r.label==='37 RÉPONSES'?'S':r.label||r.role)[0],512,602)
 for(let j=0;j<46;j++){let a=27+(1+sin(j*7+r.id))*81;c.fillRect(83+j*19,1230-a*.5,8,a)}
 c.font='60px sans-serif';c.fillText('▶    Message vocal',512,1572)})
}
scene.add(new T.HemisphereLight(0xc7e0ff,0xe99d79,.385))
function light(x,y,z,color,l){let a=new T.DirectionalLight(color,l);a.position.set(x,y,z);scene.add(a);return a}
const key=light(-5,3,4,0xffe4d6,1.335)
key.castShadow=true;key.shadow.mapSize.set(2048,2048)
Object.assign(key.shadow.camera,{left:-5,right:5,top:4,bottom:-6,near:.1,far:18})
key.shadow.normalBias=.013;key.shadow.bias=-.00022;key.shadow.radius=13
light(4,3,4,0xc3daf8,.383);light(4,2,-3,0xffdbb8,2.65);light(-4,1,-4,0xffd9b3,3.45);light(-5,1,-2,0xffdaac,1.04);light(2,2,-5,0xc4dfff,.94)
const rt=new T.WebGLRenderTarget(1920,1080,{type:T.HalfFloatType,samples:4})
rt.depthTexture=new T.DepthTexture(1920,1080)
const post=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
const lens=new T.ShaderMaterial({uniforms:{source:{value:rt.texture},depth:{value:rt.depthTexture},focus:{value:7},span:{value:2}},
vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
fragmentShader:`
varying vec2 v;
uniform sampler2D source,depth;
uniform float focus,span;
void main(){
 float z=9./(90.-texture2D(depth,v).r*89.9);
 float r=smoothstep(span,span+3.8,abs(z-focus))*21.;
 vec3 c=texture2D(source,v).rgb;
 if(r>.1){
   vec2 d=vec2(.16,0.);
   for(int i=0;i<32;i++){
   d=mat2(-.737,.675,-.675,-.737)*d;
   c+=texture2D(source,v+d*sqrt(float(i)+1.)*r/vec2(1920.,1080.)).rgb;}
   c/=33.;
 }
 // Paired samples cancel the slope of a smooth cheek while retaining contact shadows.
 if (r<2.){
 vec2 p=vec2(.921,.389);
 float ao=0.;
 for(int j=0;j<6;j++){
  p=mat2(-.737,.675,-.675,-.737)*p;
  float rad=.023+float(j)*.014;
  vec2 d=p*rad*1821./(z*vec2(1920.,1080.));
  float h1=z-9./(90.-89.9*texture2D(depth,v+d).r);
  float h2=z-9./(90.-89.9*texture2D(depth,v-d).r);
  vec2 dh=vec2(h1,h2)/rad;
  vec2 slope=clamp(dh-.052,-1.,1.)*(1.-smoothstep(vec2(1.15),vec2(3.6),abs(dh)));
  ao+=max(0.,slope.x+slope.y);
 }
 c*=exp(-vec3(.049,.056,.065)*ao);
 }
 vec3 diffuse=vec3(0.);
 vec2 q=vec2(.91,.414);
 for(int j=0;j<4;j++){
 q=mat2(-.737,.675,-.675,-.737)*q;
 diffuse+=texture2D(source,v+q*(1.25+float(j)*.61)/vec2(1920.,1080.)).rgb;
 }
 diffuse/=4.;
 c=min(c,vec3(.35)+diffuse*1.94);c=mix(c,diffuse,.15)+.059*max(vec3(0.),diffuse-.63);
 c*=1.076-.65*dot(v-.5,v-.5);
 c=pow(max(c,vec3(.0)),vec3(1.045,1.045,1.015))*vec3(1.008,.993,.996);
 c+=vec3(.007,.006,.011)+vec3(.155,.093,.052)*pow(max(.0,1.-distance(v,vec2(.055,.69))),6.);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`})
post.add(new T.Mesh(new T.PlaneGeometry(2,2),lens))

window.setRes=(w,h)=>R.setSize(w,h)
// Sparse, bilateral displacement fields evaluated in bind space.
function buildMuscles(mesh){
 const pos=mesh.geometry.attributes.position,neutral=pos.array.slice(),fields={}
 for(const [key,x,y,w,r,dx,dy,dz] of [
 ['browInner',.16,.29,.13,.12,0,.058,.014],['browOuter',.5,.31,.16,.14,.01,.07,.012],
 ['knit',.19,.26,.13,.11,-.034,-.046,.013],['squint',.39,-.117,.19,.11,0,.046,.018],
 ['wide',.35,.165,.15,.11,0,.034,-.017],['cheek',.52,-.25,.21,.17,.016,.058,.044],
 ['puff',.59,-.44,.19,.18,.065,0,.048],['nose',.14,-.268,.12,.11,.021,.027,.019],
 ['sneer',.19,-.42,.14,.105,.018,.052,.021],['round',.205,-.595,.16,.16,-.031,0,.03],
 ['stretch',.31,-.571,.15,.119,.047,.008,-.013],['frown',.278,-.65,.15,.12,.012,-.046,.004],
 ['dimple',.37,-.53,.082,.12,.008,0,-.033],['chin',.12,-.904,.16,.124,0,.04,.031],
 ['jaw',.53,-.78,.24,.21,.037,-.043,.018],['temple',.72,.13,.11,.22,.012,.017,.01],
 ['lipRaise',.11,-.535,.147,.066,0,.021,.011],['lipLower',.128,-.72,.161,.074,0,-.027,.019],
 ['press',.12,-.66,.17,.076,0,.023,-.011],['nostril',.101,-.323,.08,.06,.019,.014,.021]
 ])for(const s of [-1,1]){
 const a=[]
 for(let i=0;i<neutral.length;i+=3){
 if(neutral[i+2]<.16)continue
 const u=(neutral[i]*s-x)/w,v=(neutral[i+1]-y)/r,k=Math.exp(-u*u-v*v)
 if(k>.014)a.push(i,k*dx*s,k*dy,k*dz)}
 fields[key+s]=a}
 return (s,c)=>{
 if(s<0)pos.array.set(neutral)
 for(const [key,value] of Object.entries(c)){
 if(!value)continue
 const a=fields[key+s]
 for(let i=0;i<a.length;i+=4){let n=a[i];pos.array[n]+=a[i+1]*value;pos.array[n+1]+=a[i+2]*value;pos.array[n+2]+=a[i+3]*value}}
 if(s>0){pos.needsUpdate=true;mesh.geometry.computeVertexNormals()}}
}
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
// Woven normal field for the animated sleeves.
const weave=makeTex(128,128,c=>{
 const im=c.createImageData(128,128)
 for(let i=0;i<16384;i++){
 const x=i%128,y=i>>7;im.data.set([128+25*sin(x*PI/4),128+21*cos(y*PI/4+.42*sin(x*PI/4)),251,255],i*4)}
 c.putImageData(im,0,0)
},9,10,false)
for(let cloth of [blue,knit]){cloth.normalMap=weave;cloth.normalScale.set(.42,.42)}
const [asset,voices]=await Promise.all([new GLTFLoader().loadAsync('/v3/arm.glb'),fetch('/v3/voice.json').then(x=>x.json())])
function arm(a,j){
 const slot=a.arms[j],rig=clone(asset.scene)
 slot.clear();slot.add(rig);slot.scale.x=j?1:-1
 const bones={}
 rig.traverse(o=>{
 if(o.isBone)bones[o.name]=o
 if(o.isMesh){
 if(a.old&&j===1&&!o.name.startsWith('Knit'))o.visible=false
 o.material=o.name.startsWith('Knit')?(a.old?knit:blue):skin;o.frustumCulled=false;o.castShadow=o.receiveShadow=true}})
 // Close the imported sleeve at the cuff, including when viewed end-on.
 const cuff=ell(bones.Elbow,a.old?knit:blue,0,0,0,.289,.289,.289)
 const axis=bones.Wrist.position.clone().normalize()
 cuff.position.copy(bones.Wrist.position).addScaledVector(axis,-.085)
 cuff.quaternion.setFromUnitVectors(V(0,1,0),axis)
 cuff.scale.y=.128
 const rest={}
 for(let [name,b] of Object.entries(bones)){
 b.updateWorldMatrix(true,false)
 rest[name]=[b.quaternion.clone(),b.getWorldQuaternion(new T.Quaternion())]}
 function rotate(name,x,y,z){
 const [local,q]=rest[name]
 const delta=new T.Quaternion().setFromEuler(new T.Euler(x,y,z))
 bones[name].quaternion.copy(local).multiply(q.clone().invert()).multiply(delta).multiply(q)}
 return (upper,bend,spread,curl,twist,point=0)=>{
 rotate('Shoulder',-upper,0,spread)
 rotate('Elbow',-bend,twist,0)
 rotate('Wrist',.091-.119*point+.087*curl,.156*point,.033-.1*twist)
 for(let i=0;i<5;i++){
 const c=i===4?-.46+.16*curl:curl*(i===0?1-point:.88+.097*i)
 rotate('Finger'+i, .054*(i-1.5),0,-.68*c);rotate('Tip'+i,0,0,-.71*c)}
 return bones.Wrist}
}
for(let a of [kid,prof])a.move=[arm(a,0),arm(a,1)]
prof.bag.visible=false
const cup=group(scene),coffee=mat(0x54210e,.14),cream=mat(0x853813,.22)
add(cup,new T.CylinderGeometry(.318,.237,.814,64),paper)
add(cup,new T.CylinderGeometry(.303,.269,.389,64),teal)
for(let y of [-.193,.193,.412])add(cup,new T.TorusGeometry(y===.412?.318:.285+.1*y,.015,10,64),y===.412?paper:brass,0,y,0).rotation.x=PI/2
ell(cup,coffee,0,.406,0,.308,.014,.308)
for(let i=0;i<3;i++)sweep(cup,brass,[[i*.066-.066,-.095,.279],[i*.066-.039,-.039,.288],[i*.066-.081,.028,.294],[i*.066-.06,.099,.29]],.014,true)
const flexHand=makeGrip(cup,grid,ell,mat)
const drops=Array.from({length:53},(_,i)=>ell(scene,i%5?coffee:cream,0,0,0,1,1,1))
const stain=group(kid.body,.808,-2.207,.538);stain.rotation.y=.45
for(let i=0;i<24;i++)ell(stain,mat(0x302330,.9),.125*sin(i),.156*cos(7*i)-i*.011,0,.062+.06*rand(),.071+.086*rand(),.036)
// Bake indirect window light and seat contact shading once in bus space.
bus.updateMatrixWorld(true)
bus.traverse(m=>{
 if(!m.isMesh||!m.material.isMeshStandardMaterial)return
 const g=m.geometry=m.geometry.clone(),p=g.attributes.position,cols=[]
 m.material=m.material.clone();m.material.vertexColors=true
 for(let i=0;i<p.count;i++){
 const {x,y,z}=V().fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld)
 const occlusion=.62+.35*S(-6.9,-1.1,y)-.21*S(4.9,6,abs(x))
 const warm=.21*max(0,cos(z*PI*.5))*S(-4,.2,y)
 cols.push(occlusion+warm,occlusion+.69*warm,occlusion+.33*warm)}
 g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
})
// Tile a passing streetscape behind the actual window pillars.
const city=makeTex(4096,768,(c,w,h)=>{
 const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#aac7db');sky.addColorStop(.48,'#ffe6ce');sky.addColorStop(1,'#c1a999')
 c.fillStyle=sky;c.fillRect(0,0,w,h)
 for(let j=0;j<16;j++){
 const x=j*256,y=64+rand()*200
 c.fillStyle=['#cea68b','#cebea7','#e7c4a7','#b39990','#ddb496'][j%5];c.fillRect(x,y,256,700)
 c.fillStyle='#766b69';c.fillRect(x,y-10,256,14)
 c.fillStyle='#e4cdb7';c.fillRect(x+19,y-31,29,28)
 for(let l=0;l<4;l++){
 const top=y+l*92
 c.fillStyle='#efd4b6';c.fillRect(x,top,256,8)
 for(let p=0;p<4;p++){
 c.fillStyle=rand()<.19?'#ffeabb':'#695f65';c.fillRect(x+p*59+19,top+24,33,55)
 c.fillStyle='#f4deca';c.fillRect(x+p*59+34,top+24,3,55);c.fillRect(x+p*59+19,top+40,33,3)}
 c.fillStyle='#6f5752';c.fillRect(x,top+69,256,4)}
 c.fillStyle=j%2?'#8f4744':'#3c6969';c.fillRect(x,y+377,256,48)
 c.fillStyle='#665e61';c.fillRect(x,y+425,256,180)
 for(let k=0;k<8;k++){
 c.fillStyle='#fbd598';c.beginPath();c.arc(x+16+k*32,y+439,5,0,2*PI);c.fill()}
 if(j%3!==0){
 c.fillStyle='#64514d';c.fillRect(x+104,285,14,535)
 for(let k=0;k<125;k++){c.fillStyle=['#99864f','#688064','#475847','#cbb969'][k%4]
 c.beginPath();c.arc(x+116+rand()*170-85,174+rand()*195,rand()*31,0,2*PI);c.fill()}}
 }})
const panes=[]
for(let s of [-1,1]){
 const m=new T.MeshBasicMaterial({map:city.clone(),side:T.DoubleSide,color:0xfff9f5})
 const cityPlane=add(bus,new T.PlaneGeometry(72,13),m,s*8.1,-1.4,-8)
 cityPlane.rotation.y=-s*PI/2;cityPlane.castShadow=false
 panes.push([m.map,s])
 for(let j=0;j<5;j++){
 const strap=group(bus,s*3.65,2.65,1.43-4*j)
 sweep(strap,trim,[[0,0,0],[0,-.47,0]],.048)
 add(strap,new T.TorusGeometry(.23,.047,8,32),rail,0,-.658,0)
 strap.name='strap'
 }
}
const sun=light(-3,.5,-2,0xffb465,1)
const dust=group(scene)
for(let i=0;i<90;i++)ell(dust,new T.MeshBasicMaterial({color:0xffdea5,transparent:true,opacity:.205}),rand()*9-4.5,rand()*6-3,rand()*7-6,.009,.009,.009).castShadow=false
const pulse=(t,c,d)=>exp(-(((t-c)/d)**2)),band=(t,a,b,c,d)=>S(a,b,t)-S(c,d,t)
updateCard({kind:'W',label:'00:01'})
inserts.position.set(.27,-1.08,2.63);inserts.scale.setScalar(.45)
const motion=t=>t<13.27?t:t<15.6?13.27+.116*(t-13.27):13.54028+max(0,t-21)
const shrugBeat=t=>pulse(t,8.274,.48)+pulse(t,19.7,.47)
function play(a,t,f){
 const old=a.old,d=old?1:-1,tt=old?motion(t):t
 const P=(c,r)=>pulse(tt,c,r),B=(...q)=>band(tt,...q)
 const strike=P(13.32,.21),inhale=P(11.68,.26)+P(12.52,.35),stop=P(2.24,.26)-.5*P(2.65,.33)
 const shock=old?strike:B(13,13.43,17.7,18.64)+P(29.37,.34)
 const lookDown=old?B(13.56,14.03,15.94,16.48)+B(20.57,21.12,22,22.6):B(13.36,14,17.5,18.21)+B(28.56,29.08,31,32)
 const smile=old?B(7.43,8.64,9.4,10)+B(18.2,18.8,23,24):P(6,.63)+P(9.43,.4)+B(23.1,23.74,26.02,26.53)
 const path=old?professor:hero
 const [shift,lean,roll,chin,turn]=track(tt,path)
 const retrieve=old?0:B(15.72,16.64,20.56,21.21)
 const studyingCup=old?B(14.15,14.57,15.94,16.45):B(10.15,10.44,10.94,11.28)
 const [swing,tilt]=followThrough(path,tt)
 const study=old?B(2.56,3.98,6.86,7.77)+B(19.04,20.59,21.72,22.44):0
 const dodge=old?0:B(3.08,4.53,5.83,6.62)+B(13.16,13.59,14.19,14.95)
 const doubt=old?B(14.12,14.89,16.17,16.77):B(5.35,6.43,7.38,8.03)+B(22.67,23.54,25.17,25.65)
 const checking=old?0:B(28.33,29.15,30.1,31)
 const [,lag]=track(tt-.102,path)
 const [,,lateRoll]=track(tt-.084,path)
 const b=.53*sin(2.38*tt+d)+.27*sin(3.38*tt),sw=.54*sin(tt*1.97+d),nod=.087*P(old?8.58:6.81,.151)+.124*P(old?19.02:24.44,.21)
 // Anticipate rounded vowels, retain the peak of bilabial closures.
 const frame=old&&t>=15.6&&t<21?468:f,k=old?'R':'H'
 const cue=(x,j)=>voices[Math.max(0,Math.min(899,frame+j))][k+x]||0
 const get=x=>{
  if(x==='M')return max(.72*cue(x,-1),cue(x,0),.84*cue(x,1))
  const ahead=x==='U'||x==='O'
  return .17*cue(x,-1)+.5*cue(x,0)+(ahead?.2:.33)*cue(x,1)+(ahead?.13:0)*cue(x,2)
 }
 const A=get('A'),O=get('O'),U=get('U'),E=get('E'),M=get('M'),F=get('F'),Tee=get('T'),l=get('')
 const jaw=min(1,(.006+.68*A+.44*O+.23*U+.28*E+.132*Tee+.054*F+.205*l+.405*shock+.453*inhale)*(1-.996*M))
 const pout=min(1,U+.77*O)
 a.expression(jaw,smile,.91+.19*E+.14*smile-.366*pout)
 a.mouth.position.z=(old?1.051:.968)+.039*pout

 const side=B(2.78,3.62,13.01,13.55)+B(old?14:18.9,old?14.72:19.41,old?25:28.74,old?26:29.11)
 a.h.scale.y=old?1.014:.995;a.root.position.set((old?-1.62:1.63)+shift,(old?.33:-.24)+.032*b-.097*study-.066*doubt-.19*strike*(old?1:0)-.086*stop,old?.05:.03)
 const listen=B(3.76,5.05,6.83,7.48)+B(20.15,20.81,21.56,22.52)
 const offer=B(9.31,10.33,11.23,11.78)
 const recoil=P(13.48,.218)-.391*P(13.88,.383)
 const tighten=old?P(12.56,.31):P(14.35,.49)+P(23.79,.46)
 // Anticipation and settling after the brake and the failed handoff.
 const braceWave=P(2.29,.24)-.58*P(2.612,.303)+.19*P(2.96,.32)
 const takeCup=old?0:B(10.07,10.78,11.45,12.18)
 const aside=old?P(8.94,.374):P(24.14,.36)-.67*P(24.61,.35)
 const pitch=.054*braceWave+.045*takeCup-.034*aside+.011+.076*study-.055*dodge+.051*checking+lean+.012*b+(old?.042*listen+.043*offer-.034*shrugBeat(tt):-.036*recoil+.049*B(17.87,18.93,20.43,20.8))
 const counter=old?-.039*listen-.047*offer-.066*study:.052*recoil+.044*P(6.34,.45)-.049*dodge
 a.body.rotation.set(pitch,d*(.131+.219*side+.034*sw+.086*study-.057*dodge+.069*takeCup-.044*aside)+turn*.31,roll+counter-.038*d*tighten+.037*braceWave-.034*d*takeCup)
 a.body.scale.y=1+.006*b+.019*inhale-.014*strike
 a.body.scale.x=1+.016*inhale+.008*b+.021*doubt
 // The pelvis stays planted while the chest rolls and the head compensates.
 const hip=V(0,-3.49,0)
 a.body.position.copy(hip).sub(hip.clone().multiply(a.body.scale).applyQuaternion(a.body.quaternion))
 const emphasis=old?P(8.324,.19)+P(15.3,.2)+P(18.8,.165)+P(21.18,.21):P(5.18,.22)+P(6.68,.19)+P(19.68,.17)+P(24.3,.23)
 a.h.position.set(-.36*lateRoll-.19*counter+.09*study-.05*dodge,.023*b+.038*inhale-.041*emphasis,.29*lag+.069*side+.055*emphasis+.129*study-.033*dodge)
 a.h.rotation.set(.016*b+.196*retrieve+.25*lookDown+chin+nod+.062*study-.029*dodge-.53*swing+.055*emphasis-.024*listen+(old?.34*strike-.165*inhale:-.06*shock),d*(.065+(old?.37:.234)*side+.034*sw+.072*study)+.54*turn+.16*counter-.305*retrieve,.031*sw-.098*lateRoll-.086*d*smile-.49*roll-.64*counter+.06*d*emphasis+.069*d*doubt-.51*tilt)
 // Shoulders anticipate speech. Head follows the glance and eases back.
 const search=old?P(10.29,.27):P(10.59,.33)
 const response=old?P(8.09,.21)-.58*P(8.37,.25):P(5.31,.22)-.6*P(5.57,.23)+P(23.64,.22)-.64*P(23.92,.19)
 a.h.position.z+=.064*response+.048*search
 a.h.rotation.y+=d*(.066*response-.093*search)
 a.h.rotation.x+=.106*search+.061*response
 a.h.rotation.z-=d*(.069*response+.041*search)
 a.h.rotation.y+=d*(.067*aside-.036*braceWave+.05*takeCup)
 a.h.rotation.x+=.081*takeCup-.049*braceWave+.046*P(2.44,.16)
 a.h.rotation.z+=d*(.059*aside-.054*takeCup)
 // The eyes lead the head, then the shoulders follow on the stressed word.
 const beat=old?P(8.63,.28)-.61*P(9.04,.29)+P(19.96,.21):P(6.44,.23)-.58*P(6.78,.19)+P(24.78,.26)-.66*P(25.16,.3)
 const catchBreath=old?P(11.51,.31)+.74*P(12.42,.38):P(13.49,.24)-.46*P(13.99,.27)
 const delayed=old?P(8.78,.27)+.73*P(20.08,.31):P(6.58,.27)+P(24.91,.32)
 a.h.rotation.x+=.053*beat-.066*catchBreath+.017*jaw
 a.h.rotation.y+=d*(.071*beat-.043*delayed)
 a.h.rotation.z+=d*(.041*catchBreath-.05*beat)
 a.body.rotation.z+=d*(.024*delayed+.033*catchBreath)
 a.body.rotation.y+=d*.041*delayed
 a.body.position.copy(hip).sub(hip.clone().multiply(a.body.scale).applyQuaternion(a.body.quaternion))
 const flick=-.93*swing+.29*(lag-lean)+.055*P(13.58,.12)-.044*P(13.715,.12)
 a.coat.rotation.x=.36*flick;a.coat.rotation.z=.20*(lateRoll-roll)+.13*flick
 for(let lock of a.coat.children)if(lock.userData.flex!=null){
 const {flex,start}=lock.userData
 const bounce=.083*P(13.425+.072*flex,.089)-.052*P(13.598+.066*flex,.134)
 lock.rotation.y=(.069*beat-.043*delayed+.055*braceWave)*flex*(old?.35:.67)
 lock.rotation.z=(flick+tilt+bounce+.063*braceWave+.048*catchBreath)*flex*(old?.26:.68)
 lock.rotation.x=(lateRoll-roll)*flex*.46+(.12*swing-.48*bounce)*flex
 const anchor=V(...start)
 lock.position.copy(anchor).sub(anchor.clone().applyQuaternion(lock.quaternion))
 }
 a.coat.sync()
 let blink=0
 for(let at of old?[1.14,2.45,5.31,7.58,9.67,11.8,12.54,13.29,14.31,16.68,18.6,20.09]:[.73,2.18,3.57,5.98,7.55,10.23,13.21,15.37,18.31,21.28,23.4,25.97,28.88])blink=max(blink,P(at,tt<at?.065:.117))
 for(let {white,s,lids,brow,gaze} of a.eyes){
 const q=smile*(s>0?.81:.59),worry=old?inhale*.64:shock*.71+.38*dodge+.18*doubt
 const fatigue=old?.031*listen:.131*B(.01,.36,1.66,2.04)+.099*B(7.73,8.01,9.56,9.98)+.083*B(23.63,24.2,25.25,25.77)
 const aperture=(old?.789:.714)-fatigue-.089*aside-.084*study+.021*dodge+.042*s*doubt+shock*.175-.117*q-.54*inhale-.126*P(old?5.41:8.6,.83)
 const open=max(.005,(aperture-.067*lookDown-.054*listen+.037*emphasis)*(1-blink)*(old?1-min(1,1.4*strike):1))
 white.scale.z=.15*(.59+.41*S(.035,.46,open))
 gaze.lid.value=open
 gaze.pupil.value=.602+.053*shock+.016*sin(1.35*tt)-.028*P(3.52,.43)
 const glance=old?B(10.05,10.14,10.58,10.68)+B(19.9,20,20.94,21.09):B(10.23,10.32,11.34,11.46)+B(18.12,18.24,20.93,21.05)
 const lead=track(tt+.118,path)[4]-turn
 gaze.look.value.set(...fixate(old,tt,side,lookDown,glance,lead,s,open,shock))
 gaze.look.value.y-=.112*retrieve+.138*studyingCup+(old?.249*B(13.31,13.53,14.14,14.61):0)
 gaze.look.value.x+=.048*retrieve+d*.094*studyingCup
 brow.rotation.z=s*(-.119+.13*q-.287*worry+.27*strike-.193*P(old?10.51:5.9,.88)+.227*(old?listen:0)-.134*doubt)
 brow.position.y=.216-.037*fatigue+.034*s*aside+.058*s*doubt-.058*study+.023*l+.037*P(old?8:5.23,.25)+.024*b+.105*worry+.078*q*(s===1?1:.2)-.072*inhale
 a.muscles(s,{browInner:worry,browOuter:q,knit:inhale,squint:blink+.5*q,wide:shock,cheek:q,puff:M*.6,nose:inhale,sneer:F,round:pout,stretch:E,frown:worry,dimple:q,chin:M,jaw,temple:blink,lipRaise:F,lipLower:A,press:M,nostril:inhale})}
 const skew=(old?-.014:.012)*(l+.6*doubt)+.014*P(old?8.41:24.17,.31)
 a.articulate(jaw*(1-.46*F),smile,.967+.139*E+.118*smile-.478*pout,pout,M,shock+.37*doubt,F,Tee,skew,true)
 a.comb()
 const gesture=old?B(9.58,10.42,13.08,13.67):B(4.63,5.25,7.13,7.73)+B(13.1,14,20.85,21.29)
 const reach=old?B(19.61,20.11,22.8,23.14):B(17.6,18.43,20.6,21)*(.77+.23*sin(t*12))
 const brace=old?B(1.57,2.12,2.61,3.28):B(1.72,2.14,2.77,3.26)
 const shrug=old?B(7.67,8.22,8.89,9.61)+B(19.22,19.91,21.55,22.3):B(5.86,6.39,7.38,7.92)+B(23.37,24.12,25.21,25.83)
 const point=old?B(19.46,20.05,21.38,22):B(28.58,29.25,31,32)
 a.arms[old?0:1].position.y=-1.922+.146*shrug+.119*doubt+.09*brace-.068*study+.064*emphasis+.148*tighten
 a.arms[old?1:0].position.y=-1.922+.047*delayed+.075*catchBreath+.063*response+.056*search+.124*gesture+.149*inhale-.089*study-.055*recoil+.096*tighten
 const other=a.move[old?0:1]((old?.089:.186)+.42*point+.27*shrug+.268*brace-.113*dodge+.041*sw+.061*emphasis,(old?.53:1.09)+1.124*shrug+.446*point+.21*doubt+.52*brace,.141+.27*shrug+.19*brace,.63-.52*shrug-.13*delayed,-.33-.132*delayed-.458*point-.47*shrug,point)
 const wrist=a.move[old?1:0]((old?.373:.218)+.277*takeCup+.317*gesture+.162*stop+.128*strike+.128*reach+.064*emphasis+.148*tighten,(old?1.388:1.05)+.54*takeCup+.41*gesture+.041*b+.27*reach-.181*strike+.163*inhale,.041+.046*sw,old?1.096:.41+.44*reach-.205*takeCup+.12*catchBreath,-.31+.14*gesture-.36*takeCup,old?0:gesture+.47*takeCup)
 if(!old){
 const scoop=B(16.57,17.34,20.52,21.14)
 a.arms[0].rotation.y=.167*takeCup+.12*scoop-.124*shrug
 a.arms[0].rotation.x=-.176*scoop
 a.arms[1].rotation.y=-.52*point-.143*brace
 collect(wrist,cup,t,scoop)
 if(checking)other.rotation.z+=.21*checking
 }else{
 a.arms[1].rotation.y=.081*P(10.39,.45)-.044*P(11.23,.43)
 a.arms[1].rotation.z=.038*P(10.39,.33)-.034*P(11.03,.31)+.048*offer+.043*P(13.35,.15)
 a.arms[0].rotation.y=.157*shrug-.286*point
 wrist.updateWorldMatrix(true,false)
 const settle=P(13.565,.151)-.39*P(13.77,.2)
 flexHand(tt)
 const balance=.039*P(10.37,.21)-.041*P(10.94,.33)+.088*P(2.5,.21)-.05*P(2.82,.24)+.063*P(10.76,.29)-.055*P(11.12,.33)
 hold(cup,wrist,balance-.038-.061*sw-.884*strike-.25*stop+.082*settle+.036*inhale,
   .08*stop+.071*offer-.06*strike,.095*side-.119*offer+.033*b+.13*P(10.98,.331)-.082*P(13.28,.227))}
}
// In, target x/y, camera distance, yaw, dolly, focus offset
const cuts=[[0,.04,-1.1,12.31,-.25,2.16,.64],[2.88,.06,-.76,10.83,-.085,1.21,.85],[4.82,1.43,-.246,7.13,-.155,.57,.75],[7.72,-1.37,.07,7.44,.334,.51,.8],[9.75,.049,-1,10.9,-.034,1.08,.75],[11.28,-1.52,.174,6.95,.125,.91,.77],[13.09,.02,-.78,10.17,-.125,.63,1.1],[14.2,1.56,-.253,6.09,-.344,.424,.71],[15.19,.27,-1.08,5.69,.056,.738,2.76],[16.57,.31,-1.47,7.39,-.335,.739,1.58],[18.46,.62,-1.09,8.48,-.23,.599,1.21],[20.66,0,-1.1,10.65,.083,.65,.84],[21.53,-1.21,-.46,7.54,.23,.731,.81],[23.48,1.31,-.201,6.91,-.171,.627,.78],[26,-.57,-.43,9.13,.265,.536,.78],[28.64,1.57,-1.74,8.63,-.14,1.25,.66],[30]]
// Both actors must be posed before calculating binocular convergence.
function directEyes(a,partner,t){
 const old=a.old,u=old?motion(t):t
 const dialogue=band(u,2.82,3.11,10.04,10.19)+band(u,11.13,11.26,13.06,13.3)
  +band(u,old?14.7:20.68,old?15.06:20.88,old?21.26:28.62,old?21.44:28.78)
 const prop=band(u,10.08,10.22,11.11,11.26)+(old?band(u,13.54,13.83,14.55,14.74):band(u,17.96,18.25,20.45,20.63))
 const gazePoint=partner.h.localToWorld(V(0,.024,.68))
 const rim=cup.localToWorld(V(.02,.405,.02))
 for(const {e,gaze,lids} of a.eyes){
  const q=gaze.look.value
  for(const [point,weight] of [[gazePoint,.582*dialogue],[rim,.78*prop]]){
   if(weight<=0)continue
   const p=e.worldToLocal(point.clone()).normalize()
   q.lerp(new T.Vector2(.645*p.x,.683*p.y),weight)
  }
  const read=band(u,4.13,4.24,4.66,4.79)-band(u,8.57,8.65,9.01,9.14)+band(u,23.61,23.72,24.08,24.23)
  q.x=T.MathUtils.clamp(q.x+.046*read,-.469,.469)
  q.y+=.029*read+.016*dialogue
  q.y=T.MathUtils.clamp(q.y,-.55,.38)
  lids.forEach(fn=>fn(gaze.lid.value,q.y))
 }
}
window.renderAt=f=>{
 const t=f/30,u=motion(t),freeze=band(t,15.53,15.76,20.96,21.16)
 play(prof,t,f);play(kid,t,f)
 directEyes(prof,kid,t);directEyes(kid,prof,t)
 const ramp=(v,d)=>v<=0?0:v>=d?v-d/2:v*v/(2*d); const travel=u*.063-.062*ramp(u-1.61,1.09)+.043*ramp(u-4.89,1.64)
 for(const [map,s] of panes)map.offset.x=s*travel
 for(const strap of bus.children)if(strap.name==='strap')strap.rotation.x=.033*sin(3*u+strap.position.z)+.455*pulse(u,2.33,.29)-.198*pulse(u,2.8,.24)

 const spill=motion(t)-13.22
 drops.forEach((q,i)=>{
 let p=spill-.002*i,y=(3.9+1.53*sin(i*9))*p-10.5*p*p
 q.visible=p>0&&p<.72
 q.position.set(cup.position.x+.204+(3.5+1.73*sin(i*6.1))*p,cup.position.y+.32+y,cup.position.z+.94*cos(i)*p)
 const d=.016+.039*(.5+.5*cos(9*i));q.scale.set(d,d*(1.32+1.04*abs(1-6*p)),d)
 // The boy restores the floating drops, except the last splash.
 if(i%5&&t>18){
 const catchAt=18.38+[0,.034,.094,.15,.81,.88,1.46,1.518][i%8]
 const u=S(catchAt,catchAt+.51,t)
 q.position.lerp(cup.position.clone().add(V(.148,.38,0)),u)
 q.position.y+=.508*sin(u*PI)
 q.scale.multiplyScalar(1-u*.68)
 if(u>=1)q.visible=false
 }
 q.rotation.z=1.1-4.74*p})
 stain.visible=t>21.09
 if(t>=15.19&&t<16.57&&plate.name!==(t<15.59?'00:01':'00:00')){
 const label=t<15.59?'00:01':'00:00';updateCard({kind:'W',label});plate.name=label}
 inserts.visible=t>=15.19&&t<16.57;pointer.rotation.z=-6.283*S(15.38,15.63,t)
 inserts.rotation.y=.18*cos(t*4);dust.position.y=.25*sin(.64*u)
 key.color.set(0xffe0c6).lerp(new T.Color(0x89deff),freeze)
 key.intensity=1.195+.113*sin(1.98*u)+.103*cos(4*u)
 key.position.z=3.81+1.14*sin(1.15*u);key.position.y=2.77+.43*cos(.77*u)
 sun.intensity=(1.14+1.1*sin(2.49*u))*(1-freeze)
 scene.background.set(0xffe6c8).lerp(new T.Color(0x91e0ff),freeze)
 const i=cuts.findLastIndex(c=>c[0]<=t),[start,x,y,dist,yaw,push,offset]=cuts[i]
 const a=S(start,cuts[i+1][0],t),r=dist-push*a,ang=yaw+(i===9?.64:.13)*(a-.5)
 const follow=i===5?.65:(i===2||i===3||i===7||i===13||i===14)?.46:0
 const face=(i===3||i===5||i===14?prof:kid).h.getWorldPosition(V())
 const tx=x+follow*(face.x-x)+(i===3||i===14?.29:i===2||i===13?-.226:0),ty=y+follow*(face.y-y)
 cam.position.set(tx+r*sin(ang),ty+.214+.087*sin(u*2.3),r*cos(ang))
 cam.lookAt(tx,ty+.029*sin(3*u),0);cam.rotation.z=.041*pulse(t,2.23,.221)-.022*pulse(t,2.53,.28)+.019*pulse(t,13.32,.178)
 lens.uniforms.focus.value=r-offset;lens.uniforms.span.value=r>8?1.43:.58
 // Cut in on the changing pressure at the handoff.
 if(f>=310&&f<339){
  const p=S(310,339,f),target=cup.position.clone().add(V(.124,.171,0))
  cam.position.copy(target).add(V(.72-.51*p,.553,3.88-.24*p))
  cam.lookAt(target)
  lens.uniforms.focus.value=cam.position.distanceTo(target)-.155
  lens.uniforms.span.value=.514
 }
 R.setRenderTarget(rt);R.render(scene,cam);R.setRenderTarget(null);R.render(post,flat)
}
window.sceneReady=true
