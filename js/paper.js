// The paper world: scene, light, sky, and the walls that hinge up from the floor.
// Taken from prototype/index.html, which is the approved look. Match it.
import * as T from 'three';
import { halo } from './halo.js';
import { W, DROP, SLIDE, slideAt } from './lines.js';
import { ART } from './animals.js';
import { OBJECTS } from './objects.js';
import { CLOUD, SUN } from './daytime.js';
export const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const PI=Math.PI;
export const H=4.3,EYE=1.75; // wall height, eye height

/* ---- scene ---- */
export const view=document.getElementById('view'),scene=new T.Scene(),cam=new T.PerspectiveCamera(70,1,.05,160);
export const gl=new T.WebGLRenderer({antialias:true});gl.setPixelRatio(Math.min(devicePixelRatio,2));
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;view.prepend(gl.domElement);
scene.background=new T.Color();scene.fog=new T.Fog(0,13,34);
const air=new T.HemisphereLight();scene.add(air);
export const moon=new T.DirectionalLight();moon.castShadow=true;moon.shadow.mapSize.set(2048,2048);
Object.assign(moon.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:1,far:60});moon.shadow.bias=-.0008;moon.shadow.normalBias=.04;scene.add(moon,moon.target);
export const lamp=new T.PointLight('#ffcf7a',9,13,1.6);scene.add(lamp);
const flame=new T.MeshBasicMaterial(),nightly=[],daily=[];     // the lanterns' light, and what's only there by night or by day

/* ---- paper textures ---- */
function tex(w,h,draw,world){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(world){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1/world,1/world)}return t}
function grain(g,w,h,n=9000){for(let i=0;i<n;i++){g.fillStyle=Math.random()<.5?'#ffffff10':'#1a1a5010';g.fillRect(rnd(0,w),rnd(0,h),2,2)}}
const stone=base=>tex(512,512,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let q=0;q<5;q++)if(Math.random()<.5){g.fillStyle=pick(['#ffffff22','#ffffff18','#2a2d6a1c']);g.beginPath();g.roundRect(12+q*100+(r%2)*34,14+r*64,pick([52,66]),32,10);g.fill()}grain(g,w,h)},3.4);
export const mat=(o)=>new T.MeshLambertMaterial(o)
export const cream=mat({color:'#f1eaf5'}),cap=mat({color:'#c3c1e2'});
const walls=['#7b86bb','#6a75ae','#7280b8'].map(c=>mat({map:stone(c),side:T.DoubleSide}));
export const floorM=mat({map:tex(512,512,(g,w,h)=>{g.fillStyle='#b3b0d6';g.fillRect(0,0,w,h);grain(g,w,h);g.strokeStyle='#7f7bae';g.lineWidth=5;for(let i=0;i<=2;i++){g.beginPath();g.moveTo(i*256,0);g.lineTo(i*256,512);g.moveTo(0,i*256);g.lineTo(512,i*256);g.stroke()}},3.2),side:T.DoubleSide});
const ivyT=tex(160,512,(g,w)=>{for(let i=0;i<46;i++){const y=i*10.4+14;g.save();g.translate(w/2+Math.sin(i*.6)*18+rnd(-26,26),y);g.rotate(rnd(0,7));g.scale(1.5,1.5);g.fillStyle=pick(['#4e9a63','#3b8055','#6cb377']);g.strokeStyle='#d7efd0';g.lineWidth=1.4;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(9,-11,20,0);g.quadraticCurveTo(9,11,0,0);g.fill();g.stroke();g.restore()}});
export const ivyM=mat({map:ivyT,alphaTest:.5,side:T.DoubleSide});
const gleam=new T.SpriteMaterial({map:halo([255,233,166],[255,217,112],204),transparent:true,depthWrite:false,blending:T.AdditiveBlending});

/** A drawing, w by h, as a texture n across. */
const drawing=async(svg,w,h,n)=>{const im=new Image(),m=Math.round(n*h/w);im.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${m}" viewBox="0 0 ${w} ${h}">${svg}</svg>`);await im.decode();return tex(n,m,g=>g.drawImage(im,0,0,n,m))};
export const beast={};
await Promise.all(Object.entries({...ART,...OBJECTS}).map(async([k,s])=>{const t=await drawing(`<g stroke="#fffaf4" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">${s}</g>`,180,180,512);beast[k]=mat({map:t,emissiveMap:t,alphaTest:.5,side:T.DoubleSide,emissive:'#8a86a8'})}));

/* ---- sky, hung on strings; it travels with the reader ---- */
export const sky=new T.Group();scene.add(sky);
const guests=[],spots=[];
/** Hangs guest i beside the moon, where a star was: 0 the dragon, once it has hatched, and 1 the witch, once she's been. Always the same spots, whichever path is right. */
export function hangGuest(i,o){let n=0;const spot=spots[i];o.traverse(m=>{if(m.material){m.material.fog=false;m.renderOrder=-.9+n++*.01}});guests[i]=spot.hang(o,i?-.2:.2,36.5,58).parent;showGuest(i,false)}
export function showGuest(i,on){if(guests[i])spots[i].star.visible=!(guests[i].visible=on)}
const hung=[],TOP=56;                                            // each turns about a spot on its string, just above what can be seen
/** They swing toward down, as the device is held: down is what tilt.js calls the lean. */
export function swingSky(dt,down){for(const h of hung){for(let t=dt;t>0;t-=.016){const s=Math.min(t,.016);h.speed+=((down-h.at)*h.pace*h.pace-h.speed*h.pace*.28)*s;h.at+=h.speed*s}h.o.rotation.z=h.at}}
{const basic=o=>new T.MeshBasicMaterial({fog:false,...o});
// By day, something else hangs just in front of where m was, on the same string
const sunny=async({w,h,svg},m,wide)=>{const p=new T.Mesh(new T.PlaneGeometry(wide,wide*h/w),basic({map:await drawing(svg,w,h,512),transparent:true,depthWrite:false}));p.renderOrder=-2;p.position.copy(m.position).multiplyScalar(.995);m.parent.add(p);nightly.push(m);daily.push(p);daylight(sunlit)};
const hang=(m,az,y,d)=>{m.position.set(Math.sin(az)*d,y,-Math.cos(az)*d);m.lookAt(0,0,0);const s=new T.Mesh(new T.BoxGeometry(.05,60,.05),basic({color:'#aaa7d6'}));s.position.copy(m.position);s.position.y+=30;
  const o=new T.Group();o.position.set(m.position.x,TOP,m.position.z);o.rotation.y=-az;sky.add(o);o.updateWorldMatrix(true,false);o.attach(s);o.attach(m);hung.push({o,at:0,speed:0,pace:y===35?3.4:4.6+(hung.length%5)*.35});return m};
const st=new T.Shape();for(let i=0;i<10;i++){const r=i%2?.46:1,a=i*PI/5;st[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}
const sg=new T.ExtrudeGeometry(st,{depth:.15,bevelEnabled:false});
for(let i=1;i<30;i++){const m=hang(new T.Mesh(sg,[basic({color:'#ffe08a'}),basic({color:'#fffaf0'})]),i*PI/15+rnd(-.08,.08),rnd(23,40),62);m.scale.setScalar(rnd(.8,1.6));m.userData.spin=rnd(.2,.6);if(i%2)nightly.push(...m.parent.children);else sunny(CLOUD,m,rnd(9,14));if(i===1||i===29)spots[i===1?0:1]={hang,star:m.parent}}
// One moon, always over the top of the map: straight ahead as they come in at the gate, as it is from the hill. Passages only run four
// ways, and they walk that way the most. Off to the side of it, the walls would hide it. No star hangs there,
// and any bigger, the far layers would cut its bottom off
{const az=0,mt=tex(256,256,g=>{g.fillStyle='#fffaf0';g.beginPath();g.arc(128,128,126,0,7);g.fill();g.fillStyle='#fff1c4';g.beginPath();g.arc(128,128,118,0,7);g.fill();g.fillStyle='#f0dca0';for(const[x,y,r]of[[86,92,22],[170,160,32],[156,70,14],[90,178,12]]){g.beginPath();g.arc(x,y,r,0,7);g.fill()}});sunny(SUN,hang(new T.Mesh(new T.CircleGeometry(6.5,48),basic({map:mt,transparent:true,side:T.DoubleSide})),az,35,60),16)}
for(const[night,day,r,y,s]of[['#3c4189','#8fb1dc',54,25,3],['#4d53a0','#a5c0e6',46,18.5,8]])for(const[c,rim,pane,when]of[[night,'#a9a6d4','#ffdc80',nightly],[day,'#eef5fd','#6f8fc4',daily]]){const n=40,m=tex(4096,256,(g,w,h)=>{let x=0;const q=[];for(let i=0;i<n;i++)q.push(h*(.12+((i*s*7919)%13)/13*.55));g.beginPath();g.moveTo(0,h);q.forEach((v,i)=>{g.lineTo(i*w/n,v);g.lineTo((i+1)*w/n,v)});g.lineTo(w,h);g.fillStyle=c;g.fill();g.strokeStyle=rim;g.lineWidth=5;g.stroke();g.fillStyle=pane;q.forEach((v,i)=>{if((i*s)%5<2){g.beginPath();g.roundRect((i+.4)*w/n,v+22,20,32,10);g.fill()}})});
const cy=new T.Mesh(new T.CylinderGeometry(r,r,y,64,1,true),basic({map:m,transparent:true,side:T.BackSide}));cy.position.y=y/2;cy.renderOrder=-1;sky.add(cy);when.push(cy)}}

/* ---- night and day: everything that differs, side by side ---- */
const HOURS={night:{sky:'#1c1f50',haze:'#23265c',above:'#cfd0ff',below:'#6d659c',air:2.1,beam:'#fff0cf',strength:2,lamp:9,flame:'#ffd876',gleam:.6},
  day:{sky:'#8ccdf4',haze:'#b5dcf3',above:'#ffffff',below:'#a79fc0',air:2.7,beam:'#fff2d0',strength:2.9,lamp:0,flame:'#f6ead0',gleam:0}};
const HUES={sky:scene.background,haze:scene.fog.color,above:air.color,below:air.groundColor,beam:moon.color,flame:flame.color},other=new T.Color();
export let sunlit=0;
/** How far it is from night (0) to day (1). */
export function daylight(k){const{night,day}=HOURS,mix=what=>night[what]+(day[what]-night[what])*k;sunlit=k;
  for(const what in HUES)HUES[what].set(night[what]).lerp(other.set(day[what]),k);
  air.intensity=mix('air');moon.intensity=mix('strength');lamp.intensity=mix('lamp');gleam.opacity=mix('gleam');
  for(const o of nightly)o.visible=k<.5;for(const o of daily)o.visible=k>=.5}
daylight(0);

/* ---- pop-up pieces: everything hinges at the floor ---- */
export const dirOf=a=>new T.Vector3(Math.sin(a),0,-Math.cos(a)),V=(x,y,z)=>new T.Vector3(x,y,z);
export let pieces=[];                                            // {o, sign, delay, t0}
const back=x=>{const c=1.5;return 1+(c+1)*(x-1)**3+c*(x-1)**2};
export function hinge(set,delay,sign=1){const p=new T.Group();p.rotation.x=sign*PI/2;const it={o:p,sign,delay,set};pieces.push(it);return p}
export let clock=0;
export const tick=dt=>clock+=dt;
export function pop(set,down){for(const p of pieces)if(p.set===set){p.t0=clock+(down?p.delay*.35:p.delay);p.down=down;p.tip=null}}
/** The walls begin to fold and stop there, or stand up straight again. pop(set, true) folds them the rest of the way. */
export function lean(set,on){for(const p of pieces)if(p.set===set){p.tip={t0:clock+p.delay*.2,from:p.at??0,to:on?.24:0};p.t0=null}}
export function movePieces(){for(const p of pieces){if(p.tip){const k=Math.min(1,Math.max(0,(clock-p.tip.t0)/.5));p.at=p.tip.from+(p.tip.to-p.tip.from)*back(k);p.o.rotation.x=p.sign*PI/2*p.at;if(k>=1)p.tip=null;continue}if(p.t0==null)continue;const k=Math.min(1,Math.max(0,(clock-p.t0)/(p.down?.32:.6)));const e=p.down?k*k:back(k);const at=p.at??0;p.o.rotation.x=p.sign*PI/2*(p.down?at+(1-at)*e:1-e);p.o.visible=p.down?k<1:k>0;if(k>=1&&!p.down)p.t0=null}}
export function newSet(){const g=new T.Group();scene.add(g);return g}
export function drop(set){if(!set)return;scene.remove(set);set.traverse(o=>o.geometry?.dispose());pieces=pieces.filter(p=>p.set!==set)}
export const mesh=(g,m,par,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;par.add(o);return o};
export function archPath(p,x,w,h,cw){const r=w/2;p.moveTo(x-r,0);p.lineTo(x-r,h-r);p.absarc(x,h-r,r,PI,0,true);p.lineTo(x+r,0);return p}
export const AW=2.5,AH=3.15;
// Which stone a wall has goes by where it stands, not chance: a passage seen from the room is built again in full once
// they're in it, and has to look the same
export function stoneAt(a,b){const h=Math.atan2(b.z-a.z,b.x-a.x),n=Math.sin(Math.round(a.x*7.3)*12.9898+Math.round(a.z*7.3)*78.233+Math.round(Math.cos(h)*9.1)*37.719+Math.round(Math.sin(h)*9.1)*51.137)*43758.5453;return walls[Math.floor((n-Math.floor(n))*walls.length)]}
// A wall from a to b. out: a point outside it, the way it folds. arch: cut a doorway in the middle
export function wall(set,a,b,y,h,out,delay,arch,m=stoneAt(a,b)){
  const L=Math.hypot(b.x-a.x,b.z-a.z),g=new T.Group();g.position.set(a.x,y,a.z);g.rotation.y=Math.atan2(-(b.z-a.z),b.x-a.x);
  const n=V(Math.sin(g.rotation.y),0,Math.cos(g.rotation.y)),sign=n.dot(V(out.x-a.x,0,out.z-a.z))>0?1:-1,p=hinge(set,delay,sign);
  const s=new T.Shape();s.moveTo(0,0);if(arch){s.lineTo(L/2-AW/2,0);s.lineTo(L/2-AW/2,AH-AW/2);s.absarc(L/2,AH-AW/2,AW/2,PI,0,true);s.lineTo(L/2+AW/2,0)}s.lineTo(L,0);s.lineTo(L,h);s.lineTo(0,h);s.closePath();
  mesh(new T.ExtrudeGeometry(s,{depth:.14,bevelEnabled:false,curveSegments:20}),[m,cream],p,0,0,-.07);
  mesh(new T.BoxGeometry(L+.12,.42,.36),cap,p,L/2,h+.05,0);mesh(new T.BoxGeometry(L+.14,.06,.4),cream,p,L/2,h+.28,0);mesh(new T.BoxGeometry(L+.14,.05,.4),cream,p,L/2,h-.18,0);
  for(const x of[0,L])mesh(new T.BoxGeometry(.09,h,.2),cream,p,x,h/2,0);
  if(arch){const q=new T.Shape(),r=AW/2+.2;q.moveTo(L/2-r,0);q.lineTo(L/2-r,AH-AW/2);q.absarc(L/2,AH-AW/2,r,PI,0,true);q.lineTo(L/2+r,0);q.lineTo(L/2+AW/2,0);q.lineTo(L/2+AW/2,AH-AW/2);q.absarc(L/2,AH-AW/2,AW/2,0,PI,false);q.lineTo(L/2-AW/2,0);q.closePath();mesh(new T.ExtrudeGeometry(q,{depth:.3,bevelEnabled:false,curveSegments:20}),cream,p,0,0,-.15)}
  g.add(p);set.add(g);return{p,L,inside:-sign}}
export function floor(set,pts,y){const s=new T.Shape(pts.map(p=>new T.Vector2(p.x,-p.z))),m=mesh(new T.ShapeGeometry(s),floorM,set,0,y,0);m.rotation.x=-PI/2;m.castShadow=false}
// The two sides of a passage, mitred at each turn
export function sides(pts){const out=[[],[]];pts.forEach((p,i)=>{const a=i?p.clone().sub(pts[i-1]).setY(0).normalize():null,b=i<pts.length-1?pts[i+1].clone().sub(p).setY(0).normalize():null,na=a&&V(-a.z,0,a.x),nb=b&&V(-b.z,0,b.x);let n=na||nb;if(na&&nb){n=na.clone().add(nb);n.multiplyScalar(2/n.lengthSq())}for(const s of[0,1])out[s].push(p.clone().addScaledVector(n,(s?1:-1)*W/2))});return out}
export function passage(set,pts,rise,from=0){
  const[l,r]=sides(pts);
  const leg=(n,i)=>{for(const p of pieces.slice(n))p.leg=i};   // which part of the passage each piece stands in
  for(let i=from;i<pts.length-1;i++){const was=pieces.length,mid=pts[i].clone().add(pts[i+1]).multiplyScalar(.5),lo=Math.min(pts[i].y,pts[i+1].y),h=H+Math.abs(pts[i+1].y-pts[i].y);
    for(const s of[l,r]){const c=s[i].clone().add(s[i+1]).multiplyScalar(.5);wall(set,s[i],s[i+1],lo,h,c.clone().multiplyScalar(2).sub(mid),.1+i*.12)}
    leg(was,i);if(i<pts.length-2){const n=pieces.length;endLamp(set,pts[i],pts[i+1],pts[i+2],.35+i*.12);leg(n,i+1)}
    if(i===0&&rise<0)slide(set,pts[0],pts[1],l[1],r[1]);
    else if(i===0&&rise){const n=9,d=pts[1].clone().sub(pts[0]).setY(0),L=d.length(),u=d.clone().normalize();for(let k=0;k<n;k++){const g=new T.Group();g.position.copy(pts[0]).addScaledVector(u,.8+(k+.5)*(L-2.2)/n);g.rotation.y=Math.atan2(-u.x,-u.z);set.add(g);const y=(k+1)*rise/n;mesh(new T.BoxGeometry(W,y,(L-2.2)/n+.02),k%2?cap:floorM,g,0,y/2,0);mesh(new T.BoxGeometry(W,.05,.08),cream,g,0,y+.01,(L-2.2)/n/2)}
      floor(set,[l[0],l[1],r[1],r[0]],pts[0].y);const e=pts[1].clone().addScaledVector(u,-1.4),z=V(-u.z,0,u.x).multiplyScalar(W/2);floor(set,[e.clone().sub(z),l[1],r[1],e.clone().add(z)],pts[1].y+.005)}
    else floor(set,[l[i],l[i+1],r[i+1],r[i]],pts[i+1].y)}}
// A paper slide, from the room's floor down. Its hoop and tall sides show it from across the room, and the sides
// swoop down with it, so it reads as "down" even where the floor hides the bottom
function slide(set,a,b,l,r){
  const u=b.clone().sub(a).setY(0),L=u.length(),g=new T.Group(),plum=mat({color:'#b184dc',emissive:'#8f62b8',emissiveIntensity:.35}),run=mat({color:'#fbe3ee',emissive:'#fbe3ee',emissiveIntensity:.2});u.normalize();
  g.position.copy(a);g.rotation.y=Math.atan2(-u.z,u.x);set.add(g);
  const N=36,end=L-SLIDE.stop,strip=(up,wide,z,m)=>{const s=new T.Shape();s.moveTo(0,-DROP-.02);for(let k=0;k<=N;k++){const t=end*k/N;s.lineTo(t,slideAt(t,L)+up)}s.lineTo(end,-DROP-.02);s.closePath();mesh(new T.ExtrudeGeometry(s,{depth:wide,bevelEnabled:false}),m,g,0,0,z-wide/2)};
  strip(0,W,0,cap);strip(.04,1.8,0,run);for(const z of[-.98,.98]){strip(.95,.14,z,plum);strip(1.03,.05,z,cream)}
  const hoop=(R,d,m)=>{const q=new T.Shape(),h=2.75;archPath(q,0,R*2,h);q.lineTo(R-.16,0);q.lineTo(R-.16,h-R);q.absarc(0,h-R,R-.16,0,PI,false);q.lineTo(-R+.16,0);q.closePath();const o=mesh(new T.ExtrudeGeometry(q,{depth:d,bevelEnabled:false,curveSegments:18}),m,g,.2,0,0);o.rotation.y=PI/2;o.position.x-=d/2};
  hoop(1.13,.2,plum);hoop(1.18,.08,cream);
  const e=a.clone().addScaledVector(u,end-.05),z=V(-u.z,0,u.x).multiplyScalar(W/2);e.y=b.y+.005;floor(set,[e.clone().sub(z),l,r,e.clone().add(z)],b.y+.005)}
function endLamp(set,a,b,c,delay){                       // on the far wall of a turn, facing back down the passage
  const u=b.clone().sub(a).setY(0).normalize(),w=c.clone().sub(b).setY(0).normalize(),n=u.clone().addScaledVector(w,-u.dot(w)).normalize(),g=new T.Group();
  g.position.copy(b).addScaledVector(u,W/2/u.dot(n)).addScaledVector(n,-.12);g.rotation.y=Math.atan2(-n.x,-n.z);set.add(g);
  const p=hinge(set,delay,-1);g.add(p);lantern(p,0,2.5,.3);const v=mesh(new T.PlaneGeometry(1.3,2.2),ivyM,p,-W/2+.35,H-.9,.16);v.castShadow=false}
export function lantern(p,x,y,z){const g=new T.Group();g.position.set(x,y,z);p.add(g);mesh(new T.CylinderGeometry(.2,.13,.42,4),flame,g).castShadow=false;mesh(new T.ConeGeometry(.3,.24,4),mat({color:'#5b3d7e'}),g,0,.32,0);const s=new T.Sprite(gleam);s.scale.setScalar(2.6);g.add(s);swing.push(g)}
export let swing=[];
export const noSwing=()=>swing=[];
