# Candela, the pixel font of Analog as TrueType. Usage: python font/candela.py   (needs only Python)
# candela.json = the shapes of the app (F7 in src/font7.js and src/part31.js). One pixel = 100 units, so it is sharp at 10, 20, 30... px
import json,struct,pathlib,unicodedata,sys
D=pathlib.Path(__file__).parent; J=json.loads((D/'candela.json').read_text(encoding='utf-8')); F={}
def px(rows,top=0): return {(x,top+y) for y,r in enumerate(rows) for x,c in enumerate(r) if c=='#'}
def g(ch,txt,top=0,w=None,adv=None):
    r=txt.split('|'); w=w or max(map(len,r)); F[ch]=(px(r,top),adv or w+1)
for ch,r in J['glyphs'].items(): F[ch]=(px(r),len(r[0])+1)
F['ı']=(px(J['glyphs']['ı']),2)
# accents: small letters as in the app, capitals keep their full height and the mark goes above
M={'\u0300':'#.|.#','\u0301':'.#|#.','\u0302':'.#.|#.#','\u0303':'.#.#|#.#.','\u0308':'...|#.#','\u030a':'.#.|#.#|.#.','\u030c':'#.#|.#.','\u0304':'...|###','\u0306':'#.#|.#.','\u0307':'.|#','\u030b':'.#.#|#.#.'}
B={'\u0327':'.#|#.','\u0326':'.#|#.','\u0328':'#.|.#'}
def accent(ch):
    d=unicodedata.normalize('NFD',ch)
    if len(d)<2 or d[0] not in F: return
    p,a=F['ı' if d[0]=='i' else 'ȷ' if d[0]=='j' else d[0]]; p=set(p); w=a-1
    for m in d[1:]:
        if m in B: s=B[m].split('|'); x0=(w-2)//2; p|={(x+x0,7+y) for x,y in px(s)}; continue
        if m not in M: return
        s=M[m].split('|'); mw=len(s[0])
        if mw>w: k=(mw-w)//2; p={(x+k,y) for x,y in p}; w=mw
        top=(-3 if min(y for _,y in p)<2 else 0)-(len(s)-2)
        if d[0] in 'dtlL' and m=='\u030c': p|={(w,0),(w,1)}; w+=1; continue
        p|={(x+(w-mw)//2,top+y) for x,y in px(s)}
    F[ch]=(p,w+1)
g('ȷ','..#|..#|..#|..#|..#|..#|##.',2)
for c in list(range(0xC0,0x180))+[0x218,0x219,0x21A,0x21B,0x1E9E,0x1CD,0x1CE,0x1E8,0x1E9,0x226,0x227,0x1EF2,0x1EF3,0x1E80,0x1E81,0x1E82,0x1E83,0x1E84,0x1E85]: accent(chr(c))
g('ẞ','.###.|#...#|#..#.|#.##.|#...#|#...#|#.##.');g('Þ','#....|###..|#..#.|#..#.|###..|#....|#....');g('Ð','.###.|.#..#|.#..#|###.#|.#..#|.#..#|.###.')
g('Ħ','.#...#.|#######|.#...#.|.#####.|.#...#.|.#...#.|.#...#.');g('ħ','.#...|####.|.###.|.#..#|.#..#|.#..#|.#..#');g('Ŧ','#####|..#..|..#..|.###.|..#..|..#..|..#..');g('ŧ','.#.|.#.|###|.#.|###|.#.|..#');g('Ŋ','#...#|##..#|##..#|#.#.#|#..##|#..##|#...#|....#|..##.');g('ŋ','###.|#..#|#..#|#..#|#..#|...#|..#.',2)
# signs
sup={'0':'###|#.#|#.#|###','1':'##.|.#.|.#.|###','2':'##.|..#|.#.|###','3':'###|.##|..#|###','4':'#.#|#.#|###|..#','5':'###|##.|..#|##.','6':'#..|###|#.#|###','7':'###|..#|.#.|.#.','8':'###|#.#|###|###','9':'###|#.#|###|..#'}
for a,b,c in zip('0123456789','⁰¹²³⁴⁵⁶⁷⁸⁹','₀₁₂₃₄₅₆₇₈₉'): g(b,sup[a]); g(c,sup[a],4)
def frac(ch,a,b): p=px(sup[a].split('|'))|{(x+5,y+3) for x,y in px(sup[b].split('|'))}|{(5,0),(5,1),(4,2),(3,4),(2,5),(2,6)}; F[ch]=(p,9)
frac('½','1','2');frac('¼','1','4');frac('¾','3','4');frac('⅓','1','3');frac('⅔','2','3')
g('⁄','..#|..#|.#.|.#.|.#.|#..|#..');g('‰','##..#...|##..#...|...#....|..#.....|.#......|#..##.##|#..##.##');g('†','.#.|.#.|###|.#.|.#.|.#.|.#.');g('‡','.#.|.#.|###|.#.|###|.#.|.#.');g('¶','.####|###.#|###.#|.##.#|..#.#|..#.#|..#.#');g('′','.#|.#|#.');g('″','.#.#|.#.#|#.#.');g('¤','#...#|.###.|.#.#.|.###.|#...#',1);g('¨','#.#');g('¸','.#|#.',7);g('ˆ','.#.|#.#');g('˜','.#.#|#.#.');g('ƒ','..##|.#..|###.|.#..|.#..|.#..|#...')
g('≈','.#..#|#.##.|.....|.#..#|#.##.',1);g('≠','...#|####|.##.|####|#...',1);g('≤','..#|.#.|#..|.#.|..#|...|###');g('≥','#..|.#.|..#|.#.|#..|...|###');g('∞','.##.##.|#..#..#|#..#..#|.##.##.',2);g('√','...###|...#..|...#..|#..#..|.#.#..|.#.#..|..#...');g('π','#####|.#.#.|.#.#.|.#.#.|.#..#',2);g('Ω','.###.|#...#|#...#|#...#|.#.#.|.#.#.|##.##');g('∆','..#..|..#..|.#.#.|.#.#.|#...#|#...#|#####');g('∑','#####|.#...|..#..|...#.|..#..|.#...|#####');g('∙','##|##',3)
g('↔','.#...#.|#######|.#...#.',2);g('↕','..#..|.###.|#.#.#|..#..|#.#.#|.###.|..#..');g('↗','.####|...##|..#.#|.#..#|#....',1);g('↘','#....|.#..#|..#.#|...##|.####',1);g('↖','####.|##...|#.#..|#..#.|....#',1);g('↙','....#|#..#.|#.#..|##...|####.',1);g('↵','.....#|.....#|..#..#|.#...#|######|.#....|..#...');g('↻','.###.#|#...##|#..###|#.....|#....#|.####.',1);g('◀','...#|..##|.###|..##|...#',1);g('▷','#...|###.|#..#|###.|#...',1);g('◆','..#..|.###.|#####|.###.|..#..',1);g('◇','..#..|.#.#.|#...#|.#.#.|..#..',1);g('♦','..#..|.###.|#####|.###.|..#..',1);g('♡','.#.#.|#.#.#|#...#|.#.#.|..#..',1);g('☀','#..#..#|.#...#.|..###..|#.###.#|..###..|.#...#.|#..#..#');g('☾','..##..|.##...|##....|##....|##...#|.####.|..##..');g('☐','#######|#.....#|#.....#|#.....#|#.....#|#.....#|#######');g('☑','#######|#.....#|#....##|##..#.#|#.##..#|#.....#|#######');g('☒','#######|#.....#|#.#.#.#|#..#..#|#.#.#.#|#.....#|#######')
# blocks (8x8, they tile) and frames (as tall as the line at 130%)
def block(ch,on,w=8,top=-1,h=8): F[ch]=({(x,y+top) for y in range(h) for x in range(w) if on(x,y)},w)
block('░',lambda x,y:(x+2*(y//2))%4==0 and y%2==0);block('▒',lambda x,y:(x+y)%2==0);block('▓',lambda x,y:not((x+2*(y//2))%4==0 and y%2==0));block('█',lambda x,y:True);block('▄',lambda x,y:y>3);block('▀',lambda x,y:y<4);block('▌',lambda x,y:x<4);block('▐',lambda x,y:x>3)
def frame(ch,u,d,l,r): F[ch]=({(3,y) for y in range(-3,10) if (y<=3 and u) or (y>=3 and d)}|{(x,3) for x in range(6) if (x<=3 and l) or (x>=3 and r)},6)
for ch,k in {'─':(0,0,1,1),'│':(1,1,0,0),'┌':(0,1,0,1),'┐':(0,1,1,0),'└':(1,0,0,1),'┘':(1,0,1,0),'├':(1,1,0,1),'┤':(1,1,1,0),'┬':(0,1,1,1),'┴':(1,0,1,1),'┼':(1,1,1,1)}.items(): frame(ch,*k)
for ch,a in {' ':4,'\u00a0':4,'\u2002':5,'\u2003':10,'\u2009':2,'\u200a':1,'\u202f':2,'\u200b':0}.items(): F[ch]=(set(),a)
F['\u00ad']=F['-'];F['\u2011']=F['-'];F['∕']=F['⁄'];F['μ']=F['µ'];F['Ω']=F['Ω'];F['Δ']=F['∆']
# the l of the logo, a candle. In one colour the straight flame of the logo reads as a cross, so the first variant has a bent one.
# E001 l with the bent flame, E002 only the stem, E003 only the bent flame, E004 only the flame of the logo (E003 and E004 take no room: put them on E002 in another colour), E005 l exactly as in the logo
def candle(G,stem,bent,logo,w):
    fl=lambda r,x0:{(x-x0,y-1-len(r)) for x,y in px(r)}
    st=px([stem]*7);a=fl(bent.split('|'),1);b=fl(logo.split('|'),1); G['\ue001']=(st|a,w);G['\ue002']=(st,w);G['\ue003']=({(x-w,y) for x,y in a},0);G['\ue004']=({(x-w,y) for x,y in b},0);G['\ue005']=(st|b,w)
candle(F,'#','..#|.#.|.##|###|###|.#.','.#.|.#.|###|.#.|.#.',2)
# ---------- bold: every stroke one pixel wider, the letters with narrow counters drawn by hand ----------
HAND={'M':'##...##|###.###|#######|##.#.##|##...##|##...##|##...##','W':'##...##|##...##|##...##|##.#.##|#######|###.###|##...##','N':'##..##|###.##|###.##|######|##.###|##.###|##..##','m':'#######.|##.##.##|##.##.##|##.##.##|##.##.##','w':'##...##|##...##|##.#.##|#######|.##.##.','0':'.####.|##..##|##.###|######|###.##|##..##|.####.','&':'.###..|##.##.|##.##.|.###..|##.###|##.##.|.###.#','#':'.##.##.|#######|.##.##.|#######|.##.##.','%':'##..##|##..##|...##.|..##..|.##...|##..##|##..##','@':'.#####.|##...##|##.####|##.#.##|##.####|##.....|.#####.','"':'##.##|##.##','“':'.##.##|##.##.|.##.##','”':'##.##.|.##.##|##.##.','*':'##.##|.###.|##.##','x':'##.##|##.##|.###.|##.##|##.##','X':'##..##|##..##|.####.|..##..|.####.|##..##|##..##','k':'##...|##...|##.##|####.|###..|####.|##.##','K':'##..##|##.##.|####..|###...|####..|##.##.|##..##','$':'..##..|.#####|##.#..|.####.|..#.##|#####.|..##..','™':'###.##.##|.#..#####|.#..##.##'}
def bold():
    G={}
    for ch,(p,a) in F.items():
        o=ord(ch)
        if not p or 0xe000<o<0xe006 or 0x2500<=o<0x25a0 or o in(0x2610,0x2611,0x2612,0xa9,0xae): G[ch]=(p,a); continue
        if ch in HAND: r=HAND[ch].split('|'); G[ch]=(px(r,2 if ch in 'mwx' else 1 if ch=='#' else 0),len(r[0])+1); continue
        tight=sorted({x for x,y in p if False}|{x+1 for x,y in p if (x+1,y) not in p and (x+2,y) in p})
        q=set(); shift=lambda x:sum(1 for t in tight if t<x)
        for x,y in p:
            q.add((x+shift(x),y))
            if x in tight: q.add((x+shift(x)+1,y))
        q={(x+d,y) for x,y in q for d in(0,1)}; G[ch]=(q,a+1+len(tight))
    candle(G,'##','..#.|..#.|.##.|.###|####|####|.##.','.##.|.##.|####|.##.|.##.',3)
    return G
# ---------- outlines and tables ----------
def contours(p):
    P={(x,6-y) for x,y in p}; E={}
    for x,y in P:
        for n,a,b in (((x-1,y),(x,y),(x,y+1)),((x,y+1),(x,y+1),(x+1,y+1)),((x+1,y),(x+1,y+1),(x+1,y)),((x,y-1),(x+1,y),(x,y))):
            if n not in P: E.setdefault(a,[]).append(b)
    out=[]
    while E:
        s=min(E); c=[s]; cur=E[s].pop(0); prev=s
        if not E[s]: del E[s]
        while cur!=s:
            c.append(cur); d=(cur[0]-prev[0],cur[1]-prev[1]); L=E[cur]; R=(cur[0]+d[1],cur[1]-d[0]); n=R if R in L else L[0]; L.remove(n)
            if not L: del E[cur]
            prev,cur=cur,n
        out.append([c[i] for i in range(len(c)) if (c[i][0]-c[i-1][0],c[i][1]-c[i-1][1])!=(c[(i+1)%len(c)][0]-c[i][0],c[(i+1)%len(c)][1]-c[i][1])])
    return out
U=100
def glyf(p):
    C=contours(p)
    if not C: return b'',(0,0,0,0),0
    pts=[(x*U,y*U) for c in C for x,y in c]; xs=[a for a,_ in pts]; ys=[b for _,b in pts]; bb=(min(xs),min(ys),max(xs),max(ys)); e=-1; ends=[]
    for c in C: e+=len(c); ends.append(e)
    b=struct.pack('>hhhhh',len(C),*bb)+b''.join(struct.pack('>H',v) for v in ends)+struct.pack('>H',0)+bytes([1])*len(pts); q=(0,0); X=Y=b''
    for x,y in pts: X+=struct.pack('>h',x-q[0]); Y+=struct.pack('>h',y-q[1]); q=(x,y)
    b+=X+Y; return b+b'\0'*(-len(b)%4),bb,len(pts)
def write(path,G,fam,style,weight):
    ch=sorted(G,key=ord); L=[(px('######|#....#|#....#|#....#|#....#|#....#|######'.split('|')),7)]+[G[c] for c in ch]; T={}; data=b''; loca=[0]; mx=[]; mp=mc=0; box=[9999,9999,-9999,-9999]; full=[]
    for p,a in L:
        b,bb,n=glyf(p); data+=b; loca.append(len(data)); mx.append((a*U,bb[0])); mp=max(mp,n); mc=max(mc,len(contours(p)))
        if n: box=[min(box[0],bb[0]),min(box[1],bb[1]),max(box[2],bb[2]),max(box[3],bb[3])]; full.append((a*U,bb))
    B=weight>=700; T['glyf']=data; T['loca']=b''.join(struct.pack('>I',v) for v in loca); T['hmtx']=b''.join(struct.pack('>Hh',*m) for m in mx); n=len(L)
    T['maxp']=struct.pack('>I14H',0x10000,n,mp,mc,0,0,2,0,0,0,0,0,0,0,0)
    now=3850000000; T['head']=struct.pack('>IIIIHHqqhhhhHHhhh',0x10000,0x18000,0,0x5F0F3CF5,0xB,1000,now,now,*box,1 if B else 0,10,2,1,0)
    T['hhea']=struct.pack('>IhhhHhhhhhhhhhhhH',0x10000,1000,-300,0,max(a for a,_ in full),min(b[0] for _,b in full),min(a-b[2] for a,b in full),max(b[2] for _,b in full),1,0,0,0,0,0,0,0,n)
    T['OS/2']=struct.pack('>HhHHH11h',3,sum(m[0] for m in mx)//n,weight,5,0,650,600,0,75,650,600,0,350,100,300,0)+bytes(10)+struct.pack('>4I',0x80000007,0x3000,0,0)+b'DGZO'+struct.pack('>HHHhhhHHII',0x20 if B else 0x40,ord(ch[0]),ord(ch[-1]),800,-200,200,1000,300,1,0)+struct.pack('>hhHHH',500,700,0,32,1)
    nm=[(0,'Diego Palazzo 2026'),(1,fam),(2,style),(3,fam.replace(' ','')+'-'+style+'-1.1'),(4,fam+('' if style=='Regular' else ' '+style)),(5,'Version 1.100'),(6,fam.replace(' ','')+'-'+style),(9,'Diego Palazzo'),(10,'The pixel font of Analog. Sharp at sizes multiple of 10 px')]
    rec=b'';sto=b''
    for pid,eid,lid,enc in ((1,0,0,'latin1'),(3,1,0x409,'utf-16-be')):
        for i,s in nm: v=s.encode(enc); rec+=struct.pack('>6H',pid,eid,lid,i,len(v),len(sto)); sto+=v
    T['name']=struct.pack('>HHH',0,len(nm)*2,6+len(rec))+rec+sto; T['post']=struct.pack('>IIhhIIIII',0x30000,0,-200,100,0,0,0,0,0)
    if 'l' in ch and '\ue001' in ch: # GSUB: ss01 and salt turn l into the candle, ss02 into the one of the logo
        l=ch.index('l')+1; look=lambda c:struct.pack('>4H',1,0,1,8)+struct.pack('>4H',2,8,1,ch.index(c)+1)+struct.pack('>3H',1,1,l)
        script=struct.pack('>HH',4,0)+struct.pack('>6H',0,0xffff,3,0,1,2); sl=struct.pack('>H4sH4sH',2,b'DFLT',14,b'latn',14+len(script))+script*2
        feat=struct.pack('>H4sH4sH4sH',3,b'salt',20,b'ss01',26,b'ss02',32)+struct.pack('>9H',0,1,0,0,1,0,0,1,1); A,Bq=look('\ue001'),look('\ue005'); lk=struct.pack('>3H',2,6,6+len(A))+A+Bq
        T['GSUB']=struct.pack('>IHHH',0x10000,10,10+len(sl),10+len(sl)+len(feat))+sl+feat+lk
    seg=[]
    for i,c in enumerate(ch):
        o=ord(c)
        if seg and seg[-1][1]==o-1: seg[-1][1]=o
        else: seg.append([o,o,i+1-o])
    seg.append([0xffff,0xffff,1]); k=len(seg); e=k.bit_length()-1; f=struct.pack('>4H',k*2,2*2**e,e,k*2-2*2**e)+b''.join(struct.pack('>H',s[1]) for s in seg)+b'\0\0'+b''.join(struct.pack('>H',s[0]) for s in seg)+b''.join(struct.pack('>H',s[2]&0xffff) for s in seg)+b'\0\0'*k
    f=struct.pack('>3H',4,len(f)+6,0)+f; T['cmap']=struct.pack('>HHHHIHHI',0,2,0,3,20,3,1,20)+f
    k=len(T); e=k.bit_length()-1; off=12+16*k; cs=lambda b:sum(struct.unpack('>%dI'%((len(b)+3)//4),b+b'\0'*(-len(b)%4)))&0xffffffff; hd=b''; body=b''
    for t in sorted(T): b=T[t]; hd+=struct.pack('>4sIII',t.encode(),cs(b),off+len(body),len(b)); body+=b+b'\0'*(-len(b)%4)
    out=struct.pack('>IHHHH',0x10000,k,16*2**e,e,16*k-16*2**e)+hd+body; h=off+[sum(len(T[q])+(-len(T[q])%4) for q in sorted(T) if q<'head')][0]; out=bytearray(out); struct.pack_into('>I',out,h+8,(0xB1B0AFBA-cs(bytes(out)))&0xffffffff); path.write_bytes(out); print(path.name,n-1,'caratteri',len(out),'byte')
IC=[x.split('\n') for x in (D/'candela_icone.txt').read_text(encoding='utf-8').strip().split('\n\n')]; I={' ':(set(),6)}
for k in IC: c,_=k[0].split(' ',1); r=k[1:]; assert len(r)==11 and all(len(q)==len(r[0]) for q in r),(k[0],len(r),[len(q) for q in r]); I[c]=(px(r,-3),len(r[0])+1)
write(D/'Candela-Regular.ttf',F,'Candela','Regular',400);write(D/'Candela-Bold.ttf',bold(),'Candela','Bold',700);write(D/'CandelaIcone-Regular.ttf',I,'Candela Icone','Regular',400)
