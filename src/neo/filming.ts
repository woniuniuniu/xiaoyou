import { icon } from './art';
import { avatar } from './mochi';
import { rehearsalTasks } from './rehearsal';
import type { Task } from './tasks';
import './filming.css';

type Tools = {
  begin():boolean;
  finish():void;
  reset():void;
  insert(task:Task):void;
  send(command:string):void;
  openFood():void;
  dialog(title:string, body:string):void;
  occupied():boolean;
  pending():boolean;
};
const shots = [
  ['walk','散步','walk'], ['wake','回座','laptop'], ['type','打字','keyboard'],
  ['pad','触控板','frame'], ['nap','打盹','moon'], ['food','喂零食','pantry'],
];

// One clock owns the countdown and the reveal sequence. Opening an editor,
// the food box or the controls freezes the next cue without losing its place.
export function filming(tools:Tools) {
  const get = (id:string)=>document.getElementById(id)!;
  const main = document.querySelector('main')!;
  const sheet = get('sheet') as HTMLDialogElement;
  let active=false, paused=false, countdown=false, clock=0, elapsed=0, last=0;
  let items:Task[]=[], index=0;
  const times=[0,1250,2500,5400,6850,8300,9750];
  const cover=document.createElement('div');
  cover.id='countIn';
  cover.hidden=true;
  cover.innerHTML=`<div class="takeDial">${avatar}<strong>10</strong></div>
    <h2>准备开拍</h2><p>从计划到今天，待办会自动出现<br>勾选任务和投喂由你来</p>
    <div><button id="takeCancel">取消</button><button id="takeNow">立即开始</button></div>`;
  main.append(cover);
  function stopClock() { clearInterval(clock); clock=0; }
  function setCover(on:boolean) {
    countdown=on;
    cover.hidden=!on;
    for (const el of main.querySelectorAll<HTMLElement>('header,#body')) el.inert=on;
  }
  function number(n:number) {
    cover.querySelector('strong')!.textContent=String(n);
    cover.style.setProperty('--progress', (10-n)*10+'%');
  }
  function update() {
    const now=performance.now();
    const delta=now-last;
    last=now;
    if (paused || tools.occupied()) return;
    elapsed+=delta;
    if (countdown) {
      if (elapsed < 10000) { number(10-Math.floor(elapsed/1000));return; }
      setCover(false);
      elapsed=0;
      tools.send('walk');
    }
    while (index<items.length && elapsed>=times[index]) {
      if(index===3 || index===5) tools.send('shot-type');
      tools.insert(items[index++]);
    }
    if(index===items.length) stopClock();
  }
  function populate() {
    stopClock();
    paused=false;
    setCover(false);
    while(index<items.length) tools.insert(items[index++]);
  }
  function start(instant=false) {
    if(tools.pending()) return;
    if(!active && !tools.begin()) return;
    sheet.close();
    stopClock();
    active=true;
    main.classList.add('onSet');
    get('settings').innerHTML=icon('film');
    get('settings').title='演示模式 · 拍摄控制';
    get('settings').setAttribute('aria-label',get('settings').title);
    tools.send('shot-cut');
    tools.reset();
    items=rehearsalTasks();
    index=elapsed=0;
    paused=false;
    if (instant) return populate();
    setCover(true);
    number(10);
    last=performance.now();
    clock=window.setInterval(update,60);
  }
  function finish() {
    if(!active || tools.pending()) return;
    sheet.close();
    stopClock();
    setCover(false);
    active=false;
    items=[];
    main.classList.remove('onSet');
    get('settings').innerHTML=icon('settings');
    get('settings').title='偏好设置';
    get('settings').setAttribute('aria-label','偏好设置');
    tools.send('shot-cut');
    tools.finish();
  }
  function cue(name:string) {
    if(name==='food') return tools.openFood();
    if(name==='walk') { tools.send('shot-cut');tools.send('walk'); }
    else tools.send('shot-'+name);
  }
  function pause() {
    paused=!paused;
    last=performance.now();
    if(paused) tools.send('shot-cut');
  }
  function controls() {
    if (!active || countdown) return;
    const playing=index<items.length;
    tools.dialog('演示模式',`<div id="director">
      <p>数字传媒 · 大三日常　/　独立演示清单</p>
      <div class="cueGrid">${shots.map(([name,label,glyph],i)=>
        `<button data-cue="${name}" title="快捷键 ${i+1}">${icon(glyph)}${label}<small>${i+1}</small></button>`).join('')}</div>
      <div class="takeRow">
      ${playing?`<button id="takePause">${icon(paused?'play':'pause')}${paused?'继续':'暂停'}入场</button>`:''}
      <button id="takeFill">${icon('steps')}${playing?'全部就位':'重置清单'}</button>
      <button id="takeReplay">${icon('replay')}重拍</button></div>
      <p>关闭面板即可拍摄，按数字键切换动作。<br>退出后恢复原清单和食盒。</p>
      <button class="save" id="takeExit">退出演示</button>
    </div>`);
    get('director').querySelectorAll<HTMLButtonElement>('[data-cue]').forEach(b=>b.onclick=()=>{
      sheet.close();
      cue(b.dataset.cue!);
    });
    if(playing) get('takePause').onclick=()=>{pause();sheet.close()};
    get('takeFill').onclick=()=>{sheet.close();if(playing)populate();else start(true)};
    get('takeReplay').onclick=()=>start();
    get('takeExit').onclick=finish;
  }
  get('takeCancel').onclick=finish;
  get('takeNow').onclick=()=>{elapsed=10000;update()};
  window.addEventListener('keydown',e=>{
    if(!active || e.isComposing || e.metaKey || e.altKey || e.ctrlKey || e.repeat) return;
    if(countdown) {
      if(e.key==='Escape') finish();
      else if(e.key==='Enter') get('takeNow').click();
      else return;
    } else {
      if(tools.occupied() || (e.target as HTMLElement)?.matches?.('input,textarea,select')) return;
      if (/^[1-6]$/.test(e.key)) cue(shots[Number(e.key)-1][0]);
      else if(e.key==='Escape') controls();
      else if(e.key===' ' && clock) pause();
      else return;
    }
    e.preventDefault();
    e.stopImmediatePropagation();
  },true);
  return {start,controls,get active(){return active},get counting(){return countdown}};
}
