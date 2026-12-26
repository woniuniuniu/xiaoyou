import { isTauri } from '@tauri-apps/api/core';
import { emitTo } from '@tauri-apps/api/event';
import { getCurrentWindow, PhysicalPosition, Window } from '@tauri-apps/api/window';
import { snack } from './mochi';
import type { Size } from './tasks';
import type { Point } from './run';

// Capture only the pointer that started in the food box. The floating view
// ignores clicks, so releasing over the cat never picks the animal up.
export function bindSnack(button:HTMLButtonElement, size:Size, serve:(point?:Point)=>void, miss:()=>void) {
  const native=isTauri();
  let suppress=false;
  button.onclick=e=>{ if(!suppress || e.detail===0) serve(); };
  button.onpointerdown=e=>{
    if(e.button || button.disabled || !e.isPrimary) return;
    suppress=false;
    const id=e.pointerId;
    button.setPointerCapture(id);
    let moved=false,ended=false,ghost:HTMLDivElement|undefined;
    let layer:Window|null=null,shown=false,painting=false,ready=false,dirty=false;
    let x=e.clientX,y=e.clientY;
    const scale=devicePixelRatio;
    const base=native ? getCurrentWindow().innerPosition() : null;
    const box=window.frameElement?.getBoundingClientRect();
    const point=async()=>{
      if(!base) return {x:(box?.left??0)+x,y:(box?.top??0)+y};
      const origin=await base;
      return {x:origin.x+x*scale,y:origin.y+y*scale};
    };
    async function paint() {
      if(ended || !ready) return;
      if(painting) {dirty=true;return}
      painting=true;
      dirty=false;
      const p=await point();
      if(ended) return;
      if(layer) {
        await layer.setPosition(new PhysicalPosition(Math.round(p.x-29*scale),Math.round(p.y-32*scale)));
        if(!shown&&!ended) {
          shown=true;
          await layer.show();
          if(ended) await layer.hide();
        }
      } else if(ghost) ghost.style.transform='translate('+(p.x-22)+'px,'+(p.y-24)+'px)';
      painting=false;
      if(dirty && !ended) await paint();
    }
    async function start() {
      if(native) {
        layer=await Window.getByLabel('snack');
        if(!layer) throw Error('Missing snack overlay');
        if(ended) return;
        await layer.setIgnoreCursorEvents(true);
        await emitTo('snack','snack-icon',size);
      } else {
        ghost=parent.document.createElement('div');
        ghost.id='carriedSnack';
        ghost.style.cssText='position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;filter:drop-shadow(0 4px 5px #0003)';
        ghost.innerHTML=snack(size==='big');
        ghost.querySelector('svg')!.style.cssText='width:44px;height:44px';
        parent.document.body.append(ghost);
      }
      ready=true;
      await paint();
    }
    function end(drop=false) {
      if(ended) return;
      ended=true;
      button.onpointerup=button.onpointermove=button.onlostpointercapture=button.onpointercancel=null;
      window.removeEventListener('blur',cancel);
      window.removeEventListener('keydown',escape,true);
      button.closest('dialog')?.removeEventListener('close',cancel);
      button.classList.remove('carrying');
      ghost?.remove();
      if(shown) void layer?.hide();
      if(!moved) return;
      if(drop) void point().then(serve).catch(miss);
    }
    function cancel(){end()}
    function escape(k:KeyboardEvent){if(k.key==='Escape' && moved){k.preventDefault();k.stopImmediatePropagation();cancel()}}
    window.addEventListener('keydown',escape,true);
    window.addEventListener('blur',cancel);
    button.closest('dialog')?.addEventListener('close',cancel);
    button.onpointermove=event=>{
      if(event.pointerId!==id) return;
      x=event.clientX;y=event.clientY;
      if(moved) { void paint().catch(cancel);return; }
      if(Math.hypot(x-e.clientX,y-e.clientY)<5) return;
      moved=suppress=true;
      button.classList.add('carrying');
      void start().catch(cancel);
    };
    button.onpointerup=event=>{
      if(event.pointerId!==id) return;
      x=event.clientX;y=event.clientY;
      end(true);
    };
    button.onpointercancel=button.onlostpointercapture=cancel;
  };
}
