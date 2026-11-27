"""Builds the realistic room in Blender from the Poly Haven assets.

Run (from the repo root):
  blender --background --python blender/build_room.py -- [--render] [--export]

  --render  renders blender/preview.png with Cycles (overview camera)
  --export  writes public/room.glb (Draco-compressed, 1K textures) for the website

Coordinates: everything is placed with three.js coordinates (x, y-up, z) through `t()`,
so positions line up with src/scene/Room.jsx and the camera views in src/sections.js.
Objects in the "PreviewOnly" collection (laptop, phone, resume page) are drawn by the
website itself, so they appear in the render but are not exported.
"""
import math
import os
import sys

import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
ASSETS = os.path.join(HERE, 'assets')
ARGS = sys.argv[sys.argv.index('--') + 1 :] if '--' in sys.argv else []

DESK_TOP = 0.788  # metal_office_desk height; the site puts the laptop and phone at this height


def t(x, y, z):
    """three.js (y-up) position -> Blender (z-up)."""
    return Vector((x, -z, y))


# ───────────────────────── scene setup ─────────────────────────

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
export_col = bpy.data.collections.new('Room')
preview_col = bpy.data.collections.new('PreviewOnly')
scene.collection.children.link(export_col)
scene.collection.children.link(preview_col)


def move_to(obj, col):
    for c in obj.users_collection:
        c.objects.unlink(obj)
    col.objects.link(obj)


# ───────────────────────── materials ─────────────────────────


def tex_material(name, folder, scale):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']
    coord = nt.nodes.new('ShaderNodeTexCoord')
    mapping = nt.nodes.new('ShaderNodeMapping')
    mapping.inputs['Scale'].default_value = (scale, scale, scale)
    nt.links.new(coord.outputs['UV'], mapping.inputs['Vector'])

    def img(file, non_color):
        n = nt.nodes.new('ShaderNodeTexImage')
        n.image = bpy.data.images.load(os.path.join(ASSETS, 'textures', folder, file))
        if non_color:
            n.image.colorspace_settings.name = 'Non-Color'
        nt.links.new(mapping.outputs['Vector'], n.inputs['Vector'])
        return n

    nt.links.new(img('Diffuse.jpg', False).outputs['Color'], bsdf.inputs['Base Color'])
    nt.links.new(img('Rough.jpg', True).outputs['Color'], bsdf.inputs['Roughness'])
    nmap = nt.nodes.new('ShaderNodeNormalMap')
    nt.links.new(img('nor_gl.jpg', True).outputs['Color'], nmap.inputs['Color'])
    nt.links.new(nmap.outputs['Normal'], bsdf.inputs['Normal'])
    return m


def flat_material(name, color, rough=0.6, metal=0.0, emit=None, strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1)
        b.inputs['Emission Strength'].default_value = strength
    return m


def srgb(hexstr):
    h = hexstr.lstrip('#')
    c = [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c)


FLOOR = tex_material('Floor', 'wood_floor', 3)
WALL = tex_material('Wall', 'beige_wall_001', 2)
TRIM = flat_material('Trim', srgb('#efe8dc'), 0.45)
RUG = flat_material('Rug', srgb('#cbbfa8'), 1.0)

# ───────────────────────── room shell ─────────────────────────


def box(name, size, center, mat, col=export_col):
    """size/center in three.js coords."""
    bpy.ops.mesh.primitive_cube_add(size=1)
    o = bpy.context.active_object
    o.name = name
    o.scale = (size[0], size[2], size[1])
    o.location = t(*center)
    bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.cube_project(cube_size=1.0)  # world-scale UVs, so textures tile evenly
    bpy.ops.object.mode_set(mode='OBJECT')
    o.data.materials.append(mat)
    move_to(o, col)
    return o


box('floor', (6, 0.1, 6), (0, -0.05, 0), FLOOR)
box('wall_back', (6.1, 3, 0.1), (0, 1.5, -3.05), WALL)
# left wall with a window opening (z 0.42..1.78, y 1.17..2.23)
WIN_Z0, WIN_Z1, WIN_Y0, WIN_Y1 = 0.42, 1.78, 1.17, 2.23
box('wall_left_a', (0.1, 3, WIN_Z0 + 3), (-3.05, 1.5, (-3 + WIN_Z0) / 2), WALL)
box('wall_left_b', (0.1, 3, 3 - WIN_Z1), (-3.05, 1.5, (WIN_Z1 + 3) / 2), WALL)
box('wall_left_c', (0.1, WIN_Y0, WIN_Z1 - WIN_Z0), (-3.05, WIN_Y0 / 2, 1.1), WALL)
box('wall_left_d', (0.1, 3 - WIN_Y1, WIN_Z1 - WIN_Z0), (-3.05, (WIN_Y1 + 3) / 2, 1.1), WALL)
# window frame, mullions and sill
for name, size, c in [
    ('win_top', (0.14, 0.06, 1.5), (-3.0, WIN_Y1 + 0.0, 1.1)),
    ('win_bottom', (0.14, 0.06, 1.5), (-3.0, WIN_Y0, 1.1)),
    ('win_l', (0.14, 1.12, 0.06), (-3.0, 1.7, WIN_Z0)),
    ('win_r', (0.14, 1.12, 0.06), (-3.0, 1.7, WIN_Z1)),
    ('win_mullion_v', (0.05, 1.06, 0.035), (-3.03, 1.7, 1.1)),
    ('win_mullion_h', (0.05, 0.035, 1.36), (-3.03, 1.7, 1.1)),
    ('win_sill', (0.22, 0.04, 1.6), (-2.93, WIN_Y0 - 0.03, 1.1)),
    ('skirt_back', (6, 0.12, 0.02), (0, 0.06, -2.99)),
    ('skirt_left', (0.02, 0.12, 6), (-2.99, 0.06, 0)),
]:
    box(name, size, c, TRIM)
glass = flat_material('Glass', (1, 1, 1), 0.0)
gb = glass.node_tree.nodes['Principled BSDF']
gb.inputs['Transmission Weight'].default_value = 1.0
gb.inputs['IOR'].default_value = 1.45
box('win_glass', (0.01, 1.06, 1.36), (-3.04, 1.7, 1.1), glass, preview_col)

bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=1.25, depth=0.012, location=t(0.1, 0.006, -1.4))
rug = bpy.context.active_object
rug.name = 'rug'
rug.data.materials.append(RUG)
bpy.ops.object.shade_smooth()
move_to(rug, export_col)

# ───────────────────────── Poly Haven models ─────────────────────────


def place(asset, pos, rot_y_deg=0.0, scale=1.0, name=None):
    """Imports a glTF model, sits it on `pos` (three.js coords) and returns its root empty."""
    before = set(bpy.data.objects)
    path = os.path.join(ASSETS, 'models', asset)
    gltf = next(f for f in os.listdir(path) if f.endswith('.gltf'))
    bpy.ops.import_scene.gltf(filepath=os.path.join(path, gltf))
    new = [o for o in bpy.data.objects if o not in before]
    root = bpy.data.objects.new(name or asset, None)
    export_col.objects.link(root)
    for o in new:
        move_to(o, export_col)
        if o.parent is None:
            o.parent = root
    root.scale = (scale, scale, scale)
    root.rotation_euler = (0, 0, math.radians(rot_y_deg))
    root.location = t(*pos)
    bpy.context.view_layer.update()
    meshes = [o for o in new if o.type == 'MESH']
    low = min((o.matrix_world @ Vector(c)).z for o in meshes for c in o.bound_box)
    root.location.z -= low - t(*pos).z  # rest the bottom exactly on pos.y
    bpy.context.view_layer.update()
    return root


desk = place('metal_office_desk', (0.1, 0, -2.5), name='desk')
place('dining_chair_02', (-0.15, 0, -1.85), 180 + 14, name='desk_chair')
place('desk_lamp_arm_01', (0.95, DESK_TOP, -2.78), -35, name='desk_lamp')
shelf = place('wooden_bookshelf_worn', (-2.71, 0, -1.25), 90, name='bookshelf')
place('potted_plant_02', (2.3, 0, -2.45), 20, name='floor_plant')
place('mid_century_lounge_chair', (-2.05, 0, 1.05), 115, name='lounge_chair')


def shelf_tops(obj_root, x, z):
    """Heights (three.js y) of the upward-facing shelf surfaces at (x, z) inside the bookshelf."""
    deps = bpy.context.evaluated_depsgraph_get()
    tops, origin = [], t(x, 2.5, z)
    for _ in range(12):
        hit, loc, normal, _i, obj, _m = scene.ray_cast(deps, origin, Vector((0, 0, -1)))
        if not hit:
            break
        if normal.z > 0.5 and obj.parent == obj_root and loc.z < 2.0:
            tops.append(loc.z)
        origin = loc - Vector((0, 0, 0.002))
    return tops


tops = shelf_tops(shelf, -2.68, -1.25)
print('SHELF TOPS', [round(v, 3) for v in tops])
for i, y in enumerate(tops):
    if y < 0.15:
        continue  # bottom board on the floor
    for j, dz in enumerate((-0.29, 0.29)):
        if (i + j) % 3 == 2:
            continue  # leave some gaps so it looks lived-in
        # the set's pivot is at one end (it runs 0.55 m along its local x), so shift it back by half
        place('book_encyclopedia_set_01', (-2.74, y, -1.25 + dz + 0.265), 90, name=f'books_{i}_{j}')

# ───────────────────────── preview-only stand-ins ─────────────────────────
dark = flat_material('PreviewDark', srgb('#c9ccd3'), 0.35, 0.6)
screen = flat_material('PreviewScreen', srgb('#12141a'), 0.3, 0, srgb('#2a3350'), 1.5)
paper = flat_material('PreviewPaper', srgb('#fbfaf7'), 0.9)
frame_black = flat_material('PreviewFrame', srgb('#2b2b30'), 0.5)
box('laptop_base', (0.48, 0.02, 0.33), (-0.25, DESK_TOP + 0.01, -2.58), dark, preview_col)
lid = box('laptop_lid', (0.48, 0.32, 0.012), (-0.25, DESK_TOP + 0.17, -2.76), screen, preview_col)
lid.rotation_euler.x = math.radians(-16)
box('phone', (0.078, 0.01, 0.158), (0.5, DESK_TOP + 0.005, -2.32), frame_black, preview_col)
box('resume_frame', (0.66, 0.86, 0.04), (0.1, 1.85, -2.98), frame_black, preview_col)
box('resume_page', (0.6, 0.8, 0.005), (0.1, 1.85, -2.955), paper, preview_col)

# ───────────────────────── lighting ─────────────────────────
world = bpy.data.worlds.new('World')
scene.world = world
world.use_nodes = True
env = world.node_tree.nodes.new('ShaderNodeTexEnvironment')
env.image = bpy.data.images.load(os.path.join(ASSETS, 'hdri', 'kloofendal_48d_partly_cloudy_puresky.hdr'))
world.node_tree.links.new(env.outputs['Color'], world.node_tree.nodes['Background'].inputs['Color'])
world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.8
wn = world.node_tree
lp = wn.nodes.new('ShaderNodeLightPath')
backdrop = wn.nodes.new('ShaderNodeBackground')
backdrop.inputs['Color'].default_value = (*srgb('#1b1d24'), 1)
mix = wn.nodes.new('ShaderNodeMixShader')
wn.links.new(lp.outputs['Is Camera Ray'], mix.inputs['Fac'])
wn.links.new(wn.nodes['Background'].outputs['Background'], mix.inputs[1])
wn.links.new(backdrop.outputs['Background'], mix.inputs[2])
wn.links.new(mix.outputs['Shader'], wn.nodes['World Output'].inputs['Surface'])

sun_data = bpy.data.lights.new('Sun', 'SUN')
sun_data.energy = 6.0
sun_data.angle = math.radians(2)
sun_data.color = (1.0, 0.95, 0.88)
sun = bpy.data.objects.new('Sun', sun_data)
scene.collection.objects.link(sun)
sun.location = t(-6, 4, 1)
sun.rotation_euler = (t(0.85, -0.45, -0.3)).to_track_quat('-Z', 'Y').to_euler()

fill = bpy.data.lights.new('Fill', 'AREA')
fill.energy = 220
fill.size = 3
fill.color = (1.0, 0.97, 0.92)
fill_o = bpy.data.objects.new('Fill', fill)
scene.collection.objects.link(fill_o)
fill_o.location = t(0.5, 2.9, 0)  # soft ceiling light

lamp = bpy.data.lights.new('DeskLamp', 'POINT')
lamp.energy = 18
lamp.shadow_soft_size = 0.03
lamp.color = (1.0, 0.82, 0.6)
lamp_o = bpy.data.objects.new('DeskLampBulb', lamp)
scene.collection.objects.link(lamp_o)
lamp_o.location = t(0.82, DESK_TOP + 0.5, -2.55)

# ───────────────────────── camera (= site overview) ─────────────────────────
cam_data = bpy.data.cameras.new('Camera')
cam_data.sensor_fit = 'VERTICAL'
cam_data.angle_y = math.radians(40)
cam = bpy.data.objects.new('Camera', cam_data)
scene.collection.objects.link(cam)
scene.camera = cam
cam.location = t(4.4, 3.5, 4.8)
cam.rotation_euler = (t(-0.5, 1, -1) - cam.location).to_track_quat('-Z', 'Y').to_euler()

bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, 'room.blend'))

# ───────────────────────── Cycles on the GPU ─────────────────────────


def use_cycles(samples):
    scene.render.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    for kind in ('OPTIX', 'CUDA'):
        try:
            prefs.compute_device_type = kind
            prefs.get_devices()
            if any(d.type == kind for d in prefs.devices):
                for d in prefs.devices:
                    d.use = d.type == kind
                scene.cycles.device = 'GPU'
                break
        except TypeError:
            continue
    scene.cycles.samples = samples
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Medium High Contrast'


# sky card behind the window, so the opening shows daylight on the website too
sky = flat_material('baked_sky', srgb('#9fc9ee'), 1.0, 0, srgb('#9fc9ee'), 1.0)
box('window_sky', (0.01, 1.2, 1.5), (-3.2, 1.7, 1.1), sky)

# ───────────────────────── render ─────────────────────────
if '--render' in ARGS:
    use_cycles(int(os.environ.get('SAMPLES', '256')))
    scene.cycles.use_denoising = True
    scene.render.resolution_x = int(os.environ.get('RES_X', '1600'))
    scene.render.resolution_y = int(os.environ.get('RES_Y', '1000'))
    scene.render.filepath = os.path.join(HERE, 'preview.png')
    bpy.ops.render.render(write_still=True)
    print('RENDERED', scene.render.filepath, scene.cycles.device)

# ───────────────────────── bake light + shadows into the room shell ─────────────────────────
# The floor, walls and rug get their lighting (sun patch, soft shadows, bounce light) baked by
# Cycles into one texture each. The website shows these unlit, so they look rendered but cost
# nothing at runtime. Furniture keeps its PBR textures and is lit live by the site.


def select_only(objs, active):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = active


def drop_hidden_faces(obj, keep):
    """Deletes faces nobody can see (e.g. the underside of the floor) so the bake spends no pixels on them."""
    import bmesh

    bm = bmesh.new()
    bm.from_mesh(obj.data)
    world = obj.matrix_world.to_3x3()
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if not keep(world @ f.normal)], context='FACES')
    bm.to_mesh(obj.data)
    bm.free()


def bake_object(obj, size, out_name):
    select_only([obj], obj)
    lm = obj.data.uv_layers.new(name='lm')
    obj.data.uv_layers.active = lm
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(island_margin=0.01)
    bpy.ops.object.mode_set(mode='OBJECT')
    img = bpy.data.images.new(out_name, size, size)
    for slot in obj.material_slots:
        nt = slot.material.node_tree
        n = nt.nodes.new('ShaderNodeTexImage')
        n.image = img
        nt.nodes.active = n
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT', 'COLOR'}, margin=8, use_clear=True)
    img.filepath_raw = os.path.join(HERE, 'baked', f'{out_name}.png')
    os.makedirs(os.path.dirname(img.filepath_raw), exist_ok=True)
    img.file_format = 'PNG'
    img.save()
    # swap to a single material that just shows the baked image on the lightmap UVs
    m = bpy.data.materials.new(f'baked_{out_name}')
    m.use_nodes = True
    nt = m.node_tree
    uv = nt.nodes.new('ShaderNodeUVMap')
    uv.uv_map = 'lm'
    tex = nt.nodes.new('ShaderNodeTexImage')
    tex.image = img
    nt.links.new(uv.outputs['UV'], tex.inputs['Vector'])
    nt.links.new(tex.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color'])
    obj.data.materials.clear()
    obj.data.materials.append(m)
    for layer in list(obj.data.uv_layers):
        if layer.name != 'lm':
            obj.data.uv_layers.remove(layer)
    print('BAKED', out_name)


if '--bake' in ARGS:
    use_cycles(int(os.environ.get('BAKE_SAMPLES', '512')))
    bpy.data.objects['win_glass'].hide_render = True
    bpy.data.objects['window_sky'].hide_render = True
    shell = [o for o in export_col.objects if o.type == 'MESH' and (o.name.startswith(('wall_', 'skirt_', 'win_')))]
    walls = bpy.data.objects['wall_back']
    select_only(shell, walls)
    bpy.ops.object.join()
    walls.name = 'walls'
    drop_hidden_faces(bpy.data.objects['floor'], lambda n: n.z > 0.5)
    drop_hidden_faces(bpy.data.objects['rug'], lambda n: n.z > 0.5)
    bake_object(bpy.data.objects['floor'], int(os.environ.get('FLOOR_PX', '2048')), 'floor')
    bake_object(walls, int(os.environ.get('WALL_PX', '2048')), 'walls')
    bake_object(bpy.data.objects['rug'], 512, 'rug')
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, 'room_baked.blend'))

# ───────────────────────── export ─────────────────────────
# Raw export; scripts/optimize-room.mjs then shrinks it (WebP, smaller textures, meshopt).
if '--export' in ARGS:
    for o in bpy.data.objects:
        o.select_set(o.name in export_col.all_objects)
    bpy.ops.export_scene.gltf(
        filepath=os.path.join(HERE, 'room.raw.glb'),
        export_format='GLB',
        use_selection=True,
        export_lights=False,
        export_cameras=False,
        export_extras=True,
    )
    print('EXPORTED room.raw.glb')
