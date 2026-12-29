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
const isNight=()=>{try{const m=location.search.match(/ora=(giorno|notte)/);if(m)return m[1]==='notte';}catch(e){}const h=new Date().getHours();return h<7||h>=19;};
function buildRoom(life){
  const r=new M(RW_,H);
  for(let x=0;x<RW_;x+=8){r.rect(x,0,x+3,252,1);r.rect(x+4,0,x+7,252,2);}
  for(let y=6;y<250;y+=12)for(let x=2;x<RW_;x+=8){r.set(x,y,null,1);r.set(x+4,y+6,null,-1);}
  r.rect(0,240,RW_-1,252,19);r.orow(0,RW_-1,240,1);
  // window: real size, cut by the top edge and partly hidden by the monitor (overlap = depth)
  r.box(70,0,192,146,19);r.rect(76,0,186,140,isNight()?24:21);r.rect(129,0,132,140,19);r.rect(76,66,186,69,19);r.box(66,142,196,149,3);r.orow(66,196,142,1);
  // curtain on the right, half drawn, in front of the frame (nothing crosses it)
  for(let x=180;x<=204;x++){const fold=Math.sin((x-180)*0.75);const bot=134-Math.round((x-180)*0.4);r.rect(x,0,x,bot,5);for(let y=0;y<=bot;y++)r.set(x,y,null,fold>0.35?1:fold<-0.35?-1:0);}
  // calendar
  r.box(210,98,242,142,17);r.rect(211,99,241,106,16);{const d=new Date().getDate()-1,cx=213+(d%7)*4,cy=112+Math.floor(d/7)*6;r.ell(cx-2,cy-2,cx+3,cy+3,16,false);r.ell(cx-1,cy-1,cx+2,cy+2,17,false);}
  for(let gx=213;gx<240;gx+=4)for(let gy=112;gy<140;gy+=6)r.set(gx,gy,18,0);
  // two LP sleeves leaning on the wall, real size (31 cm), going behind the monitor, in shadow
  r.box(30,176,108,252,31);r.rect(32,178,106,250,42);r.ell(44,186,96,240,45);r.ell(66,209,74,217,36,false);
  r.box(-14,182,66,252,4);r.orow(0,66,182,1);r.ell(44,186,72,214,31);r.rect(0,182,44,252,4);r.ell(-2,196,32,232,46,false);r.ell(12,210,18,216,4,false);
  // shelf with 3 apps
  const more=typeof prem==='function'&&prem('apps');r.box(2,118,76,123,3);r.orow(2,76,118,1);
  const floppy=(x0,y0,w,h,m,tilt)=>{for(let y=y0;y<=y0+h;y++){const xo=Math.round(tilt*(y0+h-y)/h),a=x0+xo,b=x0+xo+w;r.rect(a,y,b,y,m);r.set(a,y,null,1);r.set(b,y,null,-1);
      const ry=(y-y0)/h;if(ry<0.36){const sa=a+Math.round(w*0.22),sb=a+Math.round(w*0.72);r.rect(sa,y,sb,y,43);if(ry>0.08&&ry<0.3)r.set(sa+Math.round(w*0.32),y,31,0);}
      if(ry>0.5&&ry<0.94){r.rect(a+2,y,b-2,y,17);if(Math.abs(ry-0.66)<0.04||Math.abs(ry-0.8)<0.04)r.orow(a+3,b-4,y,-1);}}r.orow(x0+tilt,x0+tilt+w,y0,1);};
  floppy(20,98,17,19,37,0);floppy(39,99,17,18,38,-5);floppy(56,100,15,17,6,1);
  if(more){for(const [y,m] of [[115,5],[112,7],[109,4]]){r.rect(58,y,76,y+2,m);r.orow(58,76,y,1);r.rect(63,y,70,y,43);}}
  // trailing pothos on the shelf (heart leaves, cream marbling), the vines fall along the wall
  for(let y=106;y<=117;y++)r.rect(5,y,16,y,41);r.ocol(5,106,117,1);r.ocol(16,106,117,-1);r.orow(4,17,106,1);
  const leaf=(x,y,big)=>{const w=big?3:2,h=big?3:2;r.ell(x-w,y-h,x+w,y+h,(x*5+y*3)%4===0?7:22);r.set(x-1,y-1,36,0);if(big)r.set(x+1,y,36,0);r.set(x,y+h,null,-2);};
  for(const [lx,ly,b] of [[10,101,1],[5,103,0],[15,102,0],[11,96,0]]){r.line(lx,ly,10,106,7);leaf(lx,ly,b);}
  const vine=(pts)=>{for(let i=1;i<pts.length;i++){const [x0,y0]=pts[i-1],[x,y,b]=pts[i];r.line(x0,y0,x,y,7);leaf(x+(i%2?3:-3),y,b);}};
  vine([[6,118],[4,128,1],[6,138,0],[3,148,1],[5,158,0],[3,168,1],[6,177,0],[4,186,0]]);
  vine([[14,118],[17,130,0],[15,142,1],[18,153,0],[16,163,1]]);
  // Premium board
  r.box(246,60,294,150,46);r.box(251,66,272,92,17);r.rect(254,70,268,72,16);r.rect(254,76,264,77,18);r.box(276,70,290,98,36);r.rect(279,88,287,92,16);r.box(255,100,287,122,23);r.rect(258,104,276,106,16);r.box(262,128,290,144,17);r.rect(265,132,280,133,18);
  for(const [x,y] of [[261,67],[283,71],[271,101],[276,129]])r.set(x,y,16,0);
  // PC (style chosen with ?pc=, see the comparison sheet)
  const PCST=(()=>{try{const m=location.search.match(/pc=(attuale|a|b|c|mac)/);return m?m[1]:'a';}catch(e){return 'a';}})();ROOM.pcst=PCST;
  if(PCST==='a'){ // compact all-in-one: screen on top, floppy slot and vents below, small feet, no neck
    r.box(68,128,168,250,10);r.rect(76,136,160,214,11);r.rect(79,139,158,211,12);r.orow(70,166,218,-1);r.orow(70,166,219,1);
    for(let x=78;x<104;x+=3)r.rect(x,226,x+1,244,11);r.rect(118,232,152,234,45);r.orow(118,152,235,1);r.box(147,221,156,230,10,true);r.rect(72,251,78,253,11);r.rect(158,251,164,253,11);}
  else if(PCST==='mac'){ // first-Mac-like all-in-one: tall beige box, small screen set high, floppy slot low on the right, no feet
    r.box(70,116,166,252,10);r.orow(72,164,118,1);r.rect(76,128,160,212,11);r.rect(79,139,158,211,12);r.rect(76,128,160,136,10);r.orow(76,160,136,-1);
    r.rect(122,232,152,234,45);r.orow(122,152,235,1);r.rect(146,236,150,237,11);r.box(84,238,92,244,10,true);r.orow(70,166,250,-1);}
  else if(PCST==='b'){ // CRT on a tilt-and-swivel base: a separate round foot under the body, a shadow gap between them
    r.box(66,126,170,236,31);r.box(68,128,168,234,10);r.rect(76,136,160,214,11);r.rect(79,139,158,211,12);
    for(let x=86;x<142;x+=4)r.rect(x,221,x+1,229,11);r.box(147,220,156,229,10,true);
    r.rect(96,235,140,237,45);r.ell(100,236,136,246,10);r.ell(86,244,150,254,10);}
  else if(PCST==='c'){ // CRT standing on a horizontal desktop case: floppy, CD drive, power, LEDs on the case
    r.box(70,128,166,220,10);r.rect(76,134,160,214,11);r.rect(79,139,158,211,12);r.rect(102,221,134,224,10);r.rect(104,221,104,224,11);
    r.box(58,225,178,253,10);r.orow(58,178,239,-1);r.rect(66,230,104,233,45);r.orow(66,104,234,1);r.box(66,242,104,248,10,true);r.rect(150,230,166,248,11);r.box(150,230,166,236,10,true);r.rect(110,244,113,245,22);r.rect(118,244,121,245,16);}
  else { // current: CRT body, neck with its own shading, foot
    r.box(68,128,168,236,10);r.rect(76,136,160,214,11);r.rect(79,139,158,211,12);
    for(let x=86;x<142;x+=4)r.rect(x,222,x+1,230,11);r.box(147,221,156,230,10,true);
    r.box(100,237,136,250,10);r.orow(100,136,237,-2);r.box(90,250,146,255,10);}
  if(typeof prem==='function'&&prem('mamma')){r.box(72,132,94,152,36);for(const [a,b,y] of [[75,90,137],[75,86,141],[75,91,145]])r.line(a,y,b,y+1,18);}
  r.box(64,124,82,142,36);for(const y of [129,132,135,138])r.orow(67,78-(y%3),y,-1);r.box(156,182,172,198,48);for(const y of [187,190,193])r.orow(159,168,y,-1);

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
  // two books, the bonsai stands on them
  r.box(262,245,306,249,38);r.orow(262,300,245,1);r.rect(263,247,300,247,17);r.box(265,250,308,253,4);r.orow(265,300,250,1);
  // bonsai (informal upright juniper): oval unglazed pot with feet, tapering S-shaped trunk, layered foliage pads (dark undersides, light tops)
  r.box(268,237,294,244,46);r.orow(268,294,237,1);r.rect(270,236,292,236,22);r.rect(271,244,273,244,19);r.rect(289,244,291,244,19);
  for(const [x0,y0,x1,y1,w] of [[277,236,274,228,7],[274,228,279,220,6],[279,220,284,213,5],[284,213,281,206,4],[281,206,280,199,3],[276,226,268,222,1],[283,216,292,213,1],[281,209,272,206,1]])for(let k=0;k<w;k++)r.line(x0+k,y0,x1+k,y1,k===0?19:9);
  for(const [cx,cy,rx,ry] of [[267,221,9,3],[293,212,8,3],[271,205,7,3],[281,196,6,4]]){r.ell(cx-rx,cy-ry,cx+rx,cy+ry+1,7,false);r.ell(cx-rx+1,cy-ry-1,cx+rx-1,cy+ry-2,22,false);for(let x=cx-rx+2;x<cx+rx-1;x+=2)r.set(x,cy-ry-1,null,1);r.set(cx-2,cy-ry,36,0);}
  // pen cup with markers, between the clock and the books
  for(const [x,y,c] of [[240,224,16],[243,222,6],[246,225,21],[248,223,22]])r.line(x,y,x,236,c);r.line(244,232,242,226,43);r.line(245,232,247,226,43);r.ell(238,219,244,226,16);r.ell(240,221,242,224,0);r.ell(245,219,251,226,16);r.ell(247,221,249,224,0);r.rect(238,232,250,253,35);r.ocol(238,232,253,1);r.ocol(250,232,253,-1);r.orow(238,250,232,1);
  // desk
  r.rect(0,253,RW_-1,276,8);for(let y=257;y<276;y+=5)r.orow(0,RW_-1,y,(y%2)?1:0);r.orow(0,RW_-1,253,-1);
  r.rect(0,277,RW_-1,283,9);r.orow(0,RW_-1,277,2);r.orow(0,RW_-1,283,-2);
  for(let x=0;x<RW_;x+=8){r.rect(x,284,x+3,361,1);r.rect(x+4,284,x+7,361,2);}r.rect(0,362,RW_-1,367,19);r.orow(0,RW_-1,362,1);r.rect(0,368,RW_-1,H-1,44);for(let y=372;y<H;y+=6)r.orow(0,RW_-1,y,-1);
  
  // cables, 2 px thick with a shadow on the desk, drawn before the objects so they pass behind them
  const cable=(pts)=>{for(let i=1;i<pts.length;i++){const [x0,y0]=pts[i-1],[x1,y1]=pts[i],n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let k=0;k<=n;k++){const x=Math.round(x0+(x1-x0)*k/n),y=Math.round(y0+(y1-y0)*k/n);r.set(x,y,18,0);r.set(x,y+1,18,-1);if(y+2>253&&y+2<277)r.set(x,y+2,null,-2);}}};
  cable([[220,260],[217,256],[206,255],[186,255],[166,254],[146,253]]);
  cable([[116,259],[117,256],[118,253]]);
  cable([[40,251],[48,255],[60,264],[71,273],[75,277],[76,283]]);
  // re-draw desk-standing objects over the desk top edge
  r.box(8,243,42,253,43);r.rect(12,240,38,242,30);r.ell(176,252,200,259,15);r.rect(182,top,194,253,14);if(ROOM.pcst==='attuale')r.box(90,250,146,255,10);else if(ROOM.pcst==='b')r.ell(86,244,150,254,10);r.box(45,250,57,253,19);r.rect(206,252,232,254,42);r.rect(238,250,250,253,35);
  // keyboard (beige, early-Mac style): lies on the desk plane, so it is a trapezoid with a thin front face; grey keys in rows
  for(let y=258;y<=272;y++){const k=(y-258)/14;r.rect(Math.round(74-k*5),y,Math.round(158+k*5),y,10);}r.orow(74,158,258,1);r.rect(69,273,163,275,10);r.orow(69,163,275,-2);r.orow(69,163,273,-1);
  for(let row=0;row<4;row++){const y=260+row*3,k=(y-258)/14,x0=Math.round(77-k*5),x1=Math.round(155+k*5);for(let x=x0;x<=x1-3;x+=4){if(row===3&&x>x0+20&&x<x1-24)continue;r.rect(x,y,x+2,y+1,13);r.set(x,y,null,1);}}
  {const y=269,k=(y-258)/14;r.rect(Math.round(97-k*5),y,Math.round(133+k*5),y+1,13);}
  // mouse (beige box with one wide button), cable to the keyboard
  r.rect(214,261,226,272,10);r.orow(214,226,261,1);r.rect(214,264,226,264,11);r.ocol(226,261,272,-1);r.rect(214,273,226,274,10);r.orow(214,226,274,-2);
  // headphones cord on the desk top, the hanging part is drawn live in renderRoom (it swings)
  // CD drawer hanging under the desk top, pulled out a little: you see the CD cases inside
  r.rect(4,284,62,288,45);for(let x=7;x<60;x+=5)r.rect(x,285,x+3,288,[16,21,38,37,5,6][(x/5|0)%6]);r.box(2,289,64,307,9);r.orow(2,64,289,1);r.box(22,296,44,299,15);r.rect(2,308,64,309,45);
  return r;}
