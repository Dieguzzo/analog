// ---------- room lighting ----------
const S={pc:'off',pcT0:0,view:'door',camX:60,vx:0,life:0.75,focus:null,focusT:0,t0:performance.now(),playing:false,album:null,trans:null,tilt:0};
let room,RL={};
function prepRoom(force){
  room=buildRoom(S.life);if(!force&&RL.fy!==undefined&&Math.abs((ROOM.candleTop-8)-RL.fy)<3)return;const n=RW_*H;RL.Lc=new Float32Array(n);RL.Ls=new Float32Array(n);RL.Lw=new Float32Array(n);
  const fx=ROOM.flameX,fy=ROOM.candleTop-8;RL.fx=fx;RL.fy=fy;
  const vd=ROOM.vdy||0,occ=[[68,128,168,(ROOM.pcst==="a"?256:236)],[204,219+vd,234,254+vd],[45,221+vd,57,253+vd],[262,192+vd,298,253+vd],[238,222+vd,250,253+vd],[30,174,112,252]];
  const inOcc=(x,y)=>occ.some(o=>x>=o[0]&&x<=o[2]&&y>=o[1]&&y<=o[3]);
  const night=isNight();RL.day=!night;const rad=26+16*S.life;
  // soft shadows: the flame is a small area light (5 samples), visibility computed on a coarse grid and interpolated
  const G=3,gw=Math.ceil(RW_/G)+1,gh=Math.ceil(253/G)+1,VG=new Float32Array(gw*gh),SL=[[0,0],[-4,1],[4,1],[0,-4],[0,4]];
  for(let gy=0;gy<gh;gy++)for(let gx=0;gx<gw;gx++){const x=gx*G,y=gy*G;let v=0;if(inOcc(x,y)){VG[gy*gw+gx]=1;continue;}
    for(const [sx,sy] of SL){const lx=fx+sx,ly=fy+sy,len=Math.hypot(lx-x,ly-y),n=Math.max(1,Math.floor(len/2));let ok=1;
      for(let k=1;k<n;k++){const t=k/n;if(inOcc(Math.round(x+(lx-x)*t),Math.round(y+(ly-y)*t))){ok=0;break;}}v+=ok;}
    VG[gy*gw+gx]=v/SL.length;}
  const vis=(x,y)=>{const gx=x/G,gy=y/G,x0=Math.floor(gx),y0=Math.floor(gy),ax=gx-x0,ay=gy-y0,x1=Math.min(gw-1,x0+1),y1=Math.min(gh-1,y0+1);
    return (VG[y0*gw+x0]*(1-ax)+VG[y0*gw+x1]*ax)*(1-ay)+(VG[y1*gw+x0]*(1-ax)+VG[y1*gw+x1]*ax)*ay;};
  for(let y=0;y<H;y++)for(let x=0;x<RW_;x++){const i=y*RW_+x;
    const d=Math.hypot(x-fx,y-fy);let Lc=1.25/(1+(d/rad)**2);
    if(y<253&&!inOcc(x,y))Lc*=0.45+0.55*vis(x,y);
    if(y>297)Lc*=0.22;RL.Lc[i]=Lc;
    const dx=Math.max(79-x,x-158,0),dy=Math.max(139-y,y-211,0);let Ls=0.5/(1+(Math.hypot(dx,dy)/22)**2);if(y<129)Ls*=0.6;const m=room.m[i];if(m===10||m===11||ROOM.nm&&ROOM.nm[i]===1)Ls*=0.15;Ls=pcShape(Ls,x,y,Lc);RL.Ls[i]=Ls;
    const dw=Math.hypot(x-131,(y-70)*0.8);RL.Lw[i]=(night?0.17:0.95)*(1-(night?0.5:0.45)*WX.grey)/(1+(dw/(night?80:125))**2)*(y>297?0.35:1);
  }}
function flameFlicker(t){return 0.93+0.04*Math.sin(t*7.1)+0.03*Math.sin(t*13.3+1.7);}
function renderRoom(t,out){
  const fl=flameFlicker(t),cam=Math.round(S.camX),F=S.focus,ft=ease(S.focusT),dead=S.life<=0.001;const PG=pcGlow(t);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const wx=x+cam,i=y*RW_+wx,m=room.m[i],j=(y*W+x)*3;
    if(!m){out[j]=DARK[0];out[j+1]=DARK[1];out[j+2]=DARK[2];continue;}
    let Lc=dead?0:RL.Lc[i]*fl,Ls=RL.Ls[i]*PG,L=Lc+Ls+RL.Lw[i]+AMBL();
    if(F&&ft>0){const sp=clamp(1.25-Math.hypot(wx-F.x,(y-F.y)*0.85)/F.r,0,1);L=L*(1-0.82*ft)+sp*0.75*ft;Ls*=(1-0.6*ft);}
    let lv;
    if(m===14){lv=clamp(Math.floor(4.6-(y-ROOM.candleTop)/9+bay(wx,y)+room.o[i]*0.9),1,4);if(dead)lv=1;}
    else{const oK=dead?clamp((L-0.03)*6,0,1):1;lv=Math.floor(L*4.2+room.o[i]*0.9*oK+bay(wx,y)*(dead?0.35+0.65*oK:1));lv=clamp(lv,0,5);if(L*4.2<0.25)lv=0;}
    const c=(pcSoft(Ls,Lc,wx,y)?RC:RW)[m][lv];if(RL.day){const w=RL.Lw[i]/(RL.Lw[i]+Lc+0.05);out[j]=c[0]*(1-0.1*w);out[j+1]=c[1]*(1-0.02*w);out[j+2]=Math.min(255,c[2]*(1+0.12*w));}else{out[j]=c[0];out[j+1]=c[1];out[j+2]=c[2];}}
  // emissives
  const P=(wx,y,c)=>{const x=wx-cam;if(x>=0&&x<W&&y>=0&&y<H){const j=(y*W+x)*3;out[j]=c[0];out[j+1]=c[1];out[j+2]=c[2];}};
  if(!dead){const ft2=ROOM.candleTop,fx=ROOM.flameX,sway=Math.round(Math.sin(t*3.3)*0.6);
    const fl3=[[0,-9,[255,200,90]],[0,-8,[255,236,160]],[-1,-7,[255,200,90]],[0,-7,[255,250,220]],[1,-7,[255,236,160]],[-1,-6,[255,236,160]],[0,-6,[255,250,220]],[1,-6,[255,236,160]],[-1,-5,[255,200,90]],[0,-5,[255,236,160]],[1,-5,[255,200,90]],[0,-4,[240,140,50]],[1,-4,[240,140,50]],[0,-3,[255,200,90]]];
    const flare=S.flareT&&t-S.flareT<0.6?Math.round(3*Math.sin((t-S.flareT)/0.6*Math.PI)):0;
    const fc=flameCut(t);for(const [dx,dy,c] of fl3){if(-dy>fc)continue;P(fx+dx+(dy<-6?sway:0),ft2+dy-(dy<-5?flare:0),c);}if(flare)for(let k=0;k<flare;k++)P(fx,ft2-9-k,[255,236,160]);}
  // pending wax drips, one after the other, on the side of the candle
  if(S.drips>0){if(!S.dripT)S.dripT=t;const p=(t-S.dripT)/1.1;if(p>=1){S.drips--;S.dripT=S.drips>0?t:0;}else{const y=Math.round(ROOM.candleTop+2+p*(250-ROOM.candleTop));P(195,y,[232,222,196]);P(195,y-1,[214,204,180]);}}
  P(ROOM.flameX,ROOM.candleTop-2,[40,30,30]);P(ROOM.flameX,ROOM.candleTop-1,[40,30,30]);
  {const c=PCD.col(t),[lx,ly,lx1,ly1]=PCD.led(true);for(let y=ly;y<=ly1;y++)for(let x=lx;x<=lx1;x++)P(x,y,c);}
  if(S.playing){P(38,247,[120,255,120]);P(39,247,[120,255,120]);}
  {const PB=(wx,y,c,a)=>{const x=wx-cam;if(x>=0&&x<W&&y>=0&&y<H){const j=(y*W+x)*3;out[j]=out[j]*(1-a)+c[0]*a;out[j+1]=out[j+1]*(1-a)+c[1]*a;out[j+2]=out[j+2]*(1-a)+c[2]*a;}};if(isNight()){for(const [x,y] of [[86,20],[100,44],[150,12],[172,34],[92,100],[178,112],[112,88],[162,56],[142,122],[120,30]])P(x,y,[200,200,230]);moonFx(P,t,PB);}skyFx(PB);cloudsFx(P,t,PB);weatherFx(P,PB,t,cam);}
  hourglassOverlay(t,P);
  // PC screen: off (standby), booting, on
  const os=pcScreen(t,F&&F.id==='pc'&&ft>0.6);const dimS=(F&&F.id!=='pc'&&ft>0)?(1-0.55*ft):1;
  for(let y=0;y<73;y++)for(let x=0;x<79;x++){const j=(y*79+x)*3;const v=(S.pc==='off'?1:(y&1?0.9:1)*(1-0.35*(((x-39.5)/39.5)**2+((y-36.5)/36.5)**2)/2))*dimS;
    const nm=ROOM.nm?ROOM.nm[(139+y)*RW_+79+x]:0,q=nm===2?v*.45:v;if(nm!==1)P(79+x,139+y,[os.d[j]*q,os.d[j+1]*q,os.d[j+2]*q]);}
  {const f=flashAt(t);if(f>0){for(let y=0;y<=140;y++)for(let wx=76;wx<=186;wx++){const m=room.m[y*RW_+wx];if(m!==24&&m!==21)continue;const x=wx-cam;if(x<0||x>=W)continue;const j=(y*W+x)*3;out[j]+=(220-out[j])*f*0.8;out[j+1]+=(225-out[j+1])*f*0.8;out[j+2]+=(255-out[j+2])*f*0.8;}
    for(let j=0;j<W*H*3;j+=3){out[j]=Math.min(255,out[j]+28*f);out[j+1]=Math.min(255,out[j+1]+30*f);out[j+2]=Math.min(255,out[j+2]+40*f);}}}
  coverFx(out,t,cam,fl);  plantFx(out,t,cam,fl);motesFx(out,t,cam,fl);roomClockFx(out,cam);phonesFx(out,t,cam,fl);chairFx(out,t,cam,fl);
  if(dead)toD(out,1);
}
function toD(out,amt){for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(bay(x,y)>=amt)continue;const j=(y*W+x)*3,l=(out[j]*.3+out[j+1]*.55+out[j+2]*.15)/255;
  const on=l*1.35>bay(x,y)*0.999+0.12;out[j]=on?238:22;out[j+1]=on?226:18;out[j+2]=on?198:26;}}
const RFOCUS={pc:{x:118,y:178,r:64},clock:{x:219,y:237,r:30},candle:{x:188,y:228,r:30},window:{x:131,y:70,r:60},board:{x:270,y:105,r:42},hourglass:{x:51,y:237,r:24},apps:{x:42,y:110,r:32}};
function hitRoom(wx,y){
  const R=(a,b,c,d)=>wx>=a&&wx<=c&&y>=b&&y<=d;
  const vd=ROOM.vdy||0;if(R(6,236,46,258+vd)||R(0,296,66,326))return 'music';
  if(R(68,128,168,256))return 'pc';
  if(R(200,215,238,258+vd))return 'clock';
  if(R(176,190,200,260))return 'candle';
  if(R(208,96,244,144))return 'calendar';if(R(84,20,156,98))return 'window';
  if(R(246,60,294,150))return 'board';
  if(R(42,216,60,258+vd))return 'hourglass';
  if(R(18,96,prem('apps')?78:64,124))return 'apps';
  return null;}

// ---------- PC power ----------
const BOOT=[22,30,18,26];
const bootP=t=>(t-S.pcT0)*(prem('boot')?6:habit('pc'));
function pcGlow(t){if(S.pc==='off')return 0;if(S.pc==='boot'){const p=bootP(t);return p<0.15?0.9:p<2.2?0.35:0.6+0.4*Math.min(1,(p-2.2)/1.5);}return 1;}
function pcScreen(t,focused){
  if(S.pc==='on')return drawOS({popup:focused?(S.life<0.3?'1 GIORNO':'3 GIORNI'):null});
  const s=new RGB(79,73);
  if(S.pc==='off'){s.fill(0,0,78,72,[22,24,26]);for(let k=0;k<10;k++){s.p(60+k,6+k,[40,44,46]);s.p(61+k,6+k,[34,37,39]);}for(let k=0;k<5;k++)s.p(8+k,60+k,[32,35,37]);return s;}
  const p=bootP(t);s.fill(0,0,78,72,[8,8,10]);
  if(p<0.15){s.fill(0,34,78,38,[230,230,240]);return s;}
  if(p<2.2){const n=Math.min(BOOT.length,Math.floor((p-0.15)/0.45)+1);for(let i=0;i<n;i++)s.fill(3,5+i*7,3+BOOT[i],6+i*7,[190,190,180]);if(Math.floor(t*3)%2)s.fill(3,4+n*7,5,8+n*7,[190,190,180]);return s;}
  s.fill(30,22,48,30,[220,214,198]);s.fill(33,25,45,27,[8,8,10]);const q=Math.min(1,(p-2.2)/1.6);s.fill(14,36,64,39,[60,60,66]);s.fill(14,36,14+Math.floor(50*q),39,[150,255,150]);
  if(p>3.9){S.pc='on';}return s;}

// foreground chair, seen from behind: darker, bigger, moves faster than the room when you scroll (parallax = depth)
function chairFx(out,t,cam,fl){const k=1.35,cx=Math.round((122-cam)*k-12),top=330;const s=new RGB(W,H,out);const lit=S.life>0?fl:0;
  for(let y=top;y<H;y++)for(let x=cx-46;x<=cx+46;x++){if(x<0||x>=W)continue;const dx=Math.abs(x-cx),r=y<top+12?Math.sqrt(Math.max(0,144-(top+12-y)**2)):99;if(dx>46-12+r&&y<top+12)continue;
    const edge=(y===top||(y<top+12&&dx>=46-12+r-1));let c=[22,18,20];if((x+y)%4===0)c=S.life>0?[30,24,26]:[25,20,22];if(edge)c=[70+60*lit,46+34*lit,30+16*lit];else if(y<top+3)c=[40,30,28];
    const j=(y*W+x)*3;out[j]=c[0];out[j+1]=c[1];out[j+2]=c[2];}
  for(let y=top+18;y<H;y+=10)for(let x=cx-38;x<=cx+38;x+=2){if(x<0||x>=W)continue;const j=(y*W+x)*3;out[j]=16;out[j+1]=13;out[j+2]=15;}}

// the headphones hang straight from the desk edge by their cord and turn slowly on themselves (vertical axis): the light slides over the pads
const PH={};
function phonesFx(out,t,cam,fl){const lit=S.life>0?fl:0,phi=0.45*Math.sin(t*0.55)+(S.tilt||0)*0.5,c=Math.cos(phi),sn=Math.sin(phi);
  const wx0=76,py=298,L=22;
  const lightAt=(wx,y)=>{wx=clamp(Math.round(wx),0,RW_-1);y=clamp(Math.round(y),0,H-1);const i=y*RW_+wx;return RL.Lc[i]*lit+RL.Lw[i]+AMBL()+(S.life<=0.001&&S.pc==='on'?RL.Ls[i]:0);};
  const put=(wx,y,mat,o,Lb)=>{wx=Math.round(wx);y=Math.round(y);const x=wx-cam;if(x<0||x>=W||y<0||y>=H)return;const DD=S.life<=0.001,Lv=Math.max(DD?0:0.3,Lb===undefined?lightAt(wx,y):(DD?Lb*0.15:Lb)),oK=DD?clamp((Lv-0.03)*6,0,1):1;let lv=clamp(Math.floor(Lv*4.2+o*0.9*oK+bay(wx,y)*(DD?0.35+0.65*oK:1)),0,5);if(Lv*4.2<0.25)lv=0;const col=RW[mat][lv],j=(y*W+x)*3;out[j]=col[0];out[j+1]=col[1];out[j+2]=col[2];};
  const dark=(wx,y,f)=>{const x=Math.round(wx)-cam;y=Math.round(y);if(x<0||x>=W||y<0||y>=H)return;const j=(y*W+x)*3;out[j]*=f;out[j+1]*=f;out[j+2]*=f;};
  // the candle is to the right and above: the soft shadow falls on the wall to the left and lower, stronger when the candle is bright
  const sdx=wx0<ROOM.flameX?-1:1,ox=Math.round(sdx*(3+2*lit)),oy=2,sh=0.55+0.25*(1-lit);
  for(let k=0;k<=L;k++){dark(wx0+ox,py+k+oy,sh);dark(wx0+ox+1,py+k+oy,sh);}
  const cups=[-1,1].map(side=>({side,x:wx0+side*9*c,depth:side*sn})).sort((a,b)=>a.depth-b.depth);
  for(const q of cups){const w=Math.max(2,Math.round(6*(0.55+0.45*Math.abs(c))));for(let dy=-9;dy<=9;dy++)for(let dx=-w;dx<=w;dx++){if((dx/w)**2+(dy/9)**2>1)continue;if(bay(dx+40,dy+40)>0.85)continue;dark(q.x+dx+ox,py+L+12+dy+oy,sh);}}
  for(let a=0;a<=180;a+=2){const an=a*Math.PI/180;dark(wx0+Math.cos(an)*12*c+ox,py+L+20+Math.sin(an)*12+oy,sh);}
  // cord (cable material), band (grey plastic), cups (red foam on a dark shell), all through the same ramps as the room
  for(let k=0;k<=L;k++){put(wx0,py+k,18,1);put(wx0+1,py+k,18,-1);}
  for(let a=0;a<=180;a+=2){const an=a*Math.PI/180;put(wx0+Math.cos(an)*12*c,py+L+20+Math.sin(an)*12,43,Math.sin(an)<0.3?1:0);}
  for(const q of cups){for(let k=0;k<=8;k++)put(wx0+(q.x-wx0)*k/8,py+L+k*0.6,18,0);
    const w=Math.max(2,Math.round(6*(0.55+0.45*Math.abs(c))));
    for(let dy=-9;dy<=9;dy++)for(let dx=-w;dx<=w;dx++){const d=(dx/w)**2+(dy/9)**2;if(d>1)continue;
      const towardLight=(ROOM.flameX-(q.x+dx))>0?1:-1,edge=d>0.7,o=(edge?-1:0)+(dx*towardLight>0?1:-1)*(Math.abs(dx)>w*0.4?1:0)+(q.depth<0?-1:0);
      put(q.x+dx,py+L+12+dy,(dx+dy)&1&&!edge?37:4,o);}
    const ex=q.x-q.side*Math.round(w*0.55);for(let dy=-4;dy<=4;dy++)put(ex,py+L+12+dy,45,0);}}

// clouds behind the window. Three styles to compare (?nuvole=): pittorico (painterly, chunky clusters with lit edges, like Diego's reference),
// velato (soft layered bands, Mark Ferrari-like, with a halo around the moon), cartoon (puffy, flat bottom, three tones)
const NUVT=(()=>{try{const m=location.search.match(/nuvt=(\d+)/);return m?+m[1]:0;}catch(e){return 0;}})();
const LUCE=(()=>{try{const m=location.search.match(/luceluna=(bordo|alone|controluce)/);return m?m[1]:'alone';}catch(e){return 'alone';}})();
const CLOUDMODE=(()=>{try{const m=location.search.match(/nuvole=(pittorico|velato|cartoon)/);return m?m[1]:'pittorico';}catch(e){return 'pittorico';}})();
const hsh=(x,y)=>{let h=x*374761393+y*668265263;h=(h^(h>>>13))*1274126177;return ((h^(h>>>16))>>>0)/4294967296;};
function vnoise(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);const a=hsh(xi,yi),b=hsh(xi+1,yi),c=hsh(xi,yi+1),d=hsh(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
const fbm=(x,y)=>vnoise(x,y)*0.5+vnoise(x*2.1,y*2.1)*0.27+vnoise(x*4.3,y*4.3)*0.15+vnoise(x*8.7,y*8.7)*0.08;
const CLOUDS=[{y:30,sp:0.35,off:0,puffs:[[0,0,9],[10,-4,11],[22,0,8],[-9,3,6],[30,3,5]]},{y:92,sp:0.22,off:70,puffs:[[0,0,7],[8,-3,8],[17,0,6],[-6,2,4]]},{y:58,sp:0.5,off:140,puffs:[[0,0,6],[7,-2,7],[14,1,5]]}];
function cloudsFx(P,t,PB){const night=isNight();const glass=(X,Y)=>{const m=room.m[Y*RW_+X];return m===24||m===21;};
  if(CLOUDMODE==='cartoon'){const T=night?[[110,118,150],[70,76,108],[44,48,78]]:[[255,255,255],[226,232,244],[178,190,214]];
    for(const c of CLOUDS){const span=190,cx=36+((t*c.sp+c.off)%span);for(const [dx,dy,r] of c.puffs)for(let y=c.y+dy-r;y<=c.y+4;y++)for(let x=cx+dx-r;x<=cx+dx+r;x++){const X=Math.round(x),Y=Math.round(y);if(X<76||X>186||Y<0||Y>140||!glass(X,Y))continue;
      const d=Math.hypot(x-(cx+dx),y-(c.y+dy));if(d>r)continue;const v=(y-(c.y+dy-r))/(r+4+r*0.2),b=bay(X,Y)*0.25;P(X,Y,T[v+b<0.38?0:v+b<0.72?1:2]);}}return;}
  // tones from thin to thick (thick = darker underside), plus a lit rim toward the moon/sun; adjacent tones mixed with ordered dither
  const TN=night?[[34,40,70],[46,52,84],[58,64,98],[72,78,112],[86,92,126]]:[[204,216,232],[188,202,224],[172,188,214],[156,172,202],[140,156,190]];
  const HI=night?[[118,124,152],[150,154,178]]:[[232,234,222],[248,246,226]];
  const lx=night?MOON.x:150,ly=night?MOON.y:10,vel=CLOUDMODE==='velato',drift=(t+NUVT)*(vel?0.5:0.9),k=vel?[0.016,0.05]:[0.02,0.03],thr=(vel?0.44:0.46)+WX.thrAdd,rng=vel?0.22:0.26;
  for(let Y=0;Y<=140;Y+=2)for(let X=76;X<=186;X+=2){if(!glass(X,Y))continue;const wx=X+drift;
    const d=fbm(wx*k[0],Y*k[1]+3);if(d<=thr-0.03)continue;const b=bay(X>>1,Y>>1);
    if(d<=thr){if(b>(d-(thr-0.03))/0.03*0.5)continue;}
    const v=clamp((d-thr)/rng,0,0.999),dl=fbm((wx+(lx-X)*0.08)*k[0],(Y+(ly-Y)*0.08)*k[1]+3),rim=d-dl;
    const dm=Math.hypot(X-lx,Y-ly),near=Math.exp(-Math.max(0,dm-MOON.r)/(LUCE==='controluce'?16:30))*(night?1:0.5)*(1-WX.grey*0.6);
    const rimT=LUCE==='bordo'?0.028:0.028-0.022*near;
    let c;if(rim>rimT)c=HI[rim>0.05-0.02*near?1:0];else{const f=v*(TN.length-1)+b*0.9-0.45;c=TN[clamp(Math.round(f),0,TN.length-1)];}
    if(LUCE==='alone'&&near>0.04){const k=Math.min(0.85,near*1.0*(1-v*0.4));c=c.map((q,ii)=>q+(HI[0][ii]-q)*k);}
    if(LUCE==='controluce'&&near>0.04){const k=Math.min(0.95,near*1.3*(1-v*0.7));c=c.map((q,ii)=>q+(HI[1][ii]-q)*k);}
    let al=clamp(0.35+v*0.9+WX.grey*0.3,0.35,0.95);if(LUCE==='controluce')al=clamp(al-near*0.3*(1-v),0.2,0.95);if(WX.grey>0)c=c.map(q=>q*(1-0.28*WX.grey));for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++){const xx=X+dx,yy=Y+dy;if(xx<=186&&yy<=140&&glass(xx,yy))PB(xx,yy,c,al);}}}

// the moon: big, with its real phase today (new moon reference 6 Jan 2000 18:14 UTC, synodic month 29.53 days). Clouds pass in front
const LUNA=(()=>{try{const m=location.search.match(/luna=(piena|crescente|grande|vera)/);return m?m[1]:'vera';}catch(e){return 'vera';}})();
const MOON={x:112,y:25,r:10};
const moonPhase=()=>{const d=(Date.now()-Date.UTC(2000,0,6,18,14))/86400000;return ((d/29.530588)%1+1)%1;}; // 0 new, 0.5 full
function moonFx(P,t,PB){const {x:cx,y:cy,r}=MOON,glass=(X,Y)=>room.m[Y*RW_+X]===24;const ph=LUNA==='piena'?0.5:LUNA==='crescente'?0.18:moonPhase(),k=Math.cos(2*Math.PI*ph);
  for(let y=cy-r-14;y<=cy+r+14;y++)for(let x=cx-r-14;x<=cx+r+14;x++){if(x<76||x>186||y<0||y>140||!glass(x,y))continue;const d=Math.hypot(x-cx,y-cy);
    if(d>r){if(d<r+13&&bay(x,y)<(1-(d-r)/13)*0.44*Math.min(1,ph<0.5?ph*4:(1-ph)*4))P(x,y,[44,52,88]);continue;}
    const nx=(x-cx)/r,ny=(y-cy)/r,lim=k*Math.sqrt(Math.max(0,1-ny*ny));const lit=ph<0.5?nx>lim:nx<-lim;
    const lam=0.72+0.23*(-nx*0.5-ny*0.4);let c=lit?[232*lam,226*lam,200*lam]:[33,37,61];
    for(const [mx,my,mr] of [[-0.3,-0.2,0.22],[0.25,0.15,0.18],[-0.05,0.4,0.14],[0.35,-0.35,0.1]])if(Math.hypot(nx-mx,ny-my)<mr)c=c.map(v=>v*0.85);
    P(x,y,c);}}
// real weather (open-meteo, no key): cloud cover moves the cloud amount, rain and snow fall behind the glass, fog veils it. ?meteo=sereno|nuvoloso|pioggia|neve|nebbia to force it
const WX={code:2,cover:40,thrAdd:0.0,kind:'nuvole',grey:0};
(function(){const set=(code,cover)=>{WX.code=code;WX.cover=cover;WX.thrAdd=0.2-cover/100*0.32;WX.kind=[51,53,55,56,57,61,63,65,66,67,80,81,82,95,96,99].includes(code)?'pioggia':[71,73,75,77,85,86].includes(code)?'neve':[45,48].includes(code)?'nebbia':'nuvole';WX.rain=[51,53,55,56,57].includes(code)?0.25:[61,66,80].includes(code)?0.45:[63,81].includes(code)?0.7:[65,67,82,95,96,99].includes(code)?1:0;WX.storm=code>=95;WX.grey=WX.kind!=='nuvole'?(WX.rain?0.55+WX.rain*0.45:1):Math.max(0,(cover-60)/40)*0.6;try{if(typeof room!=='undefined'&&room)prepRoom(true);}catch(e){}};
  let force=null;try{const m=location.search.match(/meteo=(sereno|nuvoloso|pioggerella|pioggia|forte|temporale|neve|nebbia)/);force=(m&&m[1])||(LS('meteo','vero')!=='vero'?LS('meteo','vero'):null);}catch(e){}
  if(force){set({sereno:0,nuvoloso:3,pioggerella:53,pioggia:63,forte:65,temporale:95,neve:73,nebbia:45}[force],{sereno:5,nuvoloso:85,pioggerella:80,pioggia:95,forte:100,temporale:100,neve:90,nebbia:100}[force]);return;}
  set(2,40);const go=(lat,lon)=>{try{fetch('https://api.open-meteo.com/v1/forecast?latitude='+lat+'&longitude='+lon+'&current=weather_code,cloud_cover,temperature_2m').then(r=>r.json()).then(j=>{if(j&&j.current){WX.temp=j.current.temperature_2m;set(j.current.weather_code,j.current.cloud_cover);}}).catch(()=>{});}catch(e){}};
  go(45.4642,9.19);try{if(window.AnalogAndroid){const l=AnalogAndroid.lastLocation();if(l){const [la,lo,city]=l.split(',');if(city)WX.place=city;go(+la,+lo);}}else if(navigator.geolocation&&location.protocol==='https:')navigator.geolocation.getCurrentPosition(p=>go(p.coords.latitude,p.coords.longitude),()=>{},{timeout:8000,maximumAge:3600000});}catch(e){}})();
// raindrops on the glass, pixel-art style: each drop is a tiny lens, a bright pixel where the light hits (top, toward the moon or sky),
// a lighter body (it refracts the sky) and a dark rim at the bottom. They grow, sit, and some merge and run down leaving a dotted trail
const DSH=[[[0,0]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[0,1],[1,1],[0,2],[1,2]],[[0,-1],[-1,0],[0,0],[1,0],[-1,1],[0,1],[1,1],[0,2]],[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]],[[0,-1],[1,-1],[-1,0],[0,0],[1,0],[2,0],[-1,1],[0,1],[1,1],[2,1],[0,2],[1,2]]];
function glassDrops(PB,t,night,glass){const I=WX.rain||0.5,hi=night?[150,156,178]:[246,248,252],body=night?[84,90,116]:[200,210,226],rimc=night?[18,20,32]:[70,80,100],hiA=night?0.55:0.85;
  const drop=(x,y,sh,a)=>{x=Math.round(x);y=Math.round(y);const S2=DSH[sh];let maxY=-9;for(const [dx,dy] of S2){const X=x+dx,Y=y+dy;if(dy>maxY)maxY=dy;if(X<76||X>186||Y<0||Y>140||!glass(X,Y))continue;PB(X,Y,body,0.3*a);}
    if(sh>0)for(const [dx,dy] of S2)if(dy===maxY&&glass(x+dx,y+dy+1))PB(x+dx,y+dy+1,rimc,0.4*a);const tx=x+(S2[0][0]),ty=y+S2[0][1];if(glass(tx,ty))PB(tx,ty,hi,hiA*a*(sh===0?0.7:1));};
  const n=Math.round(12+44*I);
  for(let i=0;i<n;i++){const ph=(t*0.07+hsh(i,11))%1,a=ph<0.15?ph/0.15:ph>0.85?(1-ph)/0.15:1,x=77+Math.floor(hsh(i,3)*108),y=2+Math.floor(hsh(i,5)*134),r=hsh(i,7);
    const sh=r<0.3?0:r<0.55?1:r<0.72?2:r<0.84?4:r<0.94?3:5;drop(x,y,ph<0.4&&sh>1?1:sh,a);}
  const runners=Math.round(1+4*I);
  for(let i=0;i<runners;i++){const per=6+hsh(i,13)*5,ph=((t+i*3.3)/per)%1,x=80+Math.floor(hsh(i+Math.floor((t+i*3.3)/per)*7,17)*100),y0=4+hsh(i,19)*40;
    const y=y0+(ph<0.3?0:Math.pow((ph-0.3)/0.7,1.6)*110)+Math.sin(ph*40)*0.6,xx=x+Math.sin(ph*9+i)*1.2;
    for(let k=6;k<y-y0;k+=4){if(hsh(i*31+k,Math.floor((t+i*3.3)/per))>0.45)drop(x+Math.sin((k/(y-y0))*9+i)*1.2,y0+k,0,0.6);}drop(xx,y,3,1);}}
// lightning during a storm: a double flicker every 9 to 16 seconds, thunder follows (part9)
function flashAt(t){if(!WX.storm)return 0;const per=13,k=Math.floor(t/per),p=t-k*per-hsh(k,41)*4;return (p>0&&p<0.08)?1:(p>0.16&&p<0.26)?0.7:(p>0.26&&p<0.6)?0.25*(1-(p-0.26)/0.34):0;}
// overcast: the sky behind the glass goes grey and veils stars and moon
function skyFx(PB){if(WX.grey<=0)return;const night=isNight(),c=night?[38,40,54]:[150,156,168],a=(night?0.55:0.7)*WX.grey;
  for(let y=0;y<=140;y++)for(let x=76;x<=186;x++){const m=room.m[y*RW_+x];if(m===24||m===21)PB(x,y,c,a);}}
function weatherFx(P,PB,t,cam){const night=isNight(),glass=(X,Y)=>{const m=room.m[Y*RW_+X];return m===24||m===21;};
  if(WX.kind==='pioggia'){const I=WX.rain||0.5,rc=night?[150,162,196]:[96,106,128],N=Math.round(30+130*I);
    // three depths: far drops are short, faint and slow, near ones longer, stronger, faster and more slanted
    for(let i=0;i<N;i++){const near=hsh(i,23),x0=76+Math.floor(hsh(i,21)*125),sp=70+near*110+I*30,len=near<0.45?2+Math.round(near*2):near<0.8?3+Math.round(near*3):5+Math.round(near*4),sl=0.08+near*0.1,
      al=(near<0.45?0.13:near<0.8?0.26:0.42)*(0.75+I*0.35),y=((t*sp+hsh(i,25)*175)%175)-20,x=Math.round(x0-y*sl);
      for(let k=0;k<len;k++){const yy=Math.round(y)+k,xx=x-Math.round(k*sl);if(xx>=76&&xx<=186&&yy>=0&&yy<=140&&glass(xx,yy))PB(xx,yy,rc,al*(1-k/len*0.6));}}
    glassDrops(PB,t,night,glass);}
  else if(WX.kind==='neve'){const fc=night?[220,226,240]:[255,255,255];
    for(let i=0;i<70;i++){const x0=76+((i*41)%111),sp=9+(i%4)*4,y=((t*sp+i*47)%160)-10,x=Math.round(x0+Math.sin(t*0.8+i)*3),Y=Math.round(y),big=i%3===0;
      for(const [dx,dy] of big?[[0,0],[1,0],[0,1],[1,1]]:[[0,0]]){const X=x+dx,YY=Y+dy;if(X>=76&&X<=186&&YY>=0&&YY<=140&&glass(X,YY))PB(X,YY,fc,0.9);}}}
  else if(WX.kind==='nebbia'){for(let y=0;y<=140;y++)for(let x=76;x<=186;x++)if(glass(x,y)&&bay(x,y)<0.55+0.1*Math.sin(t*0.2+y*0.05))PB(x,y,night?[110,114,128]:[200,204,210],0.45);}}

// trailing pothos: heart-shaped leaves (tip down), three greens + cream marbling, lit by the real room light, vine tips sway slowly
const LEAF_B=[".##..##.","########","########","########",".######.","..####..","...##..."],LEAF_S=[".##.##.","#######","#######",".#####.","..###..","...#..."],LEAF_O3=["..###..",".#####.","#######","#######","#######",".#####.","..###.."],LEAF_O2=[".###.","#####","#####","#####",".###."];
// live plant: the same vines as the first version, drawn every frame so they take the room light and the tips sway
const PLANT=(()=>{const L=[],V=[];if(PIANTA==='vecchia')return {V,L};
  const old=PIANTA==='viva',small=PIANTA==='media';
  const mk=(pts)=>{const v=[];for(let i=0;i<pts.length;i++){const [x,y,b]=pts[i];v.push([x,y,old?Math.max(0,i-2)/(pts.length-3):i/(pts.length-1)]);if(i>0&&(PIANTA!=='media'||i%2===1||b))L.push({x:x+(i%2?3:-3),y,big:!!b,flip:i%2?1:-1,u:i/(pts.length-1),var:hsh(x,y)});}V.push(v);};
  if(PIANTA==='folta'){const vine=(x0,y0,len,bend,seed)=>{const pts=[];for(let k=0;k<=len;k+=2){const u=k/len;pts.push([x0+Math.sin(u*2.4+seed)*bend-u*2,y0+k,u]);}
      pts.forEach(([x,y,u],k)=>{if(k%3===1){const side=(k/3|0)%2?1:-1;L.push({x:x+side*4,y,big:hsh(k,seed*10|0)>0.35,flip:side,u,var:hsh(k*3,seed*7|0)});}});V.push(pts);};
    vine(7,118,68,3,0.3);vine(14,118,46,2.5,1.7);vine(10,118,28,2,3.1);
    for(const [x,y,b] of [[10,100,1],[3,103,1],[17,102,1],[11,93,0],[5,96,0],[16,95,0],[9,106,1]])L.push({x,y,big:!!b,flip:x<10?-1:1,u:0,up:true,var:hsh(x,y)});}
  else{mk([[8,105],[6,110,0],[6,118,0],[4,128,1],[6,138,0],[3,148,1],[5,158,0],[3,168,1],[6,177,0],[4,186,0]]);mk([[12,105],[15,111,0],[14,118,0],[17,130,0],[15,142,1],[18,153,0],[16,163,1]]);
    for(const [lx,ly,b] of [[10,101,1],[5,103,0],[15,102,0],[11,96,0]]){V.push([[10,106,0],[lx,ly,0]]);L.push({x:lx,y:ly,big:!!b,flip:lx<10?-1:1,u:0,up:true,var:hsh(lx,ly)});}}
  L.forEach(l=>{l.shape=old?(l.big?LEAF_O3:LEAF_O2):(PIANTA==='media'?(l.big?LEAF_S:LEAF_O2):(l.big?LEAF_B:LEAF_S));});return {V,L};})();
function plantFx(out,t,cam,fl){if(PIANTA==='vecchia')return;const lit=S.life>0?fl:0;
  const put=(wx,y,mat,o)=>{wx=Math.round(wx);y=Math.round(y);const x=wx-cam;if(x<0||x>=W||y<0||y>=H||wx<0||wx>=RW_)return;const i=y*RW_+wx;const DD=S.life<=0.001,L=RL.Lc[i]*lit+RL.Lw[i]+AMBL()+(DD&&S.pc==='on'?RL.Ls[i]:0),oK=DD?clamp((L-0.03)*6,0,1):1;let lv=clamp(Math.floor(L*4.2+o*0.9*oK+bay(wx,y)*(DD?0.35+0.65*oK:1)),0,5);if(L*4.2<0.25)lv=0;const c=RW[mat][lv],j=(y*W+x)*3;out[j]=c[0];out[j+1]=c[1];out[j+2]=c[2];};
  const sway=(y,u)=>Math.sin(t*0.6+y*0.05)*u*1.4;
  for(const V of PLANT.V)for(let k=1;k<V.length;k++){const [x0,y0,u0]=V[k-1],[x1,y1,u1]=V[k];const a=x0+sway(y0,u0),b=x1+sway(y1,u1),n=Math.max(1,Math.abs(y1-y0),Math.abs(b-a));for(let q=0;q<=n;q++)put(a+(b-a)*q/n,y0+(y1-y0)*q/n,7,0);}
  for(const lf of PLANT.L){const M=lf.shape,h=M.length,w=M[0].length,sw=sway(lf.y,lf.u),old=PIANTA==='viva';
    for(let r=0;r<h;r++)for(let c=0;c<w;c++){if(M[r][c]!=='#')continue;const rr=lf.up&&!old?h-1-r:r,cc=lf.flip<0?w-1-c:c;const edge=(c===0||c===w-1||M[r][c-1]!=='#'||M[r][c+1]!=='#'||r===0||r===h-1);
      let mat=old?(((Math.round(lf.x)*5+Math.round(lf.y)*3)%4===0)?7:22):(lf.var>0.6?7:22),o=edge?-1:(r<2?1:0);
      if(old){o=r===h-1?-2:0;if((r===(h>>1)-1&&c===(w>>1)-1)||(lf.big&&r===(h>>1)&&c===(w>>1)+1))mat=36;}
      else{const marble=hsh(Math.round(lf.x)*7+c,Math.round(lf.y)*5+r)<0.18+lf.var*0.2;if(marble&&!edge)mat=36;}
      put(lf.x-(w>>1)+cc+sw,lf.y-(h>>1)+rr,mat,o);}}}
// dust floating in the candle light
function motesFx(out,t,cam,fl){if(S.life<=0)return;const fx=ROOM.flameX,fy=ROOM.candleTop-8;
  for(let i=0;i<16;i++){const a=hsh(i,3)*6.28,r0=10+hsh(i,7)*34,x=fx+Math.cos(a+t*0.05*(i%3+1))*r0+Math.sin(t*0.3+i)*4,y=fy-10+Math.sin(a+t*0.04)*r0*0.6+Math.cos(t*0.2+i*1.7)*5;
    const d=Math.hypot(x-fx,y-fy),b=Math.max(0,1-d/46)*fl*(0.5+0.5*Math.sin(t*1.3+i*2.1));if(b<0.08)continue;const X=Math.round(x)-cam,Y=Math.round(y);if(X<0||X>=W||Y<0||Y>=H)continue;const j=(Y*W+X)*3;out[j]=Math.min(255,out[j]+150*b);out[j+1]=Math.min(255,out[j+1]+120*b);out[j+2]=Math.min(255,out[j+2]+70*b);}}
// the little clock on the desk has a moving yellow seconds hand
function roomClockFx(out,cam){const d=new Date(),a=(d.getSeconds()+d.getMilliseconds()/1000)/60*2*Math.PI;for(let k=1;k<=9;k++){const X=Math.round(219+Math.sin(a)*k)-cam,Y=Math.round((VOL==='piatti'?237:238+(ROOM.vdy||0))-Math.cos(a)*k);if(X<0||X>=W||Y<0||Y>=H)continue;const j=(Y*W+X)*3;out[j]=230;out[j+1]=190;out[j+2]=50;}}

// real album covers on the two LP sleeves (test build only): the cover pixels take the room light and the palette, like everything else
function coverFx(out,t,cam,fl){if(typeof COVERS==='undefined'||COVERS.length<2)return;const lit=S.life>0?fl:0;
  const R=[[50,-6,182,74,252,COVERS[0]],[51,24,172,104,252,COVERS[1]]];
  for(let y=172;y<=252;y++)for(let x=0;x<W;x++){const wx=x+cam;if(wx<-6||wx>104)continue;const i=y*RW_+wx,m=room.m[i];if(m!==50&&m!==51)continue;const [mm,x0,y0,x1,y1,C]=m===50?R[0]:R[1];
    const u=(wx-x0)/(x1-x0+1),v=(y-y0)/(y1-y0+1),k=((Math.floor(v*C.n))*C.n+Math.floor(u*C.n))*3,L=RL.Lc[i]*lit+RL.Lw[i]+AMBL()+room.o[i]*0.05;
    const f=clamp(Math.floor(L*4.2+bay(wx,y))/4.2,0.08,1.1),b=(bay(wx,y)-0.5)*14;const c=nearest(C.px[k]*f+b,C.px[k+1]*f+b,C.px[k+2]*f+b),j=(y*W+x)*3;out[j]=c[0];out[j+1]=c[1];out[j+2]=c[2];}}
// the light of the screen washes the left of the room, breathes on the keyboard and leaves the right side to the candle; it fades without an edge
function pcShape(Ls,x,y,Lc){const v=1-clamp(Lc/.7,0,1)*.5;if(x>160)Ls*=v*1.1-.1;if(y>258){const k=y-258;Ls+=.17*Math.exp(-(((x-112)/(36+k*.8))**2))/(1+(k/26)**2)*(y>297?.4:1)*v;}return Ls;}
function pcSoft(Ls,Lc,x,y){if(Ls<.03)return false;const v=clamp((Ls/(Ls+Lc+.001)-.34)/.26,0,1)*clamp((Ls-.03)/.06,0,1);return v*v*(3-2*v)>bay(x+2,y+1);}
// it follows what is on the glass: a white window gives more light than the empty desktop. A tube does not tremble to the eye,
// but when the picture changes the current drops for an instant, then it settles. While it starts the glass is almost black
var PCG={v:1,to:1,j:-9,t:0};
pcGlow=(_g=>function(t){const g=_g(t);if(S.pc!=='on'){PCG.j=-9;PCG.v=PCG.to=.26;return S.pc==='boot'?Math.min(g,bootP(t)<.15?.9:.26):0;}const to=PCV.closed?.5:1;if(to!==PCG.to){PCG.to=to;PCG.j=t;}
  PCG.v+=(to-PCG.v)*(1-Math.exp(-clamp(t-PCG.t,0,.1)*12));PCG.t=t;const q=SET.calm?1:t-PCG.j;return g*PCG.v*(q<.07?.66:q<.13?1.1:q<.19?.88:1);})(pcGlow);
