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
function planet(i){
let m=mesh(globe,shader({day:tex(worlds[i][3]),night:i===3?tex('8k_earth_nightmapsmall'):null,cloud:i===3?tex('8k_earth_cloudssmall'):null,kind:i},`
uniform sampler2D day,night,cloud;uniform int kind;
void main(){
vec3 N=normalize(n),V=normalize(cameraPosition-p),L=normalize(vec3(-.83,.68,.26));
float d=dot(N,L),a=max(dot(N,V),0.),rim=pow(1.-a,3.);
vec3 c=texture2D(day,u).rgb;
if(kind==0){gl_FragColor=vec4(c*vec3(1.55,1.16,.8)+vec3(.17,.04,0.),1.);return;}
float sun=smoothstep(-.16,.18,d);
vec3 base=c*(.065+sun*(.44+.72*sqrt(max(d,0.))));
if(kind==3){
float cloudiness=texture2D(cloud,u).r;
vec3 water=vec3(.022,.16,.335);
float ocean=smoothstep(.02,.14,c.b-c.r);
c=mix(c*vec3(1.12,1.1,1.04),water,ocean*.53);
c=mix(c,vec3(1.),min(1.,cloudiness*1.28));
base=c*(.033+sun*(.48+.76*sqrt(max(d,0.))));
base+=texture2D(night,u).rgb*vec3(1.55,1.25,.87)*(1.-sun);
base+=vec3(.7,.87,1.)*pow(max(dot(reflect(-L,N),V),0.),34.)*.42*ocean;
base+=vec3(.06,.35,.93)*pow(1.-a,2.)*(.2+sun*.97)+vec3(.48,.83,1.)*pow(1.-a,8.)*sun;
}else if(kind!=4 && kind!=1)base+=vec3(.45,.56,.68)*rim*(.16+sun*.62);
gl_FragColor=vec4(base,1.);}`),group)
m.rotation.y=i===3?-1.93:-1.55;m.rotation.z=i===8?1.7:-.16
if(i===3||i===0){
let size=i===3?1.085:1.49
let halo=mesh(globe,shader({size,earth:i===3},`uniform float size;uniform bool earth;void main(){
vec3 v=normalize(cameraPosition-p);float r=length(cross(p,v));float f=max(0.,(r-1.)/(size-1.));
float l=dot(normalize(p+v*dot(-p,v)),normalize(vec3(-.83,.68,.26)));
gl_FragColor=vec4(earth?vec3(.12,.5,1.):vec3(1.,.38,.06),exp(-5.*f)*(earth?.12+.83*smoothstep(-.6,.6,l):.9));}`,{transparent:true,side:T.BackSide,blending:T.AdditiveBlending,depthWrite:false}),group);halo.scale.setScalar(size)}
if(i===7){let ring=mesh(new T.RingGeometry(1.13,2.32,256),shader({map:tex('2k_saturn_ring_alpha.png')},`uniform sampler2D map;void main(){vec4 s=texture2D(map,vec2((length(p)-1.13)/1.19,.5));gl_FragColor=vec4(s.rgb*vec3(1.,.93,.83),s.a);}`,{transparent:true,side:T.DoubleSide}),group);ring.rotation.order='ZXY';ring.rotation.set(1.25,0,-.28)}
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
const moving=i=>i>0&&(i<10||['moon','exo'].includes(catalog[i].style))
let paused=false,angle=0,origin,base,stamp=0,frames=0,last=0,rate=1,token=0,portrait=null,waiting=true
function size(){
let i=current,entry=catalog[i]
renderer.setPixelRatio(Math.min(devicePixelRatio,3840/innerWidth))
renderer.setSize(innerWidth,innerHeight)
if(entry.style==='photo'){drawLabel(i);return}
let [x,y,z,lon,tilt]=[
[.73,.68,1.67,-1,.14],[.65,.32,1.78,-2.7,.4],[.59,.69,1.8,-.4,-.42],[.625,.295,1.594,-4.415,-.16],[.635,.238,1.67,-1.63,.18],[.665,.53,1.68,-.43,.37],[.626,.3,1.63,1.4,-.32],[.657,.36,2.38,-1.32,.27],[.64,.26,1.73,-2,1.25],[.69,.65,1.66,-1.8,-.34],[.61,.43,2.15,0,0],[.59,.46,2.52,0,0],[.59,.41,4,0,0]][i]||[.643+.034*Math.sin(i*7),.435+.17*Math.cos(i*3),1.68+.09*Math.sin(i*4),-1.6+i*.82,.37*Math.sin(i*8)]
let w=innerWidth,h=innerHeight
camera.setViewOffset(w,h,w*(.5-x),h*(.5-y),w,h)
camera.position.set(0,0,z)
body.rotation.set(i===3?.16:0,lon,tilt)
if(i===7)group.children[1].rotation.set(1.32,0,.27)
if(i===11)body.rotation.z=.58

sky.position.copy(camera.position);field.position.copy(camera.position)
sky.rotation.y=i*.7


origin={x,y,z};base=body.quaternion.clone()
drawLabel(i)
}
function drawLabel(i){
const o=catalog[i]
let w=3840,h=2160;cap.width=w;cap.height=h
if(portrait){
let iw=portrait.naturalWidth,ih=portrait.naturalHeight
let scale=Math.min(w*.97/iw,h*1.19/ih),dw=iw*scale,dh=ih*scale
let x=w*.604-dw/2,y=(h-dh)/2
if(dw<w*.66){dw*=1.16;dh*=1.16;x=w*.62-dw/2;y=(h-dh)/2}
ctx.save()
ctx.drawImage(portrait,x,y,dw,dh)
ctx.globalCompositeOperation='destination-in'
for(let g of [ctx.createLinearGradient(x,0,x+dw,0),ctx.createLinearGradient(0,y,0,y+dh)]){
g.addColorStop(0,'transparent');g.addColorStop(.17,'black');g.addColorStop(.86,'black');g.addColorStop(1,'transparent')
ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
}
ctx.restore()
}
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
let obj=mesh(globe,shader({day:tex(o.file),tint:new T.Vector3(...tint),power:tone,star,air:o.style==='exo'||o.name==='Titan',hot:o.name==='55 Cancri e'},`
uniform sampler2D day;uniform vec3 tint;uniform float power;uniform bool star,air,hot;
void main(){
vec3 N=normalize(n),V=normalize(cameraPosition-p),L=normalize(vec3(-.83,.68,.26));
float d=dot(N,L),a=max(dot(N,V),0.),rim=pow(1.-a,3.);
vec3 c=texture2D(day,u).rgb;
if(star){c=clamp((c-.65)*1.38+.57,0.,1.);gl_FragColor=vec4(c*tint*(.65+.47*sqrt(a)),1.);return;}
float sun=smoothstep(-.16,.18,d);
c=clamp((c*power-.56)*1.19+.54,.04,1.);
vec3 base=c*tint*(.056+sun*(.39+.69*sqrt(max(d,0.))));
if(air)base+=tint*vec3(.38,.49,.62)*rim*(.1+sun*.86);
if(hot)base+=vec3(1.,.25,.02)*pow(smoothstep(.28,.59,c.r),3.)*(1.-sun*.55);
gl_FragColor=vec4(base,1.);
}`),group)
if(star){
let glow=mesh(globe,shader({color:new V(...tint)},`uniform vec3 color;void main(){float r=length(cross(p,normalize(cameraPosition-p)));gl_FragColor=vec4(color,exp(-max(0.,r-1.)*15.)*.71);}`,{transparent:true,side:T.BackSide,depthWrite:false,blending:T.AdditiveBlending}),group)
glow.scale.setScalar(1.45)
}
return obj
}
async function show(i){
const id=++token,o=catalog[i]
waiting=true
let pic=null
if(o.style==='photo'){pic=new Image();await new Promise((resolve,reject)=>{pic.onload=resolve;pic.onerror=()=>reject(Error(o.file));pic.src='universe/'+o.file})}
else {
let maps=i===12?['bh']:i<12?[worlds[i][3]]:[o.file]
if(i===7)maps.push('2k_saturn_ring_alpha.png')
if(i===3)maps.push('8k_earth_cloudssmall','8k_earth_nightmapsmall')
await Promise.all(maps.map(fetchMap))
}
if(id!==token)return
group.children.forEach(m=>{m.material.dispose();if(m.geometry!==globe)m.geometry.dispose()});group.clear()
for(let key of Object.keys(cache))if(!key.includes('stars_milky')){cache[key].dispose();delete cache[key]}
portrait=pic;current=i;angle=0;last=performance.now();stamp=last
body=i<10?planet(i):i<13?deep(i):pic?null:globeView(i,o)
if(i===12){body.visible=true;body.material.dispose();body.material=new T.MeshBasicMaterial({map:tex('bh'),transparent:true,blending:T.AdditiveBlending})}
for(let key of Object.keys(assets))if(!key.includes('stars_milky'))delete assets[key]
let deadline=performance.now()+20000
while(Object.values(cache).some(t=>!t.image)){await new Promise(r=>setTimeout(r,45));if(id!==token)return;if(performance.now()>deadline)throw Error('Texture timeout '+o.name)}
if(id!==token)return
size();waiting=false;paint();el('loading').style.display='none'
send('ready '+o.name+' '+canvas.width+'x'+canvas.height)
}


const axis=new V(0,1,0)
function paint(){
if(!body){renderer.render(scene,camera);return}body.quaternion.copy(base)
if(moving(current)){
 body.rotateOnAxis(axis,angle)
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
renderer.render(scene,camera);frames++
}
function loop(t){
requestAnimationFrame(loop)
if(paused||!base||waiting||!moving(current)){last=t;return}
if(t-last<48)return
angle+=Math.min((t-last)/1000,.15)*([0,.029,-.031,.014,.03,.029,.027,.03,-.033,.032][current]||.026)*rate;last=t;paint()
if(t-stamp>5000){send('frames '+frames+' '+catalog[current].name+' angle '+angle.toFixed(4));stamp=t}
}
window.chrome?.webview?.addEventListener('message',e=>{
let x=e.data;if(x==='pause')paused=true;else if(x==='play')paused=false;else if(x.startsWith('speed'))rate=Number(x.slice(5));else show(Number(x))
})
onresize=()=>{if(!waiting){size();paint()}}
show(Number(location.hash.slice(1)||3));requestAnimationFrame(loop)
