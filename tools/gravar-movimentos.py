# python3 tools/gravar-movimentos.py personagens/elemarzinho-3d/modelo -> grava os movimentos da luta no modelo oficial: montagem/luta.json e marcador.glb
import sys, asyncio, base64, json, subprocess
from playwright.async_api import async_playwright
async def main(pasta):
    subprocess.run(['npx','esbuild','src/gravar.js','--bundle','--format=iife','--outfile=/tmp/gravar.js','--loader:.json=json','--log-level=error'], check=True)
    url = 'data:model/gltf-binary;base64,' + base64.b64encode(open(pasta + '/elemarzinho_jogo.glb','rb').read()).decode()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome'); g = await b.new_page(); g.on('pageerror', lambda e: print('erro:', e)); g.on('console', lambda m: print('console:', m.text) if m.type == 'error' else None)
        await g.set_content('<body></body>'); await g.add_script_tag(path='/tmp/gravar.js'); r = await g.evaluate('(u)=>gravar(u)', url); await b.close()
    open(pasta + '/marcador.glb','wb').write(base64.b64decode(r.pop('marcador')))
    open(pasta + '/montagem/luta.json','w').write('{"fps":30,"movimentos":{\n' + ',\n'.join(json.dumps(k) + ':' + json.dumps(v, separators=(',',':')) for k, v in r['movimentos'].items()) + '\n}}\n')
    for k, v in r['movimentos'].items(): print(f"{k:10s} {v['quadros']/30:.2f} s  {sum(len(x)>1 for x in v['ossos'].values())} ossos em movimento, {len(v['rosto'])} controles de rosto")
asyncio.run(main(sys.argv[1]))
