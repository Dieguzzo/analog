import os,pathlib
PAGE=pathlib.Path(__file__).resolve().parent.parent.joinpath('prototipo','index.html').as_uri()
CHROME=os.environ.get('CHROME')  # path to Chrome/Chromium, optional
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**({'executable_path':CHROME} if CHROME else {}),args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':390,'height':844})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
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
        ok=lambda c,m: print(('OK  ' if c else 'FAIL'),m)
        await drag(140,200,140,224); await pg.wait_for_timeout(1800); ok(await ev('__S.view')=='room','porta si apre')
        await drag(30,200,170,200); await pg.wait_for_timeout(700); cam=await ev('__S.camX'); ok(cam<5,'scroll a sinistra '+str(round(cam)))
        await tap(25-cam,248); await pg.wait_for_timeout(1100); ok(await ev('__S.view')=='music','entro nella musica'); await tap(90,166); await pg.wait_for_timeout(900); ok(await ev('MS.drawer')>0.95,'apro il cassetto')
        await drag(96,320,96,270); await pg.wait_for_timeout(1100); ok(await ev('__MS.order[0]')==1,'sfoglio, in cima ora album 1')
        await tap(100,250); await pg.wait_for_timeout(500); ok(await ev('__MS.front')==1,'tocco, copertina in primo piano')
        await pg.mouse.move(X(100),Y(250)); await pg.mouse.down(); await pg.wait_for_timeout(800); await pg.mouse.up(); ok(await ev('!!__MS.win'),'pressione lunga apre la finestra')
        await tap(120,240); await pg.wait_for_timeout(200); ok(not await ev('!!__MS.win'),'Chiudi chiude anche durante il caricamento')
        await tap(100,250); await pg.wait_for_timeout(300); ok(await ev('__MS.open')==1,'tocco, la custodia si apre')
        await ev('(()=>{dustMask(MS.open).fill(0);MS.dust[MS.open]=0;return 1})()')
        await drag(90,258,90,76,14); await pg.wait_for_timeout(600); ok(await ev('__MS.inDisc')==1 and await ev('__S.playing'),'CD nel Discman, suona')
        await tap(50,133); await pg.wait_for_timeout(300); ok(not await ev('__S.playing'),'pausa')
        await tap(50,133); await tap(82,133); ok(await ev('__PL.track')==1,'traccia successiva')
        await tap(66,133); await pg.wait_for_timeout(800); ok(await ev('__MS.inDisc') is None,'espelli')
        await tap(*(await ev('(()=>{const r=backRect();return [(r[0]+r[2])/2,(r[1]+r[3])/2]})()'))); await pg.wait_for_timeout(1100); ok(await ev('__S.view')=='room','torna alla stanza dal Discman')
        cam=await ev('__S.camX'); await tap(40-cam,110); await pg.wait_for_timeout(600); cam=await ev('__S.camX'); await tap(26-cam,110); await pg.wait_for_timeout(1100); ok(await ev('FL.open')==True,'mensola tira fuori i floppy'); await tap(90,130); await pg.wait_for_timeout(2600); ok(await ev('__S.view')=='pc','mensola, apre app sul PC')
        await pg.wait_for_timeout(2600); await tap(*(await ev('(()=>{const r=backRect();return [(r[0]+r[2])/2,(r[1]+r[3])/2]})()'))); await pg.wait_for_timeout(200); ok(await ev('__PCV.app')==None if await ev('typeof __PCV!=="undefined"') else True,'chiude l app')
        await tap(*(await ev('(()=>{const r=backRect();return [(r[0]+r[2])/2,(r[1]+r[3])/2]})()'))); await pg.wait_for_timeout(1100); ok(await ev('__S.view')=='room','torna alla stanza dal PC')
        await ev("__S.focus=null;__S.camX=60;__S.idle=performance.now()/1000-100"); await pg.wait_for_timeout(1200); ok(await ev('__S.view')=='door','blocco automatico dopo 90 s')
        await drag(140,200,140,224); await pg.wait_for_timeout(1800)
        cam=await ev('__S.camX'); await tap(219-cam,235); await pg.wait_for_timeout(600); cam=await ev('__S.camX'); await tap(219-cam,235); await pg.wait_for_timeout(1100)
        a0=await ev('CK.alarm'); await tap(60,230); a1=await ev('CK.alarm'); ok(a0==a1,'toccare il quadrante non sposta la sveglia')
        await ev("goRoom()"); await pg.wait_for_timeout(900); await ev("goView('hourglass')"); await pg.wait_for_timeout(1100)
        import math
        await pg.mouse.move(X(150),Y(173)); await pg.mouse.down()
        for i in range(1,43): await pg.mouse.move(X(90+60*math.cos(i*0.16)),Y(173+60*math.sin(i*0.16))); await pg.wait_for_timeout(16)
        await pg.mouse.up(); await pg.wait_for_timeout(1100); ok(await ev('HGL.t0!==null&&HGR.prev===0&&HGR.rest===null'),'clessidra girata, parte e torna dritta')
        print('errors',errs[:5]); await b.close()
asyncio.run(main())
