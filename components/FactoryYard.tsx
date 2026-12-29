'use client';

import dynamic from 'next/dynamic';
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { stations, type DriveInput, type DriveKey, type StationId } from '@/lib/yard';

const YardCanvas = dynamic(() => import('./YardCanvas'), { ssr: false });

class YardBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

const keys: Record<string, DriveKey> = {
  w: 'up', arrowup: 'up', s: 'down', arrowdown: 'down',
  a: 'left', arrowleft: 'left', d: 'right', arrowright: 'right',
};

export default function FactoryYard({ dark, paused, onOpen }: {
  dark: boolean;
  paused: boolean;
  onOpen: (station: StationId) => void;
}) {
  const [available, setAvailable] = useState<boolean | null>(null);
  const [ready, setReady] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [focus, setFocus] = useState<StationId>();
  const [dock, setDock] = useState<StationId>();
  const [inView, setInView] = useState(true);
  const latestDock = useRef<StationId | undefined>(undefined);
  const focusedStation = useRef<StationId | undefined>(undefined);
  useEffect(() => { focusedStation.current = focus; }, [focus]);
  const input = useRef<DriveInput>({ keys: new Set() });
  const marker = useRef<HTMLSpanElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const readyScene = useCallback(() => setReady(true), []);
  const failScene = useCallback(() => setAvailable(false), []);
  const updateDock = useCallback((station: StationId | undefined) => {
    latestDock.current = station;
    setDock(station);
  }, []);
  const moveMarker = useCallback((x: number, z: number) => {
    if (!marker.current) return;
    marker.current.style.left = `${(x + 25.5) / 51 * 100}%`;
    marker.current.style.top = `${(z + 16.5) / 33 * 100}%`;
  }, []);
  const dockName = stations.find(station => station.type === dock)?.name;

  useEffect(() => {
    if (!viewport.current) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(viewport.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(preference.matches);
    sync();
    preference.addEventListener('change', sync);
    try {
      const context = document.createElement('canvas').getContext('webgl2');
      setAvailable(!!context);
      context?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch { setAvailable(false); }
    return () => preference.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!ready || !available || paused || !inView) return;
    const active = input.current.keys;
    const clear = () => active.clear();
    const down = (event: KeyboardEvent) => {
      const yard = viewport.current?.closest('section');
      if (!yard || yard.getBoundingClientRect().bottom < window.innerHeight * .55) return;
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.target instanceof HTMLElement && event.target !== document.body &&
          (!yard.contains(event.target) || event.target.isContentEditable || event.target.matches('input, textarea, select'))) return;
      if (event.key === 'Escape') setFocus(undefined);
      const key = keys[event.key.toLowerCase()];
      if (key) {
        event.preventDefault();
        setFocus(undefined);
        active.add(key);
      } else if (event.key.toLowerCase() === 'e' && !event.repeat) {
        const project = focusedStation.current ?? latestDock.current;
        if (project) {
          event.preventDefault();
          onOpen(project);
        }
      }
    };
    const up = (event: KeyboardEvent) => {
      const key = keys[event.key.toLowerCase()];
      if (key) active.delete(key);
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', clear);
    return () => {
      clear();
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', clear);
    };
  }, [ready, available, paused, inView, onOpen]);

  return (
    <section id="home" className="factory-yard" aria-labelledby="yard-title">
      <div className="yard-viewport" ref={viewport} tabIndex={-1}>
        {available && <YardBoundary onError={failScene}>
          <YardCanvas
            focus={focus}
            active={inView && !paused}
            dark={dark}
            reduced={reduced}
            input={input.current}
            onDock={updateDock}
            onPosition={moveMarker}
            onOpen={onOpen}
            onReady={readyScene}
          />
        </YardBoundary>}
        {(!ready || available === false) && <div className="yard-fallback">
          <div className="fallback-map">
            {stations.map(station => <button type="button" key={station.type} onClick={() => onOpen(station.type)}>{station.name} ↗</button>)}
          </div>
          {available !== false && <span role="status" className="yard-loading">Loading factory yard…</span>}
        </div>}
      </div>
      <div hidden={!!focus} className="yard-vignette" aria-hidden="true" />
      <div hidden={!!focus} className={ready && available ? 'yard-intro minimized' : 'yard-intro'}>
        <p>Hilmy Febrian <span>·</span> SAP manufacturing integration</p>
        <h1 id="yard-title">Factory<br /> Yard<span>.</span></h1>
        {available === false && <div className="yard-intro-copy">
          <p>Select a station to open its case study.</p>
          <div className="yard-actions">
            <a href="#works">Browse projects <span aria-hidden="true">↓</span></a>
          </div>
        </div>}
      </div>
      {ready && available && <div className="yard-hud">
        <p className="map-caption">Select a station</p>
        <div className="yard-map" aria-label="Station map">
          {stations.map(station => <button
            key={station.type}
            type="button"
            aria-pressed={focus === station.type}
            aria-label={`Watch ${station.name}`}
            title={station.name}
            style={{ left: `${(station.x + 25.5) / 51 * 100}%`, top: `${(station.z + 16.5) / 33 * 100}%`, '--pin': station.paint } as React.CSSProperties}
            onClick={() => { input.current.keys.clear(); setFocus(station.type); }}
          />)}
          <span ref={marker} className="yard-marker" aria-hidden="true" />
        </div>
      </div>}
      {focus && !paused && <div className="station-toolbar">
        <button type="button" onClick={() => setFocus(undefined)}>← Drive</button>
        <button type="button" className="yard-primary" onClick={() => onOpen(focus)}>{stations.find(s => s.type === focus)?.name} · Case study ↗</button>
      </div>}
      {ready && available && !paused && !focus && <div className="yard-controls">
        <div className="yard-pad" aria-label="Vehicle controls">
          {([['up', '↑', 'Accelerate'], ['left', '←', 'Steer left'], ['down', '↓', 'Reverse'], ['right', '→', 'Steer right']] as const).map(([key, icon, label]) => (
            <button key={key} type="button" className={`drive-${key}`} aria-label={label}
              onPointerDown={event => {
                event.preventDefault();
                event.currentTarget.setPointerCapture(event.pointerId);
                input.current.keys.add(key);
              }}
              onPointerUp={() => input.current.keys.delete(key)}
              onLostPointerCapture={() => input.current.keys.delete(key)}
              onKeyDown={event => { if (event.key === ' ' || event.key === 'Enter') input.current.keys.add(key); }}
              onKeyUp={() => input.current.keys.delete(key)}
              onBlur={() => input.current.keys.delete(key)}
            >{icon}</button>
          ))}
        </div>
        {dock ? <button type="button" className="yard-primary dock-action" onClick={() => onOpen(dock)}>{dockName} <kbd>E</kbd></button> :
          <p className="yard-hint"><kbd>W A S D</kbd> or arrow keys to drive</p>}
      </div>}
    </section>
  );
}
