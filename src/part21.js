
// =====================================================================
// part 21. Discs: dust you can see and wipe off with the finger, a dirty disc the Discman refuses,
// the drawer as a real box with four sides, taps that are never lost during the flip
// =====================================================================
askMic=async function(){};   // blowing into the microphone was not reliable: the finger does it
function discCached(r,ang,label,dust){const key=r+'_'+Math.round(ang*8)%50+'_'+label;if(!MB.disc[key])MB.disc[key]=discSprite(r,Math.round(ang*8)/8,label,0);return MB.disc[key];}
const DUST={m:{},R:51,S:103,save:(()=>{try{return JSON.parse(LS('dust','{}'))||{};}catch(e){return {};}})()};
function dustTarget(a){if(prem('dust'))return 0;const sv=DUST.save[a];let c=prem('dustauth')?0.8:0.5;if(sv){c=sv.c;if(sv.day!==DAYKEY())c=Math.min(prem('dustauth')?0.8:0.6,c+0.15);}return c;}
function dustMask(a){if(DUST.m[a])return DUST.m[a];const R=DUST.R,S=DUST.S,m=new Float32Array(S*S),rng=mulberry(31+a*7),G=7,g=[];
  for(let i=0;i<(G+1)*(G+1);i++)g.push(rng());
  const vn=(u,v)=>{const x=u*G,y=v*G,i=Math.min(G-1,Math.floor(x)),j=Math.min(G-1,Math.floor(y)),fx=x-i,fy=y-j,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy),A=g[j*(G+1)+i],B=g[j*(G+1)+i+1],C=g[(j+1)*(G+1)+i],D=g[(j+1)*(G+1)+i+1];return A+(B-A)*sx+(C-A)*sy+(A-B-C+D)*sx*sy;};
  const inDisc=(x,y)=>{const d=Math.hypot(x-R,y-R);return d<=R-1&&d>=R*0.22;};
  for(let y=0;y<S;y++)for(let x=0;x<S;x++)if(inDisc(x,y))m[y*S+x]=clamp(vn(x/S,y/S)*1.5-0.35,0,0.85);
  for(let i=0;i<90;i++){const x=Math.floor(rng()*S),y=Math.floor(rng()*S);if(inDisc(x,y)){m[y*S+x]=1;if(rng()<0.4&&inDisc(x+1,y))m[y*S+x+1]=1;}}
  {const cx=R+(rng()-0.5)*50,cy=R+(rng()-0.5)*50;for(let r=3;r<=13;r+=2)for(let k=0;k<64;k++){const an=k/64*6.283,x=Math.round(cx+Math.cos(an)*r*1.2),y=Math.round(cy+Math.sin(an)*r);if(inDisc(x,y)&&(k+r)%5)m[y*S+x]=Math.max(m[y*S+x],0.75);}}
  {let x=R+(rng()-0.5)*60,y=R+(rng()-0.5)*60,an=rng()*6.28;for(let k=0;k<46;k++){an+=(rng()-0.5)*0.5;x+=Math.cos(an);y+=Math.sin(an);const X=Math.round(x),Y=Math.round(y);if(inDisc(X,Y))m[Y*S+X]=1;}}
  let sum=0,n=0;for(let y=0;y<S;y++)for(let x=0;x<S;x++)if(inDisc(x,y)){sum+=m[y*S+x];n++;}
  const tg=dustTarget(a),k=sum>0?tg/(sum/n):0;for(let i=0;i<m.length;i++)m[i]=m[i]>=1&&tg>0.05?1:clamp(m[i]*k,0,1);
  DUST.m[a]=m;MS.dust[a]=dustCov(a)*14;return m;}
function dustCov(a){const m=DUST.m[a];if(!m)return dustTarget(a);let s=0,n=0;const R=DUST.R,S=DUST.S;for(let y=0;y<S;y+=2)for(let x=0;x<S;x+=2){const d=Math.hypot(x-R,y-R);if(d<=R-1&&d>=R*0.22){s+=m[y*S+x];n++;}}return n?s/n:0;}
function dustSave(a){DUST.save[a]={c:+dustCov(a).toFixed(3),day:DAYKEY()};try{localStorage.setItem('analog.dust',JSON.stringify(DUST.save));}catch(e){}}
function drawDust(out,a,cx,cy){const m=dustMask(a),R=DUST.R,S=DUST.S;for(let y=0;y<S;y++)for(let x=0;x<S;x++){const v=m[y*S+x];if(v<0.03)continue;const X=Math.round(cx-R+x),Y=Math.round(cy-R+y);if(X<0||Y<0||X>=W||Y>=H)continue;
  if(v<1&&bay(X,Y)>v*0.95)continue;const j=(Y*W+X)*3,c=v>=1?[92,84,76]:v>0.7?[132,124,112]:[170,162,148];out[j]=out[j]*0.25+c[0]*0.75;out[j+1]=out[j+1]*0.25+c[1]*0.75;out[j+2]=out[j+2]*0.25+c[2]*0.75;}}
SFX.rub=function(k){if(!AC)return;nz(0.07,1800+Math.random()*900,2600,0.035+0.05*k,2.5);};
SFX.clean=function(){if(!AC)return;tone(1320,1980,0.22,0.03,'sine');tone(1980,2640,0.25,0.02,'sine',AC.currentTime+0.09);buzz(14);};
function wipeAt(a,x0,y0,x1,y1){const m=dustMask(a),R=DUST.R,S=DUST.S,steps=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/2));let got=0;
  for(let s=0;s<=steps;s++){const fx=x0+(x1-x0)*s/steps-90+R,fy=y0+(y1-y0)*s/steps-258+R;for(let y=Math.floor(fy-8);y<=fy+8;y++)for(let x=Math.floor(fx-8);x<=fx+8;x++){if(x<0||y<0||x>=S||y>=S)continue;const d=Math.hypot(x-fx,y-fy);if(d>8)continue;const i=y*S+x,v=m[i];if(v<=0)continue;const nv=Math.max(0,v-0.22*(1-d/8)-(v>=1?0.15:0));got+=v-nv;m[i]=nv;}}
  return got;}
// touching the disc: rubbing cleans it, pulling it up takes it out of the case
cv.addEventListener('pointerdown',e=>{if(S.view!=='music'||S.trans||MS.win)return;const [x,y]=toInt(e);
  if(MS.mode==='flip'){MS.order.push(MS.order.shift());MS.mode='pile';}
  if(MS.mode==='open'&&MS.disc&&Math.hypot(x-90,y-258)<52)MS.rub={x0:x,y0:y,lx:x,ly:y,lift:false,acc:0,lt:0};},true);
cv.addEventListener('pointermove',e=>{const R=MS.rub;if(!R||R.lift||S.view!=='music')return;const [x,y]=toInt(e);
  if(MS.mode==='drag'){MS.mode='open';if(MS.disc)MS.disc.drag=false;}
  if(y<R.y0-30&&y<204){R.lift=true;if(MS.disc){MS.mode='drag';MS.disc.drag=true;MS.disc.x=x;MS.disc.y=y;}return;}
  const a=MS.open;if(a!==null&&dustCov(a)>0){const got=wipeAt(a,R.lx,R.ly,x,y);R.acc+=got;const t=performance.now()/1000;if(got>0.4&&t-R.lt>0.07){R.lt=t;SFX.rub(Math.min(1,got/6));}
    if(dustCov(a)<0.06){const m=DUST.m[a];m.fill(0);MS.cleanT=t;SFX.clean();UI.seen.blow=true;}MS.dust[a]=dustCov(a)*14;}
  R.lx=x;R.ly=y;},true);
cv.addEventListener('pointerup',e=>{if(S.view!=='music')return;const R=MS.rub;MS.rub=null;const [x,y]=toInt(e),t=performance.now()/1000;
  if(R&&!R.lift){if(MS.mode==='drag'){MS.mode='open';if(MS.disc)MS.disc.drag=false;}if(MS.open!==null)dustSave(MS.open);if(P)P.moved=true;return;}
  // a dirty disc in the Discman: it reads ERR, skips and you get it back
  if(MS.mode==='drag'&&MS.disc&&Math.hypot(x-DM.cx,y-DM.cy)<50&&dustCov(MS.disc.a)>0.1){MS.mode='open';MS.disc.drag=false;MS.errT=t;
    if(AC){for(let i=0;i<3;i++)nz(0.05,1500,700,0.22,2,AC.currentTime+0.35+i*0.22);}buzz([20,60,20,60,20]);}},true);
{const _rm=renderMusic;renderMusic=function(t,out){if(MS.rub&&!MS.rub.lift&&MS.mode==='drag'){MS.mode='open';if(MS.disc)MS.disc.drag=false;}
  _rm(t,out);const s=new RGB(W,H,out),o=MS.drawer;
  if(o>0.02)drawerBox(out,s,EDGE+Math.round(o*DRW.span));
  if(drawerOpen()&&MS.open!==null&&MS.disc&&!MS.disc.drag&&(MS.mode==='open'))drawDust(out,MS.open,90,258);
  if(MS.disc&&MS.disc.drag&&MS.mode==='drag')drawDust(out,MS.disc.a,MS.disc.x,MS.disc.y);
  if(MS.cleanT&&t-MS.cleanT<0.7&&MS.mode==='open'){const p=(t-MS.cleanT)/0.7,R=51;for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){const d=Math.hypot(x,y);if(d>R-1||d<R*0.22)continue;const b=x+y-(-2*R+4*R*p);if(Math.abs(b)<5&&bay(x+90,y+258)<0.8){const j=((258+y)*W+90+x)*3;out[j]=255;out[j+1]=252;out[j+2]=240;}}}
  if(MS.errT&&t-MS.errT<2.4){s.fill(108,128,146,137,[24,36,26]);if(Math.floor(t*4)%2)s.txt(114,131,'ERR',[255,130,90]);}
  if(!(o>0.02))underDesk(out,s,t);};}
// the drawer, seen from above while it slides out: two side walls with a lit top edge and an inner face, the dark under the desk around it
function drawerBox(out,s,fy){const top=EDGE;for(let y=top;y<fy;y++){const k=clamp((y-top)/Math.max(1,fy-top),0,1),inner=2+Math.round(k*3);
    for(let x=0;x<W;x++){const j=(y*W+x)*3;
      if(x<DX0-6||x>DX1+6){const v=bay(x,y)*4;out[j]=18+v;out[j+1]=13+v;out[j+2]=12+v;continue;}
      if(x<=DX0-4||x>=DX1+4){const c=(y&7)===0?[128,88,54]:[150,104,66];out[j]=c[0];out[j+1]=c[1];out[j+2]=c[2];continue;}
      if(x<=DX0-4+inner){const g=0.55+0.45*(x-(DX0-4))/inner;out[j]=70*g;out[j+1]=46*g;out[j+2]=30*g;continue;}
      if(x>=DX1+4-inner){const g=0.45+0.3*((DX1+4)-x)/inner;out[j]=86*g;out[j+1]=56*g;out[j+2]=36*g;continue;}}}
  for(let x=DX0-5;x<=DX1+5;x++)for(let y=top;y<top+3;y++){const j=(y*W+x)*3;out[j]*=0.4;out[j+1]*=0.4;out[j+2]*=0.4;}}
// with the drawer shut: the floor under the desk, the two legs and the crossbar, faintly lit
function underDesk(out,s,t){const fy=EDGE+DRW.front+1,lit=S.life>0?flameFlicker(t):0.35;
  for(let y=fy;y<H;y++)for(let x=0;x<W;x++){const j=(y*W+x)*3;let c,L;
    if(y>=322){const d=y-322,row=Math.floor(Math.sqrt(d*6));const edge=Math.floor(Math.sqrt((d+1)*6))!==row;c=edge?[44,30,20]:(row%2?[84,58,38]:[92,64,42]);L=0.35+0.4*lit*(1-d/90);}
    else{c=[30,22,18];L=0.6+0.25*lit*(1-(y-fy)/170);}
    if((x>=6&&x<=12)||(x>=168&&x<=174)){if(y<330){c=[96,64,40];if(x===6||x===168)c=[130,90,56];if(x===12||x===174)c=[58,38,26];L=0.45+0.35*lit;}}
    if(y>=294&&y<=298&&x>12&&x<168){c=y===294?[120,84,52]:[78,52,34];L=0.4+0.3*lit;}
    const v=(bay(x,y)-0.5)*0.22,k=clamp(L+v,0.08,1.2);out[j]=c[0]*k;out[j+1]=c[1]*k;out[j+2]=c[2]*k;}}
// texts
{const _ht=hintText;hintText=function(t){if(S.view==='music'&&!S.trans&&MS.errT&&t-MS.errT<4)return 'Il disco salta, è sporco. Puliscilo col dito';
  const r=_ht(t);if(r&&r.indexOf('Soffia')===0)return 'Strofina il CD col dito per pulirlo';if(r&&r.indexOf('impolverato')>=0)return 'Il CD è impolverato, strofinalo col dito';return r;};}
