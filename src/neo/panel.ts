import './style.css';
import { bindSnack } from './snackDrag';
import { finishKey, finishes } from './finishes';
import license from '../../LICENSE?raw';
import './finishes.css';
import './appearance.css';
import { filming } from './filming';
import { rehearsalBook } from './rehearsal';
import { appearance } from './theme';
import { planner } from './planner';
import { bindTyping } from './typing';
import { invoke, isTauri } from '@tauri-apps/api/core';
import { emitTo, listen } from '@tauri-apps/api/event';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { checklistFrame } from './frame';
import { typingGuide } from './link';
import { icon } from './art';
import { avatar, meadow, snack } from './mochi';
import { reducedMotion, play, press, switchPage, measure, depart, deliver, dismiss } from './motion';
import {
  fresh,
  localPlan,
  makeTask,
  summarizeExisting,
  planOK,
  rollDay,
  spend,
  tick,
  today,
  type Task,
  type Plan,
  type Size,
  type Book,
} from './tasks';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const input = (id: string) => $<HTMLInputElement>(id);
const sheet = $<HTMLDialogElement>('sheet');
const foodSheet = $<HTMLDialogElement>('foodSheet');
const native = isTauri();
const look = appearance();
const frame = checklistFrame();
let link: ReturnType<typeof typingGuide> | undefined;
const panel = document.querySelector('main')!;
const nav = document.querySelector('nav')!;
const pages = ['today','future','done'];
function slideNav() {
  nav.style.setProperty('--slot', String(foodSheet.open ? 3 : pages.indexOf(tab)));
}
// WebKit focuses the first toolbar item on window activation. Only show
// button focus rings when navigating by keyboard.
window.addEventListener('keydown', e => {
  if (e.key === 'Tab') document.body.classList.add('keyboard');
  if (!panel.classList.contains('onSet') && e.key.toLowerCase() === 'n' && (e.metaKey || e.ctrlKey) && !sheet.open && !foodSheet.open) {
    e.preventDefault();
    if (folded) $('fold').click();
    if (!input('query').hidden) $('search').click();
    input('title').focus();
  }
}, true);
window.addEventListener('pointerdown', () => document.body.classList.remove('keyboard'), true);
const storage = window.frameElement?.hasAttribute('data-rehearsal') ? 'citrus.offline.book.v1' : 'citrus.book.v1';
const esc = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
let book: Book = JSON.parse(localStorage.getItem(storage) || 'null') ?? fresh();
// Keep the user's book untouched, including while a take is replayed.
const personal = book;
let finish=finishKey(localStorage.getItem('neo.finish.v1'));
// The former lid-only switch now selects a complete notebook.
if (!localStorage.getItem('citrus.notebook.v2')) {
  book.laptop = true;
  localStorage.setItem('citrus.notebook.v2', '1');
}
let tab = 'today',
  expanded = '',
  day = today(),
  timer = 0,
  pending: Size | null = null,
  busy = false,
  folded = false;
const organizer = planner(sheet,dialog,render);
if (!localStorage.getItem('citrus.summaries.v1')) {
  book.tasks.forEach(summarizeExisting);
  save();
  localStorage.setItem('citrus.summaries.v1','1');
}
const post = (action: string) =>
  native
    ? emitTo('main', 'neo-command', action)
    : Promise.resolve(window.parent.postMessage({ neo: action }, window.origin==='null' ? '*' : window.origin));
function notify(message: string) {
  clearTimeout(timer);
  const target = foodSheet.open ? $('foodStatus') : $('feedback');
  $('feedback').textContent = $('foodStatus').textContent = '';
  target.textContent = message;
  press(target);
  timer = window.setTimeout(() => (target.textContent = ''), 2200);
}
function save() {
  if (book !== personal) return;
  try {
    localStorage.setItem(storage, JSON.stringify(book));
  } catch {
    notify('空间不足，无法保存');
  }
}
function showTab(next: string) {
  const changed = tab !== next || !input('query').hidden;
  const direction = pages.indexOf(next) < pages.indexOf(tab) ? -1 : 1;
  tab = next;
  input('query').hidden = true;
  input('query').value = '';
  render();
  if (changed) {
    $('tasks').scrollTop = 0;
    switchPage($('tasks'), direction);
    play($('date'), [{opacity:0,translate:'0 5px'},{opacity:1,translate:'0 0'}]);

  }
}

const tabNames: Record<string,string> = { today: '今天', future: '计划', done: '已完成' };
function taskCard(t: Task) {
  const open = expanded === t.id;
  const n = t.steps.length;
  const progress = t.steps.filter(s => s.done).length;
  const due = t.date !== day ? (t.date < day && !t.done ? '逾期 ' : '') +
    Number(t.date.slice(5,7)) + '月' + Number(t.date.slice(8)) + '日' : '';
  const detail = [t.priority ? '优先' : '', t.daily ? '每天' : '', due].filter(Boolean).join(' · ');
  const prize = t.size === 'big' ? '罐头' : '猫条';
  const action = open ? '收起详情' : '展开详情';
  return `<article data-id="${t.id}" class="${t.done ? 'checked' : ''} ${open ? 'expanded' : ''}">

    <div class="line">
      <button class="circle" data-check aria-label="${t.done ? '撤销完成' : '完成任务'}" title="${t.done ? '撤销完成' : '完成任务'}" aria-pressed="${t.done}"><i>${icon('check')}</i></button>
      <button class="label" data-more title="${esc(t.title)} · ${action}" aria-expanded="${open}">
        <span>${esc(t.title)}</span>
        <small>
          <em class="prize">${icon(t.size)}${prize}</em>
          ${n ? `<em>${progress}/${n} 步</em>` : ''}
          ${detail ? `<span title="${detail}">${detail}</span>` : ''}
        </small>
      </button>
      <button class="arrow" data-edit title="编辑任务" aria-label="编辑任务">
        ${n ? `<span>${Math.round(progress/n*100)}%</span>` : ''}<i>${icon('arrow')}</i>
      </button>
    </div>
    <div class="drawer" ${open ? '' : 'inert'}><div>${open ? stepList(t) : ''}</div></div>
  </article>`;
}
function stepList(t: Task) {
  const info = !t.steps.length ? `<div class="taskInfo">
    <span>${icon('future')}${esc(t.date.replaceAll('-',' / '))}</span>
    <span>${t.done?'已完成':t.size === 'big'?'大任务':'小任务'}</span></div>` : '';
  const original = t.original ? `<details class="original" ${t.steps.length ? '' : 'open'}><summary>任务原文</summary><p>${esc(t.original)}</p></details>` : '';
  return `<div class="steps">${info}${t.steps.map((s,i) =>
      `<button class="step ${s.done ? 'checked' : ''}" data-step="${i}" aria-pressed="${s.done}">
        <i>${s.done ? icon('check') : ''}</i><span>${esc(s.title)}</span>
      </button>`).join('')}${original}</div>`;
}
// Keep the clicked control in place while changing the height of a stack.
// Only create the steps of cards the user actually opens.
function toggleSteps(t: Task, card: HTMLElement) {
  const open = expanded !== t.id;
  expanded = open ? t.id : '';
  function setOpen(el: HTMLElement, value: boolean) {
    const label = el.querySelector<HTMLButtonElement>('[data-more]')!;
    const drawer = el.querySelector<HTMLElement>('.drawer')!;
    label.setAttribute('aria-expanded', String(value));
    label.title = label.querySelector('span')!.textContent + (value ? ' · 收起详情' : ' · 展开详情');
    drawer.inert = !value;
    if (value) drawer.firstElementChild!.innerHTML = stepList(t);
    el.classList.toggle('expanded', value);
  }
  const previous = $('tasks').querySelector<HTMLElement>('.expanded');
  if (previous) setOpen(previous, false);
  if (!open) return;
  setOpen(card, true);
  function reveal() {
    if (!card.isConnected || expanded !== t.id) return;
    const list = $('tasks');
    const bottom = card.offsetTop + card.offsetHeight - list.clientHeight;
    const top = Math.min(card.offsetTop, Math.max(bottom, list.scrollTop));
    list.scrollTo({ top, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  }
  if (reducedMotion.matches) reveal();
  else window.setTimeout(reveal, 245);
}
function emptyState(query: string, count: number) {
  const [title, note] = query ? ['没找到这项任务', '换个词试试']
    : tab === 'future' ? ['留给明天', '在这里添加的待办，默认安排在明天']
    : tab === 'done' ? ['还没有完成的任务', '完成的待办和步骤都会保存在这里']
    : count ? ['今天的事都做好啦', '点一下小柚，陪它出去走走']
    : ['今天想做点什么？', '大任务换罐头，小任务换猫条'];
  const home = !query && tab === 'today';
  return `<div class="empty">
    <button class="miniature" data-compose aria-label="${query ? '重新搜索' : '添加待办'}">
      ${meadow(home && count > 0)}
    </button>
    <strong>${title}</strong><small>${note}</small>
    <button data-rewards title="打开小柚的食盒" aria-label="打开小柚的食盒">
      ${snack(true)}罐头 <b>${book.stock.big}</b><span></span>
      ${snack(false)}猫条 <b>${book.stock.small}</b>${icon('next')}
    </button>
  </div>`;
}
function render() {
  save();
  slideNav();
  const searching = !input('query').hidden;
  $('date').textContent = searching ? '搜索' : tabNames[tab];
  const now = new Date();
  $('day').textContent = now.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric' }) +
    ' ' + now.toLocaleDateString('zh-CN', { weekday: 'short' });
  const current = book.tasks.filter(t => t.done ? t.completedOn === day : t.date <= day);
  const count = current.filter(t => t.done).length;
  $('count').textContent = current.length ? `${count}/${current.length}` : '';
  $('count').hidden = tab !== 'today' || searching;
  $('count').title = '今日已完成 ' + count + ' 项，共 ' + current.length + ' 项';
  const ratio = count / Math.max(1, current.length);
  $('walk').style.setProperty('--left', String(100 - 100 * ratio));
  $('walk').classList.toggle('measured', count > 0);
  panel.classList.toggle('searching', searching);
  $('walk').classList.toggle('proud', count > 0 && count === current.length);
  document.querySelectorAll<HTMLElement>('[data-tab]').forEach(b => {
    const active = b.dataset.tab === tab && !searching;
    b.classList.toggle('on', active);
    b.setAttribute('aria-pressed', String(active));
  });
  $('brain').classList.toggle('ai', book===personal && organizer.mode !== 'local');
  $('brain').title = book===personal ? organizer.label + ' · 选择任务整理方式' : '演示模式 · 拍摄控制';
  $('brain').setAttribute('aria-label',$('brain').title);
  $('walk').title = book.auto ? '让小柚散步 · 空闲时也会自己出发' : '让小柚跑一圈';
  $('search').classList.toggle('selected', searching);
  $('search').setAttribute('aria-pressed', String(searching));
  $('add').hidden = searching;
  $('fed').textContent = book.fed ? `已投喂 ${book.fed} 次` : '攒下零食，等小柚来吃';
  const stock = book.stock.big + book.stock.small;
  $('pantry').classList.toggle('stocked', stock > 0);
  $('pantry').title = `罐头 ${book.stock.big} · 猫条 ${book.stock.small}`;
  for (const size of ['big', 'small'] as const) {
    const b = $<HTMLButtonElement>(size);
    const big = size === 'big';
    const hint = pending === size ? '正在投喂…' : book.stock[size] ? '点一下或拖到小柚身上' : `完成${big ? '大' : '小'}任务获得`;
    b.innerHTML = `${snack(big)}<span>${big ? '罐头' : '猫条'}<small>${hint}</small></span>
      <b>${book.stock[size]}</b><i>${icon('arrow')}</i>`;
    b.disabled = !book.stock[size] || !!pending;
  }
  const seal = document.querySelector<HTMLElement>('.seal')!;
  if (!seal.firstChild) seal.innerHTML = avatar;
  const query = input('query').value.trim().toLowerCase();
  const list = book.tasks.filter((t) =>
    query
      ? [t.title, t.original, ...t.steps.map((s) => s.title)].join(' ').toLowerCase().includes(query)
      : tab === 'done'
        ? t.done
        : !t.done && (tab === 'today' ? t.date <= day : t.date > day),
  );
  if (tab !== 'done')
    list.sort((a, b) => Number(b.priority) - Number(a.priority) || a.date.localeCompare(b.date));
  const view = list.map(taskCard).join('') || emptyState(query, count);
  if (view !== previousView || lastExpanded !== expanded) {
    $('tasks').innerHTML = view;
    previousView = view;
    lastExpanded = expanded;
  }
  panel.classList.toggle('vacant', !list.length);
}
let lastExpanded = '', previousView = '';
function focusDraft() {
  const field = input(input('query').hidden ? 'title' : 'query');
  field.focus();
  field.select();
  press($('plus'));
}
function add(title: string, p: Plan, future: boolean) {
  const when = /后天/.test(title) ? 2 : /明天/.test(title) || future ? 1 : 0;
  const t = makeTask(title, p, today(when));
  t.daily = /每天|每日/.test(title);
  const animate = measure($('tasks'));
  book.tasks.unshift(t);
  expanded = t.steps.length ? t.id : '';
  showTab(when ? 'future' : 'today');
  const added = Array.from($('tasks').querySelectorAll('article')).find(el => el.dataset.id === t.id);
  $('tasks').scrollTop = added && added.offsetTop + 70 > $('tasks').clientHeight ? added.offsetTop : 0;
  animate(t.id);
}
$('add').onsubmit = async (e) => {
  e.preventDefault();
  const title = input('title').value.trim();
  if (!title) return focusDraft();
  if (busy) return;
  busy = true;
  input('title').readOnly = true;
  $<HTMLButtonElement>('plus').disabled = true;
  const future = tab === 'future';
  let plan = localPlan(title);
  const provider = book === personal ? organizer.mode : 'local', providerName = organizer.label;
  if (provider !== 'local' && native) {
    $('plus').classList.add('thinking');
    notify(providerName + ' 正在整理…');
    try {
      const p = await invoke<Plan>('plan_neo_task', { task: title, provider });
      if (!planOK(p) || !p.title?.trim()) throw Error();
      plan = p;
      notify('已用 ' + providerName + ' 整理');
    } catch (error) {
      const reason = typeof error === 'string' && /^(请检查|DeepSeek|返回|请更换)/.test(error) ? error : providerName + ' 暂不可用';
      notify(reason + '，已本地整理');
    }
    $('plus').classList.remove('thinking');
  }
  add(title, plan, future);
  input('title').value = '';
  sizeDraft();
  $('add').classList.remove('writing');
  $('plus').innerHTML = icon('plus');
  input('title').readOnly = false;
  $<HTMLButtonElement>('plus').disabled = false;
  busy = false;
  input('title').blur();
};
function dialog(title: string, html: string) {
  sheet.setAttribute('aria-label', title);
  sheet.innerHTML = `<div class="sheet-title"><h2>${title}</h2><button id="close" aria-label="关闭">${icon('close')}</button></div>${html}`;
  for (const label of sheet.querySelectorAll('label')) {
    const key = label.htmlFor || label.querySelector('input')?.id;
    if (!key || key === 'clarity') continue;
    const glyph = key === 'auto' ? 'walk' : key;
    label.insertAdjacentHTML('afterbegin', `<i class="tile ${glyph}">${icon(glyph)}</i>`);
  }
  $('close').onclick = () => dismiss(sheet);
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
}
function edit(t: Task) {
  dialog(
    '编辑任务',
    `<form id="edit">
      <div class="group">
        <input id="name" required maxlength="240" aria-label="任务名" value="${esc(t.title)}">
        ${t.original ? `<details class="original"><summary>任务原文</summary><p>${esc(t.original)}</p></details>` : ''}
        <div class="row"><input id="due" aria-label="日期" type="date" required value="${t.date}">
        <div class="portion"><span id="portionIcon"></span><select id="size" aria-label="工作量"><option value="big">大任务</option><option value="small">小任务</option></select></div></div>
      </div>
      <div class="group">
        <label>优先处理<input type="checkbox" id="priority"></label>
        <label>每天重复<input type="checkbox" id="daily"></label>
      </div>
      <div class="group">
        <label for="steps">步骤<small>每行一项</small></label>
        <textarea id="steps" rows="${t.original ? 3 : 4}" maxlength="5000" placeholder="添加一个步骤">${esc(t.steps.map((s) => s.title).join('\n'))}</textarea>
      </div>
      <div class="row"><button id="remove" type="button">删除</button><button class="save">保存</button></div>
    </form>`,
  );
  const size = $<HTMLSelectElement>('size');
  size.value = t.size;
  function portion() {
    const img = $('portionIcon');
    img.innerHTML = snack(size.value === 'big');
    press(img);
  }
  size.onchange = portion;
  portion();
  input('priority').checked = t.priority;
  input('daily').checked = t.daily;
  $('edit').onsubmit = (e) => {
    e.preventDefault();
    const title = input('name').value.trim();
    if (!title) return;
    const old = t.steps.slice();
    t.steps = input('steps')
      .value.split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((title) => {
        const i = old.findIndex((s) => s.title === title);
        return i >= 0 ? old.splice(i, 1)[0] : { title, done: t.done };
      });
    Object.assign(t, {
      title,
      size: size.value,
      date: input('due').value,
      priority: input('priority').checked,
      daily: input('daily').checked,
    });
    dismiss(sheet);
    showTab(t.done ? 'done' : t.date <= today() ? 'today' : 'future');
  };
  $('remove').onclick = () => {
    $('remove').textContent = '确认删除？';
    $('remove').onclick = () => {
      book.tasks.splice(book.tasks.indexOf(t), 1);
      dismiss(sheet);
      render();
    };
  };
}
$('tasks').onclick = (e) => {
  const b = (e.target as HTMLElement).closest('button');
  if (b?.hasAttribute('data-compose')) return focusDraft();
  if (b?.hasAttribute('data-rewards')) return $('pantry').click();
  const target = e.target as Element;
  if (target.closest('details')) return;
  const selected = target.closest('article');
  if (!selected) return;
  const t = book.tasks.find(t => t.id === selected.dataset.id);
  if (!t) return;
  if (b?.hasAttribute('data-edit')) return edit(t);
  if (!b || b.hasAttribute('data-more')) return toggleSteps(t, selected);
  const settle = measure($('tasks'));
  if (b.hasAttribute('data-check')) {
    if (!input('query').value.trim()) depart(selected);
    const reward = tick(book, t);
    if (reward) {
      notify(reward === 'big' ? '罐头 +1' : '猫条 +1');
      $('walk').classList.add('happy');
      setTimeout(() => $('walk').classList.remove('happy'), 1300);
      deliver(selected.querySelector('.prize')!, $('pantry'), snack(reward === 'big'));
      void post('happy');
    } else notify(t.done ? '已完成，奖励已领过' : '已撤销，奖励仅领一次');
  } else if (b.dataset.step != null) {
    const s = t.steps[Number(b.dataset.step)];
    s.done = !s.done;
    if (!s.done) t.done = false;
    if (t.steps.every((s) => s.done) && !t.done) notify('勾选主任务领食物');
  } else return;
  render();
  settle();
  if (b.dataset.step != null) {
    const step = $('tasks').querySelector(`article[data-id="${t.id}"] [data-step="${b.dataset.step}"]`);
    step?.classList.add('just-checked');
    press(step?.querySelector('i') ?? null);
    press($('tasks').querySelector(`article[data-id="${t.id}"] .arrow span`));
  }
  if (document.body.classList.contains('keyboard')) {
    const card = Array.from($('tasks').querySelectorAll('article')).find(el => el.dataset.id === t.id);
    const selector = b.dataset.step != null ? `[data-step="${b.dataset.step}"]` : '[data-check]';
    (card?.querySelector<HTMLButtonElement>(selector) || $('tasks').querySelector<HTMLButtonElement>('[data-check]') || input('title')).focus();
  }
};
let savedView: {tab:string; expanded:string; scroll:number; draft:string; search:string; searching:boolean} | null=null;
const director=filming({
  begin() {
    if(busy || pending) return false;
    savedView={tab,expanded,scroll:$('tasks').scrollTop,draft:draft.value,
      search:input('query').value,searching:!input('query').hidden};
    look.filming(true);
    return true;
  },
  reset() {
    draft.blur();
    book=rehearsalBook();
    book.pin=personal.pin;
    draft.value='';
    draft.dispatchEvent(new Event('input'));
    expanded='';
    clearTimeout(timer);
    $('feedback').textContent='';
    document.querySelectorAll('.transient').forEach(el=>el.remove());
    showTab('future');
    sync();
  },
  insert(task) {
    const settle=measure($('tasks'));
    book.tasks.push(task);
    showTab(task.date===day?'today':'future');
    const el=$('tasks').querySelector<HTMLElement>(`article[data-id="${task.id}"]`);
    if(el && el.offsetTop + 65 > $('tasks').clientHeight) el.scrollIntoView({block:'nearest'});
    settle(task.id);
  },
  send(command) { void post(command) },
  dialog,
  openFood() { $('pantry').click() },
  occupied:()=>sheet.open || foodSheet.open || folded || !input('query').hidden ||
    draft===document.activeElement || !!draft.value.trim(),
  pending:()=>!!pending,
  finish() {
    if(!savedView) return;
    const view=savedView;
    savedView=null;
    clearTimeout(timer);
    $('feedback').textContent='';
    document.querySelectorAll('.transient').forEach(el=>el.remove());
    book=personal;
    rollDay(book);
    look.filming(false);
    expanded=view.expanded;
    tab=view.tab;
    draft.value=view.draft;
    draft.dispatchEvent(new Event('input'));
    input('query').value=view.search;
    input('query').hidden=!view.searching;
    render();
    $('tasks').scrollTop=view.scroll;
    sync();
  },
});
function settings() {
  if (folded) $('fold').click();
  if(director.active) return director.controls();
  dialog(
    '偏好设置',
    `${look.picker}${link || frame.enabled ? `<div class="group linkRows">
      ${link ? `<button id="openLink">${icon('keyboard')}打字联动<small id="linkSummary"></small>${icon('next')}</button>` : ''}
      ${frame.enabled ? `<button id="resetFrame">${icon('frame')}恢复清单大小和位置${icon('next')}</button>` : ''}
    </div>` : ''}
    <div class="group">
      <label>空闲时自己散步<input type="checkbox" id="auto"></label>
      <label>清单始终置顶<input type="checkbox" id="pin"></label>
      <label>MacBook Neo 模式<input type="checkbox" id="laptop"></label>
    </div>

    <div class="group">
      <div class="linkRows">
      <button id="shoot" ${busy || pending ? 'disabled' : ''}>${icon('film')}演示模式<small>${busy || pending ? '请稍候' : '10 秒倒计时'}</small>${icon('next')}</button>
      <button id="organize">${icon('brain')}任务整理<small>${organizer.label}</small>${icon('next')}</button></div>
    </div>

    <div class="finishPicker" role="group" aria-label="小柚与 MacBook Neo 配色">
    ${Object.entries(finishes).map(([id,f])=>`<button data-finish="${id}" aria-pressed="${id===finish}" style="--lid:${f.lid};--coat:${f.metal}">
      <i>${icon('check')}</i>${f.name}</button>`).join('')}</div>
    <button id="credits">特别鸣谢　KuroCat · 谦一 ${icon('next')}</button>
    <button class="save" id="ok">完成</button>`,
  );
  for (const k of ['pin', 'auto', 'laptop'] as const) {
    input(k).checked = book[k];
    input(k).onchange = () => {
      book[k] = input(k).checked;
      sync();
      render();
    };
  }
  look.bind();
  if (link) {
    $('openLink').onclick = link.open;
    link.refresh();
  }
  if (frame.enabled) $('resetFrame').onclick = () => {
    dismiss(sheet);
    void frame.reset();
  };
  sheet.querySelectorAll<HTMLButtonElement>('[data-finish]').forEach(b=>b.onclick=()=>{
    finish=finishKey(b.dataset.finish);
    localStorage.setItem('neo.finish.v1',finish);
    for(const item of sheet.querySelectorAll<HTMLElement>('[data-finish]')) item.setAttribute('aria-pressed',String(item===b));
    void post('finish-'+finish);
  });
  $('credits').onclick=()=>{
    dialog('特别鸣谢',`<div class="thanks">
      <h3>KuroCat</h3><b>谦一与所有开源贡献者</b>
      <p>谢谢你们把小猫的第一声键响、转动的眼睛和抱着猫条的小爪子，分享给了每一个想养桌面猫的人。</p>
      <p>小柚基于 KuroCat 5.2.7 二次开发。我们保留了原作的 3D 猫咪与猫条互动，在此基础上加入了待办清单、四款配色与 MacBook Neo 工作台。</p>
      <button id="origin">访问 KuroCat 开源仓库 ${icon('next')}</button>
      <details><summary>MIT 许可全文与版权声明</summary><pre>${esc(license)}</pre></details></div>
      <button id="backToSettings" class="save">返回偏好设置</button>`);
    $('backToSettings').onclick=settings;
    $('origin').onclick=()=>{
      const url='https://github.com/qianyiai/KuroCat';
      if(native) void invoke('open_plaza_url',{url});
      else window.open(url,'_blank','noopener,noreferrer');
    };
  };
  $('shoot').onclick = () => director.start();
  $('organize').onclick = organizer.open;
  $('ok').onclick = () => dismiss(sheet);
}
function sync() {
  if (native) void getCurrentWindow().setAlwaysOnTop(book.pin);
  void post('finish-'+finish);
  void post(book.auto ? 'auto' : 'manual');
  void post(book.laptop ? 'laptop' : 'keyboard');
}
let feedTimer = 0;
function ack(result: string) {
  if (!pending) return;
  const row = $(pending);
  const success = result === 'fed-' + pending;
  if (success) {
    spend(book, pending);
    notify(pending==='big'?'小柚正在吃罐头':'小柚抱住了猫条');
  } else notify(result==='miss'?'没接到，零食还在食盒里':'小柚正忙，食物已保留');
  clearTimeout(feedTimer);
  pending = null;
  render();
  if (success) {
    play(row.querySelector('.snack'), [{transform:'none'},{transform:'translate(18px,-15px) rotate(20deg) scale(.35)',opacity:0,offset:.52},{transform:'none',opacity:1}],520);
    press(row.querySelector('b'));
    press(foodSheet.querySelector('.seal'));
  } else {
    play(row,[{translate:'-4px'},{translate:'4px'},{translate:'-2px'},{translate:'0'}],250);
  }
}
for (const size of ['big', 'small'] as const) {
  bindSnack($<HTMLButtonElement>(size), size, point=>{
    if (pending || !book.stock[size]) return;
    pending = size;
    render();
    void post(point ? 'drop-'+size+':'+point.x+':'+point.y : 'feed-' + size).catch(() => ack('busy'));
    feedTimer = window.setTimeout(() => {
      if (pending === size) ack('timeout');
    }, 3500);
  },()=>notify('没接到，零食还在食盒里'));
}
$('walk').innerHTML = `<svg class="ring" viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="23" pathLength="100"/></svg>${avatar}`;
function follow(e: PointerEvent) {
  if (reducedMotion.matches) return;
  for (const el of document.querySelectorAll<SVGElement>('.poppy')) {
    const r = el.ownerSVGElement!.getBoundingClientRect();
    if (!r.width) continue;
    const dx = e.clientX - r.x - r.width / 2, dy = e.clientY - r.y - r.height / 2;
    const k = 5 / Math.hypot(dx, dy, 54);
    el.style.transform = `translate(${dx*k}px,${dy*k}px)`;
  }
}
panel.addEventListener('pointermove', follow);
panel.addEventListener('pointerleave', () => {
  document.querySelectorAll<SVGElement>('.poppy').forEach(el => el.style.transform = '');
});
$('pantry').onclick = () => {
  $('foodStatus').textContent = '';
  foodSheet.showModal();
  slideNav();
};
$('foodClose').innerHTML = icon('close');
$('foodClose').onclick = () => dismiss(foodSheet);

for (const modal of [sheet, foodSheet]) {
  modal.onclose = () => {
    slideNav();
    modal.style.translate = '';
    start = null;
  };
  modal.oncancel = event => { event.preventDefault(); dismiss(modal); };
  // Drag the sheet by its top handle. Preserve form focus on a short drag.
  let start: number | null = null;
  modal.onpointerdown = e => {
    if (e.target !== modal || e.button !== 0) return;
    const y = e.clientY - modal.getBoundingClientRect().top;
    if (y < 0) return dismiss(modal);
    if (y > 23) return;
    modal.setPointerCapture(e.pointerId);
    start = e.clientY;
  };
  modal.onpointermove = e => {
    if (start !== null) modal.style.translate = `0 ${Math.max(0, e.clientY - start)}px`;
  };
  modal.onpointerup = modal.onpointercancel = (e: PointerEvent) => {
    if (start === null) return;
    const dy = Math.max(0, e.clientY - start);
    start = null;
    modal.style.translate = '';
    if (e.type === 'pointerup' && dy > 55) modal.close();
    else if (!reducedMotion.matches) modal.animate([{ translate: `0 ${dy}px` }, { translate: 'none' }], { duration: 180 });
  };
}
for (const b of document.querySelectorAll<HTMLElement>('nav button')) {
  b.insertAdjacentHTML('afterbegin', icon(b.dataset.tab || b.id));
}
for (const id of ['settings', 'fold', 'plus', 'brain', 'search']) $(id).innerHTML = icon(id);

$('settings').onclick = settings;
$('brain').onclick = () => director.active ? director.controls() : organizer.open();
$('newTask').onclick = () => input('title').focus();
$('add').addEventListener('click', e => { if (e.target === $('add')) input('title').focus(); });
$('walk').onclick = () => {
  press($('walk'));
  void post('walk');
};
$('fold').onclick = () => {
  folded = !folded;
  $('body').hidden = folded;
  if (!folded) play($('body'), [{opacity:0,translate:'0 -18px'}, {opacity:1,translate:'0 0'}],300);
  document.querySelector('main')!.classList.toggle('folded', folded);
  $('fold').setAttribute('aria-expanded', String(!folded));
  $('fold').innerHTML = icon(folded ? 'plus' : 'fold');
  $('fold').title = folded ? '展开清单' : '收起清单';
  void frame.fold(folded);
};
document
  .querySelectorAll<HTMLButtonElement>('[data-tab]')
  .forEach((b) => (b.onclick = () => showTab(b.dataset.tab!)));
$('search').onclick = () => {
  if (folded) $('fold').click();
  input('query').hidden = !input('query').hidden;
  input('query').value = '';
  render();
  const field = input('query').hidden ? $('add') : $('query');
  play(field,[{opacity:.55,scale:'.962'},{opacity:1,scale:'1'}]);
  if (!input('query').hidden) input('query').focus();
};
input('query').oninput = render;
const draft = $<HTMLTextAreaElement>('title');
function sizeDraft() {
  draft.style.height = '20px';
  if (!draft.value) return;
  draft.style.height = Math.min(60, draft.scrollHeight) + 'px';
}
draft.onkeydown = e => {
  if (e.key === 'Escape' && !e.isComposing) draft.blur();
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
    e.preventDefault();
    $<HTMLFormElement>('add').requestSubmit();
  }
};
window.addEventListener('resize', () => { if (draft.offsetWidth) sizeDraft(); });
draft.oninput = () => {
  sizeDraft();
  const writing = !!input('title').value.trim();
  $('add').classList.toggle('writing', writing);
  $('plus').innerHTML = icon(writing ? 'arrow' : 'plus');
};
input('query').onkeydown = (e) => {
  if (e.key === 'Escape') $('search').click();
};
function refresh() {
  day = today();
  rollDay(book);
  render();
}
refresh();
setInterval(() => {
  if (day !== today()) refresh();
}, 30000);
function message(value: string) {
  if (value === 'ready') sync();
  else if (director.active && (value==='running' || value==='occupied')) return;
  else if (value === 'running') notify('小柚出去跑一圈');
  else if (value === 'occupied') notify('等小柚空闲后再试试');
  else if (value === 'miss' || value === 'busy' || value.startsWith('fed-')) ack(value);
}
if (native) {
  // In preview, only send animation pulses from this window. No key codes or text.
  void invoke<boolean>('neo_preview').then((preview) => {
    if (!preview) return;
    bindTyping(window, () => void post('typing'));
    window.addEventListener('pointerdown', () => void post('tap'), true);
    window.addEventListener('wheel', (e) => void post(e.deltaY > 0 ? 'scroll-down' : 'scroll-up'),
      { passive: true, capture: true });
  });
  void listen<boolean>('neo-auto', ({ payload }) => {
    if(director.active) return;
    book.auto = payload;
    const toggle = input('auto');
    if (toggle) toggle.checked = payload;
    render();
    sync();
  });
  void listen<string>('neo-reply', (e) => message(e.payload));
  void listen<{ status: string; source: string }>('kuro-agent-event', (e) => {
    if (!director.active && e.payload.source === 'Codex') {
      const label = (
        {
          working: '编程中',
          thinking: '思考中',
          done: '任务完成',
          waiting: '等待确认',
          error: '需要留意',
        } as Record<string, string>
      )[e.payload.status];
      if (label) notify('Codex · ' + label);
    }
  });
  if (/Mac/.test(navigator.platform)) {
    link = typingGuide(sheet, dialog, () => { if (folded) $('fold').click(); });
    void listen('neo-typing-guide', async () => {
      if(director.active) return;
      const win = getCurrentWindow();
      await win.show();
      await win.setFocus();
      if (foodSheet.open) foodSheet.close();
      if (sheet.open && $('edit')) {
        notify('请先完成任务编辑');
        return;
      }
      link?.open();
    });
  }
  sync();
} else {
  window.addEventListener('message', (e) => {
    if (!director.active && e.origin === window.origin && e.source === parent && typeof e.data?.auto === 'boolean') {
      book.auto = e.data.auto;
      render();
      sync();
    }
    if (e.source === parent && e.origin === window.origin && typeof e.data?.reply === 'string') message(e.data.reply);
  });
  sync();
}
