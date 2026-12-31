
// =====================================================================
// part 35. The computer: the X of Risorse closes it, Start always shows the list of the apps and scrolls, the windows are
// as big as what they say, going out to a real app shuts the screen like an old tube, the mark has room around it, the paper notes stay on the frame of the monitor.
// =====================================================================
// The mark of Analog when it stands alone is one drawing, the bent flame of flameMark: only Diego changes it. Only its size and the air around it change, at least 3 px on every side.
PCF.task=366;PCV.popup=false;PCV.closed=false;PCV.wa=null;

// ---------- paper notes on the frame of the monitor, room coordinates (the monitor is 68..168 x 128..250) ----------
// one small note, a little crooked, over the corner of the glass: it balances the candle and does not ask to be touched (chosen by Diego)
function NOTES(){return [{x:153,y:129,w:16,h:16,a:.2,m:64,o:1.1,l:[9,6,8]}];}
// the same note on any map: k is how big, (ox,oy) where the monitor starts, a how crooked it hangs. mark: 1 paper, 2 its shadow, the glass is drawn around them
function postIt(r,n,k,ox,oy){const w=Math.round(n.w*k),h=Math.round(n.h*k),cx=(n.x+n.w/2-ox)*k,cy=(n.y+n.h/2-oy)*k,c=Math.cos(n.a||0),s=Math.sin(n.a||0),R=Math.ceil((w+h)*.62);
  const at=(x,y)=>{const X=x-cx,Y=y-cy,u=Math.floor(X*c+Y*s+w/2),v=Math.floor(Y*c-X*s+h/2);return u>=0&&v>=0&&u<w&&v<h?[u,v]:null;},each=f=>{for(let y=Math.floor(cy-R);y<=cy+R;y++)for(let x=Math.floor(cx-R);x<=cx+R;x++)f(x,y);};
  each((x,y)=>{const q=at(x+1,y-Math.round(k));if(q&&q[1]>2*k&&!at(x,y)){r.set(x,y,null,-1);r.mark(x,y,2);}});
  each((x,y)=>{const q=at(x,y);if(!q)return;const [u,v]=q;let m=n.m,o=v<Math.round(2*k)?-.75:(w-1-u)+(h-1-v)<2*k?1:n.o||.15;
    n.l.forEach((l,i)=>{const V=Math.round((4+i*3)*k);if(u>=Math.round(2*k)&&u<Math.round((2+l)*k)&&v===V+(k>1&&(u>>1)%3===0?1:0)&&(k===1||(u*7+i)%5))o=-1.7;});r.set(x,y,m,o);r.mark(x,y,1);});}
const NMC=new Uint8Array(W*H);
{const _p=prepPC;prepPC=function(){_p();if(ROOM.pcst==='a'){for(const n of NOTES())postIt({set:(x,y,m,o)=>MPC.map.set(x+5,y+40,m,o),mark:(x,y,v)=>{const X=x+5,Y=y+40;if(X>=0&&X<W)NMC[Y*W+X]=v;}},n,1.7,68,128);}};}

// ---------- the mark while it starts ----------
function bootMark(s,cx,cy,k,q,t){logoBlit(s,cx,cy,[240,236,226],t,q>.55,k,[240,236,226]);}
{const _s=pcScreen;pcScreen=function(t,focused){if(S.pc==='on')return drawOS({popup:PCV.popup,closed:PCV.closed});const s=_s(t,focused),p=S.pc==='boot'?bootP(t):0;if(p<2.2)return s;const q=Math.min(1,(p-2.2)/1.6);
  s.fill(0,0,78,72,[8,8,10]);bootMark(s,39,30,1,q,t);s.fill(14,46,64,48,[60,60,66]);s.fill(14,46,14+Math.floor(50*q),48,[150,255,150]);return s;};}
{const _d=drawOSBig;drawOSBig=function(t){const p=S.pc==='boot'?bootP(t):0;if(p<2.2)return _d(t);pcScreen(t,false);const s=new RGB(PCS.w,PCS.h),q=Math.min(1,(p-2.2)/1.6),w=PCS.w,cx=w>>1;s.fill(0,0,w-1,PCS.h-1,[8,8,10]);
  bootMark(s,cx,50,2,q,t);s.fill(cx-43,84,cx+42,88,[60,60,66]);for(let i=0;i<14;i++)if(i<Math.floor(q*14.01))s.fill(cx-42+i*6,85,cx-38+i*6,87,[150,255,150]);return s;};}
// the small screen in the room: with Risorse closed only its icon is left
{const _o=drawOS;drawOS=function(st){if(!st.closed)return _o(st);const s=_o({popup:null});s.fill(0,0,78,64,PW.desk);folder(s,5,5,1);return s;};}
function folder(s,x,y,k){const c=[226,186,80],d=[150,112,44],h=[250,226,150];if(k===1){s.fill(x,y+1,x+8,y+7,c);s.fill(x,y,x+3,y,c);s.fill(x,y+7,x+8,y+7,d);return;}
  s.fill(x+1,y,x+9,y+2,c);s.fill(x,y+3,x+23,y+17,d);s.fill(x+1,y+3,x+22,y+16,c);s.fill(x+1,y+3,x+22,y+3,h);s.fill(x+1,y+3,x+1,y+16,h);s.fill(x+4,y+7,x+19,y+7,d);s.fill(x+4,y+8,x+19,y+8,h);}

// ---------- the numbers: photos and videos are counted on the phone, the count never leaves it ----------
const dot3=n=>String(n).replace(/\B(?=(\d{3})+$)/g,LANG==='en'?',':'.');
const MED={t:-99,p:false,f:1204,v:38};
function media(){const t=performance.now()/1000;if(ANDROID&&t-MED.t>20){MED.t=t;try{const j=JSON.parse(AnalogAndroid.mediaCount());MED.p=!!j.p;MED.f=+j.f||0;MED.v=+j.v||0;}catch(e){MED.p=false;}}return MED;}
window.analogMediaChanged=()=>{MED.t=-99;media();};
const mediaLine=()=>{const m=media();return ANDROID&&!m.p?'Il rullino è pieno':dot3(m.f)+' foto, '+dot3(m.v)+' video';};
Object.defineProperty(APPTXT,'FOTO',{get:()=>[mediaLine(),'']});
// on the phone nobody told us how many messages there are, so no invented numbers
if(ANDROID){APPTXT.MESSAGGI=['Chi ti ha scritto',''];APPTXT.MAIL=['La posta, senza buca',''];APPTXT.TELEFONO=['Chi ti ha cercato',''];}
const appName=n=>n==='FOTO'?'Foto e video':n[0]+n.slice(1).toLowerCase();

// ---------- the weather: it knows, but there is a window ----------
const WXL={pioggia:['Piove. La finestra te lo diceva gratis','Se allunghi la mano lo senti anche'],neve:['È quella cosa bianca, là fuori','Cade piano. Tu no'],nebbia:['Non si vede niente. Nemmeno da qui'],
  notte:['È buio. A quest\'ora succede','C\'è una finestra. È più grande di questa'],sereno:['Quella luce gialla si chiama sole','Esci. Il PC ti aspetta, purtroppo'],nuvole:['Hai acceso un PC per guardare il cielo','Le nuvole sono là dietro, a due passi']};
const wxKind=()=>WX.kind==='pioggia'||WX.kind==='neve'||WX.kind==='nebbia'?WX.kind:WX.cover<25?(isNight()?'notte':'sereno'):isNight()&&WX.cover<70?'notte':'nuvole';
const wxTease=()=>{const L=WXL[wxKind()];return L[new Date().getHours()%L.length];};
Object.defineProperty(APPTXT,'METEO',{configurable:true,get:()=>{const k=WX.kind,c=WX.cover;return [(k==='pioggia'?'Pioggia':k==='neve'?'Neve':k==='nebbia'?'Nebbia':c<25?'Sereno':c<70?'Poco nuvoloso':'Nuvoloso')+(WX.temp!==undefined?', '+Math.round(WX.temp)+' gradi':''),wxTease()];}});

// ---------- windows as big as what they say ----------
const AW={MESSAGGI:148,MAIL:148,TELEFONO:148,MAPPE:92,FOTO:120,METEO:116};
const ROWS={MESSAGGI:[['Papà','Ciao','ieri'],['Mamma','Hai mangiato?','ieri'],['Calcetto','Chi porta la palla?','lun']],MAIL:[['Segreteria','Avviso per gli studenti','oggi'],['Analog','La tua ricevuta','oggi'],['Newsletter','Non apri da un po\'','ieri']],TELEFONO:[['Papà','Senza risposta','20:02'],['Sconosciuto','Senza risposta','ieri'],['Mamma','4 minuti','ieri']]};
// on the phone nobody tells us what is inside the app, but we know how many times you have been there today
const counted=A=>!A.fail&&A.n!=='METEO'&&A.n!=='FOTO'&&(ANDROID||!AW[A.n]);
function appWin(A){const h=A.fail?62:counted(A)?98:AW[A.n]||98,y0=Math.round(150-h/2);return [12,y0,167,y0+h];}
const appBtn=A=>{const w=appWin(A);return [w[0]+10,w[3]-27,w[2]-10,w[3]-9];};
const GOTO={FOTO:'Apri la galleria',MESSAGGI:'Apri i messaggi',MAIL:'Apri la posta',TELEFONO:'Apri il telefono',MAPPE:'Apri le mappe',METEO:'Vai alla finestra'};
function drawApp(s,A,t){const [x0,y0,x1,y1]=appWin(A),nm=A.label&&!AW[A.n]?A.label:appName(A.n),X=x0+11,R=x1-11,G=[110,100,86];s.dim(x0+3,y0+3,x1+3,y1+3,.5);s.bevel(x0,y0,x1,y1);tbar7(s,x0+2,y0+2,x1-2,fit7(pxText(nm),120));s.bevel(x0+3,y0+16,x1-3,y1-3,true);s.fill(x0+4,y0+17,x1-4,y1-4,PW.hi);
  const L=APPTXT[A.n]||[],mid=(l,y,c)=>s.txt7(90-Math.round(tw7(l)/2),y,l,c||PW.tx);
  if(A.fail){balance7('Non trovo un\'app per questo',130).forEach((l,k)=>mid(l,y0+27+k*12));return;}
  {const b=appBtn(A);s.bevel(...b);mid(GOTO[A.n]||'Apri '+fit7(pxText(A.label||appName(A.n)),84),b[1]+6);}
  if(counted(A)){const n=visits(A);if(!n){balance7('Oggi non l\'hai ancora aperta',130).forEach((l,k)=>s.txt7(X+3,y0+30+k*12,l,PW.tx));return;}const q=String(n),a=X+9+tw7(q)*3;txt7big(s,X+3,y0+29,q,PW.tx,3);s.txt7(a,y0+33,n===1?'volta':'volte',PW.tx);s.txt7(a,y0+44,'oggi',G);return;}
  if(ROWS[A.n]){ROWS[A.n].forEach(([a,b,c],i)=>{const y=y0+25+i*30;s.txt7(X,y,a,PW.tx);s.txt7(R-tw7(c),y,c,G);s.txt7(X,y+12,b,G);if(i<2)for(let x=X;x<R;x+=2)s.p(x,y+24,PW.face);});return;}
  if(A.n==='FOTO'){const m=media();[[m.f,'foto'],[m.v,'video']].forEach(([n,l],i)=>{const q=dot3(n),y=y0+28+i*28;txt7big(s,X+3,y,q,PW.tx,2);s.txt7(X+9+tw7(q)*2,y+7,l,G);});return;}
  if(A.n==='METEO'){const c=T7(L[0].split(',')[0]);let y=y0+27;if(WX.temp!==undefined){const g=Math.round(WX.temp)+'°',a=X+9+tw7(g)*3,q=wrap7(c,R-a);txt7big(s,X+3,y,g,PW.tx,3);q.slice(0,2).forEach((l,k)=>s.txt7(a,y+(q.length>1?4:10)+k*11,l,PW.tx));y+=31;}
    else{const q=tw7(c)*2<=R-X-6?[c]:c.split(' ');q.slice(0,2).forEach((l,k)=>txt7big(s,X+3,y-(q.length>1?5:-4)+k*17,l,PW.tx,2));y+=31;}
    balance7(L[1],132).slice(0,2).forEach((l,k)=>s.txt7(X+3,y+k*11,l,G));return;}
  L.filter(Boolean).forEach((l,k)=>mid(l,y0+30+k*13,k?G:PW.tx));}

// ---------- the desktop ----------
const ICN={x:8,y:26,w:24};
function outline(s,r,c){const [a,b,d,e]=r.map(Math.round);for(let x=a;x<=d;x++){if((x+b)&1)s.p(x,b,c);if((x+e)&1)s.p(x,e,c);}for(let y=b;y<=e;y++){if((a+y)&1)s.p(a,y,c);if((d+y)&1)s.p(d,y,c);}}
function drawOSFull(t){if(PCV.out&&PCV.out.st==='gone')return outside(t);const s=new RGB(W,H),ty=PCF.task,d=new Date();s.fill(0,0,W-1,H-1,PW.desk);for(let y=0;y<H;y+=4)for(let x=(y>>2)&1?2:0;x<W;x+=4)s.p(x,y,[30,80,82]);
  const wa=PCV.wa,wp=wa?clamp((t-wa.t0)/.22,0,1):1,moving=wa&&wp<1&&!SET.calm;
  if(PCV.closed||moving){folder(s,ICN.x+7,ICN.y,2);const l='Risorse';s.txt7(ICN.x+19-Math.round(tw7(l)/2),ICN.y+22,l,[240,236,220]);}
  if(!PCV.closed&&!(moving&&wa.open)){const [x0,y0,x1,y1]=PCF.win;s.bevel(x0,y0,x1,y1);tbar7(s,x0+2,y0+2,x1-2,'Risorse');s.bevel(x0+3,y0+16,x1-3,y1-3,true);s.fill(x0+4,y0+17,x1-4,y1-4,PW.hi);
    APPS.forEach((n,i)=>{const ry=PCF.row0+i*PCF.rowH,c=[PW.ic1,PW.ic2,PW.ic3,PW.ic4,PW.ic1,PW.ic4][i];ICONS[i].split('|').forEach((row,j)=>[...row].forEach((b,k)=>{if(b==='1')s.fill(x0+10+k*3,ry+8+j*3,x0+12+k*3,ry+10+j*3,c);}));
      s.txt7(x0+34,ry+7,appName(n),PW.tx);s.txt7(x0+34,ry+18,(APPTXT[n]||[''])[0],[110,100,86]);if(i<5)for(let x=x0+8;x<x1-8;x+=2)s.p(x,ry+PCF.rowH-2,PW.face);});}
  if(moving){const A=[ICN.x+7,ICN.y,ICN.x+30,ICN.y+17],B=PCF.win,e=ease(wa.open?wp:1-wp);for(const g of [0,.16,.32]){const q=clamp(e-(wa.open?g:-g),0,1);outline(s,A.map((v,i)=>v+(B[i]-v)*q),[236,230,210]);}}
  // taskbar, tall enough for the flame to have air above and below
  s.fill(0,ty,W-1,H-1,PW.face);for(let x=0;x<W;x++)s.p(x,ty,PW.hi);s.bevel(2,ty+2,50,H-2,PCV.start);{const x=27-((10+tw7('Start'))>>1),o=PCV.start?1:0;flameMark(s,x+3+o,ty+12+o,2);s.txt7(x+10+o,ty+9+o,'Start',PW.tx);}
  if(UPD.avail&&Math.floor(t*2)%2)s.fill(45,ty+5,47,ty+7,PW.ic3);
  s.bevel(W-36,ty+2,W-3,H-2,true);{const h=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');s.txt7(W-19-Math.round(tw7(h)/2),ty+9,h,PW.tx);}
  cndTray(s,t);
  if(PCV.app){const A=PCV.app,q=clamp((t-A.t0)/.2,0,1),r=appWin(A);if(A.go&&(A.pkg||A.n!=='METEO')&&!A.fail){if(!PCV.out&&!S.trans&&t-A.t0>.25)leave(A,t);}
    else if(q<1&&!SET.calm)outline(s,[90+(r[0]-90)*q,150+(r[1]-150)*q,90+(r[2]-90)*q,150+(r[3]-150)*q],[60,54,48]);else drawApp(s,A,t);}
  else if(PCV.back)drawBack(s);
  else if(PCV.popup){const px0=14,py0=132,px1=166,py1=220;s.dim(px0+3,py0+3,px1+3,py1+3,0.5);s.bevel(px0,py0,px1,py1);tbar7(s,px0+2,py0+2,px1-2,'Analog');s.fill(px0+10,py0+21,px0+21,py0+32,PW.ic3);s.fill(px0+15,py0+23,px0+16,py0+28,PW.hi);s.fill(px0+15,py0+30,px0+16,py0+31,PW.hi);
    s.txt7(px0+30,py0+22,'Il tuo attrito',PW.tx);s.txt7(px0+30,py0+34,S.life<=0.001?'è scaduto':'sta per finire',PW.tx);
    s.bevel(px0+10,py1-26,px0+70,py1-8);s.txt7(px0+40-Math.round(tw7(T7('Riaccendi'))/2),py1-21,'Riaccendi',PW.tx);s.bevel(px1-70,py1-26,px1-10,py1-8);s.txt7(px1-40-Math.round(tw7('Più tardi')/2),py1-21,'Più tardi',PW.tx);}
  if(PCV.burn)drawBurn(s,t);if(PCV.settings)drawSettings(s,t);if(PCV.upd)drawUpd(s,t);
  if(PCV.start)drawStart(s,t);else PCV.st0=null;drawCandle(s,t);return PCV.out?tube(s,t):s;}
function tapPCFull(x,y,t){if((t-(PCV.zT||t))<0.45)return;if(PCV.out){if(PCV.out.st==='gone'&&!ANDROID)PCV.out.vis=true;return;}if(PCV.back&&!PCV.start){PCV.back=null;SFX.click();return;}if(tapCandle(x,y,t))return;if(PCV.start){tapStart(x,y,t);return;}
  if(y>=PCF.task-2&&x<=54){PCV.start=true;PCV.st0=null;UI.seen.start=true;SFX.click();if(ANDROID&&(!UPD.lastCheck||t-UPD.lastCheck>60)){UPD.lastCheck=t;try{AnalogAndroid.checkUpdate();}catch(e){}}return;}
  if(PCV.burn){tapBurn(x,y,t);return;}if(PCV.upd){tapUpd(x,y,t);return;}if(PCV.settings){tapSettings(x,y,t);return;}
  if(PCV.app){const A=PCV.app;if(t-A.t0<.2)return;const r=appWin(A);if(hitClose(x,y,r[2]-2,r[1]+2)){PCV.app=null;SFX.click();return;}
    const b=appBtn(A);if(!A.fail&&x>=b[0]&&x<=b[2]&&y>=b[1]-3&&y<=b[3]+3){SFX.click();if(A.n!=='METEO')leave(A,t);else{PCV.app=null;goRoom();S.focus=Object.assign({id:'window'},RFOCUS.window);S.focusT=0;S.camTarget=clamp(S.focus.x-W/2,0,RW_-W);}}return;}
  if(PCV.popup){if(y>=194&&y<=214){if(x>=24&&x<=84)cndRenew(t);else if(x>=96&&x<=156){PCV.popup=false;SFX.click();}}return;}
  if(PCV.closed){if(x<=ICN.x+44&&y>=ICN.y-8&&y<=ICN.y+36){PCV.closed=false;PCV.wa={t0:t,open:true};SFX.click();buzz(8);}return;}
  const [x0,y0,x1]=PCF.win;if(hitClose(x,y,x1-2,y0+2)){PCV.closed=true;PCV.wa={t0:t,open:false};SFX.click();buzz(8);return;}
  if(x>=x0&&x<=x1&&y>=PCF.row0&&y<PCF.row0+APPS.length*PCF.rowH){const i=Math.floor((y-PCF.row0)/PCF.rowH);PCV.app={n:APPS[i],t0:t};UI.seen.pcapp=true;SFX.click();
    if(ANDROID&&APPS[i]==='FOTO'&&!media().p&&!LS('fotoAsk',0)){setLS('fotoAsk',1);try{AnalogAndroid.askMedia();}catch(e){}}}}

// ---------- going out to a real app: the picture shuts in a line like on an old tube, the app opens; when you come back it opens again ----------
// out.st: 'off' shutting, 'gone' you are in the other app, 'on' opening again
PCV.out=null;PCV.back=null;PCV.lock=-9;
const VIS=()=>{try{const j=JSON.parse(LS('visits','{}'));if(j.d===DAYKEY())return j;}catch(e){}return {d:DAYKEY(),n:{}};},visits=A=>VIS().n[A.pkg||A.n]||0;
function leave(A,t){PCV.out={A,t0:t,st:'off'};PCV.popup=false;tone(900,60,.32,.035,'sine');nz(.05,3000,500,.04,1.2);buzz(12);}
function tubeUp(t){PCV.out={t0:t,st:'on'};PCV.lock=t;tone(70,700,.22,.02,'sine');}
function outside(t){const o=PCV.out,s=new RGB(W,H);s.fill(0,0,W-1,H-1,[6,6,10]);
  // back again: the page is shown, or it had been stopped, or nothing ever covered it
  if(o.vis||t-o.last>1||(ANDROID&&!o.hid&&t-o.t1>4)){const m=Math.floor((Date.now()-o.at)/60000);PCV.back=m>0?{m}:null;tubeUp(t);return s;}o.last=t;
  if(!ANDROID&&t-o.t1>.5)['Qui parte l\'app vera','Tocca per tornare'].forEach((l,k)=>s.txt7(90-Math.round(tw7(l)/2),184+k*14,l,k?[92,92,100]:[160,160,168]));return s;}
// q is how open the picture is: from the full screen to a line, from the line to a dot
function tube(s,t){const o=PCV.out,on=o.st==='on',p=(t-o.t0)/(SET.calm?.12:on?.4:.46);if(p>=1){if(on){PCV.out=null;return s;}const A=o.A;PCV.app=null;o.st='gone';o.at=Date.now();o.t1=o.last=t;
    if(ANDROID){let ok=false;try{ok=!!(A.pkg?AnalogAndroid.launch(A.pkg,A.cls):AnalogAndroid.openRole(A.n));}catch(e){}if(!ok){PCV.app=Object.assign({},A,{fail:true,go:false,t0:t+.4});tubeUp(t);}}
    if(PCV.out.st==='gone'){const j=VIS(),k=A.pkg||A.n;j.n[k]=(j.n[k]||0)+1;setLS('visits',JSON.stringify(j));}const b=new RGB(W,H);b.fill(0,0,W-1,H-1,[6,6,10]);return b;}
  if(SET.calm)return s;const q=on?p:1-p,v=ease(clamp((q-.35)/.65,0,1)),h=Math.max(2,Math.round(H*v)),w=q<.35?Math.max(2,Math.round(W*(q/.35)**1.6)):W,x0=(W-w)>>1,y0=(H-h)>>1,m=.9*(1-v)**2,b=new RGB(W,H);b.fill(0,0,W-1,H-1,[6,6,10]);
  for(let y=0;y<h;y++){const r=Math.floor(y/h*H)*W;for(let x=0;x<w;x++){const i=(r+Math.floor(x/w*W))*3,j=((y0+y)*W+x0+x)*3;b.d[j]=s.d[i]*(1-m)+236*m;b.d[j+1]=s.d[i+1]*(1-m)+244*m;b.d[j+2]=s.d[i+2]*(1-m)+255*m;}}
  if(h<40)for(let k=1;k<7;k++)for(let x=x0;x<x0+w;x++)for(const y of [y0-k,y0+h-1+k])if(bay(x,y)<.5-k*.08)b.p(x,y,[70,84,104]);return b;}
function drawBack(s){const {m}=PCV.back,h=m>=60?Math.floor(m/60):0,n=String(h||m),u=h?(h===1?'ora':'ore'):m===1?'minuto':'minuti',x0=12,x1=167,y0=104,y1=194;s.dim(x0+3,y0+3,x1+3,y1+3,.5);s.bevel(x0,y0,x1,y1);tbar7(s,x0+2,y0+2,x1-2,'Rieccoti');s.bevel(x0+3,y0+16,x1-3,y1-3,true);s.fill(x0+4,y0+17,x1-4,y1-4,PW.hi);
  const a=x0+20+tw7(n)*3;txt7big(s,x0+14,y0+28,n,PW.tx,3);s.txt7(a,y0+32,u,PW.tx);s.txt7(a,y0+43,'fuori da qui',PW.tx);s.txt7(x0+14,y0+68,'Qui è tutto come prima',[110,100,86]);}
document.addEventListener('visibilitychange',()=>{const o=PCV.out;if(o&&o.st==='gone')o[document.hidden?'hid':'vis']=true;});
goBack=(_g=>function(){if(S.view==='pc'&&!S.trans){if(PCV.out){if(PCV.out.st==='gone')PCV.out.vis=true;return;}if(PCV.back){PCV.back=null;return;}}_g();})(goBack);
// the Home key that brings you back must not also take you out of the computer
if(window.analogBack)window.analogBack=(_a=>()=>{if(performance.now()/1000-PCV.lock<1)return;_a();})(window.analogBack);
backVisible=(_b=>()=>S.view==='pc'&&(PCV.out||PCV.back)?false:_b())(backVisible);
hintText=(_ht=>function(t){return S.view==='pc'&&(PCV.out||PCV.back)?null:_ht(t);})(hintText);
hintText=(_ht=>function(t){if(S.view==='pc'&&S.pc==='on'&&!S.trans&&!PCV.app&&!PCV.start&&!PCV.popup&&PCV.closed)return PCV.settings||PCV.upd||PCV.burn?null:t-(PCV.wa?PCV.wa.t0:0)<6?'Tocca Risorse per riaprirla':null;return _ht(t);})(hintText);
// the notice comes only when it is true, once for each candle, and lets you sit down first
uiTick=(_u=>function(t){_u(t);if(S.life>.35)PCV.told=false;if(S.view!=='pc'||S.pc!=='on'||S.trans||PCV.app||PCV.out||PCV.back||PCV.start||PCV.settings||PCV.upd||PCV.burn||PCV.popup){PCV.calmT=t;return;}
  if(S.life<.2&&!PCV.told&&t-(PCV.calmT||t)>2.5){PCV.popup=true;PCV.told=true;if(AC)beep(520,.12,AC.currentTime,.03,'square');}})(uiTick);

// ---------- Start: the list of the apps is always there and scrolls, four keys under it, the search under the thumb ----------
Object.assign(SM,{x0:4,x1:175,rh:17});
PCV.sc=0;PCV.sv=0;
const startList=()=>{const A=startApps();if(!A.az){A.sort((a,b)=>T7(a.l).localeCompare(T7(b.l),undefined,{sensitivity:'base'}));A.az=true;}return A;};
startResults=function(){const q=(PCV.q||'').trim().toLowerCase(),A=startList(),nm=o=>T7(o.l).toLowerCase();if(!q)return startTyping()?A.slice(0,8):A;return A.filter(o=>nm(o).startsWith(q)).concat(A.filter(o=>!nm(o).startsWith(q)&&nm(o).includes(q))).slice(0,startTyping()?8:999);};
// the keys, two on a line; when they are odd the first is as long as the panel
const startKeys=()=>startItems().filter(i=>i.k!=='all'&&i.k!=='ren'); // the candle has its own place, by the clock
SL=function(){const typing=startTyping();if(typing){const y0=Math.max(22,SAFE+6);return {typing,y0,fy:y0+9,ry:y0+34,rows:8,by:null,y1:y0+34+8*17+3,keys:[]};}
  const y1=PCF.task-1,K=startKeys(),odd=K.length%2,lines=Math.ceil(K.length/2),fy=y1-20,by=fy-6-lines*20,top=Math.max(22,SAFE+4),rows=Math.min(Math.floor((by-5-(top+32)-5)/17),Math.max(3,startResults().length)),ry=by-5-rows*17;
  const keys=K.map((it,i)=>{const q=i+(odd?1:0),wide=odd&&i===0,x=SM.x0+5+(wide?0:(q%2)*82),y=by+(wide?0:(q>>1)*20);return {it,x,y,x1:wide?SM.x1-5:x+79,y1:y+18};});
  return {y0:ry-37,y1,fy,by,rows,ry,keys};};
const GLY={upd:['...#...','...#...','.#.#.#.','..###..','...#...','.......','#######'],all:['##.##.#','##.##.#','.......','##.##.#','##.##.#','.......','##.##.#'],set:['..#.#..','.#####.','##...##','.#...#.','##...##','.#####.','..#.#..'],not:['...#...','..###..','.#####.','.#####.','.#####.','#######','...#...'],ren:['...#...','..##...','..###..','...#...','..###..','..###..','..###..'],off:['...#...','.#.#.#.','#..#..#','#..#..#','#.....#','.#...#.','..###..']};
const startMax=L=>Math.max(0,(startResults().length-L.rows)*17);
let STB=null;
drawStart=function(out,t){const L=SL(),{x0,x1}=SM,{y0,y1}=L,typing=L.typing;if(PCV.st0===null||PCV.st0===undefined){PCV.st0=t;PCV.sc=0;PCV.sv=0;}const e=SET.calm||typing?1:1-(1-clamp((t-PCV.st0)/.18,0,1))**3;placeQ(e>=1);
  if(!STB)STB=new RGB(W,H);const s=STB,G=[112,102,88];s.d.set(out.d);s.dim(x0+3,y0+3,x1+3,typing?y1+3:y1,.5);s.bevel(x0,y0,x1,y1);const R=startResults();
  if(!typing){const mx=startMax(L);if(!(P&&P.list)){PCV.sc+=PCV.sv;PCV.sv*=.93;if(Math.abs(PCV.sv)<.15)PCV.sv=0;}if(PCV.sc<0||PCV.sc>mx){PCV.sc=clamp(PCV.sc,0,mx);PCV.sv=0;}}
  // the list first: the header and the keys cover the rows that stick out
  const a=x0+5,b=x1-5,ty=L.ry-5,by=L.ry+L.rows*17,sc=typing?0:Math.round(PCV.sc),bar=!typing&&R.length>L.rows,C=[PW.ic1,PW.ic2,PW.ic3,PW.ic4,PW.ic1,PW.ic4];s.fill(a+1,ty+1,b-1,by-1,PW.hi);
  if(!R.length)wrap7(PCV.q?'Nessuna app con questo nome':'Nessuna app',b-a-20).forEach((l,k)=>s.txt7(a+8,L.ry+4+k*12,l,G));
  const ini=o=>{const c=T7(o.l).normalize('NFD')[0];return c?c.toUpperCase():'';};
  for(let i=Math.floor(sc/17);i<R.length&&i*17-sc<L.rows*17;i++){const o=R[i],y=L.ry+i*17-sc,x=a+17,k=APPS.indexOf(o.fake);if(i<0)continue;if(!i||ini(R[i-1])!==ini(o))s.txt7(a+6,y+2,ini(o),[150,136,112]);
    if(k>=0)ICONS[k].split('|').forEach((row,j)=>[...row].forEach((v,g)=>{if(v==='1')s.fill(x+g*2,y+j*2,x+1+g*2,y+1+j*2,C[k]);}));else{s.fill(x,y,x+9,y+9,C[(o.l.charCodeAt(0)||0)%4]);s.fill(x+2,y+2,x+7,y+3,PW.hi);}
    s.txt7(x+15,y+2,fit7(pxText(o.l),b-(bar?12:4)-x-15),PW.tx);}
  if(bar){const h=by-ty-2,th=Math.max(18,Math.round(h*L.rows/R.length)),q=ty+1+Math.round((h-th)*PCV.sc/startMax(L));s.fill(b-8,ty+1,b-1,by-1,PW.face);s.bevel(b-8,q,b-1,q+th-1);}
  s.fill(x0+1,y0+1,x1-1,ty-1,PW.face);s.fill(x0+1,by+1,x1-1,y1-1,PW.face);for(let x=a;x<=b;x++){s.p(x,ty,PW.sh);s.p(x,by,PW.hi);}
  if(!typing){for(let y=y0+2;y<=y0+27;y++){const k=(y-y0)/27,c=PW.t1.map((v,i)=>v*(1-k)+PW.t2[i]*k);s.fill(x0+2,y,x1-2,y,c);}drawLogo(s,90-(logoW()>>1),y0+14,PW.tt,t,true,[236,226,196]);}
  for(const k of L.keys){s.bevel(k.x,k.y,k.x1,k.y1);const l=k.it.k==='upd'?'Aggiorna':k.it.l,gx=k.x1-k.x>90?Math.round((k.x+k.x1)/2-(tw7(l)+11)/2):k.x+6;(GLY[k.it.k]||GLY.all).forEach((row,j)=>[...row].forEach((v,g)=>{if(v==='#')s.p(gx+g,k.y+6+j,k.it.k==='off'?[170,50,40]:[44,44,96]);}));s.txt7(gx+11,k.y+6,l,PW.tx);if(k.it.badge&&Math.floor(t*2)%2)s.fill(k.x1-8,k.y+7,k.x1-5,k.y+10,PW.ic3);}
  // search
  const fy=L.fy,q=PCV.q||'',max=b-a-28;s.bevel(a,fy-3,b,fy+15,true);s.fill(a+1,fy-2,b-1,fy+14,[250,246,236]);for(let k=0;k<360;k+=40){const r=k*Math.PI/180;s.p(Math.round(a+9+Math.cos(r)*3),Math.round(fy+5+Math.sin(r)*3),[120,110,96]);}for(let i=0;i<3;i++)s.p(a+12+i,fy+8+i,[120,110,96]);
  let sh=q;while(tw7(sh)>max)sh=sh.slice(1);if(q)s.txt7(a+19,fy+3,sh,PW.tx);else s.txt7(a+19,fy+3,"Cerca un'app",G);if(typing&&Math.floor(t*2)%2){const cx=a+19+(q?tw7(sh)+1:0);s.fill(cx,fy+2,cx,fy+10,PW.tx);}
  // it slides up from behind the taskbar
  const off=Math.round((1-e)*(y1-y0));for(let y=y0+off;y<=(typing?y1+3:PCF.task-1);y++)for(let x=x0;x<=Math.min(W-1,x1+3);x++){const j=(y*W+x)*3,i=((y-off)*W+x)*3;out.d[j]=s.d[i];out.d[j+1]=s.d[i+1];out.d[j+2]=s.d[i+2];}};
cv.addEventListener('pointermove',e=>{if(!P||S.view!=='pc'||!PCV.start||startTyping())return;const [,y]=toInt(e),L=SL();if(!P.list){if(P.y0<L.ry-4||P.y0>=L.ry+L.rows*17||Math.abs(y-P.y0)<5)return;P.list={y,sc:PCV.sc};PCV.sv=0;}
  const v=clamp(P.list.sc-(y-P.list.y),0,startMax(L));PCV.sv=clamp(v-PCV.sc,-14,14);PCV.sc=v;});
tapStart=function(x,y,t){const L=SL(),{x0,x1}=SM,close=()=>{PCV.start=false;PCV.st0=null;PCV.q='';QIN.value='';placeQ(false);};if(Math.abs(PCV.sv)>1&&y<L.ry+L.rows*17){PCV.sv=0;return;}
  if(x<x0||x>x1||y<L.y0||y>L.y1){close();SFX.click();return;}if(y>=L.fy-4&&y<=L.fy+17){QIN.focus();return;}
  if(y>=L.ry-4&&y<L.ry+L.rows*17){const R=startResults(),i=Math.floor((y-L.ry+4+(L.typing?0:PCV.sc))/17);if(R[i]){PCV.st0=null;openStartApp(R[i]);}return;}
  const K=L.keys.find(k=>x>=k.x-1&&x<=k.x1+1&&y>=k.y-1&&y<=k.y1+1);if(!K)return;const it=K.it;SFX.click();
  if(it.k==='upd')PCV.upd=true;if(it.k==='set')PCV.settings=true;if(it.k==='not'){try{AnalogAndroid.notifications();}catch(e){}}
  if(it.k==='off'){S.pc='off';PCV.app=null;PCV.zT=null;PCV.closed=false;PCV.wa=null;tone(300,80,0.4,0.05,'sine');}close();};
openStartApp=function(o){SFX.click();PCV.start=false;PCV.q='';QIN.value='';placeQ(false);PCV.app={n:o.fake||o.l.toUpperCase(),label:o.fake?undefined:o.l,pkg:o.p,cls:o.c,go:true,t0:performance.now()/1000};};

Object.assign(EN,{'foto':'photos','video':'videos','Foto e video':'Photos and videos','Il rullino è pieno':'The roll is full','Chi ti ha scritto':'Who wrote to you','La posta, senza buca':'Mail, without the box','Chi ti ha cercato':'Who looked for you','Vai alla finestra':'Go to the window','Apri la galleria':'Open the gallery','Apri i messaggi':'Open the messages','Apri la posta':'Open the mail','Apri il telefono':'Open the phone','Apri le mappe':'Open the maps','volta':'time','volte':'times','Oggi non l\'hai ancora aperta':'You haven\'t opened it yet today','Rieccoti':'Here you are','ora':'hour','ore':'hours','minuto':'minute','minuti':'minutes','fuori da qui':'away from here','Qui è tutto come prima':'Nothing has changed here','Qui parte l\'app vera':'The real app starts here','Tocca per tornare':'Tap to come back','Non trovo un\'app per questo':'No app for this one','sta per finire':'is running out','è scaduto':'has expired','Tocca Risorse per riaprirla':'Tap Resources to open it again',
'Piove. La finestra te lo diceva gratis':'It rains. The window told you for free','Se allunghi la mano lo senti anche':'Reach out, you can even feel it','È quella cosa bianca, là fuori':'It is that white stuff, out there','Cade piano. Tu no':'It falls slowly. Try it','Non si vede niente. Nemmeno da qui':'You can\'t see a thing. Not from here either','È buio. A quest\'ora succede':'It is dark. It happens at this hour','C\'è una finestra. È più grande di questa':'There is a window. Bigger than this one','Quella luce gialla si chiama sole':'That yellow light is called the sun','Esci. Il PC ti aspetta, purtroppo':'Go out. The PC will wait, sadly','Hai acceso un PC per guardare il cielo':'You turned on a PC to look at the sky','Le nuvole sono là dietro, a due passi':'The clouds are right there, two steps away',
'Hai mangiato?':'Have you eaten?','Calcetto':'Football','Chi porta la palla?':'Who brings the ball?','ieri':'yesterday','oggi':'today','lun':'Mon','Segreteria':'Registry','Avviso per gli studenti':'Notice to students','La tua ricevuta':'Your receipt','Non apri da un po\'':'You haven\'t opened us','Senza risposta':'No answer','Sconosciuto':'Unknown','4 minuti':'4 minutes'});
ENRX.unshift([/^Apri (.+)$/,'Open $1'],[/^([\d.,]+) foto, ([\d.,]+) video$/,'$1 photos, $2 videos']);T7CACHE.clear();
