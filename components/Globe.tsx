'use client';
import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import type { NearbyPlace } from '@/lib/types';

const STYLE = 'https://tiles.openfreemap.org/styles/liberty';
// The Strata Pin, dropped onto the map, with a drill line boring down into "time".
const PIN_SVG = '<span class="drill" aria-hidden="true"></span><svg width="40" height="40" viewBox="0 0 32 32" aria-hidden="true"><defs><clipPath id="drop-clip"><path d="M16 31S6 20.5 6 12a10 10 0 0 1 20 0c0 8.5-10 19-10 19z"/></clipPath></defs><g clip-path="url(#drop-clip)"><path d="M0 0H32V32H0Z" fill="#E8CF9A"/><path d="M0 8.5Q8 7.1 16 8.5T32 8.5V32H0Z" fill="#C6A46C"/><path d="M0 13.5Q8 12.1 16 13.5T32 13.5V32H0Z" fill="#B86B4B"/><path d="M0 18.5Q8 17.1 16 18.5T32 18.5V32H0Z" fill="#3D8B87"/><path d="M0 23.5Q8 22.1 16 23.5T32 23.5V32H0Z" fill="#2E4F7C"/></g><path d="M16 31S6 20.5 6 12a10 10 0 0 1 20 0c0 8.5-10 19-10 19z" fill="none" stroke="#0D141B" stroke-width="1.3" stroke-linejoin="round"/><circle cx="16" cy="11" r="2.9" fill="#0D141B"/></svg>';

export interface FlyTarget { lat: number; lon: number; zoom?: number; n: number }

interface Props {
  pin: { lat: number; lon: number; n: number } | null;
  fly: FlyTarget | null;
  nearby: NearbyPlace[];
  onPick: (lat: number, lon: number) => void;
  onReady?: () => void;
}

export default function Globe({ pin, fly, nearby, onPick, onReady }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const readout = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const pinRef = useRef<maplibregl.Marker | null>(null);
  const nearRefs = useRef<maplibregl.Marker[]>([]);
  const pickRef = useRef(onPick);
  pickRef.current = onPick;
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!box.current) return;
    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
        container: box.current,
        style: STYLE,
        center: [20, 22],
        zoom: window.innerWidth > 900 ? 2.05 : 1.6,
        attributionControl: false,
        maxPitch: 70,
      });
    } catch {
      setFailed(true); // no WebGL
      return;
    }
    mapRef.current = map;
    // On wide screens the intro card sits on the left, so centre the globe in the space beside it.
    if (window.innerWidth > 900) map.setPadding({ left: Math.min(640, window.innerWidth * 0.42), top: 0, right: 0, bottom: 0 });
    // Controls and attribution live bottom-left so the history panel (right) never hides them.
    map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-left');
    map.addControl(new maplibregl.NavigationControl({ showCompass: true, visualizePitch: true }), 'bottom-left');
    map.addControl(new maplibregl.GlobeControl(), 'bottom-left'); // globe <-> flat 2D map
    map.on('style.load', () => {
      map.setProjection({ type: 'globe' });
      try { map.setSky({ 'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 5, 1, 7, 0] } as maplibregl.SkySpecification); } catch { /* older styles */ }
      onReady?.();
    });
    map.on('error', () => { /* tile errors are non-fatal */ });

    // Slow spin until the person touches the globe. Off for reduced motion.
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let interacting = false, stopped = reduce;
    const spin = () => {
      if (stopped || interacting || map.getZoom() > 3) return;
      const c = map.getCenter();
      map.easeTo({ center: [c.lng - 4, c.lat], duration: 1000, easing: (n) => n });
    };
    const stop = () => { stopped = true; };
    map.on('mousedown', () => { interacting = true; stop(); });
    map.on('touchstart', () => { interacting = true; stop(); });
    map.on('wheel', stop);
    map.on('moveend', spin);
    map.once('idle', spin);

    // MapLibre only fires "click" for a press without a drag, so panning never drops a pin.
    map.on('click', (e) => { stop(); pickRef.current(e.lngLat.lat, e.lngLat.wrap().lng); });

    // Coordinate readout next to the pin cursor; written straight to the DOM, once per frame.
    let raf = 0;
    map.on('mousemove', (e) => {
      const el = readout.current;
      if (!el) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const { lat, lng } = e.lngLat.wrap();
        el.style.display = 'block';
        el.style.left = e.point.x + 'px';
        el.style.top = e.point.y + 'px';
        el.textContent = `${Math.abs(lat).toFixed(3)}°${lat >= 0 ? 'N' : 'S'}  ${Math.abs(lng).toFixed(3)}°${lng >= 0 ? 'E' : 'W'}`;
      });
    });
    map.getCanvas().addEventListener('mouseleave', () => { if (readout.current) readout.current.style.display = 'none'; });

    return () => { cancelAnimationFrame(raf); map.remove(); mapRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Drop the pin (re-creating the element replays the drop + ripple animation).
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    pinRef.current?.remove();
    if (!pin) return;
    const el = document.createElement('div');
    el.className = 'pin-drop';
    el.innerHTML = PIN_SVG;
    pinRef.current = new maplibregl.Marker({ element: el, anchor: 'bottom', offset: [0, 1] }).setLngLat([pin.lon, pin.lat]).addTo(map);
  }, [pin]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !fly) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const zoom = fly.zoom ?? Math.max(map.getZoom(), 9);
    const wide = window.innerWidth > 760;
    const padding = wide ? { right: 520, left: 0, top: 60, bottom: 0 } : { bottom: window.innerHeight * 0.6, top: 60, left: 0, right: 0 };
    if (reduce) map.jumpTo({ center: [fly.lon, fly.lat], zoom, padding });
    else map.flyTo({ center: [fly.lon, fly.lat], zoom, padding, speed: 1.4, curve: 1.5, essential: false });
  }, [fly]);

  // Nearby historic places as small markers you can jump to.
  useEffect(() => {
    const map = mapRef.current;
    nearRefs.current.forEach((m) => m.remove());
    nearRefs.current = [];
    if (!map) return;
    for (const p of nearby) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'near-dot';
      b.title = p.title;
      b.setAttribute('aria-label', `Explore ${p.title}`);
      b.addEventListener('click', (ev) => { ev.stopPropagation(); pickRef.current(p.lat, p.lon); });
      nearRefs.current.push(new maplibregl.Marker({ element: b }).setLngLat([p.lon, p.lat]).addTo(map));
    }
  }, [nearby]);

  return (
    <div className="map" aria-label="Interactive globe. Click anywhere to drop a pin, or use search to pick a place.">
      <div ref={box} style={{ position: 'absolute', inset: 0 }} />
      <div ref={readout} className="readout" aria-hidden="true" />
      {failed && (
        <div className="fallback">
          <p>Your browser can’t show the 3D globe (WebGL is off or unsupported).<br />You can still search a place or type coordinates like <span className="mono">27.17, 78.04</span> above.</p>
        </div>
      )}
    </div>
  );
}
