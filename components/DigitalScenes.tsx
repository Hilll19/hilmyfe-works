'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { CanvasTexture, Group, MathUtils, Mesh, MeshBasicMaterial, SRGBColorSpace } from 'three';

type Point = [number, number, number];
type Props = { reduced: boolean };
const steel = '#425773', dark = '#15253b', trim = '#90a9be', mint = '#51ffd3', ice = '#6bdcff', red = '#ff624c';
const moving = { moving: true };
const ramp = (value: number) => MathUtils.smoothstep(value, 0, 1);

function Block({ p, s, c = dark }: { p: Point; s: Point; c?: string }) {
  return <mesh position={p}><boxGeometry args={s} /><meshStandardMaterial color={c} roughness={.52} metalness={.26} /></mesh>;
}

// Bake a small set of display states, swapping only when a transaction changes.
function Screen({ p, w, h, pages, page, kind }: {
  p: Point; w: number; h: number; pages: string[]; page?: () => number; kind?: 'sap' | 'web';
}) {
  const material = useRef<MeshBasicMaterial>(null);
  const key = pages.join('|');
  const maps = useMemo(() => key.split('|').map(label => {
    const canvas = document.createElement('canvas');
    canvas.width = kind ? 512 : 384;
    canvas.height = Math.round(canvas.width * h / w);
    const ctx = canvas.getContext('2d')!;
    ctx.scale(canvas.width / 384, canvas.height / 256);
    const rect = (x: number, y: number, width: number, height: number, color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, width, height);
    };
    const text = (content: string, y: number, size: number, color: string) => {
      ctx.fillStyle = color;
      ctx.font = 'bold ' + size + 'px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(content, 192, y, 360);
    };
    if (kind) {
      const sap = kind === 'sap';
      const accent = sap ? '#186ad3' : '#704fd1';
      rect(0, 0, 384, 256, '#e9f4ff');
      rect(0, 0, 384, 63, accent);
      text(sap ? 'SAP ECC' : 'Web portal', 34, 49, '#fff');
      for (let i = 0; i < 3; i++) {
        const y = 76 + i * 37;
        rect(16, y, 352, 32, '#cbddef');
        if (label !== 'Waiting') {
          rect(24, y + 5, 22, 22, accent);
          rect(58, y + 9, 104 + i * 30, 13, '#58769a');
          rect(274, y + 9, 76 - i * 14, 13, '#87a4c2');
        }
      }
      rect(0, 193, 384, 63, label.includes('✓') ? '#027467' : '#133556');
      text(label, 226, 42, '#fff');
    } else {
      rect(0, 0, 384, 256, '#0e1d31');
      ctx.scale(1, w * 256 / (384 * h));
      const height = 384 * h / w;
      text(label, height * .53, height * .69, label === 'DENIED' ? red : label === 'ALLOW' ? mint : '#e2f7ff');
    }
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  }), [key, kind, h, w]);
  useEffect(() => () => maps.forEach(texture => texture.dispose()), [maps]);
  useFrame(() => {
    if (material.current && page) material.current.map = maps[page()];
  });
  return <mesh position={p} userData={moving}>
    <planeGeometry args={[w, h]} />
    <meshBasicMaterial ref={material} map={maps[0]} toneMapped={false} />
  </mesh>;
}

function Terminal({ x, kind, page }: { x: number; kind: 'sap' | 'web'; page: () => number }) {
  return <group position={[x, 0, -.64]} rotation-y={-Math.sign(x) * .16}>
    <Block p={[0,.12,.55]} s={[3.15,.24,3.1]} />
    <Block p={[0,.59,.05]} s={[2.76,.78,1.87]} c={steel} />
    <Block p={[0,1,.55]} s={[3.16,.15,3.05]} c={trim} />
    <Block p={[0,1.38,0]} s={[.64,.74,.42]} />
    <Block p={[0,1.12,0]} s={[1.46,.12,.76]} />
    <Block p={[0,2.8,0]} s={[3.12,2.34,.44]} c={steel} />
    <Block p={[0,2.8,.2]} s={[3.04,2.26,.14]} />
    <Screen p={[0,2.8,.28]} w={2.86} h={2.07} kind={kind} page={page}
      pages={kind === 'sap' ? ['PR / PO', '✓ Synced'] : ['Waiting', 'Review', '✓ Approved']} />
    <Block p={[0,1.14,1.31]} s={[2.24,.12,.84]} />
    {[0,1,2].map(row => Array.from({ length: 9 }, (_, i) =>
      <Block key={row*10+i} p={[(i-4)*.23,1.22,1.08+row*.22]} s={[.19,.07,.16]} c={i === 8 ? ice : steel} />))}
    {[0,1,2].map(i => <Block key={i} p={[0,.46+i*.135,1]} s={[2.18,.06,.06]} />)}
  </group>;
}

export function Procurement({ reduced }: Props) {
  const sync = useRef<Group>(null);
  const form = useRef<Group>(null);
  const phase = useRef(0);
  useFrame(({ clock }) => {
    const t = phase.current = reduced ? 5.4 : clock.elapsedTime % 7;
    if (sync.current) sync.current.rotation.z = -t * Math.PI * 4 / 7;
    if (form.current) {
      const back = t > 3.5;
      const progress = ramp(((back ? t - 3.5 : t) - .25) / 2.45);
      form.current.position.set((back ? -1 : 1) * (progress * 5.6 - 2.8), back ? 1.82 : 3.75, .8);
      form.current.scale.setScalar(Math.min(1, Math.sin(progress * Math.PI) * 5));
    }
  });
  return <group>
    <Terminal x={-2.88} kind="sap" page={() => Number(phase.current > 5.95)} />
    <Terminal x={2.88} kind="web" page={() => phase.current < 2.45 ? 0 : phase.current < 3.45 ? 1 : 2} />
    <Block p={[0,.18,0]} s={[2.16,.36,2.16]} />
    <Block p={[0,.78,0]} s={[1.85,.93,1.78]} c={steel} />
    <Block p={[0,2.47,-.57]} s={[.67,2.87,.5]} />
    <Screen p={[0,.81,.91]} w={1.78} h={.66} pages={['SOAP API']} />
    {[1.82,3.75].map(y => <Block key={y} p={[0,y,0]} s={[3.4,.075,.1]} c={ice} />)}
    <mesh position={[0,2.79,0]} rotation-x={Math.PI / 2}>
      <cylinderGeometry args={[.93,.93,.42,40]} /><meshStandardMaterial color={dark} />
    </mesh>
    <group position={[0,2.79,.25]} ref={sync} userData={moving}>
      {[0,Math.PI].map(a => <group rotation-z={a} key={a}>
        <mesh>
          <torusGeometry args={[.64,.093,8,24,2.4]} /><meshBasicMaterial color={mint} />
        </mesh>
        <mesh position={[.64,-.06,0]} rotation-z={Math.PI}>
          <coneGeometry args={[.22,.33,4]} /><meshBasicMaterial color={mint} />
        </mesh>
      </group>)}
    </group>
    <group ref={form} userData={moving}>
      <Block p={[0,0,0]} s={[.68,.84,.08]} c="#edfaff" />
      <Screen p={[0,0,.05]} w={.6} h={.72} pages={['PR','✓']} page={() => Number(phase.current > 3.5)} />
    </group>
  </group>;
}

const services = ['e-Manifest', 'Speed', 'SMART LMS'];
const level = (i: number) => .82 + 1.32 * i;

export function Gateway({ reduced }: Props) {
  const door = useRef<Group>(null);
  const packet = useRef<Mesh>(null);
  const status = useRef(0);
  useFrame(({ clock }) => {
    const time = reduced ? 2.5 : clock.elapsedTime;
    const t = time % 3.6;
    const route = Math.floor(time / 3.6) % 4;
    const denied = route === 3;
    status.current = t < 1.1 || t > 3.24 ? 0 : denied ? 2 : 1;
    if (door.current) {
      const lift = denied ? 0 : ramp((t-1.1)/.4) - ramp((t-2.18)/.44);
      // Roll the shutter into its housing, keeping the top slat inside.
      door.current.position.y = 2.7 * lift;
      door.current.scale.y = 1 - .8 * lift;
    }
    if (packet.current) {
      const exit = ramp((t-1.36)/1.65);
      const x = -3.1 + 2.43 * ramp(t/.97) + (denied ? -2.43 : 2.86) * exit;
      const y = denied ? 2.14 : 2.14 + (level(route)-2.14) * Math.max(0,x-.36) / 1.83;
      packet.current.position.set(x,y,.48);
      packet.current.rotation.x = t * 3;
      packet.current.scale.setScalar(ramp(t/.25) * (1-ramp((t-3)/.3)));
      (packet.current.material as MeshBasicMaterial).color.set(denied && t > 1.1 ? red : t > 1.1 ? mint : ice);
    }
  });
  return <group>
    <Block p={[-3.28,.2,0]} s={[2.14,.4,2.5]} />
    <Block p={[-3.28,1.48,0]} s={[1.78,2.2,1.85]} c={steel} />
    <Block p={[-3.28,2.92,0]} s={[2.34,1.12,2]} />
    <Screen p={[-3.28,2.92,1.01]} w={2.26} h={.88} pages={['Client']} />
    {[0,1,2,3].map(i => <Block key={i} p={[-3.28,.72+i*.32,.94]} s={[1.34,.15,.08]} c={i === 3 ? ice : dark} />)}
    <Block p={[-1.14,2.14,.31]} s={[2.88,.085,.08]} c={ice} />
    {services.map((name,i) => <group key={name}>
      <group position={[.36,2.14,.31]} rotation-z={Math.atan2(level(i)-2.14,1.83)}>
        <Block p={[1.22,0,0]} s={[2.44,.085,.08]} c={ice} />
      </group>
      <group position={[3.23,level(i),0]}>
        <Block p={[0,0,0]} s={[2.56,1.23,2.34]} c={steel} />
        <Block p={[0,0,1.16]} s={[2.42,1.09,.14]} />
        <Screen p={[0,.15,1.24]} w={2.32} h={.67} pages={[name]} />
        {[0,1,2,3,4].map(j => <Block key={j} p={[-.92+j*.32,-.33,1.24]} s={[.23,.11,.04]} c={trim} />)}
        <Block p={[.88,-.33,1.24]} s={[.35,.11,.04]} c={mint} />
      </group>
    </group>)}
    <Block p={[3.23,.1,0]} s={[2.66,.2,2.4]} />
    <Block p={[0,.16,0]} s={[2.32,.32,3.4]} />
    <group position={[0,0,-1.35]}>
      <Block p={[0,1.89,0]} s={[.61,3.23,.52]} c={steel} />
      <Block p={[0,1.87,.27]} s={[.18,2.7,.06]} c={trim} />
      <Block p={[0,.55,0]} s={[1,.58,.74]} />
    </group>
    <Block p={[0,3.87,0]} s={[2.04,1.4,3.33]} />
    <Screen p={[0,4.19,1.68]} w={1.94} h={.63} pages={['NGINX']} />
    <Screen p={[0,3.54,1.68]} w={1.94} h={.59} pages={['IP + AUTH','ALLOW','DENIED']} page={() => status.current} />
    <group ref={door} userData={moving}>
      {[0,1,2,3,4].map(i => <Block key={i} p={[0,.65+i*.48,0]} s={[.23,.25,2.25]} c="#ffae48" />)}
    </group>
    <mesh ref={packet} userData={moving}>
      <boxGeometry args={[.5,.5,.5]} /><meshBasicMaterial color={ice} toneMapped={false} />
    </mesh>
  </group>;
}
