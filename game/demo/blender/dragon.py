# สร้างร่างมังกรแดงแบบ 3D ใน Blender ด้วยโค้ด (ออกแบบเอง) แล้วส่งออกเป็น .glb ให้หน้าเว็บโหลด
# รัน:  blender -b -P demo/blender/dragon.py -- <out.glb> [out.blend]
#  หรือ:  python dragon.py <out.glb> [out.blend]   (ใช้ bpy จาก pip)
# ตัวโมเดล: ลำตัว คอ หาง ขา 4 ขา ทำจาก Skin modifier บนโครงจุด · ปีกค้างคาว 2 ข้าง · เขา หนามสันหลัง ขากรรไกรล่าง ตาเรือง
# กระดูก (armature) 30 กว่าท่อน น้ำหนักผิวคำนวณจากระยะถึงกระดูก · ท่าเคลื่อนไหว 3 ชุด: Idle, Breath (พ่นไฟ), Fly (กระพือปีก)
import bpy, bmesh, sys, math
from mathutils import Vector, Quaternion, Euler

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
OUT = argv[0] if argv else "dragon.glb"
OUT_BLEND = argv[1] if len(argv) > 1 else None

bpy.ops.wm.read_factory_settings(use_empty=True)
scn = bpy.context.scene
scn.render.fps = 30

# ---------------- วัสดุ ----------------
def mat(name, rgb, emit=0.0, rough=0.6, metal=0.0, double=False):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*rgb, 1)
        b.inputs["Emission Strength"].default_value = emit
    m.use_backface_culling = not double
    return m

M_SCALE = mat("Scales", (0.34, 0.035, 0.03), rough=0.45)
M_BELLY = mat("Belly", (0.85, 0.42, 0.08), rough=0.55)
M_HORN = mat("Horn", (0.92, 0.83, 0.62), rough=0.4)
M_WING = mat("Wing", (0.20, 0.02, 0.025), rough=0.7, double=True)
M_EYE = mat("Eye", (1.0, 0.75, 0.15), emit=6.0)
M_CLAW = mat("Claw", (0.08, 0.06, 0.06), rough=0.3)
M_WBONE = mat("WingBone", (0.30, 0.03, 0.03), rough=0.45)        # กระดูกปีก: แยกวัสดุไว้ให้น้ำหนักผิวผูกกับกระดูกปีกเท่านั้น

# ---------------- โครงจุดของลำตัว (x ขวา, y หน้า, z บน) ----------------
# (ชื่อ, ตำแหน่ง, รัศมี x/z)
SP = [
    ("t5", (0, -6.4, 0.75), (0.04, 0.04)), ("t4", (0, -5.3, 0.85), (0.14, 0.13)), ("t3", (0, -4.2, 1.05), (0.26, 0.24)),
    ("t2", (0, -3.1, 1.3), (0.4, 0.38)), ("t1", (0, -2.1, 1.55), (0.58, 0.55)), ("hip", (0, -1.2, 1.75), (0.78, 0.72)),
    ("mid", (0, 0.1, 1.95), (0.9, 0.85)), ("chest", (0, 1.3, 2.05), (0.82, 0.86)), ("n0", (0, 2.1, 2.55), (0.56, 0.58)),
    ("n1", (0, 2.6, 3.2), (0.45, 0.45)), ("n2", (0, 2.95, 3.85), (0.39, 0.39)), ("n3", (0, 3.25, 4.35), (0.38, 0.38)),
    ("head", (0, 3.65, 4.6), (0.46, 0.42)), ("snout", (0, 4.45, 4.55), (0.32, 0.27)), ("nose", (0, 5.05, 4.45), (0.2, 0.17)),
]
LEGS = []
for s in (1, -1):
    LEGS += [
        [("fsh", (0.55 * s, 1.3, 1.75), (0.36, 0.36)), ("fel", (0.85 * s, 1.55, 0.95), (0.24, 0.24)), ("fwr", (0.85 * s, 1.75, 0.28), (0.17, 0.17)), ("fft", (0.85 * s, 2.1, 0.08), (0.18, 0.1))],
        [("rhp", (0.6 * s, -1.25, 1.55), (0.46, 0.46)), ("rkn", (0.95 * s, -0.75, 0.9), (0.3, 0.3)), ("ran", (0.85 * s, -1.4, 0.35), (0.17, 0.17)), ("rft", (0.85 * s, -1.0, 0.08), (0.19, 0.1))],
    ]

def skin_chain_object(name, chains, joins=(), material=None):
    """chains: list of [(tag,(x,y,z),(rx,rz)),...]; joins: [(chainA,idxA,chainB,idxB)] ต่อปลายสาย"""
    me = bpy.data.meshes.new(name)
    ob = bpy.data.objects.new(name, me)
    scn.collection.objects.link(ob)
    bm = bmesh.new()
    idx = []
    for ch in chains:
        vs = [bm.verts.new(p) for _, p, _ in ch]
        for a, b in zip(vs, vs[1:]):
            bm.edges.new((a, b))
        idx.append(vs)
    for ca, ia, cb, ib in joins:
        bm.edges.new((idx[ca][ia], idx[cb][ib]))
    bm.to_mesh(me)
    bm.free()
    sk = ob.modifiers.new("skin", "SKIN")
    sk.use_smooth_shade = True
    sk.branch_smoothing = 0.6
    # รัศมีของแต่ละจุด
    k = 0
    for ch in chains:
        for _, _, r in ch:
            me.skin_vertices[0].data[k].radius = r
            k += 1
    me.skin_vertices[0].data[0].use_root = True
    sub = ob.modifiers.new("sub", "SUBSURF")
    sub.levels = 1
    sub.render_levels = 1
    if material:
        me.materials.append(material)
    return ob

def apply_all(ob):
    bpy.context.view_layer.objects.active = ob
    for o in bpy.context.view_layer.objects:
        o.select_set(o == ob)
    for m in list(ob.modifiers):
        bpy.ops.object.modifier_apply(modifier=m.name)

# ลำตัว + ขา: ขาเชื่อมเข้ากับจุดอก/สะโพกของสันหลัง
chains = [SP] + LEGS
joins = []
for li, leg in enumerate(LEGS):
    joins.append((0, 7 if li % 2 == 0 else 5, li + 1, 0))   # ขาหน้าต่อที่อก ขาหลังต่อที่สะโพก
body = skin_chain_object("DragonBody", chains, joins, M_SCALE)
apply_all(body)
body.data.materials.append(M_BELLY)

# ท้อง/อก/ใต้คอ/ใต้หาง: หน้าที่หันลงล่างและอยู่ใกล้แนวกลาง ใช้วัสดุท้องสีทอง
for f in body.data.polygons:
    c, n = f.center, f.normal
    if n.z < -0.35 and abs(c.x) < 0.55 and c.z > 0.6 and -5.5 < c.y < 5.1:
        f.material_index = 1

# ขากรรไกรล่าง
jaw = skin_chain_object("Jaw", [[("j0", (0, 3.55, 4.32), (0.3, 0.16)), ("j1", (0, 4.3, 4.22), (0.24, 0.1)), ("j2", (0, 4.95, 4.2), (0.15, 0.07))]], material=M_SCALE)
apply_all(jaw)

# เขา 2 คู่ หนามสันหลัง กรงเล็บ
def cone(name, p0, p1, r0, r1, material, verts=6):
    d = Vector(p1) - Vector(p0)
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r0, radius2=r1, depth=d.length, location=(Vector(p0) + Vector(p1)) / 2)
    ob = bpy.context.object
    ob.name = name
    ob.rotation_mode = "QUATERNION"
    ob.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d)
    ob.data.materials.append(material)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return ob

def bent_horn(name, pts, r0, material):
    """เขาโค้งหลายท่อนเรียวลง"""
    obs = []
    n = len(pts) - 1
    for i in range(n):
        obs.append(cone(f"{name}{i}", pts[i], pts[i + 1], r0 * (1 - i / n) + 0.01, r0 * (1 - (i + 1) / n) + 0.005, material))
    return obs

parts = []
for s in (1, -1):
    parts += bent_horn("hornA", [(0.26 * s, 3.45, 4.85), (0.42 * s, 2.95, 5.3), (0.5 * s, 2.35, 5.45), (0.48 * s, 1.85, 5.3)], 0.15, M_HORN)
    parts += bent_horn("hornB", [(0.33 * s, 3.25, 4.6), (0.55 * s, 2.85, 4.75), (0.66 * s, 2.5, 4.6)], 0.08, M_HORN)
    parts.append(cone("brow", (0.3 * s, 3.9, 4.82), (0.38 * s, 3.55, 5.0), 0.07, 0.01, M_HORN))
    for i, (y, z) in enumerate([(2.15, 0.08), (2.2, 0.08), (2.25, 0.08)]):
        x = 0.85 * s + (i - 1) * 0.13
        parts.append(cone("fclaw", (x, y, 0.1), (x, y + 0.28, 0.0), 0.05, 0.005, M_CLAW))
        xr = 0.85 * s + (i - 1) * 0.14
        parts.append(cone("rclaw", (xr, -0.85, 0.1), (xr, -0.55, 0.0), 0.055, 0.005, M_CLAW))
# หนามสันหลังจากหัวถึงปลายหาง
spine = [(0, 3.4, 5.0), (0, 2.95, 4.25), (0, 2.6, 3.65), (0, 2.15, 3.1), (0, 1.3, 2.9), (0, 0.4, 2.82), (0, -0.5, 2.6), (0, -1.3, 2.47), (0, -2.1, 2.12), (0, -3.1, 1.7), (0, -4.2, 1.31), (0, -5.3, 1.0)]
for i, p in enumerate(spine):
    h = 0.42 if 3 < i < 8 else 0.28
    h *= 1.0 if i < 9 else 0.7
    parts.append(cone("spike", p, (p[0], p[1] - h * 0.8, p[2] + h), 0.1 * (h / 0.42) + 0.04, 0.0, M_HORN, verts=4))
# ใบหางรูปหัวลูกศร
bm = bmesh.new()
tv = [bm.verts.new(v) for v in [(0, -6.0, 0.95), (0.42, -6.5, 0.8), (0, -7.25, 0.72), (-0.42, -6.5, 0.8), (0, -6.5, 0.9)]]
for a, b, c in [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)]:
    bm.faces.new((tv[a], tv[b], tv[c]))
tme = bpy.data.meshes.new("TailBlade")
bm.to_mesh(tme)
bm.free()
tail_blade = bpy.data.objects.new("TailBlade", tme)
scn.collection.objects.link(tail_blade)
tme.materials.append(M_HORN)
sol = tail_blade.modifiers.new("solid", "SOLIDIFY")
sol.thickness = 0.08
apply_all(tail_blade)
parts.append(tail_blade)

# ตา
eyes = []
for s in (1, -1):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=6, radius=0.09, location=(0.34 * s, 4.05, 4.72))
    e = bpy.context.object
    e.scale = (0.7, 1.2, 0.6)
    e.data.materials.append(M_EYE)
    bpy.ops.object.transform_apply(scale=True)
    eyes.append(e)

# ---------------- ปีกค้างคาว ----------------
WING = {}
def wing(s):
    sh, arm, fore = Vector((0.65 * s, 1.0, 2.55)), Vector((2.1 * s, 0.75, 3.65)), Vector((3.7 * s, 0.35, 3.25))
    tips = [Vector((5.6 * s, -0.4, 3.9)), Vector((5.4 * s, -1.7, 2.6)), Vector((4.5 * s, -2.7, 1.75)), Vector((3.0 * s, -2.8, 1.6))]
    root = Vector((0.55 * s, -1.3, 2.1))
    WING[s] = dict(sh=sh, arm=arm, fore=fore, tips=tips, root=root)
    obs = []
    # กระดูกปีก (แขน นิ้ว)
    obs.append(cone("warm", sh, arm, 0.16, 0.1, M_WBONE, 8))
    obs.append(cone("wfore", arm, fore, 0.1, 0.07, M_WBONE, 8))
    for t in tips:
        obs.append(cone("wfin", fore, t, 0.06, 0.015, M_WBONE, 6))
    obs.append(cone("wthumb", fore, fore + Vector((0.15 * s, 0.35, 0.3)), 0.06, 0.0, M_WBONE, 5))
    # พังผืด: ระหว่างนิ้ว ขอบเว้าเข้า
    bm = bmesh.new()
    V = lambda p: bm.verts.new(p)
    fv = V(fore)
    ring = [V(arm)] + [V(t) for t in tips] + [V(root), V(sh)]
    # จุดกลางขอบเว้าระหว่างปลายนิ้ว ดึงเข้าหาข้อมือ
    full = [ring[0], ring[1]]
    pts = [arm] + tips + [root, sh]
    for i in range(1, len(tips)):
        a, b = tips[i - 1], tips[i]
        m = (a + b) / 2
        m = m + (fore - m) * 0.28
        full += [V(m), ring[i + 1]]
    m = (tips[-1] + root) / 2 + (fore - (tips[-1] + root) / 2) * 0.2
    full += [V(m), ring[-2], ring[-1]]
    for a, b in zip(full, full[1:]):
        bm.faces.new((fv, a, b))
    me = bpy.data.meshes.new("Membrane")
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new("Membrane", me)
    scn.collection.objects.link(ob)
    me.materials.append(M_WING)
    sd = ob.modifiers.new("sub", "SUBSURF")
    sd.levels = 1
    apply_all(ob)
    obs.append(ob)
    return obs

for s in (1, -1):
    parts += wing(s)

# รวมชิ้นทั้งหมดเป็นตาข่ายเดียว
allobs = [body, jaw] + parts + eyes
for o in bpy.context.view_layer.objects:
    o.select_set(o in allobs)
bpy.context.view_layer.objects.active = body
bpy.ops.object.join()
dragon = body
dragon.name = "RedDragon"
bpy.ops.object.shade_smooth()

# ---------------- โครงกระดูก ----------------
arm_data = bpy.data.armatures.new("DragonRig")
rig = bpy.data.objects.new("DragonRig", arm_data)
scn.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
for o in bpy.context.view_layer.objects:
    o.select_set(o == rig)
bpy.ops.object.mode_set(mode="EDIT")
eb = arm_data.edit_bones
P = {t: Vector(p) for t, p, _ in SP}
BONES = {}
def bone(name, h, t, parent=None, connect=False):
    b = eb.new(name)
    b.head, b.tail = Vector(h), Vector(t)
    if parent:
        b.parent = eb[parent]
        b.use_connect = connect
    BONES[name] = (Vector(h), Vector(t))
    return b

bone("root", (0, 0, 0), (0, 0.8, 0))
bone("hips", P["hip"], P["mid"], "root")
bone("chest", P["mid"], P["chest"], "hips", True)
bone("neck1", P["chest"], P["n0"], "chest", True)
bone("neck2", P["n0"], P["n1"], "neck1", True)
bone("neck3", P["n1"], P["n2"], "neck2", True)
bone("neck4", P["n2"], P["n3"], "neck3", True)
bone("head", P["n3"], P["nose"] + Vector((0, 0.2, 0.1)), "neck4", True)
bone("jaw", (0, 3.55, 4.32), (0, 5.0, 4.18), "head")
bone("tail1", P["hip"], P["t1"], "hips")
bone("tail2", P["t1"], P["t2"], "tail1", True)
bone("tail3", P["t2"], P["t3"], "tail2", True)
bone("tail4", P["t3"], P["t4"], "tail3", True)
bone("tail5", P["t4"], (0, -7.25, 0.72), "tail4", True)
for s, sd in ((1, "L"), (-1, "R")):
    fl, rl = LEGS[0 if s == 1 else 2], LEGS[1 if s == 1 else 3]
    bone(f"fleg1.{sd}", fl[0][1], fl[1][1], "chest")
    bone(f"fleg2.{sd}", fl[1][1], fl[2][1], f"fleg1.{sd}", True)
    bone(f"ffoot.{sd}", fl[2][1], (fl[3][1][0], fl[3][1][1] + 0.3, 0.05), f"fleg2.{sd}", True)
    bone(f"rleg1.{sd}", rl[0][1], rl[1][1], "hips")
    bone(f"rleg2.{sd}", rl[1][1], rl[2][1], f"rleg1.{sd}", True)
    bone(f"rfoot.{sd}", rl[2][1], (rl[3][1][0], rl[3][1][1] + 0.3, 0.05), f"rleg2.{sd}", True)
    w = WING[s]
    bone(f"wing1.{sd}", w["sh"], w["arm"], "chest")
    bone(f"wing2.{sd}", w["arm"], w["fore"], f"wing1.{sd}", True)
    for i, t in enumerate(w["tips"]):
        bone(f"wfin{i}.{sd}", w["fore"], t, f"wing2.{sd}")
bpy.ops.object.mode_set(mode="OBJECT")

# ---------------- น้ำหนักผิว: ตามระยะถึงกระดูก ----------------
def seg_dist(p, a, b):
    ab = b - a
    t = max(0.0, min(1.0, (p - a).dot(ab) / max(ab.length_squared, 1e-6)))
    return (p - (a + ab * t)).length

me = dragon.data
groups = {n: dragon.vertex_groups.new(name=n) for n in BONES if n != "root"}
wing_names = [n for n in BONES if n.startswith("w")]
body_names = [n for n in BONES if n not in wing_names and n != "root"]
mat_index_of_vert = {}
for f in me.polygons:
    for v in f.vertices:
        mat_index_of_vert.setdefault(v, f.material_index)
for v in me.vertices:
    p = v.co
    mi = mat_index_of_vert.get(v.index, 0)
    is_wing = mi in (me.materials.find("Wing"), me.materials.find("WingBone"))
    cands = wing_names if is_wing else body_names
    if not is_wing and p.z > 4.0 and p.y > 3.45 and p.z < 4.33 and abs(p.x) < 0.35:
        cands = ["jaw"]                               # ขากรรไกรล่างขยับเฉพาะตัวเอง
    elif not is_wing and p.y > 3.3 and p.z > 4.1:
        cands = ["head"]
    ds = sorted(((seg_dist(p, *BONES[n]), n) for n in cands))[:3]
    ws = [(1.0 / (d + 0.05) ** 4, n) for d, n in ds]
    tot = sum(w for w, _ in ws)
    for w, n in ws:
        if w / tot > 0.02:
            groups[n].add([v.index], w / tot, "REPLACE")

mod = dragon.modifiers.new("rig", "ARMATURE")
mod.object = rig
dragon.parent = rig

# ---------------- ท่าเคลื่อนไหว ----------------
pb = rig.pose.bones
for b in pb:
    b.rotation_mode = "XYZ"

def key(action, frames):
    """frames: {frame: {bone: (rx, ry, rz) องศา หรือ ('loc', x,y,z)}}"""
    rig.animation_data_create()
    act = bpy.data.actions.new(action)
    rig.animation_data.action = act
    for b in pb:
        b.rotation_euler = (0, 0, 0)
        b.location = (0, 0, 0)
    for f in sorted(frames):
        for b in pb:
            b.rotation_euler = (0, 0, 0)
            b.location = (0, 0, 0)
        for n, r in frames[f].items():
            if r[0] == "loc":
                pb[n].location = r[1:]
            else:
                pb[n].rotation_euler = [math.radians(x) for x in r]
        for b in pb:
            b.keyframe_insert("rotation_euler", frame=f)
            b.keyframe_insert("location", frame=f)
    act.use_fake_user = True
    track = rig.animation_data.nla_tracks.new()
    track.name = action
    track.strips.new(action, int(min(frames)), act)
    rig.animation_data.action = None
    return act

def both(d, name, l, r=None):
    """ตั้งค่ากระดูกซ้ายขวา (ขวากลับแกน y/z ให้สมมาตร)"""
    d[name + ".L"] = l
    d[name + ".R"] = r if r else (l[0], -l[1], -l[2])
    return d

# ท่ายืน: หายใจ หางแกว่ง ปีกพับครึ่งขยับช้าๆ (วน 60 เฟรม)
def idle(f):
    u = math.sin(f / 60 * 2 * math.pi)
    d = {"chest": (1.5 * u, 0, 0), "neck2": (-2 * u, 0, 0), "neck4": (2 * u, 0, 3 * u), "head": (-3 * u, 0, -2 * u),
         "tail2": (0, 0, 6 * u), "tail3": (0, 0, 8 * u), "tail4": (0, 0, 10 * u), "tail5": (0, 0, 12 * u), "jaw": (-3 - 3 * u, 0, 0)}
    both(d, "wing1", (10, -15 + 4 * u, 25))
    both(d, "wing2", (0, 10, -35 - 4 * u))
    return d
key("Idle", {f: idle(f) for f in range(0, 61, 10)})

# พ่นไฟ: เงยหัวง้าง (0–24) แล้วยื่นคอพุ่งไปหน้า อ้าปากค้าง (24–70) กลับท่าเดิม (70–90)
def breath(f):
    if f <= 24: u, k = f / 24, 0
    elif f <= 70: u, k = 1, (f - 24) / 46
    else: u, k = 1 - (f - 70) / 20, 1
    wind = u * (1 - min(1, k * 4))
    fire = min(1, k * 4) * (1 if f <= 70 else u)
    sh = math.sin(f * 1.7) * 1.5 * fire
    # หมุนแกน x บวก = เงยขึ้น: ง้างเงยคอ แล้วตอนพ่นยื่นคอไปหน้าก้มหัวลงราว 25 องศา
    d = {"chest": (6 * wind + 2 * fire, 0, 0), "neck1": (8 * wind - 3 * fire, 0, 0), "neck2": (10 * wind - 5 * fire, 0, 0),
         "neck3": (8 * wind - 5 * fire + sh, 0, 0), "neck4": (6 * wind - 6 * fire, 0, sh), "head": (10 * wind - 8 * fire, 0, 0),
         "jaw": (-8 * wind - 34 * fire, 0, 0), "tail2": (8 * wind, 0, 0), "tail3": (10 * wind, 0, 0), "tail4": (8 * wind, 0, 0)}
    both(d, "wing1", (10 + 15 * wind, -15 - 25 * wind, 25 + 30 * wind))
    both(d, "wing2", (0, 10, -35 + 30 * wind))
    return d
key("Breath", {f: breath(f) for f in list(range(0, 91, 6)) + [90]})

# กระพือปีก: ปีกกางเต็ม ตีลง-ยกขึ้น (วน 24 เฟรม) · หน้าเว็บยกตัวลอยขึ้นลงตามจังหวะเอง
def fly(f):
    u = math.sin(f / 24 * 2 * math.pi)
    d = {"hips": (8, 0, 0), "chest": (-4, 0, 0), "neck2": (6, 0, 0), "neck4": (-4, 0, 0),
         "tail1": (-6, 0, 0), "tail2": (3 * u, 0, 6 * u), "tail3": (4 * u, 0, 8 * u), "tail4": (0, 0, 10 * u),
         "jaw": (-6, 0, 0)}
    for leg in ("fleg1", "rleg1"):
        both(d, leg, (35 if leg == "rleg1" else -30, 0, 0))
    # กระพือ: หมุนรอบแกน x ของกระดูกปีก (ยก/ตี) · ปลายปีกตามช้ากว่าโคนเล็กน้อย
    both(d, "wing1", (40 * u, 0, 0), (40 * u, 0, 0))
    both(d, "wing2", (22 * u + 6, 0, 0), (22 * u + 6, 0, 0))
    for i in range(4):
        both(d, f"wfin{i}", (10 * u, 0, 0), (10 * u, 0, 0))
    return d
key("Fly", {f: fly(f) for f in range(0, 25, 3)})

# ---------------- ส่งออก ----------------
for o in bpy.context.view_layer.objects:
    o.select_set(o in (rig, dragon))
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", use_selection=True, export_animations=True,
                          export_animation_mode="NLA_TRACKS", export_apply=False, export_yup=True)
print("ส่งออกแล้ว:", OUT, "จุด", len(me.vertices), "หน้า", len(me.polygons))
if OUT_BLEND:
    bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND)
