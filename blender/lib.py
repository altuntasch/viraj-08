# Blender yardımcıları: ağ, malzeme, ışık, sprite kamerası
import bpy, math, random, sys
from mathutils import Vector
import numpy as np
D = bpy.data
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); _mats.clear()
_mats = {}
def lin(h):
    c = [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]
def mat(name, col=0x808080, rough=.5, metal=0, coat=0, emit=0, trans=0, spec=.5, noise=None, brick=None, bump=0):
    key = (name, col)
    if key in _mats: return _mats[key]
    m = D.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]; I = b.inputs
    I["Base Color"].default_value = lin(col); I["Roughness"].default_value = rough; I["Metallic"].default_value = metal; I["Coat Weight"].default_value = coat; I["Coat Roughness"].default_value = .03; I["Specular IOR Level"].default_value = spec
    if trans: I["Transmission Weight"].default_value = trans
    if emit: I["Emission Color"].default_value = lin(col); I["Emission Strength"].default_value = emit
    src = None
    if noise:  # (ikinci renk, ölçek, karşıtlık)
        n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = noise[1]; n.inputs["Detail"].default_value = 8; r = nt.nodes.new("ShaderNodeValToRGB"); k = noise[2] if len(noise) > 2 else .15
        r.color_ramp.elements[0].position = .5 - k; r.color_ramp.elements[1].position = .5 + k; r.color_ramp.elements[0].color = lin(col); r.color_ramp.elements[1].color = lin(noise[0]); tc = nt.nodes.new("ShaderNodeTexCoord"); nt.links.new(tc.outputs["Object"], n.inputs["Vector"]); nt.links.new(n.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], I["Base Color"]); src = n
    if brick:  # (derz rengi, ikinci renk, ölçek)
        n = nt.nodes.new("ShaderNodeTexBrick"); n.inputs["Color1"].default_value = lin(col); n.inputs["Color2"].default_value = lin(brick[1]); n.inputs["Mortar"].default_value = lin(brick[0]); n.inputs["Scale"].default_value = brick[2]; n.inputs["Mortar Size"].default_value = .025
        tc = nt.nodes.new("ShaderNodeTexCoord"); sp = nt.nodes.new("ShaderNodeSeparateXYZ"); cb = nt.nodes.new("ShaderNodeCombineXYZ"); ad = nt.nodes.new("ShaderNodeMath"); nt.links.new(tc.outputs["Object"], sp.inputs[0]); nt.links.new(sp.outputs[0], ad.inputs[0]); nt.links.new(sp.outputs[1], ad.inputs[1]); nt.links.new(ad.outputs[0], cb.inputs[0]); nt.links.new(sp.outputs[2], cb.inputs[1]); nt.links.new(cb.outputs[0], n.inputs["Vector"]); nt.links.new(n.outputs[0], I["Base Color"]); src = n
    if bump and src:
        bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; nt.links.new(src.outputs[1 if brick else 0], bp.inputs["Height"]); nt.links.new(bp.outputs[0], I["Normal"])
        if brick: bp.invert = True
    _mats[key] = m; return m
def mesh(name, V, F, mats, idx=None, smooth=True, parent=None):
    me = D.meshes.new(name); me.from_pydata(V, [], F); ms = mats if isinstance(mats, (list, tuple)) else [mats]
    for m in ms: me.materials.append(m)
    if idx is not None: me.polygons.foreach_set("material_index", idx)
    me.polygons.foreach_set("use_smooth", [smooth] * len(me.polygons)); me.update()
    o = D.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    if parent: o.parent = parent
    return o
def bevel(o, w, seg=3):
    if w: m = o.modifiers.new("b", "BEVEL"); m.width = w; m.segments = seg; m.limit_method = "ANGLE"; m.angle_limit = .6; n = o.modifiers.new("wn", "WEIGHTED_NORMAL"); n.keep_sharp = False
    return o
def box(x0, x1, y0, y1, z0, z1, m, b=.02, rot=None, parent=None, taper=1):
    cx, cy, cz = (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2; a, c, d = abs(x1 - x0) / 2, abs(y1 - y0) / 2, abs(z1 - z0) / 2
    V = [(sx * a * (taper if sz > 0 else 1), sy * c * (taper if sz > 0 else 1), sz * d) for sz in (-1, 1) for sy in (-1, 1) for sx in (-1, 1)]
    o = mesh("box", V, [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)], m, smooth=bool(b), parent=parent); o.location = (cx, cy, cz)
    if rot: o.rotation_euler = rot
    return bevel(o, min(b, a * .9, c * .9, d * .9))
def lathe(prof, m, seg=48, loc=(0, 0, 0), axis="z", parent=None, idx=None, smooth=True, arc=math.tau):
    V = []; F = []; ids = []; n = len(prof); full = arc > 6.28
    for i in range(seg if full else seg + 1):
        a = arc * i / seg
        for r, h in prof: V.append((r * math.cos(a), r * math.sin(a), h) if axis == "z" else (h, r * math.cos(a), r * math.sin(a)) if axis == "x" else (r * math.cos(a), h, r * math.sin(a)))
    N = len(V) // n
    for i in range(seg):
        j = (i + 1) % N
        for k in range(n - 1): F.append((i * n + k, j * n + k, j * n + k + 1, i * n + k + 1)); ids.append(idx(i, k) if idx else 0)
    o = mesh("lathe", V, F, m, ids, smooth, parent); o.location = loc
    if smooth: e = o.modifiers.new("es", "EDGE_SPLIT"); e.split_angle = .7
    return o
def text(s, size, loc, rot, m, ext=.004, parent=None, font=None):
    c = D.curves.new("t", "FONT"); c.body = s; c.size = size; c.align_x = "CENTER"; c.align_y = "CENTER"; c.extrude = ext; c.materials.append(m); o = D.objects.new("t", c); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = rot
    if parent: o.parent = parent
    return o
def pchip(xs, ys, x):
    xs = np.asarray(xs, float); ys = np.asarray(ys, float); h = np.diff(xs); d = np.diff(ys) / h; m = np.zeros(len(xs)); m[0] = d[0]; m[-1] = d[-1]
    for i in range(1, len(xs) - 1): m[i] = 0 if d[i - 1] * d[i] <= 0 else (h[i - 1] + h[i]) * 3 / ((2 * h[i] + h[i - 1]) / d[i - 1] + (h[i] + 2 * h[i - 1]) / d[i])
    i = np.clip(np.searchsorted(xs, x) - 1, 0, len(xs) - 2); t = (x - xs[i]) / h[i]; return (2 * t**3 - 3 * t**2 + 1) * ys[i] + (t**3 - 2 * t**2 + t) * h[i] * m[i] + (-2 * t**3 + 3 * t**2) * ys[i + 1] + (t**3 - t**2) * h[i] * m[i + 1]
def world(top=0x7fb2e8, hor=0xfff0dc, gnd=0x4a4650, strength=.9):
    w = D.worlds.new("w"); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes["Background"]; g = nt.nodes.new("ShaderNodeValToRGB"); t = nt.nodes.new("ShaderNodeTexCoord"); s = nt.nodes.new("ShaderNodeSeparateXYZ"); mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs[1].default_value = -1
    nt.links.new(t.outputs["Generated"], s.inputs[0]); nt.links.new(s.outputs[2], mr.inputs[0]); nt.links.new(mr.outputs[0], g.inputs[0]); nt.links.new(g.outputs[0], bg.inputs[0]); e = g.color_ramp.elements; e[0].position = .485; e[0].color = lin(gnd); e[1].position = .505; e[1].color = lin(hor)
    for p, c in ((.62, None), (.95, top)): q = e.new(p); q.color = lin(c) if c else [(a + b) / 2 for a, b in zip(lin(hor), lin(top))]
    bg.inputs[1].default_value = strength
def sun(dirv, strength, col=0xfff0d8, ang=.05):
    l = D.lights.new("s", "SUN"); l.energy = strength; l.color = lin(col)[:3]; l.angle = ang; o = D.objects.new("s", l); bpy.context.scene.collection.objects.link(o); o.rotation_euler = (-Vector(dirv)).to_track_quat("-Z", "Y").to_euler(); return o
def area(loc, target, size, power, col=0xffffff, sizey=None):
    l = D.lights.new("a", "AREA"); l.energy = power; l.color = lin(col)[:3]; l.size = size
    if sizey: l.shape = "RECTANGLE"; l.size_y = sizey
    o = D.objects.new("a", l); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); return o
def setup(w, h, samples=40, exposure=0, look=None):
    s = bpy.context.scene; s.render.engine = "CYCLES"; s.cycles.samples = samples; s.cycles.use_denoising = True; s.cycles.max_bounces = 5; s.render.film_transparent = True; s.render.resolution_x = w; s.render.resolution_y = h; s.render.resolution_percentage = 100; s.render.image_settings.file_format = "PNG"; s.render.image_settings.color_mode = "RGBA"; s.view_settings.view_transform = "Standard"; s.view_settings.exposure = exposure; s.cycles.pixel_filter_type = "BLACKMAN_HARRIS"; s.cycles.filter_width = 1.1; s.render.use_persistent_data = True
def ground(size=60):
    o = mesh("g", [(-size, -size, 0), (size, -size, 0), (size, size, 0), (-size, size, 0)], [(0, 1, 2, 3)], mat("yer", 0x4a4650, .9)); o.is_shadow_catcher = True; return o
def camera(loc, target=None, ortho=None, lens=None, shift=(0, 0)):
    c = D.cameras.new("c"); o = D.objects.new("c", c); bpy.context.scene.collection.objects.link(o); o.location = loc; bpy.context.scene.camera = o; c.clip_end = 5000
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler() if target else (math.pi / 2, 0, 0)
    if ortho: c.type = "ORTHO"; c.ortho_scale = ortho
    if lens: c.lens = lens
    c.shift_x, c.shift_y = shift; return o
def render(path): bpy.context.scene.render.filepath = path; bpy.ops.render.render(write_still=True)
def empty():
    o = D.objects.new("kok", None); bpy.context.scene.collection.objects.link(o); return o
