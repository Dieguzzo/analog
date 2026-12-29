// ---------- foley: every gesture has its sound (synthesised, no files) ----------
let NOISE=null;
function noiseBuf(){if(!AC)return null;if(NOISE)return NOISE;const b=AC.createBuffer(1,AC.sampleRate*0.6,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;NOISE=b;return b;}
function nz(dur,f0,f1,vol,q=1,when){if(!AC)return;const t0=when||AC.currentTime,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf();f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,t0);f.frequency.exponentialRampToValueAtTime(Math.max(40,f1),t0+dur);
  g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(0.001,t0+dur);s.connect(f).connect(g).connect(AC.destination);s.start(t0);s.stop(t0+dur+0.05);}
function tone(f0,f1,dur,vol,type='sine',when){if(!AC)return;const t0=when||AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t0);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t0+dur);g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(0.001,t0+dur);o.connect(g).connect(AC.destination);o.start(t0);o.stop(t0+dur+0.05);}
const buzz=p=>{try{if(navigator.vibrate)navigator.vibrate(p);}catch(e){}};
const SFX={
  click(){nz(0.03,3000,2000,0.15,4);buzz(8);},
  drawer(){const k=1/habit('drawer');nz(0.35*k,300,900,0.12,0.8);nz(0.05,200,120,0.2,1,AC&&AC.currentTime+0.32*k);buzz(20);},
  caseOpen(){nz(0.02,4000,3000,0.2,5);nz(0.02,3500,2500,0.15,5,AC&&AC.currentTime+0.06);buzz(10);},
  snap(){nz(0.03,2500,1500,0.25,3);tone(180,90,0.08,0.12,'triangle');buzz(25);},
  lid(){nz(0.05,600,300,0.2,1.5);buzz(15);},
  spin(){tone(60,220,0.9/habit('cd'),0.05,'sawtooth');},
  door(){tone(180,240,0.5,0.03,'sawtooth');tone(240,160,0.4,0.03,'sawtooth',AC&&AC.currentTime+0.45);nz(0.15,150,80,0.25,1,AC&&AC.currentTime+0.8);buzz(30);},
  tick(){nz(0.015,5000,4000,0.12,6);},
  tear(){nz(0.18,5000,2500,0.18,0.7);buzz(15);},
  stamp(){nz(0.08,200,90,0.35,1);tone(90,60,0.12,0.15,'triangle');buzz(40);},
  boot(){tone(1000,1000,0.12,0.04,'square');nz(1.5,120,160,0.04,0.5,AC&&AC.currentTime+0.2);},
  drip(){tone(900,300,0.12,0.06,'sine');},
  blow(){nz(0.4,800,300,0.08,0.4);},
  skip(){nz(0.04,1500,800,0.2,2);},
};
// ---------- ambience: a quiet bed of sound that follows the view and the real weather ----------
// room tone, rain (brighter in the room, muffled at the door), wind for snow and fog, PC hum, candle crackle, drops hitting the glass, the clock ticking
let NOISE2=null;function noiseLong(){if(NOISE2)return NOISE2;const n=AC.sampleRate*3,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);let br=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;br=(br+0.02*w)/1.02;d[i]=w*0.5+br*3;}NOISE2=b;return b;}
const AMB={on:false,lastSec:-1};
function ambStart(){if(!AC||AMB.on)return;AMB.on=true;const mk=(type,f,q)=>{const s=AC.createBufferSource();s.buffer=noiseLong();s.loop=true;s.loopStart=Math.random();const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=AC.createGain();g.gain.value=0;s.connect(fl).connect(g).connect(AC.destination);s.start(0,Math.random()*2);return {g,fl};};
  AMB.room=mk('lowpass',160,0.4);AMB.rain=mk('bandpass',1800,0.35);AMB.rainLow=mk('lowpass',380,0.6);AMB.wind=mk('bandpass',420,3);
  const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=50;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=140;const g=AC.createGain();g.gain.value=0;o.connect(f).connect(g).connect(AC.destination);o.start();AMB.hum={g};}
function ambTick(t){if(!AC||AC.state!=='running')return;ambStart();const now=AC.currentTime,set=(n,v,tc=0.5)=>n.g.gain.setTargetAtTime(v,now,tc);
  const v=S.view,door=v==='door',dead=S.life<=0,rain=WX.kind==='pioggia',RI=WX.rain||0.5,snow=WX.kind==='neve',fog=WX.kind==='nebbia';
  set(AMB.room,door?0.012:0.025);
  set(AMB.rain,rain?(door?0.006:v==='room'?0.06:0.03)*RI*1.4:0);set(AMB.rainLow,rain?(door?0.06:0.04)*RI*1.4:0);
  AMB.rain.fl.frequency.setTargetAtTime(door?700:1800,now,0.5);
  set(AMB.wind,(snow||fog||WX.cover>85)?(door?0.02:0.03)*(0.6+0.4*Math.sin(t*0.3)):0,1.2);AMB.wind.fl.frequency.setTargetAtTime(380+120*Math.sin(t*0.17),now,1);
  set(AMB.hum,S.pc==='on'||S.pc==='boot'?(v==='pc'?0.035:0.012):0,0.2);
  const dt=Math.min(0.1,t-(AMB.t||t));AMB.t=t;
  if(rain&&!door&&Math.random()<dt*(v==='room'?3:1)*RI*1.4)nz(0.02,3000+Math.random()*1500,2000,0.03+Math.random()*0.04,6);         // a drop hits the glass
  if(WX.storm){const per=13,k=Math.floor(t/per),p=t-k*per-hsh(k,41)*4,dl=1.2+hsh(k,43)*1.6;if(p>dl&&AMB.th!==k){AMB.th=k;const w=AC.currentTime,vv=door?0.18:0.3;nz(2.6,120,40,vv,0.6,w);nz(0.4,300,90,vv*0.8,0.8,w);nz(1.8,90,40,vv*0.7,0.5,w+0.5);buzz([40,60,80]);}}
  const sec=Math.floor(Date.now()/1000);if(sec!==AMB.lastSec){AMB.lastSec=sec;if(v==='clock')nz(0.015,5200,4200,0.09,6);else if(v==='room')nz(0.012,5200,4200,0.025,6);}}
// ---------- rituals: every ritual burns a little candle, habit makes it faster and hungrier ----------
const HABIT={};
const habit=k=>1+Math.min(HABIT[k]||0,8)*0.11;   // speed factor of the ritual
function ritual(k){HABIT[k]=(HABIT[k]||0)+1;const cost=0.035+0.006*Math.min(HABIT[k],8);
  const before=S.life;S.life=Math.max(0,S.life-cost);S.drips=(S.drips||0)+1;S.flareT=performance.now()/1000;SFX.drip();
  if(Math.round(before*56)!==Math.round(S.life*56))prepRoom();if(S.life<=0&&before>0)S.deadT=performance.now()/1000;}
// screen-wide flicker when a ritual burns wax (visible in every view)
function flareFx(out,t){if(!S.flareT)return;const p=(t-S.flareT)/0.5;if(p>1)return;const k=1-0.18*Math.sin(p*Math.PI);for(let i=0;i<out.length;i++)out[i]*=k;}
// the question appears when the candle is gone
const QUESTION=['How much','does it cost','to feel something?'];
function questionFx(out,t){if(S.view!=='room'||S.life>0||!S.deadT)return;const p0=t-S.deadT,k=clamp(p0/1.4,0,1);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(bay(x,y)<k){const j=(y*W+x)*3;out[j]=8;out[j+1]=7;out[j+2]=9;}
  if(p0<1.8)return;const s=new RGB(W,H,out),c=[238,226,198];let n=Math.floor((p0-1.8)*16),done=true;
  QUESTION.forEach((l,i)=>{const show=l.slice(0,Math.max(0,n));if(n<l.length)done=false;const y=150+i*16,x=Math.round(90-tw7(l)/2);s.txt7(x,y,show,c);
    if(n>=0&&n<l.length&&Math.floor(t*3)%2)s.fill(x+tw7(show)+1,y,x+tw7(show)+4,y+6,c);n-=l.length;});
  if(done){const q=p0-1.8-QUESTION.join('').length/16;if(q>1.5){const a=clamp((q-1.5)/0.8,0,1)*(0.55+0.45*Math.cos((q-1.5)*2.2)),c2=[214,180,96],l='Candela nuova, 2,99 al mese';
    glyphs7(l,(px,py)=>{const j=(py*W+px)*3;out[j]=out[j]*(1-a)+c2[0]*a;out[j+1]=out[j+1]*(1-a)+c2[1]*a;out[j+2]=out[j+2]*(1-a)+c2[2]*a;},Math.round(90-tw7(l)/2),300);S.deadReady=true;}}}
// ---------- sensors (real ones on GitHub Pages, fallbacks everywhere else) ----------
const SENS={mic:null,micLevel:0,blowT:0,charging:null,faceDown:false};
async function askMic(){if(SENS.mic!==null)return;SENS.mic=false;try{const st=await navigator.mediaDevices.getUserMedia({audio:true});unlockAudio();const src=AC.createMediaStreamSource(st),an=AC.createAnalyser();an.fftSize=512;src.connect(an);const d=new Uint8Array(an.frequencyBinCount);
  SENS.mic=()=>{an.getByteFrequencyData(d);let s=0;for(let i=1;i<24;i++)s+=d[i];return s/(23*255);};}catch(e){SENS.mic=false;}}
function micTick(t,dt){if(typeof SENS.mic!=='function')return;const lv=SENS.mic();SENS.micLevel=lv;if(lv>0.42){SENS.blowT+=dt;if(SENS.blowT>0.15){blowDust(t);SENS.blowT=0;}}else SENS.blowT=0;}
function blowDust(t){const a=MS.open;if(a===null||!MS.disc)return;const d=MS.dust[a]??dustDefault();if(d<=0)return;UI.seen.blow=true;MS.dust[a]=Math.max(0,d-4);MB.disc={};MS.puffT=t;SFX.blow();}
const dustDefault=()=>prem('dust')?0:(prem('dustauth')?28:14);
try{if(navigator.getBattery)navigator.getBattery().then(b=>{SENS.charging=b.charging;b.addEventListener('chargingchange',()=>{SENS.charging=b.charging;});});}catch(e){}
function orientTick(beta){const down=Math.abs(beta)>150;if(down&&!SENS.faceDown){SENS.faceDown=true;SENS.downT=performance.now()/1000;}
  if(!down&&SENS.faceDown){SENS.faceDown=false;if(performance.now()/1000-SENS.downT>0.4){HGL.t0=performance.now()/1000;HGL.done=false;ritual('hourglass');SFX.tick();}}}

function puffFx(out,t){if(S.view!=='music'||!MS.puffT)return;const p=(t-MS.puffT)/0.7;if(p>1)return;for(let i=0;i<90;i++){const a=i*2.39,r=30+p*80*(0.4+0.6*Math.abs(Math.sin(i*7.1))),x=Math.round(90+Math.cos(a)*r),y=Math.round(258+Math.sin(a)*r*0.8-p*20);if(x<0||x>=W||y<0||y>=H||bay(x,y)<p)continue;const j=(y*W+x)*3;out[j]=150;out[j+1]=138;out[j+2]=118;if(x+1<W){out[j+3]=150;out[j+4]=138;out[j+5]=118;}}}
