"""Run in Blender background mode to regenerate the portfolio models and previews."""
import math
from pathlib import Path

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "public" / "models"
OUTPUT.mkdir(parents=True, exist_ok=True)
(ROOT / "assets").mkdir(exist_ok=True)


def material(name, hex_color, metal=0):
    color = tuple((int(hex_color[i:i+2], 16) / 255) ** 2.2 for i in (0, 2, 4))
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = mat.diffuse_color
    shader.inputs["Metallic"].default_value = metal
    shader.inputs["Roughness"].default_value = 0.38
    return mat


bpy.ops.wm.read_factory_settings(use_empty=True)
blue = material("Cobalt powder coat", "314ac8", 0.18)
cream = material("Warm enamel", "f9eccf")
orange = material("Safety orange", "fd6a36")
black = material("Graphite", "242941", 0.24)
silver = material("Brushed alloy", "aaaec4", 0.43)
mint = material("Status green", "b8f4a3")


def box(name, position, size, mat, bevel=0.035, rotation=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=position)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.rotation_euler.z = rotation
    obj.data.materials.append(mat)
    edge = obj.modifiers.new("Rounded machined edges", "BEVEL")
    edge.width = bevel
    edge.segments = 2
    obj.modifiers.new("Weighted normals", "WEIGHTED_NORMAL")
    return obj


def line(name, start, end, radius, mat):
    diff = Vector(end) - Vector(start)
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=radius, depth=diff.length,
                                       location=(Vector(start) + Vector(end)) / 2)
    obj = bpy.context.object
    obj.name = name
    obj.rotation_euler = diff.to_track_quat("Z", "Y").to_euler()
    obj.data.materials.append(mat)
    for polygon in obj.data.polygons:
        polygon.use_smooth = len(polygon.vertices) == 4
    return obj


def base():
    box("Plinth", (0, 0, 0.13), (4.8, 3.25, 0.26), black, 0.09)
    box("Deck", (0, 0, 0.30), (4.65, 3.1, 0.14), cream, 0.06)


def mes():
    base()
    box("Press bed", (-0.45, 0.36, 0.60), (2.02, 1.5, 0.50), blue)
    for x in (-1.25, 0.35):
        for y in (-0.21, 0.93):
            line("Guide pillar", (x,y,0.8), (x,y,2.35), 0.085, silver)
    box("Press housing", (-0.45, 0.36, 2.43), (2.04, 1.49, 0.55), blue, 0.08)
    box("Front fascia", (-0.45, -0.402, 2.45), (1.58, 0.045, 0.22), orange)
    line("Hydraulic piston", (-0.45,0.36,1.75), (-0.45,0.36,2.23), 0.18, silver)
    box("Ram", (-0.45, 0.36, 1.63), (1.12, 0.81, 0.20), orange)
    box("Die", (-0.45, 0.36, 0.91), (1.00, 0.72, 0.15), black)
    box("Conveyor frame", (0.62, -0.91, 0.60), (2.9, 0.73, 0.22), blue)
    for j in range(11):
        x = -0.68 + j * 0.25
        line("Conveyor roller", (x,-1.25,0.77), (x,-0.57,0.77), 0.082, silver)
    box("Shuttle", (0.87, -0.91, 0.89), (0.47, 0.46, 0.13), orange)
    box("Console stand", (1.62, 0.71, 0.94), (0.23, 0.23, 1.2), silver)
    box("Console", (1.62, 0.55, 1.68), (0.96, 0.35, 0.71), black)
    box("Console display", (1.62, 0.366, 1.70), (0.76, 0.026, 0.49), blue)
    for j, h in enumerate((0.08, 0.13, 0.10, 0.22, 0.28)):
        box("Output bar", (1.35+j*0.13, 0.345, 1.51+h/2), (0.08,0.027,h), mint, 0.007)
    for i, mat in enumerate((orange, cream, mint)):
        line("Stack light", (-1.08,0.66,2.68+i*0.12), (-1.08,0.66,2.80+i*0.12), 0.095, mat)


def gateway():
    base()
    for x, y, count in [(-1.25,0.58,3),(0,0.36,4),(1.25,0.64,3)]:
        for j in range(count):
            z = 0.6+j*0.39
            box("Server chassis", (x,y,z), (0.95,1.0,0.33), blue if x == 0 else black)
            box("Drive bay", (x,y-0.51,z), (0.52,0.035,0.12), silver)
            box("Status LED", (x+0.32,y-0.52,z), (0.10,0.045,0.055), mint)
        line("Network line", (x,-0.88,0.43), (x,y-0.5,0.43), 0.04, orange)
    box("Gateway switch", (0,-0.88,0.57), (3.65,0.55,0.29), orange)


def sheet(x, y, z, angle, color):
    box("Document", (x,y,z), (1.65,2.18,0.12), color, 0.06, angle)
    for i, width in enumerate((0.87,0.60,1.12,0.85)):
        v = 0.64 - i*0.32
        box("Document rule", (x-math.sin(angle)*v,y+math.cos(angle)*v,z+0.07),
            (width,0.10,0.045), blue if color == cream else cream, 0.015, angle)


def sap():
    base()
    sheet(-0.62,0.08,0.69,-0.22,blue)
    sheet(0.38,-0.09,0.99,0.18,cream)
    line("Approval seal", (0.93,-0.59,1.02), (0.93,-0.59,1.23), 0.44, orange)
    line("Seal mark", (0.69,-0.59,1.25), (1.16,-0.59,1.25), 0.045, cream)


def warehouse():
    base()
    for x in (-1.7, 0, 1.7):
        for y in (0.06,1.07):
            box("Rack upright", (x,y,1.43), (0.11,0.12,2.15), blue)
    for level in range(3):
        z = 0.54 + level*0.75
        box("Shelf", (0,0.56,z), (3.55,1.13,0.13), orange)
        for x in (-1.21,-0.50,0.55,1.21):
            if level == 1 and x == -0.50:
                continue
            box("Stock carton", (x,0.52,z+0.33), (0.59,0.82,0.51), cream)
            box("Stock label", (x,0.096,z+0.35), (0.35,0.035,0.11), black)
    box("Receiving tote", (0.65,-0.86,0.60), (1.00,0.76,0.46), blue)


def tracker():
    base()
    for x,y,z,mat in [(-0.95,0.49,0.62,blue),(-0.95,0.49,1.14,blue),(0.86,-0.37,0.62,orange)]:
        box("Tote floor", (x,y,z-0.20), (1.58,1.08,0.12), mat)
        for dy in (-0.52,0.52):
            box("Tote long side", (x,y+dy,z), (1.62,0.10,0.48), mat)
        for dx in (-0.76,0.76):
            box("Tote end", (x+dx,y,z), (0.10,1.03,0.48), mat)
        box("Identification plate", (x,y-0.58,z), (0.46,0.035,0.29), cream)
        for j in range(5):
            box("Scan mark", (x-0.14+j*0.07,y-0.608,z), (0.03,0.012,0.17), black, 0.003)


def billing():
    base()
    sheet(-0.45,0.1,0.70,-0.24,cream)
    box("Debit card", (0.47,-0.09,1.01), (2.47,1.54,0.20), blue, 0.10, 0.18)
    box("Card chip", (-0.24,-0.23,1.13), (0.44,0.34,0.08), orange, 0.04, 0.18)
    for x in (0.25,0.65,1.04):
        box("Card emboss", (x,-0.45+(x-0.25)*0.18,1.13), (0.28,0.08,0.045), cream, 0.012, 0.18)


models = {"mes": mes, "gateway": gateway, "sap": sap,
          "warehouse": warehouse, "tracker": tracker, "billing": billing}
for key, build in models.items():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    build()
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(filepath=str(OUTPUT / f"{key}.glb"),
                              export_format="GLB", use_selection=True, export_apply=True)
    scene = bpy.context.scene
    bpy.ops.object.camera_add(location=(6.8, -9, 6.2))
    camera = bpy.context.object
    camera.rotation_euler = (Vector((0, 0, 0.86)) - camera.location).to_track_quat("-Z", "Y").to_euler()
    camera.data.type = "ORTHO"
    camera.data.ortho_scale = 6.6
    scene.camera = camera
    scene.render.engine = "BLENDER_WORKBENCH"
    scene.display.shading.light = "STUDIO"
    scene.display.shading.color_type = "MATERIAL"
    scene.display.shading.show_cavity = True
    scene.display.shading.cavity_type = "BOTH"
    scene.display.shading.show_shadows = True
    scene.view_settings.view_transform = "Standard"
    scene.render.film_transparent = True
    scene.render.resolution_x = 800
    scene.render.resolution_y = 660
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.filepath = str(OUTPUT / f"{key}.webp")
    if key == "mes":
        bpy.ops.wm.save_as_mainfile(filepath=str(ROOT / "assets" / "press.blend"))
    bpy.ops.render.render(write_still=True)
