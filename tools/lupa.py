# python3 tools/lupa.py modelo.glb saida.png '<fotos em JSON>' [largura altura] -> o Fernandinho de perto, para comparar com a ficha. As opções estão em src/lupa.js
from navegador import chrome
import sys, asyncio, base64, subprocess, tempfile, os, json
from playwright.async_api import async_playwright
async def main(arq, saida, fotos, larg='640', alt='760'):
    js = os.path.join(tempfile.mkdtemp(), 'lupa.js')
    subprocess.run(['npx', 'esbuild', 'src/lupa.js', '--bundle', '--format=iife', '--outfile=' + js, '--loader:.json=json', '--log-level=error'], check=True)
    url = 'data:model/gltf-binary;base64,' + base64.b64encode(open(arq, 'rb').read()).decode()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=chrome(), args=['--use-gl=angle', '--use-angle=' + ('metal' if sys.platform == 'darwin' else 'swiftshader'), '--enable-gpu', '--ignore-gpu-blocklist'])
        g = await b.new_page(); g.on('pageerror', lambda e: print('erro:', e)); g.on('console', lambda m: print('console:', m.text[:600]) if m.type == 'error' else None)
        await g.set_content('<body></body>'); await g.add_script_tag(path=js)
        r = await g.evaluate('([u,f,l,a])=>lupa(u,f,l,a)', [url, json.loads(fotos), int(larg), int(alt)]); open(saida, 'wb').write(base64.b64decode(r.split(',')[1])); await b.close()
asyncio.run(main(*sys.argv[1:]))
