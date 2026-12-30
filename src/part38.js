
// =====================================================================
// part 38. The dirty CD always says how to clean it, and the words feel your breath; the floppy goes into the computer
// of the room under your finger, and the line at the bottom says what you can do with it
// =====================================================================

// ---------- a dirty CD: every time, not only the first ----------
// on: you have blown on this disc; last: when; k0: how dirty it was; fly: the letters in the air
const BLW={on:false,last:-9,k0:0,k:1,at:-9,txt:'',w:[],fly:[]};
const blwOn=()=>dirtyOpen()&&MIC.st==='on'&&!MS.rub;
{const _h=hintText;hintText=function(t){const r=_h(t);if(!dirtyOpen()||MS.mode!=='open'||MS.rub||MIC.st==='ask'||(MS.errT&&t-MS.errT<4))return r;
  return MIC.st==='on'&&t-BLW.last<1.2?null:'Il CD è sporco, passaci il dito';};}
// bottom right, with an arrow towards the microphone. The words follow the dust, the letters shake as hard as you blow,
// and with the last of the dust they leave too
function blwLine(t){if(!BLW.on)return 'Soffia da qui';if(t-BLW.last>1.4)return 'Soffia ancora';return BLW.k>.6?'Continua così':BLW.k>.25?"Ancora un po'":'Quasi';}
function blwGo(t){if(SET.calm)return;const n=BLW.w.length;[...BLW.w,{ch:'',x:163,y:H-17}].forEach((l,i)=>BLW.fly.push({ch:l.ch,x:l.x,y:l.y,vx:(i-n)*9-6-Math.random()*8,vy:-80-Math.random()*70,t:t+(n-i)*.02,d:.8+Math.random()*.3}));} // they open like a fan, the arrow with them
const blwArrow=(x,y,put)=>{for(let k=0;k<8;k++){put(x+3,y+k);put(x+4,y+k);}for(let k=0;k<4;k++)for(const q of [k,k+1,6-k,7-k])put(x+q,y+5+k);};
{const _hf=hintFx;hintFx=function(out,t){_hf(out,t);const s=new RGB(W,H,out),on=blwOn(),C=[246,236,210];
  if(on){if(MIC.lv>.12){BLW.on=true;BLW.last=t;}if(t-BLW.at>.1){BLW.at=t;const d=dustCov(MS.open);BLW.k0=Math.max(BLW.k0,d);BLW.k=d/BLW.k0;}
    const txt=blwLine(t);if(txt!==BLW.txt){if(!BLW.txt)BLW.t0=t;BLW.txt=txt;}
    // blowing opens a little room between the letters, and they shake up and down: they never touch
    const a=clamp((t-BLW.t0-.5)/.5,0,1),l=T7(txt),n=[...l],m=SET.calm?0:MIC.lv*2.1,g=!SET.calm&&MIC.lv>.12?1:0,X=160-tw7(l)-g*(n.length-1),c=C.map(v=>v*(.3+.7*a));BLW.w=[];
    if(a>0){let x=X;n.forEach((ch,i)=>{const r=Math.sin(t*39+i*4.1);BLW.w.push({ch,x,y:H-16});glyphs7raw(ch,(px,py)=>s.p(px,py,c),x,H-16+Math.round(r*m-m*.5));x+=tw7raw(ch)+1+g;});
      const y=H-10+(SET.calm||MIC.lv>.12?0:Math.round((Math.sin(t*4)+1)*1.5));blwArrow(163,y-7,(px,py)=>s.p(px,py,c));}}
  else if(BLW.txt){if(BLW.on&&MS.cleanT&&t-MS.cleanT<.3)blwGo(t);BLW.txt='';BLW.on=false;BLW.k0=0;BLW.k=1;BLW.last=-9;}
  if(BLW.fly.length){BLW.fly=BLW.fly.filter(f=>t-f.t<f.d);for(const f of BLW.fly){const p=Math.max(0,t-f.t),k=1-p/f.d,X=Math.round(f.x+f.vx*p+Math.sin(p*9+f.x)*2),Y=Math.round(f.y+f.vy*p-60*p*p),put=(px,py)=>{if(bay(px,py)<k*1.6)s.p(px,py,C);};if(f.ch)glyphs7raw(f.ch,put,X,Y);else blwArrow(X,Y,put);}}};}
function tw7raw(ch){return (F7[ch]||F7['?'])[0].length;}

// ---------- the floppy lies down in front of the slot, and you push it in ----------
const FLS=new Map();
function flSpr(f,i,k){const key=(f?f.l:'')+'|'+i%6+'|'+k;let s=FLS.get(key);if(!s){if(FLS.size>24)FLS.clear();s=new RGB(Math.round(120*k)+1,Math.round(124*k)+1);drawFloppy(s,0,0,k,f,FCOL[i%6]);FLS.set(key,s);}return s;}
// yt far edge, yb near edge, wt and wb their widths, v0 how much of it is already inside. lip: the row where the case of the
// computer begins to cover it; above it is in the dark of the slot, and just below the edge of the slot throws its shadow on it
const FLSH=[.2,.34,.5,.66,.8,.92];
function flopLay(s,f,i,xc,yt,yb,wt,wb,v0,lum,lip){const S0=flSpr(f,i,wb>60?1:wb>40?.5:.3),Y=Math.round(yt),n=Math.round(yb)-Y;
  for(let y=0;y<=n;y++){const v=v0+(1-v0)*(y+.5)/(n+1),sy=Math.min(S0.h-1,Math.floor(v*S0.h)),w=Math.round(wt+(wb-wt)*v),x0=Math.round(xc-w/2),d=lip===null?9:Y+y-lip;
    for(let x=0;x<w;x++){const j=(sy*S0.w+Math.floor((x+.5)/w*S0.w))*3;if(!S0.d[j]&&!S0.d[j+1]&&!S0.d[j+2])continue;
      const k=lum*(d<0?.12:d<FLSH.length?FLSH[Math.max(0,d-(bay(x0+x,Y+y)<.4?1:0))]:1);s.p(x0+x,Y+y,[S0.d[j]*k,S0.d[j+1]*k*.94,S0.d[j+2]*k*.8]);}}
  if(n<wb*.9){const x0=Math.round(xc-wb/2),k=lip!==null&&n<4?.3:.5;s.fill(x0,Y+n+1,x0+Math.round(wb)-1,Y+n+1,FCOL[i%6].map(v=>v*k*lum));}}
// it slides under the finger, the spring resists near the end, then it clicks
const flSnap=(v,p)=>v+(1-v)*clamp(p/.12,0,1)**2,FLP={len:22,way:34};
const flSay=I=>I.st==='wait'?'Spingi il floppy nella fessura':I.st==='off'?(S.pc==='boot'?'Aspetta, si sta accendendo':'Il computer è spento, premi il tasto'):I.st==='read'?(I.f?'Il computer legge '+I.f.l:'Il computer legge il floppy'):I.st==='come'?null:TH.txt;
drawFloppyOverlay=(_d=>function(t,out){const I=FL.ins;if(!I)return _d(t,out);const s=new RGB(W,H,out),cam=Math.round(S.camX),[x0,y0,x1,y1]=PCD.slot(true),tx=(x0+x1)/2-cam,lum=isDark()?.45:.95;
  if(!I.st){I.st='come';I.v=0;I.stp=0;I.dx=FL.dx;}let p=t-I.t0,q=1,v=I.v;const to=st=>{I.st=st;I.t0=t;p=0;};
  if(I.st==='come'){q=ease(clamp(p/.6,0,1));if(p>.65)to('wait');}
  if(I.st==='wait'){const g=I.drag?clamp((I.drag.y0-I.drag.y)/FLP.way,0,1):0;I.v+=((g>.7?.7+(g-.7)*.4:g)-I.v)*(I.drag?.5:.2);v=I.v;const k=Math.floor(v*9);
    if(I.drag&&k>I.stp){buzz(4);if(AC)nz(.03,2000,1200,.04,1);}I.stp=k;if(I.kick||I.drag&&g>=.97){I.drag=null;I.kick=false;to('push');SFX.flopIn();buzz([16,30,26]);}}
  if(I.st==='push'){v=flSnap(I.v,p);if(p>.3)to(S.pc==='on'?'read':'off');}
  // the drive works only with the computer on: until then the floppy waits inside, and Back takes it out
  if(I.st==='off'){if(S.pc!=='on')return;to('read');}
  if(I.st==='read'){v=1;const k=Math.floor(p*6);if(k!==I.sk){I.sk=k;SFX.seek();}if(p>1.6&&!I.done){I.done=true;I.after();}return;}
  if(v>=1)return;
  // in flight it faces you; then it lies down with its far edge already in the mouth of the slot
  const L=(a,b)=>a+(b-a)*q,yt=L(70+FO,y0+1),yb=L(194+FO,y1+FLP.len)-v*(FLP.len-1);
  if(q>.7)for(let y=y1+3;y<=yb+3;y++)for(let x=Math.round(tx-14);x<=tx+18;x++){if(x<0||x>=W||y>=H||bay(x,y)>.75)continue;const j=(y*W+x)*3;out[j]*=.55;out[j+1]*=.55;out[j+2]*=.55;}
  flopLay(s,I.f,I.i,L(90+I.dx,tx),yt,yb,L(120,28),L(120,33),v,lum,q<1?null:y1+1);})(drawFloppyOverlay);
// the finger: anywhere on the screen, upwards
cv.addEventListener('pointerdown',e=>{const I=FL.ins;if(!I||I.st!=='wait'||S.view!=='room')return;const [x,y]=toInt(e);if(!hitBack(x,y))I.drag={y0:y,y};});
cv.addEventListener('pointermove',e=>{const I=FL.ins;if(I&&I.drag)I.drag.y=toInt(e)[1];});
// a quick push may end between two frames: it counts all the same
cv.addEventListener('pointerup',()=>{const I=FL.ins;if(I&&I.drag){if((I.drag.y0-I.drag.y)/FLP.way>=.9)I.kick=true;I.drag=null;}});
cv.addEventListener('pointercancel',()=>{if(FL.ins)FL.ins.drag=null;});
const flWait=()=>!!FL.ins&&(FL.ins.st==='wait'||FL.ins.st==='off')&&S.view==='room'&&!S.trans;
backVisible=(_b=>function(){return flWait()||_b();})(backVisible);
goBack=(_g=>function(){if(flWait()){if(FL.ins.st==='off')SFX.flopOut();FL.ins=null;S.focus=Object.assign({id:'apps'},RFOCUS.apps);S.camTarget=clamp(S.focus.x-W/2,0,RW_-W);FL.open=true;FL.dx=0;SFX.flopTick();return;}_g();})(goBack);
uiTick=(_u=>function(t){_u(t);if(FL.ins&&S.view==='door')FL.ins=null;})(uiTick);
tapRoom=(_t=>function(wx,y){if(FL.ins){if(FL.ins.st==='off'&&S.pc==='off'&&PCD.hit(wx,y,true)){SFX.click();S.pc='boot';S.pcT0=performance.now()/1000;UI.seen.power=true;SFX.boot();ritual('pc');}return;}_t(wx,y);})(tapRoom);
// while it reads, the computer says so: a small window like the others of this distance, bars for words, and the light of the button flickers
const flReads=()=>!!FL.ins&&FL.ins.st==='read';
pcScreen=(_p=>function(t,fo){if(!flReads())return _p(t,fo);const I=FL.ins,s=drawOS({popup:null,closed:PCV.closed}),k=clamp((t-I.t0)/1.45,0,1),x0=13,y0=17,x1=66,y1=47,c=FCOL[I.i%6];
  s.dim(x0+2,y0+2,x1+2,y1+2,.5);s.bevel(x0,y0,x1,y1);for(let x=x0+2;x<=x1-2;x++){const u=(x-x0)/(x1-x0);s.fill(x,y0+2,x,y0+7,PW.t1.map((v,i)=>v*(1-u)+PW.t2[i]*u));}s.fill(x0+4,y0+4,x0+16,y0+5,PW.tt);
  s.fill(x0+4,y0+11,x0+11,y0+18,c);s.fill(x0+6,y0+11,x0+9,y0+13,PW.hi);s.fill(x0+5,y0+15,x0+10,y0+18,PW.hi);s.fill(x0+15,y0+12,x0+15+Math.min(30,8+(I.f?I.f.l.length*2:10)),y0+13,PW.tx);s.fill(x0+15,y0+16,x0+31,y0+17,PW.sh);
  s.bevel(x0+4,y1-9,x1-4,y1-3,true);s.fill(x0+5,y1-8,x1-5,y1-4,PW.hi);for(let i=0;i<Math.floor(11*k);i++)s.fill(x0+6+i*4,y1-7,x0+8+i*4,y1-5,PW.t1);return s;})(pcScreen);
{const _g=handFx;handFx=function(out,t){if(FL.ins){if(!flWait()||FL.ins.drag)return;if(FL.ins.st==='off'){if(S.pc==='off')ghost(out,PCD.mid(true)[0]-3-Math.round(S.camX),PCD.mid(true)[1]+4+((t%1.4)<.4?2:0),.8);return;}const [x0,,x1,y1]=PCD.slot(true),p=(t%1.9)/1.9,q=ease(Math.min(1,p*1.3));ghost(out,(x0+x1)/2-Math.round(S.camX),y1+38-q*26,.8*(p<.85?1:.3));return;}_g(out,t);};}

// ---------- what the line at the bottom says ----------
{const _h=hintText;hintText=function(t){if(FL.ins)return flSay(FL.ins);
  if(S.view==='room'&&!S.trans&&FL.open&&!FL.ask&&!isDark()){const f=flCur(),hold=f&&FL.fmt&&t-FL.fmt.t0>.35;if(hold)return 'Continua a premere e cancelli '+f.l;
    const r=_h(t);if(f&&(!r||r==='Tieni premuto per cancellarlo'))return 'Tocca per aprire '+f.l+', tieni premuto per cancellarlo';return r;}
  return _h(t);};}
// these lines answer something you are doing: they do not wait before showing
{const _hf=hintFx;hintFx=function(out,t){if(FL.ins||(FL.open&&FL.fmt)){const x=hintText(t);if(x&&x!==TH.txt){TH.txt=x;TH.t0=t-.8;}}_hf(out,t);};}
ENRX.unshift([/^Il computer legge (?!il floppy)(.+)$/,'The computer is reading $1'],[/^Tocca per aprire (.+), tieni premuto per cancellarlo$/,'Tap to open $1, hold to erase it'],[/^Continua a premere e cancelli (.+)$/,'Keep holding and you erase $1']);
Object.assign(EN,{'Il CD è sporco, passaci il dito':'The CD is dirty, rub it with your finger','Soffia da qui':'Blow here','Continua così':'Keep going',"Ancora un po'":'A bit more','Quasi':'Almost','Soffia ancora':'Blow again','Il computer legge il floppy':'The computer is reading the floppy','Il computer è spento, premi il tasto':'The computer is off, press the button','Spingi il floppy nella fessura':'Push the floppy into the slot','Spingi su la maniglia per richiudere il cassetto':'Push the handle up to close the drawer'});T7CACHE=new Map();
