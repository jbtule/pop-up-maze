// The magic map: inks in only where the player has walked, and treasure they found.
import { clock, rnd } from './paper.js';

const cv=document.getElementById('map'),g2=cv.getContext('2d');let ink=[],scratch=[],gems=[],inkFade=1;
const close=(p,s)=>(p[0]-s[0])**2+(p[1]-s[1])**2<2.1;
export const wipe=()=>{ink=[];scratch=[];gems=[];inkFade=1};
export const fade=by=>inkFade=Math.max(0,inkFade-by);
export const addGem=(x,z)=>gems.push([x,z]);
export function track(x,z){const l=ink.at(-1);if(l&&Math.hypot(l[0]-x,l[1]-z)<.35)return;ink.push([x,z,clock]);scratch=scratch.filter(s=>!close([x,z],s));if(ink.length%2===0){const q=ink.at(-2),dx=x-q[0],dz=z-q[1],l=Math.hypot(dx,dz)||1;for(const s of[-1,1]){const c=[x-dz/l*s*rnd(1.75,2.5),z+dx/l*s*rnd(1.75,2.5),rnd(0,Math.PI)];if(!ink.some(p=>close(p,c)))scratch.push(c)}}}
// whole: 0 follows the player, 1 shows everywhere they walked
export function drawMap(me,whole=0){
  const d=Math.min(devicePixelRatio,2),w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==(w*d|0)||cv.height!==(h*d|0)){cv.width=w*d;cv.height=h*d}
  g2.setTransform(d,0,0,d,0,0);g2.clearRect(0,0,w,h);if(ink.length<2)return;let k=Math.min(w,h*1.2)/36,cx=me.x,cz=me.z;
  if(whole){const xs=ink.map(p=>p[0]),zs=ink.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),all=Math.min(w/(x1-x0+8),h*.92/(z1-z0+8));
    k+=(Math.min(k,all)-k)*whole;cx+=((x0+x1)/2-cx)*whole;cz+=((z0+z1)/2-cz)*whole}
  g2.globalAlpha=inkFade;g2.translate(w/2,h*(.45+.05*whole));g2.scale(k,k);g2.translate(-cx,-cz);
  g2.strokeStyle='#5a3820aa';g2.lineWidth=.16;g2.lineCap='round';g2.beginPath();
  for(const s of scratch){const c=Math.cos(s[2])*.55,n=Math.sin(s[2])*.55;for(const o of[-.42,0,.42]){g2.moveTo(s[0]-c-n*o,s[1]-n+c*o);g2.lineTo(s[0]+c-n*o,s[1]+n+c*o)}}g2.stroke();
  const line=(a,c,lw)=>{g2.strokeStyle=c;g2.lineWidth=lw;g2.lineJoin='round';g2.beginPath();a.forEach((p,i)=>g2[i?'lineTo':'moveTo'](p[0]+Math.sin(p[1]*1.7)*.09,p[1]+Math.sin(p[0]*1.9)*.09));g2.stroke()};
  line(ink,'#3f2614',2.7);line(ink,'#fdf1d0',2);const fresh=ink.filter(p=>clock-p[2]<3.5);if(fresh.length>1)line(fresh,'#a884ff66',2);line(ink,'#a96a10',.72+whole*.7);line(ink,'#f0b429',.42+whole*.7);
  for(const[x,z]of gems){g2.fillStyle='#fff6de';g2.strokeStyle='#5a3820';g2.lineWidth=.22;g2.beginPath();g2.arc(x,z,1.5,0,7);g2.fill();g2.stroke();g2.fillStyle='#4aa3e8';g2.strokeStyle='#24527c';g2.beginPath();g2.moveTo(x-.9,z-.25);g2.lineTo(x-.45,z-.8);g2.lineTo(x+.45,z-.8);g2.lineTo(x+.9,z-.25);g2.lineTo(x,z+.95);g2.closePath();g2.fill();g2.stroke()}
  g2.fillStyle='#c22f28';g2.strokeStyle='#fff6de';g2.lineWidth=.35;g2.beginPath();g2.arc(me.x,me.z,.95,0,7);g2.fill();g2.stroke();g2.globalAlpha=1}
