// ---------- PC close-up view ----------
const PCS={x0:24,y0:59,w:134,h:122};
var PCV={app:null,popup:true,zT:null,start:false};
const APPTXT={MESSAGGI:['Nessun messaggio nuovo','Ultimo, ieri alle 22:14'],MAPPE:['Dove vuoi andare?','Il percorso si stampa'],FOTO:['1.204 foto','Le ultime sono di ieri'],MAIL:['3 messaggi non letti','1 dalla segreteria'],TELEFONO:['Chiamate recenti','2 senza risposta'],METEO:['','']};
let MPC=null;
function prepPC(){const r=new M(W,H); // the same monitor as in the room, 1.7 times bigger
  for(let x=0;x<W;x+=8){r.rect(x,0,x+3,262,1);r.rect(x+4,0,x+7,262,2);}
  r.rect(0,263,W-1,H-1,8);r.orow(0,W-1,263,-1);for(let y=268;y<H;y+=6)r.orow(0,W-1,y,1);
  if(ROOM.pcst==='a'){ // the all-in-one of the room, same proportions x1.7: screen, seam, vents on the left, floppy slot, power button, sitting on the desk
    r.box(5,40,175,258,10);r.rect(18,53,162,186,11);r.rect(PCS.x0,PCS.y0,PCS.x0+PCS.w-1,PCS.y0+PCS.h-1,12);r.orow(8,172,193,-1);r.orow(8,172,194,1);
    for(let x=22;x<66;x+=5)r.rect(x,207,x+1,238,11);r.rect(90,218,148,221,45);r.orow(90,148,222,1);r.box(138,198,154,213,10,true);
    r.orow(5,175,259,-2);r.orow(3,177,260,-2);r.orow(5,175,261,-1);}
  else{r.box(5,40,175,224,10);r.rect(18,53,162,186,11);r.rect(PCS.x0,PCS.y0,PCS.x0+PCS.w-1,PCS.y0+PCS.h-1,12);
  for(let x=36;x<132;x+=7)r.rect(x,200,x+2,213,11);r.box(138,198,154,213,10,true);
  r.rect(59,222,121,247,10);r.ocol(59,225,247,1);r.ocol(121,225,247,-1);r.box(42,247,138,256,10);}
  r.rect(8,276,172,316,13);r.orow(8,172,316,-2);for(let row=0;row<4;row++)for(let x=12+row*2;x<166;x+=7){r.rect(x,280+row*9,x+5,285+row*9,13);r.orow(x,x+5,280+row*9,1);r.orow(x,x+5,285+row*9,-1);}
  const out=new Float32Array(W*H*3);litInto(r,[[200,180,1.0,80],[90,140,0.55,70]],0.08,out);MPC={map:r,base:out};}
function tbar7(s,x0,y0,x1,title){for(let x=x0;x<=x1;x++){const t=(x-x0)/Math.max(1,x1-x0);const c=PW.t1.map((v,i)=>v*(1-t)+PW.t2[i]*t);for(let y=y0;y<=y0+11;y++)s.p(x,y,c);}
  s.txt7(x0+3,y0+2,title,PW.tt);s.bevel(x1-12,y0+1,x1-1,y0+10);for(let i=0;i<5;i++){s.p(x1-9+i,y0+3+i,PW.tx);s.p(x1-5-i,y0+3+i,PW.tx);s.p(x1-8+i,y0+3+i,PW.tx);s.p(x1-4-i,y0+3+i,PW.tx);}}
function drawOSBig(t){const s=new RGB(PCS.w,PCS.h);
  if(S.pc==='boot'){const small=pcScreen(t,false),p=bootP(t);if(p<2.2&&S.pc==='boot'){s.fill(0,0,PCS.w-1,PCS.h-1,[8,8,10]);const L=['Analog '+(typeof APPVER==='function'?APPVER():''),'Memoria 640K ... OK','Disco C: ... OK','Avvio Analog OS'],n=Math.min(L.length,Math.floor((p-0.15)/0.45)+1);
      for(let i=0;i<n;i++)s.txt7(6,8+i*12,L[i],[190,190,180]);if(Math.floor(t*3)%2)s.fill(6,8+n*12,10,14+n*12,[190,190,180]);return s;}}
  if(S.pc!=='on'){const small=pcScreen(t,false);for(let y=0;y<PCS.h;y++)for(let x=0;x<PCS.w;x++){const sx=Math.floor(x/PCS.w*79),sy=Math.floor(y/PCS.h*73),j=(sy*79+sx)*3;s.p(x,y,[small.d[j],small.d[j+1],small.d[j+2]]);}return s;}
  s.fill(0,0,PCS.w-1,PCS.h-1,PW.desk);
  const x0=6,y0=6,x1=118,y1=124;s.bevel(x0,y0,x1,y1);tbar7(s,x0+2,y0+2,x1-2,'Risorse');
  s.bevel(x0+3,y0+16,x1-3,y1-3,true);s.fill(x0+4,y0+17,x1-4,y1-4,PW.hi);
  APPS.forEach((n,i)=>{const y=y0+20+i*16,c=[PW.ic1,PW.ic2,PW.ic3,PW.ic4,PW.ic1,PW.ic4][i];ICONS[i].split('|').forEach((row,j)=>[...row].forEach((b,k)=>{if(b==='1')s.fill(x0+8+k*2,y+1+j*2,x0+9+k*2,y+2+j*2,c);}));
    s.txt7(x0+22,y+1,n[0]+n.slice(1).toLowerCase(),PW.tx);});
  s.fill(0,PCS.h-13,PCS.w-1,PCS.h-1,PW.face);for(let x=0;x<PCS.w;x++)s.p(x,PCS.h-13,PW.hi);s.bevel(2,PCS.h-11,34,PCS.h-2);s.txt7(6,PCS.h-10,'Start',PW.tx);
  const d=new Date();s.bevel(PCS.w-32,PCS.h-11,PCS.w-3,PCS.h-2,true);s.txt7(PCS.w-29,PCS.h-10,String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),PW.tx);
  if(PCV.app){const A=PCV.app,p=t-A.t0;
    if(p<2.4){const wx0=20,wy0=56,wx1=126,wy1=100;s.bevel(wx0,wy0,wx1,wy1);tbar7(s,wx0+2,wy0+2,wx1-2,'Attendere');s.txt7(wx0+6,wy0+17,'Apro '+A.n.toLowerCase()+'...',PW.tx);
      s.fill(wx0+6,wy0+30,wx1-6,wy0+33,PW.sh);s.fill(wx0+6,wy0+30,wx0+6+Math.floor((wx1-wx0-12)*Math.min(1,p/2.4)),wy0+33,[150,255,150]);hgBig(s,wx1-14,wy0+16);}
    else{const wx0=10,wy0=14,wx1=136,wy1=120;s.bevel(wx0,wy0,wx1,wy1);tbar7(s,wx0+2,wy0+2,wx1-2,A.n[0]+A.n.slice(1).toLowerCase());s.bevel(wx0+3,wy0+16,wx1-3,wy1-3,true);s.fill(wx0+4,wy0+17,wx1-4,wy1-4,PW.hi);
      (APPTXT[A.n]||[]).forEach((l,k)=>s.txt7(wx0+8,wy0+24+k*12,l,k?[70,62,54]:PW.tx));}}
  else if(PCV.popup){const px0=24,py0=48,px1=136,py1=118;s.dim(px0+3,py0+3,px1+3,py1+3,0.5);s.bevel(px0,py0,px1,py1);tbar7(s,px0+2,py0+2,px1-2,'Analog');
    s.fill(px0+8,py0+18,px0+17,py0+27,PW.ic3);s.txt7(px0+12,py0+19,'!',PW.hi);s.txt7(px0+24,py0+17,'Il tuo attrito',PW.tx);s.txt7(px0+24,py0+27,'scade tra '+(S.life<0.3?'1 giorno':'3 giorni'),PW.tx);
    s.bevel(px0+8,py1-16,px0+56,py1-5);s.txt7(px0+13,py1-14,'Rinnova',PW.tx);s.bevel(px1-54,py1-16,px1-8,py1-5);s.txt7(px1-50,py1-14,'Più tardi',PW.tx);}
  return s;}
function hgBig(s,x,y){HG.forEach((row,j)=>[...row].forEach((c,i)=>{if(c==='#')s.p(x+i,y+j,PW.tx);}));}
function renderPC(t,out){if(S.pc==='on'){renderPCFull(t,out);return;}if(!MPC)prepPC();out.set(MPC.base);const scr=drawOSBig(t),o=new RGB(W,H,out);
  for(let y=0;y<PCS.h;y++)for(let x=0;x<PCS.w;x++){const j=(y*PCS.w+x)*3;const v=S.pc==='off'?1:(y&1?0.92:1)*(1-0.3*(((x-67)/67)**2+((y-61)/61)**2)/2);o.p(PCS.x0+x,PCS.y0+y,[scr.d[j]*v,scr.d[j+1]*v,scr.d[j+2]*v]);}
  const c=S.pc==='on'?[120,255,120]:S.pc==='boot'?[255,220,120]:(Math.sin(t*2.2)>0?[230,150,40]:[120,70,20]);o.fill(143,203,148,208,c);
  if(S.pc==='off'&&!UI.seen.power){ghost(out,144,206,0.75);}}
function tapPC(x,y,t){if(S.pc==='on'){tapPCFull(x,y,t);return;}
  if(x>=130&&x<=162&&y>=190&&y<=222){SFX.click();if(S.pc==='off'){S.pc='boot';S.pcT0=t;UI.seen.power=true;SFX.boot();ritual('pc');}else{S.pc='off';PCV.app=null;}return;}
  if(S.pc!=='on')return;const sx=x-PCS.x0,sy=y-PCS.y0;
  if(PCV.app){const p=t-PCV.app.t0;if(p>=2.4&&sx>=124&&sx<=136&&sy>=14&&sy<=28)PCV.app=null;return;}
  if(PCV.popup){if(sy>=96&&sy<=118){if(sx>=30&&sx<=82){renew();PCV.popup=false;}else if(sx>=80&&sx<=130)PCV.popup=false;}return;}
  APPS.forEach((n,i)=>{const ry=6+20+i*16;if(sx>=10&&sx<=116&&sy>=ry-2&&sy<=ry+13)PCV.app={n,t0:t};});}

// the weather app tells the real weather, the same you see from the window, and sends you to look outside
Object.defineProperty(APPTXT,'METEO',{get(){const k=WX.kind,c=WX.cover;const w=k==='pioggia'?'Pioggia':k==='neve'?'Neve':k==='nebbia'?'Nebbia':c<25?'Sereno':c<70?'Poco nuvoloso':'Nuvoloso';
  return [w+(WX.temp!==undefined?', '+Math.round(WX.temp)+' gradi':''),'Guarda fuori dalla finestra'];}});
