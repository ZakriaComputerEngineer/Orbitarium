const $=s=>document.querySelector(s),el=id=>$('#'+id),T=THREE,V=T.Vector3,dlg=$('dialog')
const icon=d=>'<svg viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
const icons={dest:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M17 7l-3 7-7 3 3-7Z',music:'M3 10v4M7 6v12M12 3v18M17 8v8M21 10v4',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17h.1',full:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',prev:'M15 6l-6 6 6 6',next:'M9 6l6 6-6 6',learn:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7h.1',reset:'M20 7a9 9 0 1 0 1 8M20 2v6h-6',wheel:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0ZM12 6v4',drag:'M3 12h18M12 3v18M6 9l-3 3 3 3M18 9l3 3-3 3M9 6l3-3 3 3M9 18l3 3 3-3'}
for(let id in icons){let b=el(id);b.innerHTML=icon(icons[id])+b.innerHTML;if(b.title)b.setAttribute('aria-label',b.title)}
el('dest').innerHTML+=icon('M5 9l7 7 7-7')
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
const canvas=$('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(50,1,.001,500)
const src=name=>'assets/'+name+(name.endsWith('png')?'':'.jpg'),loader=new T.TextureLoader(),cache={}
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
let field=new T.Points(geom,new T.PointsMaterial({size:1.35,sizeAttenuation:false,vertexColors:true,transparent:true,opacity:.82}));scene.add(field)
let group=new T.Group();scene.add(group)
function planet(i){
let m=mesh(globe,shader({day:tex(worlds[i][3]),night:tex('8k_earth_nightmapsmall'),cloud:tex('8k_earth_cloudssmall'),kind:i},`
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
function resize(){
let w=innerWidth,h=innerHeight,mobile=w<=850
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(w,h)
camera.setViewOffset(w,h,mobile?0:-w*.107,mobile?h*.12:h*.025,w,h)
}
function center(){camera.position.set(0,0,(current===7?5.9:current>=10?4.25:3.06)*Math.max(1,innerHeight/innerWidth*.87));camera.rotation.set(0,0,0);speed=0}
function go(i){
dlg.close();current=(i+worlds.length)%worlds.length
group.children.forEach(m=>{m.material.dispose();if(m.geometry!==globe)m.geometry.dispose()});group.clear();moon=null
body=current<10?planet(current):deep(current)
if(current===3){moon=planet(4);moon.scale.setScalar(.2727);moon.position.set(-3.99,1.12,-4.1)}
$('h1').textContent=worlds[current][0];el('type').textContent=worlds[current][1];center()
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)canvas.animate([{opacity:.18},{opacity:1}],500)
}
resize();go(3);onresize=resize
el('next').onclick=()=>go(current+1);el('prev').onclick=()=>go(current-1);el('reset').onclick=center;el('tag').onclick=()=>go(4)
function panel(title,html,side=false){
keys={};speed=0;dlg.className=side?'side':''
dlg.innerHTML='<div class="row between"><h2>'+title+'</h2><button class=round title="Close">'+icon('M6 6l12 12M18 6L6 18')+'</button></div>'+html
dlg.querySelector('button').onclick=()=>dlg.close();dlg.showModal();dlg.scrollTop=0}
dlg.onclick=e=>{if(e.target===dlg&&!dlg.matches(':hover'))dlg.close()}
el('dest').onclick=()=>{
panel('Destinations',worlds.map(([name,type,r,map],i)=>(i===0||i===10?'<div class=caption>'+(i?'Deep space':'Solar system')+'</div>':'')+'<button class="item '+(current===i?'on':'')+'"><span class=orb style="background-image:'+(map?'url('+src(map)+')':'radial-gradient(black 40%,orange 48%,black 65%)')+'"></span>'+name+'<small>'+type+'</small></button>').join(''))
dlg.querySelectorAll('.item').forEach((b,i)=>b.onclick=()=>go(i))}
const line=(a,b)=>'<div class="row between line"><span>'+a+'</span>'+b+'</div>'
function learn(){let [name,type,r,map,fact,label,value]=worlds[current]
panel(name,'<div class=caption>'+type+'</div><p>'+fact+'</p>'+(r?line('Mean radius',r.toLocaleString('en-US')+' km'):line('View',current===12?'Artistic simulation':'NASA telescope image'))+line(label,value)+'<p><a target=_blank rel=noopener href="https://science.nasa.gov/'+(['sun','mercury','venus','earth','moon','mars','jupiter','saturn','uranus','neptune','mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-42','mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-31','universe/black-holes'][current])+'/">Read more at NASA ↗</a></p><button id=approach>Move closer</button>',true)
el('approach').onclick=()=>{dlg.close();camera.lookAt(0,0,0);speed=3}}
el('learn').onclick=learn
el('help').onclick=()=>panel('Flight controls',[
['Look around','Drag the view'],['Fly forward / back','W / S or scroll'],['Strafe left / right','A / D'],['Rise / descend','E / Q'],['Boost','Hold Shift'],['Orbit a world','Shift + drag'],['Inspect','Click a world'],['Destinations','G'],['Recenter','R'],['Cycle rotation speed','T'],['Hide / show HUD','H'],['Close panel','Esc']].map(x=>line(...x)).join('')+'<p>Flight speed scales with altitude. Scroll toward a planet to approach its surface. Rotation is accelerated. Destinations are separate scenes, with the Moon placed closer for visibility. Deep space uses image views and a black hole illustration.</p><p>Maps by <a href="https://www.solarsystemscope.com/textures/" target=_blank>Solar System Scope</a> (CC BY 4.0), adapted for lighting. Orion and Andromeda imagery from NASA, ESA, JPL-Caltech and GALEX (PIA01322, PIA04921).</p>')
el('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
let audio,muted=false
el('music').onclick=async()=>{
if(!audio){audio=new AudioContext();let out=audio.createGain();out.gain.value=.042;out.connect(audio.destination)
;[73.42,110,146.83,220,277.18,329.63,440,493.88].forEach((hz,i)=>{
let tone=audio.createOscillator(),gain=audio.createGain(),lfo=audio.createOscillator(),depth=audio.createGain()
tone.frequency.value=hz;lfo.frequency.value=.021+i*.007;gain.gain.value=depth.gain.value=.38/(1+i*.22)
lfo.connect(depth).connect(gain.gain);tone.connect(gain).connect(out);lfo.start();tone.start()})
await audio.resume()}else{muted=!muted;await (muted?audio.suspend():audio.resume())}
el('music').classList.toggle('on',!muted);el('music').setAttribute('aria-pressed',!muted)}
let rotation=1,hidden=false
onkeydown=e=>{if(dlg.open||e.ctrlKey||e.metaKey)return;keys[e.code]=true;if(e.repeat)return
if(e.code==='KeyR')center()
if(e.code==='KeyT'){rotation=rotation===1?5:rotation===5?0:1;el('mode').textContent=['Rotation paused','Free flight',,,, 'Fast rotation'][rotation]}
if(e.code==='KeyG')el('dest').click()
if(e.code==='KeyH'){hidden=!hidden;document.querySelectorAll('header,footer,#info,#tag,#hover,#shade').forEach(x=>x.style.visibility=hidden?'hidden':'visible')}}
onkeyup=e=>delete keys[e.code];onblur=()=>{keys={};pointer=null}
canvas.onwheel=e=>{e.preventDefault();speed=T.MathUtils.clamp(speed-e.deltaY*.004,-5,5)}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointer={x:e.clientX,y:e.clientY,dist:0}}
function aim(e){mouse.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)}
canvas.onpointermove=e=>{
aim(e);if(!pointer)return
let dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;pointer.x=e.clientX;pointer.y=e.clientY;pointer.dist+=Math.hypot(dx,dy)
if(e.shiftKey&&current<10){let s=new T.Spherical().setFromVector3(camera.position);s.theta-=dx*.005;s.phi-=dy*.005;camera.position.setFromSpherical(s.makeSafe());camera.lookAt(0,0,0)}
else{camera.rotation.y-=dx*.003;camera.rotation.x=T.MathUtils.clamp(camera.rotation.x-dy*.003,-1.56,1.56)}}
canvas.onpointerup=e=>{aim(e);if(pointer&&pointer.dist<5){pick();if(hit===moon&&moon)go(4);else if(hit)learn()}pointer=null}
canvas.onpointercancel=()=>pointer=null;canvas.onpointerleave=()=>mouse.set(5,5)
function pick(){ray.setFromCamera(mouse,camera);hit=ray.intersectObjects(moon?[moon,body]:[body])[0]?.object}
let last=performance.now(),tick=0
function frame(now){
requestAnimationFrame(frame);let dt=Math.min(.06,(now-last)/1000);last=now
let pos=camera.position,deep=current>=10,min=deep?.36:1.012
let f=(pos.length()-min+.025)*dt*(keys.ShiftLeft?3:1)
let dir=(a,b)=>Number(!!keys['Key'+a])-Number(!!keys['Key'+b])
camera.translateX(dir('D','A')*f);camera.translateY(dir('E','Q')*f);camera.translateZ((-dir('W','S')-speed)*f);speed*=Math.exp(-3.7*dt)
if(deep){pos.z=Math.max(.36,pos.z);body.lookAt(pos);if(current===12)body.material.uniforms.t.value+=dt}
else{if(pos.length()<min)pos.setLength(min);body.rotation.y+=rotation*dt*(current===2||current===8?-.009:.009)}
if(pos.length()>55)pos.setLength(55)
if(moon&&pos.distanceTo(moon.position)<.3)go(4)
sky.position.copy(pos);field.position.copy(pos);renderer.render(scene,camera)
if(++tick%3===0){
pick();let hover=el('hover'),tag=el('tag')
hover.style.display=hit&&!pointer&&!dlg.open?'block':'none';canvas.style.cursor=pointer?'grabbing':hit?'pointer':'grab'
if(hit){hover.textContent=worlds[hit===moon?4:current][0]+'  ·  '+(hit===moon?'Fly to':'Explore');hover.style.left=Math.min(innerWidth-205,(mouse.x+1)*innerWidth/2+16)+'px';hover.style.top=Math.max(0,(1-mouse.y)*innerHeight/2-45)+'px'}
tag.style.display='none'
if(moon&&hit!==moon&&pos.length()>2.5){let p=moon.position.clone().project(camera);ray.setFromCamera(p,camera);if(!ray.intersectObject(body).length&&p.z<1&&p.z>0&&innerWidth>700&&pos.distanceTo(moon.position)>2){tag.style.display='flex';tag.style.left=((p.x+1)*innerWidth/2+innerHeight*.34/pos.distanceTo(moon.position))+'px';tag.style.top=((1-p.y)*innerHeight/2-12)+'px'}}
el('distance').innerHTML=icon('M3 17h18M6 13l6-6 6 6M12 7v10')+(deep?(4.25/pos.length()).toFixed(1)+'× magnification':Math.round((pos.length()-1)*worlds[current][2]).toLocaleString('en-US')+' km altitude')
}}
requestAnimationFrame(frame)

