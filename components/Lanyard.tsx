'use client';

import { motion, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { useRef, useState, type PointerEvent } from 'react';
import styles from './Lanyard.module.css';

export default function Lanyard({ photo }: { photo?: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; angle: number; moved: boolean } | null>(null);
  const [failed, setFailed] = useState<string>();
  const reduced = useReducedMotion();
  const rotation = useSpring(0, { stiffness: 68, damping: 6, mass: 1.4 });
  const twist = useTransform(rotation, [-22, 0, 22], [10, 0, -10]);

  function grab(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    rotation.stop();
    drag.current = { id: event.pointerId, x: event.clientX, angle: rotation.get(), moved: false };
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    const start = drag.current;
    if (!start || event.pointerId !== start.id || !frame.current) return;
    const dx = event.clientX - start.x;
    if (Math.abs(dx) > 4) start.moved = true;
    const { clientWidth: width, clientHeight: height } = frame.current;
    const limit = Math.min(22, Math.max(4, (width / height - .52) * 30));
    const angle = start.angle - Math.atan2(dx, height * .6) * 180 / Math.PI;
    rotation.jump(Math.max(-limit, Math.min(limit, angle)));
  }

  function release(event: PointerEvent<HTMLButtonElement>) {
    if (drag.current?.id !== event.pointerId) return;
    const tap = !drag.current.moved && event.type === 'pointerup';
    drag.current = null;
    if (reduced) rotation.jump(0);
    else {
      if (tap) rotation.jump(5);
      rotation.set(0);
    }
  }

  return (
    <div className={styles.frame} ref={frame}>
      <motion.div className={styles.rig} style={{ rotate: rotation }}>
        <span className={styles.strap} aria-hidden="true">
          <span>HILMY FEBRIAN</span>
        </span>
        <motion.button type="button" className={styles.badge}
          aria-label="Swing Hilmy Febrian’s System Development ID card"
          title="Drag to swing" style={{ rotateY: twist }}
          onPointerDown={grab} onPointerMove={move} onPointerUp={release}
          onPointerCancel={release} onLostPointerCapture={release}
          onClick={event => {
            if (!event.detail && !reduced) {
              rotation.jump(5);
              rotation.set(0);
            }
          }}
        >
          <span className={styles.slot} aria-hidden="true" />
          <span className={styles.portrait}>
            {photo && failed !== photo
              ? <img src={photo} alt="Hilmy Febrian" draggable={false} onError={() => setFailed(photo)} />
              : <span aria-hidden="true">hf.</span>}
          </span>
          <strong>Hilmy Febrian</strong>
          <span className={styles.role}>System Development</span>
          <span className={styles.foot} aria-hidden="true">
            <i>hf.</i><span className={styles.barcode} />
          </span>
        </motion.button>
        <span className={styles.clip} aria-hidden="true"><i /></span>
      </motion.div>
    </div>
  );
}
