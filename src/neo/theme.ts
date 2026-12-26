import { invoke, isTauri } from '@tauri-apps/api/core';
import { icon } from './art';

const name = 'citrus.appearance.v1';
// The previous slider adjusted colored cards. Start the clear material at
// full transparency and remember subsequent choices independently.
const clarityKey = 'citrus.clearGlass.v1';
const inkKey = 'citrus.glassInk.v1';
function readClarity() {
  const value = Number(localStorage.getItem(clarityKey) ?? 100);
  return Number.isFinite(value) ? Math.min(100,Math.max(0,value)) : 100;
}
const modes = [['light','浅色','today'],['dark','深色','moon'],['glass','Liquid Glass','glass']] as const;
type Theme = typeof modes[number][0];
const reduce = matchMedia('(prefers-reduced-transparency: reduce)');
function read(): Theme {
  const value = localStorage.getItem(name);
  return modes.find(([mode]) => value === mode)?.[0] ?? 'light';
}

export function appearance() {
  const root = document.documentElement;
  let current = read();
  let turn = 0;
  const dark = matchMedia('(prefers-color-scheme: dark)');
  function updateInk() {
    const saved = localStorage.getItem(inkKey);
    const white = saved === 'white' || (!saved && dark.matches);
    const ink = white ? 'white' : 'black';
    const changed = root.dataset.glassInk && root.dataset.glassInk !== ink;
    root.dataset.glassInk = ink;
    if (changed && current === 'glass') apply(current);
    const toggle = document.getElementById('glassInk');
    if (toggle) {
      toggle.title = white ? '切换为黑字' : '切换为白字';
      toggle.setAttribute('aria-label',toggle.title);
    }
  }
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  window.addEventListener('pointermove', e => {
    if (frame || current !== 'glass' || still.matches || reduce.matches) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      root.style.setProperty('--glint-x', Math.round(15 + 70 * e.clientX / innerWidth) + '%');
    });
  }, {passive:true});
  dark.addEventListener('change',updateInk);
  updateInk();
  function clarity(value:number) {
    // Only change the tint. Text, controls and icons stay fully opaque.
    root.style.setProperty('--frost',String(1 - value / 100));
    const slider = document.querySelector<HTMLInputElement>('#clarity');
    if (slider) {
      slider.value = String(value);
      slider.setAttribute('aria-valuetext', value + '%');
      document.querySelector('output[for=clarity]')!.textContent = value + '%';
    }
  }
  function apply(mode:Theme) {
    current = mode;
    root.dataset.theme = mode;
    const glass = mode === 'glass' && !reduce.matches;
    const sequence = ++turn;
    if (!glass) root.classList.remove('native-glass');
    document.querySelectorAll<HTMLElement>('[data-look]').forEach(button =>
      button.setAttribute('aria-pressed', String(button.dataset.look === current)));
    if (isTauri() && /Mac/.test(navigator.platform)) {
      void invoke<boolean>('neo_glass',{enabled:glass, whiteInk:root.dataset.glassInk === 'white'}).then(active=>{
        if (sequence === turn) root.classList.toggle('native-glass', !!active && glass);
      }).catch(()=>{
        if (sequence === turn) root.classList.remove('native-glass');
      });
    }
  }
  window.addEventListener('storage', e => {
    if (e.key === name) apply(read());
    if (e.key === clarityKey) clarity(readClarity());
    if (e.key === inkKey) updateInk();
  });
  reduce.addEventListener('change',()=>apply(current));
  clarity(readClarity());
  apply(current);
  return {
    filming(active:boolean) { apply(active ? 'light' : read()); },
    picker: `<div class="themes" role="group" aria-label="外观">${modes.map(([mode,label,glyph]) =>
      `<button type="button" data-look="${mode}">${icon(glyph)}${label}</button>`).join('')}</div>
      <div class="glass-level"><label for="clarity">通透度</label>
        <input type="range" id="clarity" min="0" max="100" step="1">
        <output for="clarity"></output>
        <button id="glassInk" type="button">Aa</button>
      </div>`,
    bind() {
      const slider = document.querySelector<HTMLInputElement>('#clarity')!;
      updateInk();
      document.getElementById('glassInk')!.onclick = () => {
        localStorage.setItem(inkKey,root.dataset.glassInk === 'white' ? 'black' : 'white');
        updateInk();
      };
      clarity(readClarity());
      slider.oninput = () => clarity(slider.valueAsNumber);
      slider.onchange = () => localStorage.setItem(clarityKey,slider.value);
      document.querySelectorAll<HTMLButtonElement>('[data-look]').forEach(button => {
        button.setAttribute('aria-pressed',String(button.dataset.look === current));
        button.onclick = () => {
          apply(button.dataset.look as Theme);
          localStorage.setItem(name,current);
        };
      });
    },
  };
}
