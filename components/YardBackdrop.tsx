import { useEffect, useMemo } from 'react';
import { BackSide, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CylinderGeometry, DodecahedronGeometry, Color, SRGBColorSpace } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Keep the perimeter outside the chase camera and draw it in a single pass.
function perimeter(dark: boolean) {
  const parts: BufferGeometry[] = [];
  function add(shape: BufferGeometry, tint: string, x: number, y: number, z: number, angle = 0) {
    const part = shape.index ? shape.toNonIndexed() : shape;
    const colors = new Float32Array(part.attributes.position.count * 3);
    const color = new Color(tint);
    for (let i = 0; i < colors.length; i += 3) color.toArray(colors,i);
    part.setAttribute('color',new BufferAttribute(colors,3));
    parts.push(part.translate(x,y,z).rotateY(angle));
  }
  add(new BoxGeometry(200,.2,200),dark ? '#26383d' : '#879882',0,-.19,0);
  const steel = dark ? '#1f3144' : '#526b7e';
  const windows = dark ? '#ffc679' : '#91c9db';
  for (let edge=0; edge<4; edge++) {
    const a = Math.PI * edge / 2;
    const box = (x:number,y:number,z:number,w:number,h:number,d:number,c:string) =>
      add(new BoxGeometry(w,h,d),c,x,y,z,a);
    const radius = edge % 2 ? 37 : 28;
    box(0,.04,-radius+2,82,.15,5,dark ? '#374656' : '#8b9797');
    for (let i=-2;i<=2;i++) {
      const x = i*16;
      const z = -radius - 10 - ((edge+i+2)%3)*2;
      const h = 6 + ((edge+i+2)%3)*1.65;
      box(x,h/2,z,15.8,h,12,dark ? '#344b5f' : i%2 ? '#9aadb4' : '#c2c3b8');
      box(x,h,z,16.2,.39,12.4,steel);
      box(x,h-.7,z+6,15.8,.3,.15,i%2 ? steel : '#c48051');
      box(x,h+.64,z,7,1.1,5,steel);
      for(let j=-3;j<=3;j++) {
        box(x+j*2.1,h-2,z+6.06,1.87,1.24,.16,steel);
        box(x+j*2.1,h-2,z+6.16,1.67,.99,.08,dark && j%3 ? '#37526a' : windows);
      }
      for(const side of [-1,1]) {
        box(x+side*3.8,1.72,z+6,5,3.44,.22,steel);
        box(x+side*3.8,3.56,z+6.6,5.5,.22,1.6,steel);
      }
      if(i%2) {
        for(const d of [0,2.4]) {
          add(new CylinderGeometry(.65,.92,10,12),steel,x+d,h+4-d,z,a);
          for (const dy of [6,8]) add(new CylinderGeometry(.74,.76,.85,12),'#c87250',x+d,h+dy-d,z,a);
        }
      }
    }
    for(let i=-5;i<=5;i++) {
      const x = i*6.5+2;
      const h = 3.6+Math.sin(i*5+edge);
      const z = -radius + Math.cos(i*4);
      add(new CylinderGeometry(.15,.25,h,7),'#54493e',x,h/2,z,a);
      for (const d of [-1,0,1]) {
        const leaves = new DodecahedronGeometry(1.52).scale(1,1.2,1).rotateY(i+d);
        add(leaves,dark ? '#224347' : d===0 ? '#69966e' : '#477865',x+d,h+1-Math.abs(d),z+d*.52,a);
      }
    }
  }
  const geometry = mergeGeometries(parts);
  parts.forEach(part=>part.dispose());
  return geometry;
}

export default function YardBackdrop({dark}:{dark:boolean}) {
  const buildings = useMemo(()=>perimeter(dark),[dark]);
  const sky = useMemo(()=>{
    const canvas = document.createElement('canvas');
    canvas.width=4;
    canvas.height=256;
    const ctx = canvas.getContext('2d')!;
    const gradient=ctx.createLinearGradient(0,0,0,256);
    gradient.addColorStop(.35,dark ? '#101c33' : '#619dc4');
    gradient.addColorStop(.49,dark ? '#465a74' : '#ffe2bc');
    gradient.addColorStop(.55,dark ? '#253341' : '#c2dad9');
    ctx.fillStyle=gradient;
    ctx.fillRect(0,0,4,256);
    const texture=new CanvasTexture(canvas);
    texture.colorSpace=SRGBColorSpace;
    return texture;
  },[dark]);
  useEffect(()=>()=>{sky.dispose(); buildings.dispose();},[buildings,sky]);
  return <>
    <mesh>
      <sphereGeometry args={[86,32,32]}/>
      <meshBasicMaterial side={BackSide} map={sky} fog={false} depthWrite={false}/>
    </mesh>
    <mesh geometry={buildings}>
      <meshStandardMaterial vertexColors roughness={.94}/>
    </mesh>
  </>;
}
