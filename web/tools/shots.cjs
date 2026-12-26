const {chromium}=require(process.env.PLAYWRIGHT_CORE || 'playwright-core')
const fs=require('fs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:600,height:600},deviceScaleFactor:2})
 p.on('pageerror',e=>console.log(e.message))
 await p.goto('http://127.0.0.1:4328/licenses.txt')
 await p.evaluate(async()=>{
  document.body.innerHTML='<canvas style="width:600px;height:600px;display:block"></canvas>';document.body.style='margin:0'
  const lib=await import('/assets/pet.js')
  window.cat=lib.adopt(document.querySelector('canvas'),'citrus')
  cat.nextBlink=99999
 })
 const snap=async(name,delay=440)=>{
   await p.waitForTimeout(delay)
   let bytes=await p.evaluate(()=>{cat.renderer.render(cat.scene,cat.camera);return cat.renderer.domElement.toDataURL('image/webp',.94)})
   fs.writeFileSync('site/assets/'+name+'.webp',Buffer.from(bytes.split(',')[1],'base64'))
   console.log(name,bytes.length)
 }
 for(const key of ['silver','indigo','blush','citrus']){
   await p.evaluate(k=>{cat.setNeoFinish(k);cat.onWindowCursor(.41,.38,false)},key)
   await snap(key,680)
 }
 await p.evaluate(()=>cat.feedNeo(false));await snap('lick',1250)
 await p.waitForFunction(()=>!cat.eatingNeo)
 await p.evaluate(()=>{cat.setNeoFinish('indigo');cat.feedNeo(true)});await snap('tin',930)
 await p.waitForFunction(()=>!cat.eatingNeo)
 await p.evaluate(()=>{cat.setNeoFinish('silver');cat.triggerSleepDemo()});await snap('nap',3100)
 }finally{await b.close()}
})()
