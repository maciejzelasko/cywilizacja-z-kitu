export const WORLD=2400,VH=440,GROUND=318,FLOOR=GROUND+34;
export const KIND={
  inf:   {hp:60, dmg:8, rate:1,  range:22, speed:32,cost:20,capture:true},
  ranged:{hp:40, dmg:7, rate:1.2,range:140,speed:28,cost:30},
  heavy: {hp:140,dmg:14,rate:1.2,range:26, speed:46,cost:55},
  siege: {hp:50, dmg:40,rate:3,  range:180,speed:18,cost:70,wallMul:2.5,unitMul:.5}};
export const KEYS=Object.keys(KIND);
KIND.cart={hp:750,dmg:0,rate:1,range:0,speed:17}; // eskortowany wóz, też poza KEYS
KIND.boss={hp:900,dmg:22,rate:1.5,range:50,speed:15,capture:true}; // poza KEYS: nie da się go kupić
export const FAC=[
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

export const DIFF0=.85,DIFFM=.06; // dochód wroga: początek i przyrost na misję
export const DIFF=[{name:'Łatwy',inc:.75,ai:0},{name:'Normalny',inc:1,ai:1},{name:'Trudny',inc:1.15,ai:2}];
export const THEMES=[
 {name:'zachód słońca',sky:['#262b44','#68386c','#b55088','#f6757a','#feae34'],sun:'#fee761',sy:GROUND-70,glow:'254,231,97',glow2:'247,118,34',cloud:['#c28569','#e8b796'],rim:'254,174,52',far:['#68386c','#b55088']},
 {name:'południe',sky:['#124e89','#0099db','#5ec8f0','#a8e4f8','#e4f6fc'],sun:'#ffffff',sy:60,glow:'255,255,255',glow2:'254,231,97',cloud:['#c0cbdc','#ffffff'],rim:'255,255,255',far:['#5a6988','#8b9bb4']},
 {name:'deszcz',sky:['#262b44','#3a4466','#5a6988','#8b9bb4','#a8b4c8'],cloud:['#3a4466','#5a6988'],rim:'192,203,220',far:['#3a4466','#5a6988'],tint:'rgba(38,43,68,.3)',wx:'rain',clouds:13},
 {name:'noc',sky:['#0b0a14','#181425','#262b44','#3a4466','#5a6988'],moon:true,sy:64,glow:'192,203,220',cloud:['#262b44','#3a4466'],rim:'192,203,220',far:['#181425','#262b44'],tint:'rgba(14,20,60,.45)',stars:true},
 {name:'śnieżyca',sky:['#5a6988','#8b9bb4','#c0cbdc','#e4ecf4','#ffffff'],cloud:['#c0cbdc','#ffffff'],rim:'255,255,255',far:['#8b9bb4','#e4ecf4'],tint:'rgba(220,232,255,.24)',wx:'snow',clouds:11}];
export const themeOf=m=>THEMES[[0,1,2,3,4,0,3][m%7]];
export const pt=(x,type)=>({x,type});
export const MAPS=[
 {name:'równina',txt:'Dwie farmy, dwie kopalnie, zero niespodzianek.',pts:[pt(780,'farm'),pt(1020,'mine'),pt(1380,'mine'),pt(1620,'farm')]},
 {name:'most',txt:'Przez rzekę prowadzi jeden most. Wojsko idzie po nim o połowę wolniej: idealny cel dla artylerii.',bridge:true,pts:[pt(740,'farm'),pt(960,'mine'),pt(1440,'mine'),pt(1660,'farm')]},
 {name:'zagłębie',txt:'Trzy kopalnie zamiast dwóch. Kto trzyma środek, ten strzela częściej.',pts:[pt(760,'farm'),pt(980,'mine'),pt(1200,'mine'),pt(1420,'mine'),pt(1640,'farm')]},
 {name:'wzgórze',txt:'Pośrodku stoi wzgórze. Strzelcy i machiny na nim mają o 40% większy zasięg.',hill:true,pts:[pt(760,'farm'),pt(960,'mine'),pt(1440,'mine'),pt(1640,'farm')]},
 {name:'żniwa',txt:'Cztery farmy i jedna kopalnia. Bogata wojna, ale rzadki ostrzał.',pts:[pt(760,'farm'),pt(980,'farm'),pt(1200,'mine'),pt(1420,'farm'),pt(1640,'farm')]}];
export const mapOf=m=>MAPS[[0,1,2,3,4,1,3][m%7]];
export const PERKS={
 cheap:['Tania piechota','Pierwsza karta kosztuje o 25% mniej.'],wall:['Grubszy mur','Twój mur ma o 35% więcej życia.'],gold:['Zaliczka','Zaczynasz misję z dodatkowymi 80 złota.'],
 inc:['Drugi etat','Dochód większy o 10%.'],arty:['Szybki zamek','Artyleria przeładowuje się o 20% krócej.'],lead:['Kadencja bez przerwy','Umiejętność przywódcy wraca po 45 s zamiast 60 s.'],
 vet:['Weterani','Strzelcy zaczynają z pierwszym ulepszeniem.'],hp:['Solidna dykta','Jednostki mają o 10% więcej życia.'],dmg:['Ostrzejsze argumenty','Jednostki zadają o 10% więcej obrażeń.']};
export const dirOf=s=>s?-1:1;
export function shade(h,a){const n=parseInt(h.slice(1),16),t=a<0?0:255,p=Math.abs(a),m=v=>Math.round(v+(t-v)*p);return`rgb(${m(n>>16)},${m(n>>8&255)},${m(n&255)})`}
// losowanie: w grze przez sieć logika podstawia generator z ziarnem, żeby obie strony liczyły to samo
export let RNG=Math.random;
export function useRng(f){RNG=f||Math.random}
export function seeded(a){return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}} // mulberry32
export const rand=()=>RNG();
export const rnd=(a,b)=>a+rand()*(b-a);
export const pick=a=>a[rand()*a.length|0];
export const MID=WORLD/2;
export const MODES={'':['Kampania','Po jednej misji przeciw każdej frakcji. Po każdej wygranej wybierasz premię, a na końcu czeka przywódca wroga.'],
 endless:['Bez końca','Kolejne miasta, coraz bogatszy wróg, co piąte miasto przywódca na polu. Jedna porażka kończy passę.'],
 duel:['Dwóch graczy','Jeden przeciw drugiemu: na jednej klawiaturze (najpierw wybiera gracz 1, potem gracz 2) albo przez sieć.']};
// cele misji inne niż zdobycie miasta; zdobycie miasta zawsze też wygrywa
export const HOLD_TIME=180,CART_GOAL=MID+400;
export const GOALS={hold:['Obrona',`Wytrzymaj ${HOLD_TIME/60} minuty: wróg ma więcej złota niż zwykle. Możesz też po prostu zdobyć jego miasto.`],
 escort:['Eskorta','Doprowadź wóz z dyktą pod mur wroga. Wóz staje, gdy wróg jest blisko, i nie umie się bronić. Zniszczony wóz to przegrana.']};
// wydarzenia między bitwami: skutek działa tylko w najbliższej misji
export const EVENTS=[
 {t:'Do sztabu puka kontrola skarbowa. Pyta, skąd dykta.',o:[['Zapłać i nie gadaj','−30 złota, mur +25%',{gold:-30,wall:1.25}],['Zgub faktury','+50 złota, mur −20%',{gold:50,wall:.8}]]},
 {t:'Zaprzyjaźniony influencer chce nakręcić wojnę.',o:[['Niech kręci','+60 złota, wróg +10% dochodu',{gold:60,foe:1.1}],['Żadnych kamer','wróg −8% dochodu',{foe:.92}]]},
 {t:'Autokar emerytów pomylił drogę do sanatorium.',o:[['Wcielić do wojska','trzy oddziały piechoty na start',{units:['inf','inf','inf']}],['Odwieźć do sanatorium','+40 złota od wdzięcznych rodzin',{gold:40}]]},
 {t:'Handlarz oferuje „prawie nową” armatę.',o:[['Kup za 30 złota','artyleria gotowa od pierwszej sekundy i mur +10%',{gold:-30,cool:true,wall:1.1}],['Podziękuj','+15 złota w kieszeni',{gold:15}]]},
 {t:'Komisja ds. murów proponuje remont. W środku wojny.',o:[['Remontuj','mur +40%, −40 złota',{wall:1.4,gold:-40}],['Odłóż na po wyborach','jedna machina na start',{units:['siege']}]]},
 {t:'Ktoś wykupił cały bigos w mieście wroga.',o:[['To my!','wróg −12% dochodu, −20 złota',{foe:.88,gold:-20}],['Sprzedaj im go drożej','+70 złota, wróg +8% dochodu',{gold:70,foe:1.08}]]}];
export const ACH={first:['Pierwsza krew z dykty','Wygraj bitwę.'],fast:['Blitzkrieg po obiedzie','Wygraj bitwę w mniej niż 2 minuty.'],wall:['Mur bez rysy','Wygraj z nietkniętym murem.'],
 pacifist:['Bez prochu','Wygraj bez jednego strzału artylerii.'],boss:['Dymisja przyjęta','Pokonaj przywódcę wroga na polu.'],cart:['Kurier roku','Dowieź wóz do celu.'],hold:['Nie oddamy ani guzika','Wytrzymaj misję obronną do końca.'],
 drops:['Łowca promocji','Zbierz trzy zrzuty w jednej bitwie.'],hard:['Twarda dykta','Wygraj kampanię na poziomie trudnym.'],streak:['Dziesięć stolic','Zdobądź 10 miast w trybie bez końca.']};
