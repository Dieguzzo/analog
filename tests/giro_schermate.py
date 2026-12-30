"""Schermate di tutte le viste su cinque misure, in tests/shots/.

Ora, caso e rete sono finti, quindi due giri sullo stesso codice danno immagini identiche.
Confronto con quelle di partenza: diff -rq tests/shots tests/riferimento
"""
import asyncio,json,os,pathlib
from playwright.async_api import async_playwright
QUI=pathlib.Path(__file__).resolve().parent
PAGE=QUI.parent.joinpath('prototipo','index.html').as_uri()+'?ora=notte'
SHOTS=QUI/'shots'
CHROME=os.environ.get('CHROME')  # path to Chrome/Chromium, optional
VP=[('s22',360,780),('corto',360,640),('largo',412,915),('tablet',768,1024),('desktop',1440,900)]
COMPLETE=('s22','corto','desktop')
# Orologio finto: il tempo della pagina va avanti solo quando il test chiama __avanza(ms).
FERMO='''(()=>{
let t=0,n=0,seme=12345;const T0=new Date(2026,11,29,21,0,0).getTime(),VeroDate=Date,pausa=window.setTimeout.bind(window),timer=new Map();let raf=new Map();
window.Date=class extends VeroDate{constructor(...a){if(a.length)super(...a);else super(T0+t);}static now(){return T0+t;}};
performance.now=()=>t;
navigator.getBattery=()=>Promise.resolve({level:.8,charging:false,addEventListener(){}});
Math.random=()=>{seme=(seme*1103515245+12345)%2147483648;return seme/2147483648;};
window.setTimeout=(f,ms=0,...a)=>{timer.set(++n,{f,a,q:t+Math.max(0,+ms||0)});return n;};
window.setInterval=(f,ms=0,...a)=>{const p=Math.max(1,+ms||0);timer.set(++n,{f,a,q:t+p,p});return n;};
window.clearTimeout=window.clearInterval=id=>{timer.delete(id);};
window.requestAnimationFrame=f=>{raf.set(++n,f);return n;};
window.cancelAnimationFrame=id=>{raf.delete(id);};
window.__avanza=async ms=>{const fine=t+ms;let i=0;
  while(t<fine){t=Math.min(fine,t+1000/60);
    for(const [id,o] of [...timer].filter(([,o])=>o.q<=t).sort((a,b)=>a[1].q-b[1].q||a[0]-b[0])){if(!timer.has(id))continue;if(o.p)o.q+=o.p;else timer.delete(id);o.f(...o.a);}
    const r=raf;raf=new Map();for(const f of r.values())f(t);
    if(++i%10===0)await new Promise(k=>pausa(k,0));}
  await new Promise(k=>pausa(k,30));};
})()'''
async def pagina(b,w,h,errs):
    pg=await b.new_page(viewport={'width':w,'height':h},locale='en-US',timezone_id='Europe/Rome')
    await pg.route(lambda u:u.startswith('http'),lambda r:r.abort())
    pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.on('console',lambda m:errs.append('console:'+m.text[:160]) if m.type=='error' and 'ERR_FAILED' not in m.text else None)
    return pg
async def giro(b,name,w,h,rep):
    errs=[]; pg=await pagina(b,w,h,errs)
    await pg.add_init_script(FERMO); await pg.goto(PAGE); await pg.wait_for_timeout(300)
    avanza=lambda ms:pg.evaluate(f'__avanza({ms})')
    foto=lambda n:pg.screenshot(path=str(SHOTS/f'{name}_{n}.png'))
    await avanza(700); await foto('00_intro')
    await avanza(3500); await foto('01_porta')
    if name in COMPLETE:
        rep[name+'_ids']=await pg.evaluate("(()=>{__S.introT=-99;__S.view='room';goRoom();const o={};for(let y=20;y<380;y+=3)for(let x=0;x<300;x+=3){const id=hitRoom(x,y);if(id&&!o[id])o[id]=[x,y];}return o;})()")
        await avanza(1500)
        for cx in (0,60,120):
            await pg.evaluate(f'__S.camX={cx}'); await avanza(500); await foto(f'02_stanza_{cx}')
        for v in ['music','pc','clock','board','hourglass']:
            await pg.evaluate('goRoom()'); await avanza(900)
            await pg.evaluate(f"goView('{v}')"); await avanza(1600); await foto(f'03_{v}')
    rep[name+'_errors']=errs; await pg.close()
async def tempi(b,name,w,h,rep):  # fluidità nella stanza, con l'orologio vero
    errs=[]; pg=await pagina(b,w,h,errs)
    await pg.goto(PAGE); await pg.wait_for_timeout(700)
    await pg.evaluate("(()=>{__S.introT=-99;__S.view='room';goRoom();})()"); await pg.wait_for_timeout(1200)
    rep[name+'_frame_ms_med_p90_max']=await pg.evaluate("new Promise(r=>{const a=[];let l=performance.now();function f(t){a.push(t-l);l=t;if(a.length<120)requestAnimationFrame(f);else{a.sort((x,y)=>x-y);r([a[60],a[108],a[119]]);}}requestAnimationFrame(f);})")
    rep[name+'_errors']+=errs; await pg.close()
async def main():
    SHOTS.mkdir(exist_ok=True)
    async with async_playwright() as p:
        b=await p.chromium.launch(**({'executable_path':CHROME} if CHROME else {}),args=['--no-sandbox'])
        rep={}
        await asyncio.gather(*(giro(b,*v,rep) for v in VP))
        for v in VP:
            if v[0] in COMPLETE: await tempi(b,*v,rep)
        print(json.dumps(rep,indent=0)); await b.close()
asyncio.run(main())
