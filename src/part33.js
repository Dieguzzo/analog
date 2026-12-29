
// =====================================================================
// part 33. The shop sells only more friction. One flyer at a time on the board, a drawing and one plain line;
// swipe for the next, tap to buy. What it promises, it does.
// =====================================================================
OFFERS.splice(0,OFFERS.length,
 {k:'candle',col:0,l:['Candela','nuova'],p:'2,99',u:'al mese',d:'Altro attrito da consumare'},
 {k:'human',col:0,l:['Human','Error™'],p:'1,99',d:'La sveglia suona tre minuti dopo, il CD ogni tanto salta'},
 {k:'dustauth',col:0,l:['Polvere','autentica'],p:'0,99',d:'I CD tornano più sporchi ogni giorno'},
 {k:'spring',col:0,l:['Molla','stanca'],p:'0,99',d:'La sveglia si scarica nella metà del tempo'},
 {k:'mamma',col:0,l:['Mamma','Premium'],p:'4,99',u:'al mese',d:'Prima di ogni app ti chiede perché'},
 {k:'all',col:0,l:['Attrito','totale'],p:'9,99',u:'al mese',d:'Tutto insieme. Costa di più, ti toglie di più'});
Object.assign(EN,{'stanca':'spring','Molla':'Weak','Attrito':'Total','totale':'friction','Altro attrito da consumare':'More friction to burn','La sveglia suona tre minuti dopo, il CD ogni tanto salta':'The alarm rings three minutes late, the CD skips now and then','I CD tornano più sporchi ogni giorno':'Your CDs come back dirtier every day','La sveglia si scarica nella metà del tempo':'The alarm runs down in half the time','Prima di ogni app ti chiede perché':'Before every app she asks you why','Tutto insieme. Costa di più, ti toglie di più':'All of it. Costs the most, takes the most',
 'Scorri per il prossimo volantino':'Swipe for the next flyer','Tocca il volantino per comprarlo':'Tap the flyer to buy it','Perché?':'Why?','Mi serve':'I need it','Hai ragione':'You are right'});
ENRX.unshift([/^Paghi (\d+),(\d\d) euro al mese$/,'You pay $1.$2 euro a month'],[/^Perché apri (.+)\?$/,'Why are you opening $1?'],[/^Di nuovo (.+)\?$/,'$1 again?'],[/^Oggi è la numero (\d+)$/,'That makes $1 today']);
T7CACHE.clear();

const BD={i:0,dx:0,t0:0,from:0},FLY={x0:22,y0:38,x1:158,y1:292},SOFT=[104,92,80];
// ---------- the drawings: ink on paper, dithered like everything else ----------
const fig={
 candle(s,cx,cy,r){const w=Math.round(r*0.22),h=Math.round(r*0.95);for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const d=Math.hypot(x,y+r*0.45);if(d<r*0.9&&bay(cx+x,cy+y)<0.42*(1-d/(r*0.9)))s.p(cx+x,cy+y,[226,150,60]);}
   s.fill(cx-w,cy+r-h,cx+w,cy+r,INK);s.fill(cx-w+1,cy+r-h+1,cx+w-1,cy+r-1,[250,244,226]);for(let y=cy+r-h+1;y<cy+r;y++)for(let x=cx;x<cx+w;x++)if(bay(x,y)<0.35)s.p(x,y,[190,176,150]);
   s.fill(cx-w-1,cy+r-h+2,cx-w,cy+r-h+Math.round(r*.35),[250,244,226]);s.fill(cx,cy+r-h-3,cx,cy+r-h,INK);
   const f=Math.max(3,Math.round(r*0.3));for(let y=0;y<=f*2;y++){const q=y/(f*2),hw=Math.round(f*0.62*Math.sin(Math.PI*Math.pow(q,1.6)));for(let x=-hw;x<=hw;x++)s.p(cx+x,cy+r-h-3-f*2+y,Math.abs(x)<hw*0.5&&q>0.5?[255,240,190]:RED);}},
 clock(s,cx,cy,r){for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const d=Math.hypot(x,y);if(d<=r+.3)s.p(cx+x,cy+y,d>r-Math.max(1.4,r*.09)?INK:bay(cx+x,cy+y)<0.22+(x+y)/(r*5)?[206,196,172]:[232,225,206]);}
   const k=r*0.8,th=r>20?3:1;for(let a=0;a<12;a++){const an=a/6*Math.PI;s.p(Math.round(cx+k*Math.sin(an)),Math.round(cy-k*Math.cos(an)),INK);}
   thickLine(s,cx,cy,cx+r*.45*Math.sin(3.95),cy-r*.45*Math.cos(3.95),INK,th);const m0=Math.PI,m1=m0+0.31;for(let q=0;q<=r*.66;q+=2)s.p(Math.round(cx+q*Math.sin(m0)),Math.round(cy-q*Math.cos(m0)),SOFT);thickLine(s,cx,cy,cx+r*.68*Math.sin(m1),cy-r*.68*Math.cos(m1),RED,r>20?2:1);},
 disc(s,cx,cy,r){for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const d=Math.hypot(x,y);if(d>r+.3||d<r*.12)continue;let c=d>r-1.2||d<r*.12+1.2?INK:d<r*.38?RED:bay(cx+x,cy+y)<0.3+(x-y)/(r*4)?[190,184,176]:[232,228,220];
     const b=Math.sin(x*.21+1)*Math.cos(y*.17-x*.08)+Math.sin((x+y)*.11);if(d<r-1.2&&d>=r*.38&&b>0.55&&bay(cx+x,cy+y)<(b-.4)*.9)c=[122,104,84];s.p(cx+x,cy+y,c);}},
 spring(s,cx,cy,r){let px=null;for(let a=0;a<=6.6*Math.PI;a+=0.05){const q=a/(6.6*Math.PI),R=r*(.1+.82*q*q),x=cx+R*Math.cos(a),y=cy+R*.92*Math.sin(a);if(px)thickLine(s,px[0],px[1],x,y,INK,r>20?2:1);px=[x,y];}
   thickLine(s,px[0],px[1],cx+r*1.12,cy+r*.8,RED,r>20?2:1);s.fill(cx-2,cy-2,cx+2,cy+2,RED);},
 why(s,cx,cy,r){const big=r>20,w=big?Math.round(r*1.35):r,h=Math.round(r*(big?.62:.8));for(let y=-h;y<=h;y++)for(let x=-w;x<=w;x++){const d=(Math.abs(x)/w)**2.6+(Math.abs(y)/h)**2.6;if(d<=1)s.p(cx+x,cy+y-4,d>(big?.86:.7)?INK:[250,246,232]);}
   for(let k=0;k<r*.42;k++){const x=cx-Math.round(r*.4)-Math.round(k*.5),y=cy-5+h+k,q=Math.max(0,Math.round((r*.42-k)*.6));s.fill(x,y,x+q,y,[250,246,232]);s.p(x-1,y,INK);s.p(x+q+1,y,INK);}
   if(big){const l=T7('Perché?');txt7big(s,cx-tw7(l),cy-11,l,RED,2);}else s.txt7(cx-2,cy-7,'?',RED);},
 all(s,cx,cy,r){const q=Math.round(r*.44),o=Math.round(r*.56);fig.candle(s,cx-o,cy-o,q);fig.clock(s,cx+o,cy-o,q);fig.disc(s,cx-o,cy+o,q);fig.why(s,cx+o,cy+o+2,q);}};
const FIGOF={candle:'candle',human:'clock',dustauth:'disc',spring:'spring',mamma:'why',all:'all'};
function flyer(s,o,ox,t){const {x0,y0,x1,y1}=FLY,a=x0+ox,b=x1+ox,c=90+ox,on=prem(o.k),tab=y1-21,last=o.k==='all',paper=last?YEL:[238,232,214];if(a>W+4||b<-4)return;
  shadowBox(s,a,y0,b,y1-4);s.fill(a,y0,b,tab,paper);s.fill(a,y0,b,y0+4,last?INK:RED);
  o.l.forEach((l,k)=>txt7big(s,c-tw7(l),y0+15+k*19,l,INK,2));fig[FIGOF[o.k]](s,c,y0+93,32);
  const L=wrap7(o.d,122,3);L.forEach((l,k)=>s.txt7(c-Math.round(tw7(l)/2),y0+137+k*11,l,SOFT));
  const pw=tw7(o.p)*3;txt7big(s,c-Math.round(pw/2),y0+(L.length>2?173:168),o.p,RED,3);if(o.u)s.txt7(c-Math.round(tw7(o.u)/2),y0+(L.length>2?199:195),o.u,INK);
  // tabs to tear off
  for(let x=a;x<=b;x+=2)s.p(x,tab,[170,164,150]);const n=7,w=(b-a+1)/n,torn=on?1+(TORN[o.k]||0):TORN[o.k]||0;
  for(let i=0;i<n;i++){const p=Math.round(a+i*w),q=Math.round(a+(i+1)*w)-2;if([4,1,5,2,6,0,3].indexOf(i)<Math.min(6,torn))continue;s.fill(p,tab+1,q,y1,paper);for(let y=tab+5;y<y1-2;y+=3)s.fill(p+5,y,p+5+(y%2?6:4),y,last?INK:[150,60,52]);}
  pin(s,c,y0+2,[200,60,50]);
  if(on){const l=T7('PAGATO'),sw=tw7(l)*2+12,sx=c-(sw>>1),sy=y0+82,k=[190,34,34];for(let y=0;y<24;y++)for(let x=0;x<sw;x++){const e=x<2||y<2||x>=sw-2||y>=22;if(e?bay(sx+x,sy+y)<.9:true)s.p(sx+x,sy+y-Math.round(x*.06),e?k:[250,236,226]);}
    glyphs7(l,(gx,gy)=>{for(let u=0;u<2;u++)for(let v=0;v<2;v++){const x=6+gx*2+u,y=5+gy*2+v;if(bay(x,y)<.9)s.p(sx+x,sy+y-Math.round(x*.06),k);}},0,0);}}
const bdMod=i=>(i%OFFERS.length+OFFERS.length)%OFFERS.length;
function bdGo(d,from,t){BD.i=bdMod(BD.i+d);BD.from=from;BD.t0=t;BD.dir=d;nz(0.09,2600,1400,0.05,1.2);buzz(6);UI.seen.bswipe=true;}
renderBoard=function(t,out){if(!MBRD)prepBoard();out.set(MBRD.base);const s=new RGB(W,H,out),n=OFFERS.length;
  const p=clamp((t-BD.t0)/0.28,0,1),e=1-(1-p)**3,drag=P&&P.x0>=12&&!S.trans&&S.view==='board'?P.x-P.x0:0;
  for(const [d,c] of [[6,[176,168,148]],[3,[206,198,178]]]){shadowBox(s,FLY.x0+d,FLY.y0+d,FLY.x1+d,FLY.y1-18+d);s.fill(FLY.x0+d,FLY.y0+d,FLY.x1+d,FLY.y1-18+d,c);}
  if(p<1&&BD.dir>0){flyer(s,OFFERS[BD.i],0,t);flyer(s,OFFERS[bdMod(BD.i-1)],Math.round(BD.from+(-190-BD.from)*e),t);}
  else if(p<1&&BD.dir<0){flyer(s,OFFERS[bdMod(BD.i+1)],0,t);flyer(s,OFFERS[BD.i],Math.round((BD.from-190)*(1-e)),t);}
  else if(drag<-4){flyer(s,OFFERS[bdMod(BD.i+1)],0,t);flyer(s,OFFERS[BD.i],Math.round(drag),t);}
  else if(drag>4){flyer(s,OFFERS[BD.i],0,t);flyer(s,OFFERS[bdMod(BD.i-1)],Math.round(Math.min(0,drag*1.4-190)),t);}
  else flyer(s,OFFERS[BD.i],0,t);
  for(let i=0;i<n;i++){const x=90-n*5+i*10+3;s.fill(x,306,x+3,309,i===BD.i?[255,240,206]:[176,142,100]);}
  // the sign, with what you are paying
  let tot=0;OFFERS.forEach(o=>{if(PREM[o.k]&&(!PREM.all||o.k==='all'))tot+=parseFloat(o.p.replace(',','.'));});const rt='Paghi '+tot.toFixed(2).replace('.',',')+' euro al mese';
  s.dim(30,5,152,32,0.5);s.fill(28,2,150,29,[150,36,30]);s.fill(28,2,150,3,[196,70,56]);s.fill(28,28,150,29,[96,20,18]);for(const x of [36,142])s.fill(x,0,x,2,[60,50,40]);
  s.txt7(89-Math.round(tw7("Il negozio dell'attrito")/2),6,"Il negozio dell'attrito",[255,236,200]);s.txt7(89-Math.round(tw7(rt)/2),17,rt,tot>0?[255,220,120]:[230,190,170]);
  // light: the candle from the lower left; when it is out, the shop's own lamp from above
  const dark=isDark(),lit=dark?1:flameFlicker(t),LV=[0.22,0.46,0.62,0.80,0.98];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const L=dark?0.05+1.12*Math.max(0,1-Math.hypot((x-90)*1.5,Math.max(0,y-60)*0.9)/270):0.16+lit*Math.max(0,1-Math.hypot(x+30,(y-430)*0.85)/470)*1.05;
    const k=LV[clamp(Math.floor(L*4.2+bay(x,y)-0.3),0,4)],j=(y*W+x)*3;out[j]*=k*1.04;out[j+1]*=k*0.95;out[j+2]*=k*0.8;}
  if(!UI.seen.bswipe&&!S.trans){const q=(t%2.2)/2.2,z=ease(clamp(q*1.5,0,1));ghost(out,120-z*56,236,q<0.85?0.8:0);}else if(!UI.seen.board&&!S.trans)ghost(out,92,236+((t%1.4)<0.3?2:0),0.8);};
boardUp=(_bu=>function(x,y,t,tap){const dx=P?P.x-P.x0:0;
  if(!tap){if(P&&P.x0>=12&&Math.abs(dx)>28)bdGo(dx<0?1:-1,dx<0?dx:Math.min(190,dx*1.4),t);return;}
  if(t-BD.t0<0.28)BD.t0=-9; // a tap during the turn still counts
  if(y>=298&&y<=318){const i=Math.floor((x-(90-OFFERS.length*5))/10);if(i>=0&&i<OFFERS.length&&i!==BD.i){const d=i>BD.i?1:-1;BD.i=bdMod(i-d);bdGo(d,d>0?0:0,t);}return;}
  OFFERS.forEach((o,i)=>o.r=i===BD.i?[FLY.x0,FLY.y0,FLY.x1,FLY.y1]:[-9,-9,-9,-9]);_bu(x,y,t,tap);})(boardUp);
hintText=(_ht=>function(t){if(S.view!=='board'||S.trans)return _ht(t);if(!UI.seen.bswipe)return 'Scorri per il prossimo volantino';if(!UI.seen.board)return 'Tocca il volantino per comprarlo';return _ht(t);})(hintText);
// coming in from the dead candle, the new candle is on top
goView=(_g=>function(v){if(v==='board'&&isDark())BD.i=0;return _g.apply(this,arguments);})(goView);

// ---------- Human Error and the weak spring ----------
uiTick=(_u=>{let lt=performance.now()/1000;return function(t){const dt=clamp(t-lt,0,0.25),a=CK.alarm;lt=t;if(prem('human'))CK.alarm=(a+0.05)%12;_u(t);if(prem('human'))CK.alarm=a;
  if(prem('spring'))CK.spring=Math.max(0,CK.spring-dt/180);
  if(prem('human')&&S.playing&&MS.inDisc!==null&&Math.random()<dt/45){SFX.skip();buzz(12);MS.skipT=t;}};})(uiTick);

// ---------- Mamma: before an app opens, she asks why ----------
const MUM={n:{},day:''};
const mumOn=()=>{const A=PCV.app;return !!A&&prem('mamma')&&!A.mok&&!A.launched&&A.n!=='TELEFONO';},mumName=A=>A.label||T7(A.n[0]+A.n.slice(1).toLowerCase());
drawOSFull=(_d=>function(t){if(!mumOn())return _d(t);const A=PCV.app,pop=PCV.popup;
  if(!A.mum){const d=new Date().toDateString();if(MUM.day!==d){MUM.day=d;MUM.n={};}A.mum=MUM.n[A.n]=(MUM.n[A.n]||0)+1;}
  A.t0=t;PCV.app=null;PCV.popup=false;const s=_d(t);PCV.app=A;PCV.popup=pop;
  const x0=14,y0=132,x1=166,y1=222,nm=fit7(pxText(mumName(A)),64);s.dim(x0+3,y0+3,x1+3,y1+3,0.5);s.bevel(x0,y0,x1,y1);tbar7(s,x0+2,y0+2,x1-2,'Mamma');
  const L=A.mum===1?wrap7('Perché apri '+nm+'?',134,3):[...wrap7('Di nuovo '+nm+'?',134,2),'Oggi è la numero '+A.mum];L.forEach((l,k)=>s.txt7(x0+10,y0+24+k*12,l,PW.tx));
  s.bevel(x0+8,y1-26,x0+72,y1-8);s.txt7(x0+40-Math.round(tw7('Hai ragione')/2),y1-21,'Hai ragione',PW.tx);s.bevel(x1-72,y1-26,x1-8,y1-8);s.txt7(x1-40-Math.round(tw7('Mi serve')/2),y1-21,'Mi serve',PW.tx);return s;})(drawOSFull);
tapPCFull=(_t=>function(x,y,t){if(!mumOn()||PCV.start)return _t(x,y,t);if(y<188||y>222)return;if(x<90){PCV.app=null;SFX.click();}else{PCV.app.mok=true;PCV.app.t0=t;SFX.click();}})(tapPCFull);
