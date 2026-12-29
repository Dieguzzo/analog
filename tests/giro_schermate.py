import os,pathlib
PAGE=pathlib.Path(__file__).resolve().parent.parent.joinpath('prototipo','index.html').as_uri()
CHROME=os.environ.get('CHROME')  # path to Chrome/Chromium, optional
os.makedirs('shots',exist_ok=True)
import asyncio,json,random
from playwright.async_api import async_playwright
VP=[('s22',360,780),('corto',360,640),('largo',412,915),('tablet',768,1024),('desktop',1440,900)]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**({'executable_path':CHROME} if CHROME else {}),args=['--no-sandbox'])
        rep={}
        for name,w,h in VP:
            pg=await b.new_page(viewport={'width':w,'height':h}); errs=[]; pg.on('pageerror',lambda e,errs=errs:errs.append(str(e)[:200])); pg.on('console',lambda m,errs=errs:errs.append('console:'+m.text[:160]) if m.type=='error' else None)
            await pg.goto(''+PAGE+'?ora=notte'); await pg.wait_for_timeout(700); await pg.screenshot(path=f'shots/{name}_00_intro.png')
            await pg.wait_for_timeout(3500); await pg.screenshot(path=f'shots/{name}_01_porta.png')
            if name in ('s22','corto','desktop'):
                ids=await pg.evaluate("(()=>{__S.introT=-99;__S.view='room';goRoom();const o={};for(let y=20;y<380;y+=3)for(let x=0;x<300;x+=3){const id=hitRoom(x,y);if(id&&!o[id])o[id]=[x,y];}return o;})()")
                await pg.wait_for_timeout(1500)
                for cx in (0,60,120):
                    await pg.evaluate(f"__S.camX={cx}"); await pg.wait_for_timeout(500); await pg.screenshot(path=f'shots/{name}_02_stanza_{cx}.png')
                rep[name+'_ids']=ids
                for v in ['music','pc','clock','board','hourglass']:
                    await pg.evaluate(f"goRoom()"); await pg.wait_for_timeout(900)
                    await pg.evaluate(f"goView('{v}')"); await pg.wait_for_timeout(1600); await pg.screenshot(path=f'shots/{name}_03_{v}.png')
                # frame timing in the room
                await pg.evaluate("goRoom()"); await pg.wait_for_timeout(1200)
                ft=await pg.evaluate("new Promise(r=>{const a=[];let l=performance.now();function f(t){a.push(t-l);l=t;if(a.length<120)requestAnimationFrame(f);else{a.sort((x,y)=>x-y);r([a[60],a[108],a[119]]);}}requestAnimationFrame(f);})")
                rep[name+'_frame_ms_med_p90_max']=ft
            rep[name+'_errors']=errs
            await pg.close()
        print(json.dumps(rep,indent=0)); await b.close()
asyncio.run(main())
