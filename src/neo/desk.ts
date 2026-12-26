import { invoke } from '@tauri-apps/api/core';
import { emitTo, listen } from '@tauri-apps/api/event';

import { snack } from './mochi';
if(location.search==='?snack') {
  void listen<string>('snack-icon',({payload})=>{
    document.body.innerHTML=snack(payload==='big');
    document.querySelector('svg')!.style.cssText='margin:6px;width:46px;height:46px;filter:drop-shadow(0 3px 2px #0003)';
  });
} else {
const image = document.querySelector('img')!;
void listen<string>('neo-surface', async ({ payload }) => {
  image.src = payload;
  try {
    await image.decode();
    await emitTo('main', 'neo-painted', true);
  } catch {
    await emitTo('main', 'neo-painted', false);
  }
});
image.onmousedown = e => {
  e.preventDefault();
  if (e.button === 0) void invoke('neo_drag_desk');
};
image.oncontextmenu = e => e.preventDefault();
}
