# python3 tools/vitrine.py pasta [cena,cena...] [largura=1280] [qualidade=2] -> fotografa momentos da luta, sempre os mesmos, para comparar com o vídeo de referência
from navegador import chrome
import asyncio, io, os, sys
from playwright.async_api import async_playwright
E=lambda **k: k
# nome: (posição do Elemarzinho, do Fernandinho, [(passos, comandos dele, comandos do outro)...], preparo em JS, evento a esperar)
C={
 'guarda':(5.6,10.2,[(50,{},{})]),
 'corrida':(2.6,12.4,[(4,{'dir':1,'correr':1},{}),(18,{'dir':1},{})]),
 'riscar':(7.2,8.5,[(8,{'riscar':1},{})]),
 'marcar':(7.0,8.5,[(1,{'marcar':1},{}),(20,{},{})]),
 'chute':(6.9,8.6,[(1,{'chutar':1},{}),(9,{},{})]),
 'rasteira':(6.7,8.6,[(6,{'baixo':1},{}),(1,{'baixo':1,'chutar':1},{}),(9,{'baixo':1},{})]),
 'voadora':(5.4,9.2,[(14,{'dir':1,'cima':1},{}),(1,{'dir':1,'chutar':1},{}),(8,{'dir':1},{})]),
 'apanha':(7.2,8.4,[(1,{},{'chutar':1}),(34,{},{})]),
 'cai':(7.0,8.5,[(1,{},{'marcar':1}),(70,{},{})],"l.e.vida=12"),
 'parede-nasce':(5.4,11.5,[(1,{'desenhar':1},{}),(13,{},{})]),
 'parede':(5.4,11.5,[(1,{'desenhar':1},{}),(38,{},{})]),
 'raio-parede':(5.4,11.5,[(38,{},{'tela':1}),(1,{'desenhar':1},{}),(38,{},{})]),
 'parede-quebra':(5.4,11.5,[(38,{},{'tela':1}),(1,{'desenhar':1},{}),('paredeQuebra',{},{}),(5,{},{})]),
 'parede-quebra-2':(5.4,11.5,[(38,{},{'tela':1}),(1,{'desenhar':1},{}),('paredeQuebra',{},{}),(20,{},{})]),
 'vidro':(5.0,11.0,[(34,{},{'tela':1})]),
 'raio':(4.6,11.5,[(60,{},{'tela':1}),(24,{'baixo':1},{})]),
 'telao':(4.6,11.5,[(60,{},{'tela':1}),('telaFim',{},{}),('js:fight.cena.palco.ondular(4,6)',{},{}),(26,{},{})]),
 'apoio':(5.9,10.3,[(1,{},{'baixo':1,'desenhar':1}),(26,{},{})]),
 'janelas':(4.6,12.0,[(1,{},{'baixo':1,'desenhar':1}),(62,{},{})]),
 'mergulho':(3.6,12.0,[(1,{},{'baixo':1,'desenhar':1}),(30,{},{}),(4,{'dir':1,'correr':1},{}),(10,{'dir':1},{}),(20,{'dir':1,'cima':1},{}),(1,{'marcar':1},{}),(8,{},{})]),
 'mergulho-2':(3.6,12.0,[(1,{},{'baixo':1,'desenhar':1}),(30,{},{}),(4,{'dir':1,'correr':1},{}),(10,{'dir':1},{}),(20,{'dir':1,'cima':1},{}),(1,{'marcar':1},{}),(18,{},{})]),
 'projetil':(4.6,11.5,[(1,{},{'desenhar':1}),(32,{},{})]),
 'chao':(3.0,10.5,[(1,{},{'desenhar':1}),(8,{'cima':1},{}),('envioFim',{},{}),(10,{},{})]),
 'chao-2':(5.2,12.6,[(1,{'cima':1},{}),(20,{'dir':1},{}),(1,{'marcar':1},{}),('mergulhoChao',{},{}),(5,{},{})]),
 'empurrao':(7.2,8.4,[(1,{},{'marcar':1}),(29,{},{})]),
 'rampa-nasce':(4.4,12.2,[(1,{'dir':1,'desenhar':1},{}),(26,{'dir':1},{})]),
 'parede-bate':(7.0,8.3,[(1,{'desenhar':1},{}),('desenhoBate',{},{}),(10,{},{})]),
 'rampa-bate':(5.6,8.8,[(1,{'dir':1,'desenhar':1},{}),('desenhoBate',{'dir':1},{}),(9,{'dir':1},{})]),
 'degrau-bate':(7.0,8.0,[(1,{'baixo':1,'desenhar':1},{}),('desenhoBate',{},{}),(9,{},{})]),
 'rampa-barra':(4.0,12.4,[(1,{'dir':1,'desenhar':1},{}),(46,{'dir':1},{}),(90,{},{'esq':1})]),
 'rampa':(4.4,12.2,[(1,{'dir':1,'desenhar':1},{}),(46,{'dir':1},{})]),
 'degraus':(5.4,11.0,[(1,{'baixo':1,'desenhar':1},{}),(30,{},{}),(1,{'baixo':1,'desenhar':1},{}),(12,{},{})]),
 'recarga-direita':(10.6,6.4,[(40,{},{})],"l.f.carregando=170;l.f.carregandoTotal=180"),
 'carregando':(6.4,10.6,[(40,{},{})],"l.f.carregando=170;l.f.carregandoTotal=180"),
 'defesa':(7.2,8.4,[(1,{'marcar':1},{'defender':1}),(20,{},{'defender':1})]),
 'faisca':(7.2,8.6,[(1,{},{})],"Q='faisca'"), 'trinca':(7.2,8.6,[(1,{},{})],"Q='trinca'"), 'quadro-empurrao':(7.2,8.6,[(1,{},{})],"Q='empurrao'"), 'quadro-raio':(7.2,8.6,[(1,{},{})],"Q='tela'"),
 'nocaute':(7.0,8.5,[(1,{'marcar':1},{}),(64,{},{})],"l.f.vida=20"), 'nocaute-2':(7.0,8.5,[(1,{'marcar':1},{}),(150,{},{})],"l.f.vida=20"),
}
MENU=['menu']
AB={'abertura-1':0.3,'abertura-2':0.95,'abertura-3':1.62,'abertura-4':2.15,'abertura-5':2.7,'abertura-6':3.25}
async def main(pasta, quais='', larg='1280', qual='2'):
    os.makedirs(pasta, exist_ok=True); W=int(larg); H=round(W*9/16); sel=[q for q in quais.split(',') if q] or [*MENU,*C,*AB]
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=chrome(), args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        g=await b.new_page(viewport={'width':W,'height':H}); g.on('pageerror',lambda e: print('ERRO',e)); g.on('console',lambda m: print('CONSOLE',m.text[:300]) if m.type=='error' and 'net::' not in m.text else None)
        await g.add_init_script("window.__captura=true;try{localStorage.setItem('eximia-fight',JSON.stringify({aula:true,qualidade:'%s'}))}catch(e){}"%qual)
        await g.goto('file://'+os.path.abspath('jogar/index.html')); await g.wait_for_function('window.fight&&fight.cena.pers&&fight.cena.pers.e&&fight.cena.pers.f',timeout=240000); await g.evaluate("window.__parado=true")
        if 'menu' in sel: await g.evaluate("async()=>{for(let i=0;i<40;i++){window.__parado=false;await new Promise(requestAnimationFrame)};window.__parado=true}"); await g.screenshot(path=f'{pasta}/menu.png',timeout=240000)
        for q in [q for q in sel if q in AB]:
            if q==next(x for x in sel if x in AB): await g.evaluate("for(const s of ['[data-f=lutar]','[data-l=e]','[data-n=pleno]'])document.querySelector(s).click()"); await g.add_style_tag(content='#pulaAb,.vitrineoff{display:none!important}')
            await g.evaluate("async(a)=>{let n=0;while(fight.cena.tAb<a&&n++<400)fight.correr(16.7)}",AB[q]); await g.screenshot(path=f'{pasta}/{q}.png',timeout=240000)
        await g.add_style_tag(content='body>*:not(canvas){display:none!important}')
        for q in [q for q in sel if q in C]:
            c=C[q]; await g.evaluate("([xe,xf,pre])=>{fight.comecar('pleno',4);const l=fight.luta();l.e.x=xe;l.f.x=xf;l.e.rec=8;let Q=null;if(pre)eval(pre);window.__Q=Q;const C=fight.cena;C.camX=(xe+xf)/2;C.v0=null;C.quadro=null;fight.cena.seco=true;for(let i=0;i<60;i++)fight.pintar();fight.cena.seco=false}",[c[0],c[1],c[3] if len(c)>3 else ''])
            await g.evaluate("""async(ps)=>{for(const [n,a,b] of ps){if(typeof n==='string'&&n.startsWith('js:')){eval(n.slice(3));continue}const N=typeof n==='number'?n:240;for(let i=0;i<N;i++){const r=(()=>{const C=fight.cena,D=C.desenhar;const o=C.comp.render;C.comp.render=()=>{};const rr=C.palco.refl.desenhar;C.palco.refl.desenhar=()=>{};try{return fight.avancar(1,a,b)}finally{C.comp.render=o;C.palco.refl.desenhar=rr}})();if(typeof n==='string'&&r.eventos.some(e=>e.tipo===n))break}}
              if(window.__Q){const C=fight.cena;C.quadro={qual:window.__Q,t:14,n:60};const l=fight.luta();C.fx.p.limpar();if(__Q==='faisca')C.fx.evento({tipo:'faisca',x:(l.e.x+l.f.x)/2},l);if(__Q==='trinca'){l.f.trincas=1;C.fx.evento({tipo:'trinca',x:(l.e.x+l.f.x)/2},l)}C.seco=true;for(let i=0;i<14;i++){C.fx.passo(l);C.quadro.t=14;fight.pintar()}C.seco=false}
              fight.pintar()}""",c[2]); await g.screenshot(path=f'{pasta}/{q}.png',timeout=240000)
        await b.close()
asyncio.run(main(*sys.argv[1:]))
