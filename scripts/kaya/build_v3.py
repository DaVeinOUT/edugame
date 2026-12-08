"""Kaya v3 : du modèle SAM 3D brut au personnage gréé et animé.
Usage : Blender --background --python build_v3.py -- --src in.glb --out out.glb [--blend out.blend] [--renders prefix]
Coordonnées Blender après import : Z haut, avant du personnage vers -Y, droite du personnage vers -X.
"""
import sys, math, json, argparse, random
import bpy, bmesh
from mathutils import Vector, Matrix
from mathutils.kdtree import KDTree

ap = argparse.ArgumentParser()
ap.add_argument('--src', required=True)
ap.add_argument('--out', required=True)
ap.add_argument('--blend')
ap.add_argument('--renders')
ap.add_argument('--pose', default='')  # rendu d'un clip à une image donnée : clip:frame
args = ap.parse_args(sys.argv[sys.argv.index('--') + 1:])

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 24
bpy.ops.import_scene.gltf(filepath=args.src)
body = [o for o in scene.objects if o.type == 'MESH'][0]
body.name = 'Kaya body'
body.data.name = 'Kaya body'
assert body.matrix_world == Matrix.Identity(4)
report = {}
# Le GLB SAM déclare un pelage métallique (metallic = 1) : sans carte d'environnement,
# Three.js le rendrait presque noir. Un pelage est diélectrique et mat.
_bsdf = body.active_material.node_tree.nodes['Principled BSDF']
report['samBsdf'] = {k: round(_bsdf.inputs[k].default_value, 3) for k in ('Metallic', 'Roughness')}
_bsdf.inputs['Metallic'].default_value = 0.0
_bsdf.inputs['Roughness'].default_value = 0.82
body.active_material.name = 'Kaya fur'

def smooth01(a, b, x):
    if a == b:
        return 1.0 if x >= a else 0.0
    t = max(0.0, min(1.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)

# --- 1. Souder les coutures UV pour pouvoir lisser et pondérer sans fissure.
bm = bmesh.new(); bm.from_mesh(body.data)
before = len(bm.verts)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
bm.verts.ensure_lookup_table()
report['weld'] = [before, len(bm.verts)]

# --- 2. Réduire la mèche : l'IA a gonflé la petite touffe de la fiche en crête.
def in_crest(p):
    return abs(p.x - 0.006) < 0.065 and -0.31 < p.y < 0.09 and p.z > 0.24
region = [v for v in bm.verts if in_crest(v.co)]
inner = [v for v in region if all(in_crest(e.other_vert(v).co) for e in v.link_edges)]
orig = {v.index: v.co.copy() for v in region}
for _ in range(80):
    new = {}
    for v in inner:
        nb = [e.other_vert(v).co for e in v.link_edges]
        avg = sum(nb, Vector()) / len(nb)
        new[v.index] = v.co * 0.4 + avg * 0.6
    for v in inner:
        v.co = new[v.index]
for v in inner:
    v.co = orig[v.index].lerp(v.co, 0.82)  # garde une touffe discrète, comme sur la fiche
report['crestVertices'] = len(inner)
bm.to_mesh(body.data); bm.free()
body.data.update()
if body.data.has_custom_normals:
    with bpy.context.temp_override(object=body, active_object=body, selected_objects=[body]):
        bpy.ops.mesh.customdata_custom_splitnormals_clear()
for poly in body.data.polygons:
    poly.use_smooth = True

# --- Échantillonnage de la texture du corps (UV par coin de face).
image = None
for node in body.active_material.node_tree.nodes:
    if node.type == 'TEX_IMAGE':
        image = node.image
W, H = image.size
px = list(image.pixels)  # linéaire ? les pixels bruts sont ceux du fichier (sRGB pour une texture couleur)
def tex(uv):
    x = min(W - 1, max(0, int(uv[0] % 1.0 * W)))
    y = min(H - 1, max(0, int(uv[1] % 1.0 * H)))
    i = (y * W + x) * 4
    return px[i], px[i + 1], px[i + 2]
uvl = body.data.uv_layers.active.data
vert_color = {}
for poly in body.data.polygons:
    for li in poly.loop_indices:
        vi = body.data.loops[li].vertex_index
        if vi not in vert_color:
            vert_color[vi] = tex(uvl[li].uv)
verts = body.data.vertices
def lum(c):
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]

# Couleurs de référence : pelage orangé et taches sombres du flanc.
flank = [vert_color[v.index] for v in verts if abs(v.co.x) > 0.17 and 0.0 < v.co.y < 0.35 and -0.15 < v.co.z < 0.03]
bright = sorted(flank, key=lum)
orange = sorted([c for c in flank if c[0] - c[2] > 0.35 and lum(c) > 0.25], key=lum)
fur = [orange[len(orange) // 2][i] for i in range(3)]
dark = [sum(c[i] for c in bright[:len(bright) // 8]) / (len(bright) // 8) for i in range(3)]
report['furColor'] = [round(c, 3) for c in fur]
report['spotColor'] = [round(c, 3) for c in dark]

# --- 3. Repérer les yeux peints (sclère claire) pour placer les paupières.
eyes = {}
for side in (-1, 1):
    pts = [v.co.copy() for v in verts
           if v.co.y < -0.2 and 0.12 < v.co.z < 0.29 and 0.06 < side * v.co.x < 0.24
           and (min(vert_color[v.index]) > 0.55 or lum(vert_color[v.index]) < 0.08)]
    assert len(pts) > 8, ('eye not found', side, len(pts))
    lo = Vector([min(p[i] for p in pts) for i in range(3)])
    hi = Vector([max(p[i] for p in pts) for i in range(3)])
    eyes[side] = (lo, hi)
report['eyes'] = {str(s): [[round(x, 3) for x in lo], [round(x, 3) for x in hi]] for s, (lo, hi) in eyes.items()}

def srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

def flat_material(name, srgb, roughness=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    bsdf = m.node_tree.nodes['Principled BSDF']
    ref = body.active_material.node_tree.nodes['Principled BSDF']
    for key in ('Metallic', 'Roughness', 'IOR', 'Specular IOR Level'):
        if key in ref.inputs and key in bsdf.inputs and not ref.inputs[key].is_linked:
            bsdf.inputs[key].default_value = ref.inputs[key].default_value


    bsdf.inputs['Base Color'].default_value = (*[srgb_to_linear(c) for c in srgb], 1)
    if roughness is not None:
        bsdf.inputs['Roughness'].default_value = roughness
    return m

# --- 4. Paupières : une coque lisse posée sur le visage, qui descend en deux étapes.
# Basis = repliée sur le bord haut de l'œil (surface nulle), BlinkHalf = à moitié, Blink = fermée.
from mathutils.bvhtree import BVHTree
ring = []
for side, (lo, hi) in eyes.items():
    c = (lo + hi) / 2; rx = (hi.x - lo.x) / 2; rz = (hi.z - lo.z) / 2
    for v in verts:
        d = math.hypot((v.co.x - c.x) / rx, (v.co.z - c.z) / rz)
        col = vert_color[v.index]
        if 1.25 < d < 1.7 and v.co.y < c.y + 0.05 and col[0] - col[2] > 0.3:
            ring.append(col)
ring.sort(key=lum)
lid_rgb = [ring[len(ring) // 2][i] * 0.9 for i in range(3)]
report['eyelidColor'] = [round(x, 3) for x in lid_rgb]
# Une seule matière (un seul primitive glTF) : peau de paupière en haut, trait de cils en bas.
LASH = (0.12, 0.07, 0.05)
limg = bpy.data.images.new('Kaya eyelid', 4, 32, alpha=False)
limg.colorspace_settings.name = 'sRGB'
lpix = []
for y in range(32):
    k = 1 - smooth01(0.10, 0.18, (y + 0.5) / 32)
    lpix += [*[lid_rgb[i] * (1 - k) + LASH[i] * k for i in range(3)], 1.0] * 4
limg.pixels = lpix; limg.file_format = 'PNG'; limg.pack()
lid_mat = flat_material('Kaya eyelid', lid_rgb)
_ln = lid_mat.node_tree.nodes; _lt = _ln.new('ShaderNodeTexImage'); _lt.image = limg; _lt.interpolation = 'Linear'
lid_mat.node_tree.links.new(_lt.outputs['Color'], _ln['Principled BSDF'].inputs['Base Color'])
report['bodyBsdf'] = {k: round(body.active_material.node_tree.nodes['Principled BSDF'].inputs[k].default_value, 3) for k in ('Metallic', 'Roughness')}
tree = BVHTree.FromPolygons([v.co.copy() for v in verts], [list(p.vertices) for p in body.data.polygons])
def on_face(x, z):
    hit, normal, _, _ = tree.ray_cast(Vector((x, -1.0, z)), Vector((0, 1, 0)))
    if hit is None:
        hit, normal, _, _ = tree.find_nearest(Vector((x, -0.45, z)))
    if normal.y > 0:
        normal = -normal
    return hit + normal * 0.007
NU = 15
ROWS = [0.0, 0.25, 0.5, 0.7, 0.84, 1.0]
lids = []
for side, (lo, hi) in eyes.items():
    c = (lo + hi) / 2 - Vector((0, 0, 0.008))
    rx = (hi.x - lo.x) / 2 * 1.14; rz = (hi.z - lo.z) / 2 * 1.2
    def grid(f):
        pts = []
        for j, v in enumerate(ROWS):
            for i in range(NU):
                u = -1 + 2 * i / (NU - 1)
                h = rz * max(0.0, 1 - u * u) ** 0.35
                pts.append(on_face(c.x + rx * u, c.z + h - v * f * 2 * h))
        return pts
    faces = [[j * NU + i, j * NU + i + 1, (j + 1) * NU + i + 1, (j + 1) * NU + i]
             for j in range(len(ROWS) - 1) for i in range(NU - 1)]
    shut = grid(1.0)
    probe = (shut[faces[NU][1]] - shut[faces[NU][0]]).cross(shut[faces[NU][3]] - shut[faces[NU][0]])
    if probe.y > 0:  # la face visible doit regarder vers l'avant (-Y)
        faces = [f[::-1] for f in faces]
    me = bpy.data.meshes.new('Eyelid ' + ('R' if side < 0 else 'L'))
    me.from_pydata([tuple(p) for p in grid(0.0)], [], faces)
    me.materials.append(lid_mat)
    luv = me.uv_layers.new(name='UVMap')
    for poly in me.polygons:
        poly.use_smooth = True
        for li in poly.loop_indices:
            j, i = divmod(me.loops[li].vertex_index, NU)
            luv.data[li].uv = (i / (NU - 1), 1 - ROWS[j])
    ob = bpy.data.objects.new(me.name, me); scene.collection.objects.link(ob)
    ob.shape_key_add(name='Basis')
    for key, f in (('BlinkHalf', 0.5), ('Blink', 1.0)):
        block = ob.shape_key_add(name=key)
        for i, p in enumerate(grid(f)):
            block.data[i].co = p
    # normales vers l'extérieur du visage (-Y)
    if me.polygons and sum((ob.data.shape_keys.key_blocks['Blink'].data[i].co for i in range(len(me.vertices))), Vector()).y:
        pass
    lids.append(ob)
report['eyelidFaces'] = [len(l.data.polygons) for l in lids]

# --- 5. Queue enroulée vers le haut, bout sombre, comme sur la fiche.
ctrl = [Vector(p) for p in [(0, 0.40, -0.06), (0, 0.50, -0.035), (0, 0.60, 0.02), (0, 0.675, 0.13),
                            (0, 0.69, 0.26), (0, 0.635, 0.355), (0, 0.555, 0.375)]]
def catmull(points, n):
    out = []
    pts = [points[0]] + points + [points[-1]]
    for s in range(len(points) - 1):
        p0, p1, p2, p3 = pts[s:s + 4]
        for k in range(n):
            t = k / n
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(points[-1])
    return out
path = catmull(ctrl, 8)
lengths = [0.0]
for a, b in zip(path, path[1:]):
    lengths.append(lengths[-1] + (b - a).length)
L = lengths[-1]
def radius(f):
    r = 0.064 - 0.016 * smooth01(0.0, 0.55, f) + 0.03 * smooth01(0.6, 0.86, f)
    return r * (1 - smooth01(0.9, 1.0, f) ** 1.6) + 0.002
SIDES = 14
tv, tf, tuv = [], [], []
prev_n = Vector((1, 0, 0))
for k, p in enumerate(path):
    tangent = (path[min(k + 1, len(path) - 1)] - path[max(k - 1, 0)]).normalized()
    nx = Vector((1, 0, 0))
    ny = tangent.cross(nx).normalized()
    f = lengths[k] / L
    for s in range(SIDES):
        a = 2 * math.pi * s / SIDES
        tv.append(p + (nx * math.cos(a) + ny * math.sin(a)) * radius(f))
rings = len(path)
for k in range(rings - 1):
    for s in range(SIDES):
        a, b = k * SIDES + s, k * SIDES + (s + 1) % SIDES
        tf.append([a, b, b + SIDES, a + SIDES])
tv.append(path[-1] + (path[-1] - path[-2]).normalized() * 0.004)
tip = len(tv) - 1
for s in range(SIDES):
    tf.append([(rings - 1) * SIDES + s, tip, (rings - 1) * SIDES + (s + 1) % SIDES][::-1])
tme = bpy.data.meshes.new('Kaya tail'); tme.from_pydata([tuple(v) for v in tv], [], tf)
tme.validate(); tme.update()
uv = tme.uv_layers.new(name='UVMap')
for poly in tme.polygons:
    poly.use_smooth = True
    for li in poly.loop_indices:
        vi = tme.loops[li].vertex_index
        if vi == tip:
            uv.data[li].uv = (0.5, 1.0); continue
        k, s = divmod(vi, SIDES)
        u = s / SIDES
        # couture : fermer l'anneau sans retour en arrière de u
        others = [tme.loops[j].vertex_index % SIDES for j in poly.loop_indices if tme.loops[j].vertex_index != tip]
        if s == 0 and max(others) == SIDES - 1:
            u = 1.0
        uv.data[li].uv = (u, lengths[k] / L)
tail = bpy.data.objects.new('Kaya tail', tme); scene.collection.objects.link(tail)
# Si la normale part vers l'intérieur, retourner les faces.
bm = bmesh.new(); bm.from_mesh(tme); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(tme); bm.free()

# Texture de la queue, peinte ici : pelage, taches arrondies, bout sombre.
TW, TH = 128, 512
rng = random.Random(20261208)
spots = []
circ = 2 * math.pi * 0.055
for row in range(14):
    for col in range(5):
        spots.append(((col + 0.5 * (row % 2) + rng.uniform(-0.2, 0.2)) / 5, 0.05 + row * 0.055 + rng.uniform(-0.015, 0.015), rng.uniform(0.012, 0.019)))
tip_dark = [c * 0.55 for c in dark]
pix = [0.0] * (TW * TH * 4)
for y in range(TH):
    v = (y + 0.5) / TH
    for x in range(TW):
        u = (x + 0.5) / TW
        col = list(fur)
        for su, sv, sr in spots:
            du = min(abs(u - su), 1 - abs(u - su)) * circ
            dv = (v - sv) * L
            d = math.hypot(du, dv) / sr
            if d < 1.15:
                k = 1 - smooth01(0.8, 1.15, d)
                col = [col[i] * (1 - k) + dark[i] * k for i in range(3)]
        k = smooth01(0.80, 0.88, v)
        col = [col[i] * (1 - k) + tip_dark[i] * k for i in range(3)]
        i = (y * TW + x) * 4
        pix[i:i + 4] = [*col, 1.0]
timg = bpy.data.images.new('Kaya tail fur', TW, TH, alpha=False)
timg.colorspace_settings.name = 'sRGB'
timg.pixels = pix
timg.file_format = 'PNG'
timg.pack()
tmat = bpy.data.materials.new('Kaya tail'); tmat.use_nodes = True
tn = tmat.node_tree.nodes; tex_node = tn.new('ShaderNodeTexImage'); tex_node.image = timg
tmat.node_tree.links.new(tex_node.outputs['Color'], tn['Principled BSDF'].inputs['Base Color'])
tn['Principled BSDF'].inputs['Roughness'].default_value = 0.85
tme.materials.append(tmat)
report['tail'] = {'length': round(L, 3), 'vertices': len(tme.vertices), 'faces': len(tme.polygons)}

# --- 6. Squelette de petit félin : 17 os, poids calculés par régions douces.
arm_data = bpy.data.armatures.new('Kaya rig')
rig = bpy.data.objects.new('Kaya rig', arm_data); scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode='EDIT')
eb = {}
def bone(name, head, tail_, parent=None):
    b = arm_data.edit_bones.new(name); b.head = head; b.tail = tail_
    b.align_roll(Vector((0, 0, 1)) if abs((Vector(tail_) - Vector(head)).normalized().z) < 0.9 else Vector((0, -1, 0)))
    if parent:
        b.parent = eb[parent]
    eb[name] = b
FRONT = {'R': (-0.13, -0.21), 'L': (0.13, -0.21)}
HIND = {'R': (-0.11, 0.33), 'L': (0.11, 0.33)}
bone('root', (0, 0.05, -0.46), (0, 0.05, -0.36))
bone('spine', (0, 0.32, -0.06), (0, -0.14, -0.02), 'root')
bone('head', (0, -0.12, 0.06), (0, -0.22, 0.42), 'spine')
bone('jaw', (0, -0.33, 0.13), (0, -0.46, 0.09), 'head')
for s, (x, y) in FRONT.items():
    bone('upperarm.' + s, (x, y, -0.10), (x, y, -0.29), 'spine')
    bone('paw.' + s, (x, y, -0.29), (x, y - 0.05, -0.45), 'upperarm.' + s)
for s, (x, y) in HIND.items():
    bone('thigh.' + s, (x, y, -0.08), (x, y + 0.01, -0.29), 'spine')
    bone('hindpaw.' + s, (x, y + 0.01, -0.29), (x, y - 0.03, -0.45), 'thigh.' + s)
tail_pts = [path[min(len(path) - 1, round(i * (len(path) - 1) / 4))] for i in range(5)]
for i in range(4):
    bone('tail.%d' % i, tail_pts[i], tail_pts[i + 1], 'spine' if i == 0 else 'tail.%d' % (i - 1))
bpy.ops.object.mode_set(mode='OBJECT')
BONES = [b.name for b in arm_data.bones]

def skin(ob, weights_of):
    groups = {n: ob.vertex_groups.new(name=n) for n in BONES}
    for v in ob.data.vertices:
        w = {k: x for k, x in weights_of(v.co).items() if x > 1e-3}
        total = sum(w.values())
        for k, x in w.items():
            groups[k].add([v.index], x / total, 'REPLACE')
    mod = ob.modifiers.new('Armature', 'ARMATURE'); mod.object = rig
    ob.parent = rig

def lerp_table(table, y):
    if y <= table[0][0]:
        return table[0][1]
    for (y0, z0), (y1, z1) in zip(table, table[1:]):
        if y <= y1:
            return z0 + (z1 - z0) * (y - y0) / (y1 - y0)
    return table[-1][1]
NECK = [(-0.6, -0.04), (-0.25, -0.02), (-0.1, 0.05), (0.1, 0.2), (0.6, 0.2)]
def body_weights(p):
    b = lerp_table(NECK, p.y)
    wh = smooth01(b - 0.05, b + 0.05, p.z)
    wj = wh * smooth01(-0.30, -0.38, p.y) * smooth01(0.12, 0.08, p.z) * smooth01(0.14, 0.09, abs(p.x))
    out = {'head': wh - wj, 'jaw': wj}
    best = (0.0, None, None)
    for kind, table, top in (('front', FRONT, -0.10), ('hind', HIND, -0.08)):
        for s, (x, y) in table.items():
            # Le pied s'allonge vers l'avant au sol : la zone grandit en descendant.
            grow = smooth01(-0.3, -0.44, p.z)
            d = math.hypot((p.x - x) / (0.10 + 0.03 * grow), (p.y - y - (-0.04 if kind == 'front' else 0.0) * grow) / (0.14 + 0.07 * grow))
            w = smooth01(1.3, 0.9, d) * smooth01(top, -0.22, p.z) * (1 - wh)
            if w > best[0]:
                best = (w, kind, s)
    wl, kind, s = best
    if kind:
        low = smooth01(-0.25, -0.33, p.z)
        upper, lower = ('upperarm.', 'paw.') if kind == 'front' else ('thigh.', 'hindpaw.')
        out[upper + s] = wl * (1 - low); out[lower + s] = wl * low
    out['spine'] = max(0.0, 1 - wh - wl)
    return out
skin(body, body_weights)
for lid in lids:
    skin(lid, lambda p: {'head': 1.0})
def tail_weights(p):
    k = min(range(len(path)), key=lambda i: (path[i] - p).length)
    f = lengths[k] / L * 4
    out = {}
    for i in range(4):
        w = max(0.0, 1 - abs(f - (i + 0.5)))
        if w:
            out['tail.%d' % i] = w
    if f < 0.5:
        out['spine'] = 0.5 - f
    return out or {'tail.3': 1.0}
skin(tail, tail_weights)

# --- 7. Huit clips aux noms attendus par js/ui/kaya-animation.js.
CLIPS = {'idle': 120, 'greeting': 72, 'attentive': 90, 'speaking': 60, 'helping': 96,
         'encouraging': 72, 'celebrating': 72, 'resting': 120}
def frames(length):
    return sorted(set(range(1, length + 1, 2)) | {length})
def reset_pose():
    for pb in rig.pose.bones:
        pb.rotation_mode = 'XYZ'; pb.rotation_euler = (0, 0, 0); pb.location = (0, 0, 0); pb.scale = (1, 1, 1)
def push_nla(holder, action, name, length):
    track = holder.animation_data.nla_tracks.new(); track.name = name
    strip = track.strips.new(name, 1, action); strip.action_frame_start = 1; strip.action_frame_end = length
    holder.animation_data.action = None
P = rig.pose.bones
def pose(name, t):
    S = math.sin; pi = math.pi
    wave = S(t * pi * 2)
    env = smooth01(0, 0.18, t) * smooth01(0, 0.18, 1 - t)
    P['spine'].rotation_euler.x = 0.012 * wave
    P['head'].rotation_euler.x = -0.012 * wave
    P['head'].rotation_euler.y = 0.025 * S(t * pi * 2 + 0.4)
    for i in range(4):
        P['tail.%d' % i].rotation_euler.z = 0.09 * S(t * pi * 2 + i * 0.6)
    if name == 'greeting':
        # Patte levée vers l'avant ET vers l'extérieur : lisible depuis la caméra de face.
        P['upperarm.R'].rotation_euler.x = 1.0 * env
        P['upperarm.R'].rotation_euler.z = (-0.45 + 0.2 * S(t * pi * 8)) * env
        P['paw.R'].rotation_euler.x = 0.55 * env
        P['spine'].rotation_euler.x = 0.05 * env
        P['head'].rotation_euler.z = 0.10 * env
        P['head'].rotation_euler.y = -0.08 * env
    if name == 'attentive':
        P['head'].rotation_euler.z = 0.16 * S(t * pi)
        P['head'].rotation_euler.x = -0.05 * S(t * pi)
    if name == 'helping':
        P['head'].rotation_euler.y = -0.16 * S(t * pi)
        P['head'].rotation_euler.x = 0.12 * S(t * pi)
        P['upperarm.L'].rotation_euler.x = 0.35 * env
        P['paw.L'].rotation_euler.x = -0.25 * env
    if name == 'encouraging':
        P['head'].rotation_euler.x = 0.15 * S(t * pi * 4) * env
        for i in range(4):
            P['tail.%d' % i].rotation_euler.z = 0.28 * S(t * pi * 8 + i * 0.7) * env
    if name == 'speaking':
        P['jaw'].rotation_euler.x = -0.16 * abs(S(t * pi * 8))
        P['head'].rotation_euler.x += 0.03 * S(t * pi * 4)
    if name == 'celebrating':
        hop = abs(S(t * pi * 4)) * env
        P['root'].location.y = 0.07 * hop  # l'os « root » est vertical : son axe Y local monte
        P['upperarm.R'].rotation_euler.x = 0.45 * hop
        P['upperarm.L'].rotation_euler.x = 0.45 * hop
        P['head'].rotation_euler.y = 0.10 * S(t * pi * 4)
        for i in range(4):
            P['tail.%d' % i].rotation_euler.z = 0.38 * S(t * pi * 10 + i * 0.7) * env
    if name == 'resting':
        P['head'].rotation_euler.x = 0.22 + 0.03 * wave
        P['spine'].rotation_euler.x = -0.03
        for i in range(4):
            P['tail.%d' % i].rotation_euler.z = 0.04 * S(t * pi * 2 + i * 0.6)
def blink_value(name, t):
    if name == 'resting':
        return 0.94
    return max(0.0, 1 - abs(t - 0.76) / 0.05)
for name, length in CLIPS.items():
    rig.animation_data_create()
    action = bpy.data.actions.new(name + ' bones'); rig.animation_data.action = action
    for frame in frames(length):
        reset_pose(); t = (frame - 1) / (length - 1); pose(name, t)
        for pb in P:
            pb.keyframe_insert('rotation_euler', frame=frame); pb.keyframe_insert('location', frame=frame)
    push_nla(rig, action, name, length)
    for lid in lids:
        keys = lid.data.shape_keys; keys.animation_data_create()
        act = bpy.data.actions.new(name + ' ' + lid.name); keys.animation_data.action = act
        for frame in frames(length):
            b = blink_value(name, (frame - 1) / (length - 1))
            keys.key_blocks['BlinkHalf'].value = 2 * b if b <= 0.5 else 2 - 2 * b
            keys.key_blocks['Blink'].value = 0.0 if b <= 0.5 else 2 * b - 1
            keys.key_blocks['BlinkHalf'].keyframe_insert('value', frame=frame)
            keys.key_blocks['Blink'].keyframe_insert('value', frame=frame)
        push_nla(keys, act, name, length)
reset_pose()

def solo(clip):
    for holder in [rig] + [l.data.shape_keys for l in lids]:
        for track in holder.animation_data.nla_tracks:
            track.mute = track.name != clip

# --- 8. Export glTF embarqué.
solo('idle'); scene.frame_set(1)
bpy.ops.object.select_all(action='DESELECT')
for ob in [rig, body, tail] + lids:
    ob.select_set(True)
bpy.context.view_layer.objects.active = rig
bpy.ops.export_scene.gltf(filepath=args.out, export_format='GLB', use_selection=True, export_apply=False,
    export_animations=True, export_animation_mode='NLA_TRACKS', export_skins=True, export_morph=True,
    export_yup=True, export_lights=False, export_cameras=False, export_image_format='AUTO')
import os
report['bytes'] = os.path.getsize(args.out)
report['bones'] = BONES
report['triangles'] = sum(len(p.vertices) - 2 for o in [body, tail] + lids for p in o.data.polygons)
if args.blend:
    bpy.ops.wm.save_as_mainfile(filepath=args.blend, compress=True)
print('KAYA_V3', json.dumps(report))
