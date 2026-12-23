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
  constructor(side,seed,{send,pause,fail}){Object.assign(this,{side,send,pause,fail,rng:seeded(seed),tick:0,acc:0,wait:0,buf:[],mine:{},theirs:{},hm:{},ht:{}});for(let n=0;n<DELAY;n++)this.mine[n]=this.theirs[n]=[]}
  start(){this.run(newBattle)}
  run(f){useRng(this.rng);try{f()}finally{useRng(null)}}
  cmd(name,...a){if(this.buf.length<20)this.buf.push([name,...a])}
  receive({n,c,h}){
    if(!Number.isInteger(n)||!Array.isArray(c)||c.length>20||n<this.tick/TURN||this.theirs[n])return;
    this.theirs[n]=c;this.ht[n-DELAY]=h;this.check(n-DELAY);
  }
  check(n){if(this.hm[n]==null||this.ht[n]==null)return;const ok=this.hm[n]===this.ht[n];delete this.hm[n];delete this.ht[n];if(!ok)queueMicrotask(()=>this.fail('Gry na obu urządzeniach się rozjechały. To błąd gry, zacznijcie bitwę od nowa.'))}
  advance(dt){
    this.acc+=Math.min(dt,.25);
    while(this.acc>=DT&&!G.over){
      if(this.tick%TURN==0){const n=this.tick/TURN;
        if(!this.theirs[n]){this.wait+=dt;this.acc=0;return}
        this.wait=0;this.hm[n]=digest();this.send({t:'turn',n:n+DELAY,c:this.buf,h:this.hm[n]});this.mine[n+DELAY]=this.buf;this.buf=[];this.check(n);
        const both=this.side?[this.theirs[n],this.mine[n]]:[this.mine[n],this.theirs[n]];delete this.mine[n];delete this.theirs[n];
        this.run(()=>both.forEach((l,s)=>{for(const x of l){if(!Array.isArray(x))continue;const[name,...a]=x;if(name=='pause')this.pause(!!a[0]);else if(Object.hasOwn(CMDS,name))CMDS[name](s,...a)}}))}
      this.tick++;this.acc-=DT;if(!G.paused)this.run(()=>step(DT));
    }
  }
}
// kod pokoju bez samogłosek: nie ułoży się w słowo ani w adres innego ekranu
export const newRoomCode=()=>[...crypto.getRandomValues(new Uint8Array(5))].map(b=>'bcdfghjkmnpqrstvwxz'[b%19]).join('');
export const ROOM_RE=/^[bcdfghjkmnpqrstvwxz]{5}$/;
export function openRoom(code,{message,closed}){
  const ws=new WebSocket(`${location.protocol=='https:'?'wss':'ws'}://${location.host}/ws/${code}`);let done=false;
  ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}if(!done&&m&&typeof m=='object')message(m)};
  ws.onclose=()=>{if(!done)closed()};
  return{send(m){if(ws.readyState==1)ws.send(JSON.stringify(m))},close(){done=true;ws.close()}};
}
