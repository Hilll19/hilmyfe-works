'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { CanvasTexture, Group, MathUtils, SRGBColorSpace } from 'three';

type Point = [number, number, number];
type SceneProps = { reduced: boolean };
const moving = { moving: true };
const ink = '#172837', brass = '#e8af58', cream = '#fff1cf', teal = '#12746e', steel = '#718499';
const orange = '#fa742b', blue = '#2169ac', skin = '#be754c';
const half = Math.PI / 2;
const ease = MathUtils.smoothstep;

function B({ p, s, c }: { p: Point; s: Point; c: string }) {
  return <mesh position={p}><boxGeometry args={s}/><meshStandardMaterial color={c}/></mesh>;
}

function Oval({ p, s, c }: { p: Point; s: Point; c: string }) {
  return <mesh position={p} scale={s}><sphereGeometry args={[1, 14, 10]}/><meshStandardMaterial color={c}/></mesh>;
}

// One texture for the large display and its matching handheld or desktop devices.
function useDisplay(reduced: boolean, tracker = false) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 432;
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    return map;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  const previous = useRef(-1);
  useFrame(({clock}) => {
    const time = reduced ? 4 : clock.elapsedTime % 10;
    const step = Math.floor(time * 10);
    if (step === previous.current) return;
    previous.current = step;
    const ctx = (texture.image as HTMLCanvasElement).getContext('2d')!;
    const rect = (x:number, y:number, w:number, h:number, color:string) => {
      ctx.fillStyle = color;
      ctx.fillRect(x,y,w,h);
    };
    const text = (value:string, x:number, y:number, size:number, color:string) => {
      ctx.fillStyle = color;
      ctx.font = 'bold ' + size + 'px Arial';
      ctx.fillText(value, x, y);
    };
    rect(0,0,768,432, tracker ? '#102941' : '#fff6e2');
    rect(0,0,768,99, tracker ? '#1666a2' : '#0d5249');
    text(tracker ? 'BOX TRACKING' : 'HAJJ BILLING', 35, 70, 59, cream);
    const done = time > 6.2;
    if (tracker) {
      text('BX-024', 35, 185, 58, '#ffffff');
      text(done ? 'LOADED' : time < 1 ? 'SCANNED' : 'IN TRANSIT', 398, 182, 44, '#7ff1cc');
      rect(65,270,625,12,steel);
      rect(65,270,625*ease(time,1,5.5),12,'#78f9da');
      ['SCAN','PICKUP','TRUCK'].forEach((label,i) => {
        const x = 65+i*312;
        ctx.beginPath();
        ctx.arc(x,276,26,0,Math.PI*2);
        ctx.fillStyle = time > [0,.9,5.5][i] ? '#78f9da' : steel;
        ctx.fill();
        text(label,x-48,372,31,cream);
      });
    } else {
      ['Name', 'ID', 'Invoice'].forEach((label,i) => {
        const y = 161+i*76;
        text(label,36,y,37,ink);
        rect(220,y-36,498,46,'#dedace');
        const value = ['Ahmad','HJ-031','INV-108'][i];
        text(value.slice(0,Math.floor(ease(time,.3+i*2,2+i*2)*value.length)),237,y,36,teal);
      });
      rect(220,343,498,65,done ? teal : '#c38d37');
      text(done ? 'BILL CREATED' : 'CREATE BILL',304,390,40,'#ffffff');
    }
    texture.needsUpdate = true;
  });
  return texture;
}

function Screen({ map, width, p }: { map: CanvasTexture; width: number; p: Point }) {
  return <group position={p}>
    <B p={[0,0,-.055]} s={[width+.09,width*.5625+.09,.10]} c={ink}/>
    <mesh position-z={.002}><planeGeometry args={[width,width*.5625]}/><meshBasicMaterial map={map} toneMapped={false}/></mesh>
  </group>;
}

type Role = 'phone'|'laptop'|'monitor'|'loader';

export function Person({role,reduced}: SceneProps & {role: Role}) {
  const worker = role === 'loader' || role === 'monitor';
  const seated = role === 'laptop';
  const phone = role === 'phone';
  const shirt = worker ? blue : phone ? cream : teal;
  const body = useRef<Group>(null);
  const head = useRef<Group>(null);
  const right = useRef<Group>(null);
  const left = useRef<Group>(null);
  const legs = useRef<Group>(null);

  useFrame(({clock}) => {
    const t = reduced ? 4 : clock.elapsedTime % 10;
    const lift = ease(t,.25,1) - ease(t,5.5,6.2);
    const gait = role === 'loader' ?
      Math.sin((t-1)*Math.PI*2)*(ease(t,1,1.4)-ease(t,5.1,5.5)+ease(t,6.2,6.5)-ease(t,9.5,10)) : 0;
    legs.current!.children.forEach((leg,i) => { leg.rotation.x = seated ? -half : (i ? 1 : -1)*gait*.42; });
    body.current!.position.y = seated ? .53 : .91+Math.abs(gait)*.042;
    head.current!.rotation.set((worker ? .06 : .32)+.045*Math.sin(t*3), Math.sin(t*2)*.14,0);
    [left.current!,right.current!].forEach((arm,i) => {
      const tap = Math.sin((phone ? 8 : 15)*t+i*Math.PI);
      arm.rotation.x = role === 'loader' ? -.38-lift*.53+gait*(i ? .48 : -.48)*(1-lift)
        : role === 'monitor' ? i ? -.65+.52*Math.sin(t*1.7) : -.09
        : phone ? -.65+(i ? .11*tap : 0) : -.57+.09*tap;
      arm.rotation.z = phone ? (i ? -1 : 1)*.44 : 0;
    });
  });

  return <group>
    {seated && <>
      <B p={[0,.46,0]} s={[.68,.12,.65]} c={ink}/>
      <B p={[0,.88,-.29]} s={[.66,.95,.12]} c={ink}/>
      <B p={[0,.24,0]} s={[.15,.48,.15]} c={steel}/>
      <B p={[0,.04,0]} s={[.64,.08,.6]} c={ink}/>
    </>}
    <group ref={body} userData={moving}>
      <group ref={legs}>
        {[-1,1].map(i => <group key={i} position={[i*.135,0,0]} userData={moving}>
          <B p={[0,-.2,0]} s={[.21,.46,.23]} c={ink}/>
          <group position-y={-.41} scale-y={seated ? 1.06 : 1} rotation-x={seated ? half : 0}>
            <B p={[0,-.19,0]} s={[.19,.42,.21]} c={ink}/>
            <B p={[0,-.43,.045]} s={[.23,.14,.35]} c="#20222a"/>
          </group>
        </group>)}
      </group>
      <B p={[0,.28,0]} s={[.51,.68,.36]} c={shirt}/>
      <Oval p={[0,.58,0]} s={[.315,.125,.18]} c={shirt}/>
      {worker && <>
        <B p={[0,.31,0]} s={[.54,.52,.38]} c={orange}/>
        {[-1,1].map(i => <B key={i} p={[i*.16,.39,0]} s={[.064,.53,.39]} c="#fff7a5"/>)}
        <B p={[0,.21,0]} s={[.55,.07,.40]} c="#fff7a5"/>
      </>}
      <group ref={head} userData={moving} position-y={.69}>
        <Oval p={[0,.18,0]} s={[.217,.26,.215]} c={skin}/>
        <Oval p={[0,.24,-.075]} s={[.23,.238,.19]} c={ink}/>
        {[-1,1].map(i => <Oval key={i} p={[i*.081,.194,.202]} s={[.023,.031,.014]} c={ink}/>)}
        <Oval p={[0,.135,.219]} s={[.031,.039,.031]} c={skin}/>
        <Oval p={[0,.36,0]} s={[.25,.166,.25]} c={worker ? brass : phone ? '#fafafa' : ink}/>
        {worker && <Oval p={[0,.316,.05]} s={[.27,.039,.29]} c={brass}/>}
      </group>
      {[-1,1].map(i => <group key={i} position={[i*.32,.56,0]} ref={i===1 ? right : left} userData={moving}>
        <Oval p={[0,-.16,0]} s={[.108,.239,.117]} c={shirt}/>
        <group position-y={-.32} rotation-x={phone ? -1.46 : seated ? -1.25 : -.75}>
          <Oval p={[0,-.136,0]} s={[.082,.20,.088]} c={shirt}/>
          <Oval p={[0,-.326,0]} s={[.09,.12,.085]} c={role==='loader' ? ink : skin}/>
        </group>
      </group>)}
    </group>
  </group>;
}

export function Billing({ reduced }: SceneProps) {
  const map = useDisplay(reduced);
  return <group>
    <B p={[0,.02,0]} s={[9.2,.04,5.6]} c="#d9bd95"/>
    <B p={[0,2.14,-2.68]} s={[9.2,4.28,.18]} c="#125149"/>
    <B p={[0,4.29,-2.64]} s={[9.2,.14,.32]} c={brass}/>
    {[-1,1].map(i => <group key={i} position={[i*3.23,0,-2.54]}>
      <mesh position-y={2.65}><torusGeometry args={[.98,.064,8,36,Math.PI]}/><meshStandardMaterial color={brass}/></mesh>
      {[-.98,.98].map(x => <B key={x} p={[x,1.33,0]} s={[.13,2.66,.14]} c={brass}/>)}
      <B p={[0,3.77,.2]} s={[.032,.9,.032]} c={brass}/>
      <Oval p={[0,3.03,.2]} s={[.24,.39,.24]} c="#ffdc80"/>
      <B p={[0,.45,.37]} s={[1.8,.9,.72]} c="#98633e"/>
      <B p={[0,.92,.37]} s={[1.87,.08,.79]} c={cream}/>
      {Array.from({length:8},(_,j) => <B key={j} p={[(j-3.5)*.185,1.23,.36]} s={[.156,.56,.42]} c={[teal,ink,brass][j%3]}/>)}
    </group>)}
    <Screen p={[0,2.77,-2.44]} width={4.05} map={map}/>
    <B p={[0,.053,.49]} s={[7.84,.025,3.81]} c={teal}/>
    {[-1,1].map(i => <B key={i} p={[0,.072,.49+i*1.75]} s={[7.6,.013,.046]} c={brass}/>)}
    <group position={[-1.8,.07,.51]} rotation-y={.87} scale={1.26}>
      <Person role="phone" reduced={reduced}/>
      <group position={[0,1.45,.488]} rotation-x={.38}>
        <B p={[0,0,0]} s={[.223,.384,.044]} c={ink}/>
        <mesh position-z={-.024} rotation-y={Math.PI}>
          <planeGeometry args={[.193,.33]}/><meshBasicMaterial map={map} toneMapped={false}/>
        </mesh>
        <Oval p={[.061,.142,.026]} s={[.028,.028,.007]} c={steel}/>
      </group>
    </group>
    <group position={[2.28,.07,.12]} rotation-y={-1.93} scale={1.21}>
      <Person role="laptop" reduced={reduced}/>
      <B p={[0,.776,.78]} s={[2.22,.095,.89]} c="#ba7c45"/>
      {[-.96,.96].map(x => <B key={x} p={[x,.37,.78]} s={[.083,.74,.76]} c={ink}/>)}
      <B p={[0,.859,.671]} s={[1.04,.062,.56]} c={steel}/>
      <B p={[0,.896,.67]} s={[.88,.015,.32]} c={ink}/>
      <group position={[0,1.21,1]} rotation={[.15,Math.PI,0]}>
        <Screen p={[0,0,0]} width={1} map={map}/>
      </group>
    </group>
  </group>;
}

function Tote() {
  return <>
    <B p={[0,0,0]} s={[.61,.46,.68]} c={blue}/>
    <B p={[0,.19,0]} s={[.67,.086,.74]} c="#489ad1"/>
    <B p={[0,-.193,0]} s={[.63,.066,.70]} c="#104876"/>
    <B p={[0,0,.346]} s={[.35,.19,.018]} c="#fff"/>
    {[0,1,2,3,4,5,6,7].map(i => <B key={i} p={[(i-3.5)*.036,0,.36]} s={[i%3===0 ? .03 : .012,.133,.012]} c={ink}/>)}
  </>;
}

function Lorry(){
  return <group position={[.51,0,1.19]}>
    <B p={[1.99,.49,0]} s={[3.92,.28,1.32]} c={ink}/>
    <B p={[1.35,.66,0]} s={[2.70,.10,1.68]} c={steel}/>
    <B p={[1.35,.572,.85]} s={[2.70,.11,.04]} c={orange}/>
    <B p={[3.39,1.056,0]} s={[1.3,.85,1.65]} c={orange}/>
    <B p={[3.36,1.88,0]} s={[1.20,.81,1.55]} c="#203c51"/>
    <B p={[3.36,2.31,0]} s={[1.33,.14,1.74]} c={cream}/>
    <B p={[3.96,.58,0]} s={[.24,.18,1.78]} c={steel}/>
    <B p={[4.049,1,0]} s={[.044,.49,1.04]} c={ink}/>
    {[-1,1].map(side => <group key={side}>
      <B p={[4.04,.906,side*.67]} s={[.07,.226,.22]} c={cream}/>
      <B p={[3.06,1.34,side*.83]} s={[.251,.051,.046]} c={ink}/>
      {[2.81,3.92].map(x => <B key={x} p={[x,1.852,side*.755]} s={[.113,.80,.124]} c={orange}/>)}
      {[.66,3.27].map(x => <group key={x} position={[x,.383,side*.75]} rotation-x={half}>
        <mesh><cylinderGeometry args={[.383,.383,.32,24]}/><meshStandardMaterial color="#15202c"/></mesh>
        <mesh><cylinderGeometry args={[.211,.211,.36,16]}/><meshStandardMaterial color={steel}/></mesh>
        <mesh><cylinderGeometry args={[.104,.104,.375,10]}/><meshStandardMaterial color={ink}/></mesh>
      </group>)}
    </group>)}
    {[1.16,1.91].map(x => [-.37,.37].map(z => [0,1].map(y =>
      <group key={[x,z,y].join()} position={[x,.94+.475*y,z]}><Tote/></group>)))}
  </group>;
}

export function Tracker({ reduced }: SceneProps) {
  const map = useDisplay(reduced,true);
  const carrier = useRef<Group>(null);
  const box = useRef<Group>(null);
  const scanner = useRef<Group>(null);
  useFrame(({clock}) => {
    const time = reduced ? 4 : clock.elapsedTime % 10;
    const travel = ease(time,1,5.5);
    const lift = ease(time,.25,1)-ease(time,5.5,6.2);
    const carriedX = -2.54 + travel*3.42;
    const transit = ease(time,6.35,9.55);
    carrier.current!.position.x = carriedX-.548-3.42*transit;
    carrier.current!.rotation.y = half-Math.PI*(ease(time,6.2,6.68)-ease(time,9.48,10));
    box.current!.position.set(carriedX,.94+.32*lift,1.19);
    // Dispatch the loaded tote and refill the scanning pedestal.
    box.current!.scale.setScalar(ease(time,0,.25)-ease(time,9.35,10));
    scanner.current!.position.y = .75+ease(time,.05,.9)*.5;
    scanner.current!.visible = time < .95;
  });
  return <group>
    <Lorry/>
    <group ref={carrier} userData={moving} position-z={1.19}>
      <Person role="loader" reduced={reduced}/>
    </group>
    <group ref={box} userData={moving}><Tote/></group>
    <B p={[-2.54,.35,1.19]} s={[.53,.70,.81]} c={ink}/>
    <B p={[-2.54,.67,1.19]} s={[.755,.08,1.04]} c={steel}/>
    <group ref={scanner} userData={moving}>
      <B p={[-2.54,0,1.57]} s={[.72,.047,.038]} c="#ff3750"/>
    </group>
    <B p={[.3,2.46,-2.49]} s={[5.36,3.95,.18]} c={ink}/>
    <Screen p={[.3,2.84,-2.28]} map={map} width={5}/>
    <B p={[.3,1.13,-1.77]} s={[5.32,.142,1.36]} c={steel}/>
    {[-1.9,2.48].map(x => <B key={x} p={[x,.536,-1.77]} s={[.18,1.07,1.26]} c={ink}/>)}
    <B p={[-.75,1.24,-1.47]} s={[1.01,.081,.396]} c={ink}/>
    <group position={[-1.17,0,-.53]} rotation-y={2.46} scale={1.1}>
      <Person role="monitor" reduced={reduced}/>
    </group>
    <group position={[-3.54,0,-1.48]}>
      {[-.67,.67].map(x => [-.6,.6].map(z => <B key={[x,z].join()} p={[x,1.55,z]} s={[.102,3.1,.11]} c={steel}/>))}
      {[0,1,2].map(i => <group key={i} position-y={i*.96+.16}>
        <B p={[0,0,0]} s={[1.54,.11,1.35]} c={orange}/>
        {[-.352,.352].map(x => <group key={x} position={[x,.29,.12]}><Tote/></group>)}
      </group>)}
    </group>
  </group>;
}
