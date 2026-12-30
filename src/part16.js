
// =====================================================================
// part 16. Floppies inside the room (no separate screen): at the shelf you pull them out and browse them in front of you;
// a floppy goes into the computer of the room, and burning happens on that computer, in its own system.
// =====================================================================
FL.open=false;FL.ask=false;FL.ins=null;
const flN=()=>{flLoad();return FL.list.length;},flIdx=()=>((FL.i%flN())+flN())%flN();
// the candle-lit look of the room on the floppy: warm, a little dim, darker on the side away from the candle
function roomTint(out,x0,y0,x1,y1){for(let y=Math.max(0,y0);y<=Math.min(H-1,y1);y++)for(let x=Math.max(0,x0);x<=Math.min(W-1,x1);x++){const j=(y*W+x)*3,k=0.62+0.38*clamp((x-x0)/(x1-x0+1),0,1)*(S.life>0?1:0.3)-(bay(x,y)<0.2?0.04:0);
  out[j]=Math.min(255,out[j]*k*1.02);out[j+1]=out[j+1]*k*0.9;out[j+2]=out[j+2]*k*0.74;}}
function drawFloppyOverlay(t,out){if(!FL.open&&!FL.ins)return;const s=new RGB(W,H,out),n=flN();
  if(FL.ins){const p=clamp((t-FL.ins.t0)/0.9,0,1),q=ease(p),cam=Math.round(S.camX),tx=135-cam-48*0.3,ty=228;const k=1-0.7*q,x=30+(tx-30)*q+FL.dx*(1-q),y=60+(ty-60)*q;
    drawFloppy(s,Math.round(x),Math.round(y),k,FL.ins.f,FCOL[FL.ins.i%6]);if(p>=1&&!FL.ins.done){FL.ins.done=true;SFX.flopIn();FL.ins.after();}return;}
  if(!FL.drag)FL.dx*=0.72;s.dim(0,0,W-1,H-1,0.35);
  const f=flCur(),x0=30+Math.round(FL.dx),y0=70;drawFloppy(s,x0,y0,1,f,FCOL[flIdx()%6]);roomTint(out,x0,y0,x0+120,y0+124);
  // a soft shadow under it, and the others still on the shelf behind (the room shows them)
  const used=FL.list.filter(Boolean).length,cnt=used===n?'Tutti pieni':used===0?'Tutti vuoti':used+' pieni, '+(n-used)+(n-used===1?' vuoto':' vuoti');s.txt7(90-tw7(cnt)/2,50,cnt,[226,214,190]);
  for(let i=0;i<n;i++)s.fill(90-n*5+i*10,62,95-n*5+i*10,64,i===flIdx()?[240,230,206]:[110,100,86]);
  if(FL.fmt){const p=clamp((t-FL.fmt.t0)/1.4,0,1);for(let a=0;a<p*360;a+=4){const r=a*Math.PI/180;s.fill(Math.round(90+Math.sin(r)*20),Math.round(132-Math.cos(r)*20),Math.round(91+Math.sin(r)*20),Math.round(133-Math.cos(r)*20),[255,120,90]);}
    if(p>=1){FL.list[flIdx()]=null;flSave();FL.fmt=null;SFX.snap();buzz([60,40,60]);UI.seen.formatted=true;}}
  // the question on an empty floppy, on a paper card like the letters
  if(FL.ask){const cx0=22,cy0=214,cx1=158,cy1=282;s.dim(cx0+3,cy0+3,cx1+3,cy1+3,0.5);s.fill(cx0,cy0,cx1,cy1,[244,238,222]);
    s.txt7(cx0+8,cy0+8,'Floppy vuoto',[40,40,90]);s.txt7(cx0+8,cy0+22,"Ci carichi un'app?",[70,62,54]);
    s.bevel(cx0+8,cy1-22,cx0+60,cy1-6);s.txt7(cx0+34-tw7('No')/2,cy1-17,'No',PW.tx);
    s.bevel(cx1-60,cy1-22,cx1-8,cy1-6);s.fill(cx1-58,cy1-20,cx1-10,cy1-8,[44,44,96]);s.txt7(cx1-34-tw7('Sì')/2,cy1-17,'Sì',[250,244,226]);}}
{const _r=VIEWS.room;VIEWS.room=(t,o)=>{_r(t,o);drawFloppyOverlay(t,o);};}
// insert a floppy: it flies into the slot of the computer of the room, then the computer takes over
function flInsert(f,i,after){FL.open=false;FL.ask=false;const t=performance.now()/1000;S.focus=Object.assign({id:'pc'},RFOCUS.pc);S.focusT=0;S.camTarget=clamp(S.focus.x-W/2,0,RW_-W);
  FL.ins={t0:t,f,i,after:()=>{setTimeout(()=>{FL.ins=null;after();},250);}};}
function flOpenOverlay(){flLoad();FL.open=true;FL.dx=0;SFX.flopTick();UI.seen.in_apps=true;}
// room taps: first tap on the shelf comes closer, the second pulls the floppies out
tapRoom=(function(_tr){return function(wx,y){
  if(FL.ins)return;
  if(FL.open){const x=wx-Math.round(S.camX),t=performance.now()/1000;
    if(FL.ask){const cx0=22,cy0=214,cx1=158,cy1=282;if(y>=cy1-26&&y<=cy1-2&&x>=cx0+4&&x<=cx0+64){FL.ask=false;SFX.click();return;}
      if(y>=cy1-26&&y<=cy1-2&&x>=cx1-64&&x<=cx1-4){SFX.click();const i=flIdx();flInsert(null,i,()=>{S.pc='on';PCV.popup=false;PCV.app=null;PCV.burn={phase:'pick',i,t0:performance.now()/1000};startTrans('pc');});return;}return;}
    if(y>=58&&y<=68){const n=flN(),i=Math.round((x-(90-n*5)-2)/10);if(i>=0&&i<n){FL.i=i;SFX.flopTick();}return;}
    if(x>=24&&x<=156&&y>=66&&y<=200){const f=flCur(),i=flIdx();if(!f){FL.ask=true;SFX.click();return;}
      UI.seen.flopen=true;flInsert(f,i,()=>{S.pc='on';PCV.popup=false;PCV.app={n:(f.role||f.l.toUpperCase()),label:f.l,pkg:f.p,cls:f.c,go:true,t0:performance.now()/1000};startTrans('pc');});return;}
    FL.open=false;SFX.click();return;}
  if(S.focus&&S.focus.id==='apps'&&hitRoom(wx,y)==='apps'){flOpenOverlay();return;}
  _tr(wx,y);};})(tapRoom);
// swipe and hold on the floppy in the room
cv.addEventListener('pointerdown',e=>{if(S.view==='room'&&FL.open&&!FL.ask&&!FL.ins){const [x,y]=toInt(e);FL.drag=true;if(x>=24&&x<=156&&y>=66&&y<=200&&flCur())FL.fmt={t0:performance.now()/1000};}});
cv.addEventListener('pointermove',e=>{if(S.view==='room'&&FL.open&&FL.drag&&P){const [x]=toInt(e);const dx=x-P.x0;if(Math.abs(dx)>6)FL.fmt=null;FL.dx=dx;}});
cv.addEventListener('pointerup',e=>{if(!(S.view==='room'&&FL.open&&P))return;FL.drag=false;const [x,y]=toInt(e),t=performance.now()/1000,dx=x-P.x0,held=FL.fmt&&t-FL.fmt.t0>0.35;FL.fmt=null;
  if(Math.abs(dx)>28&&!FL.ask){const n=flN();FL.i=((FL.i+(dx<0?1:-1))%n+n)%n;FL.dx=dx<0?150:-150;SFX.flopTick();UI.seen.flswipe=true;P.moved=true;}
  else if(held){P.moved=true;}},true);
goBack=(function(_gb){return function(){if(S.view==='room'&&FL.open){FL.open=false;FL.ask=false;return;}_gb();};})(goBack);
{const _bv=backVisible;backVisible=function(){if(FL.ins)return false;return _bv();};}
hintText=(function(_ht){return function(t){if(S.view==='room'&&!S.trans&&(FL.open||FL.ins)){if(FL.ins)return null;if(FL.ask)return null;
  if(!flCur())return "Floppy vuoto, toccalo per caricarci un'app";const idle=idleFor(t)>12;
  if(!UI.seen.flswipe||idle&&!UI.seen.flopen)return 'Scorri per sfogliarli, tocca per metterlo nel computer';
  if(!UI.seen.formatted&&(UI.seen.flopen||idle))return 'Tieni premuto per cancellarlo';return null;}
  if(S.view==='room'&&S.focus&&S.focus.id==='apps'&&S.focusT>=1&&!UI.seen.in_apps)return 'Tocca di nuovo la mensola per prendere i floppy';return _ht(t);};})(hintText);

// ---------- burning, on the computer you already know ----------
function drawBurn(s,t){const B=PCV.burn,x0=6,y0=22,x1=173,y1=368;
  if(B.phase==='pick'){win(s,x0,y0,x1,y1,'Carica un programma');s.fill(x0+3,y0+16,x1-3,y1-3,PW.hi);s.txt7(x0+8,y0+20,'Nell\'unità A: c\'è un floppy vuoto',[110,100,86]);s.txt7(x0+8,y0+31,'Un floppy tiene una sola app',[110,100,86]);
    const L=pickList(),rh=18,top=y0+46,rows=Math.floor((y1-top-6)/rh),start=clamp(Math.floor((B.scroll||0)/rh),0,Math.max(0,L.length-rows));
    for(let i=0;i<rows&&start+i<L.length;i++){const y=top+i*rh,o=L[start+i];s.fill(x0+10,y+2,x0+16,y+8,[PW.ic1,PW.ic2,PW.ic3,PW.ic4][(o.l.charCodeAt(0)||0)%4]);s.txt7(x0+22,y+2,o.l.length>25?o.l.slice(0,24)+'…':o.l,PW.tx);for(let x=x0+8;x<x1-8;x+=2)s.p(x,y+rh-3,PW.face);}
    if(L.length>rows){const h=Math.max(16,(y1-top)*rows/L.length),yy=top+(y1-top-h)*(start/Math.max(1,L.length-rows));s.fill(x1-6,yy,x1-4,yy+h,PW.sh);}return;}
  const p=clamp((t-B.t0)/B.dur,0,1);
  if(B.phase==='copy'){const wx0=14,wy0=136,wx1=166,wy1=226;win(s,wx0,wy0,wx1,wy1,'Copia su A:');s.fill(wx0+3,wy0+16,wx1-3,wy1-3,PW.face);hgBig(s,wx1-16,wy0+20);
    s.txt7(wx0+8,wy0+22,'Copio '+B.app.l.slice(0,18),PW.tx);s.bevel(wx0+7,wy0+38,wx1-7,wy0+50,true);const n=Math.floor((wx1-wx0-18)/6*p);for(let i=0;i<n;i++)s.fill(wx0+9+i*6,wy0+40,wx0+13+i*6,wy0+48,[44,44,96]);
    s.txt7(wx0+8,wy0+58,Math.round(p*100)+'%, non toglierlo',[110,100,86]);
    if(Math.floor((t-B.t0)*5)!==B.lastSeek){B.lastSeek=Math.floor((t-B.t0)*5);SFX.seek();}
    if(p>=1){B.phase='done';B.t0=t;FL.list[B.i]={l:B.app.l,p:B.app.p,c:B.app.c,role:B.app.role};flSave();ritual('burn');SFX.flopOut();}return;}
  if(B.phase==='done'){const wx0=14,wy0=136,wx1=166,wy1=226;win(s,wx0,wy0,wx1,wy1,'Floppy pronto');s.fill(wx0+3,wy0+16,wx1-3,wy1-3,PW.face);
    s.txt7(wx0+8,wy0+24,'Ora su questo floppy',PW.tx);s.txt7(wx0+8,wy0+35,'c\'è '+B.app.l.slice(0,20),PW.tx);
    s.bevel(wx0+8,wy1-26,wx0+70,wy1-8);s.txt7(wx0+39-tw7('Espelli')/2,wy1-21,'Espelli',PW.tx);s.bevel(wx1-70,wy1-26,wx1-8,wy1-8);s.fill(wx1-68,wy1-24,wx1-10,wy1-10,[44,44,96]);s.txt7(wx1-39-tw7('Apri')/2,wy1-21,'Apri',[250,244,226]);}}
function tapBurn(x,y,t){const B=PCV.burn,x0=6,y0=22,x1=173,y1=368;
  if(B.phase==='pick'){if(hitClose(x,y,x1-2,y0+2)){PCV.burn=null;SFX.click();return;}const L=pickList(),rh=18,top=y0+46,rows=Math.floor((y1-top-6)/rh),start=clamp(Math.floor((B.scroll||0)/rh),0,Math.max(0,L.length-rows)),i=Math.floor((y-top)/rh);
    if(y<top||i>=rows)return;const o=L[start+i];if(!o)return;SFX.click();B.app=o.fake?{l:o.l,role:o.fake}:{l:o.l,p:o.p,c:o.c};B.phase='copy';B.t0=t;B.dur=6/habit('burn');return;}
  if(B.phase==='done'){const wx0=14,wy1=226,wx1=166;if(y>=wy1-30&&y<=wy1-4){if(x<wx0+76){PCV.burn=null;SFX.flopOut();UI.seen.burned=true;}else if(x>wx1-76){const a=B.app;PCV.burn=null;UI.seen.burned=true;PCV.app={n:(a.role||a.l.toUpperCase()),label:a.l,pkg:a.p,cls:a.c,go:true,t0:t};}}}}
{const _ht=hintText;hintText=function(t){if(S.view==='pc'&&PCV.burn)return PCV.burn.phase==='pick'?'Scegli bene, per cambiarla dovrai cancellarlo':null;return _ht(t);};}
cv.addEventListener('pointermove',e=>{if(S.view==='pc'&&PCV.burn&&PCV.burn.phase==='pick'&&P){const [,y]=toInt(e);PCV.burn.scroll=Math.max(0,(PCV.burn.s0||0)-(y-P.y0));}});
cv.addEventListener('pointerup',e=>{if(S.view==='pc'&&PCV.burn&&PCV.burn.phase==='pick')PCV.burn.s0=PCV.burn.scroll||0;});
