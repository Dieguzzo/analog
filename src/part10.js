// running inside the Analog Android launcher: the PC apps open the real apps, the Start menu has the exit door to all apps
const ANDROID=typeof window!=='undefined'&&!!window.AnalogAndroid;
if(ANDROID){try{navigator.vibrate=p=>{AnalogAndroid.vibrate(JSON.stringify(p));return true;};}catch(e){}window.analogBack=()=>{try{goBack();}catch(e){}};}
// ---------- full-screen computer: once it is on, the monitor fills the phone ----------
const PCF={win:[6,22,173,266],row0:42,rowH:36,task:374};
function drawOSFull(t){const s=new RGB(W,H);s.fill(0,0,W-1,H-1,PW.desk);
  for(let y=0;y<H;y+=4)for(let x=(y>>2)&1?2:0;x<W;x+=4)s.p(x,y,[30,80,82]);
  const [x0,y0,x1,y1]=PCF.win;s.bevel(x0,y0,x1,y1);tbar7(s,x0+2,y0+2,x1-2,'Risorse');s.bevel(x0+3,y0+16,x1-3,y1-3,true);s.fill(x0+4,y0+17,x1-4,y1-4,PW.hi);
  APPS.forEach((n,i)=>{const ry=PCF.row0+i*PCF.rowH,c=[PW.ic1,PW.ic2,PW.ic3,PW.ic4,PW.ic1,PW.ic4][i];
    ICONS[i].split('|').forEach((row,j)=>[...row].forEach((b,k)=>{if(b==='1')s.fill(x0+10+k*3,ry+8+j*3,x0+12+k*3,ry+10+j*3,c);}));
    s.txt7(x0+34,ry+7,n[0]+n.slice(1).toLowerCase(),PW.tx);s.txt7(x0+34,ry+18,(APPTXT[n]||[''])[0],[110,100,86]);
    if(i<5)for(let x=x0+8;x<x1-8;x+=2)s.p(x,ry+PCF.rowH-2,PW.face);});
  // taskbar
  const ty=PCF.task;s.fill(0,ty,W-1,H-1,PW.face);for(let x=0;x<W;x++)s.p(x,ty,PW.hi);s.bevel(2,ty+2,46,H-2,PCV.start);
  [[0,-4,[255,200,90]],[0,-3,[255,240,190]],[-1,-2,[255,200,90]],[0,-2,[255,240,190]],[1,-2,[255,200,90]],[0,-1,[255,200,90]],[0,0,[240,140,50]]].forEach(([dx,dy,c])=>s.fill(9+dx*2,ty+12+dy*2,10+dx*2,ty+13+dy*2,c));s.txt7(16,ty+4,'Start',PW.tx);
  const d=new Date();s.bevel(W-34,ty+2,W-3,H-2,true);s.txt7(W-30,ty+4,String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),PW.tx);
  // candle level in the tray (show, don't tell)
  s.fill(W-44,ty+5,W-40,ty+12,[120,110,96]);s.fill(W-44,ty+12-Math.round(7*S.life),W-40,ty+12,[236,226,196]);s.p(W-42,ty+3,[255,200,90]);
  if(PCV.app){const A=PCV.app,p=t-A.t0;
    if(p<2.4){const wx0=18,wy0=150,wx1=162,wy1=204;s.dim(wx0+3,wy0+3,wx1+3,wy1+3,0.5);s.bevel(wx0,wy0,wx1,wy1);tbar7(s,wx0+2,wy0+2,wx1-2,'Attendere');s.txt7(wx0+8,wy0+18,'Apro '+A.n.toLowerCase(),PW.tx);
      s.bevel(wx0+7,wy0+32,wx1-7,wy0+42,true);const n=Math.floor((wx1-wx0-18)/6*Math.min(1,p/2.4));for(let i=0;i<n;i++)s.fill(wx0+9+i*6,wy0+34,wx0+13+i*6,wy0+40,[44,44,96]);hgBig(s,wx1-16,wy0+16);}
    else{if(ANDROID&&!A.launched){A.launched=true;let ok=false;try{ok=AnalogAndroid.openRole(A.n);}catch(e){}if(ok){setTimeout(()=>{if(PCV.app===A)PCV.app=null;},600);}}
      const [wx0,wy0,wx1,wy1]=[6,22,173,368];s.bevel(wx0,wy0,wx1,wy1);tbar7(s,wx0+2,wy0+2,wx1-2,A.n[0]+A.n.slice(1).toLowerCase());s.bevel(wx0+3,wy0+16,wx1-3,wy1-3,true);s.fill(wx0+4,wy0+17,wx1-4,wy1-4,PW.hi);
      (APPTXT[A.n]||[]).forEach((l,k)=>s.txt7(wx0+10,wy0+28+k*14,l,k?[110,100,86]:PW.tx));}}
  else if(PCV.popup){const px0=14,py0=132,px1=166,py1=220;s.dim(px0+3,py0+3,px1+3,py1+3,0.5);s.bevel(px0,py0,px1,py1);tbar7(s,px0+2,py0+2,px1-2,'Analog');
    s.fill(px0+10,py0+20,px0+21,py0+31,PW.ic3);s.fill(px0+15,py0+22,px0+16,py0+27,PW.hi);s.fill(px0+15,py0+29,px0+16,py0+30,PW.hi);
    s.txt7(px0+30,py0+20,'Il tuo attrito',PW.tx);s.txt7(px0+30,py0+31,'scade tra '+(S.life<0.3?'1 giorno':'3 giorni'),PW.tx);
    s.bevel(px0+10,py1-26,px0+70,py1-8);s.txt7(px0+40-tw7('Rinnova')/2,py1-21,'Rinnova',PW.tx);s.bevel(px1-70,py1-26,px1-10,py1-8);s.txt7(px1-40-tw7('Più tardi')/2,py1-21,'Più tardi',PW.tx);}
  if(PCV.start){const ex=ANDROID?30:0,mx0=2,my0=300-ex,mx1=124,my1=373;s.bevel(mx0,my0,mx1,my1);for(let y=my0+2;y<=my1-2;y++){const k=(y-my0)/(my1-my0),c=PW.t1.map((v,i)=>v*k+PW.t2[i]*(1-k));for(let x=mx0+2;x<=mx0+13;x++)s.p(x,y,c);}
    if(ANDROID){for(let k=0;k<3;k++)for(let q=0;q<3;q++)s.fill(mx0+20+k*3,my0+8+q*3,mx0+21+k*3,my0+9+q*3,PW.ic2);s.txt7(mx0+34,my0+8,'Tutte le app',PW.tx);}
    const m2=my0+ex;s.fill(mx0+20,m2+8,mx0+27,m2+15,[236,226,196]);s.p(mx0+23,m2+6,[255,200,90]);s.txt7(mx0+34,m2+8,'Rinnova attrito',PW.tx);
    for(let x=mx0+18;x<mx1-4;x++)s.p(x,m2+30,PW.sh);
    s.fill(mx0+20,m2+44,mx0+28,m2+52,PW.ic3);s.fill(mx0+23,m2+42,mx0+25,m2+48,PW.hi);s.txt7(mx0+34,m2+45,'Spegni',PW.tx);}
  return s;}
function renderPCFull(t,out){if(PCV.zT===null)PCV.zT=t;const F=drawOSFull(t).d,p=ease((t-PCV.zT)/0.45);
  if(p<1){const ax0=PCS.x0*(1-p),ay0=PCS.y0*(1-p),ax1=(PCS.x0+PCS.w)*(1-p)+W*p,ay1=(PCS.y0+PCS.h)*(1-p)+H*p;
    for(let y=Math.floor(ay0);y<Math.ceil(ay1)&&y<H;y++)for(let x=Math.floor(ax0);x<Math.ceil(ax1)&&x<W;x++){const sx=clamp(Math.floor((x-ax0)/(ax1-ax0)*W),0,W-1),sy=clamp(Math.floor((y-ay0)/(ay1-ay0)*H),0,H-1),k=(sy*W+sx)*3,j=(y*W+x)*3;out[j]=F[k];out[j+1]=F[k+1];out[j+2]=F[k+2];}return;}
  for(let y=0;y<H;y++){const v=y&1?0.95:1;for(let x=0;x<W;x++){const j=(y*W+x)*3;out[j]=F[j]*v;out[j+1]=F[j+1]*v;out[j+2]=F[j+2]*v;}}}
function tapPCFull(x,y,t){if((t-(PCV.zT||t))<0.45)return;
  if(PCV.start){if(x<=124&&y>=(ANDROID?270:300)&&y<=373){if(ANDROID&&y<300){SFX.click();try{AnalogAndroid.allApps();}catch(e){}}else if(y<330){renew();PCV.popup=false;SFX.click();}else{SFX.click();S.pc='off';PCV.app=null;PCV.zT=null;tone(300,80,0.4,0.05,'sine');}}PCV.start=false;return;}
  if(y>=PCF.task&&x<=48){PCV.start=true;UI.seen.start=true;SFX.click();return;}
  if(PCV.app){if(t-PCV.app.t0>=2.4&&x>=160&&y>=22&&y<=38){PCV.app=null;SFX.click();}return;}
  if(PCV.popup){if(y>=194&&y<=214){if(x>=24&&x<=84){renew();PCV.popup=false;SFX.click();}else if(x>=96&&x<=156){PCV.popup=false;SFX.click();}}return;}
  const [x0,y0,x1,y1]=PCF.win;if(x>=x0&&x<=x1&&y>=PCF.row0&&y<PCF.row0+APPS.length*PCF.rowH){const i=Math.floor((y-PCF.row0)/PCF.rowH);PCV.app={n:APPS[i],t0:t};UI.seen.pcapp=true;SFX.click();}}
// ---------- text hints: one short line at the bottom that breathes, only until you have done it ----------
const TH={txt:null,t0:0};
function hintText(t){if(S.trans)return null;const v=S.view,sn=UI.seen;
  if(v==='door'){if(S.introT!==undefined&&t-S.introT<INTRO)return null;if(DOOR.openT!==null)return null;if(PORTA==='fuori'){if(DOOR.mail)return sn.peepnext?'Tocca fuori per chiudere':'Tocca per la prossima';if(!sn.mail)return 'Hai posta, tocca la buca delle lettere';return sn.door?null:'Trascina la maniglia in giù per entrare';}if(DOOR.peep&&DOOR.override)return 'Tocca per tornare alla scrivania';if(DOOR.peep)return sn.peepnext?'Tocca fuori per chiudere':'Tocca per vedere chi altro c\'è';if(!sn.peep)return 'Qualcuno è alla porta, tocca lo spioncino';return sn.door?null:'Chiudi il chiavistello, trascinalo a sinistra';}
  if(v==='room'){if(S.life<=0)return null;if(S.knock&&!S.knock.done)return 'Bussano alla porta, tocca qui per guardare';
    if(!S.focus){if(!sn.room)return 'Scorri per guardarti intorno';if(!sn.focus)return 'Tocca un oggetto per avvicinarti';return null;}
    if(S.focusT<1)return null;const id=S.focus.id;
    if(id==='pc'){if(S.pc==='off')return 'Premi il tasto di accensione';if(S.pc==='boot')return 'Aspetta, si sta accendendo';if(!sn.in_pc)return 'Tocca lo schermo per usarlo';}
    if(id==='clock'&&!sn.in_clock)return 'Tocca di nuovo la sveglia per prenderla';
    if(id==='board'&&!sn.in_board)return 'Tocca di nuovo la bacheca per leggerla';
    if(id==='hourglass'&&!sn.in_hourglass)return 'Tocca la clessidra per girarla';
    if(id==='apps'&&!sn.in_apps)return "Tocca una cartuccia per aprire l'app";
    return sn.back?null:'Tocca la linguetta in alto per tornare';}
  if(v==='music'){if(MS.win)return null;
    if(MS.mode==='drag')return 'Lascialo sopra il lettore';
    if(MS.mode==='open'&&MS.disc){const d=MS.dust[MS.disc.a]??dustDefault();if(d>0&&!sn.blow)return 'Soffia sul CD o toccalo per pulirlo';return sn.disc?null:'Trascina il CD nel lettore';}
    if(MS.front!==null)return sn.front?null:'Tocca per aprirla, tieni premuto per i dettagli';
    if(!sn.pile)return 'Scorri in su sulla pila per sfogliare';if(!sn.front)return 'Tocca il CD in cima per sceglierlo';
    if(MS.inDisc!==null&&!sn.btn)return 'Sotto il lettore, play, espelli e avanti';
    return sn.back?null:'Tocca la linguetta in alto per tornare';}
  if(v==='clock'){if(CK.ringT!==null&&t-CK.ringT<1.6)return 'Tocca il pulsante in alto per fermarla';
    if(!sn.clock)return CK.style==='C'?'Gira la chiave in alto, trascinala di lato':'Trascina la chiave in giù per caricarla';if(!sn.alarm)return "Trascina il pallino giallo sull'ora";if(!sn.toggle)return "Tocca l'interruttore per accenderla o spegnerla";
    return sn.back?null:'Tocca la linguetta in alto per tornare';}
  if(v==='board')return !sn.board?"Tocca un'offerta per comprarla":(sn.back?null:'Tocca la linguetta in alto per tornare');
  if(v==='pc'){if(S.pc==='off')return 'Premi il tasto di accensione';if(S.pc==='boot')return null;if(PCV.app||PCV.start)return null;if(PCV.popup)return 'Rinnova o rimanda';
    if(!sn.pcapp)return "Tocca un'app per aprirla";if(!sn.start)return 'Da Start puoi spegnerlo';return sn.back?null:'Tocca la linguetta in alto per tornare';}
  return null;}
function wrap7(txt,w){const out=[];let line='';for(const word of txt.split(' ')){const tr=line?line+' '+word:word;if(tw7(tr)>w&&line){out.push(line);line=word;}else line=tr;}if(line)out.push(line);return out;}
function hintFx(out,t){const txt=hintText(t);if(txt!==TH.txt){TH.txt=txt;TH.t0=t;}if(!TH.txt)return;
  const a=clamp((t-TH.t0-0.5)/0.5,0,1);if(a<=0)return;const breath=0.6+0.4*(0.5+0.5*Math.cos((t-TH.t0-0.5)*2.2));
  const mb=S.view==='pc'&&S.pc==='on'?17:0,knockShake=S.view==='room'&&S.knock&&!S.knock.done&&((t-S.knock.t0)%2.6)<0.6?1:0,lines=wrap7(TH.txt,160),y0=H-mb-lines.length*11-7;
  for(let y=y0-12;y<H-mb;y++){const k=clamp((y-(y0-12))/14,0,1)*0.85*a;for(let x=0;x<W;x++)if(bay(x,y)<k){const j=(y*W+x)*3;out[j]*=0.22;out[j+1]*=0.22;out[j+2]*=0.22;}}
  const al=a*breath,c=[246,236,210];
  lines.forEach((l,i)=>{const lx=Math.round(90-tw7(l)/2),ly=y0+i*11;glyphs7(l,(px,py)=>{if(px<0||px>=W||py<0||py>=H)return;const j=(py*W+px)*3;out[j]=out[j]*(1-al)+c[0]*al;out[j+1]=out[j+1]*(1-al)+c[1]*al;out[j+2]=out[j+2]*(1-al)+c[2]*al;},lx,ly);});}
function uiTick(t){if(S.view!=='pc'){PCV.zT=null;PCV.start=false;}
  // someone knocks at the door: the first time after half a minute in the room, then again every few minutes
  if(S.view==='room'&&!S.trans&&S.life>0){if(S.roomSince===undefined)S.roomSince=t;
    if(!S.knock&&t-S.roomSince>30){S.knock={t0:t,done:false};}
    if(S.knock&&!S.knock.done){const k=t-S.knock.t0;for(const at of [0,2.6,5.2])if(k>=at&&!(S.knock['s'+at])){S.knock['s'+at]=true;knockSound();buzz([30,90,30,90,30]);}if(k>14){S.knock.done=true;}}}}
function knockSound(){if(!AC)return;for(let i=0;i<3;i++){const w=AC.currentTime+i*0.2;nz(0.09,160,90,0.5,1.2,w);tone(110,70,0.1,0.12,'sine',w);}}
function answerKnock(){DOOR.inside=true;DOOR.peep=true;DOOR.override=Object.assign({},VISIT[0],{app:'Telefono',msg:'Ti sta chiamando',time:'ora'});UI.seen.knock=true;startTrans('door');}

// ---------- logo: Analog with the l as a lit candle (same drawing as Diego's chosen sketch) ----------
function txtTrim(s,x,y,str,c){for(const ch of str){const g=F7[ch]||F7['?'];let wm=0;for(let j=0;j<9;j++)for(let i=0;i<g[j].length;i++)if(g[j][i]==='#'){s.p(x+i,y+j,c);wm=Math.max(wm,i+1);}x+=(wm||3)+1;}return x;}
const logoW=()=>{const fake={p(){}};let x=txtTrim(fake,0,0,'Ana',[0,0,0]);x+=2;x=txtTrim(fake,x,0,'og',[0,0,0]);return txtTrim(fake,x+1,0,'™',[0,0,0])-1;};
function drawLogo(s,x,y,col,t,lit=true,lcol){x=txtTrim(s,x,y,'Ana',col);const lx=x;for(let yy=y;yy<y+7;yy++)s.p(lx,yy,lcol||[232,222,196]);
  if(lit){const fy=y-2;[[0,-4,[255,200,90]],[0,-3,[255,240,190]],[-1,-2,[255,200,90]],[0,-2,[255,240,190]],[1,-2,[255,200,90]],[0,-1,[255,200,90]],[0,0,[240,140,50]]].forEach(([dx,dy,c])=>s.p(lx+dx,fy+dy,c));}
  x+=2;x=txtTrim(s,x,y,'og',col);txtTrim(s,x+1,y-2,'™',col);}
