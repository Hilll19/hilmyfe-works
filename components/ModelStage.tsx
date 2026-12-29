'use client';

import dynamic from 'next/dynamic';
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import type { StationId } from '@/lib/yard';

const ModelCanvas = dynamic(() => import('./ModelCanvas'), { ssr: false });

class CanvasBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function ModelStage({ name, className = '', interactive = false }: {
  name: StationId;
  className?: string;
  interactive?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [failed, setFailed] = useState(false);
  const markFailed = useCallback(() => setFailed(true), []);

  useEffect(() => {
    if (!interactive || !host.current) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let glAvailable = false;
    try {
      const context = document.createElement('canvas').getContext('webgl2');
      glAvailable = !!context;
      context?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch { /* The Blender render stays visible. */ }
    if (!glAvailable) {
      markFailed();
      return;
    }
    const sync = () => setReduced(motion.matches);
    sync();
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setMounted(true);
      setVisible(entry.isIntersecting);
    });
    observer.observe(host.current);
    motion.addEventListener('change', sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', sync);
    };
  }, [interactive, markFailed]);

  return (
    <div ref={host} className={`model-stage ${className}`} aria-hidden="true">
      {(!interactive || failed) && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/models/${name}.webp`} alt="" width="800" height="660" loading={interactive ? 'eager' : 'lazy'} className="model-preview" />
      )}
      {interactive && mounted && !failed && (
        <div className="model-canvas">
          <CanvasBoundary onError={markFailed}>
            <ModelCanvas name={name} active={visible} reduced={reduced} />
          </CanvasBoundary>
        </div>
      )}
    </div>
  );
}
