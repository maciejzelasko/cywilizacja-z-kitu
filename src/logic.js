import {CART_GOAL, DIFF, DIFF0, DIFFM, EVENTS, FAC, FLOOR, GROUND, HOLD_TIME, KEYS, KIND, MID, PERKS, WORLD, dirOf, mapOf, pick, rand, rnd, seeded, shade} from './data.js';

// Logika bitwy: bez DOM i bez rysowania, żeby dało się ją uruchomić w testach i liczyć tak samo po obu stronach sieci.
export let G=null,camp=null;
export function setG(v){G=v}
export function setCamp(v){camp=v}
// podpina je interfejs: komunikat, dźwięk, koniec bitwy
export const on={log(){},sfx(){},win(){}};
const log=t=>{G.ticker=t;on.log(t)},sfx=n=>on.sfx(n);
function win(s){G.over=true;on.win(s)}
export const dOf=()=>DIFF[camp&&camp.diff!=null?camp.diff:1];
export const hillAt=x=>G&&G.map.hill&&Math.abs(x-MID)<170?18*(1+Math.cos((x-MID)/170*Math.PI)):0,floorAt=x=>FLOOR-hillAt(x);
export const HOLD_INC=1.8; // o tyle większy dochód wroga w misji obronnej
export const has=(s,p)=>G.S[s].pk.includes(p);
export const isDuel=()=>camp.mode=='duel',isEndless=()=>camp.mode=='endless',isDaily=()=>camp.mode=='daily';
// bitwa dnia: z daty (RRRR-MM-DD) wychodzą te same frakcje, mapa i premie dla wszystkich; przebieg walki nadal jest losowy
export function dailyCamp(day){
  const r=seeded(+day.replaceAll('-','')),take=l=>l.splice(r()*l.length|0,1)[0],f=FAC.map((_,i)=>i).slice(1),p=Object.keys(PERKS);
  return{mode:'daily',day,me:take(f),m:0,diff:1,order:[take(f)],scene:r()*7|0,perks:[take(p),take(p)]};
}
export const sceneOf=()=>camp.scene??camp.m; // pojedynek losuje scenerię, kampania bierze ją z numeru misji
export const bossMission=()=>!isDuel()&&(isEndless()?camp.m%5==4:camp.m==camp.order.length-1);
// cel misji: w kampanii 3. misja to obrona, 5. eskorta; bez końca wracają co pięć miast
export const goalOf=()=>isDuel()?null:isEndless()?({1:'hold',3:'escort'})[camp.m%5]||null:({2:'hold',4:'escort'})[camp.m]||null;
export const eventMod=()=>camp.ev&&camp.ev.m==camp.m&&camp.ev.id!=null&&EVENTS[camp.ev.id].o[camp.ev.pick]?.[2]||{};
export const cost=(s,k)=>Math.round(KIND[k].cost*(FAC[G.S[s].f].costMul||1)*(k=='inf'&&has(s,'cheap')?.75:1));
export const unitHp=(s,k)=>{const F=FAC[G.S[s].f];return KIND[k].hp*(k=='inf'&&F.infHp||1)*(F.hpMul||1)*(has(s,'hp')?1.1:1)*(1+.2*(G.S[s].up[k]||0))};
// ================= LOGIKA =================
export function newBattle(){
  const m=camp.m,enemy=camp.order[m],sc=sceneOf(),map=mapOf(sc),duel=isDuel(),goal=goalOf(),ev=eventMod();
  const mk=(s,f)=>{const pk=s||duel?[]:camp.perks||[],hp=600*(FAC[f].wallMul||1)*(pk.includes('wall')?1.35:1)*(s?1:ev.wall||1);
    return{f,pk,up:{inf:0,ranged:pk.includes('vet')?1:0,heavy:0,siege:0},gold:(pk.includes('gold')?140:60)+(s?0:ev.gold||0),cool:!s&&ev.cool?0:8,next:'inf',lead:30,buff:0,frozen:0,noInc:0,retreat:0,fake:0,ret:null,hold:null,holdT:0,think:0,rd:dirOf(s),cityX:s?WORLD-90:90,wall:{x:s?WORLD-430:430,hp,max:hp,cd:0}}};
  G={m,sc,map,duel,goal,boss:bossMission()?'waiting':null,S:[mk(0,camp.me),mk(1,enemy)],units:[],shots:[],vis:[],parts:[],cam:0,aim:false,over:false,t:0,uid:0,ticker:'',shake:0,drop:null,nextDrop:30,
     diff:duel?1:(DIFF0+DIFFM*m)*dOf().inc*(ev.foe||1)*(goal=='hold'?HOLD_INC:1),paused:false,speed:1,tut:null,tutT:0,
     scorch:[],st:{sent:[0,0],lost:[0,0],arty:[0,0],drops:[0,0]},pts:map.pts.map(p=>({...p,owner:-1,prog:0}))};
  for(const k of ev.units||[])addUnit(0,k);
  if(goal=='escort')addUnit(0,'cart',KIND.cart.hp);
  log(duel?`Mapa: ${map.name}. Kto pierwszy wprowadzi piechotę do miasta rywala, ten wygrywa.`:`${FAC[camp.me].name} wyruszają z miasta ${FAC[camp.me].city}. Cel: ${goal=='hold'?'wytrzymać':goal=='escort'?'dowieźć wóz':FAC[enemy].city}.`);
}
// zapis trwającej bitwy: wszystko poza ozdobami, które i tak znikają po chwili
export const packBattle=()=>JSON.stringify({v:1,camp,G:{...G,vis:[],parts:[],scorch:[],banner:null,aim:false,leaving:false,cam:Math.round(G.cam)}});
export function unpackBattle(txt){
  try{const{v,camp:c,G:g}=JSON.parse(txt),num=Number.isFinite;
    if(v!=1||g.over||!FAC[c.me]||!FAC[c.order[c.m]]||!DIFF[c.diff]||g.S.length!=2||!g.S.every(S=>FAC[S.f]&&num(S.gold)&&num(S.wall.hp)&&Array.isArray(S.pk))||!g.map.pts||!g.units.every(u=>KIND[u.k]&&num(u.x)&&num(u.hp))||g.drop&&!DROPS[g.drop.i])return null;
    return{camp:c,G:g}}catch{return null}
}
export const owned=(s,type)=>G.pts.filter(p=>p.owner==s&&(!type||p.type==type)).length;
export function income(s){const S=G.S[s];if(S.noInc>0)return 0;return (4+2*owned(s,'farm'))*(FAC[S.f].incMul||1)*(has(s,'inc')?1.1:1)*(s?G.diff:1)}
export const reload=s=>Math.max(6,(20-4*owned(s,'mine'))*(has(s,'arty')?.8:1));

export const upCost=(s,k)=>Math.round(KIND[k].cost*2*(G.S[s].up[k]+1));
export function upgrade(s,k){
  const S=G.S[s],c=upCost(s,k);if(G.over||G.paused||S.up[k]>=3||S.gold<c)return false;
  S.gold-=c;const old=1+.2*S.up[k];S.up[k]++;const f=(1+.2*S.up[k])/old;
  for(const u of G.units)if(u.s==s&&u.k==k&&!u.big){u.lv=S.up[k];u.max*=f;u.hp*=f}
  if(!s||G.duel){sfx('capture');log(`${FAC[S.f].units[k]}: poziom ${S.up[k]+1}/4. Więcej życia i obrażeń, także dla tych już w polu.`)}
  return true;
}
export function addUnit(s,k,hp=unitHp(s,k)){const S=G.S[s];G.units.push({id:G.uid++,lv:S.up[k]||0,s,k,x:S.cityX+dirOf(s)*40,hp,max:hp,cd:0,lane:(G.uid*37)%34,ph:rand()*6,at:9,mov:false})}
export function spawn(s,k){
  const S=G.S[s],c=cost(s,k);
  if(S.gold<c||G.units.filter(u=>u.s==s).length>=40)return false;
  if(G.paused||G.over)return false;S.gold-=c;const mh=unitHp(s,k);G.st.sent[s]++;if(!s||G.duel)sfx('spawn');addUnit(s,k,mh);
  return true;
}
export function fireArty(s,x){
  const S=G.S[s];if(S.cool>0||G.paused||G.over)return false;
  S.cool=reload(s);G.st.arty[s]++;sfx('launch');G.shots.push({s,x0:S.cityX,x1:Math.max(0,Math.min(WORLD,x)),t:0});
  if(s==0||G.duel)log(`${FAC[S.f].arty}: ognia!`);
  return true;
}
export const DROPS=[
 {name:'walizkę z gotówką',col:'#fee761',sign:'$',fn:S=>{S.gold+=60},msg:'+60 złota, bez paragonu.'},
 {name:'apteczkę',col:'#e43b44',sign:'+',fn:(S,s)=>{for(const u of G.units)if(u.s==s)u.hp=Math.min(u.max,u.hp+u.max*.4)},msg:'Wojsko leczy się bez kolejki.'},
 {name:'skrzynię amunicji',col:'#f77622',sign:'!',fn:S=>{S.cool=0},msg:'Artyleria gotowa od ręki.'}];
export function drops(dt){ // co jakiś czas na środek mapy spada skrzynia; bierze ją pierwsza jednostka, która dojdzie
  const D=G.drop;
  if(!D){if((G.nextDrop-=dt)<=0){const i=rand()*DROPS.length|0;G.drop={i,name:DROPS[i].name,col:DROPS[i].col,sign:DROPS[i].sign,x:rnd(MID-330,MID+330),t:0};log(`Zrzut zaopatrzenia! Kto pierwszy, ten bierze ${G.drop.name}.`)}return}
  D.t+=dt;const u=D.t>2.5&&G.units.find(u=>u.k!='boss'&&Math.abs(u.x-D.x)<26);
  if(u){const S=G.S[u.s];DROPS[D.i].fn(S,u.s);G.st.drops[u.s]++;sfx('capture');burst(D.x,floorAt(D.x)-20,D.col,30,160,'confetti');log(`${FAC[S.f].name} przejmują ${D.name}. ${DROPS[D.i].msg}`)}
  if(u||D.t>30){G.drop=null;G.nextDrop=rnd(30,50)}
}
export function spawnBoss(){
  const S=G.S[1],hp=KIND.boss.hp*(FAC[S.f].hpMul||1);G.boss='alive';
  G.units.push({id:G.uid++,lv:0,s:1,k:'boss',x:S.cityX-40,hp,max:hp,cd:0,lane:14,ph:0,at:9,mov:false});
  G.banner={f:S.f,t:0,boss:true};sfx('leader');log(`${FAC[S.f].leader.name} wychodzi na pole osobiście. Bez jego pokonania miasta nie zdobędziesz.`);
}
export function target(u){
  const d=dirOf(u.s),K0=KIND[u.k],K=K0.range>60&&hillAt(u.x)>8?{...K0,range:K0.range*1.4}:K0;let best=null,bd=Infinity;
  for(const e of G.units)if(e.s!=u.s){const dx=(e.x-u.x)*d;if(dx>=-10&&dx<=K.range&&dx<bd){bd=dx;best=e}}
  if(best)return best;
  const w=G.S[1-u.s].wall,dx=(w.x-u.x)*d;
  if(w.hp>0&&dx>=-10&&dx<=K.range+14)return w;
  return null;
}
export const unitY=u=>floorAt(u.x)-4+u.lane*.55,US=1.7,USB=US*1.5,sizeOf=u=>u.k=='boss'?1.6:u.big?USB:US; // skala jednostek w grze (zwykła, olbrzym, przywódca)
export const DUG=.7;
export function hit(u,t){
  const K=KIND[u.k],isWall=!('k' in t),miss=K.range>60&&G.S[1-u.s].fake>0;
  const H=isWall?null:G.S[t.s].hold,dug=H!=null&&Math.abs(t.x-H)<130?DUG:1; // zebrani osłaniają się nawzajem (artylerii to nie dotyczy)
  const dmg=miss?0:dug*K.dmg*(FAC[G.S[u.s].f].atk||1)*(G.S[u.s].buff>0?1.5:1)*(u.big?2:1)*(1+.2*(u.lv||0))*(has(u.s,'dmg')?1.1:1)*(isWall?(K.wallMul||1):(K.unitMul||1));
  t.hp-=dmg;u.at=0;
  if(u.k=='boss'&&!isWall){G.shake=Math.max(G.shake,4);for(const e of G.units)if(e!=t&&e.s!=u.s&&Math.abs(e.x-t.x)<40){e.hp-=dmg;text(e.x,unitY(e)-52,Math.round(dmg))}} // cios obszarowy
  const ty=isWall?FLOOR-50:unitY(t)-29;sfx(K.range>60?'shot':'hit');
  if(K.range>60){G.vis.push({type:G.S[u.s].f==8?(u.k=='siege'?'tire':'invoice'):G.S[u.s].f==7?(u.k=='siege'?'zap':'vial'):G.S[u.s].f==6?(u.k=='siege'?'wave':'pen'):G.S[u.s].f==4?'foam':G.S[u.s].f==5?(u.k=='siege'?'beam':'leaflet'):u.k=='siege'?(G.S[u.s].f==2?'water':'boulder'):u.k=='ranged'&&G.S[u.s].f==2?'folder':u.k=='ranged'&&G.S[u.s].f==3?'cup':'missile',f:G.S[u.s].f,x0:u.x,y0:unitY(u)-30,x1:t.x,y1:ty,t:0,dur:u.k=='siege'?.6:.35})}
  burst(t.x,ty,isWall?'#cbbfa8':'#ffe2a0',isWall?8:5,isWall?120:90);if(!miss)G.vis.push({type:'spark',x:t.x+rnd(-4,4),y:ty+rnd(-6,6),t:0,dur:.2});
  if(miss)G.parts.push({x:t.x,y:ty-10,vx:0,vy:-40,life:.9,max:.9,col:'#2ce8f5',size:12,type:'text',txt:'fake!'});else text(t.x,ty-10,Math.round(dmg));
  if(isWall&&t.hp<=0){t.hp=0;G.shake=10;sfx('boom');burst(t.x,FLOOR-40,'#9a8f7c',40,260,'debris');log(`Mur frakcji ${FAC[G.S[1-u.s].f].name} runął! Rzecznik zapewnia, że to był mur tymczasowy.`)}
}
export function step(dt){
  if(G.over)return;G.t+=dt;
  for(let s=0;s<2;s++){const S=G.S[s];S.gold+=income(s)*dt;for(const k of['cool','lead','buff','frozen','noInc','retreat','fake'])S[k]=Math.max(0,S[k]-dt);}
  if(G.goal=='hold'&&G.t>=HOLD_TIME)return win(0);
  if(G.boss=='waiting'&&(G.S[1].wall.hp<=0||G.t>240))spawnBoss();
  if(G.banner)G.banner.t+=dt;
  for(const p of G.pts){
    const n=[0,1].map(s=>G.units.some(u=>u.s==s&&Math.abs(u.x-p.x)<60));
    if(n[0]&&!n[1])p.prog=Math.min(1,p.prog+dt/3);
    if(n[1]&&!n[0])p.prog=Math.max(-1,p.prog-dt/3);
    const was=p.owner;
    if(p.prog>=1)p.owner=0;else if(p.prog<=-1)p.owner=1;else if(was==0&&p.prog<=0||was==1&&p.prog>=0)p.owner=-1;
    if(p.owner!=was&&p.owner>=0){sfx('capture');burst(p.x+34,GROUND-40,FAC[G.S[p.owner].f].col,24,140,'confetti');
      log(p.type=='farm'?`${FAC[G.S[p.owner].f].name} przejmują farmę i od razu składają wniosek o dopłaty.`:`${FAC[G.S[p.owner].f].name} zajmują kopalnię. Artyleria przeładuje się szybciej.`)}
  }
  for(const u of G.units){
    const K=KIND[u.k],d=dirOf(u.s);u.cd-=dt;u.at+=dt;u.mov=false;u.hop=Math.max(0,(u.hop||0)-dt);{const rg=FAC[G.S[u.s].f].regen;if(rg)u.hp=Math.min(u.max||K.hp,u.hp+rg*dt)}if(G.S[u.s].frozen>0)continue;
    if(G.S[u.s].retreat>0){const nx=u.x-d*K.speed*.8*dt;if((nx-G.S[u.s].cityX)*d>30){u.x=nx;u.mov=true;u.ph+=dt*K.speed*.22}continue}
    if(u.k=='cart'){ // wóz jedzie sam, ale nie pod wrogie jednostki
      if(G.units.some(e=>e.s!=u.s&&e.x-u.x<130&&e.x-u.x>-60))continue;
      u.x+=K.speed*dt;u.mov=true;u.ph+=dt*K.speed*.22;if(u.x>=CART_GOAL)return win(0);continue}
    const t=target(u);
    if(t){if(u.cd<=0){hit(u,t);u.cd=K.rate}continue}
    const nx=u.x+d*K.speed*(FAC[G.S[u.s].f].speedMul||1)*(G.map.bridge&&Math.abs(u.x-MID)<85?.5:1)*dt,w=G.S[1-u.s].wall,city=G.S[1-u.s].cityX;
    const H=G.S[u.s].hold;if(H!=null&&u.k!='boss'&&(H-nx)*d<u.lane*2.4&&!((nx-H)*d<60&&G.units.some(e=>e.s!=u.s&&Math.abs(e.x-u.x)<190)))continue; // zbiórka: rozstaw wg toru; na wroga w pobliżu wychodzą krok przed linię
    if(w.hp>0&&(w.x-nx)*d<14)continue;
    if((city-nx)*d<40){if(K.capture&&!(u.s==0&&G.boss=='alive'))return win(u.s);continue}
    u.x=nx;u.mov=true;u.ph+=dt*K.speed*.22;
    if(u.k!='inf'&&u.k!='ranged'&&rand()<dt*6)G.parts.push({x:u.x-d*14,y:unitY(u),vx:-d*rnd(5,20),vy:rnd(-14,-4),life:.8,max:.8,col:'rgba(170,140,100,.5)',size:rnd(3,6),type:'smoke'});
  }
  for(let s=0;s<2;s++){ // fort strzela do najbliższego wroga
    const w=G.S[s].wall;w.cd-=dt;if(w.hp<=0||w.cd>0)continue;
    const e=G.units.filter(u=>u.s!=s&&Math.abs(u.x-w.x)<170).sort((a,b)=>Math.abs(a.x-w.x)-Math.abs(b.x-w.x))[0];
    if(e){e.hp-=6;w.cd=1.5;G.vis.push({type:'missile',f:G.S[s].f,x0:w.x,y0:FLOOR-100,x1:e.x,y1:unitY(e)-29,t:0,dur:.35});text(e.x,unitY(e)-52,6)}
  }
  for(const sh of G.shots){sh.t+=dt;if(sh.t>=1&&!sh.done){sh.done=true;
    const res=(FAC[G.S[1-sh.s].f].artyRes||1)*(G.S[1-sh.s].fake>0?0:1);
    sfx('boom');
    for(const e of G.units)if(e.s!=sh.s&&Math.abs(e.x-sh.x1)<50){e.hp-=45*res;if(res){e.hop=.4;e.x=Math.max(60,Math.min(WORLD-60,e.x+Math.sign(e.x-sh.x1||1)*rnd(10,22)))}if(res)text(e.x,unitY(e)-52,Math.round(45*res),true)}
    const w=G.S[1-sh.s].wall;if(w.hp>0&&Math.abs(w.x-sh.x1)<50)w.hp=Math.max(0,w.hp-30*res);
    G.shake=Math.max(G.shake,8);
    const fy=floorAt(sh.x1);burst(sh.x1,fy-6,'#ffb347',26,240);burst(sh.x1,fy-6,'#5a4a3a',18,200,'debris');
    for(let i=0;i<14;i++)G.parts.push({x:sh.x1+rnd(-30,30),y:fy-10,vx:rnd(-20,20),vy:rnd(-40,-15),life:1.6,max:1.6,col:'rgba(60,55,60,.55)',size:rnd(10,20),type:'smoke'});
    G.vis.push({type:'flash',x:sh.x1,t:0,dur:.35},{type:'ring',x:sh.x1,t:0,dur:.55});G.scorch.push({x:sh.x1,t:G.t})}}
  G.scorch=G.scorch.filter(m=>G.t-m.t<15);
  G.shots=G.shots.filter(s=>!s.done);drops(dt);
  for(const v of G.vis)v.t+=dt;G.vis=G.vis.filter(v=>v.t<v.dur);
  for(const p of G.parts){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.type!='smoke'&&p.type!='text')p.vy+=420*dt;if(p.type=='text')p.vy*=.95;
    if(p.type!='smoke'&&p.type!='text'&&p.y>floorAt(p.x)+16){p.y=floorAt(p.x)+16;p.vy*=-.3;p.vx*=.6}}
  G.parts=G.parts.filter(p=>p.life>0);if(G.parts.length>500)G.parts.splice(0,G.parts.length-500);
  for(const u of G.units)if(u.hp<=0){G.st.lost[u.s]++;if(u.k=='boss'){G.boss='dead';G.shake=12;sfx('boom');burst(u.x,unitY(u)-60,FAC[G.S[1].f].col,60,260,'confetti');log(`${FAC[G.S[1].f].leader.name} składa rezygnację. Droga do miasta wolna.`)}G.vis.push({type:'die',f:G.S[u.s].f,k:u.k,x:u.x,y:unitY(u),d:dirOf(u.s),z:sizeOf(u),ph:u.ph,t:0,dur:1.5});burst(u.x,unitY(u)-16,FAC[G.S[u.s].f].col,10,120);G.parts.push({x:u.x,y:unitY(u)-10,vx:0,vy:-12,life:1.2,max:1.2,col:'rgba(220,220,230,.5)',size:14,type:'smoke'})}
  G.units=G.units.filter(u=>u.hp>0);
  if(G.goal=='escort'&&!G.units.some(u=>u.k=='cart'))return win(1);
  G.shake*=Math.pow(.02,dt);
  if(!G.duel)ai(1);
}
export function burst(x,y,col,n,sp,type='spark'){for(let i=0;i<n;i++){const a=rnd(-Math.PI,0),v=rnd(.3,1)*sp;G.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.4,.9),max:.9,col:type=='confetti'?pick([col,'#fff',shade(col,.4)]):col,size:type=='debris'?rnd(2,5):rnd(1.5,3),type,rot:rnd(0,6)})}}
export function text(x,y,v,big){G.parts.push({x:x+rnd(-6,6),y,vx:0,vy:-40,life:.9,max:.9,col:big?'#ffcf6b':'#fff',size:big?16:12,type:'text',txt:'-'+v})}
export function ai(s,D=dOf().ai){
  const S=G.S[s],foe=G.units.filter(u=>u.s!=s),near=r=>u=>Math.abs(u.x-S.wall.x)<r;
  if(S.lead<=0&&G.units.length-foe.length>=4)useLeader(s);
  if(S.gold>=cost(s,S.next)&&spawn(s,S.next)){const r=rand(),m=Math.min(G.m,6);
    S.next=r<.4?'inf':r<.68?'ranged':r<.88-.04*m?'heavy':'siege';
    // normalny/trudny: kontra na to, czego przeciwnik ma najwięcej; trudny: obrona muru
    const n=k=>foe.filter(u=>u.k==k).length;
    if(D&&rand()<.4+.25*D){if(n('heavy')>=2)S.next='siege';else if(n('ranged')>=3)S.next='heavy';else if(n('inf')>=4)S.next='ranged'}
    if(D&&G.drop&&G.drop.t<6&&!G.units.some(u=>u.s==s&&Math.abs(u.x-G.drop.x)<300))S.next='heavy'; // najszybsza jednostka po skrzynię
    if(D==2&&foe.some(near(350)))S.next=rand()<.5?'heavy':'inf'}
  if(D)rally(s);
  if(D&&S.up[S.next]<3&&S.gold>upCost(s,S.next)+cost(s,S.next)+40)upgrade(s,S.next);
  if(S.cool<=0&&!D&&rand()<.5)S.cool=4; // łatwy: artyleria wroga często się waha
  if(S.cool<=0){
    let bx=null,bn=2;
    for(const u of foe){const n=foe.filter(v=>Math.abs(v.x-u.x)<50).length;if(n>bn||near(300)(u)&&n>=1&&bn<2){bn=n;bx=u.x}}
    if(bx!=null)fireArty(s,bx+rand()*30-15);
  }
}
// normalny i trudny: słabsza grupa czeka na posiłki zamiast ginąć po jednym, silniejsza rusza razem
export function rally(s){
  const S=G.S[s];if(G.t<S.think)return;S.think=G.t+1;
  const mine=G.units.filter(u=>u.s==s&&KEYS.includes(u.k)),val=l=>l.reduce((a,u)=>a+(KIND[u.k].cost||0)*u.hp/u.max,0),a=val(mine),b=val(G.units.filter(u=>u.s!=s));
  if(S.hold==null){if(mine.length>=2&&a<b*.8&&G.t>S.holdT){toggleHold(s);S.holdT=G.t+RALLY_MAX}}
  else if(a>=b*1.1||mine.length>=9||G.t>S.holdT||G.drop&&G.drop.t>1&&Math.abs(G.drop.x-S.hold)<200){toggleHold(s);S.holdT=G.t+RALLY_GAP}
}
export const RALLY_MAX=18,RALLY_GAP=12; // najdłuższa zbiórka i przerwa między nimi (s)
// zbiórka: wojsko czeka na linii najdalszej jednostki (co najmniej przed własnym murem), aż padnie rozkaz „naprzód”
export function toggleHold(s){
  const S=G.S[s],d=dirOf(s);if(G.over||G.paused)return;
  if(S.hold!=null)S.hold=null;
  else{const base=S.wall.x+d*90;S.hold=G.units.filter(u=>u.s==s&&KEYS.includes(u.k)).reduce((m,u)=>(u.x-m)*d>0?u.x:m,base)}
  if(!s||G.duel){sfx('spawn');log(S.hold!=null?`${FAC[S.f].name}: zbiórka! Wojsko trzyma linię i obrywa o 30% mniej.`:`${FAC[S.f].name}: naprzód!`)}
}
export const leadCd=s=>has(s,'lead')?45:60;
export function useLeader(s){
  const S=G.S[s],E=G.S[1-s],L=FAC[S.f].leader;if(G.over||S.lead>0||G.paused)return false;
  const mine=G.units.filter(u=>u.s==s&&KEYS.includes(u.k));
  if(S.f==1&&!mine.some(u=>!u.big))return false;
  S.lead=leadCd(s);
  if(S.f==0||S.f==8)S.buff=10;
  if(S.f==1){const u=mine.filter(u=>!u.big).sort((a,b)=>(b.x-a.x)*dirOf(s))[0];u.big=true;u.max=KIND[u.k].hp*2.5;u.hp=u.max;burst(u.x,unitY(u)-30,FAC[S.f].col,40,200,'confetti')}
  if(S.f==2){E.frozen=5;E.noInc=12}
  if(S.f==3){S.gold+=120;for(const u of mine)u.hp=Math.min(u.max||KIND[u.k].hp,u.hp+30)}
  if(S.f==5)E.retreat=4;
  if(S.f==6)for(const u of mine){u.hp=u.max||KIND[u.k].hp;burst(u.x,unitY(u)-20,FAC[6].col,6,80,'confetti')}
  if(S.f==7)S.fake=8;
  if(S.f==4){E.cool+=20;for(const u of G.units)if(u.s!=s){u.hp-=35;text(u.x,unitY(u)-52,35);burst(u.x,unitY(u)-20,'#ffffff',8,90,'confetti')}}
  if(!s)G.usedLead=1;G.banner={f:S.f,t:0};sfx('leader');log(`${L.name}: „${L.quote}” ${L.abil}`);
  return true;
}
