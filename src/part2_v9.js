// ---------- old OS (palette C) ----------
const PW={desk:[34,88,90],face:[178,168,146],hi:[232,222,196],sh:[106,96,82],dk:[30,24,26],t1:[44,44,96],t2:[92,84,130],tt:[240,230,206],tx:[34,28,30],ic1:[226,186,80],ic2:[96,150,80],ic3:[196,70,52],ic4:[70,110,160]};
class RGB{constructor(w,h,b){this.w=w;this.h=h;this.d=b||new Float32Array(w*h*3);}
 p(x,y,c){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=this.w||y>=this.h)return;const j=(y*this.w+x)*3;this.d[j]=c[0];this.d[j+1]=c[1];this.d[j+2]=c[2];}
 fill(x0,y0,x1,y1,c){for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)this.p(x,y,c);}
 dim(x0,y0,x1,y1,k){for(let y=Math.max(0,y0);y<=Math.min(this.h-1,y1);y++)for(let x=Math.max(0,x0);x<=Math.min(this.w-1,x1);x++){const j=(y*this.w+x)*3;this.d[j]*=k;this.d[j+1]*=k;this.d[j+2]*=k;}}
 txt(x,y,s,c){glyphs(s,(a,b)=>this.p(a,b,c),x,y);}
 bevel(x0,y0,x1,y1,inset){this.fill(x0,y0,x1,y1,PW.face);const hi=inset?PW.sh:PW.hi,dk=inset?PW.hi:PW.dk;
  for(let x=x0;x<=x1;x++){this.p(x,y0,hi);this.p(x,y1,dk);}for(let y=y0;y<=y1;y++){this.p(x0,y,hi);this.p(x1,y,dk);}
  if(!inset){for(let x=x0+1;x<x1;x++)this.p(x,y1-1,PW.sh);for(let y=y0+1;y<y1;y++)this.p(x1-1,y,PW.sh);}}
 tbar(x0,y0,x1,y1,title){for(let x=x0;x<=x1;x++){const t=(x-x0)/Math.max(1,x1-x0);const c=PW.t1.map((v,i)=>v*(1-t)+PW.t2[i]*t);for(let y=y0;y<=y1;y++)this.p(x,y,c);}
  this.txt(x0+2,y0+1,title,PW.tt);this.bevel(x1-6,y0+1,x1-1,y1-1);for(let i=0;i<3;i++){this.p(x1-5+i,y0+2+i,PW.tx);this.p(x1-3-i,y0+2+i,PW.tx);}}
}
const ICONS=['11111|10001|10001|11111|01000','01110|11011|11111|01110|00100','11111|10001|10101|11011|11111','11111|11011|10101|10001|11111','11000|10000|10000|10001|01111','01100|11110|11111|00000|11111'];
const APPS=['MESSAGGI','MAPPE','FOTO','MAIL','TELEFONO','METEO'];
function drawOS(state){ // returns RGB 79x73, no letters: bars stand for text at this size
  const s=new RGB(79,73);s.fill(0,0,78,72,PW.desk);const bar=(x,y,w,c)=>s.fill(x,y+1,x+w,y+2,c);
  const x0=3,y0=3,x1=56,y1=56;s.bevel(x0,y0,x1,y1);for(let x=x0+2;x<=x1-2;x++){const t=(x-x0)/(x1-x0);const c=PW.t1.map((v,i)=>v*(1-t)+PW.t2[i]*t);for(let y=y0+2;y<=y0+8;y++)s.p(x,y,c);}bar(x0+4,y0+3,16,PW.tt);
  s.bevel(x0+3,y0+11,x1-3,y1-3,true);s.fill(x0+4,y0+12,x1-4,y1-4,PW.hi);
  APPS.forEach((n,i)=>{const y=y0+14+i*6;const c=[PW.ic1,PW.ic2,PW.ic3,PW.ic4,PW.ic1,PW.ic4][i];ICONS[i].split('|').forEach((row,j)=>[...row].forEach((b,k)=>{if(b==='1')s.p(x0+6+k,y+j,c)}));bar(x0+13,y+1,10+(n.length*2)%14,PW.sh);});
  s.fill(0,65,78,72,PW.face);for(let x=0;x<79;x++)s.p(x,65,PW.hi);s.bevel(1,66,18,71);bar(4,67,10,PW.tx);s.bevel(62,66,77,71,true);bar(65,67,9,PW.tx);
  if(state.popup){const px0=28,py0=29,px1=76,py1=66;s.dim(px0+2,py0+2,78,72,0.5);s.bevel(px0,py0,px1,py1);for(let x=px0+2;x<=px1-2;x++)for(let y=py0+2;y<=py0+8;y++)s.p(x,y,PW.t1);
   s.fill(px0+4,py0+13,px0+11,py0+20,PW.ic3);s.fill(px0+7,py0+14,px0+8,py0+17,PW.hi);s.p(px0+7,py0+19,PW.hi);s.p(px0+8,py0+19,PW.hi);bar(px0+15,py0+13,26,PW.tx);bar(px0+15,py0+18,20,PW.tx);s.bevel(px0+9,py1-8,px1-9,py1-1);bar(px0+14,py1-6,20,PW.tx);}
  return s;}
// ---------- the room (world 300 x 390), layout 2.2 ----------
const ROOM={flameX:188};
const isNight=()=>{const h=new Date().getHours();return h<7||h>=19;};
function buildRoom(life){
  const r=new M(RW_,H);
  for(let x=0;x<RW_;x+=8){r.rect(x,0,x+3,252,1);r.rect(x+4,0,x+7,252,2);}
  for(let y=6;y<250;y+=12)for(let x=2;x<RW_;x+=8){r.set(x,y,null,1);r.set(x+4,y+6,null,-1);}
  r.rect(0,240,RW_-1,252,19);r.orow(0,RW_-1,240,1);
  // window: real size, cut by the top edge and partly hidden by the monitor (overlap = depth)
  r.box(70,0,192,146,19);r.rect(76,0,186,140,isNight()?24:21);r.rect(129,0,132,140,19);r.rect(76,66,186,69,19);r.box(66,142,196,149,3);r.orow(66,196,142,1);
  // curtain on the left, half drawn, in front of the frame
  for(let x=56;x<=80;x++){const fold=Math.sin((x-56)*0.75);const bot=128+Math.round((x-56)*0.5);r.rect(x,0,x,bot,5);for(let y=0;y<=bot;y++)r.set(x,y,null,fold>0.35?1:fold<-0.35?-1:0);}
  r.rect(60,112,80,116,46);
  // calendar
  r.box(204,98,238,142,17);r.rect(205,99,237,106,16);{const d=new Date().getDate()-1,cx=208+(d%7)*4,cy=112+Math.floor(d/7)*6;r.ell(cx-2,cy-2,cx+3,cy+3,16,false);r.ell(cx-1,cy-1,cx+2,cy+2,17,false);}
  for(let gx=208;gx<236;gx+=4)for(let gy=112;gy<140;gy+=6)r.set(gx,gy,18,0);
  // shelf with 3 apps
  const more=typeof prem==='function'&&prem('apps');r.box(2,118,76,123,3);r.orow(2,76,118,1);r.box(20,104,32,117,37);r.box(35,107,47,117,38);r.box(50,101,62,117,6);
  if(more){r.box(64,113,76,117,5);r.box(64,108,76,112,7);r.box(65,103,75,107,4);}
  // trailing pothos on the shelf (heart leaves, cream marbling), the vines fall along the wall
  for(let y=106;y<=117;y++)r.rect(5,y,16,y,41);r.ocol(5,106,117,1);r.ocol(16,106,117,-1);r.orow(4,17,106,1);
  const leaf=(x,y,big)=>{const w=big?3:2,h=big?3:2;r.ell(x-w,y-h,x+w,y+h,(x*5+y*3)%4===0?7:22);r.set(x-1,y-1,36,0);if(big)r.set(x+1,y,36,0);r.set(x,y+h,null,-2);};
  for(const [lx,ly,b] of [[10,101,1],[5,103,0],[15,102,0],[11,96,0]]){r.line(lx,ly,10,106,7);leaf(lx,ly,b);}
  const vine=(pts)=>{for(let i=1;i<pts.length;i++){const [x0,y0]=pts[i-1],[x,y,b]=pts[i];r.line(x0,y0,x,y,7);leaf(x+(i%2?3:-3),y,b);}};
  vine([[6,118],[4,128,1],[6,138,0],[3,148,1],[5,158,0],[3,168,1],[6,177,0],[4,186,0]]);
  vine([[14,118],[17,130,0],[15,142,1],[18,153,0],[16,163,1]]);
  // music corner: record sleeves leaning on the wall behind the Discman, in shadow
  r.box(14,206,52,247,4);r.ell(18,209,48,243,31);r.rect(14,206,33,247,4);r.ell(22,214,30,222,36,false);
  r.box(2,212,38,252,31);r.rect(4,214,36,250,42);r.ell(10,222,30,242,45);r.ell(18,230,22,234,36,false);
  // Premium board
  r.box(246,60,294,150,46);r.box(251,66,272,92,17);r.rect(254,70,268,72,16);r.rect(254,76,264,77,18);r.box(276,70,290,98,36);r.rect(279,88,287,92,16);r.box(255,100,287,122,23);r.rect(258,104,276,106,16);r.box(262,128,290,144,17);r.rect(265,132,280,133,18);
  for(const [x,y] of [[261,67],[283,71],[271,101],[276,129]])r.set(x,y,16,0);
  // PC
  r.box(68,128,168,236,10);r.rect(76,136,160,214,11);r.rect(79,139,158,211,12);
  for(let x=86;x<142;x+=4)r.rect(x,222,x+1,230,11);r.box(147,221,156,230,10,true);
  if(typeof prem==='function'&&prem('mamma')){r.box(72,132,94,152,36);for(const [a,b,y] of [[75,90,137],[75,86,141],[75,91,145]])r.line(a,y,b,y+1,18);}r.box(100,237,136,250,10);r.box(90,250,146,255,10);
  r.box(69,130,79,139,36);r.orow(70,78,133,-1);r.orow(70,76,136,-1);r.box(157,196,166,205,48);
  r.rect(72,262,162,272,13);r.orow(72,162,272,-2);for(let row=0;row<3;row++)for(let x=74+row;x<160;x+=4){r.set(x,264+row*3,null,1);r.set(x+1,264+row*3,null,1);}

  // Discman + headphones
  r.box(8,243,42,253,43);r.rect(12,240,38,242,30);r.line(42,250,52,256,18);r.line(52,256,64,258,18);r.ell(62,255,70,261,31);
  // hourglass
  r.box(45,221,57,224,19);r.box(45,250,57,253,19);
  for(let y=225;y<=249;y++){const w=Math.round(Math.abs(y-237)/12*4)+1;r.rect(51-w,y,51+w,y,47);}
  for(let y=242;y<=249;y++){const w=Math.round(Math.abs(y-237)/12*4);r.rect(51-w,y,51+w,y,48);}
  for(let y=227;y<=231;y++){const w=Math.round(Math.abs(y-237)/12*4)-1;if(w>=0)r.rect(51-w,y,51+w,y,48);}
  // candle (height = life)
  const top=Math.round(253-56*life);ROOM.candleTop=top;
  r.ell(176,252,200,259,15);r.rect(182,top,194,253,14);r.ocol(182,top,253,1);r.ocol(194,top,253,-1);r.orow(182,194,top,1);
  r.rect(185,top,186,top+6,14);r.rect(191,top,192,top+12,14);
  // alarm clock, same Braun-style clock as the close-up: square black body, black face, white hands
  r.box(204,222,234,252,31);r.orow(204,234,222,2);r.rect(207,225,231,249,18);r.rect(206,252,232,254,42);r.box(224,219,232,222,42);
  for(let a=0;a<12;a++){const t=a/12*2*Math.PI;r.set(219+Math.round(10*Math.sin(t)),237-Math.round(10*Math.cos(t)),41,a%3?0:1);}
  const d=new Date(),hh=(d.getHours()%12+d.getMinutes()/60)/12*2*Math.PI,mm=d.getMinutes()/60*2*Math.PI;
  r.line(219,237,219+5*Math.sin(hh),237-5*Math.cos(hh),41);r.line(219,237,219+8*Math.sin(mm),237-8*Math.cos(mm),41);r.set(219,237,6,0);
  // bonsai on the right: shallow ceramic pot, twisted trunk, cloud-shaped foliage pads
  r.box(266,246,296,253,39);r.orow(266,296,246,1);r.rect(268,253,271,254,39);r.rect(291,253,294,254,39);r.rect(268,244,294,245,9);
  for(const [x0,y0,x1,y1,w] of [[281,244,277,234,3],[277,234,284,225,3],[284,225,280,216,2],[280,216,283,208,2],[284,225,292,220,1],[277,234,269,229,1]])for(let k=0;k<w;k++)r.line(x0+k,y0,x1+k,y1,9);
  for(const [cx,cy,rx,ry] of [[270,226,8,4],[292,217,8,4],[281,206,9,5],[285,214,6,3]]){r.ell(cx-rx,cy-ry,cx+rx,cy+ry,7);r.ell(cx-rx+2,cy-ry,cx+rx-2,cy,22,false);for(let x=cx-rx+1;x<cx+rx;x+=3)r.set(x,cy-ry+1,null,1);}
  // desk
  r.rect(0,253,RW_-1,276,8);for(let y=257;y<276;y+=5)r.orow(0,RW_-1,y,(y%2)?1:0);r.orow(0,RW_-1,253,-1);
  r.rect(0,277,RW_-1,H-1,9);r.orow(0,RW_-1,277,2);
  // re-draw desk-standing objects over the desk top edge
  r.box(8,243,42,253,43);r.rect(12,240,38,242,30);r.ell(176,252,200,259,15);r.rect(182,top,194,253,14);r.box(90,250,146,255,10);r.box(45,250,57,253,19);
  // mug with pens, at the front of the desk
  r.line(166,262,163,249,6);r.line(168,262,169,247,18);r.line(171,262,174,250,4);r.rect(163,258,174,273,35);r.ocol(163,258,273,1);r.ocol(174,258,273,-1);r.orow(163,174,258,1);r.ell(159,261,163,269,35,false);r.ell(160,263,162,267,8,false);
  // notebooks lying on the desk
  r.rect(4,262,40,267,4);r.orow(4,40,262,1);r.rect(5,268,39,269,17);r.rect(8,270,44,274,38);r.orow(8,44,270,1);r.rect(9,275,43,275,17);
  // 90s Walkman headphones hanging from the desk edge by their cord: thin metal band, orange foam pads
  r.line(42,250,52,262,18);r.line(52,262,60,276,18);r.line(60,276,63,290,18);r.line(63,290,62,300,18);
  for(let a=0;a<=180;a+=4){const an=a*Math.PI/180;r.set(64+Math.cos(an)*11,318-Math.sin(an)*13,43,a<90?1:-1);}
  r.ell(48,312,57,326,37);r.ell(71,312,80,326,37);for(let y=313;y<326;y+=2)for(let x=49;x<57;x+=2){r.set(x+((y>>1)&1),y,null,1);r.set(x+71-48+((y>>1)&1),y,null,1);}
  r.rect(56,316,58,322,31);r.rect(70,316,72,322,31);
  // CD drawer
  r.box(6,284,44,318,9);r.box(24,302,40,305,15);r.rect(22,288,42,295,17);r.ell(29,288,35,294,32);r.set(32,291,18,0);
  return r;}
