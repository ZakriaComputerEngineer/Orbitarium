const $=s=>document.querySelector(s),el=id=>$('#'+id),T=THREE,V=T.Vector3,dlg=$('dialog')
const worlds=[
['Sun','G-type star',696340,'2k_sun','Light takes about eight minutes to get from here to Earth. Deep in the core, hydrogen nuclei fuse into helium, releasing the energy that lights our sky.','Surface temperature','≈ 5,500 °C'],
['Mercury','Terrestrial planet',2440,'2k_mercury','Look for overlapping impact craters. With almost no atmosphere to break up incoming rocks or weather the ground, Mercury preserves a long record of collisions.','Year','88 Earth days'],
['Venus','Terrestrial planet',6052,'2k_venus_atmosphere','The pale patterns trace clouds of sulfuric acid. Beneath them, a dense carbon dioxide atmosphere traps enough heat to make Venus hotter than Mercury.','Surface temperature','≈ 465 °C'],
['Earth','Terrestrial planet',6371,'8k_earth_daymap','Follow the blue rim to the boundary between day and night. Sunlight scatters through a thin layer of air here. On the dark side, clusters of city lights trace coastlines and river valleys.','Ocean coverage','≈ 71%'],
['Moon','Natural satellite',1737,'2k_moon','The dark patches are ancient lava plains called maria. The Moon turns once during each orbit around Earth, so we always see roughly the same hemisphere.','Mean Earth distance','384,400 km'],
['Mars','Terrestrial planet',3390,'2k_mars','Iron minerals in the dust oxidize, giving Mars its rusty color. Valleys and dried river deltas preserve evidence that liquid water once flowed here.','Day','24 h 37 min'],
['Jupiter','Gas giant',69911,'2k_jupiter','Alternating winds pull clouds into belts and zones. The Great Red Spot is a vast, long-lived storm. There is no solid surface to land on.','Day','≈ 10 hours'],
['Saturn','Gas giant',58232,'2k_saturn','Each bright ring consists of countless separate pieces of ice. Particles closer to Saturn orbit faster than those farther out. Try moving vertically to see how thin the rings are.','Day','≈ 10.7 hours'],
['Uranus','Ice giant',25362,'2k_uranus','Uranus rotates almost on its side. During part of its long year, one pole faces the Sun continuously while the other faces the darkness of space.','Axial tilt','≈ 98°'],
['Neptune','Ice giant',24622,'2k_neptune','Methane absorbs red sunlight in the atmosphere. Winds here can exceed 2,000 km/h, even though sunlight is much weaker here than on Earth.','Year','≈ 165 Earth years'],
['Orion Nebula','Stellar nursery',0,'orionsmall','Hot young stars illuminate gas in this region of the constellation Orion. Dense pockets of gas and dust collapse under gravity to form new stars.','Distance','≈ 1,500 light-years'],
['Andromeda','Spiral galaxy',0,'andromedasmall','The light arriving from this galaxy today began its journey long before modern humans existed. Like the Milky Way, Andromeda has a central bulge and spiral arms.','Distance','≈ 2.5 million light-years'],
['Sagittarius A*','Supermassive black hole',0,'','At the center of our galaxy, stars orbit an invisible mass. The bright arcs in this illustration suggest how gravity bends light from hot gas behind a black hole.','Mass','≈ 4 million Suns']]
const canvas=$('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:false}),scene=new T.Scene(),camera=new T.PerspectiveCamera(50,1,.001,500)
const src=name=>assets[name],loader=new T.TextureLoader(),cache={}
function tex(name){if(!cache[name]){let m=loader.load(src(name),()=>{if(name==='8k_earth_daymap')el('loading').style.display='none'});m.anisotropy=4;m.wrapS=T.RepeatWrapping;cache[name]=m}return cache[name]}
const globe=new T.SphereGeometry(1,160,96)
function mesh(geo,mat,group=scene){let m=new T.Mesh(geo,mat);group.add(m);return m}
const vs=`varying vec2 u; varying vec3 n,p;
void main(){u=uv;n=mat3(modelMatrix)*normal;p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`
function shader(vals,fs,opts={}){return new T.ShaderMaterial({vertexShader:vs,uniforms:Object.fromEntries(Object.entries(vals).map(([k,value])=>[k,{value}])),fragmentShader:'varying vec2 u; varying vec3 n,p;\n'+fs,...opts})}
let sky=mesh(globe,shader({stars:tex('8k_stars_milky_waysmall')},`uniform sampler2D stars;void main(){vec3 c=texture2D(stars,u).rgb;gl_FragColor=vec4(vec3(.006,.014,.034)+c*vec3(.33,.44,.61),1.);}`,{side:T.BackSide,depthWrite:false}))
sky.scale.setScalar(250);sky.rotation.set(-.12,1.72,-.52);sky.renderOrder=-5
let points=[],colors=[]
for(let i=0;i<18000;i++){points.push(...new V().randomDirection().multiplyScalar(110+80*Math.random()).toArray());let f=Math.random()**4;colors.push(f*.83,f*.9,f)}
let geom=new T.BufferGeometry()
geom.setAttribute('position',new T.Float32BufferAttribute(points,3));geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
let field=new T.Points(geom,new T.PointsMaterial({size:1.15,sizeAttenuation:false,vertexColors:true,transparent:true,opacity:.82}));scene.add(field)
let group=new T.Group();scene.add(group)
// Animated solar photosphere and prominences. Independent of the other stars.
let solarNoise
function weatherNoise(){
 if(!solarNoise){
 const n=512, bytes=new Uint8Array(n*n*4)
 let seed=23051
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const noise=new Float32Array(n*n*2)
 for(let grid=8;grid<=512;grid*=2){
 const knots=Float32Array.from({length:grid*grid*2},()=>random()-.5)
 const at=(x,y,k)=>knots[((y%grid)*grid+(x%grid))*2+k]
 const mix=(a,b,t)=>a+(b-a)*t
 for(let i=0;i<n*n;i++){
 const u=(i%n)*grid/n,v=(i>>9)*grid/n,x=u|0,y=v|0
 let a=u-x,b=v-y;a*=a*(3-2*a);b*=b*(3-2*b)
 for(let k=0;k<2;k++)noise[2*i+k]+=Math.pow(8/grid,.49)*mix(mix(at(x,y,k),at(x+1,y,k),a),mix(at(x,y+1,k),at(x+1,y+1,k),a),b)
 }}
 for(let i=0;i<n*n;i++){
 for(let k=0;k<2;k++)bytes[4*i+k]=Math.min(255,Math.max(0,128+noise[2*i+k]*136))
 bytes[4*i+2]=255*random();bytes[4*i+3]=255
 }
 solarNoise=new T.DataTexture(bytes,n,n)
 solarNoise.wrapS=solarNoise.wrapT=T.RepeatWrapping;solarNoise.generateMipmaps=true
 solarNoise.minFilter=T.LinearMipmapLinearFilter;solarNoise.magFilter=T.LinearFilter;solarNoise.needsUpdate=true
 }
 return solarNoise
}
function solarSurface(){
 weatherNoise()
 const surface=mesh(globe,shader({day:tex('2k_sun'),grain:solarNoise,clock:0},`
 uniform sampler2D day,grain;uniform float clock;
 void main(){
 float mu=max(dot(normalize(n),normalize(cameraPosition-p)),0.);
 vec2 q=u*vec2(14.,7.);
 vec2 flow=texture2D(grain,q*.65+vec2(clock*.012,-clock*.007)).rg-.5;
 vec2 uv1=u+flow*vec2(.003,.006);
 vec3 c=texture2D(day,uv1).rgb;
 vec2 fil=texture2D(grain,q*2.+flow*.19+vec2(0.,clock*.017)).rg;
 float f=texture2D(grain,q*6.+fil*.12+vec2(-clock*.022,0.)).g;
 float gran=texture2D(grain,q*1.68+flow*.012).b;
 float energy=dot(c,vec3(.48,.52,0.))+.38*(fil.r-.5)+.30*(f-.5)+.15*(gran-.5);
 energy=clamp(energy*(.62+.44*pow(mu,.52)),.0,1.);
 vec3 color=mix(vec3(.46,.033,.008),vec3(1.,.285,.021),smoothstep(.09,.49,energy));
 color=mix(color,vec3(1.,.81,.28),smoothstep(.38,.87,energy));
 color+=vec3(.13,.27,.61)*smoothstep(.7,1.,energy);
 color+=vec3(.48,.25,.045)*pow(1.-mu,12.);
 gl_FragColor=vec4(color,1.);
 }`),group)
 const halo=mesh(globe,shader({grain:solarNoise,clock:0},`
 uniform sampler2D grain;uniform float clock;
 float loopArc(float a,float h,float center,float width,float height,float phase,float warp){
 float t=clock*.39+phase;
 float x=(a-center+.018*sin(t*.36)+h*.24+warp*.008)/width;
 float y=(h+.006)/(height*(.85+.15*sin(t*.72)));
 float r=length(vec2(x,y));
 float shell=abs(r-1.+warp*.1);
 float lines=sin(86.*r+warp*9.+t*1.8);
 return (.65+.35*sin(t))*(.7*exp(-shell*19.)+(.4+.26*lines)*exp(-shell*5.))*(.78+.3*sin(atan(y,x)*6.-t*4.));
 }
 void main(){
 vec3 v=normalize(cameraPosition-p);
 float h=max(0.,length(cross(p,v))-1.);
 vec2 ray=normalize(-v.xy);
 float a=atan(ray.y,-ray.x);
 vec2 q=vec2(a/3.14159265,h);
 vec2 w=texture2D(grain,q*vec2(3.,2.)+vec2(clock*.006,-clock*.04)).rg-.5;
 vec2 streak=texture2D(grain,q*vec2(14.,3.6)+w*.28+vec2(0.,-clock*.073)).rg;
 float ripple=texture2D(grain,q*vec2(38.,6.)+w*.31-vec2(0.,clock*.13)).r;
 float heat=exp(-h*57.)*(.26+streak.x+streak.y*ripple)+exp(-h*14.)*(.16+.49*streak.x);
 float fire=exp(-h*230.)*.94+smoothstep(.43,.93,streak.r*.7+ripple*.48)*exp(-h*34.)*1.33;
 float warp=w.r+.55*(streak.g-.5);
 float arcs=loopArc(a,h,.39,.085,.094,1.,warp)+loopArc(a,h,.43,.051,.066,.3,warp)+loopArc(a,h,-.14,.053,.044,3.,warp)+loopArc(a,h,.77,.055,.078,5.,warp)+loopArc(a,h,-.35,.077,.095,2.,warp);
 vec3 c=vec3(1.,.24,.036)*heat+vec3(1.,.53,.09)*fire+vec3(1.,.31,.033)*arcs*(.55+streak.x+ripple*.48);
 gl_FragColor=vec4(c,1.-smoothstep(.22,.35,h));
 }`,{transparent:true,side:T.BackSide,depthWrite:false,blending:T.AdditiveBlending}),group)
 halo.scale.setScalar(1.36)
 return surface
}

// Camera-relative passes. Distances and timing are compressed for desktop viewing.
const missions={1:[448],2:[451],3:[361,312],4:[442],5:[494],6:[412,240],7:[107],8:[744],9:[744],14:[188],16:[240],17:[240],18:[240],19:[240],20:[107],21:[107],22:[107],23:[107],24:[107],25:[107],26:[107],27:[744],28:[744],29:[744],30:[744],31:[744],32:[744]}
const neighbors={3:['2k_moon',.012],4:['8k_earth_daymap',.039],6:['io',.019],7:['titan-clouds',.014],8:['titania',.011],9:['triton',.015],13:['charon',.061],15:['pluto',.113],16:['2k_jupiter',.163],17:['2k_jupiter',.105],18:['2k_jupiter',.069],19:['2k_jupiter',.04],20:['2k_saturn',.055]}
const visitorLayer=new T.Group();scene.add(visitorLayer)
const light=new T.DirectionalLight(0xfff1d8,3.1);light.position.set(-4,4,5)
scene.add(light,new T.HemisphereLight(0xcadfff,0xa8b4dd,1.65))
let ships=[],companion=null,elapsed=0,requests=new Map()
function missionAsset(id,data){
 const q=requests.get(id);if(!q)return
 const bytes=Uint8Array.from(atob(data),x=>x.charCodeAt(0))
 new MissionLoader().parse(bytes.buffer,'',g=>q.resolve(g.scene),q.reject)
}
function loadShip(id){
 return new Promise((resolve,reject)=>{
 const script=document.createElement('script')
 script.src='flight/'+id+'.js'
 script.onload=()=>script.remove()
 const timeout=setTimeout(()=>reject(Error('timeout')),12000)
 requests.set(id,{resolve:g=>{clearTimeout(timeout);resolve(g)},reject})
 script.onerror=()=>{script.remove();reject(Error('Unavailable '+id))}
 document.head.appendChild(script)
 }).finally(()=>requests.delete(id))
}
function disposeCraft(m){
 const materials=new Set(),geometries=new Set()
 m.traverse(v=>{if(v.geometry)geometries.add(v.geometry);if(v.material)for(let a of [].concat(v.material))materials.add(a)})
 for(let a of materials){for(let x of Object.values(a))if(x?.isTexture)x.dispose();a.dispose()}
 for(let g of geometries)if(g!==globe)g.dispose()
}
function clearVisitors(){
 visitorLayer.children.forEach(disposeCraft);visitorLayer.clear();ships=[];companion=null;elapsed=0
}
async function visitors(i,uid){
 let neighbor=neighbors[i]
 if(neighbor){
 const mat=shader({map:tex(neighbor[0])},`uniform sampler2D map;void main(){vec3 N=normalize(n);float l=dot(N,normalize(vec3(-.82,.58,.37)));vec3 c=texture2D(map,u).rgb;gl_FragColor=vec4(c*(.09+1.22*sqrt(max(0.,l))),1.);}`)
 companion=mesh(new T.SphereGeometry(1,64,40),mat,visitorLayer)
 if(i===20){
 const geo=new T.RingGeometry(1.13,2.32,128),uv=geo.attributes.uv,pos=geo.attributes.position
 for(let j=0;j<uv.count;j++)uv.setXY(j,(Math.hypot(pos.getX(j),pos.getY(j))-1.13)/1.19,.5)
 const ring=mesh(geo,new T.MeshBasicMaterial({map:tex('2k_saturn_ring_alpha.png'),color:0xddd2ba,transparent:true,side:T.DoubleSide,depthWrite:false}),companion)
 ring.rotation.x=1.34
 }
 }
 for(let id of missions[i]||[]){
 try{
 let craft=await loadShip(id)
 if(uid!==token){disposeCraft(craft);return}
 if(id===361){
 // The upstream station file includes a detached assembly beyond the truss.
 let extras=[];craft.traverse(c=>{if(/^(bendedtru|pCylinder)/.test(c.name))extras.push(c)})
 extras.forEach(c=>{c.removeFromParent();disposeCraft(c)})
}
const box=new T.Box3().setFromObject(craft),center=box.getCenter(new V()),dim=box.getSize(new V())
 const obj=new T.Group();craft.position.sub(center);obj.add(craft)
 const holder=new T.Group();holder.add(obj);obj.scale.setScalar(1/Math.max(dim.x,dim.y,dim.z))
 const pose={361:[.40,-1.16,-.28],312:[.51,.77,.32],442:[.58,-.56,.26],412:[1.16,.26,.18],494:[-.63,.46,.2],107:[.58,.49,-.42],744:[.25,-.64,-.21],240:[-.38,.82,.25]}
 obj.rotation.set(...(pose[id]||[.53,-.55,-.23]))
 holder.userData.id=id;visitorLayer.add(holder);ships.push(holder)
 }catch(e){send('Mission model unavailable '+id)}
 }
}
function inView(o,x,y,depth,width){
 const rect=camera.view,span=depth*2*Math.tan(camera.fov*Math.PI/360)
 o.position.set((x-.5+rect.offsetX/rect.fullWidth)*span*camera.aspect,(.5-y-rect.offsetY/rect.fullHeight)*span,camera.position.z-depth)
 o.scale.setScalar(span*width)
}
function renderVisitors(){
 if(companion){
 let w=neighbors[current][1],p=elapsed*.011
 inView(companion,.085+Math.sin(p)*.07,.295+.105*Math.sin(.78*p+.3),3.9,w)
 companion.rotation.set(.08,current===20?0:elapsed*.017-1.68,-.12)
 }
 if(!ships.length)return
 const t=elapsed+10,pass=Math.floor(t/137),fraction=(t%137)/79
 ships.forEach((o,k)=>{
 o.visible=k===pass%ships.length&&fraction<1
 if(!o.visible)return
 const id=o.userData.id,x=-.09+fraction*1.18
 let span=id===361?.114:id===312?.089:.083
 let depth=.245+.12*(fraction-.43)**2
 inView(o,x,.46-.29*fraction+.04*Math.sin(fraction*3.14),depth,span*.245/depth)
 o.rotation.set(.075*Math.sin(t*.05),.52*(fraction-.3),-.13+.15*Math.sin(t*.022))
 })
}

function luminousDisk(){
return shader({map:tex('bh'),flowMap:weatherNoise(),sim:0},`
uniform sampler2D map,flowMap;uniform float sim;
void main(){
vec2 q=u-.5;
vec3 c=texture2D(map,u).rgb;
float r=length(q);
float path=length(q*vec2(1.,5.7));
float phase=atan(q.y*5.7,q.x)/6.2831853;
float rate=.045/(1.+22.*path*path);
vec2 f=texture2D(flowMap,vec2(phase*2.-sim*rate,path*5.)).rg;
float t=atan(q.y,q.x)/6.2831853;
vec2 flow=texture2D(flowMap,vec2(2.*t-sim*.063,r*14.+.32*f.r)).rg;
float arc=smoothstep(.033,.065,abs(q.y));
float ripple=mix(f.r,flow.g,arc);
float streak=texture2D(flowMap,vec2(phase*3.-sim*.057,path*11.+f.r*.22)).r;
float density=.61+.8*ripple+.28*(streak-.5);
vec3 bright=vec3(1.,.57,.19)*pow(max(0.,ripple-.42),1.5);
vec3 light=c*density+bright*c.r*1.38;
light+=vec3(1.,.36,.075)*exp(-abs(r-.093)*600.)*c.r*(.24+flow.r);
float alpha=max(1.-smoothstep(.10,.129,r),smoothstep(.002,.12,c.r));gl_FragColor=vec4(light,alpha);
}`,{transparent:true,depthWrite:true})
}

function planet(i){
if(i===0)return solarSurface();
let m=mesh(globe,shader({day:tex(worlds[i][3]),night:i===3?tex('8k_earth_nightmapsmall'):null,cloud:i===3?tex('8k_earth_cloudssmall'):null,kind:i,sim:0,noiseMap:weatherNoise()},`
uniform sampler2D day,night,cloud;uniform int kind;
uniform float sim;
uniform sampler2D noiseMap;
vec2 wind(vec2 uv,float t,float strength){
 float lat=uv.y-.5;
 float v=(.0024*sin(58.*lat)+.0011*sin(122.*lat)+.00085*cos(195.*lat))*strength;
 vec2 eddy=texture2D(noiseMap,uv*vec2(8.,6.)+vec2(t*.017,0.)).rg-.5;
 return uv+vec2(t*v,0.)+eddy*vec2(.006,.004)*strength;
}
vec3 weather(vec2 uv){
 float t=sim;
 if(kind>=6){
 float k=kind==6?1.:kind==7?.61:kind==8?.42:1.12;
 float a=mod(t,9.)-4.5,b=mod(t+4.5,9.)-4.5;
 vec2 ua=wind(uv,a,k),ub=wind(uv,b,k);
 vec3 bands=mix(texture2D(day,ua).rgb,texture2D(day,ub).rgb,smoothstep(0.,4.5,abs(a)));
 vec2 streak=texture2D(noiseMap,vec2(uv.x*5.+t*.029,uv.y*24.)).rg;
 bands*=1.+k*.105*(streak.r-.5);
 if(kind==6){
 vec2 spot=vec2(.365,.39),scale=vec2(.038,.048);
 vec2 p=(uv-spot)/scale;
 float r=length(p);
 float spin=-t*.115;
 vec2 q=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*p;
 vec3 swirl=texture2D(day,spot+scale*q).rgb;
 vec2 vort=texture2D(noiseMap,q*.38+vec2(r*.3)).rg;
 swirl*=vec3(1.06,.85,.76)*(.91+.20*vort.x);
 bands=mix(bands,swirl,1.-smoothstep(.6,1.05,r));
 }
 if(kind==9||kind==8)bands+=vec3(.4,.55,.7)*smoothstep(.65,.92,streak.x)*(kind==9?.47:.15);
 return bands;
 }
 if(kind==2){
 vec2 e=texture2D(noiseMap,uv*3.+vec2(t*.004,0.)).rg-.5;
 return texture2D(day,uv+vec2(t*.001,0.)+e*.024).rgb*(1.+e.x*.19);
 }
 return texture2D(day,uv).rgb;
}
float flashes(vec2 uv){
 float n=floor(sim/9.);
 vec2 center=vec2(fract(n*.618+.37),.32+fract(n*.41+.7)*.36);
 float dt=mod(sim,9.)-4.;
 vec2 q=(uv-center)*vec2(1.8,1.);
 return exp(-dot(q,q)*4000.)*(exp(-abs(dt)*18.)+.46*exp(-abs(dt-.22)*25.));
}

void main(){
vec3 N=normalize(n),V=normalize(cameraPosition-p),L=normalize(vec3(-.83,.68,.26));
float d=dot(N,L),a=max(dot(N,V),0.),rim=pow(1.-a,3.);
vec3 c=weather(u);
if(kind==0){gl_FragColor=vec4(c*vec3(1.55,1.16,.8)+vec3(.17,.04,0.),1.);return;}
float sun=smoothstep(-.16,.18,d);
vec3 base=c*(.065+sun*(.44+.72*sqrt(max(d,0.))));
if(kind==3){
vec2 flow=texture2D(noiseMap,u*vec2(7.,4.)+vec2(.009*sim,0.)).rg-.5;
vec2 cuv=u+vec2(.00062*sim+.002*sin(u.y*51.+sim*.21),0.)+flow*.004;
float cloudiness=texture2D(cloud,cuv).r;

vec3 water=vec3(.022,.16,.335);
float ocean=smoothstep(.02,.14,c.b-c.r);
c=mix(c*vec3(1.12,1.1,1.04),water,ocean*.53);
c=mix(c,vec3(1.),min(1.,cloudiness*1.28));
base=c*(.033+sun*(.48+.76*sqrt(max(d,0.))));
base+=texture2D(night,u).rgb*vec3(1.55,1.25,.87)*(1.-sun);
base+=vec3(.7,.87,1.)*pow(max(dot(reflect(-L,N),V),0.),34.)*.42*ocean;
base+=vec3(.06,.35,.93)*pow(1.-a,2.)*(.2+sun*.97)+vec3(.48,.83,1.)*pow(1.-a,8.)*sun;
}else if(kind!=4 && kind!=1)base+=vec3(.45,.56,.68)*rim*(.16+sun*.62);
if(kind==3){
 float oval=abs(abs(u.y-.5)-.366-.018*sin(u.x*37.+sim*.23));
 float curtain=texture2D(noiseMap,vec2(u.x*26.+sim*.038,u.y*1.4)).r;
 base+=vec3(.09,.85,.54)*exp(-oval*124.)*curtain*(1.-sun);
 base+=vec3(.56,.72,1.)*flashes(u)*(1.-sun)*texture2D(cloud,u).r;
}
if(kind==5){
 float dust=texture2D(noiseMap,u*vec2(2.,2.5)+vec2(sim*.009,0.)).r;
 base=mix(base,vec3(.96,.62,.37)*(.06+.86*sun),smoothstep(.5,.88,dust)*.39);
}
if(kind==6||kind==7)base+=vec3(.72,.78,.94)*flashes(u)*(.9-.7*sun);
if(kind==7){
 vec3 axis=normalize(vec3(-.26,.93,.25));
 float path=-dot(N,axis)/dot(L,axis);
 float rad=length(N+L*path);
 if(path>0.)base*=1.-.42*smoothstep(1.14,1.24,rad)*(1.-smoothstep(2.12,2.30,rad));
}


gl_FragColor=vec4(base,1.);}`),group)
m.rotation.y=i===3?-1.93:-1.55;m.rotation.z=i===8?1.7:-.16
if(i===3||i===0){
let size=i===3?1.085:1.49
let halo=mesh(globe,shader({size,earth:i===3},`uniform float size;uniform bool earth;void main(){
vec3 v=normalize(cameraPosition-p);float r=length(cross(p,v));float f=max(0.,(r-1.)/(size-1.));
float l=dot(normalize(p+v*dot(-p,v)),normalize(vec3(-.83,.68,.26)));
gl_FragColor=vec4(earth?vec3(.12,.5,1.):vec3(1.,.38,.06),exp(-5.*f)*(earth?.12+.83*smoothstep(-.6,.6,l):.9));}`,{transparent:true,side:T.BackSide,blending:T.AdditiveBlending,depthWrite:false}),group);halo.scale.setScalar(size)}
if(i===7){let ring=mesh(new T.RingGeometry(1.13,2.32,256),shader({map:tex('2k_saturn_ring_alpha.png')},`uniform sampler2D map;void main(){vec4 s=texture2D(map,vec2((length(p)-1.13)/1.19,.5));gl_FragColor=vec4(s.rgb*vec3(1.,.93,.83)*(dot(p,normalize(vec3(-.83,.68,.26)))<0.?mix(.17,1.,smoothstep(.96,1.04,length(cross(p,normalize(vec3(-.83,.68,.26)))))):1.),s.a);}`,{transparent:true,side:T.DoubleSide}),group);ring.rotation.order='ZXY';ring.rotation.set(1.25,0,-.28)}
return m}
function deep(i){
let m=mesh(new T.PlaneGeometry(3.7,3.7),i!==12?shader({photo:tex(worlds[i][3])},`uniform sampler2D photo;void main(){float r=length(u-.5);gl_FragColor=vec4(texture2D(photo,u).rgb,1.-smoothstep(.31,.5,r));}`,{transparent:true,blending:T.AdditiveBlending}):shader({t:0},`
uniform float t;void main(){vec2 q=(u-.5)*2.;q.y+=.14*q.x;float r=length(q);float b=length(q*vec2(1.,5.5));float h=abs(r-.29);
float k=exp(-h*45.)+.28*exp(-h*10.);float w=b;
float f=(.8+.13*sin(180.*w+t)+.07*sin(w*400.-t))*smoothstep(.22,.32,w)*(1.-smoothstep(.33,1.,w));
float g=k*(.7+q.y)+f*1.45+exp(-abs(q.y)*40.)*(1.-smoothstep(.3,1.,r));
if(r<.277)g*=1.-smoothstep(-.12,-.035,q.y);
vec3 col=vec3(1.,.49,.15)*g*.89+vec3(.22,.29,.33)*pow(g,3.);
gl_FragColor=vec4(col,max(1.-smoothstep(.28,.3,r),min(1.,g*4.)));}`,{transparent:true}),group);return m}
let current=3,body,moon,keys={},speed=0,pointer=null,mouse=new T.Vector2(5,5),ray=new T.Raycaster(),hit=null
camera.rotation.order='YXZ'

const cap=el('cap'),ctx=cap.getContext('2d'),send=s=>window.chrome?.webview?.postMessage(s)
const moving=i=>i>=0&&i<catalog.length
let paused=false,angle=0,origin,base,stamp=0,frames=0,last=0,rate=1,token=0,portrait=null,waiting=true
function size(){
let i=current,entry=catalog[i]
renderer.setPixelRatio(Math.min(devicePixelRatio,3840/innerWidth))
renderer.setSize(innerWidth,innerHeight)

let [x,y,z,lon,tilt]=[
[.73,.68,1.67,-1,.14],[.65,.32,1.78,-2.7,.4],[.59,.69,1.8,-.4,-.42],[.625,.295,1.594,-4.415,-.16],[.635,.238,1.67,-1.63,.18],[.665,.53,1.68,-.43,.37],[.626,.3,1.63,-.57,-.23],[.657,.36,2.38,-1.32,.27],[.64,.26,1.73,-2,1.25],[.69,.65,1.66,-1.8,-.34],[.61,.43,2.15,0,0],[.59,.46,2.52,0,0],[.59,.41,4,0,0]][i]||[.643+.034*Math.sin(i*7),.435+.17*Math.cos(i*3),1.68+.09*Math.sin(i*4),-1.6+i*.82,.37*Math.sin(i*8)]
let w=innerWidth,h=innerHeight
camera.setViewOffset(w,h,w*(.5-x),h*(.5-y),w,h)
camera.position.set(0,0,z)
body.rotation.set(i===3?.16:0,lon,tilt)
if(i===7)group.children[1].rotation.set(1.32,0,.27)
if(i===11)body.rotation.z=.58; if(i===6)body.rotateOnWorldAxis(new V(1,0,0),-.25)

sky.position.copy(camera.position);field.position.copy(camera.position)
sky.rotation.y=i*.7


origin={x,y,z};base=body.quaternion.clone()
drawLabel(i)
}
// Camera travels over the original plate. Only the foreground stars move independently.
function plate(pic,i){
 const t=cache.plate=new T.Texture(pic)
 t.needsUpdate=true
 const w=pic.naturalWidth,h=pic.naturalHeight
 let k=Math.min(.97/w,1.19*9/16/h),cx=.604
 if(w*k<.66){k*=1.16;cx=.62}
 const m=mesh(new T.PlaneGeometry(2,2),shader({photo:t,sim:0,
   extent:new T.Vector2(w*k,h*k*16/9),center:cx,phase:i*2.4,
   roll:i<59?.043:.014},`
 uniform sampler2D photo;
 uniform vec2 extent;
 uniform float sim,center,phase,roll;
 void main(){
   float v=sim*.048+phase;
   float zoom=1.09+.072*sin(v);
   float r=roll*sin(.84*v);
   vec2 xy=(u-vec2(center,.5)-vec2(.026*sin(v*1.2),.035*cos(v*.93)))*vec2(1.77778,1.);
   vec2 uvp=.5+mat2(cos(r),sin(r),-sin(r),cos(r))*xy/(extent*vec2(1.77778,1.)*zoom);
   vec2 edge=smoothstep(vec2(0.),vec2(.16),min(uvp,1.-uvp));
   gl_FragColor=vec4(texture2D(photo,uvp).rgb,edge.x*edge.y);
 }`,{vertexShader:'varying vec2 u; varying vec3 n,p;void main(){n=normal;p=position;u=uv;gl_Position=vec4(position.xy,0.,1.);}',transparent:true,depthWrite:false,depthTest:false}),group)
 m.frustumCulled=false;m.renderOrder=-1
 return m
}
function drawLabel(i){
const o=catalog[i]
let w=3840,h=2160;cap.width=w;cap.height=h
let fade=ctx.createLinearGradient(0,0,0,h);fade.addColorStop(0,"#02051035");fade.addColorStop(.22,"#02051000");fade.addColorStop(.66,"#02051000");fade.addColorStop(1,"#02051095");ctx.fillStyle=fade;ctx.fillRect(0,0,w,h)
let grad=ctx.createRadialGradient(200,1500,0,200,1500,1450);grad.addColorStop(0,'rgba(0,4,12,.84)');grad.addColorStop(1,'rgba(0,4,12,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,w,h)
let [name,type,r]=worlds[i]||[o.name,o.type,0],detail=o.detail||(r?'Mean radius   '+r.toLocaleString('en-US')+' km':['~1,500 light-years away','~2.5 million light-years away','Illustration  ·  NASA disk model'][i-10])
ctx.translate(-25,-230);ctx.fillStyle='#81d6ff';ctx.fillRect(180,1640,70,3);ctx.font='600 30px Segoe UI';ctx.letterSpacing='5px';ctx.fillText(type.toUpperCase(),276,1650)
ctx.fillStyle='white';ctx.font='400 '+(name.length>8?138:208)+'px Segoe UI';ctx.letterSpacing='-4px';ctx.fillText(name,172,1890,1470)
ctx.letterSpacing='1px';ctx.fillStyle='#cedfeb';ctx.font='38px Segoe UI';ctx.fillText(detail,180,2000,1370)


}
function supply(key,url){assets[key]=url}
function fetchMap(key){
if(assets[key])return Promise.resolve()
return new Promise((resolve,reject)=>{
let s=document.createElement('script');s.src='universe/maps/'+key+'.js'
s.onload=()=>{s.remove();resolve()};s.onerror=()=>{s.remove();reject(Error(key))};document.head.appendChild(s)
})}
function globeView(i,o){
let tint=o.tint||[1,1,1],star=o.style==='star',tone=o.tone||1
let obj=mesh(globe,shader({sim:0,kind:i,noiseMap:weatherNoise(),day:tex(o.file),tint:new T.Vector3(...tint),power:tone,star,air:o.style==='exo'||o.name==='Titan',hot:o.name==='55 Cancri e'},`
uniform sampler2D noiseMap;uniform int kind;uniform float sim;uniform sampler2D day;uniform vec3 tint;uniform float power;uniform bool star,air,hot;
void main(){
vec3 N=normalize(n),V=normalize(cameraPosition-p),L=normalize(vec3(-.83,.68,.26));
float d=dot(N,L),a=max(dot(N,V),0.),rim=pow(1.-a,3.);
vec3 c=texture2D(day,u).rgb;
if(star){
 vec2 q=u*(kind==43?vec2(6.,3.):vec2(18.,9.));
 vec2 drift=texture2D(noiseMap,q+vec2(.012,-.008)*sim).rg-.5;
 float gran=texture2D(noiseMap,q*4.+drift*.35+vec2(0.,sim*.025)).r;
 float heat=(gran-.5)*.28+drift.x*.29;
 c=clamp((c-.65)*1.38+.57+heat*(kind==46?.27:1.),.02,1.);
 vec3 rgb=c*tint*(.65+.47*sqrt(a));
 rgb+=vec3(.31,.37,.43)*smoothstep(.77,1.,c.r)*max(0.,heat)*2.;
 gl_FragColor=vec4(rgb,1.);return;
}
float sun=smoothstep(-.16,.18,d);
c=clamp((c*power-.56)*1.19+.54,.04,1.);
vec3 base=c*tint*(.056+sun*(.39+.69*sqrt(max(d,0.))));

if(kind==20){
 vec2 haze=texture2D(noiseMap,u*vec2(2.,6.)+vec2(sim*.009,0.)).rg;
 base+=vec3(1.,.71,.23)*sun*(.07+.13*(haze.r-.5));
}
if(kind==16){
 vec2 lava=texture2D(noiseMap,u*vec2(7.,4.)).rg;
 float hotSpot=smoothstep(.77,.91,lava.r)*smoothstep(.68,.9,lava.g);
 base+=vec3(1.,.29,.018)*hotSpot*(1.-sun*.75)*(.94+.24*sin(sim*2.+u.x*49.));
}
if(air)base+=tint*vec3(.38,.49,.62)*rim*(.1+sun*.86);
if(hot)base+=vec3(1.,.25,.02)*pow(smoothstep(.28,.59,c.r),3.)*(1.-sun*.55);
gl_FragColor=vec4(base,1.);
}`),group)
if(star){
let glow=mesh(globe,shader({color:new V(...tint),noiseMap:solarNoise,sim:0,activeStar:i===45},`
uniform vec3 color;uniform sampler2D noiseMap;uniform float sim;uniform bool activeStar;
void main(){
 vec3 ray=normalize(cameraPosition-p);
 float h=max(0.,length(cross(p,ray))-1.);
 float a=atan(-ray.y,ray.x);
 vec2 coord=vec2(a*2.22817,h*4.-sim*.055);
 float plume=texture2D(noiseMap,coord).r;
 float fire=exp(-h*15.)*(.48+.48*plume)+exp(-h*48.)*plume*.65;
 float burst=0.;
 if(activeStar){
  float t=sim*.29;
  float radius=length(vec2((a-.19+.024*sin(t*.4)+h*.25)/.085,h/(.061+.023*sin(t))));
  burst=exp(-abs(radius-1.+.13*(plume-.5))*14.)*(.5+.38*sin(t))*(.45+plume);
 }
 gl_FragColor=vec4(color*fire+vec3(1.,.48,.2)*burst,1.-smoothstep(.29,.44,h));
}`,{transparent:true,side:T.BackSide,depthWrite:false,blending:T.AdditiveBlending}),group)
glow.scale.setScalar(1.45)
}
return obj
}
async function show(i){
const id=++token,o=catalog[i]
waiting=true
let pic=null
if(o.style==='photo'){await fetchMap('plate_'+o.file);pic=new Image();await new Promise((resolve,reject)=>{pic.onload=resolve;pic.onerror=()=>reject(Error(o.file));pic.src=assets['plate_'+o.file]})}
else {
let maps=i===12?['bh']:i<12?[worlds[i][3]]:[o.file]
if(neighbors[i])maps.push(neighbors[i][0]);if(i===7||i===20)maps.push('2k_saturn_ring_alpha.png')
if(i===3)maps.push('8k_earth_cloudssmall','8k_earth_nightmapsmall')
await Promise.all(maps.map(fetchMap))
}
if(id!==token)return
clearVisitors();group.children.forEach(m=>{m.material.dispose();if(m.geometry!==globe)m.geometry.dispose()});group.clear()
for(let key of Object.keys(cache))if(!key.includes('stars_milky')){cache[key].dispose();delete cache[key]}
field.rotation.set(0,0,0);field.material.opacity=.82;portrait=pic;current=i;angle=0;last=performance.now();stamp=last
body=i<10?planet(i):i<13?deep(i):pic?plate(pic,i):globeView(i,o)
if(i===12){body.visible=true;body.material.dispose();body.material=luminousDisk()}
await visitors(i,id);if(id!==token)return; for(let key of Object.keys(assets))if(!key.includes('stars_milky'))delete assets[key]
let deadline=performance.now()+20000
while(Object.values(cache).some(t=>!t.image)){await new Promise(r=>setTimeout(r,45));if(id!==token)return;if(performance.now()>deadline)throw Error('Texture timeout '+o.name)}
if(id!==token)return
size();waiting=false;paint();el('loading').style.display='none'
send('ready '+o.name+' '+canvas.width+'x'+canvas.height)
}


const axis=new V(0,1,0)
function paint(){
if(!body){renderer.render(scene,camera);return}body.quaternion.copy(base)
if(body.material.uniforms?.sim)body.material.uniforms.sim.value=elapsed;
if(portrait||current===10||current===11){
 field.rotation.y=.072*Math.sin(elapsed*.062)
 field.rotation.x=.028*Math.sin(elapsed*.049)
 field.material.opacity=portrait?.29:.72
 if(!portrait){
  body.rotateZ(.064*Math.sin(elapsed*.042))
  body.scale.setScalar(1.04+.062*Math.sin(elapsed*.055))
  body.position.x=.052*Math.sin(elapsed*.071)
 }
}else if(current!==12){
 body.rotateOnAxis(axis,angle);if(catalog[current].style==="star")group.children[1].material.uniforms.sim.value=elapsed;if(current===0)for(const m of group.children)m.material.uniforms.clock.value=angle/.022
 // A slow camera glide makes the limb and rings move even on nearly uniform planets.
 const glide=[0,.012,.024,0,.009,.011,.016,.025,.030,.026][current]|| (current===3?0:.014)
 if(glide){
 const t=angle*3
 const dx=glide*Math.sin(t),dy=glide*.82*Math.sin(t*1.41)
 camera.setViewOffset(innerWidth,innerHeight,innerWidth*(.5-origin.x-dx),innerHeight*(.5-origin.y-dy),innerWidth,innerHeight)
 camera.position.z=origin.z+glide*.78*Math.sin(t*.76)
 sky.position.copy(camera.position);field.position.copy(camera.position)
 }
}else if(current===12){body.rotateZ(.14);body.scale.setScalar(2.3)}
renderVisitors();renderer.render(scene,camera);frames++
}
function loop(t){
requestAnimationFrame(loop)
if(paused||!base||waiting||!moving(current)){last=t;return}
if(t-last<(portrait?65:48))return
elapsed+=Math.min((t-last)/1000,.15)*rate;angle+=Math.min((t-last)/1000,.15)*([.022,.029,-.031,.014,.03,.029,.027,.03,-.033,.032][current]||.026)*rate;last=t;paint()
if(t-stamp>5000){send('frames '+frames+' '+catalog[current].name+' angle '+angle.toFixed(4));stamp=t}
}
window.chrome?.webview?.addEventListener('message',e=>{
let x=e.data;if(x==='pause')paused=true;else if(x==='play')paused=false;else if(x.startsWith('speed'))rate=Number(x.slice(5));else show(Number(x))
})
onresize=()=>{if(!waiting){size();paint()}}
show(Number(location.hash.slice(1)||3));requestAnimationFrame(loop)
