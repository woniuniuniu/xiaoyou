import type { TeaserWandVisualState } from '../teaserWandTypes';
import { currentMonitor, getCurrentWindow, PhysicalPosition } from '@tauri-apps/api/window';

export type Point = { x: number; y: number };
type Area = Point & { width: number; height: number; scale: number };
export type Route = { home: Point; area: Area; move: (p: Point) => Promise<void> };
export async function desktopRoute(): Promise<Route | null> {
  const win = getCurrentWindow();
  const [mon, home, size, visible] = await Promise.all([
    currentMonitor(),
    win.outerPosition(),
    win.outerSize(),
    win.isVisible(),
  ]);
  if (!mon || !visible) return null;
  const { position, size: bounds } = mon.workArea;
  return {
    home,
    area: {
      ...position,
      width: bounds.width - size.width,
      height: bounds.height - size.height,
      scale: mon.scaleFactor,
    },
    move: (p) => win.setPosition(new PhysicalPosition(Math.round(p.x), Math.round(p.y))),
  };
}
export function pose(speed: number, vertical: number, active = true): TeaserWandVisualState {
  return {
    active,
    btState: 'chase',
    moodTier: 'calm',
    aloof: false,
    stalkMode: 'creep_ambush',
    stalkProgress: 0,
    creepStep: 0,
    maxCreepSteps: 0,
    trajectory: 'curved_arc',
    pounceProgress: 0,
    facing: speed < 0 ? -1 : 1,
    velX: speed,
    velY: vertical,
    isDrifting: false,
    isSkidding: false,
    gazeX: speed,
    gazeYUp: -vertical,
  };
}
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
export async function runLap(
  route: Route,
  visual: (p: TeaserWandVisualState) => void,
  stop: () => boolean,
  dragging: () => boolean,
) {
  const { area: a, home: h, move } = route;
  if (a.width < 50 * a.scale || a.height < 0) return;
  const x = clamp(h.x, a.x, a.x + a.width),
    y = clamp(h.y, a.y, a.y + a.height);
  const dir = x < a.x + a.width * 0.5 ? 1 : -1;
  const dx = clamp(x + dir * (0.48 + Math.random() * 0.34) * a.width, a.x, a.x + a.width) - x;
  // Keep to the lower half of the work area, well clear of the menu bar and Dock.
  const dy = a.y + (0.64 + Math.random() * 0.34) * a.height - y;
  const ms = clamp((Math.hypot(dx, dy) / a.scale) * 2.8, 1400, 3700);
  const start = performance.now();
  try {
    while (!stop()) {
      const phase = (performance.now() - start) / ms;
      if (phase >= 2) break;
      const angle = Math.PI * phase;
      const u = (1 - Math.cos(angle)) / 2;
      const speed = Math.sin(angle);
      visual(pose(speed * dir, (speed * dy) / Math.abs(dx)));
      await move({ x: x + u * dx, y: clamp(y + u * dy - 38 * a.scale * speed * speed, a.y, a.y + a.height) });
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    }
  } finally {
    visual(pose(0, 0, false));
    if (!dragging()) await move(h);
  }
}
