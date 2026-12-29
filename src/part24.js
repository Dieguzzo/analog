
// =====================================================================
// part 24. Turning the hourglass is one clear gesture: a full turn of the phone, or a full circle
// of the finger around it. Face down does nothing any more, a tap does nothing but a little wobble,
// and there is only ever one timer (the Android side replaces it).
// =====================================================================
orientTick=function(){};
const HGR={prev:0,acc:0,src:null,last:null,lastT:0,wob:-9,wobA(t){const p=t-this.wob;return p<0.5?Math.sin(p*30)*0.06*(1-p/0.5):0;}};
function hgTurnDone(t){HGR.prev=0;HGR.acc=0;HGR.src=null;hgFlip(t);HGL.flipT=-9;UI.seen.hgflip=true;
  if(AC){nz(0.4,300,900,0.12,0.7);tone(660,990,0.2,0.03,'sine',AC.currentTime+0.35);}buzz([25,40,25]);}
function hgTurnStep(a,src,t){if(HGR.src&&HGR.src!==src)return;
  if(HGR.last===null){HGR.last=a;HGR.src=src;HGR.lastT=t;return;}
  let d=a-HGR.last;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;HGR.last=a;
  if(Math.abs(d)>0.004){HGR.lastT=t;const before=HGR.acc;HGR.acc+=d;
    if(Math.sign(HGR.acc)!==Math.sign(before)&&Math.abs(before)>0.6){HGR.acc=0;}
    if(Math.floor(Math.abs(HGR.acc)/(Math.PI/4))>Math.floor(Math.abs(before)/(Math.PI/4))){SFX.tick();buzz(6);}}
  HGR.prev=HGR.acc/2;
  if(Math.abs(HGR.acc)>=2*Math.PI*0.94)hgTurnDone(t);}
function hgTurnReset(){HGR.last=null;HGR.src=null;HGR.acc=0;HGR.prev=0;}
// the phone: the angle of gravity in the plane of the screen
addEventListener('devicemotion',e=>{if(S.view!=='hourglass'||S.trans)return;const g=e.accelerationIncludingGravity;if(!g||g.x===null)return;
  if(Math.hypot(g.x,g.y)<5){return;}  // lying flat: no turn can be read
  const t=performance.now()/1000;hgTurnStep(Math.atan2(g.x,g.y),'phone',t);});
// the finger: a circle around the hourglass
cv.addEventListener('pointerdown',e=>{if(S.view!=='hourglass'||S.trans)return;const [x,y]=toInt(e);if(y<30||y>294)return;HGR.finger={x,y};hgTurnReset();},true);
cv.addEventListener('pointermove',e=>{if(S.view!=='hourglass'||!HGR.finger)return;const [x,y]=toInt(e);if(Math.hypot(x-90,y-173)<18)return;hgTurnStep(Math.atan2(x-90,-(y-173)),'finger',performance.now()/1000);},true);
cv.addEventListener('pointerup',e=>{if(S.view!=='hourglass')return;HGR.finger=null;if(HGR.src==='finger')hgTurnReset();},true);
// a turn of the phone that stops halfway goes back
{const _u=uiTick;uiTick=function(t){_u(t);if(S.view!=='hourglass'){if(HGR.src)hgTurnReset();return;}if(HGR.src==='phone'&&t-HGR.lastT>1.2){HGR.acc*=0.85;HGR.prev=HGR.acc/2;if(Math.abs(HGR.acc)<0.05)hgTurnReset();}};}
// a tap only wobbles it and reminds the gesture
function hgUp(x,y,t,tap){if(!tap)return;
  if(y>=296&&y<=326){const n=HGP.length,tw2=28,gx=(W-n*tw2-(n-1)*4)>>1,i=Math.floor((x-gx+2)/(tw2+4));if(i>=0&&i<n){HGL.mins=HGP[i];HGL.dur=HGL.mins*60;HGL.t0=null;HGL.done=false;HGL.from=0;SFX.paper();UI.seen.hgmin=true;}return;}
  if(y>=40&&y<=294&&x>=20&&x<=160){HGR.wob=t;HGR.tapT=t;if(AC)nz(0.05,500,300,0.1,2);buzz(8);}}
// the ring of the turn, drawn while you turn: a dotted circle that fills
{const _rh=renderHourglass;renderHourglass=function(t,out){_rh(t,out);const k=Math.min(1,Math.abs(HGR.acc)/(2*Math.PI));
  const s=new RGB(W,H,out),R=118,show=HGR.src?1:(UI.seen.hgflip?0:0.35+0.25*Math.sin(t*3));if(show<=0)return;
  for(let i=0;i<120;i++){const an=i/120*2*Math.PI,x=Math.round(90+Math.sin(an)*R*0.62),y=Math.round(173-Math.cos(an)*R);const on=(HGR.acc>=0?an:2*Math.PI-an)<=k*2*Math.PI&&k>0;
    if(i%2&&!on)continue;const c=on?[255,220,140]:[200,190,170],a=on?0.9:0.35*show,j=(y*W+x)*3;if(x<0||x>=W||y<0||y>=H)continue;out[j]=out[j]*(1-a)+c[0]*a;out[j+1]=out[j+1]*(1-a)+c[1]*a;out[j+2]=out[j+2]*(1-a)+c[2]*a;}};}
{const _ht=hintText;hintText=function(t){if(S.view==='hourglass'&&!S.trans){if(HGR.tapT&&t-HGR.tapT<3)return 'Non si tocca, si gira. Un giro intero col telefono o col dito';
  if(!UI.seen.hgmin&&HGL.t0===null)return 'Scegli i minuti qui sotto';if(!UI.seen.hgflip)return 'Un giro intero col telefono, o col dito attorno alla clessidra';}return _ht(t);};}
{const _hf=handFx;handFx=function(out,t){if(S.view==='hourglass'&&TH.txt&&TH.txt.indexOf('giro intero')>=0){const p=(t%2.4)/2.4,an=p*2*Math.PI;ghost(out,90+Math.sin(an)*118*0.62-3,173-Math.cos(an)*118-2,0.75);return;}_hf(out,t);};}
