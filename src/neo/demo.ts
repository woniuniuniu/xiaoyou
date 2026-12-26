import { KuroCatEngine3D } from '../catEngine3d';
import { citrusCat } from '../catSkins';
import { playground } from './playground';
import { icon } from './art';
import { bindControls } from './controls';

document.querySelector('header span')!.innerHTML = icon('walk');
const play = document.querySelector('button')!;
const hint = document.querySelector('footer span')!;
const canvas = document.querySelector('canvas')!;
const cat = new KuroCatEngine3D(canvas, { embedded: true, maxDprCap: 2 });
cat.setCatSkin(citrusCat);
cat.setRenderStyle('3d');
cat.setKeyboardConfig('macbook', 'cat', true);
cat.setNotebookMode(true);
cat.resize();
cat.start();
window.addEventListener('resize', () => cat.resize());

// A replay uses the same input path as a live stroke. Yield on the first real input.
let animation = 0;
function stop() {
  if (!animation) return;
  cancelAnimationFrame(animation);
  animation = 0;
  hint.textContent = '分开拖动小柚和电脑，右键试试';
}
function demo() {
  stop();
  play.blur();
  hint.textContent = '演示中 · 随时接手';
  const start = performance.now();
  // Two-handed typing, a swipe and click while typing, then back to both paws.
  const phrases = [
    { start: 0.55, keys: 'MACBOOK NEO' },
    { start: 2.86, keys: 'CODE' },
    { start: 4.88, keys: 'NIHAO XIAOYOU ' },
  ];
  let phrase = 0, stroke = 0, click = false, scroll = false;
  const frame = (now: number) => {
    const t = (now - start) / 1000;
    if (t > 7.4) return stop();
    if (t >= 2.3 && t < 4.5) {
      const angle = ((t - 2.3) / 2.2) * Math.PI * 2;
      const x = 0.5 - 0.42 * Math.sin(angle), y = 0.5 - 0.34 * Math.sin(1.5 * angle);
      cat.onGlobalMouseMove(x, y);
      const box = canvas.getBoundingClientRect();
      cat.onWindowCursor((x * innerWidth - box.x) / box.width, (y * innerHeight - box.y) / box.height, false);
    }
    if (!click && t > 2.78) {
      cat.onMouseDown('left');
      cat.onMouseUp('left');
      click = true;
    }
    if (!scroll && t > 3.96) {
      cat.onMouseWheel(64);
      scroll = true;
    }
    const run = phrases[phrase];
    if (run && t > run.start + stroke * 0.139) {
      const key = run.keys.charCodeAt(stroke++);
      cat.onKeyDown(key);
      cat.onKeyUp(key);
      if (stroke === run.keys.length) {
        phrase++;
        stroke = 0;
      }
    }
    animation = requestAnimationFrame(frame);
  };
  animation = requestAnimationFrame(frame);
}
const playArea = playground(cat, canvas.parentElement!);
let last = performance.now();
bindControls(cat, window, (move) => {
  stop();
  if (!move) { last = performance.now(); playArea.dock.recall(); }
});
setInterval(() => {
  if (playArea.auto && !playArea.dock.active && performance.now() - last > 150000) {
    last = performance.now();
    void playArea.dock.walk();
  }
}, 5000);
play.onclick = demo;
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) demo();
