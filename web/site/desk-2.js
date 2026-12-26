const $=s=>document.querySelector(s)
const all=s=>[...document.querySelectorAll(s)]
const stage=$('#stage'), hint=$('#hint'), tip=$('#tip'), input=$('#task')
const items=$('#items'), original=items.cloneNode(true), prompt=hint.textContent
const earned=new Set(), food={stick:0,tin:0}
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let tone='citrus', cat, loading, visible=false, sleeping=false, serving=false, cycle=0
let activity=performance.now(), lastStroke=-Infinity, timer, cueTimer, sequence=0
function still(name=tone){ $('#stage img').src='assets/'+name+'.webp' }
function note(text,ms=2100){
  clearTimeout(timer)
  tip.textContent=text
  timer=setTimeout(()=>{tip.textContent=sleeping?'叫醒我':'摸摸我'},ms)
}
function motion(){
  if(serving || (visible&&!document.hidden)) cat?.start()
  else cat?.stop()
}
function fallback(){
  cat?.stop()
  cat=null
  stage.classList.remove('live')
}
function prepare(){
  if(!loading) loading=import('./assets/pet.js').then(({adopt})=>{
    const canvas=$('#stage canvas')
    if(!canvas.getContext('webgl2',{alpha:true,antialias:true})) return
    cat=adopt(canvas,tone)
    cat.setKnittingSuppressed(true)
    canvas.addEventListener('webglcontextlost',fallback)
    new ResizeObserver(()=>cat?.resize()).observe(stage)
    stage.classList.add('live')
    motion()
    if(!reduced.matches && !sleeping && !serving && !sequence) {
      cat.triggerWaveDemo()
      cueTimer=setTimeout(()=>{if(visible && !sequence && !document.hidden) typeRun(true)},2600)
    }
  }).catch(fallback)
  return loading
}
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting
  if(visible&&!reduced.matches) prepare()
  motion()
}).observe(stage)
document.addEventListener('visibilitychange',motion)
function focusPet(){
  activity=performance.now()
  sequence++
  clearTimeout(cueTimer)
  prepare()
}
function rest(value){
  sleeping=value
  $('[data-action="nap"]').hidden=value
  $('[data-action="wake"]').hidden=!value
  if(value){
    if(cat)cat.triggerSleepDemo()
    else still('nap')
    note('呼噜…')
  }else{
    cat?.triggerWakeDemo()
    still()
    note('醒啦！')
  }
}
function stroke(){
  if(serving) return
  if(sleeping)rest(false)
  const key=[68,75,70,74,83,76,65,72][cycle++%8]
  cat?.onKeyDown(key,false,false,true)
  cat?.onKeyUp(key)
  if(!cat&&!reduced.matches) $('#stage img').animate([{transform:'translateY(0)'},{transform:'translateY(4px)'},{transform:'translateY(0)'}],150)
}
async function typeRun(automatic=false){
  if(serving)return
  focusPet()
  const token=sequence
  await prepare()
  if(sequence!==token)return
  if(sleeping)rest(false)
  cat?.triggerWakeDemo()
  if(!automatic)note('哒哒哒…')
  for(let i=0;i<15&&sequence===token;i++){
    stroke()
    await delay(135)
  }
}
// Only animate inside the demo input. Alternate paws without reading which key was pressed.
function followTyping(){
  if(serving)return
  focusPet()
  lastStroke=performance.now()
  stroke()
  note('哒哒哒…',900)
}
input.addEventListener('keydown',e=>{
  if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&(e.key.length===1||e.isComposing||e.keyCode===229||e.key==='Backspace')) followTyping()
})
input.oncompositionupdate=()=>{if(performance.now()-lastStroke>50) followTyping()}
input.oninput=()=>{
  $('#entry button').disabled=!input.value.trim()
  if(performance.now()-lastStroke>55)followTyping()
}
setInterval(()=>{
  if(!visible||!cat||serving||sleeping||document.hidden||reduced.matches||performance.now()-activity<8500)return
  activity=performance.now()
  const action=(cycle+Math.floor(Math.random()*6))%6
  if(action<3)typeRun(true)
  else if(action===3)cat.triggerGroomDemo()
  else if(action===4)cat.triggerSlowBlinkDemo()
  else cat.triggerWaveDemo()
},3200)

function onFur(x,y){
  const r=stage.getBoundingClientRect()
  const u=(x-r.left)/r.width,v=(y-r.top)/r.height
  return sleeping?((u-.39)/.27)**2+((v-.62)/.24)**2<1:((u-.34)/.26)**2+((v-.45)/.34)**2<1
}
window.addEventListener('pointermove',e=>{
  if(!visible||!cat||serving||sleeping||e.pointerType==='touch')return
  const r=stage.getBoundingClientRect()
  cat.onGlobalMouseMove(e.clientX/innerWidth,e.clientY/innerHeight)
  cat.onWindowCursor((e.clientX-r.x)/r.width,(e.clientY-r.y)/r.height,onFur(e.clientX,e.clientY))
},{passive:true})
stage.onclick=async e=>{
  if(serving)return
  focusPet()
  const token=sequence
  await prepare()
  if(token!==sequence)return
  if(sleeping){rest(false);return}
  const zone=e.detail?cat?.onCatTapAtClientPoint(e.clientX,e.clientY):null
  if(!zone&&e.detail&&e.clientX>stage.getBoundingClientRect().left+stage.clientWidth*.55){typeRun();return}
  if(!zone)cat?.triggerSlowBlinkDemo()
  if(!cat)stroke()
  note(zone==='tail'?'是尾巴呀！':'喵～',1300)
}
for(const button of all('.colors button')) {
  button.title=button.getAttribute('aria-label')
  button.onclick=()=>{
    tone=button.dataset.c
    document.documentElement.dataset.tone=tone
    for(const other of all('.colors button')) other.setAttribute('aria-pressed',other===button)
    $('#shade').textContent=button.title
    if(!serving&&!sleeping)still()
    cat?.setNeoFinish(tone)
    if(!serving)note(button.title,1300)
  }
}
function render(){
  const tasks=all('.todo')
  $('#count').textContent=tasks.filter(t=>t.getAttribute('aria-pressed')==='true').length+' / '+tasks.length
  for(const key of Object.keys(food)){
    $('#'+key+' b').textContent=food[key]
    $('#'+key).disabled=serving || !food[key]
  }
  for(const button of all('#moves button,#reset'))button.disabled=serving
}
$('#entry').onsubmit=e=>{
  e.preventDefault()
  const name=input.value.trim()
  if(!name)return
  if(items.childElementCount>=30){hint.textContent='试玩最多 30 件，点 ↻ 可重置';return}
  const row=original.firstElementChild.cloneNode(true)
  row.querySelector('span').textContent=name
  items.prepend(row)
  items.scrollTop=0
  input.value=''
  $('#entry button').disabled=true
  if(matchMedia('(max-width:768px)').matches)input.blur()
  hint.textContent='勾掉刚写的小事，赚一根猫条'
  render()
}
items.onclick=e=>{
  const task=e.target.closest('.todo')
  if(!task)return
  const done=task.getAttribute('aria-pressed')!=='true'
  task.setAttribute('aria-pressed',done)
  if(done&&!earned.has(task)){
    earned.add(task)
    const key=task.dataset.food
    food[key]++
    if(!serving){
      focusPet()
      if(!sleeping)cat?.triggerHappyDemo(.75)
      const label=key==='tin'?'罐头':'猫条'
      hint.textContent='点一下'+label+'，也可以拖到小柚嘴边'
      note(label+' +1')
      if(!reduced.matches)$('#'+key).animate([{transform:'scale(1)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],320)
    }
  }else if(!serving)hint.textContent='每件事只奖励一次，点 ↻ 可以再玩一轮'
  render()
}
$('#reset').onclick=()=>{
  items.replaceChildren(...original.cloneNode(true).children)
  items.scrollTop=0
  input.value=''
  $('#entry button').disabled=true
  food.tin=food.stick=0
  earned.clear()
  focusPet()
  rest(false)
  note('再来一轮！')
  hint.textContent=prompt
  render()
}
async function feed(kind){
  if(serving||!food[kind])return
  serving=true
  focusPet()
  render()
  try{
    await prepare()
    motion()
    if(sleeping)rest(false)
    food[kind]--
    render()
    note(kind==='stick'?'舔一口…':'开饭啦！')
    hint.textContent=kind==='stick'?'小柚在吃猫条…':'小柚在吃罐头…'
    if(cat){
      cat.feedNeo(kind==='tin')
      const start=performance.now()
      while(cat?.eatingNeo && performance.now()-start<12000)await delay(120)
    }else{
      still(kind==='stick'?'lick':'tin')
      await delay(2500)
    }
    note('好吃！')
    hint.textContent=food.tin+food.stick?'还有零食，可以接着喂':'吃饱啦，呼噜呼噜…'
  }finally{
    still()
    serving=false
    activity=performance.now()
    motion()
    render()
  }
}
for(const btn of all('#moves button'))btn.onclick=async()=>{
  if(serving)return
  if(btn.dataset.action==='type')return typeRun()
  focusPet()
  const token=sequence
  await prepare()
  if(token===sequence)rest(btn.dataset.action==='nap')
}
for(const btn of all('.food button')){
  let drag, icon, ignoreUntil=0
  btn.onclick=e=>{if(e.detail===0||performance.now()>ignoreUntil)feed(btn.id)}
  btn.onpointerdown=e=>{
    if(btn.disabled||e.button!==0||!e.isPrimary)return
    drag={x:e.clientX,y:e.clientY,id:e.pointerId}
    btn.setPointerCapture(e.pointerId)
  }
  btn.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id)return
    if(!icon&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return
    if(!icon){
      icon=btn.querySelector('svg').cloneNode(true)
      icon.classList.add('drag')
      document.body.append(icon)
    }
    icon.style.left=e.clientX+'px'
    icon.style.top=e.clientY+'px'
    note(onFur(e.clientX,e.clientY)?'松手开饭！':'给我吃吗？')
  }
  btn.onpointerup=btn.onpointercancel=btn.onlostpointercapture=e=>{
    if(!drag||drag.id!==e.pointerId)return
    drag=null
    if(!icon)return
    icon.remove()
    icon=null
    ignoreUntil=performance.now()+400
    if(e.type==='pointerup'&&onFur(e.clientX,e.clientY))feed(btn.id)
    else note('再试试～')
  }
}
