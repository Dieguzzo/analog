
// =====================================================================
// part 25. The CD drawer seen from straight above, like the rest of the music view:
// shut, only the top edge of its front and the handle stick out from under the desk;
// pulled, the box slides towards you and you see the tops of its four walls, never their faces.
// =====================================================================
DRW.front=10;
const WOODR=RW[3],WOODD=RW[19];
// the floor far below the desk, seen from above: dark boards, a little candle light from the upper right
function floorPx(out,x,y,t){const lit=S.life>0?flameFlicker(t):0.3,j=(y*W+x)*3,seam=((x+((y>>5)&1)*9)%22)===0,end=false;
  const L=0.55+0.25*lit*clamp(1-Math.hypot(x-160,y-EDGE)/300,0,1)+(bay(x,y)-0.5)*0.12,c=seam||end?[20,14,11]:[42,30,22];out[j]=c[0]*L;out[j+1]=c[1]*L;out[j+2]=c[2]*L;}
// front of the drawer from above: the top of the front board, the brass handle standing out of it
function drawerFront(s,y0,t){
  for(let y=y0;y<y0+5;y++)for(let x=DX0-6;x<=DX1+6;x++){const c=y===y0?WOODR[4]:y===y0+4?WOODR[1]:WOODR[3];s.p(x,y,c);}
  for(let x=DX0-6;x<=DX1+6;x+=7)s.p(x,y0+2,WOODR[2]);
  // handle seen from above: two little posts and the bar, with its shadow on the floor
  const hy=y0+5,brass=RW[15];for(const px of [72,73,106,107])for(let y=hy;y<hy+3;y++)s.p(px,y,brass[2]);
  s.fill(70,hy+3,109,hy+4,brass[4]);s.fill(70,hy+3,109,hy+3,brass[5]);s.fill(70,hy+5,109,hy+5,brass[1]);
  for(let x=72;x<=111;x++)if(bay(x,hy+6)<0.5)s.dim(x,hy+6,x,hy+6,0.5);}
// the box: tops of the side walls along the sides, the back wall hidden under the desk edge (its shadow), floor outside
function drawerBox(out,s,fy){const t=performance.now()/1000;
  for(let y=EDGE;y<fy;y++)for(let x=0;x<W;x++){
    if(x<DX0-6||x>DX1+6){floorPx(out,x,y,t);continue;}
    if(x<=DX0-3||x>=DX1+3){const edge=x===DX0-6||x===DX1+3,c=edge?WOODR[4]:(x===DX0-3||x===DX1+6)?WOODR[1]:WOODR[3],j=(y*W+x)*3;out[j]=c[0];out[j+1]=c[1];out[j+2]=c[2];}}
  for(let x=DX0-5;x<=DX1+5;x++)for(let y=EDGE;y<EDGE+4;y++){const j=(y*W+x)*3,k=0.35+0.15*(y-EDGE);out[j]*=k;out[j+1]*=k;out[j+2]*=k;}}
function underDesk(out,s,t){for(let y=EDGE+DRW.front+1;y<H;y++)for(let x=0;x<W;x++)floorPx(out,x,y,t);
  for(let x=0;x<W;x++)for(let y=EDGE+DRW.front+1;y<EDGE+DRW.front+5;y++){const j=(y*W+x)*3;out[j]*=0.6;out[j+1]*=0.6;out[j+2]*=0.6;}}
// below the open drawer: the same floor
{const _rm=renderMusic;renderMusic=function(t,out){_rm(t,out);const fy=EDGE+Math.round(MS.drawer*DRW.span)+DRW.front+1;if(MS.drawer>0.02)for(let y=fy;y<H;y++)for(let x=0;x<W;x++)floorPx(out,x,y,t);
  // redraw the front on top (the floor pass above must not cover its shadow)
  if(MS.drawer>0.02)drawerFront(new RGB(W,H,out),EDGE+Math.round(MS.drawer*DRW.span),t);};}
