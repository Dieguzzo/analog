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
  // window
  r.box(84,20,156,94,19);r.rect(88,24,152,90,isNight()?24:21);r.rect(118,24,121,90,19);r.rect(88,55,152,58,19);r.box(82,94,158,98,3);
  // painting + calendar
  r.box(176,38,222,88,19);r.rect(180,42,218,84,21);for(let x=180;x<=218;x++){const hy=Math.round(64+(x-199)**2/34);r.rect(x,Math.max(hy,42),x,84,22);}
  r.box(182,100,216,144,17);r.rect(183,101,215,108,16);{const d=new Date().getDate()-1,cx=186+(d%7)*4,cy=114+Math.floor(d/7)*6;r.ell(cx-2,cy-2,cx+3,cy+3,16,false);r.ell(cx-1,cy-1,cx+2,cy+2,17,false);}
  for(let gx=186;gx<214;gx+=4)for(let gy=114;gy<142;gy+=6)r.set(gx,gy,18,0);
  // shelf with 3 apps
  const more=typeof prem==='function'&&prem('apps');r.box(4,118,more?82:58,123,3);r.box(8,104,20,117,37);r.box(24,107,36,117,38);r.box(40,101,52,117,6);
  if(more){r.box(56,106,66,117,5);r.box(68,103,78,117,7);r.box(80,108,82,117,4);}
  // Premium board
  r.box(246,60,294,150,46);r.box(251,66,272,92,17);r.rect(254,70,268,72,16);r.rect(254,76,264,77,18);r.box(276,70,290,98,36);r.rect(279,88,287,92,16);r.box(255,100,287,122,23);r.rect(258,104,276,106,16);r.box(262,128,290,144,17);r.rect(265,132,280,133,18);
  for(const [x,y] of [[261,67],[283,71],[271,101],[276,129]])r.set(x,y,16,0);
  // PC
  r.box(68,128,168,236,10);r.rect(76,136,160,214,11);r.rect(79,139,158,211,12);
  for(let x=86;x<142;x+=4)r.rect(x,222,x+1,230,11);r.box(147,221,156,230,10,true);
  if(typeof prem==='function'&&prem('mamma')){r.box(72,132,94,152,36);for(const [a,b,y] of [[75,90,137],[75,86,141],[75,91,145]])r.line(a,y,b,y+1,18);}r.box(100,237,136,250,10);r.box(90,250,146,255,10);
  r.rect(80,262,156,272,13);r.orow(80,156,272,-2);for(let row=0;row<3;row++)for(let x=82+row;x<154;x+=4){r.set(x,264+row*3,null,1);r.set(x+1,264+row*3,null,1);}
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
  // potted plant (pothos in a terracotta pot), leaves trailing over the rim
  for(let y=236;y<=253;y++){const w=Math.round(9-(y-236)*0.18);r.rect(262-w,y,262+w,y,37);}r.box(251,233,273,237,37);r.orow(251,273,233,1);
  const LV=[[262,222,7],[254,226,6],[270,225,6],[258,214,5],[267,215,5],[250,218,4],[274,218,4],[262,206,4],[246,230,4],[278,232,4],[281,241,3],[244,240,3],[283,249,3]];
  for(const [lx,ly,lr] of LV){r.ell(lx-lr,ly-lr*0.7,lx+lr,ly+lr*0.7,lr>4?22:7);r.line(lx,ly,262,234,22);}
  r.line(278,232,281,241,22);r.line(281,241,283,249,22);r.line(246,230,244,240,22);
  // desk
  r.rect(0,253,RW_-1,276,8);for(let y=257;y<276;y+=5)r.orow(0,RW_-1,y,(y%2)?1:0);r.orow(0,RW_-1,253,-1);
  r.rect(0,277,RW_-1,H-1,9);r.orow(0,RW_-1,277,2);
  // re-draw desk-standing objects over the desk top edge
  r.box(8,243,42,253,43);r.rect(12,240,38,242,30);r.ell(176,252,200,259,15);r.rect(182,top,194,253,14);r.box(90,250,146,255,10);r.box(45,250,57,253,19);
  // CD drawer
  r.box(6,284,58,318,9);r.box(24,302,40,305,15);r.rect(22,288,42,295,17);r.ell(29,288,35,294,32);r.set(32,291,18,0);
  return r;}
