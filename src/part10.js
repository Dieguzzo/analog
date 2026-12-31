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
  [[0,-4,[255,200,90]],[0,-3,[255,240,190]],[-1,-2,[255,200,90]],[0,-2,[255,240,190]],[1,-2,[255,200,90]],[0,-1,[255,200,90]],[0,0,[240,140,50]]].forEach(([dx,dy,c])=>{const bx=24-((6+3+tw7('Start'))>>1)+2;s.fill(bx+dx*2,ty+11+dy*2,bx+1+dx*2,ty+12+dy*2,c);});s.txt7(24-((6+3+tw7('Start'))>>1)+9,ty+4,'Start',PW.tx);if(UPD.avail&&Math.floor(t*2)%2)s.fill(42,ty+4,44,ty+6,PW.ic3);
  const d=new Date();s.bevel(W-34,ty+2,W-3,H-2,true);s.txt7(W-30,ty+4,String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),PW.tx);
  // candle level in the tray (show, don't tell)
  s.fill(W-44,ty+5,W-40,ty+12,[120,110,96]);s.fill(W-44,ty+12-Math.round(7*S.life),W-40,ty+12,[236,226,196]);s.p(W-42,ty+3,[255,200,90]);
  if(PCV.app){const A=PCV.app,p=t-A.t0;
    if(p<2.4){const wx0=18,wy0=150,wx1=162,wy1=204;s.dim(wx0+3,wy0+3,wx1+3,wy1+3,0.5);s.bevel(wx0,wy0,wx1,wy1);tbar7(s,wx0+2,wy0+2,wx1-2,'Attendere');s.txt7(wx0+8,wy0+18,'Apro '+(A.label||A.n.toLowerCase()),PW.tx);
      s.bevel(wx0+7,wy0+32,wx1-7,wy0+42,true);const n=Math.floor((wx1-wx0-18)/6*Math.min(1,p/2.4));for(let i=0;i<n;i++)s.fill(wx0+9+i*6,wy0+34,wx0+13+i*6,wy0+40,[44,44,96]);hgBig(s,wx1-16,wy0+16);}
    else{if(ANDROID&&!A.launched){A.launched=true;let ok=false;try{ok=A.pkg?AnalogAndroid.launch(A.pkg,A.cls):AnalogAndroid.openRole(A.n);}catch(e){}if(ok){setTimeout(()=>{if(PCV.app===A)PCV.app=null;},600);}}
      const [wx0,wy0,wx1,wy1]=[6,22,173,368];s.bevel(wx0,wy0,wx1,wy1);tbar7(s,wx0+2,wy0+2,wx1-2,A.label||(A.n[0]+A.n.slice(1).toLowerCase()));s.bevel(wx0+3,wy0+16,wx1-3,wy1-3,true);s.fill(wx0+4,wy0+17,wx1-4,wy1-4,PW.hi);
      (APPTXT[A.n]||[]).forEach((l,k)=>s.txt7(wx0+10,wy0+28+k*14,l,k?[110,100,86]:PW.tx));}}
  else if(PCV.popup){const px0=14,py0=132,px1=166,py1=220;s.dim(px0+3,py0+3,px1+3,py1+3,0.5);s.bevel(px0,py0,px1,py1);tbar7(s,px0+2,py0+2,px1-2,'Analog');
    s.fill(px0+10,py0+20,px0+21,py0+31,PW.ic3);s.fill(px0+15,py0+22,px0+16,py0+27,PW.hi);s.fill(px0+15,py0+29,px0+16,py0+30,PW.hi);
    s.txt7(px0+30,py0+20,'Il tuo attrito',PW.tx);s.txt7(px0+30,py0+31,'scade tra '+(S.life<0.3?'1 giorno':'3 giorni'),PW.tx);
    s.bevel(px0+10,py1-26,px0+70,py1-8);s.txt7(px0+40-tw7('Rinnova')/2,py1-21,'Rinnova',PW.tx);s.bevel(px1-70,py1-26,px1-10,py1-8);s.txt7(px1-40-tw7('Più tardi')/2,py1-21,'Più tardi',PW.tx);}
  if(PCV.burn)drawBurn(s,t);
  if(PCV.settings)drawSettings(s,t);
  if(PCV.upd)drawUpd(s,t);
  if(PCV.start)drawStart(s,t);
  return s;}
function renderPCFull(t,out){if(PCV.zT===null)PCV.zT=t;const F=drawOSFull(t).d,p=ease((t-PCV.zT)/0.45);
  if(p<1){const ax0=PCS.x0*(1-p),ay0=PCS.y0*(1-p),ax1=(PCS.x0+PCS.w)*(1-p)+W*p,ay1=(PCS.y0+PCS.h)*(1-p)+H*p;
    for(let y=Math.floor(ay0);y<Math.ceil(ay1)&&y<H;y++)for(let x=Math.floor(ax0);x<Math.ceil(ax1)&&x<W;x++){const sx=clamp(Math.floor((x-ax0)/(ax1-ax0)*W),0,W-1),sy=clamp(Math.floor((y-ay0)/(ay1-ay0)*H),0,H-1),k=(sy*W+sx)*3,j=(y*W+x)*3;out[j]=F[k];out[j+1]=F[k+1];out[j+2]=F[k+2];}return;}
  for(let y=0;y<H;y++){const v=y&1?0.95:1;for(let x=0;x<W;x++){const j=(y*W+x)*3;out[j]=F[j]*v;out[j+1]=F[j+1]*v;out[j+2]=F[j+2]*v;}}}
function tapPCFull(x,y,t){if((t-(PCV.zT||t))<0.45)return;
  if(PCV.start){tapStart(x,y,t);return;}
  if(y>=PCF.task&&x<=48){PCV.start=true;UI.seen.start=true;SFX.click();if(ANDROID&&(!UPD.lastCheck||t-UPD.lastCheck>60)){UPD.lastCheck=t;try{AnalogAndroid.checkUpdate();}catch(e){}}return;}
  if(PCV.burn){tapBurn(x,y,t);return;}
  if(PCV.upd){tapUpd(x,y,t);return;}
  if(PCV.settings){tapSettings(x,y,t);return;}
  if(PCV.app){if(t-PCV.app.t0>=2.4&&x>=140&&y>=16&&y<=46){PCV.app=null;SFX.click();}return;}
  if(PCV.popup){if(y>=194&&y<=214){if(x>=24&&x<=84){renew();PCV.popup=false;SFX.click();}else if(x>=96&&x<=156){PCV.popup=false;SFX.click();}}return;}
  const [x0,y0,x1,y1]=PCF.win;if(x>=x0&&x<=x1&&y>=PCF.row0&&y<PCF.row0+APPS.length*PCF.rowH){const i=Math.floor((y-PCF.row0)/PCF.rowH);PCV.app={n:APPS[i],t0:t};UI.seen.pcapp=true;SFX.click();}}
// ---------- text hints: one short line at the bottom that breathes, only until you have done it ----------
const TH={txt:null,t0:0};
function hintText(t){if(S.trans)return null;const v=S.view,sn=UI.seen;
  if(v==='door'){if(S.introT!==undefined&&t-S.introT<INTRO)return null;if(DOOR.openT!==null)return null;if(PORTA==='fuori'){if(DOOR.mail)return sn.peepnext?'Tocca fuori per chiudere':'Tocca per la prossima';if(!sn.mail)return 'Hai posta, tocca la buca delle lettere';return sn.door?null:'Trascina la maniglia in giù per entrare';}if(DOOR.peep&&DOOR.override)return 'Tocca per tornare alla scrivania';if(DOOR.peep)return sn.peepnext?'Tocca fuori per chiudere':'Tocca per vedere chi altro c\'è';if(!sn.peep)return 'Qualcuno è alla porta, tocca lo spioncino';return sn.door?null:'Chiudi il chiavistello, trascinalo a sinistra';}
  if(v==='room'){if(S.life<=0)return S.qGone&&!S.focus?'Al buio funziona tutto. Tocca la candela per comprarne un\'altra':null;if(S.knock&&!S.knock.done)return 'Bussano alla porta, tocca qui per guardare';
    if(!S.focus){if(!sn.room)return 'Scorri per guardarti intorno';if(!sn.focus)return 'Tocca un oggetto per avvicinarti';return null;}
    if(S.focusT<1)return null;const id=S.focus.id;
    if(id==='pc'){if(S.pc==='off')return 'Premi il tasto di accensione';if(S.pc==='boot')return 'Aspetta, si sta accendendo';if(!sn.in_pc)return 'Tocca lo schermo per usarlo';}
    if(id==='clock'&&!sn.in_clock)return 'Tocca di nuovo la sveglia per prenderla';
    if(id==='board'&&!sn.in_board)return 'Tocca di nuovo la bacheca per leggerla';
    if(id==='hourglass'&&!sn.in_hourglass)return 'Tocca la clessidra per girarla';
    if(id==='apps'&&!sn.in_apps)return 'Tocca di nuovo la mensola per prendere i floppy';
    return sn.back?null:'La linguetta a sinistra ti riporta indietro';}
  if(v==='music'){if(MS.win)return null;
    if(MS.mode==='drag')return 'Lascialo sopra il lettore';
    if(MS.mode==='open'&&MS.disc){const d=MS.dust[MS.disc.a]??dustDefault();if(d>0&&!sn.blow)return 'Soffia sul CD o toccalo per pulirlo';return sn.disc?null:'Trascina il CD nel lettore';}
    if(MS.front!==null)return sn.front?null:'Tocca per aprirla, tieni premuto per i dettagli';
    if(!sn.pile)return 'Scorri in su sulla pila per sfogliare';if(!sn.front)return 'Tocca il CD in cima per sceglierlo';
    if(MS.inDisc!==null&&!sn.btn)return 'Sotto il lettore, play, espelli e avanti';
    return sn.back?null:'La linguetta a sinistra ti riporta indietro';}
  if(v==='clock'){if(CK.ringT!==null&&t-CK.ringT<1.6)return 'Tocca in alto per fermarla';
    if(!sn.clock)return CK.style==='C'?'Gira la chiave in alto':'Tira giù la chiave per caricarla';if(!sn.alarm)return "Porta il pallino verde sull'ora";if(!sn.toggle)return "L'interruttore la accende";
    return sn.back?null:'La linguetta a sinistra ti riporta indietro';}
  if(v==='board')return !sn.board?"Tocca un'offerta per comprarla":(sn.back?null:'La linguetta a sinistra ti riporta indietro');
  if(v==='pc'){if(S.pc==='off')return 'Premi il tasto di accensione';if(S.pc==='boot')return null;if(PCV.app||PCV.start)return null;if(PCV.popup)return 'Riaccendi o rimanda';
    if(!sn.pcapp)return "Tocca un'app per aprirla";if(!sn.start)return 'Da Start puoi spegnerlo';return sn.back?null:'La linguetta a sinistra ti riporta indietro';}
  return null;}
function wrap7(txt,w){const out=[];let line='';for(const word of txt.split(' ')){const tr=line?line+' '+word:word;if(tw7(tr)>w&&line){out.push(line);line=word;}else line=tr;}if(line)out.push(line);return out;}
function hintFx(out,t){const txt=hintText(t);if(txt!==TH.txt){TH.txt=txt;TH.t0=t;}if(!TH.txt)return;
  const a=clamp((t-TH.t0-0.5)/0.5,0,1);if(a<=0)return;const breath=0.6+0.4*(0.5+0.5*Math.cos((t-TH.t0-0.5)*2.2));
  const mb=S.view==='pc'&&S.pc==='on'?17:0,knockShake=S.view==='room'&&S.knock&&!S.knock.done&&((t-S.knock.t0)%2.6)<0.6?1:0,lines=wrap7(TH.txt,150),y0=H-mb-lines.length*11-7;
  for(let y=y0-12;y<H-mb;y++){const k=clamp((y-(y0-12))/14,0,1)*0.85*a;for(let x=0;x<W;x++)if(bay(x,y)<k){const j=(y*W+x)*3;out[j]*=0.22;out[j+1]*=0.22;out[j+2]*=0.22;}}
  const al=a*breath,c=[246,236,210];
  lines.forEach((l,i)=>{const lx=Math.round(90-tw7(l)/2),ly=y0+i*11;glyphs7(l,(px,py)=>{if(px<0||px>=W||py<0||py>=H)return;const j=(py*W+px)*3;out[j]=out[j]*(1-al)+c[0]*al;out[j+1]=out[j+1]*(1-al)+c[1]*al;out[j+2]=out[j+2]*(1-al)+c[2]*al;},lx,ly);});}
function uiTick(t){if(S.view!=='pc'){PCV.zT=null;PCV.start=false;}if(!PCV.start||S.view!=='pc')placeQ(false);
  // someone knocks at the door: the first time after half a minute in the room, then again every few minutes
  if(S.view==='room'&&!S.trans&&S.life>0){if(S.roomSince===undefined)S.roomSince=t;
    if(!S.knock&&!ANDROID&&t-S.roomSince>30){S.knock={t0:t,done:false};}
    if(S.knock&&!S.knock.done){const k=t-S.knock.t0;for(const at of [0,2.6,5.2])if(k>=at&&!(S.knock['s'+at])){S.knock['s'+at]=true;knockSound();buzz([30,90,30,90,30]);}if(k>14){S.knock.done=true;}}}}
function knockSound(){if(!AC)return;for(let i=0;i<3;i++){const w=AC.currentTime+i*0.2;nz(0.09,160,90,0.5,1.2,w);tone(110,70,0.1,0.12,'sine',w);}}
function answerKnock(){DOOR.inside=true;DOOR.peep=true;DOOR.override=Object.assign({},VISIT[0],S.knock&&S.knock.who?{who:S.knock.who,photo:null}:{},{app:'Telefono',msg:'Ti sta chiamando',time:'ora'});UI.seen.knock=true;startTrans('door');}

// ---------- logo: Analog with the l as a lit candle (same drawing as Diego's chosen sketch) ----------
function txtTrim(s,x,y,str,c){for(const ch of str){const g=F7[ch]||F7['?'];let wm=0;for(let j=0;j<9;j++)for(let i=0;i<g[j].length;i++)if(g[j][i]==='#'){s.p(x+i,y+j,c);wm=Math.max(wm,i+1);}x+=(wm||3)+1;}return x;}
// the flame: the mark of Analog, the same pixels everywhere (chosen by Diego). [0,0] is its orange foot
const FLAME=[[1,-5,[255,200,90]],[0,-4,[255,200,90]],[0,-3,[255,240,190]],[1,-3,[255,200,90]],[-1,-2,[255,200,90]],[0,-2,[255,240,190]],[1,-2,[255,200,90]],[-1,-1,[255,200,90]],[0,-1,[255,240,190]],[1,-1,[255,200,90]],[0,0,[240,140,50]]];
// the TM of the logo where it is drawn at twice its size, in screen pixels: 3 px after the g, its top on the top of the A. At single pixels there is no room for this shape, so the small logo takes the TM of the font, on the same line (chosen by Diego)
const LOGO_TM=['######.##...##','..##...###.###','..##...#######','..##...##.#.##','..##...##...##'];
const LOGO_TM_EDGE=[LOGO_TM[0].slice(0,6),'','','',LOGO_TM[4]]; // its light when engraved: only under the strokes, inside the M it would fill it
// width in its own pixels of the name, and of the whole logo (k = how many times it is enlarged)
const logoN=()=>{const fake={p(){}};return txtTrim(fake,txtTrim(fake,0,0,'Ana',[0,0,0])+2,0,'og',[0,0,0])-1;};
const logoW=(k=1)=>logoN()+(k===2?(3+LOGO_TM[0].length)/2:1+txtTrim({p(){}},0,0,'™',[0,0,0]));
function drawLogo(s,x,y,col,t,lit=true,lcol,tm=true){x=txtTrim(s,x,y,'Ana',col);const lx=x;for(let yy=y;yy<y+7;yy++)s.p(lx,yy,lcol||[232,222,196]);
  if(lit){const fy=y-2;FLAME.forEach(([dx,dy,c])=>s.p(lx+dx,fy+dy,c));}
  x+=2;x=txtTrim(s,x,y,'og',col);if(tm)txtTrim(s,x+1,y,'™',col);}

// ---------- Start menu: search your apps by name, settings, notifications, renew, switch off ----------
// The panel fills the screen above the taskbar; the search field and the results stay in the top half, where the keyboard does not cover them.
const UPD={avail:null,busy:false};
window.analogUpdate=j=>{try{const o=typeof j==='string'?JSON.parse(j):j;UPD.avail=o&&o.available?o:null;}catch(e){}};
const SM={x0:4,y0:26,x1:175,y1:372,fy:52,ry:74,rh:17,rows:8,by:236};
let SAPPS=null;
function startApps(){if(SAPPS)return SAPPS;try{SAPPS=ANDROID?JSON.parse(AnalogAndroid.apps()):APPS.map(n=>({l:n[0]+n.slice(1).toLowerCase(),fake:n}));}catch(e){SAPPS=[];}return SAPPS;}
function startResults(){const q=(PCV.q||'').trim().toLowerCase(),A=startApps();if(!q)return A.slice(0,SM.rows);
  const a=A.filter(o=>o.l.toLowerCase().startsWith(q)),b=A.filter(o=>!o.l.toLowerCase().startsWith(q)&&o.l.toLowerCase().includes(q));return a.concat(b).slice(0,SM.rows);}
const QIN=(()=>{const e=document.createElement('input');e.type='text';e.autocomplete='off';e.setAttribute('autocapitalize','off');e.setAttribute('aria-label','Cerca un\'app');
  e.style.cssText='position:fixed;opacity:0.01;font-size:16px;border:0;padding:0;background:transparent;color:transparent;caret-color:transparent;z-index:5;';e.style.display='none';
  e.addEventListener('input',()=>{PCV.q=e.value;});e.addEventListener('keydown',ev=>{if(ev.key==='Enter'){const r=startResults();if(r[0])openStartApp(r[0]);}});document.body.appendChild(e);return e;})();
function placeQ(on){if(!on){if(QIN.style.display!=='none'){QIN.blur();QIN.style.display='none';}return;}const r=cv.getBoundingClientRect(),k=r.width/W;
  QIN.style.display='block';QIN.style.left=(r.left+(SM.x0+8)*k)+'px';QIN.style.top=(r.top+SM.fy*k)+'px';QIN.style.width=((SM.x1-SM.x0-16)*k)+'px';QIN.style.height=(16*k)+'px';}
function openStartApp(o){SFX.click();if(o.fake){PCV.start=false;PCV.q='';QIN.value='';placeQ(false);PCV.app={n:o.fake,t0:performance.now()/1000};return;}
  try{AnalogAndroid.launch(o.p,o.c);}catch(e){}PCV.start=false;PCV.q='';QIN.value='';placeQ(false);}
function drawStart(s,t){const {x0,y0,x1,y1}=SM;placeQ(true);s.dim(x0+3,y0+3,x1+3,y1+3,0.5);s.bevel(x0,y0,x1,y1);
  // title band: the candle and how much is left
  for(let y=y0+2;y<=y0+20;y++){const k=(y-y0)/20,c=PW.t1.map((v,i)=>v*(1-k)+PW.t2[i]*k);s.fill(x0+2,y,x1-2,y,c);}
  s.fill(x0+8,y0+7,x0+12,y0+17,[236,226,196]);s.fill(x0+8,y0+17-Math.round(10*(1-S.life)),x0+12,y0+17,PW.t1);s.p(x0+10,y0+5,[255,200,90]);s.p(x0+10,y0+4,[255,240,190]);
  s.txt7(x0+20,y0+8,'Analog',PW.tt);s.txt7(x1-6-tw7(Math.round(S.life*100)+'%'),y0+8,Math.round(S.life*100)+'%',PW.tt);
  // search field
  const fy=SM.fy;s.bevel(x0+6,fy-2,x1-6,fy+14,true);s.fill(x0+7,fy-1,x1-7,fy+13,[250,246,236]);
  const q=PCV.q||'';if(q)s.txt7(x0+11,fy+3,q.length>24?q.slice(-24):q,PW.tx);else s.txt7(x0+11,fy+3,'Cerca un\'app',[112,102,88]);
  if(document.activeElement===QIN&&Math.floor(t*2)%2)s.fill(x0+11+(q?tw7(q.length>24?q.slice(-24):q)+1:0),fy+2,x0+11+(q?tw7(q.length>24?q.slice(-24):q)+1:0),fy+10,PW.tx);
  // results
  const R=startResults();s.fill(x0+3,SM.ry-4,x1-3,SM.by-4,PW.hi);
  if(!R.length)s.txt7(x0+12,SM.ry+4,'Nessuna app con questo nome',[112,102,88]);
  R.forEach((o,i)=>{const y=SM.ry+i*SM.rh;if(PCV.hot===i)s.fill(x0+4,y-2,x1-4,y+SM.rh-4,PW.t2);const c=PCV.hot===i?PW.tt:PW.tx;
    s.fill(x0+10,y+1,x0+16,y+7,[PW.ic1,PW.ic2,PW.ic3,PW.ic4][(o.l.charCodeAt(0)||0)%4]);s.txt7(x0+22,y+1,o.l.length>26?o.l.slice(0,25)+'…':o.l,c);});
  if(!q&&ANDROID){const y=SM.ry+SM.rows*SM.rh-2;}
  // fixed items
  const by=SM.by;for(let x=x0+6;x<x1-6;x++)s.p(x,by-2,PW.sh);
  {const v=APPVER();s.txt7(x1-6-tw7(v),y1-12,v,[110,100,86]);}
  const items=startItems();items.forEach((it,i)=>{const y=by+4+i*20;s.fill(x0+10,y,x0+17,y+7,it.c);s.txt7(x0+24,y+1,it.l,PW.tx);if(it.badge&&Math.floor(t*2)%2)s.fill(x1-14,y+1,x1-10,y+5,PW.ic3);});}
function startItems(){const L=[];if(UPD.avail)L.push({k:'upd',l:UPD.busy?'Scarico l\'aggiornamento…':'Aggiorna Analog ('+UPD.avail.version+')',c:PW.ic2,badge:true});
  if(ANDROID){L.push({k:'all',l:'Tutte le app',c:PW.ic4});L.push({k:'set',l:'Impostazioni',c:PW.sh});L.push({k:'not',l:'Notifiche',c:PW.ic1});}
  L.push({k:'ren',l:'Rinnova attrito',c:[236,226,196]});L.push({k:'off',l:'Spegni',c:PW.ic3});return L;}
function tapStart(x,y,t){const {x0,y0,x1,y1}=SM;
  if(x<x0||x>x1||y<y0||y>y1){PCV.start=false;PCV.q='';QIN.value='';placeQ(false);return;}
  if(y>=SM.fy-2&&y<=SM.fy+14){QIN.focus();return;}
  if(y>=SM.ry-3&&y<SM.ry+SM.rows*SM.rh){const i=Math.floor((y-SM.ry+3)/SM.rh),R=startResults();if(R[i]){PCV.hot=i;openStartApp(R[i]);PCV.hot=null;}return;}
  if(y>=SM.by){const i=Math.floor((y-SM.by-1)/20),it=startItems()[i];if(!it)return;SFX.click();QIN.blur();
    if(it.k==='upd'){if(!UPD.busy){UPD.busy=true;try{AnalogAndroid.installUpdate();}catch(e){}setTimeout(()=>{UPD.busy=false;},20000);}return;}
    if(it.k==='all'){try{AnalogAndroid.allApps();}catch(e){}}
    if(it.k==='set'){try{AnalogAndroid.settings();}catch(e){}}
    if(it.k==='not'){try{AnalogAndroid.notifications();}catch(e){}}
    if(it.k==='ren'){renew();PCV.popup=false;}
    if(it.k==='off'){S.pc='off';PCV.app=null;PCV.zT=null;tone(300,80,0.4,0.05,'sine');}
    PCV.start=false;PCV.q='';QIN.value='';placeQ(false);}}
// Android: keep the system alarm in step with the Braun clock (set when you leave the clock), and ask for updates once in a while
if(ANDROID){let last='';setInterval(()=>{try{if(S.view==='clock')return;const late=prem('human')?3:0,sig=CK.active+'|'+CK.alarm+'|'+late;if(!last){last=sig;return;}if(sig===last)return;last=sig;
    const am=Math.round(CK.alarm*60)+late,h=Math.floor(am/60)%12,m=am%60;if(CK.active)AnalogAndroid.setAlarm(h,m);else AnalogAndroid.dismissAlarm();}catch(e){}},1000);
  setTimeout(()=>{try{AnalogAndroid.checkUpdate();}catch(e){}},4000);setInterval(()=>{try{AnalogAndroid.checkUpdate();}catch(e){}},3*3600*1000);}

// ---------- real notifications (Android): every notification is a letter in the letterbox, a ringing call knocks at the door ----------
const NOTI={access:false,list:[],i:0};
function notiRefresh(){if(!ANDROID)return;try{NOTI.access=AnalogAndroid.hasNotifAccess();NOTI.list=NOTI.access?JSON.parse(AnalogAndroid.notifs()):[];if(NOTI.i>=NOTI.list.length)NOTI.i=0;}catch(e){}}
window.analogNotifsChanged=()=>notiRefresh();
window.analogCall=who=>{const t=performance.now()/1000;S.knock={t0:t,done:false,who:who||'Qualcuno'};if(S.view!=='room'){knockSound();buzz([30,90,30,90,30]);}};
if(ANDROID){setTimeout(notiRefresh,800);setInterval(notiRefresh,5000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)notiRefresh();});}
// text wrapped to a width, in the 7 px font
function wrap7(str,w,max){max=max||99;const out=[];let line='';for(const word of String(str||'').replace(/\s+/g,' ').split(' ')){const tr=line?line+' '+word:word;if(tw7(tr)<=w)line=tr;else{if(line)out.push(line);line=word;while(tw7(line)>w){let k=line.length-1;while(k>1&&tw7(line.slice(0,k))>w)k--;out.push(line.slice(0,k));line=line.slice(k);}}if(out.length>=max)break;}if(line&&out.length<max)out.push(line);
  if(out.length===max&&tw7(out[max-1])>w-8)out[max-1]=out[max-1].slice(0,-2)+'…';return out;}
// one letter: white paper, the app as the letterhead, who writes, the text, when; "Apri" at the bottom opens it, a tap elsewhere shows the next
function drawLetter(s,t){if(!NOTI.drag)NOTI.dx=(NOTI.dx||0)*0.72;const ox=Math.round(NOTI.dx||0),x0=16+ox,y0=110,x1=164+ox,y1=262;s.dim(x0+3,y0+3,x1+3,y1+3,0.5);
  if(!NOTI.access){s.fill(x0,y0,x1,y1,[238,230,210]);s.txt7(x0+8,y0+10,'Per ricevere la posta',[40,40,90]);
    wrap7('Analog deve poter leggere le tue notifiche. Tocca qui, cerca Analog nella lista e attivalo.',x1-x0-16,6).forEach((l,k)=>s.txt7(x0+8,y0+28+k*11,l,[70,62,54]));
    s.bevel(x0+30,y1-26,x1-30,y1-8);s.txt7((90+ox)-tw7('Dai il permesso')/2,y1-21,'Dai il permesso',PW.tx);return;}
  if(!NOTI.list.length){s.fill(x0,y0+40,x1,y1-40,[238,230,210]);s.txt7((90+ox)-tw7('Nessuna lettera')/2,y0+68,'Nessuna lettera',[70,62,54]);return;}
  const n=NOTI.list[NOTI.i%NOTI.list.length];s.fill(x0,y0,x1,y1,[244,238,222]);for(let y=y0+44;y<y1-30;y+=11)for(let x=x0+6;x<x1-6;x+=2)s.p(x,y+9,[214,204,184]);
  s.fill(x0,y0,x1,y0+16,[214,204,184]);s.txt7(x0+6,y0+4,(n.app||'').slice(0,22),[70,62,54]);s.txt7(x1-6-tw7(n.time||''),y0+4,n.time||'',[70,62,54]);
  s.txt7(x0+8,y0+24,(n.title||'').slice(0,24),[40,40,90]);
  wrap7(n.text,x1-x0-16,6).forEach((l,k)=>s.txt7(x0+8,y0+44+k*11,l,[40,30,34]));
  s.bevel(x0+40,y1-24,x1-40,y1-6);s.fill(x0+42,y1-22,x1-42,y1-8,[44,44,96]);s.txt7((90+ox)-tw7('Apri')/2,y1-19,'Apri',[250,244,226]);
  const N=Math.min(NOTI.list.length,12);for(let i=0;i<N;i++)s.fill(90-N*4+i*8,y1+8,93-N*4+i*8,y1+11,i===NOTI.i%NOTI.list.length?[240,230,206]:[110,100,86]);}
function tapLetter(x,y){const x0=16,y0=110,x1=164,y1=262;if(x<x0||x>x1||y<y0||y>y1)return false;
  if(!NOTI.access){try{AnalogAndroid.openNotifAccess();}catch(e){}return true;}
  if(!NOTI.list.length)return false;const n=NOTI.list[NOTI.i%NOTI.list.length];
  if(y>=y1-28){SFX.tear();try{AnalogAndroid.openNotif(n.key);}catch(e){}NOTI.list.splice(NOTI.i%NOTI.list.length,1);DOOR.mail=false;return true;}
  NOTI.i++;SFX.click();return true;}

const APPVER=()=>{try{return ANDROID?AnalogAndroid.version():'Prototipo web';}catch(e){return '';}};
