"""Modular factory bay, front facing Blender -Y."""
from pathlib import Path
import bpy

root = Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(name,c,glow=0):
    m=bpy.data.materials.new(name)
    m.diffuse_color=(*c,1)
    m.use_nodes=True
    bs=m.node_tree.nodes.get("Principled BSDF")
    bs.inputs["Base Color"].default_value=m.diffuse_color
    bs.inputs["Emission Color"].default_value=m.diffuse_color
    bs.inputs["Emission Strength"].default_value=glow
    return m

frame=mat("Gunmetal",(.039,.067,.095))
steel=mat("Galvanized",(.19,.25,.28))
panels=mat("Slate",(.08,.135,.177))
glass=mat("Clerestory",(.27,.52,.66),.38)
lamp=mat("Work light",(.99,.76,.43),2)
trim=mat("Safety",(.95,.38,.04))

def part(x,y,z,w,d,h,m):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z))
    obj=bpy.context.object
    obj.dimensions=(w,d,h)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    obj.data.materials.append(m)
    edge=obj.modifiers.new("Fold","BEVEL")
    edge.width=min(.026,min(w,d,h)/5)
    edge.segments=2
    obj.modifiers.new("Normals","WEIGHTED_NORMAL")

part(0,3.27,2.58,10,.24,5.16,panels)
for i in range(49):
    part((i-24)*.2,3.14,2.15,.045,.07,4.3,frame)
for i in range(16):
    part((i-7.5)*.61,3.115,4.69,.56,.055,.66,glass)
for z in [.18,4.28,5.13]:
    part(0,3.08,z,10.16,.29,.14,frame)
for x in [-4.94,-2.47,0,2.47,4.94]:
    part(x,3.05,2.6,.18,.23,5.2,steel)
    part(x,2.93,2.6,.24,.06,5.2,frame)
    part(x,3,.26,.34,.4,.52,steel)
    part(x,2.97,.56,.35,.41,.09,trim)
for x in [-4.94,4.94]:
    part(x,1.96,5.13,.19,2.25,.22,frame)
    part(x,1.05,4.93,.25,.3,.25,steel)
    part(x,1.05,4.79,.21,.27,.045,lamp)
for x in [-3.7,-1.23,1.23,3.7]:
    part(x,2.84,4.22,1.85,.45,.12,steel)
    part(x,2.65,4.16,1.67,.12,.08,lamp)
bpy.ops.wm.save_as_mainfile(filepath=str(root/"assets/bay.blend"))
bpy.ops.export_scene.gltf(filepath=str(root/"public/models/bay.glb"),export_apply=True)
