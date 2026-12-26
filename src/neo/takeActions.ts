import type { KuroCatEngine3D } from '../catEngine3d';

// Animation impulses only. No system cursor movement, clicks or key injection.
export function takeActions(pet:()=>KuroCatEngine3D|null, away:()=>boolean, recall:()=>void) {
  let timer = 0;
  return (command:string) => {
    clearTimeout(timer);
    if (command === 'cut') return;
    recall();
    const cat = pet();
    if (!cat) return;
    const start = performance.now();
    let step = 0;
    const pulse = () => {
      if (cat !== pet()) return;
      if (away()) {
        if (performance.now()-start < 3000) timer = window.setTimeout(pulse,60);
        return;
      }
      if (command === 'nap') { cat.triggerSleepDemo(); return; }
      if (command === 'pad') {
        cat.onGlobalMouseMove(.5+.35*Math.sin(step*.19),.5+.31*Math.cos(step*.26));
        if (++step < 64) timer = window.setTimeout(pulse,34);
        return;
      }
      const key = [68,75,70,74,83,76,65,72][step%8];
      cat.onKeyDown(key,false,false,true);
      cat.onKeyUp(key);
      if (command === 'type' && ++step < 20) timer = window.setTimeout(pulse,120);
    };
    pulse();
  };
}
