// ---------- transitions (style D) ----------
const TMP=new Float32Array(W*H*3);
function startTrans(to){const A=new Float32Array(BUF);S.trans={A,to,t0:performance.now()/1000};}
var VIEWS={door:(t,o)=>renderDoor(t,o),room:(t,o)=>renderRoom(t,o),music:(t,o)=>renderMusic(t,o),pc:(t,o)=>renderPC(t,o),clock:(t,o)=>renderClock(t,o),board:(t,o)=>renderBoard(t,o)};
function renderTrans(t,out){const T=S.trans,p=(t-T.t0)/0.85;const target=T.to;
  VIEWS[target](t,TMP);
  if(p<0.35){out.set(T.A);toD(out,p/0.35);}
  else if(p<0.6){const b=(p-0.35)/0.25;out.set(T.A);toD(out,1);const B=TMP;toD(B,1);for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(bay(x,y)<b){const j=(y*W+x)*3;out[j]=B[j];out[j+1]=B[j+1];out[j+2]=B[j+2];}}
  else{out.set(TMP);toD(out,1-(p-0.6)/0.4);}
  if(p>=1){S.view=target;S.trans=null;}}
function goView(v){if(S.view!=='room'||S.trans)return;S.focus=null;S.focusT=0;startTrans(v);try{location.hash=v;}catch(e){}}
const goMusic=()=>goView('music');
const goPC=()=>goView('pc');
function goRoom(fromHash){if(S.view==='room'||S.view==='door'||S.trans)return;if(S.view==='music'){closeWin();MS.front=null;if(MS.open!==null)closeCase();}startTrans('room');if(!fromHash){try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}}}
window.addEventListener('hashchange',()=>{if(S.view!=='room'&&S.view!=='door'&&location.hash!=='#'+S.view)goRoom(true);});
// one back action for every level: window > open case > cover in front > music view > room focus
function goBack(){if(S.trans)return;
  if(S.view==='room'){if(S.focus){S.focus=null;UI.seen.back=true;}return;}
  if(S.view==='pc'){if(PCV.start){PCV.start=false;PCV.q='';try{QIN.value='';placeQ(false);}catch(e){}return;}if(PCV.app){PCV.app=null;return;}UI.seen.back=true;goRoom(false);return;}
  if(S.view==='clock'||S.view==='board'){UI.seen.back=true;goRoom(false);return;}
  if(MS.win){closeWin();return;}
  if(MS.mode==='drag')return;
  if(MS.open!==null){closeCase();return;}
  if(MS.front!==null){MS.front=null;return;}
  UI.seen.back=true;goRoom(false);}
var backVisible=()=>!S.trans&&S.view!=='door'&&(S.view!=='room'||!!S.focus);
var hitBack=(x,y)=>backVisible()&&x>=58&&x<=122&&y<=24+SAFE;
// ---------- UI layer: back tab, touch ripple, ghost hand hints, glints ----------
const UI={rip:[],t0:performance.now()/1000,seen:{room:false,pile:false,front:false,press:false,disc:false,power:false,door:false,clock:false,board:false},btn:null,hintT:{}};
function backTab(out){const s=new RGB(W,H,out),o=SAFE;s.bevel(70,2+o,110,15+o);const c=PW.tx;for(let i=0;i<4;i++){s.p(90-i,6+o+i,c);s.p(90+i,6+o+i,c);s.p(90-i,7+o+i,c);s.p(90+i,7+o+i,c);}}
function ripples(out,t){const s=new RGB(W,H,out);UI.rip=UI.rip.filter(r=>t-r.t<0.3);for(const r of UI.rip){const k=(t-r.t)/0.3,rad=2+k*7;for(let a=0;a<16;a++){const an=a/16*6.283;s.p(r.x+Math.cos(an)*rad,r.y+Math.sin(an)*rad,[240,232,206]);}}}
const HAND=["..##....",".#11#...",".#11#...",".#11###.",".#11111#","#111111#","#111111#",".#1111#.","..####.."];
function ghost(out,x,y,alpha){x=Math.round(x);y=Math.round(y);HAND.forEach((row,j)=>[...row].forEach((c,i)=>{if(c==='.')return;const X=x+i,Y=y+j;if(X<0||Y<0||X>=W||Y>=H)return;const jj=(Y*W+X)*3,col=c==='#'?[30,26,28]:[240,232,206];for(let k=0;k<3;k++)out[jj+k]=out[jj+k]*(1-alpha)+col[k]*alpha;}));}
function hints(out,t){const a=0.75;
  if(S.view==='room'&&!S.focus&&!UI.seen.room){if(UI.roomT===undefined)UI.roomT=t;const p=(t-UI.roomT)%2.4/2.4;if(t-UI.roomT<7.2){const q=ease(p<0.5?p*2:2-p*2);ghost(out,60+q*60,300,a);}}
  if(S.view==='room'&&S.focus&&S.focus.id==='pc'&&S.focusT>0.8&&S.pc==='off'&&!UI.seen.power){ghost(out,148-Math.round(S.camX),229,a);}
  if(S.view!=='music')return;
  if(MS.mode==='pile'&&MS.front===null&&!UI.seen.pile){const p=(t%1.6)/1.6;ghost(out,96,320-ease(Math.min(1,p*1.4))*50,a*(p<0.85?1:0.3));}
  else if(MS.mode==='pile'&&MS.front===null&&UI.seen.pile&&!UI.seen.front){const p=(t%1.4)/1.4;ghost(out,100,256+(p<0.3?2:0),a);}
  if(MS.front!==null&&!MS.win&&!MS.press&&!UI.seen.press){const p=(t%2)/2;ghost(out,104,258,a);if(p<0.7){const s=new RGB(W,H,out);const rad=3+p*12;for(let k=0;k<20;k++){const an=k/20*6.283;s.p(107+Math.cos(an)*rad,258+Math.sin(an)*rad,[240,232,206]);}}}
  if(MS.mode==='open'&&MS.disc&&!UI.seen.disc){const p=(t%2.2)/2.2,q=ease(Math.min(1,p*1.3));ghost(out,96+(DM.cx-90)*q,262+(DM.cy-258)*q,a*(p<0.85?1:0.3));}}
const GLINTS=[[160,130,'pc'],[219,226,'clock'],[195,0,'candle'],[41,239,'music'],[33,310,'music'],[184,24,'window'],[292,62,'board'],[57,220,'hourglass'],[56,100,'apps']];
function glints(out,t){if(S.view!=='room'||S.trans||S.life<=0)return;
  if(S.focus&&S.focusT>=1){const F=S.focus,inside={clock:[219,226],board:[292,62],hourglass:[57,220],apps:[56,100],pc:[160,130]}[F.id];
    if(inside&&!(F.id==='pc'&&S.pc!=='on')&&!UI.seen['in_'+F.id]){const ph=(t%1.2)/1.2;if(ph<0.5){const X=inside[0]-Math.round(S.camX),y=inside[1],s=new RGB(W,H,out),c=[255,246,220],r=ph<0.25?1:2;s.p(X,y,c);for(let i=1;i<=r;i++){s.p(X-i,y,c);s.p(X+i,y,c);s.p(X,y-i,c);s.p(X,y+i,c);}}}
    return;}
  if(S.focus)return;const k=Math.floor(t/1.1)%GLINTS.length,ph=(t%1.1)/1.1;if(ph>0.45)return;let [x,y]=GLINTS[k];if(y===0)y=ROOM.candleTop-12;
  const X=x-Math.round(S.camX),s=new RGB(W,H,out),c=[255,246,220],r=ph<0.22?1:2;s.p(X,y,c);for(let i=1;i<=r;i++){s.p(X-i,y,c);s.p(X+i,y,c);s.p(X,y-i,c);s.p(X,y+i,c);}}
// ---------- input ----------
function toInt(e){const r=cv.getBoundingClientRect();return [(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H];}
let P=null;
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{S.idle=performance.now()/1000;cv.setPointerCapture(e.pointerId);unlockAudio();const [x,y]=toInt(e);const t=performance.now()/1000;P={x0:x,y0:y,x,y,t0:t,cam0:S.camX,moved:false,lastX:x,lastT:t};S.vx=0;askSensors();UI.rip.push({x,y,t});
  if(S.view==='door'&&!S.trans){doorDown(x,y,t);}
  if(S.view==='clock'&&!S.trans){clockDown(x,y,t);}
  if(S.view==='music'&&!S.trans&&!MS.win){
    if(MS.mode==='open'&&MS.disc&&Math.hypot(x-90,y-258)<52){MS.disc.drag=true;MS.disc.x=x;MS.disc.y=y;MS.mode='drag';}
    else if(MS.front!==null&&Math.abs(x-90)<80&&Math.abs(y-258)<70)MS.press={x,y,t};}});
cv.addEventListener('pointermove',e=>{if(!P)return;const [x,y]=toInt(e);const t=performance.now()/1000;const dx=x-P.x0,dy=y-P.y0;if(Math.hypot(dx,dy)>5)P.moved=true;
  if(S.view==='door')doorMove(x,y);
  if(S.view==='clock')clockMove(x,y);
  if(S.view==='room'&&!S.trans&&!S.focus&&Math.abs(dx)>5){S.camX=clamp(P.cam0-dx,0,RW_-W);S.vx=(P.lastX-x)/Math.max(0.001,t-P.lastT);UI.seen.room=true;}
  if(S.view==='music'&&!S.trans){
    if(MS.mode==='drag'){MS.disc.x=x;MS.disc.y=y;}
    if(MS.press&&Math.hypot(dx,dy)>8)MS.press=null;
    if(MS.mode==='pile'&&MS.front===null&&!MS.win&&P.y0>EDGE&&dy<-18&&!P.flipped&&(typeof drawerOpen!=='function'||drawerOpen())){MS.mode='flip';MS.flipT=t;P.flipped=true;UI.seen.pile=true;HABIT.flip=(HABIT.flip||0)+1;SFX.drawer();}
    if(P.y0<40&&dy>50&&!P.back){P.back=true;goBack();}}
  P.x=x;P.y=y;P.lastX=x;P.lastT=t;});
cv.addEventListener('pointerup',e=>{if(!P)return;const [x,y]=toInt(e);const t=performance.now()/1000;const tap=!P.moved&&t-P.t0<0.5;
  if(tap&&hitBack(x,y)){goBack();P=null;MS.press=null;return;}
  if(S.view==='room'&&!S.trans){if(tap)tapRoom(x+S.camX,y);else if(!S.focus){S.vx=clamp(S.vx,-400,400);}}
  else if(S.view==='pc'&&!S.trans){if(tap)tapPC(x,y,t);}
  else if(S.view==='door'){doorUp(x,y,t,tap);}
  else if(S.view==='clock'&&!S.trans){clockUp(x,y,t,tap);}
  else if(S.view==='board'&&!S.trans){boardUp(x,y,t,tap);}
  else if(S.view==='hourglass'&&!S.trans){hgUp(x,y,t,tap);}
  else if(S.view==='music'&&!S.trans){
    if(MS.mode==='drag'){if(Math.hypot(x-DM.cx,y-DM.cy)<50){MS.inDisc=MS.disc.a;MS.disc=null;MS.lid=false;PL.track=0;PL.el=0;UI.seen.disc=true;closeCase();SFX.snap();SFX.spin();ritual('cd');play(true);}else if(!P.moved&&!MS.disc.puffed){MS.disc.drag=false;MS.mode='open';askMic();blowDust(t);}else{if(MS.disc){MS.disc.drag=false;MS.mode='open';}}}
    else if(MS.press&&!MS.win&&t-MS.press.t<0.5&&tap){MS.press=null;openCase();UI.seen.front=true;}
    else if(MS.win&&tap)tapWin(x,y);
    else if(tap)tapMusic(x,y,t);
    MS.press=null;}
  P=null;});
function tapRoom(wx,y){if(S.knock&&!S.knock.done&&y>340){S.knock.done=true;answerKnock();return;}if(S.life<=0&&S.deadReady&&!S.qGone&&y>=272&&y<=360){S.deadReady=false;goView('board');return;}const id=hitRoom(wx,y);if(S.life<=0&&id==='candle'&&!S.focus){SFX.click();goView('board');return;}
  if(S.focus){const t=performance.now()/1000;
    if(S.focus.id==='pc'&&wx>=142&&wx<=162&&y>=214&&y<=236){SFX.click();if(S.pc==='off'){S.pc='boot';S.pcT0=t;UI.seen.power=true;SFX.boot();ritual('pc');}else{S.pc='off';}return;}
    if(S.focus.id==='pc'&&wx>=79&&wx<=158&&y>=139&&y<=211){UI.seen.in_pc=true;goPC();return;}
    if(S.focus.id==='clock'&&id==='clock'){UI.seen.in_clock=true;goView('clock');return;}
    if(S.focus.id==='board'&&id==='board'){UI.seen.in_board=true;goView('board');return;}
    if(S.focus.id==='hourglass'&&id==='hourglass'){UI.seen.in_hourglass=true;HGL.t0=t;HGL.done=false;SFX.tick();ritual('hourglass');return;}
    if(S.focus.id==='apps'&&id==='apps'){UI.seen.in_apps=true;const n=wx<38?'MESSAGGI':wx<56?'FOTO':(wx<72&&(y<108||!prem('apps')))?'MAPPE':y<111?'METEO':y<114?'TELEFONO':'MAIL';S.pc='on';PCV.popup=false;PCV.app={n,t0:t};goPC();return;}
    if(id!==S.focus.id){S.focus=null;}return;}
  if(id==='calendar'){SFX.click();buzz(8);if(typeof ANDROID!=='undefined'&&ANDROID){try{AnalogAndroid.calendar();}catch(e){}}return;}
  if(id==='music'){goMusic();return;}
  if(id&&RFOCUS[id]){UI.seen.focus=true;S.focus=Object.assign({id},RFOCUS[id]);S.focusT=0;S.camTarget=clamp(S.focus.x-W/2,0,RW_-W);}}
function tapMusic(x,y,t){
  // Discman controls first (big hit areas: Fitts)
  if(MS.mode!=='drag'&&y>=120&&y<=152&&x>=34&&x<=98){const i=x<58?0:x<74?1:2;UI.btn={i,t};SFX.click();UI.seen.btn=true;
    if(i===0){if(MS.inDisc!==null)play(!S.playing);}
    if(i===1){if(MS.inDisc!==null){play(false);SFX.snap();MS.ejectT=t+0.7;MS.inDisc=null;PL.el=0;PL.track=0;}}
    if(i===2){if(MS.inDisc!==null){PL.track=(PL.track+1)%ALB[MS.inDisc].n;PL.el=0;if(S.playing)startMusic();}}
    return;}
  if(MS.front!==null&&MS.open===null){MS.front=null;return;}
  if(MS.open!==null&&MS.mode==='open'){if(y<EDGE&&Math.hypot(x-DM.cx,y-DM.cy)<56){MS.lid=!MS.lid;}return;}
  if(MS.mode==='pile'){
    if(Math.hypot(x-DM.cx,y-DM.cy)<50&&MS.inDisc!==null){play(!S.playing);return;}
    if(y>EDGE&&x>16&&x<164){MS.front=MS.order[0];MS.frontT=t;SFX.lid();return;}}}
function openCase(){SFX.caseOpen();const a=MS.front;MS.open=a;MS.front=null;MS.mode='open';MS.lid=false;MS.disc=(MS.inDisc===a)?null:{a,drag:false};}
function closeCase(){if(MS.open!==null)SFX.caseOpen();MS.open=null;MS.disc=null;MS.mode='pile';MS.lid=false;}
function closeWin(){MS.win=null;hideHi();}
function tapWin(x,y){const B=BTN();if(y>=B.y0-3&&y<=B.y1+3){if(x>=B.chi[0]&&x<=B.chi[1]){closeWin();}else if(x>=B.asc[0]&&x<=B.asc[1]&&MS.win.load>=1){closeWin();openCase();}}}
function play(on){if(on&&MS.inDisc===null)return;S.playing=on;if(on)startMusic();}
function renew(){S.life=1;prepRoom(true);S.focus=null;}
function checkPress(t){if(MS.press&&!MS.win&&t-MS.press.t>0.55&&MS.front!==null){MS.win={a:MS.front,t0:t,load:0};MS.press=null;UI.seen.press=true;}}
// ---------- sensors (gyroscope): drawer cases slide a little. Blocked inside the Claude page, works on GitHub Pages ----------
let sensorsAsked=false,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function askSensors(){if(sensorsAsked)return;sensorsAsked=true;
  const on=()=>window.addEventListener('deviceorientation',ev=>{S.tilt=clamp((ev.gamma||0)/30,-1,1);if(ev.beta!=null)orientTick(ev.beta);});
  try{if(typeof DeviceOrientationEvent!=='undefined'&&DeviceOrientationEvent.requestPermission){DeviceOrientationEvent.requestPermission().then(r=>{if(r==='granted')on();}).catch(()=>{});}else on();}catch(e){}}
// ---------- loop ----------
let last=performance.now()/1000;
function frame(){const t=performance.now()/1000,dt=Math.min(0.05,t-last);last=t;
  const before=Math.round(S.life*56),lb=S.life;S.life=Math.max(0,S.life-dt*0.0004);if(Math.round(S.life*56)!==before)prepRoom();if(lb>0&&S.life<=0)S.deadT=t;
  micTick(t,dt);if(SENS.charging)CK.spring=Math.min(1,CK.spring+dt/40);
  if(S.focus)S.focusT=Math.min(1,S.focusT+dt*3);
  if(S.camTarget!==undefined&&S.focus){S.camX+=(S.camTarget-S.camX)*Math.min(1,dt*6);}
  if(!P&&!S.focus&&S.view==='room'){S.camX+=S.vx*dt;S.vx*=Math.pow(0.04,dt);if(S.camX<0){S.camX+=(0-S.camX)*Math.min(1,dt*10);S.vx=0;}if(S.camX>RW_-W){S.camX+=(RW_-W-S.camX)*Math.min(1,dt*10);S.vx=0;}}
  if(S.view==='room'&&!S.trans&&!P&&t-(S.idle||t)>90){S.focus=null;DOOR.ang=0;DOOR.peep=false;startTrans('door');}
  CK.spring=prem('wind')?1:Math.max(0,CK.spring-dt/180);{const d=new Date(),h=d.getHours()%12+d.getMinutes()/60,key=d.toDateString()+d.getHours();if(CK.active&&CK.spring>0&&Math.abs(h-CK.alarm)<1/120&&CK.rang!==key){CK.rang=key;ringNow(t);}}
  if(S.playing&&MS.inDisc!==null){const du=MS.dust[MS.inDisc]??dustDefault();if(du>0&&Math.random()<dt*du/14*0.25){SFX.skip();buzz(12);MS.skipT=t;}PL.el+=dt;if(PL.el>=PL.len){PL.el=0;PL.track=(PL.track+1)%ALB[MS.inDisc].n;startMusic();}schedMusic();}
  const target=(!reduce&&MS.mode!=='drag'&&MS.front===null)?S.tilt*3:0;MS.slide+=(target-MS.slide)*Math.min(1,dt*4);
  checkPress(t);
  if(S.trans)renderTrans(t,BUF);else VIEWS[S.view](t,BUF);
  flareFx(BUF,t);puffFx(BUF,t);questionFx(BUF,t);glints(BUF,t);hints(BUF,t);if(backVisible())backTab(BUF);hintFx(BUF,t);try{handFx(BUF,t);}catch(e){}ripples(BUF,t);uiTick(t);try{ambTick(t);}catch(e){}
  if(S.view!=='music'||!MS.win)hideHi();
  for(let i=0,j=0;i<W*H;i++,j+=3){PX[i*4]=BUF[j];PX[i*4+1]=BUF[j+1];PX[i*4+2]=BUF[j+2];PX[i*4+3]=255;}
  ctx.putImageData(IMG,0,0);requestAnimationFrame(frame);}
// SAFE: canvas pixels hidden by the camera hole at the top (Android tells us how tall it is), UI at the top moves below it
var SAFE=0;
function fit(){const k=Math.min(innerHeight/H,innerWidth/W);cv.style.width=(W*k)+'px';cv.style.height=(H*k)+'px';
  try{if(window.AnalogAndroid){const px=AnalogAndroid.safeTop()/(window.devicePixelRatio||1),top=(innerHeight-H*k)/2;SAFE=Math.max(0,Math.ceil((px-top)/k));}}catch(e){}}
addEventListener("resize",fit);fit();setTimeout(fit,600);setTimeout(fit,2000);
prepRoom(true);prepMusic();prepSpot();requestAnimationFrame(frame);
window.__S=S;window.DOOR=DOOR;window.ritual=ritual;window.UI=UI;window.blowDust=blowDust;window.openCase=openCase;window.prepRoom=prepRoom;window.__MS=MS;window.__PL=PL;window.__PCV=PCV;
