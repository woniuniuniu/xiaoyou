// Animations never own task state. This keeps rapid clicks and interrupted
// transitions safe and leaves a fully functional reduced-motion path.
export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const ease = 'cubic-bezier(.2,.78,.23,1)';
const spring = 'cubic-bezier(.21,1.42,.42,1)';
export function play(el: Element | null, frames: Keyframe[], duration = 320, easing = ease, delay = 0) {
  if (!el || reducedMotion.matches) return;
  return el.animate(frames, { duration, easing, delay, fill: 'backwards' });
}
export function press(el: Element | null) {
  play(el, [{scale:'.75'}, {scale:'1'}], 380, spring);
}
export function switchPage(list: HTMLElement, dir: number) {
  if (reducedMotion.matches) return;
  let i = 0;
  for (const el of list.children) {
    if (el instanceof HTMLElement && el.offsetTop > list.clientHeight) break;
    play(el, [{opacity:0, translate:`${dir * 34}px 6px`},{opacity:1,translate:'0 0'}], 360,ease,i++ * 36);
  }
}

// Animate the existing positions into the next layout, including scroll changes.
export function measure(list: HTMLElement) {
  const prev = new Map<string, number>();
  const bottom = list.getBoundingClientRect().bottom + 120;
  if (!reducedMotion.matches) {
    for (const el of list.querySelectorAll('article')) {
      const y = el.getBoundingClientRect().top;
      if (y > bottom) break;
      if (y > -300) prev.set(el.dataset.id!, y);
    }
  }
  return (inserted?: string) => {
    if (reducedMotion.matches) return;
    for (const el of list.querySelectorAll('article')) {
      const y = el.getBoundingClientRect().top;
      if (y > bottom) break;
      const id = el.dataset.id!;
      if (id === inserted) play(el, [
        {opacity:0, transform:'translateY(-18px) scale(.94)'}, {opacity:1,transform:'none'},
      ],410,spring);
      else if (prev.has(id) && Math.abs(prev.get(id)! - y) > 1)
        play(el,[{translate:`0 ${prev.get(id)! - y}px`},{translate:'0 0'}],365);
    }
  };
}
function ephemeral(el: HTMLElement, frames: Keyframe[], duration: number, easing = ease) {
  el.classList.add('transient');
  el.inert = true;
  document.body.append(el);
  const anim = play(el, frames, duration, easing);
  if (!anim) el.remove();
  else anim.oncancel = anim.onfinish = () => el.remove();
}
export function depart(card: HTMLElement) {
  if (reducedMotion.matches) return;
  const r = card.getBoundingClientRect(), list = card.parentElement!.getBoundingClientRect();
  // Paint a short check stroke over the same circle even after the task changes lists.
  const copy = document.createElement('div');
  copy.className = 'snapshot';
  const line = card.querySelector('.line')!.cloneNode(true) as HTMLElement;
  for (const b of line.querySelectorAll('button')) {
    const label = document.createElement('div');
    label.className = b.className;
    label.replaceChildren(...b.childNodes);
    b.replaceWith(label);
  }
  const css = getComputedStyle(card);
  copy.style.cssText = `top:${r.y}px;left:${r.x}px;width:${r.width}px;--button:${css.getPropertyValue('--button')};--glyph:${css.getPropertyValue('--glyph')};color:${css.color};background:${css.background};clip-path:inset(${Math.max(0,list.y-r.y)}px 0 ${Math.max(0,r.y+72-list.bottom)}px 0 round 20px)`;
  copy.classList.toggle('checked', !card.classList.contains('checked'));
  copy.append(line);
  ephemeral(copy,[{opacity:1},{opacity:1,transform:'scale(.99)',offset:.32},{opacity:0,transform:'translate(22px,-9px) scale(.89)'}],320);
}
export function deliver(source: Element, pantry: HTMLElement, src: string) {
  if (reducedMotion.matches) return;
  const from = source.getBoundingClientRect(), to = pantry.getBoundingClientRect();
  const gift = document.createElement('span');
  gift.innerHTML = src;
  gift.className = 'gift';
  const x = from.x + from.width / 2 - 17, y = from.y + from.height / 2 - 17;
  const dx = to.x + to.width / 2 - x - 17, dy = to.y - y - 6;
  gift.style.left = x + 'px';
  gift.style.top = y + 'px';
  ephemeral(gift,[
    {transform:'scale(.5)',opacity:0},
    {transform:'translate(12px,-20px) rotate(-12deg) scale(1.12)',opacity:1,offset:.32},
    {transform:`translate(${dx * .77}px,${dy * .25 - 12}px) rotate(14deg)`,opacity:1,offset:.66},
    {transform:`translate(${dx}px,${dy}px) scale(.22)`,opacity:0},
  ],670,'ease-in-out');
  play(pantry.querySelector('svg'),[{scale:'1'},{scale:'1.45',rotate:'10deg'},{scale:'1'}],370,ease,535);
}
export function dismiss(sheet: HTMLDialogElement) {
  // Return keyboard focus immediately. Only the non-interactive closing
  // surface remains painted until the transition finishes.
  sheet.close();
  if (reducedMotion.matches) return;
  sheet.classList.add('leaving');
  const end = () => sheet.classList.remove('leaving');
  const anim = play(sheet,[{opacity:1},{transform:'translateY(24px)',opacity:0}],150,'ease-in');
  if (anim) anim.onfinish = anim.oncancel = end;
  else end();
}
