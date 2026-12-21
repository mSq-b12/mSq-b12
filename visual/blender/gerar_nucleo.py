"""Cena procedural original do núcleo mSq. Exemplo para Blender 4.x.
Executar no Blender: blender -b -P gerar_nucleo.py
O arquivo .blend é salvo ao lado deste script. A execução exige Blender.
"""
import bpy
import math
from pathlib import Path
from mathutils import Vector

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)

def center(t):
    return Vector(((2 + math.cos(3*t))*math.cos(2*t),
                   (2 + math.cos(3*t))*math.sin(2*t), math.sin(3*t)))

vertices, faces = [], []
segments, sides = 240, 32
for i in range(segments):
    t = math.tau*i/segments
    point = center(t)
    tangent = (center(t+.001)-center(t-.001)).normalized()
    normal = tangent.cross(Vector((0, 0, 1))).normalized()
    binormal = tangent.cross(normal).normalized()
    for j in range(sides):
        angle = math.tau*j/sides
        vertices.append(point + .30*(normal*math.cos(angle)+binormal*math.sin(angle)))
        a = i*sides+j
        b = i*sides+(j+1)%sides
        c = ((i+1)%segments)*sides+(j+1)%sides
        d = ((i+1)%segments)*sides+j
        faces.append((a,b,c,d))
mesh = bpy.data.meshes.new("Núcleo paramétrico")
mesh.from_pydata(vertices, [], faces)
mesh.update()
obj = bpy.data.objects.new("Núcleo mSq", mesh)
bpy.context.collection.objects.link(obj)
for face in mesh.polygons:
    face.use_smooth = True
mat = bpy.data.materials.new("Metal acetinado")
mat.diffuse_color = (.75,.46,.18,1)
mat.use_nodes = True
bsdf = mat.node_tree.nodes.get("Principled BSDF")
bsdf.inputs["Base Color"].default_value = (.75,.46,.18,1)
bsdf.inputs["Metallic"].default_value = .72
bsdf.inputs["Roughness"].default_value = .24
obj.data.materials.append(mat)
obj.rotation_euler = (.35,0,0)
obj.keyframe_insert(data_path="rotation_euler", frame=1)
obj.rotation_euler.z = math.tau
obj.keyframe_insert(data_path="rotation_euler", frame=121)
def aim(item, target=(0,0,0)):
    item.rotation_euler = (Vector(target)-item.location).to_track_quat("-Z","Y").to_euler()
bpy.ops.object.camera_add(location=(0,-8,5))
camera = bpy.context.object
aim(camera)
camera.data.type = "ORTHO"
camera.data.ortho_scale = 8
bpy.context.scene.camera = camera
for loc, color, power in [((3,-4,6),(1,.73,.42),900),((-4,0,3),(.37,.50,1),700),((1,3,2),(.32,1,.77),500)]:
    bpy.ops.object.light_add(type="AREA", location=loc)
    light=bpy.context.object
    light.data.energy=power
    light.data.color=color
    light.data.shape="DISK"
    light.data.size=4
    aim(light)
scene=bpy.context.scene
scene.render.resolution_x=760
scene.render.resolution_y=300
scene.render.resolution_percentage=100
scene.frame_start=1
scene.frame_end=120
scene.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=str(Path(__file__).resolve().with_name("nucleo-msq.blend")))
