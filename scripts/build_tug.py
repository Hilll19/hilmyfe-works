"""Build the yard's service pickup, facing local +Y, and export for Three.js."""
import math
from pathlib import Path

import bpy
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
root = Path(__file__).resolve().parents[1]


def paint(name, color, metallic=0, roughness=.43, emission=0):
    material = bpy.data.materials.new(name)
    material.diffuse_color = (*color, 1)
    material.use_nodes = True
    shader = material.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = material.diffuse_color
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Emission Color"].default_value = material.diffuse_color
    shader.inputs["Emission Strength"].default_value = emission
    return material


orange = paint("Burnt orange powder coat", (.60, .124, .025), .32, .32)
rubber = paint("Tire rubber", (.026, .030, .035), 0, .86)
trim = paint("Charcoal polymer", (.048, .060, .072), .08, .51)
alloy = paint("Brushed alloy", (.40, .45, .49), .72, .35)
glass = paint("Smoked blue glazing", (.045, .106, .15), .38, .20)
white = paint("LED headlamps", (.92, .89, .72), .08, .25, .85)
red = paint("Red tail lamps", (.70, .019, .011), .05, .26, .55)
amber = paint("Roof beacon", (.92, .31, .024), .1, .25, .5)
ivory = paint("Identification plate", (.76, .76, .68), .05, .58)


def finish(obj, material, edge):
    obj.data.materials.append(material)
    if edge:
        modifier = obj.modifiers.new("Machined edge", "BEVEL")
        modifier.width = edge
        modifier.segments = 3
    obj.modifiers.new("Weighted normals", "WEIGHTED_NORMAL")
    return obj


def box(name, pos, size, material, edge=.015, tilt=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pos)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.rotation_euler.x = tilt
    return finish(obj, material, edge)


def cylinder(name, pos, radius, depth, material, axle=False, edge=.012):
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=radius, depth=depth, location=pos,
                                       rotation=(0, math.pi / 2, 0) if axle else (0, 0, 0))
    obj = bpy.context.object
    obj.name = name
    for face in obj.data.polygons:
        face.use_smooth = len(face.vertices) == 4
    return finish(obj, material, edge)


def loft(name, lower, upper, material):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(lower + upper, [], [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return finish(obj, material, .024)


box("Ladder frame", (0, 0, .34), (1.09, 2.34, .24), trim, .07)
box("Battery skid", (0, -.14, .24), (.72, 1.02, .16), alloy, .047)
loft("Sloped front hood",
     [(-.57,.28,.51),(.57,.28,.51),(.56,1.17,.48),(-.56,1.17,.48)],
     [(-.53,.30,.85),(.53,.30,.85),(.51,1.10,.71),(-.51,1.10,.71)], orange)
box("Front grille housing", (0, 1.166, .59), (.59,.05,.164), trim, .021)
for z in (.547, .587, .627):
    box("Grille slot", (0, 1.199, z), (.49, .018, .011), alloy, .003)
box("Front impact bumper", (0, 1.238, .394), (1.20,.15,.15), trim, .04)
box("Front skid lip", (0, 1.287, .365), (.58,.051,.065), alloy)

loft("Cab glazing",
     [(-.46,-.47,.72),(.46,-.47,.72),(.48,.39,.80),(-.48,.39,.80)],
     [(-.40,-.43,1.36),(.40,-.43,1.36),(.39,.13,1.36),(-.39,.13,1.36)], glass)
box("Cab roof", (0,-.16,1.374), (.94,.77,.095), orange, .054)
box("Roof warning light base", (0,-.13,1.429), (.42,.154,.054), trim, .022)
box("Roof warning light", (0,-.13,1.474), (.38,.13,.054), amber, .02)
box("Cargo bed liner", (0,-.82,.602), (1.0,.71,.09), trim, .021)
box("Tailgate", (0,-1.21,.695), (1.115,.118,.27), orange, .036)
box("Tailgate handle", (0,-1.278,.762), (.19,.035,.048), trim)
box("Service plate", (0,-1.278,.638), (.31,.027,.091), ivory)
box("Rear impact bumper", (0,-1.285,.397), (1.20,.16,.14), trim, .033)
box("Rear tow receiver", (0,-1.388,.338), (.18,.14,.095), alloy)
for x in (-.33,-.22,-.11,0,.11,.22,.33):
    box("Cargo bed rib", (x,-.83,.655), (.024,.61,.017), alloy, .003)

for side in (-1, 1):
    box("Lower cab door", (side*.498,-.036,.655), (.124,.78,.30), orange, .049)
    box("Windshield pillar", (side*.425,.25,1.09), (.065,.06,.58), trim, .013, .43)
    box("Rear cab pillar", (side*.433,-.423,1.08), (.066,.088,.57), trim)
    box("Door handle", (side*.567,-.30,.756), (.023,.10,.027), trim, .004)
    box("Side step", (side*.583,-.008,.397), (.18,.56,.065), alloy, .017)
    box("Mirror arm", (side*.566,.266,.967), (.20,.044,.042), trim)
    box("Mirror pod", (side*.67,.263,.994), (.12,.068,.098), trim, .024)
    box("Mirror glass", (side*.67,.225,.994), (.077,.014,.066), alloy, .007)
    box("Headlight housing", (side*.423,1.161,.637), (.23,.056,.135), trim)
    box("White front LED", (side*.423,1.197,.649), (.173,.026,.071), white, .012)
    box("Amber front indicator", (side*.511,1.184,.599), (.047,.021,.021), amber, .004)
    box("Cargo bed outer panel", (side*.526,-.822,.727), (.118,.74,.23), orange, .035)
    box("Cargo bed rail", (side*.527,-.82,.84), (.136,.742,.039), trim)
    box("Red rear light stack", (side*.476,-1.276,.71), (.139,.037,.143), red)
    box("Reverse lamp", (side*.476,-1.296,.674), (.102,.012,.027), white, .004)
    for axle, y in (("Front", .78), ("Rear", -.78)):
        x = side*.582
        box("Wheel arch cap", (x,y,.538), (.183,.64,.097), trim, .039)
        wheel = bpy.data.objects.new(f"Wheel_{axle}_{'L' if side < 0 else 'R'}", None)
        bpy.context.collection.objects.link(wheel)
        wheel.location = (x,y,.279)
        pieces = [cylinder("All-terrain tire", (0,0,0), .275,.208,rubber,True,.027),
                  cylinder("Inset rim", (side*.104,0,0), .166,.027,alloy,True),
                  cylinder("Hub", (side*.121,0,0), .073,.028,trim,True,.007)]
        for i in range(5):
            angle = i * math.tau / 5
            pieces.append(cylinder("Wheel lug", (side*.137,math.cos(angle)*.109,math.sin(angle)*.109),
                                   .017,.013,trim,True,.003))
        for part in pieces:
            part.parent = wheel

# The Blender source opens with the asset centered, facing its front quarter.
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == "VIEW_3D":
            view = area.spaces.active.region_3d
            view.view_location = (0,0,.65)
            view.view_distance = 4.8
            view.view_rotation = Vector((-3,-4,-2)).to_track_quat('-Z','Y')

bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(root / "assets" / "tug.blend"))
bpy.ops.export_scene.gltf(filepath=str(root / "public" / "models" / "tug.glb"),
                          export_format="GLB", export_apply=True)
