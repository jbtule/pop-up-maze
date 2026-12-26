// Builds a choice room and its passages from the planned maze.
import * as T from 'three';
import { FANS, ENTRY, W, RISE, DROP, ahead, placeRoom, exitLine } from './lines.js';
import { AW, AH, H, V, dirOf, mat, cream, cap, ivyM, beast, mesh, archPath, wall, floor, sides, passage, stoneAt, pieces, clock, lantern, hinge, newSet, noSwing } from './paper.js';

const PI = Math.PI;
export const DOOR={red:'#d6453f',blue:'#3f7fd0',green:'#3f9a5b',yellow:'#eab63a'};

// Every branch is built by the same steps whether it's right or wrong. Keep it that way.
export function room(maze,k,y,items){
  const{C:c0,heading}=placeRoom(maze,k),C=V(c0.x,y,c0.z),set=newSet(),n=items.length,{step,R}=FANS[n],f=dirOf(heading);
  const rm={k,set,C,heading,branches:[]},edge=[];noSwing();
  for(let i=0;i<=n;i++){const p=ahead(c0,heading+(i-n/2)*step,R);edge.push(V(p.x,y,p.z))}
  const side=V(-f.z,0,f.x),back=C.clone().addScaledVector(f,-ENTRY),el=back.clone().addScaledVector(side,-W/2),er=back.clone().addScaledVector(side,W/2);
  floor(set,[el,...edge,er],C.y);
  const crease=mesh(new T.BoxGeometry(.05,.015,R+ENTRY-1),mat({color:'#8480b2'}),set,C.x,C.y+.008,C.z);crease.position.addScaledVector(f,(R-1-ENTRY)/2);crease.rotation.y=-heading;
  const far=p=>p.clone().multiplyScalar(2).sub(C),piece=(a,b,t)=>wall(set,a,b,C.y,H,far(a.clone().add(b).multiplyScalar(.5)),t);
  piece(el,edge[0],0);piece(edge[n],er,0);
  items.forEach((name,i)=>{
    const line=exitLine(maze,k,i),h=line.angle,d=dirOf(h),x=V(-d.z,0,d.x),rise=name==='up'?RISE:name==='down'?-DROP:0,P=line.points.map((p,j)=>V(p.x,y+(j?rise:0),p.z)),mid=P[0];
    // no wall across the passage: it's an open fork, so you see right down it
    piece(edge[i],mid.clone().addScaledVector(x,-W/2),.1+i*.1);piece(mid.clone().addScaledVector(x,W/2),edge[i+1],.1+i*.1);
    // each passage bends out of sight and ends in the same plain wall at the edge of its port, whatever is beyond
    const stub=newSet(),end=P[2].clone().addScaledVector(P[2].clone().sub(P[1]).setY(0).normalize(),2);passage(stub,[P[0],P[1],end],rise);
    const s=sides([P[0],P[1],end]);wall(stub,s[0][2],s[1][2],end.y,H,end.clone().multiplyScalar(2).sub(P[1]),.3);
    const b={i,name,h,d,rise,stub,seen:[P[0],P[1],end]};
    if(!rise){const g=new T.Group();g.position.copy(mid).addScaledVector(d,.75);g.rotation.y=-h;set.add(g);const p=hinge(set,.4+i*.11,-1);g.add(p);
      if(name.includes('door')){const col=DOOR[name.split(' ')[0]],paint=mat({color:col,emissive:col,emissiveIntensity:.35,side:T.DoubleSide}),q=new T.Shape(),r=AW/2+.19;q.moveTo(-r,0);q.lineTo(-r,AH-AW/2);q.absarc(0,AH-AW/2,r,PI,0,true);q.lineTo(r,0);q.lineTo(AW/2,0);q.lineTo(AW/2,AH-AW/2);q.absarc(0,AH-AW/2,AW/2,0,PI,false);q.lineTo(-AW/2,0);q.closePath();mesh(new T.ExtrudeGeometry(q,{depth:.3,bevelEnabled:false,curveSegments:20}),cream,p,0,0,-.15);
        const hg=new T.Group();hg.position.set(-AW/2,0,0);hg.rotation.y=.6;p.add(hg);const l=archPath(new T.Shape(),AW/2,AW-.06,AH-.04);l.closePath();mesh(new T.ExtrudeGeometry(l,{depth:.12,bevelEnabled:false,curveSegments:16}),[paint,cream],hg,0,0,-.06);
        for(const k of[.65,1.25,1.85])mesh(new T.BoxGeometry(.045,2.3,.15),mat({color:'#101030',transparent:true,opacity:.3}),hg,k,1.2,0);for(const y of[.6,2.05])mesh(new T.BoxGeometry(.9,.13,.18),cream,hg,.5,y,0);mesh(new T.SphereGeometry(.12,14,10),mat({color:'#ffd45e',emissive:'#7a5a10'}),hg,AW-.35,1.35,.14);b.door=hg;b.open=1.5}
      else if(name==='cave')cave(p);
      else{
        const big=name.startsWith('big ')?1.32:name.startsWith('little ')?.6:1,boxed=name.endsWith(' in the box'),who=Object.keys(beast).find(k=>name.split(' ').includes(k));
        mesh(new T.CylinderGeometry(.78,.88,.26,28),cap,g,0,.13,0);mesh(new T.CylinderGeometry(.8,.8,.04,28),cream,g,0,.27,0);p.position.y=.27;
        mesh(new T.PlaneGeometry(2*big,2*big),beast[who],p,0,.95*big+(boxed?.42:0),0);if(boxed)box(p);
        b.beast=g;b.sink=2.1*big+(boxed?.6:0)+.3}}
    const hit=new T.Mesh(new T.BoxGeometry(W+.6,H,3.4),new T.MeshBasicMaterial());hit.visible=false;hit.position.copy(mid);hit.position.y+=H/2;hit.rotation.y=-h;hit.userData.i=i;set.add(hit);b.hit=hit;
    rm.branches.push(b)});
  // the same lantern and ivy at every fold, so the light gives nothing away
  edge.forEach((e,i)=>{const g=new T.Group();g.position.copy(e).lerp(C,.035);g.position.y=C.y;const t=g.position.clone().sub(C);g.rotation.y=Math.atan2(-t.x,-t.z);set.add(g);const p=hinge(set,.3+i*.08,-1);g.add(p);const v=mesh(new T.PlaneGeometry(1.25,2.3),ivyM,p,0,H-.9,.08);v.castShadow=false;lantern(p,0,2.15,.3)});
  return rm}

/* What was seen of a passage from the room isn't all there once they're in it: its plain end wall goes, and so does any
   wall across the real way on. These are those pieces, standing, to fold away. hall: the real passage's corners. */
export function leftover(b,hall){
  const set=newSet(),old=sides(b.seen),now=sides(hall),[,at,end]=b.seen,u=end.clone().sub(at).setY(0).normalize(),mid=at.clone().add(end).multiplyScalar(.5);
  wall(set,old[0][2],old[1][2],end.y,H,end.clone().multiplyScalar(2).sub(at),0);
  for(const s of[0,1]){const a=old[s][1],from=now[s][2],to=old[s][2];if(to.clone().sub(from).dot(u)<.05)continue;
    const{p}=wall(set,from,to,end.y,H,from.clone().add(to).sub(mid),0,false,stoneAt(a,to)),uv=p.children[0].geometry.attributes.uv,d=Math.hypot(from.x-a.x,from.z-a.z);
    for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)+d)}   // the same stones it had as part of the longer wall
  for(const p of pieces)if(p.set===set)p.o.rotation.x=0;
  set.visible=false;return set}
/** Fold those away and pop up the real way on. */
export function change(old,hall){
  old.visible=true;
  for(const p of pieces){if(p.set===old){p.t0=clock+.05;p.down=true}else if(p.set===hall&&p.leg>1)p.t0=clock+.1+Math.min(3,p.leg-2)*.12}}

const card=mat({color:'#c9965c'}),cardIn=mat({color:'#8d6238'}),rock=mat({color:'#8b7a72'}),dark=new T.MeshBasicMaterial({color:'#0c0d2c',transparent:true,opacity:.5,depthWrite:false});
function box(p){                                          // an open paper box, its front low enough to see who is in it
  const w=1.7,h=.85,d=.9;for(const z of[-d/2,d/2]){mesh(new T.BoxGeometry(w,h,.06),z>0?card:cardIn,p,0,h/2,z);mesh(new T.BoxGeometry(w+.04,.05,.09),cream,p,0,h,z)}
  for(const x of[-w/2,w/2]){mesh(new T.BoxGeometry(.06,h,d),card,p,x,h/2,0);mesh(new T.BoxGeometry(.09,.05,d),cream,p,x,h,0);const f=mesh(new T.BoxGeometry(.5,.04,d),card,p,x+Math.sign(x)*.2,h-.12,0);f.rotation.z=-Math.sign(x)*.55}}
function cave(p){                                         // a mouth of rock, dark inside
  const out=[[-1.62,0],[-1.7,1.1],[-1.5,2.1],[-1.55,2.9],[-1,3.5],[-.35,3.95],[.3,3.7],[.95,3.85],[1.45,3.1],[1.52,2.2],[1.7,1.3],[1.6,0]],hole=[[1.05,0],[1.2,1],[1,1.9],[.72,2.35],[.55,2],[.36,2.75],[.08,2.3],[-.14,2.85],[-.42,2.2],[-.66,2.6],[-.98,1.9],[-1.16,.9],[-1.02,0]];
  const ring=k=>{const s=new T.Shape();[...out,...hole.map(([x,y])=>[x*k,y*k])].forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x,y));s.closePath();return s};
  mesh(new T.ExtrudeGeometry(ring(1),{depth:.7,bevelEnabled:false}),[rock,cream],p,0,0,-.45);mesh(new T.ExtrudeGeometry(ring(.94),{depth:.08,bevelEnabled:false}),cream,p,0,0,-.52);
  const s=new T.Shape();hole.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x*1.05,y*1.05));const o=mesh(new T.ShapeGeometry(s),dark,p,0,0,-.55);o.castShadow=o.receiveShadow=false}

/** The court at the center, with the tower. at: the edge the player comes in by; heading: the way they face. */
export function court(at,heading,y){
  const set=newSet(),f=dirOf(heading),s=V(-f.z,0,f.x),C=V(at.x,y,at.z).addScaledVector(f,6),q=(a,b)=>C.clone().addScaledVector(f,a).addScaledVector(s,b);
  const pts=[q(-6,-W/2),q(-5.8,-5.8),q(5.8,-5.8),q(5.8,5.8),q(-5.8,5.8),q(-6,W/2)];floor(set,pts,y);
  for(let i=0;i<5;i++){const a=pts[i],b=pts[i+1],m=a.clone().add(b).multiplyScalar(.5);wall(set,a,b,y,H,m.multiplyScalar(2).sub(C),.1+i*.1)}
  const g=new T.Group();g.position.copy(q(1.6,0));g.rotation.y=-heading;set.add(g);const p=hinge(set,.45,-1);g.add(p);
  const stone=mat({color:'#e2b58a',flatShading:true}),roof=mat({color:'#c8453c',flatShading:true}),lit=new T.MeshBasicMaterial({color:'#ffd876'}),oak=mat({color:'#6b4326'});
  mesh(new T.CylinderGeometry(2,2.4,8.6,10),stone,p,0,4.3,0).rotation.y=PI/10; // a flat side faces the way in
  for(const h of[3.6,6.2]){const r=2.4-.4*h/8.6+.08;mesh(new T.CylinderGeometry(r,r,.14,10),cream,p,0,h,0).rotation.y=PI/10}
  mesh(new T.CylinderGeometry(2.5,2.1,.7,10),stone,p,0,8.8,0);mesh(new T.CylinderGeometry(2.66,2.66,.1,10),cream,p,0,9.18,0);mesh(new T.ConeGeometry(2.8,3.6,10),roof,p,0,11,0);
  const cut=(w,h,m,x,yy,z)=>{const k=new T.Shape();archPath(k,0,w,h).closePath();return mesh(new T.ExtrudeGeometry(k,{depth:.12,bevelEnabled:false,curveSegments:14}),m,p,x,yy,z)};
  const front=y=>.951*(2.4-.4*y/8.6); // where that side is at height y; it leans in, so the windows do too
  for(const[y,w,h,m]of[[0,1.55,2.5,oak],[4.2,.75,1.25,lit],[6.6,.85,1.4,lit]]){cut(w+.35,h+.2,cream,0,y,front(y)-.04).rotation.x=-.044;cut(w,h,m,0,y+(y?.05:0),front(y)+.03).rotation.x=-.044}
  for(const x of[-1,1]){const l=new T.Group();l.position.set(x*1.75,0,2.1);p.add(l);lantern(l,0,2.3,0)}
  return{set,C,heading}}
