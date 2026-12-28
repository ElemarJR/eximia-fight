# python3 tools/memoria.py [partidas] -> joga partidas seguidas no navegador e mede a memória depois de cada uma
import sys, asyncio
from playwright.async_api import async_playwright
from pathlib import Path
PAGINA = (Path(__file__).resolve().parent.parent / 'jogar' / 'index.html').as_uri()
async def main(n=20):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--js-flags=--expose-gc','--enable-precise-memory-info'])
        g = await b.new_page(viewport={'width': 320, 'height': 180}); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.on('console', lambda m: er.append(m.text) if m.type == 'error' else None)
        await g.goto(PAGINA); await g.wait_for_timeout(2500); print('| Partida | Memória do JavaScript | Geometrias | Texturas | Resultado |\n|---|---|---|---|---|', flush=True)
        for i in range(n):
            r = await g.evaluate("""async(i)=>{ window.__parado=true; window.__agente=true; if(i) document.querySelector('#fim [data-f=revanche]').click(); else fight.comecar('pleno',1000); fight.usarRobo('equilibrado',i+1); let k=0; while(fight.modo().modo==='luta'&&k++<4000) { fight.correr(500); if(k%20===0) await new Promise(r=>setTimeout(r)); } gc(); await new Promise(r=>setTimeout(r,50)); gc(); const m=fight.cena.r.info.memory; return [(performance.memory.usedJSHeapSize/1048576).toFixed(1),m.geometries,m.textures,document.querySelector('#ftit').textContent]; }""", i)
            print(f'| {i+1} | {r[0]} MB | {r[1]} | {r[2]} | {r[3]} |', flush=True)
        print('\nErros no console:', er); await b.close()
asyncio.run(main(*map(int, sys.argv[1:])))
