import type { KuroCatEngine3D } from '../catEngine3d';
import { bindTyping, physicalKey } from './typing';

// Both the desktop and its same-origin task panel drive the same animation.
export function bindControls(
  cat: KuroCatEngine3D,
  source: Window,
  interact: (move: boolean) => void,
  offset?: HTMLIFrameElement,
) {
  const pressed = new Set<number>();
  const buttons = new Set<string>();
  const button = (e: MouseEvent) => (e.button === 2 ? 'right' : e.button === 1 ? 'middle' : 'left');
  function follow(e: PointerEvent) {
    interact(true);
    const rect = offset?.getBoundingClientRect();
    const x = e.clientX + (rect?.x ?? 0), y = e.clientY + (rect?.y ?? 0);
    cat.onGlobalMouseMove(x / innerWidth, y / innerHeight);
    const bounds = document.querySelector('canvas')?.getBoundingClientRect();
    if (bounds?.width && bounds.height)
      cat.onWindowCursor((x - bounds.left) / bounds.width, (y - bounds.top) / bounds.height, false);
  }
  source.addEventListener('pointermove', follow, true);
  source.addEventListener('pointerdown', (e) => {
    interact(false);
    follow(e);
    buttons.add(button(e));
    cat.onMouseDown(button(e));
  }, true);
  source.addEventListener('pointerup', (e) => {
    buttons.delete(button(e));
    cat.onMouseUp(button(e));
  }, true);
  source.addEventListener('wheel', (e) => {
    interact(true);
    cat.onMouseWheel(e.deltaY);
  }, { passive: true, capture: true });
  let fallback = 0;
  bindTyping(source, (e) => {
    interact(false);
    const vk = e ? physicalKey(e) : 0;
    if (!vk) {
      // A composition-only update has no matching keyup. Play a short tap.
      const key = [68, 74, 83, 75][fallback++ % 4];
      cat.onKeyDown(key, false, false, true);
      cat.onKeyUp(key);
    } else if (e?.isComposing || e?.keyCode === 229) {
      // WebKit may swallow the matching keyup while the IME owns the keyboard.
      cat.onKeyDown(vk);
      cat.onKeyUp(vk);
    } else {
      pressed.add(vk);
      cat.onKeyDown(vk, e?.repeat);
    }
  });
  source.addEventListener('keyup', (e) => {
    const vk = physicalKey(e);
    if (pressed.delete(vk)) cat.onKeyUp(vk);
  }, true);
  function releaseKeys() {
    pressed.forEach((key) => cat.onKeyUp(key));
    pressed.clear();
  }
  function release() {
    // Focusing the task iframe blurs the parent after the child's pointerdown.
    // Each window must release only buttons it pressed.
    buttons.forEach((name) => cat.onMouseUp(name));
    buttons.clear();
    releaseKeys();
  }
  source.addEventListener('compositionstart', releaseKeys, true);
  source.addEventListener('blur', release);
  source.addEventListener('pointercancel', release);
}
