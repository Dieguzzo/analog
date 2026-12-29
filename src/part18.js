
// ---------- back, at the bottom left, written like the hints: the same dark band, the same cream letters ----------
function backRect(){const mb=S.view==='pc'&&S.pc==='on'?17:0;return [3,H-mb-18,52,H-mb-6];}
backTab=function(){};
hitBack=(x,y)=>{if(!backVisible())return false;const [x0,y0,x1,y1]=backRect();return x<=x1+8&&y>=y0-10&&y<=y1+6;};
const BK={a:0};
function hintFx(out,t){const txt=hintText(t);if(txt!==TH.txt){TH.txt=txt;TH.t0=t;}
  BK.a+=((backVisible()?1:0)-BK.a)*0.25;
  const a=TH.txt?clamp((t-TH.t0-0.5)/0.5,0,1):0;if(a<=0&&BK.a<0.02)return;
  const mb=S.view==='pc'&&S.pc==='on'?17:0,lines=a>0?wrap7(TH.txt,150):[],row=BK.a>0.02?14:0,y0=H-mb-row-lines.length*11-(row?3:7);
  const top=lines.length?y0-12:H-mb-30,st=Math.max(a,BK.a)*0.85;
  for(let y=top;y<H-mb;y++){const k=clamp((y-top)/14,0,1)*st;for(let x=0;x<W;x++)if(bay(x,y)<k){const j=(y*W+x)*3;out[j]*=0.22;out[j+1]*=0.22;out[j+2]*=0.22;}}
  const c=[246,236,210],put=(px,py,al)=>{if(px<0||px>=W||py<0||py>=H)return;const j=(py*W+px)*3;out[j]=out[j]*(1-al)+c[0]*al;out[j+1]=out[j+1]*(1-al)+c[1]*al;out[j+2]=out[j+2]*(1-al)+c[2]*al;};
  const al=a*(0.6+0.4*(0.5+0.5*Math.cos((t-TH.t0-0.5)*2.2)));
  lines.forEach((l,i)=>glyphs7(l,(px,py)=>put(px,py,al),Math.round(90-tw7(l)/2),y0+i*11));
  if(row){const by=H-mb-15,b=BK.a;for(let i=0;i<4;i++){put(8+i,by+3-i,b);put(8+i,by+3+i,b);put(9+i,by+3-i,b);put(9+i,by+3+i,b);}glyphs7('Indietro',(px,py)=>put(px,py,b),16,by);}}

// ---------- the candle goes out: a breath, a thread of smoke, and only the window and the screen are left ----------
function AMBL(){if(S.life>0.001)return 0.085;const k=S.deadT?clamp((performance.now()/1000-S.deadT)/0.5,0,1):1;return 0.085*(1-k)+0.006*k;}
function blowOut(){if(!AC)return;const w=AC.currentTime;nz(0.55,1400,380,0.55,0.7,w);nz(0.35,700,260,0.35,1.2,w+0.05);tone(190,120,0.18,0.03,'sine',w+0.32);}
{let was=S.life;const _u=uiTick;uiTick=function(t){_u(t);if(was>0&&S.life<=0){try{blowOut();}catch(e){}buzz([18]);}was=S.life;};}
function smokeFx(out,t){if(S.view!=='room'||S.trans||S.life>0||!S.deadT)return;const p=t-S.deadT;if(p>7)return;
  const cam=Math.round(S.camX),x0=ROOM.flameX-cam,y0=ROOM.candleTop-3;
  const ember=clamp(1-p/1.6,0,1);if(ember>0){const j=(y0*W+x0)*3;if(x0>=0&&x0<W){out[j]=out[j]*(1-ember)+240*ember;out[j+1]=out[j+1]*(1-ember)+110*ember;out[j+2]=out[j+2]*(1-ember)+40*ember;}}
  for(let n=0;n<70;n++){const age=p-n*0.05;if(age<0||age>3.4)continue;const h=age*15,x=Math.round(x0+Math.sin(age*2.3+n*0.13)*(1+h*0.12)+h*0.08),y=Math.round(y0-1-h);
    const a=0.85*(1-age/3.4)*clamp(age*4,0,1);if(x<0||x>=W||y<0||bay(x,y)>a*1.6)continue;const j=(y*W+x)*3;out[j]=out[j]*(1-a)+176*a;out[j+1]=out[j+1]*(1-a)+170*a;out[j+2]=out[j+2]*(1-a)+164*a;}}
// the question no longer blacks the screen out: it comes in the dark, after the smoke
// it shows once, then it leaves you the room: in the dark everything still works
{const _ul=uiTick;uiTick=function(t){_ul(t);if(S.life>0){S.qGone=false;S.qEnd=0;}};}
function questionFx(out,t){if(S.view!=='room'||S.life>0||!S.deadT)return;smokeFx(out,t);if(S.qGone)return;const p0=t-S.deadT-2.6;if(p0<0)return;
  const tot=QUESTION.join('').length/16,fade=S.qEnd&&t>S.qEnd?clamp(1-(t-S.qEnd)/1.2,0,1):1;if(fade<=0){S.qGone=true;S.deadReady=false;return;}
  if(!S.qEnd&&p0>tot+7)S.qEnd=t;
  const bk=clamp(p0/0.8,0,1)*0.8*fade;for(let y=272;y<360;y++){const e=Math.min(y-272,360-y),k=clamp(e/16,0,1)*bk;for(let x=0;x<W;x++)if(bay(x,y)<k){const j=(y*W+x)*3;out[j]*=0.2;out[j+1]*=0.2;out[j+2]*=0.2;}}
  const s=new RGB(W,H,out),c=[238,226,198].map((v,i)=>v*fade+[12,10,14][i]*(1-fade));let n=Math.floor(p0*16),done=true;
  QUESTION.forEach((l,i)=>{const show=l.slice(0,Math.max(0,n));if(n<l.length)done=false;const y=286+i*14,x=Math.round(90-tw7(l)/2);s.txt7(x,y,show,c);
    if(n>=0&&n<l.length&&Math.floor(t*3)%2)s.fill(x+tw7(show)+1,y,x+tw7(show)+4,y+6,c);n-=l.length;});
  if(done){const q=p0-QUESTION.join('').length/16;if(q>1.5){const a=fade*clamp((q-1.5)/0.8,0,1)*(0.55+0.45*Math.cos((q-1.5)*2.2)),c2=[214,180,96],l='Candela nuova, 2,99 al mese';
    glyphs7(l,(px,py)=>{const j=(py*W+px)*3;out[j]=out[j]*(1-a)+c2[0]*a;out[j+1]=out[j+1]*(1-a)+c2[1]*a;out[j+2]=out[j+2]*(1-a)+c2[2]*a;},Math.round(90-tw7(l)/2),340);S.deadReady=true;}}}
