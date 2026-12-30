
// ---------- hints are seen once: the app remembers them (Settings > Hints shows them again) ----------
{let saved={};try{saved=JSON.parse(LS('seen','{}'))||{};}catch(e){}Object.assign(UI.seen,saved);
  let tm=null;const save=()=>{clearTimeout(tm);tm=setTimeout(()=>{try{localStorage.setItem('analog.seen',JSON.stringify(UI.seen));}catch(e){}},300);};
  UI.seen=new Proxy(UI.seen,{set(o,k,v){const ch=o[k]!==v;o[k]=v;if(ch)save();return true;}});}
function resetHints(){for(const k in UI.seen)UI.seen[k]=false;try{localStorage.removeItem('analog.seen');}catch(e){}}
function SRH(){return SETROWS().length>9?26:30;}
{const _rows=SETROWS;SETROWS=function(){const r=_rows(),i=r.findIndex(o=>o.k==='upd');r.splice(i<0?r.length:i,0,{k:'hints',l:'Suggerimenti',v:'Rivedili'});return r;};}
{const _ts=tapSettings;tapSettings=function(x,y,t){const x0=6,y0=22,i=Math.floor((y-y0-24)/SRH()),r=SETROWS()[i];
  if(r&&r.k==='hints'&&y>=y0+24){SFX.click();resetHints();PCV.setNote={txt:'Te li rifaccio vedere',t};return;}_ts(x,y,t);};}

// ---------- one hand at a time: the old ghost layer only where nothing else shows the gesture ----------
hints=function(out,t){const a=0.75;
  if(S.view==='room'&&S.focus&&S.focus.id==='pc'&&S.focusT>0.8&&S.pc==='off'&&!UI.seen.power){ghost(out,PCD.mid(true)[0]-3-Math.round(S.camX),PCD.mid(true)[1]+4,a);}
  if(S.view!=='music'||(typeof drawerOpen==='function'&&!drawerOpen()))return;
  if(MS.mode==='pile'&&MS.front===null&&!UI.seen.pile){const p=(t%1.6)/1.6;ghost(out,96,284-ease(Math.min(1,p*1.4))*50,a*(p<0.85?1:0.3));}
  else if(MS.mode==='pile'&&MS.front===null&&UI.seen.pile&&!UI.seen.front){const p=(t%1.4)/1.4;ghost(out,100,256+(p<0.3?2:0),a);}
  if(MS.front!==null&&!MS.win&&!MS.press&&!UI.seen.press){ghost(out,104,258,a);}
  if(MS.mode==='open'&&MS.disc&&!UI.seen.disc&&!dirtyOpen()){const p=(t%2.2)/2.2,q=ease(Math.min(1,p*1.3));ghost(out,96+(DM.cx-90)*q,262+(DM.cy-258)*q,a*(p<0.85?1:0.3));}};

// ---------- the candle: one a day, it burns while you use the phone, and it is remembered ----------
// One candle = about 3 hours of screen time plus the rituals. A new one is lit every morning (from 5:00).
// In the dark everything still works; an extra candle can be bought. Habits make the same ritual cost more, and reset each day.
const DAYKEY=()=>{const d=new Date(Date.now()-5*3600*1000);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();};
{let c=null;try{c=JSON.parse(LS('candle','null'));}catch(e){}
  if(c&&c.day===DAYKEY()){S.life=clamp(+c.life||0,0,1);if(c.habit)Object.assign(HABIT,c.habit);if(S.life<=0){S.deadT=performance.now()/1000-60;S.qGone=true;}}
  else{S.life=1;S.morning=true;}
  prepRoom(true);}
function saveCandle(){try{localStorage.setItem('analog.candle',JSON.stringify({day:DAYKEY(),life:+S.life.toFixed(4),habit:HABIT}));}catch(e){}}
setInterval(saveCandle,5000);addEventListener('pagehide',saveCandle);document.addEventListener('visibilitychange',()=>{if(document.hidden)saveCandle();else if(DAYKEY()!==(()=>{try{return JSON.parse(LS('candle','{}')).day;}catch(e){return '';}})()){newDayCandle();}});
function newDayCandle(){for(const k in HABIT)delete HABIT[k];S.life=1;S.deadT=0;S.qGone=false;S.morning=true;prepRoom(true);saveCandle();}
setInterval(()=>{try{if(JSON.parse(LS('candle','{}')).day!==DAYKEY())newDayCandle();}catch(e){}},60000);
// the idle burn of the frame loop (0.0004/s, about 40 minutes) becomes about 3 hours: give back the difference every frame
{let lt=performance.now()/1000;const _u=uiTick;uiTick=function(t){_u(t);const dt=Math.min(0.25,Math.max(0,t-lt));lt=t;if(S.life>0&&S.life<1)S.life=Math.min(1,S.life+dt*(0.0004-1/(3*3600)));};}
// rituals: cheaper, so a day of normal use fits in a candle, but the habit still adds up
ritual=function(k){HABIT[k]=(HABIT[k]||0)+1;const cost=0.012+0.003*Math.min(HABIT[k],8);
  const before=S.life;S.life=Math.max(0,S.life-cost);S.drips=(S.drips||0)+1;S.flareT=performance.now()/1000;SFX.drip();
  if(Math.round(before*56)!==Math.round(S.life*56))prepRoom();if(S.life<=0&&before>0)S.deadT=performance.now()/1000;};
// the morning candle is lit in front of you
{const _rr=VIEWS.room;VIEWS.room=(t,o)=>{_rr(t,o);if(S.morning&&S.view==='room'&&!S.trans){S.morning=false;S.flareT=t;try{if(AC)tone(520,780,0.25,0.03,'sine');}catch(e){}}};}
// low candle: under 20% the flame gets short and gutters, so the dark does not come by surprise
function flameFlicker(t){const base=0.93+0.04*Math.sin(t*7.1)+0.03*Math.sin(t*13.3+1.7);if(S.life>=0.2)return base;const k=1-S.life/0.2,dip=Math.sin(t*9.3)*Math.sin(t*3.7+1)>0.55?0.35*k:0;return base*(1-0.35*k)-dip;}
function flameCut(t){if(S.life>=0.2)return 99;const k=1-S.life/0.2;return Math.round(9-k*5-(Math.sin(t*9.3)*Math.sin(t*3.7+1)>0.55?2:0));}

// ---------- purchases are kept for a month, then they lapse and must be bought again ----------
{let p={};try{p=JSON.parse(LS('prem','{}'))||{};}catch(e){}const now=Date.now(),MONTH=30*24*3600*1000;
  for(const k in p){if(now-p[k]<MONTH&&k!=='candle'){PREM[k]=true;try{applyPremium(k);}catch(e){}}}}
{const _bu=boardUp;boardUp=function(x,y,t,tap){_bu(x,y,t,tap);if(!tap)return;const o={};for(const k in PREM)if(PREM[k]&&k!=='candle')o[k]=(()=>{try{return JSON.parse(LS('prem','{}'))[k];}catch(e){return 0;}})()||Date.now();
  try{localStorage.setItem('analog.prem',JSON.stringify(o));}catch(e){}if(PREM.candle){PREM.candle=false;saveCandle();}};}
