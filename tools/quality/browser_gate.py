#!/usr/bin/env python3
"""Stoffknacker browser gate (local, needs Playwright with Chromium).
Usage: python3 tools/quality/browser_gate.py <site-root> [--chromium PATH] [--all]
Checks: no horizontal scroll and no JavaScript errors at 390 px (every page with --all, otherwise every page type),
home first and returning visit, app chapter list, practice round, exam simulation clock, explainer film, mini-quiz.
Exit 1 on any failure."""
import asyncio,sys,os,glob,re,random,threading,functools,http.server,socketserver,json
ROOT=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else '.')
CH=None
if '--chromium' in sys.argv:CH=sys.argv[sys.argv.index('--chromium')+1]
for c in ('/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',):
    if not CH and os.path.exists(c):CH=c
ALL='--all' in sys.argv
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
H=functools.partial(Q,directory=ROOT)
srv=socketserver.ThreadingTCPServer(('127.0.0.1',0),H);srv.daemon_threads=True
PORT=srv.server_address[1];threading.Thread(target=srv.serve_forever,daemon=True).start()
U=f'http://127.0.0.1:{PORT}'
def is_stub(p):return 'http-equiv="refresh"' in open(p,encoding='utf-8',errors='replace').read(3000)
pages=[os.path.relpath(p,ROOT).replace(os.sep,'/') for p in glob.glob(ROOT+'/**/index.html',recursive=True) if not os.path.relpath(p,ROOT).startswith(('tools','.github','assets')) and not is_stub(p)]
random.seed(244)
if not ALL:
    groups={}
    for p in pages:
        k='/'.join(p.split('/')[:2]) if p.count('/')>=2 else p
        groups.setdefault(k,[]).append(p)
    pages=sorted({x for v in groups.values() for x in random.sample(v,min(3,len(v)))})
FAIL=[]
async def main():
    from playwright.async_api import async_playwright
    async with async_playwright() as pw:
        b=await pw.chromium.launch(executable_path=CH) if CH else await pw.chromium.launch()
        ctx=await b.new_context(viewport={'width':390,'height':844})
        await ctx.add_init_script("localStorage.setItem('mnemika-intro-gesehen','1')")
        sem=asyncio.Semaphore(6)
        async def one(p):
            async with sem:
                pg=await ctx.new_page();errs=[]
                pg.on('pageerror',lambda e:errs.append(str(e)[:120]))
                try:
                    await pg.goto(U+'/'+p[:-10],wait_until='load',timeout=45000);await pg.wait_for_timeout(500)
                    ov=await pg.evaluate('document.documentElement.scrollWidth-innerWidth')
                    if ov>1:FAIL.append(f'horizontal scroll {ov}px on /{p[:-10]}')
                    if errs:FAIL.append(f'JS error on /{p[:-10]}: {errs[0]}')
                except Exception as e:FAIL.append(f'load failed /{p[:-10]}: {str(e)[:100]}')
                await pg.close()
        await asyncio.gather(*[one(p) for p in pages])
        # flows
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:120]))
        await pg.goto(U+'/');await pg.wait_for_timeout(2500)
        t=await pg.evaluate('document.body.innerText')
        if 'KI-Lehrfigur' not in t:FAIL.append('home: AI label for teacher characters not visible')
        await pg.evaluate("localStorage.setItem('sk-erstbesuch-v1','1')")
        await pg.goto(U+'/#learn');await pg.wait_for_timeout(3000)
        if await pg.evaluate("document.body.innerText.length")<500:FAIL.append('app #learn renders almost nothing')
        await pg.goto(U+'/#practice');await pg.wait_for_timeout(3000)
        if await pg.evaluate("document.body.innerText.length")<300:FAIL.append('app #practice renders almost nothing')
        if errs:FAIL.append('app JS error: '+errs[0])
        await pg.close()
        # exam simulation: start one subject and see the clock run
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:120]))
        await pg.goto(U+'/pruefungssimulation/');await pg.wait_for_timeout(2500)
        btn=pg.locator('#sk-sim button').first
        if not await btn.count():FAIL.append('exam simulation: no start button')
        else:
            await btn.dispatch_event('click');await pg.wait_for_timeout(1500)
            t1=await pg.evaluate("document.querySelector('#sk-sim').innerText")
            await pg.wait_for_timeout(2200)
            t2=await pg.evaluate("document.querySelector('#sk-sim').innerText")
            if t1==t2:FAIL.append('exam simulation: nothing changes after start (clock not running)')
        if errs:FAIL.append('exam simulation JS error: '+errs[0])
        await pg.close()
        # chapter page: mini-quiz answers and film mount
        chs=[p for p in glob.glob(ROOT+'/lernen/*/*/index.html') if not is_stub(p) and 'data-items=' in open(p,encoding='utf-8').read()]
        for p in random.sample(chs,min(12,len(chs))):
            u='/'+os.path.relpath(p,ROOT)[:-10]
            pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:120]))
            await pg.goto(U+u);await pg.wait_for_timeout(1200)
            if await pg.locator('#tabb-ueben').count():await pg.locator('#tabb-ueben').dispatch_event('click');await pg.wait_for_timeout(200)
            n=0
            for i in range(8):
                if await pg.locator('.sk238-mq .mq-end').count():break
                o=pg.locator('.sk238-mq .mq-o button').first
                if not await o.count():break
                await o.dispatch_event('click');await pg.wait_for_timeout(80);nx=pg.locator('.sk238-mq .mq-next')
                if await nx.count():await nx.dispatch_event('click');await pg.wait_for_timeout(80)
                n+=1
            if not await pg.locator('.sk238-mq .mq-end').count():FAIL.append(f'mini-quiz does not finish on {u} after {n} answers')
            if not await pg.locator('.skf .skf-mount').count():FAIL.append(f'no film mount on {u}')
            if errs:FAIL.append(f'JS error on {u}: {errs[0]}')
            await pg.close()
        # app lessons render real text (no letter-split text, no undefined, no internal notes)
        import json as _j
        cids=[]
        for f in glob.glob(ROOT+'/assets/content/*.json'):
            if f.endswith('manifest.json'):continue
            try:d=_j.load(open(f,encoding='utf-8'))
            except Exception:continue
            if isinstance(d,dict):cids+=[c.get('id') for c in d.get('chapters',[]) if c.get('id')]
        for cid in random.sample(cids,min(8,len(cids))):
            pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:120]))
            await pg.goto(U+'/index.html#lesson/'+cid);await pg.wait_for_timeout(3500)
            txt=await pg.evaluate("(document.querySelector('#v-read')||{}).innerText||''")
            if len(txt)<300:FAIL.append(f'app lesson {cid}: almost empty')
            if re.search(r'(?:\b\w ){8,}',txt):FAIL.append(f'app lesson {cid}: text split into single letters')
            for bad in ('undefined','[object Object]','Fachabnahme','Abnahme offen','PROVISIONAL_'):
                if bad in txt:FAIL.append(f'app lesson {cid}: shows «{bad}»')
            if errs:FAIL.append(f'app lesson {cid} JS error: {errs[0]}')
            await pg.close()
        # explainer film: German device voice speaks every cue; without a German voice the recording plays
        MOCK="""(()=>{const V=[{name:'Anna',lang:'de-DE',localService:true},{name:'Markus',lang:'de-DE',localService:true},{name:'Alice',lang:'it-IT',localService:true}];window.__sp=[];let tm=0;
Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>V,addEventListener(){},speak(u){window.__sp.push([u.text,u.lang]);tm=setTimeout(()=>u.onend&&u.onend(),25*u.text.length)},cancel(){clearTimeout(tm)}}});
window.SpeechSynthesisUtterance=function(t){this.text=t}})()"""
        films=[p for p in glob.glob(ROOT+'/lernen/*/*/index.html') if not is_stub(p) and '"audio":"ton/' in open(p,encoding='utf-8').read()]
        for p in random.sample(films,min(3,len(films))):
            u='/'+os.path.relpath(p,ROOT)[:-10]
            for mode in('voice','fallback'):
                c2=await b.new_context(viewport={'width':390,'height':844});pg=await c2.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:120]))
                mp3=[];pg.on('request',lambda r:'/ton/' in r.url and mp3.append(1))
                if mode=='voice':await pg.add_init_script(MOCK)
                await pg.goto(U+u);await pg.wait_for_timeout(900)
                st=pg.locator('.sks-start').first
                if not await st.count():FAIL.append(f'film without start button on {u}');await c2.close();continue
                await st.dispatch_event('click')
                for k in range(240):
                    await pg.wait_for_timeout(500)
                    if await pg.locator('.sks.done').count() or (mode=='fallback' and k>=6):break
                if mode=='voice':
                    n=await pg.evaluate('window.__sp.length');dev=await pg.locator('.sks-dev').count()
                    if not dev or n<3:FAIL.append(f'film on {u}: German device voice not used ({n} phrases)')
                    if mp3:FAIL.append(f'film on {u}: recording downloaded although a German device voice exists')
                    if not await pg.locator('.sks.done').count():FAIL.append(f'film on {u}: does not finish with device voice')
                else:
                    if not mp3:FAIL.append(f'film on {u}: no German device voice and the recording is not loaded')
                if errs:FAIL.append(f'film JS error on {u}: {errs[0]}')
                await c2.close()
        await b.close()
asyncio.run(main())
print(f'Stoffknacker browser gate: {len(pages)} pages at 390 px plus app, simulation, film and quiz flows')
for f in FAIL[:40]:print('  FAIL',f)
print('BROWSER GATE PASSED' if not FAIL else f'BROWSER GATE FAILED ({len(FAIL)})')
sys.exit(1 if FAIL else 0)
