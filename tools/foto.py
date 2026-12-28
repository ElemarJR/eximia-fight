# uso: python3 tools/foto.py roteiro.json saida.png  -> folha com um quadro por passo do roteiro
import sys, json, asyncio, io
from playwright.async_api import async_playwright
from PIL import Image
from pathlib import Path
PAGINA = (Path(__file__).resolve().parent.parent / 'jogar' / 'index.html').as_uri()
async def main(rot, saida, w=960, h=540, col=3):
    rot = json.load(open(rot)) if isinstance(rot, str) else rot
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        g = await b.new_page(viewport={'width': w, 'height': h}); erros = []
        g.on('console', lambda m: erros.append(m.text) if m.type == 'error' else None); g.on('pageerror', lambda e: erros.append(str(e)))
        await g.add_init_script('window.__captura=true'); await g.goto(PAGINA); await g.wait_for_timeout(1500)
        ims = []
        for s in rot:
            r = await g.evaluate(s['js']) if s.get('js') else None
            if s.get('ver'): print(s['ver'], json.dumps(r)[:600])
            if s.get('foto', True): ims.append(Image.open(io.BytesIO(await g.screenshot(timeout=120000))))
        await b.close(); print('erros:', erros)
    lin = -(-len(ims) // col); f = Image.new('RGB', (col * w, lin * h))
    for i, im in enumerate(ims): f.paste(im, ((i % col) * w, (i // col) * h))
    f.save(saida, quality=88)
if __name__ == '__main__': asyncio.run(main(sys.argv[1], sys.argv[2], *(map(int, sys.argv[3:]))))
