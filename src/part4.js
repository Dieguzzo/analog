// ---------- albums (invented) ----------
const ALB=[
 {t:"MARE D'INVERNO",t7:"Mare d'inverno",a7:'I Pomeriggi',a:'I POMERIGGI',y:1996,n:11,min:43,col:38,f:(u,v)=>{let c=v<.55?[250-80*v,150-40*v,110+60*v]:[40,60+40*(v-.55),90+50*(v-.55)];const d=Math.hypot(u-.6,v-.5);if(d<.14&&v<.55)c=[255,230,170];if(v>.55&&Math.abs(u-.6)<.08*(1-(v-.55)*2)&&((v*60)|0)%2)c=[230,170,120];return c;}},
 {t:'LATO B',t7:'Lato B',a7:'Banda Larga',a:'BANDA LARGA',y:1998,n:12,min:46,col:37,f:(u,v)=>{let c=[234,224,200];if(Math.hypot(u-.45,v-.45)<.28)c=[200,50,40];if(v>.82&&v<.88)c=[30,26,28];return c;}},
 {t:'NOTTURNO',t7:'Notturno',a7:'Ottavio Nero',a:'OTTAVIO NERO',y:1994,n:9,min:38,col:24,f:(u,v)=>{let c=[20+20*v,26+20*v,60+40*v];const s=Math.sin(u*90)*Math.sin(v*73);if(s>.985)c=[230,230,240];if(Math.hypot(u-.7,v-.25)<.1&&Math.hypot(u-.74,v-.22)>.09)c=[240,232,200];return c;}},
 {t:'FERRO E SALE',t7:'Ferro e sale',a7:'Le Rondini',a:'LE RONDINI',y:2000,n:10,min:41,col:6,f:(u,v)=>(((u+v)*6|0)%2)?[230,120,60]:[40,120,130]},
 {t:'PIANO TERRA',t7:'Piano terra',a7:'Gruppo Vela',a:'GRUPPO VELA',y:1999,n:13,min:52,col:5,f:(u,v)=>{const a=(u*4|0)+(v*4|0)*4;return [[200,80,60],[230,200,110],[60,110,150],[230,224,200],[90,150,90]][a*7%5];}},
 {t:'CORRIDOIO',t7:'Corridoio',a7:'Sergio Fumo',a:'SERGIO FUMO',y:2001,n:8,min:35,col:23,f:(u,v)=>{const x=u-.5,y=v-.5;const k=Math.max(Math.abs(x),Math.abs(y));return ((k*20|0)%2)?[220,214,198]:[70,64,70];}}];
// ---------- music scene (zenith) ----------
// real proportions, 0.85 px per mm: jewel case 142x125 mm, CD 120 mm, Discman about 127 mm
const EDGE=152,DX0=12,DX1=168,DBOT=384,CW=121,CH=106;
const DM={cx:90,cy:76,r:52};
let MB={};
// the lid turns on a hinge at the top edge: q goes from shut (0) to standing up (1). Seen from above it gets shorter, then shows its inside
function lidGeo(hy,R,q){const a=q*1.78,c=Math.cos(a),ry=Math.max(1.5,Math.abs(R*c));return {gx:R*(1+.05*Math.sin(Math.min(a,1.57))),ry,my:c>=0?hy+ry:hy-ry,c};}
function lidOn(r,cx,hy,R,q,hub){const g=lidGeo(hy,R,q),k=Math.abs(g.c),e=(rx,m,rim)=>r.ell(cx-rx,g.my-rx*k*g.ry/Math.max(1.5,R*k),cx+rx,g.my+rx*k*g.ry/Math.max(1.5,R*k),m,rim);
  r.ell(cx-g.gx,g.my-g.ry,cx+g.gx,g.my+g.ry,30);if(g.c<0)r.ell(cx-g.gx+6,g.my-g.ry+2,cx+g.gx-6,g.my+g.ry-2,39,false);if(k>.12)e(hub,g.c<0?43:39,false);
  r.box(cx-Math.round(R*.27),hy-3,cx+Math.round(R*.27),hy,43);} // the hinge, always there
// what the lid covers comes back over the disc
function lidCover(out,src,cx,hy,R,q){const g=lidGeo(hy,R,q);for(let y=Math.max(0,Math.floor(g.my-g.ry));y<=g.my+g.ry;y++)for(let x=Math.floor(cx-g.gx);x<=cx+g.gx;x++){if(x<0||x>=W||((x-cx)/(g.gx+.5))**2+((y-g.my)/(g.ry+.5))**2>1)continue;const j=(y*W+x)*3;out[j]=src[j];out[j+1]=src[j+1];out[j+2]=src[j+2];}}
const LID={o:null,t:-9,q:0};
function lidQ(open,t){if(open!==LID.o){if(LID.o!==null)LID.t=t;LID.o=open;}const p=SET.calm?1:clamp((t-LID.t)/.4,0,1),e=ease(p);return LID.q=Math.round((open?e:1-e)*10)/10;}
function discmanMap(r,cx,cy,open){
  const x0=cx-55,y0=cy-54,x1=cx+55,y1=cy+64;r.box(x0,y0,x1,y1,43);
  for(let i=0;i<3;i++)r.box(x0+9+i*16,y1-10,x0+21+i*16,y1-3,42);r.box(x1-38,y1-11,x1-6,y1-2,42,true);
  r.line(x1-6,y0,x1-6,y0-12,18);r.line(x1-6,y0-12,x1+14,y0-20,18);
  if(open){r.ell(cx-51,cy-51,cx+51,cy+51,11);r.rect(cx+8,cy-3,cx+46,cy+3,30);r.ell(cx-5,cy-5,cx+5,cy+5,43,false);}
  lidOn(r,cx,cy-52,52,+open,10);}
function musicMap(open){
  const r=new M(W,H);r.rect(0,0,W-1,H-1,44);for(let y=EDGE+6;y<H;y+=9)r.orow(0,W-1,y,-1);
  r.box(DX0,EDGE-30,DX1,DBOT,9);r.rect(DX0+5,EDGE-30,DX1-5,DBOT-7,45);
  r.box(DX0-2,DBOT-7,DX1+2,DBOT+3,9);r.box(80,DBOT+3,100,DBOT+7,15);
  r.rect(0,0,W-1,EDGE,8);for(let y=4;y<EDGE;y+=6)r.orow(0,W-1,y,((y/6|0)%2)?1:-1);
  r.rect(0,EDGE+1,W-1,EDGE+4,9);r.orow(0,W-1,EDGE+1,2);r.orow(0,W-1,EDGE+4,-2);
  discmanMap(r,DM.cx,DM.cy,open);return r;}
const MLIGHTS=[[170,20,1.0,90],[60,300,0.45,70]];
function shadeExtras(buf,map){for(let y=0;y<H;y++)for(let x=0;x<W;x++){const j=(y*W+x)*3,m=map.m[y*W+x];
  let s=(y>EDGE+4&&y<EDGE+18&&x>DX0&&x<DX1&&bay(x,y)<1-(y-EDGE-4)/14)||(m===44&&x>DX1&&x<DX1+7&&y>EDGE&&bay(x,y)<.6);
  if(s){buf[j]=buf[j]*.45+DARK[0]*.55;buf[j+1]=buf[j+1]*.45+DARK[1]*.55;buf[j+2]=buf[j+2]*.45+DARK[2]*.55;}}}
function lightAt(x,y){let L=0.14;for(const l of MLIGHTS)L+=l[2]/(1+(Math.hypot(x-l[0],y-l[1])/l[3])**2);return L;}
function caseSprite(a){ // RGBA 113x97, lit at its drawer position, art quantized to the palette
  const w=CW+1,h=CH+1,d=new Uint8ClampedArray(w*h*4),cx=30,cy=EDGE-12;
  const fr=new M(w,h);fr.box(0,0,CW,CH,39);fr.rect(1,1,3,CH-1,31);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,k=i*4;const L=lightAt(cx+x,cy+y);
    let c;const ax=x-5,ay=y-3,aw=CW-8,ah=CH-6;
    if(ax>=0&&ay>=0&&ax<=aw&&ay<=ah){const s=ALB[a].f(ax/aw,ay/ah);const k2=clamp(L*0.95,0.25,1.15);const b=(bay(x,y)-0.5)*36;c=nearest(s[0]*k2+b,s[1]*k2+b,s[2]*k2+b);}
    else{let lv=clamp(Math.floor(L*4.2+fr.o[i]*0.9+bay(x,y)),0,5);c=RW[fr.m[i]||39][lv];}
    d[k]=c[0];d[k+1]=c[1];d[k+2]=c[2];d[k+3]=255;}
  return {w,h,d};}
function discSprite(r,ang,label,dust){const s=2*r+1,d=new Uint8ClampedArray(s*s*4),rng=mulberry(7);
  const dots=[];for(let i=0;i<dust;i++){const a=rng()*6.28,rr=r*(.45+.5*rng());dots.push([Math.round(r+rr*Math.cos(a)),Math.round(r+rr*Math.sin(a))]);}
  for(let y=0;y<s;y++)for(let x=0;x<s;x++){const dx=x-r,dy=y-r,dd=Math.hypot(dx,dy),k=(y*s+x)*4;if(dd>r+.4)continue;
    let c;const L=0.75+0.35*(-(dx+dy)/(2*r));let lv=clamp(Math.floor(L*4.2+bay(x,y)),1,5);c=RW[32][lv];
    if(dd<r*.42)c=RW[label][clamp(lv,2,5)];if(dd<r*.2)c=RW[43][3];if(dd<r*.1){continue;}
    const an=Math.atan2(dy,dx)-ang;const w=((an%Math.PI)+Math.PI)%Math.PI;if(dd>r*.48&&dd<r-1&&w<0.12)c=[[170,120,196],[110,186,198],[222,200,120]][(dd|0)%3];
    if(dd>r-1.2)c=RW[32][clamp(lv-1,0,5)];
    d[k]=c[0];d[k+1]=c[1];d[k+2]=c[2];d[k+3]=255;}
  for(const [x,y] of dots){const k=(y*s+x)*4;d[k]=110;d[k+1]=108;d[k+2]=104;}
  return {w:s,h:s,d};}
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
function prepMusic(){
  const mc=musicMap(false),mo=musicMap(true);MB.closed=new Float32Array(W*H*3);MB.open=new Float32Array(W*H*3);
  litInto(mc,MLIGHTS,0.14,MB.closed);shadeExtras(MB.closed,mc);litInto(mo,MLIGHTS,0.14,MB.open);shadeExtras(MB.open,mo);
  MB.spr=ALB.map((_,i)=>caseSprite(i));MB.order=[0,1,2,3,4,5];MB.disc={};
}
function blit(buf,spr,cx,cy,sc,tilt,shadow,clipOver){
  const w=CW*sc,h=CH*sc*(1-0.16*tilt),ins=tilt*w*0.08,top=cy-h/2,sw=spr.w,sh=spr.h;
  const y0=Math.max(0,Math.floor(top)),y1=Math.min(H-1,Math.ceil(top+h));
  if(shadow){for(let y=y0;y<=y1;y++){const v=(y-top)/h,inset=ins*(1-v),l=cx-w/2+inset,r=cx+w/2-inset;for(let x=Math.max(0,Math.floor(l)+shadow);x<=Math.min(W-1,Math.ceil(r)+shadow);x++){const yy=y+shadow+2;if(yy>=H||bay(x,yy)>.7)continue;const j=(yy*W+x)*3;buf[j]=buf[j]*.45+6;buf[j+1]=buf[j+1]*.45+5;buf[j+2]=buf[j+2]*.45+7;}}}
  for(let y=y0;y<=y1;y++){const v=(y-top)/h;if(v<0||v>1)continue;if(clipOver&&OVER(0,y))continue;const inset=ins*(1-v),l=cx-w/2+inset,r=cx+w/2-inset,sy=Math.min(sh-1,Math.floor(v*sh));
    for(let x=Math.max(0,Math.floor(l));x<=Math.min(W-1,Math.ceil(r));x++){if(clipOver&&OVER(x,y))continue;const u=(x-l)/(r-l);if(u<0||u>1)continue;const sx=Math.min(sw-1,Math.floor(u*sw)),k=(sy*sw+sx)*4;if(!spr.d[k+3])continue;const j=(y*W+x)*3;buf[j]=spr.d[k];buf[j+1]=spr.d[k+1];buf[j+2]=spr.d[k+2];}}}
function blitDisc(buf,spr,cx,cy){const r=(spr.w-1)/2;for(let y=0;y<spr.h;y++)for(let x=0;x<spr.w;x++){const k=(y*spr.w+x)*4;if(!spr.d[k+3])continue;const X=Math.round(cx-r+x),Y=Math.round(cy-r+y);if(X<0||Y<0||X>=W||Y>=H)continue;const j=(Y*W+X)*3;buf[j]=spr.d[k];buf[j+1]=spr.d[k+1];buf[j+2]=spr.d[k+2];}}
const OVER=(x,y)=>y<=EDGE+4||(y>=DBOT-7&&x>=DX0-2&&x<=DX1+2);
// MS.off: how many places the pile still has to climb after a case has left it
const slot=(p)=>[90+MS.slide*(1+p*0.15),EDGE-12+(p+MS.off)*11+CH/2];
