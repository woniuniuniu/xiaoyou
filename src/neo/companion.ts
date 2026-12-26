import { emitTo, listen } from '@tauri-apps/api/event';
import { desktopRoute, runLap } from './run';
import type { TeaserWandVisualState } from '../teaserWandTypes';
import type { KuroCatEngine3D } from '../catEngine3d';
import type { KuroCatEngine } from '../catEngine';
import { food } from './art';
import { mealNote } from './mealNote';
import { overPet } from './drop';
import { getCurrentWindow, Window } from '@tauri-apps/api/window';
import { invoke } from '@tauri-apps/api/core';
import { isMacPlatform } from '../i18n';
import { Dock, onNotebook } from './dock';
import { desktopSurface } from './surface';
import { takeActions } from './takeActions';

let dock: Dock | null = null;
export let splitEnabled = false;
type Host = {
  cat: () => KuroCatEngine3D | KuroCatEngine | null;
  blocked: () => boolean;
  agentBusy: () => boolean;
  dragging: () => boolean;
  playing: () => boolean;
  happy: () => void;
};
const reply = (s: string) => emitTo('neo', 'neo-reply', s);
let lastInput = performance.now(),
  interrupt = false,
  auto = false,
  running = false,
  busyUntil = 0;
export let laptop = true;
export function userInput() {
  lastInput = performance.now();
  interrupt = true;
  dock?.recall();
}
export async function connectPet(host: Host) {
  const blocked = () =>
    performance.now() < busyUntil || (host.cat() as KuroCatEngine3D|null)?.eatingNeo || host.blocked() || host.playing() || host.dragging() || !host.cat();
  const desk = isMacPlatform() || /Win/.test(navigator.platform) ? await Window.getByLabel('desk') : null;
  const surface = desk && desktopSurface(desk);
  const syncDock = () => {
    const cat = host.cat();
    if (!surface || dock?.active || host.dragging()) return;
    if (cat && 'hasNotebook' in cat && cat.hasNotebook && !host.playing() && !host.blocked()) {
      if (cat !== dock?.cat) dock = new Dock(cat, surface);
    } else dock = null;
    if (splitEnabled !== !!dock) {
      splitEnabled = !!dock;
      void invoke('neo_detach_enabled', { enabled: splitEnabled });
    }
  };
  if (surface) {
    await listen<[number, number, number]>('neo-drag', ({ payload: [kind, x, y] }) => {
      if (!dock) return;
      lastInput = performance.now();
      if (kind === 0 || kind === 3) {
        const asleep = dock.cat.getSleepStatus().sleepAmt > .4;
        dock.grab(kind === 3 || (!dock.active && onNotebook(x, y, asleep)) ? 'desk' : 'pet');
      } else dock.offset(x, y, kind === 2);
    });
    syncDock();
    setInterval(syncDock, 220);
  }
  async function walk(manual: boolean) {
    if (running || dock?.active || blocked() || (!manual && host.agentBusy())) {
      if (manual) void reply('occupied');
      return;
    }
    running = true;
    interrupt = false;
    const cat = host.cat()!;
    try {
      syncDock();
      if (dock) {
        if (manual) void reply('running');
        await dock.walk();
        return;
      }
      const route = await desktopRoute();
      if (!route || blocked() || interrupt) {
        if (manual) void reply('occupied');
        return;
      }
      if (manual) void reply('running');
      cat.setDeskPeripheralsHidden(true);
      const draw = (state: TeaserWandVisualState) => {
        if (!host.playing()) cat.setTeaserWandVisuals(state);
      };
      await runLap(
        route,
        draw,
        () => interrupt || blocked() || cat !== host.cat(),
        () => host.dragging() || host.playing(),
      );
    } catch {
      if (manual) void reply('occupied');
    } finally {
      if (!host.playing()) cat.setDeskPeripheralsHidden(false);
      running = false;
      lastInput = performance.now();
    }
  }
  const cue = takeActions(() => {
    const cat = host.cat();
    return cat && 'setNotebookMode' in cat && !blocked() ? cat : null;
  }, () => !!dock?.active, userInput);
  let previewStroke = 0;
  const sampleKeys = [68, 74, 83, 70, 85, 67, 82, 72];
  await listen<string>('neo-command', async ({ payload }) => {
    let cmd=payload;
    const cat = host.cat();
    if(cmd.startsWith('drop-')) {
      if(!cat || !('hasNotebook' in cat)) return void reply('busy');
      const [kind,x,y]=cmd.split(':');
      const origin=await getCurrentWindow().innerPosition().catch(()=>null);
      const rect=document.getElementById('pet-canvas-3d')!.getBoundingClientRect();
      if(!origin || !overPet(((Number(x)-origin.x)/devicePixelRatio-rect.left)/rect.width,
        ((Number(y)-origin.y)/devicePixelRatio-rect.top)/rect.height,cat.getSleepStatus().sleepAmt>.4,cat.hasNotebook))
        return void reply('miss');
      cmd=kind==='drop-big'?'feed-big':'feed-small';
    }
    if(cmd.startsWith('finish-') && cat && 'setNeoFinish' in cat) {
      cat.setNeoFinish(cmd.slice(7));
      return;
    }
    if (cmd.startsWith('shot-')) {
      cue(cmd.slice(5));
      return;
    }
    if (cmd === 'typing' || cmd === 'tap' || cmd === 'scroll-up' || cmd === 'scroll-down') {
      userInput();
      if (!cat || !('setNotebookMode' in cat) || blocked() || (running && !dock?.active)) return;
      if (cmd === 'typing') {
        const vk = sampleKeys[previewStroke++ % sampleKeys.length];
        cat.onKeyDown(vk, false, false, true);
        cat.onKeyUp(vk);
      } else if (cmd === 'tap') {
        cat.onMouseDown('left');
        cat.onMouseUp('left');
      } else cat.onMouseWheel(cmd === 'scroll-up' ? -1 : 1);
    } else if (cmd === 'auto' || cmd === 'manual') {
      auto = cmd === 'auto';
      if (!auto) userInput();
    } else if (cmd === 'keyboard' || cmd === 'laptop') {
      laptop = cmd === 'laptop';
      if (cat && 'setNotebookMode' in cat) cat.setNotebookMode(laptop);
    } else if (cmd === 'walk') void walk(true);
    else if (cmd === 'nap') {
      if (cat && !blocked() && !dock?.active && 'triggerSleepDemo' in cat) {
        lastInput = performance.now();
        cat.triggerSleepDemo();
      }
    } else if (cmd === 'happy') {
      userInput();
      if (!blocked()) host.happy();
    } else if (cmd === 'feed-big' || cmd === 'feed-small') {
      if (!cat || running || dock?.active || blocked()) return void reply('busy');
      userInput();
      busyUntil = performance.now() + 2650;
      const big = cmd === 'feed-big';
      if ('feedNeo' in cat) cat.feedNeo(big);
      else {
        cat.triggerHappyDemo(2450);
        const item = document.createElement('div');
        item.style.cssText =
          'position:absolute;left:50%;top:38%;transform:translateX(-50%) scale(1.65);pointer-events:none';
        item.innerHTML = food(big);
        document.getElementById('pet-stage')!.append(item);
        setTimeout(() => item.remove(), 2450);
      }
      mealNote(document.getElementById('pet-stage')!,big);
      void reply(big ? 'fed-big' : 'fed-small');
    }
  });
  window.addEventListener('pointerdown', userInput, true);
  window.setInterval(() => {
    const cat = host.cat();
    if (auto && performance.now() - lastInput > 150000 &&
        cat && (!('getSleepStatus' in cat) || cat.getSleepStatus().idleSec > 30)) void walk(false);
  }, 5000);
  void reply('ready');
}
