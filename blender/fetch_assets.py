"""Downloads the CC0 Poly Haven assets the room is built from into blender/assets/.

Run: python blender/fetch_assets.py
"""
import json
import os
import sys
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'assets')
UA = {'User-Agent': 'portfolio-room-builder'}

MODELS = [
    'metal_office_desk', 'dining_chair_02', 'desk_lamp_arm_01', 'wooden_bookshelf_worn',
    'book_encyclopedia_set_01', 'potted_plant_02', 'mid_century_lounge_chair',
]
TEXTURES = {'wood_floor': ['Diffuse', 'nor_gl', 'Rough'], 'beige_wall_001': ['Diffuse', 'nor_gl', 'Rough']}
HDRI = 'kloofendal_48d_partly_cloudy_puresky'
RES = '2k'


def get_json(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA)) as r:
        return json.load(r)


def fetch(url, dest):
    if os.path.exists(dest):
        return
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA)) as r, open(dest, 'wb') as f:
        f.write(r.read())
    print('  ', os.path.relpath(dest, OUT))


def main():
    for m in MODELS:
        files = get_json(f'https://api.polyhaven.com/files/{m}')
        if 'gltf' not in files:
            print(f'skip {m}: no glTF')
            continue
        g = files['gltf'][RES]['gltf']
        base = os.path.join(OUT, 'models', m)
        fetch(g['url'], os.path.join(base, os.path.basename(g['url'])))
        for rel, inc in g.get('include', {}).items():
            fetch(inc['url'], os.path.join(base, rel))
    for t, maps in TEXTURES.items():
        files = get_json(f'https://api.polyhaven.com/files/{t}')
        for mp in maps:
            f = files[mp][RES]['jpg']
            fetch(f['url'], os.path.join(OUT, 'textures', t, f'{mp}.jpg'))
    files = get_json(f'https://api.polyhaven.com/files/{HDRI}')
    fetch(files['hdri'][RES]['hdr']['url'], os.path.join(OUT, 'hdri', f'{HDRI}.hdr'))
    print('done')


if __name__ == '__main__':
    sys.exit(main())
