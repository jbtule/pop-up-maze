// The tower at the center, a different one for each level, to go with the ones on the hill (art/tower*.svg). The player
// stops close by and looks up, so what sticks out near the top is what tells them apart.
import * as T from 'three';
import { archPath, cream, mat, mesh } from './paper.js';
const PI=Math.PI;

export const paint=(color,flatShading=true)=>mat({color,flatShading}),lit=new T.MeshBasicMaterial({color:'#ffd876'}),oak=mat({color:'#6b4326'}),gold=paint('#f0b63c');
export const tube=(p,top,foot,h,y,m,n=10,x=0,z=0)=>{const o=mesh(new T.CylinderGeometry(top,foot,h,n),m,p,x,y+h/2,z);o.rotation.y=PI/n;return o}; // a flat side faces the way in
export const box=(p,w,h,d,m,x,y,z)=>mesh(new T.BoxGeometry(w,h,d),m,p,x,y+h/2,z);
/** Openings in the side facing the way in: [height, width, how tall, what's in it]. front: how far out that side is at a height. */
export function openings(p,front,lean,list){
  const cut=(w,h,m,x,y,z)=>{const k=new T.Shape();archPath(k,0,w,h).closePath();mesh(new T.ExtrudeGeometry(k,{depth:.12,bevelEnabled:false,curveSegments:14}),m,p,x,y,z).rotation.x=-lean};
  for(const[y,w,h,m,x=0]of list){cut(w+.35,h+.2,cream,x,y,front(y)-.04);if(m===oak)doors(p,w,h,front(0),lean);else cut(w,h,m,x,y+.05,front(y)+.03)}}
const gloom=new T.MeshBasicMaterial({color:'#1b1a3c'}),iron=mat({color:'#38355a'});
/** The way in: a pair of doors that swing out (js/game.js opens them), with the dark behind them. */
function doors(p,w,h,z,lean){
  const g=new T.Group(),r=w/2,s=new T.Shape();g.position.z=z;g.rotation.x=-lean;p.add(g);archPath(s,0,w,h).closePath();
  mesh(new T.ShapeGeometry(s,14),gloom,g,0,0,.1).receiveShadow=false;g.userData.doors=[];
  for(const side of[-1,1]){const d=new T.Group(),q=new T.Shape();d.position.set(side*r,0,.1);g.add(d);g.userData.doors.push([d,side]);
    q.moveTo(0,0);q.lineTo(0,h-r);q.absarc(-side*r,h-r,r,side>0?0:PI,PI/2,side<0);q.lineTo(-side*r,0);q.closePath();mesh(new T.ExtrudeGeometry(q,{depth:.07,bevelEnabled:false,curveSegments:10}),oak,d);
    for(const y of[.45,1.4])box(d,r*.8,.09,.03,iron,-side*r*.42,y,.085);mesh(new T.TorusGeometry(.085,.022,6,16),gold,d,-side*r*.82,1.05,.1)}}
const star3=(p,r,y)=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=i*PI/5,d=i%2?r*.47:r;s[i?'lineTo':'moveTo'](Math.sin(a)*d,Math.cos(a)*d)}mesh(new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:false}),gold,p,0,y,-.08)};
export const SPIRES=[
  p=>{                                                   // round, with a red roof
    const stone=paint('#e2b58a');tube(p,2,2.4,8.6,0,stone);
    for(const h of[3.6,6.2]){const r=2.4-.4*h/8.6+.08;tube(p,r,r,.14,h-.07,cream)}
    tube(p,2.5,2.1,.7,8.45,stone);tube(p,2.66,2.66,.1,9.13,cream);mesh(new T.ConeGeometry(2.8,3.6,10),paint('#c8453c'),p,0,11,0);
    openings(p,y=>.951*(2.4-.4*y/8.6),.044,[[0,1.55,2.5,oak],[4.2,.75,1.25,lit],[6.6,.85,1.4,lit]])},
  p=>{                                                   // a square stone keep, with battlements and banners
    const stone=paint('#b7b3d8'),dark=paint('#8e8ab4'),red=paint('#c8453c');box(p,4.2,8,4.2,stone,0,0,0);box(p,4.5,.5,4.5,dark,0,0,0);
    for(const y of[3.5,6.1])box(p,4.34,.13,4.34,cream,0,y,0);
    for(let i=0;i<5;i++)for(const[x,z]of[[i-2,2.25],[2.25,i-2],[-2.25,i-2]])if(x||z<2)box(p,.36,.7,.36,dark,x*.98,7.5,z*.98);   // what holds up the top
    box(p,5.3,1.1,5.3,stone,0,8.1,0);box(p,5.44,.12,5.44,cream,0,8.05,0);box(p,5.44,.12,5.44,cream,0,9.16,0);
    for(let i=0;i<4;i++)for(const[x,z]of[[i*1.47-2.2,2.4],[i*1.47-2.2,-2.4],[2.4,i*1.47-2.2],[-2.4,i*1.47-2.2]]){box(p,.86,.95,.5,stone,x,9.25,z);box(p,.96,.1,.6,cream,x,10.2,z)}
    for(const x of[-1.42,1.42]){const s=new T.Shape();s.moveTo(-.4,0);s.lineTo(.4,0);s.lineTo(.4,-2.3);s.lineTo(0,-1.95);s.lineTo(-.4,-2.3);s.closePath();mesh(new T.ExtrudeGeometry(s,{depth:.06,bevelEnabled:false}),red,p,x,6,2.16);mesh(new T.CylinderGeometry(.2,.2,.05,16),gold,p,x,5.1,2.25).rotation.x=PI/2;box(p,1,.1,.14,oak,x,5.98,2.2)}
    openings(p,()=>2.1,0,[[0,1.55,2.5,oak],[3.95,.8,1.5,lit],[6.4,.42,1.05,lit]])},
  p=>{                                                   // slim and round, under an onion dome
    const pale=paint('#fbe6c4',false),teal=paint('#2f9a8c',false),coral=paint('#e8806c',false);tube(p,1.7,2.15,7.4,0,pale,28);
    const r=y=>2.15-.45*y/7.4;[[2.95,coral],[5.6,coral]].forEach(([y,m])=>{tube(p,r(y)+.09,r(y)+.1,.36,y,m,28);tube(p,r(y)+.13,r(y)+.13,.07,y+.36,cream,28)});
    tube(p,2.75,1.75,.6,7.1,gold,28);tube(p,2.85,2.85,.12,7.7,cream,28);for(let i=0;i<18;i++){const a=i*PI/9;box(p,.12,.6,.12,gold,Math.sin(a)*2.68,7.8,Math.cos(a)*2.68)}tube(p,2.8,2.8,.1,8.4,gold,28);
    tube(p,1.85,1.85,1.5,7.7,pale,28);tube(p,2.3,2.3,.2,9.15,gold,28);
    const dome=[[2.05,0],[2.9,.55],[3.2,1.25],[3,2.05],[2.2,2.9],[1.15,3.6],[.45,4.25],[.12,5.1],[0,5.3]];
    mesh(new T.LatheGeometry(new T.SplineCurve(dome.map(d=>new T.Vector2(...d))).getPoints(26),28),teal,p,0,9.3,0);
    for(let i=0;i<14;i++){const a=i*PI/7,y=i%2?1.25:.5,d=i%2?3.2:2.86;mesh(new T.SphereGeometry(.15,10,8),gold,p,Math.sin(a)*d,9.3+y,Math.cos(a)*d)}star3(p,.6,14.9);
    openings(p,y=>r(y)-.03,.06,[[0,1.4,2.4,oak],[3.75,.75,1.4,lit],[6.1,.5,.85,lit]])},
  p=>{                                                   // a castle of spires
    const pale=paint('#e9defa'),wall=paint('#c6b4e6'),purple=paint('#7b4fc0'),pink=paint('#d64f93');
    const spire=(x,z,r,y,h,peak,m,n=8)=>{tube(p,r,r*1.04,h,y,pale,n,x,z);tube(p,r+.1,r+.1,.12,y+h-.5,cream,n,x,z);tube(p,r+.42,r+.42,.1,y+h,cream,n,x,z);mesh(new T.ConeGeometry(r+.38,peak,n),m,p,x,y+h+.1+peak/2,z).rotation.y=PI/n};
    tube(p,1.75,2.1,10.2,0,pale,8);for(const y of[3.55,6.9])tube(p,2.2-.35*y/10.2,2.2-.35*y/10.2,.14,y,cream,8);tube(p,2.35,2.35,.12,10.2,cream,8);mesh(new T.ConeGeometry(2.3,4.6,8),purple,p,0,12.6,0).rotation.y=PI/8;star3(p,.6,15.2);
    for(const s of[-1,1]){spire(s*2.75,-.3,.95,0,s<0?6:7,2.6,purple);                          // one beside it on each side, and small ones that hang from its walls
      mesh(new T.ConeGeometry(.62,1.1,8),wall,p,s*1.75,7.35,.95).rotation.x=PI;spire(s*1.75,.95,.6,7.9,1.6,1.9,pink);
      const w=new T.Shape();archPath(w,0,.42,.8).closePath();mesh(new T.ExtrudeGeometry(w,{depth:.08,bevelEnabled:false}),lit,p,s*2.75,4.4,.57)}
    openings(p,y=>.924*(2.1-.35*y/10.2),.032,[[0,1.45,2.5,oak],[4.2,.75,1.35,lit],[7.4,.85,1.6,lit]])},
];
