import * as T from 'three'
import {makeTex,makeBumpTex,makeKnitTex,makeDenimTex,makeSeatFabricTex,rbox} from './detail_kit.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
document.body.appendChild(R.domElement)
R.setSize(1280,720);R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.87
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap
const scene=new T.Scene(), cam=new T.PerspectiveCamera(33,16/9,.1,90)
scene.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment()).texture;scene.environmentIntensity=.235
scene.background=new T.Color(0xffe3dd);scene.fog=new T.FogExp2(0xffb396,.017)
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
const ivory=mat(0xdac0b3,.38),dark=mat(0x27131a),lip=mat(0xac5549),rose=mat(0xd77b63),frame=mat(0x412827,.28,.52),glint=new T.MeshBasicMaterial({color:0xffffff}),brass=mat(0xb98547,.32,.68)
const skin=mat(0xe39a76),neck=mat(0xb87259),hair=[0x472719,0x674132,0x5d3624,0x754435].map(c=>mat(c,.52)),grey=[0x898185,0xa39495,0xbfb4ad,0x73686b].map(c=>mat(c,.59))
const knit=mat(0xffffff,.88,0,{map:makeKnitTex('#bb8c64','#765348','#e1bb8e'),bumpMap:makeBumpTex(256,256,1,8,4,'knit'),bumpScale:.021}),blue=mat(0x2c4f89,.86,0,{bumpMap:makeBumpTex(128,128),bumpScale:.012}),tee=mat(0xeadbd4),tie=mat(0x704334),denim=mat(0xffffff,.85,0,{map:makeDenimTex()})
const plaid=mat(0xffffff,.82,0,{map:makeTex(128,128,c=>{c.fillStyle='#f3dcc3';c.fillRect(0,0,128,128);c.fillStyle='#a08877';for(let i=0;i<128;i+=32){c.fillRect(i,0,1,128);c.fillRect(0,i,128,1)}},3,3)})
// Curved, tapered locks with a second layer of individually rooted fibres.
function groom(h,H,old){
 const fibres=[],tones=[],coat=group(h)
 function tuft(points,r,index,loose=.5){
 const c=new T.CatmullRomCurve3(points.map(p=>V(...p))),N=16,P=c.getSpacedPoints(N),F=c.computeFrenetFrames(N,false)
 let twist=(rand()-.5)*2.4,offset=rand()*6,paint=H[index%4].clone()
 paint.color.multiplyScalar(.76+.49*rand());paint.roughness=.59;paint.vertexColors=true
 function point(u,v,lift=0){
 let i=Math.round(v*N),a=2*PI*u+twist*v+.178*sin(v*6+offset)
 let w=r*(.004+pow(sin(PI*(v**.86)),.78))*(1+.051*sin(a*9+v*3)+.026*cos(a*18+v*3))
 return P[i].clone().addScaledVector(F.normals[i],(w+lift)*cos(a)).addScaledVector(F.binormals[i],(.79*w+lift)*sin(a))}
 grid(coat,paint,19,N,(u,v)=>{
 let b=.751+.16*cos(69*u+v*4)+.09*sin(117*u)+.12*sin(v*PI)
 return [...point(u,v).toArray(),new T.Color(b,b,b)]})
 for(let i=0;i<60;i++){
 let u=rand(),lift=.001+rand()**5*r*loose,k=rand()-.5,phase=rand()*6
 let col=paint.color.clone().multiplyScalar(.25+1.34*rand())
 let prev
 for(let j=0;j<=N;j++){
 let v=j/N,q=point(u+.033*sin(v*4+phase),v,lift*sin(v*PI))
 q.y+=loose*k*.066*v*v;q.x+=lift*k*v;q.z+=.008*sin(v*12+phase)*sin(v*PI)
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
 [[.566,.704,.466],[.281,.947,.843],[-.265,.997,.899],[-.767,.806,.625],[-1.206,1.124,.391]],
 [[.428,.721,.55],[.071,.852,.917],[-.446,.743,.815],[-.883,.536,.587],[-1.195,.674,.411]],
 [[.369,.67,.651],[-.124,.683,.935],[-.636,.574,.708],[-.858,.303,.511]],
 [[.437,.724,.63],[.216,1.106,.781],[-.417,1.293,.578],[-.851,1.199,.475],[-1.042,1.403,.279]],
 [[.533,.858,.386],[.387,1.285,.354],[-.207,1.432,.22],[-.553,1.571,.071]],
 [[.436,.783,.488],[.26,1.062,.761],[-.23,1.065,.898],[-.592,1.351,.697]],
 [[.409,.698,.612],[.667,1.024,.609],[.981,1.159,.318],[1.177,1.082,.143]],
 [[.46,.661,.642],[.747,.866,.643],[.962,.586,.419],[1.139,.36,.335]],
 [[.451,.72,.718],[.685,.564,.712],[.76,.275,.475],[.943,.083,.31]],
 [[.442,.694,.713],[.821,.63,.619],[.947,.261,.314],[1.068,-.063,.248]],
 [[.56,.82,.431],[.791,1.246,.3],[.668,1.336,.031]],
 [[.417,.758,.613],[.263,.573,.817],[.113,.544,.891]],
 [[-.259,1.118,.35],[-.712,1.121,.512],[-.948,.831,.294],[-1.159,.968,.193]]]
 for(let [i,p] of paths.entries())for(let j=0;j<6;j++){
 let b=rand()-.5,k=rand()-.5
 tuft(p.map(([x,y,z],m)=>[x+.117*b+.042*rand(),y+b*.219+.032*rand(),z+.24*k+.073*sin(m+j)]),(.059+.087*rand())*(i===11?.55:1),i+j,.92)}
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(fibres,3));geom.setAttribute('color',new T.Float32BufferAttribute(tones,3))
 coat.add(new T.LineSegments(geom,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.44,depthWrite:false})))
 return coat
}
function actor(old){
 let root=group(scene),body=group(root),h=group(body),wool=old?knit:blue,H=old?grey:hair,eyes=[]
 const gaussian=(x,a)=>exp(-(x*x)/(a*a)),width=old?.856:.858
 const base=new T.Color(old?0xd89978:0xe0977a)
 function surface(u,v){
 let y=2.42*v-1.21,a=(u-.5)*PI*2,f=max(0,cos(a)),r=pow(max(0,1-pow(abs(y/1.21),2.99)),.409)
 let jaw=S(.056,1.245,-y),x=width*r*sin(a)*(1-(old?.147:.196)*jaw),X=abs(x)
 let d=.869*r*cos(a)-.038+(old?.266:.291)*jaw+(old?.12:0)*S(.06,1.2,-y)*f+.046*S(.14,.74,-y)
 let G=(xx,yy,wx,wy)=>gaussian(X-xx,wx)*gaussian(y-yy,wy)
 let nose=G(0,-.06,.135,.339)*.18+G(0,-.276,old?.239:.19,old?.198:.146)*(old?.404:.207)+G(.142,-.278,.091,.085)*.099
 d+=f*(nose-.087*G(.33,.038,.246,.162)+.071*G(.32,.25,.34,.146)+.079*G(.441,-.205,.23,.19)-.017*G(.52,-.59,.28,.239)+.014*G(0,-.49,.31,.156)-.052*G(0,-.613,.251,.079)+.073*G(0,-.968,.34,.193)-.03*G(0,-.713,.21,.065))
 d+=f*(.013*G(.051,-.437,.031,.084)-.015*G(.286,-.607,.044,.053))
 if(old)d-=.016*f*G(.214-.36*(y+.32),-.45,.035,.158)
 let col=base.clone().lerp(new T.Color(0xbf5143),f*(.52*G(.51,-.265,.23,.175)+.61*G(0,-.24,.17,.14)+.31*G(.33,-.127,.21,.048)))
 col.lerp(new T.Color(0x674642),(.23+.08*(old?0:1))*S(.39,.79,-y)*(1-G(0,-.62,.276,.18)))
 col.multiplyScalar(1-.34*f*G(.32,.094,.246,.22)-.24*G(0,-.352,.191,.046)-.17*S(.34,.87,y)-.16*G(.23,-.626,.099,.077))
 let temple=G(.65,.14,.169,.35), crease=G(.321,-.135,.221,.046)
 col.multiplyScalar(1-.228*temple-.084*crease-.212*G(.474,.537,.356,.142)-.127*G(.235,-.701,.244,.044)-.203*G(.78,-.105,.09,.194))
 if(old) col.multiplyScalar(1-.125*G(.217-.367*(y+.32),-.463,.037,.163)-.21*G(0,-.49,.341,.141))
 col.multiplyScalar(1+.021*sin(162*x+27*y)*cos(123*y))
 return [x,y,d,col]}
 grid(h,mat(0xffffff,.608,0,{vertexColors:true,bumpMap:makeBumpTex(256,256,.86,4,2,'skin'),bumpScale:.01}),208,144,surface)
 let dots=[]
 for(let i=0;i<(old?265:1394);i++){
 let a=(rand()-.5)*.54,y=-.369-rand()*.771
 let [x,b,z]=surface(.5+a,(y+1.21)/2.42)
 if(abs(x)<.28&&y>-.81||y>-.366- .341*(1-abs(x)/.8))continue
 dots.push(x,b,z+.001,x+.005*Math.sign(x),b-.007-rand()*.012,z+.007)}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(dots,3))
 h.add(new T.LineSegments(geo,new T.LineBasicMaterial({color:0x381717,transparent:true,opacity:.341})))
 ell(body,neck,0,-1.198,-.045,.411,.761,.471)
 for(let s of [-1,1]){
 let ear=group(h,s*.867,-.075,-.014);ear.rotation.y=s*.876;ear.scale.setScalar(old?1.201:1.089)
 grid(ear,mat(0xffffff,.71,0,{vertexColors:true,side:T.DoubleSide}),60,30,(u,v)=>{
 const a=2*PI*u,d=sin(v*PI*.49),w=.205*(1+.145*sin(a)),r=exp(-((d-.77)**2)/.028)
 const col=new T.Color(0x9e4433).lerp(new T.Color(0xd97c5c),.76*S(.14,.85,d)+.21*r)
 return [w*d*cos(a),.33*d*sin(a),.132*cos(v*PI*.49)-.091*exp(-d*d/.21)+.071*r,col]})
 ell(ear,rose,0,0,-.033,.201,.316,.075)
 sweep(ear,skin,[[-s*.06,-.17,.138],[s*.076,.037,.122],[s*.058,.163,.131],[-s*.106,.133,.093]],.035,true)
 ell(ear,rose,-s*.069,-.081,.141,.052,.067,.026)
 sweep(ear,rose,[[-s*.102,.123,.092],[s*.024,.207,.119],[s*.122,.148,.114],[s*.119,-.041,.11],[s*.045,-.165,.129]],.022,true)
 ell(h,mat(0x78392b),s*.108,-.339,old?1.152:1.044,.04,.019,.024).rotation.z=s*.2
 let e=group(h,s*.329,.021,.633);e.rotation.y=s*.332
 ell(e,ivory,0,0,0,.21,.171,.154)
 let gaze=group(e)
 ell(gaze,mat(0x26181b,.29),0,0,.148,.079,.09,.017)
 ell(gaze,mat(old?0x646251:0x65412b,.33),0,0,.152,.07,.081,.017)
 ell(gaze,dark,0,0,.166,.046,.057,.011)
 ell(gaze,glint,-.024,.031,.179,.014,.017,.006)
 ell(gaze,glint,.022,-.019,.178,.006,.006,.004)
 let lids=[]
 for(let k of [-1,1]){
 let m=mat(0xffffff,.68,0,{vertexColors:true,side:T.DoubleSide})
 const n=38,w=14
 function vertex(u,v,open){
 let a=(2*u-1),b=sqrt(max(0,1-a*a)),x=.215*a
 let edge=(-.036+.013*a*a+b*open*(k===1?.163:-.068))-.016*s*a
 let y=edge*(1-v)+v*k*(.193*b+.036)
 let z=.169*sqrt(max(.006,1-(x/.219)**2-(y/.181)**2))
 z+=.017+.012*sin(v*PI)-.035*v**3
 let c=base.clone().lerp(new T.Color(0x943e36),.36*(1-v)+.23*exp(-((v-.58)**2)/.019))
 if(v<.092)c.set(k===1?0x301a16:0xba6858)
 return [x*(1+.144*v),y,z,c]}
 const patch=grid(e,m,n,w,(u,v)=>vertex(u,v,1))
 let geo=patch.geometry;geo.attributes.position.setUsage(T.DynamicDrawUsage)
 lids.push(open=>{
 let pos=geo.attributes.position
 for(let j=0;j<=w;j++)for(let i=0;i<=n;i++){
 let [x,y,z]=vertex(i/n,j/w,open)
 pos.setXYZ(j*(n+1)+i,x,y,z)}
 pos.needsUpdate=true;geo.computeVertexNormals()})
 }
 let brow=group(h,s*.34,.324,.81);brow.rotation.y=s*.381
 for(let i=0;i<8;i++){
 let d=rand()*.03
 sweep(brow,H[i%4],[[-s*.229,d,-.012],[-s*.137,.012+i*.011,.026],[s*.061,.027+i*.01,.012],[s*.25,-.041+d,-.054]],.021,true,.073)}
 for(let i=0;i<26;i++){
 let a=i/26,x=s*(a*.383-.213),y=.014+.036*sin(a*PI)
 sweep(brow,H[i%4],[[x,y,.026],[x+s*.049,y+.076*rand(),.046],[x+s*.064,y+.041+.031*rand(),.014]],.004,true)}
 eyes.push({e,gaze,brow,s,lids})
 if(old){
 let rim=add(h,new T.TorusGeometry(.275,.019,12,64),frame,s*.357,-.016,1.054);rim.rotation.y=s*.19;rim.rotation.x=-.24;rim.castShadow=false
 const lensGlass=ell(h,new T.MeshPhysicalMaterial({color:0xe7d3c5,metalness:.19,roughness:.071,transparent:true,opacity:.099,depthWrite:false}),s*.357,-.016,1.054,.277,.272,.022)
 lensGlass.rotation.copy(rim.rotation);lensGlass.castShadow=false
 sweep(h,frame,[[s*.618,0,1.008],[s*.82,.047,.431],[s*.872,.118,-.064],[s*.891,.06,-.205]],.016).castShadow=false
 for(let i=0;i<14;i++){let x=i*.021;sweep(h,H[i%4],[[s*x*.62,-.379,1.226-x*.89],[s*(x+.029),-.481,1.177-x*.477],[s*(x+.114),-.572,1.123-x*.284],[s*(x+.14),-.692+.027*sin(.74*i),1.091-x*.339]],.062,true,.08)}
 }
 }
 if(old)sweep(h,frame,[[-.091,-.015,1.109],[0,.032,1.148],[.091,-.015,1.109]],.017)
 let mouth=group(h,0,-.604,.971)
 mouth.visible=!old
 const lips=[[ -.283,-.045,-.051],[-.194,.014,-.018],[-.066,.017,.007],[.124,.008,-.002],[.281,-.051,-.053]]
 const jaw=lips.map(([x,y,z])=>[x,-.074+.011*cos(x*11),z])
 const upper=new T.CatmullRomCurve3(lips.map(p=>V(...p))),lower=new T.CatmullRomCurve3(jaw.map(p=>V(...p)))
 grid(mouth,mat(0x2a1017,.76,0,{side:T.DoubleSide}),32,6,(u,v)=>lower.getPoint(u).lerp(upper.getPoint(u),v).toArray())
 sweep(mouth,ivory,lips.map(([x,y,z])=>[x*.86,y-.011,z+.006]),.014,true)
 sweep(mouth,lip,lips,.022,true);sweep(mouth,rose,jaw,.027,true)
 const coat=groom(h,H,old)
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
 ell(body,blue,s*.664,-1.592,.051,.374,.321,.462).rotation.z=s*.53
 let hood=[[s*.05,-1.067,-.699],[s*.565,-1.133,-.399],[s*.817,-1.315,.042],[s*.613,-1.548,.336],[s*.441,-1.981,.631],[s*.288,-2.482,.643]]
 sweep(body,blue,hood,.174,true)
 sweep(body,mat(0x263d71),hood.map(([x,y,z])=>[x*.882,y+.054,z+.073]),.1,true)
 sweep(body,blue,hood.map(([x,y,z])=>[x*.953,y+.089,z+.133]),.041,true)
 sweep(body,ivory,[[s*.526,-1.869,.813],[s*.571,-2.32,.761],[s*.594,-2.894,.741]],.018)
 for(let i=0;i<49;i++){
 let [x,y,z]=edge(.01,.202+i*.012)
 box(body,ivory,x,y,z+.024,.044,.019,.022,.004)}
 }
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
 return {coat,body,root,h,eyes,mouth,bag,arms}
}
const prof=actor(true),kid=actor(false)
const sweat=group(kid.h,.646,-.175,.548)
const drop=mat(0xafd6ea,.128,.34,{transparent:true,opacity:.83})
add(sweat,new T.LatheGeometry([[.001,-.087],[.042,-.073],[.059,-.044],[.051,-.009],[.023,.061],[.001,.159]].map(([x,y])=>new T.Vector2(x,y)),26),drop)
sweep(sweat,glint,[[.006,.118,.011],[.022,.033,.027],[.041,-.038,.041],[.027,-.066,.033]],.007,true)
ell(sweat,glint,-.019,-.046,.051,.011,.014,.008)
const legs=[]
for(let s of [-1,1]){
 let leg=group(prof.root,s*.493,-4.062,-.21);legs.push(leg)
 ell(leg,frame,0,-.647,0,.45,1.164,.457)
 ell(leg,frame,0,-1.937,.014,.353,.991,.367)
 ell(leg,tie,0,-2.771,.179,.366,.222,.641)
}
ell(prof.root,frame,0,-4.163,-.162,.992,.481,.591)
const teal=mat(0x346267),seat=mat(0xffffff,.8,0,{map:makeSeatFabricTex()}),rail=mat(0xd79947,.34,.32),trim=mat(0x824e45),wall=mat(0xd19a87)
box(scene,wall,0,3.48,-7,14,.28,27)
box(scene,frame,0,-7.15,-7,14,.28,27)
for(let s of [-1,1]){
 box(scene,teal,s*6,-4.896,-8,.37,5.34,28);box(scene,teal,s*6,2.483,-8,.34,1.76,28)
 for(let i=0;i<7;i++){
 let z=4-i*4
 box(scene,teal,s*6,0,z,.44,5.24,.307)
 box(scene,frame,s*6,0,z,.48,.132,4.1)
 box(scene,trim,s*5.5,2.344,z,.25,1.02,3.93)
 box(scene,wall,s*5.323,2.344,z,.17,.802,3.81)
 box(scene,rail,s*5.1,1.63,z,.12,.119,4.16)
 box(scene,mat([0xe6ac8b,0xa28d94,0xe3c3a0][i%3]),s*11,-4.1,z*1.8,3,7+2*rand(),6.9)
 for(let j=0;j<3;j++)box(scene,wall,s*9.45,-1,z*1.8-j*2,.08,1.69,1.24)
 }
 for(let i=0;i<5;i++){
 let z=-1.1-4.462*i
 for(let x of (s===-1?[3.416,5.92]:[1.97,4.516])){
 box(scene,seat,s*x,-2.95,z,2.478,3.642,.773,.38).rotation.x=-.106
 box(scene,teal,s*x,-4.976,z+1.097,2.484,.632,2.68,.28)
 box(scene,teal,s*x,-1.4,z+.137,2.46,.789,.803,.35)}
 if(i>0)sweep(scene,rail,[[s*(s===-1?2.26:.75),-3,z],[s*(s===-1?2.26:.75),3.37,z]],.069)
 }
}
for(let s of [-1,1])for(let i=0;i<4;i++){
 let z=-6.2-4.46*i
 ell(scene,[hair[0],grey[1],hair[1]][i%3],s*3.57,-.803,z,.835,.956,.858)
 ell(scene,i%2?blue:tie,s*3.57,-2.46,z,1.139,1.126,.648)
}
for(let s of [-1,1]){
 sweep(scene,rail,[[s*3.67,2.712,4],[s*3.67,2.712,-21]],.067)
 for(let i=0;i<6;i++){
 let z=2-i*4
 box(scene,trim,s*3.77,2.91,z,.16,.764,.17)
 box(scene,trim,s*4.77,2.362,z,1.376,.68,3.941).rotation.z=s*-.46
 box(scene,wall,s*4.68,2.315,z,1.389,.681,3.722).rotation.z=s*-.46
 box(scene,wall,s*1.441,3.24,z,2.77,.116,3.906)
 }
}
box(scene,trim,0,1.561,-19,12,3,1)
box(scene,trim,0,-4.564,-19,12,6,1)
box(scene,frame,0,-1,-18.91,.222,5,1)
for(let i=-1;i<=1;i++)box(scene,wall,i*2.071,-3.451,-16,2,3.8,.86,.36)
for(let s of [-1,1]){
 let pass=group(scene,s*(s<0?3.64:1.528),-1.112,-7.65);pass.rotation.set(.32,-.74,.21)
 ell(pass,skin,0,0,0,.776,1.038,.736)
 ell(pass,hair[1],0,.567,-.061,.864,.736,.866)
 for(let i of [-1,1]){
 ell(pass,frame,i*.285,.009,.709,.096,.019,.053)
 ell(pass,rose,i*.767,-.143,0,.127,.184,.11)}
 ell(pass,mat(0x835450),0,-1.968,0,1.153,1.36,.689)}
scene.add(new T.HemisphereLight(0xffede3,0xd37c82,.455))
function light(x,y,z,color,l){let a=new T.DirectionalLight(color,l);a.position.set(x,y,z);scene.add(a);return a}
const key=light(-5,3,4,0xffe4d6,1.335)
key.castShadow=true;key.shadow.mapSize.set(1024,1024)
Object.assign(key.shadow.camera,{left:-5,right:5,top:4,bottom:-6,near:.1,far:18})
key.shadow.normalBias=.013;key.shadow.bias=-.00022;key.shadow.radius=13
light(4,3,4,0xe3d8fa,.445);light(4,2,-3,0xffc79f,1.61);light(-4,1,-4,0xffdb9f,3.87);light(-5,1,-2,0xffdaac,1.04);light(2,2,-5,0xffdac0,1.45)
const rt=new T.WebGLRenderTarget(1280,720,{type:T.HalfFloatType,samples:0})
rt.depthTexture=new T.DepthTexture(1280,720)
const post=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
const lens=new T.ShaderMaterial({uniforms:{source:{value:rt.texture},depth:{value:rt.depthTexture},focus:{value:7},span:{value:2}},
vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
fragmentShader:`
varying vec2 v;
uniform sampler2D source,depth;
uniform float focus,span;
void main(){
 float z=9./(90.-texture2D(depth,v).r*89.9);
 float r=smoothstep(span,span+6.,z-focus)*12.;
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
 c=mix(c,diffuse,.123)+.059*max(vec3(0.),diffuse-.63);
 c*=1.144-.82*dot(v-.5,v-.5);
 c=pow(max(c,vec3(.0)),vec3(1.085,1.09,1.04))*vec3(1.05,.979,.976);
 c+=vec3(.014,.009,.013)+vec3(.61,.317,.165)*pow(max(.0,1.-distance(v,vec2(.055,.69))),6.);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`})
post.add(new T.Mesh(new T.PlaneGeometry(2,2),lens))

window.setRes=(w,h)=>R.setSize(w,h)
window.renderAt=t=>{
 const walk=1-S(2.12,2.93,t),phase=t*6.46-.38,step=sin(phase)*walk,weight=cos(phase)*walk
 const notice=S(1.182,2.214,t),lean=S(4.156,5.794,t),shock=S(4.828,5.43,t)
 const look=S(.892,1.066,t),glance=S(2.748,3.223,t)-S(3.661,4.16,t)
 const breath=sin(3.18*t),settle=sin(12*max(0,t-5.39))*exp(-3.41*max(0,t-5.39))
 const recoil=S(4.962,5.315,t)-.53*S(5.315,5.934,t),halt=sin(max(0,t-2.48)*9)*exp(-3*max(0,t-2.48))
 prof.root.position.set(-1.041+.107*weight-.451*notice+.079*lean,.386+.069*cos(phase*2)*walk+.024*breath-.19*lean,-6.526+2.69*min(2.44,t)+.471*S(2.376,2.941,t))
 for(let i=0;i<2;i++){
 let leg=legs[i],s=i===0?1:-1
 leg.rotation.x=-s*.324*step-.058*s*(1-walk)
 leg.position.y=-4.062+.151*max(0,s*weight)}
 prof.body.rotation.set(.042+.102*lean+.063*halt+.014*breath,.087+.335*notice+.191*lean+.057*step,-.028-.131*lean+.041*weight)
 prof.h.rotation.set(.066+.093*lean+.019*breath-.05*glance+.019*step,.101+.147*notice+.205*lean-.068*glance-.046*step,-.057*lean+.03*weight)
 prof.h.position.set(.061*lean,-.082*lean,.098*lean)
 kid.coat.rotation.z=.029*settle+.013*sin(8*t)*walk
 kid.coat.position.y=.025*settle+.008*breath
 prof.coat.rotation.x=-.017*halt+.008*step
 let lift=S(2.482,3.176,t)-.48*S(3.469,4.275,t)
 prof.bag.rotation.z=.042*weight+.025*lift
 prof.bag.position.set(-.043*step,-4.154+.051*step+.268*lift,1.276-.135*lift+.051*halt)
 kid.root.position.set(1.509+.091*recoil,-.378+.02*breath-.089*recoil,.117-.116*recoil)
 kid.body.rotation.set(.044-.08*notice-.09*recoil+.011*breath,-.18-.061*notice+.065*shock,.037*notice-.075*recoil)
 kid.h.rotation.set(.141-.137*notice-.042*shock+.109*glance+.025*settle,-.062-.276*notice-.109*shock+.044*glance,.043*shock-.071*notice+.02*settle)
 kid.h.position.set(.101*recoil,-.073*recoil,-.058*recoil)
 for(let j=0;j<2;j++){
 let s=j?1:-1,a=prof.arms[j],b=kid.arms[j]
 a.position.y=-1.922+.259*lift+.045*step+.035*s*weight
 a.position.z=-.132-.138*lift+.051*halt
 a.rotation.z=-.029*step-.024*lift*s
 b.rotation.x=-.055*notice-.088*recoil
 b.position.y=-1.922+.091*recoil+.018*breath+.053*s*notice}
 sweat.scale.setScalar(max(.0001,S(5.315,5.625,t)+.12*settle))
 sweat.position.y=-.142-.163*S(5.585,6.927,t)
 sweat.position.z=.555+.036*S(5.585,6.927,t)
 kid.mouth.scale.y=.354+.149*notice+.725*shock+.183*settle+.062*breath
 kid.mouth.scale.x=.855+.076*notice+.034*settle
 for(let a of [kid,prof])for(let {e,brow,gaze,s,lids} of a.eyes){
 let old=a===prof,blink=min(...(old?[1.06,4.136]:[1.46,3.928]).map(b=>S(0,.107,abs(t-b))))
 gaze.position.z=-.059*(1-blink);lids.forEach(f=>f(blink*(old?.839-.229*lean:.722+.168*notice+.167*shock)))
 gaze.rotation.y=(old?.055+.045*notice:-.014-.299*look+.054*notice-.049*shock+.03*sin(4*t))-s*.32
 gaze.rotation.x=old?.132+.062*notice:.082-.252*look+.375*glance-.019*shock
 brow.rotation.z=s*(old?.182+.158*lean:-.094-.236*notice-.057*shock)
 brow.position.y=old?.224-.041*lean:.233+.041*notice+.05*shock
 }
 let move=S(0,2.657,t),push=S(4.05,6.934,t)
 if(t>=2.78&&t<4.058){
 let a=S(2.78,4.08,t)
 cam.position.set(-.06-a*.592,-3.04+a*.67,6.986-.54*a);cam.lookAt(-.344,-3.464+.609*a,.6)
 }else{
 cam.position.set(.12-.469*move+.801*push,-1.268+.86*move+.429*push,14.111-3.16*move-2.799*push)
 cam.lookAt(.141,-1.666+.587*move+.479*push,-1.187+move+.496*push)}
 lens.uniforms.focus.value=cam.position.z-.58
 lens.uniforms.span.value=t<2.8?5.8-4.6*move:1.13
 R.setRenderTarget(rt);R.render(scene,cam);R.setRenderTarget(null);R.render(post,flat)}
window.sceneReady=true
