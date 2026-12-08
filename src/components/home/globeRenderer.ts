// 2D overlay for the Global Delivery globe: connection arcs and region markers,
// drawn on top of the photographic Earth in earthSurface.ts.
import type { GlobeView } from "./earthSurface";

export interface Region {
  name: string;
  service: string;
  lat: number;
  lon: number;
}

export const REGIONS: Region[] = [
  // The company's address (Mathur, Tamil Nadu 622515); every line starts here. Approximate.
  { name: "India", service: "Global Delivery Hub", lat: 10.66, lon: 78.74 },
  { name: "North America", service: "On-site & Nearshore", lat: 40.71, lon: -74.01 },
  { name: "South America", service: "Nearshore Support", lat: -23.55, lon: -46.63 },
  { name: "Europe", service: "On-site & Nearshore", lat: 50.11, lon: 8.68 },
  { name: "Asia", service: "Delivery Center", lat: 35.68, lon: 139.69 },
  { name: "Australia", service: "Local Support", lat: -33.87, lon: 151.21 },
];

export const LOOP_SECONDS = 24;
/** A moment in the loop with every arc drawn, used when motion is reduced. */
export const STILL_TIME = 18;

const RAD = Math.PI / 180;
const ARC_STEPS = 44;
const ARC_DRAW_SECONDS = 2.4;
const ARC_COLOR = "#38bdf8";
const FOCUS_COLOR = "#fb923c";

type Vec = [number, number, number];

function toVec(lat: number, lon: number): Vec {
  const c = Math.cos(lat * RAD);
  return [c * Math.sin(lon * RAD), Math.sin(lat * RAD), c * Math.cos(lon * RAD)];
}

interface Arc {
  points: Vec[];
  start: number;
  /** Region at the far end from the hub. */
  region: number;
}

function buildArc(a: Vec, b: Vec): Vec[] | null {
  const angle = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
  if (angle < 0.05 || angle > 3) return null;
  const height = 0.03 + angle * 0.11;
  return Array.from({ length: ARC_STEPS + 1 }, (_, i) => {
    const t = i / ARC_STEPS;
    const wa = Math.sin((1 - t) * angle) / Math.sin(angle);
    const wb = Math.sin(t * angle) / Math.sin(angle);
    const lift = 1 + Math.sin(t * Math.PI) * height;
    return [
      (a[0] * wa + b[0] * wb) * lift,
      (a[1] * wa + b[1] * wb) * lift,
      (a[2] * wa + b[2] * wb) * lift,
    ] as Vec;
  });
}

const regionVecs = REGIONS.map((r) => toVec(r.lat, r.lon));

function buildArcs(): Arc[] {
  const arcs: Arc[] = [];
  regionVecs.slice(1).forEach((end, i) => {
    const points = buildArc(regionVecs[0], end);
    if (points) arcs.push({ points, start: 1 + i * 0.9, region: i + 1 });
  });
  return arcs;
}

export interface Frame {
  width: number;
  height: number;
  lat: number;
  lon: number;
  /** Seconds into the arc loop. */
  time: number;
  /** Region to emphasise. */
  focus: number;
  pulse: boolean;
}

export interface ScreenPoint {
  x: number;
  y: number;
  visible: boolean;
}

export function createGlobeRenderer(ctx: CanvasRenderingContext2D) {
  const arcs = buildArcs();

  return {
    /**
     * Draws one overlay frame. Returns where each region marker landed, and the
     * globe's placement so the surface can be drawn to match.
     */
    draw({ width, height, lat, lon, time, focus, pulse }: Frame) {
      // Wide stage: globe pushed right and cut off below. Narrow: centred.
      const wide = width >= 1024;
      const R = wide ? Math.min(width * 0.42, height * 0.8) : width * 0.66;
      const cx = width * (wide ? 0.8 : 0.5);
      const cy = height * (wide ? 0.13 : 0.1) + R;
      const globe: GlobeView = { cx, cy, radius: R, lat, lon };

      const sinLon = Math.sin(lon * RAD);
      const cosLon = Math.cos(lon * RAD);
      const sinLat = Math.sin(lat * RAD);
      const cosLat = Math.cos(lat * RAD);
      const project = ([x, y, z]: Vec) => {
        const rx = x * cosLon - z * sinLon;
        const rz = x * sinLon + z * cosLon;
        const ry = y * cosLat - rz * sinLat;
        const depth = y * sinLat + rz * cosLat;
        return {
          x: cx + rx * R,
          y: cy - ry * R,
          depth,
          // Raised points stay visible past the horizon until the globe covers them.
          shown: depth > 0 || rx * rx + ry * ry > 1,
        };
      };

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";

      // Arcs grow in, hold, then fade before the loop restarts.
      const fade = Math.max(0, Math.min(1, (LOOP_SECONDS - 0.5 - time) / 2.5));
      arcs.forEach((arc, index) => {
        const grown = Math.min(1, (time - arc.start) / ARC_DRAW_SECONDS);
        if (grown <= 0 || fade === 0) return;
        const focused = arc.region === focus;
        ctx.globalAlpha = fade * (focused ? 1 : 0.55);
        ctx.strokeStyle = focused ? FOCUS_COLOR : ARC_COLOR;
        ctx.lineWidth = focused ? 2 : 1.2;
        ctx.beginPath();
        let drawing = false;
        const last = Math.floor(grown * ARC_STEPS);
        for (let i = 0; i <= last; i++) {
          const p = project(arc.points[i]);
          if (!p.shown) drawing = false;
          else if (drawing) ctx.lineTo(p.x, p.y);
          else {
            ctx.moveTo(p.x, p.y);
            drawing = true;
          }
        }
        ctx.stroke();

        // A single bright point leads the line, then keeps travelling along it.
        if (!pulse) return;
        const t = grown < 1 ? grown : (time * 0.22 + index * 0.2) % 1;
        const head = project(arc.points[Math.floor(t * ARC_STEPS)]);
        if (!head.shown) return;
        ctx.globalAlpha = fade * 0.9;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(head.x, head.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;

      const markers: ScreenPoint[] = regionVecs.map((v, i) => {
        const p = project(v);
        const visible = p.depth > 0.08 && p.y < height - 4 && p.x > 4 && p.x < width - 4;
        if (!visible) return { x: p.x, y: p.y, visible };

        const focused = focus === i;
        const color = focused ? FOCUS_COLOR : ARC_COLOR;
        ctx.lineWidth = 1;
        ctx.strokeStyle = color;
        // Only the selected marker pulses.
        if (pulse && focused) {
          const wave = (time * 0.6) % 1;
          ctx.globalAlpha = (1 - wave) * 0.4;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 6 + wave * 10, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = focused ? 0.7 : 0.4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = focused ? 0.9 : 0.6;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        return { x: p.x, y: p.y, visible };
      });

      return { markers, globe };
    },
  };
}
