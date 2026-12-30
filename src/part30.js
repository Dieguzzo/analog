
// =====================================================================
// part 30. One candle for every close-up. The CDs, the computer and the alarm were painted once and stood still;
// now they take the light of the flame at every frame like the room, the hourglass, the board and the Discman:
// they tremble with it, get dark when it is low, stay in the dark when it is out. With a full candle they look as before.
// =====================================================================
const candleK=t=>S.life>0?flameFlicker(t)/0.93:0.25,candleAmb=a=>S.life>0?a:a*0.3;
function lightField(lights){const F=new Float32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let L=0;for(const l of lights)L+=l[2]/(1+(Math.hypot(x-l[0],y-l[1])/l[3])**2);F[y*W+x]=L;}return F;}
// like litInto, with the distances already measured
function relit(map,F,amb,f,out){for(let i=0,j=0;i<W*H;i++,j+=3){const m=map.m[i];let c=DARK;if(m){const L=(amb+F[i]*f)*4.2;c=RW[m][L<0.25?0:clamp(Math.floor(L+map.o[i]*0.9+bay(i%W,(i/W)|0)),0,5)];}out[j]=c[0];out[j+1]=c[1];out[j+2]=c[2];}}

// ---------- the alarm ----------
{let F=null,FT=null;const _rc=renderClock;renderClock=function(t,out){if(!MCLK)prepClock();if(!F){F=lightField([[-10,150,1.0,95],[90,200,0.35,90]]);FT=lightField([[-10,262,0.82,150],[90,200,0.3,90]]);}
  const f=candleK(t);relit(MCLK.map,F,candleAmb(0.12),f,MCLK.base);if(!CKT.map)ckTagMap();relit(CKT.map,FT,S.life>0?0.2:0.42,f,CKT.lit);_rc(t,out);
  // in the dark hands and key are only just seen, the tag can still be read
  if(S.life<=0)for(let y=0;y<297-CKT.dy;y++)for(let x=0;x<W;x++){const j=(y*W+x)*3;if(Math.max(out[j],out[j+1],out[j+2])>95){out[j]*=0.5;out[j+1]*=0.5;out[j+2]*=0.5;}}};}

// ---------- the computer ----------
{let F=null;const _rp=renderPC;renderPC=function(t,out){if(S.pc!=='on'){if(!MPC)prepPC();if(!F)F=lightField([[200,180,1.0,80],[90,140,0.55,70]]);relit(MPC.map,F,candleAmb(0.08),candleK(t),MPC.base);}_rp(t,out);};}

// ---------- the CDs: desk, Discman, drawer, cases and floor under the same light ----------
const MLT={f:1,amb:0.14,F:null,maps:null,lid:null,sh:null};
function mltPrep(){MLT.F=lightField(MLIGHTS);
  // the inside of the drawer is one board of wood, from wall to wall
  const inside=r=>{for(let y=EDGE+5;y<H;y++)for(let x=DX0-2;x<=DX1+2;x++){const g=((x*5+((y*0.35)|0)*17)%29)<3;r.m[y*W+x]=3;r.o[y*W+x]=(x<DX0||x>DX1||g)?-2:-1;}return r;};
  MLT.lid=k=>MLT.maps[k]||(MLT.maps[k]=inside(musicMap(k/10)));MLT.maps=[];MLT.lid(0);MLT.lid(10);
  MLT.sh=[];for(let y=EDGE+5;y<EDGE+18;y++)for(let x=DX0-2;x<=DX1+2;x++)if(bay(x,y)<1-(y-EDGE-4)/14)MLT.sh.push((y*W+x)*3);}
function mltBase(open){const b=open?MB.open:MB.closed;relit(MLT.lid(Math.round(LID.q*10)),MLT.F,MLT.amb,MLT.f,b);for(const j of MLT.sh)for(let k=0;k<3;k++)b[j+k]=b[j+k]*0.45+DARK[k]*0.55;}
const mltLv=(x,y,o)=>clamp(Math.floor((MLT.amb+MLT.F[y*W+x]*MLT.f)*4.2+o*0.9+bay(x,y)),0,5);
// things painted with their own light (cases, discs) follow the flame: 1 with a full candle, in dithered steps
const mltMul=(x,y,w=1)=>{const F=MLT.F[y*W+x],m=1+((MLT.amb+F*MLT.f)/(0.14+F)-1)*w;return Math.floor(m*14+bay(x,y))/14;};
function mltPx(out,x,y,w){if(x<0||y<0||x>=W||y>=H)return;const k=mltMul(x,y,w),j=(y*W+x)*3;out[j]*=k;out[j+1]*=k;out[j+2]*=k;}
function mltDisc(out,cx,cy){cx=Math.round(cx);cy=Math.round(cy);for(let y=-51;y<=51;y++)for(let x=-51;x<=51;x++)if(x*x+y*y<=51.4*51.4)mltPx(out,cx+x,cy+y);}
drawerFloor=function(){};
floorPx=function(out,x,y){const j=(y*W+x)*3,seam=((x+((y>>5)&1)*9)%22)===0,q=0.36+MLT.f*(0.14+0.5*clamp(1-Math.hypot(x-150,y-EDGE)/270,0,1)),L=Math.floor(q*(S.life>0?1:0.6)*9+bay(x,y))/9,c=seam?[20,14,11]:[42,30,22];out[j]=c[0]*L;out[j+1]=c[1]*L;out[j+2]=c[2]*L;};
drawerBox=function(out,s,fy){for(let y=EDGE;y<fy;y++)for(let x=0;x<W;x++){
    if(x<DX0-6||x>DX1+6){floorPx(out,x,y);continue;}
    if(x<=DX0-3||x>=DX1+3){const c=WOODR[mltLv(x,y,x===DX0-6||x===DX1+3?2:(x===DX0-3||x===DX1+6)?-1:1)],j=(y*W+x)*3;out[j]=c[0];out[j+1]=c[1];out[j+2]=c[2];}}
  for(let x=DX0-5;x<=DX1+5;x++)for(let y=EDGE;y<EDGE+4;y++){const j=(y*W+x)*3,k=0.35+0.15*(y-EDGE);out[j]*=k;out[j+1]*=k;out[j+2]*=k;}};
drawerFront=function(s,y0){
  // around and under the front there is the floor, not the bottom of the drawer
  for(let y=Math.max(y0,EDGE+5);y<=Math.min(H-1,y0+DRW.front);y++)for(let x=0;x<W;x++)floorPx(s.d,x,y);
  for(let y=y0;y<y0+5;y++)for(let x=DX0-6;x<=DX1+6;x++)s.p(x,y,WOODR[mltLv(x,y,y===y0?2:y===y0+4?-1:1)]);
  const hy=y0+5,br=(x,y,o)=>s.p(x,y,RW[15][clamp(mltLv(x,y,o),1,5)]);
  for(let x=72;x<=111;x++)if(bay(x,hy+6)<0.5)s.dim(x,hy+6,x,hy+6,0.5);
  for(const px of [72,73,106,107])for(let y=hy;y<hy+3;y++)br(px,y,0);for(let x=70;x<=109;x++){br(x,hy+3,3);br(x,hy+4,2);br(x,hy+5,-1);}};
// the pile, before anything is drawn over it; then the disc in the well
{const _du=discmanUI;discmanUI=function(out,t,open){const b=open?MB.open:MB.closed;
  for(let y=EDGE+5;y<H;y++)for(let x=0;x<W;x++){const j=(y*W+x)*3;if(out[j]!==b[j]||out[j+1]!==b[j+1]||out[j+2]!==b[j+2])mltPx(out,x,y);}
  _du(out,t,open);if(MS.inDisc!==null&&(open||LID.q>0)){mltDisc(out,DM.cx,DM.cy);if(LID.q<1)lidCover(out,open?MB.open:MB.closed,DM.cx,DM.cy-52,52,LID.q);}};}
{const _rm=renderMusic;renderMusic=function(t,out){if(!MLT.F)mltPrep();MLT.f=candleK(t);MLT.amb=candleAmb(0.14);
  const open=!!(MS.mode==='drag'||(MS.mode==='open'&&MS.lid)||(MS.mode==='pile'&&MS.lid)||(MS.ejectT&&t<MS.ejectT));lidQ(open,t);mltBase(open);
  if(LID.q===0||LID.q===1)for(let k=1;k<10;k++)if(!MLT.maps[k]){MLT.lid(k);break;} // the steps of the lid are drawn one per frame, before they are needed
  _rm(t,out);if(MS.drawer<0.98)return;
  // what you took out of the drawer
  if(MS.open!==null)for(let y=205;y<=311;y++)for(let x=0;x<=151;x++)mltPx(out,x,y);
  if(MS.mode==='drag'&&MS.disc&&MS.disc.drag&&MS.disc.y<205-51)mltDisc(out,MS.disc.x,MS.disc.y);};}
