# python3 tools/gravar.py saida.mp4 [perfil nivel semente segundos] -> filma uma luta avançando o relógio do jogo, com interface, a 30 quadros por segundo
import sys, asyncio, subprocess
from playwright.async_api import async_playwright
from pathlib import Path
PAGINA = (Path(__file__).resolve().parent.parent / 'jogar' / 'index.html').as_uri()
async def main(saida, perfil='equilibrado', nivel='pleno', semente='7', seg='240', w=960, h=540):
    ff = subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',saida], stdin=subprocess.PIPE)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        g = await b.new_page(viewport={'width': w, 'height': h}); await g.add_init_script("window.__captura=true;try{localStorage.setItem('eximia-fight',JSON.stringify({aula:true,qualidade:'2'}))}catch{}")
        await g.goto(PAGINA); await g.wait_for_timeout(2500); await g.add_style_tag(content='*{transition:none!important}')
        await g.evaluate("([p,n,s])=>{window.__parado=true;fight.filmar(p,n,s)}", [perfil, nivel, int(semente)]); n = 0
        while n < int(seg) * 30:
            m = await g.evaluate('fight.correr(33)'); ff.stdin.write(await g.screenshot(type='jpeg', quality=90, timeout=120000)); n += 1
            if m != 'luta':
                f = await g.screenshot(type='jpeg', quality=90)
                for _ in range(60): ff.stdin.write(f)
                break
        await b.close()
    ff.stdin.close(); ff.wait(); print(n, 'quadros')
asyncio.run(main(*sys.argv[1:]))
