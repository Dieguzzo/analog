
// =====================================================================
// part 11. Usability pass after the first real test on the phone
// settings, back tab at the thumb, hints that come back, context lines,
// the hourglass up close, the shop, the update window
// =====================================================================

// ---------- settings, kept on the phone (localStorage) ----------
const SET={sound:LS('sound','1')==='1',calm:LS('calm','0')==='1'};
function setLS(k,v){try{localStorage.setItem('analog.'+k,String(v));}catch(e){}}
function applySound(){try{if(!AC)return;if(SET.sound){if(AC.state==='suspended')AC.resume();}else AC.suspend();}catch(e){}}
{const _u=unlockAudio;unlockAudio=function(){_u();applySound();};}
if(!SET.calm&&window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches&&LS('calm',null)===null)SET.calm=true;

// ---------- back tab where the thumb is: bottom left (on the computer, above the clock of the taskbar) ----------
function backRect(){return [0,176,14,214];}
// the same tab as before (the one that was at the top), turned on its side, in the middle of the left edge: thumb and the back swipe are both there
backTab=function(out){const s=new RGB(W,H,out),[x0,y0,x1,y1]=backRect(),cx=(x0+x1)>>1,cy=(y0+y1)>>1,c=PW.tx;s.bevel(x0-3,y0,x1,y1);
  for(let i=0;i<4;i++){s.p(cx-2+i,cy-i,c);s.p(cx-2+i,cy+i,c);s.p(cx-1+i,cy-i,c);s.p(cx-1+i,cy+i,c);}};
hitBack=(x,y)=>{if(!backVisible())return false;const [x0,y0,x1,y1]=backRect();return x<=x1+14&&y>=y0-16&&y<=y1+16;};

// ---------- who touched last, for hints that come back after a while ----------
S.lastIn=0;addEventListener('pointerdown',()=>{S.lastIn=performance.now()/1000;},true);
const idleFor=t=>0; // hints never come back by themselves: Settings > Hints shows them again

// ---------- one line of context when you look at something ----------
const MOONNAME=['luna nuova','luna crescente','primo quarto','luna gibbosa crescente','luna piena','luna gibbosa calante','ultimo quarto','luna calante'];
function weatherLine(){const k=WX.kind,c=WX.cover,r=WX.rain||0;
  const w=k==='pioggia'?(WX.storm?'Temporale':r<0.3?'Pioggerella':r>0.9?'Pioggia forte':'Pioggia'):k==='neve'?'Neve':k==='nebbia'?'Nebbia':c<25?'Sereno':c<70?'Poco nuvoloso':'Nuvoloso';
  return w+(WX.temp!==undefined?', '+Math.round(WX.temp)+' gradi':'')+' a '+(WX.place||'Milano');}
function describe(id){const pct=Math.round(S.life*100);
  if(id==='window'){const m=isNight()&&WX.grey<0.9?', '+MOONNAME[Math.round(moonPhase()*8)%8]:'';return weatherLine()+m;}
  if(id==='candle')return S.life>0?'La candela, ne resta il '+pct+'%. Si consuma ogni volta che fai qualcosa':'La candela è finita';
  if(id==='clock'){const h=Math.floor(CK.alarm),m=Math.round((CK.alarm-h)*60)%60;return CK.active?'Sveglia alle '+String(h).padStart(2,'0')+':'+String(m).padStart(2,'0'):'Sveglia spenta';}
  if(id==='pc')return S.pc==='on'?'Il computer, da qui apri le app':'Il computer è spento';
  if(id==='board')return "Il negozio dell'attrito";
  if(id==='hourglass'){if(HGL.t0!==null&&!HGL.done){const r=Math.max(0,HGL.dur-(performance.now()/1000-HGL.t0));return 'Mancano '+mmss(r);}return 'Un timer vero, toccala per prenderla';}
  if(id==='apps')return 'Le cartucce, ognuna apre un\'app';
  return null;}
const mmss=s=>{s=Math.ceil(s);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');};

// hintText again, with three changes: the back tab is at the bottom, after 12 s without touching the next step comes back,
// and when you look at an object the line tells you something true about it
{const _h=hintText;hintText=function(t){const keep=UI.seen;if(idleFor(t)>12&&!S.trans&&S.view!=='door')UI.seen=new Proxy(keep,{get:(o,k)=>k==='back'||k==='room'||k==='focus'?o[k]:false});
  let r;try{r=_h(t);}finally{UI.seen=keep;}
  if(r)r=r.replace('La linguetta a sinistra ti riporta indietro','La linguetta a sinistra ti riporta indietro');
  if(S.view==='room'&&S.focus&&S.focusT>=1&&!S.trans){const d=describe(S.focus.id);if(d&&(!r||r.indexOf('linguetta')>=0))r=d;}
  if(S.view==='music'&&MS.mode==='open'&&MS.disc&&r&&r.indexOf('Soffia')===0)r='Il CD è impolverato, soffia sul telefono o strofinalo col dito';
  return r;};}

// the hand shows the gesture of the line that is on screen
function handFx(out,t){if(S.trans||!TH.txt)return;const a=clamp((t-TH.t0-0.8)/0.4,0,1)*0.75;if(a<=0)return;const h=TH.txt,cam=Math.round(S.camX||0);
  const tap=(x,y)=>{const p=(t%1.4)/1.4;ghost(out,x,y+(p<0.3?2:0),a);if(p<0.45){const s=new RGB(W,H,out),rad=2+p*14;for(let k=0;k<16;k++){const an=k/16*6.283;s.p(x+3+Math.cos(an)*rad,y+Math.sin(an)*rad,[240,232,206]);}}};
  const drag=(x0,y0,x1,y1)=>{const p=(t%2.2)/2.2,q=ease(Math.min(1,p*1.3));ghost(out,x0+(x1-x0)*q,y0+(y1-y0)*q,a*(p<0.85?1:0.3));};
  if(h.indexOf('linguetta a sinistra')>=0){const [x0,y0,x1,y1]=backRect();tap((x0+x1)/2-2,(y0+y1)/2-2);return;}
  if(S.view==='room'){if(S.focus)return;if(h.indexOf('Scorri per guardarti')===0)drag(130,232,60,232);else if(h.indexOf('Tocca un oggetto')===0)tap(118-cam,180);return;}
  if(S.view==='music'){if(h.indexOf('impolverato')>=0){const p=(t%1.2)/1.2;ghost(out,86+Math.sin(p*12.6)*8,254,a);}
    else if(h.indexOf('Sotto il lettore')===0)tap(48,134);
    else if(h.indexOf('Trascina il CD')===0&&UI.seen.disc)drag(90,262,DM.cx,DM.cy+4);return;}
  if(S.view==='pc'&&S.pc==='on'&&!PCV.app&&!PCV.start){if(h.indexOf("Tocca un'app")===0)tap(40,PCF.row0+14);else if(h.indexOf('Da Start')===0)tap(20,378);}
}

// ---------- the hourglass up close: a real timer ----------
// choose the minutes, tap it (or turn the phone upside down) to turn it; the sand really falls, the time is written on the glass,
// at the end the phone vibrates. On Android the system timer is set too, so it rings even with the screen off.
const HGP=[1,3,5,10,25];HGL.flipT=-9;HGL.from=0;HGL.mins=5;HGL.dur=300;HGL.sys=false;
function hgProgress(t){if(HGL.t0===null)return 0;return clamp(HGL.from+(t-HGL.t0)/HGL.dur,0,1);}
function hgFlip(t){const p=HGL.t0===null||HGL.done?1:hgProgress(t);HGL.from=1-p;HGL.t0=t;HGL.done=false;HGL.flipT=t;HGL.sys=false;SFX.tick();buzz(15);ritual('hourglass');
  if(ANDROID){try{AnalogAndroid.setTimer(Math.round((1-HGL.from)*HGL.dur));HGL.sys=true;}catch(e){}}}
// keep the room overlay in step: it reads HGL.t0/dur as a plain timer
{const _o=hourglassOverlay;hourglassOverlay=function(t,P){if(HGL.t0===null)return;const dy=ROOM.vdy||0,save=HGL.t0;HGL.t0=save-HGL.from*HGL.dur;
  _o(t,(x,y,c)=>P(x,y+dy,c));HGL.t0=save;};}
{const _ot=orientTick;orientTick=function(beta){const was=SENS.faceDown;const down=Math.abs(beta)>150;
  if(!down&&was&&performance.now()/1000-SENS.downT>0.4){SENS.faceDown=false;hgFlip(performance.now()/1000);return;}_ot(beta);if(SENS.faceDown!==was&&!down)SENS.faceDown=false;};}
function hgW(y){ // half width of the glass at height y (bulbs from 84 to 288, neck at 186)
  const top=Math.max(0,1-((y-132)/50)**2),bot=Math.max(0,1-((y-240)/50)**2);return Math.max(2.2,Math.max(Math.sqrt(top),Math.sqrt(bot))*44);}
function renderHourglass(t,out){const s=new RGB(W,H,out);
  for(let y=0;y<H;y++){const k=y/H;for(let x=0;x<W;x++){const v=bay(x,y)*6,j=(y*W+x)*3;out[j]=24+30*k+v;out[j+1]=18+22*k+v;out[j+2]=16+14*k+v;}}
  for(let y=312;y<H;y++)for(let x=0;x<W;x++){const j=(y*W+x)*3,g=((x*7+(y>>1)*13)%23)<2?-8:0;out[j]=86+g+bay(x,y)*8;out[j+1]=58+g;out[j+2]=40+g;}
  for(let x=0;x<W;x++){const j=(312*W+x)*3;out[j]=140;out[j+1]=100;out[j+2]=70;}
  const p=hgProgress(t),run=HGL.t0!==null&&!HGL.done,ft=clamp((t-HGL.flipT)/0.55,0,1),ang=ft<1?(1-ease(ft))*Math.PI:0;
  const tilt=SET.calm?0:clamp((S.tilt||0)*0.25,-0.18,0.18);
  // draw upright into a scratch buffer, then rotate around the centre (turning) and tilt a little with the phone
  const B=new Float32Array(W*H*3).fill(-1),b=new RGB(W,H,B),sand=[226,190,120],sandD=[190,150,88],glass=[160,190,200];
  for(const [y0,y1] of [[70,83],[289,302]]){b.fill(28,y0,152,y1,[120,78,46]);b.fill(28,y0,152,y0+1,[176,124,80]);b.fill(28,y1-1,152,y1,[78,48,28]);for(let x=30;x<151;x+=9)b.p(x,y0+6,[98,62,36]);}
  for(const x of [34,146])for(let y=84;y<=288;y++){b.p(x,y,[150,102,62]);b.p(x+1,y,[120,78,46]);b.p(x+2,y,[92,58,34]);}
  for(let y=84;y<=288;y++){const w=hgW(y);for(let x=Math.round(90-w);x<=Math.round(90+w);x++){const e=Math.abs(x-90)>w-1.2;b.p(x,y,e?[200,226,232]:glass.map(v=>v*0.38+20));}}
  // sand: the top bulb empties from the bottom up with a dip in the middle, the bottom fills as a mound
  const topH=Math.round(50*(1-p)),botH=Math.round(56*p);
  for(let y=186-topH;y<=186;y++){const w=hgW(y)-1.5;for(let x=Math.round(90-w);x<=Math.round(90+w);x++){const dip=run?Math.max(0,6-Math.abs(x-90)*0.4):0;if(y<186-topH+dip)continue;b.p(x,y,(x+y)%5?sand:sandD);}}
  for(let y=288-botH;y<=288;y++){const w=hgW(y)-1.5;for(let x=Math.round(90-w);x<=Math.round(90+w);x++){const peak=288-botH-Math.max(0,8-Math.abs(x-90)*0.35)*(p>0.05?1:0);if(y<peak+8&&y<288-botH+Math.abs(x-90)*0.35)continue;b.p(x,y,(x*3+y)%7?sand:sandD);}}
  if(run&&p<1){const y0=186,y1=288-botH-4;for(let y=y0;y<y1;y++)if((y+Math.floor(t*40))%3)b.p(90,y,sand);}
  for(let y=96;y<=280;y++){const w=hgW(y);if(w>8)b.p(Math.round(90-w*0.62),y,[236,246,250]);}
  const ca=Math.cos(ang+tilt),sa=Math.sin(ang+tilt),cx=90,cy=186;
  for(let y=40;y<=332;y++)for(let x=0;x<W;x++){const dx=x-cx,dy=y-cy,sx=Math.round(cx+dx*ca+dy*sa),sy=Math.round(cy-dx*sa+dy*ca);if(sx<0||sx>=W||sy<0||sy>=H)continue;const k=(sy*W+sx)*3;if(B[k]<0)continue;const j=(y*W+x)*3;out[j]=B[k];out[j+1]=B[k+1];out[j+2]=B[k+2];}
  // the time, written on a dark label on the glass
  const left=run?(1-p)*HGL.dur:HGL.dur,txt=mmss(left),tw=tw7(txt)*2;s.dim(90-tw/2-5,226,90+tw/2+4,248,0.35);txt7big(s,90-tw/2,229,txt,run?[250,240,210]:[200,190,170],2);
  // minutes to choose
  const n=HGP.length,cw=30,gx=(W-n*cw-(n-1)*3)>>1;HGP.forEach((m,i)=>{const x0=gx+i*(cw+3),on=HGL.mins===m;s.bevel(x0,318,x0+cw,338,on);s.txt7(x0+cw/2-tw7(m+"'")/2,324,m+"'",on?[44,44,96]:PW.tx);});
  if(HGL.done&&t-HGL.endT<6&&Math.floor(t*3)%2)s.dim(0,0,W-1,40,0.6);
  if(p>=1&&HGL.t0!==null&&!HGL.done){HGL.done=true;HGL.endT=t;buzz([400,200,400,200,600]);if(AC){for(let i=0;i<4;i++){beep(988,0.25,AC.currentTime+i*0.6,0.03,'triangle');beep(1318,0.35,AC.currentTime+i*0.6+0.2,0.03,'triangle');}}}}
function hgUp(x,y,t,tap){if(!tap)return;
  if(y>=314&&y<=342){const n=HGP.length,cw=30,gx=(W-n*cw-(n-1)*3)>>1;const i=Math.floor((x-gx)/(cw+3));if(i>=0&&i<n){HGL.mins=HGP[i];HGL.dur=HGL.mins*60;HGL.t0=null;HGL.done=false;HGL.from=0;SFX.click();UI.seen.hgmin=true;}return;}
  if(y>=60&&y<=310&&x>=20&&x<=160){hgFlip(t);UI.seen.hgflip=true;}}
VIEWS.hourglass=(t,o)=>renderHourglass(t,o);
// tap the hourglass a second time: you pick it up
{const _tr=tapRoom;tapRoom=function(wx,y){if(S.focus&&S.focus.id==='hourglass'&&hitRoom(wx,y)==='hourglass'){UI.seen.in_hourglass=true;goView('hourglass');return;}_tr(wx,y);};}
{const _gb=goBack;goBack=function(){if(S.view==='hourglass'&&!S.trans){UI.seen.back=true;goRoom(false);return;}_gb();};}
{const _ht=hintText;hintText=function(t){if(S.view==='hourglass'&&!S.trans){if(!UI.seen.hgmin&&HGL.t0===null)return 'Scegli i minuti qui sotto';if(!UI.seen.hgflip)return 'Tocca la clessidra o gira il telefono per girarla';
    if(HGL.t0!==null&&!HGL.done)return 'Ora puoi tornare, il tempo scorre lo stesso';return idleFor(t)>12?'La linguetta a sinistra ti riporta indietro':null;}return _ht(t);};}

// ---------- the shop: it must read as a shop, not as a to-do list ----------
{const _rb=renderBoard;renderBoard=function(t,out){_rb(t,out);const s=new RGB(W,H,out);
  // a shop sign hanging over the board, with what you are paying now, every month
  let tot=0;OFFERS.forEach(o=>{if(PREM[o.k]&&(!PREM.all||o.k==='all'))tot+=parseFloat(o.p.replace(',','.'));});const rt='Paghi '+tot.toFixed(2).replace('.',',')+' euro al mese';
  s.dim(30,5,152,32,0.5);s.fill(28,2,150,29,[150,36,30]);s.fill(28,2,150,3,[196,70,56]);s.fill(28,28,150,29,[96,20,18]);for(const x of [36,142])s.fill(x,0,x,2,[60,50,40]);
  s.txt7(89-tw7("Il negozio dell'attrito")/2,6,"Il negozio dell'attrito",[255,236,200]);s.txt7(89-tw7(rt)/2,17,rt,tot>0?[255,220,120]:[230,190,170]);};}
{const _ht=hintText;hintText=function(t){const r=_ht(t);if(S.view==='board'&&!S.trans&&!UI.seen.board)return 'Tocca un cartellino per comprarlo';return r;};}
