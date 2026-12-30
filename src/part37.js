// =====================================================================
// part 37. The window of an album (hold a case in your hand): the same window as on the computer, with the real cover in full
// quality. The picture arrives as on an old screen, big squares that become smaller and smaller until it is the real one.
// =====================================================================
const CWP={x0:12,x1:167,y0:44,open:.2,steps:[8,16,32,64],each:.17};
// the picture and the key, in the pixels of the game
const cwPic=()=>[16,CWP.y0+17,163,CWP.y0+164];
const cwKey=()=>{const y=CWP.y0+204;return [22,y,157,y+18];};
const cwRect=()=>[CWP.x0,CWP.y0,CWP.x1,cwKey()[3]+9];
const CASEHAND=[20,197,160,319];
function drawWin(out,t){const s=new RGB(W,H,out),w=MS.win,A=ALB[w.a],r=cwRect(),[x0,y0,x1,y1]=r,q=SET.calm?1:clamp((t-w.t0)/CWP.open,0,1);
  if(q<1){boxes(s,CASEHAND,r,ease(q));hideHi();return;}
  const G=[110,100,86],P0=cwPic(),K=cwKey(),X=x0+11,R=x1-11,mid=(l,y,c)=>s.txt7(90-Math.round(tw7(l)/2),y,l,c||PW.tx);
  s.dim(x0+3,y0+3,x1+3,y1+3,.5);s.bevel(x0,y0,x1,y1);tbar7(s,x0+2,y0+2,x1-2,fit7(pxText(A.t7),120));s.bevel(x0+3,y0+16,x1-3,y1-3,true);s.fill(x0+4,y0+17,x1-4,y1-4,PW.hi);
  s.fill(P0[0],P0[3]+1,P0[2],P0[3]+1,PW.sh);s.fill(...P0,PW.face);const y=P0[3]+7,num=[A.y,A.n+(A.n===1?' brano':' brani')].filter(Boolean).join(' · ');
  s.txt7(X-1,y,fit7(pxText(A.a7),R-X),PW.tx);s.txt7(X-1,y+12,num+' · '+A.min+' min',G);
  s.bevel(...K);mid('Apri la custodia',K[1]+6);
  drawHi(t,t-w.t0-(SET.calm?0:CWP.open),w.a,P0);}
// three outlines running from one rectangle to the other, the way windows used to open
function boxes(s,A,B,e){for(const g of [0,.16,.32]){const q=clamp(e-g*(1-e),0,1);outline(s,A.map((v,i)=>v+(B[i]-v)*q),[236,230,210]);}}

// ---------- the picture lives on its own canvas over the game, as sharp as the screen ----------
const hi=document.getElementById('hi'),hctx=hi.getContext('2d');
const HI={a:-1,key:'',full:null,job:null};
function placeHi(R){const r=cv.getBoundingClientRect(),k=r.width/W,d=window.devicePixelRatio||1,l=Math.round((r.left+R[0]*k)*d),t=Math.round((r.top+R[1]*k)*d),w=Math.round((r.left+(R[2]+1)*k)*d)-l,h=Math.round((r.top+(R[3]+1)*k)*d)-t;
  hi.style.left=l/d+'px';hi.style.top=t/d+'px';hi.style.width=w/d+'px';hi.style.height=h/d+'px';if(hi.width!==w||hi.height!==h){hi.width=w;hi.height=h;HI.a=-1;}}
function hiLow(a,n){const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),d=x.createImageData(n,n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=(j*n+i)*4;let r=0,g=0,b=0;for(let m=0;m<16;m++){const q=ALB[a].f((i+(m&3)/4+.125)/n,(j+(m>>2)/4+.125)/n);r+=q[0];g+=q[1];b+=q[2];}d.data[k]=r/16;d.data[k+1]=g/16;d.data[k+2]=b/16;d.data[k+3]=255;}x.putImageData(d,0,0);return c;}
// an invented cover is drawn at the size of the screen, a few rows at a time so nothing stops; a real one is asked to the phone
// the number of an album is longer than a JavaScript number can hold: it travels as text
const coverId=o=>String(o.key||o.id);
function hiStart(a){HI.a=a;HI.key='';HI.full=null;HI.job=null;const o=ALB[a].real;
  if(o){if(ANDROID&&o.art){try{AnalogAndroid.cover(coverId(o));}catch(e){}}return;}
  const w=hi.width,h=hi.height,c=document.createElement('canvas');c.width=w;c.height=h;HI.job={a,c,x:c.getContext('2d'),w,h,y:0};}
function hiWork(){const J=HI.job;if(!J)return;const f=ALB[J.a].f,end=performance.now()+7;do{const n=Math.min(6,J.h-J.y),d=J.x.createImageData(J.w,n);
    for(let y=0;y<n;y++)for(let x=0;x<J.w;x++){let r=0,g=0,b=0;for(let k=0;k<4;k++){const q=f((x+.25+(k&1)*.5)/J.w,(J.y+y+.25+(k>>1)*.5)/J.h);r+=q[0];g+=q[1];b+=q[2];}const i=(y*J.w+x)*4;d.data[i]=r/4;d.data[i+1]=g/4;d.data[i+2]=b/4;d.data[i+3]=255;}
    J.x.putImageData(d,0,J.y);J.y+=n;}while(J.y<J.h&&performance.now()<end);if(J.y>=J.h){HI.full=J.c;HI.job=null;}}
// the phone answers with the cover that is inside the file of the song
window.analogCover=(id,src)=>{const a=HI.a;if(a<0||!ALB[a]||!ALB[a].real||coverId(ALB[a].real)!==String(id)||!src)return;const im=new Image();im.onload=()=>{if(HI.a===a)HI.full=im;};im.src=src;};
function drawHi(t,p,a,R){placeHi(R);if(HI.a!==a)hiStart(a);hiWork();const S_=CWP.steps,i=SET.calm?S_.length:Math.floor(p/CWP.each),full=i>=S_.length&&HI.full,key=full?'full':'s'+Math.min(i,S_.length-1);
  if(key!==HI.key){HI.key=key;hctx.imageSmoothingEnabled=!!full;hctx.imageSmoothingQuality='high';const im=full||hiLow(a,S_[Math.min(i,S_.length-1)]),iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,m=Math.min(iw,ih);hctx.drawImage(im,(iw-m)/2,(ih-m)/2,m,m,0,0,hi.width,hi.height);}
  hi.style.display='block';}
function hideHi(){if(hi.style.display!=='none')hi.style.display='none';}

// ---------- open, close, touch ----------
function closeWin(back){if(!MS.win)return;if(back)MS.winOut=performance.now()/1000;MS.win=null;hideHi();}
function tapWin(x,y){const t=performance.now()/1000,r=cwRect(),K=cwKey();if(t-MS.win.t0<CWP.open)return;
  if(hitClose(x,y,r[2]-2,r[1]+2)){SFX.click();closeWin(true);return;}
  if(x>=K[0]&&x<=K[2]&&y>=K[1]-3&&y<=K[3]+3){SFX.click();closeWin();openCase();}}
// over everything: the walls of the drawer and the desk must not cut it
{const _r=renderMusic;renderMusic=function(t,out){_r(t,out);if(MS.win){drawWin(out,t);return;}
  if(MS.winOut){const q=(t-MS.winOut)/CWP.open;if(q>=1||SET.calm||MS.front===null)MS.winOut=null;else boxes(new RGB(W,H,out),cwRect(),CASEHAND,ease(q));}};}
goBack=(_g=>function(){if(S.view==='music'&&!S.trans&&MS.win){SFX.click();closeWin(true);return;}_g();})(goBack);
backVisible=(_b=>()=>S.view==='music'&&MS.win?false:_b())(backVisible);
Object.assign(EN,{'Apri la custodia':'Open the case'});T7CACHE=new Map();
