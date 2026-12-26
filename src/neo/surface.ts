import { invoke } from '@tauri-apps/api/core';
import { emitTo, listen } from '@tauri-apps/api/event';
import { cursorPosition, PhysicalPosition, PhysicalSize, Window } from '@tauri-apps/api/window';
import { desktopRoute, type Point } from './run';
import type { Surface } from './dock';

// Only a lightweight still layer is needed for the unoccupied notebook.
// Keep the current camera, including any extra transparent space above the cat.
export function desktopSurface(desk: Window): Surface {
  let origin: Point = { x: 0, y: 0 }, offset = origin;
  let timer = 0;
  const move = async (at: Point) => {
    origin = { x: Math.round(at.x + offset.x), y: Math.round(at.y + offset.y) };
    await desk.setPosition(new PhysicalPosition(origin.x, origin.y));
  };
  return {
    route: desktopRoute,
    async show({ src, rect }, at) {
      const scale = window.devicePixelRatio;
      offset = { x: rect.x * scale, y: rect.y * scale };
      const width = Math.round(rect.width * scale), height = Math.round(rect.height * scale);
      let resolve!: (ok: boolean) => void;
      const painted = new Promise<boolean>(r => { resolve = r; });
      const unlisten = await listen<boolean>('neo-painted', e => resolve(e.payload));
      const timeout = setTimeout(() => resolve(false), 1600);
      try {
        await Promise.all([
          emitTo('desk', 'neo-surface', src),
          desk.setSize(new PhysicalSize(width, height)),
          desk.setIgnoreCursorEvents(true),
        ]);
        await move(at);
        if (!await painted) throw Error('Notebook render timed out');
      } finally {
        unlisten();
        clearTimeout(timeout);
      }
      await desk.show();
      await invoke('neo_order_desk', { visible: true });
      let over = false;
      timer = window.setInterval(async () => {
        const p = await cursorPosition();
        if (!timer) return;
        const x = (p.x - origin.x) / width, y = (p.y - origin.y) / height;
        const hit = x > .27 && x < .91 && y > .37 && y < .98 &&
          y > .64 - (x - .55) * .65 && y < .98 - Math.abs(x - .54) * .65 ||
          x > .53 && x < .89 && y > .37 + Math.abs(x - .60) * .59 && y < .8;
        if (hit !== over) await desk.setIgnoreCursorEvents(!(over = hit));
      }, 45);
    },
    move,
    async hide() {
      clearInterval(timer);
      timer = 0;
      await Promise.all([desk.hide(), invoke('neo_order_desk', { visible: false })]);
    },
    save: () => invoke('save_window_pos'),
  };
}
