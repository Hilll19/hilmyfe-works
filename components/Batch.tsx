import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { BufferAttribute, BufferGeometry, Group, Matrix4, Mesh, MeshStandardMaterial, Object3D } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Keep joints independent, combining rigid parts in each joint's local space.
export default function Batch({ children }: { children: ReactNode }) {
  const root = useRef<Group>(null);
  useLayoutEffect(() => {
    if (!root.current) return;
    root.current.updateWorldMatrix(true, true);
    const buckets = new Map<Object3D, Mesh[]>();
    function collect(node: Object3D, anchor: Object3D) {
      if (node.userData.moving) anchor = node;
      if (node instanceof Mesh && node !== anchor && node.visible && !('isInstancedMesh' in node) &&
          node.material instanceof MeshStandardMaterial && !node.material.map &&
          !node.material.transparent && !node.material.emissive.getHex() &&
          node.geometry.attributes.normal && !node.geometry.attributes.color) {
        if (!buckets.has(anchor)) buckets.set(anchor, []);
        buckets.get(anchor)!.push(node);
      }
      node.children.forEach(child => collect(child, anchor));
    }
    collect(root.current, root.current);
    const merged: Mesh<BufferGeometry,MeshStandardMaterial>[] = [];
    buckets.forEach((parts, anchor) => {
      if (parts.length < 2) return;
      const inverse = new Matrix4().copy(anchor.matrixWorld).invert();
      const geometries = parts.map(part => {
        const g = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry.clone();
        for (const key of Object.keys(g.attributes)) if (key !== 'position' && key !== 'normal') g.deleteAttribute(key);
        g.applyMatrix4(new Matrix4().multiplyMatrices(inverse, part.matrixWorld));
        const colors = new Float32Array(g.attributes.position.count * 3);
        const { color } = part.material as MeshStandardMaterial;
        for (let i = 0; i < colors.length; i += 3) color.toArray(colors, i);
        g.setAttribute('color', new BufferAttribute(colors, 3));
        return g;
      });
      const geometry = mergeGeometries(geometries);
      geometries.forEach(g => g.dispose());
      if (!geometry) return;
      const mesh = new Mesh(geometry, new MeshStandardMaterial({vertexColors:true, roughness:.68, metalness:.09}));
      parts.forEach(part => { part.visible = false; });
      anchor.add(mesh);
      merged.push(mesh);
    });
    return () => {
      buckets.forEach(parts => parts.forEach(part => { part.visible = true; }));
      merged.forEach(mesh => {
        mesh.removeFromParent();
        mesh.geometry.dispose();
        mesh.material.dispose();
      });
    };
  }, []);
  return <group ref={root}>{children}</group>;
}
