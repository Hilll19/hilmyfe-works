'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CanvasTexture, Group, MathUtils, Mesh, MeshBasicMaterial, SRGBColorSpace } from 'three';
import { Person } from './PeopleScenes';

type Props = { reduced: boolean };
type XYZ = [number, number, number];
const moving = { moving: true };
const ink = '#192838', steel = '#52687b', silver = '#c0d0d4', amber = '#ffac16', orange = '#f16c21';
const mint = '#58f8cc', sky = '#5acaff';
const ramp = MathUtils.smootherstep;

function Block({ p, s, c, glow = false }: { p: XYZ; s: XYZ; c: string; glow?: boolean }) {
  return <mesh position={p}>
    <boxGeometry args={s} />
    {glow ? <meshBasicMaterial color={c} /> : <meshStandardMaterial color={c} />}
  </mesh>;
}

function Drum({ p, r, h, c, axis = 'y' }: { p: XYZ; r: number; h: number; c: string; axis?: 'x'|'y'|'z' }) {
  return <mesh position={p} rotation={[axis === 'z' ? Math.PI / 2 : 0, 0, axis === 'x' ? Math.PI / 2 : 0]}>
    <cylinderGeometry args={[r,r,h,16]} /><meshStandardMaterial color={c} />
  </mesh>;
}

function Parcel({ p, c = '#cd8749' }: { p: XYZ; c?: string }) {
  return <group position={p}>
    <Block p={[0,.45,0]} s={[1.34,.9,1.2]} c={c} />
    <Block p={[0,.46,0]} s={[.17,.91,1.21]} c="#f1ca91" />
    <Block p={[.39,.56,.605]} s={[.36,.28,.02]} c="#fcf3dd" />
    <Block p={[.39,.56,.618]} s={[.24,.09,.01]} c={ink} />
  </group>;
}

function Rack({ p, open = false }: { p: XYZ; open?: boolean }) {
  return <group position={p}>
    {[-.89,.89].map(x => [-.93,.93].map(z => <group key={x+'/'+z} position={[x,0,z]}>
      <Block p={[0,1.95,0]} s={[.1,3.9,.1]} c="#315686" />
      <Block p={[0,.21,0]} s={[.18,.42,.18]} c={amber} />
    </group>))}
    {[.13,1.61,3.09].map((y,i) => <group key={y} position={[0,y,0]}>
      <Block p={[0,-.06,0]} s={[1.83,.12,1.86]} c={orange} />
      <Block p={[0,-.06,.94]} s={[.36,.09,.02]} c={silver} />
      {(!open || i !== 1) && <Parcel p={[0,0,0]} c={i===1 ? '#cb8c4a' : '#e6ac6d'} />}
    </group>)}
  </group>;
}

function InventoryDesk({ reduced }: Props) {
  const display = useRef<MeshBasicMaterial>(null);
  const pages = useMemo(() => ['RECEIVING','PUT AWAY','STORED','PICKING'].map((status,i) => {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 336;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#102838';
    ctx.fillRect(0,0,640,336);
    ctx.font = 'bold 59px Arial';
    ctx.fillStyle = mint;
    ctx.fillText('FIFO',24,72);
    ctx.fillStyle = '#f5fbff';
    ctx.fillText('STOCK',312,72);
    ctx.fillStyle = sky;
    ctx.font = 'bold 67px Arial';
    ctx.fillText('A-01',24,163);
    ctx.fillText(i === 2 ? '128' : '127',312,163);
    ctx.fillStyle = '#345266';
    ctx.fillRect(26,191,585,18);
    ctx.fillStyle = mint;
    ctx.fillRect(26,191,i === 2 ? 468 : 464,18);
    ctx.font = 'bold 54px Arial';
    ctx.fillText(status,24,292);
    const page = new CanvasTexture(canvas);
    page.colorSpace = SRGBColorSpace;
    return page;
  }), []);
  useEffect(() => () => pages.forEach(page => page.dispose()), [pages]);
  useFrame(({clock}) => {
    const t = reduced ? 4.8 : clock.elapsedTime % 18;
    display.current!.map = pages[t < 2 ? 0 : t < 7.54 ? 1 : t < 10.46 ? 2 : 3];
  });
  return <group position={[-2.84,0,-1.6]}>
    <Block p={[0,3.6,-.82]} s={[3.74,2.06,.16]} c={ink}/>
    <mesh position={[0,3.6,-.73]}>
      <planeGeometry args={[3.56,1.87]}/><meshBasicMaterial ref={display} map={pages[0]} toneMapped={false}/>
    </mesh>
    <Block p={[0,.39,0]} s={[3.76,.78,2.72]} c={steel}/>
    <Block p={[0,.76,1.36]} s={[3.76,.08,.04]} c={amber}/>
    <Block p={[0,1.36,-.59]} s={[2.98,1.16,.66]} c={ink}/>
    <Block p={[0,1.96,-.56]} s={[3.12,.1,.94]} c={silver}/>
    <Block p={[.1,2.04,-.33]} s={[1.12,.06,.35]} c={ink}/>
    <group position={[-.49,.78,.45]} rotation-y={2.6}><Person role="monitor" reduced={reduced}/></group>
  </group>;
}

export function Warehouse({ reduced }: Props) {
  const truck = useRef<Group>(null);
  const carriage = useRef<Group>(null);
  const load = useRef<Group>(null);
  const beacon = useRef<Mesh>(null);
  useFrame(({clock}) => {
    // Reverse the same sequence for retrieval. The load stays on the rack as the forks withdraw.
    const t = reduced ? 4.8 : 9 - Math.abs(clock.elapsedTime % 18 - 9);
    const x = -3.28 + 1.33*ramp(t,0,1.2) + 3.5*ramp(t,2,6.8) - 1.59*ramp(t,7.55,8.95);
    const lift = .03 + .29*ramp(t,1.2,1.94) + 1.49*ramp(t,3,5.05) - .185*ramp(t,6.8,7.54);
    truck.current!.position.x = x;
    carriage.current!.position.y = lift;
    load.current!.position.set(MathUtils.clamp(x+2,.05,3.55), Math.max(0,lift-.03), 1.2);
    if (t >= 6.8) load.current!.position.set(3.55, Math.max(1.61,lift-.03), 1.2);
    beacon.current!.visible = reduced || Math.sin(clock.elapsedTime*9)>0;
  });
  return <>
    <InventoryDesk reduced={reduced}/>
    {[0,1.775,3.55].map(x => <Rack p={[x,0,-1.48]} key={x} />)}
    <Rack p={[3.55,0,1.2]} open />
    {[-.88,.88].map(z => <Block key={z} p={[.05,.01,1.2+z]} s={[1.8,.02,.065]} c={amber} />)}
    <group ref={load} userData={moving}>
      <Block p={[0,.17,0]} s={[1.48,.07,1.45]} c="#a36b41" />
      {[-.68,0,.68].map(z => <Block key={z} p={[0,.07,z]} s={[1.46,.14,.08]} c="#805335" />)}
      <Parcel p={[0,.205,0]} c="#da7341" />
    </group>
    <group ref={truck} userData={moving} position={[0,0,1.2]}>
      <Block p={[0,.42,0]} s={[2.24,.38,1.18]} c={ink} />
      <Block p={[-.12,.74,0]} s={[2.08,.4,1.26]} c={amber} />
      <Block p={[-.83,1.06,0]} s={[.63,.3,1.24]} c={amber} />
      <Block p={[-1.16,.92,0]} s={[.07,.19,.97]} c={ink} />
      {[-1,1].map(d => <group key={d}>
        {[-.74,.74].map(x => <group key={x}>
          <Drum p={[x,.342,d*.62]} axis="z" h={.23} r={.34} c="#16212c" />
          <Drum p={[x,.342,d*.75]} axis="z" h={.04} r={.186} c={silver} />
        </group>)}
        {[-.55,.69].map(x => <Block key={x} p={[x,1.52,d*.53]} s={[.085,1.69,.085]} c={ink} />)}
        <Block p={[1.09,1.48,d*.5]} s={[.15,2.92,.14]} c={steel} />
        <Block p={[1.19,1.5,d*.5]} s={[.052,2.8,.074]} c={silver} />
      </group>)}
      <Block p={[1.1,2.94,0]} s={[.17,.14,1.16]} c={ink} />
      <Block p={[.07,2.39,0]} s={[1.55,.14,1.32]} c={amber} />
      <mesh position={[-.48,2.57,0]} ref={beacon}><cylinderGeometry args={[.1,.13,.21]} /><meshBasicMaterial color="#ff672a" /></mesh>
      <Block p={[-.4,1.26,0]} s={[.14,.66,.69]} c={ink} />
      <Block p={[-.07,1.35,0]} s={[.45,.74,.57]} c="#136c77" />
      <Drum p={[-.04,1.89,0]} h={.39} r={.196} c="#bc7850" />
      <Drum p={[-.01,2.086,0]} h={.17} r={.26} c={amber} />
      <Block p={[.34,1.44,0]} s={[.55,.155,.57]} c="#136c77" />
      <Drum p={[.59,1.41,0]} axis="x" h={.09} r={.33} c={ink} />
      <group ref={carriage} userData={moving}>
        <Block p={[1.28,.52,0]} s={[.13,1.04,1.06]} c={ink} />
        {[-.35,.35].map(z => <Block key={z} p={[1.98,.046,z]} s={[1.44,.09,.145]} c={steel} />)}
      </group>
    </group>
  </>;
}

function Dashboard() {
  const texture = useMemo(() => {
    const screen = document.createElement('canvas');
    screen.width = 768;
    screen.height = 160;
    const ctx = screen.getContext('2d')!;
    ctx.fillStyle = '#0b2638';
    ctx.fillRect(0,0,768,160);
    ctx.fillStyle = mint;
    ctx.font = 'bold 86px Arial';
    ctx.fillText('OEE',24,110);
    ctx.font = 'bold 27px Arial';
    ['PRESS','ASSEMBLY','WELD'].forEach((label,i) => {
      ctx.fillStyle = '#f7fffc';
      ctx.fillText(label,245+i*173,48);
      ctx.fillStyle = '#27465a';
      ctx.fillRect(245+i*173,73,144,43);
    });
    const map = new CanvasTexture(screen);
    map.colorSpace = SRGBColorSpace;
    return map;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return <group position={[0,4.05,-2.02]}>
    <Block p={[0,0,0]} s={[5.78,1.36,.26]} c={ink} />
    <mesh position={[0,0,.14]} userData={moving}>
      <planeGeometry args={[5.6,1.17]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
    {[-2.64,2.64].map(x => <Block key={x} p={[x,-2,0]} s={[.16,4,.19]} c={steel} />)}
  </group>;
}

function Link({ x, index, reduced }: Props & {x:number;index:number}) {
  const pulse = useRef<Mesh>(null);
  const bar = useRef<Group>(null);
  const end = -.99 + index*1.26;
  useFrame(({clock}) => {
    const t = reduced ? .65 : (clock.elapsedTime*.52 + .31*index)%1;
    pulse.current!.position.set(MathUtils.lerp(x,end,ramp(t,.65,1)),1.5 + 1.78*Math.min(1,t/.65),-1.7);
    bar.current!.scale.x = .68 + .22*Math.cos(t*Math.PI*2);
  });
  return <>
    <Block p={[x,2.39,-1.7]} c="#2e8491" s={[.055,1.8,.055]} glow />
    <Block p={[(x+end)/2,3.28,-1.7]} c="#2e8491" s={[Math.abs(x-end),.055,.055]} glow />
    <mesh ref={pulse} userData={moving}><sphereGeometry args={[.12,10,8]} /><meshBasicMaterial color={mint} /></mesh>
    <group ref={bar} userData={moving} position={[end,3.94,-1.86]}>
      <Block p={[.52,0,0]} c={index===1?sky:mint} s={[1.04,.295,.02]} glow />
    </group>
  </>;
}

function Robot({ weld, reduced }: Props & { weld: boolean }) {
  const upper = useRef<Group>(null);
  const elbow = useRef<Group>(null);
  const tool = useRef<Group>(null);
  const sparks = useRef<Group>(null);
  const color = weld ? orange : amber;
  useFrame(({clock}) => {
    const t = reduced ? 1.55 : clock.elapsedTime % 3;
    const down = ramp(t,.7,1.36) - ramp(t,1.96,2.43);
    // Two-link IK in the vertical plane, with the end effector kept plumb.
    const y = 1.15 - down*(weld ? .77 : .87);
    const z = 1.44 + down*.46 + (weld ? .19*Math.sin(t*7)*down : 0);
    const half = Math.acos(Math.hypot(y,z)/2.64);
    const a = Math.atan2(z,y)-half;
    upper.current!.rotation.x = a;
    elbow.current!.rotation.x = half*2;
    tool.current!.rotation.x = -a-half*2;
    if (sparks.current) {
      sparks.current.visible = t>1.35 && t<1.97;
      sparks.current.children.forEach((s,i) => {
        const f = (t*3.6 + i*.257)%1;
        s.position.set(.83*f*Math.sin(i*5), f*(1-f)*1.83, .78*f*Math.cos(i*5));
        s.scale.setScalar(1-f);
      });
    }
  });
  return <group position={[0,1.15,-1.04]}>
    <Drum p={[0,-.66,0]} h={.98} r={.51} c={ink} />
    <Drum p={[0,-.16,0]} h={.35} r={.46} c={color} />
    <group ref={upper} userData={moving}>
      <Block p={[0,.66,0]} s={[.46,1.32,.41]} c={color} />
      <Drum p={[0,0,0]} axis="x" h={.61} r={.28} c={steel} />
      <group ref={elbow} userData={moving} position={[0,1.32,0]}>
        <Block p={[0,.66,0]} s={[.38,1.32,.34]} c={color} />
        <Drum p={[0,0,0]} axis="x" h={.58} r={.29} c={ink} />
        <group ref={tool} userData={moving} position={[0,1.32,0]}>
          <Drum p={[0,0,0]} axis="x" h={.45} r={.21} c={steel} />
          {weld ? <>
            <Drum p={[0,-.23,0]} h={.36} r={.09} c={silver} />
            <group ref={sparks} position={[0,-.42,0]}>
              {Array.from({length:12},(_,i) => <mesh key={i} rotation-z={i}>
                <boxGeometry args={[.057,.24,.057]} /><meshBasicMaterial color={i%3 ? '#ffbd39' : '#ffffea'} />
              </mesh>)}
            </group>
          </> : <Block p={[0,-.21,0]} s={[.64,.23,.59]} c={ink} />}
        </group>
      </group>
    </group>
  </group>;
}

export function Production({ reduced }: Props) {
  const ram = useRef<Group>(null);
  const parts = useRef<Group>(null);
  useFrame(({clock}) => {
    const t = reduced ? 1.55 : clock.elapsedTime%3;
    ram.current!.position.y = 2 - .91*(ramp(t,.76,1.38)-ramp(t,1.55,2.38));
    ram.current!.children[0].scale.y = (2.56-ram.current!.position.y)/1.57;
    parts.current!.children.forEach((part,i) => {
      const x = (i-2+ramp(t,0,.68))*2.89;
      part.position.x = x;
      part.scale.setScalar(1-ramp(Math.abs(x),3.6,4.335));
      part.children[1].visible = i>=2 || (i===1 && t>1.33);
    });
  });
  return <>
    <Dashboard />
    {[-2.89,0,2.89].map((x,index) => <group key={x}>
      <Link x={x} index={index} reduced={reduced} />
      {index>0 && <group position={[x,0,0]}><Robot reduced={reduced} weld={index===2} /></group>}
      <Block p={[x,.37,.86]} s={[.32,.74,1.51]} c={steel} />
    </group>)}
    {[.09,1.63].map(z => <Block key={z} p={[0,.72,z]} s={[8.85,.24,.145]} c={ink} />)}
    {Array.from({length:38},(_,i) => <Drum key={i} p={[-4.27+i*.23,.77,.86]} r={.102} h={1.51} axis="z" c={silver} />)}
    <group ref={parts} userData={moving}>
      {[0,1,2,3].map(i => <group key={i} userData={moving}>
        <Block p={[0,.92,.86]} s={[1.14,.1,1]} c={steel} />
        <group userData={moving}><Block p={[0,1.04,.86]} s={[.64,.14,.59]} c={sky} /></group>
      </group>)}
    </group>
    <group position={[-2.89,0,.86]}>
      {[-.91,.91].map(x => [-.89,.89].map(z => <Drum key={x+'/'+z} p={[x,1.31,z]} r={.088} h={2.62} c={steel} />))}
      <Block p={[0,2.66,0]} s={[2.21,.55,2.16]} c="#146597" />
      <Block p={[0,2.66,1.09]} s={[1.79,.13,.05]} c={amber} />
      <group ref={ram} userData={moving}>
        <group userData={moving}>
          <Drum p={[0,.785,0]} r={.29} h={1.57} c={silver} />
        </group>
        <Block p={[0,0,0]} s={[1.45,.24,1.42]} c={orange} />
      </group>
    </group>
  </>;
}
