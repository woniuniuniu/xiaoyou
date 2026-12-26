// Run against a local production build. Fake the desktop IPC only, never send tasks or secrets.
const {chromium}=require(process.env.PLAYWRIGHT_CORE || 'playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true})
  try {
    const page=await browser.newPage({viewport:{width:354,height:520}})
    page.setDefaultTimeout(4500)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.stack))
    await page.addInitScript(()=>{
      Object.defineProperty(navigator,'platform',{value:'Win32'})
      window.isTauri=true
      window.actions=[]
      window.tasks=[]
      window.__TAURI_INTERNALS__={
        metadata:{currentWindow:{label:'neo'},currentWebview:{label:'neo'}},
        transformCallback:()=>1,unregisterCallback:()=>{},
        async invoke(cmd,arg){
          if(cmd==='neo_planner_key'){
            window.actions.push(arg.action)
            if(arg.action==='save' && !arg.key.startsWith('sk-'))throw '请粘贴完整的 DeepSeek API Key'
          }
          if(cmd==='plan_neo_task'){
            window.tasks.push(arg)
            if(arg.task==='买牛奶')throw 'DeepSeek 余额不足'
            return {title:'完成短片',size:'big',priority:false,steps:['整理电影素材','剪辑并导出']}
          }
          if(cmd.endsWith('scale_factor'))return 1
          if(cmd.endsWith('available_monitors'))return []
          if(cmd.endsWith('_position'))return {x:20,y:20}
          if(cmd.endsWith('_size'))return {width:354,height:520}
          return null
        }
      }
    })
    await page.goto(process.argv[2] || 'http://127.0.0.1:4480/neo.html')
    await page.click('#brain')
    assert.match(await page.innerText('#planner'),/Windows 凭据管理器/)
    assert.equal(await page.locator('[data-mode=codex]').count(),0)
    await page.click('#getKey')
    await page.fill('#credential','bad')
    await page.click('#usePlan')
    await page.waitForSelector('.planNotice:not(:empty)')
    const mock='sk-fake-placeholder'
    await page.fill('#credential',mock)
    await page.click('#usePlan')
    await page.waitForSelector('#sheet',{state:'hidden'})
    assert.ok(!(await page.evaluate(()=>JSON.stringify(localStorage))).includes(mock))
    const actions=await page.evaluate(()=>window.actions)
    for (const action of ['portal','protect','release','save'])assert(actions.includes(action))
    await page.reload()
    const submit=async text=>{await page.fill('#title',text);await page.press('#title','Enter')}
    await submit('整理素材并剪辑电影短片')
    await page.waitForSelector('#tasks :text("剪辑并导出")')
    await submit('买牛奶')
    await page.waitForSelector('#tasks :text("买牛奶")')
    await page.click('#brain')
    await page.click('#dropKey')
    await page.click('#dropKey')
    await page.waitForSelector('[data-mode=local][aria-pressed=true]')
    await page.click('#usePlan')
    await submit('去图书馆')
    await page.waitForSelector('#tasks :text("去图书馆")')
    const tasks=await page.evaluate(()=>window.tasks)
    assert.deepEqual(tasks,['整理素材并剪辑电影短片','买牛奶'].map(task=>({task,provider:'deepseek'})))
    assert(await page.evaluate(()=>window.actions.includes('delete') && !localStorage.getItem('citrus.hasKey')))
    assert.deepEqual(errors,[])
    console.log('PASS Windows planner UI, mock IPC, reload, AI steps, offline fallback and delete')
  } finally {await browser.close()}
})()
