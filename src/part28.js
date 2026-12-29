
// =====================================================================
// part 28. The Discman up close: the same object as in the music view, seen from straight above,
// 1.5 times bigger, with real buttons you can hit, the display, the volume wheel on the side
// and the latch that opens the lid. Tap the Discman in the music view to get here.
// =====================================================================
var DMV={vol:clamp(+LS('vol',0.8),0,1),cx:90,cy:166,R:68,map:{}};
const DMB=()=>{const x0=DMV.cx-82,y1=DMV.cy+96;return [[x0+10,y1-21,x0+34,y1-7],[x0+40,y1-21,x0+64,y1-7],[x0+70,y1-21,x0+94,y1-7]];};
function dmvMap(open){const k=open?1:0;if(DMV.map[k])return DMV.map[k];const r=new M(W,H),{cx,cy,R}=DMV,x0=cx-82,y0=cy-81,x1=cx+82,y1=cy+96;
  // desk, as in the music view
  r.rect(0,0,W-1,H-1,8);for(let y=4;y<H;y+=6)r.orow(0,W-1,y,((y/6|0)%2)?1:-1);
  // the body, a rounded slab, and its shadow side
  r.box(x0,y0,x1,y1,43);for(const [px,py] of [[x0,y0],[x1,y0],[x0,y1],[x1,y1]])r.set(px,py,8,0);
  // volume wheel on the left side, ribbed, sticking out
  for(let y=cy+14;y<=cy+50;y++){r.set(x0-3,y,42,(y%3===0)?-2:1);r.set(x0-2,y,42,(y%3===0)?-1:0);r.set(x0-1,y,42,-1);}
  // latch on the top edge, right side: a little slider with ridges
  r.box(cx+36,y0-4,cx+58,y0+3,42);for(let x=cx+40;x<=cx+54;x+=3)r.ocol(x,y0-3,y0+2,-1);
  // lid or the open well
  if(!open){r.ell(cx-R,cy-R,cx+R,cy+R,30);r.ell(cx-R+6,cy-R+6,cx+R-6,cy+R-6,30,false);r.ell(cx-15,cy-15,cx+15,cy+15,39,false);r.ell(cx-6,cy-6,cx+6,cy+6,43,false);
    for(let a=0;a<6.28;a+=0.21){const x=Math.round(cx+Math.cos(a)*(R-14)),y=Math.round(cy+Math.sin(a)*(R-14));r.set(x,y,null,a<3.14?-1:1);}}
  else{r.ell(cx-R,y0-34,cx+R,y0-2,30);r.rect(cx-66,y0-6,cx+66,y0+2,42);r.ell(cx-R+1,cy-R+1,cx+R-1,cy+R-1,11);r.rect(cx+12,cy-4,cx+70,cy+4,30);r.orow(cx+12,cx+70,cy-4,1);r.ell(cx-8,cy-8,cx+8,cy+8,43,false);}
  // the three keys and the display, from the music view, bigger
  for(const b of DMB()){r.box(b[0],b[1],b[2],b[3],42);r.orow(b[0]+1,b[2]-1,b[1]+1,1);}
  r.box(x1-58,y1-22,x1-10,y1-5,42,true);
  // headphone cable from the top right corner, out of the frame
  r.line(x1-8,y0,x1-8,y0-10,18);r.line(x1-8,y0-10,W-1,y0-24,18);
  DMV.map[k]=r;return r;}
function renderDiscman(t,out){const open=!!MS.lid,map=dmvMap(open),lit=S.life>0?flameFlicker(t):0.25;
  litInto(map,[[176,10,1.05*lit,120],[40,330,0.35*lit,90]],S.life>0?0.12:0.04,out);const s=new RGB(W,H,out),{cx,cy}=DMV;
  // the disc, bigger, turning when it plays
  if(open||MS.inDisc!==null&&open){}
  if(MS.inDisc!==null&&open){PL.ang=(PL.ang||0)+(S.playing?0.25:0);blitDisc(out,discCached(DMV.R-5,PL.ang,ALB[MS.inDisc].col,0),cx,cy);}
  else if(MS.inDisc!==null&&!open&&S.playing){const a=t*6;for(let i=0;i<3;i++){const an=a+i*2.09,x=Math.round(cx+Math.cos(an)*9),y=Math.round(cy+Math.sin(an)*9);s.p(x,y,[230,226,214]);}}
  // key icons, pressed state
  const ic=[206,200,186],B=DMB();B.forEach((b,i)=>{const down=UI.btn&&UI.btn.i===i&&t-UI.btn.t<0.18;if(down)s.dim(b[0],b[1],b[2],b[3],0.6);const bx=(b[0]+b[2])>>1,by=((b[1]+b[3])>>1)+(down?1:0);
    if(i===0){if(S.playing){s.fill(bx-3,by-3,bx-2,by+3,ic);s.fill(bx+2,by-3,bx+3,by+3,ic);}else for(let k=0;k<7;k++)for(let j=0;j<=Math.min(k,6-k);j++)s.p(bx-2+j,by-3+k,ic);}
    if(i===1){for(let k=0;k<4;k++)for(let j=-k;j<=k;j++)s.p(bx+j,by-3+k,ic);s.fill(bx-3,by+2,bx+3,by+3,ic);}
    if(i===2){for(const o of [-5,-1])for(let k=0;k<7;k++)for(let j=0;j<=Math.min(k,6-k)/2;j++)s.p(bx+o+j,by-3+k,ic);s.fill(bx+3,by-3,bx+4,by+3,ic);}});
  // display: track and time, or NO CD, or ERR
  const lx0=cx+82-56,ly0=cy+96-20;s.fill(lx0,ly0,lx0+44,ly0+13,[24,36,26]);
  const hl=[150,255,150];if(MS.errT&&t-MS.errT<2.4){if(Math.floor(t*4)%2)s.txt7(lx0+10,ly0+3,'ERR',[255,130,90]);}
  else if(MS.inDisc===null)s.txt7(lx0+5,ly0+3,'NO CD',[90,130,90]);
  else{const sec=Math.floor(PL.el),tr=String(PL.track+1).padStart(2,'0'),txt=S.playing||Math.floor(t*2)%2?tr+' '+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'):tr;s.txt7(lx0+4,ly0+3,txt,hl);}
  // volume: a little scale on the body next to the wheel
  const vx=cx-82+4;for(let i=0;i<8;i++){const y=cy+50-i*5,on=i<Math.round(DMV.vol*8);s.fill(vx,y,vx+1+Math.floor(i/2),y+2,on?[150,255,150]:[70,80,70]);}}
VIEWS.discman=(t,o)=>renderDiscman(t,o);
// in: tap the Discman in the music view (not while dragging a CD); out: Back
{const _tm=tapMusic;tapMusic=function(x,y,t){if(MS.mode!=='drag'&&!MS.win&&y<EDGE&&y>12&&x>DM.cx-58&&x<DM.cx+58&&!(y>=120&&y<=152&&x>=34&&x<=98)){UI.seen.dm=true;startTrans('discman');return;}_tm(x,y,t);};}
{const _gb=goBack;goBack=function(){if(S.view==='discman'&&!S.trans){UI.seen.back=true;startTrans('music');return;}_gb();};}
{const _bv=backVisible;backVisible=function(){if(S.view==='discman')return !S.trans;return _bv();};}
function dmTap(x,y,t){const B=DMB();
  for(let i=0;i<3;i++){const b=B[i];if(x>=b[0]-4&&x<=b[2]+4&&y>=b[1]-8&&y<=b[3]+8){UI.btn={i,t};SFX.click();buzz(10);UI.seen.btn=true;
    if(i===0&&MS.inDisc!==null)play(!S.playing);
    if(i===1&&MS.inDisc!==null){play(false);SFX.snap();MS.ejectT=t+0.7;MS.inDisc=null;PL.el=0;PL.track=0;MS.lid=true;}
    if(i===2&&MS.inDisc!==null){PL.track=(PL.track+1)%ALB[MS.inDisc].n;PL.el=0;if(S.playing)startMusic();}return;}}
  const y0=DMV.cy-81;if(x>=DMV.cx+30&&x<=DMV.cx+64&&y>=y0-12&&y<=y0+10){MS.lid=!MS.lid;if(MS.lid&&S.playing)play(false);SFX.lid?SFX.lid():SFX.click();UI.seen.latch=true;return;}}
// the volume wheel: drag up and down along the left side
cv.addEventListener('pointerdown',e=>{if(S.view!=='discman'||S.trans)return;const [x,y]=toInt(e);if(x<DMV.cx-82+16&&y>DMV.cy+4&&y<DMV.cy+60)DMV.drag={y0:y,v0:DMV.vol};},true);
cv.addEventListener('pointermove',e=>{if(!DMV.drag)return;const [,y]=toInt(e);const v=clamp(DMV.drag.v0+(DMV.drag.y0-y)/50,0,1);if(Math.round(v*8)!==Math.round(DMV.vol*8)){SFX.tick();buzz(4);}DMV.vol=v;try{if(ANDROID)AnalogAndroid.mVolume(v);}catch(e){}},true);
cv.addEventListener('pointerup',e=>{if(S.view!=='discman')return;const [x,y]=toInt(e),t=performance.now()/1000;if(DMV.drag){const moved=Math.abs(DMV.drag.y0-y)>3;DMV.drag=null;setLS('vol',DMV.vol.toFixed(2));if(moved)return;}
  if(P&&!P.moved&&t-P.t0<0.5&&!hitBack(x,y))dmTap(x,y,t);},true);
{const _ht=hintText;hintText=function(t){if(S.view==='discman'&&!S.trans){if(!UI.seen.btn)return 'Play, espelli e avanti, qui sotto';if(!UI.seen.latch)return 'Il gancio in alto apre lo sportello';return null;}
  if(S.view==='music'&&!S.trans&&drawerOpen()&&!UI.seen.dm&&MS.inDisc!==null)return 'Tocca il Discman per vederlo da vicino';return _ht(t);};}
EN['Play, espelli e avanti, qui sotto']='Play, eject and next, below';EN['Il gancio in alto apre lo sportello']='The latch on top opens the lid';EN['Tocca il Discman per vederlo da vicino']='Tap the Discman to see it up close';
