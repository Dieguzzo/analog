
// =====================================================================
// part 12. The computer: Start with the search at the thumb, settings, the update window
// =====================================================================

// ---------- Start: at rest the search sits at the bottom, where the thumb is; while you type it moves to the top,
// above the keyboard, with the results right under it ----------
const startTyping=()=>document.activeElement===QIN;
function SL(){return startTyping()?{fy:50,ry:74,rows:8,by:null}:{fy:350,ry:54,rows:7,by:178};}
placeQ=function(on){if(!on){if(QIN.style.display!=='none'){QIN.blur();QIN.style.display='none';}return;}const r=cv.getBoundingClientRect(),k=r.width/W,L=SL();
  QIN.style.display='block';QIN.style.left=(r.left+(SM.x0+8)*k)+'px';QIN.style.top=(r.top+(L.fy-2)*k)+'px';QIN.style.width=((SM.x1-SM.x0-16)*k)+'px';QIN.style.height=(18*k)+'px';};
startResults=function(){const q=(PCV.q||'').trim().toLowerCase(),A=startApps(),n=SL().rows;if(!q)return A.slice(0,n);
  const a=A.filter(o=>o.l.toLowerCase().startsWith(q)),b=A.filter(o=>!o.l.toLowerCase().startsWith(q)&&o.l.toLowerCase().includes(q));return a.concat(b).slice(0,n);};
function flameMark(s,cx,cy,k){[[0,-4,[255,200,90]],[0,-3,[255,240,190]],[-1,-2,[255,200,90]],[0,-2,[255,240,190]],[1,-2,[255,200,90]],[0,-1,[255,200,90]],[0,0,[240,140,50]]].forEach(([dx,dy,c])=>s.fill(cx+dx*k-(k>>1),cy+(dy+2)*k-(k>>1),cx+dx*k-(k>>1)+k-1,cy+(dy+2)*k-(k>>1)+k-1,c));}
drawStart=function(s,t){const {x0,y0,x1,y1}=SM,L=SL();placeQ(true);s.dim(x0+3,y0+3,x1+3,y1+3,0.5);s.bevel(x0,y0,x1,y1);
  // title band: the mark and the name as one centred lockup, the candle that is left on the right
  for(let y=y0+2;y<=y0+20;y++){const k=(y-y0)/20,c=PW.t1.map((v,i)=>v*(1-k)+PW.t2[i]*k);s.fill(x0+2,y,x1-2,y,c);}
  const lw=6+5+tw7('Analog'),lx=90-(lw>>1);flameMark(s,lx+2,y0+11,2);s.txt7(lx+11,y0+7,'Analog',PW.tt);
  const pc=Math.round(S.life*100)+'%';s.txt7(x1-6-tw7(pc),y0+7,pc,[220,214,240]);
  // search field
  const fy=L.fy,q=PCV.q||'',typing=startTyping();s.bevel(x0+6,fy-2,x1-6,fy+15,true);s.fill(x0+7,fy-1,x1-7,fy+14,[250,246,236]);
  for(let a=0;a<360;a+=40){const r=a*Math.PI/180;s.p(Math.round(x0+14+Math.cos(r)*3),Math.round(fy+5+Math.sin(r)*3),[120,110,96]);}s.p(x0+17,fy+8,[120,110,96]);s.p(x0+18,fy+9,[120,110,96]);s.p(x0+19,fy+10,[120,110,96]);
  const shown=q.length>22?q.slice(-22):q;if(q)s.txt7(x0+24,fy+3,shown,PW.tx);else s.txt7(x0+24,fy+3,"Cerca un'app",[112,102,88]);
  if(typing&&Math.floor(t*2)%2){const cx=x0+24+(q?tw7(shown)+1:0);s.fill(cx,fy+2,cx,fy+11,PW.tx);}
  // results
  const R=startResults(),re=L.ry+L.rows*SM.rh;s.fill(x0+3,L.ry-4,x1-3,re-2,PW.hi);
  if(!R.length)s.txt7(x0+12,L.ry+4,q?'Nessuna app con questo nome':'Nessuna app',[112,102,88]);
  R.forEach((o,i)=>{const y=L.ry+i*SM.rh;s.fill(x0+10,y+1,x0+16,y+7,[PW.ic1,PW.ic2,PW.ic3,PW.ic4][(o.l.charCodeAt(0)||0)%4]);s.txt7(x0+22,y+1,o.l.length>25?o.l.slice(0,24)+'…':o.l,PW.tx);});
  if(L.by===null)return;
  // fixed items, then the version
  for(let x=x0+6;x<x1-6;x++)s.p(x,L.by-3,PW.sh);
  startItems().forEach((it,i)=>{const y=L.by+2+i*20;s.fill(x0+10,y,x0+17,y+7,it.c);s.txt7(x0+24,y+1,it.l,PW.tx);if(it.badge&&Math.floor(t*2)%2)s.fill(x1-14,y+1,x1-10,y+5,PW.ic3);});
  const v=APPVER();s.txt7(x1-6-tw7(v),fy-16,v,[112,102,88]);};
startItems=function(){const L=[];if(UPD.avail)L.push({k:'upd',l:'Aggiornamento pronto',c:PW.ic2,badge:true});
  if(ANDROID)L.push({k:'all',l:'Tutte le app',c:PW.ic4});L.push({k:'set',l:'Impostazioni',c:PW.sh});if(ANDROID)L.push({k:'not',l:'Notifiche',c:PW.ic1});
  L.push({k:'ren',l:'Rinnova attrito',c:[236,226,196]});L.push({k:'off',l:'Spegni',c:PW.ic3});return L;};
tapStart=function(x,y,t){const {x0,y0,x1,y1}=SM,L=SL();const close=()=>{PCV.start=false;PCV.q='';QIN.value='';placeQ(false);};
  if(x<x0||x>x1||y<y0||y>y1){close();return;}
  if(y>=L.fy-3&&y<=L.fy+16){QIN.focus();return;}
  if(y>=L.ry-3&&y<L.ry+L.rows*SM.rh){const i=Math.floor((y-L.ry+3)/SM.rh),R=startResults();if(R[i])openStartApp(R[i]);return;}
  if(L.by!==null&&y>=L.by-2){const i=Math.floor((y-L.by+2)/20),it=startItems()[i];if(!it)return;SFX.click();
    if(it.k==='upd'){PCV.upd=true;}
    if(it.k==='all'){try{AnalogAndroid.allApps();}catch(e){}}
    if(it.k==='set'){PCV.settings=true;}
    if(it.k==='not'){try{AnalogAndroid.notifications();}catch(e){}}
    if(it.k==='ren'){renew();PCV.popup=false;}
    if(it.k==='off'){S.pc='off';PCV.app=null;PCV.zT=null;tone(300,80,0.4,0.05,'sine');}
    close();}};

// ---------- windows: one way to draw them, a big close box ----------
function win(s,x0,y0,x1,y1,title){s.dim(x0+3,y0+3,x1+3,y1+3,0.5);s.bevel(x0,y0,x1,y1);tbar7(s,x0+2,y0+2,x1-2,title);}
const hitClose=(x,y,x1,y0)=>x>=x1-26&&x<=x1+4&&y>=y0-6&&y<=y0+20;
function toggle(s,x,y,on){s.bevel(x,y,x+22,y+11,true);s.fill(x+1,y+1,x+21,y+10,on?[150,200,140]:[200,190,176]);s.bevel(on?x+11:x+1,y+1,on?x+21:x+11,y+10);}

// ---------- settings of Analog ----------
var SETROWS=()=>[
  {k:'sound',l:'Suoni',v:SET.sound?'Sì':'No',sw:SET.sound},
  {k:'calm',l:'Movimento ridotto',v:SET.calm?'Sì':'No',sw:SET.calm},
  {k:'meteo',l:'Meteo',v:{vero:'Vero',sereno:'Sereno',pioggia:'Pioggia',temporale:'Temporale',neve:'Neve',nebbia:'Nebbia'}[LS('meteo','vero')]||'Vero'},
  {k:'porta',l:'Porta',v:PORTA==='dentro'?'Da dentro':'Da fuori'},
  {k:'pianta',l:'Pianta',v:PIANTA==='vecchia'?'Ferma':'Si muove'},
  ...(ANDROID?[{k:'phone',l:'Impostazioni del telefono',v:''},{k:'home',l:'Cambia schermata Home',v:''}]:[]),
  {k:'upd',l:'Cerca aggiornamenti',v:''}];
function drawSettings(s,t){const x0=6,y0=22,x1=173,y1=368;win(s,x0,y0,x1,y1,'Impostazioni');s.bevel(x0+3,y0+16,x1-3,y1-3,true);s.fill(x0+4,y0+17,x1-4,y1-4,PW.hi);
  SETROWS().forEach((r,i)=>{const y=y0+24+i*SRH();s.txt7(x0+10,y+6,r.l,PW.tx);if(r.sw!==undefined)toggle(s,x1-36,y+4,r.sw);else if(r.v)s.txt7(x1-12-tw7(r.v),y+6,r.v,[44,44,96]);else for(let k=0;k<4;k++){s.p(x1-16+k,y+6+k,[44,44,96]);s.p(x1-16+k,y+12-k,[44,44,96]);s.p(x1-15+k,y+6+k,[44,44,96]);s.p(x1-15+k,y+12-k,[44,44,96]);}for(let x=x0+8;x<x1-8;x+=2)s.p(x,y+SRH()-6,PW.face);});
  const v=APPVER();s.txt7(90-tw7(v)/2,y1-16,v,[110,100,86]);
  const note=PCV.setNote&&t-PCV.setNote.t<3?PCV.setNote.txt:null;if(note){s.dim(20,y1-46,160,y1-28,0.4);s.txt7(90-tw7(note)/2,y1-41,note,[250,244,226]);}}
const METEOS=['vero','sereno','pioggia','temporale','neve','nebbia'];
function tapSettings(x,y,t){const x0=6,y0=22,x1=173,y1=368;if(hitClose(x,y,x1-2,y0+2)||y<y0||y>y1){PCV.settings=false;SFX.click();return;}
  const i=Math.floor((y-y0-24)/SRH()),r=SETROWS()[i];if(!r||y<y0+24)return;SFX.click();buzz(8);
  const reload=txt=>{PCV.setNote={txt,t};setTimeout(()=>{try{location.reload();}catch(e){}},700);};
  if(r.k==='sound'){SET.sound=!SET.sound;setLS('sound',SET.sound?1:0);unlockAudio();applySound();}
  if(r.k==='calm'){SET.calm=!SET.calm;setLS('calm',SET.calm?1:0);}
  if(r.k==='meteo'){const c=LS('meteo','vero'),n=METEOS[(METEOS.indexOf(c)+1)%METEOS.length];setLS('meteo',n);reload('Cambio il cielo');}
  if(r.k==='porta'){setLS('porta',PORTA==='dentro'?'fuori':'dentro');reload('Cambio la porta');}
  if(r.k==='pianta'){setLS('pianta',PIANTA==='vecchia'?'viva':'vecchia');reload('Cambio la pianta');}
  if(r.k==='phone'){try{AnalogAndroid.settings();}catch(e){}}
  if(r.k==='home'){try{AnalogAndroid.homeSettings();}catch(e){}}
  if(r.k==='upd'){if(ANDROID){UPD.lastCheck=t;try{AnalogAndroid.checkUpdate();}catch(e){}PCV.setNote={txt:'Controllo…',t};setTimeout(()=>{PCV.setNote={txt:UPD.avail?'C\'è una versione nuova':'Hai già l\'ultima versione',t:performance.now()/1000};if(UPD.avail){PCV.settings=false;PCV.upd=true;}},2500);}
    else PCV.setNote={txt:'Solo nell\'app Android',t};}}
// motion: the calm setting stops the things that move without a reason
{const _m=motesFx;motesFx=function(...a){if(!SET.calm)_m(...a);};}
{const _c=chairFx;chairFx=function(out,t,cam,fl){if(SET.calm){const save=S.tilt;S.tilt=0;_c(out,0,cam,fl);S.tilt=save;}else _c(out,t,cam,fl);};}
{const _p=phonesFx;phonesFx=function(out,t,cam,fl){_p(out,SET.calm?0:t,cam,fl);};}

// ---------- the update: a window that says what is new, asks once, and shows the download ----------
UPD.state='idle';UPD.prog=0;
window.analogUpdProgress=p=>{UPD.state='down';UPD.prog=+p||0;};
window.analogUpdState=st=>{UPD.state=st;if(st==='error')UPD.err=performance.now()/1000;};
{const _a=window.analogUpdate;window.analogUpdate=j=>{_a(j);if(UPD.avail&&S.view==='pc'&&S.pc==='on'&&UPD.shownFor!==UPD.avail.version){UPD.shownFor=UPD.avail.version;PCV.upd=true;}};}
function drawUpd(s,t){const x0=12,y0=112,x1=168,y1=262;win(s,x0,y0,x1,y1,'Aggiornamento');s.fill(x0+3,y0+16,x1-3,y1-3,PW.face);
  const v=UPD.avail?UPD.avail.version:'';flameMark(s,x0+18,y0+30,3);
  if(UPD.state==='idle'||UPD.state==='error'){s.txt7(x0+34,y0+24,"C'è una versione",PW.tx);s.txt7(x0+34,y0+35,'nuova di Analog',PW.tx);
    s.txt7(x0+12,y0+56,'Nuova '+v,[44,44,96]);s.txt7(x0+12,y0+68,'Hai '+APPVER(),[110,100,86]);
    if(UPD.state==='error')s.txt7(x0+12,y0+84,'Download non riuscito, riprova',[170,40,40]);
    s.bevel(x0+10,y1-28,x0+70,y1-10);s.txt7(x0+40-tw7('Più tardi')/2,y1-22,'Più tardi',PW.tx);
    s.bevel(x1-80,y1-28,x1-10,y1-10);s.fill(x1-78,y1-26,x1-12,y1-12,[44,44,96]);s.txt7(x1-45-tw7('Aggiorna')/2,y1-22,'Aggiorna',[250,244,226]);}
  else{const label=UPD.state==='install'?"Apro l'installazione…":'Scarico '+Math.round(UPD.prog*100)+'%';s.txt7(x0+34,y0+28,label,PW.tx);
    s.bevel(x0+12,y0+60,x1-12,y0+74,true);const n=Math.floor((x1-x0-28)*(UPD.state==='install'?1:UPD.prog));s.fill(x0+14,y0+62,x0+14+n,y0+72,[44,44,96]);
    s.txt7(x0+12,y0+88,'Android ti chiederà di',[110,100,86]);s.txt7(x0+12,y0+99,'confermare, premi Aggiorna',[110,100,86]);}}
function tapUpd(x,y,t){const x0=12,y0=112,x1=168,y1=262;if(hitClose(x,y,x1-2,y0+2)||(UPD.state==='idle'||UPD.state==='error')&&y>=y1-32&&y<=y1-6&&x<x0+76){PCV.upd=false;SFX.click();return;}
  if((UPD.state==='idle'||UPD.state==='error')&&y>=y1-32&&y<=y1-6&&x>x1-86){UPD.state='down';UPD.prog=0;SFX.click();try{AnalogAndroid.installUpdate();}catch(e){UPD.state='error';}return;}
  if(y<y0||y>y1){PCV.upd=false;}}
{const _ht=hintText;hintText=function(t){if(S.view==='pc'&&(PCV.settings||PCV.upd))return null;return _ht(t);};}

{const _bv=backVisible;backVisible=function(){if(S.view==='pc'&&(PCV.start||PCV.settings||PCV.upd))return false;return _bv();};}
