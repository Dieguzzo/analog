
// =====================================================================
// part 29. Small repairs for the video: the disc stays in the well while the lid closes, a case taken
// out of the drawer lies in front of it, the hourglass stands straight again after its turn, and the
// paper tag of the alarm is real paper, whole, lit by the candle.
// =====================================================================

// ---------- the disc in the Discman ----------
const SEAT={was:null,t:-9,x:0,y:0};
cv.addEventListener('pointerup',()=>{SEAT.was=S.view==='music'&&MS.mode==='drag'&&MS.disc?{a:MS.disc.a,x:MS.disc.x,y:MS.disc.y}:null;},true);
cv.addEventListener('pointerup',()=>{const w=SEAT.was;SEAT.was=null;if(!w||MS.disc||MS.inDisc!==w.a)return;const t=performance.now()/1000;SEAT.t=t;SEAT.x=w.x;SEAT.y=w.y;MS.ejectT=t+0.45;});
// whenever the lid is open (or on its way) the disc is seen in the well, under the keys
{const _du=discmanUI;discmanUI=function(out,t,lidOpen){const p=(t-(MS.lidT||-9))/0.22;
  if(MS.inDisc!==null&&(lidOpen||p<1)){const d=t-SEAT.t,q=ease(clamp(d/0.14,0,1)),x=SEAT.x+(DM.cx-SEAT.x)*q,y=SEAT.y+(DM.cy-SEAT.y)*q,spin=S.playing&&!SET.calm&&d<1.5?Math.max(0,d-0.14)**2*9:0;
    const keep=out.slice(0,EDGE*W*3);blitDisc(out,discCached(51,spin%(2*Math.PI),ALB[MS.inDisc].col,0),d<0.14?x:DM.cx,d<0.14?y:DM.cy);
    if(p<1)for(let yy=0;yy<EDGE;yy++)for(let xx=0;xx<W;xx++)if((bay(xx,yy)>=p)===lidOpen){const j=(yy*W+xx)*3;out[j]=keep[j];out[j+1]=keep[j+1];out[j+2]=keep[j+2];}}
  _du(out,t,lidOpen);};}

// ---------- a case taken out of the drawer lies in front of its walls ----------
// one case above the drawer, lit by the candle where it is; it comes out from under the edge of the desk, never through it
let CLB=null;
function caseOver(out,a,cx,cy,sc,tilt,sh){if(!CLB)CLB=new Float32Array(W*H*3);CLB.set(out);blit(out,MB.spr[a],cx,cy,sc,tilt,sh,true);
  for(let y=EDGE;y<H;y++)for(let x=0;x<W;x++){const j=(y*W+x)*3;if(out[j]!==CLB[j]||out[j+1]!==CLB[j+1]||out[j+2]!==CLB[j+2])mltPx(out,x,y);}}
{const _rm=renderMusic;renderMusic=function(t,out){_rm(t,out);if(MS.drawer<0.98)return;const h=MS.hand;
  // a case on its way: towards you, up over the wall of the drawer and out of the picture
  for(const f of [...MS.fly].reverse()){const u=(t-f.t)/f.d/FLYOUT;if(u>=1||!MB.spr[f.a])continue;const L=ease(clamp(u/0.5,0,1)),v=clamp((u-0.28)/0.72,0,1)**1.7,[cx,cy]=[90+MS.slide,EDGE-12+CH/2];caseOver(out,f.a,cx+v*166,cy+28*L-6*v,1+0.12*L,1-L,Math.round(7*L));}
  if(!h&&MS.open===null)return;
  const fy=EDGE+Math.round(MS.drawer*DRW.span),frame=(x,y)=>y>=fy||x<=DX0-3||x>=DX1+3,s=new RGB(W,H,out);
  // the walls and the floor go dark with the rest
  for(let y=EDGE;y<H;y++)for(let x=0;x<W;x++)if(frame(x,y)){const j=(y*W+x)*3,f=h?1-(1-SPOT[y*W+x])*h.k:0.55;out[j]*=f;out[j+1]*=f;out[j+2]*=f;}
  if(h){const [sx,sy]=slot(Math.max(0,Math.min(5,MS.order.indexOf(h.a))));caseOver(out,h.a,sx+(90-sx)*h.k,sy+(258-sy)*h.k,1+0.15*h.k,1-h.k,Math.round(7*h.k));return;}
  const keep=new Float32Array(out),a=MS.open;for(let y=312;y<316;y++)for(let x=0;x<=153;x++)if(bay(x,y)<0.6)s.dim(x,y,x,y,0.45);
  blitRect(out,MB.spr[a],-93,205,121,106);s.fill(28,205,30,311,RW[31][2]);s.fill(30,205,151,311,RW[39][3]);s.fill(32,207,149,309,RW[42][2]);
  if(MS.disc&&!MS.disc.drag){blitDisc(out,discCached(51,0,ALB[a].col,0),90,258);drawDust(out,a,90,258);}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(y<EDGE||!frame(x,y)){const j=(y*W+x)*3;out[j]=keep[j];out[j+1]=keep[j+1];out[j+2]=keep[j+2];}
  // the disc in the hand is above everything
  if(MS.mode==='drag'&&MS.disc&&MS.disc.drag){blitDisc(out,discCached(51,0,ALB[MS.disc.a].col,0),MS.disc.x,MS.disc.y);drawDust(out,MS.disc.a,MS.disc.x,MS.disc.y);}};}

// ---------- the alarm on a paper tag ----------
// clock and tag sit a little higher (dy), so the tag is whole above the dark band; tag and writing share the axis of the clock, x=90
const CKT={dy:34,x0:24,x1:156,y0:300,y1:356,map:null};
function ckTagMap(){const r=new M(W,H),{x0,x1,y0,y1}=CKT,my=(y0+y1)>>1;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const c=Math.min(y-y0,y1-y);if(x-x0<6-c)continue;if(Math.hypot(x-(x0+7),y-my)<2.6)continue;
    r.set(x,y,17,y===y0?1:y===y1||x===x1?-1:Math.hypot(x-(x0+7),y-my)<4?-1:0);}
  const b=new Float32Array(W*H*3);litInto(r,[[-10,262,0.82,150],[90,200,0.3,90]],0.2,b);CKT.map=r;CKT.lit=b;}
function ckTag(out,t){if(!CKT.map)ckTagMap();const s=new RGB(W,H,out),{x0,x1,y0,y1}=CKT,ink=[58,46,42],soft=[108,90,72],red=[150,40,34],l=38,r=142;
  for(let y=y0+3;y<=y1+3;y++)for(let x=x0+4;x<=x1+3;x++)if(bay(x,y)<0.75)s.dim(x,y,x,y,0.5);
  for(let i=y0*W;i<(y1+1)*W;i++)if(CKT.map.m[i]){out[i*3]=CKT.lit[i*3];out[i*3+1]=CKT.lit[i*3+1];out[i*3+2]=CKT.lit[i*3+2];}
  s.txt7(l,y0+7,'Sveglia',soft);txt7big(s,l,y0+18,ckTime(),CK.drag&&CK.drag.k==='hand'?red:ink,2);
  // on and off are both written, a red pencil rings the one that counts
  [['attiva',true],['spenta',false]].forEach(([w,on],i)=>{const cx=126,y=y0+9+i*16,sel=CK.active===on;s.txt7(cx-tw7(w)/2,y,w,sel?ink:soft);
    if(sel){const rx=tw7(w)/2+5;for(let a=0;a<210;a++){const an=a/192*2*Math.PI-0.6,g=1+a*0.0004;s.p(Math.round(cx+Math.cos(an)*rx*g),Math.round(y+3.5+Math.sin(an)*7*g),red);}}});
  // the charge of the spring, hatched in pencil
  const by=y1-13,fill=l+Math.round((r-l)*CK.spring),c=CK.spring>0.15?ink:red;for(let x=l;x<=r;x++){s.p(x,by+6,soft);s.p(x,by-1,soft);}
  for(let y=by;y<by+6;y++)for(let x=l;x<fill;x++)if((x+y)%3===0)s.p(x,y,c);s.fill(fill,by-1,fill,by+6,c);}
{const _rc=renderClock;renderClock=function(t,out){_rc(t,out);if(CK.style!=='C')return;
  const j0=297*W*3;out.set(MCLK.base.subarray(j0),j0);ckTag(out,t);
  const c=new Float32Array(out);for(let y=0;y<H;y++){let sy=y+CKT.dy;while(sy>=H)sy-=25;out.set(c.subarray(sy*W*3,(sy+1)*W*3),y*W*3);}
  if(UI.seen.clock&&UI.seen.alarm&&!UI.seen.toggle)ghost(out,126,CKT.y0-CKT.dy+18+((t%1.4)<0.3?2:0),0.7);};}
{const up=()=>CK.style==='C'?CKT.dy:0,_d=clockDown,_m=clockMove,_u=clockUp;clockDown=function(x,y,t){_d(x,y+up(),t);};clockMove=function(x,y){_m(x,y+up());};clockUp=function(x,y,t,tap){_u(x,y+up(),t,tap);};}
