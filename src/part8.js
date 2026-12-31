// ---------- shared helpers for close-up views ----------
function thickLine(s,x0,y0,x1,y1,c,w){const n=Math.ceil(Math.hypot(x1-x0,y1-y0));for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;for(let a=-(w>>1);a<=(w>>1);a++)for(let b=-(w>>1);b<=(w>>1);b++)s.p(x+a,y+b,c);}}
function txt7big(s,x,y,str,c,k){glyphs7(str,(a,b)=>s.fill(x+(a-x)*k,y+(b-y)*k,x+(a-x)*k+k-1,y+(b-y)*k+k-1,c),x,y);}
function beep(freq,dur,when,vol=0.04,type='square'){if(!AC)return;const t0=when||AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(0.001,t0+dur);o.connect(g).connect(AC.destination);o.start(t0);o.stop(t0+dur+0.02);}
// ---------- 1. the door (lock screen) ----------
const DOOR={ang:0,drag:null,openT:null,peep:false,mail:false,bolt:0,pi:0,note:null};
// notifications are people waiting outside the door, seen through the peephole (idea of Diego's friend)
const VISIT=[{who:'Papà',photo:typeof PROPIC_PAPA!=='undefined'?PROPIC_PAPA:null,app:'Messaggi',msg:'Ciao',time:'21:14',hair:[170,166,160],skin:[226,180,140],shirt:[70,100,150],kind:'p'},
             {who:'Numero sconosciuto',app:'Telefono',msg:'Chiamata persa',time:'20:02',hair:[30,26,26],skin:[40,36,38],shirt:[40,36,38],kind:'?'}];
let MDOOR=null;
function prepDoor(){VISIT.forEach(loadPhoto);const r=new M(W,H);for(let x=0;x<W;x+=8){r.rect(x,0,x+3,H-1,1);r.rect(x+4,0,x+7,H-1,2);}
  r.box(12,32,168,378,19);r.rect(18,38,162,377,3);for(const [a,b,c,d] of [[28,50,152,170],[28,190,152,360]]){r.box(a,b,c,d,3,true);}
  if(TARGA==='scura'){r.box(46,72,134,102,15);r.rect(49,75,131,99,45);}else if(TARGA==='cartellino'){r.box(62,78,118,98,15);r.rect(65,81,115,95,17);}r.ell(84,112,96,124,43);r.ell(87,115,93,121,18,false);
  r.ell(128,193,140,205,15);r.rect(0,378,W-1,H-1,44);r.orow(0,W-1,378,-1);
  const out=new Float32Array(W*H*3);litInto(r,[[90,-10,1.1,90],[90,260,0.35,90]],0.08,out);MDOOR={map:r,base:out};}
// logo drawn at scale k (pixels stay square)
function doorLogo(s,t){
  if(TARGA==='scura')logoBlit(s,LOGO_C[0],LOGO_C[1],[238,226,198],t,false,2);
  else if(TARGA==='ottone'){logoBlit(s,LOGO_C[0]+1,LOGO_C[1]+2,[46,28,16],t,false,2,[46,28,16]);logoBlit(s,LOGO_C[0],LOGO_C[1],[222,178,86],t,false,2,[222,178,86]);}
  else if(TARGA==='incisa'){logoBlit(s,LOGO_C[0],LOGO_C[1]+1,[176,120,74],t,false,2,[176,120,74],LOGO_TM_EDGE);logoBlit(s,LOGO_C[0],LOGO_C[1],[44,26,16],t,false,2,[44,26,16]);}
  else {logoBlit(s,LOGO_C[0],LOGO_C[1]+1,[40,34,34],t,false,1,[40,34,34]);}}
// the same drawing, let in little by little: k 0..1
function fadeIn(s,k){return {fill(x0,y0,x1,y1,c){for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(x<0||y<0||x>=W||y>=H)continue;const j=(y*W+x)*3;for(let i=0;i<3;i++)s.d[j+i]+=(c[i]-s.d[j+i])*k;}}};}
function logoBlit(s,cx,cy,col,t,lit,k,lcol,tm=LOGO_TM){const L=new RGB(48,16),KEY=[1,2,3];L.fill(0,0,47,15,KEY);const lx=Math.floor(24-logoW(k)/2);drawLogo(L,lx,7,col,t,lit,lcol,k!==2);
  const x0=Math.round(cx-24*k),y0=Math.round(cy-10*k);for(let y=0;y<16;y++)for(let x=0;x<48;x++){const j=(y*48+x)*3;if(L.d[j]===1&&L.d[j+1]===2&&L.d[j+2]===3)continue;s.fill(x0+x*k,y0+y*k,x0+x*k+k-1,y0+y*k+k-1,[L.d[j],L.d[j+1],L.d[j+2]]);}
  if(k===2){const tx=x0+(lx+logoN())*2+3,ty=y0+14;tm.forEach((r,j)=>[...r].forEach((c,i)=>{if(c==='#')s.fill(tx+i,ty+j,tx+i,ty+j,col);}));}}
const PORTA=(()=>{try{const m=location.search.match(/porta=(dentro|fuori)/);return m?m[1]:LS('porta','fuori');}catch(e){return 'fuori';}})();
const TARGA=(()=>{try{const m=location.search.match(/targa=(scura|ottone|incisa|cartellino)/);return m?m[1]:'incisa';}catch(e){return 'incisa';}})();
const LOGO_C=[90,87],INTRO=5.0,ENTRY=(()=>{try{const m=location.search.match(/ingresso=(prospettiva|prosp_dither|prosp_buio|prosp_misto|porta|spiraglio|spioncino|1bit)/);return m?m[1]:'prosp_misto';}catch(e){return 'prosp_misto';}})(); // centre of the logo on the plate
// the person behind the door is drawn like a photo (soft light, real proportions) and then given the same pixel treatment as the album covers
const PEEPC={};
function peepColor(v,x,y){const lamp=Math.max(0,1-Math.hypot(x-90,y-14)/150);let c;
  // hallway
  if(y>120&&Math.abs(x-90)<=30+(y-120)){const dz=(y-120)/60;c=[92,78,62].map(q=>q*(0.55+0.6*(1-dz)*lamp+0.15));if(((y-120)/(1+dz*4))%6<0.8)c=c.map(q=>q*0.85);}
  else if(y<40&&Math.abs(x-90)<=30+(40-y))c=[60,62,70].map(q=>q*(0.6+0.8*lamp));
  else if(y>=40&&y<=120&&x>=60&&x<=120){c=[78,80,90].map(q=>q*(0.5+0.7*lamp));if(x>=76&&x<=104&&y>=52)c=[104,74,52].map(q=>q*(0.55+0.5*lamp));}
  else c=[58,60,70].map(q=>q*(0.45+0.8*lamp)*(1-Math.min(Math.abs(x-90),90)/260));
  if(Math.abs(x-90)<7&&y>=16&&y<=22)c=[255,246,220];
  const cx=90,cy=82,rx=23,ry=29,L=[-0.35,-0.55,0.76],sh=(nx,ny,nz)=>Math.max(0,nx*L[0]+ny*L[1]+nz*L[2]);
  // shoulders and shirt
  const sx=(x-cx)/58,sy=(y-160)/40;if(sx*sx+sy*sy<=1&&y>124){const nz=Math.sqrt(Math.max(0,1-sx*sx-sy*sy));const k=0.35+0.8*sh(sx,sy,nz);c=v.shirt.map(q=>q*k);
    if(v.kind==='p'&&Math.abs(x-cx)<18-(y-124)*0.6&&y<142)c=[226,224,216].map(q=>q*(0.5+0.6*sh(sx,sy,nz)));}
  // neck
  if(Math.abs(x-cx)<10&&y>cy+20&&y<cy+44){const k=0.45+0.3*(1-(x-cx+10)/20);c=v.skin.map(q=>q*k);}
  // ears
  for(const ex of [-1,1]){const ux=(x-(cx+ex*rx))/5,uy=(y-cy-2)/7;if(ux*ux+uy*uy<=1)c=v.skin.map(q=>q*(ex<0?0.85:0.55));}
  // head
  const nx=(x-cx)/rx,ny=(y-cy)/ry,dd=nx*nx+ny*ny;
  if(dd<=1){const nz=Math.sqrt(1-dd),k=0.3+0.85*sh(nx,ny,nz);c=v.skin.map(q=>q*k);
    if(v.kind==='p'){
      const eye=(ex)=>{const ux=(x-(cx+ex))/3.6,uy=(y-(cy-1))/2.2;return ux*ux+uy*uy;};
      if(eye(-9)<=1||eye(9)<=1)c=[40,32,30];if(eye(-9)<=0.25||eye(9)<=0.25)c=[200,190,180];
      if((Math.abs(x-(cx-9))<5||Math.abs(x-(cx+9))<5)&&y>=cy-7&&y<=cy-6)c=v.hair.map(q=>q*0.6);
      if(x>=cx+1&&x<=cx+3&&y>=cy&&y<=cy+9)c=c.map(q=>q*0.78);if(Math.abs(x-cx)<=4&&y===cy+10)c=c.map(q=>q*0.6);
      if(Math.abs(x-cx)<10&&y>=cy+12&&y<=cy+14)c=v.hair.map(q=>q*(0.7+0.3*sh(nx,ny,nz)));
      if(Math.abs(x-cx)<6&&y===cy+18)c=[120,70,62];}
    // hair
    const hl=-0.38+0.12*Math.sin(nx*4)-(Math.abs(nx)>0.7?0.6:0);if(ny<hl||(v.kind==='p'&&Math.abs(nx)>0.86&&ny<0.2)){const n=0.85+0.15*Math.sin(x*1.7+y*0.9);c=v.hair.map(q=>q*(0.4+0.8*sh(nx,ny,nz))*n);}}
  // unknown caller: backlit silhouette with a cold rim
  if(v.kind==='?'&&((dd<=1)||(sx*sx+sy*sy<=1&&y>124)||(Math.abs(x-cx)<10&&y>cy+20&&y<cy+44))){const edge=dd<=1?dd:(sx*sx+sy*sy);c=edge>0.82?[110,120,140]:[22,20,24];}
  return c;}
// how the visitor is shown: foto (the contact's real profile photo), morbido (soft drawn portrait), papers (flat, Papers Please-like)
const PEEPMODE=(()=>{try{const m=location.search.match(/volto=(foto|morbido|papers)/);return m?m[1]:'foto';}catch(e){return 'foto';}})();
const PIMG={};
function loadPhoto(v){if(!v.photo||PIMG[v.who]!==undefined)return;PIMG[v.who]=null;const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=180;const g=c.getContext('2d');g.drawImage(im,0,0,180,180);PIMG[v.who]=g.getImageData(0,0,180,180).data;for(const k in PEEPC)delete PEEPC[k];};im.src=v.photo;}
function peepPixel(v){const S2=new RGB(180,180); // the first, flat pixel version (used when the contact has no photo)
  S2.fill(0,0,179,179,[34,36,44]);S2.fill(60,40,120,120,[70,72,80]);
  for(let y=0;y<180;y++)for(let x=0;x<180;x++){if(y>120&&Math.abs(x-90)<=30+(y-120))S2.p(x,y,(Math.floor((y-120)/6)%2)?[88,74,60]:[96,82,66]);else if(y<40&&Math.abs(x-90)<=30+(40-y))S2.p(x,y,[54,56,64]);else if(y>=40&&y<=120&&(x<60||x>120))S2.p(x,y,[52,54,62]);}
  S2.fill(76,52,104,118,[96,70,50]);S2.fill(100,86,101,88,[200,170,90]);S2.fill(84,18,96,22,[250,240,210]);
  const cx=90,hy=92;for(let y=-30;y<=40;y++)for(let x=-34;x<=34;x++){if(y>14&&(x/34)**2+((y-46)/34)**2<=1)S2.p(cx+x,hy+y,v.shirt);}
  S2.fill(cx-6,hy+8,cx+6,hy+18,v.skin);
  for(let y=-22;y<=14;y++)for(let x=-17;x<=17;x++){const d=(x/16)**2+((y+3)/18)**2;if(d<=1)S2.p(cx+x,hy+y,(y<-10&&d>0.35)||d>0.85&&y<0?v.hair:v.skin);}
  if(v.kind==='p'){S2.fill(cx-8,hy-4,cx-5,hy-2,[40,30,28]);S2.fill(cx+5,hy-4,cx+8,hy-2,[40,30,28]);S2.fill(cx-7,hy+4,cx+7,hy+6,v.hair);S2.fill(cx-4,hy+9,cx+4,hy+9,[150,90,80]);}
  else S2.txt7(cx-2,hy-6,'?',[200,196,186]);
  return S2;}
function peepScene(v){loadPhoto(v);const useP=PEEPMODE==='foto'&&v.photo&&PIMG[v.who];
  if(PEEPMODE==='foto'&&!v.photo){const k=v.who+'pixel';return PEEPC[k]||(PEEPC[k]=peepPixel(v));}
  const key=v.who+(useP?'foto':PEEPMODE==='papers'?'papers':'morbido');if(PEEPC[key])return PEEPC[key];const S2=new RGB(180,180);
  if(useP){const d=PIMG[v.who];for(let y=0;y<180;y++)for(let x=0;x<180;x++){const k=(y*180+x)*4,l=0.6+0.55*Math.max(0,1-Math.hypot(x-90,y-20)/170),b=(bay(x,y)-0.5)*34;
      S2.p(x,y,nearest(d[k]*l*0.95+b,d[k+1]*l*0.97+b,d[k+2]*l*1.05+b));}}
  else if(PEEPMODE==='papers'){const L=new Float32Array(180*180),C=[];
    for(let y=0;y<180;y++)for(let x=0;x<180;x++){let c=peepColor(v,x,y);const lum=0.3*c[0]+0.59*c[1]+0.11*c[2]+0.01,lq=lum<45?34:lum<95?72:lum<150?118:170,g=(c[0]+c[1]+c[2])/3;
      c=c.map(q=>(q*0.7+g*0.3)*lq/lum);C.push(c);L[y*180+x]=lq;}
    for(let y=0;y<180;y++)for(let x=0;x<180;x++){const i2=y*180+x;let c=C[i2];const e=(x<179&&Math.abs(L[i2]-L[i2+1])>60)||(y<179&&Math.abs(L[i2]-L[i2+180])>60);if(e)c=[28,22,20];S2.p(x,y,nearest(c[0],c[1],c[2]));}}
  else for(let y=0;y<180;y++)for(let x=0;x<180;x++){const c=peepColor(v,x,y),b=(bay(x,y)-0.5)*34;S2.p(x,y,nearest(c[0]+b,c[1]+b,c[2]+b));}
  return PEEPC[key]=S2;}
function renderPeep(t,out,s){s.dim(0,0,W-1,H-1,0.15);const v=DOOR.override||VISIT[DOOR.pi%VISIT.length],sc=peepScene(v),R=78,CX=90,CY=176;
  for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){const r=Math.hypot(x,y)/R;if(r>1)continue;const f=0.5+0.5*r*r,sx=Math.round(90+x/R*90*f),sy=Math.round(90+y/R*90*f);
    let c=[0,0,0];if(sx>=0&&sx<180&&sy>=0&&sy<180){const j=(sy*180+sx)*3;c=[sc.d[j],sc.d[j+1],sc.d[j+2]];}const vg=r>0.82?Math.max(0,1-(r-0.82)/0.18):1;
    s.p(CX+x,CY+y,[c[0]*vg,c[1]*vg,c[2]*vg]);}
  for(let a=0;a<360;a+=0.5){const an=a*Math.PI/180;for(let k=0;k<5;k++)s.p(CX+Math.cos(an)*(R+k),CY+Math.sin(an)*(R+k),k<2?[60,52,40]:RW[15][k===2?4:2]);}
  for(let i=0;i<8;i++)s.p(CX-40+i,CY-50-i,[255,255,255]); // lens glint
  // the notification, in the foreground (not distorted so it stays readable)
  const cy0=CY+R-12;s.dim(24,cy0+2,158,cy0+40,0.4);s.fill(22,cy0,156,cy0+38,[236,230,214]);s.fill(22,cy0,156,cy0,[255,250,236]);
  s.fill(28,cy0+6,39,cy0+17,v.app==='Telefono'?[196,70,52]:[96,150,80]);s.fill(31,cy0+9,36,cy0+13,[240,236,220]);
  s.txt7(44,cy0+5,v.who,PW.tx);s.txt7(44,cy0+17,v.app+' · '+v.time,[130,120,104]);s.txt7(28,cy0+27,v.msg,PW.tx);
  if(!DOOR.override)for(let i=0;i<VISIT.length;i++)s.fill(84+i*8,cy0+46,87+i*8,cy0+49,i===DOOR.pi%VISIT.length?[240,230,206]:[110,100,86]);}
function renderDoor(t,out){if(!MDOOR)prepDoor();const s=new RGB(W,H,out);
  if(DOOR.openT!==null){const mode=doorKind()==='dentro'?'girati':ENTRY,dur=mode==='porta'?0.9:mode==='girati'?1.1:mode.startsWith('prosp')?1.7:1.5,p=clamp((t-DOOR.openT)/dur,0,1);renderRoom(t,out);const keep=new Float32Array(out);out.set(MDOOR.base);doorLogo(s,t);
    const put=(x,y,src)=>{const j=(y*W+x)*3;out[j]=src[j];out[j+1]=src[j+1];out[j+2]=src[j+2];};
    if(mode==='porta'){for(let y=38;y<=377;y++)for(let x=18;x<=162;x++)put(x,y,keep);
      const w=Math.max(1,Math.round(144*Math.cos(p*Math.PI/2)));for(let y=38;y<=377;y++)for(let x=0;x<w;x++){const sx=18+Math.floor(x/w*144),j=(y*W+sx)*3,k=(y*W+18+x)*3,sh=0.75+0.25*(1-p);out[k]=MDOOR.base[j]*sh;out[k+1]=MDOOR.base[j+1]*sh;out[k+2]=MDOOR.base[j+2]*sh;}}
    else if(mode.startsWith('prosp')){ // the door swings away in perspective, candle light spills out, then you walk through the doorway
      const ph=clamp(p/0.5,0,1),th=ease(ph)*1.35,C=new Float32Array(out),yc=200,I=new Uint8Array(W*H);
      for(let y=38;y<=377;y++)for(let x=18;x<=162;x++){const sx=clamp(Math.floor((x-18)/144*180),0,W-1),sy=clamp(Math.floor((y-38)/339*390),0,H-1),j=(sy*W+sx)*3,k=(y*W+x)*3;C[k]=keep[j];C[k+1]=keep[j+1];C[k+2]=keep[j+2];I[y*W+x]=1;}
      const xe=18+144*Math.cos(th),f=1-0.22*Math.sin(th),sh=1-0.45*Math.sin(th);
      for(let x=18;x<=Math.max(18,Math.round(xe));x++){const u=(x-18)/Math.max(1,xe-18),sx=Math.round(18+u*144),yt=38+((yc-(yc-38)*f)-38)*u,yb=377+((yc+(377-yc)*f)-377)*u;
        for(let y=Math.round(yt);y<=Math.round(yb);y++){const sy=Math.round(38+(y-yt)/(yb-yt)*339),j=(sy*W+clamp(sx,0,W-1))*3,k=(y*W+x)*3;const edge=x>=Math.round(xe)-1;I[y*W+x]=0;C[k]=MDOOR.base[j]*sh*(edge?0.5:1);C[k+1]=MDOOR.base[j+1]*sh*(edge?0.5:1);C[k+2]=MDOOR.base[j+2]*sh*(edge?0.5:1);}}
      for(let y=378;y<H;y++)for(let x=0;x<W;x++){const k=clamp(1-Math.abs(x-(18+xe)/2)/90-(y-378)/16,0,1)*Math.sin(th)*0.7;if(bay(x,y)<k){const j=(y*W+x)*3;C[j]=Math.min(255,C[j]*1.7+40);C[j+1]=Math.min(255,C[j+1]*1.5+26);C[j+2]=C[j+2]*1.1+6;}}
      const q2=p<0.5?0:ease((p-0.5)/0.5);
      if(mode==='prosp_dither'){for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,k=i*3;if(I[i]){if(bay(x,y)>=q2*1.2){const l=(C[k]*.3+C[k+1]*.55+C[k+2]*.15)/255,on=l>bay(x,y)*0.55;C[k]=on?232:18;C[k+1]=on?222:15;C[k+2]=on?196:18;}}else if(bay(x,y)<ph*0.85){C[k]*=0.12;C[k+1]*=0.12;C[k+2]*=0.14;}}}
      else if(mode==='prosp_misto'){for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,k=i*3;if(I[i]){if(bay(x,y)>=q2*1.2){const l=(C[k]*.3+C[k+1]*.55+C[k+2]*.15)/255,on=l>bay(x,y)*0.55;C[k]=on?232:18;C[k+1]=on?222:15;C[k+2]=on?196:18;}}else{const f=1-0.75*ph;C[k]*=f;C[k+1]*=f;C[k+2]*=f;}}}
      else if(mode==='prosp_buio'){for(let i=0;i<W*H;i++){const k=i*3,f=I[i]?0.45+0.55*Math.max(ph*0.4,q2):1-0.75*ph;C[k]*=f;C[k+1]*=f;C[k+2]*=f;}}
      if(p<0.5){out.set(C);}
      else{const q=ease((p-0.5)/0.5),zx=1+q*0.25,zy=1+q*0.15,dc=207.5+(195-207.5)*q;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const sx=clamp(Math.round(90+(x-90)/zx),0,W-1),sy=clamp(Math.round(207.5+(y-dc)/zy),0,H-1),j=(sy*W+sx)*3,k=(y*W+x)*3;
          const fin=bay(x,y)<(q-0.75)*4;const src=fin?keep:C,jj=fin?k:j;out[k]=src[jj];out[k+1]=src[jj+1];out[k+2]=src[jj+2];}}}
    else if(mode==='girati'){ // you turn your back to the door: the view pans to the desk, a dithered shadow marks the turn
      const door=new Float32Array(out),off=ease(p)*W;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const dx=x+off,src=dx<W?door:keep,sx=clamp(Math.floor(dx<W?dx:dx-W),0,W-1),j=(y*W+sx)*3,k=(y*W+x)*3;
        const sh=Math.abs(dx-W)<18&&bay(x,y)<0.7*(1-Math.abs(dx-W)/18)?0.25:1;out[k]=src[j]*sh;out[k+1]=src[j+1]*sh;out[k+2]=src[j+2]*sh;}}
    else if(mode==='spiraglio'){ // the door opens a crack, candle light spills out in dither, then the light eats the door
      const g=Math.round(ease(clamp(p/0.35,0,1))*10);const door=new Float32Array(out);
      for(let y=38;y<=377;y++)for(let x=162-g;x<=162;x++)put(x,y,keep);
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){const dx=Math.abs(x-(162-g/2))/(10+g*9),dy=y>377?(y-377)/30:0,k=clamp(1-dx-dy,0,1)*clamp(p/0.35,0,1)*0.6;if(bay(x,y)<k){const j=(y*W+x)*3;out[j]=Math.min(255,out[j]*1.6+40);out[j+1]=Math.min(255,out[j+1]*1.45+28);out[j+2]=out[j+2]*1.1+8;}}
      if(p>0.35){const q=(p-0.35)/0.65;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=Math.hypot((x-162)/180,(y-200)/390);if(bay(x,y)<q*1.7-d*1.2)put(x,y,keep);}}}
    else if(mode==='spioncino'){ // you go through the peephole: a dithered circle grows from it
      const r=ease(p)*460,band=34;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=Math.hypot(x-90,y-118);if(bay(x,y)<clamp((r-d)/band,0,1))put(x,y,keep);}
      if(p<0.15){for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++)if(x*x+y*y<=9)s.p(90+x,118+y,[255,240,200]);}}
    else { // 1bit: the door swings and the room shows up in two tones first, colour comes back after
      const w=Math.max(1,Math.round(144*Math.cos(clamp(p/0.6,0,1)*Math.PI/2)));const room1=new Float32Array(keep);toD(room1,1);
      const q=clamp((p-0.55)/0.45,0,1);for(let y=38;y<=377;y++)for(let x=18;x<=162;x++)put(x,y,bay(x,y)<q?keep:room1);
      if(p>=0.6){for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(x<18||x>162||y<38||y>377)put(x,y,bay(x,y)<q?keep:room1);}
      else for(let y=38;y<=377;y++)for(let x=0;x<w;x++){const sx=18+Math.floor(x/w*144),j=(y*W+sx)*3,k=(y*W+18+x)*3;const l=(MDOOR.base[j]*.3+MDOOR.base[j+1]*.55+MDOOR.base[j+2]*.15)/255,on=l>bay(x,y)*0.6;out[k]=on?232:22;out[k+1]=on?222:18;out[k+2]=on?196:20;}}
    if(p>=1){S.view='room';DOOR.openT=null;DOOR.ang=0;}return;}
  if(S.introT===undefined)S.introT=t;const ip=t-S.introT;
  out.set(MDOOR.base);
  // intro: black, the candle of the logo lights up and reveals the door, then it goes out and the name stays on the plate
  if(ip<INTRO){const fx=LOGO_C[0]-48+(Math.floor(24-logoW(2)/2)+txtTrim({p(){}},0,0,'Ana',[0,0,0]))*2,fy=LOGO_C[1]-12;
    doorHW(s,t);const lit=ip>0.6&&ip<3.9,rad=ip<1.9?0:ease((ip-1.9)/2.4)*420,settle=ease(clamp((ip-4)/0.95,0,1));
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const j=(y*W+x)*3;if(rad<=0){out[j]=6;out[j+1]=5;out[j+2]=7;continue;}const d=Math.hypot(x-fx,y-fy)/rad,k=clamp(1.15-d+settle,0,1);
      if(bay(x,y)>=k){out[j]=6;out[j+1]=5;out[j+2]=7;}else if(lit){const w=0.75+0.4*k;out[j]=Math.min(255,out[j]*w);out[j+1]=Math.min(255,out[j+1]*w*0.94);out[j+2]=out[j+2]*w*0.82;}}
    // the name lights up white first, then settles to cream when the flame goes out
    const W1=[255,250,236],C0=TARGA==='ottone'?[222,178,86]:TARGA==='incisa'?[44,26,16]:TARGA==='cartellino'?[40,34,34]:[238,226,198],D0=[24,20,18];let col;
    if(ip<0.6)col=null;else if(ip<1.9){const q=ease((ip-0.6)/1.3);col=D0.map((v,i)=>v+(W1[i]-v)*q);}else if(ip<3.9)col=W1;else{const q=ease((ip-3.9)/0.8);col=W1.map((v,i)=>v+(C0[i]-v)*q);}
    if(TARGA==='incisa'&&ip>4)logoBlit(fadeIn(s,settle),LOGO_C[0],LOGO_C[1]+1,[176,120,74],t,false,2,[176,120,74],LOGO_TM_EDGE); // the lit edge of the engraving comes in slowly
    if(col)logoBlit(s,LOGO_C[0],LOGO_C[1],col,t,false,2,col);
    if(lit){const fl=Math.floor(t*6)%3===0?1:0,y0=LOGO_C[1]-20,a=clamp((ip-0.6)/0.25,0,1);FLAME.forEach(([dx,dy,c])=>{if(dy<-2&&a<1)return;const yy=y0+(5+dy)*2;s.fill(fx+dx*2,yy,fx+dx*2+1,yy+1,(fl&&dy===-5)?[255,240,190]:(fl&&dy===-4)?[255,212,120]:c);});
      if(fl&&a>=1)s.fill(fx+2,y0-1,fx+3,y0-1,[255,190,80]);}
    if(ip>3.9&&ip<4.8){const q=(ip-3.9)/0.9;for(let i=0;i<4;i++)s.p(fx+Math.round(Math.sin(q*6+i)*1.5),fy-2-Math.round(q*16)-i*2,[150,146,140]);}
    if(!S.introSnd&&ip>0.6){S.introSnd=true;if(AC){nz(0.12,3000,800,0.15,1);tone(200,90,0.5,0.02,'sine');}}
    doorTime(fadeIn(s,settle));return;}
  doorLogo(s,t);doorTime(s);
  if(doorKind()==='fuori'){ // you are outside, coming home: a letterbox instead of the peephole, letters are the notifications
    const ga=clamp((ip-INTRO)/0.5,0,1);doorHW(s,t);
    if(DOOR.mail)renderMail(t,out,s);
    if(!UI.seen.door&&!DOOR.mail&&UI.seen.mail){const p=(t%1.8)/1.8;ghost(out,144,200+ease(Math.min(1,p*1.3))*18,0.75*ga);}
    if(!UI.seen.mail&&!DOOR.mail){ghost(out,92,258+((t%1.4)<0.3?2:0),0.75*ga);}
    return;}
  doorHW(s,t);
  {if(!UI.seen.door&&!DOOR.peep&&UI.seen.peep){const p=(t%1.8)/1.8;ghost(out,146-ease(Math.min(1,p*1.3))*20,198,0.75);}}
  if(DOOR.peep)renderPeep(t,out,s);}
function doorKind(){return DOOR.inside?'dentro':PORTA;}
function doorHW(s,t){if(doorKind()==='fuori'){s.fill(62,244,118,264,RW[15][2]);s.fill(63,245,117,263,RW[15][4]);s.fill(63,245,117,245,RW[15][5]);s.fill(70,252,110,256,[20,14,12]);
    if(!DOOR.mail){(ANDROID?[[74,88,[236,230,214]],[92,106,[240,214,196]],[82,98,[226,222,240]]].slice(0,NOTI.access?Math.min(3,NOTI.list.length):1):[[74,88,[236,230,214]],[92,106,[240,214,196]]]).forEach(([a,b,c],k)=>{const up=k===0?Math.round(1+Math.sin(t*2)):1;s.fill(a,252-3-up,b,253,c);s.fill(a,252-3-up,b,252-3-up,[255,250,240]);});}
    const a=DOOR.ang*Math.PI/180;thickLine(s,134,199,134+22*Math.cos(a),199+22*Math.sin(a),RW[15][4],3);s.fill(132,197,136,201,RW[15][5]);return;}
  if(!DOOR.peep){const pu=0.5+0.5*Math.sin(t*3);for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)if(x*x+y*y<=4)s.p(90+x,118+y,[120+120*pu,110+100*pu,80+60*pu]);}
  const bx=Math.round(132-DOOR.bolt*14);s.fill(126,190,154,210,RW[15][2]);s.fill(127,191,153,209,RW[15][4]);s.fill(bx-6,197,bx+12,203,RW[15][5]);s.fill(bx-6,197,bx+12,197,[255,240,190]);s.fill(bx+8,194,bx+12,206,RW[15][3]);}
function doorTime(s){const d=new Date(),hm=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');txt7big(s,90-tw7(hm),6+(typeof SAFE!=='undefined'?SAFE:0),hm,[240,230,206],2);}
function renderMail(t,out,s){s.dim(0,0,W-1,H-1,0.3);if(ANDROID){drawLetter(s,t);return;}const v=VISIT[DOOR.pi%VISIT.length],x0=16,y0=120,x1=164,y1=250;
  if(v.photo&&PIMG[v.who]){ // postcard: the profile photo is the stamp
    s.dim(x0+3,y0+3,x1+3,y1+3,0.5);s.fill(x0,y0,x1,y1,[238,230,210]);for(let x=x0+4;x<x1-4;x+=2)s.p(x,y0+70,[200,190,170]);s.fill(96,y0+8,97,y1-8,[200,190,170]);
    const sx0=124,sy0=y0+8,sz=32;for(let y=0;y<sz;y++)for(let x=0;x<sz;x++){const d=PIMG[v.who],k=(Math.floor(y/sz*180)*180+Math.floor(x/sz*180))*4,b=(bay(x,y)-0.5)*30;s.p(sx0+x,sy0+y,nearest(d[k]+b,d[k+1]+b,d[k+2]+b));}
    for(let x=sx0-2;x<=sx0+sz+1;x+=2){s.p(x,sy0-2,[238,230,210]);s.p(x,sy0+sz+1,[238,230,210]);}for(let y=sy0-2;y<=sy0+sz+1;y+=2){s.p(sx0-2,y,[238,230,210]);s.p(sx0+sz+1,y,[238,230,210]);}
    for(let a=0;a<360;a+=6){const an=a*Math.PI/180;s.p(Math.round(116+Math.cos(an)*12),Math.round(sy0+30+Math.sin(an)*12),[120,110,150]);}s.txt7(108,sy0+27,v.time,[120,110,150]);
    s.txt7(x0+8,y0+12,v.msg,[40,40,90]);s.txt7(x0+8,y0+50,'- '+v.who,[40,40,90]);s.txt7(104,y0+84,'A te',[40,40,90]);for(let k=0;k<3;k++)s.fill(104,y0+100+k*10,156,y0+100+k*10,[200,190,170]);}
  else { // "while you were out" phone message slip
    s.dim(x0+3,y0+3,x1+3,y1+3,0.5);s.fill(x0,y0,x1,y1,[244,200,206]);s.fill(x0,y0,x1,y0+18,[214,90,110]);s.txt7(x0+8,y0+5,'Mentre eri fuori',[255,244,246]);
    s.txt7(x0+8,y0+30,'Ha chiamato',[120,50,64]);s.txt7(x0+8,y0+42,v.who,[40,30,34]);s.txt7(x0+8,y0+62,'Ore',[120,50,64]);s.txt7(x0+34,y0+62,v.time,[40,30,34]);
    [['Ha telefonato',true],['Richiamerà',false],['Richiamalo',false]].forEach(([l,on],k)=>{const yy=y0+82+k*14;s.fill(x0+8,yy,x0+15,yy+7,[120,50,64]);s.fill(x0+9,yy+1,x0+14,yy+6,on?[40,30,34]:[244,200,206]);s.txt7(x0+22,yy,l,[40,30,34]);});}
  for(let i=0;i<VISIT.length;i++)s.fill(84+i*8,y1+10,87+i*8,y1+13,i===DOOR.pi%VISIT.length?[240,230,206]:[110,100,86]);}
function doorDown(x,y,t){DOOR.eat=false;if(S.introT!==undefined&&t-S.introT<INTRO){S.introT=t-INTRO;}
  if(DOOR.peep){if(DOOR.override){DOOR.peep=false;DOOR.override=null;DOOR.inside=false;S.knock.done=true;DOOR.eat=true;startTrans('room');return true;}
    if(Math.hypot(x-90,y-176)<84||y>200&&y<260){DOOR.pi++;UI.seen.peepnext=true;SFX.click();}else DOOR.peep=false;DOOR.eat=true;return true;}
  if(DOOR.mail&&ANDROID){NOTI.drag=true;DOOR.eat=true;return true;}
  if(DOOR.mail){if(x>=16&&x<=164&&y>=120&&y<=250){DOOR.pi++;UI.seen.peepnext=true;SFX.tear();}else DOOR.mail=false;DOOR.eat=true;return true;}
  if(doorKind()==='dentro'&&x>=110&&x<=166&&y>=180&&y<=220){DOOR.drag={x0:x,b0:DOOR.bolt};return true;}
  if(doorKind()==='fuori'&&x>=118&&x<=166&&y>=182&&y<=224){DOOR.drag={y0:y};return true;}return false;}
function doorMove(x,y){if(!DOOR.drag)return;if(doorKind()==='dentro'){DOOR.bolt=clamp(DOOR.drag.b0+(DOOR.drag.x0-x)/20,0,1);}else DOOR.ang=clamp((y-DOOR.drag.y0)*2.2,0,55);}
function doorUp(x,y,t,tap){if(DOOR.drag){DOOR.drag=null;
    if(doorKind()==='dentro'){if(DOOR.bolt>0.75){DOOR.bolt=1;DOOR.openT=t;UI.seen.door=true;SFX.snap();}else DOOR.bolt=0;return;}
    if(DOOR.ang>35){DOOR.openT=t;UI.seen.door=true;SFX.door();}else DOOR.ang=0;return;}
  if(!tap||DOOR.eat)return;
  if(doorKind()==='dentro'&&Math.hypot(x-90,y-118)<14){DOOR.peep=true;UI.seen.peep=true;SFX.click();return;}
  if(doorKind()==='fuori'&&x>=60&&x<=120&&y>=236&&y<=270){DOOR.mail=true;UI.seen.mail=true;SFX.tear();return;}}
// ---------- 4. the alarm clock up close ----------
var CK={alarm:7.5,active:true,spring:0.6,ringT:null,drag:null,keyA:0,rangToday:null,style:(()=>{try{const m=location.search.match(/sveglia=([abc])/i);return m?m[1].toUpperCase():'C';}catch(e){return 'A';}})()};
let MCLK=null;
// three looks for the alarm clock (references in the Obsidian note)
// A twin bell, chrome (classic wind-up, Westclox/Acctim type)  B Big Ben style 5 by Henry Dreyfuss, 1939  C Braun AB, Rams and Lubs
const CKS={A:{btn:[80,112,100,120],tick:18,hand:[40,34,34],sec:[178,44,36],al:[226,176,52],num:[40,34,34]},
           B:{btn:[82,116,98,126],tick:18,hand:[30,26,26],sec:[178,44,36],al:[226,176,52],num:[30,26,26]},
           C:{btn:[40,124,62,130],tick:41,hand:[236,230,214],sec:[244,200,40],al:[120,200,90],num:[236,230,214]}};
function prepClock(){const r=new M(W,H),st=CK.style;
  for(let x=0;x<W;x+=8){r.rect(x,0,x+3,291,1);r.rect(x+4,0,x+7,291,2);}
  r.rect(0,292,W-1,H-1,8);r.orow(0,W-1,292,2);r.orow(0,W-1,293,1);for(let y=298;y<H;y+=5)r.orow(0,W-1,y,(y%2)?1:-1);
  r.ell(26,286,154,300,9,false);
  if(st==='A'){ // twin bell like the reference photo: carry handle, two half-dome bells tilted out, small hammer in the middle
    const dome=(cx,cy,rx,ry,ang,m)=>{const ca=Math.cos(ang),sa=Math.sin(ang);for(let y=cy-rx-4;y<=cy+rx+4;y++)for(let x=cx-rx-4;x<=cx+rx+4;x++){const dx=x-cx,dy=y-cy,u=dx*ca+dy*sa,v=-dx*sa+dy*ca;
      if(v<=1&&v>=-ry&&(u/rx)**2+(v/ry)**2<=1){const o=v>-1?-2:(u+v<-rx*0.6?1:(u>rx*0.45?-1:0));r.set(x,y,m,o);}}};
    // handle: thick chrome arc between the bell knobs
    for(let a=0;a<=180;a+=0.5){const an=a*Math.PI/180;for(let w=0;w<3;w++){r.set(90+Math.cos(an)*(46-w),104-Math.sin(an)*(38-w),43,w===0?1:w===2?-1:0);}}
    for(let w=0;w<3;w++){r.line(44+w,104,46+w,112,43);r.line(134+w,104,132+w,112,43);}
    dome(47,128,28,20,-0.42,43);dome(133,128,28,20,0.42,43);
    r.ell(30,104,38,112,30);r.ell(142,104,150,112,30);
    r.line(60,134,66,146,43);r.line(61,134,67,146,43);r.line(120,134,114,146,43);r.line(119,134,113,146,43);
    r.box(80,112,100,120,30);r.orow(80,100,116,1);r.rect(89,121,91,132,43);
    for(const [x0,x1] of [[52,40],[128,140]])for(let w=-2;w<=2;w++)r.line(x0+w,262,x1+w,286,43);r.ell(34,282,46,292,30);r.ell(134,282,146,292,30);
    r.ell(17,130,163,276,43);r.ell(22,135,158,271,30,false);r.ell(27,140,153,266,43);r.ell(31,144,149,262,17,false);}
  if(st==='B'){r.box(44,256,136,286,31);r.rect(40,284,140,291,15);r.orow(40,140,284,1);
    r.ell(15,126,165,276,31);r.ell(23,134,157,268,15);r.ell(29,140,151,262,41,false);}
  if(st==='C'){r.box(26,130,154,284,31);r.orow(26,154,130,2);r.ocol(26,130,284,1);r.rect(34,284,146,291,42);r.orow(34,146,284,-1);r.rect(34,145,146,257,18);r.ocol(34,145,257,-1);r.orow(34,146,145,-1);r.rect(78,266,102,272,42);r.orow(78,102,266,-1);}
  const T=CKS[st].tick;if(st==='A'){for(let a=0;a<60;a++){const an=a/60*2*Math.PI,R=53;if(a%5)r.set(90+Math.round(R*Math.sin(an)),201-Math.round(R*Math.cos(an)),18,0);else r.rect(89+Math.round(R*Math.sin(an)),200-Math.round(R*Math.cos(an)),90+Math.round(R*Math.sin(an)),201-Math.round(R*Math.cos(an)),18);}}else for(let a=0;a<60;a++){const an=a/60*2*Math.PI,R=a%5?54:49;for(let rr=R;rr<=56;rr++)r.set(90+Math.round(rr*Math.sin(an)),201-Math.round(rr*Math.cos(an)),T,0);}
  const out=new Float32Array(W*H*3);litInto(r,[[-10,150,1.0,95],[90,200,0.35,90]],0.12,out);MCLK={map:r,base:out};}
const ckTime=()=>{const h=Math.floor(CK.alarm)%12||12,m=Math.round((CK.alarm%1)*60);return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');};
function renderClock(t,out){if(!MCLK)prepClock();out.set(MCLK.base);const s=new RGB(W,H,out);
  const ring=CK.ringT!==null&&t-CK.ringT<1.6,sh=ring?(Math.floor(t*30)%2?1:-1):0;
  if(sh){const c=new Float32Array(out);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const sx=clamp(x-sh,0,W-1),j=(y*W+x)*3,k=(y*W+sx)*3;out[j]=c[k];out[j+1]=c[k+1];out[j+2]=c[k+2];}}
  const C=CKS[CK.style],[b0,b1,b2,b3]=C.btn;
  {const nums=CK.style==='A'?[12,1,2,3,4,5,6,7,8,9,10,11]:CK.style==='B'?[12,1,2,3,4,5,6,7,8,9,10,11]:[];const R=CK.style==='A'?42:42;nums.forEach(n=>{const an=(n%12)/12*2*Math.PI,str=String(n),nx=Math.round(90+R*Math.sin(an)-tw7(str)/2),ny=Math.round(201-R*Math.cos(an)-3);s.txt7(nx,ny,str,C.num);if(CK.style==='A')s.txt7(nx+1,ny,str,C.num);});
   if(CK.style==='C')s.txt7(90-tw7('analog')/2,226,'analog',[150,144,130]);}
  // stop button (up = alarm armed)
  s.fill(b0,CK.active?b1:b1+4,b2,b3,RW[CK.style==='A'?30:CK.style==='B'?15:42][CK.active?4:2]);s.fill(b0,CK.active?b1:b1+4,b2,CK.active?b1+1:b1+5,[255,246,220]);
  if(ring&&CK.style==='A'){const o=Math.floor(t*30)%2?-5:5;s.fill(80+o,112,100+o,120,RW[30][4]);}
  // winding key on the side, wide brass butterfly that turns while you drag
  if(CK.style==='C'){const ka=CK.keyA,hw=Math.max(2,Math.round(13*Math.abs(Math.cos(ka)))),br=[214,170,72],dk=[110,80,34];s.fill(117,120,123,130,dk);s.fill(120-hw-1,104,120+hw+1,120,dk);s.fill(120-hw,105,120+hw,119,br);s.fill(120-hw,105,120+hw,106,[246,214,130]);
   if(!UI.seen.clock){const p=(t%1.2)/1.2,ox=Math.round(p*8);for(let i=0;i<3;i++){s.p(138+ox+i,112-i,br);s.p(138+ox+i,112+i,br);}}}
  else{const ka=CK.keyA,hh=Math.max(2,Math.round(15*Math.abs(Math.cos(ka)))),br=[214,170,72],dk=[110,80,34];s.fill(160,197,167,205,dk);s.fill(167,201-hh-1,179,201+hh+1,dk);s.fill(168,201-hh,178,201+hh,br);s.fill(169,201-hh,170,201+hh,[246,214,130]);
   if(!UI.seen.clock){const p=(t%1.2)/1.2;for(let i=0;i<3;i++){const y=222+i*3+Math.round(p*6);s.p(173-i,y-i,br);s.p(173+i,y-i,br);}}}
  const d=new Date(),hr=(d.getHours()%12+d.getMinutes()/60)/12*2*Math.PI,mn=(d.getMinutes()+d.getSeconds()/60)/60*2*Math.PI,sc=(CK.spring>0?d.getSeconds():CK.stopSec||0)/60*2*Math.PI;
  if(CK.spring<=0&&CK.stopSec===undefined)CK.stopSec=d.getSeconds();if(CK.spring>0)CK.stopSec=undefined;
  thickLine(s,90+sh,201,90+sh+30*Math.sin(hr),201-30*Math.cos(hr),C.hand,3);thickLine(s,90+sh,201,90+sh+44*Math.sin(mn),201-44*Math.cos(mn),C.hand,2);
  // alarm hand: gold, with a round knob you can grab
  const al=CK.alarm/12*2*Math.PI,kx=Math.round(90+sh+38*Math.sin(al)),ky=Math.round(201-38*Math.cos(al)),gold=CK.active?C.al:[170,150,110];
  thickLine(s,90+sh,201,kx,ky,gold,2);for(let y=-6;y<=6;y++)for(let x=-6;x<=6;x++){const r=Math.hypot(x,y);if(r<=6)s.p(kx+x,ky+y,r>4.9?[70,50,20]:gold);}s.p(kx-2,ky-2,[255,240,190]);s.p(kx-1,ky-2,[255,240,190]);
  thickLine(s,90+sh,201,90+sh+50*Math.sin(sc),201-50*Math.cos(sc),C.sec,1);s.fill(88+sh,199,92+sh,203,C.hand);
  // paper tag: alarm time, on/off switch, charge
  const P0=RW[17][4];s.dim(28,302,156,362,0.6);s.fill(24,298,152,358,P0);
  s.txt7(32,304,'Sveglia',[110,100,86]);txt7big(s,32,315,ckTime(),CK.drag&&CK.drag.k==='hand'?[178,44,36]:PW.tx,2);
  {const sx=112,sy=308;s.fill(sx,sy,sx+32,sy+14,CK.active?[120,170,80]:[150,140,124]);s.fill(sx+1,sy+1,sx+31,sy+13,CK.active?[140,196,96]:[176,166,148]);const kx2=CK.active?sx+18:sx+2;s.fill(kx2,sy+2,kx2+12,sy+12,[244,236,214]);s.fill(kx2,sy+12,kx2+12,sy+12,[120,110,96]);
   s.txt7(sx+16-tw7(CK.active?'attiva':'spenta')/2,sy+18,CK.active?'attiva':'spenta',CK.active?[70,62,54]:[178,44,36]);}
  {const y=344;for(let i=0;i<5;i++){s.p(32+i*2,y+(i&1?4:0),[110,100,86]);s.p(33+i*2,y+2,[110,100,86]);}s.fill(46,y,144,y+5,[150,140,124]);s.fill(47,y+1,47+Math.round(96*CK.spring),y+4,CK.spring>0.15?[120,170,80]:[200,80,60]);}
  if(CK.thud&&t-CK.thud<0.3){s.fill(86,100,94,108,RW[15][3]);}
  if(!UI.seen.clock){const p=(t%1.8)/1.8,q=ease(Math.min(1,p*1.3));if(CK.style==='C')ghost(out,104+q*28,108,0.75);else ghost(out,168,188+q*24,0.75);}
  else if(!UI.seen.alarm){const p=(t%2)/2,a0=CK.alarm/12*2*Math.PI,a1=a0+ease(Math.min(1,p*1.3))*0.8;ghost(out,88+38*Math.sin(a1),199-38*Math.cos(a1),0.7);}
  else if(!UI.seen.toggle){ghost(out,124,318+((t%1.4)<0.3?2:0),0.7);}}
function clockDown(x,y,t){if(CK.style==='C'?(x>=96&&x<=146&&y>=94&&y<=134):(x>=148&&y>=176&&y<=232)){CK.drag={k:'key',y0:y,last:CK.style==='C'?x:y,s0:CK.spring};return;}
  const al=CK.alarm/12*2*Math.PI,tx=90+38*Math.sin(al),ty=201-38*Math.cos(al);if(Math.hypot(x-tx,y-ty)<18){CK.drag={k:'hand'};return;}}
function setAlarm(x,y){let a=Math.atan2(x-90,-(y-201));if(a<0)a+=2*Math.PI;let h=a/(2*Math.PI)*12;h=Math.round(h*12)/12;CK.alarm=h;}
function clockMove(x,y){if(!CK.drag)return;if(CK.drag.k==='hand'){setAlarm(x,y);UI.seen.alarm=true;}else{const cur=CK.style==='C'?x:y,dy=cur-CK.drag.last;if(Math.abs(dy)>3){CK.keyA+=dy*0.15;CK.spring=clamp(CK.spring+Math.abs(dy)*0.004,0,1);CK.drag.last=cur;UI.seen.clock=true;if(Math.random()<0.4){SFX.tick();buzz(4);}}}}
function clockUp(x,y,t,tap){const was=CK.drag;CK.drag=null;if(was&&was.k==='key'&&CK.spring-(was.s0??CK.spring)>0.12)ritual('clock');if(!tap||was&&was.k==='key')return;
  if(x>=CKS[CK.style].btn[0]-6&&x<=CKS[CK.style].btn[2]+6&&y>=CKS[CK.style].btn[1]-12&&y<=CKS[CK.style].btn[3]+6){if(CK.ringT!==null&&t-CK.ringT<1.6){CK.ringT=null;SFX.click();return;}CK.active=!CK.active;SFX.click();return;}
  if(x>=104&&x<=156&&y>=298&&y<=340){CK.active=!CK.active;UI.seen.toggle=true;SFX.click();buzz(10);return;}
  if((Math.hypot(x-51,y-118)<26)||(Math.hypot(x-129,y-118)<26))ringNow(t);}
function ringNow(t){if(CK.spring<=0){beep(140,0.08,0,0.04,'triangle');CK.thud=t;return;}CK.ringT=t;if(AC){const now=AC.currentTime;for(let i=0;i<12;i++)beep(i%2?1400:1250,0.07,now+i*0.12,0.03);}}
// ---------- 6. the Premium noticeboard up close ----------
// two columns: MENO ATTRITO (clean tear-off flyers, cold) / PIÙ ATTRITO (hand-made yellow POP cards, warm)
// bottom: the late-night TV deal with a starburst. Buying = tearing a tab or getting a stamp.
const OFFERS=[
 {k:'boot',col:0,r:[11,52,87,110],l:['Avvio','rapido'],p:'1,99'},
 {k:'dust',col:0,r:[11,116,87,174],l:['Niente','polvere'],p:'0,99'},
 {k:'wind',col:0,r:[11,180,87,238],l:['Ricarica','senza cavo'],p:'1,49'},
 {k:'apps',col:0,r:[11,244,87,302],l:['+3 app','in mensola'],p:'0,99'},
 {k:'candle',col:1,r:[93,52,169,118],l:['Candela','nuova'],p:'2,99',u:'al mese'},
 {k:'dustauth',col:1,r:[93,124,169,190],l:['Polvere','autentica'],p:'0,99'},
 {k:'mamma',col:1,r:[93,196,169,262],l:['Mamma','Premium'],p:'4,99'},
 {k:'all',col:2,r:[10,312,170,356],l:['Tutto incluso','zero attrito'],p:'9,99',u:'al mese'}];
const PREM={},TORN={};let MBRD=null;
function prepBoard(){const r=new M(W,H);for(let x=0;x<W;x+=8){r.rect(x,0,x+3,H-1,1);r.rect(x+4,0,x+7,H-1,2);}r.box(2,24,178,364,19);r.rect(8,30,172,358,46);
  const rng=mulberry(5);for(let i=0;i<1400;i++)r.set(8+Math.floor(rng()*164),30+Math.floor(rng()*328),null,rng()<0.5?2:-2);
  const out=new Float32Array(W*H*3);litInto(r,[[150,20,1.0,110],[30,300,0.4,80]],0.1,out);MBRD={map:r,base:out};}
const RED=[196,42,36],INK=[40,34,30],YEL=[246,214,72],CREAM=[238,232,214],BLUE=[52,92,150];
function shadowBox(s,x0,y0,x1,y1){s.dim(x0+2,y0+2,x1+3,y1+3,0.55);}
function pin(s,x,y,c){s.fill(x-1,y-2,x+1,y+2,c);s.fill(x-2,y-1,x+2,y+1,c);s.p(x-1,y-1,[255,255,255]);s.dim(x+1,y+3,x+3,y+4,0.6);}
function tape(s,x0,y0,x1,y1){s.fill(x0,y0,x1,y1,[224,210,166]);for(let y=y0;y<=y1;y+=2){s.p(x0,y,[200,186,140]);s.p(x1,y,[200,186,140]);}}
function star(s,cx,cy,R,c){for(let y=cy-R;y<=cy+R;y++)for(let x=cx-R;x<=cx+R;x++){const dx=x-cx,dy=y-cy,a=Math.atan2(dy,dx),d=Math.hypot(dx,dy);if(d<=R*(0.78+0.22*Math.cos(a*14)))s.p(x,y,c);}}
function renderBoard(t,out){if(!MBRD)prepBoard();out.set(MBRD.base);const s=new RGB(W,H,out);
  // column headers on masking tape
  tape(s,14,34,84,46);s.txt7(49-tw7('Meno attrito')/2,37,'Meno attrito',BLUE);
  tape(s,96,34,166,46);s.txt7(131-tw7('Più attrito')/2,37,'Più attrito',RED);
  OFFERS.forEach(o=>{const [x0,y0,x1,y1]=o.r,on=PREM[o.k]||PREM.all;shadowBox(s,x0,y0,x1,y1);
    if(o.col===0){ // tear-off flyer: white paper, perforated tabs, one torn per purchase
      const tabY=y1-15;s.fill(x0,y0,x1,tabY,CREAM);s.fill(x0,y0,x1,y0+2,BLUE);
      s.txt7(x0+4,y0+6,o.l[0],INK);s.txt7(x0+4,y0+16,o.l[1],INK);txt7big(s,x0+4,y0+27,o.p,BLUE,2);
      for(let x=x0;x<=x1;x+=2)s.p(x,tabY,[170,164,150]);
      const n=6,w=(x1-x0+1)/n,torn=TORN[o.k]||0;for(let i=0;i<n;i++){const a=Math.round(x0+i*w),b=Math.round(x0+(i+1)*w)-2;if(i<torn)continue;s.fill(a,tabY+1,b,y1,CREAM);for(let yy=tabY+3;yy<y1-1;yy+=3)s.p(a+((b-a)>>1),yy,BLUE);}
      pin(s,(x0+x1)>>1,y0+3,[60,110,190]);}
    else if(o.col===1){ // POP card: yellow, red frame, big hand-written price
      s.fill(x0,y0,x1,y1,YEL);s.fill(x0+2,y0+2,x1-2,y0+2,RED);s.fill(x0+2,y1-2,x1-2,y1-2,RED);s.fill(x0+2,y0+2,x0+2,y1-2,RED);s.fill(x1-2,y0+2,x1-2,y1-2,RED);
      s.txt7(x0+6,y0+7,o.l[0],INK);s.txt7(x0+6,y0+17,o.l[1],INK);txt7big(s,x0+6,y0+30,o.p,RED,3);if(o.u)s.txt7(x1-6-tw7(o.u),y1-11,o.u,INK);
      for(let x=x0+6;x<x0+6+tw7(o.l[1]);x++)if((x>>1)%3)s.p(x,y0+26,RED); // marker underline
      pin(s,(x0+x1)>>1,y0+1,[200,60,50]);}
    else { // late-night TV deal
      s.fill(x0,y0,x1,y1,[30,26,60]);for(let x=x0;x<=x1;x++)if(x%4<2){s.p(x,y0,YEL);s.p(x,y1,YEL);}
      s.txt7(x0+6,y0+8,o.l[0],[240,236,220]);s.txt7(x0+6,y0+19,o.l[1],[240,236,220]);s.txt7(x0+6,y0+32,'e non è finita',YEL);
      const px0=x1-62,py0=y0+7;s.fill(px0,py0,x1-6,y1-6,YEL);txt7big(s,px0+4,py0+3,o.p,RED,2);s.txt7(px0+28-tw7(o.u)/2,py0+21,o.u,INK);
      const wob=Math.round(Math.sin(t*6));star(s,x1-6,y0+1,15+wob,RED);s.txt7(x1-6-tw7('oggi')/2,y0-3,'oggi',[255,240,200]);
      tape(s,x0+60,y0-4,x0+90,y0+3);}
    if(on){ // PAGATO stamp, slightly crooked, dithered ink
      const sx=x0+((x1-x0-54)>>1),sy=y1-30,c=[200,40,40];s.fill(sx,sy,sx+52,sy+12,[250,236,226]);for(let k=0;k<2;k++){s.fill(sx-k,sy-k,sx+52+k,sy-k,c);s.fill(sx-k,sy+12+k,sx+52+k,sy+12+k,c);s.fill(sx-k,sy-k,sx-k,sy+12+k,c);s.fill(sx+52+k,sy-k,sx+52+k,sy+12+k,c);}
      glyphs7('PAGATO',(a,b)=>{if(bay(a,b)<0.85)s.p(a,b,c);},sx+26-tw7('PAGATO')/2,sy+3);}});
  if(!UI.seen.board){const p=(t%1.4)/1.4;ghost(out,49,92+(p<0.3?2:0),0.75);}}
function boardUp(x,y,t,tap){if(!tap)return;OFFERS.forEach(o=>{const [x0,y0,x1,y1]=o.r;if(x>=x0&&x<=x1&&y>=y0&&y<=y1){PREM[o.k]=!PREM[o.k];UI.seen.board=true;
  if(PREM[o.k]){if(o.col===0){TORN[o.k]=Math.min(6,(TORN[o.k]||0)+1);SFX.tear();}else SFX.stamp();if(AC){beep(880,0.08,AC.currentTime+0.15,0.03,'triangle');beep(1320,0.12,AC.currentTime+0.24,0.03,'triangle');}}else SFX.click();applyPremium(o.k);}});}
function applyPremium(k){const on=PREM[k]||PREM.all;if(k==='apps'||k==='mamma'||k==='all')prepRoom(true);if((k==='candle'||k==='all')&&on){S.life=1;S.deadT=0;prepRoom(true);}if(k==='dust'||k==='dustauth'||k==='all')for(let i=0;i<6;i++)MS.dust[i]=undefined;MB.disc={};}
const prem=k=>!!(PREM[k]||PREM.all)&&!/^(boot|dust|wind|apps)$/.test(k); // the shop no longer sells less friction
// ---------- hourglass timer (in the room) ----------
const HGL={t0:null,dur:300};
function hourglassOverlay(t,P){if(HGL.t0===null)return;const p=clamp((t-HGL.t0)/HGL.dur,0,1);const sand=RW[48][3],glass=RW[47][2];
  for(let y=226;y<=249;y++){const w=Math.round(Math.abs(y-237)/12*4);for(let x=51-w;x<=51+w;x++)P(x,y,glass);}
  const top=Math.round(5*(1-p)),bot=Math.round(7*p);for(let k=0;k<top;k++){const y=232-k,w=Math.round(Math.abs(y-237)/12*4)-1;for(let x=51-w;x<=51+w;x++)P(x,y,sand);}
  for(let k=0;k<bot;k++){const y=249-k,w=Math.round(Math.abs(y-237)/12*4);for(let x=51-w;x<=51+w;x++)P(x,y,sand);}
  if(p<1&&Math.floor(t*8)%2)P(51,237+Math.floor((t*30)%10)/2,sand);
  if(p>=1&&!HGL.done){HGL.done=true;if(AC){beep(988,0.4,AC.currentTime,0.03,'triangle');beep(1318,0.6,AC.currentTime+0.25,0.03,'triangle');}}}
