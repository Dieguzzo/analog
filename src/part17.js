
// =====================================================================
// part 17. The CD drawer is a real drawer: you pull it open, it has a wooden bottom and a front,
// it holds more CDs; the Discman lid opens with a tap
// =====================================================================
// four more invented albums, so the drawer is not half empty (real albums replace them on Android)
if(ALB.length<10){ALB.push(
 {t:'CAMPI LUNGHI',t7:'Campi lunghi',a7:'Nora Sale',a:'NORA SALE',y:1997,n:10,min:40,col:7,f:(u,v)=>v>.62?[70,120,60]:(v>.58?[230,200,110]:[150+60*v,190+40*v,210])},
 {t:'TRAM 14',t7:'Tram 14',a7:'I Fili',a:'I FILI',y:1995,n:12,min:47,col:38,f:(u,v)=>{let c=[236,226,200];if(v>.3&&v<.6&&u>.15&&u<.85)c=[210,170,60];if(v>.62&&v<.66)c=[40,36,40];return c;}},
 {t:'STANZA 9',t7:'Stanza 9',a7:'Mira Vetro',a:'MIRA VETRO',y:2002,n:9,min:36,col:4,f:(u,v)=>{const d=Math.hypot(u-.5,v-.5);return d<.3?[180+70*(.3-d)*3,60,50]:[30,24,30];}},
 {t:'ALTA MAREA',t7:'Alta marea',a7:'Porto Vecchio',a:'PORTO VECCHIO',y:1993,n:11,min:44,col:5,f:(u,v)=>((v*10+Math.sin(u*12)*0.6)|0)%2?[50,90,150]:[200,220,230]});
 MB.spr=ALB.map((_,i)=>caseSprite(i));MS.order=ALB.map((_,i)=>i);}

// ---------- the drawer ----------
MS.drawer=0;MS.drawerTarget=0;
const DRW={span:150,front:26};
// a wooden bottom where nothing lies on it, warm and grainy, darker under the edge of the desk
function drawerFloor(out,base){for(let y=EDGE+3;y<H;y++)for(let x=DX0+2;x<=DX1-2;x++){const j=(y*W+x)*3;if(out[j]!==base[j]||out[j+1]!==base[j+1]||out[j+2]!==base[j+2])continue;
  const g=((x*5+((y*0.35)|0)*17)%29)<3?-10:0,sh=clamp((y-EDGE)/40,0.35,1)*(0.85+0.15*Math.sin(x*0.3+y*0.02)),b=(bay(x,y)-0.5)*6;out[j]=(74+g+b)*sh;out[j+1]=(48+g*0.8+b)*sh;out[j+2]=(32+g*0.6+b)*sh;}}
function drawerFront(s,y0,t){const y1=Math.min(H-1,y0+DRW.front);s.fill(DX0-6,y0,DX1+6,y1,[104,68,42]);s.fill(DX0-6,y0,DX1+6,y0+1,[150,104,66]);s.fill(DX0-6,y1-1,DX1+6,y1,[60,38,24]);
  for(const yy of [y0+7,y0+14,y0+20])for(let x=DX0;x<DX1;x+=2)if(yy<y1)s.p(x+(yy%3),yy,[92,58,36]);
  const hy=y0+9;s.fill(70,hy,110,hy+5,[196,160,90]);s.fill(70,hy,110,hy,[236,206,140]);s.fill(70,hy+5,110,hy+5,[120,90,50]);s.fill(66,hy+1,69,hy+4,[150,118,64]);s.fill(111,hy+1,114,hy+4,[150,118,64]);
  if(y1-y0>16)s.fill(84,y0+18,96,y0+22,[236,228,206]);}
{const _rm=renderMusic;renderMusic=function(t,out){_rm(t,out);const base=MS.mode==='drag'||MS.lid||(MS.ejectT&&t<MS.ejectT)?MB.open:MB.closed;drawerFloor(out,base);
  MS.drawer+=(MS.drawerTarget-MS.drawer)*0.16;if(Math.abs(MS.drawerTarget-MS.drawer)<0.003)MS.drawer=MS.drawerTarget;
  const o=MS.drawer,shift=Math.round((1-o)*DRW.span),s=new RGB(W,H,out);
  if(shift>0){for(let y=EDGE;y<H;y++){const sy=y+shift;for(let x=0;x<W;x++){const j=(y*W+x)*3;if(sy<H){const k=(sy*W+x)*3;out[j]=out[k];out[j+1]=out[k+1];out[j+2]=out[k+2];}else{out[j]=24;out[j+1]=18;out[j+2]=16;}}}}
  // the front of the drawer: under the desk edge when closed, at the bottom when open
  drawerFront(s,EDGE+Math.round(o*DRW.span),t);
  {for(let y=EDGE+Math.round(o*DRW.span)+DRW.front+1;y<H;y++)for(let x=0;x<W;x++){const j=(y*W+x)*3,v=bay(x,y)*5;out[j]=34+v;out[j+1]=24+v;out[j+2]=20+v;}}};}
{const _gv=goView;goView=function(v){if(v==='music'){MS.drawer=0;MS.drawerTarget=0;}_gv(v);};}
// pull the handle (drag down) or tap the front: the drawer slides out with the old wooden sound
const drawerOpen=()=>MS.drawer>0.95;
function drawerHit(y){const fy=EDGE+Math.round(MS.drawer*DRW.span);return y>=fy-6&&y<=fy+DRW.front+8;}
// open, you push it back by its handle, everywhere else you still browse: only when nothing is out of it
const drawerFree=()=>MS.mode==='pile'&&MS.front===null&&MS.open===null&&!MS.win&&!MS.hand&&!MS.fly.length;
cv.addEventListener('pointerdown',e=>{if(S.view!=='music'||S.trans||MS.win)return;const [x,y]=toInt(e);if(drawerOpen()&&(!drawerFree()||x<56||x>124||y<EDGE+DRW.span-4||y>EDGE+DRW.span+20))return;if(drawerHit(y)){MS.dragDrawer={y0:y,o0:MS.drawer};}},true);
cv.addEventListener('pointermove',e=>{if(!MS.dragDrawer||!P)return;const [,y]=toInt(e);MS.drawerTarget=clamp(MS.dragDrawer.o0+(y-MS.dragDrawer.y0)/DRW.span,0,1);MS.drawer=MS.drawerTarget;});
cv.addEventListener('pointerup',e=>{if(S.view!=='music')return;if(MS.dragDrawer){const was=MS.dragDrawer;MS.dragDrawer=null;const moved=P&&P.moved;
    const to=was.o0>0.95?(!moved||MS.drawer<0.75?0:1):(!moved||MS.drawer>0.25?1:0);
    MS.drawerTarget=to;if(to||was.o0>0.95)SFX.drawerWood(!to);if(to)UI.seen.drawer=true;else if(was.o0>0.95)UI.seen.shut=true;if(P)P.moved=true;}},true);
cv.addEventListener('pointercancel',()=>{if(MS.dragDrawer){MS.dragDrawer=null;MS.drawerTarget=MS.drawer>0.5?1:0;}});
SFX.drawerWood=function(shut){buzz(shut?[10,220,30]:18);if(!AC)return;if(shut){nz(0.3,700,240,0.08,0.8);nz(0.07,150,80,0.2,1,AC.currentTime+0.27);return;}nz(0.45,260,700,0.08,0.8);nz(0.05,180,110,0.12,1,AC.currentTime+0.42);};
// while the drawer is closed nothing in it can be touched
{const _tm=tapMusic;tapMusic=function(x,y,t){if(!drawerOpen()&&y>EDGE)return;
  // the Discman lid opens and closes with a tap, like the real one; opening it stops the music
  if(MS.mode==='pile'&&MS.front===null&&y<EDGE&&Math.hypot(x-DM.cx,y-DM.cy)<50){MS.lid=!MS.lid;if(MS.lid&&S.playing)play(false);UI.seen.lid=true;return;}
  _tm(x,y,t);};}
{const _ht=hintText;hintText=function(t){if(S.view==='music'&&!S.trans&&!MS.win&&!drawerOpen())return MS.dragDrawer?null:'Tira la maniglia per aprire il cassetto';const r=_ht(t);
  return !r&&S.view==='music'&&!S.trans&&drawerOpen()&&drawerFree()&&UI.seen.pile&&!UI.seen.shut?'Spingi su la maniglia per richiudere il cassetto':r;};}
{const _hf=handFx;handFx=function(out,t){if(S.view==='music'&&!drawerOpen()&&TH.txt&&TH.txt.indexOf('maniglia')>=0){const p=(t%1.8)/1.8,q=ease(Math.min(1,p*1.3));ghost(out,88,EDGE+10+q*60,0.75*(p<0.85?1:0.3));return;}_hf(out,t);};}
