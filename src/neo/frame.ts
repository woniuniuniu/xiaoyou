import { isTauri } from '@tauri-apps/api/core';
import {
  availableMonitors, currentMonitor, primaryMonitor, getCurrentWindow,
  LogicalSize, PhysicalPosition, type Monitor,
} from '@tauri-apps/api/window';

const defaults = { width: 354, height: 520 };
const min = { width: 306, height: 358 };
const key = 'citrus.panel.v1';
type Size = typeof defaults;
type Layout = Size & { x:number; y:number; monitor?:string | null };
const clamp = (v:number, low:number, high:number) => Math.max(low, Math.min(Math.round(v), high));
function load(): Layout | null {
  try {
    const data = JSON.parse(localStorage.getItem(key) || 'null');
    return data && [data.width, data.height, data.x, data.y].every(Number.isFinite) ? data : null;
  } catch { return null; }
}

function area(m: Monitor) {
  const { position, size } = m.workArea;
  return { left:position.x, top:position.y, width:Math.floor(size.width / m.scaleFactor),
    height:Math.floor(size.height / m.scaleFactor), scale:m.scaleFactor };
}

// Remember logical bounds relative to the display work area, even on Retina.
export function checklistFrame() {
  const win = isTauri() ? getCurrentWindow() : null;
  const preview = window.frameElement?.tagName === 'IFRAME' &&
    (parent.location.pathname.endsWith('/neo-preview.html') || window.frameElement.hasAttribute('data-rehearsal')) ? window.frameElement as HTMLIFrameElement : null;
  const header = document.querySelector('header')!;
  let expanded = { ...defaults };
  let folded = false, changing = false, timer = 0;
  let bounds = { left:0, top:0, width:screen.availWidth, height:screen.availHeight, scale:1 };
  function fit(width:number, height:number) {
    return { width:clamp(width, min.width, bounds.width), height:clamp(height, min.height, bounds.height) };
  }
  function save() {
    clearTimeout(timer);
    timer = window.setTimeout(async () => {
      if (changing) return;
      if (!folded) expanded = fit(innerWidth, innerHeight);
      if (win) {
        const [m, pos] = await Promise.all([currentMonitor(),win.outerPosition()]);
        if (!m || changing) return;
        bounds = area(m);
        const x = (pos.x - bounds.left) / bounds.scale;
        const y = (pos.y - bounds.top) / bounds.scale;
        localStorage.setItem(key, JSON.stringify({ ...expanded, x, y, monitor:m.name }));
      } else if (preview) {
        localStorage.setItem(key, JSON.stringify({ ...expanded, x:preview.offsetLeft, y:preview.offsetTop }));
      }
    },160);
  }
  async function resize(size:Size) {
    if (win) await win.setSize(new LogicalSize(size.width,size.height));
    if (preview) Object.assign(preview.style, { width:size.width+'px', height:size.height+'px' });
  }
  async function place(saved:Layout|null) {
    if (!win && !preview) return;
    changing = true;
    try {
      if (win) {
        const monitors = await availableMonitors();
        const m = (saved?.monitor && monitors.find(d=>d.name === saved.monitor)) || await primaryMonitor();
        if (m) bounds = area(m);
      } else {
        bounds.width = parent.innerWidth;
        bounds.height = parent.innerHeight;
      }
      expanded = saved ? fit(saved.width,saved.height) : fit(defaults.width,defaults.height);
      const x = clamp(saved?.x ?? 12,0,bounds.width-expanded.width);
      const y = clamp(saved?.y ?? (preview ? 14 : 10),0,bounds.height-expanded.height);
      await resize(expanded);
      if (win) await win.setPosition(new PhysicalPosition(
        bounds.left + Math.round(x*bounds.scale),bounds.top + Math.round(y*bounds.scale)));
      if (preview) Object.assign(preview.style,{left:x+'px',top:y+'px'});
    } finally { changing = false; save(); }
  }
  async function fold(next:boolean) {
    if (next === folded || changing) return;
    changing = true;
    try {
      if (next) expanded = fit(innerWidth,innerHeight);
      folded = next;
      if (win && next) {
        await win.setMinSize(new LogicalSize(min.width,90));
        await win.setResizable(false);
      }
      await resize(next ? { width:expanded.width, height:90 } : expanded);
      if (win && !next) {
        await win.setResizable(true);
        await win.setMinSize(new LogicalSize(min.width,min.height));
        const m = await currentMonitor();
        if (m) {
          bounds = area(m);
          const pos = await win.outerPosition();
          const bottom = bounds.top + (bounds.height-expanded.height)*bounds.scale;
          if (pos.y > bottom) await win.setPosition(new PhysicalPosition(pos.x,Math.round(bottom)));
        }
      }
    } finally { changing = false; save(); }
  }
  if (win || preview) {
    header.title = '拖动标题移动清单';
    header.onmousedown = e => {
      if (e.button !== 0 || (e.target as Element).closest('button')) return;
      e.preventDefault();
      if (win) void win.startDragging().then(save);
    };
    if (preview) header.onpointerdown = e => {
      if (e.button !== 0 || (e.target as Element).closest('button')) return;
      const x = preview.offsetLeft-e.screenX, y = preview.offsetTop-e.screenY;
      header.setPointerCapture(e.pointerId);
      header.onpointermove = p => {
        preview.style.left = clamp(x+p.screenX,0,parent.innerWidth-innerWidth)+'px';
        preview.style.top = clamp(y+p.screenY,0,parent.innerHeight-innerHeight)+'px';
        save();
      };
      header.onlostpointercapture = () => header.onpointermove = null;
    };
    // macOS does not implement Tao's drag_resize_window. Add larger hit targets
    // inside the transparent border, independent of native edge resizing.
    for (const edge of ['e','s','se']) {
      const grip = document.createElement('div');
      grip.className = 'grip ' + edge;
      grip.title = edge === 's' ? '调整高度' : edge === 'e' ? '调整宽度' : '拖动调整清单大小';
      document.body.append(grip);
      grip.onpointerdown = e => {
        if (e.button !== 0 || folded || changing) return;
        e.preventDefault();
        const width = innerWidth, height = innerHeight;
        grip.setPointerCapture(e.pointerId);
        let raf = 0;
        grip.onpointermove = p => {
          const target = fit(width+(edge.includes('e') ? p.screenX-e.screenX : 0),
            height+(edge.includes('s') ? p.screenY-e.screenY : 0));
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(() => void resize(target));
        };
        grip.onlostpointercapture = () => { grip.onpointermove = null; save(); };
      };
    }
    window.addEventListener('resize', save);
    if (win) void win.onMoved(save);
    void place(load()).catch(console.warn).finally(() => win?.show());
  }
  return { fold, reset: () => place(null), enabled:!!(win || preview) };
}
