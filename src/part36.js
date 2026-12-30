
// =====================================================================
// part 36. Three gestures with the real phone: a hand over it stops the alarm, breath blows the dust off a CD,
// a finger on the disc squeaks like on glass. Each works only while its object asks for it, sensors are off otherwise.
// =====================================================================
try{if(ANDROID&&AnalogAndroid.setLang)AnalogAndroid.setLang(LANG);}catch(e){} // notifications speak the language of the room

// ---------- the alarm rings until you stop it: a hand over the phone, or the button on top ----------
// It rings for a minute at most. The proximity sensor (or a sudden dark on the light sensor) is read by Android.
const RING={t0:null,next:0,max:60,bus:null,key:CK.rang};
const canCover=()=>{try{return ANDROID&&!!AnalogAndroid.watchCover;}catch(e){return false;}};
const watchCover=on=>{try{if(canCover())AnalogAndroid.watchCover(on);}catch(e){}};
function ringBell(n){if(!AC)return;if(!RING.bus){RING.bus=AC.createGain();RING.bus.connect(AC.destination);}const t0=AC.currentTime+0.02,v=0.03+0.05*Math.min(1,n/6); // louder and louder
  for(let i=0;i<12;i++){const o=AC.createOscillator(),g=AC.createGain(),at=t0+i*0.12;o.type='square';o.frequency.value=i%2?1400:1250;g.gain.setValueAtTime(v,at);g.gain.exponentialRampToValueAtTime(0.001,at+0.07);o.connect(g).connect(RING.bus);o.start(at);o.stop(at+0.08);}}
const _ring1=ringNow;
ringNow=function(t){if(CK.spring<=0)return _ring1(t); // not wound: it only thuds
  RING.real=RING.key!==CK.rang;RING.key=CK.rang;CK.ringT=t;RING.t0=t;RING.next=t;RING.n=0;if(!canCover()&&S.view!=='clock')RING.t0=t-RING.max+1.4;else watchCover(true);};
function ringStop(t,hand){if(RING.t0===null)return;RING.t0=null;CK.ringT=null;watchCover(false);if(RING.bus){try{RING.bus.gain.setValueAtTime(0,AC.currentTime);RING.bus.disconnect();}catch(e){}RING.bus=null;}
  if(hand){if(AC){nz(0.05,500,200,0.3,1.2);tone(130,70,0.1,0.12,'triangle');}buzz(35);if(RING.real&&ANDROID)try{AnalogAndroid.dismissAlarm();}catch(e){}}} // the alarm of the phone too
window.analogCovered=()=>ringStop(performance.now()/1000,true);
{const _u=uiTick;uiTick=function(t){_u(t);if(RING.t0===null)return;
  if(CK.ringT===null)return ringStop(t,true);   // the button on top
  if(t-RING.t0>RING.max||CK.spring<=0)return ringStop(t,false);
  CK.ringT=t;if(t>=RING.next){ringBell(RING.n++);buzz([120,120,120,120,120]);RING.next=t+1.44;}};}

// while it rings no hand teaches the other gestures
{const _r=renderClock;renderClock=function(t,out){if(RING.t0===null)return _r(t,out);const k=UI.seen;UI.seen={...k,clock:true,alarm:true,toggle:true};try{_r(t,out);}finally{UI.seen=k;}};VIEWS.clock=(t,o)=>renderClock(t,o);}

// ---------- blowing on a dusty CD ----------
// It failed before because phones clean the voice, and for them breath is the noise to remove: here the sound is taken raw.
// The microphone is open only in front of a dusty disc; nothing is recorded, only how strong the breath is.
const MIC={st:'off',no:false,on:0,lv:0,floor:0.01,want:0,idle:0,ac:null,an:null,s:null,at:0,e:{},p:[]};
const dirtyOpen=()=>S.view==='music'&&!S.trans&&!MS.win&&MS.mode==='open'&&MS.open!==null&&!!MS.disc&&dustCov(MS.open)>0;
async function micOpen(){MIC.st='ask';try{
    const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
    if(MIC.st!=='ask'){s.getTracks().forEach(k=>k.stop());return;}
    MIC.s=s;MIC.ac=new (window.AudioContext||window.webkitAudioContext)();if(MIC.ac.state==='suspended')MIC.ac.resume().catch(()=>{});
    const an=MIC.an=MIC.ac.createAnalyser();an.fftSize=2048;an.smoothingTimeConstant=0;MIC.ac.createMediaStreamSource(s).connect(an);MIC.w=new Float32Array(2048);MIC.f=new Float32Array(1024);MIC.on=0;MIC.floor=0.01;MIC.st='on';
  }catch(e){MIC.no=true;MIC.st='off';}} // refused: the finger is enough, it is not asked again until Analog restarts
function micClose(){if(MIC.st==='off')return;MIC.st='off';MIC.on=MIC.lv=0;if(MIC.s)MIC.s.getTracks().forEach(k=>k.stop());if(MIC.ac)MIC.ac.close().catch(()=>{});MIC.s=MIC.ac=MIC.an=null;}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&MIC.st==='on')micClose();});
// breath on a microphone is loud, long and without a note: nearly all below 100 Hz, or noise in every octave (a voice
// and an instrument have peaks). flat: 0.56 is pure noise, a voice stays under 0.3
function breath(dt){const {an,w,f}=MIC;an.getFloatTimeDomainData(w);let r=0;for(const v of w)r+=v*v;r=Math.sqrt(r/w.length);an.getFloatFrequencyData(f);
  const hz=MIC.ac.sampleRate/an.fftSize;let low=0,all=1e-12,flat=0,ws=1e-12;for(let i=1;i*hz<4000;i++){const p=Math.pow(10,Math.max(-140,f[i])/10);all+=p;if(i*hz<100)low+=p;}
  for(let a=250;a<4000;a*=2){let lg=0,sum=0,n=0;for(let i=Math.ceil(a/hz);i*hz<a*2;i++){const p=Math.pow(10,Math.max(-140,f[i])/10)+1e-14;lg+=Math.log(p);sum+=p;n++;}flat+=Math.exp(lg/n)*n;ws+=sum;}flat/=ws;
  const is=r>0.02&&r>MIC.floor*3&&(low/all>0.6||flat>0.4);
  if(!is)MIC.floor+=(Math.min(r,0.02)-MIC.floor)*Math.min(1,dt*(r<MIC.floor?6:0.5));
  MIC.on=clamp(MIC.on+(is?dt:-dt*2),0,0.35);MIC.r=r;MIC.low=low/all;MIC.flat=flat;
  const s=MIC.on>0.18?clamp(0.25+Math.log2(r/0.02)/6,0.3,1):0;MIC.lv+=(s-MIC.lv)*Math.min(1,dt*10);return s;}
// the dust leaves from the bottom, where the microphone is, and flies up; the bigger specks hold on longer
function dustFly(a,s,dt,t){const m=dustMask(a),R=DUST.R,N=DUST.S,e=MIC.e[a]=(MIC.e[a]||0)+s*dt;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,v=m[i];if(v<=0)continue;if(e*0.7<0.1+0.85*(1-y/N)+0.45*hsh(x*3+y*131,7)+(v>=1?0.3:0))continue;
    m[i]=Math.max(0,v-dt*s*6);if(MIC.p.length<220&&Math.random()<0.05){const an=Math.atan2(y-R-46,x-R)+(Math.random()-0.5)*0.7,k=(60+110*Math.random())*(0.5+s);MIC.p.push({x:90-R+x,y:258-R+y,vx:Math.cos(an)*k,vy:Math.sin(an)*k-30,t,d:0.5+Math.random()*0.6,b:v>=1});}}
  MS.dust[a]=dustCov(a)*14;
  if(dustCov(a)<0.06){UI.seen.blow=true;m.fill(0);MS.dust[a]=0;MIC.e[a]=0;MS.cleanT=t;SFX.clean();}}
{const _u=uiTick;let lt=0,sv=0;uiTick=function(t){_u(t);const dt=clamp(t-lt,0,0.1);lt=t;
  if(t-MIC.at>0.2){MIC.at=t;const d=dirtyOpen();MIC.want=d?MIC.want+0.2:0;MIC.idle=d?0:MIC.idle+0.2;
    if(d&&MIC.st==='off'&&!MIC.no&&MIC.want>0.8&&navigator.mediaDevices)micOpen();else if(MIC.idle>1.2&&MIC.st==='on')micClose();}
  if(MIC.st!=='on'||MIC.idle)return;const s=breath(dt),a=MS.open;
  if(s>0&&!MS.rub&&dirtyOpen()){dustFly(a,s,dt,t);sv=1;}else if(sv){sv=0;if(a!==null)dustSave(a);}};}
{const _r=renderMusic;renderMusic=function(t,out){_r(t,out);if(!MIC.p.length)return;MIC.p=MIC.p.filter(q=>t-q.t<q.d);
  for(const q of MIC.p){const p=t-q.t,g=1-Math.exp(-p*3),x=Math.round(q.x+q.vx*g/3*2+Math.sin(p*9+q.x)*3*p),y=Math.round(q.y+q.vy*g/3*2),c=q.b?[150,140,124]:[196,186,166];
    if(bay(x&7,y&7)<p/q.d*0.9)continue;for(let k=0;k<(q.b?2:1);k++){const X=x+k;if(X<0||X>=W||y<0||y>=H)continue;const j=(y*W+X)*3;out[j]=c[0];out[j+1]=c[1];out[j+2]=c[2];}}};}
VIEWS.music=(t,o)=>renderMusic(t,o);

// ---------- a finger on glass ----------
// plastic, short squeaks where the finger sticks and slips: the faster it goes the higher they are, the cleaner the disc the louder
function squeak(ac,dst,at,v,clean){const k=clamp(v/700,0,1),j=0.94+Math.random()*0.12,o=ac.createOscillator(),l=ac.createOscillator(),lg=ac.createGain(),f=ac.createBiquadFilter(),g=ac.createGain();
  const [f0,f1,dur,q,rough,vol]=[430+650*k,0.82,0.11-0.04*k,3,0.05,0.13];
  const F=f0*j,V=vol*(0.35+0.65*clean)*(0.6+0.4*k);o.type='sawtooth';o.frequency.setValueAtTime(F,at);o.frequency.exponentialRampToValueAtTime(F*f1,at+dur);
  l.type='square';l.frequency.value=38+40*k;lg.gain.value=F*rough;l.connect(lg).connect(o.frequency);f.type='bandpass';f.frequency.value=F*1.6;f.Q.value=q;
  g.gain.setValueAtTime(0.0001,at);g.gain.exponentialRampToValueAtTime(V,at+0.012);g.gain.setValueAtTime(V,at+dur*0.55);g.gain.exponentialRampToValueAtTime(0.0001,at+dur);
  o.connect(f).connect(g).connect(dst);o.start(at);l.start(at);o.stop(at+dur+0.02);l.stop(at+dur+0.02);return dur;}
SFX.rub=function(){};
const RUB={x:0,y:0,t:0,v:0,run:0,end:0,dx:0,dy:0,go:0};
cv.addEventListener('pointerdown',e=>{const [x,y]=toInt(e);Object.assign(RUB,{x,y,t:performance.now()/1000,v:0,run:0,dx:0,dy:0,go:8});},true);
cv.addEventListener('pointermove',e=>{const R=MS.rub;if(!R||R.lift||S.view!=='music'||MS.mode!=='open'||MS.open===null)return;const [x,y]=toInt(e),t=performance.now()/1000,dt=t-RUB.t;if(dt<0.008)return;
  const dx=x-RUB.x,dy=y-RUB.y,d=Math.hypot(dx,dy);RUB.x=x;RUB.y=y;RUB.t=t;RUB.v+=(d/Math.min(dt,0.1)-RUB.v)*0.4;RUB.run+=d;
  const turn=d>1&&dx*RUB.dx+dy*RUB.dy<0;if(d>1){RUB.dx=dx;RUB.dy=dy;}
  if(d<1||t<RUB.end||(RUB.run<RUB.go&&!turn))return;RUB.run=0;RUB.go=16+Math.random()*26;
  const w=AC?squeak(AC,AC.destination,AC.currentTime,RUB.v,1-clamp(dustCov(MS.open)/0.6,0,1)):0.1;RUB.end=t+w+0.03;buzz(4);},true);

// ---------- words ----------
Object.assign(EN,{'Copri il telefono con la mano per fermarla':'Cover the phone with your hand to stop it','La sveglia suona, copri il telefono con la mano':'The alarm is ringing, cover the phone with your hand',
  'Per soffiare via la polvere serve il microfono':'To blow the dust away it needs the microphone','Il CD è impolverato, soffiaci sopra o strofinalo':'The CD is dusty, blow on it or rub it'});T7CACHE=new Map();
{const _h=hintText;hintText=function(t){if(RING.t0!==null&&!S.trans&&canCover())return S.view==='clock'?'Copri il telefono con la mano per fermarla':'La sveglia suona, copri il telefono con la mano';
  if(MIC.st==='ask'&&S.view==='music'&&!S.trans)return 'Per soffiare via la polvere serve il microfono';const r=_h(t);
  return MIC.st==='on'&&r&&(r.indexOf('impolverato')>=0||r.indexOf('Strofina il CD')===0)?'Il CD è impolverato, soffiaci sopra o strofinalo':r;};}
