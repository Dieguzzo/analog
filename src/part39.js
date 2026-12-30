
// =====================================================================
// part 39. The CDs have a weight: shake the phone and they slide in the drawer and knock on its walls;
// when you browse, the case that leaves drags the one under it and the others settle one after the other.
// They stay as they fell: only the case that your hand takes or turns over goes back straight. (Chosen by Diego)
// =====================================================================
// for every case how far it is from its place (px, radians) and how fast it goes. The walls are 19 px away on each side
const CDP={m:{},t:0,ax:0,ay:0,at:-9,snd:0,o:0,side:19};
const cdOf=a=>CDP.m[a]||(CDP.m[a]={x:0,y:0,r:0,vx:0,vy:0,vr:0});
SFX.cdHit=(v,wood)=>{const t=performance.now()/1000;if(t-CDP.snd<.035)return;CDP.snd=t;const k=clamp(v/420,.12,1);buzz(Math.round(4+10*k));if(!AC)return;
  if(wood)nz(.05,420,190,.16*k,1);nz(.03,2700+Math.random()*900,1500,.1*k,1.6);nz(.018,5200,3800,.035*k,2);};
// the push of the phone, in m/s2, x to the right and y up on the screen; the cases stay behind, so they go the other way
function cdShake(ax,ay){const t=performance.now()/1000;CDP.ax=ax;CDP.ay=ay;CDP.at=t;}
{const G=[0,0,0];let n=0;addEventListener('devicemotion',e=>{if(S.view!=='music'||S.trans)return;const a=e.acceleration,g=e.accelerationIncludingGravity;let x,y;
  if(a&&a.x!==null&&a.x!==undefined&&a.y!==null){x=a.x;y=a.y;}
  else if(g&&g.x!==null&&g.x!==undefined){if(!n++){G[0]=g.x;G[1]=g.y;}G[0]+=(g.x-G[0])*.1;G[1]+=(g.y-G[1])*.1;x=g.x-G[0];y=g.y-G[1];}else return;cdShake(x,y);});}
function cdTick(t){const dt=clamp(t-CDP.t,0,.05);CDP.t=t;if(!dt)return;const ord=MS.order.slice(0,6),last=ord.length-1,held=MS.hand?MS.hand.a:MS.open;
  let ax=0,ay=0;if(t-CDP.at<.12){ax=CDP.ax;ay=CDP.ay;}
  // closed drawer: you only hear them
  if(MS.drawer<.3){if(Math.hypot(ax,ay)>9&&t-CDP.snd>.13){CDP.snd=t;buzz(6);nz(.05,360,170,.12,1);nz(.03,1300,800,.04,1);}CDP.o=MS.drawer;return;}
  if(SET.calm||reduce){CDP.m={};CDP.o=MS.drawer;return;}
  // the drawer stops, the cases go on a little
  const dv=(MS.drawer-CDP.o)/dt;CDP.o=MS.drawer;const jerk=clamp(dv-(CDP.dv||0),-3,3);CDP.dv=dv;
  let live=false;const loud=[0,0];
  if(MS.hand&&MS.hand.k>=1||MS.open!==null)CDP.m[held]=undefined; // you put it back straight
  ord.forEach((a,p)=>{if(a===held)return;const c=cdOf(a),grip=3.2+p*1.5; // under the weight of the others you slip later
    const push=(f,k)=>Math.abs(f)>grip?-Math.sign(f)*(Math.abs(f)-grip*.55)*k:0;
    c.vx+=push(ax,260)*dt*(1-p*.07);c.vy-=push(ay,70)*dt*(1-p*.05);c.vy-=jerk*9*(1-p*.1);c.vr+=push(ax,1)*dt*((a%3)-1)*.71;
    const F=640,fr=(v,f)=>Math.abs(v)<=f*dt?0:v-Math.sign(v)*f*dt;
    c.vx=fr(c.vx,F);c.vy=fr(c.vy,F*.8);c.vr*=Math.exp(-dt*7);
    c.x+=c.vx*dt;c.y+=c.vy*dt;c.r=clamp(c.r+c.vr*dt,-.085,.085);
    // walls: left and right, the front below; above there is the desk
    const L=CDP.side-Math.abs(Math.sin(c.r))*42,dn=6,up=-5;
    if(Math.abs(c.x)>L){const s=Math.sign(c.x),v=Math.abs(c.vx);c.x=s*L;if(c.vx*s>0){if(v>40)loud[1]=Math.max(loud[1],v);c.vx*=-.34;c.vr-=s*v*.0021*((a%2)?1:-1);}}
    if(c.y>dn||c.y<up){const v=Math.abs(c.vy);if(v>34)loud[c.y>dn&&p===last?1:0]=Math.max(loud[c.y>dn&&p===last?1:0],v);c.y=clamp(c.y,up,dn);c.vy*=-.3;}
    if(c.vx||c.vy||Math.abs(c.vr)>.01)live=true;});
  // two cases in a row that rub hard click on each other
  if(Math.max(...loud)>0)SFX.cdHit(Math.max(...loud),loud[1]>=loud[0]);
  if(live)S.lastIn=t;}
// where a case is drawn: its place, the climb after the ones above have left (one after the other, with a small bounce), its slide
const outBack=x=>{const q=x-1,s=1.15;return 1+(s+1)*q*q*q+s*q*q;};
function cdPos(a,p,last,t){let off=0;for(const f of MS.fly){const u=(t-f.t)/f.d;off+=1-(SET.calm?ease(clamp((u-.5)/.5,0,1)):outBack(clamp((u-.36-p*.055)/.36,0,1)));}
  const y=EDGE-12+Math.min(last,p+off)*11+CH/2,c=CDP.m[a]||{x:0,y:0,r:0};return [90+MS.slide*(1+p*.15)+c.x,y+c.y,c.r];}
// the case turned by a few degrees, still pixel by pixel
function blitTurn(buf,spr,cx,cy,sc,tilt,shadow,clipOver,rot){if(!rot)return blit(buf,spr,cx,cy,sc,tilt,shadow,clipOver);
  const w=CW*sc,h=CH*sc*(1-.16*tilt),ins=tilt*w*.08,c=Math.cos(rot),n=Math.sin(rot),ex=Math.ceil(w/2*c+h/2*Math.abs(n))+1,ey=Math.ceil(h/2*c+w/2*Math.abs(n))+1,sw=spr.w,sh=spr.h;
  const at=(x,y)=>{const X=(x-cx)*c+(y-cy)*n,Y=(y-cy)*c-(x-cx)*n,v=(Y+h/2)/h;if(v<0||v>=1)return -1;const q=w/2-ins*(1-v),u=(X+q)/(2*q);return u<0||u>=1?-1:(Math.floor(v*sh)*sw+Math.floor(u*sw))*4;};
  const x0=Math.max(0,Math.floor(cx-ex)),x1=Math.min(W-1,Math.ceil(cx+ex)),y0=Math.max(0,Math.floor(cy-ey)),y1=Math.min(H-1,Math.ceil(cy+ey));
  if(shadow)for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(at(x,y)<0)continue;const X=x+shadow,Y=y+shadow+2;if(X>=W||Y>=H||bay(X,Y)>.7)continue;const j=(Y*W+X)*3;buf[j]=buf[j]*.45+6;buf[j+1]=buf[j+1]*.45+5;buf[j+2]=buf[j+2]*.45+7;}
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(clipOver&&OVER(x,y))continue;const k=at(x,y);if(k<0||!spr.d[k+3])continue;const j=(y*W+x)*3;buf[j]=spr.d[k];buf[j+1]=spr.d[k+1];buf[j+2]=spr.d[k+2];}}
// the case on its way out, over the wall of the drawer
function cdFly(f,t){const u=clamp((t-f.t)/f.d/FLYOUT,0,1),v=clamp((u-.2)/.8,0,1)**1.8,L=ease(clamp(u/.42,0,1));return {x:172*v,y:24*L-10*v,r:.2*ease(v),L};}
function cdLeave(a){const n=MS.order[0],c=n!==undefined&&cdOf(n);if(c&&!SET.calm&&!reduce){c.vx+=48;c.vr+=.12;}CDP.m[a]=undefined;} // the one under is dragged along a little
