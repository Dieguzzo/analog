// ---------- room lighting ----------
const S={pc:'off',pcT0:0,view:'door',camX:60,vx:0,life:0.75,focus:null,focusT:0,t0:performance.now(),playing:false,album:null,trans:null,tilt:0};
let room,RL={};
function prepRoom(force){
  room=buildRoom(S.life);if(!force&&RL.fy!==undefined&&Math.abs((ROOM.candleTop-8)-RL.fy)<3)return;const n=RW_*H;RL.Lc=new Float32Array(n);RL.Ls=new Float32Array(n);RL.Lw=new Float32Array(n);
  const fx=ROOM.flameX,fy=ROOM.candleTop-8;RL.fx=fx;RL.fy=fy;
  const occ=[[68,128,168,236],[204,219,234,254],[45,221,57,253],[262,192,298,253],[238,222,250,253],[30,176,108,252],[100,237,136,255]];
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
    const dx=Math.max(79-x,x-158,0),dy=Math.max(139-y,y-211,0);let Ls=0.5/(1+(Math.hypot(dx,dy)/22)**2);if(y<129)Ls*=0.6;const m=room.m[i];if(m===10||m===11)Ls*=0.15;RL.Ls[i]=Ls;
    const dw=Math.hypot(x-131,(y-70)*0.8);RL.Lw[i]=(night?0.17:0.95)/(1+(dw/(night?80:125))**2)*(y>297?0.35:1);
  }}
function flameFlicker(t){return 0.93+0.04*Math.sin(t*7.1)+0.03*Math.sin(t*13.3+1.7);}
function renderRoom(t,out){
  const fl=flameFlicker(t),cam=Math.round(S.camX),F=S.focus,ft=ease(S.focusT),dead=S.life<=0.001;const PG=pcGlow(t);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const wx=x+cam,i=y*RW_+wx,m=room.m[i],j=(y*W+x)*3;
    if(!m){out[j]=DARK[0];out[j+1]=DARK[1];out[j+2]=DARK[2];continue;}
    let Lc=dead?0:RL.Lc[i]*fl,Ls=RL.Ls[i]*PG,L=Lc+Ls+RL.Lw[i]+0.085;
    if(F&&ft>0){const sp=clamp(1.25-Math.hypot(wx-F.x,(y-F.y)*0.85)/F.r,0,1);L=L*(1-0.82*ft)+sp*0.75*ft;Ls*=(1-0.6*ft);}
    let lv;
    if(m===14){lv=clamp(Math.floor(4.6-(y-ROOM.candleTop)/9+bay(wx,y)+room.o[i]*0.9),1,4);if(dead)lv=1;}
    else{lv=Math.floor(L*4.2+room.o[i]*0.9+bay(wx,y));lv=clamp(lv,0,5);if(L*4.2<0.25)lv=0;}
    const c=(Ls>Lc*0.9&&Ls>0.05?RC:RW)[m][lv];if(RL.day){const w=RL.Lw[i]/(RL.Lw[i]+Lc+0.05);out[j]=c[0]*(1-0.1*w);out[j+1]=c[1]*(1-0.02*w);out[j+2]=Math.min(255,c[2]*(1+0.12*w));}else{out[j]=c[0];out[j+1]=c[1];out[j+2]=c[2];}}
  // emissives
  const P=(wx,y,c)=>{const x=wx-cam;if(x>=0&&x<W&&y>=0&&y<H){const j=(y*W+x)*3;out[j]=c[0];out[j+1]=c[1];out[j+2]=c[2];}};
  if(!dead){const ft2=ROOM.candleTop,fx=ROOM.flameX,sway=Math.round(Math.sin(t*3.3)*0.6);
    const fl3=[[0,-9,[255,200,90]],[0,-8,[255,236,160]],[-1,-7,[255,200,90]],[0,-7,[255,250,220]],[1,-7,[255,236,160]],[-1,-6,[255,236,160]],[0,-6,[255,250,220]],[1,-6,[255,236,160]],[-1,-5,[255,200,90]],[0,-5,[255,236,160]],[1,-5,[255,200,90]],[0,-4,[240,140,50]],[1,-4,[240,140,50]],[0,-3,[255,200,90]]];
    const flare=S.flareT&&t-S.flareT<0.6?Math.round(3*Math.sin((t-S.flareT)/0.6*Math.PI)):0;
    for(const [dx,dy,c] of fl3)P(fx+dx+(dy<-6?sway:0),ft2+dy-(dy<-5?flare:0),c);if(flare)for(let k=0;k<flare;k++)P(fx,ft2-9-k,[255,236,160]);}
  // pending wax drips, one after the other, on the side of the candle
  if(S.drips>0){if(!S.dripT)S.dripT=t;const p=(t-S.dripT)/1.1;if(p>=1){S.drips--;S.dripT=S.drips>0?t:0;}else{const y=Math.round(ROOM.candleTop+2+p*(250-ROOM.candleTop));P(195,y,[232,222,196]);P(195,y-1,[214,204,180]);}}
  P(ROOM.flameX,ROOM.candleTop-2,[40,30,30]);P(ROOM.flameX,ROOM.candleTop-1,[40,30,30]);
  {const c=S.pc==='on'?[120,255,120]:S.pc==='boot'?[255,220,120]:(Math.sin(t*2.2)>0?[230,150,40]:[120,70,20]);for(let y=224;y<228;y++)for(let x=150;x<154;x++)P(x,y,c);}
  if(S.playing){P(38,247,[120,255,120]);P(39,247,[120,255,120]);}
  if(isNight()){for(const [x,y] of [[86,20],[100,44],[150,12],[172,34],[92,100],[178,112],[112,88],[162,56],[142,122],[120,30]])P(x,y,[200,200,230]);moonFx(P,t);}{const PB=(wx,y,c,a)=>{const x=wx-cam;if(x>=0&&x<W&&y>=0&&y<H){const j=(y*W+x)*3;out[j]=out[j]*(1-a)+c[0]*a;out[j+1]=out[j+1]*(1-a)+c[1]*a;out[j+2]=out[j+2]*(1-a)+c[2]*a;}};cloudsFx(P,t,PB);weatherFx(P,PB,t,cam);}
  hourglassOverlay(t,P);
  // PC screen: off (standby), booting, on
  const os=pcScreen(t,F&&F.id==='pc'&&ft>0.6);const dimS=(F&&F.id!=='pc'&&ft>0)?(1-0.55*ft):1;
  for(let y=0;y<73;y++)for(let x=0;x<79;x++){const j=(y*79+x)*3;const v=(S.pc==='off'?1:(y&1?0.9:1)*(1-0.35*(((x-39.5)/39.5)**2+((y-36.5)/36.5)**2)/2))*dimS;
    P(79+x,139+y,[os.d[j]*v,os.d[j+1]*v,os.d[j+2]*v]);}
  plantFx(out,t,cam,fl);motesFx(out,t,cam,fl);roomClockFx(out,cam);phonesFx(out,t,cam,fl);chairFx(out,t,cam,fl);
  if(dead)toD(out,1);
}
function toD(out,amt){for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(bay(x,y)>=amt)continue;const j=(y*W+x)*3,l=(out[j]*.3+out[j+1]*.55+out[j+2]*.15)/255;
  const on=l*1.35>bay(x,y)*0.999+0.12;out[j]=on?238:22;out[j+1]=on?226:18;out[j+2]=on?198:26;}}
const RFOCUS={pc:{x:118,y:178,r:64},clock:{x:219,y:237,r:30},candle:{x:188,y:228,r:30},window:{x:131,y:70,r:60},board:{x:270,y:105,r:42},hourglass:{x:51,y:237,r:24},apps:{x:42,y:110,r:32}};
function hitRoom(wx,y){
  const R=(a,b,c,d)=>wx>=a&&wx<=c&&y>=b&&y<=d;
  if(R(6,236,46,256)||R(2,295,64,325))return 'music';
  if(R(68,128,168,256))return 'pc';
  if(R(200,215,238,256))return 'clock';
  if(R(176,190,200,260))return 'candle';
  if(R(84,20,156,98))return 'window';
  if(R(246,60,294,150))return 'board';
  if(R(44,220,58,254))return 'hourglass';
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
    const edge=(y===top||(y<top+12&&dx>=46-12+r-1));let c=[22,18,20];if((x+y)%4===0)c=[30,24,26];if(edge)c=[70+60*lit,46+34*lit,30+16*lit];else if(y<top+3)c=[40,30,28];
    const j=(y*W+x)*3;out[j]=c[0];out[j+1]=c[1];out[j+2]=c[2];}
  for(let y=top+18;y<H;y+=10)for(let x=cx-38;x<=cx+38;x+=2){if(x<0||x>=W)continue;const j=(y*W+x)*3;out[j]=16;out[j+1]=13;out[j+2]=15;}}

// the headphones hang straight from the desk edge by their cord and turn slowly on themselves (vertical axis): the light slides over the pads
const PH={};
function phonesFx(out,t,cam,fl){const lit=S.life>0?fl:0,phi=0.45*Math.sin(t*0.55)+(S.tilt||0)*0.5,c=Math.cos(phi),sn=Math.sin(phi);
  const px=76-cam,py=298,L=22;const P=(x,y,col)=>{x=Math.round(x);y=Math.round(y);if(x<0||x>=W||y<0||y>=H)return;const j=(y*W+x)*3;out[j]=col[0];out[j+1]=col[1];out[j+2]=col[2];};
  const cord=[26,22,22],band=[120+40*lit,118+40*lit,112+30*lit],cup=[30,26,26];for(let k=0;k<=L;k++){P(px,py+k,cord);P(px+1,py+k,cord);P(px+2,py+k,[16,13,13]);}
  const cups=[-1,1].map(side=>({side,x:px+side*9*c,depth:side*sn})).sort((a,b)=>a.depth-b.depth);
  {const ox=Math.round(4+3*sn),oy=3;for(let y=py+L+2;y<=py+L+34;y++)for(let x=px-16;x<=px+18;x++){const dx=(x-px-ox)/(10*Math.abs(c)+5),dy=(y-(py+L+14+oy))/14;if(dx*dx+dy*dy>1||bay(x,y)>0.6)continue;if(x<0||x>=W||y<0||y>=H)continue;const j=(y*W+x)*3;out[j]*=0.55;out[j+1]*=0.55;out[j+2]*=0.6;}}
  for(let a=0;a<=180;a+=2){const an=a*Math.PI/180;P(px+Math.cos(an)*12*c,py+L+20+Math.sin(an)*12,band);}
  for(const q of cups){for(let k=0;k<=8;k++)P(px+(q.x-px)*k/8,py+L+k*0.6,cord);
    const w=Math.max(2,Math.round(6*(0.55+0.45*Math.abs(c)))),lf=0.75+0.35*(q.depth+1)/2*(0.6+0.4*lit);
    for(let dy=-9;dy<=9;dy++)for(let dx=-w;dx<=w;dx++){const d=(dx/w)**2+(dy/9)**2;if(d>1)continue;const side=(dx*q.side*c<0)?0.8:1;const base=(dx+dy)&1?[150,64,34]:[118,48,26];P(q.x+dx,py+L+12+dy,base.map(v=>Math.min(255,v*lf*side+20*lit)));}
    const ex=q.x-q.side*Math.round(w*0.55);for(let dy=-4;dy<=4;dy++){P(ex,py+L+12+dy,cup);}}}

// clouds behind the window. Three styles to compare (?nuvole=): pittorico (painterly, chunky clusters with lit edges, like Diego's reference),
// velato (soft layered bands, Mark Ferrari-like, with a halo around the moon), cartoon (puffy, flat bottom, three tones)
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
  const lx=night?MOON.x:150,ly=night?MOON.y:10,vel=CLOUDMODE==='velato',drift=t*(vel?0.5:0.9),k=vel?[0.016,0.05]:[0.02,0.03],thr=(vel?0.44:0.46)+WX.thrAdd,rng=vel?0.22:0.26;
  for(let Y=0;Y<=140;Y+=2)for(let X=76;X<=186;X+=2){if(!glass(X,Y))continue;const wx=X+drift;
    const d=fbm(wx*k[0],Y*k[1]+3);if(d<=thr-0.03)continue;const b=bay(X>>1,Y>>1);
    if(d<=thr){if(b>(d-(thr-0.03))/0.03*0.5)continue;}
    const v=clamp((d-thr)/rng,0,0.999),dl=fbm((wx+(lx-X)*0.08)*k[0],(Y+(ly-Y)*0.08)*k[1]+3),rim=d-dl;
    let c;if(rim>0.028)c=HI[rim>0.05?1:0];else{const f=v*(TN.length-1)+b*0.9-0.45;c=TN[clamp(Math.round(f),0,TN.length-1)];}
    const al=clamp(0.35+v*0.9,0.35,0.92);for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++){const xx=X+dx,yy=Y+dy;if(xx<=186&&yy<=140&&glass(xx,yy))PB(xx,yy,c,al);}}}

// the moon: big, with its real phase today (new moon reference 6 Jan 2000 18:14 UTC, synodic month 29.53 days). Clouds pass in front
const LUNA=(()=>{try{const m=location.search.match(/luna=(piena|crescente|grande|vera)/);return m?m[1]:'vera';}catch(e){return 'vera';}})();
const MOON={x:112,y:26,r:12};
const moonPhase=()=>{const d=(Date.now()-Date.UTC(2000,0,6,18,14))/86400000;return ((d/29.530588)%1+1)%1;}; // 0 new, 0.5 full
function moonFx(P,t){const {x:cx,y:cy,r}=MOON,glass=(X,Y)=>room.m[Y*RW_+X]===24;const ph=LUNA==='piena'?0.5:LUNA==='crescente'?0.18:moonPhase(),k=Math.cos(2*Math.PI*ph);
  for(let y=cy-r-14;y<=cy+r+14;y++)for(let x=cx-r-14;x<=cx+r+14;x++){if(x<76||x>186||y<0||y>140||!glass(x,y))continue;const d=Math.hypot(x-cx,y-cy);
    if(d>r){if(d<r+14&&bay(x,y)<(1-(d-r)/14)*0.5*Math.min(1,Math.abs(ph-0)*4)*(1-Math.abs(k)*0.3))P(x,y,[44,52,88]);continue;}
    const nx=(x-cx)/r,ny=(y-cy)/r,lim=k*Math.sqrt(Math.max(0,1-ny*ny));const lit=ph<0.5?nx>lim:nx<-lim;
    const lam=0.75+0.25*(-nx*0.5-ny*0.4);let c=lit?[236*lam,230*lam,204*lam]:[34,38,62];
    for(const [mx,my,mr] of [[-0.3,-0.2,0.22],[0.25,0.15,0.18],[-0.05,0.4,0.14],[0.35,-0.35,0.1]])if(Math.hypot(nx-mx,ny-my)<mr)c=c.map(v=>v*0.85);
    P(x,y,c);}}
// real weather (open-meteo, no key): cloud cover moves the cloud amount, rain and snow fall behind the glass, fog veils it. ?meteo=sereno|nuvoloso|pioggia|neve|nebbia to force it
const WX={code:2,cover:40,thrAdd:0.0,kind:'nuvole'};
(function(){const set=(code,cover)=>{WX.code=code;WX.cover=cover;WX.thrAdd=0.12-cover/100*0.24;WX.kind=[51,53,55,56,57,61,63,65,66,67,80,81,82,95,96,99].includes(code)?'pioggia':[71,73,75,77,85,86].includes(code)?'neve':[45,48].includes(code)?'nebbia':'nuvole';};
  let force=null;try{const m=location.search.match(/meteo=(sereno|nuvoloso|pioggia|neve|nebbia)/);force=m&&m[1];}catch(e){}
  if(force){set({sereno:0,nuvoloso:3,pioggia:63,neve:73,nebbia:45}[force],{sereno:5,nuvoloso:85,pioggia:95,neve:90,nebbia:100}[force]);return;}
  set(2,40);const go=(lat,lon)=>{try{fetch('https://api.open-meteo.com/v1/forecast?latitude='+lat+'&longitude='+lon+'&current=weather_code,cloud_cover').then(r=>r.json()).then(j=>{if(j&&j.current)set(j.current.weather_code,j.current.cloud_cover);}).catch(()=>{});}catch(e){}};
  go(45.4642,9.19);try{if(navigator.geolocation&&location.protocol==='https:')navigator.geolocation.getCurrentPosition(p=>go(p.coords.latitude,p.coords.longitude),()=>{},{timeout:8000,maximumAge:3600000});}catch(e){}})();
function weatherFx(P,PB,t,cam){const glass=(X,Y)=>{const m=room.m[Y*RW_+X];return m===24||m===21;};
  if(WX.kind==='pioggia'){for(let i=0;i<70;i++){const x0=76+((i*37)%111),sp=90+(i%5)*12,y=((t*sp+i*53)%170)-15,x=Math.round(x0-y*0.12);for(let k=0;k<5;k++){const yy=Math.round(y)+k,xx=x-Math.round(k*0.12);if(xx>=76&&xx<=186&&yy>=0&&yy<=140&&glass(xx,yy))PB(xx,yy,[170,180,200],0.35);}}
    for(let i=0;i<14;i++){const x=78+((i*53)%106),y=((i*29+Math.floor(t*0.5+i)*41)%130)+4;if(glass(x,y)){PB(x,y,[200,210,230],0.6);PB(x,y+1,[120,130,160],0.4);}}}
  else if(WX.kind==='neve'){for(let i=0;i<55;i++){const x0=76+((i*41)%111),sp=10+(i%4)*4,y=((t*sp+i*47)%160)-10,x=Math.round(x0+Math.sin(t*0.8+i)*3);const Y=Math.round(y);if(x>=76&&x<=186&&Y>=0&&Y<=140&&glass(x,Y))PB(x,Y,[236,240,250],0.85);}}
  else if(WX.kind==='nebbia'){for(let y=0;y<=140;y++)for(let x=76;x<=186;x++)if(glass(x,y)&&bay(x,y)<0.55)PB(x,y,[150,156,170],0.5);}}

// trailing pothos: heart-shaped leaves (tip down), three greens + cream marbling, lit by the real room light, vine tips sway slowly
const LEAF_B=[".##..##.","########","########","########",".######.","..####..","...##..."],LEAF_S=[".##.##.","#######","#######",".#####.","..###..","...#..."];
const PLANT=(()=>{const L=[];const rnd=(i)=>hsh(i*13+7,i*31+3);
  const vine=(x0,y0,len,bend,seed)=>{let px=x0,py=y0;const pts=[];for(let k=0;k<=len;k+=2){const u=k/len,x=x0+Math.sin(u*2.4+seed)*bend-u*2,y=y0+k;pts.push([x,y,u]);}
    pts.forEach(([x,y,u],k)=>{if(k%3===1){const side=(k/3|0)%2?1:-1;L.push({x:x+side*4,y,big:rnd(k+seed*10)>0.35,flip:side,u,var:rnd(k*3+seed)});}});return pts;};
  const V=[vine(7,118,68,3,0.3),vine(14,118,46,2.5,1.7),vine(10,118,28,2,3.1)];
  for(const [x,y,b] of [[10,100,1],[3,103,1],[17,102,1],[11,93,0],[5,96,0],[16,95,0],[9,106,1]])L.push({x,y,big:!!b,flip:x<10?-1:1,u:0,up:true,var:hsh(x,y)});
  return {V,L};})();
function plantFx(out,t,cam,fl){const lit=S.life>0?fl:0;
  const put=(wx,y,mat,o)=>{wx=Math.round(wx);y=Math.round(y);const x=wx-cam;if(x<0||x>=W||y<0||y>=H||wx<0||wx>=RW_)return;const i=y*RW_+wx;const L=RL.Lc[i]*lit+RL.Lw[i]+0.085;let lv=clamp(Math.floor(L*4.2+o*0.9+bay(wx,y))+1,0,5);const c=RW[mat][lv],j=(y*W+x)*3;out[j]=c[0];out[j+1]=c[1];out[j+2]=c[2];};
  for(const V of PLANT.V)for(let k=1;k<V.length;k++){const [x0,y0,u0]=V[k-1],[x1,y1,u1]=V[k];const s0=Math.sin(t*0.6+y0*0.05)*u0*1.5,s1=Math.sin(t*0.6+y1*0.05)*u1*1.5;const n=Math.max(1,Math.abs(y1-y0));for(let q=0;q<=n;q++)put(x0+s0+(x1+s1-x0-s0)*q/n,y0+(y1-y0)*q/n,7,0);}
  for(const lf of PLANT.L){const M=lf.big?LEAF_B:LEAF_S,h=M.length,w=M[0].length,sw=Math.sin(t*0.6+lf.y*0.05)*lf.u*1.5;
    for(let r=0;r<h;r++)for(let c=0;c<w;c++){if(M[r][c]!=='#')continue;const rr=lf.up?h-1-r:r,cc=lf.flip<0?w-1-c:c;const edge=(c===0||c===w-1||M[r][c-1]!=='#'||M[r][c+1]!=='#'||r===0);
      const mid=c===(w>>1);const marble=hsh(Math.round(lf.x)*7+c,Math.round(lf.y)*5+r)<0.22+lf.var*0.25;
      const skew=Math.round((r-h/2)*lf.flip*0.35*(lf.up?-1:1));put(lf.x-(w>>1)+cc+sw+skew,lf.y-1+rr,marble&&!edge?36:(edge?7:(lf.var>0.6?7:22)),edge?-1:mid?2:(r<2?1:0));}}}
// dust floating in the candle light
function motesFx(out,t,cam,fl){if(S.life<=0)return;const fx=ROOM.flameX,fy=ROOM.candleTop-8;
  for(let i=0;i<16;i++){const a=hsh(i,3)*6.28,r0=10+hsh(i,7)*34,x=fx+Math.cos(a+t*0.05*(i%3+1))*r0+Math.sin(t*0.3+i)*4,y=fy-10+Math.sin(a+t*0.04)*r0*0.6+Math.cos(t*0.2+i*1.7)*5;
    const d=Math.hypot(x-fx,y-fy),b=Math.max(0,1-d/46)*fl*(0.5+0.5*Math.sin(t*1.3+i*2.1));if(b<0.08)continue;const X=Math.round(x)-cam,Y=Math.round(y);if(X<0||X>=W||Y<0||Y>=H)continue;const j=(Y*W+X)*3;out[j]=Math.min(255,out[j]+150*b);out[j+1]=Math.min(255,out[j+1]+120*b);out[j+2]=Math.min(255,out[j+2]+70*b);}}
// the little clock on the desk has a moving yellow seconds hand
function roomClockFx(out,cam){const d=new Date(),a=(d.getSeconds()+d.getMilliseconds()/1000)/60*2*Math.PI;for(let k=1;k<=9;k++){const X=Math.round(219+Math.sin(a)*k)-cam,Y=Math.round(237-Math.cos(a)*k);if(X<0||X>=W||Y<0||Y>=H)continue;const j=(Y*W+X)*3;out[j]=230;out[j+1]=190;out[j+2]=50;}}
