import { invoke, isTauri } from '@tauri-apps/api/core';
import { icon } from './art';

type Provider = 'local' | 'deepseek' | 'codex';
type Dialog = (title:string, html:string) => void;
const store = 'citrus.planner.v1';
const enabled = isTauri();
const mac = enabled && /Mac/.test(navigator.platform);
const $ = (id:string) => document.getElementById(id)!;
const names = {local:'本地整理', deepseek:'DeepSeek', codex:'Codex'};
const manage = (action:string, key?:string) => invoke<void>('neo_planner_key',{action,key});
export function planner(sheet:HTMLDialogElement, dialog:Dialog, changed:()=>void) {
  let saved = mac && localStorage.getItem('citrus.hasKey') === '1';
  let current:Provider = saved && localStorage.getItem(store) === 'deepseek' ? 'deepseek' : 'local';
  let editing = false;
  function release() {
    if (!editing) return;
    editing = false;
    void manage('release').catch(()=>{});
  }
  if (mac) {
    // A WebView reload during entry should not leave desktop typing paused.
    void manage('release').catch(()=>{});
    window.addEventListener('pagehide',release);
    sheet.addEventListener('close', () => {
      release();
      const field = document.querySelector<HTMLInputElement>('#credential');
      if (field) field.value = '';
    });
  }
  function open() {
    const picked = current === 'local' && mac && !saved ? 'deepseek' : current;
    dialog('任务整理',`<form id="planner">
      <div class="methods" role="group" aria-label="整理方式">
        ${(['local','deepseek','codex'] as const).map(p=>`<button type="button" data-mode="${p}"
          ${p === 'deepseek' && !mac || p === 'codex' && !mac ? 'disabled' : ''}>${names[p]}</button>`).join('')}
      </div>
      <div class="planBody"></div>
      ${enabled && /Win/.test(navigator.platform) ? '<p>Windows 测试版使用本地任务整理，暂不支持 DeepSeek 和 Codex。</p>' : ''}
      <div class="planNotice" role="status"></div>
      <button class="save" id="usePlan"></button>
    </form>`);
    const form = $('planner') as HTMLFormElement;
    const body = form.querySelector<HTMLElement>('.planBody')!;
    const notice = form.querySelector<HTMLElement>('.planNotice')!;
    const use = $('usePlan') as HTMLButtonElement;
    let mode:Provider;
    function select(next:Provider) {
      release();
      mode = next;
      notice.textContent = '';
      form.querySelectorAll<HTMLElement>('[data-mode]').forEach(b=>{
        b.setAttribute('aria-pressed',String(b.dataset.mode===next));
        b.onclick = () => select(b.dataset.mode as Provider);
      });
      use.textContent = '使用' + (mode === 'local' ? '' : ' ') + names[mode];
      if (mode !== 'deepseek') {
        body.innerHTML = mode === 'local'
          ? `<div class="planIntro">${icon('steps')}<strong>在本机整理</strong></div><p>根据动作和关键词判断任务大小，为长任务提炼标题、保留原文。无需联网。</p>`
          : `<div class="planIntro">${icon('brain')}<strong>用 Codex 整理</strong></div><p>仅本次运行启用。提交的新任务会交给已登录的 Codex CLI，可能消耗账户额度。不可用时自动在本机整理。</p>`;
        return;
      }
      body.innerHTML = `<div class="planIntro">${icon('brain')}<strong>DeepSeek Flash</strong><small>推荐</small></div>
        <p>提炼短标题，判断任务大小，拆成可勾选的步骤。原文保留在任务里。</p>
        <div class="group secret">
          <div><label for="credential">API Key</label><button id="getKey" type="button">获取 Key ↗</button></div>
          <input id="credential" type="password" maxlength="256" autocomplete="off" autocapitalize="off"
            spellcheck="false" autocorrect="off" placeholder="${saved?'已存入钥匙串，输入可更换':'粘贴 sk- 开头的密钥'}">
        </div>
        <p>密钥保存在本机钥匙串。启用后，每条新提交的任务会发往 DeepSeek，可能产生费用。失败时自动在本机整理。</p>
        ${saved?'<button id="dropKey" type="button">删除已保存的 Key</button>':''}`;
      const input = $('credential') as HTMLInputElement;
      input.onfocus = async () => {
        input.readOnly = true;
        editing = true;
        try {
          await manage('protect');
          if (input.isConnected && editing) input.readOnly = false;
        } catch { notice.textContent = '无法暂停跟打，请稍后再试'; }
      };
      input.onblur = release;
      $('getKey').onclick = () => void manage('portal').catch(()=>notice.textContent='请打开 platform.deepseek.com');
      if (saved) $('dropKey').onclick = () => {
        $('dropKey').textContent = '确认从钥匙串删除？';
        $('dropKey').onclick = async () => {
          try {
            await manage('delete');
            saved = false;
            localStorage.removeItem('citrus.hasKey');
            if (current === 'deepseek') apply('local');
            select('local');
            notice.textContent = '已删除密钥';
          } catch { notice.textContent = '未能删除，请检查钥匙串权限'; }
        };
      };
      use.textContent = saved ? '使用 DeepSeek' : '保存并启用 DeepSeek';
    }
    function apply(provider:Provider) {
      current = provider;
      localStorage.setItem(store,current === 'deepseek' ? current : 'local');
      changed();
    }
    select(picked);
    form.onsubmit = async e => {
      e.preventDefault();
      if (use.disabled) return;
      const selected = mode;
      const input = form.querySelector<HTMLInputElement>('#credential');
      const key = input?.value.trim();
      if (selected === 'deepseek') {
        if (!key && !saved) {
          notice.textContent = '请先粘贴 API Key，或选择本地整理';
          input?.focus();
          return;
        }
        if (key) {
          use.disabled = true;
          try {
            await manage('save',key);
            saved = true;
            localStorage.setItem('citrus.hasKey','1');
            if (input) input.value = '';
          } catch (err) {
            notice.textContent = typeof err === 'string' && err.startsWith('请粘贴') ? err : '未能保存，请检查钥匙串权限';
            return;
          } finally { use.disabled = false; }
        }
      }
      if (sheet.open && form.isConnected && selected === mode) {
        apply(selected);
        sheet.close();
      }
    };
  }
  return {open, get mode(){return current;}, get label(){return names[current];}};
}
