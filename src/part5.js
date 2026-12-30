// ---------- music state & render ----------
const MS={mode:'pile',order:[0,1,2,3,4,5],flipT:0,front:null,frontT:0,open:null,disc:null,inDisc:null,win:null,press:null,slide:0,dust:{},off:0,fly:[],hand:null,openWas:null};
let SPOT=null;
function prepSpot(){SPOT=new Float32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const L=0.05+0.78/(1+(Math.hypot(x-90,y-258)/62)**2);SPOT[y*W+x]=clamp(L*1.6,0.18,1);}}
function blitRect(buf,spr,x0,y0,w,h){for(let y=0;y<h;y++)for(let x=0;x<w;x++){const sx=Math.floor(x/w*spr.w),sy=Math.floor(y/h*spr.h),k=(sy*spr.w+sx)*4;if(!spr.d[k+3])continue;const X=x0+x,Y=y0+y;if(X<0||Y<0||X>=W||Y>=H)continue;const j=(Y*W+X)*3;buf[j]=spr.d[k];buf[j+1]=spr.d[k+1];buf[j+2]=spr.d[k+2];}}
function discCached(r,ang,label,dust){const key=r+'_'+Math.round(ang*8)%50+'_'+label+'_'+dust;if(!MB.disc[key])MB.disc[key]=discSprite(r,Math.round(ang*8)/8,label,dust);return MB.disc[key];}
function renderMusic(t,out){
  const lidOpen=MS.mode==='drag'||(MS.mode==='open'&&MS.lid)||(MS.mode==='pile'&&MS.lid)||(MS.ejectT&&t<MS.ejectT);const base=lidOpen?MB.open:MB.closed;out.set(base);
  if(MS.lidWas!==lidOpen){if(MS.lidWas!==undefined){MS.lidT=t;SFX.lid();}MS.lidWas=lidOpen;}
  {const p=(t-(MS.lidT||-9))/0.22;if(p<1){const prev=lidOpen?MB.closed:MB.open;for(let y=0;y<EDGE;y++)for(let x=0;x<W;x++)if(bay(x,y)>=p){const j=(y*W+x)*3;out[j]=prev[j];out[j+1]=prev[j+1];out[j+2]=prev[j+2];}}}
  // the pile: the case on top leaves (MS.fly) and the others climb one place; the last one was already there, under them
  if(MS.mode==='flip'){const a=MS.order.shift();MS.order.push(a);MS.fly.push({a,t:MS.flipT,d:0.95/habit('flip')});MS.mode='pile';}
  MS.fly=MS.fly.filter(f=>t-f.t<f.d);MS.off=MS.fly.reduce((s,f)=>s+1-ease(clamp(((t-f.t)/f.d-0.5)/0.5,0,1)),0);handTick(t);
  const ord=MS.order,last=Math.min(5,ord.length-1);
  for(let p=last;p>=0;p--){const a=ord[p];if(a===undefined||!MB.spr[a]||MS.open===a||(MS.hand&&MS.hand.a===a)||MS.fly.some(f=>f.a===a&&(t-f.t)/f.d<FLYOUT))continue;
    const [cx,cy]=slot(Math.min(last-MS.off,p));blit(out,MB.spr[a],cx,cy,1,1,0,true);}
  // disc playing in the Discman
  if(MS.inDisc!==null&&!lidOpen){const sp=S.playing?t*9:0;blitDisc(out,discCached(9,sp%(Math.PI),ALB[MS.inDisc].col,0),DM.cx,DM.cy);}
  discmanUI(out,t,lidOpen);
  // open case on the desk
  if(MS.open!==null){const a=MS.open;const s=new RGB(W,H,out);
    s.dim(0,0,W-1,H-1,0.55);blitRect(out,MB.spr[a],-93,205,121,106);s.fill(28,205,30,311,RW[31][2]);
    s.fill(30,205,151,311,RW[39][3]);s.fill(32,207,149,309,RW[42][2]);for(let y=250;y<=266;y++)for(let x=82;x<=98;x++)if(Math.hypot(x-90,y-258)<8)s.p(x,y,RW[43][3]);
    if(MS.disc&&!MS.disc.drag)blitDisc(out,discCached(51,0,ALB[a].col,MS.dust[a]??dustDefault()),90,258);}
  if(MS.disc&&MS.disc.drag){blitDisc(out,discCached(51,0,ALB[MS.disc.a].col,MS.dust[MS.disc.a]??dustDefault()),MS.disc.x,MS.disc.y);}
  // around the case in your hand it goes dark; the case itself is drawn over the drawer (part 29)
  if(MS.hand){const k=MS.hand.k;for(let i=0;i<W*H;i++){const f=1-(1-SPOT[i])*k;out[i*3]*=f;out[i*3+1]*=f;out[i*3+2]*=f;}}
  if(MS.press&&!MS.win&&t-MS.press.t>0.2)hourglass(out,MS.press.x+1,MS.press.y-6);
}
// the case in your hand: k goes from its place in the pile (0) to in front of you (1), and back when you let it go
const FLYOUT=0.58;
function handTick(t){if(MS.open!==null){MS.openWas=MS.open;MS.hand=null;return;}if(MS.openWas!==null){MS.hand={a:MS.openWas,k:1};MS.openWas=null;}
  if(MS.front!==null){MS.hand={a:MS.front,k:ease(clamp((t-MS.frontT)/0.35,0,1))};return;}
  const h=MS.hand;if(!h)return;if(h.t0===undefined){h.t0=t;h.k0=h.k;}h.k=h.k0*(1-ease(clamp((t-h.t0)/0.26,0,1)));if(h.k<=0||!MB.spr[h.a])MS.hand=null;}
const HG=["#######",".#...#.","..#.#..","...#...","..#.#..",".#.#.#.","#######"];
function hourglass(out,x,y){const s=new RGB(W,H,out);HG.forEach((row,j)=>[...row].forEach((c,i)=>{if(c==='#')s.p(x+i,y+j,[240,232,206]);}));}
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
