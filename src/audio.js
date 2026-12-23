import {$, store} from './dom.js';

// ================= DŹWIĘK =================
export let AC=null,MUTE=store('cyw-mute')=='1';const LASTS={};
function tone(f0,f1,dur,type,vol,at=0){const o=AC.createOscillator(),g=AC.createGain(),t0=AC.currentTime+at;o.type=type;o.frequency.setValueAtTime(f0,t0);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t0+dur);
  g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g).connect(AC.destination);o.start(t0);o.stop(t0+dur+.02)}
function noise(dur,vol,lp=800){const n=AC.sampleRate*dur|0,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**2;
  const src=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();src.buffer=b;f.type='lowpass';f.frequency.value=lp;g.gain.value=vol;src.connect(f).connect(g).connect(AC.destination);src.start()}
export function sfx(n){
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
export let MUSIC=store('cyw-music')!='0',mNext=0,mStep=0;
const MEL=[12,null,15,null,17,null,15,12,10,null,12,null,7,null,null,null,12,null,15,null,17,null,19,17,15,null,12,null,10,null,12,null],BASS=[0,0,-4,-2];
export function music(){
  if(!AC||MUTE||!MUSIC||AC.state!='running')return;const sp=60/112/2,now=AC.currentTime;if(mNext<now)mNext=now+.05;
  while(mNext<now+.25){const i=mStep%32,at=mNext-now,b=BASS[i>>3];
    if(i%4==0)tone(110*2**(b/12),110*2**(b/12),sp*1.8,'triangle',.07,at);
    if(MEL[i]!=null)tone(220*2**(MEL[i]/12),220*2**(MEL[i]/12),sp*.9,'square',.018,at);
    mNext+=sp;mStep++}
}
export function setMusic(m){MUSIC=m;store('cyw-music',m?'1':'0');$('#music').style.opacity=m?1:.45;$('#music').setAttribute('aria-label',m?'Wyłącz muzykę':'Włącz muzykę')}
export function setMute(m){MUTE=m;store('cyw-mute',m?'1':'0');$('#mute').textContent=m?'🔇':'🔊';$('#mute').setAttribute('aria-label',m?'Włącz dźwięk':'Wycisz dźwięk')}
