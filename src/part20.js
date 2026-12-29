
// ---------- the board is in the same room: lit by the candle from the lower left, dark when it is out ----------
{const _rb=renderBoard;renderBoard=function(t,out){_rb(t,out);const lit=S.life>0?flameFlicker(t):0,LV=[0.30,0.46,0.62,0.80,0.98];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=Math.hypot(x+30,(y-430)*0.85),L=0.16+lit*Math.max(0,1-d/470)*1.05;
    const k=LV[clamp(Math.floor(L*4.2+bay(x,y)-0.3),0,4)],j=(y*W+x)*3;out[j]*=k*1.04;out[j+1]*=k*0.95;out[j+2]*=k*0.8;}};}
