
// =====================================================================
// part 32. When the candle is out you only see what has a light of its own: the moon, the screen, the displays,
// the glowing hand of the alarm, the hallway behind the door, and the shop, that never switches off.
// Everything else is still there and still works, but by touch.
// =====================================================================
const isDark=()=>S.life<=0.001;
// the view as two tones, like the room; keep(x,y,r,g,b) leaves the things that shine as they are
function darken(out,gain,keep){for(let y=0;y<H;y++)for(let x=0;x<W;x++){const j=(y*W+x)*3,r=out[j],g=out[j+1],b=out[j+2];if(keep&&keep(x,y,r,g,b))continue;
  const on=(r*.3+g*.55+b*.15)/255*gain>bay(x,y)*0.999+0.12;out[j]=on?150:16;out[j+1]=on?142:13;out[j+2]=on?128:20;}}
const glow=(x,y,r,g,b)=>g>90&&g>r*1.25&&g>b*1.15; // green light
{const _r=renderMusic;renderMusic=function(t,out){_r(t,out);if(isDark()&&!MS.win)darken(out,0.42,(x,y,r,g,b)=>x>=107&&x<=139&&y>=129&&y<=138);};}
{const _r=renderClock;renderClock=function(t,out){_r(t,out);if(isDark())darken(out,0.4,(x,y,r,g,b)=>g>60&&g>r*1.25&&g>b*1.25);};}
{const _r=renderHourglass;renderHourglass=function(t,out){_r(t,out);if(isDark())darken(out,0.42);};}
{const _r=renderPC;renderPC=function(t,out){_r(t,out);if(isDark()&&S.pc!=='on')darken(out,0.4,(x,y)=>(x>=143&&x<=148&&y>=203&&y<=208)||(S.pc==='boot'&&x>=PCS.x0&&x<PCS.x0+PCS.w&&y>=PCS.y0&&y<PCS.y0+PCS.h));};}
{const _r=renderDiscman;renderDiscman=function(t,out){_r(t,out);if(isDark())darken(out,0.42,(x,y,r,g,b)=>glow(x,y,r,g,b)||(g>r*1.15&&g>b*1.05&&x>120&&y>215));};}
{const _r=renderFloppy;renderFloppy=function(t,out){_r(t,out);if(isDark())darken(out,0.17);};}
{const _d=drawFloppyOverlay;drawFloppyOverlay=function(t,out){_d(t,out);if(isDark()&&FL.open)darken(out,0.5,(x,y)=>FL.ask&&x>=22&&x<=160&&y>=214&&y<=284);};}
// ---------- the room: the shop has its own lamp, and the wick keeps an ember, so you can always find them ----------
const SHOPL={x:270,y:58};
function shopLampFx(out,t){const cam=Math.round(S.camX),hum=SET.calm?1:(Math.sin(t*31)*Math.sin(t*2.3)>0.93?0.8:1);
  for(let y=30;y<215;y++)for(let x=Math.max(0,196-cam);x<W;x++){const wx=x+cam;if(wx>=RW_)break;const i=y*RW_+wx,m=room.m[i];if(!m)continue;
    const dx=wx-SHOPL.x,dy=y-SHOPL.y,sp=y<SHOPL.y?0:clamp(1.15-Math.abs(dx)/(16+dy*0.42),0,1);let L=hum*sp*1.25/(1+(dy/62)**2);L*=clamp((212-y)/40,0,1);if(L*4.2+bay(wx,y)<1.1)continue;
    const lv=clamp(Math.floor(L*4.2+room.o[i]*0.9+bay(wx,y)),0,5),c=RW[m][lv],j=(y*W+x)*3;out[j]=c[0];out[j+1]=c[1];out[j+2]=c[2];}
  const P=(wx,y,c)=>{const x=wx-cam;if(x>=0&&x<W){const j=(y*W+x)*3;out[j]=c[0];out[j+1]=c[1];out[j+2]=c[2];}};
  // a brass picture lamp over the board
  for(let wx=258;wx<=282;wx++){P(wx,54,[168,128,58]);P(wx,55,[118,86,40]);P(wx,56,wx>259&&wx<281?[255,240,200]:[118,86,40]);}for(let y=48;y<54;y++)P(270,y,[96,70,36]);
  const e=0.55+0.45*Math.sin(t*1.7);P(ROOM.flameX,ROOM.candleTop-3,[120+110*e,40+50*e,20]);P(ROOM.flameX,ROOM.candleTop-2,[90,34,20]);}
{const _r=renderRoom;renderRoom=function(t,out){const F=S.focus;if(isDark())S.focus=null;try{_r(t,out);}finally{S.focus=F;}if(isDark()&&(!S.deadT||t-S.deadT>1.6))shopLampFx(out,t);};}

// ---------- by touch: no light, so the line at the bottom says what the fingers feel ----------
const FEEL={pc:'Plastica tiepida, un tasto in basso',clock:'Qualcosa ticchetta',hourglass:'Vetro freddo, legno sotto',apps:'Quadrati di plastica, uno vale l\'altro',candle:'Cera molle, lo stoppino scotta ancora',window:'Il vetro è gelato',board:'Il negozio, qui la luce non manca mai'};
Object.assign(EN,{'Scorri e tocca, uno a caso':'Swipe and tap, any of them','Plastica tiepida, un tasto in basso':'Warm plastic, a button at the bottom','Qualcosa ticchetta':'Something is ticking','Vetro freddo, legno sotto':'Cold glass, wood underneath','Quadrati di plastica, uno vale l\'altro':'Plastic squares, one feels like another','Cera molle, lo stoppino scotta ancora':'Soft wax, the wick is still hot','Il vetro è gelato':'The glass is freezing','Il negozio, qui la luce non manca mai':'The shop, here the light never fails',
'Senza luce si va a tentoni. Il negozio è sempre acceso':'No light, you go by touch. The shop is always lit'});
{const _ht=hintText;hintText=function(t){if(!isDark()||S.view!=='room'||S.trans)return _ht(t);if(FL.ins||FL.ask)return null;if(FL.open)return 'Scorri e tocca, uno a caso';if(S.knock&&!S.knock.done)return 'Bussano alla porta, tocca qui per guardare';
  if(!S.qGone)return null;if(!S.focus)return 'Senza luce si va a tentoni. Il negozio è sempre acceso';return S.pc!=='off'&&S.focus.id==='pc'?null:FEEL[S.focus.id]||null;};}
{const _tr=tapRoom;tapRoom=function(wx,y){const was=S.focus;_tr(wx,y);if(isDark()&&S.focus&&S.focus!==was&&S.view==='room'&&!S.trans){const id=S.focus.id;buzz(8);
  if(id==='hourglass'||id==='window')tone(2100,1800,0.05,0.02,'sine');else if(id==='clock')SFX.tick();else if(id==='apps')SFX.flopTick();else nz(0.03,900,500,0.05,2);}};}
