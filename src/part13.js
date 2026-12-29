
// =====================================================================
// part 13. Real music on Android: the albums on the phone become the CDs in the drawer
// (choose up to twelve from Settings, "Scegli i CD"); the Discman drives Android's own player
// =====================================================================
const RMU={on:false,albums:[],loading:false};
function realAlbumsLoad(){if(!ANDROID||RMU.loading)return;let L=[];try{if(!AnalogAndroid.hasMusic())return;L=JSON.parse(AnalogAndroid.myAlbums());}catch(e){return;}
  if(!L.length)return;RMU.loading=true;
  const load=o=>new Promise(res=>{const C={n:32,px:null};if(!o.art){res(C);return;}const im=new Image();im.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');x.drawImage(im,0,0,32,32);const d=x.getImageData(0,0,32,32).data;C.px=new Uint8Array(32*32*3);for(let i=0;i<32*32;i++){C.px[i*3]=d[i*4];C.px[i*3+1]=d[i*4+1];C.px[i*3+2]=d[i*4+2];}}catch(e){}res(C);};im.onerror=()=>res(C);im.src=o.art;});
  Promise.all(L.map(load)).then(covers=>{RMU.loading=false;RMU.on=true;RMU.albums=L;
    const avg=C=>{if(!C.px)return [120,110,100];let r=0,g=0,b=0;for(let i=0;i<C.n*C.n;i++){r+=C.px[i*3];g+=C.px[i*3+1];b+=C.px[i*3+2];}const n=C.n*C.n;return [r/n,g/n,b/n];};
    const matOf=c=>{let bk=5,bd=1e9;for(const k in MAT){if(+k>=50)continue;const m=MAT[k],d=(m[0]-c[0])**2+(m[1]-c[1])**2+(m[2]-c[2])**2;if(d<bd){bd=d;bk=+k;}}return bk;};
    const plain=(o,i)=>(u,v)=>{const h=(o.album.length*37+i*53)%360/360,c=[140+90*Math.sin(h*6.28),120+80*Math.sin(h*6.28+2),110+80*Math.sin(h*6.28+4)];return (v>0.7&&v<0.74)?[30,26,28]:c;};
    ALB.length=0;L.forEach((o,i)=>{const C=covers[i],mins=Math.round(o.tracks.reduce((s,t)=>s+t.ms,0)/60000),cut=(x,n)=>x.length>n?x.slice(0,n-1)+'…':x;
      ALB.push({t:o.album.toUpperCase(),t7:cut(o.album,22),a7:cut(o.artist,22),a:o.artist.toUpperCase(),y:o.year||'',n:Math.max(1,o.tracks.length),min:mins,col:matOf(avg(C)),real:o,
        f:C.px?(u,v)=>{const x=clamp(Math.floor(u*C.n),0,C.n-1),y=clamp(Math.floor(v*C.n),0,C.n-1),k=(y*C.n+x)*3;return [C.px[k],C.px[k+1],C.px[k+2]];}:plain(o,i)});});
    play(false);MS.inDisc=null;MS.open=null;MS.disc=null;MS.front=null;MS.mode='pile';MS.order=ALB.map((_,i)=>i);MS.dust={};
    MB.spr=ALB.map((_,i)=>caseSprite(i));MB.disc={};HI.a=-1;});}
window.analogAlbumsChanged=()=>{RMU.loading=false;realAlbumsLoad();};
if(ANDROID)setTimeout(realAlbumsLoad,1200);

// the Discman: the same buttons and the same rituals, but the sound is Android's player playing your files
const curReal=()=>MS.inDisc!==null&&ALB[MS.inDisc]&&ALB[MS.inDisc].real?ALB[MS.inDisc].real:null;
const RP={track:-1,album:-1,skip:0,sync:0};
function realStart(){const R=curReal();if(!R||!R.tracks.length)return false;const tr=R.tracks[PL.track%R.tracks.length];RP.track=PL.track;RP.album=MS.inDisc;PL.len=tr.ms/1000;
  try{AnalogAndroid.mPlay(String(tr.id),Math.round(PL.el*1000));}catch(e){}return true;}
{const _s=startMusic;startMusic=function(){if(curReal()){realStart();return;}_s();};}
{const _sc=schedMusic;schedMusic=function(){const R=curReal();if(!R)return _sc();
  if(RP.album!==MS.inDisc||RP.track!==PL.track){realStart();return;}
  const t=performance.now()/1000;if(t-RP.sync>1){RP.sync=t;try{const p=AnalogAndroid.mPos()/1000;if(p>0)PL.el=p;if(!AnalogAndroid.mPlaying())AnalogAndroid.mResume();}catch(e){}}
  if(MS.skipT&&MS.skipT!==RP.skip){RP.skip=MS.skipT;try{AnalogAndroid.mSeek(Math.max(0,AnalogAndroid.mPos()-350));}catch(e){}}};}
{const _p=play;play=function(on){_p(on);if(!ANDROID)return;if(!on){try{AnalogAndroid.mPause();}catch(e){}}};}
window.analogTrackEnd=()=>{const R=curReal();if(!R||RP.track!==PL.track||RP.album!==MS.inDisc)return;PL.el=0;PL.track=(PL.track+1)%R.tracks.length;if(S.playing)realStart();};
// eject or a new disc: stop the player
setInterval(()=>{if(ANDROID&&RP.album!==-1&&(MS.inDisc===null||!S.playing)){try{if(MS.inDisc===null){AnalogAndroid.mStop();RP.album=-1;}}catch(e){}}},400);
// Settings: choose the CDs
{const _rows=SETROWS;SETROWS=function(){const r=_rows();if(ANDROID)r.splice(5,0,{k:'cd',l:'Scegli i CD',v:''});return r;};}
{const _ts=tapSettings;tapSettings=function(x,y,t){const x0=6,y0=22,i=Math.floor((y-y0-24)/SRH()),r=SETROWS()[i];
  if(r&&r.k==='cd'&&y>=y0+24){SFX.click();try{if(!AnalogAndroid.hasMusic())AnalogAndroid.askMusic();else AnalogAndroid.pickAlbums();}catch(e){}return;}_ts(x,y,t);};}
