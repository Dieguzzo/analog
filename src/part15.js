
// =====================================================================
// part 15. The floppy box: one floppy, one app. Burn the app you choose, it takes time and wax,
// and to change it you have to format one. Plus softer plastic sounds for the CD cases.
// =====================================================================

// ---------- sounds: plastic that is satisfying, not aggressive ----------
// a jewel case sliding off the pile (a soft hiss of plastic on plastic), then landing: two muted clacks and a small hollow knock
SFX.caseFlip=function(dur){if(!AC)return;const w=AC.currentTime,r=()=>0.9+Math.random()*0.2,land=w+dur*0.6;
  nz(dur*0.28,2400*r(),1600,0.025,1.4,w+dur*0.28);
  nz(0.012,3600*r(),2800,0.06,7,land);nz(0.01,3000*r(),2400,0.035,7,land+0.028);tone(330*r(),230,0.035,0.035,'triangle',land);buzz(8);};
SFX.flopTick=function(){if(!AC)return;const w=AC.currentTime;nz(0.008,5200,4200,0.05,8,w);nz(0.03,1800,1200,0.015,1.2,w+0.01);buzz(5);};
SFX.flopIn=function(){if(!AC)return;const w=AC.currentTime;nz(0.06,900,500,0.08,1.5,w);tone(140,90,0.06,0.08,'triangle',w+0.05);nz(0.015,3500,2600,0.07,6,w+0.12);buzz(25);};
SFX.flopOut=function(){if(!AC)return;const w=AC.currentTime;nz(0.015,3200,2400,0.07,6,w);nz(0.08,700,1300,0.05,1.2,w+0.02);buzz(15);};
SFX.seek=function(){if(!AC)return;const w=AC.currentTime;for(let i=0;i<5;i++){tone(95+(i%2)*20,90,0.018,0.05,'square',w+i*0.035);}};
SFX.pen=function(){nz(0.05,4200+Math.random()*800,3000,0.02,2);};
{const _d=SFX.drawer;SFX.drawer=function(){if(S.view==='music'){SFX.caseFlip(0.95/habit('flip'));return;}_d();};}

// ---------- the floppies ----------
const FCOL=[[196,74,58],[62,104,168],[226,186,64],[86,146,92],[132,88,160],[222,220,208]];
const FL={list:null,i:0,dx:0,drag:false,burn:null,fmt:null,pick:null,scroll:0};
function flSlots(){return 3+(prem('apps')?3:0);}
function flLoad(){if(FL.list)return;let L=null;try{L=JSON.parse(LS('floppies','null'));}catch(e){}
  if(!Array.isArray(L))L=[{l:'Messaggi',role:'MESSAGGI'},{l:'Foto',role:'FOTO'},{l:'Mappe',role:'MAPPE'}];
  while(L.length<flSlots())L.push(null);FL.list=L.slice(0,Math.max(flSlots(),L.filter(Boolean).length));}
function flSave(){setLS('floppies',JSON.stringify(FL.list));}
function flCur(){flLoad();const n=FL.list.length;return FL.list[((FL.i%n)+n)%n];}

function drawFloppy(s,x0,y0,k,f,col,labelReveal){ // a 3.5" floppy, k = scale (1 = 120 px wide)
  const W1=Math.round(120*k),H1=Math.round(124*k),x1=x0+W1,y1=y0+H1,c=col,d=c.map(v=>v*0.7),hi=c.map(v=>Math.min(255,v*1.18));
  s.fill(x0+2,y0,x1,y1,c);s.fill(x0,y0+2,x0+1,y1,c);s.p(x0+1,y0+1,c);for(let x=x0+2;x<=x1;x++)s.p(x,y0,hi);for(let y=y0+2;y<=y1;y++)s.p(x0,y,hi);
  for(let x=x0;x<=x1;x++)s.p(x,y1,d);for(let y=y0;y<=y1;y++)s.p(x1,y,d);
  // metal shutter with its window
  const sx0=x0+Math.round(30*k),sx1=x0+Math.round(92*k),sy1=y0+Math.round(42*k);s.fill(sx0,y0,sx1,sy1,[176,180,186]);for(let x=sx0;x<=sx1;x++)s.p(x,sy1,[120,124,130]);for(let y=y0;y<=sy1;y++)s.p(sx0,y,[214,218,222]);
  s.fill(x0+Math.round(70*k),y0+Math.round(6*k),x0+Math.round(82*k),y0+Math.round(34*k),[40,38,44]);
  s.fill(x0+Math.round(8*k),y1-Math.round(10*k),x0+Math.round(14*k),y1-Math.round(4*k),d);
  // label
  const lx0=x0+Math.round(12*k),lx1=x1-Math.round(12*k),ly0=y0+Math.round(52*k),ly1=y1-Math.round(2*k);s.fill(lx0,ly0,lx1,ly1,[244,240,226]);s.fill(lx0,ly0,lx1,ly0+Math.round(5*k),c.map(v=>v*0.9));
  if(k>=0.8){for(let y=ly0+Math.round(20*k);y<ly1-3;y+=Math.round(12*k))for(let x=lx0+4;x<lx1-4;x+=2)s.p(x,y,[200,194,180]);}
  if(f&&k>=0.8){const str=labelReveal===undefined?f.l:f.l.slice(0,Math.floor(f.l.length*labelReveal)),sc=tw7(f.l)*2>lx1-lx0-12?1:2;txt7big(s,lx0+6,ly0+Math.round(12*k),str.length>18?str.slice(0,17)+'…':str,[40,52,120],sc);}
  if(!f&&k>=0.8)s.txt7(lx0+6,ly0+Math.round(14*k),'vuoto',[150,140,124]);
  if(k>=0.8)s.txt7(x1-Math.round(18*k),y0+Math.round(46*k),'HD',[250,250,250]);}

function renderFloppy(t,out){flLoad();const s=new RGB(W,H,out),n=FL.list.length;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const j=(y*W+x)*3,v=bay(x,y)*5,k=y/H;out[j]=30+24*k+v;out[j+1]=24+18*k+v;out[j+2]=22+12*k+v;}
  for(let y=300;y<H;y++)for(let x=0;x<W;x++){const j=(y*W+x)*3,g=((x*7+(y>>1)*13)%23)<2?-8:0;out[j]=86+g+bay(x,y)*8;out[j+1]=58+g;out[j+2]=40+g;}
  // the box: smoked plastic, the floppies standing inside show their tops
  s.fill(22,224,158,300,[52,50,58]);s.fill(24,226,156,298,[70,68,78]);
  for(let i=0;i<n;i++){const k=((i-FL.i)%n+n)%n;if(k===0)continue;const x=30+(k-1)*Math.floor(124/Math.max(1,n-1)),f=FL.list[i];s.fill(x,232,x+18,262,FCOL[i%6]);s.fill(x+2,236,x+16,250,f?[244,240,226]:[200,196,186]);}
  for(let y=258;y<=298;y++)for(let x=24;x<=156;x++)if(bay(x,y)<0.55){const j=(y*W+x)*3;out[j]=out[j]*0.6+40;out[j+1]=out[j+1]*0.6+38;out[j+2]=out[j+2]*0.6+46;}
  s.fill(22,256,158,258,[110,108,120]);
  // the floppy drive (unità A:), for burning
  s.fill(30,318,150,346,[214,206,186]);s.fill(32,320,148,344,[226,218,198]);s.fill(48,330,132,334,[40,38,44]);s.txt7(34,322,'A:',[110,100,86]);
  const led=FL.burn&&FL.burn.phase==='write'&&Math.floor(t*10)%2;s.fill(138,322,142,325,led?[255,90,60]:[110,60,50]);
  // the floppy in your hand
  let fx=30+Math.round(FL.dx),fy=52,f=flCur(),rev;
  if(FL.burn){const b=FL.burn,p=t-b.t0;
    if(b.phase==='in'){const q=ease(clamp(p/0.7,0,1));fy=52+q*240;if(p>=0.7){b.phase='write';b.t0=t;SFX.flopIn();}}
    else if(b.phase==='write'){fy=292;if(Math.floor(p*5)!==b.lastSeek){b.lastSeek=Math.floor(p*5);SFX.seek();}if(p>=b.dur){b.phase='out';b.t0=t;SFX.flopOut();FL.list[b.i]={l:b.app.l,p:b.app.p,c:b.app.c,role:b.app.role};flSave();ritual('burn');}}
    else if(b.phase==='out'){const q=ease(clamp(p/0.7,0,1));fy=292-q*240;if(p>=0.7){b.phase='label';b.t0=t;}}
    else if(b.phase==='label'){rev=clamp(p/1.2,0,1);if(Math.floor(p*12)!==b.lastPen){b.lastPen=Math.floor(p*12);SFX.pen();}if(p>=1.4){FL.burn=null;UI.seen.burned=true;}}
    f=FL.burn?FL.list[FL.burn.i]||{l:FL.burn.app.l}:f;}
  if(!(FL.burn&&FL.burn.phase==='write'))drawFloppy(s,fx,fy,1,f,FCOL[((FL.i%n)+n)%n%6],rev);
  if(FL.burn&&FL.burn.phase==='write'){const p=clamp((t-FL.burn.t0)/FL.burn.dur,0,1);win(s,14,120,166,196,'Masterizzo');s.fill(17,134,163,193,PW.face);s.txt7(22,142,FL.burn.app.l.slice(0,22),PW.tx);
    s.bevel(22,158,158,172,true);s.fill(24,160,24+Math.floor(132*p),170,[44,44,96]);s.txt7(22,178,Math.round(p*100)+'%  non toglierlo',[110,100,86]);}
  // formatting: hold, a ring fills up
  if(FL.fmt){const p=clamp((t-FL.fmt.t0)/1.4,0,1);for(let a=0;a<p*360;a+=4){const r=a*Math.PI/180;s.fill(Math.round(90+Math.sin(r)*20),Math.round(114-Math.cos(r)*20),Math.round(91+Math.sin(r)*20),Math.round(115-Math.cos(r)*20),[255,120,90]);}
    if(p>=1){const i=((FL.i%n)+n)%n;FL.list[i]=null;flSave();FL.fmt=null;SFX.snap();buzz([60,40,60]);UI.seen.formatted=true;}}
  // counter: how many apps you can keep
  const used=FL.list.filter(Boolean).length,cnt=used+' su '+n+' floppy';s.txt7(90-tw7(cnt)/2,30,cnt,[200,190,170]);
  for(let i=0;i<n;i++)s.fill(90-n*5+i*10,42,95-n*5+i*10,45,i===((FL.i%n)+n)%n?[240,230,206]:[110,100,86]);
  if(FL.pick)drawPick(s,t);}

// choosing what to burn: a list of your apps (on the computer in the browser, the six programs)
function pickList(){return startApps();}
function drawPick(s,t){const x0=8,y0=40,x1=172,y1=360;win(s,x0,y0,x1,y1,'Scegli un\'app');s.fill(x0+3,y0+16,x1-3,y1-3,PW.hi);
  s.txt7(x0+8,y0+20,'Un floppy tiene una sola app',[110,100,86]);
  const L=pickList(),rh=18,top=y0+36,rows=Math.floor((y1-top-6)/rh),start=clamp(Math.floor(FL.scroll/rh),0,Math.max(0,L.length-rows));
  for(let i=0;i<rows&&start+i<L.length;i++){const y=top+i*rh,o=L[start+i];s.fill(x0+10,y+2,x0+16,y+8,[PW.ic1,PW.ic2,PW.ic3,PW.ic4][(o.l.charCodeAt(0)||0)%4]);s.txt7(x0+22,y+2,o.l.length>25?o.l.slice(0,24)+'…':o.l,PW.tx);for(let x=x0+8;x<x1-8;x+=2)s.p(x,y+rh-3,PW.face);}
  if(L.length>rows){const h=Math.max(16,(y1-top)*rows/L.length),yy=top+(y1-top-h)*(start/Math.max(1,L.length-rows));s.fill(x1-6,yy,x1-4,yy+h,PW.sh);}}
function tapPick(x,y,t){const x0=8,y0=40,x1=172,y1=360;if(hitClose(x,y,x1-2,y0+2)||y<y0||y>y1){FL.pick=null;SFX.click();return;}
  const L=pickList(),rh=18,top=y0+36,rows=Math.floor((y1-top-6)/rh),start=clamp(Math.floor(FL.scroll/rh),0,Math.max(0,L.length-rows)),i=Math.floor((y-top)/rh);
  if(y<top||i>=rows)return;const o=L[start+i];if(!o)return;SFX.click();
  const app=o.fake?{l:o.l,role:o.fake}:{l:o.l,p:o.p,c:o.c};FL.pick=null;FL.burn={phase:'in',t0:t,i:((FL.i%FL.list.length)+FL.list.length)%FL.list.length,app,dur:6/habit('burn')};}

// input in the floppy view
function flDown(x,y,t){if(FL.pick||FL.burn)return;if(y>=52&&y<=180&&flCur())FL.fmt={t0:t};FL.drag=true;}
function flMove(x,y){if(!P)return;if(FL.pick){FL.scroll=Math.max(0,(FL.scroll0||0)-(y-P.y0));return;}if(FL.burn)return;const dx=x-P.x0;if(Math.abs(dx)>6)FL.fmt=null;FL.dx=dx;}
function flUp(x,y,t,tap){FL.drag=false;const n=FL.list.length;
  if(FL.pick){if(tap)tapPick(x,y,t);FL.scroll0=FL.scroll;return;}
  if(FL.burn){FL.dx=0;return;}
  const held=FL.fmt&&t-FL.fmt.t0>0.35;FL.fmt=null;
  const dx=P?x-P.x0:0;if(Math.abs(dx)>28){FL.i=((FL.i+(dx<0?1:-1))%n+n)%n;FL.dx=dx<0?150:-150;SFX.flopTick();UI.seen.flswipe=true;return;}
  FL.dx=0;if(!tap||held)return;
  if(y>=40&&y<=48){const i=Math.round((x-(90-n*5)-2)/10);if(i>=0&&i<n){FL.i=i;SFX.flopTick();}return;}
  if(y>=52&&y<=180&&x>=24&&x<=156){const f=flCur();
    if(!f){FL.pick={};FL.scroll=0;FL.scroll0=0;SFX.click();UI.seen.flblank=true;return;}
    // insert: the floppy goes into the computer, which opens the app after its wait
    SFX.flopIn();UI.seen.flopen=true;S.pc='on';PCV.popup=false;PCV.app={n:(f.role||f.l.toUpperCase()),label:f.l,pkg:f.p,cls:f.c,t0:performance.now()/1000};S.focus=null;startTrans('pc');}}
// FL.dx springs back
{const _r=renderFloppy;renderFloppy=function(t,o){if(!FL.drag)FL.dx*=0.72;_r(t,o);};}
VIEWS.floppy=(t,o)=>renderFloppy(t,o);
cv.addEventListener('pointerdown',e=>{if(S.view==='floppy'&&!S.trans){const [x,y]=toInt(e);flDown(x,y,performance.now()/1000);}});
cv.addEventListener('pointermove',e=>{if(S.view==='floppy'&&!S.trans){const [x,y]=toInt(e);flMove(x,y);}});
cv.addEventListener('pointerup',e=>{if(S.view==='floppy'&&!S.trans&&P){const [x,y]=toInt(e);const t=performance.now()/1000;if(hitBack(x,y)&&!FL.pick&&!FL.burn)return;flUp(x,y,t,!P.moved&&t-P.t0<0.5);}},true);
// the shelf: the first tap comes closer, the second opens the box
{const _tr=tapRoom;tapRoom=function(wx,y){if(S.focus&&S.focus.id==='apps'&&hitRoom(wx,y)==='apps'&&S.life>0){UI.seen.in_apps=true;flLoad();goView('floppy');return;}_tr(wx,y);};}
{const _gb=goBack;goBack=function(){if(S.view==='floppy'&&!S.trans){if(FL.pick){FL.pick=null;return;}if(FL.burn)return;UI.seen.back=true;goRoom(false);return;}_gb();};}
{const _ht=hintText;hintText=function(t){if(S.view!=='floppy'||S.trans)return _ht(t);const idle=idleFor(t)>12;
  if(FL.pick)return 'Scegli bene, poi per cambiarla dovrai formattarlo';if(FL.burn)return FL.burn.phase==='write'?'Aspetta, non toglierlo':null;
  if(!flCur())return 'Floppy vuoto, toccalo per masterizzare un\'app';
  if(!UI.seen.flswipe||idle&&!UI.seen.flopen)return 'Scorri per sfogliarli, tocca per usarlo';
  if(!UI.seen.formatted&&(UI.seen.flopen||idle))return 'Tieni premuto per formattarlo';return null;};}
{const _d=describe;describe=function(id){if(id==='apps'){flLoad();const u=FL.list.filter(Boolean).map(f=>f.l);return u.length?'Nei floppy ci sono '+u.join(', '):'I floppy sono tutti vuoti';}return _d(id);};}
// ---------- phones with other proportions: the room stays whole, and the bands around it take the colour of its edges ----------
setInterval(()=>{try{const L=ctx.getImageData(0,0,1,H).data,R=ctx.getImageData(W-1,0,1,H).data;let r=0,g=0,b=0,n=0;for(const d of [L,R])for(let i=0;i<d.length;i+=4){r+=d[i];g+=d[i+1];b+=d[i+2];n++;}
  const c='rgb('+Math.round(r/n*0.8)+','+Math.round(g/n*0.8)+','+Math.round(b/n*0.8)+')';if(document.body.style.background!==c)document.body.style.background=c;}catch(e){}},400);
