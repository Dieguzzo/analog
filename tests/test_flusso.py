import os,pathlib
PAGE=pathlib.Path(__file__).resolve().parent.parent.joinpath('prototipo','index.html').as_uri()
CHROME=os.environ.get('CHROME')  # path to Chrome/Chromium, optional
import asyncio
from playwright.async_api import async_playwright
errs=[]
ok=lambda c,m: print(('OK  ' if c else 'FAIL'),m,flush=True)
async def mano(b):  # a page and the finger that touches it, in canvas pixels
    pg=await b.new_page(viewport={'width':390,'height':844}); pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(''+PAGE+''); await pg.wait_for_timeout(800)
    L,T,k=await pg.evaluate('(()=>{const r=document.getElementById("c").getBoundingClientRect();return [r.left,r.top,r.width/180]})()')
    X=lambda x:L+x*k; Y=lambda y:T+y*k
    async def tap(x,y,hold=60):
        await pg.mouse.move(X(x),Y(y)); await pg.mouse.down(); await pg.wait_for_timeout(hold); await pg.mouse.up(); await pg.wait_for_timeout(80)
    async def drag(x0,y0,x1,y1,steps=10):
        await pg.mouse.move(X(x0),Y(y0)); await pg.mouse.down()
        for i in range(1,steps+1): await pg.mouse.move(X(x0+(x1-x0)*i/steps),Y(y0+(y1-y0)*i/steps)); await pg.wait_for_timeout(16)
        await pg.mouse.up(); await pg.wait_for_timeout(80)
    ev=pg.evaluate
    return pg,tap,drag,ev,X,Y
async def rituali(b):  # door, room, music, floppies, alarm
    pg,tap,drag,ev,X,Y=await mano(b)
    await drag(140,200,140,224); await pg.wait_for_timeout(1800); ok(await ev('__S.view')=='room','porta si apre')
    await drag(30,200,170,200); await pg.wait_for_timeout(700); cam=await ev('__S.camX'); ok(cam<5,'scroll a sinistra '+str(round(cam)))
    await tap(25-cam,248); await pg.wait_for_timeout(1100); ok(await ev('__S.view')=='music','entro nella musica'); await tap(90,166); await pg.wait_for_timeout(900); ok(await ev('MS.drawer')>0.95,'apro il cassetto')
    await drag(96,285,96,235); await pg.wait_for_timeout(1100); ok(await ev('__MS.order[0]')==1,'sfoglio, in cima ora album 1')
    await tap(100,250); await pg.wait_for_timeout(500); ok(await ev('__MS.front')==1,'tocco, copertina in primo piano')
    await pg.mouse.move(X(100),Y(250)); await pg.mouse.down(); await pg.wait_for_timeout(800); await pg.mouse.up(); ok(await ev('!!__MS.win'),'pressione lunga apre la finestra')
    await pg.wait_for_timeout(250); await tap(90,350); ok(await ev('!!__MS.win') and not await ev('backVisible()'),'la finestra resta se tocchi fuori, c\'è solo la X')
    r=await ev('cwRect()'); await tap(r[2]-8,r[1]+8); await pg.wait_for_timeout(300); ok(not await ev('!!__MS.win') and await ev("hi.style.display")=='none','la X chiude la finestra anche mentre la copertina arriva')
    await tap(100,250); await pg.wait_for_timeout(300); ok(await ev('__MS.open')==1,'tocco, la custodia si apre')
    await ev('(()=>{dustMask(MS.open).fill(0);MS.dust[MS.open]=0;return 1})()')
    await drag(90,258,90,76,14); await pg.wait_for_timeout(600); ok(await ev('__MS.inDisc')==1 and await ev('__S.playing'),'CD nel Discman, suona')
    await tap(50,133); await pg.wait_for_timeout(300); ok(not await ev('__S.playing'),'pausa')
    await tap(50,133); await tap(82,133); ok(await ev('__PL.track')==1,'traccia successiva')
    await tap(66,133); await pg.wait_for_timeout(800); ok(await ev('__MS.inDisc') is None,'espelli')
    await tap(*(await ev('(()=>{const r=backRect();return [(r[0]+r[2])/2,(r[1]+r[3])/2]})()'))); await pg.wait_for_timeout(1100); ok(await ev('__S.view')=='room','torna alla stanza dal Discman')
    cam=await ev('__S.camX'); await tap(40-cam,110); await pg.wait_for_timeout(600); cam=await ev('__S.camX'); await tap(26-cam,110); await pg.wait_for_timeout(1100); ok(await ev('FL.open')==True,'mensola tira fuori i floppy'); await tap(90,175); await pg.wait_for_timeout(1000); w=await ev("[FL.ins.st,TH.txt]"); await drag(90,300,90,286); await pg.wait_for_timeout(500)
    ok(w==['wait','Spingi il floppy nella fessura'] and await ev("FL.ins.st==='wait'&&FL.ins.v<.1"),'floppy, aspetta la spinta e a meta torna indietro'); await tap(*(await ev('(()=>{const r=backRect();return [(r[0]+r[2])/2,(r[1]+r[3])/2]})()'))); await pg.wait_for_timeout(700); ok(await ev("FL.open&&!FL.ins&&__S.view==='room'"),'floppy, Indietro lo riprende in mano')
    await tap(90,175); await pg.wait_for_timeout(1000); await ev("S.pc='off'"); await drag(90,300,90,262); await pg.wait_for_timeout(2300); ok(await ev("FL.ins.st==='off'&&__S.view==='room'&&TH.txt.includes('spento')"),'floppy, a computer spento non si legge'); cam=await ev('__S.camX'); m=await ev('PCD.mid(true)'); await tap(m[0]-cam,m[1]); await pg.wait_for_timeout(300); ok(await ev("S.pc==='boot'&&!!FL.ins"),'floppy, il tasto accende il computer'); await ev("S.pc='on'"); await pg.wait_for_timeout(400); ok(await ev("FL.ins.st==='read'"),'floppy, acceso lo legge')
    await pg.wait_for_timeout(3200); ok(await ev('__S.view')=='pc','mensola, apre app sul PC')
    ok(await ev("!!PCV.out&&PCV.out.st==='gone'"),'floppy, lo schermo si chiude e parte l app'); await tap(90,150); await pg.wait_for_timeout(900); ok(await ev('PCV.app===null&&PCV.out===null&&PCV.back===null'),'torna, lo schermo si riapre')
    await tap(*(await ev('(()=>{const r=backRect();return [(r[0]+r[2])/2,(r[1]+r[3])/2]})()'))); await pg.wait_for_timeout(1100); ok(await ev('__S.view')=='room','torna alla stanza dal PC')
    await ev("__S.focus=null;__S.camX=60;__S.idle=performance.now()/1000-100"); await pg.wait_for_timeout(1200); ok(await ev('__S.view')=='door','blocco automatico dopo 90 s')
    await drag(140,200,140,224); await pg.wait_for_timeout(1800)
    cam=await ev('__S.camX'); await tap(219-cam,235); await pg.wait_for_timeout(600); cam=await ev('__S.camX'); await tap(219-cam,235); await pg.wait_for_timeout(1100)
    a0=await ev('CK.alarm'); await tap(60,230); a1=await ev('CK.alarm'); ok(a0==a1,'toccare il quadrante non sposta la sveglia')
    await pg.close()
async def negozio_pc(b):  # hourglass, shop, computer, dark
    pg,tap,drag,ev,X,Y=await mano(b)
    await ev("(()=>{S.introT=-99;S.view='room';S.trans=null})()")
    await ev("goRoom()"); await pg.wait_for_timeout(900); await ev("goView('hourglass')"); await pg.wait_for_timeout(1100)
    import math
    await pg.mouse.move(X(150),Y(173)); await pg.mouse.down()
    for i in range(1,24): await pg.mouse.move(X(90+60*math.cos(i*0.16)),Y(173+60*math.sin(i*0.16))); await pg.wait_for_timeout(16)
    await pg.mouse.up(); await pg.wait_for_timeout(1100); ok(await ev('HGL.t0!==null&&HGR.prev===0&&HGR.rest===null'),'clessidra girata, parte e torna dritta')
    # the shop: one flyer at a time, swipe and buy; what you buy does what it says
    await ev("goRoom()"); await pg.wait_for_timeout(1100); await ev("goView('board')"); await pg.wait_for_timeout(1100)
    await drag(130,200,60,200); await pg.wait_for_timeout(500); ok(await ev("OFFERS[BD.i].k")=='human' and not await ev("prem('human')"),'bacheca, strappo senza comprare')
    await drag(100,200,112,200); await pg.wait_for_timeout(200); ok(await ev("OFFERS[BD.i].k")=='human','bacheca, uno strappo a meta torna al suo posto')
    await tap(90,200); await pg.wait_for_timeout(200); ok(await ev("prem('human')"),'bacheca, tocco e compro')
    ok(not await ev("(()=>{PREM.all=true;const r=['boot','dust','wind','apps'].some(prem);delete PREM.all;return r})()"),'il negozio non toglie attrito')
    await ev("(()=>{goRoom()})()"); await pg.wait_for_timeout(1100); await ev("(()=>{S.pc='on';PCV.popup=false;goView('pc')})()"); await pg.wait_for_timeout(1500)
    # the computer: the X closes Risorse and the icon opens it again, Start opens and closes, the weather sends you to the window
    await ev("(()=>{PCV.app=null;PCV.popup=false;S.life=0.8;prepRoom(true)})()")
    await tap(163,30); await pg.wait_for_timeout(400); ok(await ev("PCV.closed&&PCV.app===null"),'la X chiude Risorse'); await tap(28,36); await pg.wait_for_timeout(400); ok(not await ev("PCV.closed"),'l icona la riapre')
    await tap(25,380); await pg.wait_for_timeout(400); ok(await ev("PCV.start"),'Start si apre'); await tap(80,await ev("SL().ry+startResults().findIndex(o=>o.fake==='METEO')*17+4")); await pg.wait_for_timeout(200); ok(await ev("!PCV.start&&PCV.app.n==='METEO'"),'Start apre il Meteo')
    await pg.wait_for_timeout(300); await tap(*(await ev("(()=>{const b=appBtn({n:'METEO'});return [(b[0]+b[2])/2,(b[1]+b[3])/2]})()"))); await pg.wait_for_timeout(1200); ok(await ev("S.view==='room'&&S.focus&&S.focus.id==='window'"),'il Meteo manda alla finestra')
    await ev("goView('pc')"); await pg.wait_for_timeout(3800); ok(not await ev("PCV.popup"),'candela alta, nessun avviso'); await ev("S.life=0.1"); await pg.wait_for_timeout(3000); ok(await ev("PCV.popup"),'candela bassa, arriva l avviso'); await tap(126,204); await pg.wait_for_timeout(3000); ok(not await ev("PCV.popup"),'avviso, una volta per candela')
    # Start with many apps: the list follows the finger, a tap opens the row you see, search still works
    await ev("(()=>{S.life=0.8;PCV.app=null;PCV.popup=false;PCV.closed=false;window.__sa=SAPPS;SAPPS=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(c=>({l:c+'app',fake:'METEO'}));PCV.start=true})()"); await pg.wait_for_timeout(500); await drag(80,250,80,130); await pg.wait_for_timeout(500)
    ok(await ev("PCV.start&&PCV.sc>90&&PCV.sc<=startMax(SL())"),'Start, la lista scorre col dito'); await ev("PCV.sv=0"); await tap(80,await ev("SL().ry+6")); await pg.wait_for_timeout(200); ok(await ev("!PCV.start&&!!PCV.app"),'Start, dopo aver scorso il tocco apre')
    ok(await ev("(()=>{PCV.q='zap';const r=startResults().length===1;PCV.q='';SAPPS=window.__sa;PCV.app=null;return r})()"),'Start, la ricerca trova')
    # in the dark: the floppies can still be taken, the shop is lit
    await ev("(()=>{PCV.app=null;S.pc='off';goRoom()})()"); await pg.wait_for_timeout(1100); await ev("(()=>{S.life=0;S.deadT=performance.now()/1000-90;S.qGone=true;prepRoom(true);flOpenOverlay()})()"); await pg.wait_for_timeout(300); ok(await ev("FL.open&&flCur()!==undefined"),'al buio, i floppy si prendono ancora')
    await ev("(()=>{FL.open=false;goView('board')})()"); await pg.wait_for_timeout(1100); ok(await ev("OFFERS[BD.i].k")=='candle','al buio, il negozio mostra la candela'); await tap(90,200); ok(await ev("S.life>0.9"),'al buio, compro la candela e torna la luce')
    await pg.close()
async def lettere(b):
    # letters on Android: any character has a shape, "Open" removes the letter only if something opened
    import json
    N=json.dumps(json.dumps([dict(key=str(i),app='App',title='Zoë 😂',time='10:00',text='“Ciao”… 25€ 🍷 Привет') for i in range(2)]))
    p2=await b.new_page(viewport={'width':390,'height':844}); p2.on('pageerror',lambda e:errs.append(str(e)))
    await p2.add_init_script("window.__O=[];window.AnalogAndroid=new Proxy({},{get:(o,k)=>k==='notifs'?()=>"+N+":k==='hasNotifAccess'?()=>true:k==='openNotif'?q=>{window.__O.push(q);return q==='1'}:()=>''});")
    await p2.goto(PAGE); await p2.wait_for_timeout(1200); ev2=p2.evaluate; await ev2("(()=>{notiRefresh();DOOR.mail=true;NOTI.i=0;tapLetter(90,250)})()")
    ok(await ev2("__O.join()==='0'&&NOTI.list.length===2&&DOOR.mail"),'lettera che non si apre, resta'); await ev2("(()=>{NOTI.i=1;tapLetter(90,250)})()"); ok(await ev2("__O.join()==='0,1'&&NOTI.list.length===1&&!DOOR.mail"),'lettera, Apri la apre')
    ok(await ev2("[...pxText('“Ciao”… 25€ 🍷🫥 Привет 東京 ñ ő 👨‍👩‍👧 🇮🇹')].every(c=>c==='?'||F7[c]!==F7['?'])&&!pxText('🫥 😂 🍷').includes('?')"),'nessun segno diventa un punto interrogativo'); await p2.close()
async def foto(b):
    # photos on Android: the first time it asks, then it shows the real count and opens the gallery
    p3=await b.new_page(viewport={'width':390,'height':844}); p3.on('pageerror',lambda e:errs.append(str(e)))
    await p3.add_init_script("window.__M={p:false,f:0,v:0};window.__R=[];window.AnalogAndroid=new Proxy({},{get:(o,k)=>k==='mediaCount'?()=>JSON.stringify(window.__M):k==='askMedia'?()=>{window.__R.push('ask')}:k==='openRole'?n=>{window.__R.push(n);return !window.__M.no}:k==='apps'||k==='notifs'?()=>'[]':()=>''});")
    await p3.goto(PAGE); await p3.wait_for_timeout(1000); ev3=p3.evaluate; await ev3("(()=>{S.introT=-99;S.view='room';S.trans=null;S.pc='on';goView('pc')})()"); await p3.wait_for_timeout(1700)
    await ev3("tapPCFull(80,PCF.row0+PCF.rowH*2+10,performance.now()/1000)"); await p3.wait_for_timeout(500); ok(await ev3("__R.join()==='ask'&&PCV.app.n==='FOTO'"),'foto, prima chiede il permesso')
    await ev3("(()=>{__M={p:true,f:2345,v:67};analogMediaChanged()})()"); ok(await ev3("__R.join()==='ask'&&['2.345 foto, 67 video','2,345 foto, 67 video'].includes(APPTXT.FOTO[0])"),'foto, numero vero nella finestra')
    # out and back: the button shuts the screen and opens the app, coming back it opens again and says how long
    P="tapPCFull(90,appBtn(PCV.app)[1]+6,performance.now()/1000)"
    await ev3(P); await p3.wait_for_timeout(900); ok(await ev3("__R.join()==='ask,FOTO'&&PCV.out.st==='gone'"),'il tasto spegne lo schermo e apre la galleria')
    await ev3("(()=>{PCV.out.at-=12*60000+500;analogBack();})()"); await p3.wait_for_timeout(200); await ev3("analogBack()"); await p3.wait_for_timeout(700); ok(await ev3("S.view==='pc'&&!PCV.out&&PCV.back.m===12&&visits({n:'FOTO'})===1"),'torno dopo 12 minuti, me lo dice e resto al PC')
    await ev3("tapPCFull(90,150,performance.now()/1000)"); await ev3("(()=>{window.__M.no=true;tapPCFull(80,PCF.row0+10,performance.now()/1000)})()"); await p3.wait_for_timeout(400); await ev3(P); await p3.wait_for_timeout(1500); ok(await ev3("!PCV.out&&PCV.app.fail"),'se l app non c e, lo schermo si riapre e lo dice'); await p3.close()
async def sensori(p):  # what the real phone feels: half a turn, a hand over it, breath on the microphone
    import random,wave,array,tempfile
    random.seed(2); a=0; w16=array.array('h')
    for i in range(48000*5):  # 1.5 s of room, then breath: low rumble plus hiss
        w=random.gauss(0,1); a+=(w-a)*.008; w16.append(int(max(-1,min(1,(a*4+w*.05) if i>72000 else w*.003))*32000))
    f=tempfile.mktemp('.wav'); o=wave.open(f,'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(48000); o.writeframes(w16.tobytes()); o.close()
    b=await p.chromium.launch(**({'executable_path':CHROME} if CHROME else {}),args=['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-audio-capture='+f])
    async def pagina(vista,pre=''):
        pg=await b.new_page(viewport={'width':390,'height':844}); pg.on('pageerror',lambda e:errs.append(str(e)))
        if pre: await pg.add_init_script(pre)
        await pg.goto(PAGE); await pg.wait_for_timeout(500); await pg.evaluate("v=>{S.introT=-99;S.life=.9;S.view=v;S.trans=null}",vista); return pg,pg.evaluate
    async def clessidra():
        pg,ev=await pagina('hourglass')
        r=await ev("""async()=>{let n=0;const _f=hgFlip;hgFlip=t=>{n++;_f(t)};const at=(a,ms)=>new Promise(r=>{const t0=performance.now(),a0=window.__fi||0,iv=setInterval(()=>{const k=Math.min(1,(performance.now()-t0)/ms),q=(a0+(a-a0)*k)*Math.PI/180;
            dispatchEvent(new DeviceMotionEvent('devicemotion',{accelerationIncludingGravity:{x:-Math.sin(q)*9+Math.random()-.5,y:Math.cos(q)*9+Math.random()-.5,z:3}}));if(k>=1){clearInterval(iv);window.__fi=a;r();}},16)});
            await at(0,500);await at(35,400);await at(-20,400);await at(0,300);const a=n;await at(100,600);await at(0,600);const m=n;await at(180,800);await at(180,500);const g=n;await at(0,900);await at(0,700);return [a,m,g,n,HGR.prev]}""")
        ok(r==[0,0,1,1,0],'clessidra, mezzo giro del telefono vale un timer solo '+str(r)); await pg.close()
    async def sveglia():
        pg,ev=await pagina('room',"window.__R=[];window.AnalogAndroid=new Proxy({},{get:(o,k)=>k==='watchCover'?v=>{window.__R.push(v)}:k==='dismissAlarm'?()=>{window.__R.push('stop')}:/^(apps|notifs|myAlbums)$/.test(k)?()=>'[]':k==='safeTop'?()=>0:()=>false})")
        await ev("CK.spring=1;CK.rang='prova';ringNow(performance.now()/1000)"); await pg.wait_for_timeout(2200); s=await ev("RING.t0!==null"); await ev("analogCovered()"); await pg.wait_for_timeout(300)
        ok(s and await ev("RING.t0===null&&CK.ringT===null&&__R.join()==='true,false,stop'"),'sveglia, suona finche la mano copre il telefono'); await pg.close()
    async def soffio():
        pg,ev=await pagina('music'); await ev("MS.drawer=MS.drawerTarget=1;MS.front=1;openCase();window.__L=[];(function f(){const x=BLW.fly.length?'vola':BLW.txt;if(x&&__L[__L.length-1]!==x)__L.push(x);requestAnimationFrame(f)})()"); await pg.wait_for_timeout(1700); d0=await ev("dustCov(1)")
        for i in range(20):
            await pg.wait_for_timeout(250)
            if await ev("dustCov(1)")==0: break
        ok(d0>.4 and await ev("dustCov(1)")==0,'soffio, la polvere resta col silenzio e vola via soffiando'); await pg.wait_for_timeout(200); L=await ev('__L'); ok(L[0]=='Soffia da qui' and 'Quasi' in L and L[-1]=='vola','soffio, le parole seguono la polvere '+str(L)); await pg.wait_for_timeout(1900); ok(await ev("MIC.st==='off'&&!MIC.s"),'microfono spento a disco pulito'); await pg.close()
    async def dischi():
        pg,ev=await pagina('music',"window.__C=[];window.AnalogAndroid=new Proxy({},{get:(o,k)=>k==='cover'?id=>{window.__C.push(id)}:/^(apps|notifs|myAlbums)$/.test(k)?()=>'[]':k==='safeTop'?()=>0:()=>false})")
        await ev("MS.drawer=MS.drawerTarget=1;MS.mode='flip';MS.flipT=performance.now()/1000"); await pg.wait_for_timeout(120); await ev("MS.mode='flip';MS.flipT=performance.now()/1000"); await pg.wait_for_timeout(1500)
        ok(await ev("MS.order[0]===2&&MS.off===0&&!MS.fly.length&&MS.order.length===ALB.length&&new Set(MS.order).size===ALB.length"),'due sfogli di fila, la pila resta intera')
        await ev("ALB[2].real={id:7123456789012345678,key:'7123456789012345678',art:'x',tracks:[]};MS.front=2;MS.frontT=0;MS.win={a:2,t0:performance.now()/1000}"); await pg.wait_for_timeout(1500); c=await ev("[__C.join(),HI.key]")
        await ev("(()=>{const c=document.createElement('canvas');c.width=c.height=1200;const x=c.getContext('2d');x.fillStyle='#0c0';x.fillRect(0,0,1200,1200);analogCover('7123456789012345678',c.toDataURL('image/jpeg'))})()"); await pg.wait_for_timeout(500)
        ok(c==['7123456789012345678','s3'] and await ev("HI.key==='full'&&HI.full.naturalWidth===1200&&hctx.getImageData(9,9,1,1).data[1]>190"),'copertina vera, chiesta al telefono e mostrata intera '+str(c)); await pg.close()
    async def cassetto():
        pg,ev=await pagina('music'); k=await ev("(()=>{const r=cv.getBoundingClientRect();return [r.left,r.top,r.width/W]})()"); xy=lambda x,y:(k[0]+x*k[2],k[1]+y*k[2])
        async def trascina(x,a,b):
            await pg.mouse.move(*xy(x,a)); await pg.mouse.down()
            for i in range(1,9): await pg.mouse.move(*xy(x,a+(b-a)*i/8)); await pg.wait_for_timeout(16)
            await pg.mouse.up(); await pg.wait_for_timeout(900)
        await ev("MS.drawer=MS.drawerTarget=1"); await pg.wait_for_timeout(300); o=await ev("MS.order[0]"); await trascina(90,310,190); a=await ev("[MS.drawer,MS.order[0],MS.front]")
        await pg.mouse.click(*xy(90,166)); await pg.wait_for_timeout(900); c=await ev("MS.drawer"); await trascina(150,316,250); await pg.wait_for_timeout(700)
        ok(a==[0,o,None] and c==1 and await ev("MS.drawer===1&&MS.order[0]")!=o,'cassetto, si richiude spingendolo, si riapre e si sfoglia ancora')
        await ev("UI.seen.blow=true;MIC.no=true;MS.front=MS.order[0];openCase()"); await pg.wait_for_timeout(900); ok(await ev("TH.txt")=='Il CD è sporco, passaci il dito','CD sporco, il consiglio torna ogni volta')
        await ev("closeCase();MS.lid=true"); await pg.wait_for_timeout(150); q=await ev("LID.q"); await pg.wait_for_timeout(600); ok(0<=q<1 and await ev("LID.q===1&&MLT.maps.filter(Boolean).length>2"),'il coperchio del lettore gira sulla cerniera'); await pg.close()
    async def candela():
        pg,ev=await pagina('pc'); k=await ev("(()=>{const r=cv.getBoundingClientRect();return [r.left,r.top,r.width/W]})()"); tap=lambda x,y:pg.mouse.click(k[0]+x*k[2],k[1]+y*k[2])
        await ev("S.pc='on';S.life=.4;PCV.popup=false;PCV.told=true"); await pg.wait_for_timeout(900); y=await ev("PCF.task+12"); await tap(132,y); await pg.wait_for_timeout(300); a=await ev("!!CND.open&&S.life<.41")
        await tap(110,await ev("(CNK[1]+CNK[3])/2")); await pg.wait_for_timeout(400); m=await ev("cndLife(performance.now()/1000)"); await pg.wait_for_timeout(3200)
        ok(a and .4<m<1 and await ev("S.life>.95&&CND.open===false&&startKeys().every(i=>i.k!=='ren')"),'candela del PC, fumetto, si riaccende crescendo e si chiude da sola'); await pg.close()
    async def aggiorna():
        pg,ev=await pagina('pc',"window.__U=0;window.AnalogAndroid=new Proxy({},{get:(o,k)=>k==='installUpdate'?()=>{window.__U++}:/^(apps|notifs|myAlbums)$/.test(k)?()=>'[]':k==='safeTop'?()=>0:()=>false})")
        r=await ev("(()=>{S.pc='on';PCV.popup=false;UPD.avail={available:true,version:'build 26',current:25};UPD.state='idle';PCV.upd=true;const m=b=>[(b[0]+b[2])/2,(b[1]+b[3])/2],t=performance.now()/1000;tapUpd(...m(AGG),t);const a=[UPD.state,__U];tapUpd(...m(AGL),t);a.push(PCV.upd);UPD.state='error';tapUpd(...m(AGL),t);a.push(PCV.upd);UPD.state='idle';return a})()")
        ok(r==['down',1,True,False],'aggiornamento, un tasto scarica una volta sola e l altro chiude '+str(r)); await pg.close()
    async def urti():
        pg,ev=await pagina('music'); await ev("MS.drawer=MS.drawerTarget=1"); await pg.wait_for_timeout(300)
        await ev("new Promise(r=>{let i=0;const iv=setInterval(()=>{cdShake(Math.sin(i*.35)*19,1);if(++i>50){clearInterval(iv);r()}},16)})"); await pg.wait_for_timeout(900); g=lambda:ev("Object.values(CDP.m).filter(Boolean).map(c=>[c.x,c.y,c.r])"); a=await g(); await pg.wait_for_timeout(600)
        ok(any(abs(c[0])+abs(c[2])>.1 for c in a) and all(abs(c[0])<25 for c in a) and all(abs(x-y)<.02 for c,d in zip(a,await g()) for x,y in zip(c,d)),'CD scossi, restano in disordine, fermi e dentro il cassetto'); await pg.close()
    await asyncio.gather(clessidra(),sveglia(),soffio(),dischi(),cassetto(),candela(),aggiorna(),urti()); await b.close(); os.remove(f)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**({'executable_path':CHROME} if CHROME else {}),args=['--no-sandbox'])
        await asyncio.gather(rituali(b),negozio_pc(b),lettere(b),foto(b),sensori(p))  # independent parts, at the same time
        print('errors',errs[:5]); await b.close()
asyncio.run(main())
