import { invoke } from '@tauri-apps/api/core';
import { icon } from './art';

type Status = { granted:boolean; connected:boolean; protected:boolean; paused:boolean; events:number };
type Action = 'status' | 'connect' | 'retry' | 'locate';
type Dialog = (title:string, body:string) => void;

export function typingGuide(sheet:HTMLDialogElement, dialog:Dialog, unfold:()=>void) {
  const $ = (id:string) => document.getElementById(id)!;
  let latest:Status|null = null;
  let baseline:number|null = null;
  let timer = 0, revision = 0;
  const hint = $('linkHint');
  const shown = () => sheet.open && !!$('linkState');
  const state = () => {
    if (!latest) return '正在检查';
    if (latest.protected) return '安全输入中';
    if (latest.paused) return '已暂停';
    if (!latest.granted && !latest.connected) return '需要授权';
    if (!latest.connected) return '等待连接';
    if (baseline !== null && latest.events > baseline) return '已收到按键';
    return '已连接';
  };
  const descriptions:Record<string,string> = {
    正在检查:'正在检查系统权限和键盘连接。',
    安全输入中:'为保护隐私，小柚会暂停跟打。离开密码框或安全输入环境后再试。',
    已暂停:'请在菜单栏的小柚菜单中恢复运行，再回来试打。',
    需要授权:'让小柚跟着你在其他应用里的按键打字，需要在这台 Mac 上允许「输入监控」。',
    等待连接:'系统已授权，键盘还没连上。点「重新连接」，几秒后再试。仍无反应时请退出并重新打开小柚。',
    已连接:'去备忘录里敲几个字，中文、英文都可以。收到按键后，这里会亮起绿灯。',
    已收到按键:'小柚收到你的按键了。现在可以回到桌面，看它用两只爪子跟着打字。',
  };
  function paint() {
    const label = state();
    const needsHelp = !!latest && !latest.connected && !latest.paused && !latest.protected;
    if (!needsHelp) hint.hidden = true;
    else if (!sessionStorage.getItem('citrus.later')) {
      hint.hidden = false;
      $('linkMessage').textContent = latest?.granted ? '键盘未连接，点此检查' : '开启打字联动';
    }
    $('settings').classList.toggle('attention',needsHelp);
    if ($('linkSummary')) $('linkSummary').textContent = label;
    if (!shown()) return;
    $('linkState').textContent = label;
    $('linkCard').dataset.tone = label === '已收到按键' ? 'green' : needsHelp ? 'orange' : 'blue';
    $('linkCopy').textContent = descriptions[label];
    $('linkPermission').textContent = latest ? (latest.granted ? '已允许' : '未允许') : '检查中';
    $('linkConnect').textContent = latest?.granted ? '查看输入监控' : '打开输入监控';
  }
  async function check(action:Action = 'status') {
    const round = ++revision;
    clearTimeout(timer);
    try {
      const result = await invoke<Status|null>('neo_input',{action});
      if (round !== revision) return;
      latest = result;
      if (!result) {
        if ($('linkSummary')) $('linkSummary').textContent = '预览模式';
        if (shown()) {
          $('linkState').textContent = '预览模式';
          $('linkCopy').textContent = '当前只响应小柚窗口内的输入。退出预览，直接打开「小柚.app」后再设置。';
          sheet.querySelectorAll<HTMLElement>('.linkRows,.linkHelp,.linkActions,.privacyNote').forEach(el => el.hidden = true);
        }
        return;
      }
      if (shown() && (baseline === null || action === 'retry')) baseline = result.events;
      paint();
    } catch {
      if (shown()) {
        $('linkState').textContent = '暂时无法检查';
        $('linkCopy').textContent = '请在系统设置的「隐私与安全」中打开「输入监控」，或稍后重新连接。';
      }
    } finally {
      if (round === revision && shown() && latest) timer = window.setTimeout(check,800);
    }
  }
  function open() {
    if (sheet.open && !document.getElementById('openLink') && !shown()) return;
    unfold();
    baseline = latest?.events ?? null;
    dialog('打字联动',`<div id="linkCard">
      <div class="keyboardMark">${icon('keyboard')}</div>
      <div><strong id="linkState" role="status"></strong><p id="linkCopy"></p></div>
    </div>
    <div class="group linkRows">
      <button id="linkConnectRow">输入监控<small id="linkPermission"></small>${icon('next')}</button>
      <button id="linkLocate">在访达中显示小柚${icon('next')}</button>
    </div>
    <p class="linkHelp">在「隐私与安全 → 输入监控」中打开小柚。找不到时，用左下角的 ＋ 添加访达中选中的应用。若更新后旧开关已打开却无效，可移除旧条目并重新添加。按系统提示退出并重新打开。</p>
    <div class="linkActions"><button id="linkRetry">重新连接</button><button class="save" id="linkConnect">打开输入监控</button></div>
    <small class="privacyNote">联动检测只检查按键次数，不显示输入内容。</small>`);
    sheet.scrollTop = 0;
    $('linkConnectRow').onclick = $('linkConnect').onclick = () => void check('connect');
    $('linkLocate').onclick = () => void check('locate');
    $('linkRetry').onclick = async () => {
      $('linkRetry').textContent = '连接中…';
      await check('retry');
      window.setTimeout(() => {
        if ($('linkRetry')) $('linkRetry').textContent = '重新连接';
      },1400);
    };
    paint();
    void check();
  }
  $('linkStart').innerHTML = icon('keyboard') + '<span id="linkMessage"></span>' + icon('next');
  $('linkStart').onclick = open;
  $('linkLater').innerHTML = icon('close');
  $('linkLater').onclick = () => {
    sessionStorage.setItem('citrus.later','1');
    hint.hidden = true;
  };
  sheet.addEventListener('close', () => {
    clearTimeout(timer);
    baseline = null;
  });
  window.addEventListener('focus', () => void check());
  // A delayed first check lets existing keyboard connections start before prompting.
  window.setTimeout(() => void check(),1600);
  return { open, refresh: () => { paint(); void check(); } };
}
