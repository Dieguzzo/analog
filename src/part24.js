
// =====================================================================
// part 24. Turning the hourglass is one clear gesture: half a turn of the phone, or half a circle of the finger
// around it. Face down does nothing, a tap only makes it wobble, and there is only ever one timer.
// With the phone it behaves like a real object. While you turn, it is fixed to the phone and turns with your hand;
// upside down the sand starts; when you bring the phone back it stays standing, held by gravity, and the phone
// turns around it. So the way back never counts as a second turn, and at rest nothing moves with the sensor.
// =====================================================================
orientTick=function(){};
const HGR={prev:0,acc:0,src:null,last:null,lastT:0,wob:-9,wobA(t){const p=t-this.wob;return p<0.5?Math.sin(p*30)*0.06*(1-p/0.5):0;}};
const PI=Math.PI,angd=(a,b)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d;};
function hgTurnDone(t){hgFlip(t);HGL.flipT=-9;UI.seen.hgflip=true;
  if(AC){nz(0.4,300,900,0.12,0.7);tone(660,990,0.2,0.03,'sine',AC.currentTime+0.35);}buzz([25,40,25]);}
function hgTick(before,now){if(Math.floor(Math.abs(now)/(PI/4))>Math.floor(Math.abs(before)/(PI/4))){SFX.tick();buzz(6);}}
// ---------- the finger: half a circle around the hourglass, which follows it one to one ----------
function hgFinger(a,t){if(HGR.src==='phone'||t-HGR.doneT<0.8){HGR.last=null;return;}
  if(HGR.last===null){HGR.last=a;HGR.src='finger';return;}
  const d=angd(a,HGR.last),b=HGR.acc;HGR.last=a;HGR.acc+=d;hgTick(b,HGR.acc);HGR.prev=HGR.acc;
  if(Math.abs(HGR.acc)>=PI*0.92){const left=HGR.acc-Math.sign(HGR.acc)*PI;hgTurnReset();HGR.finger=null;hgTurnDone(t);HGR.doneT=t;HGR.rest={a:left,t};}}
function hgTurnReset(){HGR.last=null;HGR.src=null;HGR.acc=0;HGR.prev=0;}
cv.addEventListener('pointerdown',e=>{if(S.view!=='hourglass'||S.trans||HGR.src==='phone')return;const [x,y]=toInt(e);if(y<30||y>294)return;HGR.finger={x,y};hgTurnReset();},true);
cv.addEventListener('pointermove',e=>{if(S.view!=='hourglass'||!HGR.finger)return;const [x,y]=toInt(e);if(Math.hypot(x-90,y-173)<18)return;hgFinger(Math.atan2(x-90,-(y-173)),performance.now()/1000);},true);
const hgLeave=()=>{HGR.finger=null;if(HGR.src!=='finger')return;const a=HGR.acc;hgTurnReset();if(Math.abs(a)>0.05)HGR.rest={a,t:performance.now()/1000};}; // stopped halfway: it swings back
cv.addEventListener('pointerup',()=>{if(S.view==='hourglass')hgLeave();},true);cv.addEventListener('pointercancel',hgLeave,true);
HGR.rest=null;HGR.doneT=-9;
{const _wa=HGR.wobA;HGR.wobA=function(t){let v=_wa.call(HGR,t);const r=HGR.rest;if(r&&!SET.calm){const p=t-r.t;if(p<0.9)v+=r.a*Math.exp(-p*6)*Math.cos(p*13);else HGR.rest=null;}else HGR.rest=null;return v;};}
// ---------- the phone: where "up" is on the screen, from gravity ----------
// g: gravity smoothed over about a tenth of a second. st: idle (it waits to see the phone upright), ready, turn, back
const HGP2={g:null,at:0,st:'idle',a:0,hold:0,flat:0,from:0.45,to:2.7,near:0.35};
addEventListener('devicemotion',e=>{if(S.view!=='hourglass'||S.trans)return;const g=e.accelerationIncludingGravity;if(!g||g.x===null||g.y===null)return;
  const Q=HGP2,t=performance.now()/1000,n=Math.hypot(g.x,g.y,g.z||0);if(n<6||n>14)return; // a knock or a shake is not a turn
  const k=Q.g?1-Math.exp(-clamp(t-Q.at,0,0.2)/0.09):1;Q.g=Q.g?[Q.g[0]+(g.x-Q.g[0])*k,Q.g[1]+(g.y-Q.g[1])*k]:[g.x,g.y];Q.at=t;});
const hgBack=()=>{const Q=HGP2;Q.st='idle';Q.g=null;Q.a=0;Q.hold=0;};
{const _u=uiTick;let lt=0;uiTick=function(t){_u(t);const Q=HGP2,dt=clamp(t-lt,0,0.1);lt=t;
  if(S.view!=='hourglass'){if(HGR.src)hgTurnReset();hgBack();return;}
  if(!Q.g||HGR.src==='finger')return;
  const flat=Math.hypot(Q.g[0],Q.g[1])<4.5;Q.flat=flat?Q.flat+dt:0; // lying on a table no turn can be read
  const up=flat?0:Math.atan2(Q.g[0],Q.g[1]),m=Math.abs(up);
  if(Q.st==='idle'||Q.st==='ready'){if(flat)return;if(m<Q.near)Q.st='ready';else if(Q.st==='ready'&&m>Q.from){Q.st='turn';HGR.src='phone';HGR.acc=0;}}
  if(Q.st==='turn'){if(flat){if(Q.flat>0.6){hgTurnReset();Q.st='idle';}return;}
    const b=HGR.acc;HGR.acc=-Math.sign(up)*PI*clamp((m-Q.near)/(Q.to-Q.near),0,1);hgTick(b,HGR.acc); // the ring fills, the hourglass turns with the phone
    if(m<Q.near){hgTurnReset();Q.st='ready';return;}
    Q.hold=m>Q.to?Q.hold+dt:0;if(Q.hold>0.12){Q.hold=0;Q.st='back';Q.a=Math.sign(up)*PI;HGR.acc=0;hgTurnDone(t);}}
  if(Q.st==='back'){const to=flat&&Q.flat<0.6?Q.a:up;Q.a+=angd(to,Q.a)*(SET.calm?1:1-Math.exp(-dt*15));HGR.prev=Q.a;HGR.src='phone';
    if(m<Q.near&&Math.abs(angd(Q.a,0))<0.4&&!(flat&&Q.flat<0.6)){const a=angd(Q.a,0);hgTurnReset();Q.a=0;Q.st=flat?'idle':'ready';HGR.rest={a,t};}}};}
// a tap only wobbles it and reminds the gesture
function hgUp(x,y,t,tap){if(!tap)return;
  if(y>=296&&y<=326){const n=HGP.length,tw2=28,gx=(W-n*tw2-(n-1)*4)>>1,i=Math.floor((x-gx+2)/(tw2+4));if(i>=0&&i<n){HGL.mins=HGP[i];HGL.dur=HGL.mins*60;HGL.t0=null;HGL.done=false;HGL.from=0;SFX.paper();UI.seen.hgmin=true;}return;}
  if(y>=40&&y<=294&&x>=20&&x<=160){HGR.wob=t;HGR.tapT=t;if(AC)nz(0.05,500,300,0.1,2);buzz(8);}}
// the ring of the turn, drawn while you turn: a dotted half circle that fills
{const _rh=renderHourglass;renderHourglass=function(t,out){_rh(t,out);const k=Math.min(1,Math.abs(HGR.acc)/Math.PI),dir=HGR.acc<0?-1:1;
  const s=new RGB(W,H,out),R=118,show=HGR.acc?1:HGR.src?0:(UI.seen.hgflip?0:0.35+0.25*Math.sin(t*3));if(show<=0)return;
  for(let i=0;i<=60;i++){const an=i/60*Math.PI,x=Math.round(90+dir*Math.sin(an)*R*0.62),y=Math.round(173-Math.cos(an)*R);const on=an<=k*Math.PI&&k>0;
    if(i%2&&!on)continue;const c=on?[255,220,140]:[200,190,170],a=on?0.9:0.35*show,j=(y*W+x)*3;if(x<0||x>=W||y<0||y>=H)continue;out[j]=out[j]*(1-a)+c[0]*a;out[j+1]=out[j+1]*(1-a)+c[1]*a;out[j+2]=out[j+2]*(1-a)+c[2]*a;}};}
{const _ht=hintText;hintText=function(t){if(S.view==='hourglass'&&!S.trans){if(HGR.tapT&&t-HGR.tapT<3)return 'Non si tocca, si gira. Mezzo giro col telefono o col dito';
  if(!UI.seen.hgmin&&HGL.t0===null)return 'Scegli i minuti qui sotto';if(!UI.seen.hgflip)return 'Mezzo giro col telefono, o col dito attorno alla clessidra';}return _ht(t);};}
{const _hf=handFx;handFx=function(out,t){if(S.view==='hourglass'&&TH.txt&&/mezzo giro/i.test(TH.txt)){const p=Math.min(1,(t%2.2)/1.7),an=ease(p)*Math.PI;ghost(out,90+Math.sin(an)*118*0.62-3,173-Math.cos(an)*118-2,0.75);return;}_hf(out,t);};}
