
// ---------- back at the bottom left, in the hint band, at the height of the text ----------
// The band and "‹ Indietro" as Diego liked them; when a hint is shown, Indietro sits at the middle of its lines
// and the hint is centred in the room that is left on the right, so they never overlap.
const BKP={y:H-16,shown:false};
function backRect(){if(BKV==='G')return [0,176,16,214];return [3,BKP.y-4,52,BKP.y+10];}
backTab=function(){};
hitBack=(x,y)=>{if(!backVisible())return false;const [x0,y0,x1,y1]=backRect();return x<=x1+(BKV==='G'?14:8)&&y>=y0-(BKV==='G'?14:8)&&y<=y1+(BKV==='G'?14:8);};
const BKV=(new URLSearchParams(location.search).get('indietro')||LS('indietro','A')).toUpperCase();
function hintFx(out,t){const txt=hintText(t);if(txt!==TH.txt){TH.txt=txt;TH.t0=t;}
  BK.a+=((backVisible()?1:0)-BK.a)*0.25;
  const a=TH.txt?clamp((t-TH.t0-0.5)/0.5,0,1):0;if(a<=0&&BK.a<0.02)return;
  const v=BKV,mb=S.view==='pc'&&S.pc==='on'?17:0,bkG=v==='G'&&BK.a>0.02,bk=BK.a>0.02&&v!=='G';
  const side=v==='E'&&bk,cx=side?116:90,ww=side?116:150,lines=a>0?wrap7(TH.txt,ww):[];
  // where the back row and the hint lines sit, for each variant
  const rowH=v==='D'?16:v==='B'?12:14,backRow=bk&&!side?rowH:0,bottom=H-mb-(v==='D'?4:8);
  const y0=bottom-backRow-lines.length*11+(backRow?(v==='F'?4:2):2);
  if(side)BKP.y=lines.length?Math.round(y0+(lines.length*11-2)/2-4):bottom-9;else BKP.y=bottom-(v==='D'?12:9);
  const top=lines.length?y0-14:(bk?BKP.y-16:H),st=Math.max(a,bk?BK.a:0)*0.85;
  if(bkG){const b=BK.a;for(let y=160;y<=230;y++)for(let x=0;x<34;x++){const d=Math.hypot(x/30,(y-195)/34),k=clamp((1-d)*1.6,0,1)*0.85*b;if(bay(x,y)<k){const j=(y*W+x)*3;out[j]*=0.22;out[j+1]*=0.22;out[j+2]*=0.22;}}
    const c=[246,236,210];for(let i=0;i<5;i++)for(const dx of [0,1]){for(const yy of [195-i,195+i]){const px=5+i+dx,j=(yy*W+px)*3;out[j]=out[j]*(1-b)+c[0]*b;out[j+1]=out[j+1]*(1-b)+c[1]*b;out[j+2]=out[j+2]*(1-b)+c[2]*b;}}}
  for(let y=Math.max(0,top);y<H-mb;y++){const k=clamp((y-top)/14,0,1)*st;for(let x=0;x<W;x++)if(bay(x,y)<k){const j=(y*W+x)*3;out[j]*=0.22;out[j+1]*=0.22;out[j+2]*=0.22;}}
  const c=[246,236,210],put=(px,py,al,cc)=>{cc=cc||c;if(px<0||px>=W||py<0||py>=H)return;const j=(py*W+px)*3;out[j]=out[j]*(1-al)+cc[0]*al;out[j+1]=out[j+1]*(1-al)+cc[1]*al;out[j+2]=out[j+2]*(1-al)+cc[2]*al;};
  const al=a*(0.6+0.4*(0.5+0.5*Math.cos((t-TH.t0-0.5)*2.2)));
  lines.forEach((l,i)=>glyphs7(l,(px,py)=>put(px,py,al),Math.round(cx-tw7(l)/2),y0+i*11));
  if(!bk)return;const by=BKP.y,b=BK.a;
  if(v==='D'){for(let x=0;x<W;x++)if(x%2===0)put(x,by-5,0.35*b);}
  if(v==='C'){const w=tw7('Indietro')+18,x0=3,y1=by+11;for(let y=by-3;y<=y1;y++)for(let x=x0;x<x0+w;x++){const edge=y===by-3||y===y1||x===x0||x===x0+w-1;put(x,y,edge?0.55*b:0.12*b);}}
  const bx=v==='B'?Math.round(90-(tw7('Indietro')+9)/2):(v==='C'?7:6),dim=v==='B'?0.7:1;
  for(let i=0;i<4;i++){put(bx+1+i,by+3-i,b*dim);put(bx+1+i,by+3+i,b*dim);put(bx+2+i,by+3-i,b*dim);put(bx+2+i,by+3+i,b*dim);}
  glyphs7('Indietro',(px,py)=>put(px,py,b*dim),bx+9,by);}
// the hint about going back speaks about Indietro again
{const _ht=hintText;hintText=function(t){const r=_ht(t);return r&&r.indexOf('linguetta a sinistra')>=0?'Indietro ti riporta alla stanza':r;};}
{const _hf=handFx;handFx=function(out,t){if(TH.txt&&TH.txt.indexOf('Indietro ti riporta')===0){const [x0,y0,x1,y1]=backRect(),p=(t%1.4)/1.4;ghost(out,(x0+x1)/2-6,(y0+y1)/2-2+(p<0.3?2:0),0.75);return;}_hf(out,t);};}
