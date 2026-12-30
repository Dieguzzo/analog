
// =====================================================================
// part 34. The shop on the cork: the sign lower, everything centred, the flyers photocopied on coloured paper,
// and a flyer you tear off its pin to see the next. The band of the hints grows with what it has to say.
// The hourglass stands on the desk and its shadow follows it while it turns.
// =====================================================================
Object.assign(FLY,{x0:22,x1:158,y0:74,y1:314});
const BDOT=325,PIN={x:90,y:FLY.y0+3};

// ---------- the drawings: one black ink on coloured paper, like a sheet that has been through the photocopier too many times ----------
// a drawing is a stack of shapes, each with how much ink it takes (0 paper, 1 black); where two shapes meet there is a line
const DUSTN=(x,y)=>Math.sin(x*.21+1)*Math.cos(y*.17-x*.08)+Math.sin((x+y)*.11);
class Ink{constructor(w,h){this.w=w;this.h=h;this.t=new Float32Array(w*h);this.id=new Uint16Array(w*h);this.r=new Uint8Array(w*h);this.n=0;this.ne=new Uint8Array(400);this.q=0;}
 sh(o,pred,b,tone,red){this.n++;this.ne[this.n]=this.q;const [cx,cy,k]=o;for(let y=Math.max(0,Math.floor(cy+b[1]*k));y<=Math.min(this.h-1,Math.ceil(cy+b[3]*k));y++)for(let x=Math.max(0,Math.floor(cx+b[0]*k));x<=Math.min(this.w-1,Math.ceil(cx+b[2]*k));x++){const u=(x-cx)/k,v=(y-cy)/k;if(!pred(u,v))continue;const i=y*this.w+x;this.t[i]=typeof tone==='function'?clamp(tone(u,v),0,1):tone;this.id[i]=this.n;this.r[i]=red?1:0;}}
 E(o,a,b,rx,ry,t,red){this.sh(o,(u,v)=>((u-a)/rx)**2+((v-b)/ry)**2<=1,[a-rx,b-ry,a+rx,b+ry],t,red);}
 R(o,a,b,c,d,t,red){this.sh(o,(u,v)=>u>=a&&u<=c&&v>=b&&v<=d,[a,b,c,d],t,red);}
 L(o,a,b,c,d,w,t,red){const l=(c-a)**2+(d-b)**2||1;this.sh(o,(u,v)=>{const q=clamp(((u-a)*(c-a)+(v-b)*(d-b))/l,0,1);return Math.hypot(u-a-q*(c-a),v-b-q*(d-b))<=w/2;},[Math.min(a,c)-w,Math.min(b,d)-w,Math.max(a,c)+w,Math.max(b,d)+w],t,red);}}
const drop=(u,v,y0,h,hw)=>{const p=(v-y0)/h;const q=hw*Math.sin(Math.PI*Math.pow(clamp(p,0,1),1.5));return p>=.12&&p<=1&&q>.5&&Math.abs(u-Math.sin(p*3)*1.2*(1-p))<=q;};
const FIG={
 candle(g,x,y,k,rays=true){const o=[x,y,k];g.E(o,40,37,8,6,.3);g.E(o,40,37,4,2.6,0);g.E(o,0,40,37,8,(u,v)=>.25+u/90+(v>42?.4:0));g.E(o,0,37.5,28,5,(u)=>.12+(u>0?.45:0));
  g.sh(o,(u,v)=>Math.abs(u)<=14&&v>=-10&&v<=34+4*Math.sqrt(1-(u/14)**2),[-14,-10,14,39],u=>u<-9?.25:u<1?0:.15+(u-1)*.075);
  for(const [a,b,w,t] of [[-10,12,3,0],[-3,2,2.4,.05],[7,20,3,.35],[12,6,2,.7]])g.sh(o,(u,v)=>v>=-10&&(Math.abs(u-a)<=w&&v<=b||((u-a)/w)**2+((v-b)/(w*1.3))**2<=1),[a-w,-10,a+w,b+w*1.4],t);
  g.E(o,0,-10,14,4.2,.08);g.E(o,1,-9.4,9,2.2,.45);g.L(o,0,-18,0,-10,2,1);g.sh(o,(u,v)=>drop(u,v,-50,34,10),[-12,-50,12,-16],.9,1);g.sh(o,(u,v)=>drop(u,v,-38,20,5),[-8,-38,8,-18],0,0);
  if(rays)for(let i=0;i<9;i++){if(i===4)continue;const a=(-90+(i-4)*31)*Math.PI/180,s=i%2?21:19,e=i%2?26:30;g.L(o,Math.cos(a)*s,-31+Math.sin(a)*s,Math.cos(a)*e,-31+Math.sin(a)*e,1.6,1);}},
 human(g,x,y,k){const o=[x,y,k];g.R(o,-28,36,-20,41,1);g.R(o,20,36,28,41,1);g.R(o,-10,-42,10,-34,.55);g.sh(o,(u,v)=>Math.max(Math.abs(u),Math.abs(v))<=36&&Math.abs(u)+Math.abs(v)<=68,[-36,-36,36,36],(u,v)=>u<-32||v<-32?.4:.96);g.E(o,0,0,30,30,.0);
  g.sh(o,(u,v)=>{const r=Math.hypot(u,v),a=Math.atan2(-u,v);return r<25&&a>0&&a<.62;},[-30,-2,2,30],.8,1);
  for(let i=0;i<12;i++){const a=i*Math.PI/6,q=i%3?25:22;g.L(o,Math.sin(a)*q,-Math.cos(a)*q,Math.sin(a)*27.5,-Math.cos(a)*27.5,i%3?1.4:3,1);}
  g.L(o,0,0,-15,-7,4,1);for(let q=3;q<25;q+=5)g.L(o,0,q,0,q+2,1.4,1);g.L(o,0,0,-14.4,20,3,1);g.E(o,0,0,3.4,3.4,1);},
 dustauth(g,x,y,k){const o=[x,y,k];g.E(o,0,0,42,42,(u,v)=>{const a=Math.atan2(v,u),r=Math.hypot(u,v),b=DUSTN(u*1.5+9,v*1.5);let t=.1+.32*Math.abs(Math.sin(a*1.5+.4));if(b>.25)t+=.35;if(r>40)t=1;return t;});
  g.sh(o,(u,v)=>Math.abs(v+u*.5-2-Math.sin(u*.2)*2)<6.5&&u>-30&&u<33&&Math.hypot(u,v)<38,[-34,-26,36,30],0);g.E(o,0,0,14,14,.12);g.E(o,0,0,10,10,.45);g.E(o,0,0,5.5,5.5,0);
  const R=mulberry(7);for(let i=0;i<90;i++){const a=R()*6.28,r=8+R()*50,s=.6+R()*1.3;if(r<16)continue;g.R(o,Math.cos(a)*r,Math.sin(a)*r,Math.cos(a)*r+s,Math.sin(a)*r+s,1,1);}
  for(let q=0;q<22;q++)g.L(o,-22+q,-26+Math.sin(q*.33)*4,-21+q,-26+Math.sin((q+1)*.33)*4,1.2,1);},
 spring(g,x,y,k){const o=[x-6*k,y,k],pt=8.4,sp=(u,v)=>{const r=Math.hypot(u,v),a=(Math.atan2(v,u)+6.283)%6.283/6.283,q=r/pt-a;return r>6&&r<38+a*4&&q>=.5&&q-Math.floor(q)<.46;};
  g.sh(o,sp,[-46,-46,46,46],(u,v)=>{const r=Math.hypot(u,v),a=Math.atan2(v,u);return .5-.5*Math.cos(a-2.3)*1.1;});for(let q=0;q<16;q++)g.L(o,41+q*.5,-q*2.4,41+(q+1)*.5,-(q+1)*2.4,4,.5);g.E(o,49,-39,4,4,.0);g.E(o,49,-39,1.6,1.6,1);
  g.E(o,0,0,8,8,.1);g.R(o,-1.2,-5,1.2,5,1);
  const p=[x+30*k,y+24*k,k];g.sh(p,(u,v)=>((u)/14)**2+((v+4)/11)**2<=1||(Math.abs(u)<=5.5&&v>0&&v<30),[-14,-15,14,30],0);g.E(p,-6,-5,7,7.5,(u)=>.3,1);g.E(p,6,-5,7,7.5,()=>.7,1);g.E(p,-6,-5,3,3.5,0);g.E(p,6,-5,3,3.5,0);g.R(p,-3,1,3,26,u=>u>0?.85:.35,1);g.R(p,-4,22,4,27,.9,1);},
 all(g,x,y,k){FIG.dustauth(g,x-24*k,y-8*k,k*.66);FIG.human(g,x+26*k,y+2*k,k*.66);const o=[x,y+12*k,k*.86];g.sh(o,(u,v)=>Math.abs(u)<17&&v>-14&&v<40||drop(u,v,-55,42,14)||(u/41)**2+((v-40)/11)**2<=1,[-42,-56,42,52],0);FIG.candle(g,x,y+12*k,k*.86,false);}};
const HTONE=[[13,6,7,14],[5,0,1,8],[12,4,2,9],[15,11,10,3]];
function printInk(s,X,Y,g,paper){const {w,h,id,t,r}=g;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!id[i])continue;const e=(x+1<w&&id[i+1]!==id[i])||(y+1<h&&id[i+w]!==id[i])||(x&&!id[i-1])||(y&&!id[i-w]),v=r[i]?t[i]*.75:t[i];
  s.p(X+x,Y+y,v>.88||e&&!(r[i]&&v>.98)||v>(HTONE[y&3][x&3]+1)/17?BLK:paper);}}

// ---------- one sheet of paper, drawn once and kept; alpha 0 where there is no paper ----------
const SHEETS={};
const biteR=y=>{const k=y-FLY.y0;return k<0||k>10?-1:Math.round(11-k*.75+[0,2,-1,1,2,0,-1,1,0,1,0][k]);};
const BLK=[34,30,30],PAPERS={candle:[232,214,140],human:[232,178,168],dustauth:[198,204,196],spring:[176,204,170],all:[240,204,84]},paperOf=o=>PAPERS[o.k];
['candle','human','dustauth','spring'].forEach((k,i)=>{RW[60+i]=ramp(PAPERS[k]);RC[60+i]=ramp(PAPERS[k],true);}); // the same papers seen from the room
const POSE={candle:[1.2,101],human:[1.14,91],dustauth:[1.16,98],spring:[1.2,92],all:[1.1,90]}; // how big and where
// the strips to tear off, with the price written upwards. They are the same paper: cut from the bottom, they open a little and curl
const TAB=30,STRAP=(()=>{try{const m=location.search.match(/strappi=([abc])/);return m?m[1]:'b';}catch(e){return 'b';}})();
function strips(s,A,o,torn,paper){const {x0,x1,y1}=FLY,n=7,w=(x1-x0+1)/n,th=STRAP==='c'?20:TAB,y0=y1-th,open=STRAP==='b',rng=mulberry(o.k.length*7+3),pr=T7(o.p);
  for(let i=0;i<n;i++){const a=Math.round(x0+i*w),b=Math.round(x0+(i+1)*w)-1,gone=[4,1,5,2,6,0,3].indexOf(i)<torn,lean=open?(rng()-.5)*3.2:0,len=open?Math.floor(rng()*3):0,stub=[0,0,0,0,0].map(()=>1+Math.floor(rng()*4));
    for(let y=y0;y<=y1;y++){const k=(y-y0)/th,d=Math.round(lean*k*k),l=a+(i&&y>y0+2?1:0)+(open&&i&&k>.55?1:0)+(i?d:Math.max(0,d)),r=b-(open&&i<n-1&&k>.8?1:0)+(i<n-1?d:Math.min(0,d));
      if(gone){for(let x=a;x<=b;x++){const q=stub[Math.floor((x-a)/w*4.99)]+((x*7)%3?0:1);if(y-y0<=q){A[y*W+x]=1;s.p(x,y,y-y0>=q-1?[248,244,232]:paper);}else A[y*W+x]=0;}continue;}
      if(y>y1-len)continue;for(let x=l;x<=r;x++){A[y*W+x]=1;if(open&&k>.72&&bay(x,y)<(k-.72)*2.2)s.p(x,y,paper.map(v=>Math.min(255,v+22)));}
      if(i&&y>y0+2&&k<=.55){A[y*W+a]=1;s.p(a,y,paper.map(v=>v*.42));}}
    if(gone)continue;
    if(STRAP==='c'){for(let y=y0+6;y<y1-3;y+=3)s.fill(a+5,y,a+13-(y%2)*3,y,BLK);}
    else glyphs7(pr,(gx,gy)=>{const y=y1-4-gx,k=(y-y0)/th;s.p(a+6+gy+Math.round(lean*k*k),y,BLK);},0,0);}
  for(let x=x0;x<=x1;x+=3)s.p(x,y0,paper.map(v=>v*.5));}
function sheet(o){const on=prem(o.k),torn=Math.min(6,(on?1:0)+(TORN[o.k]||0)),key=[o.k,torn,on,LANG].join();if(SHEETS[o.k]&&SHEETS[o.k].key===key)return SHEETS[o.k];
  const {x0,y0,x1,y1}=FLY,s=new RGB(W,H),A=new Uint8Array(W*H),paper=paperOf(o),rng=mulberry(o.k.length+3),mid=(l,y,c,k)=>{const x=Math.round(90.5-tw7(l)*k/2);if(k>1)txt7big(s,x,y0+y,l,c,k);else s.txt7(x,y0+y,l,c);};
  s.fill(x0,y0,x1,y1,paper);for(let y=y0;y<=y1-(STRAP==='c'?20:TAB);y++)for(let x=x0;x<=x1;x++)A[y*W+x]=1;
  const T=o.l.map(l=>T7(l)),one=T.join(' '),L=tw7(one)*2<=132?[one]:T,hd=L.length>1?42:27;s.fill(x0,y0,x1,y0+hd,BLK);L.forEach((l,k)=>mid(l,8+k*16,paper,2));
  const g=new Ink(x1-x0+1,y1-y0+1),[k,cy]=POSE[o.k];FIG[o.k](g,68,cy+(hd>30&&o.k!=='dustauth'?8:0),k);printInk(s,x0,y0,g,paper);if(o.k==='human')txt7big(s,x0+105,y0+32,"+3'",BLK,2);
  // the dirt of the photocopier, and the black edge where the lid did not close
  for(let i=0;i<110;i++){const x=x0+Math.floor(rng()*137),y=y0+hd+4+Math.floor(rng()*(172-hd));s.p(x,y,rng()<.6?BLK:paper);}for(let y=y0+hd+1;y<y1-TAB;y++)for(let x=0;x<4;x++)if(bay(x,y)<.75-x*.22)s.p(x0+x,y,BLK);
  // the price in a star
  {const cx=x0+104,cyy=y0+152,R=31,p=T7(o.p);for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){const r=Math.hypot(x,y),q=R-5+4*Math.cos(Math.atan2(y,x)*14);if(r<=q+2)s.p(cx+x,cyy+y,r<=q?BLK:paper);}txt7big(s,cx-tw7(p)+1,cyy-(o.u?10:6),p,paper,2);if(o.u)s.txt7(cx-Math.round(tw7(o.u)/2)+1,cyy+7,o.u,paper);}
  balance7(o.d,127).forEach((l,i,D)=>s.txt7(x0+6,y0+(D.length>1?186:191)+i*11,l,BLK));
  strips(s,A,o,torn,paper);
  if(on){const l=T7('PAGATO'),sw=tw7(l)*2+12,sx=90-(sw>>1),sy=y0+80,c=[190,34,34];for(let y=0;y<24;y++)for(let x=0;x<sw;x++){const e=x<2||y<2||x>=sw-2||y>=22;s.p(sx+x,sy+y-Math.round(x*.06),e?c:[250,236,226]);}
    glyphs7(l,(gx,gy)=>{for(let u=0;u<2;u++)for(let v=0;v<2;v++){const x=6+gx*2+u,y=5+gy*2+v;if(bay(x,y)<.92)s.p(sx+x,sy+y-Math.round(x*.06),c);}},0,0);}
  return SHEETS[o.k]={key,d:s.d,A};}
// lay a sheet on the board, turned around the pin; torn = the corner under the pin stays behind; rip 0..1 = how far the tear has gone
const WAVE=new Float32Array(H+80);
function laySheet(out,sh,ang,dx,dy,torn,rip,wave){const {x0,y0,x1,y1}=FLY,px=PIN.x,py=PIN.y,A=sh.A,D=sh.d;
  if(!ang&&!dx&&!dy&&!wave){for(let y=y0;y<=y1+2;y++)for(let x=x0;x<=x1+2;x++){const k=y*W+x,j=k*3;if(y<=y1&&x<=x1&&A[k]){out[j]=D[j];out[j+1]=D[j+1];out[j+2]=D[j+2];}else if(A[k-2*W-2]){out[j]*=.55;out[j+1]*=.55;out[j+2]*=.55;}}return;}
  const ca=Math.cos(ang),sa=Math.sin(ang),lift=Math.round(2+Math.min(6,Math.abs(dx)*.12+Math.abs(ang)*14));
  // the box the turned sheet falls in, so the rest of the screen is not even looked at
  let bx0=W,bx1=0,by0=H,by1=0;for(const u of [x0,x1])for(const v of [y0,y1]){const x=px+dx+(u-px)*ca-(v-py)*sa,y=py+dy+(u-px)*sa+(v-py)*ca;bx0=Math.min(bx0,x);bx1=Math.max(bx1,x);by0=Math.min(by0,y);by1=Math.max(by1,y);}
  bx0=Math.max(0,Math.floor(bx0)-3);bx1=Math.min(W-1,Math.ceil(bx1)+3);by0=Math.max(0,Math.floor(by0)-3);by1=Math.min(H-1,Math.ceil(by1)+3);
  if(wave)for(let v=0;v<H;v++)WAVE[v]=Math.sin(v*.05+wave)*2.2;
  for(const L of [lift,0]){const ey=Math.min(H-1,by1+L),ex=Math.min(W-1,bx1+L);for(let y=Math.max(0,by0+L);y<=ey;y++){const b=y-L-py-dy;let j=(y*W+bx0+L)*3;for(let x=bx0+L;x<=ex;x++,j+=3){const a=x-L-px-dx,v=Math.round(py-a*sa+b*ca);if(v<y0||v>y1)continue;
    const u=Math.round(px+a*ca+b*sa+(wave?WAVE[v]:0));if(u<x0||u>x1)continue;const k=v*W+u;if(!A[k])continue;if(v<=y0+10&&(torn||rip>0)){const w=biteR(v),e=Math.abs(u-px);if(torn&&e<=w)continue;if(!L&&rip>0&&Math.abs(e-w)<1.2&&1-(v-y0)/11<=rip){out[j]=D[k*3]*.25;out[j+1]=D[k*3+1]*.25;out[j+2]=D[k*3+2]*.25;continue;}}
    if(L){out[j]*=.55;out[j+1]*=.55;out[j+2]*=.55;}else{const i=k*3;out[j]=D[i];out[j+1]=D[i+1];out[j+2]=D[i+2];}}}}}
// lines of a similar length: no single word left alone on the last one
function balance7(txt,w){const L=wrap7(txt,w);if(L.length<2)return L;{const q=T7(txt).match(/^(.+?[.])\s+(.+)$/);if(L.length===2&&q&&tw7(q[1])<=w&&tw7(q[2])<=w)return [q[1],q[2]];}let lo=Math.round(w*.45),best=L;for(let k=w-4;k>=lo;k-=4){const q=wrap7(txt,k);if(q.length>L.length)break;best=q;}return best;}

prepBoard=function(){const r=new M(W,H);for(let x=0;x<W;x+=8){r.rect(x,0,x+3,H-1,1);r.rect(x+4,0,x+7,H-1,2);}r.box(4,20,175,346,19);r.box(9,25,170,341,46,true);
  const rng=mulberry(5);for(let i=0;i<1400;i++)r.set(10+Math.floor(rng()*160),26+Math.floor(rng()*315),null,rng()<0.5?2:-2);
  const out=new Float32Array(W*H*3);litInto(r,[[150,20,1.0,110],[30,300,0.4,80]],0.1,out);MBRD={map:r,base:out};};
BD.scraps=[];BD.fly=null;BD.back=null;BD.step=0;
// both ways you tear: under the first sheet there is always another
bdGo=function(d,from,t){BD.fly={o:OFFERS[BD.i],dx:from,ang:-from*.0042,t0:t,dir:d>0?-1:1};BD.scraps.push(paperOf(OFFERS[BD.i]));if(BD.scraps.length>3)BD.scraps.shift();
  BD.i=bdMod(BD.i+d);BD.t0=-9;SFX.tear();buzz([14,20,28]);UI.seen.bswipe=true;};
renderBoard=function(t,out){if(!MBRD)prepBoard();out.set(MBRD.base);const s=new RGB(W,H,out),n=OFFERS.length,{x0,y0,x1,y1}=FLY;
  let drag=P&&P.x0>=12&&!S.trans&&S.view==='board'?P.x-P.x0:0;if(Math.abs(drag)<5)drag=0;
  if(drag){BD.back={dx:drag,t0:t};const st=Math.floor(Math.abs(drag)/7);if(st!==BD.step){if(st>BD.step&&st<7){nz(0.05,1800+st*260,900,0.05,1.4);buzz(5);}BD.step=st;}}else BD.step=0;
  // the others waiting behind
  for(const [d,i] of [[5,2],[2,1]]){const c=paperOf(OFFERS[bdMod(BD.i+i)]).map(v=>v*(d>2?.62:.76));shadowBox(s,x0+d,y0+d,x1+d,y1-3+d);s.fill(x0+d,y0+d,x1+d,y1-3+d,c);}
  if(drag){const rip=clamp(Math.abs(drag)/46,0,1);laySheet(out,sheet(OFFERS[bdMod(BD.i+(drag<0?1:-1))]),0,0,0,false,0,0);laySheet(out,sheet(OFFERS[BD.i]),-drag*.0042,drag*.1*rip,rip*3,false,rip,0);}
  else{let a=0;if(BD.back){const p=t-BD.back.t0;if(p<.7&&!SET.calm)a=-BD.back.dx*.0042*Math.exp(-p*7)*Math.cos(p*22);else BD.back=null;}laySheet(out,sheet(OFFERS[BD.i]),Math.abs(a)<.002?0:a,0,0,false,0,0);}
  BD.scraps.forEach((c,i)=>{const ox=[0,-3,3][i%3];for(let y=y0;y<=y0+10;y++){const w=biteR(y);for(let x=-w;x<=w;x++){const e=Math.abs(x)===w;s.p(PIN.x+x+ox,y+(i%2),e?c:BLK);}}});
  pin(s,PIN.x,PIN.y,[200,60,50]);
  for(let i=0;i<n;i++){const x=90-n*5+i*10+3;s.fill(x,BDOT,x+3,BDOT+3,i===BD.i?[255,240,206]:[120,84,54]);if(i!==BD.i)s.fill(x+1,BDOT+1,x+2,BDOT+2,[176,142,100]);}
  if(BD.fly){const f=BD.fly,p=(t-f.t0)/.5;if(p>=1)BD.fly=null;else laySheet(out,sheet(f.o),f.ang+f.dir*(p*.5+p*p*.9),f.dx*.3+f.dir*(40*p+90*p*p),3-26*p+430*p*p,true,0,SET.calm?0:t*9+1);}
  // the sign, pinned on the cork above the flyers, with what you are paying
  let tot=0;OFFERS.forEach(o=>{if(PREM[o.k]&&(!PREM.all||o.k==='all'))tot+=parseFloat(o.p.replace(',','.'));});const rt='Paghi '+tot.toFixed(2).replace('.',',')+' euro al mese',nm="Il negozio dell'attrito",a0=26,a1=154,b0=34,b1=65;
  s.dim(a0+2,b0+3,a1+3,b1+3,.5);s.fill(a0,b0,a1,b1,[150,36,30]);s.fill(a0,b0,a1,b0+1,[196,70,56]);s.fill(a0,b1-1,a1,b1,[96,20,18]);for(const x of [a0+5,a1-5])pin(s,x,b0+5,[216,176,84]);
  s.txt7(90-Math.round(tw7(nm)/2),b0+7,nm,[255,236,200]);s.txt7(90-Math.round(tw7(rt)/2),b0+19,rt,tot>0?[255,220,120]:[230,190,170]);
  const dark=isDark(),lit=dark?1:flameFlicker(t),LV=[0.22,0.46,0.62,0.80,0.98];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const L=dark?0.05+1.12*Math.max(0,1-Math.hypot((x-90)*1.5,Math.max(0,y-60)*0.9)/290):0.2+lit*Math.max(0,1-Math.hypot(x+30,(y-430)*0.85)/500)*1.05;
    const k=LV[clamp(Math.floor(L*4.2+bay(x,y)-0.3),0,4)],j=(y*W+x)*3;out[j]*=k*1.04;out[j+1]*=k*0.95;out[j+2]*=k*0.8;}
  if(!UI.seen.bswipe&&!S.trans){const q=(t%2.2)/2.2,z=ease(clamp(q*1.5,0,1));ghost(out,120-z*56,250,q<0.85?0.8:0);}else if(!UI.seen.board&&!S.trans)ghost(out,92,250+((t%1.4)<0.3?2:0),0.8);};
boardUp=(_bu=>function(x,y,t,tap){if(!tap){const dx=P?P.x-P.x0:0;if(P&&P.x0>=12&&Math.abs(dx)>28){BD.back=null;bdGo(dx<0?1:-1,dx,t);}return;}
  if(y>=BDOT-10&&y<=BDOT+13){const i=Math.floor((x-(90-OFFERS.length*5))/10);if(i>=0&&i<OFFERS.length&&i!==BD.i){const d=i>BD.i?1:-1;bdGo(d,d>0?-30:30,t);BD.i=i;}return;}
  if(x<FLY.x0||x>FLY.x1||y<FLY.y0||y>FLY.y1)return;_bu(x,200,t,tap);})(boardUp);
hintText=(_ht=>function(t){const r=_ht(t);return r==='Scorri per il prossimo volantino'?'Strappa il volantino per vedere il prossimo':r;})(hintText);
EN['Strappa il volantino per vedere il prossimo']='Tear the flyer off to see the next';

// ---------- the band at the bottom: as tall as what it says, the hint clearly apart from Indietro ----------
const BND={top:H,k:0,txt:null};
hintFx=(_hf=>function(out,t){if(BKV!=='A')return _hf(out,t);const txt=hintText(t);if(txt!==TH.txt){TH.txt=txt;TH.t0=t;}
  BK.a+=((backVisible()?1:0)-BK.a)*0.25;const a=TH.txt?clamp((t-TH.t0-0.5)/0.5,0,1):0,bk=BK.a>0.02;
  const lines=TH.txt&&a>0?balance7(TH.txt,150):[],mb=S.view==='pc'&&S.pc==='on'?H-PCF.task+1:0,bottom=H-mb-8;BKP.y=bottom-9;
  const GAP=13,last=bk?BKP.y-GAP-7:bottom-9,y0=last-(lines.length-1)*11; // the space to Indietro is wider than the space between the lines
  const want=lines.length?y0-20:bk?BKP.y-13:H,kk=Math.max(a,bk?BK.a:0);if(BND.top>H-2&&want<H)BND.top=want+10;BND.top+=(want-BND.top)*.22;if(kk<=0){BND.top=H;return;}
  const top=Math.round(BND.top),fade=lines.length?18:12;
  for(let y=Math.max(0,top);y<H-mb;y++){const k=clamp((y-top)/fade,0,1)*kk*.88;for(let x=0;x<W;x++)if(bay(x,y)<k){const j=(y*W+x)*3;out[j]*=.2;out[j+1]*=.2;out[j+2]*=.2;}}
  const c=[246,236,210],put=(px,py,al)=>{if(px<0||px>=W||py<0||py>=H)return;const j=(py*W+px)*3;out[j]=out[j]*(1-al)+c[0]*al;out[j+1]=out[j+1]*(1-al)+c[1]*al;out[j+2]=out[j+2]*(1-al)+c[2]*al;};
  const al=a*(.7+.3*(.5+.5*Math.cos((t-TH.t0-.5)*2.2)));lines.forEach((l,i)=>glyphs7(l,(px,py)=>put(px,py,al),Math.round(90-tw7(l)/2),y0+i*11));
  if(!bk)return;const by=BKP.y,b=BK.a;for(let i=0;i<4;i++)for(const d of [1,2]){put(6+d+i,by+3-i,b);if(i)put(6+d+i,by+3+i,b);}glyphs7('Indietro',(px,py)=>put(px,py,b),15,by);})(hintFx);

// ---------- the floppy you hold is in the middle of the screen ----------
const FO=45;
drawFloppyOverlay=(_d=>function(t,out){if(!FL.open&&!FL.ins)return;const s=new RGB(W,H,out),n=flN();
  if(FL.ins){const p=clamp((t-FL.ins.t0)/0.9,0,1),q=ease(p),cam=Math.round(S.camX),tx=135-cam-48*0.3,ty=228,k=1-0.7*q,x=30+(tx-30)*q+FL.dx*(1-q),y=70+FO+(ty-70-FO)*q;
    drawFloppy(s,Math.round(x),Math.round(y),k,FL.ins.f,FCOL[FL.ins.i%6]);if(p>=1&&!FL.ins.done){FL.ins.done=true;SFX.flopIn();FL.ins.after();}return;}
  if(!FL.drag)FL.dx*=0.72;s.dim(0,0,W-1,H-1,0.35);const f=flCur(),x0=30+Math.round(FL.dx),y0=70+FO;drawFloppy(s,x0,y0,1,f,FCOL[flIdx()%6]);roomTint(out,x0,y0,x0+120,y0+124);
  const used=FL.list.filter(Boolean).length,cnt=used===n?'Tutti pieni':used===0?'Tutti vuoti':used+' pieni, '+(n-used)+(n-used===1?' vuoto':' vuoti');s.txt7(90-Math.round(tw7(cnt)/2),46+FO,cnt,[226,214,190]);
  for(let i=0;i<n;i++)s.fill(90-n*5+i*10+2,59+FO,90-n*5+i*10+7,61+FO,i===flIdx()?[240,230,206]:[110,100,86]);
  if(FL.fmt){const p=clamp((t-FL.fmt.t0)/1.4,0,1);for(let a=0;a<p*360;a+=4){const r=a*Math.PI/180,x=Math.round(90+Math.sin(r)*20),y=Math.round(132+FO-Math.cos(r)*20);s.fill(x,y,x+1,y+1,[255,120,90]);}
    if(p>=1){FL.list[flIdx()]=null;flSave();FL.fmt=null;SFX.snap();buzz([60,40,60]);UI.seen.formatted=true;}}
  if(FL.ask){const cx0=22,cy0=214+FO,cx1=158,cy1=282+FO;s.dim(cx0+3,cy0+3,cx1+3,cy1+3,0.5);s.fill(cx0,cy0,cx1,cy1,[244,238,222]);s.txt7(cx0+8,cy0+8,'Floppy vuoto',[40,40,90]);s.txt7(cx0+8,cy0+22,"Ci carichi un'app?",[70,62,54]);
    s.bevel(cx0+8,cy1-22,cx0+60,cy1-6);s.txt7(cx0+34-Math.round(tw7('No')/2),cy1-17,'No',PW.tx);s.bevel(cx1-60,cy1-22,cx1-8,cy1-6);s.fill(cx1-58,cy1-20,cx1-10,cy1-8,[44,44,96]);s.txt7(cx1-34-Math.round(tw7('Sì')/2),cy1-17,'Sì',[250,244,226]);}
  if(isDark())darken(out,0.5,(x,y)=>FL.ask&&x>=22&&x<=160&&y>=214+FO&&y<=284+FO);})(drawFloppyOverlay);
tapRoom=(_t=>function(wx,y){_t(wx,FL.open&&!FL.ins?y-FO:y);})(tapRoom);
cv.addEventListener('pointerdown',e=>{if(S.view!=='room'||!FL.open||FL.ask||FL.ins)return;const [x,y]=toInt(e),on=x>=24&&x<=156&&y>=66+FO&&y<=200+FO&&flCur();FL.fmt=on?(FL.fmt||{t0:performance.now()/1000}):null;});

// ---------- the hourglass stands on the desk; when it turns it is lifted, and the shadow follows ----------
const HGD={y:266,base:288,hh:115,hw:44}; // back edge of the desk, where the base touches, half height and half width
hgBackground=function(){const r=new M(W,H);for(let y=0;y<HGD.y;y++)for(let x=0;x<W;x++)r.set(x,y,(x>>2)%2?1:2,0);r.rect(0,HGD.y,W-1,H-1,3);r.orow(0,W-1,HGD.y,2);r.orow(0,W-1,HGD.y+1,1);
  for(let y=HGD.y+5,g=5;y<H;y+=g,g+=1)for(let x=0;x<W;x++)if(((x*3+y*5)>>3)%5<2)r.set(x,y,null,-1);for(let x=0;x<W;x++)r.set(x,HGD.y-1,19,-2);HGBG=r;};
// a: the angle. The lowest corner rests on the desk, so while it turns the centre goes up and down
const hgPose=a=>{const c=Math.abs(Math.cos(a)),n=Math.abs(Math.sin(a)),low=HGD.hh*c+HGD.hw*n,rise=Math.max(0,low-HGD.hh);return {cy:HG2.neck-rise,gap:Math.max(0,HGD.base-(HG2.neck-rise)-low),half:HGD.hw*c+HGD.hh*n};};
function hgShadow(out,a){const q=hgPose(a),k=S.life>0?1:.4,g=q.gap/75,cx=HG2.cx-7-q.gap*.34,cy=HGD.base-1+q.gap*.05,rx=q.half*(1+g*.1)+3,ry=6+g*5,den=(.92-.5*g)*k;
  for(let y=HGD.y+2;y<cy+ry+3&&y<H;y++)for(let x=0;x<W;x++){const d=Math.hypot((x-cx)/rx,(y-cy)/ry);if(d>=1)continue;const v=den*clamp((1-d)*(3.2-2*g),0,1);if(bay(x,y)<v){const j=(y*W+x)*3;out[j]*=.38;out[j+1]*=.36;out[j+2]*=.4;}}}
function renderHourglass(t,out){if(!HGBG)hgBackground();const L=hgLights(t),amb=S.life>0?0.06:0.02;litInto(HGBG,L,amb,out);
  const p=hgProgress(t),run=HGL.t0!==null&&!HGL.done,ft=clamp((t-HGL.flipT)/0.55,0,1),ang=(ft<1?(1-ease(ft))*Math.PI:0)+HGR.prev+HGR.wobA(t),map=hgMap(p,run,t),B=new Float32Array(W*H*3);litInto(map,L,amb,B);
  const ca=Math.cos(ang),sa=Math.sin(ang),cx=HG2.cx,q=hgPose(ang),at=(x,y)=>{const dx=x-cx,dy=y-q.cy,sx=Math.round(cx+dx*ca+dy*sa),sy=Math.round(HG2.neck-dx*sa+dy*ca);return sx<0||sx>=W||sy<0||sy>=H||!map.m[sy*W+sx]?-1:sy*W+sx;};
  // on the wall behind, soft, away from the candle; on the desk, under it
  if(S.life>0)for(let y=20;y<HGD.y-1;y++)for(let x=0;x<W;x++)if(bay(x,y)<.42&&at(x+15,y-5)>=0){const j=(y*W+x)*3;out[j]*=.5;out[j+1]*=.48;out[j+2]*=.5;}
  hgShadow(out,ang);
  for(let y=20;y<=304;y++)for(let x=0;x<W;x++){const i=at(x,y);if(i<0)continue;const k=i*3,j=(y*W+x)*3;out[j]=B[k];out[j+1]=B[k+1];out[j+2]=B[k+2];}
  const s=new RGB(W,H,out),n=HGP.length,tw2=28,gx=(W-n*tw2-(n-1)*4)>>1,lit=S.life>0?flameFlicker(t):0.25,Y=HGTY;
  HGP.forEach((m,i)=>{const x0=gx+i*(tw2+4),on=HGL.mins===m,y0=on?Y:Y+4,k=(0.55+0.4*lit*clamp(1-Math.abs(x0-200)/240,0,1))*(on?1.1:0.85);
    s.dim(x0+1,y0+3,x0+tw2+2,y0+19,0.5);const pc=RW[17][on?4:3].map(v=>v*k/0.9);s.fill(x0,y0,x0+tw2,y0+16,pc);s.fill(x0,y0,x0+tw2,y0,RW[17][5].map(v=>v*k));s.fill(x0,y0+16,x0+tw2,y0+16,RW[17][2]);
    const lab=m+"'";s.txt7(x0+Math.round(tw2/2-tw7(lab)/2),y0+5,lab,on?[150,40,34]:[60,50,44]);if(on)for(let x=x0+6;x<x0+tw2-6;x+=2)s.p(x,y0+14,[150,40,34]);});
  if(HGL.done&&t-HGL.endT<6&&Math.floor(t*3)%2)s.dim(0,0,W-1,40,0.6);
  if(p>=1&&HGL.t0!==null&&!HGL.done){HGL.done=true;HGL.endT=t;buzz([400,200,400,200,600]);if(AC){for(let i=0;i<4;i++){beep(988,0.25,AC.currentTime+i*0.6,0.03,'triangle');beep(1318,0.35,AC.currentTime+i*0.6+0.2,0.03,'triangle');}}}}
const HGTY=307; // the paper tags, a little lower to leave room for the shadow
hgUp=(_h=>function(x,y,t,tap){_h(x,y>=HGTY-5&&y<=HGTY+24?y-(HGTY-300):y>294?294:y,t,tap);})(hgUp);
