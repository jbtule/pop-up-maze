// The paper world: scene, light, sky, and the walls that hinge up from the floor.
// Taken from prototype/index.html, which is the approved look. Match it.
import * as T from 'three';
import { W, DROP, SLIDE, slideAt } from './lines.js';
export const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const PI=Math.PI;
export const H=4.3,EYE=1.75; // wall height, eye height

/* ---- scene ---- */
export const view=document.getElementById('view'),scene=new T.Scene(),cam=new T.PerspectiveCamera(70,1,.05,160);
export const gl=new T.WebGLRenderer({antialias:true});gl.setPixelRatio(Math.min(devicePixelRatio,2));
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;view.prepend(gl.domElement);
scene.background=new T.Color('#1c1f50');scene.fog=new T.Fog('#23265c',13,34);
scene.add(new T.HemisphereLight('#cfd0ff','#6d659c',2.1));
export const moon=new T.DirectionalLight('#fff0cf',2);moon.castShadow=true;moon.shadow.mapSize.set(2048,2048);
Object.assign(moon.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:1,far:60});moon.shadow.bias=-.0008;moon.shadow.normalBias=.04;scene.add(moon,moon.target);
export const lamp=new T.PointLight('#ffcf7a',9,13,1.6);scene.add(lamp);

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
const glowT=tex(128,128,g=>{const r=g.createRadialGradient(64,64,2,64,64,64);r.addColorStop(0,'#ffe9a6cc');r.addColorStop(1,'#ffd97000');g.fillStyle=r;g.fillRect(0,0,128,128)});

/* cut-paper animals, all drawn to the same size */
const eye=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="none"/><circle cx="${x+1}" cy="${y+1}" r="${r*.5}" fill="#1c2036" stroke="none"/>`;
const ART={
frog:`<ellipse cx="42" cy="150" rx="26" ry="19" fill="#4f9f4c"/><ellipse cx="138" cy="150" rx="26" ry="19" fill="#4f9f4c"/><ellipse cx="90" cy="126" rx="46" ry="42" fill="#66bb58"/><circle cx="60" cy="58" r="20" fill="#66bb58"/><circle cx="120" cy="58" r="20" fill="#66bb58"/><ellipse cx="90" cy="86" rx="54" ry="34" fill="#66bb58"/><ellipse cx="90" cy="142" rx="27" ry="20" fill="#c9e8a8" stroke="none"/>${eye(60,58,12)}${eye(120,58,12)}<path d="M60 90Q90 112 120 90" fill="none" stroke="#2c5c2e"/>`,
cat:`<path d="M134 150Q176 140 160 96" fill="none" stroke="#fff6ee" stroke-width="22"/><path d="M134 150Q176 140 160 96" fill="none" stroke="#e58a3c" stroke-width="13"/><ellipse cx="90" cy="134" rx="42" ry="38" fill="#f09a48"/><path d="M44 78L42 20L72 42H108L138 20L136 78Q132 110 90 110Q48 110 44 78Z" fill="#f09a48"/><ellipse cx="90" cy="142" rx="22" ry="22" fill="#ffe3c0" stroke="none"/>${eye(70,68,11)}${eye(110,68,11)}<path d="M84 84H96L90 91Z" fill="#a8453a" stroke="none"/><path d="M90 91V96M76 97Q84 103 90 96Q96 103 104 97" fill="none" stroke="#7a3d1c" stroke-width="3.5"/>`,
dog:`<ellipse cx="90" cy="136" rx="42" ry="36" fill="#b98456"/><path d="M46 62Q46 24 90 24Q134 24 134 62V84Q132 112 90 112Q48 112 46 84Z" fill="#c9935f"/><path d="M50 34Q22 34 24 84Q28 104 44 92Q54 70 58 42Z" fill="#7d5230"/><path d="M130 34Q158 34 156 84Q152 104 136 92Q126 70 122 42Z" fill="#7d5230"/><ellipse cx="90" cy="88" rx="25" ry="19" fill="#f3dcbf" stroke="none"/>${eye(71,62,10)}${eye(109,62,10)}<ellipse cx="90" cy="79" rx="9" ry="6.5" fill="#33222a" stroke="none"/><path d="M90 86V93M78 94Q85 101 90 93Q95 101 102 94" fill="none" stroke="#5a3820" stroke-width="3.5"/>`,
pig:`<ellipse cx="90" cy="134" rx="48" ry="38" fill="#f0a0b4"/><path d="M50 50L44 20L76 34ZM130 50L136 20L104 34Z" fill="#dd7f98"/><ellipse cx="90" cy="70" rx="50" ry="44" fill="#f6b3c4"/>${eye(68,58,10)}${eye(112,58,10)}<ellipse cx="90" cy="82" rx="20" ry="14" fill="#e58aa2" stroke="none"/><ellipse cx="83" cy="82" rx="3.5" ry="5.5" fill="#8e4359" stroke="none"/><ellipse cx="97" cy="82" rx="3.5" ry="5.5" fill="#8e4359" stroke="none"/>`,
owl:`<path d="M38 24L62 46H118L142 24L146 116Q142 170 90 172Q38 170 34 116Z" fill="#a8744a"/><path d="M36 86Q16 128 46 160Q60 122 52 94ZM144 86Q164 128 134 160Q120 122 128 94Z" fill="#87582f"/><ellipse cx="90" cy="134" rx="28" ry="28" fill="#efd5a8" stroke="none"/>${eye(68,70,20)}${eye(112,70,20)}<path d="M80 86H100L90 103Z" fill="#ffb93e" stroke="none"/>`};
export const beast={};
await Promise.all(Object.entries(ART).map(async([k,s])=>{const im=new Image();im.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="720" height="720" viewBox="0 0 180 180"><g stroke="#fffaf4" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">${s}</g></svg>`);await im.decode();const t=tex(512,512,g=>g.drawImage(im,0,0,512,512));beast[k]=mat({map:t,emissiveMap:t,alphaTest:.5,side:T.DoubleSide,emissive:'#8a86a8'})}));

/* ---- sky, hung on strings; it travels with the reader ---- */
export const sky=new T.Group();scene.add(sky);
{const basic=o=>new T.MeshBasicMaterial({fog:false,...o});
const hang=(m,az,y,d)=>{m.position.set(Math.sin(az)*d,y,-Math.cos(az)*d);m.lookAt(0,0,0);const s=new T.Mesh(new T.BoxGeometry(.05,60,.05),basic({color:'#aaa7d6'}));s.position.copy(m.position);s.position.y+=30;sky.add(s,m);return m};
const st=new T.Shape();for(let i=0;i<10;i++){const r=i%2?.46:1,a=i*PI/5;st[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}
const sg=new T.ExtrudeGeometry(st,{depth:.15,bevelEnabled:false});
for(let i=0;i<30;i++){const m=hang(new T.Mesh(sg,[basic({color:'#ffe08a'}),basic({color:'#fffaf0'})]),i*PI/15+rnd(-.08,.08),rnd(23,40),62);m.scale.setScalar(rnd(.8,1.6));m.userData.spin=rnd(.2,.6);}
for(const az of[.35,2.4,4.5]){const mt=tex(256,256,g=>{g.fillStyle='#fffaf0';g.beginPath();g.arc(128,128,126,0,7);g.fill();g.fillStyle='#fff1c4';g.beginPath();g.arc(128,128,118,0,7);g.fill();g.fillStyle='#f0dca0';for(const[x,y,r]of[[86,92,22],[170,160,32],[156,70,14],[90,178,12]]){g.beginPath();g.arc(x,y,r,0,7);g.fill()}});hang(new T.Mesh(new T.CircleGeometry(5.5,48),basic({map:mt,transparent:true,side:T.DoubleSide})),az,35,60)}
for(const[c,r,y,s]of[['#3c4189',54,25,3],['#4d53a0',46,18.5,8]]){const n=40,m=tex(4096,256,(g,w,h)=>{let x=0;const q=[];for(let i=0;i<n;i++)q.push(h*(.12+((i*s*7919)%13)/13*.55));g.beginPath();g.moveTo(0,h);q.forEach((v,i)=>{g.lineTo(i*w/n,v);g.lineTo((i+1)*w/n,v)});g.lineTo(w,h);g.fillStyle=c;g.fill();g.strokeStyle='#a9a6d4';g.lineWidth=5;g.stroke();g.fillStyle='#ffdc80';q.forEach((v,i)=>{if((i*s)%5<2){g.beginPath();g.roundRect((i+.4)*w/n,v+22,20,32,10);g.fill()}})});
const cy=new T.Mesh(new T.CylinderGeometry(r,r,y,64,1,true),basic({map:m,transparent:true,side:T.BackSide}));cy.position.y=y/2;cy.renderOrder=-1;sky.add(cy)}}

/* ---- pop-up pieces: everything hinges at the floor ---- */
export const dirOf=a=>new T.Vector3(Math.sin(a),0,-Math.cos(a)),V=(x,y,z)=>new T.Vector3(x,y,z);
export let pieces=[];                                            // {o, sign, delay, t0}
const back=x=>{const c=1.5;return 1+(c+1)*(x-1)**3+c*(x-1)**2};
export function hinge(set,delay,sign=1){const p=new T.Group();p.rotation.x=sign*PI/2;const it={o:p,sign,delay,set};pieces.push(it);return p}
export let clock=0;
export const tick=dt=>clock+=dt;
export function pop(set,down){for(const p of pieces)if(p.set===set){p.t0=clock+(down?p.delay*.35:p.delay);p.down=down}}
export function movePieces(){for(const p of pieces){if(p.t0==null)continue;const k=Math.min(1,Math.max(0,(clock-p.t0)/(p.down?.32:.6)));const e=p.down?k*k:back(k);p.o.rotation.x=p.sign*PI/2*(p.down?e:1-e);p.o.visible=p.down?k<1:k>0;if(k>=1&&!p.down)p.t0=null}}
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
export function lantern(p,x,y,z){const g=new T.Group();g.position.set(x,y,z);p.add(g);const glow=new T.MeshBasicMaterial({color:'#ffd876'});mesh(new T.CylinderGeometry(.2,.13,.42,4),glow,g).castShadow=false;mesh(new T.ConeGeometry(.3,.24,4),mat({color:'#5b3d7e'}),g,0,.32,0);const s=new T.Sprite(new T.SpriteMaterial({map:glowT,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.6}));s.scale.setScalar(2.6);g.add(s);swing.push(g)}
export let swing=[];
export const noSwing=()=>swing=[];
