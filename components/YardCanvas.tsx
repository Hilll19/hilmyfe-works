'use client';

import Batch from './Batch';
import YardBackdrop from './YardBackdrop';
import { Production, Warehouse } from './IndustrialScenes';
import { Billing, Tracker } from './PeopleScenes';
import { Procurement, Gateway } from './DigitalScenes';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, useGLTF } from '@react-three/drei';
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { AdditiveBlending, CanvasTexture, Mesh, MeshStandardMaterial, Object3D } from 'three';
import { DataTexture, Group, LinearFilter, LinearMipmapLinearFilter, MathUtils, PerspectiveCamera, RepeatWrapping, Vector3 } from 'three';
import { canDrive, nearestDock, stations, type DriveInput, type StationId } from '@/lib/yard';

export type YardSceneProps = {
  focus?: StationId;
  active: boolean;
  dark: boolean;
  reduced: boolean;
  input: DriveInput;
  onDock: (station: StationId | undefined) => void;
  onPosition: (x: number, z: number) => void;
  onOpen: (station: StationId) => void;
  onReady: () => void;
};

type Position = [number, number, number];

// Isolate the lamp materials from the GLTF cache shared with case studies.
function useYardModel(scene: Group, dark: boolean) {
  const { model, lamps } = useMemo(() => {
    const model = scene.clone(true);
    const lamps = new Map<MeshStandardMaterial, MeshStandardMaterial>();
    model.traverse(node => {
      if (!(node instanceof Mesh) || !(node.material instanceof MeshStandardMaterial)) return;
      const original = node.material;
      if (!original.emissive.getHex()) return;
      if (!lamps.has(original)) lamps.set(original, original.clone());
      node.material = lamps.get(original)!;
    });
    return { model, lamps };
  }, [scene]);
  useLayoutEffect(() => {
    lamps.forEach((lamp, original) => {
      lamp.emissiveIntensity = dark ? original.emissiveIntensity * 2.2 : 0;
    });
  }, [dark, lamps]);
  useEffect(() => () => lamps.forEach(lamp => lamp.dispose()), [lamps]);
  return model;
}

function NightLights({ vehicle, focus }: { vehicle?: boolean; focus?: StationId }) {
  const glow = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    const gradient = ctx.createRadialGradient(64,64,0,64,64,64);
    for (const [stop,alpha] of [[0,1],[.1,.72],[.28,.26],[.6,.07],[1,0]]) {
      gradient.addColorStop(stop, 'rgba(255,255,255,' + alpha + ')');
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0,0,128,128);
    return new CanvasTexture(canvas);
  }, []);
  useEffect(() => () => glow.dispose(), [glow]);
  const targets = useMemo(() => [-1,1].map(side => {
    const target = new Object3D();
    target.position.set(side * .85, 0, -6);
    return target;
  }), []);
  function halo(at: Position, width: number, height: number, color = '#ffce78') {
    return <sprite position={at} scale={[width,height,1]}>
      <spriteMaterial map={glow} color={color} transparent blending={AdditiveBlending} depthWrite={false} />
    </sprite>;
  }
  if (vehicle) return <>
    {halo([0,1.49,.2],1.2,.56,'#ff981f')}
    {[-1,1].map((side,i) => <group key={side}>
      {halo([side*.476,.74,1.32],.62,.54,'#ff3020')}
      {halo([side*.423,.65,-1.23],.6,.42,'#fff4d6')}
      <primitive object={targets[i]} />
      <spotLight position={[side*.423,.65,-1.24]} target={targets[i]} angle={.41}
        penumbra={.88} intensity={68} distance={11} color="#fff1cb" />
    </group>)}
  </>;
  return <>
    {[-1,1].map(side => <group key={side}>
      {[-22,-7.5,7.5,22].map(x => <group key={x} position={[x,0,side*15.73]}>
        {halo([0,2.13,-side*.28],1.65,1.45)}
        <mesh position={[0,.03,-side*.68]} rotation-x={-Math.PI/2}>
          <planeGeometry args={[4.4,4.4]}/>
          <meshBasicMaterial map={glow} color="#ffd18a" opacity={.38} transparent blending={AdditiveBlending} depthWrite={false}/>
        </mesh>
      </group>)}
    </group>)}
    {stations.filter(s => s.type !== 'billing' && (!focus || s.type === focus)).map(s =>
      <group key={s.type} position={[s.x,.32,s.z]} rotation-y={s.z > 0 ? Math.PI : 0}>
        {[-4.94,4.94].map(x => <group key={x}>{halo([x,4.78,-.89],1.6,1.45)}</group>)}
        {[-3.7,-1.23,1.23,3.7].map(x => <group key={x}>{halo([x,4.15,-2.58],3.3,.85)}</group>)}
      </group>)}
  </>;
}

function Box({ at, size, color }: { at: Position; size: Position; color: string }) {
  return <mesh position={at}><boxGeometry args={size} /><meshStandardMaterial color={color} roughness={0.87} /></mesh>;
}

function Mark({ at, size, color }: { at: Position; size: [number, number]; color: string }) {
  return <mesh position={at} rotation-x={-Math.PI / 2}><planeGeometry args={size} /><meshBasicMaterial color={color} polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-2} /></mesh>;
}

const scenes = { mes: Production, warehouse: Warehouse, sap: Procurement, gateway: Gateway, tracker: Tracker, billing: Billing };

function Station({ station, onOpen, reduced, focus, dark }: {
  dark: boolean;
  focus?: StationId;
  station: (typeof stations)[number];
  onOpen: YardSceneProps['onOpen'];
  reduced: boolean;
}) {
  const { scene } = useGLTF('/models/bay.glb');
  const object = useYardModel(scene, dark);
  const pulse = useRef<Group>(null);
  const side = Math.sign(station.z);
  const Scene = scenes[station.type];
  useFrame(({clock}) => {
    pulse.current?.scale.setScalar(reduced ? 1 : 1 + Math.sin(clock.elapsedTime * 2) * .14);
  });
  return (
    <group position={[station.x, 0, station.z]} visible={!focus || focus === station.type}>
      <Batch>
        <Box at={[0,.14,0]} size={[10.5,.28,7]} color="#202f3e" />
        <Box at={[0,.29,0]} size={[10.4,.06,6.9]} color="#657683" />
        <Box at={[0,.21,-side*3.51]} size={[10.4,.10,.08]} color={station.paint} />
        <group position={[0,.32,0]} rotation-y={side > 0 ? Math.PI : 0}>
          {station.type !== 'billing' && <primitive object={object} />}
          <Scene reduced={reduced} />
        </group>
      </Batch>
      <group ref={pulse} position={[0,.08,-side*4.6]}>
        <mesh rotation-x={-Math.PI / 2}>
          <ringGeometry args={[.73, .78, 40]} />
          <meshBasicMaterial color={station.paint} />
        </mesh>
        <Mark at={[0, .005, 0]} size={[.29, .29]} color={station.paint} />
      </group>
      {!focus && <Html position={[0, .58, -side * 3.6]} center zIndexRange={[2, 1]} style={{ pointerEvents: 'none' }}>
        <button className="yard-pin" type="button" style={{ '--pin': station.paint, pointerEvents: 'auto' } as React.CSSProperties} onClick={() => onOpen(station.type)}>
          <i aria-hidden="true" />{station.name}<span aria-hidden="true">↗</span>
        </button>
      </Html>}
    </group>
  );
}

function Site({ dark }: { dark: boolean }) {
  const concrete = dark ? '#586068' : '#a9aaa0';
  const asphalt = dark ? '#333d47' : '#687175';
  const asphaltGrain = useMemo(() => {
    const size = 64;
    const data = new Uint8Array(size * size * 4);
    const random = MathUtils.seededRandom;
    random(18);
    for (let i = 0; i < data.length; i += 4) {
      const speckle = 208 + Math.floor(random() * 47);
      data.set([speckle, speckle, speckle, 255], i);
    }
    const texture = new DataTexture(data, size, size);
    texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.repeat.set(49, 31);
    texture.generateMipmaps = true;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
    texture.needsUpdate = true;
    return texture;
  }, []);
  useEffect(() => () => asphaltGrain.dispose(), [asphaltGrain]);
  return <>
    <Box at={[0, -.73, 0]} size={[51, 1.4, 33]} color="#293440" />
    <mesh rotation-x={-Math.PI / 2}>
      <planeGeometry args={[50.8,32.8]} />
      <meshStandardMaterial color={asphalt} map={asphaltGrain} roughness={.98} />
    </mesh>
    {[-9, 9].map(z => [-15,0,15].map(x => <Mark key={`${x}/${z}`} at={[x,.035,z]} size={[11.7,8.1]} color={concrete} />))}
    {Array.from({ length: 25 }, (_, index) => <Mark key={index} at={[-24+index*2, .065, 0]} size={[.97, .065]} color="#ccd2c8" />)}
    {[-1, 1].map(side => <group key={side}>
      <Mark at={[0, .065, side * 2.25]} size={[50, .055]} color="#dbb474" />
      <Mark at={[0, .065, side * 16.1]} size={[50, .09]} color="#dbb474" />
      <Box at={[0,.20,side * 16.3]} size={[50.6,.4,.21]} color="#48555d" />
      {[-22, -7.5, 7.5, 22].map(x => <group key={x} position={[x, 0, side * 15.95]}>
        <Box at={[0, .08, 0]} size={[.50,.16,.50]} color="#13232d" />
        <Box at={[0, 1.1, 0]} size={[.11,2.1,.11]} color="#344454" />
        <mesh position={[0,2.17,-.22*side]}>
          <boxGeometry args={[.18,.12,.54]}/>
          <meshStandardMaterial color="#ddd8c6" emissive="#ffca78" emissiveIntensity={dark ? 2 : 0}/>
        </mesh>
      </group>)}
    </group>)}
    {[-25, 25].map(x => <Mark key={x} at={[x,.065,0]} size={[.09,32.2]} color="#dbb474" />)}
    {[-15,-9,-3,3,9,15].map(x => <group key={x}>
      {Array.from({ length: 5 }, (_, i) => <Mark key={i} at={[x+(i-2)*.19,.065,1.91]} size={[.095,.42]} color="#bec8bf" />)}
    </group>)}
  </>;
}

function Yard({ focus, dark, reduced, input, onDock, onPosition, onOpen, onReady }: YardSceneProps) {
  const { scene } = useGLTF('/models/tug.glb?v=pickup');
  const tug = useYardModel(scene, dark);
  const wheels = useMemo(() => ['Front_L', 'Front_R', 'Rear_L', 'Rear_R'].map(name => tug.getObjectByName(`Wheel_${name}`)), [tug]);
  const car = useRef<Group>(null);
  const vehicle = useRef({ x: -3.2, z: 1.15, heading: -Math.PI / 2, speed: 0 });
  const target = useRef(new Vector3());
  const eye = useRef(new Vector3());
  const dock = useRef<StationId | undefined>(undefined);
  const cameraTarget = useRef(new Vector3(0, 0, 0));
  const cameraReady = useRef(false);

  useEffect(onReady, [onReady]);

  useFrame(({ camera, size }, frameDelta) => {
    if (!car.current || !(camera instanceof PerspectiveCamera)) return;
    const dt = Math.min(frameDelta, .05);
    const v = vehicle.current;
    const brake = input.keys.has('down');
    const forward = brake ? -1 : Number(input.keys.has('up'));
    const turn = input.steering || Number(input.keys.has('left')) - Number(input.keys.has('right'));
    v.speed = brake && v.speed > 0 ? Math.max(0, v.speed - 19 * dt)
      : MathUtils.damp(v.speed, forward * (forward < 0 ? 4 : 7.8), forward ? 4 : 6, dt);
    if (turn) v.heading += turn * (v.speed < -.1 ? -1 : 1) * (Math.abs(v.speed) > .2 ? 1.95 : 1.5) * dt;
    const x = v.x - Math.sin(v.heading) * v.speed * dt;
    const z = v.z - Math.cos(v.heading) * v.speed * dt;
    if (canDrive(x, v.z)) v.x = x;
    if (canDrive(v.x, z)) v.z = z;
    if (x !== v.x || z !== v.z) v.speed *= .6;
    car.current.position.set(v.x, .026, v.z);
    car.current.rotation.y = v.heading;
    for (const wheel of wheels) if (wheel) wheel.rotation.x -= v.speed * dt / .275;
    onPosition(v.x, v.z);
    const nextDock = nearestDock(v.x, v.z);
    if (nextDock !== dock.current) { dock.current = nextDock; onDock(nextDock); }

    const portrait = size.width < 650;
    const aheadX = -Math.sin(v.heading);
    const aheadZ = -Math.cos(v.heading);
    const distance = portrait ? 8 : 7.4;
    eye.current.set(v.x - aheadX * distance - aheadZ * 1.65, portrait ? 4.1 : 3.8,
      v.z - aheadZ * distance + aheadX * 1.65);
    target.current.set(v.x + aheadX * 5.1, .65, v.z + aheadZ * 5.1);
    const stop = stations.find(s => s.type === focus);
    if (stop) {
      const distance = Math.max(11.8, 12.2 * size.height / size.width);
      const side = Math.sign(stop.z);
      eye.current.set(stop.x - side * 1.45, 2.35 + distance * .29, stop.z - side * distance);
      target.current.set(stop.x, 2.35, stop.z);
    }
    const blend = !cameraReady.current || reduced ? 1 : 1 - Math.exp(-4.5 * dt);
    cameraReady.current = true;
    camera.position.lerp(eye.current, blend);
    cameraTarget.current.lerp(target.current, blend);
    camera.lookAt(cameraTarget.current);
    camera.fov = MathUtils.lerp(camera.fov, portrait ? 53 : 47, blend);
    camera.updateProjectionMatrix();
  });

  return <>
    <color attach="background" args={[dark ? '#111a24' : '#233e49']} />
    <fog attach="fog" args={[dark ? '#354961' : '#d1dfe1', 22, 75]} />
    <YardBackdrop dark={dark} />
    <hemisphereLight args={['#fff1d0', '#7893bc', 2.25]} />
    <directionalLight position={[-5, 15, 9]} intensity={2.45} color="#ffe0ba" />
    <directionalLight position={[9, 8, -10]} intensity={.95} color="#adcfff" />
    <Batch key={String(dark)}><Site dark={dark} /></Batch>
    {dark && <NightLights focus={focus}/>}
    {stations.map(station => <Station dark={dark} focus={focus} key={station.type} station={station} reduced={reduced} onOpen={onOpen} />)}
    <group visible={!focus} ref={car} position={[-3.2, .026, 1.15]}>
      <mesh position={[0,.079,0]} rotation-x={-Math.PI / 2} scale={[1,1.55,1]}>
        <circleGeometry args={[.92,32]} /><meshBasicMaterial color="#101820" transparent opacity={.32} depthWrite={false} />
      </mesh>
      <primitive object={tug} />
      {dark && <NightLights vehicle/>}
    </group>
  </>;
}

export default function YardCanvas(props: YardSceneProps) {
  return (
    <Canvas frameloop={props.active ? 'always' : 'never'} dpr={[1, 1.3]} camera={{ position: [12, 38, 29], fov: 46, near: .35, far: 125 }} style={{ touchAction: 'pan-y' }}>
      <Suspense fallback={null}><Yard {...props} /></Suspense>
    </Canvas>
  );
}
