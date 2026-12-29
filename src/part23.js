
// =====================================================================
// part 23. The hourglass up close is the hourglass of the room: round wooden caps, two thin dark rods,
// a conical glass, the same materials, ramps and dither, lit by the candle on its right. No display:
// the time is the sand; the minutes are paper tags on the desk.
// =====================================================================
const HG2={cx:90,top:62,bot:284,neck:173,R:40};
function hgW2(y){const H2=HG2,d=Math.abs(y-H2.neck)/((H2.bot-H2.top)/2-14);return clamp(3+33*Math.pow(Math.min(1,d),1.25)-(d>0.9?(d-0.9)*60:0),2,36);}
let HGBG=null;
function hgBackground(){const r=new M(W,H);for(let y=0;y<296;y++)for(let x=0;x<W;x++)r.set(x,y,(x>>2)%2?1:2,0);
  r.rect(0,296,W-1,H-1,3);r.orow(0,W-1,296,2);r.orow(0,W-1,297,1);for(let y=300;y<H;y+=7)for(let x=0;x<W;x++)if(((x*3+y*5)>>3)%5===0)r.set(x,y,null,-1);
  for(let x=0;x<W;x++)r.set(x,295,19,-2);HGBG=r;}
function hgMap(p,run,t){const r=new M(W,H),{cx,top,bot,neck,R}=HG2;
  // rods
  for(const x of [cx-R+4,cx+R-4])for(let y=top+10;y<=bot-6;y++){r.set(x,y,42,x<cx?1:-1);r.set(x+1,y,42,x<cx?0:-2);}
  // glass, conical like the one in the room
  for(let y=top+16;y<=bot-14;y++){const w=Math.round(hgW2(y));for(let x=cx-w;x<=cx+w;x++)r.set(x,y,47,x===cx-w?2:x===cx+w?-2:0);}
  // sand: the top bulb empties, the bottom fills as a mound, a thread falls while it runs
  const topSpan=neck-(top+20),botSpan=(bot-16)-(neck+6),topH=Math.round(topSpan*0.62*(1-p)),botH=Math.round(botSpan*0.62*p);
  for(let y=neck-topH;y<=neck;y++){const w=Math.round(hgW2(y))-2;for(let x=cx-w;x<=cx+w;x++){const dip=run?Math.max(0,7-Math.abs(x-cx)*0.4):0;if(y<neck-topH+dip)continue;r.set(x,y,48,x===cx-w?1:0);}}
  for(let y=bot-16-botH-8;y<=bot-16;y++){const w=Math.round(hgW2(y))-2;for(let x=cx-w;x<=cx+w;x++){const peak=bot-16-botH-Math.max(0,9-Math.abs(x-cx)*0.35)*(p>0.04?1:0);if(y<peak)continue;r.set(x,y,48,y===Math.ceil(peak)?1:0);}}
  if(run&&p<1)for(let y=neck+1;y<bot-16-botH-4;y++)if((y+Math.floor(t*40))%3)r.set(cx,y,48,1);
  // glints on the glass
  for(let y=top+24;y<=bot-22;y++){const w=hgW2(y);if(w>9)r.set(Math.round(cx-w*0.6),y,47,2);}
  // caps: round wooden discs, top face lit, a band of side
  for(const [y0,isTop] of [[top,true],[bot-10,false]]){r.ell(cx-R-4,y0+6,cx+R+4,y0+16,19);r.rect(cx-R-4,y0+11,cx+R+4,y0+16,19);r.orow(cx-R-3,cx+R+3,y0+16,-2);r.ell(cx-R-4,y0,cx+R+4,y0+11,19,false);r.orow(cx-R+2,cx+R-2,y0,2);
    for(let x=cx-R+6;x<cx+R-6;x+=7)r.set(x,y0+5,null,-1);}
  return r;}
// lights of this close-up: the candle on the right, a little warm fill, nothing when it is out
function hgLights(t){const f=S.life>0?flameFlicker(t):0;return [[214,168,1.25*f,135],[40,330,0.2*f,120]];}
function renderHourglass(t,out){if(!HGBG)hgBackground();const L=hgLights(t),amb=S.life>0?0.06:0.02;litInto(HGBG,L,amb,out);
  const p=hgProgress(t),run=HGL.t0!==null&&!HGL.done,ft=clamp((t-HGL.flipT)/0.55,0,1),ang=(ft<1?(1-ease(ft))*Math.PI:0)+(typeof HGR!=='undefined'?HGR.prev+HGR.wobA(t):0),tilt=SET.calm?0:clamp((S.tilt||0)*0.25,-0.18,0.18);
  const map=hgMap(p,run,t),B=new Float32Array(W*H*3);litInto(map,L,amb,B);
  // shadow of the hourglass on the desk, away from the candle
  {const s=new RGB(W,H,out);for(let y=290;y<300;y++)for(let x=HG2.cx-HG2.R-20;x<=HG2.cx+HG2.R-8;x++)if(bay(x,y)<0.55)s.dim(x,y,x,y,0.55);}
  const ca=Math.cos(ang+tilt),sa=Math.sin(ang+tilt),cx=HG2.cx,cy=HG2.neck;
  for(let y=30;y<=300;y++)for(let x=0;x<W;x++){const dx=x-cx,dy=y-cy,sx=Math.round(cx+dx*ca+dy*sa),sy=Math.round(cy-dx*sa+dy*ca);if(sx<0||sx>=W||sy<0||sy>=H)continue;if(!map.m[sy*W+sx])continue;const k=(sy*W+sx)*3,j=(y*W+x)*3;out[j]=B[k];out[j+1]=B[k+1];out[j+2]=B[k+2];}
  // the minutes: paper tags lying on the desk, the chosen one lifted and lit
  const s=new RGB(W,H,out),n=HGP.length,tw2=28,gx=(W-n*tw2-(n-1)*4)>>1,lit=S.life>0?flameFlicker(t):0.25;
  HGP.forEach((m,i)=>{const x0=gx+i*(tw2+4),on=HGL.mins===m,y0=on?300:304,k=(0.55+0.4*lit*clamp(1-Math.abs(x0-200)/240,0,1))*(on?1.1:0.85);
    s.dim(x0+1,y0+3,x0+tw2+2,y0+19,0.5);const pc=RW[17][on?4:3].map(v=>v*k/0.9);s.fill(x0,y0,x0+tw2,y0+16,pc);s.fill(x0,y0,x0+tw2,y0,RW[17][5].map(v=>v*k));s.fill(x0,y0+16,x0+tw2,y0+16,RW[17][2]);
    const lab=m+"'";s.txt7(x0+tw2/2-tw7(lab)/2,y0+5,lab,on?[150,40,34]:[60,50,44]);if(on)for(let x=x0+6;x<x0+tw2-6;x+=2)s.p(x,y0+14,[150,40,34]);});
  if(HGL.done&&t-HGL.endT<6&&Math.floor(t*3)%2)s.dim(0,0,W-1,40,0.6);
  if(p>=1&&HGL.t0!==null&&!HGL.done){HGL.done=true;HGL.endT=t;buzz([400,200,400,200,600]);if(AC){for(let i=0;i<4;i++){beep(988,0.25,AC.currentTime+i*0.6,0.03,'triangle');beep(1318,0.35,AC.currentTime+i*0.6+0.2,0.03,'triangle');}}}}
function hgUp(x,y,t,tap){if(!tap)return;
  if(y>=296&&y<=326){const n=HGP.length,tw2=28,gx=(W-n*tw2-(n-1)*4)>>1,i=Math.floor((x-gx+2)/(tw2+4));if(i>=0&&i<n){HGL.mins=HGP[i];HGL.dur=HGL.mins*60;HGL.t0=null;HGL.done=false;HGL.from=0;SFX.paper?SFX.paper():SFX.click();UI.seen.hgmin=true;}return;}
  if(y>=40&&y<=294&&x>=20&&x<=160){hgFlip(t);UI.seen.hgflip=true;}}
VIEWS.hourglass=(t,o)=>renderHourglass(t,o);
SFX.paper=function(){if(!AC)return;nz(0.06,2400,1500,0.05,1.5);buzz(6);};
