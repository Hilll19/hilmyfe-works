'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Group, Object3D, MathUtils } from 'three';

function Model({ name, onReady }: { name: string; onReady: () => void }) {
  const { scene: source } = useGLTF(`/models/${name}.glb`);
  const scene = useMemo(() => source.clone(true), [source]);
  const group = useRef<Group>(null);
  const parts = useRef<{ ram?: Object3D; shuttle?: Object3D; y: number; x: number }>({ y: 0, x: 0 });

  useEffect(() => {
    const ram = scene.getObjectByName('Ram');
    const shuttle = scene.getObjectByName('Shuttle');
    parts.current = { ram, shuttle, y: ram?.position.y ?? 0, x: shuttle?.position.x ?? 0 };
    onReady();
    return () => {
      if (ram) ram.position.y = parts.current.y;
      if (shuttle) shuttle.position.x = parts.current.x;
    };
  }, [scene, onReady]);

  useFrame(({ clock, pointer }, delta) => {
    if (!group.current) return;
    const time = clock.elapsedTime;
    group.current.rotation.y = MathUtils.damp(group.current.rotation.y, pointer.x * 0.29 + Math.sin(time * 0.65) * 0.16, 4, delta);
    group.current.rotation.x = MathUtils.damp(group.current.rotation.x, -pointer.y * 0.10, 4, delta);
    const { ram, shuttle, y, x } = parts.current;
    if (ram) ram.position.y = y - Math.pow((1 - Math.cos(time * 2.4)) / 2, 4) * 0.5;
    if (shuttle) shuttle.position.x = x + Math.sin(time * 1.55) * 0.72;
  });

  return <group ref={group}><primitive object={scene} /></group>;
}

export default function ModelCanvas({ name, onReady }: { name: string; onReady: () => void }) {
  return (
    <Canvas
      orthographic
      style={{ touchAction: 'pan-y' }}
      camera={{ position: [6.8, 6.2, 9], zoom: 1, near: 0.1, far: 50 }}
      dpr={[1, 1.5]}
      onCreated={({ camera }) => camera.lookAt(0, 0.86, 0)}
    >
      <CameraFit />
      <hemisphereLight args={['#fff5e4', '#6678b0', 2.2]} />
      <directionalLight position={[3, 7, 5]} intensity={2.7} color="#ffeed8" />
      <directionalLight position={[-4, 2, -3]} intensity={1.8} color="#abc6ff" />
      <Suspense fallback={null}>
        <Model name={name} onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}

function CameraFit() {
  useFrame(({ camera, size }) => {
    const zoom = Math.min(size.width / 6.6, size.height / 5.25);
    if (camera.zoom !== zoom) {
      camera.zoom = zoom;
      camera.updateProjectionMatrix();
    }
  });
  return null;
}
