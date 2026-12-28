// ---------- shared helpers for close-up views ----------
function thickLine(s,x0,y0,x1,y1,c,w){const n=Math.ceil(Math.hypot(x1-x0,y1-y0));for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;for(let a=-(w>>1);a<=(w>>1);a++)for(let b=-(w>>1);b<=(w>>1);b++)s.p(x+a,y+b,c);}}
function txt7big(s,x,y,str,c,k){glyphs7(str,(a,b)=>s.fill(x+(a-x)*k,y+(b-y)*k,x+(a-x)*k+k-1,y+(b-y)*k+k-1,c),x,y);}
function beep(freq,dur,when,vol=0.04,type='square'){if(!AC)return;const t0=when||AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(0.001,t0+dur);o.connect(g).connect(AC.destination);o.start(t0);o.stop(t0+dur+0.02);}
// ---------- 1. the door (lock screen) ----------
const DOOR={ang:0,drag:null,openT:null,peep:false,note:null};
const NOTES=[{x:44,t:['Messaggio','21:14'],b:'Ci sei stasera?'},{x:98,t:['Chiamata','persa 20:02'],b:'Numero sconosciuto'}];
let MDOOR=null;
function prepDoor(){const r=new M(W,H);for(let x=0;x<W;x+=8){r.rect(x,0,x+3,H-1,1);r.rect(x+4,0,x+7,H-1,2);}
  r.box(12,32,168,378,19);r.rect(18,38,162,377,3);for(const [a,b,c,d] of [[28,50,152,170],[28,190,152,360]]){r.box(a,b,c,d,3,true);}
  r.box(64,78,116,92,15);r.text(73,82,'ANALOG',18);r.ell(84,112,96,124,43);r.ell(87,115,93,121,18,false);
  r.ell(128,193,140,205,15);r.rect(0,378,W-1,H-1,44);r.box(36,378,144,389,46);
  const out=new Float32Array(W*H*3);litInto(r,[[90,-10,1.1,90],[90,260,0.35,90]],0.08,out);MDOOR={map:r,base:out};}
function renderDoor(t,out){if(!MDOOR)prepDoor();const s=new RGB(W,H,out);
  if(DOOR.openT!==null){const p=clamp((t-DOOR.openT)/0.9,0,1);renderRoom(t,out);const keep=new Float32Array(out);out.set(MDOOR.base);
    for(let y=38;y<=377;y++)for(let x=18;x<=162;x++){const j=(y*W+x)*3;out[j]=keep[j];out[j+1]=keep[j+1];out[j+2]=keep[j+2];}
    const w=Math.max(1,Math.round(144*Math.cos(p*Math.PI/2)));for(let y=38;y<=377;y++)for(let x=0;x<w;x++){const sx=18+Math.floor(x/w*144),j=(y*W+sx)*3,k=(y*W+18+x)*3,sh=0.75+0.25*(1-p);out[k]=MDOOR.base[j]*sh;out[k+1]=MDOOR.base[j+1]*sh;out[k+2]=MDOOR.base[j+2]*sh;}
    if(p>=1){S.view='room';DOOR.openT=null;DOOR.ang=0;}return;}
  out.set(MDOOR.base);
  const d=new Date(),hm=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');txt7big(s,90-tw7(hm),6,hm,[240,230,206],2);
  NOTES.forEach(n=>{s.fill(n.x,370,n.x+34,377,RW[17][3]);s.fill(n.x,369,n.x+34,369,RW[17][4]);});
  const a=DOOR.ang*Math.PI/180;thickLine(s,134,199,134+22*Math.cos(a),199+22*Math.sin(a),RW[15][4],3);s.fill(132,197,136,201,RW[15][5]);
  if(DOOR.peep){s.dim(0,0,W-1,H-1,0.35);for(let y=-62;y<=62;y++)for(let x=-62;x<=62;x++){const r=Math.hypot(x,y);if(r>62)continue;s.p(90+x,190+y,r>58?RW[15][3]:[26+ (62-r)*0.4,30+(62-r)*0.4,40+(62-r)*0.5]);}
    ['2 notifiche','1 messaggio','1 chiamata persa'].forEach((l,k)=>s.txt7(90-tw7(l)/2,166+k*14,l,k?[200,196,186]:[240,230,206]));}
  if(DOOR.note!==null){const n=NOTES[DOOR.note];s.dim(0,0,W-1,H-1,0.4);s.fill(24,150,156,240,RW[17][4]);s.fill(24,150,156,151,RW[17][5]);s.txt7(34,162,n.t[0]+' · '+n.t[1],PW.tx);s.txt7(34,184,n.b,[70,62,54]);}
  if(!UI.seen.door&&!DOOR.peep&&DOOR.note===null){const p=(t%1.8)/1.8;ghost(out,144,200+ease(Math.min(1,p*1.3))*18,0.75);}}
function doorDown(x,y,t){DOOR.eat=false;if(DOOR.peep){DOOR.peep=false;DOOR.eat=true;return true;}if(DOOR.note!==null){DOOR.note=null;DOOR.eat=true;return true;}
  if(x>=118&&x<=166&&y>=182&&y<=224){DOOR.drag={y0:y};return true;}return false;}
function doorMove(x,y){if(DOOR.drag)DOOR.ang=clamp((y-DOOR.drag.y0)*2.2,0,55);}
function doorUp(x,y,t,tap){if(DOOR.drag){DOOR.drag=null;if(DOOR.ang>35){DOOR.openT=t;UI.seen.door=true;beep(220,0.12,0,0.03,'triangle');}else DOOR.ang=0;return;}
  if(!tap||DOOR.eat)return;if(Math.hypot(x-90,y-118)<12){DOOR.peep=true;return;}NOTES.forEach((n,i)=>{if(x>=n.x-4&&x<=n.x+38&&y>=362&&y<=386)DOOR.note=i;});}
// ---------- 4. the alarm clock up close ----------
var CK={alarm:7.5,active:true,spring:0.6,ringT:null,drag:null,keyA:0,rangToday:null};
let MCLK=null;
function prepClock(){const r=new M(W,H);r.rect(0,0,W-1,H-1,8);for(let y=4;y<H;y+=6)r.orow(0,W-1,y,((y/6|0)%2)?1:-1);
  r.ell(26,96,76,140,16);r.ell(104,96,154,140,16);r.box(84,104,96,116,16);
  r.ell(16,126,164,276,16);r.ell(30,140,150,262,17);r.line(48,262,34,300,16);r.line(49,262,35,300,16);r.line(132,262,146,300,16);r.line(131,262,145,300,16);
  for(let a=0;a<60;a++){const an=a/60*2*Math.PI,R=a%5?56:52;for(let rr=R;rr<=57;rr++)r.set(90+Math.round(rr*Math.sin(an)),201-Math.round(rr*Math.cos(an)),18,0);}
  r.text(85,149,'12',18);r.text(136,199,'3',18);r.text(89,247,'6',18);r.text(42,199,'9',18);
  const out=new Float32Array(W*H*3);litInto(r,[[-10,150,1.0,90],[90,200,0.4,90]],0.12,out);MCLK={map:r,base:out};}
const ckTime=()=>{const h=Math.floor(CK.alarm)%12||12,m=Math.round((CK.alarm%1)*60);return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');};
function renderClock(t,out){if(!MCLK)prepClock();out.set(MCLK.base);const s=new RGB(W,H,out);
  const ring=CK.ringT!==null&&t-CK.ringT<1.6,sh=ring?(Math.floor(t*30)%2?1:-1):0;
  if(sh){const c=new Float32Array(out);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const sx=clamp(x-sh,0,W-1),j=(y*W+x)*3,k=(y*W+sx)*3;out[j]=c[k];out[j+1]=c[k+1];out[j+2]=c[k+2];}}
  // stop button (up = alarm armed)
  s.fill(78,CK.active?112:117,102,124,RW[15][CK.active?4:2]);s.fill(78,CK.active?112:117,102,CK.active?113:118,RW[15][5]);
  if(ring){s.fill(87+(Math.floor(t*30)%2?-6:6),100,93+(Math.floor(t*30)%2?-6:6),106,RW[15][4]);}
  // key on the side
  const ka=CK.keyA;s.fill(160,192,168,204,RW[15][3]);thickLine(s,170,198-10*Math.cos(ka),170,198+10*Math.cos(ka),RW[15][4],3);
  const d=new Date(),hr=(d.getHours()%12+d.getMinutes()/60)/12*2*Math.PI,mn=(d.getMinutes()+d.getSeconds()/60)/60*2*Math.PI,sc=(CK.spring>0?d.getSeconds():CK.stopSec||0)/60*2*Math.PI;
  if(CK.spring<=0&&CK.stopSec===undefined)CK.stopSec=d.getSeconds();if(CK.spring>0)CK.stopSec=undefined;
  const al=CK.alarm/12*2*Math.PI;thickLine(s,90+sh,201,90+sh+40*Math.sin(al),201-40*Math.cos(al),[196,150,60],1);s.fill(88+sh+40*Math.sin(al),199-40*Math.cos(al),92+sh+40*Math.sin(al),203-40*Math.cos(al),[196,150,60]);
  thickLine(s,90+sh,201,90+sh+30*Math.sin(hr),201-30*Math.cos(hr),[40,34,34],3);thickLine(s,90+sh,201,90+sh+46*Math.sin(mn),201-46*Math.cos(mn),[40,34,34],2);
  thickLine(s,90+sh,201,90+sh+50*Math.sin(sc),201-50*Math.cos(sc),[178,44,36],1);s.fill(88+sh,199,92+sh,203,[40,34,34]);
  // paper tag with the alarm time
  s.fill(40,316,140,352,RW[17][4]);s.txt7(48,322,'Sveglia '+ckTime(),PW.tx);s.txt7(48,336,CK.active?'Attiva':'Spenta',CK.active?[70,62,54]:[178,44,36]);
  // spring gauge on the tag (show, don't tell): how much charge is left
  s.fill(110,338,134,341,[106,96,82]);s.fill(110,338,110+Math.round(24*CK.spring),341,CK.spring>0.15?[150,190,90]:[200,80,60]);
  if(CK.thud&&t-CK.thud<0.3){s.fill(86,100,94,108,RW[15][3]);}
  if(!UI.seen.clock){const p=(t%1.8)/1.8;ghost(out,166,190+ease(Math.min(1,p*1.3))*20,0.75);}
  else if(!UI.seen.alarm){const p=(t%2)/2,a0=CK.alarm/12*2*Math.PI,a1=a0+ease(Math.min(1,p*1.3))*0.8;ghost(out,88+40*Math.sin(a1),199-40*Math.cos(a1),0.7);}}
function clockDown(x,y,t){if(x>=154&&x<=180&&y>=180&&y<=216){CK.drag={k:'key',y0:y,last:y};return;}
  const al=CK.alarm/12*2*Math.PI,tx=90+40*Math.sin(al),ty=201-40*Math.cos(al);if(Math.hypot(x-tx,y-ty)<16){CK.drag={k:'hand'};return;}}
function setAlarm(x,y){let a=Math.atan2(x-90,-(y-201));if(a<0)a+=2*Math.PI;let h=a/(2*Math.PI)*12;h=Math.round(h*12)/12;CK.alarm=h;}
function clockMove(x,y){if(!CK.drag)return;if(CK.drag.k==='hand'){setAlarm(x,y);UI.seen.alarm=true;}else{const dy=y-CK.drag.last;if(Math.abs(dy)>3){CK.keyA+=dy*0.15;CK.spring=clamp(CK.spring+Math.abs(dy)*0.004,0,1);CK.drag.last=y;UI.seen.clock=true;if(Math.random()<0.4)beep(1800,0.02,0,0.015);}}}
function clockUp(x,y,t,tap){const was=CK.drag;CK.drag=null;if(!tap||was&&was.k==='key')return;
  if(x>=74&&x<=106&&y>=104&&y<=128){CK.active=!CK.active;beep(600,0.05,0,0.03);return;}
  if((Math.hypot(x-51,y-118)<26)||(Math.hypot(x-129,y-118)<26))ringNow(t);}
function ringNow(t){if(CK.spring<=0){beep(140,0.08,0,0.04,'triangle');CK.thud=t;return;}CK.ringT=t;if(AC){const now=AC.currentTime;for(let i=0;i<12;i++)beep(i%2?1400:1250,0.07,now+i*0.12,0.03);}}
// ---------- 6. the Premium noticeboard up close ----------
const OFFERS=[{k:'candle',r:[10,40,84,112],l:['Candela','nuova','2,99 al mese']},{k:'boot',r:[94,44,170,104],l:['Avvio','rapido','1,99']},
 {k:'apps',r:[12,122,86,188],l:['+3 app','sulla mensola','0,99']},{k:'dust',r:[96,116,170,190],l:['Niente','polvere','0,99']},
 {k:'wind',r:[14,200,90,270],l:['Ricarica','senza cavo','1,49']},{k:'mamma',r:[100,204,170,280],l:['Mamma','Premium','4,99']},
 {k:'all',r:[30,294,150,352],l:['Tutto incluso','zero attrito','9,99 al mese']}];
const PREM={};let MBRD=null;
function prepBoard(){const r=new M(W,H);for(let x=0;x<W;x+=8){r.rect(x,0,x+3,H-1,1);r.rect(x+4,0,x+7,H-1,2);}r.box(2,24,178,364,19);r.rect(8,30,172,358,46);
  const rng=mulberry(5);for(let i=0;i<900;i++)r.set(8+Math.floor(rng()*164),30+Math.floor(rng()*328),null,rng()<0.5?1:-1);
  const out=new Float32Array(W*H*3);litInto(r,[[150,20,1.0,110],[30,300,0.4,80]],0.1,out);MBRD={map:r,base:out};}
function renderBoard(t,out){if(!MBRD)prepBoard();out.set(MBRD.base);const s=new RGB(W,H,out);
  OFFERS.forEach((o,i)=>{const [x0,y0,x1,y1]=o.r,paper=i%3===1?[232,214,150]:i===6?[214,232,224]:[236,228,206];s.fill(x0+2,y0+2,x1+2,y1+2,[60,40,28]);s.fill(x0,y0,x1,y1,paper);
    o.l.forEach((l,k)=>s.txt7(x0+6,y0+8+k*13,l,k===2?[178,44,36]:PW.tx));s.fill((x0+x1>>1)-1,y0+2,(x0+x1>>1)+1,y0+4,[178,44,36]);
    if(PREM[o.k]||PREM.all){const sx=x0+8,sy=y1-18;for(let k=0;k<2;k++){s.fill(sx-k,sy-k,sx+52+k,sy-k,[190,40,40]);s.fill(sx-k,sy+12+k,sx+52+k,sy+12+k,[190,40,40]);s.fill(sx-k,sy-k,sx-k,sy+12+k,[190,40,40]);s.fill(sx+52+k,sy-k,sx+52+k,sy+12+k,[190,40,40]);}s.txt7(sx+6,sy+3,'PAGATO',[190,40,40]);}});
  if(!UI.seen.board){const p=(t%1.4)/1.4;ghost(out,52,80+(p<0.3?2:0),0.75);}}
function boardUp(x,y,t,tap){if(!tap)return;OFFERS.forEach(o=>{const [x0,y0,x1,y1]=o.r;if(x>=x0&&x<=x1&&y>=y0&&y<=y1){PREM[o.k]=!PREM[o.k];UI.seen.board=true;applyPremium(o.k);if(PREM[o.k]&&AC){beep(880,0.08,AC.currentTime,0.03,'triangle');beep(1320,0.12,AC.currentTime+0.09,0.03,'triangle');}}});}
function applyPremium(k){const on=PREM[k]||PREM.all;if(k==='apps'||k==='mamma'||k==='all')prepRoom(true);if((k==='candle'||k==='all')&&on){S.life=1;prepRoom(true);}if(k==='dust'||k==='all')for(let i=0;i<6;i++)MS.dust[i]=on?0:undefined;}
const prem=k=>!!(PREM[k]||PREM.all);
// ---------- hourglass timer (in the room) ----------
const HGL={t0:null,dur:300};
function hourglassOverlay(t,P){if(HGL.t0===null)return;const p=clamp((t-HGL.t0)/HGL.dur,0,1);const sand=RW[48][3],glass=RW[47][2];
  for(let y=226;y<=249;y++){const w=Math.round(Math.abs(y-237)/12*4);for(let x=51-w;x<=51+w;x++)P(x,y,glass);}
  const top=Math.round(5*(1-p)),bot=Math.round(7*p);for(let k=0;k<top;k++){const y=232-k,w=Math.round(Math.abs(y-237)/12*4)-1;for(let x=51-w;x<=51+w;x++)P(x,y,sand);}
  for(let k=0;k<bot;k++){const y=249-k,w=Math.round(Math.abs(y-237)/12*4);for(let x=51-w;x<=51+w;x++)P(x,y,sand);}
  if(p<1&&Math.floor(t*8)%2)P(51,237+Math.floor((t*30)%10)/2,sand);
  if(p>=1&&!HGL.done){HGL.done=true;if(AC){beep(988,0.4,AC.currentTime,0.03,'triangle');beep(1318,0.6,AC.currentTime+0.25,0.03,'triangle');}}}
