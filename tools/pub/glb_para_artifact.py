# Converte game/models/*.glb para o formato que o artifact do claude.ai serve:
#   <nome>.glb.txt  = GLB em base64, SEM a imagem (geometria + material)
#   <nome>_cor.jpg  = a textura (antes embutida no GLB), referenciada por uri relativa
# Uso: python3 tools/pub/glb_para_artifact.py game/models
import base64, glob, json, os, struct, sys

def pad(b, ch=b'\0'):
    return b + ch * ((4 - len(b) % 4) % 4)

def converter(caminho):
    b = open(caminho, 'rb').read()
    assert b[:4] == b'glTF'
    jl = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + jl])
    o = 20 + jl
    bl = struct.unpack('<I', b[o:o + 4])[0]
    binb = b[o + 8:o + 8 + bl]
    base = os.path.splitext(caminho)[0]
    nome = os.path.basename(base)
    tirar = set()
    for k, img in enumerate(j.get('images', [])):
        if 'bufferView' not in img:
            continue
        bv = j['bufferViews'][img['bufferView']]
        dados = binb[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
        ext = '.jpg' if img.get('mimeType') == 'image/jpeg' else '.png'
        arq = f'{nome}_cor{k or ""}{ext}'
        open(os.path.join(os.path.dirname(caminho), arq), 'wb').write(dados)
        tirar.add(img['bufferView'])
        j['images'][k] = {'uri': arq}
    novos, mapa, out = [], {}, b''
    for i, bv in enumerate(j['bufferViews']):
        if i in tirar:
            continue
        dados = binb[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
        out = pad(out)
        nb = dict(bv); nb['byteOffset'] = len(out); nb['buffer'] = 0
        out += dados
        mapa[i] = len(novos); novos.append(nb)
    j['bufferViews'] = novos
    for a in j.get('accessors', []):
        if 'bufferView' in a:
            a['bufferView'] = mapa[a['bufferView']]
    out = pad(out)
    j['buffers'] = [{'byteLength': len(out)}]
    js = pad(json.dumps(j, separators=(',', ':')).encode(), b' ')
    glb = b'glTF' + struct.pack('<II', 2, 12 + 8 + len(js) + 8 + len(out))
    glb += struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(out)) + b'BIN\0' + out
    open(base + '.glb.txt', 'w').write(base64.b64encode(glb).decode())
    print(nome, len(b), '->', len(glb), 'bin +', sum(1 for _ in tirar), 'imagem')

for f in sorted(glob.glob(os.path.join(sys.argv[1], '*.glb'))):
    converter(f)
