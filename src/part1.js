const LS=(k,d)=>{try{const v=localStorage.getItem('analog.'+k);return v===null?d:v;}catch(e){return d;}};
'use strict';
const W=180,H=390,RW_=300;
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
const IMG=ctx.createImageData(W,H),PX=IMG.data;
const BUF=new Float32Array(W*H*3);
const BA=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16);
const bay=(x,y)=>BA[(y&3)*4+(x&3)];
const DARK=[12,10,14],WW=[255,236,200];
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const ease=t=>0.5-0.5*Math.cos(Math.PI*clamp(t,0,1));
function ramp(b,cold){const out=[];for(const t of [0,.2,.4,.62,.82,1]){let c;
  if(t<=.62)c=DARK.map((d,i)=>d+(b[i]-d)*(t/.62));else c=b.map((v,i)=>v+(WW[i]*v/255*1.25-v)*((t-.62)/.38));
  c=c.map(v=>clamp(v,0,255));
  if(cold&&t>0){const l=(c[0]+c[1]+c[2])/3;c=[c[0]*.45+.55*l*.62,c[1]*.45+l*.62,c[2]*.45+1.15*l*.62].map(v=>clamp(v,0,255));}
  out.push(c.map(Math.round));}return out;}
const MAT={64:[206,188,122],12:[20,20,24],1:[92,70,58],2:[80,60,52],3:[118,78,46],4:[150,50,44],5:[52,86,120],6:[190,160,70],7:[70,120,70],8:[150,98,58],9:[104,64,38],10:[206,190,156],11:[70,64,58],13:[196,180,146],14:[232,222,196],15:[196,150,60],16:[178,44,36],17:[236,226,196],18:[40,34,34],19:[70,44,30],21:[110,160,210],22:[90,150,60],23:[225,215,190],24:[24,30,60],
 30:[186,186,180],31:[46,44,50],32:[198,202,210],34:[170,120,196],35:[110,186,198],36:[222,200,120],37:[196,86,52],38:[52,120,124],39:[120,140,150],41:[222,216,202],42:[60,60,66],43:[150,152,150],44:[64,52,48],45:[40,30,28],46:[150,110,70],47:[150,170,176],48:[214,180,110]};
MAT[50]=[150,50,44];MAT[51]=[52,86,120];const RW={},RC={};for(const k in MAT){RW[k]=ramp(MAT[k]);RC[k]=ramp(MAT[k],true);}
// palette for quantizing album art
const PAL=[];for(const k in RW)for(const c of RW[k])PAL.push(c);
function nearest(r,g,b){let bi=0,bd=1e9;for(let i=0;i<PAL.length;i++){const p=PAL[i],d=(p[0]-r)**2*0.3+(p[1]-g)**2*0.59+(p[2]-b)**2*0.11;if(d<bd){bd=d;bi=i;}}return PAL[bi];}
// ---------- font (placeholder 3x5, will be replaced by the Analog font) ----------
const G={'A':'010101111101101','B':'110101110101110','C':'011100100100011','D':'110101101101110','E':'111100110100111','F':'111100110100100','G':'011100101101011','H':'101101111101101','I':'111010010010111','J':'001001001101010','K':'101101110101101','L':'100100100100111','M':'101111111101101','N':'110101101101101','O':'010101101101010','P':'110101110100100','Q':'010101101110011','R':'110101110101101','S':'011100010001110','T':'111010010010010','U':'101101101101111','V':'101101101101010','W':'101101111111101','X':'101101010101101','Y':'101101010010010','Z':'111001010100111','0':'111101101101111','1':'010110010010111','2':'110001010100111','3':'110001010001110','4':'101101111001001','5':'111100110001110','6':'011100111101111','7':'111001010010010','8':'111101111101111','9':'111101111001110',':':'000010000010000','.':'000000000000010',"'":'010010000000000','!':'010010010000010','?':'110001010000010','-':'000000111000000','%':'101001010100101',' ':'000000000000000','/':'001001010100100',',':'000000000010100','>':'100010001010100','<':'001010100010001','+':'000010111010000'};
function glyphs(s,cb,x,y){for(const ch of s.toUpperCase()){const g=G[ch]||G[' '];for(let i=0;i<15;i++)if(g[i]==='1')cb(x+i%3,y+(i/3|0));x+=4;}}
const tw=s=>s.length*4-1;
// ---------- material map ----------
class M{constructor(w,h){this.w=w;this.h=h;this.m=new Uint8Array(w*h);this.o=new Int8Array(w*h);}
 ok(x,y){return x>=0&&y>=0&&x<this.w&&y<this.h}
 set(x,y,m,o){x=Math.round(x);y=Math.round(y);if(!this.ok(x,y))return;const i=y*this.w+x;if(m!==null)this.m[i]=m;if(o!==undefined)this.o[i]=o;}
 rect(x0,y0,x1,y1,m){for(let y=Math.round(y0);y<=Math.round(y1);y++)for(let x=Math.round(x0);x<=Math.round(x1);x++)this.set(x,y,m,0);}
 orow(x0,x1,y,v){for(let x=Math.round(x0);x<=Math.round(x1);x++)this.set(x,y,null,v);}
 ocol(x,y0,y1,v){for(let y=Math.round(y0);y<=Math.round(y1);y++)this.set(x,y,null,v);}
 box(x0,y0,x1,y1,m,inset){this.rect(x0,y0,x1,y1,m);const a=inset?-1:1,b=inset?1:-2;this.orow(x0,x1,y0,a);this.ocol(x0,y0,y1,a);this.orow(x0,x1,y1,b);this.ocol(x1,y0,y1,b);}
 ell(x0,y0,x1,y1,m,rim=true){const cx=(x0+x1)/2,cy=(y0+y1)/2,rx=(x1-x0)/2+.5,ry=(y1-y0)/2+.5;
  for(let y=Math.floor(y0);y<=Math.ceil(y1);y++)for(let x=Math.floor(x0);x<=Math.ceil(x1);x++){const d=((x-cx)/rx)**2+((y-cy)/ry)**2;
   if(d<=1){let o=0;if(rim&&d>0.78){o=((x-cx)+(y-cy)<0)?1:-1;}this.set(x,y,m,o);}}}
 line(x0,y0,x1,y1,m){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy;
  for(;;){this.set(x0,y0,m,0);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx;}if(e2<=dx){e+=dx;y0+=sy;}}}
 text(x,y,s,m){glyphs(s,(a,b)=>this.set(a,b,m,0),x,y);}
}
// ---------- generic lighting into RGB ----------
function litInto(map,lights,amb,out,ox=0,oy=0,ow=W){ // out: Float32 RGB with width ow
  for(let y=0;y<map.h;y++)for(let x=0;x<map.w;x++){const i=y*map.w+x,m=map.m[i];const j=((y+oy)*ow+(x+ox))*3;
   if(!m){out[j]=DARK[0];out[j+1]=DARK[1];out[j+2]=DARK[2];continue;}
   let L=amb;for(const l of lights){const d=Math.hypot(x+ox-l[0],y+oy-l[1]);L+=l[2]/(1+(d/l[3])**2);}
   let lv=Math.floor(L*4.2+map.o[i]*0.9+bay(x+ox,y+oy));lv=clamp(lv,0,5);if(L*4.2<0.25)lv=0;const c=RW[m][lv];out[j]=c[0];out[j+1]=c[1];out[j+2]=c[2];}}
