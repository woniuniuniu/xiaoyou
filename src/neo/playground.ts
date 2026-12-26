import type { KuroCatEngine3D } from '../catEngine3d';
import { Dock, onNotebook } from './dock';
import { quickMenu } from './quick';
import type { Point } from './run';

export function playground(cat: KuroCatEngine3D, stage: HTMLElement, setAuto?: (auto: boolean) => void) {
  const image = document.createElement('img');
  image.alt = 'MacBook Neo';
  image.draggable = false;
  image.hidden = true;
  image.style.cssText = 'position:absolute;cursor:grab;touch-action:none;clip-path:polygon(28% 71%,53% 60%,60% 36%,91% 55%,82% 85%,54% 98%)';
  stage.before(image);
  const position = (el: HTMLElement, p: Point) => {
    el.style.left = p.x + 'px';
    el.style.top = p.y + 'px';
    el.style.right = el.style.bottom = 'auto';
  };
  const area = () => ({
    x: 0, y: 0, width: innerWidth - stage.clientWidth,
    height: innerHeight - stage.clientHeight, scale: 1,
  });
  const keep = (p: Point) => ({
    x: Math.max(0, Math.min(p.x, area().width)), y: Math.max(0, Math.min(p.y, area().height)),
  });
  const dock = new Dock(cat, {
    route: async () => ({ area: area(), home: stage.getBoundingClientRect(), move: async p => position(stage, p) }),
    async show({ src, rect }, at) {
      image.src = src;
      await image.decode();
      image.style.width = rect.width + 'px';
      image.style.height = rect.height + 'px';
      position(image, at);
      image.hidden = false;
    },
    move: async p => position(image, p),
    hide: async () => { image.hidden = true; },
  });
  let start: { x: number; y: number; part: 'desk' | 'pet'; moved: boolean; home: Point } | null = null;
  let auto = true, scale = .74;
  const base = stage.clientWidth / scale;
  const menu = quickMenu({
    close: () => { menu.root.hidden = true; },
    action(name) {
      menu.root.hidden = true;
      if (dock.active) { dock.recall(); return; }
      if (name === 'walk') void dock.walk();
      if (name === 'nap') cat.triggerSleepDemo();
    },
    scale(value) {
      if (dock.active) return;
      scale = value;
      const r = stage.getBoundingClientRect();
      const width = Math.min(innerWidth, innerHeight, base * value);
      stage.style.width = width + 'px';
      position(stage, keep({ x: r.right - width, y: r.bottom - width }));
      cat.resize();
    },
    change(key, value) {
      if (key === 'auto') { auto = value; setAuto?.(value); }
      if (key === 'showKeyBubbles') cat.showKeyBubbles = value;
    },
  });
  menu.root.hidden = true;
  for (const el of [stage, image]) {
    el.onpointerdown = e => {
      if (e.button || start) return;
      const r = el.getBoundingClientRect();
      const desk = el === image || (!dock.active && onNotebook((e.clientX - r.x) / r.width,
        (e.clientY - r.y) / r.height, cat.getSleepStatus().sleepAmt > .4));
      start = { x: e.clientX, y: e.clientY, part: desk ? 'desk' : 'pet', moved: false, home: r };
      el.setPointerCapture(e.pointerId);
    };
    el.onpointermove = e => {
      if (!start) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!start.moved && Math.hypot(dx, dy) < 3) return;
      if (!cat.hasNotebook) {
        position(stage, keep({ x: start.home.x + dx, y: start.home.y + dy }));
        return;
      }
      if (!start.moved) dock.grab(start.part);
      start.moved = true;
      dock.offset(dx, dy);
    };
    el.onpointerup = el.onlostpointercapture = e => {
      if (start?.moved) dock.offset(e.clientX - start.x, e.clientY - start.y, true);
      start = null;
    };
    el.oncontextmenu = e => {
      e.preventDefault();
      menu.sync({ scale, auto, showKeyBubbles: cat.showKeyBubbles });
      const m = menu.root;
      m.hidden = false;
      position(m, { x: Math.max(6, Math.min(e.clientX, innerWidth - m.offsetWidth - 8)),
        y: Math.max(6, Math.min(e.clientY, innerHeight - m.offsetHeight - 8)) });
    };
  }
  window.addEventListener('pointerdown', e => {
    if (!menu.root.contains(e.target as Node)) menu.root.hidden = true;
  }, true);
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') menu.root.hidden = true;
  });
  window.addEventListener('resize', () => {
    if (stage.style.left) position(stage, keep(stage.getBoundingClientRect()));
  });
  return { dock, setAuto: (value: boolean) => { auto = value; }, get auto() { return auto; } };
}
