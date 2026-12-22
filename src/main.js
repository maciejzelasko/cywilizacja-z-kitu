import Navigo from 'navigo';

const $=s=>document.querySelector(s);
let VW=960; // szerokość kadru; na telefonie w pionie węższa
const WORLD=2400,VH=440,GROUND=318,FLOOR=GROUND+34;
const KIND={
  inf:   {hp:60, dmg:8, rate:1,  range:22, speed:32,cost:20,capture:true},
  ranged:{hp:40, dmg:7, rate:1.2,range:140,speed:28,cost:30},
  heavy: {hp:140,dmg:14,rate:1.2,range:26, speed:46,cost:55},
  siege: {hp:50, dmg:40,rate:3,  range:180,speed:18,cost:70,wallMul:2.5,unitMul:.5}};
const KEYS=Object.keys(KIND);
KIND.boss={hp:900,dmg:22,rate:1.5,range:50,speed:15,capture:true}; // poza KEYS: nie da się go kupić
const FAC=[
 {name:'Orkowie',col:'#86c440',atk:1.25,perk:'WAAAGH! +25% obrażeń. Myślenie opcjonalne.',arty:'Katapulta z Kumplem',sigil:'⚒',
  units:{inf:'Chłopak z Toporem',ranged:'Goblin z Łukiem',heavy:'Jeździec na Dziku',siege:'Troll z Taranem'},
  city:'Błotogród',leader:{name:'Władca Oka',abil:'Spojrzenie Oka',desc:'+50% obrażeń całej armii na 10 s',quote:'Oko widzi wszystko. Zwłaszcza twój mur.'},brief:'Orkowie stoją za rzeką. Mają topory, dziki i zero planu. Brak planu to ich jedyna słabość, za to ogromna.'},
 {name:'Kitowcy',col:'#b9b3c9',costMul:.9,hpMul:.8,perk:'Produkcja masowa: jednostki 10% taniej, ale mają 20% mniej życia. Giną masowo.',arty:'Wielki Gumowy Głaz',sigil:'◆',
  units:{inf:'Kitowiec Szeregowy',ranged:'Kitowiec z Kamieniem',heavy:'Kitowiec na Motorynce',siege:'Gumowy Taran'},
  city:'Kamieniołom B',leader:{name:'Księżycowa Wiedźma',abil:'Rośnij!',desc:'najdalej wysunięta jednostka staje się olbrzymem',quote:'Zróbcie mi tu potwora! Dużego!'},brief:'Kitowcy nadciągają w liczbie przekraczającej budżet odcinka. Każdy pada od jednego kopniaka. Kopnij wszystkich.'},
 {name:'Komitet Obrony Demokracji',col:'#4f8fe0',wallMul:1.75,hpMul:1.1,perk:'Bronimy! Mur +75% wytrzymałości, jednostki +10% życia. Doświadczenie od lat 80.',arty:'Megafon Dalekiego Zasięgu',sigil:'§',
  units:{inf:'Zomowiec z Pałą',ranged:'Stary Ubek z Teczką',heavy:'Ormowiec na WSK-ce',siege:'Armatka Wodna'},
  city:'Wolnogród',leader:{name:'TW Bolek',abil:'Strajk!',desc:'wróg staje na 5 s, jego dochód na 12 s',quote:'Jestem za, a nawet przeciw!'},brief:'Komitet okopał się za barykadą. W szeregach weterani z doświadczeniem od lat 80.: zomowcy z pałami, ormowcy na WSK-ach i starzy ubecy z teczką na każdego. Mur wytrzyma o trzy czwarte więcej.'},
 {name:'Eurokołhoźnicy',col:'#f2c230',incMul:1.1,perk:'Dopłaty: +10% dochodu. Formularz w 12 kopiach.',arty:'Ostrzał Dyrektywami',sigil:'★',
  units:{inf:'Hipster z Kijkiem do Selfie',ranged:'Klientka z Latte na Wynos',heavy:'Korpo na Hulajnodze',siege:'Kombajn Biurokracji'},
  city:'Brukselka',leader:{name:'Pan z Brukseli',abil:'Fundusze Unijne',desc:'+120 do skarbca i leczenie armii',quote:'Pieniądze są. Wnioski też będą.'},brief:'Eurokołhoźnicy finansują armię z dopłat. Prosto z kawiarni ruszają hipsterzy z kijkami do selfie i klientki z latte na owsianym, po trzecim flat white. Dochód rośnie szybciej niż kolejka po kawę.'},
 {name:'Front Gaśnicowy',col:'#e43b44',artyRes:.5,perk:'Wszystko zgaszone: wroga artyleria zadaje o 50% mniej obrażeń.',arty:'Ostrzał Pianą',sigil:'!',
  units:{inf:'Gaśniczy z Gaśnicą',ranged:'Ochotnik z Pianą',heavy:'Husarz z Gaśnicą',siege:'Wóz Strażacki Prawdy'},
  city:'Gaśnicowo',leader:{name:'Poseł z Gaśnicą',abil:'Wielkie Gaszenie',desc:'piana na froncie: 35 obrażeń wrogom i +20 s do ich artylerii',quote:'Wszystko jest prowokacją!'},
  brief:'Front Gaśnicowy gasi wszystko, co się świeci: ogniska, latarnie, choinki i dobry nastrój. Husaria jeździ z gaśnicami, a wóz strażacki tryska pianą prawdy. Ich miasto jest w pełni ognioodporne, ich przywódca też.'},
 {name:'Pisiory',col:'#f77622',infHp:1.4,hpMul:1.2,perk:'Żelazny elektorat: jednostki +20% życia, Mocherowe Berety aż +70%.',arty:'Paski Grozy',sigil:'P',
  units:{inf:'Mocherowy Beret',ranged:'Działacz z Ulotkami',heavy:'Rządowa Kolumna',siege:'Wóz TV Rzepublika'},
  city:'Nowogrodzka',leader:{name:'Prezes z Kotem',abil:'Orędzie',desc:'wróg słucha i cofa się przez 4 s',quote:'Ja tu decyduję, a nie żaden sondaż!'},
  brief:'Pisiory bronią Nowogrodzkiej zza barierek. Na pierwszej linii mocherowe berety z parasolkami, za nimi działacze z ulotkami i rządowa kolumna, a na tyłach wóz telewizji, która mówi prawdę głośniej niż wszyscy.'},
 {name:'Feminazistki',col:'#b55088',speedMul:1.2,hpMul:1.2,perk:'Masa krytyczna: jednostki szybsze o 20% i mają +20% życia.',arty:'Wielki Megafon',sigil:'♀',
  units:{inf:'Aktywistka z Transparentem',ranged:'Korektorka Feminatywów',heavy:'Rowerzystka Masy Krytycznej',siege:'Platforma Protestu'},
  city:'Manifestowo',leader:{name:'Przewodnicząca Strajku',abil:'Siostrzeństwo',desc:'cała armia leczy się do pełna',quote:'Nie ma zgody na brak zgody!'},
  brief:'Feminazistki wyruszają z Manifestowa całą masą krytyczną. Korektorki poprawiają końcówki w rozkazach wroga, rowerzystki blokują skrzyżowania, a platforma protestu gra tak głośno, że mury same się poddają.'},
 {name:'Foliarze',col:'#2ce8f5',regen:2.5,perk:'Odporność naturalna: jednostki same się leczą (2,5 HP/s).',arty:'Chemtrailsy',sigil:'△',
  units:{inf:'Pan w Czapce z Folii',ranged:'Zielarka z Olejkami',heavy:'Kamper z Anteną',siege:'Wieża Anty-5G'},
  city:'Foliowo',leader:{name:'Doktor z YouTube',abil:'Własne Badania',desc:'przez 8 s wrogie pociski i artyleria nie trafiają',quote:'Zrób własne badania!'},
  brief:'Foliarze wychodzą z Foliowa, bo wahadełko tak wskazało. Czapki z folii odbijają fale, olejki leczą wszystko poza rachunkami, a Wieża Anty-5G zagłusza wroga tak skutecznie, że nikt nie ma zasięgu — oni też nie.'},
 {name:'Januszex',col:'#63c74d',atk:1.5,perk:'Pracuj, a nie gadaj: +50% obrażeń. Przerwa na papierosa wliczona.',arty:'Ostrzał Fakturami',sigil:'%',
  units:{inf:'Pracownik na Śmieciówce',ranged:'Księgowa od Optymalizacji',heavy:'Passat 1.9 TDI',siege:'Bus z Niemiec'},
  city:'Pawilon Handlowy',leader:{name:'Prezes Janusz',abil:'Premia Uznaniowa',desc:'+50% obrażeń całej armii na 10 s',quote:'Jak się nie podoba, to na twoje miejsce jest dziesięciu!'},
  brief:'Januszex Sp. z o.o. rusza z Pawilonu Handlowego. Pracownicy na śmieciówkach kopią, księgowa optymalizuje, passat jeszcze jeździ, a bus z Niemiec wiezie wszystko, co dało się zapakować. Premie będą. Kiedyś.'}];

let G=null,camp=null,TH=null;
const DIFF0=.85,DIFFM=.06; // dochód wroga: początek i przyrost na misję
const DIFF=[{name:'Łatwy',inc:.75,ai:0},{name:'Normalny',inc:1,ai:1},{name:'Trudny',inc:1.15,ai:2}];
const dOf=()=>DIFF[camp&&camp.diff!=null?camp.diff:1];
const THEMES=[
 {name:'zachód słońca',sky:['#262b44','#68386c','#b55088','#f6757a','#feae34'],sun:'#fee761',sy:GROUND-70,glow:'254,231,97',glow2:'247,118,34',cloud:['#c28569','#e8b796'],rim:'254,174,52',far:['#68386c','#b55088']},
 {name:'południe',sky:['#124e89','#0099db','#5ec8f0','#a8e4f8','#e4f6fc'],sun:'#ffffff',sy:60,glow:'255,255,255',glow2:'254,231,97',cloud:['#c0cbdc','#ffffff'],rim:'255,255,255',far:['#5a6988','#8b9bb4']},
 {name:'deszcz',sky:['#262b44','#3a4466','#5a6988','#8b9bb4','#a8b4c8'],cloud:['#3a4466','#5a6988'],rim:'192,203,220',far:['#3a4466','#5a6988'],tint:'rgba(38,43,68,.3)',wx:'rain',clouds:13},
 {name:'noc',sky:['#0b0a14','#181425','#262b44','#3a4466','#5a6988'],moon:true,sy:64,glow:'192,203,220',cloud:['#262b44','#3a4466'],rim:'192,203,220',far:['#181425','#262b44'],tint:'rgba(14,20,60,.45)',stars:true},
 {name:'śnieżyca',sky:['#5a6988','#8b9bb4','#c0cbdc','#e4ecf4','#ffffff'],cloud:['#c0cbdc','#ffffff'],rim:'255,255,255',far:['#8b9bb4','#e4ecf4'],tint:'rgba(220,232,255,.24)',wx:'snow',clouds:11}];
const themeOf=m=>THEMES[[0,1,2,3,4,0,3][m%7]];
const pt=(x,type)=>({x,type});
const MAPS=[
 {name:'równina',txt:'Dwie farmy, dwie kopalnie, zero niespodzianek.',pts:[pt(780,'farm'),pt(1020,'mine'),pt(1380,'mine'),pt(1620,'farm')]},
 {name:'most',txt:'Przez rzekę prowadzi jeden most. Wojsko idzie po nim o połowę wolniej: idealny cel dla artylerii.',bridge:true,pts:[pt(740,'farm'),pt(960,'mine'),pt(1440,'mine'),pt(1660,'farm')]},
 {name:'zagłębie',txt:'Trzy kopalnie zamiast dwóch. Kto trzyma środek, ten strzela częściej.',pts:[pt(760,'farm'),pt(980,'mine'),pt(1200,'mine'),pt(1420,'mine'),pt(1640,'farm')]},
 {name:'wzgórze',txt:'Pośrodku stoi wzgórze. Strzelcy i machiny na nim mają o 40% większy zasięg.',hill:true,pts:[pt(760,'farm'),pt(960,'mine'),pt(1440,'mine'),pt(1640,'farm')]},
 {name:'żniwa',txt:'Cztery farmy i jedna kopalnia. Bogata wojna, ale rzadki ostrzał.',pts:[pt(760,'farm'),pt(980,'farm'),pt(1200,'mine'),pt(1420,'farm'),pt(1640,'farm')]}];
const mapOf=m=>MAPS[[0,1,2,3,4,1,3][m%7]];
const MID=WORLD/2,hillAt=x=>G&&G.map.hill&&Math.abs(x-MID)<170?18*(1+Math.cos((x-MID)/170*Math.PI)):0,floorAt=x=>FLOOR-hillAt(x);
const PERKS={
 cheap:['Tania piechota','Pierwsza karta kosztuje o 25% mniej.'],wall:['Grubszy mur','Twój mur ma o 35% więcej życia.'],gold:['Zaliczka','Zaczynasz misję z dodatkowymi 80 złota.'],
 inc:['Drugi etat','Dochód większy o 10%.'],arty:['Szybki zamek','Artyleria przeładowuje się o 20% krócej.'],lead:['Kadencja bez przerwy','Umiejętność przywódcy wraca po 45 s zamiast 60 s.'],
 vet:['Weterani','Strzelcy zaczynają z pierwszym ulepszeniem.'],hp:['Solidna dykta','Jednostki mają o 10% więcej życia.'],dmg:['Ostrzejsze argumenty','Jednostki zadają o 10% więcej obrażeń.']};
const has=(s,p)=>G.S[s].pk.includes(p);
const isDuel=()=>camp.mode=='duel',isEndless=()=>camp.mode=='endless';
const sceneOf=()=>camp.scene??camp.m; // pojedynek losuje scenerię, kampania bierze ją z numeru misji
const bossMission=()=>!isDuel()&&(isEndless()?camp.m%5==4:camp.m==camp.order.length-1);
const cost=(s,k)=>Math.round(KIND[k].cost*(FAC[G.S[s].f].costMul||1)*(k=='inf'&&has(s,'cheap')?.75:1));
const unitHp=(s,k)=>{const F=FAC[G.S[s].f];return KIND[k].hp*(k=='inf'&&F.infHp||1)*(F.hpMul||1)*(has(s,'hp')?1.1:1)*(1+.2*(G.S[s].up[k]||0))};
const dirOf=s=>s?-1:1;
const rnd=(a,b)=>a+Math.random()*(b-a);
function log(t){G.ticker=t;$('#ticker').textContent=t}
function shade(h,a){const n=parseInt(h.slice(1),16),t=a<0?0:255,p=Math.abs(a),m=v=>Math.round(v+(t-v)*p);return`rgb(${m(n>>16)},${m(n>>8&255)},${m(n&255)})`}

// ================= DŹWIĘK =================
const store=(k,v)=>{try{return v==null?localStorage.getItem(k):localStorage.setItem(k,v)}catch{}}; // localStorage bywa zablokowany (file:, tryb prywatny)
let AC=null,MUTE=store('cyw-mute')=='1';const LASTS={};
function tone(f0,f1,dur,type,vol,at=0){const o=AC.createOscillator(),g=AC.createGain(),t0=AC.currentTime+at;o.type=type;o.frequency.setValueAtTime(f0,t0);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t0+dur);
  g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g).connect(AC.destination);o.start(t0);o.stop(t0+dur+.02)}
function noise(dur,vol,lp=800){const n=AC.sampleRate*dur|0,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**2;
  const src=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();src.buffer=b;f.type='lowpass';f.frequency.value=lp;g.gain.value=vol;src.connect(f).connect(g).connect(AC.destination);src.start()}
function sfx(n){
  if(MUTE||!AC)return;if(AC.state=='suspended')AC.resume();
  const now=AC.currentTime;if(now-(LASTS[n]||0)<.07)return;LASTS[n]=now;
  if(n=='hit'){noise(.06,.12,1800);tone(180,90,.06,'square',.025)}
  if(n=='shot')tone(900,380,.09,'triangle',.04);
  if(n=='spawn'){tone(330,330,.06,'square',.04);tone(495,495,.08,'square',.04,.06)}
  if(n=='launch'){tone(140,520,.35,'sawtooth',.03);noise(.25,.08,600)}
  if(n=='boom'){noise(.7,.5,500);tone(90,35,.5,'sine',.35)}
  if(n=='capture')[523,659,784].forEach((f,i)=>tone(f,f,.14,'triangle',.07,i*.09));
  if(n=='leader')[392,523,659,784].forEach((f,i)=>tone(f,f*1.01,.22,'square',.04,i*.1));
  if(n=='win')[523,659,784,1046,784,1046].forEach((f,i)=>tone(f,f,.22,'triangle',.08,i*.14));
  if(n=='lose')[392,349,311,262].forEach((f,i)=>tone(f,f*.97,.3,'triangle',.08,i*.22));
}
for(const ev of['pointerdown','keydown'])addEventListener(ev,()=>{if(!AC)try{AC=new AudioContext()}catch{}},{once:true});
// muzyka: zapętlona melodia (32 ósemki), planowana z wyprzedzeniem w każdej klatce
let MUSIC=store('cyw-music')!='0',mNext=0,mStep=0;
const MEL=[12,null,15,null,17,null,15,12,10,null,12,null,7,null,null,null,12,null,15,null,17,null,19,17,15,null,12,null,10,null,12,null],BASS=[0,0,-4,-2];
function music(){
  if(!AC||MUTE||!MUSIC||AC.state!='running')return;const sp=60/112/2,now=AC.currentTime;if(mNext<now)mNext=now+.05;
  while(mNext<now+.25){const i=mStep%32,at=mNext-now,b=BASS[i>>3];
    if(i%4==0)tone(110*2**(b/12),110*2**(b/12),sp*1.8,'triangle',.07,at);
    if(MEL[i]!=null)tone(220*2**(MEL[i]/12),220*2**(MEL[i]/12),sp*.9,'square',.018,at);
    mNext+=sp;mStep++}
}
function setMusic(m){MUSIC=m;store('cyw-music',m?'1':'0');$('#music').style.opacity=m?1:.45;$('#music').setAttribute('aria-label',m?'Wyłącz muzykę':'Włącz muzykę')}
function setMute(m){MUTE=m;store('cyw-mute',m?'1':'0');$('#mute').textContent=m?'🔇':'🔊';$('#mute').setAttribute('aria-label',m?'Włącz dźwięk':'Wycisz dźwięk')}

// ================= LOGIKA =================
function newMission(){
  const m=camp.m,enemy=camp.order[m],sc=sceneOf(),map=mapOf(sc),duel=isDuel();
  const mk=(s,f)=>{const pk=s||duel?[]:camp.perks||[],hp=600*(FAC[f].wallMul||1)*(pk.includes('wall')?1.35:1);
    return{f,pk,up:{inf:0,ranged:pk.includes('vet')?1:0,heavy:0,siege:0},gold:pk.includes('gold')?140:60,cool:8,next:'inf',lead:30,buff:0,frozen:0,noInc:0,retreat:0,fake:0,ret:null,hold:null,rd:dirOf(s),cityX:s?WORLD-90:90,wall:{x:s?WORLD-430:430,hp,max:hp,cd:0}}};
  G={m,sc,map,duel,boss:bossMission()?'waiting':null,S:[mk(0,camp.me),mk(1,enemy)],units:[],shots:[],vis:[],parts:[],cam:0,aim:false,over:false,t:0,uid:0,ticker:'',shake:0,drop:null,nextDrop:30,
     diff:duel?1:(DIFF0+DIFFM*m)*dOf().inc,paused:false,speed:1,
     scorch:[],st:{sent:[0,0],lost:[0,0],arty:[0,0]},pts:map.pts.map(p=>({...p,owner:-1,prog:0}))};
  $('#hudFac').textContent=duel?'Pojedynek':FAC[camp.me].name;$('#hudFac').style.color=duel?'':FAC[camp.me].col;$('#game').classList.toggle('duel',duel);
  BG=null;$('#hudMission').textContent=duel?`${FAC[camp.me].name} kontra ${FAC[enemy].name}`:`${isEndless()?`Miasto ${m+1}`:`Misja ${m+1}/${camp.order.length}`} · ${FAC[enemy].name}`;
  $('#pause').hidden=true;$('#pauseBtn').textContent='⏸';$('#speedBtn').textContent='×1';
  G.tut=!camp.mode&&m==0&&store('cyw-tut')!='1'?0:null;G.tutT=0;$('#tip').hidden=true;
  ctl=[buildControls(0,$('#controls'))];if(duel)ctl.push(buildControls(1,$('#controls2')));else $('#controls2').innerHTML=$('#side0').innerHTML=$('#side1').innerHTML='';
  log(duel?`Mapa: ${map.name}. Kto pierwszy wprowadzi piechotę do miasta rywala, ten wygrywa.`:`${FAC[camp.me].name} wyruszają z miasta ${FAC[camp.me].city}. Cel: ${FAC[enemy].city}.`);
}
const owned=(s,type)=>G.pts.filter(p=>p.owner==s&&(!type||p.type==type)).length;
function income(s){const S=G.S[s];if(S.noInc>0)return 0;return (4+2*owned(s,'farm'))*(FAC[S.f].incMul||1)*(has(s,'inc')?1.1:1)*(s?G.diff:1)}
const reload=s=>Math.max(6,(20-4*owned(s,'mine'))*(has(s,'arty')?.8:1));

const upCost=(s,k)=>Math.round(KIND[k].cost*2*(G.S[s].up[k]+1));
function upgrade(s,k){
  const S=G.S[s],c=upCost(s,k);if(G.over||G.paused||S.up[k]>=3||S.gold<c)return false;
  S.gold-=c;const old=1+.2*S.up[k];S.up[k]++;const f=(1+.2*S.up[k])/old;
  for(const u of G.units)if(u.s==s&&u.k==k&&!u.big){u.lv=S.up[k];u.max*=f;u.hp*=f}
  if(!s||G.duel){sfx('capture');log(`${FAC[S.f].units[k]}: poziom ${S.up[k]+1}/4. Więcej życia i obrażeń, także dla tych już w polu.`)}
  return true;
}
function spawn(s,k){
  const S=G.S[s],c=cost(s,k);
  if(S.gold<c||G.units.filter(u=>u.s==s).length>=40)return false;
  if(G.paused||G.over)return false;S.gold-=c;const mh=unitHp(s,k);G.st.sent[s]++;if(!s||G.duel)sfx('spawn');G.units.push({id:G.uid++,lv:S.up[k],s,k,x:S.cityX+dirOf(s)*40,hp:mh,max:mh,cd:0,lane:(G.uid*37)%34,ph:Math.random()*6,at:9,mov:false});
  return true;
}
function fireArty(s,x){
  const S=G.S[s];if(S.cool>0||G.paused||G.over)return false;
  S.cool=reload(s);G.st.arty[s]++;sfx('launch');G.shots.push({s,x0:S.cityX,x1:Math.max(0,Math.min(WORLD,x)),t:0});
  if(s==0||G.duel)log(`${FAC[S.f].arty}: ognia!`);
  return true;
}
const DROPS=[
 {name:'walizkę z gotówką',col:'#fee761',sign:'$',fn:S=>{S.gold+=60},msg:'+60 złota, bez paragonu.'},
 {name:'apteczkę',col:'#e43b44',sign:'+',fn:(S,s)=>{for(const u of G.units)if(u.s==s)u.hp=Math.min(u.max,u.hp+u.max*.4)},msg:'Wojsko leczy się bez kolejki.'},
 {name:'skrzynię amunicji',col:'#f77622',sign:'!',fn:S=>{S.cool=0},msg:'Artyleria gotowa od ręki.'}];
function drops(dt){ // co jakiś czas na środek mapy spada skrzynia; bierze ją pierwsza jednostka, która dojdzie
  const D=G.drop;
  if(!D){if((G.nextDrop-=dt)<=0){G.drop={...pick(DROPS),x:rnd(MID-330,MID+330),t:0};log(`Zrzut zaopatrzenia! Kto pierwszy, ten bierze ${G.drop.name}.`)}return}
  D.t+=dt;const u=D.t>2.5&&G.units.find(u=>u.k!='boss'&&Math.abs(u.x-D.x)<26);
  if(u){const S=G.S[u.s];D.fn(S,u.s);sfx('capture');burst(D.x,floorAt(D.x)-20,D.col,30,160,'confetti');log(`${FAC[S.f].name} przejmują ${D.name}. ${D.msg}`)}
  if(u||D.t>30){G.drop=null;G.nextDrop=rnd(30,50)}
}
function spawnBoss(){
  const S=G.S[1],hp=KIND.boss.hp*(FAC[S.f].hpMul||1);G.boss='alive';
  G.units.push({id:G.uid++,lv:0,s:1,k:'boss',x:S.cityX-40,hp,max:hp,cd:0,lane:14,ph:0,at:9,mov:false});
  G.banner={f:S.f,t:0,boss:true};sfx('leader');log(`${FAC[S.f].leader.name} wychodzi na pole osobiście. Bez jego pokonania miasta nie zdobędziesz.`);
}
function target(u){
  const d=dirOf(u.s),K0=KIND[u.k],K=K0.range>60&&hillAt(u.x)>8?{...K0,range:K0.range*1.4}:K0;let best=null,bd=Infinity;
  for(const e of G.units)if(e.s!=u.s){const dx=(e.x-u.x)*d;if(dx>=-10&&dx<=K.range&&dx<bd){bd=dx;best=e}}
  if(best)return best;
  const w=G.S[1-u.s].wall,dx=(w.x-u.x)*d;
  if(w.hp>0&&dx>=-10&&dx<=K.range+14)return w;
  return null;
}
const unitY=u=>floorAt(u.x)-4+u.lane*.55,US=1.7,USB=US*1.5,sizeOf=u=>u.k=='boss'?1.6:u.big?USB:US; // skala jednostek w grze (zwykła, olbrzym, przywódca)
const DUG=.7;
function hit(u,t){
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
function step(dt){
  if(G.over)return;G.t+=dt;
  for(let s=0;s<2;s++){const S=G.S[s];S.gold+=income(s)*dt;for(const k of['cool','lead','buff','frozen','noInc','retreat','fake'])S[k]=Math.max(0,S[k]-dt);
    if(S.ret!=null){S.ret+=S.rd*420*dt;if(S.ret<40||S.ret>VW-40){S.ret=Math.max(40,Math.min(VW-40,S.ret));S.rd*=-1}}}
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
    const t=target(u);
    if(t){if(u.cd<=0){hit(u,t);u.cd=K.rate}continue}
    const nx=u.x+d*K.speed*(FAC[G.S[u.s].f].speedMul||1)*(G.map.bridge&&Math.abs(u.x-MID)<85?.5:1)*dt,w=G.S[1-u.s].wall,city=G.S[1-u.s].cityX;
    const H=G.S[u.s].hold;if(H!=null&&u.k!='boss'&&(H-nx)*d<u.lane*2.4&&!((nx-H)*d<60&&G.units.some(e=>e.s!=u.s&&Math.abs(e.x-u.x)<190)))continue; // zbiórka: rozstaw wg toru; na wroga w pobliżu wychodzą krok przed linię
    if(w.hp>0&&(w.x-nx)*d<14)continue;
    if((city-nx)*d<40){if(K.capture&&!(u.s==0&&G.boss=='alive'))return win(u.s);continue}
    u.x=nx;u.mov=true;u.ph+=dt*K.speed*.22;
    if(u.k!='inf'&&u.k!='ranged'&&Math.random()<dt*6)G.parts.push({x:u.x-d*14,y:unitY(u),vx:-d*rnd(5,20),vy:rnd(-14,-4),life:.8,max:.8,col:'rgba(170,140,100,.5)',size:rnd(3,6),type:'smoke'});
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
  G.shake*=Math.pow(.02,dt);
  if(!G.duel)ai(1);
}
function burst(x,y,col,n,sp,type='spark'){for(let i=0;i<n;i++){const a=rnd(-Math.PI,0),v=rnd(.3,1)*sp;G.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.4,.9),max:.9,col:type=='confetti'?pick([col,'#fff',shade(col,.4)]):col,size:type=='debris'?rnd(2,5):rnd(1.5,3),type,rot:rnd(0,6)})}}
function text(x,y,v,big){G.parts.push({x:x+rnd(-6,6),y,vx:0,vy:-40,life:.9,max:.9,col:big?'#ffcf6b':'#fff',size:big?16:12,type:'text',txt:'-'+v})}
const pick=a=>a[Math.random()*a.length|0];
function ai(s,D=dOf().ai){
  const S=G.S[s],foe=G.units.filter(u=>u.s!=s),near=r=>u=>Math.abs(u.x-S.wall.x)<r;
  if(S.lead<=0&&G.units.length-foe.length>=4)useLeader(s);
  if(S.gold>=cost(s,S.next)&&spawn(s,S.next)){const r=Math.random(),m=Math.min(G.m,6);
    S.next=r<.4?'inf':r<.68?'ranged':r<.88-.04*m?'heavy':'siege';
    // normalny/trudny: kontra na to, czego przeciwnik ma najwięcej; trudny: obrona muru
    const n=k=>foe.filter(u=>u.k==k).length;
    if(D&&Math.random()<.4+.25*D){if(n('heavy')>=2)S.next='siege';else if(n('ranged')>=3)S.next='heavy';else if(n('inf')>=4)S.next='ranged'}
    if(D==2&&foe.some(near(350)))S.next=Math.random()<.5?'heavy':'inf'}
  if(D&&S.up[S.next]<3&&S.gold>upCost(s,S.next)+cost(s,S.next)+40)upgrade(s,S.next);
  if(S.cool<=0&&!D&&Math.random()<.5)S.cool=4; // łatwy: artyleria wroga często się waha
  if(S.cool<=0){
    let bx=null,bn=2;
    for(const u of foe){const n=foe.filter(v=>Math.abs(v.x-u.x)<50).length;if(n>bn||near(300)(u)&&n>=1&&bn<2){bn=n;bx=u.x}}
    if(bx!=null)fireArty(s,bx+Math.random()*30-15);
  }
}
// zbiórka: wojsko czeka na linii najdalszej jednostki (co najmniej przed własnym murem), aż padnie rozkaz „naprzód”
function toggleHold(s){
  const S=G.S[s],d=dirOf(s);if(G.over||G.paused)return;
  if(S.hold!=null)S.hold=null;
  else{const base=S.wall.x+d*90;S.hold=G.units.filter(u=>u.s==s&&u.k!='boss').reduce((m,u)=>(u.x-m)*d>0?u.x:m,base)}
  if(!s||G.duel){sfx('spawn');log(S.hold!=null?`${FAC[S.f].name}: zbiórka! Wojsko trzyma linię i obrywa o 30% mniej.`:`${FAC[S.f].name}: naprzód!`)}
}
const leadCd=s=>has(s,'lead')?45:60;
function useLeader(s){
  const S=G.S[s],E=G.S[1-s],L=FAC[S.f].leader;if(G.over||S.lead>0||G.paused)return false;
  const mine=G.units.filter(u=>u.s==s&&u.k!='boss');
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
const saveKey=()=>isEndless()?'cyw-endless':'cyw-camp';
function win(s){
  G.over=true;const me=s==0,enemy=camp.order[camp.m],duel=isDuel(),st=G.st,sc=sceneOf(),A=FAC[camp.me],B=FAC[enemy];
  $('#endBtns').innerHTML='';sfx(me||duel?'win':'lose');
  const tm=`${Math.floor(G.t/60)}:${String(Math.floor(G.t%60)).padStart(2,'0')}`,v=(a,b)=>duel?`${a} : ${b}`:a;
  $('#endStats').innerHTML=[['Czas bitwy',tm],['Wysłane jednostki',v(...st.sent)],['Pokonani wrogowie',v(st.lost[1],st.lost[0])],['Stracone jednostki',v(...st.lost)],['Strzały artylerii',v(...st.arty)],['Punkty na mapie',duel?v(owned(0),owned(1)):`${owned(0)}/${G.pts.length}`]]
    .map(([a,b])=>`<div><small>${a}</small><b>${b}</b></div>`).join('');
  duelArt($('#endArt'),camp.me,enemy,sc,me?0:1);
  const say=(a,b)=>{$('#endTitle').textContent=a;$('#endText').textContent=b};
  const btn=(t,fn,on)=>{const b=document.createElement('button');b.textContent=t;b.className=on?'btn':'btn ghost';b.onclick=fn;$('#endBtns').append(b)};
  if(duel){const[W,L]=me?[A,B]:[B,A];say(`Gracz ${s+1} wygrywa!`,`${W.name} wchodzą do miasta ${L.city}. ${L.name} żądają ponownego przeliczenia głosów.`);
    btn('Rewanż',()=>{camp.scene=Math.random()*7|0;backToBrief()},true)}
  else if(me&&!isEndless()&&camp.m==camp.order.length-1){store(saveKey(),'');camp.done=true;say('Kampania wygrana!',`${A.name} rządzą wszystkimi stolicami. Pierwsza decyzja: powołać komisję do spraw świętowania. Druga: rozwiązać komisję.`);btn('Nowa kampania',goMenu,true);go('wynik',true);return}
  else if(me){
    say('Miasto zdobyte!',`${B.city} jest wasze. ${B.name} wydają oświadczenie, że i tak go nie chcieli.`);
    camp.m++;if(isEndless()){camp.order.push(pick(FAC.map((_,i)=>i).filter(i=>i&&i!=camp.me&&i!=enemy)));record(camp.m)}
    store(saveKey(),JSON.stringify(camp));btn('Dalej',backToBrief,true)}
  else if(isEndless()){const best=record(camp.m);store(saveKey(),'');camp.done=true;say('Koniec passy',`Zdobyte miasta: ${camp.m}. Rekord: ${best}. ${A.name} przechodzą do opozycji pozaparlamentarnej.`);
    btn('Od nowa',()=>{newCamp(camp.me);backToBrief()},true)}
  else{say('Klęska',`Wróg wszedł do miasta ${A.city}. ${A.name} przechodzą do opozycji pozaparlamentarnej.`);btn('Spróbuj jeszcze raz',backToBrief,true)}
  btn('Menu',goMenu);go('wynik',true);
}
function record(n){const best=Math.max(n,+store('cyw-record')||0);store('cyw-record',String(best));return best}

// ================= POSTACIE =================
function line(c,x1,y1,x2,y2,w,col){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
function circ(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
function poly(c,p,col){c.fillStyle=col;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()}
function lg(c,x0,y0,x1,y1,...cols){const g=c.createLinearGradient(x0,y0,x1,y1);cols.forEach((s,i)=>g.addColorStop(i/(cols.length-1),s));return g}
function wheel(c,x,y,r,rot,col,rim){circ(c,x,y,r,rim);circ(c,x,y,r-2,col);c.strokeStyle=rim;c.lineWidth=1.2;for(let i=0;i<4;i++){const a=rot+i*Math.PI/4;c.beginPath();c.moveTo(x-Math.cos(a)*(r-2),y-Math.sin(a)*(r-2));c.lineTo(x+Math.cos(a)*(r-2),y+Math.sin(a)*(r-2));c.stroke()}circ(c,x,y,2,rim)}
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
function pennant(c,u,y,t){
  if(u.k=='boss')return;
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
function drawUnit(c,f,k,x,y,d,ph,mov,at,s=1){
  c.save();c.translate(x,y);c.scale(d*s,s);
  c.fillStyle='rgba(0,0,0,.32)';c.beginPath();c.ellipse(k=='siege'&&f>0?-4:0,0,k=='siege'?32:k=='heavy'?24:f==0?14:11,3.5,0,0,7);c.fill();
  if(k=='heavy'){mount(c,f,ph,mov);if(f!=5&&f!=7&&f!=8){const o=[[-3,-14],[-1,1],[-2,-4],[-1,-8],[-2,-12],[0,0],[-1,-7]][f];c.save();c.translate(...o);FIG[f](c,f,'lance',ph,false,at,f!=3);c.restore()}}
  else if(k=='siege')siege(c,f,ph,mov,at);
  else if(k=='boss'){ // przywódca na rydwanie
    const l=lungeOf(at)*8;c.translate(l,0);c.fillStyle=lg(c,0,-30,0,-10,FAC[f].col,shade(FAC[f].col,-.5));c.beginPath();c.moveTo(-34,-12);c.lineTo(-30,-32);c.lineTo(26,-32);c.lineTo(38,-12);c.fill();
    c.fillStyle='#feae34';c.fillRect(-31,-34,58,3);c.fillRect(-34,-13,72,2.5);bust(c,f,-2,-34,.95,ph);wheel(c,-18,-9,9,ph*.5,'#733e39','#3e2731');wheel(c,20,-9,9,ph*.5,'#733e39','#3e2731')}
  else FIG[f](c,f,k,ph,mov,at,false);
  c.restore();
}

// --- portrety przywódców (karykatury, bez prawdziwych nazwisk) ---
function bust(c,f,x,y,s,t){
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

// ================= SCENA =================
// Scena rysuje się wektorowo w natywnej rozdzielczości ekranu (DPR = piksele ekranu na jednostkę świata).
const PX=2,OUT='#181425';
const mkC=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const cv=$('#cv'),ctx=cv.getContext('2d'),ov=$('#ov'),octx=ov.getContext('2d');
const spC=mkC(VW,VH),fxC=mkC(VW,VH),olC=mkC(VW,VH),spx=spC.getContext('2d'),fxx=fxC.getContext('2d');
let DPR=1,BG=null,FXX=fxx,LABELS=[];const BUSTS=[];
let QUAL=1; // zjeżdża w dół, gdy urządzenie nie wyrabia (patrz frame)
function resize(){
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
function pxArt(cnv,bgFn,fgFn){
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
function buildBG(){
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
function draw(){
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
    const z=sizeOf(u)/1.3,rx=(u.k=='boss'?34:u.k=='heavy'||u.k=='siege'?26:12)*z,y=unitY(u)+1;
    ctx.fillStyle='rgba(24,20,37,.3)';ctx.beginPath();ctx.ellipse(u.x,y,rx,3.4*z,0,0,7);ctx.fill();
    const col=FAC[G.S[u.s].f].col;ctx.beginPath();ctx.ellipse(u.x,y,rx+3,3.4*z+2,0,0,7);ctx.globalAlpha=.35;ctx.fillStyle=col;ctx.fill();
    ctx.globalAlpha=1;ctx.lineWidth=2.4;ctx.strokeStyle=OUT;ctx.stroke();ctx.lineWidth=1.4;ctx.strokeStyle=col;ctx.stroke()}
  LABELS=[];
  for(const x of[spx,fxx]){x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,spC.width,spC.height);world(x);x.globalAlpha=1}
  const c=spx,F=fxx;
  for(const p of G.pts)if(p.x>camR-100&&p.x<camR+VW+100)site(c,p,t);
  for(let s=0;s<2;s++){const S=G.S[s];if(S.hold!=null&&(!s||G.duel))banner(c,S.hold+dirOf(s)*26,floorAt(S.hold)+4,FAC[S.f].col,t,dirOf(s),'',24)}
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
  if(G.aim&&hoverX!=null)reticle(hoverX,'#feae34');for(const S of G.S)if(S.ret!=null)reticle(G.cam+S.ret,FAC[S.f].col);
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
  const mw=VW-24,mx=x=>Math.round((12+x/WORLD*mw)/PX)*PX;
  o.fillStyle='#181425';o.fillRect(10,8,mw+4,22);o.fillStyle='#262b44';o.fillRect(12,10,mw,18);
  for(const p of G.pts){o.fillStyle=p.owner<0?'#c0cbdc':FAC[G.S[p.owner].f].col;o.fillRect(mx(p.x)-2,16,6,6)}
  if(G.drop&&G.t%.6<.4){o.fillStyle='#fee761';o.fillRect(mx(G.drop.x)-3,11,6,6)}
  for(let s=0;s<2;s++){const S=G.S[s];o.fillStyle=FAC[S.f].col;o.fillRect(mx(S.cityX)-6,12,12,14);if(S.wall.hp>0)o.fillRect(mx(S.wall.x),12,2,14)}
  for(const u of G.units){o.fillStyle=FAC[G.S[u.s].f].col;o.fillRect(mx(u.x),14+u.s*6,2,4)}
  o.strokeStyle='#feae34';o.lineWidth=2;o.strokeRect(mx(camR)+1,9,Math.round(VW/WORLD*mw/PX)*PX,20);
}

// ================= UI =================
function portrait(cnv,f,k,scale=1.15,ph=.8){pxArt(cnv,null,c=>drawUnit(c,f,k,k=='siege'?36:k=='heavy'?30:32,52,1,ph,true,9,scale*(k=='siege'||k=='heavy'?.85:1)))}
let DSEL=+(store('cyw-diff')??1);if(!DIFF[DSEL])DSEL=1;
function loadCamp(key='cyw-camp'){try{const c=JSON.parse(store(key)||'null');if(c)c.perks=(Array.isArray(c.perks)?c.perks:[]).filter(p=>Object.hasOwn(PERKS,p));
  if(c&&FAC[c.me]&&Array.isArray(c.order)&&c.order.every(i=>FAC[i]&&i!=c.me)&&Number.isInteger(c.m)&&c.m>=0&&c.m<c.order.length&&DIFF[c.diff])return c}catch{}return null}
const MODES={'':['Kampania','Po jednej misji przeciw każdej frakcji. Po każdej wygranej wybierasz premię, a na końcu czeka przywódca wroga.'],
 endless:['Bez końca','Kolejne miasta, coraz bogatszy wróg, co piąte miasto przywódca na polu. Jedna porażka kończy passę.'],
 duel:['Dwóch graczy','Na jednej klawiaturze, jeden przeciw drugiemu. Najpierw wybiera gracz 1, potem gracz 2.']};
let MODE='',P1=null;
function newCamp(o){camp={me:o,m:0,diff:DSEL,perks:[],order:FAC.map((_,i)=>i).filter(x=>x!=o&&x!=0)};if(MODE=='endless'){camp.mode=MODE;camp.order=[pick(camp.order)]}}
function pickFac(o){
  if(MODE!='duel'){newCamp(o);return go('odprawa')}
  if(P1==null){P1=o;return refreshMenu()}
  if(o==P1)return;camp={mode:'duel',me:P1,m:0,diff:1,perks:[],order:[o],scene:Math.random()*7|0};P1=null;go('odprawa');
}
function refreshMenu(){
  const add=(box,txt,on,fn,cls='btn ghost')=>{const b=document.createElement('button');b.className=cls+(on?' on':'');b.textContent=txt;if(on!=null)b.setAttribute('aria-pressed',on);b.onclick=fn;$(box).append(b)};
  for(const x of['#cont','#diffs','#modes'])$(x).innerHTML='';
  for(const[key,what]of[['cyw-camp','misja'],['cyw-endless','bez końca, miasto']]){const c=loadCamp(key);
    if(c)add('#cont',`Kontynuuj: ${FAC[c.me].name} · ${what} ${c.m+1}${c.mode?'':'/'+c.order.length} · ${DIFF[c.diff].name}`,null,()=>{camp=c;MODE=c.mode||'';go('odprawa')},'btn')}
  for(const k in MODES)add('#modes',MODES[k][0],k==MODE,()=>{MODE=k;P1=null;refreshMenu()});
  $('#modeTxt').textContent=MODES[MODE][1]+(MODE=='endless'?` Rekord: ${+store('cyw-record')||0}.`:'');
  DIFF.forEach((d,i)=>add('#diffs',d.name,i==DSEL,()=>{DSEL=i;store('cyw-diff',i);refreshMenu()}));$('#diffBox').hidden=MODE=='duel';
  $('#facLbl').textContent=MODE!='duel'?'Wybierz frakcję':P1==null?'Gracz 1 (lewa strona): wybierz frakcję':`Gracz 1: ${FAC[P1].name}. Teraz gracz 2 (prawa strona)`;
  $('#facs').querySelectorAll('button').forEach(b=>b.style.opacity=P1==+b.dataset.o?.35:1);
}
function show(...ids){for(const id of['start','brief','game','end'])$('#'+id).hidden=!ids.includes(id)}
function menu(){G=null;P1=null;show('start');refreshMenu()}
function showBrief(){
  G=null;show('brief');
  const e=camp.order[camp.m],sc=sceneOf(),map=mapOf(sc),duel=isDuel(),A=FAC[camp.me],B=FAC[e];
  $('#briefTitle').textContent=duel?'Pojedynek':B.city;
  $('#briefNo').textContent=[duel?`${A.name} kontra ${B.name}`:isEndless()?`Miasto ${camp.m+1}`:`Misja ${camp.m+1} z ${camp.order.length}`,...(duel?[]:[`${A.leader.name} kontra ${B.leader.name}`]),`mapa: ${map.name}`,themeOf(sc).name,...(duel?[]:[dOf().name])].join(' · ');
  $('#briefText').textContent=(duel?'Gracz 1: klawisze 1–4, Q artyleria, E umiejętność, R zbiórka. Gracz 2: klawisze 7–0, U artyleria, I umiejętność, O zbiórka. Shift z cyfrą ulepsza. Artyleria: pierwsze naciśnięcie puszcza celownik w ruch, drugie strzela.':B.brief)+' '+map.txt+(bossMission()?` Uwaga: ${B.leader.name} wyjdzie na pole osobiście.`:'');
  if(!duel)store(saveKey(),JSON.stringify(camp));
  // premie: jedna za każdą wygraną misję; propozycje siedzą w zapisie, więc odświeżenie strony ich nie przelosuje
  const left=Object.keys(PERKS).filter(p=>!camp.perks.includes(p)),due=!duel&&left.length>0&&camp.perks.length<camp.m;
  $('#perkBox').hidden=!due&&!camp.perks.length;$('#briefGo').disabled=due;$('#perks').innerHTML='';
  $('#perkLbl').textContent=due?'Wybierz premię do końca rozgrywki':`Twoje premie: ${camp.perks.map(p=>PERKS[p][0]).join(', ')}`;
  if(due){
    if(!camp.offer?.length||!camp.offer.every(p=>left.includes(p))){camp.offer=left.sort(()=>Math.random()-.5).slice(0,3);store(saveKey(),JSON.stringify(camp))}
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
$('#briefGo').onclick=()=>{newMission();go('bitwa')};
let ctl=[];
function buildControls(s,box){
  const f=G.S[s].f,F=FAC[f],cards=[];box.innerHTML='';$('#side'+s).innerHTML='';
  if(G.duel){const h=$('#side'+s);h.innerHTML=`<b style="color:${F.col}">${F.name}</b><button class="chip hold"></button><span></span>`;h.querySelector('button').onclick=()=>toggleHold(s)}
  const card=(name,sub,key,fn)=>{const b=document.createElement('button');b.className='uc';b.style.setProperty('--c',F.col);b.onclick=fn;
    b.innerHTML=`<canvas class="pt" width="32" height="28"></canvas><div class="tx"><b>${name}</b><small>${sub}</small><small></small></div><span class="key">${key}</span><i class="bar"></i>`;return b};
  KEYS.forEach((k,i)=>{
    const b=card(F.units[k],`💰 ${cost(s,k)} · ⚔ ${KIND[k].dmg} · ❤ ${Math.round(unitHp(s,k))}`,(s?'7890':'1234')[i],()=>spawn(s,k));portrait(b.querySelector('canvas'),f,k);
    const w=document.createElement('div'),up=document.createElement('button');w.className='ucw';up.className='up';up.onclick=()=>upgrade(s,k);w.append(b,up);box.append(w);cards.push([b,k,up])});
  const a=card(F.arty,'',s?'U':'Q',()=>toggleAim(s));a.style.removeProperty('--c');
  pxArt(a.querySelector('canvas'),null,c=>{for(let i=0;i<8;i++){const an=i/8*Math.PI*2;poly(c,[32+Math.cos(an)*12,30+Math.sin(an)*12,32+Math.cos(an+.2)*22,30+Math.sin(an+.2)*22,32+Math.cos(an+.4)*12,30+Math.sin(an+.4)*12],i%2?'#f77622':'#feae34')}circ(c,32,30,11,'#3a4466');circ(c,28,26,3,'#8b9bb4');line(c,38,20,44,12,2.5,'#b86f50');circ(c,45,11,2.5,'#fee761')});
  const ld=card(F.leader.abil,F.leader.name,s?'I':'E',()=>useLeader(s));pxArt(ld.querySelector('canvas'),null,c=>bust(c,f,32,56,.75,0));
  box.append(a,ld);return{cards,a,ld};
}
function toggleAim(s){
  const S=G.S[s];if(S.cool>0||G.paused||G.over)return;
  if(!G.duel){G.aim=!G.aim;return}
  if(S.ret==null){S.ret=s?VW-60:60;S.rd=dirOf(s)}else{fireArty(s,G.cam+S.ret);S.ret=null}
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
function setPause(p,leaving=false){if(!G||G.over)return;G.paused=p;G.leaving=leaving;G.aim=false;
  $('#pauseTxt').textContent=(leaving?'Wyjść z bitwy? Cofnij jeszcze raz albo kliknij Menu. ':'')+(G.duel?'Wyjście kończy pojedynek.':'Kampania jest zapisana, ale ta bitwa zacznie się od nowa.');
  $('#pause').hidden=!p;$('#pauseBtn').textContent=p?'▶':'⏸'}
function setSpeed(v){if(!G)return;G.speed=v;$('#speedBtn').textContent='×'+v}
let camHold=0; // pojedynek: po ręcznym przesunięciu kamera chwilę nie goni frontu
$('#holdBtn').onclick=()=>toggleHold(0);$('#pauseBtn').onclick=()=>setPause(!G.paused);$('#speedBtn').onclick=()=>setSpeed(G.speed==2?1:2);$('#resume').onclick=()=>setPause(false);$('#quit').onclick=()=>{goMenu()};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&!$('#game').hidden)setPause(true)});
function hud(){
  tutorial();
  const S0=G.S[0],put=(e,t)=>{if(e.textContent!=t)e.textContent=t}; // DOM ruszamy tylko, gdy coś się zmieniło
  put($('#hudGold'),''+Math.floor(S0.gold));put($('#hudInc'),`+${income(0).toFixed(1)}/s`);
  for(const[id,t]of[['#hudFarm','farm'],['#hudMine','mine']])put($(id),`${owned(0,t)}/${G.pts.filter(p=>p.type==t).length}`);
  ctl.forEach(({cards,a,ld},s)=>{const S=G.S[s],hb=G.duel?$('#side'+s+' .hold'):$('#holdBtn');put(hb,(S.hold!=null?'⚔ Naprzód':'✋ Zbiórka')+(G.duel?` (${s?'O':'R'})`:''));hb.classList.toggle('on',S.hold!=null);
    if(G.duel)put($('#side'+s).lastChild,`💰 ${Math.floor(S.gold)} +${income(s).toFixed(1)}/s · 🌻 ${owned(s,'farm')} · ⛏️ ${owned(s,'mine')}`);
    for(const[b,k,up]of cards){const c=cost(s,k);b.disabled=S.gold<c;b.style.setProperty('--p',Math.min(1,S.gold/c));
      const lv=S.up[k],uc=upCost(s,k);put(up,lv>=3?'★★★ maks.':`${'★'.repeat(lv)}⬆ ${uc}`);up.disabled=lv>=3||S.gold<uc;up.title=lv>=3?'Maksymalny poziom':`Ulepsz (Shift+${(s?'7890':'1234')[KEYS.indexOf(k)]}): +20% życia i obrażeń za ${uc} złota`}
    const R=reload(s),aim=G.duel?S.ret!=null:G.aim,sm=e=>e.querySelectorAll('small');a.classList.toggle('on',aim);a.disabled=S.cool>0;a.style.setProperty('--p',1-S.cool/R);
    put(sm(a)[0],S.cool>0?`przeładowanie ${Math.ceil(S.cool)} s`:aim?(G.duel?'naciśnij, żeby strzelić':'kliknij cel na mapie'):`gotowa · co ${Math.round(R)} s`);
    ld.disabled=S.lead>0;ld.style.setProperty('--p',1-S.lead/leadCd(s));put(sm(ld)[1],S.lead>0?`odnowienie ${Math.ceil(S.lead)} s`:FAC[S.f].leader.desc)});
  cv.classList.toggle('aim',G.aim);
}
const toWorld=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*VW+G.cam,(e.clientY-r.top)/r.height*VH,(e.clientX-r.left)/r.width]};
let drag=null,hoverX=null;
cv.addEventListener('pointerdown',e=>{if(!G)return;drag={x:e.clientX,cam:G.cam,moved:false};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!G)return;hoverX=toWorld(e)[0];if(!drag)return;const r=cv.getBoundingClientRect(),dx=(e.clientX-drag.x)/r.width*VW;if(Math.abs(dx)>6)drag.moved=true;if(drag.moved){G.cam=drag.cam-dx;camHold=performance.now()+3000}});
cv.addEventListener('pointerleave',()=>hoverX=null);
cv.addEventListener('pointerup',e=>{
  if(!drag)return;const d=drag;drag=null;if(d.moved||!G||G.over||G.paused)return;
  const[x,y,fx]=toWorld(e);
  if(y<32){G.cam=(fx*VW-12)/(VW-24)*WORLD-VW/2;camHold=performance.now()+3000;return} // minimapa
  if(G.aim&&fireArty(0,x))G.aim=false;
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
  if(e.shiftKey&&dg>='1'&&dg<='4'){upgrade(0,KEYS[dg-1]);return}
  if(G.duel){if(dg&&i2>=0){e.shiftKey?upgrade(1,KEYS[i2]):spawn(1,KEYS[i2]);return}
    if(e.repeat)return;if(e.key=='u'||e.key=='U')toggleAim(1);if(e.key=='i'||e.key=='I')useLeader(1);if(e.key=='o'||e.key=='O')toggleHold(1)}
  const i='1234'.indexOf(e.key);if(i>=0)spawn(0,KEYS[i]);
  if((e.key=='q'||e.key=='Q')&&!e.repeat)toggleAim(0);
  if((e.key=='r'||e.key=='R')&&!e.repeat&&!e.metaKey&&!e.ctrlKey)toggleHold(0);
  if(e.key=='e'||e.key=='E')useLeader(0);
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
let last=performance.now(),slow=0;
function frame(now){
  const raw=now-last,dt=Math.min(.05,raw/1000);last=now;
  if(G&&!G.over&&!G.paused&&raw<100){slow+=((raw>24)-slow)*.01;if(slow>.6&&DPR>1&&QUAL>.55){slow=0;QUAL*=.8;resize()}} // stale poniżej ~40 kl./s: zmniejsz rozdzielczość
  if(G&&!$('#game').hidden){
    if(held.ArrowLeft)G.cam-=700*dt;if(held.ArrowRight)G.cam+=700*dt;if(held.ArrowLeft||held.ArrowRight)camHold=now+3000;
    if(G.duel&&!G.paused&&now>camHold&&!drag){const xs=s=>G.units.filter(u=>u.s==s).map(u=>u.x),a=Math.max(G.S[0].wall.x,...xs(0)),b=Math.min(G.S[1].wall.x,...xs(1));G.cam+=((a+b)/2-VW/2-G.cam)*Math.min(1,dt*2)}
    G.cam=Math.max(0,Math.min(WORLD-VW,G.cam));
    if(!G.paused)for(let i=0;i<G.speed;i++)step(dt);draw();hud();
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
// self-check: samotna piechota bez muru i wrogów musi dojść i zdobyć miasto
(()=>{camp={me:1,m:0,order:[2,3,4]};newMission();G.S[1].wall.hp=0;G.S[1].gold=-1e9;G.S[0].gold=20;spawn(0,'inf');
  const end=win;let won=null;win=s=>{won=s;G.over=true};for(let i=0;i<2000&&!G.over;i++)step(.05);win=end;
  console.assert(won===0,'self-check: piechota nie zdobyła miasta');G=null;camp=null;})();
requestAnimationFrame(frame);

// ================= ADRESY =================
// ekran zmienia tylko router; przejścia: go(), goMenu(), backToBrief()
const SLUG={'':'kampania',endless:'bez-konca',duel:'pojedynek'};
const urlOf=screen=>`/${SLUG[camp.mode||'']}/${screen}`;
// w trakcie bitwy „wstecz” tylko pauzuje i pyta; drugie „wstecz” wychodzi. Musi być podpięte przed routerem, żeby go zatrzymać
addEventListener('popstate',e=>{
  if(!G||G.over||G.leaving||$('#game').hidden)return;
  e.stopImmediatePropagation();history.pushState({},'',urlOf('bitwa'));setPause(true,true);
});
const router=new Navigo('/');
function go(screen,replace){router.navigate(urlOf(screen),replace?{historyAPIMethod:'replaceState'}:{})}
function goMenu(){router.navigate('/')}
// wynik zastąpił bitwę, więc tuż przed nim w historii jest odprawa; cofnięcie zamiast nowego wpisu, żeby historia nie rosła z każdą misją
function backToBrief(){history.back()}
const goHome=()=>router.navigate('/',{historyAPIMethod:'replaceState'});
// czy jest rozgrywka dla tego trybu: w pamięci albo zapisana w przeglądarce (pojedynku nie zapisujemy)
function haveCamp(mode){
  if(camp&&!camp.done&&(camp.mode||'')==mode)return true;
  MODE=mode;const c=mode=='duel'?null:loadCamp(mode?'cyw-endless':'cyw-camp');if(c)camp=c;return!!c;
}
router.on('/',menu);
for(const mode in SLUG){
  const at=screen=>`/${SLUG[mode]}/${screen}`,toBrief=()=>haveCamp(mode)?go('odprawa',true):goHome();
  router.on(at('odprawa'),()=>haveCamp(mode)?showBrief():goHome());
  // bitwa i jej wynik żyją tylko w pamięci: po odświeżeniu wracamy do odprawy
  router.on(at('bitwa'),()=>{if(!G||G.over)return toBrief();show('game');resize()});
  router.on(at('wynik'),()=>G&&G.over?show('game','end'):toBrief());
}
router.notFound(goHome);
router.resolve();
