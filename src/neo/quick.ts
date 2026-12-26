import { avatar } from './mochi';
import css from './quick.css?inline';
import { icon } from './art';

const lines = {
  path: '<circle cx="6" cy="17" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M9 17h8a3 3 0 0 0 0-6H7a2.6 2.6 0 0 1 0-5h8"/>',
  size: '<rect x="3" y="9" width="12" height="12" rx="3"/><path d="m13 11 8-8m-6 0h6v6"/>',
  sound: '<path d="M4 9h3l5-4v14l-5-4H4Zm12 0q3 3 0 6m3-9q5 6 0 12"/>',
  bubble: '<path d="M9 19H7l-4 3V7q0-4 4-4h10q4 0 4 4v8q0 4-4 4H9Z"/><path d="M8 10h8m-8 4h5"/>',
  power: '<path d="M12 2v10m-5-7a9 9 0 1 0 10 0"/>',
};
const glyph = (key: keyof typeof lines) => icon('fold').replace(/<path[^>]+\/>/, lines[key]);
const items = [
  ['auto', '空闲时散步', glyph('path')],
  ['alwaysOnTop', '始终置顶', icon('pin')],
  ['showKeyBubbles', '按键气泡', glyph('bubble')],
  ['soundEnabled', '猫咪音效', glyph('sound')],
] as const;
type Switch = typeof items[number][0];
type Options = {
  desktop?: boolean;
  typingGuide?: () => void;
  close(): void;
  action(name: 'walk' | 'nap' | 'quit' | 'more'): void;
  change(key: Switch, value: boolean): void;
  scale(value: number, preview: boolean): void;
};
export function quickMenu(opts: Options) {
  const style = document.createElement('style');
  style.textContent = css;
  document.head.append(style);
  const root = document.createElement('section');
  root.className = 'yuzu-quick' + (opts.desktop ? ' native' : '');
  root.setAttribute('aria-label', '小柚');
  root.innerHTML = `<div class="y-title"><span class="y-portrait">${avatar}</span>
    <div><strong>小柚</strong><small>MacBook Neo</small></div>
    ${opts.typingGuide ? `<button class="y-typing" title="打字联动" aria-label="打字联动">${icon('keyboard')}</button>` : ''}
    <button aria-label="关闭" class="y-close">${icon('close')}</button></div>
    <div class="y-shortcuts">
      <button data-go="walk">${icon('today')}去散步</button>
      <button data-go="nap">${icon('moon')}打个盹</button>
    </div>
    <div class="y-block y-size"><div>${glyph('size')}桌宠大小<button title="恢复默认大小" aria-label="恢复默认大小"></button></div>
      <input aria-label="桌宠大小" type="range" min="20" max="200" step="1" />
    </div>
    <div class="y-block">${items.filter(([key]) => opts.desktop || key === 'auto' || key === 'showKeyBubbles')
      .map(([key, title, svg]) => `<label><i class="y-${key}">${svg}</i>${title}<input type="checkbox" role="switch" name="${key}"></label>`).join('')}</div>
    ${opts.desktop ? `<div class="y-bottom"><button data-go="more">${icon('settings')}更多设置${icon('next')}</button>
      <button data-go="quit" title="退出小柚" aria-label="退出小柚">${glyph('power')}</button></div>` : ''}`;
  document.body.append(root);
  root.querySelector<HTMLButtonElement>('.y-close')!.onclick = opts.close;
  root.querySelectorAll<HTMLButtonElement>('[data-go]').forEach(b => {
    b.onclick = () => opts.action(b.dataset.go as Parameters<Options['action']>[0]);
  });
  if (opts.typingGuide) root.querySelector<HTMLButtonElement>('.y-typing')!.onclick = opts.typingGuide;
  const slider = root.querySelector<HTMLInputElement>('[type=range]')!;
  const output = root.querySelector<HTMLButtonElement>('.y-size button')!;
  function paint(value: number) {
    slider.value = String(Math.round(value * 100));
    slider.style.setProperty('--pct', (Number(slider.value) - 20) / 1.8 + '%');
    output.textContent = slider.value + '%';
  }
  slider.oninput = () => { paint(+slider.value / 100); opts.scale(+slider.value / 100, true); };
  slider.onchange = () => opts.scale(+slider.value / 100, false);
  output.onclick = () => { paint(.74); opts.scale(.74, false); };
  const toggles = root.querySelectorAll<HTMLInputElement>('input[name]');
  toggles.forEach(t => t.onchange = () => opts.change(t.name as Switch, t.checked));
  function sync(state: Partial<Record<Switch, boolean>> & { scale: number }) {
    paint(state.scale);
    toggles.forEach(t => { t.checked = !!state[t.name as Switch]; });
  }
  return { root, sync };
}
