const VOL=(()=>{try{const m=location.search.match(/volumi=(piatti|rilievo|avanti|davanti)/);return m?m[1]:'avanti';}catch(e){return 'avanti';}})();
const PIANTA=(()=>{try{const m=location.search.match(/pianta=(vecchia|viva|media|folta)/);return m?m[1]:LS('pianta','viva');}catch(e){return 'viva';}})();
// ---------- the power button and the floppy slot of the PC, on one line and flush with the screen; [close-up, room] ----------
const PCD=(()=>{const SL=[[80,222,138,225],[112,234,146,236]],BT=[[147,216,162,231],[151,231,160,240]],LD=[[152,221,157,226],[154,234,157,237]],n=room=>room?1:0;
  return {slot:room=>SL[n(room)],led:room=>LD[n(room)],mid:room=>{const b=BT[n(room)];return [(b[0]+b[2])>>1,(b[1]+b[3])>>1];},
    hit(x,y,room){const b=BT[n(room)],m=room?6:9;return x>=b[0]-m&&x<=b[2]+m&&y>=b[1]-m&&y<=b[3]+m;},lit(x,y){const l=LD[0];return x>=l[0]&&x<=l[2]&&y>=l[1]&&y<=l[3];},
    // the light in the button: slow when it waits, still when it is on, quick while the drive works
    col(t){if(FL.ins&&FL.ins.st==='read'&&Math.floor(t*8)%2)return [40,90,40];return S.pc==='on'?[120,255,120]:S.pc==='boot'?[255,220,120]:Math.sin(t*2.2)>0?[230,150,40]:[120,70,20];},
    draw(r,room){const s=SL[n(room)];r.rect(...s,45);r.orow(s[0],s[2],s[3]+1,1);r.box(...BT[n(room)],10,true);}};})();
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
  if(typeof COVERS!=='undefined'&&COVERS.length>=2){ // test with real covers: two square sleeves, the pixels are painted live by coverFx
    r.rect(24,172,104,252,51);r.orow(24,104,172,1);r.rect(-6,182,74,252,50);r.orow(-6,74,182,1);r.ocol(74,182,252,-1);}
  else{
  // back sleeve (navy, Swiss-style cover): only its top shows above the red one, so the title line and the orange square sit at the top
  r.box(24,172,104,252,5);r.orow(24,104,172,1);r.rect(30,175,40,180,37);r.ocol(40,175,180,-1);for(let x=44;x<=64;x+=2)r.set(x,177,13,0);r.rect(44,179,58,179,13);
  // front sleeve (red, original cover: a sun setting into a striped sea, small title), leaning in front of the other and going behind the PC
  r.box(-14,182,80,252,4);r.orow(-14,80,182,1);r.ocol(80,182,252,-1);
  for(let y=200;y<=224;y++)for(let x=6;x<=36;x++){const d=Math.hypot(x-21,y-224);if(d<=14)r.set(x,y,d>11?15:36,d>11?0:1);}
  for(let y=224;y<=246;y++){r.rect(-12,y,80,y,5);if((y-224)%4===0)for(let x=-12;x<=80;x++)if(((x+(y>>2)*3)>>2)%2===0)r.set(x,y,39,0);}
  for(let y=226;y<=240;y+=3){const w=Math.max(2,14-(y-226));r.rect(21-w,y,21+w,y,36);}
  r.rect(-10,186,30,187,17);r.rect(-10,190,14,190,17);
  }
  // shelf with 3 apps
  const more=typeof prem==='function'&&prem('apps');r.box(2,118,76,123,3);r.orow(2,76,118,1);
  const floppy=(x0,y0,w,h,m,tilt)=>{for(let y=y0;y<=y0+h;y++){const xo=Math.round(tilt*(y0+h-y)/h),a=x0+xo,b=x0+xo+w;r.rect(a,y,b,y,m);r.set(a,y,null,1);r.set(b,y,null,-1);
      const ry=(y-y0)/h;if(ry<0.36){const sa=a+Math.round(w*0.22),sb=a+Math.round(w*0.72);r.rect(sa,y,sb,y,43);if(ry>0.08&&ry<0.3)r.set(sa+Math.round(w*0.32),y,31,0);}
      if(ry>0.5&&ry<0.94){r.rect(a+2,y,b-2,y,17);if(Math.abs(ry-0.66)<0.04||Math.abs(ry-0.8)<0.04)r.orow(a+3,b-4,y,-1);}}r.orow(x0+tilt,x0+tilt+w,y0,1);};
  floppy(20,98,17,19,37,0);floppy(39,99,17,18,38,-5);floppy(58,99,15,18,6,0);
  if(more){for(const [y,m] of [[115,5],[112,7],[109,4]]){r.rect(58,y,76,y+2,m);r.orow(58,76,y,1);r.rect(63,y,70,y,43);}}
  // trailing pothos on the shelf. ?pianta=vecchia (default, the first version, fixed) | viva (same plant, lit live and swaying) | media (small heart leaves, sparser) | folta (dense heart leaves)
  for(let y=106;y<=117;y++)r.rect(5,y,16,y,41);r.ocol(5,106,117,1);r.ocol(16,106,117,-1);r.orow(4,17,106,1);
  const leaf=(x,y,big)=>{const w=big?3:2,h=big?3:2;r.ell(x-w,y-h,x+w,y+h,(x*5+y*3)%4===0?7:22);r.set(x-1,y-1,36,0);if(big)r.set(x+1,y,36,0);r.set(x,y+h,null,-2);};
  if(PIANTA==='vecchia'){const leaf=(x,y,big)=>{const w=big?3:2,h=big?3:2;r.ell(x-w,y-h,x+w,y+h,(x*5+y*3)%4===0?7:22);r.set(x-1,y-1,36,0);if(big)r.set(x+1,y,36,0);r.set(x,y+h,null,-2);};
    for(const [lx,ly,b] of [[10,101,1],[5,103,0],[15,102,0],[11,96,0]]){r.line(lx,ly,10,106,7);leaf(lx,ly,b);}
    const vine=(pts)=>{for(let i=1;i<pts.length;i++){const [x0,y0]=pts[i-1],[x,y,b]=pts[i];r.line(x0,y0,x,y,7);leaf(x+(i%2?3:-3),y,b);}};
    vine([[6,118],[4,128,1],[6,138,0],[3,148,1],[5,158,0],[3,168,1],[6,177,0],[4,186,0]]);vine([[14,118],[17,130,0],[15,142,1],[18,153,0],[16,163,1]]);}
  // Premium board
  r.box(246,60,294,150,46); // the same photocopies you see up close: coloured paper, a black band, a drawing, the strips to tear off
  const flyer=(x0,y0,x1,y1,m,fig)=>{r.box(x0,y0,x1,y1,m);r.rect(x0,y0,x1,y0+4,18);for(let x=x0+3;x<x1-2;x++)if((x*5+y0)%4)r.set(x,y0+2,m,0);fig((x0+x1)>>1,(y0+y1)>>1);for(let x=x0+3;x<x1;x+=3)r.rect(x,y1-3,x,y1,18);r.set((x0+x1)>>1,y0,16,0);};
  flyer(250,65,269,95,60,(x,y)=>{r.rect(x-2,y,x+2,y+8,18);r.rect(x-1,y+1,x,y+7,60);r.rect(x-5,y+9,x+5,y+9,18);r.rect(x-1,y-4,x+1,y-2,18);r.set(x,y-5,18,0);});
  flyer(273,69,291,98,61,(x,y)=>{r.rect(x-5,y-4,x+5,y+6,18);r.ell(x-3,y-2,x+3,y+4,61);r.line(x,y+1,x-2,y-1,18);r.line(x,y+1,x,y+3,18);});
  flyer(253,104,271,134,62,(x,y)=>{r.ell(x-6,y-4,x+6,y+8,18);r.line(x-4,y+4,x+4,y,62);r.line(x-4,y+5,x+4,y+1,62);r.rect(x-1,y+1,x+1,y+3,62);});
  flyer(275,108,291,140,63,(x,y)=>{r.ell(x-5,y-4,x+5,y+6,18);r.ell(x-4,y-3,x+4,y+5,63);r.ell(x-2,y-1,x+2,y+3,18);r.set(x,y+1,63,0);});
  // PC (style chosen with ?pc=, see the comparison sheet)
  const PCST=(()=>{try{const m=location.search.match(/pc=(attuale|a|b|c|mac)/);return m?m[1]:'a';}catch(e){return 'a';}})();ROOM.pcst=PCST;
  if(PCST==='a'){ // compact all-in-one: screen on top, floppy slot and vents below, small feet, no neck
    r.box(68,128,168,250,10);r.rect(76,136,160,214,11);r.rect(79,139,158,211,12);r.orow(70,166,218,-1);r.orow(70,166,219,1);
    for(let x=78;x<104;x+=3)r.rect(x,226,x+1,244,11);PCD.draw(r,true);}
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
  if(ROOM.pcst==='a'){ROOM.nm=new Uint8Array(RW_*H);r.mark=(x,y,v)=>{ROOM.nm[y*RW_+x]=v;};for(const n of NOTES())postIt(r,n,1,0,0);}

  if(VOL==='piatti'){
  // Discman + headphones
  r.box(8,243,42,253,43);r.rect(12,240,38,242,30);r.line(42,250,52,256,18);r.line(52,256,64,258,18);r.ell(62,255,70,261,31);
  // hourglass
  r.box(45,221,57,224,19);r.box(45,250,57,253,19);
  for(let y=225;y<=249;y++){const w=Math.round(Math.abs(y-237)/12*4)+1;r.rect(51-w,y,51+w,y,47);}
  for(let y=242;y<=249;y++){const w=Math.round(Math.abs(y-237)/12*4);r.rect(51-w,y,51+w,y,48);}
  for(let y=227;y<=231;y++){const w=Math.round(Math.abs(y-237)/12*4)-1;if(w>=0)r.rect(51-w,y,51+w,y,48);}
  }
  // candle (height = life)
  const top=Math.round(253-56*life);ROOM.candleTop=top;
  r.ell(175,253,201,260,15);r.ell(178,254,198,258,48,false);r.orow(176,200,260,-2);r.rect(182,top,194,255,14);r.ocol(182,top,253,1);r.ocol(194,top,253,-1);r.orow(182,194,top,1);
  r.rect(185,top,186,top+6,14);r.rect(191,top,192,top+12,14);
  if(VOL==='piatti'){
  // alarm clock, same Braun-style clock as the close-up: square black body, black face, white hands
  r.box(204,222,234,252,31);r.orow(204,234,222,2);r.rect(207,225,231,249,18);r.rect(206,252,232,254,42);r.box(224,219,232,222,42);
  for(let a=0;a<12;a++){const t=a/12*2*Math.PI;r.set(219+Math.round(10*Math.sin(t)),237-Math.round(10*Math.cos(t)),41,a%3?0:1);}
  {const d=new Date(),hh=(d.getHours()%12+d.getMinutes()/60)/12*2*Math.PI,mm=d.getMinutes()/60*2*Math.PI;
  r.line(219,237,219+5*Math.sin(hh),237-5*Math.cos(hh),41);r.line(219,237,219+8*Math.sin(mm),237-8*Math.cos(mm),41);r.set(219,237,6,0);}
  }
  if(VOL==='piatti'){
  // two books, the bonsai stands on them
  r.box(262,245,306,249,38);r.orow(262,300,245,1);r.rect(263,247,300,247,17);r.box(265,250,308,253,4);r.orow(265,300,250,1);
  // bonsai (informal upright juniper): oval unglazed pot with feet, tapering S-shaped trunk, layered foliage pads (dark undersides, light tops)
  r.box(268,237,294,244,46);r.orow(268,294,237,1);r.rect(270,236,292,236,22);r.rect(271,244,273,244,19);r.rect(289,244,291,244,19);
  for(const [x0,y0,x1,y1,w] of [[277,236,274,228,7],[274,228,279,220,6],[279,220,284,213,5],[284,213,281,206,4],[281,206,280,199,3],[276,226,268,222,1],[283,216,292,213,1],[281,209,272,206,1]])for(let k=0;k<w;k++)r.line(x0+k,y0,x1+k,y1,k===0?19:9);
  for(const [cx,cy,rx,ry] of [[267,221,9,3],[293,212,8,3],[271,205,7,3],[281,196,6,4]]){r.ell(cx-rx,cy-ry,cx+rx,cy+ry+1,7,false);r.ell(cx-rx+1,cy-ry-1,cx+rx-1,cy+ry-2,22,false);for(let x=cx-rx+2;x<cx+rx-1;x+=2)r.set(x,cy-ry-1,null,1);r.set(cx-2,cy-ry,36,0);}
  }
  if(VOL==='piatti'){
  // pen cup with markers, between the clock and the books
  for(const [x,y,c] of [[240,224,16],[243,222,6],[246,225,21],[248,223,22]])r.line(x,y,x,236,c);r.rect(238,232,250,253,35);r.ocol(238,232,253,1);r.ocol(250,232,253,-1);r.orow(238,250,232,1);
  }
  // desk
  r.rect(0,253,RW_-1,290,8);for(const y of [256,259,263,268,274,281,289])r.orow(0,RW_-1,y,(y%2)?1:-1);r.orow(0,RW_-1,253,-1);
  r.rect(0,291,RW_-1,297,9);r.orow(0,RW_-1,291,2);r.orow(0,RW_-1,297,-2);
  for(let x=0;x<RW_;x+=8){r.rect(x,298,x+3,361,1);r.rect(x+4,298,x+7,361,2);}r.rect(0,362,RW_-1,367,19);r.orow(0,RW_-1,362,1);r.rect(0,368,RW_-1,H-1,44);for(let y=372;y<H;y+=6)r.orow(0,RW_-1,y,-1);
  
  // cables, 2 px thick with a shadow on the desk, drawn before the objects so they pass behind them
  const cable=(pts)=>{for(let i=1;i<pts.length;i++){const [x0,y0]=pts[i-1],[x1,y1]=pts[i],n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let k=0;k<=n;k++){const x=Math.round(x0+(x1-x0)*k/n),y=Math.round(y0+(y1-y0)*k/n);r.set(x,y,18,0);if(y+1>253&&y+1<291)r.set(x,y+1,null,-2);}}};
  cable([[86,264],[78,262],[68,260],[63,257],[63,254],[65,252],[67,251]]);
  cable([[40,251],[48,256],[60,268],[70,280],[75,289],[76,297]]);
  // re-draw desk-standing objects over the desk top edge
  if(VOL==='piatti'){r.box(8,243,42,253,43);r.rect(12,240,38,242,30);}r.ell(175,253,201,260,15);r.ell(178,254,198,258,48,false);r.orow(176,200,260,-2);r.rect(182,top,194,255,14);if(VOL!=='piatti'){r.ocol(182,top,255,1);r.ocol(183,top,255,1);r.ocol(193,top,255,-1);r.ocol(194,top,255,-2);r.ell(182,top-2,194,top+2,14);r.orow(184,192,top-2,2);r.ell(185,top-1,191,top+1,14,false);r.orow(186,190,top,-1);for(let x=183;x<=193;x++)r.set(x,255,null,-1);}if(ROOM.pcst==='attuale')r.box(90,250,146,255,10);else if(ROOM.pcst==='b')r.ell(86,244,150,254,10);if(VOL==='piatti'){r.box(45,250,57,253,19);r.rect(206,252,232,254,42);}if(ROOM.pcst==='a'){r.rect(68,250,168,256,10);r.ocol(68,250,256,1);r.ocol(168,250,256,-2);r.orow(68,168,256,-2);r.orow(66,170,257,-2);r.orow(68,168,258,-1);}if(VOL==='piatti')r.rect(238,250,250,253,35);
  if(VOL!=='piatti')deskObjects3D(r,VOL==='avanti'?3:VOL==='davanti'?6:0,life);
  // keyboard (beige, early-Mac style) lying on the desk, slight perspective, thin front face; grey keys in rows
  for(let y=264;y<=280;y++){const k=(y-264)/16;r.rect(Math.round(74-k*3),y,Math.round(158+k*3),y,10);}r.orow(74,158,264,1);r.rect(71,281,161,283,10);r.orow(71,161,283,-2);r.orow(71,161,281,-1);r.orow(66,166,284,-1);
  for(let row=0;row<4;row++){const y=266+row*3,k=(y-264)/16,x0=Math.round(77-k*3),x1=Math.round(155+k*3);for(let x=x0;x<=x1-3;x+=4){if(row===3&&x>x0+20&&x<x1-24)continue;r.rect(x,y,x+2,y+1,13);r.set(x,y,null,1);}}
  {const y=275,k=(y-264)/16;r.rect(Math.round(97-k*3),y,Math.round(133+k*3),y+1,13);}
  // mouse (beige box with one wide button), plugged into the keyboard like on early Macs
  cable([[218,266],[214,263],[204,262],[188,262],[176,261],[171,258],[169,255],[168,252]]);
  r.rect(212,267,224,278,10);r.orow(212,224,267,1);r.rect(212,270,224,270,11);r.ocol(224,267,278,-1);r.rect(212,279,224,280,10);r.orow(212,224,280,-2);r.orow(210,226,281,-1);
  // CD drawer hanging under the desk top, closed: a wooden front with a brass pull and a small paper label (CD)
  r.rect(0,298,66,300,45);r.box(2,301,64,322,9);r.orow(3,63,301,2);r.orow(3,63,302,1);r.ocol(2,301,322,1);r.ocol(64,301,322,-2);r.orow(2,64,322,-2);
  for(const y of [306,311,316])r.orow(6,60,y,(y%2)?-1:1);
  r.rect(26,309,40,312,15);r.orow(26,40,309,2);r.orow(26,40,312,-2);r.rect(24,310,25,311,15);r.rect(41,310,42,311,15);
  r.rect(28,303,38,307,17);r.orow(28,38,303,1);r.set(31,305,18,0);r.set(32,305,18,0);r.set(34,305,18,0);r.set(35,305,18,0);
  r.rect(2,323,64,325,45);
  return r;}

// desk objects with volume: we look at the desk slightly from above, so every object shows its top face (lighter), a front face,
// a narrow side face toward the centre of the room, and a contact shadow on the desk. dy moves them forward on the desk like the candle
function deskObjects3D(r,dy,life){ROOM.vdy=dy;
  const R={rect:(a,b,c,d,m)=>r.rect(a,b+dy,c,d+dy,m),box:(a,b,c,d,m,f)=>r.box(a,b+dy,c,d+dy,m,f),ell:(a,b,c,d,m,f)=>r.ell(a,b+dy,c,d+dy,m,f),line:(a,b,c,d,m)=>r.line(a,b+dy,c,d+dy,m),
    orow:(a,b,y,o)=>r.orow(a,b,y+dy,o),ocol:(x,a,b,o)=>r.ocol(x,a+dy,b+dy,o),set:(x,y,m,o)=>r.set(x,y+dy,m,o)};
  const shadow=(x0,x1,y)=>{R.orow(x0,x1,y+1,-2);R.orow(x0+1,x1+1,y+2,-1);};
  // Discman lying on the desk: thin front with buttons, foreshortened top with the round lid and the hub, side face on the right
  shadow(7,44,253);R.rect(8,249,42,253,43);R.orow(8,42,249,1);R.orow(8,42,253,-2);R.ocol(42,246,253,-2);
  for(const x of [12,18,24])R.rect(x,251,x+3,252,42);R.rect(34,250,39,252,42);
  R.rect(9,242,42,248,43);R.orow(10,41,242,2);R.ocol(9,243,248,1);for(let y=242;y<=248;y++)R.set(42,y,43,-1);
  R.ell(13,242,37,248,30,false);R.orow(15,35,242,2);R.ell(23,244,27,246,39,false);R.set(24,244,null,2);
  // hourglass: two round wooden caps (ellipses, top face lit) and the glass between them
  shadow(44,58,254);R.ell(44,248,58,255,19);R.ell(45,248,57,251,19,false);R.orow(46,56,248,2);R.orow(46,56,254,-2);R.ell(44,221,58,226,19);R.ell(45,220,57,223,19,false);R.orow(46,56,220,2);
  for(let y=226;y<=249;y++){const w=Math.round(Math.abs(y-237)/12*4)+1;R.rect(51-w,y,51+w,y,47);R.set(51-w,y,null,1);R.set(51+w,y,null,-1);}
  for(let y=242;y<=249;y++){const w=Math.round(Math.abs(y-237)/12*4);R.rect(51-w,y,51+w,y,48);}for(const [x,y] of [[47,249],[55,249],[46,248],[56,248]])R.set(x,y,19,0);R.ell(46,248,56,251,48,false);
  for(let y=228;y<=231;y++){const w=Math.round(Math.abs(y-237)/12*4)-1;if(w>=0)R.rect(51-w,y,51+w,y,48);}
  for(const x of [45,57])for(let y=226;y<=249;y++)R.set(x,y,42,x===45?1:-1);
  // Braun clock: a cube, top face and a narrow left side (it is right of the centre, so we see its left)
  shadow(202,235,253);R.box(205,224,234,253,31);R.rect(203,222,232,224,31);R.orow(203,232,222,2);R.orow(204,231,223,1);R.rect(203,225,204,252,31);R.ocol(203,225,252,-2);R.ocol(204,225,252,-1);
  R.rect(208,227,231,250,18);R.rect(214,221,221,223,42);R.orow(214,221,221,1);R.orow(214,221,223,-1);R.rect(226,219,228,222,43);R.rect(224,218,230,219,43);R.orow(224,230,218,1);R.rect(205,253,234,254,42);
  for(let a=0;a<12;a++){const t=a/12*2*Math.PI;R.set(219+Math.round(10*Math.sin(t)),238-Math.round(10*Math.cos(t)),41,a%3?0:1);}
  {const d=new Date(),hh=(d.getHours()%12+d.getMinutes()/60)/12*2*Math.PI,mm=d.getMinutes()/60*2*Math.PI;R.line(219,238,219+5*Math.sin(hh),238-5*Math.cos(hh),41);R.line(219,238,219+8*Math.sin(mm),238-8*Math.cos(mm),41);R.set(219,238,6,0);}
  // pen cup: a cylinder, dark round opening on top, markers sticking out, rounded shading on the sides
  for(const [x0,y0,x1,c,tip] of [[239,221,241,16,45],[243,217,244,6,18],[246,222,246,21,41],[249,219,248,37,18]]){R.line(x0,y0,x1,236,c);R.line(x0+1,y0,x1+1,236,c);R.set(x0,y0,null,1);R.set(x0+1,y0,null,-1);R.set(x0,y0-1,tip,0);R.set(x0+1,y0-1,tip,-1);}
  shadow(237,251,253);R.rect(238,233,250,253,35);for(let y=233;y<=253;y++){R.set(238,y,null,-1);R.set(239,y,null,0);R.set(249,y,null,-1);R.set(250,y,null,-2);R.set(241,y,null,1);}
  R.ell(238,230,250,235,35);R.ell(240,231,248,234,18,false);R.orow(240,248,230,2);R.set(238,253,null,-2);R.set(250,253,null,-2);R.orow(240,248,254,-1);R.set(238,253,8,0);R.set(250,253,8,0);
  // books and bonsai: the covers show their top faces, the pot its rim and the soil
  shadow(260,308,253);R.box(262,245,306,249,38);R.rect(263,243,305,244,38);R.orow(263,305,243,2);R.rect(263,247,300,247,17);
  R.box(265,250,308,253,4);R.ocol(262,243,249,-1);
  R.box(268,237,294,244,46);R.ell(267,234,295,239,46);R.ell(270,235,292,238,44,false);R.orow(270,292,234,2);R.rect(271,244,273,245,19);R.rect(289,244,291,245,19);
  for(const [x0,y0,x1,y1,w] of [[277,236,274,228,7],[274,228,279,220,6],[279,220,284,213,5],[284,213,281,206,4],[281,206,280,199,3],[276,226,268,222,1],[283,216,292,213,1],[281,209,272,206,1]])for(let k=0;k<w;k++)R.line(x0+k,y0,x1+k,y1,k===0?19:k===w-1?9:9);
  for(const [cx,cy,rx,ry] of [[267,221,9,3],[293,212,8,3],[271,205,7,3],[281,196,6,4]]){R.ell(cx-rx,cy-ry,cx+rx,cy+ry+1,7,false);R.ell(cx-rx+1,cy-ry-1,cx+rx-1,cy+ry-2,22,false);for(let x=cx-rx+2;x<cx+rx-1;x+=2)R.set(x,cy-ry-1,null,1);R.set(cx-2,cy-ry,36,0);}
}
