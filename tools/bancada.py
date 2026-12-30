# python3 tools/bancada.py e|f arquivo.glb|prova|prova-ossos saida.jpg [contorno 0|1|2] -> folha de poses de um modelo
from navegador import chrome
import sys, asyncio, base64, subprocess, os
from playwright.async_api import async_playwright
async def main(q, arq, saida, cont='0'):
    subprocess.run(['npx','esbuild','src/bancada.js','--bundle','--format=iife','--outfile=/tmp/bancada.js','--loader:.json=json','--log-level=error'], check=True)
    url = arq if arq.startswith('prova') else 'data:model/gltf-binary;base64,' + base64.b64encode(open(arq,'rb').read()).decode()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=chrome(), args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        g = await b.new_page(); g.on('pageerror', lambda e: print('erro:', e)); g.on('console', lambda m: print('console:', m.text) if m.type == 'error' else None)
        await g.set_content('<body></body>'); await g.add_script_tag(path='/tmp/bancada.js'); r = await g.evaluate('([q,u,c])=>bancada(q,u,c)', [q, url, int(cont)]); open(saida,'wb').write(base64.b64decode(r.split(',')[1]))
        x = await g.evaluate('window.__glb||null');
        if x: open(os.path.splitext(saida)[0] + '.glb','wb').write(base64.b64decode(x))
        await b.close()
asyncio.run(main(*sys.argv[1:]))
