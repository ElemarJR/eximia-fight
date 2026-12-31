// Lupa: um personagem de perto, na pose e no ângulo pedidos, com a matéria do jogo ou em argila. Serve para comparar com a ficha. Não entra no jogo.
import * as T from 'three'; import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'; import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { criarBoneco, pose, aplicar } from './view/boneco.js'; import { Personagem, MED } from './view/personagem.js'; import { Luta, DADOS as D } from './sim/sim.js';
const POSES = { parado: {}, carregando: { carregando: 60 }, tampada: { est: 'golpe', golpe: 'tampada', t: 9, prepGolpe: 7 }, empurra: { est: 'golpe', golpe: 'empurra', t: 20, prepGolpe: 18 }, defesa: { est: 'defesa', t: 10 }, janelas: { est: 'abas', t: 8 }, ergue: { est: 'tela', t: 8 }, raio: { est: 'tela', t: 90 }, atordoado: { est: 'atordoado', t: 8 }, lancado: { est: 'lancado', t: 8 }, caido: { est: 'caido', t: 10 }, andar: { est: 'andar', t: 8 }, vitoria: { vence: 1 } };
// fotos: [{pose, ang (graus; 0 é de frente, 90 é o perfil virado para a direita), y, alt (altura do quadro em metros), x, modo: jogo|argila|cor, note: mostra o notebook}]
window.lupa = async (url, fotos, L = 640, A = 760, fundo = 0xdfe2ee) => {
  const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(L * 2, A * 2, false); r.shadowMap.enabled = true; r.toneMapping = T.NoToneMapping;
  const s = new T.Scene(); s.background = new T.Color(fundo); s.environment = new T.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.03).texture; s.environmentIntensity = 0.55;
  s.add(new T.HemisphereLight(0xd6dcff, 0x4a4650, 0.8)); const l = new T.DirectionalLight(0xfff0de, 2.3); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -1.6, right: 1.6, top: 2.6, bottom: -.6 }); l.shadow.bias = -.0003; l.shadow.normalBias = .02; l.shadow.radius = 6; s.add(l, l.target);
  const g = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url), b = criarBoneco('f'); s.add(b.raiz); const p = new Personagem(b, g, MED.f); p.seco = true;
  const luta = new Luta(1), F = luta.f, cam = new T.OrthographicCamera(-1, 1, 1, -1, .01, 30), tela = document.createElement('canvas'), n = fotos.length, col = Math.min(4, n); tela.width = L * col; tela.height = A * Math.ceil(n / col); const c = tela.getContext('2d'); c.imageSmoothingQuality = 'high';
  const arg = new T.MeshStandardMaterial({ color: 0xb9b4ae, roughness: .75 }), orig = new Map(); p.grupo.traverse((o) => o.isMesh && orig.set(o, o.material));
  fotos.forEach((q, i) => {
    Object.assign(F, { est: 'parado', golpe: null, t: 0, vy: 0, carregando: 0 }, POSES[q.pose || 'parado']); luta.fimRound = q.pose === 'vitoria' ? { vencedor: 'f', t: 74 } : null;
    for (let j = 0; j < 60; j++) p.cabelo(q.arrepio ?? (/lancado|caido/.test(q.pose) ? 1 : 0));
    b.raiz.rotation.y = 0; aplicar(b, pose(F, luta, D, .4, null), 1); p.seguir(); p.rosto(F, luta, 1, null, 1);
    for (const [o, m] of orig) o.material = q.modo === 'argila' ? arg : q.modo === 'cor' ? (o.userData.cru ||= new T.MeshBasicMaterial({ map: m.map, vertexColors: m.vertexColors })) : m;
    if (b.J.laptop) b.J.laptop.visible = !!q.note; const a = (q.ang ?? 0) * Math.PI / 180, alt = q.alt ?? 2.2, y = q.y ?? 1; // o personagem olha para +X
    const fr = new T.Vector3(Math.cos(a), 0, Math.sin(a)), la = new T.Vector3(-Math.sin(a), 0, Math.cos(a)), alvo = new T.Vector3(q.px ?? 0, y, 0).addScaledVector(la, -(q.x ?? 0));
    cam.top = alt / 2; cam.bottom = -alt / 2; cam.right = alt / 2 * L / A; cam.left = -cam.right; cam.updateProjectionMatrix(); cam.position.copy(alvo).addScaledVector(fr, 6); cam.position.y += (q.cima ?? 0) * 6; cam.lookAt(alvo); l.target.position.set(0, 1, 0); l.position.set(0, 4.6, 0).addScaledVector(fr, 3.4).addScaledVector(la, 1.6);
    r.render(s, cam); const X = (i % col) * L, Y = Math.floor(i / col) * A; c.drawImage(r.domElement, X, Y, L, A);
  });
  return tela.toDataURL('image/png');
};
