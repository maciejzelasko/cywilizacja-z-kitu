import {KEYS, useRng} from './data.js';
import {G, fireArty, newBattle, spawn, step, toggleHold, upgrade, useLeader} from './logic.js';

// Pojedynek przez sieć: obie strony liczą tę samą bitwę (to samo ziarno i te same ruchy w tych samych turach),
// a serwer tylko przekazuje wiadomości. Ruch działa po DELAY turach, żeby zdążył dolecieć do rywala.
const DT=1/60,TURN=6,DELAY=2;
function seeded(a){return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}} // mulberry32
export const CMDS={spawn:(s,k)=>KEYS.includes(k)&&spawn(s,k),upgrade:(s,k)=>KEYS.includes(k)&&upgrade(s,k),arty:(s,x)=>Number.isFinite(x)&&fireArty(s,x),lead:s=>useLeader(s),hold:s=>toggleHold(s)};
// skrót stanu: gdy strony policzą co innego, bitwa nie ma sensu i trzeba to powiedzieć
function digest(){let h=G.units.length;const mix=v=>{h=Math.imul(h^Math.round(v*100),16777619)>>>0};for(const S of G.S){mix(S.gold);mix(S.wall.hp)}for(const u of G.units){mix(u.x);mix(u.hp)}return h}
export class Lockstep{
  // send(wiadomość), pause(p): interfejs pauzy, fail(powód)
  constructor(side,seed,{send,pause,fail}){Object.assign(this,{side,send,pause,fail,rng:seeded(seed),tick:0,acc:0,wait:0,buf:[],mine:{},theirs:{},hm:{},ht:{},seed,got:DELAY-1,sent:DELAY-1,out:[],log:[]});for(let n=0;n<DELAY;n++)this.mine[n]=this.theirs[n]=[]}
  start(){this.run(newBattle)}
  run(f){useRng(this.rng);try{f()}finally{useRng(null)}}
  cmd(name,...a){if(this.buf.length<20)this.buf.push([name,...a])}
  receive({n,c,h}){
    if(!Number.isInteger(n)||!Array.isArray(c)||c.length>20||n<=this.got||n>this.got+50||this.theirs[n])return;
    this.theirs[n]=c;this.note(n,1-this.side,c);while(this.theirs[this.got+1])this.got++;this.ht[n-DELAY]=h;this.check(n-DELAY);
  }
  note(n,s,c){if(c.length)this.log.push([n,s,c])}
  // po powrocie połączenia: rywal podaje pierwszą turę, której nie ma; strony nie mogą się rozejść o więcej niż kilka tur
  resend(next){if(next<=this.sent&&!(this.out[0]?.n<=next))return false;for(const m of this.out)if(m.n>=next)this.send(m);return true}
  // rywal odświeżył stronę: dostaje wszystkie ruchy i liczy bitwę od początku
  history(){const parts=[[]];let size=0;for(const e of this.log){const l=JSON.stringify(e).length;if(size+l>3000){parts.push([]);size=0}parts.at(-1).push(e);size+=l+1}return{got:this.sent,sent:this.got,parts}}
  replay({got,sent,log}){
    this.got=got;this.sent=sent;this.log=log;
    for(let n=DELAY;n<=got;n++)this.theirs[n]=[];for(let n=DELAY;n<=sent;n++)this.mine[n]=[];
    for(const[n,s,c]of log){const t=s==this.side?this.mine:this.theirs;if(t[n])t[n]=c}
    this.advance(Infinity,Infinity);this.wait=0;
  }
  check(n){if(this.hm[n]==null||this.ht[n]==null)return;const ok=this.hm[n]===this.ht[n];delete this.hm[n];delete this.ht[n];if(!ok)queueMicrotask(()=>this.fail('Gry na obu urządzeniach się rozjechały. To błąd gry, zacznijcie bitwę od nowa.'))}
  advance(dt,max=.25){
    dt=Math.min(dt,max);this.acc+=dt;
    while(this.acc>=DT&&!G.over){
      if(this.tick%TURN==0){const n=this.tick/TURN;
        if(!this.theirs[n]){this.wait+=dt;this.acc=0;return}
        this.wait=0;this.hm[n]=digest();const N=n+DELAY;
        if(N>this.sent){const m={t:'turn',n:N,c:this.buf,h:this.hm[n]};this.sent=N;this.mine[N]=this.buf;this.note(N,this.side,this.buf);this.buf=[];this.out.push(m);if(this.out.length>8)this.out.shift();this.send(m)}
        this.check(n);
        const both=this.side?[this.theirs[n],this.mine[n]]:[this.mine[n],this.theirs[n]];delete this.mine[n];delete this.theirs[n];
        this.run(()=>both.forEach((l,s)=>{for(const x of l){if(!Array.isArray(x))continue;const[name,...a]=x;if(name=='pause')this.pause(!!a[0]);else if(Object.hasOwn(CMDS,name))CMDS[name](s,...a)}}))}
      this.tick++;this.acc-=DT;if(!G.paused)this.run(()=>step(DT));
    }
  }
}
// kod pokoju bez samogłosek: nie ułoży się w słowo ani w adres innego ekranu
export const newRoomCode=()=>[...crypto.getRandomValues(new Uint8Array(5))].map(b=>'bcdfghjkmnpqrstvwxz'[b%19]).join('');
export const ROOM_RE=/^[bcdfghjkmnpqrstvwxz]{5}$/;
// Klucz karty: po odświeżeniu albo zerwaniu serwer oddaje to samo miejsce w pokoju
function tabKey(){const k='cyw-klucz';let v;try{v=sessionStorage.getItem(k)}catch{}if(!v){v=[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join('');try{sessionStorage.setItem(k,v)}catch{}}return v}
// Połączenie samo się odnawia. seat(): strona, na której trwa bitwa, albo null; closed(inna karta przejęła miejsce)
export function openRoom(code,{message,closed,seat}){
  const key=tabKey();let ws,done=false,tries=0,timer;
  const dial=()=>{const s=seat(),w=ws=new WebSocket(`${location.protocol=='https:'?'wss':'ws'}://${location.host}/ws/${code}?k=${key}${s==null?'':'&s='+s}`);
    w.onopen=()=>tries=0;
    w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}if(!done&&ws==w&&m&&typeof m=='object')message(m)};
    w.onclose=e=>{if(done||ws!=w)return;const taken=e.code==4001;if(taken)done=true;else timer=setTimeout(dial,Math.min(5000,1000*++tries));closed(taken)}};
  dial();
  return{send(m){if(ws.readyState==1)ws.send(JSON.stringify(m))},close(){done=true;clearTimeout(timer);ws.close()},
    redial(){if(done||ws.readyState!=1)return;const old=ws;dial();old.close()}};
}
