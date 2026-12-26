import type { KuroCatEngine3D } from '../catEngine3d';
import { pose, type Point, type Route } from './run.ts';

export type Layer = ReturnType<KuroCatEngine3D['notebookLayer']>;
export type Surface = {
  route(): Promise<Route | null>;
  show(layer: Layer, at: Point): Promise<void>;
  move(at: Point): Promise<void>;
  hide(): Promise<void>;
  save?(): Promise<void>;
};
type Drag = { part: 'pet' | 'desk'; dx: number; dy: number; released: boolean };
const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
const distance = (p: Point, q: Point) => Math.hypot(q.x - p.x, q.y - p.y);
const smooth = (u: number) => u * u * (3 - 2 * u);

// Screen, palm rest and trackpad in the fixed Neo camera. Give the head,
// chest and paws priority in the overlapping area.
export function onNotebook(x: number, y: number, sleeping = false) {
  if (sleeping && ((x - .41) / .23) ** 2 + ((y - .66) / .19) ** 2 < 1) return false;
  return (x > .54 && y > .34 && x < .94) || (y > .705 && x > .275);
}

// One owner for all window moves. A second grab interrupts a walk or a return
// without ever re-sampling the home position from the roaming cat.
export class Dock {
  private drag: Drag | null = null;
  private walking = false;
  private hurry = false;
  private dirty = false;
  private session: Promise<void> | null = null;
  readonly cat: KuroCatEngine3D;
  private surface: Surface;

  constructor(cat: KuroCatEngine3D, surface: Surface) {
    this.cat = cat;
    this.surface = surface;
  }
  get active() { return !!this.session; }
  get held() { return this.drag && !this.drag.released; }
  grab(part: Drag['part']) {
    if (this.held) return;
    this.walking = this.hurry = false;
    this.drag = { part, dx: 0, dy: 0, released: false };
    void this.start();
  }
  offset(dx: number, dy: number, released = false) {
    if (this.drag) Object.assign(this.drag, { dx, dy, released });
  }
  recall() {
    if (this.held) return;
    this.walking = false;
    this.hurry = true;
  }
  walk() {
    if (this.active) return this.session!;
    this.walking = true;
    this.hurry = false;
    return this.start();
  }
  private start() {
    if (!this.session) this.session = this.animate().catch((e) => {
      this.dirty = false;
      console.warn('Neo desktop movement', e);
    }).finally(() => {
      this.session = null;
      this.walking = false;
      if (this.drag) void this.start();
    });
    return this.session;
  }
  private async animate() {
    const { cat, surface } = this;
    const route = await surface.route().catch(() => null);
    if (!route) { this.drag = null; return; }
    const { area: a } = route, s = a.scale;
    const bound = (p: Point) => ({
      x: clamp(p.x, a.x, a.x + a.width),
      y: clamp(p.y, a.y, a.y + a.height),
    });
    let pet = route.home, desk = route.home;
    const move = async (p: Point) => {
      if (distance(pet, p) > 0) await route.move(p);
      pet = p;
    };
    const stop = () => cat.setTeaserWandVisuals(pose(0, 0, false));
    const run = async (goal: Point, outbound = false) => {
      const from = pet, x = goal.x - from.x, y = goal.y - from.y;
      const len = distance(from, goal) / s;
      const snap = len < 76;
      const duration = snap ? 155 : clamp(len * (outbound ? 3.15 : 2.45), 420, outbound ? 2350 : 1880);
      let last = performance.now(), u = 0, progress = 0;
      while (u < 1 && !this.drag && (!outbound || this.walking)) {
        const now = performance.now();
        u = Math.min(1, u + (now - last) / (this.hurry ? Math.min(duration, 245) : duration));
        last = now;
        const w = snap ? smooth(u) : .56*u+.44*smooth(u);
        if (!snap) {
          cat.setTeaserWandVisuals(pose((x < 0 ? -1 : 1) * (outbound ? .52 : .94), y / (len * s)));
          cat.advanceTrot?.((w-progress)*len);
          progress=w;
        }
        const arc = Math.min(34, len * .09) * Math.sin(Math.PI * w);
        await move(u === 1 ? goal : bound({ x: from.x + w * x, y: from.y + w * y - s * arc }));
        await frame();
      }
      stop();
    };
    try {
      await surface.show(cat.notebookLayer(), desk);
      cat.setNeoAway(true);
      if (this.walking) {
        const dir = pet.x < a.x + a.width / 2 ? 1 : -1;
        await run(bound({
          x: pet.x + dir * (.36 + Math.random() * .29) * a.width,
          y: a.y + (.64 + Math.random() * .34) * a.height,
        }), true);
        const until = performance.now() + 330;
        while (this.walking && performance.now() < until) await frame();
      }
      do {
        const held = this.drag;
        if (held) {
          const pickingUp = held.part === 'pet', from = pickingUp ? pet : desk;
          if (pickingUp) cat.setDragging(true);
          let prev = performance.now();
          while (true) {
            const { dx, dy, released } = held;
            const to = dx || dy ? bound({ x: from.x + dx * s, y: from.y + dy * s }) : from;
            if (pickingUp) {
              const now = performance.now(), dt = s * Math.max(10, now - prev);
              cat.updateDragVelocity((to.x - pet.x) / dt, (to.y - pet.y) / dt);
              prev = now;
              await move(to);
            } else if (distance(desk, to) >= 0.5) {
              await surface.move(to);
              desk = to;
              this.dirty = true;
            }
            if (released || held !== this.drag) break;
            await frame();
          }
          if (pickingUp) cat.setDragging(false);
          if (this.drag === held) this.drag = null;
          const until = performance.now() + (pickingUp ? 510 : 255);
          if (distance(pet, desk) > 76 * s) {
            while (!this.hurry && !this.drag && performance.now() < until) await frame();
          }
        }
        if (!this.drag) await run(desk);
      } while (this.drag);
    } catch (e) {
      this.drag = null;
      await route.move(desk).catch(() => {});
      throw e;
    } finally {
      cat.setDragging(false);
      stop();
      cat.setNeoAway(false);
      await frame();
      await surface.hide();
      if (this.dirty) await surface.save?.();
      this.dirty = false;
    }
  }
}
