import Navigo from 'navigo';
import {BG, DPR, QUAL, VW, buildBG, cv, draw, dropQuality, pxArt, resetBG, resize, view} from './scene.js';
import {bust, circ, drawUnit, line, poly} from './figures.js';
import {$, store} from './dom.js';
import {ACH, CART_GOAL, DIFF, EVENTS, FAC, FLOOR, GOALS, GROUND, HOLD_TIME, KEYS, KIND, MODES, PERKS, VH, WORLD, dirOf, mapOf, pick, rnd, themeOf} from './data.js';
import {G, US, bossMission, camp, cost, dOf, dailyCamp, goalOf, income, isDaily, isDuel, isEndless, leadCd, newBattle, on, owned, packBattle, reload, sceneOf, setCamp, setG, step, unitHp, unpackBattle, upCost} from './logic.js';
import {CMDS, Lockstep, ROOM_RE, newRoomCode, openRoom} from './online.js';
import {MUSIC, MUTE, music, setMusic, setMute, sfx} from './audio.js';

// Interfejs: menu, odprawa, sterowanie, pętla gry i adresy ekranów.
// ================= MENU I ODPRAWA =================
function portrait(cnv,f,k,ph=.8){pxArt(cnv,null,c=>drawUnit(c,f,k,k=='siege'?36:k=='heavy'?30:32,52,1,ph,true,9,k=='siege'?.7:k=='heavy'?.6:.78))}
let DSEL=+(store('cyw-diff')??1);if(!DIFF[DSEL])DSEL=1;
function loadCamp(key='cyw-camp'){try{const c=JSON.parse(store(key)||'null');if(c&&c.ev&&!(c.ev.id===null||EVENTS[c.ev.id]))delete c.ev;if(c)c.perks=(Array.isArray(c.perks)?c.perks:[]).filter(p=>Object.hasOwn(PERKS,p));
  if(c&&FAC[c.me]&&Array.isArray(c.order)&&c.order.every(i=>FAC[i]&&i!=c.me)&&Number.isInteger(c.m)&&c.m>=0&&c.m<c.order.length&&DIFF[c.diff])return c}catch{}return null}
let MODE='',P1=null,net=null; // net: pojedynek przez sieć (patrz ADRESY I SIEĆ)
const saveKey=()=>isEndless()?'cyw-endless':'cyw-camp',saveCamp=()=>{if(!isDaily())store(saveKey(),JSON.stringify(camp))};
const mmss=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
// bitwa dnia: dzisiejsza data u gracza i najlepszy czas z danego dnia
const today=()=>{const d=new Date;return[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-')},plDay=d=>d.split('-').reverse().join('.');
function dayBest(day){try{const b=JSON.parse(store('cyw-dzien'));return b.day==day&&b.t>0?b.t:null}catch{return null}}
// trwająca bitwa: jeden zapis, nadpisywany co kilka sekund i przy wychodzeniu
const BATTLE='cyw-bitwa';
function saveBattle(){if(G&&!G.over&&!net&&camp)store(BATTLE,packBattle())}
const dropBattle=()=>store(BATTLE,''),savedBattle=()=>{const t=store(BATTLE);return t?unpackBattle(t):null};
function resumeBattle(b){setCamp(b.camp);MODE=camp.mode||'';setG(b.G);openBattle();setPause(true)}
function newCamp(o){dropBattle();setCamp({me:o,m:0,diff:DSEL,perks:[],order:FAC.map((_,i)=>i).filter(x=>x!=o&&x!=0)});if(MODE=='endless'){camp.mode=MODE;camp.order=[pick(camp.order)]}}
function pickFac(o){
  if(MODE!='duel'){newCamp(o);return go('odprawa')}
  if(P1==null){P1=o;return refreshMenu()}
  if(o==P1)return;setCamp({mode:'duel',me:P1,m:0,diff:1,perks:[],order:[o],scene:Math.random()*7|0});P1=null;go('odprawa');
}
function refreshMenu(){
  const add=(box,txt,on,fn,cls='btn ghost')=>{const b=document.createElement('button');b.className=cls+(on?' on':'');b.textContent=txt;if(on!=null)b.setAttribute('aria-pressed',on);b.onclick=fn;$(box).append(b)};
  for(const x of['#cont','#diffs','#modes','#netRow'])$(x).innerHTML='';
  const sb=savedBattle();if(sb)add('#cont',`Wróć do bitwy: ${FAC[sb.camp.me].name} kontra ${FAC[sb.camp.order[sb.camp.m]].name}`,null,()=>{resumeBattle(sb);history.pushState({},'',urlOf('odprawa'));go('bitwa')},'btn'); // odprawa musi być w historii tuż pod bitwą (backToBrief)
  for(const[key,what]of[['cyw-camp','misja'],['cyw-endless','bez końca, miasto']]){const c=loadCamp(key);
    if(c)add('#cont',`Kontynuuj: ${FAC[c.me].name} · ${what} ${c.m+1}${c.mode?'':'/'+c.order.length} · ${DIFF[c.diff].name}`,null,()=>{setCamp(c);MODE=c.mode||'';go('odprawa')},'btn')}
  const dc=dailyCamp(today()),db=dayBest(dc.day);add('#cont',`Bitwa dnia: ${FAC[dc.me].name} kontra ${FAC[dc.order[0]].name}${db?` · twój czas ${mmss(db)}`:''}`,null,()=>{setCamp(dc);go('odprawa')});
  for(const k in MODES)add('#modes',MODES[k][0],k==MODE,()=>{MODE=k;P1=null;refreshMenu()});
  $('#modeTxt').textContent=MODES[MODE][1]+(MODE=='endless'?` Rekord: ${+store('cyw-record')||0}.`:'');
  DIFF.forEach((d,i)=>add('#diffs',d.name,i==DSEL,()=>{DSEL=i;store('cyw-diff',i);refreshMenu()}));$('#diffBox').hidden=MODE=='duel';
  $('#netBox').hidden=MODE!='duel';if(MODE=='duel')add('#netRow','Utwórz pokój',null,()=>router.navigate('/pojedynek/'+newRoomCode()));
  const got=achieved();$('#achLbl').textContent=`Osiągnięcia: ${got.length} z ${Object.keys(ACH).length}`;
  $('#ach').innerHTML=Object.entries(ACH).map(([k,[n,d]])=>`<div class="${got.includes(k)?'got':''}"><b>${got.includes(k)?'★':'☆'} ${n}</b><small>${d}</small></div>`).join('');
  $('#facLbl').textContent=MODE!='duel'?'Wybierz frakcję':P1==null?'Gracz 1 (lewa strona): wybierz frakcję':`Gracz 1: ${FAC[P1].name}. Teraz gracz 2 (prawa strona)`;
  $('#facs').querySelectorAll('button').forEach(b=>b.style.opacity=P1==+b.dataset.o?.35:1);
}
function show(...ids){for(const id of['start','brief','game','end','lobby'])$('#'+id).hidden=!ids.includes(id)}
function menu(){leaveBattle();P1=null;if(!Object.hasOwn(MODES,MODE))MODE='';show('start');refreshMenu()}
// zapisuje i zwalnia trwającą bitwę; z gry sieciowej po prostu wychodzi
function leaveBattle(){if(net)closeNet();else saveBattle();setG(null)}
function showBrief(){
  leaveBattle();show('brief');
  const e=camp.order[camp.m],sc=sceneOf(),map=mapOf(sc),duel=isDuel(),A=FAC[camp.me],B=FAC[e];
  $('#briefTitle').textContent=duel?'Pojedynek':B.city;
  $('#briefNo').textContent=[duel?`${A.name} kontra ${B.name}`:isDaily()?`Bitwa dnia ${plDay(camp.day)}`:isEndless()?`Miasto ${camp.m+1}`:`Misja ${camp.m+1} z ${camp.order.length}`,...(duel?[]:[`${A.leader.name} kontra ${B.leader.name}`]),`mapa: ${map.name}`,themeOf(sc).name,...(duel?[]:[dOf().name])].join(' · ');
  $('#briefText').textContent=(duel?'Gracz 1: klawisze 1–4, Q artyleria, E umiejętność, R zbiórka. Gracz 2: klawisze 7–0, U artyleria, I umiejętność, O zbiórka. Shift z cyfrą ulepsza. Artyleria: pierwsze naciśnięcie puszcza celownik w ruch, drugie strzela.':B.brief)+' '+map.txt+(goalOf()?` ${GOALS[goalOf()].join(': ')}`:'')+(isDaily()?` Dziś każdy gra tę samą bitwę. Wygraj jak najszybciej${dayBest(camp.day)?`, do pobicia: ${mmss(dayBest(camp.day))}`:''}.`:'')+(bossMission()?` Uwaga: ${B.leader.name} wyjdzie na pole osobiście.`:'');
  // wydarzenie losuje się raz na misję i siedzi w zapisie
  if(!duel&&camp.m>0&&camp.ev?.m!=camp.m)camp.ev={m:camp.m,id:Math.random()<.65?Math.random()*EVENTS.length|0:null,pick:null};
  if(!duel)saveCamp();
  const ev=!duel&&camp.ev?.m==camp.m&&camp.ev.id!=null?EVENTS[camp.ev.id]:null,evDue=!!ev&&!ev.o[camp.ev.pick];
  $('#eventBox').hidden=!ev;$('#events').innerHTML='';
  if(ev){$('#eventTxt').textContent=ev.t+(evDue?'':` Decyzja: ${ev.o[camp.ev.pick][0]} (${ev.o[camp.ev.pick][1]}).`);
    if(evDue)ev.o.forEach(([n,d],i)=>{const b=document.createElement('button');b.innerHTML=`<b>${n}</b><small>${d}</small>`;b.onclick=()=>{camp.ev.pick=i;showBrief()};$('#events').append(b)})}
  const sb=savedBattle(),same=sb&&(sb.camp.mode||'')==(camp.mode||'')&&sb.camp.m==camp.m&&sb.camp.me==camp.me;
  $('#briefBack').hidden=!same;$('#briefBack').onclick=()=>{resumeBattle(savedBattle());go('bitwa')};$('#briefGo').textContent=same?'Zacznij od nowa':'Do boju';
  // premie: jedna za każdą wygraną misję; propozycje siedzą w zapisie, więc odświeżenie strony ich nie przelosuje
  const left=Object.keys(PERKS).filter(p=>!camp.perks.includes(p)),due=!duel&&left.length>0&&camp.perks.length<camp.m;
  $('#perkBox').hidden=!due&&!camp.perks.length;$('#briefGo').disabled=due||evDue;$('#perks').innerHTML='';
  $('#perkLbl').textContent=due?'Wybierz premię do końca rozgrywki':`Twoje premie: ${camp.perks.map(p=>PERKS[p][0]).join(', ')}`;
  if(due){
    if(!camp.offer?.length||!camp.offer.every(p=>left.includes(p))){camp.offer=left.sort(()=>Math.random()-.5).slice(0,3);saveCamp()}
    for(const p of camp.offer){const b=document.createElement('button');b.innerHTML=`<b>${PERKS[p][0]}</b><small>${PERKS[p][1]}</small>`;b.onclick=()=>{camp.perks.push(p);camp.offer=null;showBrief()};$('#perks').append(b)}}
  duelArt($('#briefArt'),camp.me,e,sc);
}
// pojedynek przywódców w scenerii misji; won: 0/1 = kto wygrał (przegrany leży), undefined = przed bitwą
function duelArt(cnv,me,e,m,won){
  const T=themeOf(m);
  pxArt(cnv,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,T.sky[0]);g.addColorStop(.45,T.sky[2]);g.addColorStop(.7,T.sky[4]);g.addColorStop(.71,'#3e8948');g.addColorStop(1,'#265c42');x.fillStyle=g;x.fillRect(0,0,w,h);
    if(T.stars)for(let i=0;i<30;i++)circ(x,rnd(0,w),rnd(0,h*.6),.5,'#ffffff');if(T.sun||T.moon)circ(x,w*.5,h*.38,6,T.moon?'#e4ecf4':T.sun);if(T.tint){x.fillStyle=T.tint;x.fillRect(0,0,w,h)}},c=>{
    bust(c,me,70,150,1.7,0);c.save();c.translate(350,0);c.scale(-1,1);bust(c,e,0,150,1.7,0);c.restore();
    for(const[f,x,d,i]of[[me,150,1,0],[e,270,-1,1]]){c.save();c.translate(x,128);if(won!=null&&won!=i)c.rotate(-d*1.45);drawUnit(c,f,'inf',0,0,d,1+i,won==null,9,1.2);c.restore()}
    c.font='400 48px "Jacquard 12",monospace';c.fillStyle='#fee761';c.textAlign='center';c.fillText(won==null?'vs':'KO',210,84)});
}
$('#briefGo').onclick=()=>{newBattle();if(!camp.mode&&camp.m==0&&store('cyw-tut')!='1')G.tut=0;openBattle();go('bitwa')};
const achieved=()=>(store('cyw-ach')||'').split(',').filter(k=>Object.hasOwn(ACH,k));
function award(ids){const got=achieved(),fresh=ids.filter(k=>!got.includes(k));if(fresh.length)store('cyw-ach',[...got,...fresh].join(','));return fresh}
function showEnd(s){
  $('#netWait').hidden=true;if(!net)dropBattle();$('#endAch').textContent='';if(net)return netEnd(s);
  const me=s==0,enemy=camp.order[camp.m],duel=isDuel(),st=G.st,sc=sceneOf(),A=FAC[camp.me],B=FAC[enemy];
  $('#endBtns').innerHTML='';sfx(me||duel?'win':'lose');
  const tm=mmss(G.t),v=(a,b)=>duel?`${a} : ${b}`:a;
  $('#endStats').innerHTML=[['Czas bitwy',tm],['Wysłane jednostki',v(...st.sent)],['Pokonani wrogowie',v(st.lost[1],st.lost[0])],['Stracone jednostki',v(...st.lost)],['Strzały artylerii',v(...st.arty)],['Punkty na mapie',duel?v(owned(0),owned(1)):`${owned(0)}/${G.pts.length}`]]
    .map(([a,b])=>`<div><small>${a}</small><b>${b}</b></div>`).join('');
  duelArt($('#endArt'),camp.me,enemy,sc,me?0:1);
  if(!duel&&me){const w=G.S[0].wall,fresh=award([['first',true],['fast',G.t<120],['wall',w.hp>=w.max],['pacifist',!st.arty[0]],['boss',G.boss=='dead'],['cart',G.units.some(u=>u.k=='cart'&&u.x>=CART_GOAL)],['hold',G.goal=='hold'&&G.t>=HOLD_TIME],
    ['drops',st.drops[0]>=3],['hard',!isEndless()&&camp.diff==2&&camp.m==camp.order.length-1],['streak',isEndless()&&camp.m>=9]].filter(x=>x[1]).map(x=>x[0]));
    if(fresh.length)$('#endAch').textContent='★ Nowe osiągnięcie: '+fresh.map(k=>ACH[k][0]).join(', ')}
  const say=(a,b)=>{$('#endTitle').textContent=a;$('#endText').textContent=b};
  const btn=(t,fn,on)=>{const b=document.createElement('button');b.textContent=t;b.className=on?'btn':'btn ghost';b.onclick=fn;$('#endBtns').append(b)};
  if(duel){const[W,L]=me?[A,B]:[B,A];say(`Gracz ${s+1} wygrywa!`,`${W.name} wchodzą do miasta ${L.city}. ${L.name} żądają ponownego przeliczenia głosów.`);
    btn('Rewanż',()=>{camp.scene=Math.random()*7|0;backToBrief()},true)}
  else if(isDaily()&&me){const old=dayBest(camp.day),rec=!old||G.t<old,d=plDay(camp.day);if(rec)store('cyw-dzien',JSON.stringify({day:camp.day,t:G.t}));
    say(rec&&old?'Nowy rekord dnia!':'Bitwa dnia wygrana!',`${B.city}: zdobyte w ${tm}.${rec?'':` Twój najlepszy czas dzisiaj: ${mmss(old)}.`} Jutro nowa bitwa.`);
    btn('Skopiuj wynik',e=>{e.target.textContent=copy(`Cywilizacja z Dykty, bitwa dnia ${d}: ${A.name} kontra ${B.name}, wygrana w ${mmss(rec?G.t:old)}. Pobijesz? ${location.origin}/bitwa-dnia/odprawa`)?'Skopiowane':'Nie udało się skopiować'},true);btn('Popraw czas',backToBrief)}
  else if(me&&!isEndless()&&camp.m==camp.order.length-1){store(saveKey(),'');camp.done=true;say('Kampania wygrana!',`${A.name} rządzą wszystkimi stolicami. Pierwsza decyzja: powołać komisję do spraw świętowania. Druga: rozwiązać komisję.`);btn('Nowa kampania',goMenu,true);go('wynik',true);return}
  else if(me){
    const held=G.goal=='hold'&&G.t>=HOLD_TIME,cart=G.units.some(u=>u.k=='cart'&&u.x>=CART_GOAL);
    held?say('Wytrzymaliście!',`${B.name} wracają do domu. Oficjalnie: planowo.`):cart?say('Wóz dojechał!',`Dykta jest na miejscu. ${B.city} poddaje się na sam jej widok.`):say('Miasto zdobyte!',`${B.city} jest wasze. ${B.name} wydają oświadczenie, że i tak go nie chcieli.`);
    camp.m++;if(isEndless()){camp.order.push(pick(FAC.map((_,i)=>i).filter(i=>i&&i!=camp.me&&i!=enemy)));record(camp.m)}
    saveCamp();btn('Dalej',backToBrief,true)}
  else if(isEndless()){const best=record(camp.m);store(saveKey(),'');camp.done=true;say('Koniec passy',`Zdobyte miasta: ${camp.m}. Rekord: ${best}. ${A.name} przechodzą do opozycji pozaparlamentarnej.`);
    btn('Od nowa',()=>{newCamp(camp.me);backToBrief()},true)}
  else{say('Klęska',G.goal=='escort'&&!G.units.some(u=>u.k=='cart')?'Wóz z dyktą poszedł w drzazgi. Ubezpieczyciel twierdzi, że to był karton.':`Wróg wszedł do miasta ${A.city}. ${A.name} przechodzą do opozycji pozaparlamentarnej.`);btn('Spróbuj jeszcze raz',backToBrief,true)}
  btn('Menu',goMenu);go('wynik',true);
}
// navigator.clipboard wymaga HTTPS, a gra bywa otwierana po zwykłym adresie w domowej sieci
function copy(text){const t=document.createElement('textarea');t.value=text;t.style.cssText='position:fixed;top:0;opacity:0';document.body.append(t);t.select();let ok=false;try{ok=document.execCommand('copy')}catch{}t.remove();return ok}
function record(n){const best=Math.max(n,+store('cyw-record')||0);store('cyw-record',String(best));return best}

let ctl=[];
// dwóch graczy przy jednym ekranie; przez sieć każdy widzi tylko swoje karty
const twoUp=()=>G.duel&&!net,mySide=()=>net?net.side:0;
// jedyna droga od przycisków i klawiszy do logiki: lokalnie od razu, przez sieć w swojej turze
function act(name,s,...a){if(!net)return CMDS[name](s,...a);if(s==net.side&&net.game)net.game.cmd(name,...a)}
function openBattle(){ // ekran bitwy dla istniejącego G (nowego albo wczytanego)
  const me=mySide(),A=FAC[G.S[me].f],B=FAC[G.S[1-me].f],two=twoUp();
  $('#hudFac').textContent=two?'Pojedynek':A.name;$('#hudFac').style.color=two?'':A.col;$('#game').classList.toggle('duel',two);
  resetBG();$('#hudMission').textContent=G.duel?(two?A.name+' ':'')+`kontra ${B.name}`:isDaily()?`Bitwa dnia · ${B.name}`:`${isEndless()?`Miasto ${G.m+1}`:`Misja ${G.m+1}/${camp.order.length}`} · ${B.name}${G.goal?' · '+GOALS[G.goal][0]:''}`;
  $('#pause').hidden=true;$('#pauseBtn').textContent='⏸';$('#speedBtn').textContent='×'+G.speed;$('#speedBtn').hidden=!!net;$('#sayBtn').hidden=!net;$('#sayList').hidden=$('#said').hidden=true;$('#tip').hidden=true;$('#ticker').textContent=G.ticker;
  for(const x of['#controls','#controls2','#side0','#side1'])$(x).innerHTML='';
  ctl=two?[buildControls(0,$('#controls')),buildControls(1,$('#controls2'))]:[buildControls(me,$('#controls'))];
}
function buildControls(s,box){
  const f=G.S[s].f,F=FAC[f],cards=[];box.innerHTML='';$('#side'+s).innerHTML='';
  const k2=s&&twoUp();if(twoUp()){const h=$('#side'+s);h.innerHTML=`<b style="color:${F.col}">${F.name}</b><button class="chip hold"></button><span></span>`;h.querySelector('button').onclick=()=>act('hold',s)}
  const card=(name,sub,key,fn)=>{const b=document.createElement('button');b.className='uc';b.style.setProperty('--c',F.col);b.onclick=fn;
    b.innerHTML=`<canvas class="pt" width="32" height="28"></canvas><div class="tx"><b>${name}</b><small>${sub}</small><small></small></div><span class="key">${key}</span><i class="bar"></i>`;return b};
  KEYS.forEach((k,i)=>{
    const b=card(F.units[k],`💰 ${cost(s,k)} · ⚔ ${KIND[k].dmg} · ❤ ${Math.round(unitHp(s,k))}`,(k2?'7890':'1234')[i],()=>act('spawn',s,k));portrait(b.querySelector('canvas'),f,k);
    const w=document.createElement('div'),up=document.createElement('button');w.className='ucw';up.className='up';up.onclick=()=>act('upgrade',s,k);w.append(b,up);box.append(w);cards.push([b,k,up])});
  const a=card(F.arty,'',k2?'U':'Q',()=>toggleAim(s));a.style.removeProperty('--c');
  pxArt(a.querySelector('canvas'),null,c=>{for(let i=0;i<8;i++){const an=i/8*Math.PI*2;poly(c,[32+Math.cos(an)*12,30+Math.sin(an)*12,32+Math.cos(an+.2)*22,30+Math.sin(an+.2)*22,32+Math.cos(an+.4)*12,30+Math.sin(an+.4)*12],i%2?'#f77622':'#feae34')}circ(c,32,30,11,'#3a4466');circ(c,28,26,3,'#8b9bb4');line(c,38,20,44,12,2.5,'#b86f50');circ(c,45,11,2.5,'#fee761')});
  const ld=card(F.leader.abil,F.leader.name,k2?'I':'E',()=>act('lead',s));pxArt(ld.querySelector('canvas'),null,c=>bust(c,f,32,56,.75,0));
  box.append(a,ld);return{s,cards,a,ld};
}
function toggleAim(s){
  const S=G.S[s];if(S.cool>0||G.paused||G.over)return;
  if(!twoUp()){G.aim=!G.aim;return}
  if(S.ret==null){S.ret=s?VW-60:60;S.rd=dirOf(s)}else{act('arty',s,G.cam+S.ret);S.ret=null}
}
const TUT=[
 ['Wyślij piechotę: pierwsza karta na dole (albo klawisz 1). Tylko piechota zdobywa miasto.',()=>G.st.sent[0]>0],
 ['Farmy dają złoto, kopalnie przyspieszają artylerię. Postój wojskiem przy fladze, aż pasek się zapełni.',()=>G.pts.some(p=>p.owner==0)],
 ['Artyleria: kliknij jej kartę (albo Q), potem wskaż cel na mapie.',()=>G.st.arty[0]>0],
 ['Gdy karta przywódcy się naładuje, użyj jej (E). Każdy przywódca ma inną umiejętność.',()=>G.usedLead],
 ['Zbiórka (R) zatrzymuje wojsko: razem obrywa o 30% mniej, ale uważaj na artylerię. Naprzód wysyła całą grupę.',()=>G.S[0].hold!=null],
 ['Rozbij mur wroga i wprowadź piechotę do jego miasta. Powodzenia!',()=>G.t-G.tutT>7]];
function endTut(){store('cyw-tut','1');if(G)G.tut=null;$('#tip').hidden=true}
function tutorial(){
  if(G.tut==null)return;const[txt,done]=TUT[G.tut];
  if(done()||G.t-G.tutT>45){G.tut++;G.tutT=G.t;if(G.tut>=TUT.length)return endTut()}
  $('#tip').hidden=false;$('#tipTxt').textContent=`${G.tut+1}/${TUT.length} · ${TUT[G.tut][0]}`;
}
$('#tipSkip').onclick=endTut;
function setPause(p,leaving=false){if(!G||G.over)return;G.leaving=leaving;net?net.game.cmd('pause',p):applyPause(p)}
function applyPause(p){
  G.paused=p;G.aim=false;if(!p)G.leaving=false;
  $('#pauseTxt').textContent=(G.leaving?'Wyjść z bitwy? Cofnij jeszcze raz albo kliknij Menu. ':'')+(net?'Pauza działa u obu graczy. Wyjście kończy pojedynek.':'Bitwa jest zapisana, możesz do niej wrócić z menu.');
  $('#pause').hidden=!p;$('#pauseBtn').textContent=p?'▶':'⏸'}
function setSpeed(v){if(!G||net)return;G.speed=v;$('#speedBtn').textContent='×'+v}
let camHold=0; // pojedynek: po ręcznym przesunięciu kamera chwilę nie goni frontu
$('#holdBtn').onclick=()=>act('hold',mySide());$('#pauseBtn').onclick=()=>setPause(!G.paused);$('#speedBtn').onclick=()=>setSpeed(G.speed==2?1:2);$('#resume').onclick=()=>setPause(false);$('#quit').onclick=()=>{goMenu()};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&!G.over){setPause(true);saveBattle()}});
addEventListener('pagehide',saveBattle);
function hud(){
  tutorial();
  const me=mySide(),two=twoUp(),S0=G.S[me],put=(e,t)=>{if(e.textContent!=t)e.textContent=t}; // DOM ruszamy tylko, gdy coś się zmieniło
  put($('#hudGold'),''+Math.floor(S0.gold));put($('#hudInc'),`+${income(me).toFixed(1)}/s`);
  for(const[id,t]of[['#hudFarm','farm'],['#hudMine','mine']])put($(id),`${owned(me,t)}/${G.pts.filter(p=>p.type==t).length}`);
  ctl.forEach(({s,cards,a,ld})=>{const S=G.S[s],hb=two?$('#side'+s+' .hold'):$('#holdBtn');put(hb,(S.hold!=null?'⚔ Naprzód':'✋ Zbiórka')+(two?` (${s?'O':'R'})`:''));hb.classList.toggle('on',S.hold!=null);
    if(two)put($('#side'+s).lastChild,`💰 ${Math.floor(S.gold)} +${income(s).toFixed(1)}/s · 🌻 ${owned(s,'farm')} · ⛏️ ${owned(s,'mine')}`);
    for(const[b,k,up]of cards){const c=cost(s,k);b.disabled=S.gold<c;b.style.setProperty('--p',Math.min(1,S.gold/c));
      const lv=S.up[k],uc=upCost(s,k);put(up,lv>=3?'★★★ maks.':`${'★'.repeat(lv)}⬆ ${uc}`);up.disabled=lv>=3||S.gold<uc;up.title=lv>=3?'Maksymalny poziom':`Ulepsz (Shift+${(s&&two?'7890':'1234')[KEYS.indexOf(k)]}): +20% życia i obrażeń za ${uc} złota`}
    const R=reload(s),aim=two?S.ret!=null:G.aim,sm=e=>e.querySelectorAll('small');a.classList.toggle('on',aim);a.disabled=S.cool>0;a.style.setProperty('--p',1-S.cool/R);
    put(sm(a)[0],S.cool>0?`przeładowanie ${Math.ceil(S.cool)} s`:aim?(two?'naciśnij, żeby strzelić':'kliknij cel na mapie'):`gotowa · co ${Math.round(R)} s`);
    ld.disabled=S.lead>0;ld.style.setProperty('--p',1-S.lead/leadCd(s));put(sm(ld)[1],S.lead>0?`odnowienie ${Math.ceil(S.lead)} s`:FAC[S.f].leader.desc)});
  cv.classList.toggle('aim',G.aim);
}
const toWorld=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*VW+G.cam,(e.clientY-r.top)/r.height*VH,(e.clientX-r.left)/r.width]};
let drag=null;
cv.addEventListener('pointerdown',e=>{if(!G)return;drag={x:e.clientX,cam:G.cam,moved:false};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!G)return;view.hoverX=toWorld(e)[0];if(!drag)return;const r=cv.getBoundingClientRect(),dx=(e.clientX-drag.x)/r.width*VW;if(Math.abs(dx)>6)drag.moved=true;if(drag.moved){G.cam=drag.cam-dx;camHold=performance.now()+3000}});
cv.addEventListener('pointerleave',()=>view.hoverX=null);
cv.addEventListener('pointerup',e=>{
  if(!drag)return;const d=drag;drag=null;if(d.moved||!G||G.over||G.paused)return;
  const[x,y,fx]=toWorld(e);
  if(y<32){G.cam=(fx*VW-12)/(VW-24)*WORLD-VW/2;camHold=performance.now()+3000;return} // minimapa
  if(G.aim){act('arty',mySide(),x);G.aim=false}
});
const held={};
addEventListener('keydown',e=>{
  if(!G||G.over||$('#game').hidden)return;held[e.key]=true;
  if(e.key==' '||e.key=='p'||e.key=='P'){e.preventDefault();setPause(!G.paused);return}
  if(e.key=='m'||e.key=='M')setMute(!MUTE);
  if(e.key=='n'||e.key=='N')setMusic(!MUSIC);
  if(G.paused)return;
  if(e.key=='f'||e.key=='F')setSpeed(G.speed==2?1:2);
  const dg=e.code.startsWith('Digit')?e.code[5]:'',i2='7890'.indexOf(dg);
  if(e.shiftKey&&dg>='1'&&dg<='4'){act('upgrade',mySide(),KEYS[dg-1]);return}
  if(twoUp()){if(dg&&i2>=0){act(e.shiftKey?'upgrade':'spawn',1,KEYS[i2]);return}
    if(e.repeat)return;if(e.key=='u'||e.key=='U')toggleAim(1);if(e.key=='i'||e.key=='I')act('lead',1);if(e.key=='o'||e.key=='O')act('hold',1)}
  const i='1234'.indexOf(e.key);if(i>=0)act('spawn',mySide(),KEYS[i]);
  if((e.key=='q'||e.key=='Q')&&!e.repeat)toggleAim(mySide());
  if((e.key=='r'||e.key=='R')&&!e.repeat&&!e.metaKey&&!e.ctrlKey)act('hold',mySide());
  if(e.key=='e'||e.key=='E')act('lead',mySide());
  if(e.key=='Escape')G.aim=false;
  if(e.key.startsWith('Arrow'))e.preventDefault();
});
addEventListener('keyup',e=>held[e.key]=false);
let rzT;addEventListener('resize',()=>{clearTimeout(rzT);rzT=setTimeout(()=>{if(G)resize()},150)});

const mb=$('#menuBg'),mbx=mb.getContext('2d'),MU=[];
function menuFrame(now,dt){
  const r=Math.min(2,devicePixelRatio||1),W=Math.round(innerWidth*r),H=Math.round(innerHeight*r);if(mb.width!=W||mb.height!=H){mb.width=W;mb.height=H}
  if(!BG)buildBG();
  const t=now/1000,k=Math.max(H/VH,W/VW),vis=W/k,oy=(H-VH*k)*.7,cam=t*16%(WORLD-vis),x=mbx,D=DPR;
  x.setTransform(k/D,0,0,k/D,0,oy);x.imageSmoothingEnabled=true;x.drawImage(BG.sky,0,0);
  for(const cl of BG.clouds){const cx=((cl.x+t*cl.v-cam*.08)%(VW+600)+VW+600)%(VW+600)-300;x.drawImage(BG.cloud,cx*D,cl.y*D)}
  for(const[n,p]of[['far',.15],['mid',.35],['near',.62]])x.drawImage(BG[n],-cam*p*D,0);
  x.drawImage(BG.ground,-cam*D,(GROUND-12)*D);
  if(MU.length<12&&Math.random()<dt*1.2){const d=Math.random()<.5?1:-1,f=1+(Math.random()*8|0),kk=pick(KEYS);MU.push({f,k:kk,d,x:d>0?cam-80:cam+vis+80,ph:rnd(0,6),lane:rnd(0,30)})}
  x.setTransform(k,0,0,k,-cam*k,oy);
  for(const u of MU.sort((a,b)=>a.lane-b.lane)){const sp=KIND[u.k].speed;u.x+=u.d*sp*dt;u.ph+=dt*sp*.22;
    const y=FLOOR-4+u.lane*.55;x.fillStyle='rgba(24,20,37,.3)';x.beginPath();x.ellipse(u.x,y+1,u.k=='heavy'||u.k=='siege'?30:14,4,0,0,7);x.fill();drawUnit(x,u.f,u.k,u.x,y,u.d,u.ph,true,9,US)}
  for(let i=MU.length-1;i>=0;i--)if(MU[i].x<cam-120||MU[i].x>cam+vis+120)MU.splice(i,1);
  x.setTransform(W/VW,0,0,H/VH,0,0);x.drawImage(BG.vig,0,0,VW,VH);
}
let last=performance.now(),slow=0,saveT=0;
function frame(now){
  const raw=now-last,dt=Math.min(.05,raw/1000);last=now;
  if(G&&!G.over&&!G.paused&&raw<100){slow+=((raw>24)-slow)*.01;if(slow>.6&&DPR>1&&QUAL>.55){slow=0;dropQuality()}} // stale poniżej ~40 kl./s: zmniejsz rozdzielczość
  if(G&&!$('#game').hidden){
    if(held.ArrowLeft)G.cam-=700*dt;if(held.ArrowRight)G.cam+=700*dt;if(held.ArrowLeft||held.ArrowRight)camHold=now+3000;
    if(twoUp()&&!G.paused&&now>camHold&&!drag){const xs=s=>G.units.filter(u=>u.s==s).map(u=>u.x),a=Math.max(G.S[0].wall.x,...xs(0)),b=Math.min(G.S[1].wall.x,...xs(1));G.cam+=((a+b)/2-VW/2-G.cam)*Math.min(1,dt*2)}
    G.cam=Math.max(0,Math.min(WORLD-VW,G.cam));
    if(net)netStep(raw/1000);
    else if(!G.paused){for(let i=0;i<G.speed;i++)step(dt);if((saveT+=dt)>3){saveT=0;saveBattle()}
      for(const S of G.S)if(S.ret!=null){S.ret+=S.rd*420*dt*G.speed;if(S.ret<40||S.ret>VW-40){S.ret=Math.max(40,Math.min(VW-40,S.ret));S.rd*=-1}}} // celownik pojedynku
    if(G){draw();hud();netWait()}
  }
  if(!$('#start').hidden)menuFrame(now,dt);mb.hidden=$('#start').hidden;music();
  requestAnimationFrame(frame);
}

// shortcut: Orkowie (indeks 0) tylko ukryci, ich kod rysowania został, żeby nie przenumerowywać frakcji
$('#facs').innerHTML=FAC.map((f,o)=>o==0?'':`<button class="fc" style="--c:${f.col}" data-o="${o}"><canvas width="140" height="44"></canvas><b>${f.name}</b><span><strong style="color:var(--ink);font-weight:500">${f.leader.name}</strong> · ${f.leader.abil}: ${f.leader.desc}.</span><span>${f.perk}</span><span>${Object.values(f.units).join(' · ')}</span></button>`).join('');
$('#facs').querySelectorAll('button').forEach(b=>{const o=+b.dataset.o;
  pxArt(b.querySelector('canvas'),(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#262b44');g.addColorStop(.5,'#68386c');g.addColorStop(.74,'#f6757a');g.addColorStop(.75,'#3e8948');g.addColorStop(1,'#265c42');x.fillStyle=g;x.fillRect(0,0,w,h)},
    c=>{bust(c,o,30,88,.95,0);drawUnit(c,o,'inf',84,80,1,.3,true,9,1.05);drawUnit(c,o,'ranged',118,80,1,2.4,true,9,1.05);drawUnit(c,o,'heavy',165,80,1,1.2,true,9,.85);drawUnit(c,o,'siege',232,80,1,0,true,9,.8)});
  b.onclick=()=>pickFac(o)});

resize();setMute(MUTE);setMusic(MUSIC);$('#mute').onclick=()=>setMute(!MUTE);$('#music').onclick=()=>setMusic(!MUSIC);
on.log=t=>$('#ticker').textContent=t;on.sfx=sfx;on.win=showEnd;
requestAnimationFrame(frame);

// ================= ADRESY I SIEĆ =================
// ekran zmienia tylko router; przejścia: go(), goMenu(), backToBrief()
const SLUG={'':'kampania',daily:'bitwa-dnia',endless:'bez-konca',duel:'pojedynek'};
const urlOf=screen=>`/${SLUG[camp.mode||'']}/${screen}`;
// w trakcie bitwy „wstecz” tylko pauzuje i pyta; drugie „wstecz” wychodzi. Musi być podpięte przed routerem, żeby go zatrzymać
addEventListener('popstate',e=>{
  if(!G||G.over||G.leaving||$('#game').hidden)return;
  e.stopImmediatePropagation();history.pushState({},'',net?net.url:urlOf('bitwa'));setPause(true,true);
});
const router=new Navigo('/');
function go(screen,replace){router.navigate(urlOf(screen),replace?{historyAPIMethod:'replaceState'}:{})}
function goMenu(){router.navigate('/')}
// wynik zastąpił bitwę, więc tuż przed nim w historii jest odprawa; cofnięcie zamiast nowego wpisu, żeby historia nie rosła z każdą misją
function backToBrief(){history.back()}
const goHome=()=>router.navigate('/',{historyAPIMethod:'replaceState'});
// czy jest rozgrywka dla tego trybu: w pamięci albo zapisana w przeglądarce (pojedynku nie zapisujemy)
function haveCamp(mode){
  if(camp&&!camp.done&&!camp.net&&(camp.mode||'')==mode)return true;
  MODE=mode;const c=mode=='duel'?null:mode=='daily'?dailyCamp(today()):loadCamp(mode?'cyw-endless':'cyw-camp');if(c)setCamp(c);return!!c;
}
router.on('/',menu);
for(const mode in SLUG){
  const at=screen=>`/${SLUG[mode]}/${screen}`,toBrief=()=>haveCamp(mode)?go('odprawa',true):goHome();
  router.on(at('odprawa'),()=>haveCamp(mode)?showBrief():goHome());
  // po odświeżeniu bitwa wraca z zapisu, a wynik już nie: wtedy odprawa
  router.on(at('bitwa'),()=>{if(!G||G.over){const b=savedBattle();if(!b||(b.camp.mode||'')!=mode)return toBrief();resumeBattle(b)}show('game');resize()});
  router.on(at('wynik'),()=>G&&G.over?show('game','end'):toBrief());
}
// --- pokój gry sieciowej: jeden adres na poczekalnię, bitwę i wynik ---
router.on('/pojedynek/:kod',({data})=>{if(!ROOM_RE.test(data.kod))return goHome();leaveBattle();joinRoom(data.kod)});
function closeNet(){const n=net;net=null;n.room.send({t:'bye'});n.room.close();$('#netWait').hidden=true}
function joinRoom(code){
  const n=net={side:0,url:'/pojedynek/'+code,peer:false,mine:null,theirs:null,ready:false,peerReady:false,game:null,err:'',on:false,lost:false,quit:null,back:null};MODE='duel';
  n.room=openRoom(code,{seat:()=>n.game?n.side:null,closed(taken){n.on=n.peer=n.peerReady=false;n.lost=true;if(taken)return netStop('Ten pokój jest otwarty w innej karcie.');if(!n.game)drawLobby()},message(m){
    const live=n.game&&!n.game.done;
    if(m.t=='full'){n.room.close();return netStop('W tym pokoju grają już dwie osoby.')}
    if(m.t=='join'){const s=m.side?1:0;n.on=true;n.peer=!!m.peer;if(n.game&&s!=n.side){n.side=s;return netStop('Nie udało się wrócić do bitwy, twoje miejsce jest zajęte.')}n.side=s;if(n.peer)netHello()}
    else if(m.t=='peer'){n.peer=!!m.on;n.theirs=null;n.peerReady=false;n.back=null;if(n.peer)netHello()}
    // obie strony witają się po każdym połączeniu: albo dosyłają brakujące tury, albo całą bitwę, albo wybór z poczekalni
    else if(m.t=='hello'){
      if(n.game&&m.id===n.game.seed){if(!n.game.resend(m.next))return netStop('Nie udało się wrócić do bitwy.')}
      else if(live&&m.id==null)netHistory();
      else if(m.id==null||m.id===n.quit)netTell()}
    else if(m.t=='back'&&!n.game&&m.seed!==n.quit&&okStart(m)&&[m.got,m.sent].every(v=>Number.isInteger(v)&&v>0&&v<1e5))n.back={...m,log:[]};
    else if(m.t=='log'&&n.back&&Array.isArray(m.l)){const b=n.back;b.log.push(...m.l.filter(e=>Array.isArray(e)&&Array.isArray(e[2])));
      if(m.end){n.back=null;[n.mine,n.theirs]=n.side?[b.f[1],b.f[0]]:b.f;netBattle(b.seed,b.scene,b);return netHello()}}
    else if(m.t=='bye'){if(live)return netStop('Rywal wyszedł z gry.')}
    else if(m.t=='say'){if(n.game&&Object.hasOwn(SAY,m.i))said(m.i,1-n.side)}
    else if(m.t=='pick'){n.theirs=FAC[m.f]&&m.f>0?m.f:null;n.peerReady=!!m.ready;if(live)return netStop('Rywal przerwał bitwę.')}
    else if(m.t=='start'&&n.side==1&&!n.game&&okStart(m)){[n.theirs,n.mine]=m.f;return netBattle(m.seed,m.scene)}
    else if(m.t=='turn')return n.game?.receive(m);
    if(!n.game){
      if(hostStart())return;
      drawLobby()}
  }});
  setG(null);show('lobby');drawLobby();
}
const okStart=m=>Number.isInteger(m.seed)&&m.scene>=0&&m.scene<7&&Number.isInteger(m.scene)&&m.f?.length==2&&m.f.every(f=>f>0&&FAC[f]);
const netHello=()=>{const g=net.game;net.room.send({t:'hello',id:g&&!g.done?g.seed:null,next:g?g.got+1:0})};
function netHistory(){const{parts,...h}=net.game.history();net.room.send({t:'back',seed:net.game.seed,scene:camp.scene,f:[camp.me,camp.order[0]],...h});parts.forEach((l,i)=>net.room.send({t:'log',l,end:i==parts.length-1}))}
// martwe połączenie (np. po zmianie Wi-Fi) potrafi długo udawać żywe, więc po kilku sekundach ciszy łączy się od nowa
let clock=null,redialAt=0;
function netStep(dt){const n=net,g=n.game;g.advance(dt);if(net!=n||n.game!=g)return;if(g.wait<8)redialAt=8;else if(g.wait>redialAt){redialAt=g.wait+8;if(n.peer)n.room.redial()}}
function netWait(){const w=net?.game?net.game.wait:0;$('#netWait').hidden=!(w>.6);if(w>.6)$('#netWaitTxt').textContent=!net.on?'Brak połączenia. Łączę ponownie…':net.peer?'Czekam na rywala…':'Rywal stracił połączenie. Bitwa czeka, aż wróci.'}
const SAY=['Dykta trzyma!','Proszę o ponowne przeliczenie.','To był falstart.','Szacunek.'];let saidT=0;
function said(i,s){const b=$('#said');b.textContent=(s==net.side?'Ty: ':'Rywal: ')+SAY[i];b.className=s?'right':'';b.hidden=false;clearTimeout(saidT);saidT=setTimeout(()=>b.hidden=true,3500)}
$('#sayList').append(...SAY.map((t,i)=>{const b=document.createElement('button');b.className='btn ghost';b.textContent=t;b.onclick=()=>{$('#sayList').hidden=true;if(net?.game){net.room.send({t:'say',i});said(i,net.side)}};return b}));
$('#sayBtn').onclick=()=>{$('#sayList').hidden=!$('#sayList').hidden};$('#netQuit').onclick=()=>goMenu();
const netTell=()=>net.room.send({t:'pick',f:net.mine,ready:net.ready});
// powrót do poczekalni z powodem; wybór frakcji zostaje
function netStop(why){if(net.game)net.quit=net.game.seed;net.err=why;net.game=null;net.ready=false;setG(null);show('lobby');if(net.on)netTell();drawLobby()}
function netBattle(seed,scene,back){
  const n=net,f=n.side?[n.theirs,n.mine]:[n.mine,n.theirs];n.err='';n.ready=n.peerReady=false;
  setCamp({mode:'duel',net:true,me:f[0],m:0,diff:1,perks:[],order:[f[1]],scene});
  n.game=new Lockstep(n.side,seed,{send:m=>n.room.send(m),pause:applyPause,fail:netStop});n.game.start();if(n.side)G.cam=WORLD-VW;
  openBattle();show('game');resize();
  if(!clock){clock=new Worker(new URL('./tick.js',import.meta.url),{type:'module'});clock.onmessage=()=>{if(!document.hidden||!net?.game||!G||G.over)return;const now=performance.now(),d=now-last;last=now;netStep(d/1000)}}
  if(back){on.sfx=()=>{};try{n.game.replay(back)}finally{on.sfx=sfx}} // odtwarzanie całej bitwy bez dźwięków
}
function netEnd(s){
  const won=s==net.side,A=FAC[G.S[s].f],B=FAC[G.S[1-s].f],st=G.st,me=net.side;sfx(won?'win':'lose');net.game.done=true;
  $('#endTitle').textContent=won?'Wygrana!':'Przegrana';$('#endText').textContent=`${A.name} wchodzą do miasta ${B.city}. ${B.name} żądają ponownego przeliczenia głosów.`;
  $('#endStats').innerHTML=[['Czas bitwy',mmss(G.t)],['Wysłane jednostki',`${st.sent[me]} : ${st.sent[1-me]}`],['Pokonani wrogowie',`${st.lost[1-me]} : ${st.lost[me]}`]].map(([a,b])=>`<div><small>${a}</small><b>${b}</b></div>`).join('');
  duelArt($('#endArt'),G.S[0].f,G.S[1].f,G.sc,s);$('#endBtns').innerHTML='';
  for(const[t,fn,c]of[['Rewanż',()=>netStop(''),'btn'],['Menu',goMenu,'btn ghost']]){const b=document.createElement('button');b.textContent=t;b.className=c;b.onclick=fn;$('#endBtns').append(b)}
  show('game','end');
}
function drawLobby(){
  const n=net;$('#roomUrl').value=location.origin+n.url;
  $('#lobbyTxt').textContent=n.err||(!n.on?n.lost?'Brak połączenia z serwerem pokoi. Próbuję ponownie…':'Łączę z serwerem pokoi…':!n.peer?'Wyślij ten adres drugiej osobie i poczekaj, aż dołączy.':n.mine==null?'Rywal jest w pokoju. Wybierz frakcję.':n.mine==n.theirs?'Rywal wybrał tę samą frakcję. Jedna z osób musi zmienić.':n.ready?'Czekam, aż rywal będzie gotowy…':n.peerReady?'Rywal jest gotowy i czeka na ciebie.':'Kliknij „Gotowe”, gdy chcesz zacząć.');
  $('#lobbySide').textContent=n.on?`Grasz po ${n.side?'prawej':'lewej'} stronie mapy${n.theirs?` · rywal: ${FAC[n.theirs].name}`:''}`:'';
  $('#lobbyFacs').innerHTML='';FAC.forEach((f,i)=>{if(!i)return;const b=document.createElement('button');b.className='btn ghost'+(n.mine==i?' on':'');b.setAttribute('aria-pressed',n.mine==i);b.textContent=f.name;b.title=f.perk;b.onclick=()=>{n.mine=i;n.ready=false;n.err='';netTell();drawLobby()};$('#lobbyFacs').append(b)});
  $('#lobbyPerk').textContent=n.mine?FAC[n.mine].perk:'';
  $('#lobbyGo').disabled=!n.peer||!n.mine||n.mine==n.theirs||n.ready;
}
// bitwę zaczyna gospodarz (strona 0), gdy obie osoby są gotowe; ziarno i frakcje wysyła rywalowi
function hostStart(){
  const n=net;if(n.side||!n.peer||!n.ready||!n.peerReady||!n.theirs||n.mine==n.theirs)return false;
  const seed=Math.random()*2**31|0,scene=Math.random()*7|0;n.room.send({t:'start',seed,scene,f:[n.mine,n.theirs]});netBattle(seed,scene);return true;
}
$('#lobbyGo').onclick=()=>{const n=net;n.ready=true;n.err='';netTell();
  if(!hostStart())drawLobby()};
$('#lobbyMenu').onclick=()=>goMenu();
$('#roomCopy').onclick=()=>{const i=$('#roomUrl'),ok=copy(i.value);if(!ok)i.select();$('#roomCopy').textContent=ok?'Skopiowane':'Zaznaczone'};

router.notFound(goHome);
router.resolve();

// działanie bez internetu i instalacja: przeglądarka pozwala na to tylko po HTTPS (albo na localhost)
if(import.meta.env.PROD&&'serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
