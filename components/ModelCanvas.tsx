'use client';

import { Canvas, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Suspense, useLayoutEffect, useMemo } from 'react';
import { stations, type StationId } from '@/lib/yard';
import Batch from './Batch';
import { Production, Warehouse } from './IndustrialScenes';
import { Procurement, Gateway } from './DigitalScenes';
import { Billing, Tracker } from './PeopleScenes';

const scenes = { mes: Production, warehouse: Warehouse, sap: Procurement, gateway: Gateway, tracker: Tracker, billing: Billing };

function Diorama({ name, reduced }: { name: StationId; reduced: boolean }) {
  const { scene } = useGLTF('/models/bay.glb');
  const bay = useMemo(() => scene.clone(true), [scene]);
  const Scene = scenes[name];
  const paint = stations.find(station => station.type === name)?.paint;
  return (
    <Batch>
      <mesh position-y={-.18}>
        <boxGeometry args={[10.5, .28, 7]} />
        <meshStandardMaterial color="#202f3e" />
      </mesh>
      <mesh position-y={-.03}>
        <boxGeometry args={[10.4, .06, 6.9]} />
        <meshStandardMaterial color="#657683" />
      </mesh>
      <mesh position={[0, -.11, 3.51]}>
        <boxGeometry args={[10.4, .10, .08]} />
        <meshStandardMaterial color={paint} />
      </mesh>
      {name !== 'billing' && <primitive object={bay} />}
      <Scene reduced={reduced} />
    </Batch>
  );
}

function CameraFit() {
  const { camera, size, invalidate } = useThree();
  useLayoutEffect(() => {
    camera.lookAt(0, 2.38, 0);
    camera.zoom = Math.min(size.width / 11.8, size.height / 7.95);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size, invalidate]);
  return null;
}

export default function ModelCanvas({ name, reduced, active }: {
  name: StationId;
  reduced: boolean;
  active: boolean;
}) {
  return (
    <Canvas
      orthographic
      frameloop={active && !reduced ? 'always' : 'demand'}
      style={{ touchAction: 'pan-y' }}
      camera={{ position: [1.55, 6.3, 15], near: .1, far: 50 }}
      dpr={[1, 1.5]}
    >
      <CameraFit />
      <hemisphereLight args={['#fff1d0', '#7893bc', 2.25]} />
      <directionalLight position={[-5, 15, 9]} intensity={2.45} color="#ffe0ba" />
      <directionalLight position={[9, 8, -10]} intensity={.95} color="#adcfff" />
      <Suspense fallback={null}>
        <Diorama name={name} reduced={reduced} />
      </Suspense>
    </Canvas>
  );
}
