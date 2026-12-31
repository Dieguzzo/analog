
// =====================================================================
// part 40. The update window. One thing first (which version is ready), then the one you have, then two keys of the same width.
// Everything stands on the same two margins. While it downloads nothing moves: the bar takes the place of the keys.
// =====================================================================
const AGR=[12,104,167,192],AGL=[22,163,87,182],AGG=[92,163,157,182];
const agIdle=()=>UPD.state==='idle'||UPD.state==='error';
const agNew=()=>{const v=UPD.avail?String(UPD.avail.version):'',m=v.match(/^build (\d+)$/);return m?'Nightly '+m[1]:v;};
const agOld=()=>{const c=UPD.avail&&UPD.avail.current;return /^Nightly/.test(agNew())&&c?String(c):APPVER().replace(/^(Versione|Version|Nightly) /,'');};
// what to say: the first line, the second one and its colour
function agSay(){const G=[110,100,86],p=Math.round(UPD.prog*100)+'%';if(UPD.state==='error')return [agNew(),'Non riuscito, riprova',[170,40,40]];
  if(UPD.state==='idle')return [agNew()+' è pronta','Ora hai la '+agOld(),G];return UPD.state==='install'?['Scaricato',"Apro l'installazione…",G]:['Scarico '+p,'Poi confermi su Android',G];}
drawUpd=function(s,t){const [x0,y0,x1,y1]=AGR,L=AGL[0],R=AGG[2],idle=agIdle(),err=UPD.state==='error',go=UPD.state==='install'?1:UPD.prog,[a,b,c]=agSay(),NAVY=[44,44,96],mid=(cx,y,l,c)=>s.txt7(Math.round(cx+.5-tw7(T7(l))/2),y,l,c);
  win(s,x0,y0,x1,y1,'Aggiornamento');s.fill(x0+3,y0+16,x1-3,y1-3,PW.face);
  s.bevel(L,y0+24,L+24,y0+49,true);s.fill(L+1,y0+25,L+23,y0+48,[52,42,38]);flameMark(s,L+12,y0+37,3);s.txt7(L+33,y0+28,fit7(T7(a),R-L-33),PW.tx);s.txt7(L+33,y0+40,fit7(T7(b),R-L-33),c);
  if(idle){s.bevel(...AGL);mid((AGL[0]+AGL[2])/2,AGL[1]+6,'Più tardi',PW.tx);s.bevel(...AGG);s.fill(AGG[0]+2,AGG[1]+2,AGG[2]-2,AGG[3]-2,NAVY);mid((AGG[0]+R)/2,AGG[1]+6,err?'Riprova':'Aggiorna',[250,244,226]);}
  else{const y=AGL[1],n=Math.round((R-L-5)/6*go);s.bevel(L,y,R,AGL[3],true);for(let i=0;i<n;i++)s.fill(L+3+i*6,y+3,Math.min(R-3,L+7+i*6),AGL[3]-3,PW.t1);}};
tapUpd=function(x,y,t){const [x0,y0,x1,y1]=AGR,inb=b=>x>=b[0]-2&&x<=b[2]+2&&y>=b[1]-4&&y<=b[3]+4;
  if(hitClose(x,y,x1-2,y0+2)||agIdle()&&inb(AGL)){PCV.upd=false;SFX.click();return;}
  if(agIdle()&&inb(AGG)){UPD.state='down';UPD.prog=0;SFX.click();try{AnalogAndroid.installUpdate();}catch(e){UPD.state='error';}return;}
  if(y<y0||y>y1)PCV.upd=false;};
Object.assign(EN,{'Non riuscito, riprova':'It failed, try again','Riprova':'Try again','Poi confermi su Android':'Android will ask you','Scaricato':'Downloaded'});
ENRX.unshift([/^Ora hai la (.+)$/,'You have $1'],[/^(.+) è pronta$/,'$1 is ready']);T7CACHE.clear();
