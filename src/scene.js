import {$} from './dom.js';
import {CART_GOAL, FAC, FLOOR, GROUND, HOLD_TIME, KIND, MID, VH, WORLD, dirOf, pick, rnd, shade, themeOf} from './data.js';
import {G, floorAt, sizeOf, unitY} from './logic.js';
import {bust, circ, drawUnit, lg, line, pennant, poly, wheel} from './figures.js';

export let VW=960; // szerokość kadru; na telefonie w pionie węższa
let TH=null;
export const view={hoverX:null}; // kursor nad mapą (cel artylerii)
// ================= SCENA =================
// Scena rysuje się wektorowo w natywnej rozdzielczości ekranu (DPR = piksele ekranu na jednostkę świata).
const PX=2,OUT='#181425';
const mkC=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
export const cv=$('#cv'),ctx=cv.getContext('2d'),ov=$('#ov'),octx=ov.getContext('2d');
const spC=mkC(VW,VH),fxC=mkC(VW,VH),olC=mkC(VW,VH),spx=spC.getContext('2d'),fxx=fxC.getContext('2d');
export let DPR=1,BG=null,FXX=fxx,LABELS=[];const BUSTS=[];
export let QUAL=1; // zjeżdża w dół, gdy urządzenie nie wyrabia (patrz frame)
export function resetBG(){BG=null}
export function dropQuality(){QUAL*=.8;resize()}
export function resize(){
  const vw=innerWidth<=600&&innerHeight>innerWidth?560:960;
  const d=Math.max(1,Math.min(matchMedia('(pointer:coarse)').matches?2:3,(cv.clientWidth||vw)/vw*(devicePixelRatio||1))*QUAL);if(vw==VW&&Math.abs(d-DPR)<.05&&BG)return;
  VW=vw;DPR=d;for(const c of[cv,ov,spC,fxC,olC]){c.width=Math.round(VW*DPR);c.height=Math.round(VH*DPR)}BG=null;
}
let NOISE=null;
// ziarno: drobne jasne/ciemne plamki tylko na już narysowanych pikselach (source-atop)
function grain(x,w,h,a){
  if(!NOISE){NOISE=mkC(128,128);const c=NOISE.getContext('2d'),im=c.createImageData(128,128);
    for(let i=0;i<im.data.length;i+=4){const v=Math.random()<.5?255:0;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=Math.random()*255}c.putImageData(im,0,0)}
  x.save();x.globalCompositeOperation='source-atop';x.globalAlpha=a;x.fillStyle=x.createPattern(NOISE,'repeat');x.fillRect(0,0,w,h);x.restore();
}
function layer(w,h,fn,gr=.07){const c=mkC(Math.ceil(w*DPR),Math.ceil(h*DPR)),x=c.getContext('2d');x.scale(DPR,DPR);fn(x,w,h);if(gr)grain(x,w,h,gr);return c}
// ciemny kontur wokół postaci: sylwetka src przesunięta w 4 strony pod spodem
function outlined(dst,src,r,tmp){
  const c=tmp.getContext('2d');c.globalCompositeOperation='source-over';c.clearRect(0,0,tmp.width,tmp.height);
  for(const[dx,dy]of[[r,0],[-r,0],[0,r],[0,-r]])c.drawImage(src,dx,dy);
  c.globalCompositeOperation='source-in';c.fillStyle=OUT;c.fillRect(0,0,tmp.width,tmp.height);c.globalCompositeOperation='source-over';
  dst.drawImage(tmp,0,0);dst.drawImage(src,0,0);
}
// mała grafika do UI: tło (w pikselach atrybutu canvasa) + postacie (we współrzędnych świata, 1/PX)
export function pxArt(cnv,bgFn,fgFn){
  if(!cnv.dataset.w){cnv.dataset.w=cnv.width;cnv.dataset.h=cnv.height}
  const w=+cnv.dataset.w,h=+cnv.dataset.h,k=Math.min(6,2*Math.ceil(devicePixelRatio||1)); // canvasy UI są w CSS ~2× większe niż atrybut
  cnv.width=w*k;cnv.height=h*k;const x=cnv.getContext('2d');x.setTransform(k,0,0,k,0,0);
  if(bgFn)bgFn(x,w,h);
  const t=mkC(w*k,h*k),tc=t.getContext('2d');tc.scale(k/PX,k/PX);fgFn(tc);
  x.setTransform(1,0,0,1,0,0);outlined(x,t,k*.5,mkC(w*k,h*k));
}
function ridge(x,w,base,amp,seed,col,col2){
  const g=x.createLinearGradient(0,base-amp*1.6,0,base+30);g.addColorStop(0,col);g.addColorStop(1,col2);x.fillStyle=g;
  const top=i=>base-amp*(.55+.3*Math.sin(i/170+seed)+.15*Math.sin(i/53+seed*3)+.08*Math.sin(i/19+seed*7));
  x.beginPath();x.moveTo(0,VH);for(let i=0;i<=w;i+=4)x.lineTo(i,top(i));x.lineTo(w,VH);x.fill();
  x.save();x.clip();x.strokeStyle=`rgba(${TH.rim},.4)`;x.lineWidth=3;x.beginPath();for(let i=0;i<=w;i+=4)x.lineTo(i,top(i)+1);x.stroke(); // poświata słońca na grzbiecie
  x.globalAlpha=.18;x.fillStyle='#181425';for(let i=0;i<w;i+=rnd(30,80)){const t=top(i);x.beginPath();x.moveTo(i,t+6);x.lineTo(i+rnd(-14,14),t+amp*rnd(.4,.9));x.lineTo(i+rnd(4,10),t+6);x.fill()}x.restore(); // żleby

}
export function buildBG(){
  TH=themeOf(G?G.sc:0);
  const lw=p=>VW+(WORLD-VW)*p;
  BG={
    sky:layer(VW,VH,x=>{
      const g=x.createLinearGradient(0,0,0,GROUND);TH.sky.forEach((c,i)=>g.addColorStop([0,.4,.72,.88,1][i],c));x.fillStyle=g;x.fillRect(0,0,VW,VH);
      if(TH.stars)for(let i=0;i<160;i++)circ(x,rnd(0,VW),rnd(0,GROUND-50),rnd(.4,1.3),`rgba(255,255,255,${rnd(.3,.95)})`);
      const sx=VW*.66,sy=TH.sy;
      if(TH.glow){const sg=x.createRadialGradient(sx,sy,10,sx,sy,TH.moon?140:220);sg.addColorStop(0,`rgba(${TH.glow},.85)`);sg.addColorStop(.2,`rgba(${TH.glow2||TH.glow},.4)`);sg.addColorStop(1,`rgba(${TH.glow2||TH.glow},0)`);x.fillStyle=sg;x.fillRect(0,0,VW,VH)}
      if(TH.sun){circ(x,sx,sy,28,TH.sun);circ(x,sx-6,sy-6,14,'#ffffff')}
      if(TH.moon){circ(x,sx,sy,20,'#e4ecf4');for(const[a,b,r]of[[-6,-4,4],[7,6,3],[3,-9,2.4],[-8,8,2]])circ(x,sx+a,sy+b,r,'#c0cbdc')}
    },.025),
    cloud:layer(170,70,x=>{
      for(const[dx,dy,r]of[[40,40,24],[70,28,20],[100,38,24],[70,46,22],[128,46,16],[22,48,14]])circ(x,dx,dy,r,TH.cloud[0]);
      for(const[dx,dy,r]of[[42,34,18],[70,22,15],[98,32,17]])circ(x,dx,dy,r,TH.cloud[1]);
    },.06),
    far:layer(lw(.15),VH,(x,w)=>ridge(x,w,GROUND-40,110,1,...TH.far)),
    mid:layer(lw(.35),VH,(x,w)=>{ridge(x,w,GROUND-14,70,4,'#3a4466','#5a6988');
      for(let i=20;i<w;i+=rnd(40,90)){const y=GROUND-14-50*(.55+.3*Math.sin(i/170+4)+.15*Math.sin(i/53+12)+.08*Math.sin(i/19+28))+6;poly(x,[i-7,y+4,i,y-18,i+7,y+4],'#262b44')}}),
    near:layer(lw(.62),VH,(x,w)=>{ridge(x,w,GROUND+4,44,9,'#265c42','#3e8948');
      for(let i=10;i<w;i+=rnd(26,70)){const y=GROUND+4-44*(.55+.3*Math.sin(i/170+9)+.15*Math.sin(i/53+27)+.08*Math.sin(i/19+63))+8,h=rnd(22,40);
        if(Math.random()<.6){for(let k=0;k<3;k++)poly(x,[i-h*.34+k*3,y-k*h*.28,i,y-h-k*4,i+h*.34-k*3,y-k*h*.28],k==2?'#265c42':'#193c3e')}
        else{circ(x,i,y-h*.55,h*.42,'#193c3e');circ(x,i-4,y-h*.65,h*.26,'#265c42')}}}),
    ground:layer(WORLD,VH-GROUND+12,(x,w,h)=>{
      const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#63c74d');g.addColorStop(.3,'#3e8948');g.addColorStop(1,'#265c42');x.fillStyle=g;
      x.beginPath();x.moveTo(0,12);for(let i=0;i<=w;i+=6)x.lineTo(i,8+Math.sin(i/23)*2+Math.sin(i/7)*1.2);x.lineTo(w,h);x.lineTo(0,h);x.fill();
      const ry=FLOOR-GROUND+12-14,rg=x.createLinearGradient(0,ry,0,ry+34);rg.addColorStop(0,'#e4a672');rg.addColorStop(1,'#b86f50');
      x.fillStyle=rg;x.beginPath();x.moveTo(0,ry);for(let i=0;i<=w;i+=10)x.lineTo(i,ry+Math.sin(i/41)*1.5);x.lineTo(w,ry+34);x.lineTo(0,ry+34);x.fill();
      for(const o of[9,22]){x.strokeStyle='#b86f50';x.lineWidth=2.5;x.beginPath();for(let i=0;i<=w;i+=10)x.lineTo(i,ry+o+Math.sin(i/37+o)*1.2);x.stroke()}
      for(let i=0;i<w;i+=rnd(5,12)){const y=rnd(10,h);if(y>ry-2&&y<ry+36)continue;line(x,i,y,i+rnd(-2,2),y-rnd(4,8),2,Math.random()<.5?'#63c74d':'#265c42')}
      for(let i=0;i<w;i+=rnd(30,80))circ(x,i,rnd(14,ry-6),2.2,pick(['#fee761','#f6757a','#ffffff','#c0cbdc']));
      for(let i=0;i<w;i+=rnd(4,11)){x.fillStyle=pick(['#c28569','#e8b796','#733e39','#b86f50','#ead4aa']);x.beginPath();x.ellipse(i,rnd(ry+3,ry+32),rnd(.8,2.4),rnd(.6,1.4),0,0,7);x.fill()} // żwir na drodze
      line(x,0,ry,w,ry,1.5,'rgba(62,39,49,.35)');
      for(let i=0;i<w;i+=rnd(12,28)){let y=rnd(16,h-4);if(y>ry-4&&y<ry+38)y=ry-6;const n=rnd(4,7)|0; // kępy trawy
        for(let k=0;k<n;k++){const a=(k/(n-1)-.5)*1.3,L=rnd(5,10);x.strokeStyle=k%2?'#3e8948':'#63c74d';x.lineWidth=1.3;x.beginPath();x.moveTo(i,y);x.quadraticCurveTo(i+Math.sin(a)*L*.4,y-L*.6,i+Math.sin(a)*L,y-Math.cos(a)*L);x.stroke()}}
      for(let i=0;i<w;i+=rnd(50,120)){x.fillStyle='#733e39';x.beginPath();x.ellipse(i,rnd(ry+4,ry+30),rnd(3,5),rnd(2,3),0,0,7);x.fill()}
      if(TH.wx=='snow'){x.save();x.globalCompositeOperation='source-atop';x.fillStyle='rgba(240,246,255,.62)';x.fillRect(0,0,w,ry-1);x.fillRect(0,ry+35,w,h);x.restore()} // śnieg na trawie
    })};
  if(G&&(G.map.hill||G.map.bridge))BG.feat=layer(400,VH,x=>{ // wzgórze albo rzeka z mostem na środku mapy
    x.translate(200-MID,0);const snow=TH.wx=='snow';
    if(G.map.hill){const top=(o,a=-190,b=190)=>{for(let i=a;i<=b;i+=5)x.lineTo(MID+i,floorAt(MID+i)+o)};
      x.fillStyle=lg(x,0,GROUND-40,0,FLOOR+20,snow?'#e4ecf4':'#63c74d',snow?'#a8c4bc':'#3e8948');x.beginPath();top(-26);for(let i=190;i>=-190;i-=5)x.lineTo(MID+i,FLOOR+22);x.fill();
      x.fillStyle=lg(x,0,FLOOR-50,0,FLOOR+20,'#e4a672','#b86f50');x.beginPath();top(-14);for(let i=190;i>=-190;i-=5)x.lineTo(MID+i,FLOOR+20);x.fill();
      x.strokeStyle='#b86f50';x.lineWidth=2.5;for(const o of[-5,8]){x.beginPath();top(o);x.stroke()}x.strokeStyle='rgba(62,39,49,.35)';x.lineWidth=1.5;x.beginPath();top(-14);x.stroke();
      for(let i=-160;i<160;i+=rnd(8,18))line(x,MID+i,floorAt(MID+i)-16,MID+i+rnd(-2,2),floorAt(MID+i)-rnd(22,28),1.6,snow?'#ffffff':'#3e8948')}
    else{
      x.fillStyle=lg(x,0,GROUND,0,VH,snow?'#c0cbdc':'#0099db',snow?'#8b9bb4':'#124e89');x.beginPath();x.moveTo(MID-46,GROUND-4);x.quadraticCurveTo(MID-84,FLOOR,MID-104,VH);x.lineTo(MID+104,VH);x.quadraticCurveTo(MID+84,FLOOR,MID+46,GROUND-4);x.fill();
      x.strokeStyle='#e4a672';x.lineWidth=3;for(const q of[-1,1]){x.beginPath();x.moveTo(MID+q*46,GROUND-4);x.quadraticCurveTo(MID+q*84,FLOOR,MID+q*104,VH);x.stroke()}
      for(let i=0;i<26;i++){const y=rnd(GROUND+4,VH-4),q=rnd(-60,60);line(x,MID+q,y,MID+q+rnd(8,18),y,1.4,'rgba(255,255,255,.4)')}
      x.fillStyle='rgba(24,20,37,.35)';x.fillRect(MID-92,FLOOR+22,184,8);
      for(const px of[-70,-24,24,70]){x.fillStyle='#3e2731';x.fillRect(MID+px-4,FLOOR+18,8,26)}
      for(let i=-96;i<96;i+=8){x.fillStyle=(i/8)%2?'#b86f50':'#a5603f';x.fillRect(MID+i,FLOOR-16,7.4,38)}x.fillStyle='#733e39';x.fillRect(MID-98,FLOOR+20,196,5);
      for(let i=-96;i<=96;i+=32)line(x,MID+i,FLOOR-14,MID+i,FLOOR-34,3,'#733e39');line(x,MID-98,FLOOR-31,MID+98,FLOOR-31,2.6,'#b86f50')}
  });
  BG.vig=layer(VW,VH,x=>{if(TH.tint){x.fillStyle=TH.tint;x.fillRect(0,0,VW,VH)}const g=x.createRadialGradient(VW*.66,TH.sy||GROUND-70,40,VW/2,VH/2,VW*.75);g.addColorStop(0,'rgba(254,174,52,.12)');g.addColorStop(.5,'rgba(24,20,37,0)');g.addColorStop(1,'rgba(24,20,37,.45)');x.fillStyle=g;x.fillRect(0,0,VW,VH)},0);
  BG.clouds=Array.from({length:TH.clouds||7},(_,i)=>({x:i*(2660/(TH.clouds||7))+rnd(0,200),y:rnd(30,130),v:rnd(4,10)}));
}
function banner(c,x,y,col,t,d,sigil,len=26){
  line(c,x,y,x,y-34,2.5,'#3e2731');
  c.fillStyle=col;c.beginPath();c.moveTo(x,y-34);
  for(let i=0;i<=len;i+=3)c.lineTo(x+i*d,y-34+Math.sin(t*4+i/5)*2.4*(i/len));
  for(let i=len;i>=0;i-=3)c.lineTo(x+i*d,y-18+Math.sin(t*4+i/5)*2.4*(i/len));c.fill();
  c.fillStyle='#ffffff';c.fillRect(x+len*.45*d-2,y-28+Math.sin(t*4+3)*1.2,4,4);
}
function glow(c,x,y,r,a,rgb='254,174,52'){const g=FXX.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,`rgba(${rgb},${a})`);g.addColorStop(1,`rgba(${rgb},0)`);FXX.fillStyle=g;FXX.fillRect(x-r,y-r,r*2,r*2)}
const label=(x,y,txt,col,kind='plate')=>LABELS.push({x,y,txt,col,kind});
const plate=(c,x,y,txt,col)=>label(x,y,txt,col);
function castle(c,S,t,s){
  const F=FAC[S.f],x=S.cityX,b=FLOOR,d=dirOf(s);
  if(S.f==0){ // obóz orków: chata ze skór, palisada, wieża z czaszką, ognisko
    c.fillStyle=lg(c,0,b-130,0,b-60,'#9a7a52','#6e5134');c.beginPath();c.moveTo(x-50,b-62);c.lineTo(x-4,b-128);c.lineTo(x+44,b-62);c.fill();
    c.strokeStyle='rgba(60,40,20,.5)';c.lineWidth=1.5;for(let i=-36;i<36;i+=10){c.beginPath();c.moveTo(x-4,b-126);c.lineTo(x+i,b-64);c.stroke()}
    line(c,x-4,b-128,x-12,b-142,2.5,'#4a3220');line(c,x-4,b-128,x+6,b-144,2.5,'#4a3220');
    const tx=x+46*d;line(c,tx-8,b,tx-6,b-130,4,'#5a3a1e');line(c,tx+8,b,tx+6,b-130,4,'#5a3a1e');line(c,tx-8,b-40,tx+8,b-90,2,'#5a3a1e');line(c,tx+8,b-40,tx-8,b-90,2,'#5a3a1e');
    c.fillStyle='#6e4a2a';c.fillRect(tx-14,b-136,28,8);line(c,tx,b-136,tx,b-160,2,'#3a2a1a');
    circ(c,tx,b-164,6,'#ece6d6');c.fillStyle='#ece6d6';c.fillRect(tx-3.5,b-160,7,4);circ(c,tx-2,b-165,1.4,'#222');circ(c,tx+2,b-165,1.4,'#222');
    for(let i=-64;i<=60;i+=9){const h=64+Math.abs((i*7)%13);c.fillStyle=lg(c,x+i,0,x+i+8,0,'#4e3219','#7a5230');c.fillRect(x+i,b-h,8,h);poly(c,[x+i,b-h,x+i+4,b-h-10,x+i+8,b-h],'#7a5230')}
    line(c,x-64,b-44,x+68,b-44,2,'#3a2616');line(c,x-64,b-20,x+68,b-20,2,'#3a2616');
    c.fillStyle='#1f150d';c.beginPath();c.moveTo(x-14,b);c.lineTo(x-14,b-38);c.lineTo(x,b-46);c.lineTo(x+14,b-38);c.lineTo(x+14,b);c.fill();
    const fl=.75+.25*Math.sin(t*13);glow(c,x+28*d,b-14,44*fl,.75);poly(c,[x+22*d,b-4,x+28*d,b-24*fl,x+34*d,b-4],'#ffb347');poly(c,[x+25*d,b-4,x+28*d,b-15*fl,x+31*d,b-4],'#fff1b0');
    banner(c,x-4,b-142,F.col,t,d,F.sigil,26);plate(c,x,b-190,F.city,F.col);
  }else if(S.f==1){ // kamieniołom-baza: skała z jaskinią i antena
    c.fillStyle=lg(c,0,b-140,0,b,'#7f7b92','#4a4760');
    c.beginPath();c.moveTo(x-74,b);c.lineTo(x-62,b-58);c.lineTo(x-40,b-90);c.lineTo(x-18,b-104);c.lineTo(x-6,b-130);c.lineTo(x+14,b-112);c.lineTo(x+36,b-118);c.lineTo(x+54,b-80);c.lineTo(x+70,b-40);c.lineTo(x+76,b);c.fill();
    c.strokeStyle='rgba(30,28,45,.45)';c.lineWidth=1.4;for(const[a,b2,e,f2]of[[-40,-90,-30,-50],[14,-112,6,-70],[36,-118,44,-70],[-18,-104,-24,-64]]){c.beginPath();c.moveTo(x+a,b+b2);c.lineTo(x+e,b+f2);c.stroke()}
    glow(c,x,b-20,44,.9,'181,80,136');
    c.fillStyle='#1a1424';c.beginPath();c.moveTo(x-18,b);c.quadraticCurveTo(x-20,b-46,x,b-48);c.quadraticCurveTo(x+20,b-46,x+18,b);c.fill();
    for(const[cx,cy,h]of[[-50,-20,18],[48,-14,14],[62,-30,10]])poly(c,[x+cx-4,b+cy,x+cx,b+cy-h,x+cx+4,b+cy],'#b48cff');
    line(c,x-6,b-130,x-6,b-170,2,'#c9ccd6');c.strokeStyle='#c9ccd6';c.lineWidth=2;c.beginPath();c.ellipse(x-6,b-170,10,4,-.4,0,Math.PI);c.stroke();
    circ(c,x-6,b-176,2.5,Math.sin(t*5)>0?'#ff4060':'#5a2030');
    banner(c,x+36,b-118,F.col,t,d,F.sigil,24);plate(c,x,b-196,F.city,F.col);
  }else if(S.f==2){ // gmach z kolumnami, schody, transparenty
    c.fillStyle='#c9c4b8';for(let i=0;i<3;i++)c.fillRect(x-62+i*5,b-6-i*6,124-i*10,6);
    c.fillStyle=lg(c,x-55,0,x+55,0,'#d9d4c8','#f0ece2','#cfc9bc');c.fillRect(x-52,b-104,104,86);
    for(let i=0;i<5;i++){const cx=x-44+i*22;c.fillStyle=lg(c,cx-5,0,cx+5,0,'#cfc9bc','#fbf8f0','#cfc9bc');c.fillRect(cx-5,b-96,10,78);c.fillStyle='#e8e3d6';c.fillRect(cx-7,b-100,14,4);c.fillRect(cx-7,b-22,14,4)}
    for(let i=0;i<4;i++){const cx=x-33+i*22;c.fillStyle=i%2?'#fdfbf4':F.col;c.beginPath();c.moveTo(cx-5,b-92);c.lineTo(cx+5,b-92);c.lineTo(cx+5,b-56+Math.sin(t*3+i)*1.5);c.lineTo(cx,b-60);c.lineTo(cx-5,b-56+Math.sin(t*3+i)*1.5);c.fill()}
    c.fillStyle='#e8e3d6';c.beginPath();c.moveTo(x-60,b-104);c.lineTo(x,b-136);c.lineTo(x+60,b-104);c.fill();c.fillStyle='#d4cfc2';c.fillRect(x-60,b-108,120,6);
    label(x,b-117,'§ DEMOKRACJA §',F.col,'small');
    c.fillStyle='#2b2a30';c.beginPath();c.roundRect(x-9,b-46,18,28,[9,9,0,0]);c.fill();glow(c,x,b-34,24,.4);
    banner(c,x,b-136,F.col,t,d,F.sigil,28);plate(c,x,b-200,F.city,F.col);
  }else if(S.f==3){ // szklany biurowiec dotacji + silos
    c.fillStyle=lg(c,0,b-70,0,b,'#b8bec6','#7d848e');c.beginPath();c.roundRect(x+40*d-14,b-90,28,90,[14,14,0,0]);c.fill();
    for(let y=b-80;y<b;y+=12)line(c,x+40*d-14,y,x+40*d+14,y,1,'rgba(0,0,0,.18)');
    const gx=x-10*d-5;
    c.fillStyle=lg(c,gx-20,b-160,gx+30,b,'#5b86c4','#2a4a7e');c.fillRect(gx-20,b-156,50,156);
    for(let r=0;r<12;r++)for(let k=0;k<4;k++){c.fillStyle=((r*7+k*3)%5<2)?'rgba(255,225,150,.85)':'rgba(160,200,255,.35)';c.fillRect(gx-16+k*12,b-150+r*12,8,8)}
    c.fillStyle='rgba(255,255,255,.12)';c.beginPath();c.moveTo(gx-20,b-156);c.lineTo(gx+4,b-156);c.lineTo(gx-20,b-60);c.fill();
    c.fillStyle='#22324f';c.fillRect(gx-24,b-162,58,8);
    for(let i=0;i<12;i++){const a=i/12*Math.PI*2;c.fillStyle='#fee761';c.fillRect(gx+3.5+Math.cos(a)*11,b-181.5+Math.sin(a)*11,3,3)}
    c.fillStyle='#e3c15e';for(let i=0;i<3;i++){c.beginPath();c.roundRect(x-60*d+i*12*d-6,b-12,12,12,4);c.fill()}
    banner(c,gx+5,b-162,F.col,t,d,F.sigil,24);plate(c,gx+5,b-210,F.city,F.col);
  }else if(S.f==4){ // dworek z pomnikiem gaśnicy
    poly(c,[x-60,b-58,x-40,b-94,x+40,b-94,x+60,b-58],'#733e39');
    c.fillStyle=lg(c,0,b-60,0,b,'#ead4aa','#e4a672');c.fillRect(x-52,b-60,104,60);
    for(const wx of[-42,-30,22,34]){c.fillStyle='#feae34';c.fillRect(x+wx,b-46,8,12);c.fillStyle='#ffffff';c.fillRect(x+wx+3.5,b-46,1,12)}
    poly(c,[x-26,b-58,x,b-80,x+26,b-58],'#ffffff');for(let i=0;i<4;i++){c.fillStyle='#ffffff';c.fillRect(x-20+i*12,b-58,5,52)}
    c.fillStyle='#3e2731';c.fillRect(x-6,b-26,12,26);c.fillStyle='#c0cbdc';c.fillRect(x-30,b-6,60,6);
    const mx=x+76*d;c.fillStyle='#8b9bb4';c.fillRect(mx-14,b-20,28,20);c.fillStyle='#c0cbdc';c.fillRect(mx-16,b-24,32,5);
    c.fillStyle=lg(c,mx-11,0,mx+11,0,'#a22633','#e43b44','#a22633');c.beginPath();c.roundRect(mx-11,b-86,22,62,9);c.fill();
    c.fillStyle='#181425';c.fillRect(mx-5,b-94,10,8);c.fillStyle='#ead4aa';c.fillRect(mx-7,b-66,14,12);
    line(c,mx+4,b-92,mx+20,b-80,3,'#181425');line(c,mx+20,b-80,mx+22,b-60,3,'#181425');
    banner(c,x,b-94,F.col,t,d,F.sigil,26);plate(c,x,b-168,F.city,F.col);
  }else if(S.f==5){ // kamienica na Nowogrodzkiej, barierki i kot na dachu
    c.fillStyle=lg(c,x-46,0,x+40,0,'#5a6988','#8b9bb4','#5a6988');c.fillRect(x-46,b-118,86,118);
    c.fillStyle='#3a4466';c.fillRect(x-50,b-124,94,8);
    for(let r=0;r<4;r++)for(let k=0;k<5;k++){c.fillStyle=(r*3+k*5)%4==0?'#feae34':'#262b44';c.fillRect(x-38+k*16,b-108+r*22,9,13);c.fillStyle='#c0cbdc';c.fillRect(x-39+k*16,b-95+r*22,11,2)}
    c.fillStyle='#181425';c.beginPath();c.roundRect(x-8,b-28,16,28,[8,8,0,0]);c.fill();
    for(let i=-3;i<3;i++){const bx=x+i*22+10*d;c.strokeStyle='#c0cbdc';c.lineWidth=1.6;c.strokeRect(bx-10,b-14,20,13);for(let j=-6;j<=6;j+=4)line(c,bx+j,b-14,bx+j,b-1,1,'#c0cbdc')}
    const kx=x+20*d;c.fillStyle='#262b44';c.beginPath();c.ellipse(kx,b-128,7,4,0,0,7);c.fill();circ(c,kx+6*d,b-131,3.4,'#262b44');
    poly(c,[kx+4*d,b-133,kx+5*d,b-137,kx+7*d,b-134],'#262b44');poly(c,[kx+7*d,b-134,kx+9*d,b-137,kx+9*d,b-132],'#262b44');line(c,kx-6*d,b-128,kx-11*d,b-136+Math.sin(t*3)*2,1.6,'#262b44');circ(c,kx+7*d,b-131,.8,'#fee761');
    banner(c,x-30,b-124,F.col,t,d,F.sigil,26);plate(c,x,b-176,F.city,F.col);
  }else if(S.f==6){ // Manifestowo: skłot z graffiti, megafon na dachu, stojak na rowery
    c.fillStyle=lg(c,x-50,0,x+44,0,'#733e39','#b86f50','#733e39');c.fillRect(x-50,b-100,94,100);
    for(let r=0;r<12;r++)for(let k=0;k<8;k++)if((r+k)%3==0){c.fillStyle='rgba(62,39,49,.35)';c.fillRect(x-48+k*12+(r%2)*6,b-98+r*8,10,2)}
    for(let r=0;r<3;r++)for(let k=0;k<4;k++){c.fillStyle=(r+k)%3?'#262b44':'#feae34';c.fillRect(x-40+k*22,b-90+r*26,12,15)}
    c.fillStyle='#b55088';c.beginPath();c.moveTo(x-50,b-30);c.quadraticCurveTo(x-20,b-50,x+10,b-28);c.quadraticCurveTo(x+30,b-14,x+44,b-34);c.lineTo(x+44,b-22);c.quadraticCurveTo(x+20,b-4,x-10,b-18);c.quadraticCurveTo(x-30,b-30,x-50,b-14);c.fill();
    c.fillStyle='#2ce8f5';c.fillRect(x-30,b-60,22,4);c.fillStyle='#fee761';c.fillRect(x+6,b-64,18,4);
    for(let i=0;i<3;i++){const hx=x-32+i*28;c.fillStyle=i%2?'#ffffff':F.col;c.beginPath();c.moveTo(hx,b-90);c.lineTo(hx+12,b-90);c.lineTo(hx+12,b-70+Math.sin(t*3+i)*1.5);c.lineTo(hx,b-70+Math.sin(t*3+i+1)*1.5);c.fill()}
    c.fillStyle='#181425';c.fillRect(x-8,b-26,16,26);
    c.save();c.translate(x+20,b-106);c.rotate(-.3*d);poly(c,[-6*d,-4,10*d,-10,10*d,10,-6*d,4],'#c0cbdc');c.fillStyle='#5a6988';c.fillRect(-10*d,-3,5*d,6);c.restore();
    for(let i=0;i<3;i++){const rx=x-70*d+i*8*d;wheel(c,rx,b-6,5,0,'rgba(0,0,0,0)','#181425')}line(c,x-74*d,b-11,x-50*d,b-11,2,'#8b9bb4');
    banner(c,x-40,b-100,F.col,t,d,F.sigil,26);plate(c,x,b-160,F.city,F.col);
  }else if(S.f==7){ // Foliowo: chata pod folią, las anten i talerzy
    c.fillStyle=lg(c,x-46,0,x+46,0,'#733e39','#b86f50','#733e39');c.fillRect(x-46,b-70,92,70);
    for(let r=0;r<8;r++)line(c,x-46,b-66+r*9,x+46,b-66+r*9,1,'rgba(62,39,49,.45)');
    c.fillStyle='#c0cbdc';c.beginPath();c.moveTo(x-56,b-68);c.lineTo(x,b-110);c.lineTo(x+56,b-68);c.fill();
    for(let i=0;i<7;i++){const fx=x-44+i*14,sh=Math.sin(t*2+i)>.6;c.fillStyle=sh?'#ffffff':i%2?'#8b9bb4':'#c0cbdc';poly(c,[fx,b-70,fx+8,b-70-(i<4?i*9:(6-i)*9)-6,fx+14,b-70],c.fillStyle)}
    for(let k=0;k<3;k++){c.fillStyle=k==1?'#feae34':'#262b44';c.fillRect(x-36+k*26,b-56,14,14);c.fillStyle='#c0cbdc';c.fillRect(x-36+k*26,b-56,14,4)}
    c.fillStyle='#181425';c.fillRect(x-8,b-28,16,28);
    for(const[ax,ah,ta]of[[-38,40,-.5],[30,56,.4],[6,30,-.2]]){const tx=x+ax*d,ty=b-90-ah*.5;line(c,tx,b-70-(Math.abs(ax)<20?24:0),tx,ty,1.6,'#8b9bb4');
      c.save();c.translate(tx,ty);c.rotate(ta+Math.sin(t+ax)*.15);c.fillStyle='#c0cbdc';c.beginPath();c.ellipse(0,0,9,3.6,0,0,7);c.fill();line(c,0,0,5,-5,1.2,'#5a6988');c.restore()}
    line(c,x+46*d,b,x+46*d,b-130,2,'#5a6988');circ(c,x+46*d,b-131,2.4,Math.sin(t*4)>0?'#e43b44':'#733e39');
    for(let i=0;i<4;i++){const px=x+(46+6+i*8)*d;line(c,x+46*d,b-120+i*26,px+(i%2?6:-6)*d,b-100+i*26,1,'rgba(139,155,180,.6)')}
    banner(c,x-36,b-76,F.col,t,d,F.sigil,26);plate(c,x,b-150,F.city,F.col);
  }else{ // Pawilon Handlowy: blaszak z banerami PROMOCJA, kostka bauma, kontener
    c.fillStyle=lg(c,x-54,0,x+54,0,'#8b9bb4','#c0cbdc','#8b9bb4');c.fillRect(x-54,b-80,108,80);
    for(let i=0;i<12;i++)line(c,x-54+i*9,b-80,x-54+i*9,b,1,'rgba(90,105,136,.5)');
    c.fillStyle='#262b44';c.fillRect(x-58,b-86,116,8);
    c.fillStyle='#e43b44';c.fillRect(x-48,b-72,60,14);c.fillStyle='#fee761';for(let i=0;i<5;i++)c.fillRect(x-44+i*12,b-69,8,8); // baner PROMOCJA
    c.fillStyle='#feae34';c.fillRect(x+18,b-72,30,14);c.fillStyle='#181425';c.fillRect(x+22,b-68,22,2);c.fillRect(x+22,b-64,14,2);
    c.fillStyle='rgba(190,230,255,.55)';c.fillRect(x-44,b-48,30,30);c.fillRect(x+16,b-48,30,30);c.fillStyle='#5a6988';c.fillRect(x-30,b-48,2,30);c.fillRect(x+30,b-48,2,30);
    c.fillStyle='#181425';c.fillRect(x-10,b-40,20,40);c.fillStyle='#ffffff';c.fillRect(x-7,b-34,14,5);
    c.fillStyle='#3e8948';c.fillRect(x+60*d-14,b-30,28,30);for(let i=0;i<4;i++)line(c,x+60*d-12+i*8,b-30,x+60*d-12+i*8,b,1,'#265c42'); // kontener
    for(let i=0;i<3;i++){const fx=x-70*d+i*6*d;c.fillStyle=i%2?'#e43b44':'#fee761';poly(c,[fx,b-6,fx+3,b-14,fx+6,b-6],c.fillStyle)} // pachołki
    banner(c,x-44,b-86,F.col,t,d,F.sigil,26);plate(c,x,b-130,F.city,F.col);
  }
}
function fort(c,S,t,s){
  const w=S.wall,F=FAC[S.f],x=w.x,b=FLOOR,d=dirOf(s),r=w.hp/w.max;
  if(w.hp>0){
    const n=(m)=>Math.max(1,Math.ceil(m*(.35+.65*r)));
    if(S.f==0){ // palisada z naostrzonych pali i czaszek
      const k=n(5);for(let i=0;i<k;i++){const px=x-22+i*9,h=86-(i%2)*8;c.fillStyle=lg(c,px,0,px+8,0,'#4e3219','#7a5230');c.save();c.translate(px+4,b);c.rotate(i>=k-1&&r<.5?.12:0);c.fillRect(-4,-h,8,h);poly(c,[-4,-h,0,-h-11,4,-h],'#8a6038');c.restore()}
      line(c,x-24,b-56,x+24,b-56,2,'#3a2616');circ(c,x-8,b-62,4,'#ece6d6');circ(c,x+10,b-60,4,'#ece6d6');
    }else if(S.f==1){ // stos głazów
      const rocks=[[-14,-10,14],[10,-10,13],[-2,-30,13],[-16,-46,10],[12,-44,11],[0,-64,10],[-6,-82,8],[8,-80,7]];
      rocks.slice(0,n(rocks.length)).forEach(([ox,oy,rr],i)=>{c.fillStyle=lg(c,0,b+oy-rr,0,b+oy+rr,'#9a96ac','#5a5770');c.beginPath();c.ellipse(x+ox,b+oy,rr,rr*.8,i,0,7);c.fill();circ(c,x+ox-rr*.3,b+oy-rr*.3,rr*.25,'rgba(255,255,255,.12)')});
    }else if(S.f==2){ // barykada z transparentów i krzeseł
      line(c,x-22,b,x-8,b-70,3,'#7a5a3a');line(c,x+22,b,x+8,b-70,3,'#7a5a3a');line(c,x-20,b-30,x+20,b-30,3,'#7a5a3a');
      const signs=[['NIE!',-14,-22],['§',10,-24],['VETO',-6,-48],['STOP',10,-66],['?!',-12,-74]];
      signs.slice(0,n(signs.length)).forEach(([tx,ox,oy],i)=>{c.save();c.translate(x+ox,b+oy);c.rotate((i%2?.12:-.1)*(r<.5?2:1));c.fillStyle='#fdfbf4';c.fillRect(-12,-9,24,18);c.strokeStyle=F.col;c.lineWidth=2;c.strokeRect(-12,-9,24,18);c.restore();label(x+ox,b+oy,tx,i%2?'#124e89':'#a22633','tiny')});
    }else if(S.f==3){ // bele siana i segregatory
      const bales=[[-13,-9],[13,-9],[-13,-29],[13,-29],[0,-49]];
      bales.slice(0,n(5)).forEach(([ox,oy])=>{c.fillStyle=lg(c,0,b+oy-10,0,b+oy+10,'#efd27a','#c9a23e');c.beginPath();c.roundRect(x+ox-12,b+oy-10,24,20,6);c.fill();line(c,x+ox-12,b+oy-3,x+ox+12,b+oy-3,1,'rgba(120,80,20,.5)');line(c,x+ox-12,b+oy+4,x+ox+12,b+oy+4,1,'rgba(120,80,20,.5)')});
      if(r>.4)['#c0392b','#2f4f9a','#2e7d32','#f2c230'].forEach((col,i)=>{c.fillStyle=col;c.fillRect(x-10+i*5,b-80,4.5,20);c.fillStyle='#fff';c.fillRect(x-9+i*5,b-72,2.5,3)});
      c.fillStyle='#fdfbf4';c.fillRect(x+14,b-78,26,14);line(c,x+20,b-64,x+20,b-50,1.5,'#7a5a3a');label(x+27,b-71,'B-12','#124e89','tiny');
    }else if(S.f==4){ // barykada z gaśnic
      const ex=[[-14,0],[0,0],[14,0],[-7,-26],[7,-26],[0,-52]];
      ex.slice(0,n(ex.length)).forEach(([ox,oy])=>{c.fillStyle=lg(c,x+ox-6,0,x+ox+6,0,'#a22633','#e43b44','#a22633');c.beginPath();c.roundRect(x+ox-6,b+oy-24,12,24,4);c.fill();c.fillStyle='#181425';c.fillRect(x+ox-2,b+oy-28,4,4);c.fillStyle='#ead4aa';c.fillRect(x+ox-4,b+oy-16,8,5)});
    }else if(S.f==5){ // barierki ustawione w stos
      const bars=[[-12,0],[12,0],[0,-16],[-12,-32],[12,-32],[0,-48]];
      bars.slice(0,n(bars.length)).forEach(([ox,oy])=>{const bx=x+ox,by=b+oy;c.strokeStyle='#c0cbdc';c.lineWidth=2;c.strokeRect(bx-12,by-15,24,14);for(let j=-8;j<=8;j+=4)line(c,bx+j,by-15,bx+j,by-1,1.2,'#8b9bb4');line(c,bx-12,by,bx-15,by+1,2,'#8b9bb4');line(c,bx+12,by,bx+15,by+1,2,'#8b9bb4')});
    }else if(S.f==6){ // sterta rowerów
      const bikes=[[-10,-8,.1],[10,-10,-.15],[0,-26,.3],[-8,-42,-.2],[8,-44,.25]];
      bikes.slice(0,n(bikes.length)).forEach(([ox,oy,a],i)=>{c.save();c.translate(x+ox,b+oy);c.rotate(a);wheel(c,-8,0,7,a*4,'rgba(0,0,0,0)','#181425');wheel(c,8,0,7,a*4,'rgba(0,0,0,0)','#181425');
        c.strokeStyle=['#b55088','#2ce8f5','#fee761','#63c74d','#f77622'][i];c.lineWidth=2;c.beginPath();c.moveTo(-8,0);c.lineTo(-1,-9);c.lineTo(7,-9);c.lineTo(8,0);c.moveTo(-1,-9);c.lineTo(1,0);c.lineTo(-8,0);c.stroke();c.restore()});
    }else if(S.f==7){ // zgniecione kule folii aluminiowej
      const balls=[[-14,-9,9],[3,-10,10],[17,-8,8],[-6,-26,9],[10,-27,9],[2,-42,8]];
      balls.slice(0,n(balls.length)).forEach(([ox,oy,rr],i)=>{c.fillStyle=lg(c,x+ox-rr,b+oy-rr,x+ox+rr,b+oy+rr,'#ffffff','#c0cbdc','#5a6988');c.beginPath();
        for(let a=0;a<10;a++){const q=a/10*Math.PI*2,rad=rr*(a%2?.82:1);c.lineTo(x+ox+Math.cos(q)*rad,b+oy+Math.sin(q)*rad)}c.fill();line(c,x+ox-rr*.4,b+oy-rr*.2,x+ox+rr*.3,b+oy+rr*.3,1,'#8b9bb4')});
    }else{ // palety ułożone w stos
      const pal=[[0,0],[0,-9],[0,-18],[0,-27],[0,-36],[0,-45]];
      pal.slice(0,n(pal.length)).forEach(([ox,oy],i)=>{const px=x+ox+(i%2?2:-2),py=b+oy;c.fillStyle='#b86f50';c.fillRect(px-20,py-9,40,3);c.fillRect(px-20,py-3,40,3);
        c.fillStyle='#733e39';for(const bx of[-20,-2,16])c.fillRect(px+bx,py-6,4,3)});
    }
    if(r<.5&&Math.random()<.05)G.parts.push({x:x+rnd(-15,15),y:b-60,vx:rnd(-5,5),vy:-10,life:1.4,max:1.4,col:'rgba(70,60,60,.45)',size:rnd(6,12),type:'smoke'});
    for(const o of[-30,30]){const tx=x+o,fl=.8+.2*Math.sin(t*11+o);line(c,tx,b,tx,b-34,2.4,'#3e2731');c.fillStyle='#733e39';c.fillRect(tx-3,b-38,6,5);
      poly(c,[tx-3.5,b-38,tx,b-38-11*fl,tx+3.5,b-38],'#f77622');poly(c,[tx-1.8,b-38,tx,b-38-6*fl,tx+1.8,b-38],'#fee761');glow(c,tx,b-42,30*fl,.55)} // pochodnie
    if(r<.75)for(let i=0;i<Math.round((1-r)*8);i++){const ox=((i*37)%44)-22;c.fillStyle=i%2?'#5a6988':'#3e2731';c.beginPath();c.ellipse(x+ox+d*10,b-2,3+(i%3),2+(i%2),i,0,7);c.fill()} // gruz
    banner(c,x,b-(S.f==1?92:S.f==3?62:S.f==2?78:S.f==4?80:S.f==5?66:S.f==6?62:S.f==7?56:S.f==8?54:96),F.col,t,d,F.sigil,20);
  }else{
    const col=['#5a3a1e','#6e6a82','#d9d4c8','#c9a23e','#a22633','#8b9bb4','#b55088','#c0cbdc','#b86f50'][S.f];
    for(const[ox,oy,rr]of[[-16,-6,9],[-4,-10,11],[10,-7,10],[20,-4,7],[-24,-3,6]]){c.fillStyle=col;c.beginPath();c.ellipse(x+ox,b+oy,rr,rr*.6,ox,0,7);c.fill()}
    c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(x,b-2,28,4,0,0,7);c.fill();
  }
}
function site(c,p,t){
  const b=GROUND+16,x=p.x;
  if(p.type=='farm'){
    c.fillStyle='#d9b552';for(let i=0;i<5;i++){c.beginPath();c.ellipse(x-34+i*9,b+2,4,7,Math.sin(t*2+i)*.15,0,7);c.fill()}
    c.fillStyle='#a4432f';c.fillRect(x-4,b-26,30,26);c.fillStyle='#6e2a1d';c.beginPath();c.moveTo(x-8,b-26);c.lineTo(x+11,b-42);c.lineTo(x+30,b-26);c.fill();
    c.strokeStyle='#f3e6d0';c.lineWidth=1.5;c.strokeRect(x+5,b-16,12,16);c.beginPath();c.moveTo(x+5,b-16);c.lineTo(x+17,b);c.moveTo(x+17,b-16);c.lineTo(x+5,b);c.stroke();
  }else{
    const g=c.createLinearGradient(0,b-44,0,b);g.addColorStop(0,'#8c8a90');g.addColorStop(1,'#5a5860');
    c.fillStyle=g;c.beginPath();c.moveTo(x-40,b);c.quadraticCurveTo(x-20,b-52,x+8,b-44);c.quadraticCurveTo(x+30,b-36,x+36,b);c.fill();
    c.fillStyle='#1d1a1c';c.beginPath();c.moveTo(x-12,b);c.lineTo(x-12,b-14);c.arc(x,b-14,12,Math.PI,0);c.lineTo(x+12,b);c.fill();
    c.strokeStyle='#6b4a2b';c.lineWidth=3;c.beginPath();c.moveTo(x-13,b);c.lineTo(x-13,b-18);c.lineTo(x+13,b-18);c.lineTo(x+13,b);c.stroke();
    c.fillStyle='#55575e';c.fillRect(x+16,b-9,14,7);circ(c,x+19,b-1,2.4,'#222');circ(c,x+27,b-1,2.4,'#222');c.fillStyle='#e9c46a';circ(c,x+20,b-10,2.4,'#e9c46a');circ(c,x+25,b-11,2.2,'#f2d27a');
  }
  const col=p.owner<0?'#e8e4dc':FAC[G.S[p.owner].f].col;
  banner(c,x+40,b,col,t,1,p.owner<0?'?':FAC[G.S[p.owner].f].sigil,20);
  if(p.prog!=0&&Math.abs(p.prog)<1){c.strokeStyle=FAC[G.S[p.prog>0?0:1].f].col;c.lineWidth=3;c.lineCap='round';c.beginPath();c.arc(x+40,b-44,9,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.abs(p.prog));c.stroke();c.strokeStyle='rgba(0,0,0,.3)'}
}
function crate(c,D,t){
  const k=Math.min(1,D.t/2.5),y=floorAt(D.x)+6-(1-k)*300,a=(1-k)*Math.sin(t*3)*.15;
  c.save();c.translate(D.x,y);c.rotate(a);
  if(k<1){for(const q of[-20,-7,7,20])line(c,q*.6,-26,q,-62,1.2,'#ead4aa');c.fillStyle='#f6757a';c.beginPath();c.arc(0,-60,28,Math.PI,0);c.fill();c.fillStyle='#ffffff';c.beginPath();c.moveTo(-9,-60);c.quadraticCurveTo(0,-116,9,-60);c.fill()}
  else if(D.t<26||t*4%1<.6)glow(c,D.x,y-14,40,.45,'254,231,97'); // ostatnie 4 s: miga
  c.fillStyle='#b86f50';c.fillRect(-15,-27,30,27);c.fillStyle='#733e39';for(const q of[-27,-15,-3])c.fillRect(-15,q,30,2.5);c.fillStyle=D.col;c.fillRect(-7,-21,14,14);
  c.fillStyle='#181425';c.font='700 13px "Pixelify Sans",monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(D.sign,0,-13);c.restore();
}
export function draw(){
  if(!BG)buildBG();
  const camR=Math.round(G.cam*DPR)/DPR,t=G.t,D=DPR,R=v=>Math.round(v*D);
  const sh=G.shake>.8?[rnd(-1,1)*G.shake,rnd(-1,1)*G.shake*.6]:[0,0];
  ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.drawImage(BG.sky,0,0);
  for(const cl of BG.clouds){const x=((cl.x+t*cl.v-camR*.08)%(VW+600)+VW+600)%(VW+600)-300;ctx.drawImage(BG.cloud,R(x),R(cl.y))}
  for(const[k,p]of[['far',.15],['mid',.35],['near',.62]])ctx.drawImage(BG[k],R(-camR*p+sh[0]),R(sh[1]));
  ctx.drawImage(BG.ground,R(-camR+sh[0]),R(GROUND-12+sh[1]));if(BG.feat)ctx.drawImage(BG.feat,R(MID-200-camR+sh[0]),R(sh[1]));
  const world=x=>x.setTransform(D,0,0,D,(-camR+sh[0])*D,sh[1]*D);
  world(ctx);
  for(const m of G.scorch){const a=Math.max(0,1-(t-m.t)/15),fy=floorAt(m.x)+2,g=ctx.createRadialGradient(m.x,fy,2,m.x,fy,46);g.addColorStop(0,`rgba(24,20,37,${.55*a})`);g.addColorStop(.6,`rgba(62,39,49,${.3*a})`);g.addColorStop(1,'rgba(62,39,49,0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(m.x,fy,46,11,0,0,7);ctx.fill()}
  ctx.fillStyle='rgba(24,20,37,.35)';for(const S of G.S){ctx.beginPath();ctx.ellipse(S.cityX,FLOOR+1,84,8,0,0,7);ctx.fill();if(S.wall.hp>0){ctx.beginPath();ctx.ellipse(S.wall.x,FLOOR+1,34,6,0,0,7);ctx.fill()}}
  ctx.fillStyle='rgba(24,20,37,.3)'; // cienie pod jednostkami
  for(const u of G.units)if(u.x>camR-60&&u.x<camR+VW+60){ // cień + pierścień w kolorze frakcji, żeby od razu było widać czyja to jednostka
    const z=sizeOf(u)/1.3,rx=(u.k=='boss'?34:u.k=='heavy'||u.k=='siege'||u.k=='cart'?26:12)*z,y=unitY(u)+1;
    ctx.fillStyle='rgba(24,20,37,.3)';ctx.beginPath();ctx.ellipse(u.x,y,rx,3.4*z,0,0,7);ctx.fill();
    const col=FAC[G.S[u.s].f].col;ctx.beginPath();ctx.ellipse(u.x,y,rx+3,3.4*z+2,0,0,7);ctx.globalAlpha=.35;ctx.fillStyle=col;ctx.fill();
    ctx.globalAlpha=1;ctx.lineWidth=2.4;ctx.strokeStyle=OUT;ctx.stroke();ctx.lineWidth=1.4;ctx.strokeStyle=col;ctx.stroke()}
  LABELS=[];
  for(const x of[spx,fxx]){x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,spC.width,spC.height);world(x);x.globalAlpha=1}
  const c=spx,F=fxx;
  for(const p of G.pts)if(p.x>camR-100&&p.x<camR+VW+100)site(c,p,t);
  for(let s=0;s<2;s++){const S=G.S[s];if(S.hold!=null)banner(c,S.hold+dirOf(s)*26,floorAt(S.hold)+4,FAC[S.f].col,t,dirOf(s),'',24)}
  if(G.goal=='escort')banner(c,CART_GOAL,floorAt(CART_GOAL)+4,'#fee761',t,1,'★',30);
  if(G.drop)crate(c,G.drop,t);
  for(let s=0;s<2;s++){castle(c,G.S[s],t,s);fort(c,G.S[s],t,s);const S=G.S[s];
    if(!G.over&&!G.paused&&Math.random()<.06)G.parts.push({x:S.cityX+rnd(-30,30),y:FLOOR-rnd(90,120),vx:rnd(2,8),vy:rnd(-16,-8),life:3,max:3,col:'rgba(139,155,180,.35)',size:rnd(6,11),type:'smoke'}); // dym znad miasta
    glow(c,S.cityX,FLOOR-30,90,.22)}
  for(const u of[...G.units].sort((a,b)=>a.lane-b.lane))if(u.x>camR-60&&u.x<camR+VW+60){
    const y=unitY(u)-Math.sin((u.hop||0)/.4*Math.PI)*14,S=G.S[u.s];
    if(S.buff>0){const g=F.createRadialGradient(u.x,y-4,2,u.x,y-4,26);g.addColorStop(0,'rgba(228,59,68,.7)');g.addColorStop(1,'rgba(228,59,68,0)');F.fillStyle=g;F.fillRect(u.x-26,y-30,52,40)}
    if(S.fake>0){F.strokeStyle='rgba(192,203,220,.8)';F.lineWidth=2;F.beginPath();F.arc(u.x,y-20,24+Math.sin(t*8+u.x)*2,Math.PI,0);F.stroke()}
    drawUnit(c,S.f,u.k,u.x,y,dirOf(u.s),u.ph,u.mov&&!S.frozen,u.at,sizeOf(u));pennant(c,u,y,t);
  }
  for(const v of G.vis){const k=v.t/v.dur;
    if(v.type=='die'){const a=Math.min(1,k*3),veh=v.k!='inf'&&v.k!='ranged';c.save();c.globalAlpha=k<.6?1:1-(k-.6)/.4;c.translate(v.x,v.y+(veh?0:a*2));c.rotate(-v.d*(1-(1-a)**2)*(veh?.22:1.45));
      drawUnit(c,v.f,v.k,0,0,v.d,v.ph,false,9,v.z);c.restore();continue}
    if(v.type=='ring'){F.strokeStyle=`rgba(255,241,200,${1-k})`;F.lineWidth=4*(1-k)+.6;F.beginPath();F.ellipse(v.x,floorAt(v.x),20+120*k,5+20*k,0,0,7);F.stroke();continue}
    if(v.type=='spark'){glow(F,v.x,v.y,18*(1-k*.4),.95*(1-k),'255,236,170');for(let i=0;i<5;i++){const a=i*1.257+v.x,r0=2+4*k,r1=5+11*k;line(F,v.x+Math.cos(a)*r0,v.y+Math.sin(a)*r0,v.x+Math.cos(a)*r1,v.y+Math.sin(a)*r1,1.6*(1-k)+.4,'#fff1c0')}continue}
    if(v.type=='flash'){const fy=floorAt(v.x),g=F.createRadialGradient(v.x,fy-10,4,v.x,fy-10,90);g.addColorStop(0,`rgba(254,231,97,${1-k})`);g.addColorStop(1,'rgba(247,118,34,0)');F.fillStyle=g;F.fillRect(v.x-90,fy-100,180,180);continue}
    const x=v.x0+(v.x1-v.x0)*k,y=v.y0+(v.y1-v.y0)*k-Math.sin(k*Math.PI)*(v.type=='boulder'||v.type=='water'||v.type=='foam'?60:22);
    if(v.type=='water'||v.type=='foam'){const fo=v.type=='foam';for(let i=0;i<8;i++){const q=Math.max(0,k-i*.05);circ(F,v.x0+(v.x1-v.x0)*q,v.y0+(v.y1-v.y0)*q-Math.sin(q*Math.PI)*60,(fo?6:5)-i*.4,fo?(i%2?'#c0cbdc':'#ffffff'):(i%2?'#0099db':'#2ce8f5'))}}
    else if(v.type=='beam'){for(let i=0;i<6;i++){const q=Math.max(0,k-i*.07),bx=v.x0+(v.x1-v.x0)*q,by=v.y0+(v.y1-v.y0)*q;c.fillStyle=i%2?'#e43b44':'#fee761';c.fillRect(bx-7,by-2,14,4)}}
    else if(v.type=='tire'){c.save();c.translate(x,y);c.rotate(k*18);circ(c,0,0,7,'#262b44');circ(c,0,0,3,'#8b9bb4');c.fillStyle='#181425';for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.fillRect(5,-1,2,2)}c.restore()}
    else if(v.type=='invoice'){c.save();c.translate(x,y);c.rotate(k*9);c.fillStyle='#ffffff';c.fillRect(-4,-6,8,11);c.fillStyle='#8b9bb4';c.fillRect(-3,-4,6,1);c.fillRect(-3,-2,6,1);circ(c,1,2,2,'#e43b44');c.restore()}
    else if(v.type=='zap'){c.strokeStyle='#2ce8f5';c.lineWidth=2.5;c.beginPath();for(let i=0;i<=8;i++){const q=Math.min(k,i/8*k),zx=v.x0+(v.x1-v.x0)*q,zy=v.y0+(v.y1-v.y0)*q+(i%2?-6:6);i?c.lineTo(zx,zy):c.moveTo(zx,zy)}c.stroke();circ(c,x,y,4,'#ffffff')}
    else if(v.type=='vial'){c.save();c.translate(x,y);c.rotate(k*14);c.fillStyle='#63c74d';c.fillRect(-3,-3,6,7);c.fillStyle='#b86f50';c.fillRect(-2,-6,4,3);c.restore()}
    else if(v.type=='wave'){for(let i=0;i<4;i++){const q=Math.max(0,k-i*.1),wx=v.x0+(v.x1-v.x0)*q,wy=v.y0+(v.y1-v.y0)*q,d=Math.sign(v.x1-v.x0)||1;c.strokeStyle=i%2?'#f6757a':'#b55088';c.lineWidth=2.5;c.beginPath();c.arc(wx,wy,6+i*3,d>0?-1:Math.PI-1,d>0?1:Math.PI+1);c.stroke()}}
    else if(v.type=='pen'){c.save();c.translate(x,y);c.rotate(k*16);c.fillStyle='#e43b44';c.fillRect(-6,-1.5,10,3);c.fillStyle='#181425';c.fillRect(4,-1,3,2);c.restore()}
    else if(v.type=='leaflet'){for(const o of[-6,0,6]){c.save();c.translate(x+o,y+o*.5);c.rotate(k*12+o);c.fillStyle='#ffffff';c.fillRect(-4,-3,8,6);c.fillStyle='#e43b44';c.fillRect(-4,-1,8,2);c.restore()}}
    else if(v.type=='folder'){c.save();c.translate(x,y);c.rotate(k*14);c.fillStyle='#b86f50';c.fillRect(-6,-4,12,8);c.fillStyle='#ead4aa';c.fillRect(-3,-2,6,3);c.restore()}
    else if(v.type=='cup'){c.save();c.translate(x,y);c.rotate(k*10);c.fillStyle='#ffffff';c.fillRect(-4,-5,8,10);c.fillStyle='#733e39';c.fillRect(-4,-1,8,3);c.restore()}
    else if(v.type=='boulder'){circ(c,x,y,6,'#5a6988');circ(c,x-2,y-2,2.5,'#8b9bb4')}
    else{const a=Math.atan2(v.y1-v.y0-Math.cos(k*Math.PI)*Math.PI*22,v.x1-v.x0);c.save();c.translate(x,y);c.rotate(a);line(c,-10,0,4,0,2.2,'#3e2731');c.fillStyle=FAC[v.f].col;c.fillRect(-11,-2,5,4);c.restore()}
  }
  for(const s2 of G.shots){const k=Math.min(1,s2.t),x=s2.x0+(s2.x1-s2.x0)*k,y=FLOOR-150-Math.sin(k*Math.PI)*170+k*140;
    F.fillStyle='rgba(228,59,68,.35)';F.beginPath();F.ellipse(s2.x1,floorAt(s2.x1)+2,50*(.4+.6*k),8,0,0,7);F.fill();
    F.strokeStyle='#e43b44';F.setLineDash([6,6]);F.lineWidth=2.5;F.beginPath();F.ellipse(s2.x1,floorAt(s2.x1)+2,50,9,0,0,7);F.stroke();F.setLineDash([]);
    glow(F,x,y,18,.8,'247,118,34');circ(c,x,y,6,'#f77622');circ(c,x-1,y-1,3,'#fee761');
    if(!G.paused&&Math.random()<.6)G.parts.push({x,y,vx:rnd(-8,8),vy:rnd(-8,8),life:.6,max:.6,col:'#5a6988',size:rnd(4,8),type:'smoke'})}
  for(const p of G.parts){if(p.type=='text')continue;const a=Math.max(0,p.life/p.max);
    F.globalAlpha=p.type=='smoke'?a*.8:Math.min(1,a*1.6);
    if(p.type=='smoke'){F.fillStyle=p.col;F.beginPath();F.arc(p.x,p.y,p.size*(1.6-a*.6),0,7);F.fill()}
    else if(p.type=='confetti'){F.save();F.translate(p.x,p.y);F.rotate(p.rot+p.life*8);F.fillStyle=p.col;F.fillRect(-2,-2,4,4);F.restore()}
    else{const z=Math.max(2,p.size);F.fillStyle=p.col;F.fillRect(p.x-z/2,p.y-z/2,z,z)}}
  F.globalAlpha=1;
  const reticle=(x,col)=>{const y=floorAt(x);F.strokeStyle=col;F.lineWidth=2.5;F.setLineDash([6,4]);F.beginPath();F.ellipse(x,y+2,50,9,0,0,7);F.stroke();F.setLineDash([]);line(F,x,y-60,x,y-10,2,col)};
  if(G.aim&&view.hoverX!=null)reticle(view.hoverX,'#feae34');for(const S of G.S)if(S.ret!=null)reticle(G.cam+S.ret,FAC[S.f].col);
  ctx.setTransform(1,0,0,1,0,0);outlined(ctx,spC,Math.max(1,1.1*D),olC);ctx.drawImage(BG.vig,0,0);
  if(TH.wx){const sn=TH.wx=='snow';ctx.setTransform(D,0,0,D,0,0);ctx.strokeStyle='rgba(192,215,240,.45)';ctx.lineWidth=1.2;ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();
    for(let i=0;i<(sn?150:200);i++){const sp=1+(i%3)*.35,W=VW+40,px=((i*73.7-camR*.5*sp+t*(sn?-14:-90)*sp)%W+W)%W-20,py=(i*41.3+t*(sn?38:560)*sp)%(VH+20)-10;
      if(sn){const r=.7+(i%3)*.6,xx=px+Math.sin(t*1.5+i)*6;ctx.moveTo(xx+r,py);ctx.arc(xx,py,r,0,7)}else{ctx.moveTo(px,py);ctx.lineTo(px-4*sp,py+13*sp)}}
    sn?ctx.fill():ctx.stroke();ctx.setTransform(1,0,0,1,0,0)}
  ctx.drawImage(fxC,0,0);
  overlay(camR,sh);
}
function pbar(o,x,y,w,h,r,col){
  o.fillStyle='#181425';o.fillRect(x-2,y-2,w+4,h+4);o.fillStyle='#3a4466';o.fillRect(x,y,w,h);
  const f=Math.round(w*Math.max(0,r)/PX)*PX;o.fillStyle=col;o.fillRect(x,y,f,h);o.fillStyle='rgba(255,255,255,.35)';o.fillRect(x,y,f,PX);
}
function bustArt(f){
  if(!BUSTS[f]){const c=mkC(40,40);pxArt(c,(x,w,h)=>{x.fillStyle=shade(FAC[f].col,-.6);x.fillRect(0,0,w,h)},cc=>bust(cc,f,40,80,1.25,0));BUSTS[f]=c}
  return BUSTS[f];
}
function overlay(camR,sh){
  const o=octx;o.setTransform(DPR,0,0,DPR,0,0);o.clearRect(0,0,VW,VH);o.imageSmoothingEnabled=true;o.translate(sh[0],sh[1]);
  const sx=x=>Math.round((x-camR)/PX)*PX,sy=y=>Math.round(y/PX)*PX;
  o.textAlign='center';o.textBaseline='middle';
  for(let s=0;s<2;s++){const S=G.S[s],w=S.wall;if(w.x<camR-60||w.x>camR+VW+60)continue;pbar(o,sx(w.x)-28,sy(FLOOR-132),56,6,w.hp/w.max,FAC[S.f].col)}
  for(const L of LABELS){const x=sx(L.x),y=sy(L.y);
    if(L.kind=='plate'){o.font='700 13px "Pixelify Sans",monospace';const w=Math.ceil((o.measureText(L.txt).width+16)/PX)*PX;
      o.fillStyle='#181425';o.fillRect(x-w/2-2,y-12,w+4,24);o.fillStyle='#262b44';o.fillRect(x-w/2,y-10,w,20);o.fillStyle=L.col;o.fillText(L.txt,x,y+1)}
    else{o.font=(L.kind=='small'?'700 11px':'700 9px')+' "Pixelify Sans",monospace';o.fillStyle=L.col;o.fillText(L.txt,x,y+1)}}
  for(const u of G.units){if(u.x<camR-40||u.x>camR+VW+40)continue;
    const S=G.S[u.s],y=unitY(u)-Math.sin((u.hop||0)/.4*Math.PI)*14,hy=sy(y-(u.k=='boss'?125:u.k=='heavy'?80:u.k=='siege'?66:62)*sizeOf(u)/1.3),x=sx(u.x),r=u.hp/(u.max||KIND[u.k].hp);
    if(S.frozen>0){o.fillStyle='#181425';o.fillRect(x-20,hy-22,40,14);o.fillStyle='#ffffff';o.fillRect(x-18,hy-20,36,5);o.fillStyle='#e43b44';o.fillRect(x-18,hy-15,36,5);o.fillStyle='#181425';o.font='700 9px "Pixelify Sans",monospace';o.fillText('STRAJK',x,hy-15)}
    if(r<1&&u.k!='boss')pbar(o,x-14,hy,28,4,r,r>.5?'#63c74d':r>.25?'#feae34':'#e43b44');
  }
  for(const p of G.parts)if(p.type=='text'){o.globalAlpha=Math.max(0,p.life/p.max);o.font=`700 ${p.size+2}px "Pixelify Sans",monospace`;o.lineWidth=4;o.strokeStyle='#181425';const x=sx(p.x),y=sy(p.y);o.strokeText(p.txt,x,y);o.fillStyle=p.col=='#fff'?'#ffffff':'#fee761';o.fillText(p.txt,x,y)}
  o.globalAlpha=1;
  if(G.banner&&G.banner.t<2.6){const b=G.banner,a=Math.min(1,b.t*4,(2.6-b.t)*3),L=FAC[b.f].leader,big=b.boss?'Na pole wchodzi przywódca':L.abil,sm=b.boss?'pokonaj go, zanim wejdziesz do miasta':L.desc;o.globalAlpha=a;
    o.font='500 13px "Pixelify Sans",monospace';const w=Math.min(VW-20,Math.max(440,Math.ceil((o.measureText(L.name+': „'+L.quote+'”').width+120)/PX)*PX)),x=Math.round((VW/2-w/2)/PX)*PX,y=sy(52-(1-a)*20);
    o.fillStyle='#181425';o.fillRect(x-4,y-4,w+8,100);o.fillStyle=FAC[b.f].col;o.fillRect(x-2,y-2,w+4,96);o.fillStyle='#262b44';o.fillRect(x,y,w,92);
    o.drawImage(bustArt(b.f),x+6,y+6,80,80);
    o.textAlign='left';o.textBaseline='alphabetic';o.fillStyle=FAC[b.f].col;o.font='400 30px "Jacquard 12","Pixelify Sans",monospace';o.fillText(big,x+100,y+36,w-110);
    o.fillStyle='#ead4aa';o.font='500 13px "Pixelify Sans",monospace';o.fillText(L.name+': „'+L.quote+'”',x+100,y+58,w-110);o.fillStyle='#8b9bb4';o.font='400 12px "Pixelify Sans",monospace';o.fillText(sm,x+100,y+77,w-110);o.globalAlpha=1}
  o.setTransform(DPR,0,0,DPR,0,0);
  const B=G.units.find(u=>u.k=='boss');if(B){const w=Math.min(420,VW-60),x=(VW-w)/2;pbar(o,x,VH-46,w,10,B.hp/B.max,FAC[G.S[1].f].col);o.textAlign='center';o.textBaseline='alphabetic';o.font='700 13px "Pixelify Sans",monospace';o.lineWidth=4;o.strokeStyle='#181425';o.strokeText(FAC[G.S[1].f].leader.name,VW/2,VH-52);o.fillStyle='#fee761';o.fillText(FAC[G.S[1].f].leader.name,VW/2,VH-52)}
  if(G.goal){const left=Math.max(0,Math.ceil(HOLD_TIME-G.t)),ct=G.units.find(u=>u.k=='cart'),txt=G.goal=='hold'?`Wytrzymaj jeszcze ${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`:ct?`Wóz: ${Math.round(100*Math.min(1,(ct.x-130)/(CART_GOAL-130)))}% drogi · ${Math.round(100*ct.hp/ct.max)}% dykty`:'';
    o.textAlign='center';o.textBaseline='top';o.font='700 15px "Pixelify Sans",monospace';o.lineWidth=4;o.strokeStyle='#181425';o.strokeText(txt,VW/2,38);o.fillStyle='#fee761';o.fillText(txt,VW/2,38)}
  const mw=VW-24,mx=x=>Math.round((12+x/WORLD*mw)/PX)*PX;
  o.fillStyle='#181425';o.fillRect(10,8,mw+4,22);o.fillStyle='#262b44';o.fillRect(12,10,mw,18);
  for(const p of G.pts){o.fillStyle=p.owner<0?'#c0cbdc':FAC[G.S[p.owner].f].col;o.fillRect(mx(p.x)-2,16,6,6)}
  if(G.drop&&G.t%.6<.4){o.fillStyle='#fee761';o.fillRect(mx(G.drop.x)-3,11,6,6)}
  for(let s=0;s<2;s++){const S=G.S[s];o.fillStyle=FAC[S.f].col;o.fillRect(mx(S.cityX)-6,12,12,14);if(S.wall.hp>0)o.fillRect(mx(S.wall.x),12,2,14)}
  for(const u of G.units){o.fillStyle=FAC[G.S[u.s].f].col;o.fillRect(mx(u.x),14+u.s*6,2,4)}
  o.strokeStyle='#feae34';o.lineWidth=2;o.strokeRect(mx(camR)+1,9,Math.round(VW/WORLD*mw/PX)*PX,20);
}
