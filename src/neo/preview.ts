import { mealNote } from './mealNote';
import { overPet } from './drop';
import { bindControls } from './controls';
import { takeActions } from './takeActions';
import { KuroCatEngine3D } from '../catEngine3d';
import { citrusCat } from '../catSkins';
import { playground } from './playground';
const stage = document.getElementById('stage')!;
const frame = document.querySelector('iframe')!;
const cat = new KuroCatEngine3D(document.querySelector('canvas')!, { embedded: true, maxDprCap: 2 });
cat.setCatSkin(citrusCat);
cat.setRenderStyle('3d');
cat.setKeyboardConfig('macbook', 'cat', true);
cat.setNotebookMode(true);
cat.resize();
cat.start();
window.onresize = () => cat.resize();
let auto = false,
  running = false,

  busyUntil = 0,
  last = performance.now();
// Local files have an opaque origin. Only send fixed animation signals
// to the embedded frame, and accept replies from that frame alone.
const target = window.origin==='null' ? '*' : window.origin;
const reply = (reply: string) => frame.contentWindow?.postMessage({ reply }, target);
const play = playground(cat, stage, value => frame.contentWindow?.postMessage({ auto: value }, target));
async function walk() {
  if (running || play.dock.active || cat.eatingNeo || performance.now() < busyUntil) return reply('occupied');
  running = true;
  reply('running');
  try { await play.dock.walk(); }
  finally { last = performance.now(); running = false; }
}
function interact(move: boolean) {
  if (!move) { last = performance.now(); play.dock.recall(); }
}
const cue = takeActions(()=>performance.now()<busyUntil?null:cat,()=>play.dock.active,()=>interact(false));
bindControls(cat, window, interact);
const bindPanel = () => {
  if (frame.contentWindow && frame.contentDocument?.body) bindControls(cat, frame.contentWindow, interact, frame);
};
if (frame.contentDocument?.getElementById('newTask')) bindPanel();
else frame.addEventListener('load', bindPanel, { once: true });
window.addEventListener('message', (e) => {
  if (e.origin !== window.origin || e.source !== frame.contentWindow) return;
  let cmd = e.data?.neo;
  if(typeof cmd==='string' && cmd.startsWith('drop-')) {
    const [kind,x,y]=cmd.split(':');
    const r=stage.getBoundingClientRect();
    if(!overPet((Number(x)-r.left)/r.width,(Number(y)-r.top)/r.height,cat.getSleepStatus().sleepAmt>.4,cat.hasNotebook))
      return reply('miss');
    cmd=kind==='drop-big'?'feed-big':'feed-small';
  }
  if (typeof cmd === 'string' && cmd.startsWith('shot-')) cue(cmd.slice(5));
  if(typeof cmd==='string' && cmd.startsWith('finish-')) cat.setNeoFinish(cmd.slice(7));
  if (cmd === 'laptop' || cmd === 'keyboard') cat.setNotebookMode(cmd === 'laptop');
  if (cmd === 'auto' || cmd === 'manual') play.setAuto(auto = cmd === 'auto');
  if (cmd === 'happy') cat.triggerHappyDemo(1.7);
  if (cmd === 'walk') void walk();
  if (cmd === 'feed-big' || cmd === 'feed-small') {
    if (running || play.dock.active || cat.eatingNeo || performance.now() < busyUntil) return reply('busy');
    busyUntil = performance.now() + 2650;
    cat.feedNeo(cmd === 'feed-big');
    mealNote(stage,cmd==='feed-big');
    reply(cmd.replace('feed-', 'fed-'));
  }
});
setInterval(() => {
  if (auto && performance.now() - last > 150000) void walk();
}, 5000);
reply('ready');
