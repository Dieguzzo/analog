
// =====================================================================
// part 41. One place for the candle on the computer: it stands on its dish by the clock, a balloon says how much is left
// and lights a new one, and you see it being lit.
// =====================================================================
const CND={t0:-9,from:0,open:false};
SFX.match=()=>{buzz([6,60,14]);if(!AC)return;const t=AC.currentTime;nz(.16,2200,5200,.09,.9);nz(.5,900,380,.06,.6,t+.15);};
const cndP=t=>clamp((t-CND.t0)/(SET.calm?.01:.95),0,1),cndLife=t=>{const p=cndP(t);return p<1?CND.from+(S.life-CND.from)*ease(p):S.life;},cndNew=t=>t-CND.t0<2.6;
function cndRenew(t){CND.from=S.life;CND.t0=t;CND.open=t;renew();PCV.popup=false;SFX.match();S.lastIn=t;}
// wax, wick, a flame that moves and grows when it is lit, the brass dish of the room
function cndTray(s,t){const x=W-49,b=PCF.task+14,w=5,l=cndLife(t),n=Math.max(l>0?1:0,Math.round(9*l)),y=b-n,m=x+2,hot=cndNew(t)&&cndP(t)>.1;
  s.fill(x-3,b+1,x+w+2,b+1,[196,160,90]);s.fill(x-2,b+2,x+w+1,b+2,[120,90,50]);
  s.fill(x,y,x+w-1,b,[236,226,196]);s.fill(x+w-1,y,x+w-1,b,[190,176,146]);if(n>2)s.p(x,y+1,[250,246,226]);
  if(l<=0)return;const k=SET.calm?0:Math.floor(t*6)%3-1,q=hot?1:0;s.p(m,y-1,[60,40,30]);s.fill(m-q,y-3-q,m+q,y-2,[240,140,50]);s.p(m,y-3,[255,240,190]);s.p(m+(k>0?1:0),y-4-q,[255,200,90]);if(hot)s.p(m,y-6,[255,200,90]);}
// lit: the warm light spreads for a moment from the flame on what is around, in dither
function cndGlow(s,x,y,t){const p=(t-CND.t0)/1.5;if(p<0||p>=1||SET.calm)return;const R=26+95*ease(Math.min(1,p*1.6)),a=(1-p)*.75;for(let Y=Math.max(0,Math.floor(y-R));Y<Math.min(H,y+R);Y++)for(let X=Math.max(0,Math.floor(x-R));X<Math.min(W,x+R);X++){const d=Math.hypot(X-x,Y-y)/R;if(d<1&&bay(X,Y)<a*(1-d)*1.3){const j=(Y*W+X)*3,L=(s.d[j]+s.d[j+1]+s.d[j+2])/765;s.d[j]=s.d[j]*.5+75+52*L;s.d[j+1]=s.d[j+1]*.5+42+60*L;s.d[j+2]=s.d[j+2]*.5+15+45*L;}}}
// ---------- the balloon: its tail starts on the left and points at the candle, without covering the flame ----------
const CNB=[46,PCF.task-66,174,PCF.task-9],CNK=[CNB[0]+6,CNB[3]-22,CNB[2]-6,CNB[3]-5];
function drawCandle(s,t){if(!CND.open){cndGlow(s,W-47,PCF.task,t);return;}const nu=cndNew(t),G=[110,100,86];if(!nu&&CND.t0>=CND.open){CND.open=false;return;}
  const [x0,y0,x1,y1]=CNB,Y=[250,244,214],K=[40,34,34];s.dim(x0+3,y0+3,x1+3,y1+3,.55);s.fill(x0+1,y0,x1-1,y1,K);s.fill(x0,y0+1,x1,y1-1,K);s.fill(x0+1,y0+1,x1-1,y1-1,Y);
  for(let i=0;i<8;i++){const a=112+2*i,b=121+i;s.p(a-1,y1+i,K);s.p(b+1,y1+i,K);if(i)s.p(a-2,y1+i,K);s.fill(a,y1+i,b,y1+i,i<8?Y:K);}s.fill(126,y1+8,129,y1+8,K);
  s.txt7(x0+8,y0+7,nu?'Candela nuova':'La tua candela',PW.tx);if(nu)['Si consuma mentre','usi il telefono'].forEach((l,i)=>s.txt7(x0+8,y0+22+i*12,l,G));
  else{s.txt7(x0+8,y0+19,'Ne resta il '+Math.round(cndLife(t)*100)+'%',G);s.bevel(...CNK);const l='Accendine una nuova';s.txt7(Math.round((CNK[0]+CNK[2])/2-tw7(T7(l))/2),CNK[1]+5,l,PW.tx);}cndGlow(s,W-47,PCF.task,t);}
backVisible=(_b=>function(){return S.view==='pc'&&CND.open?false:_b();})(backVisible);hintText=(_h=>function(t){return S.view==='pc'&&CND.open?null:_h(t);})(hintText);
goBack=(_g=>function(){if(S.view==='pc'&&CND.open){CND.open=false;return;}_g();})(goBack);goRoom=(_g=>function(a){CND.open=false;return _g(a);})(goRoom);
// true when the touch was for the candle
function tapCandle(x,y,t){if(CND.open){if(!cndNew(t)&&x>=CNK[0]-2&&x<=CNK[2]+2&&y>=CNK[1]-4&&y<=CNK[3]+4)cndRenew(t);else if(cndNew(t)||x<CNB[0]||x>CNB[2]||y<CNB[1]||y>CNB[3]){CND.open=false;SFX.click();}return true;}
  if(y>=PCF.task-6&&x>=W-62&&x<=W-37&&!PCV.app&&!PCV.settings&&!PCV.upd&&!PCV.burn){PCV.start=false;PCV.st0=null;PCV.popup=false;CND.open=t;SFX.click();return true;}return false;}
Object.assign(EN,{'Candela nuova':'New candle','Riaccendi':'Relight','Riaccendi o rimanda':'Relight or put it off','La tua candela':'Your candle','Accendine una nuova':'Light a new one','Si consuma mentre':'It burns while you','usi il telefono':'use the phone'});
ENRX.unshift([/^Ne resta il (\d+%)$/,'$1 left']);T7CACHE.clear();
