// ---------- music state & render ----------
const MS={mode:'pile',order:[0,1,2,3,4,5],flipT:0,front:null,frontT:0,open:null,disc:null,inDisc:null,win:null,press:null,slide:0,dust:{}};
let SPOT=null;
function prepSpot(){SPOT=new Float32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const L=0.05+0.78/(1+(Math.hypot(x-90,y-258)/62)**2);SPOT[y*W+x]=clamp(L*1.6,0.18,1);}}
function blitRect(buf,spr,x0,y0,w,h){for(let y=0;y<h;y++)for(let x=0;x<w;x++){const sx=Math.floor(x/w*spr.w),sy=Math.floor(y/h*spr.h),k=(sy*spr.w+sx)*4;if(!spr.d[k+3])continue;const X=x0+x,Y=y0+y;if(X<0||Y<0||X>=W||Y>=H)continue;const j=(Y*W+X)*3;buf[j]=spr.d[k];buf[j+1]=spr.d[k+1];buf[j+2]=spr.d[k+2];}}
function discCached(r,ang,label,dust){const key=r+'_'+Math.round(ang*8)%50+'_'+label+'_'+dust;if(!MB.disc[key])MB.disc[key]=discSprite(r,Math.round(ang*8)/8,label,dust);return MB.disc[key];}
function renderMusic(t,out){
  const lidOpen=MS.mode==='drag'||(MS.mode==='open'&&MS.lid)||(MS.mode==='pile'&&MS.lid)||(MS.ejectT&&t<MS.ejectT);const base=lidOpen?MB.open:MB.closed;out.set(base);
  if(MS.lidWas!==lidOpen){if(MS.lidWas!==undefined){MS.lidT=t;SFX.lid();}MS.lidWas=lidOpen;}
  {const p=(t-(MS.lidT||-9))/0.22;if(p<1){const prev=lidOpen?MB.closed:MB.open;for(let y=0;y<EDGE;y++)for(let x=0;x<W;x++)if(bay(x,y)>=p){const j=(y*W+x)*3;out[j]=prev[j];out[j+1]=prev[j+1];out[j+2]=prev[j+2];}}}
  const slide=MS.slide;
  // flip animation params
  let fl=null;if(MS.mode==='flip'){const p=(t-MS.flipT)/(0.95/habit('flip'));if(p>=1){MS.order.push(MS.order.shift());MS.mode='pile';}else fl=p;}
  const ord=MS.order;
  if(fl!==null&&fl>0.62){ // lifted case slides back under the pile
    const q=ease((fl-0.62)/0.38),[bx,by]=slot(Math.min(5,ord.length-1)),[cx0,cy0]=slot(0);
    blit(out,MB.spr[ord[0]],cx0+150+(bx-cx0-150)*q+slide,cy0-10+(by-cy0+10)*q,1.04-0.04*q,q,0,true);}
  const shift=(fl!==null&&fl>0.62)?ease((fl-0.62)/0.38):0;
  for(let p=Math.min(5,ord.length-1);p>=0;p--){const a=ord[p];if(a===undefined||!MB.spr[a])continue;if(fl!==null&&p===0)continue;if(MS.front===a||MS.open===a)continue;
    const [cx,cy]=slot(p-shift);blit(out,MB.spr[a],cx+slide*(1+p*0.15),cy,1,1,0,true);}
  if(fl!==null&&fl<=0.62){const [cx0,cy0]=slot(0);
    if(fl<0.3){const q=ease(fl/0.3);blit(out,MB.spr[ord[0]],cx0+q*4,cy0-q*34,1+0.1*q,1-q,Math.round(2+4*q));}
    else{const q=ease((fl-0.3)/0.32);blit(out,MB.spr[ord[0]],cx0+4+q*146,cy0-34+q*24,1.1-0.06*q,0,6);}}
  // disc playing in the Discman
  if(MS.inDisc!==null&&!lidOpen){const sp=S.playing?t*9:0;blitDisc(out,discCached(9,sp%(Math.PI),ALB[MS.inDisc].col,0),DM.cx,DM.cy);}
  discmanUI(out,t,lidOpen);
  // open case on the desk
  if(MS.open!==null){const a=MS.open;const s=new RGB(W,H,out);
    s.dim(0,0,W-1,H-1,0.55);blitRect(out,MB.spr[a],-93,205,121,106);s.fill(28,205,30,311,RW[31][2]);
    s.fill(30,205,151,311,RW[39][3]);s.fill(32,207,149,309,RW[42][2]);for(let y=250;y<=266;y++)for(let x=82;x<=98;x++)if(Math.hypot(x-90,y-258)<8)s.p(x,y,RW[43][3]);
    if(MS.disc&&!MS.disc.drag)blitDisc(out,discCached(51,0,ALB[a].col,MS.dust[a]??dustDefault()),90,258);}
  if(MS.disc&&MS.disc.drag){blitDisc(out,discCached(51,0,ALB[MS.disc.a].col,MS.dust[MS.disc.a]??dustDefault()),MS.disc.x,MS.disc.y);}
  // front case
  if(MS.front!==null){const k=ease(clamp((t-MS.frontT)/0.35,0,1));for(let i=0;i<W*H;i++){const f=1-(1-SPOT[i])*k;out[i*3]*=f;out[i*3+1]*=f;out[i*3+2]*=f;}
    const p=MS.order.indexOf(MS.front),[sx,sy]=slot(p);blit(out,MB.spr[MS.front],sx+(90-sx)*k,sy+(258-sy)*k,1+0.15*k,1-k,Math.round(7*k));}
  if(MS.press&&!MS.win&&t-MS.press.t>0.2)hourglass(out,MS.press.x+1,MS.press.y-6);
  if(MS.win)drawWin(out,t);
}
const HG=["#######",".#...#.","..#.#..","...#...","..#.#..",".#.#.#.","#######"];
function hourglass(out,x,y){const s=new RGB(W,H,out);HG.forEach((row,j)=>[...row].forEach((c,i)=>{if(c==='#')s.p(x+i,y+j,[240,232,206]);}));}
const WG={x0:12,y0:44,x1:168,y1:282,bx0:20,by0:58,bx1:160,by1:197};
const BTN=()=>{const ty=WG.by1+6;return {ty,y0:ty+31,y1:ty+43,asc:[WG.bx0,WG.bx0+58],chi:[WG.bx1-52,WG.bx1]};};
function drawWin(out,t){const s=new RGB(W,H,out),g=WG,a=MS.win.a,load=clamp((t-MS.win.t0)/2.5,0,1);MS.win.load=load;const B=BTN();
  s.dim(g.x0+3,g.y0+3,g.x1+3,g.y1+3,0.4);s.bevel(g.x0,g.y0,g.x1,g.y1);s.tbar(g.x0+2,g.y0+2,g.x1-2,g.y0+8,'COPERTINA.JPG');
  s.fill(g.bx0,g.by0,g.bx1,g.by1,PW.sh);for(let y=g.by0;y<=g.by1;y++)for(let x=g.bx0;x<=g.bx1;x++)if(((y>>2)+(x>>2))%2===0)s.p(x,y,PW.face.map(v=>v*.8));
  if(load>=1){s.txt7(g.bx0,B.ty,ALB[a].a7,PW.tx);s.txt7(g.bx0,B.ty+10,ALB[a].t7,PW.tx);s.txt7(g.bx0,B.ty+20,ALB[a].y+' · '+ALB[a].n+' brani · '+ALB[a].min+' min',[70,62,54]);}
  s.bevel(B.asc[0],B.y0,B.asc[1],B.y1);s.txt7(B.asc[0]+(58-tw7('Ascolta'))/2,B.y0+2,'Ascolta',load>=1?PW.tx:PW.sh);
  s.bevel(B.chi[0],B.y0,B.chi[1],B.y1);s.txt7(B.chi[0]+(52-tw7('Chiudi'))/2,B.y0+2,'Chiudi',PW.tx);
  s.txt7(g.bx0,g.y1-17,'Caricamento '+Math.floor(load*100)+'%',PW.tx);s.fill(g.bx0,g.y1-6,g.bx1,g.y1-5,PW.sh);s.fill(g.bx0,g.y1-6,g.bx0+Math.floor((g.bx1-g.bx0)*load),g.y1-5,[150,255,150]);
  if(load<1)hourglass(out,g.bx1-8,g.y1-17);
  drawHi(load,a);}
// ---------- extradiegetic layer: the real cover ----------
const hi=document.getElementById('hi'),hctx=hi.getContext('2d');let HI={a:-1};
function placeHi(){const r=cv.getBoundingClientRect(),k=r.width/W,g=WG;const dpr=window.devicePixelRatio||1;
  hi.style.left=(r.left+g.bx0*k)+'px';hi.style.top=(r.top+g.by0*k)+'px';const cw=(g.bx1-g.bx0+1)*k,ch=(g.by1-g.by0+1)*k;hi.style.width=cw+'px';hi.style.height=ch+'px';
  const pw=Math.round(cw*dpr),ph=Math.round(ch*dpr);if(hi.width!==pw||hi.height!==ph){hi.width=pw;hi.height=ph;HI.a=-1;}}
function drawHi(load,a){placeHi();hi.style.display='block';
  if(HI.a!==a){const w=hi.width,h=hi.height,id=hctx.createImageData(w,h),rng=mulberry(a+3);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=ALB[a].f(x/w,y/h),n=(rng()-.5)*14,k=(y*w+x)*4;id.data[k]=c[0]+n;id.data[k+1]=c[1]+n;id.data[k+2]=c[2]+n;id.data[k+3]=255;}
    HI.img=id;HI.a=a;HI.rows=-1;hctx.clearRect(0,0,w,h);}
  const rows=Math.floor(hi.height*load);if(rows!==HI.rows){hctx.clearRect(0,0,hi.width,hi.height);hctx.putImageData(HI.img,0,0,0,0,hi.width,rows);HI.rows=rows;}}
function hideHi(){hi.style.display='none';HI.rows=-1;}
// ---------- audio: a small lo-fi loop ----------
let AC=null,AU={next:0,step:0};
function unlockAudio(){try{if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();}catch(e){}}
const CHORDS=[[57,60,64,67],[53,57,60,64],[55,59,62,65],[52,55,59,62]];
function chordAt(when,step){if(!AC)return;const off=((MS.inDisc||0)%3)-1+(PL.track%4)*2-3,ch=CHORDS[step%4];ch.forEach((n,k)=>{const o=AC.createOscillator(),g=AC.createGain(),f=AC.createBiquadFilter();o.type='triangle';o.frequency.value=440*2**((n+off-69)/12);f.type='lowpass';f.frequency.value=900;
  g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(0.05*(typeof DMV!=='undefined'?DMV.vol:1)+0.0001,when+0.08+k*0.03);g.gain.exponentialRampToValueAtTime(0.001,when+2.3);o.connect(f).connect(g).connect(AC.destination);o.start(when);o.stop(when+2.4);});}
function startMusic(){if(!AC)return;const into=PL.el%2;AU.step=Math.floor(PL.el/2)+(into>0.05?1:0);AU.next=AC.currentTime+(into>0.05?2-into:0.03);}
function schedMusic(){if(!AC||!S.playing)return;while(AU.next<AC.currentTime+0.4){chordAt(AU.next,AU.step);AU.next+=2;AU.step++;}}
function stopMusic(){}

// ---------- Discman controls: play/pause, eject, next (show, don't tell) ----------
const PL={track:0,el:0,len:60};
const DBTN=[[44,130,56,137],[60,130,72,137],[76,130,88,137]];
function discmanUI(out,t,lidOpen){const s=new RGB(W,H,out),ic=[206,200,186],hl=[150,255,150];
  DBTN.forEach((b,i)=>{const down=UI.btn&&UI.btn.i===i&&t-UI.btn.t<0.18;if(down)s.dim(b[0],b[1],b[2],b[3],0.6);const cx=(b[0]+b[2])>>1,cy=((b[1]+b[3])>>1)+(down?1:0);
    if(i===0){if(S.playing){s.fill(cx-3,cy-2,cx-2,cy+2,ic);s.fill(cx+1,cy-2,cx+2,cy+2,ic);}else{for(let k=0;k<5;k++)for(let j=0;j<=Math.min(k,4-k);j++)s.p(cx-2+j,cy-2+k,ic);}}
    if(i===1){for(let k=0;k<3;k++)for(let j=-k;j<=k;j++)s.p(cx+j,cy-2+k,ic);s.fill(cx-2,cy+2,cx+2,cy+2,ic);}
    if(i===2){for(const o of [-3,0])for(let k=0;k<5;k++)for(let j=0;j<=Math.min(k,4-k);j++)s.p(cx+o+j,cy-2+k,ic);s.fill(cx+3,cy-2,cx+3,cy+2,ic);}});
  if(MS.inDisc!==null&&!lidOpen){const sec=Math.floor(PL.el),tr=String(PL.track+1).padStart(2,'0');
    s.txt(110,131,S.playing||Math.floor(t*2)%2?tr+' '+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'):tr+' ',hl);}
  else if(MS.inDisc===null){s.txt(112,131,'NO CD',[90,130,90]);}}
