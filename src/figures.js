import {FAC, dirOf, shade} from './data.js';
import {G, US, USB} from './logic.js';

// ================= POSTACIE =================
export function line(c,x1,y1,x2,y2,w,col){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
export function circ(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
export function poly(c,p,col){c.fillStyle=col;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()}
export function lg(c,x0,y0,x1,y1,...cols){const g=c.createLinearGradient(x0,y0,x1,y1);cols.forEach((s,i)=>g.addColorStop(i/(cols.length-1),s));return g}
export function wheel(c,x,y,r,rot,col,rim){circ(c,x,y,r,rim);circ(c,x,y,r-2,col);c.strokeStyle=rim;c.lineWidth=1.2;for(let i=0;i<4;i++){const a=rot+i*Math.PI/4;c.beginPath();c.moveTo(x-Math.cos(a)*(r-2),y-Math.sin(a)*(r-2));c.lineTo(x+Math.cos(a)*(r-2),y+Math.sin(a)*(r-2));c.stroke()}circ(c,x,y,2,rim)}
const lungeOf=at=>at<.28?Math.sin(at/.28*Math.PI):0;
// kąt ręki: 0 = w dół, PI/2 = do przodu, PI = do góry
const armA=(k,l)=>k=='inf'?.45+l*2.3:k=='ranged'?1.55-l*.4:k=='push'||k=='log'?1.45:k=='lance'?1.35:.3;
function arm(c,sx,sy,k,l,L,w,col,f,hand=col){
  const a=armA(k,l),hx=sx+Math.sin(a)*L,hy=sy+Math.cos(a)*L;
  line(c,sx,sy,hx,hy,w,col);circ(c,hx,hy,w*.62,hand);
  if(k!='push')weapon(c,f,k,hx,hy,k=='inf'?.25-l*1.7:0);
}
function weapon(c,f,k,hx,hy,r){
  c.save();c.translate(hx,hy);c.rotate(r);
  if(k=='inf'){
    if(f==0){line(c,0,7,0,-20,3,'#5a3a1e');c.fillStyle=lg(c,0,-24,14,-6,'#e1e5ea','#868c95');c.beginPath();c.moveTo(0,-23);c.lineTo(14,-25);c.quadraticCurveTo(17,-14,12,-5);c.lineTo(0,-9);c.fill();line(c,2,-20,2,-11,1.2,'rgba(140,30,20,.7)')}
    if(f==1){c.fillStyle='#4f4b63';c.beginPath();c.moveTo(-2,5);c.lineTo(2,5);c.lineTo(5,-16);c.lineTo(-5,-16);c.fill();circ(c,0,-18,6,'#6b6782');for(const a of[0,1.2,2.4,3.6,4.8])poly(c,[Math.cos(a)*5,-18+Math.sin(a)*5,Math.cos(a+.3)*10,-18+Math.sin(a+.3)*10,Math.cos(a+.6)*5,-18+Math.sin(a+.6)*5],'#6b6782')}
    if(f==2){line(c,0,6,0,-24,2.8,'#1b1b1b');line(c,0,6,0,1,3.4,'#3a3a3a')}
    if(f==3){line(c,0,6,0,-26,1.6,'#9aa0a8');c.fillStyle='#1a1a1a';c.beginPath();c.roundRect(-3.5,-34,7,11,1.5);c.fill();c.fillStyle='rgba(140,200,255,.8)';c.fillRect(-2.5,-33,5,8)}
    if(f==4){c.fillStyle=lg(c,-4,0,4,0,'#a22633','#e43b44','#a22633');c.beginPath();c.roundRect(-4,-21,8,17,3);c.fill();c.fillStyle='#181425';c.fillRect(-2,-24,4,3);c.fillStyle='#ead4aa';c.fillRect(-3,-15,6,4);line(c,1,-23,6,-16,1.4,'#181425')}
    if(f==5){line(c,0,7,0,-24,1.6,'#3e2731');poly(c,[0,-26,-3.5,-6,0,-3,3.5,-6],'#3a4466');c.strokeStyle='#3e2731';c.lineWidth=1.6;c.beginPath();c.arc(-2,7,2,0,Math.PI);c.stroke()}
    if(f==6){line(c,0,6,0,-24,2,'#b86f50');c.fillStyle='#ffffff';c.fillRect(-11,-38,22,15);c.strokeStyle='#b55088';c.lineWidth=2;c.strokeRect(-11,-38,22,15);c.fillStyle='#b55088';c.fillRect(-7,-33,14,2);c.fillRect(-7,-29,9,2)}
    if(f==7){line(c,0,4,0,-10,2,'#b86f50');line(c,0,-10,-5,-20,2,'#b86f50');line(c,0,-10,5,-20,2,'#b86f50');line(c,5,-20,9,-12,.8,'#c0cbdc');poly(c,[7,-12,11,-12,9,-8],'#2ce8f5')}
    if(f==8){line(c,0,8,0,-20,2,'#b86f50');c.fillStyle='#8b9bb4';c.beginPath();c.moveTo(-4,-20);c.lineTo(4,-20);c.lineTo(3,-30);c.lineTo(0,-32);c.lineTo(-3,-30);c.fill();line(c,-3,8,3,8,2,'#b86f50')}
  }else if(k=='ranged'){
    if(f==0){c.strokeStyle='#6b4423';c.lineWidth=2.6;c.beginPath();c.arc(-2,0,14,-1.25,1.25);c.stroke();line(c,2.5,-13,2.5,13,.8,'#ddd');line(c,-14,0,8,0,1.4,'#4a3220');poly(c,[8,-2.5,13,0,8,2.5],'#bbb')}
    if(f==1)poly(c,[-4,-2,-1,-7,5,-6,6,0,2,4,-3,3],'#7d786d');
    if(f==2){c.fillStyle='#a8784a';c.beginPath();c.roundRect(-6,-9,13,10,1.5);c.fill();c.fillStyle='#fdfbf4';c.fillRect(-3,-7,7,3);line(c,7,-4,9,-2,.8,'#5a3a1e')}
    if(f==3){c.fillStyle='#f4f1ea';c.beginPath();c.moveTo(-3.5,-10);c.lineTo(3.5,-10);c.lineTo(2.6,1);c.lineTo(-2.6,1);c.fill();c.fillStyle='#8a5a34';c.fillRect(-3.2,-6,6.4,3);c.fillStyle='#e8e4da';c.fillRect(-4,-12,8,2.2)}
    if(f==4){c.fillStyle=lg(c,0,-4,0,4,'#e43b44','#a22633');c.beginPath();c.roundRect(-3,-4,16,8,3);c.fill();c.fillStyle='#181425';c.fillRect(-5,-2,2,4);line(c,13,0,19,-2,1.8,'#181425');c.fillStyle='#ead4aa';c.fillRect(3,-2,5,4)}
    if(f==5){c.fillStyle='#ffffff';c.fillRect(-4,-9,9,12);c.fillStyle='#e43b44';c.fillRect(-4,-5,9,3);c.fillStyle='#c0cbdc';c.fillRect(-2,-11,9,3)}
    if(f==6){c.fillStyle='#e43b44';c.fillRect(-1,-12,3,13);c.fillStyle='#181425';c.fillRect(-.5,-14,2,2);c.fillStyle='#ffffff';c.fillRect(-6,-6,5,7)}
    if(f==7){c.fillStyle='#63c74d';c.fillRect(-3,-9,6,9);c.fillStyle='#b86f50';c.fillRect(-2,-12,4,3);c.fillStyle='rgba(255,255,255,.6)';c.fillRect(-2,-8,1.5,6)}
    if(f==8){c.fillStyle='#0099db';c.fillRect(-5,-10,10,13);c.fillStyle='#ffffff';c.fillRect(-3,-7,6,3);c.fillStyle='#181425';c.fillRect(-5,-10,2,13)}
  }else if(k=='lance'){
    if(f==0){line(c,-10,0,30,0,2.6,'#5a3a1e');poly(c,[30,-3.5,39,0,30,3.5],'#c9ced6');line(c,-10,0,-14,-4,1.5,'#b33');line(c,-10,0,-14,4,1.5,'#b33')}
    if(f==1){line(c,-2,0,16,-2,3.4,'#3d3a4d');circ(c,16,-2,2.5,'#c2405a')}
    if(f==2){line(c,-2,0,18,-3,2.8,'#1b1b1b')}
    if(f==3){c.fillStyle='#1a1a1a';c.beginPath();c.roundRect(-1,-6,6,10,1.5);c.fill();c.fillStyle='rgba(140,200,255,.8)';c.fillRect(0,-5,4,7)}
    if(f==4){line(c,-10,0,34,0,2.4,'#b86f50');poly(c,[34,-2,40,0,34,2],'#c0cbdc');poly(c,[22,-1,33,-1,28,-8],'#ffffff');poly(c,[22,-1,28,-1,28,-8],'#e43b44')}
  }else if(k=='log'){
    c.fillStyle=lg(c,0,-7,0,7,'#9a6e44','#5d3f24');c.beginPath();c.roundRect(-18,-6,40,12,6);c.fill();
    c.strokeStyle='rgba(50,30,15,.5)';c.lineWidth=1;for(const x of[-8,4,14]){c.beginPath();c.moveTo(x,-5);c.lineTo(x+3,5);c.stroke()}
    c.fillStyle='#5b5f66';c.beginPath();c.roundRect(20,-7,7,14,3);c.fill();for(const y of[-5,0,5])poly(c,[27,y-2,32,y,27,y+2],'#9aa0a8');
  }
  c.restore();
}

// --- Orkowie: masywni, przygarbieni, wielka szczęka i kły ---
function orc(c,f,k,ph,mov,at,up,skin='#5f8f34',big=1.12){
  const l=lungeOf(at);c.save();c.scale(big,big);
  const sw=mov?Math.sin(ph)*.55:0,bob=mov?Math.abs(Math.cos(ph))*2:0,hip=-15-bob,lx=l*3,sy=hip-21;
  if(!up)for(const s of[-1,1]){const fx=Math.sin(sw*s)*9;line(c,0,hip,fx,-4,7.5,s>0?'#4a3220':'#5c3e27');c.fillStyle='#2b1d14';c.beginPath();c.ellipse(fx+2,-2.5,5.5,3,0,0,7);c.fill()}
  if(k!='log')line(c,-3+lx,sy+4,-7+lx-Math.sin(sw)*4,sy+19,6.5,shade(skin,-.32));
  c.fillStyle=lg(c,-12,0,14,0,shade(skin,-.38),skin,shade(skin,-.1));
  c.beginPath();c.moveTo(-12+lx,sy+1);c.quadraticCurveTo(lx,sy-5,14+lx,sy+1);c.lineTo(9+lx,hip);c.lineTo(-8+lx,hip);c.closePath();c.fill();
  c.strokeStyle=shade(skin,-.3);c.lineWidth=1;c.beginPath();c.moveTo(2+lx,sy+5);c.quadraticCurveTo(6+lx,sy+9,10+lx,sy+5);c.stroke();
  line(c,-10+lx,sy+2,8+lx,hip-3,3.2,'#5a3820');
  poly(c,[-9+lx,hip-4,10+lx,hip-4,8+lx,hip+8,2+lx,hip+4,-7+lx,hip+9],'#6e4426');
  circ(c,lx,hip-2,2.6,'#e9e2cf');circ(c,lx-.8,hip-2.6,.6,'#222');circ(c,lx+.8,hip-2.6,.6,'#222');
  // naramiennik na tylnym barku, żeby kolce nie udawały zębów
  c.fillStyle='#3d4046';c.beginPath();c.ellipse(-6+lx,sy+2,8,6,0,Math.PI,0);c.fill();
  for(const sx of[-11,-6,-1])poly(c,[sx-2+lx,sy-2,sx+lx,sy-9,sx+2+lx,sy-2],'#2a2c30');
  const hx=12+lx*1.4,hy=sy+1;
  poly(c,[hx-4,hy-6,hx-16,hy-14,hx-4,hy-1],shade(skin,-.05));poly(c,[hx-5,hy-5,hx-12,hy-10,hx-5,hy-2],shade(skin,-.3));
  c.fillStyle=lg(c,0,hy-12,0,hy+2,shade(skin,.2),skin);c.beginPath();c.ellipse(hx,hy-6,7,6.5,0,0,7);c.fill();
  c.fillStyle=shade(skin,-.1);c.beginPath();c.roundRect(hx-4,hy-3,15,10,[2,3,6,5]);c.fill();
  line(c,hx+1,hy+2,hx+10,hy+1.5,1.4,'rgba(30,20,10,.6)');
  poly(c,[hx+3,hy+3,hx+4.3,hy-2.5,hx+5.6,hy+3],'#f6f0dc');poly(c,[hx+7.6,hy+2.6,hx+8.8,hy-1.8,hx+10,hy+2.6],'#f6f0dc');
  circ(c,hx+9.5,hy-4,1,'rgba(30,20,10,.6)');
  line(c,hx-1,hy-10,hx+8,hy-7,3.2,shade(skin,-.55));
  const eg=c.createRadialGradient(hx+4.5,hy-6,0,hx+4.5,hy-6,4);eg.addColorStop(0,'rgba(255,90,40,.7)');eg.addColorStop(1,'rgba(255,90,40,0)');c.fillStyle=eg;c.fillRect(hx,hy-10,9,8);
  circ(c,hx+4.5,hy-6,1.6,'#ff4a1a');
  for(let i=0;i<4;i++)poly(c,[hx-6+i*3,hy-11,hx-5+i*3.2,hy-19+i*.6,hx-3+i*3,hy-12],'#211b17');
  arm(c,4+lx,sy+6,k,l,15,7,skin,f);
  c.restore();
}
// --- Kitowcy: chudzi, z szarej gliny, grudkowata głowa bez twarzy ---
function putty(c,f,k,ph,mov,at,up){
  const l=lungeOf(at),[skin,dk]={inf:['#8f8ba3','#5e5a72'],ranged:['#a8957a','#6e5d48'],lance:['#7f9aa8','#4f6672']}[k]||['#8f8ba3','#5e5a72'];
  const sw=mov?Math.sin(ph)*.7:0,bob=mov?Math.abs(Math.cos(ph))*1.6:0,hip=-22-bob,wob=Math.sin(ph*2.3)*1.3,lx=l*4,sy=hip-22;
  if(!up)for(const s of[-1,1]){const kx=Math.sin(sw*s)*6,fx=Math.sin(sw*s)*11,col=s>0?dk:shade(skin,-.2);line(c,0,hip,kx+2,hip/2,3.6,col);line(c,kx+2,hip/2,fx,-1.5,3.6,col);line(c,fx,-1.5,fx+4,-1.5,3,dk)}
  if(k!='push')line(c,-1+lx,sy+3,-4+lx-Math.sin(sw)*6,sy+23,3.2,dk);
  c.fillStyle=lg(c,-7,0,7,0,dk,skin,shade(skin,-.15));
  c.beginPath();c.moveTo(-4,hip);c.bezierCurveTo(-8+wob,hip-10,-7+lx,sy+5,-5+lx,sy);c.quadraticCurveTo(1+lx,sy-3,6+lx,sy);c.bezierCurveTo(8+lx,sy+8,6-wob,hip-8,4,hip);c.closePath();c.fill();
  for(const[dx,dy]of[[-2,6],[2,12],[-3,16],[3,4],[0,19]])circ(c,dx+lx*.6,sy+dy,1.1,'rgba(60,55,80,.45)');
  c.fillStyle='#c9ccd6';c.fillRect(-5,hip-4,10,3);circ(c,0,hip-2.5,2.6,'#eef0f6');
  const hx=2+lx*1.3,hy=sy-9;
  for(const[dx,dy,r]of[[-3,-3,4.5],[2,-6,5],[5,-1,4],[-1,1,5.5],[3,2,4.5]])circ(c,hx+dx+wob*.3,hy+dy,r,skin);
  circ(c,hx-1,hy-6,2.4,'rgba(255,255,255,.14)');
  c.fillStyle='#14121c';c.beginPath();c.ellipse(hx+3,hy-1,1.7,2.6,.2,0,7);c.fill();c.beginPath();c.ellipse(hx+6.4,hy-.4,1.2,2.1,.2,0,7);c.fill();
  for(const dx of[-3,0])line(c,hx+dx,hy-8,hx+dx+1,hy+4,1,'rgba(40,35,55,.45)');
  if(k=='inf'){c.fillStyle=lg(c,0,hy-14,0,hy-5,'#8b9bb4','#3a4466');c.beginPath();c.ellipse(hx+1,hy-6,8,6,0,Math.PI,0);c.fill();c.fillStyle='#262b44';c.fillRect(hx-8,hy-7,18,2);circ(c,hx+1,hy-12,1.4,'#c0cbdc')} // garnek zamiast hełmu
  if(k=='ranged'){c.fillStyle='#733e39';c.beginPath();c.roundRect(-9+lx*.5,hip-12,7,9,2);c.fill();line(c,-6+lx*.5,hip-12,4+lx,sy+1,1.2,'#3e2731'); // torba na kamienie
    c.fillStyle='#e43b44';c.fillRect(-5+lx,sy-2,12,3.5);poly(c,[-4+lx,sy,-11+lx,sy+7+wob,-7+lx,sy+9+wob],'#e43b44');c.fillStyle='#ffffff';c.fillRect(-2+lx,sy-1,2,1.5);c.fillRect(3+lx,sy-1,2,1.5)} // szalik
  arm(c,4+lx,sy+2,k,l,19,3.4,skin,f,dk);
}
// --- Komitet: zomowcy, starzy ubecy, ormowcy ---
function kod(c,f,k,ph,mov,at,up){
  const l=lungeOf(at),look=k=='inf'?'zomo':k=='ranged'?'ubek':'ormo';
  const P={zomo:{coat:'#4d5a66',pants:'#3e4852',skin:'#f0c4a0'},ubek:{coat:'#7a7262',pants:'#4a463e',skin:'#e8bf9c'},ormo:{coat:'#6e5a44',pants:'#4a4b53',skin:'#efc29e'}}[look];
  const sw=mov?Math.sin(ph)*.5:0,bob=mov?Math.abs(Math.cos(ph))*1.3:0,hip=-17-bob,lx=l*2.5,sy=hip-17;
  if(!up)for(const s of[-1,1]){const fx=Math.sin(sw*s)*8;line(c,0,hip,fx,-3,5,s>0?shade(P.pants,-.15):P.pants);c.fillStyle='#141414';c.beginPath();c.roundRect(fx-2.5,-5,8,4.5,[2,3,1,1]);c.fill()}
  if(look=='zomo'){ // tarcza na tylnym ramieniu
    c.save();c.translate(-7+lx*.5,sy+4);c.fillStyle='rgba(200,220,235,.38)';c.strokeStyle='rgba(235,242,250,.85)';c.lineWidth=1.2;c.beginPath();c.roundRect(-6,-4,12,28,3);c.fill();c.stroke();
    c.fillStyle='#ffffff';c.fillRect(-3,3,6,2);c.restore();
  }else line(c,-2+lx,sy+3,-5+lx-Math.sin(sw)*4,sy+16,5,shade(P.coat,-.25));
  const tail=look=='ubek'?10:3;
  c.fillStyle=lg(c,-8,0,9,0,shade(P.coat,-.25),P.coat,shade(P.coat,-.1));
  c.beginPath();c.moveTo(-7+lx,sy);c.lineTo(7+lx,sy);c.lineTo(8+lx*.5+tail*.2,hip+tail);c.lineTo(-8+lx*.5-tail*.2,hip+tail);c.closePath();c.fill();
  if(look=='zomo'){c.fillStyle='#2b2f35';c.fillRect(-7+lx,hip-3,14,3);c.fillStyle='#c9b26a';c.fillRect(lx-1.5,hip-3,3,3)}
  if(look=='ubek'){line(c,-7+lx*.5,hip-2,8+lx*.5,hip-2,2,shade(P.coat,-.3));poly(c,[-2+lx,sy,4+lx,sy,1+lx,sy+9],shade(P.coat,-.3));poly(c,[lx,sy,2+lx,sy,1+lx,sy+7],'#8a1f1f')}
  if(look=='ormo'){c.fillStyle='#fff';c.fillRect(-1+lx,sy+5,6,5);c.fillStyle='#c0392b';c.fillRect(-1+lx,sy+7.5,6,2.5)}
  const hx=2+lx*1.2,hy=sy-8;
  c.fillStyle=lg(c,0,hy-7,0,hy+6,shade(P.skin,.12),P.skin);c.beginPath();c.arc(hx,hy,6.3,0,7);c.fill();
  if(look=='zomo'){ // biały kask z przyłbicą
    c.fillStyle=lg(c,0,hy-12,0,hy,'#f4f4f0','#c3c7cc');c.beginPath();c.arc(hx,hy-.5,7.8,Math.PI,Math.PI*2);c.lineTo(hx+8.5,hy+.5);c.lineTo(hx-8.5,hy+.5);c.fill();
    c.fillStyle='rgba(170,210,240,.5)';c.beginPath();c.roundRect(hx+1,hy-1.5,8,9,[1,3,3,1]);c.fill();c.strokeStyle='rgba(240,250,255,.85)';c.lineWidth=.8;c.stroke();
    circ(c,hx+3.6,hy+1,.9,'#222');
  }else if(look=='ubek'){ // kapelusz, ciemne okulary, wąs
    c.fillStyle='#4a4038';c.beginPath();c.ellipse(hx,hy-5,10,2.4,0,0,7);c.fill();c.beginPath();c.roundRect(hx-6,hy-12,12,7,[3,3,0,0]);c.fill();c.fillStyle='#1d1a17';c.fillRect(hx-6,hy-7,12,1.6);
    c.fillStyle='#111';c.beginPath();c.roundRect(hx+1.5,hy-2,6.5,2.8,1.2);c.fill();line(c,hx+1.5,hy-1,hx-3,hy-2,.9,'#111');
    c.fillStyle='#3a2c22';c.beginPath();c.moveTo(hx+2,hy+2.6);c.quadraticCurveTo(hx+5,hy+1.4,hx+8,hy+2.6);c.lineTo(hx+7,hy+4);c.quadraticCurveTo(hx+5,hy+3,hx+3,hy+4);c.fill();
  }else{ // kaszkiet i wąs
    c.fillStyle='#4a4540';c.beginPath();c.ellipse(hx-.5,hy-5,7,3.6,0,Math.PI,0);c.fill();c.beginPath();c.ellipse(hx+5,hy-4.6,5,1.6,.1,0,7);c.fill();
    circ(c,hx+3.6,hy-1,.9,'#222');c.fillStyle='#5a3a26';c.fillRect(hx+2.5,hy+2.2,5,1.6);
  }
  if(look!='zomo')poly(c,[hx+6,hy-.5,hx+7.6,hy+1.5,hx+6,hy+2],shade(P.skin,-.15));
  arm(c,3+lx,sy+2,k,l,13,4.8,P.coat,f,P.skin);
}
// --- Eurokołhoźnicy: hipsterzy i klientki kawiarni sieciówki ---
function hip(c,f,k,ph,mov,at,up){
  const l=lungeOf(at),girl=k=='ranged',skin=girl?'#f2cfb0':'#e9bf98';
  const coat=girl?'#d8c3a0':'#c9a03a',pants=girl?'#6f8fb8':'#2c3440';
  const sw=mov?Math.sin(ph)*.55:0,bob=mov?Math.abs(Math.cos(ph))*1.3:0,hip=-18-bob,lx=l*2.5,sy=hip-17;
  if(girl){c.fillStyle='#6b4226';c.beginPath();c.moveTo(-3+lx,sy-14);c.quadraticCurveTo(-10+lx-sw*3,sy+2,-7+lx-sw*4,sy+12);c.lineTo(-1+lx,sy+4);c.fill()} // długie włosy
  if(!up)for(const s of[-1,1]){const fx=Math.sin(sw*s)*8;line(c,0,hip,fx,-3,3.8,s>0?shade(pants,-.2):pants);c.fillStyle=girl?'#5a3a26':'#f4f4f2';c.beginPath();c.roundRect(fx-2.5,-4.5,8,4,[2,3,1,1]);c.fill();if(!girl)line(c,fx-2,-1,fx+5,-1,1,'#d0d0d0')}
  if(!girl){c.fillStyle='#d9ccb0';c.beginPath();c.roundRect(-11+lx*.5,sy+5,8,11,2);c.fill();line(c,-7+lx*.5,sy+5,-1+lx,sy,1.2,'#bfae8a')} // torba z płótna
  if(k!='lance')line(c,-2+lx,sy+3,-5+lx-Math.sin(sw)*4,sy+16,4.2,shade(coat,-.25));
  const tail=girl?11:2;
  c.fillStyle=lg(c,-8,0,9,0,shade(coat,-.25),coat,shade(coat,-.1));
  c.beginPath();c.moveTo(-6.5+lx,sy);c.lineTo(6.5+lx,sy);c.lineTo(7+lx*.5+tail*.25,hip+tail);c.lineTo(-7+lx*.5-tail*.25,hip+tail);c.closePath();c.fill();
  if(girl){line(c,-7+lx*.5,hip-2,8+lx*.5,hip-2,2,shade(coat,-.3));poly(c,[-1+lx,sy,4+lx,sy,1.5+lx,sy+8],shade(coat,-.2))}
  else{c.fillStyle='#f4f1ea';c.fillRect(-1.5+lx,sy,5,hip-sy);for(const y of[4,9,14])circ(c,-2.5+lx,sy+y,.9,'#7a5a20')}
  const hx=2+lx*1.2,hy=sy-8;
  c.fillStyle=lg(c,0,hy-7,0,hy+6,shade(skin,.12),skin);c.beginPath();c.arc(hx,hy,6.2,0,7);c.fill();
  if(girl){ // grzywka, okulary przeciwsłoneczne na głowie
    c.fillStyle='#6b4226';c.beginPath();c.arc(hx-.5,hy-1,6.8,Math.PI*.95,Math.PI*1.9);c.fill();
    c.fillStyle='#1a1a1a';c.beginPath();c.roundRect(hx-2,hy-7.5,9,2.2,1);c.fill();
    circ(c,hx+3.6,hy-.5,.9,'#222');circ(c,hx+4.5,hy+2,1.6,'rgba(230,110,110,.4)');line(c,hx+3.2,hy+3.4,hx+5.4,hy+3.2,.9,'#b0505a');
  }else{ // kok, broda, grube oprawki
    c.fillStyle='#3b2a1c';c.beginPath();c.arc(hx-1,hy-1,6.6,Math.PI*.9,Math.PI*1.75);c.fill();circ(c,hx-4,hy-8,3.2,'#3b2a1c');
    c.beginPath();c.moveTo(hx-3,hy+1);c.quadraticCurveTo(hx-2,hy+11,hx+4,hy+10);c.quadraticCurveTo(hx+8,hy+8,hx+7,hy+1);c.lineTo(hx+4,hy+3);c.lineTo(hx,hy+3);c.fill();
    c.strokeStyle='#111';c.lineWidth=1.3;c.beginPath();c.roundRect(hx+1.5,hy-2.6,6,4,1);c.stroke();line(c,hx+1.5,hy-1,hx-3,hy-1.6,1.1,'#111');circ(c,hx+4.4,hy-.6,.8,'#222');
  }
  poly(c,[hx+6,hy-.5,hx+7.4,hy+1.5,hx+6,hy+2],shade(skin,-.15));
  arm(c,3+lx,sy+2,k,l,13,4.2,coat,f,skin);
}
// --- Front Gaśnicowy: panowie w garniturach z gaśnicami, ochotnicy w hełmach, husaria ---
function gas(c,f,k,ph,mov,at,up){
  const l=lungeOf(at),hus=k=='lance',vol=k=='ranged',skin='#efc4a0';
  const suit=hus?'#8b9bb4':vol?'#3e2731':'#262b44',pants=vol?'#3e2731':'#181425';
  const sw=mov?Math.sin(ph)*.5:0,bob=mov?Math.abs(Math.cos(ph))*1.3:0,hip=-17-bob,lx=l*2.5,sy=hip-17;
  if(!up)for(const s of[-1,1]){const fx=Math.sin(sw*s)*8;line(c,0,hip,fx,-3,4.6,s>0?shade(pants,-.1):pants);c.fillStyle='#0e0c14';c.beginPath();c.roundRect(fx-2.5,-5,8,4.5,[2,3,1,1]);c.fill()}
  if(hus){ // skrzydła husarskie
    c.strokeStyle='#733e39';c.lineWidth=2.2;c.beginPath();c.moveTo(-5,sy+8);c.quadraticCurveTo(-16,sy-12,-5,sy-30);c.stroke();
    for(let i=0;i<8;i++){const a=i/7,px=-5-Math.sin(a*Math.PI)*11,py=sy+8-a*38;poly(c,[px,py,px-7,py-2,px-1,py-5],i%2?'#ffffff':'#c0cbdc')}
  }
  if(k!='push')line(c,-2+lx,sy+3,-5+lx-Math.sin(sw)*4,sy+16,5,shade(suit,-.25));
  c.fillStyle=lg(c,-8,0,9,0,shade(suit,-.25),suit,shade(suit,-.1));
  c.beginPath();c.moveTo(-7+lx,sy);c.lineTo(7+lx,sy);c.lineTo(8+lx*.5,hip+3);c.lineTo(-8+lx*.5,hip+3);c.closePath();c.fill();
  if(hus){line(c,-5+lx,sy+4,4+lx,sy+12,1.2,'#ffffff');c.fillStyle='#a22633';c.fillRect(-7+lx,hip-3,15,3)}
  else{poly(c,[-2+lx,sy,4+lx,sy,1+lx,sy+8],'#ffffff');poly(c,[lx,sy+1,2+lx,sy+1,2.6+lx,sy+10,1+lx,sy+12,-.6+lx,sy+10],'#e43b44')}
  if(vol){c.fillStyle='#fee761';c.fillRect(-7+lx,sy+12,15,2);c.fillRect(-7+lx,hip-1,15,2)}
  const hx=2+lx*1.2,hy=sy-8;
  c.fillStyle=lg(c,0,hy-7,0,hy+6,shade(skin,.12),skin);c.beginPath();c.arc(hx,hy,6.3,0,7);c.fill();
  c.fillStyle='#5a4a42';c.beginPath();c.moveTo(hx-5,hy+1);c.quadraticCurveTo(hx+1,hy+10,hx+6.5,hy+2);c.lineTo(hx+5,hy+4.5);c.quadraticCurveTo(hx+1,hy+6.5,hx-3,hy+3);c.fill(); // krótka broda
  if(vol){c.fillStyle='#feae34';c.beginPath();c.ellipse(hx,hy-4.5,10,2.4,0,0,7);c.fill();c.beginPath();c.arc(hx,hy-4.5,6.4,Math.PI,0);c.fill();line(c,hx-4,hy-10,hx+4,hy-10.5,2,'#d77643')}
  else if(hus){c.fillStyle='#c0cbdc';c.beginPath();c.arc(hx,hy-3,7,Math.PI,0);c.fill();line(c,hx+4,hy-3,hx+5,hy+3,1.4,'#8b9bb4');line(c,hx-1,hy-10,hx-5,hy-16,2,'#e43b44')}
  else{c.fillStyle='#3e2731';c.beginPath();c.arc(hx-.5,hy-1.5,6.6,Math.PI*1.05,Math.PI*1.9);c.fill();c.fillRect(hx-6,hy-4,2,5)}
  c.strokeStyle='#181425';c.lineWidth=.9;c.beginPath();c.arc(hx+3.4,hy-.8,2.2,0,7);c.stroke();circ(c,hx+3.4,hy-.8,.8,'#181425');
  line(c,hx+1.5,hy-3.6,hx+5.5,hy-2.6,1.3,'#3e2731');
  poly(c,[hx+6,hy-.5,hx+7.6,hy+1.5,hx+6,hy+2],shade(skin,-.15));
  arm(c,3+lx,sy+2,k,l,13,4.8,suit,f,skin);
}
// --- Pisiory: mocherowe berety i działacze w garniturach ---
function pis(c,f,k,ph,mov,at,up){
  const l=lungeOf(at),lady=k=='inf',skin=lady?'#f2cfb0':'#efc29e';
  const coat=lady?'#c28569':'#262b44',pants=lady?'#e4a672':'#181425';
  const sw=mov?Math.sin(ph)*(lady?.35:.5):0,bob=mov?Math.abs(Math.cos(ph))*1.1:0,hip=(lady?-15:-17)-bob,lx=l*2.5,sy=hip-(lady?15:17);
  if(!up)for(const s of[-1,1]){const fx=Math.sin(sw*s)*7;line(c,0,hip,fx,-3,lady?3.6:4.6,s>0?shade(pants,-.15):pants);c.fillStyle='#181425';c.beginPath();c.roundRect(fx-2.5,-5,7,4.5,[2,3,1,1]);c.fill()}
  if(lady){line(c,-6+lx,sy+4,-8+lx,sy+12,1,'#3e2731');c.fillStyle='#733e39';c.beginPath();c.roundRect(-12+lx,sy+11,8,7,2);c.fill()} // torebka
  if(k!='push')line(c,-2+lx,sy+3,-5+lx-Math.sin(sw)*4,sy+15,4.8,shade(coat,-.25));
  const tail=lady?8:3;
  c.fillStyle=lg(c,-8,0,9,0,shade(coat,-.25),coat,shade(coat,-.1));
  c.beginPath();c.moveTo(-7+lx,sy);c.lineTo(7+lx,sy);c.lineTo(9+lx*.5,hip+tail);c.lineTo(-9+lx*.5,hip+tail);c.closePath();c.fill();
  if(lady){for(const y of[4,9,14])circ(c,3+lx,sy+y,1,'#3e2731');c.fillStyle='#e8b796';c.fillRect(-6+lx,sy-1,12,3)}
  else{poly(c,[-2+lx,sy,4+lx,sy,1+lx,sy+8],'#ffffff');circ(c,-3.5+lx,sy+5,2,'#ffffff');circ(c,-3.5+lx,sy+5,1,'#e43b44')}
  const hx=2+lx*1.2,hy=sy-8;
  c.fillStyle=lg(c,0,hy-7,0,hy+6,shade(skin,.12),skin);c.beginPath();c.arc(hx,hy,6.2,0,7);c.fill();
  if(lady){ // siwy kok i moherowy beret
    c.fillStyle='#c0cbdc';c.beginPath();c.arc(hx-1,hy,6.6,Math.PI*.6,Math.PI*1.4);c.fill();circ(c,hx-6,hy+1,2.6,'#c0cbdc');
    c.fillStyle='#a22633';c.beginPath();c.ellipse(hx,hy-5,9,4.4,-.12,0,7);c.fill();
    for(let i=0;i<10;i++){const a=i/10*Math.PI*2;circ(c,hx+Math.cos(a)*8.5,hy-5+Math.sin(a)*4,1.7,i%2?'#be4a2f':'#a22633')}
    line(c,hx,hy-9,hx+1,hy-12,1.6,'#a22633');circ(c,hx+4.5,hy+2.2,1.5,'rgba(246,117,122,.6)');
  }else{c.fillStyle='#5a6988';c.beginPath();c.arc(hx-.5,hy-1.5,6.6,Math.PI*1.05,Math.PI*1.9);c.fill();c.fillRect(hx-6,hy-4,2,5)}
  c.strokeStyle='#181425';c.lineWidth=.9;c.beginPath();c.arc(hx+3.4,hy-.8,2.2,0,7);c.stroke();circ(c,hx+3.4,hy-.8,.8,'#181425');
  poly(c,[hx+6,hy-.5,hx+7.6,hy+1.5,hx+6,hy+2],shade(skin,-.15));line(c,hx+3,hy+3.5,hx+5.5,hy+3.6,.9,'#733e39');
  arm(c,3+lx,sy+2,k,l,lady?12:13,lady?4.2:4.8,coat,f,skin);
}
// --- Feminazistki: aktywistki, korektorki i rowerzystki ---
function fem(c,f,k,ph,mov,at,up){
  const l=lungeOf(at),cor=k=='ranged',bik=k=='lance',skin='#f2cfb0';
  const top=cor?'#e8b796':bik?'#68386c':'#4f6fa8',pants=cor?'#3e2731':'#181425';
  const sw=mov?Math.sin(ph)*.55:0,bob=mov?Math.abs(Math.cos(ph))*1.3:0,hip=-17-bob,lx=l*2.5,sy=hip-16;
  if(!up)for(const s of[-1,1]){const fx=Math.sin(sw*s)*8;line(c,0,hip,fx,-3,4,s>0?shade(pants,-.1):pants);c.fillStyle=cor?'#733e39':'#262b44';c.beginPath();c.roundRect(fx-2.5,-6,8,5.5,[2,3,1,1]);c.fill()}
  if(k!='push')line(c,-2+lx,sy+3,-5+lx-Math.sin(sw)*4,sy+15,4.4,shade(top,-.25));
  c.fillStyle=lg(c,-8,0,9,0,shade(top,-.25),top,shade(top,-.1));
  c.beginPath();c.moveTo(-7+lx,sy);c.lineTo(7+lx,sy);c.lineTo(8+lx*.5,hip+(cor?4:1));c.lineTo(-8+lx*.5,hip+(cor?4:1));c.closePath();c.fill();
  if(!cor&&!bik){circ(c,-3+lx,sy+6,1.8,'#fee761');c.fillStyle='#b55088';c.fillRect(1+lx,sy+9,4,3)} // naszywki
  if(cor){for(let y=3;y<16;y+=3)line(c,-6+lx,sy+y,6+lx,sy+y,.6,'rgba(115,62,57,.4)')}
  const hx=2+lx*1.2,hy=sy-8;
  c.fillStyle=lg(c,0,hy-7,0,hy+6,shade(skin,.12),skin);c.beginPath();c.arc(hx,hy,6.2,0,7);c.fill();
  if(cor){ // kok z ołówkiem i wielkie okulary
    c.fillStyle='#733e39';c.beginPath();c.arc(hx-.5,hy-1,6.6,Math.PI*.95,Math.PI*1.95);c.fill();circ(c,hx-3,hy-8,3.6,'#733e39');line(c,hx-8,hy-11,hx+1,hy-6,1.4,'#fee761');
    c.strokeStyle='#181425';c.lineWidth=1.2;c.beginPath();c.arc(hx+3.6,hy-.6,3,0,7);c.stroke();circ(c,hx+3.6,hy-.6,.9,'#181425');
  }else if(bik){c.fillStyle='#63c74d';c.beginPath();c.arc(hx,hy-2,7.4,Math.PI,0);c.fill();c.fillRect(hx-7.4,hy-2.5,15,2);circ(c,hx+3.6,hy-.6,.9,'#181425')}
  else{ // fioletowy undercut
    c.fillStyle='#b55088';c.beginPath();c.moveTo(hx-5,hy-4);c.quadraticCurveTo(hx,hy-12,hx+7,hy-5);c.lineTo(hx+3,hy-4);c.lineTo(hx-1,hy-6);c.fill();
    c.fillStyle='#8b9bb4';c.fillRect(hx-6,hy-4,3,5);circ(c,hx+3.6,hy-.6,.9,'#181425');circ(c,hx+6.4,hy+1.6,.7,'#c0cbdc');
  }
  poly(c,[hx+6,hy-.5,hx+7.4,hy+1.5,hx+6,hy+2],shade(skin,-.15));line(c,hx+3,hy+3.4,hx+5.4,hy+3.2,.9,'#be4a2f');
  arm(c,3+lx,sy+2,k,l,13,4.4,top,f,skin);
}
// --- Foliarze: czapki z folii, olejki, wahadełka ---
function fol(c,f,k,ph,mov,at,up){
  const l=lungeOf(at),her=k=='ranged',skin='#efc29e';
  const top=her?'#3e8948':'#265c42',pants=her?'#3e8948':'#5a6988';
  const sw=mov?Math.sin(ph)*.55:0,bob=mov?Math.abs(Math.cos(ph))*1.3:0,hip=-17-bob,lx=l*2.5,sy=hip-16;
  if(!up)for(const s of[-1,1]){const fx=Math.sin(sw*s)*8;line(c,0,hip,fx,-3,4,s>0?shade(pants,-.1):pants);c.fillStyle='#733e39';c.beginPath();c.roundRect(fx-2.5,-6,8,5.5,[2,3,1,1]);c.fill()}
  if(k!='push')line(c,-2+lx,sy+3,-5+lx-Math.sin(sw)*4,sy+15,4.6,shade(top,-.25));
  c.fillStyle=lg(c,-8,0,9,0,shade(top,-.25),top,shade(top,-.1));
  c.beginPath();c.moveTo(-7+lx,sy);c.lineTo(7+lx,sy);c.lineTo((her?10:8)+lx*.5,hip+(her?8:2));c.lineTo((her?-10:-8)+lx*.5,hip+(her?8:2));c.closePath();c.fill();
  if(her){for(const[ox,oy]of[[-4,6],[3,10],[-2,14]])circ(c,ox+lx,sy+oy,1.4,'#fee761')} // kwiatki na sukience
  else{c.fillStyle='#feae34';c.fillRect(-6+lx,sy+8,12,2);c.fillStyle='#181425';c.fillRect(-2+lx,sy+2,4,4)} // kieszenie parki
  const hx=2+lx*1.2,hy=sy-8;
  c.fillStyle=lg(c,0,hy-7,0,hy+6,shade(skin,.12),skin);c.beginPath();c.arc(hx,hy,6.2,0,7);c.fill();
  if(her){ // długie włosy z wiankiem
    c.fillStyle='#feae34';c.beginPath();c.arc(hx-.5,hy-1,6.8,Math.PI*.8,Math.PI*1.95);c.fill();c.fillRect(hx-7,hy-2,4,12);
    for(let i=0;i<4;i++)circ(c,hx-5+i*3.4,hy-6.5,1.5,i%2?'#e43b44':'#ffffff');
  }else{ // czapka z folii i siwa broda
    c.fillStyle='#c0cbdc';c.beginPath();c.moveTo(hx-7.5,hy-2);c.lineTo(hx+1,hy-17);c.lineTo(hx+7.5,hy-2);c.fill();
    c.fillStyle='#ffffff';c.beginPath();c.moveTo(hx-2,hy-4);c.lineTo(hx+1,hy-14);c.lineTo(hx+1,hy-4);c.fill();
    c.fillStyle='#8b9bb4';c.fillRect(hx-7.5,hy-3,15,2);
    c.fillStyle='#c0cbdc';c.beginPath();c.moveTo(hx-1,hy+1);c.quadraticCurveTo(hx+3,hy+11,hx+7,hy+2);c.fill();
  }
  circ(c,hx+3.6,hy-.6,1.1,'#181425');circ(c,hx+3.9,hy-.9,.4,'#ffffff'); // szeroko otwarte oko
  poly(c,[hx+6,hy-.5,hx+7.4,hy+1.5,hx+6,hy+2],shade(skin,-.15));if(her)line(c,hx+3,hy+3.4,hx+5.4,hy+3.2,.9,'#be4a2f');
  arm(c,3+lx,sy+2,k,l,13,4.6,top,f,skin);
}
// --- Januszex: pracownik w kamizelce, księgowa z segregatorem ---
function jan(c,f,k,ph,mov,at,up){
  const l=lungeOf(at),acc=k=='ranged',skin='#efc29e';
  const top=acc?'#a22633':'#8b9bb4',pants=acc?'#262b44':'#3a4466';
  const sw=mov?Math.sin(ph)*.55:0,bob=mov?Math.abs(Math.cos(ph))*1.3:0,hip=-17-bob,lx=l*2.5,sy=hip-16;
  if(!up)for(const s of[-1,1]){const fx=Math.sin(sw*s)*8;line(c,0,hip,fx,-3,4,s>0?shade(pants,-.1):pants);c.fillStyle=acc?'#181425':'#733e39';c.beginPath();c.roundRect(fx-2.5,-6,8,5.5,[2,3,1,1]);c.fill()}
  if(k!='push')line(c,-2+lx,sy+3,-5+lx-Math.sin(sw)*4,sy+15,4.6,shade(top,-.25));
  c.fillStyle=lg(c,-8,0,9,0,shade(top,-.25),top,shade(top,-.1));
  c.beginPath();c.moveTo(-7+lx,sy);c.lineTo(7+lx,sy);c.lineTo(8+lx*.5,hip+(acc?4:1));c.lineTo(-8+lx*.5,hip+(acc?4:1));c.closePath();c.fill();
  if(acc){c.fillStyle='#ffffff';c.fillRect(-2+lx,sy,4,5)} // kołnierzyk bluzki
  else{c.fillStyle='#f77622';c.fillRect(-7+lx,sy+1,5,15);c.fillRect(2+lx,sy+1,5,15);c.fillStyle='#fee761';c.fillRect(-7+lx,sy+9,14,2)} // kamizelka odblaskowa
  const hx=2+lx*1.2,hy=sy-8;
  c.fillStyle=lg(c,0,hy-7,0,hy+6,shade(skin,.12),skin);c.beginPath();c.arc(hx,hy,6.2,0,7);c.fill();
  if(acc){ // trwała ondulacja i okulary na łańcuszku
    c.fillStyle='#b55088';for(const[ox,oy]of[[-5,-4],[-2,-6],[2,-6],[-6,0],[5,-4]])circ(c,hx+ox,hy+oy,3.2,'#b55088');
    c.strokeStyle='#181425';c.lineWidth=1;c.strokeRect(hx+1.6,hy-2.4,4,3);circ(c,hx+3.6,hy-.9,.8,'#181425');line(c,hx+1.6,hy,hx-2,hy+6,.6,'#feae34');
  }else{ // czapka z daszkiem i wąs
    c.fillStyle='#e43b44';c.beginPath();c.arc(hx,hy-2,6.8,Math.PI,0);c.fill();c.fillRect(hx,hy-3,10,2);
    circ(c,hx+3.6,hy-.6,.9,'#181425');c.fillStyle='#733e39';c.fillRect(hx+2,hy+2.4,6,2);
  }
  poly(c,[hx+6,hy-.5,hx+7.4,hy+1.5,hx+6,hy+2],shade(skin,-.15));if(acc)line(c,hx+3,hy+3.6,hx+5.4,hy+3.4,.9,'#be4a2f');
  arm(c,3+lx,sy+2,k,l,13,4.6,top,f,skin);
}
const FIG=[orc,putty,kod,hip,gas,pis,fem,fol,jan];

function mount(c,f,ph,mov){
  const leg=mov?Math.sin(ph)*.5:0,rot=ph*1.3;
  if(f==0){ // dzik bojowy
    for(const[lx,o]of[[-11,0],[-6,Math.PI],[9,Math.PI],[14,0]])line(c,lx,-12,lx+Math.sin(leg+o)*5,-1,3.6,'#3e2b1f');
    c.fillStyle=lg(c,0,-30,0,-8,'#7a5236','#4b3122');c.beginPath();c.ellipse(0,-18,21,11,0,0,7);c.fill();
    c.beginPath();c.moveTo(15,-26);c.quadraticCurveTo(31,-22,30,-12);c.lineTo(16,-10);c.fill();
    poly(c,[27,-12,32,-18,29,-20,26,-14],'#f4efe0');circ(c,23,-21,1.5,'#ff5030');
    for(let i=-14;i<12;i+=4)poly(c,[i,-27,i+2,-33,i+4,-27],'#2e1e15');
    c.fillStyle='#7a2a1a';c.beginPath();c.roundRect(-9,-30,16,6,2);c.fill();
  }else if(f==1){ // motorynka
    wheel(c,-13,-7,7,rot,'#333','#111');wheel(c,15,-7,7,rot,'#333','#111');
    poly(c,[-14,-12,10,-12,17,-20,13,-22,6,-16,-12,-17],'#4b4a55');
    c.fillStyle=FAC[1].col;c.beginPath();c.roundRect(-6,-21,14,7,3);c.fill();line(c,13,-22,10,-30,2,'#222');
    circ(c,19,-18,2.2,'#ffe9a0');
  }else if(f==2){ // WSK z koszem
    c.fillStyle=lg(c,0,-20,0,-6,'#5d6b52','#3c4636');c.beginPath();c.roundRect(-27,-18,16,9,[5,2,2,5]);c.fill();wheel(c,-20,-6,5,rot,'#333','#111');
    wheel(c,-8,-7,7,rot,'#333','#111');wheel(c,17,-7,7,rot,'#333','#111');
    poly(c,[-10,-12,12,-12,18,-19,14,-21,8,-16,-8,-17],'#3a3a3a');
    c.fillStyle='#7a2626';c.beginPath();c.ellipse(4,-18,7,4,0,0,7);c.fill();c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.ellipse(2,-19.5,3,1.2,0,0,7);c.fill();
    line(c,14,-21,11,-29,2,'#222');circ(c,19,-19,2.6,'#ffe9a0');line(c,-10,-9,-15,-11,2,'#999');
  }else if(f==3){ // hulajnoga elektryczna
    wheel(c,-14,-4,4,rot,'#333','#111');wheel(c,16,-4,4,rot,'#333','#111');
    c.fillStyle='#2a2d33';c.beginPath();c.roundRect(-16,-9,30,4,2);c.fill();c.fillStyle='#4adfa0';c.fillRect(-12,-6,20,1);
    line(c,13,-8,18,-40,2.6,'#2a2d33');line(c,14,-40,22,-41,2.6,'#2a2d33');circ(c,18.5,-30,1.6,'#e8f8ff');
  }else if(f==4){ // koń husarski
    for(const[lx,o]of[[-12,0],[-7,Math.PI],[9,Math.PI],[14,0]])line(c,lx,-14,lx+Math.sin(leg+o)*5,-1,3.4,'#c0cbdc');
    c.fillStyle=lg(c,0,-30,0,-10,'#ffffff','#c0cbdc');c.beginPath();c.ellipse(0,-20,20,9,0,0,7);c.fill();
    poly(c,[12,-25,21,-42,28,-40,20,-20],'#ffffff');
    c.save();c.translate(24,-43);c.rotate(.45);c.fillStyle='#ffffff';c.beginPath();c.roundRect(-4,-5,18,10,4);c.fill();c.fillStyle='#c0cbdc';c.fillRect(10,-3,4,7);c.restore();
    poly(c,[13,-26,20,-45,16,-46,10,-28],'#5a6988');poly(c,[19,-46,21,-52,23,-46],'#ffffff');line(c,-19,-22,-25,-10,3,'#5a6988');circ(c,27,-44,1.3,'#181425');
    c.fillStyle='#a22633';c.fillRect(-9,-30,15,8);c.fillStyle='#feae34';c.fillRect(-9,-23,15,1.5);
  }else if(f==5){ // rządowa limuzyna z kogutem
    c.fillStyle=lg(c,0,-24,0,-8,'#3a4466','#181425');c.beginPath();c.roundRect(-30,-22,62,13,5);c.fill();
    c.fillStyle='#262b44';c.beginPath();c.roundRect(-16,-33,32,12,[6,7,0,0]);c.fill();
    c.fillStyle='#5a6988';c.fillRect(-13,-31,12,8);c.fillRect(2,-31,11,8);circ(c,7,-27,2.6,'#181425');
    line(c,-28,-15,30,-15,1,'#c0cbdc');circ(c,30,-17,1.8,'#fee761');
    circ(c,0,-35,2.4,Math.sin(ph*4)>0?'#0099db':'#2ce8f5');
    wheel(c,-18,-7,6,rot,'#262b44','#0e0c14');wheel(c,19,-7,6,rot,'#262b44','#0e0c14');
  }else if(f==6){ // rower z koszykiem
    wheel(c,-13,-9,9,rot,'rgba(0,0,0,0)','#181425');wheel(c,14,-9,9,rot,'rgba(0,0,0,0)','#181425');
    c.strokeStyle='#b55088';c.lineWidth=2.4;c.beginPath();c.moveTo(-13,-9);c.lineTo(-2,-22);c.lineTo(10,-22);c.lineTo(14,-9);c.moveTo(-2,-22);c.lineTo(1,-9);c.lineTo(-13,-9);c.moveTo(10,-22);c.lineTo(9,-29);c.stroke();
    line(c,6,-29,12,-29,2,'#181425');c.fillStyle='#b86f50';c.fillRect(11,-30,9,6);c.fillStyle='#63c74d';c.fillRect(13,-34,3,4);
  }else if(f==7){ // kamper z anteną i talerzem
    c.fillStyle=lg(c,0,-42,0,-10,'#ead4aa','#c28569');c.beginPath();c.roundRect(-30,-40,48,30,4);c.fill();
    c.fillStyle='#ead4aa';c.beginPath();c.moveTo(18,-34);c.lineTo(28,-24);c.lineTo(30,-10);c.lineTo(18,-10);c.fill();
    c.fillStyle='rgba(190,230,255,.7)';c.beginPath();c.moveTo(19,-31);c.lineTo(26,-24);c.lineTo(19,-24);c.fill();
    c.fillStyle='#3e8948';c.fillRect(-30,-22,60,4);c.fillStyle='#262b44';c.fillRect(-24,-34,10,8);c.fillRect(-8,-34,10,8);
    c.fillStyle='#c0cbdc';c.fillRect(-24,-34,10,3);c.fillRect(-8,-34,10,3); // folia w oknach
    line(c,-20,-40,-22,-58,1.4,'#8b9bb4');circ(c,-22,-59,1.6,Math.sin(ph*3)>0?'#e43b44':'#733e39');
    c.save();c.translate(2,-44);c.rotate(-.4+Math.sin(ph*.5)*.2);c.fillStyle='#c0cbdc';c.beginPath();c.ellipse(0,0,8,3.5,0,0,7);c.fill();line(c,0,0,5,-4,1.2,'#5a6988');c.restore();
    circ(c,30,-14,1.8,'#fee761');wheel(c,-18,-9,7,rot,'#262b44','#0e0c14');wheel(c,16,-9,7,rot,'#262b44','#0e0c14');
  }
  if(f==8){ // passat 1.9 TDI kombi, srebrny, z hakiem
    c.fillStyle=lg(c,0,-30,0,-10,'#c0cbdc','#5a6988');c.beginPath();c.moveTo(-30,-12);c.lineTo(-30,-26);c.lineTo(-24,-34);c.lineTo(8,-34);c.lineTo(18,-24);c.lineTo(30,-22);c.lineTo(31,-12);c.fill();
    c.fillStyle='rgba(190,230,255,.7)';c.fillRect(-26,-32,12,7);c.fillRect(-12,-32,12,7);c.beginPath();c.moveTo(2,-32);c.lineTo(8,-32);c.lineTo(15,-25);c.lineTo(2,-25);c.fill();
    c.fillStyle='#262b44';c.fillRect(-30,-16,61,3);circ(c,30,-19,1.8,'#fee761');c.fillStyle='#e43b44';c.fillRect(-31,-22,2,4);line(c,-30,-12,-35,-12,2,'#262b44');
    if(mov&&Math.sin(ph*3)>.3)circ(c,-36,-14,3,'rgba(24,20,37,.6)'); // dymek z rury
    wheel(c,-18,-9,7,rot,'#262b44','#0e0c14');wheel(c,18,-9,7,rot,'#262b44','#0e0c14');
  }
}
function cartBase(c,rot){
  c.fillStyle='#6b4a2b';c.beginPath();c.roundRect(-20,-24,46,10,2);c.fill();
  c.fillStyle='#5a3d23';for(let i=-18;i<24;i+=7)c.fillRect(i,-24,2,10);
  wheel(c,-11,-10,9,rot,'#7a5530','#3d2a18');wheel(c,17,-10,9,rot,'#7a5530','#3d2a18');
}
function siege(c,f,ph,mov,at){
  const kick=at<.3?Math.sin(at/.3*Math.PI):0,rot=ph*.9;
  if(f==0){c.save();c.translate(-8+kick*6,0);orc(c,0,'log',ph,mov,9,false,'#6c7a66',1.32);c.restore();return} // troll z taranem
  if(f==1){ // gumowa proca na wózku
    c.save();c.translate(-32,0);putty(c,1,'push',ph,mov,9,false);c.restore();
    cartBase(c,rot);
    line(c,10,-24,10,-40,4,'#4b4760');line(c,10,-40,3,-52,3.5,'#4b4760');line(c,10,-40,17,-52,3.5,'#4b4760');
    c.strokeStyle='#c2405a';c.lineWidth=2;c.beginPath();c.moveTo(3,-52);c.quadraticCurveTo(10-14*(1-kick),-44,17,-52);c.stroke();
    if(kick<.5)poly(c,[6-10*(1-kick),-48,9-10*(1-kick),-52,13-10*(1-kick),-49,11-10*(1-kick),-45],'#7d786d');
  }
  if(f==2){ // armatka wodna
    c.fillStyle=lg(c,0,-46,0,-12,'#55657a','#323d4c');c.beginPath();c.roundRect(-30,-36,38,22,3);c.fill();
    c.fillStyle='#2a3340';c.beginPath();c.roundRect(8,-40,18,26,[6,3,2,2]);c.fill();c.fillStyle='rgba(190,230,255,.55)';c.fillRect(14,-37,10,9);
    c.fillStyle='#e8e4da';c.fillRect(-30,-24,38,3);
    c.fillStyle='#3a4656';c.beginPath();c.roundRect(-16,-44,12,8,3);c.fill();
    c.save();c.translate(-10,-42);c.rotate(-.35-kick*.2);c.fillStyle='#222';c.fillRect(0,-2,22,4);c.restore();
    circ(c,12,-42,2,Math.sin(ph*3)>0?'#4aa3ff':'#2a4a7a');
    wheel(c,-20,-10,7,rot,'#2a2a2a','#111');wheel(c,0,-10,7,rot,'#2a2a2a','#111');wheel(c,18,-10,7,rot,'#2a2a2a','#111');
  }
  if(f==3){ // kombajn biurokracji
    c.fillStyle=lg(c,0,-44,0,-12,'#8bc34a','#4e7d26');c.beginPath();c.roundRect(-26,-40,48,26,4);c.fill();
    c.fillStyle='#3d6a1e';c.beginPath();c.roundRect(-22,-60,18,22,3);c.fill();c.fillStyle='rgba(190,230,255,.6)';c.fillRect(-20,-57,14,10);
    line(c,8,-40,8,-54,3,'#333');poly(c,[-2,-32,2,-27,-2,-22,-6,-27],'#fee761');
    c.fillStyle='#9aa0a8';c.fillRect(22,-14,22,5);for(let x=24;x<44;x+=4)poly(c,[x,-9,x+2,-5,x+4,-9],'#9aa0a8');
    c.save();c.translate(34+kick*4,-24);c.rotate(rot*1.4);c.strokeStyle='#f2c230';c.lineWidth=2;for(let i=0;i<4;i++){c.rotate(Math.PI/4);c.beginPath();c.moveTo(-11,0);c.lineTo(11,0);c.stroke()}c.restore();
    circ(c,34+kick*4,-24,3,'#c9a72a');
    wheel(c,-14,-11,11,rot,'#2a2a2a','#111');circ(c,-14,-11,4.5,'#f2c230');wheel(c,12,-9,9,rot,'#2a2a2a','#111');circ(c,12,-9,3.5,'#f2c230');
  }
  if(f==4){ // wóz strażacki prawdy
    c.fillStyle=lg(c,0,-38,0,-12,'#e43b44','#a22633');c.beginPath();c.roundRect(-34,-36,48,24,3);c.fill();
    c.fillStyle='#be4a2f';c.beginPath();c.roundRect(14,-40,18,28,[6,3,2,2]);c.fill();c.fillStyle='rgba(190,230,255,.6)';c.fillRect(20,-37,10,9);
    c.fillStyle='#ffffff';c.fillRect(-34,-22,66,3);
    line(c,-30,-38,12,-52,2,'#c0cbdc');line(c,-30,-42,12,-56,2,'#c0cbdc');for(let i=0;i<6;i++){const q=i/5;line(c,-30+42*q,-38-14*q,-30+42*q,-42-14*q,1.5,'#c0cbdc')}
    c.save();c.translate(4,-38);c.rotate(-.4-kick*.2);c.fillStyle='#3a4466';c.fillRect(0,-2,16,4);c.restore();
    circ(c,24,-42,2.2,Math.sin(ph*3)>0?'#0099db':'#e43b44');
    wheel(c,-24,-10,7,rot,'#2a2a2a','#111');wheel(c,-4,-10,7,rot,'#2a2a2a','#111');wheel(c,22,-10,7,rot,'#2a2a2a','#111');
  }
  if(f==5){ // wóz transmisyjny TV Rzepublika
    c.fillStyle=lg(c,0,-40,0,-12,'#ffffff','#c0cbdc');c.beginPath();c.roundRect(-32,-40,46,28,4);c.fill();
    c.fillStyle='#e8b796';c.beginPath();c.roundRect(14,-34,16,22,[6,3,2,2]);c.fill();c.fillStyle='rgba(190,230,255,.6)';c.fillRect(19,-31,9,8);
    c.fillStyle='#f77622';c.fillRect(-32,-24,46,4);
    c.fillStyle='#181425';c.fillRect(-26,-36,26,10);c.fillStyle='#e43b44';c.fillRect(-26,-30,26,4);for(let i=0;i<3;i++){c.fillStyle='#ffffff';c.fillRect(-24+i*8,-29,5,2)}
    line(c,-6,-40,-6,-48,2,'#8b9bb4');c.save();c.translate(-6,-50);c.rotate(-.5+Math.sin(ph)*.1);c.fillStyle='#c0cbdc';c.beginPath();c.ellipse(0,0,8,3.5,0,0,7);c.fill();line(c,0,0,5,-4,1.2,'#5a6988');c.restore();
    line(c,8,-40,10,-60,1.4,'#8b9bb4');circ(c,10,-61,1.6,Math.sin(ph*3)>0?'#e43b44':'#733e39');
    wheel(c,-20,-10,7,rot,'#2a2a2a','#111');wheel(c,18,-10,7,rot,'#2a2a2a','#111');
  }
  if(f==6){ // platforma protestu z głośnikami
    c.fillStyle=lg(c,0,-30,0,-12,'#b55088','#68386c');c.beginPath();c.roundRect(-34,-26,48,14,3);c.fill();
    c.fillStyle='#262b44';c.beginPath();c.roundRect(14,-34,16,22,[6,3,2,2]);c.fill();c.fillStyle='rgba(190,230,255,.6)';c.fillRect(19,-31,9,8);
    for(const sx of[-28,-12]){c.fillStyle='#181425';c.fillRect(sx,-46,12,20);circ(c,sx+6,-40,3.6+kick*1.4,'#3a4466');circ(c,sx+6,-31,2.4,'#3a4466')}
    c.fillStyle='#ffffff';c.fillRect(-1,-50,14,10);c.fillStyle='#b55088';c.fillRect(1,-47,10,2);c.fillRect(1,-44,7,2);line(c,6,-40,6,-26,1.6,'#b86f50');
    wheel(c,-22,-10,7,rot,'#2a2a2a','#111');wheel(c,0,-10,7,rot,'#2a2a2a','#111');wheel(c,20,-10,7,rot,'#2a2a2a','#111');
  }
  if(f==7){ // wieża anty-5G na wózku
    cartBase(c,rot);
    c.strokeStyle='#b86f50';c.lineWidth=2.4;c.beginPath();c.moveTo(-18,-20);c.lineTo(-6,-70);c.lineTo(6,-20);c.moveTo(-14,-36);c.lineTo(2,-36);c.moveTo(-10,-52);c.lineTo(-2,-52);c.moveTo(-16,-28);c.lineTo(3,-44);c.stroke();
    c.fillStyle='#c0cbdc';for(const[ox,oy]of[[-14,-34],[-9,-50],[-4,-62]]){c.fillRect(ox,oy,10,4)}
    c.save();c.translate(-6,-72);c.rotate(.6-kick*.3);c.fillStyle='#c0cbdc';c.beginPath();c.ellipse(0,0,10,4,0,0,7);c.fill();c.fillStyle='#ffffff';c.beginPath();c.ellipse(-3,-1,4,1.5,0,0,7);c.fill();line(c,0,0,7,-6,1.4,'#5a6988');circ(c,7,-6,1.8,'#2ce8f5');c.restore();
    for(const r of[6,11])if(kick>0){c.strokeStyle='rgba(44,232,245,.8)';c.lineWidth=1.4;c.beginPath();c.arc(4,-80,r,-1.4,.2);c.stroke()}
  }
  if(f==8){ // bus z Niemiec załadowany po dach
    c.fillStyle=lg(c,0,-46,0,-12,'#ffffff','#c0cbdc');c.beginPath();c.roundRect(-34,-44,56,32,3);c.fill();
    c.beginPath();c.moveTo(22,-44);c.lineTo(32,-30);c.lineTo(34,-12);c.lineTo(22,-12);c.fill();
    c.fillStyle='rgba(190,230,255,.7)';c.beginPath();c.moveTo(23,-41);c.lineTo(30,-31);c.lineTo(23,-31);c.fill();
    c.fillStyle='#ffffff';c.fillRect(-30,-38,10,7);c.fillStyle='#181425';c.fillRect(-29,-37,1,5);c.fillStyle='#feae34';c.fillRect(-27,-37,6,5); // naklejka D
    c.fillStyle='#b86f50';c.fillRect(-32,-52,20,8);c.fillStyle='#733e39';c.fillRect(-10,-56,14,12);c.fillStyle='#262b44';circ(c,12,-50,6,'#262b44');circ(c,12,-50,2.4,'#8b9bb4');
    line(c,-20,-60,-6,-52,2,'#e43b44');line(c,-34,-44,22,-44,1.2,'#5a6988');
    circ(c,32,-18,1.8,'#fee761');wheel(c,-20,-10,7,rot,'#262b44','#0e0c14');wheel(c,14,-10,7,rot,'#262b44','#0e0c14');
  }
}
export function pennant(c,u,y,t){
  if(u.k=='boss'||u.k=='cart')return;
  const z=(u.big?USB:US)/1.3,d=dirOf(u.s),H=(u.k=='heavy'?80:u.k=='siege'?66:62)*z,px=u.x-d*(u.k=='siege'?24:u.k=='heavy'?12:7)*z,top=y-H+5*z,col=FAC[G.S[u.s].f].col;
  line(c,px,y-H*.5,px,top-1,1.6,'#3e2731');circ(c,px,top-1.5,1.6,'#feae34');
  const w=11*z,h=7*z,wv=Math.sin(t*7+u.id)*1.4*z,b=-d; // flaga powiewa do tyłu
  c.fillStyle=col;c.beginPath();c.moveTo(px,top);
  if(u.k=='inf'){c.lineTo(px+b*w,top+h/2+wv);c.lineTo(px,top+h)}                                   // trójkąt
  else if(u.k=='ranged'){c.lineTo(px+b*w,top+wv);c.lineTo(px+b*w*.6,top+h/2+wv);c.lineTo(px+b*w,top+h+wv);c.lineTo(px,top+h)} // jaskółczy ogon
  else if(u.k=='heavy'){c.lineTo(px+b*w,top+wv);c.lineTo(px+b*w,top+h*1.3+wv);c.lineTo(px,top+h*1.3)}   // kwadrat
  else{c.lineTo(px+b*w*.8,top+h*.2+wv*.5);c.lineTo(px+b*w*1.7,top+h*.35+wv);c.lineTo(px+b*w*.8,top+h*.55+wv*.5);c.lineTo(px,top+h*.6)} // długa wstęga
  c.fill();c.fillStyle='rgba(255,255,255,.3)';c.fillRect(px+(b<0?-w*.55:0),top+1,w*.55,1.2*z);
  for(let i=0;i<(u.lv||0);i++){const cy=top+h*1.5+i*3.2*z;c.strokeStyle='#feae34';c.lineWidth=1.6*z;c.beginPath();c.moveTo(px+b*6*z,cy);c.lineTo(px+b*3*z,cy+2.2*z);c.lineTo(px,cy);c.stroke()} // belki za ulepszenia
}
export function drawUnit(c,f,k,x,y,d,ph,mov,at,s=1){
  c.save();c.translate(x,y);c.scale(d*s,s);
  c.fillStyle='rgba(0,0,0,.32)';c.beginPath();c.ellipse(k=='siege'&&f>0?-4:0,0,k=='siege'||k=='cart'?32:k=='heavy'?24:f==0?14:11,3.5,0,0,7);c.fill();
  if(k=='heavy'){mount(c,f,ph,mov);if(f!=5&&f!=7&&f!=8){const o=[[-3,-14],[-1,1],[-2,-4],[-1,-8],[-2,-12],[0,0],[-1,-7]][f];c.save();c.translate(...o);FIG[f](c,f,'lance',ph,false,at,f!=3);c.restore()}}
  else if(k=='siege')siege(c,f,ph,mov,at);
  else if(k=='cart'){ // wóz z dyktą
    c.fillStyle='#ead4aa';for(let i=0;i<4;i++)c.fillRect(-18+i*2,-30-i*5,36-i*3,4);c.fillStyle='#b86f50';for(let i=0;i<4;i++)c.fillRect(-18+i*2,-26-i*5,36-i*3,1);
    line(c,-4,-24,-4,-47,2,'#3e2731');line(c,10,-24,10,-41,2,'#3e2731');line(c,26,-19,38,-14,2.5,'#3e2731');cartBase(c,ph*.9);
    line(c,-18,-24,-18,-62,1.8,'#3e2731');poly(c,[-18,-62,-36,-57,-18,-51],FAC[f].col)}
  else if(k=='boss'){ // przywódca na rydwanie
    const l=lungeOf(at)*8;c.translate(l,0);c.fillStyle=lg(c,0,-30,0,-10,FAC[f].col,shade(FAC[f].col,-.5));c.beginPath();c.moveTo(-34,-12);c.lineTo(-30,-32);c.lineTo(26,-32);c.lineTo(38,-12);c.fill();
    c.fillStyle='#feae34';c.fillRect(-31,-34,58,3);c.fillRect(-34,-13,72,2.5);bust(c,f,-2,-34,.95,ph);wheel(c,-18,-9,9,ph*.5,'#733e39','#3e2731');wheel(c,20,-9,9,ph*.5,'#733e39','#3e2731')}
  else FIG[f](c,f,k,ph,mov,at,false);
  c.restore();
}

// --- portrety przywódców (karykatury, bez prawdziwych nazwisk) ---
export function bust(c,f,x,y,s,t){
  c.save();c.translate(x,y);c.scale(s,s);
  if(f==0){ // Władca Oka: płonące oko na szczycie czarnej wieży
    c.fillStyle=lg(c,0,-60,0,0,'#2a2226','#120e10');c.beginPath();c.moveTo(-20,0);c.lineTo(-14,-34);c.lineTo(-22,-60);c.lineTo(-8,-42);c.lineTo(8,-42);c.lineTo(22,-60);c.lineTo(14,-34);c.lineTo(20,0);c.fill();
    const fl=1+.08*Math.sin(t*9),g=c.createRadialGradient(0,-48,1,0,-48,26*fl);g.addColorStop(0,'rgba(255,230,140,1)');g.addColorStop(.35,'rgba(255,120,30,.9)');g.addColorStop(1,'rgba(200,30,0,0)');c.fillStyle=g;c.fillRect(-30,-78,60,60);
    c.fillStyle='#ffb02e';c.beginPath();c.ellipse(0,-48,13*fl,6,0,0,7);c.fill();c.fillStyle='#120804';c.beginPath();c.ellipse(0,-48,1.8,5.5,0,0,7);c.fill();
  }else if(f==1){ // Księżycowa Wiedźma: fryzura z dwóch stożków, złoty kołnierz, berło z półksiężycem
    c.fillStyle='#5a2a6e';c.beginPath();c.moveTo(-22,0);c.quadraticCurveTo(-20,-22,-8,-26);c.lineTo(8,-26);c.quadraticCurveTo(20,-22,22,0);c.fill();
    c.fillStyle='#d9b24a';c.beginPath();c.moveTo(-18,-22);c.lineTo(0,-14);c.lineTo(18,-22);c.lineTo(12,-30);c.lineTo(-12,-30);c.fill();
    c.fillStyle='#f0d7c0';c.beginPath();c.ellipse(0,-38,8,10,0,0,7);c.fill();
    c.fillStyle='#8a5a3a';for(const d of[-1,1]){c.beginPath();c.moveTo(d*3,-46);c.quadraticCurveTo(d*16,-56,d*10,-76);c.quadraticCurveTo(d*6,-56,d*1,-48);c.fill()}
    c.fillStyle='#7a2a8a';c.beginPath();c.ellipse(0,-46,9,3,0,0,7);c.fill();
    circ(c,3,-39,1.2,'#222');circ(c,-3,-39,1.2,'#222');c.fillStyle='#7a1f2f';c.beginPath();c.ellipse(0,-32.5,3,2+Math.abs(Math.sin(t*6)),0,0,7);c.fill();
    line(c,20,0,20,-64,2.5,'#c9a43a');c.strokeStyle='#f2d04a';c.lineWidth=3;c.beginPath();c.arc(20,-68,6,Math.PI*.3,Math.PI*1.7);c.stroke();
  }else if(f==2){ // TW Bolek: siwe włosy, sumiaste wąsy, przypinka
    c.fillStyle=lg(c,-22,0,22,0,'#2c2f36','#454a54','#2c2f36');c.beginPath();c.moveTo(-23,0);c.quadraticCurveTo(-22,-20,-9,-24);c.lineTo(9,-24);c.quadraticCurveTo(22,-20,23,0);c.fill();
    c.fillStyle='#fdfbf4';c.beginPath();c.moveTo(-6,-24);c.lineTo(0,-12);c.lineTo(6,-24);c.fill();circ(c,-13,-14,2.4,'#d9b24a');
    c.fillStyle='#ebbd98';c.beginPath();c.ellipse(0,-38,10,12,0,0,7);c.fill();
    c.fillStyle='#d4d4da';c.beginPath();c.ellipse(-7,-44,5,8,-.3,0,7);c.fill();c.beginPath();c.ellipse(7,-44,5,8,.3,0,7);c.fill();c.beginPath();c.ellipse(0,-50,9,3,0,0,7);c.fill();
    circ(c,-4,-40,1.3,'#222');circ(c,4,-40,1.3,'#222');line(c,-7,-44,-2,-43,1.5,'#9a9aa2');line(c,2,-43,7,-44,1.5,'#9a9aa2');
    c.fillStyle='#c9c4bd';c.beginPath();c.moveTo(-12,-30);c.quadraticCurveTo(-8,-38,0,-35);c.quadraticCurveTo(8,-38,12,-30);c.quadraticCurveTo(8,-31,0,-31);c.quadraticCurveTo(-8,-31,-12,-30);c.fill();
  }else if(f==3){ // Pan z Brukseli: zaczesana siwizna, szeroki uśmiech, krawat w gwiazdki, euro
    c.fillStyle=lg(c,-22,0,22,0,'#1f2b4a','#2f3f68','#1f2b4a');c.beginPath();c.moveTo(-23,0);c.quadraticCurveTo(-22,-20,-9,-24);c.lineTo(9,-24);c.quadraticCurveTo(22,-20,23,0);c.fill();
    c.fillStyle='#fdfbf4';c.beginPath();c.moveTo(-6,-24);c.lineTo(0,-14);c.lineTo(6,-24);c.fill();
    c.fillStyle='#2f4f9a';c.beginPath();c.moveTo(-2,-22);c.lineTo(2,-22);c.lineTo(3,-6);c.lineTo(0,-3);c.lineTo(-3,-6);c.fill();circ(c,0,-16,.9,'#f2c230');circ(c,0,-10,.9,'#f2c230');
    c.fillStyle='#eec29e';c.beginPath();c.ellipse(0,-38,10,12,0,0,7);c.fill();
    c.fillStyle='#e6e3dc';c.beginPath();c.moveTo(-10,-40);c.quadraticCurveTo(-12,-54,0,-52);c.quadraticCurveTo(12,-54,11,-42);c.quadraticCurveTo(4,-49,-10,-40);c.fill();
    circ(c,-4,-40,1.3,'#222');circ(c,4,-40,1.3,'#222');
    c.fillStyle='#fff';c.beginPath();c.moveTo(-6,-32);c.quadraticCurveTo(0,-26,6,-32);c.closePath();c.fill();line(c,-6,-32,6,-32,1,'#a05050');
    circ(c,17,-6,6,'#f2c230');circ(c,17,-6,3,'#d77643');
  }else if(f==4){ // Poseł z Gaśnicą: garnitur, broda, okulary, gaśnica w górze
    c.fillStyle=lg(c,-22,0,22,0,'#181425','#262b44','#181425');c.beginPath();c.moveTo(-23,0);c.quadraticCurveTo(-22,-20,-9,-24);c.lineTo(9,-24);c.quadraticCurveTo(22,-20,23,0);c.fill();
    c.fillStyle='#ffffff';c.beginPath();c.moveTo(-6,-24);c.lineTo(0,-14);c.lineTo(6,-24);c.fill();poly(c,[-2,-22,2,-22,3,-6,0,-3,-3,-6],'#e43b44');
    c.fillStyle='#efc4a0';c.beginPath();c.ellipse(0,-38,10,12,0,0,7);c.fill();
    c.fillStyle='#3e2731';c.beginPath();c.ellipse(-1,-48.5,10,4.5,-.1,0,7);c.fill();c.fillRect(-10,-48,3,8);
    c.fillStyle='#5a4a42';c.beginPath();c.moveTo(-9.5,-36);c.quadraticCurveTo(0,-20,9.5,-36);c.lineTo(7,-33);c.quadraticCurveTo(0,-27,-7,-33);c.fill();
    line(c,-7,-44,-2,-42.5,1.6,'#3e2731');line(c,2,-42.5,7,-44,1.6,'#3e2731');
    c.strokeStyle='#181425';c.lineWidth=1.1;c.beginPath();c.arc(-4,-40,2.8,0,7);c.moveTo(6.8,-40);c.arc(4,-40,2.8,0,7);c.stroke();line(c,-1.2,-40,1.2,-40,1,'#181425');
    c.fillStyle=lg(c,14,0,24,0,'#a22633','#e43b44','#a22633');c.beginPath();c.roundRect(14,-46,10,30,4);c.fill();c.fillStyle='#181425';c.fillRect(16,-50,6,4);
    line(c,19,-50,12,-60,2,'#181425');for(const[fx,fy,r]of[[10,-62,3],[6,-66,2.5],[12,-68,2.5],[4,-71,2]])circ(c,fx,fy,r,'#ffffff');
  }else if(f==5){ // Prezes z Kotem: siwizna, ciemny garnitur, kot na rękach
    c.fillStyle=lg(c,-22,0,22,0,'#181425','#262b44','#181425');c.beginPath();c.moveTo(-23,0);c.quadraticCurveTo(-22,-20,-9,-24);c.lineTo(9,-24);c.quadraticCurveTo(22,-20,23,0);c.fill();
    c.fillStyle='#ffffff';c.beginPath();c.moveTo(-6,-24);c.lineTo(0,-14);c.lineTo(6,-24);c.fill();poly(c,[-2,-22,2,-22,3,-10,0,-8,-3,-10],'#262b44');
    c.fillStyle='#efc29e';c.beginPath();c.ellipse(0,-38,10,12,0,0,7);c.fill();
    c.fillStyle='#c0cbdc';c.beginPath();c.ellipse(-6,-44,5,7,-.3,0,7);c.fill();c.beginPath();c.ellipse(6,-44,5,7,.3,0,7);c.fill();c.beginPath();c.ellipse(0,-49.5,7,2.6,0,0,7);c.fill();
    circ(c,-4,-40,1.3,'#181425');circ(c,4,-40,1.3,'#181425');line(c,-7,-43.5,-2,-43,1.4,'#8b9bb4');line(c,2,-43,7,-43.5,1.4,'#8b9bb4');line(c,-4,-31,4,-31,1.2,'#733e39');
    c.fillStyle='#8b9bb4';c.beginPath();c.ellipse(4,-8,13,7,-.2,0,7);c.fill();circ(c,-8,-14,6.5,'#8b9bb4');
    poly(c,[-13,-17,-12,-24,-8,-19],'#8b9bb4');poly(c,[-6,-19,-3,-24,-3,-17],'#8b9bb4');circ(c,-10,-14,1.3,'#fee761');circ(c,-6,-14,1.3,'#fee761');circ(c,-8,-11.5,.9,'#f6757a');
    line(c,16,-6,22,-16,3,'#8b9bb4');c.fillStyle='#ffffff';c.beginPath();c.ellipse(2,-6,6,3,0,0,7);c.fill();
  }else if(f==6){ // Przewodnicząca Strajku: fioletowy undercut, okulary, megafon
    c.fillStyle=lg(c,-22,0,22,0,'#262b44','#4f6fa8','#262b44');c.beginPath();c.moveTo(-23,0);c.quadraticCurveTo(-22,-20,-9,-24);c.lineTo(9,-24);c.quadraticCurveTo(22,-20,23,0);c.fill();
    c.fillStyle='#b55088';c.beginPath();c.moveTo(-10,-24);c.quadraticCurveTo(0,-18,10,-24);c.lineTo(8,-20);c.quadraticCurveTo(0,-15,-8,-20);c.fill();
    c.fillStyle='#f2cfb0';c.beginPath();c.ellipse(0,-38,9.5,11.5,0,0,7);c.fill();
    c.fillStyle='#b55088';c.beginPath();c.moveTo(-9,-42);c.quadraticCurveTo(-2,-58,10,-46);c.lineTo(4,-45);c.lineTo(-2,-48);c.lineTo(-6,-41);c.fill();c.fillStyle='#8b9bb4';c.fillRect(-10,-44,3,8);
    c.strokeStyle='#181425';c.lineWidth=1.2;c.beginPath();c.arc(-4,-39,3,0,7);c.moveTo(7,-39);c.arc(4,-39,3,0,7);c.stroke();line(c,-1,-39,1,-39,1,'#181425');circ(c,-4,-39,1,'#181425');circ(c,4,-39,1,'#181425');
    c.fillStyle='#7a1f2f';c.beginPath();c.ellipse(0,-31,3,2.2,0,0,7);c.fill();circ(c,8.5,-35,.9,'#c0cbdc');
    c.save();c.translate(17,-34);c.rotate(-.5);poly(c,[-4,-3,10,-9,10,9,-4,3],'#c0cbdc');c.fillStyle='#5a6988';c.fillRect(-8,-2,5,4);c.restore();
    c.strokeStyle='#f6757a';c.lineWidth=1.4;for(const r of[5,9])c.beginPath(),c.arc(27,-42,r,-1.6,-.4),c.stroke();
  }else if(f==7){ // Doktor z YouTube: ring light, czapka z folii, mikrofon nagłowny
    c.strokeStyle='#ffffff';c.lineWidth=3;c.beginPath();c.arc(0,-38,24,0,7);c.stroke();
    c.fillStyle=lg(c,-22,0,22,0,'#1a7a3e','#3e8948','#1a7a3e');c.beginPath();c.moveTo(-23,0);c.quadraticCurveTo(-22,-20,-9,-24);c.lineTo(9,-24);c.quadraticCurveTo(22,-20,23,0);c.fill();
    c.fillStyle='#ffffff';c.fillRect(-4,-16,8,6);c.fillStyle='#e43b44';c.fillRect(-1.5,-15,3,4);c.fillRect(-3,-13.5,6,1.2); // krzyżyk "lekarza"
    c.fillStyle='#efc29e';c.beginPath();c.ellipse(0,-37,9.5,11.5,0,0,7);c.fill();
    c.fillStyle='#c0cbdc';c.beginPath();c.moveTo(-12,-44);c.lineTo(1,-68);c.lineTo(12,-44);c.fill();c.fillStyle='#ffffff';c.beginPath();c.moveTo(-3,-46);c.lineTo(1,-64);c.lineTo(1,-46);c.fill();c.fillStyle='#8b9bb4';c.fillRect(-12,-46,24,3);
    c.fillStyle='#8b9bb4';c.beginPath();c.moveTo(-9,-32);c.quadraticCurveTo(0,-14,9,-32);c.quadraticCurveTo(0,-26,-9,-32);c.fill();
    circ(c,-4,-39,2.2,'#ffffff');circ(c,4,-39,2.2,'#ffffff');circ(c,-4,-39,1.1,'#181425');circ(c,4,-39,1.1,'#181425');line(c,-7,-44,-2,-43,1.4,'#8b9bb4');line(c,2,-43,7,-44,1.4,'#8b9bb4');
    c.fillStyle='#7a1f2f';c.beginPath();c.ellipse(0,-30,2.6,1.8,0,0,7);c.fill();
    c.strokeStyle='#181425';c.lineWidth=1.4;c.beginPath();c.moveTo(-9,-38);c.quadraticCurveTo(-10,-30,-3,-29);c.stroke();circ(c,-3,-29,1.6,'#181425');
    c.fillStyle='#e43b44';c.beginPath();c.roundRect(12,-12,12,9,2);c.fill();poly(c,[16,-10,16,-5,20,-7.5],'#ffffff'); // przycisk "subskrybuj"
  }else{ // Prezes Janusz: polo z postawionym kołnierzem, złoty łańcuch, okulary na czole, wąs
    c.fillStyle=lg(c,-22,0,22,0,'#3e8948','#63c74d','#3e8948');c.beginPath();c.moveTo(-23,0);c.quadraticCurveTo(-22,-20,-9,-24);c.lineTo(9,-24);c.quadraticCurveTo(22,-20,23,0);c.fill();
    c.fillStyle='#63c74d';poly(c,[-10,-24,-3,-24,-6,-16],'#7fd968');poly(c,[10,-24,3,-24,6,-16],'#7fd968');
    c.strokeStyle='#feae34';c.lineWidth=2;c.beginPath();c.arc(0,-24,8,.2,Math.PI-.2);c.stroke();
    c.fillStyle='#e8b796';c.beginPath();c.ellipse(0,-38,10.5,12,0,0,7);c.fill();
    c.fillStyle='#733e39';c.beginPath();c.ellipse(-10,-40,2.6,6,0,0,7);c.fill();c.beginPath();c.ellipse(10,-40,2.6,6,0,0,7);c.fill();
    c.fillStyle='#181425';c.beginPath();c.roundRect(-9,-50,8,4,1.5);c.fill();c.beginPath();c.roundRect(1,-50,8,4,1.5);c.fill();line(c,-1,-48,1,-48,1,'#181425');
    circ(c,-4,-39,1.2,'#181425');circ(c,4,-39,1.2,'#181425');line(c,-7,-43,-2,-42.4,1.4,'#733e39');line(c,2,-42.4,7,-43,1.4,'#733e39');
    c.fillStyle='#733e39';c.beginPath();c.moveTo(-8,-31);c.quadraticCurveTo(0,-36,8,-31);c.lineTo(7,-28);c.quadraticCurveTo(0,-32,-7,-28);c.fill();
    line(c,-3,-26,3,-26,1.2,'#be4a2f');circ(c,-6,-34,1.6,'rgba(228,59,68,.45)');circ(c,6,-34,1.6,'rgba(228,59,68,.45)');
  }
  c.restore();
}
