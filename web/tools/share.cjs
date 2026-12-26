const {chromium}=require(process.env.PLAYWRIGHT_CORE || 'playwright-core')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await b.newPage({viewport:{width:1200,height:630},bypassCSP:true,reducedMotion:'reduce'})
 await p.goto('http://127.0.0.1:4328/')
 await p.addStyleTag({content:'nav,.under,#hint,#thanks,.faq,footer{display:none}#play{padding:32px 0 0}h1{font-size:103px}.desk{width:850px;margin:0 auto}#stage{width:416px}.sub{font-size:21px}.tasks{margin-top:7px}.callout{left:69%}'})
 await p.evaluate(()=>document.fonts.ready)
 await p.screenshot({path:'site/assets/desk.jpg',quality:91})
 }finally{await b.close()}
})()
