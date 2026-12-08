import { useEffect, useRef, useState } from "react";
import { createEarthSurface } from "./earthSurface";
import { createGlobeRenderer, LOOP_SECONDS, REGIONS, STILL_TIME, type ScreenPoint } from "./globeRenderer";

/** How far below the selected region the view is centred, so it lands high on the globe. */
const LAT_OFFSET = 28;
const SWAY_DEGREES = 20;
const SWAY_SECONDS = 48;

const viewFor = (index: number) => ({
  lat: REGIONS[index].lat - LAT_OFFSET,
  lon: REGIONS[index].lon,
});

/** The globe stage. It fills the free space in its parent (the whole section on desktop). */
export default function DeliveryGlobe() {
  const stageRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLCanvasElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const [reducedMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [selected, setSelected] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const focus = hovered ?? selected;

  // Mutable animation state, read by the draw loop without re-creating it.
  const view = useRef(viewFor(0));
  const target = useRef(viewFor(0));
  const focusRef = useRef(focus);
  const redraw = useRef<() => void>(() => {});

  useEffect(() => {
    focusRef.current = focus;
    redraw.current();
  }, [focus]);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const surfaceCanvas = surfaceRef.current;
    if (!stage || !canvas || !ctx || !surfaceCanvas) return;

    const renderer = createGlobeRenderer(ctx);
    const surface = createEarthSurface(surfaceCanvas);
    let cloudTime = 0;
    let markers: ScreenPoint[] = [];
    let width = 0;
    let height = 0;
    let raf = 0;
    let last = 0;
    let time = reducedMotion ? STILL_TIME : 0;
    let sway = 0;
    let visible = false;
    let requested = false;
    let disposed = false;
    let dragX: number | null = null;

    const draw = () => {
      if (!width || !height) return;
      const swayLon = Math.sin((sway / SWAY_SECONDS) * Math.PI * 2) * SWAY_DEGREES;
      const overlay = renderer.draw({
        width,
        height,
        lat: view.current.lat,
        lon: view.current.lon + swayLon,
        time,
        focus: focusRef.current,
        pulse: !reducedMotion,
      });
      markers = overlay.markers;
      surface?.draw(overlay.globe, width, cloudTime);

      const label = labelRef.current;
      const marker = markers[focusRef.current];
      if (!label || !marker) return;
      // Keep the label inside the stage on narrow screens.
      const half = label.offsetWidth / 2;
      const x = Math.max(half, Math.min(width - half, marker.x));
      label.style.transform = `translate(${x}px, ${marker.y}px) translate(-50%, calc(-100% - 14px))`;
      // The home location (index 0) is marked on the globe but carries no label.
      label.style.opacity = marker.visible && focusRef.current !== 0 ? "1" : "0";
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (!reducedMotion) {
        time = (time + dt) % LOOP_SECONDS;
        sway += dt;
        cloudTime += dt;
      }

      // Take the shorter way round to the target view.
      const dLon = ((((target.current.lon - view.current.lon) % 360) + 540) % 360) - 180;
      const dLat = target.current.lat - view.current.lat;
      const moving = Math.abs(dLon) > 0.1 || Math.abs(dLat) > 0.1;
      const k = reducedMotion ? 1 : Math.min(1, dt * 3);
      view.current.lon += dLon * k;
      view.current.lat += dLat * k;

      draw();
      if (visible && (!reducedMotion || moving)) raf = requestAnimationFrame(frame);
    };

    const schedule = () => {
      if (raf || !visible) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    redraw.current = schedule;

    const resize = new ResizeObserver(([entry]) => {
      ({ width, height } = entry.contentRect);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // The photograph is soft anyway, so it renders at a lower density to stay smooth.
      const surfaceDpr = Math.min(dpr, 1.25);
      surfaceCanvas.width = Math.round(width * surfaceDpr);
      surfaceCanvas.height = Math.round(height * surfaceDpr);
      draw();
    });
    resize.observe(stage);

    const visibility = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (!visible) {
          cancelAnimationFrame(raf);
          raf = 0;
          return;
        }
        schedule();
        // The Earth images are only downloaded once the globe is close to view.
        if (requested || !surface) return;
        requested = true;
        surface
          .load()
          .then(() => {
            if (!disposed) draw();
          })
          .catch((error) => {
            console.warn("Globe images could not be loaded", error);
            requested = false;
          });
      },
      { rootMargin: "100px" }
    );
    visibility.observe(stage);

    const markerAt = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const x = e.clientX - box.left;
      const y = e.clientY - box.top;
      const hit = markers.findIndex((m) => m.visible && Math.hypot(m.x - x, m.y - y) < 20);
      return hit === -1 ? null : hit;
    };
    const onDown = (e: PointerEvent) => {
      const hit = markerAt(e);
      if (hit !== null) {
        setSelected(hit);
        setHovered(hit);
        return;
      }
      dragX = e.clientX;
      canvas.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (dragX === null) {
        const hit = markerAt(e);
        canvas.style.cursor = hit === null ? "grab" : "pointer";
        setHovered(hit);
        return;
      }
      const delta = (e.clientX - dragX) * 0.25;
      view.current.lon -= delta;
      target.current = { ...target.current, lon: view.current.lon };
      dragX = e.clientX;
      schedule();
    };
    const onUp = () => {
      dragX = null;
    };
    const onLeave = () => setHovered(null);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", onLeave);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      resize.disconnect();
      visibility.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [reducedMotion]);

  return (
    <>
      <ul className="sr-only">
        {REGIONS.map((region) => (
          <li key={region.name}>
            {region.name}: {region.service}
          </li>
        ))}
      </ul>

      {/* Behind the text on desktop, a block of its own on smaller screens. */}
      <div
        ref={stageRef}
        className="pointer-events-auto relative order-last -mx-6 min-h-[240px] flex-1 self-stretch overflow-hidden sm:-mx-10 lg:absolute lg:inset-0 lg:-z-10 lg:mx-0"
      >
        <canvas ref={surfaceRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full touch-pan-y" />
        {/* Keeps the text readable where it overlaps the globe. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 hidden w-3/5 bg-gradient-to-r from-[#111821] via-[#111821]/70 to-transparent lg:block"
        />
        <div
          ref={labelRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 whitespace-nowrap rounded-lg bg-white px-3 py-1.5 text-center opacity-0 shadow-lg transition-opacity duration-300"
        >
          <span className="block text-xs font-bold text-slate-900">{REGIONS[focus].name}</span>
          <span className="block text-[11px] text-slate-500">{REGIONS[focus].service}</span>
        </div>
      </div>
    </>
  );
}
