// Kept inside the pet view. It never captures a click or blocks the eyes.
export function mealNote(parent:HTMLElement,big:boolean) {
  parent.querySelector('[data-meal]')?.remove();
  const note=document.createElement('span');
  note.dataset.meal='';
  note.setAttribute('role','status');
  note.textContent=big?'开罐啦！':'猫条来啦！';
  const unit=Math.max(10,Math.min(17,parent.clientWidth*.05));
  note.style.cssText=`position:absolute;z-index:12;top:9%;left:53%;pointer-events:none;
    background:#fffefaed;color:#383238;border-radius:99px;white-space:nowrap;
    padding:.36em .78em;box-shadow:0 2px 10px #18142b15;
    font:600 ${unit}px/1.32 "PingFang SC",system-ui,sans-serif`;
  parent.append(note);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    note.animate([{opacity:0,transform:'translateY(6px) scale(.88)'},{opacity:1,transform:'none',offset:.12},
      {opacity:1,offset:.86},{opacity:0,transform:'translateY(-5px)'}],{duration:2450,fill:'forwards'});
  setTimeout(()=>note.textContent='咕噜咕噜…',1050);
  setTimeout(()=>note.remove(),2450);
}
