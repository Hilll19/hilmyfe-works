'use client';

import dynamic from 'next/dynamic';
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

const ModelCanvas = dynamic(() => import('./ModelCanvas'), { ssr: false });

class CanvasBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function ModelStage({ name, className = '', interactive = false }: {
  name: string;
  className?: string;
  interactive?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const markReady = useCallback(() => setReady(true), []);
  const markFailed = useCallback(() => setReady(false), []);

  useEffect(() => {
    if (!interactive || !host.current) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let glAvailable = false;
    try {
      const context = document.createElement('canvas').getContext('webgl2');
      glAvailable = !!context;
      context?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch { /* The Blender render stays visible. */ }
    if (!glAvailable) return;
    let inView = false;
    const sync = () => setVisible(inView && !motion.matches);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer.observe(host.current);
    motion.addEventListener('change', sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', sync);
    };
  }, [interactive]);

  return (
    <div ref={host} className={`model-stage ${className}`} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/models/${name}.webp`} alt="" width="800" height="660" loading={interactive ? 'eager' : 'lazy'} className={visible && ready ? 'model-preview hidden' : 'model-preview'} />
      {visible && (
        <div className="model-canvas">
          <CanvasBoundary onError={markFailed}>
            <ModelCanvas name={name} onReady={markReady} />
          </CanvasBoundary>
        </div>
      )}
    </div>
  );
}
