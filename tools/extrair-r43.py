"""Extrai a R43 no referencial de repouso dos ossos usados no eximia FIGHT."""

import hashlib
import json
import sys
from pathlib import Path

import bpy
import numpy as np
from scipy.spatial import cKDTree

origem, destino = map(Path, sys.argv[1:])
destino.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.open_mainfile(filepath=str(origem.resolve()))
s = bpy.context.scene
s.frame_set(1)
arm = s.objects["Fernandinho"]
bones = arm.pose.bones
nomes = [b.name for b in bones]
partes = []

# Cada quadro já contém os controladores, a mistura de chaves e as
# duas grades de deformação. Preserva o referencial do encaixe no osso.
amostras = {}


def capturar():
    raiz = s.objects["Encaixe R40"]
    chaves = {
        "base": (1, "Sorriso"),
        "perfil": (41, "Sorriso amplo"),
        "defesa": (101, "Defesa"),
        "susto": (121, "Impulso"),
        "janelas": (81, "Concentração"),
    }
    for chave, (quadro, cor) in chaves.items():
        s.frame_set(quadro)
        dg = bpy.context.evaluated_depsgraph_get()
        for o in raiz.children:
            if o.type != "MESH" or o.name.startswith(("Fio ", "Raiz ", "Base occipital")):
                continue
            obj = o.evaluated_get(dg)
            m = obj.data
            assert len(m.vertices) == len(o.data.vertices)
            canal = m.color_attributes.get(cor) or m.color_attributes["Repouso"]
            rgb = vetor(canal.data, "color", 4)[:, :3]
            if chave == "base":
                rgb = 0.83 * rgb + 0.17 * vetor(m.color_attributes["Repouso"].data, "color", 4)[:, :3]
            amostras[o.name, chave] = (vetor(m.vertices, "co", 3), vetor(m.vertices, "normal", 3), rgb)
    s.frame_set(1)


gl = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]])
arquivo = (destino / "malhas.bin").open("wb")


def vetor(colecao, campo, tam, tipo="f"):
    a = np.empty((len(colecao), tam), tipo)
    colecao.foreach_get(campo, a.ravel())
    return a


def pesos(o):
    w = np.zeros((len(o.data.vertices), len(nomes)), "f")
    indices = {g.index: nomes.index(g.name) for g in o.vertex_groups if g.name in nomes}
    for v in o.data.vertices:
        for g in v.groups:
            if g.group in indices:
                w[v.index, indices[g.group]] = g.weight
    return w


def dedos(o, pos, w, lado):
    # As mãos esculpidas da R43 terminam mais abaixo que o carpo do rig.
    # Ajusta o comprimento até os nós originais e interpola os pesos digitais.
    antigo = s.objects["braco_" + lado]
    guia = vetor(antigo.data.vertices, "co", 3)
    sinal = 1 if lado == "E" else -1
    t = np.clip((0.78 - pos[:, 2]) / 0.235, 0, 1)
    t = t * t * (3 - 2 * t)
    pos[:, 2] += t * 0.073
    pos[:, 1] -= t * 0.028
    pos[:, 0] -= t * 0.012 * sinal
    dist, ii = cKDTree(guia).query(pos, k=6)
    f = 1 / (dist**2 + 0.00001)
    alvo = np.einsum("ij,ijk->ik", f, pesos(antigo)[ii]) / f.sum(1)[:, None]
    p = np.clip((0.71 - pos[:, 2]) / 0.09, 0, 1)[:, None]
    return w * (1 - p) + alvo * p


def gravar(nome, o, cor, osso="", alvos=None, orcamento=1000):
    m = o.data
    p = vetor(m.vertices, "co", 3)
    norm = vetor(m.vertices, "normal", 3)
    if isinstance(cor, str):
        c = m.color_attributes.get(cor) or m.color_attributes.get("Repouso")
        rgb = vetor(c.data, "color", 4)[:, :3] if c else [0.17, 0.055, 0.024]
    else:
        rgb = cor
    rgb = np.broadcast_to(np.array(rgb), p.shape).copy()
    if nome == "calca" or o.name.startswith("Manga · "):
        rgb *= vetor(m.color_attributes["Modelado"].data, "color", 4)[:, :3]
    if nome.startswith("tenis"):
        materiais = np.empty(len(m.polygons), "i")
        m.polygons.foreach_get("material_index", materiais)
        poligonos = vetor(m.loop_triangles, "polygon_index", 1, "i")
        indices = vetor(m.loop_triangles, "vertices", 3, "i")
        tons = np.array([0.79, 0.81, 0.95, 0.77, 0.59, 0.97, 0.49, 0.38])
        rgb[indices] = tons[materiais[poligonos]][:, :, None] * np.array([1, 0.95, 0.965])
    trans = np.eye(4)
    if osso:
        b = bones[osso]
        trans = np.asarray(
            b.bone.matrix_local @ b.matrix.inverted() @ arm.matrix_world.inverted() @ o.matrix_world
        )
        j = np.zeros((len(p), 4), np.uint16)
        j[:, 0] = nomes.index(osso)
        w = np.zeros((len(p), 4), "f")
        w[:, 0] = 1
    else:
        w = pesos(o)
        if nome.startswith("braco_"):
            w = dedos(o, p, w, nome[-1])
        j = np.argsort(-w, axis=1)[:, :4]
        w = np.take_along_axis(w, j, axis=1)
        assert np.min(w.sum(1)) > 0, o.name
        w /= w.sum(1)[:, None]
    rot = gl @ trans[:3, :3]
    norm = norm @ np.linalg.inv(rot)
    norm /= np.maximum(1e-9, np.linalg.norm(norm, axis=1)[:, None])

    def local(v):
        ponto = v @ rot.T + gl @ trans[:3, 3]
        if o.name.startswith("Íris"):
            # Folga entre a íris e a superfície simplificada do globo.
            ponto[:, 2] += 0.005
        return ponto

    def deslocamento(chave):
        ch = m.shape_keys.key_blocks.get(chave) if m.shape_keys else None
        return vetor(ch.data, "co", 3) - p if ch else np.zeros_like(p)

    base = p + deslocamento("Nuca · encaixe Fight")
    if nome == "camisa" and o.name == "camisa":
        # A manga interna cobre a axila nas rotações contínuas do braço.
        base += 0.32 * deslocamento("Cavas e barra") + 0.68 * deslocamento("Mangas · flexão")
    if alvos:
        base, normal_base, rgb = amostras[o.name, "base"]
        norm = normal_base @ np.linalg.inv(rot)
        norm /= np.maximum(1e-9, np.linalg.norm(norm, axis=1)[:, None])

    def acabamento(c):
        if o.name.startswith(("Superior", "Inferior")):
            return np.clip(c * 0.68 + [0.27, 0.26, 0.24], 0, 1)
        return c

    rgb = acabamento(rgb)
    pos = local(base)
    delta = []
    for canal, chave in (alvos or {}).items():
        if (o.name, canal) in amostras:
            v, nova, tons = amostras[o.name, canal]
            nova = nova @ np.linalg.inv(rot)
            nova /= np.maximum(1e-9, np.linalg.norm(nova, axis=1)[:, None])
            delta.extend((local(v) - pos, nova - norm, acabamento(tons) - rgb))
            continue
        if canal == "piscar" and not o.name.startswith(("Globo", "Íris", "Pálpebra", "Face")):
            delta.extend([np.zeros_like(pos)] * 3)
            continue
        alvo = p + deslocamento(chave) + deslocamento("Nuca · encaixe Fight")
        if canal == "piscar" and o.name.startswith("Face"):
            altura = np.clip((pos[:, 1:2] - 1.34) / 0.09, 0, 1)
            alvo = base + (alvo - base) * altura
        cor_alvo = m.color_attributes.get("Repouso" if chave == "Base" else chave)
        tint = (
            acabamento(vetor(cor_alvo.data, "color", 4)[:, :3]) if cor_alvo and canal != "piscar" else rgb
        )
        delta.extend((local(alvo) - pos, np.zeros_like(norm), tint - rgb))
    tri = vetor(m.loop_triangles, "vertices", 3, "i")
    if np.linalg.det(rot) < 0:
        tri = tri[:, ::-1]
    partes.append(
        dict(mesh=nome, obj=o.name, n=len(p), tri=len(tri), alvos=list(alvos or {}), limite=orcamento)
    )
    for v in (pos, norm, rgb, w, *delta):
        np.asarray(v, dtype="<f4").tofile(arquivo)
    j.astype("<u2").tofile(arquivo)
    tri.astype("<u4").tofile(arquivo)


capturar()
expressoes = {
    "neutro": "Base",
    "defesa": "Defesa",
    "janelas": "Concentração",
    "susto": "Impulso",
    "choque": "Choque",
    "piscar": "Choque",
    "perfil": "Sorriso amplo",
}
for o in s.objects["Encaixe R40"].children:
    if o.type != "MESH" or o.hide_render:
        continue
    n = o.name
    if n.startswith(("Fio ", "Raiz ", "Base occipital")):
        continue
    cabelo = n.startswith(("Coroa", "Têmpora", "Arrepio")) or n[:2].isdigit()
    if cabelo:
        limite = 6500 if n.startswith("Coroa") else 62 if n.startswith("Arrepio") else 560
        gravar(
            "cabelo",
            o,
            "Sorriso",
            "mixamorig:Head",
            {
                "arrepio": "Choque",
                "defesa": "Defesa",
                "janelas": "Concentração",
                "susto": "Impulso",
                "perfil": "Sorriso amplo",
            },
            limite,
        )
    else:
        limite = 13600 if n.startswith("Face") else 120 if n.startswith(("Superior", "Inferior")) else 710
        gravar("cabeca", o, "Sorriso", "mixamorig:Head", expressoes, limite)
gravar("pescoco", s.objects["Pescoço Fight"], [0.74, 0.245, 0.099], orcamento=420)
gravar("calca", s.objects["Sarja · Repouso"], [0.735, 0.478, 0.295], orcamento=6000)
for codigo, lado in [("E", "Left"), ("D", "Right")]:
    gravar("braco_" + codigo, s.objects["Flexão · Repouso · " + lado], "Tom da mão", orcamento=5200)
    gravar(
        "tenis_" + codigo,
        s.objects["Tênis · " + codigo],
        [0.94, 0.9, 0.92],
        "mixamorig:" + lado + "Foot",
        orcamento=4200,
    )
polo = [0.015, 0.015, 0.047]
gravar("camisa", s.objects["camisa"], polo, orcamento=4300)
for lado in ["Left", "Right"]:
    gravar("camisa", s.objects["Manga · " + lado], polo, orcamento=1250)
gravar("gola", s.objects["gola"], [0.011, 0.012, 0.034], orcamento=1100)
gravar("botoes", s.objects["botoes"], [0.17, 0.132, 0.114], orcamento=230)
arquivo.close()
# Matrizes de repouso em glTF, com eixo Y vertical e colunas consecutivas.
eixo = np.eye(4)
eixo[:3, :3] = gl
rig = []
for b in arm.data.bones:
    global_ = eixo @ np.array(b.matrix_local)
    local = np.linalg.inv(eixo @ np.array(b.parent.matrix_local)) @ global_ if b.parent else global_
    rig.append(
        dict(
            nome=b.name,
            pai=b.parent.name if b.parent else None,
            local=local.T.flatten().tolist(),
            inversa=np.linalg.inv(global_).T.flatten().tolist(),
        )
    )
fonte = hashlib.sha256(origem.read_bytes()).hexdigest()
(destino / "malhas.json").write_text(
    json.dumps({"ossos": nomes, "rig": rig, "fonte": fonte, "partes": partes})
)
print(len(partes), "partes")
