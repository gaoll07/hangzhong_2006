// Optional Playwright acceptance suite. No browser dependencies in the game.
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {playChapter} from './chapter.mjs'
import {benchmark} from './bench.mjs'
import {regression} from './switches.mjs'
import {mobileChapter} from './mobile.mjs'

const request=createRequire(import.meta.url)
const {chromium}=request('playwright')
let options={}
if(process.env.USE_SPARTICUZ){
 const portable=request('@sparticuz/chromium')
 options={executablePath:await portable.executablePath(),args:portable.args}
}

const out=resolve(process.env.RECORDS||'qa-output')
fs.mkdirSync(out,{recursive:true})
const write=(name,obj)=>fs.writeFileSync(join(out,name+'.json'),JSON.stringify(obj,null,2))
const url=new URL(process.env.GAME_URL||'../PaperFlight.html',import.meta.url)
url.searchParams.set('debug','')
const modes=process.argv.slice(2)
const errors=[]
 for(const mode of (modes.length?modes:['wind','short','early','hand','switches','mobile'])){
  const browser=await chromium.launch({headless:true,...options})
  const mobile=mode==='mobile',perf=mode==='perf'
  const viewport=mobile?{width:390,height:844}:perf?{width:1920,height:1080}:{width:1120,height:700}
  const p=await browser.newPage({viewport,hasTouch:mobile,isMobile:mobile,acceptDownloads:true})
  try{
   p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
   const start=Date.now()
   await p.goto(url.href)
   await p.locator('#load').waitFor({state:'detached'})
   console.log(mode,'initial load',Date.now()-start,browser.version())
   await p.waitForFunction(()=>!!window.wing)
   await p.evaluate(()=>wing.freeze())
   if(!mobile)write('walls',await p.evaluate(()=>wing.walls))
   if(perf){
    for(const low of [false,true])await benchmark(p,low,list=>write(low?'eco':'full',list))
   }else if(mobile){
    await mobileChapter(p,out)
    await regression(p,true,out)
   }else if(mode==='switches')await regression(p,false,out)
   else{
    assert.ok(['wind','short','early','hand'].includes(mode))
    if(mode==='hand')await p.evaluate(()=>{wing.execute('low',true);wing.execute('still',true)})
    const log=await playChapter(p,mode,async label=>{
     if(mode==='wind'||label==='empty'||label==='finish')await p.screenshot({path:join(out,mode+label+'.jpg'),quality:93,animations:'disabled'})
    })
    write(mode,log)
    assert.equal(await p.evaluate(()=>wing.read().assisted),mode==='hand')
    const event=p.waitForEvent('download')
    await p.click('[data-do="download"]')
    const path=join(out,mode+'photo.jpg')
    await (await event).saveAs(path)
    assert.ok(fs.statSync(path).size>5000)
    await p.reload()
    await p.waitForFunction(()=>!!window.wing)
    assert.equal(await p.evaluate(()=>wing.read().stage),5)
    console.log(mode,'reload OK')
   }
  }finally{await browser.close()}
 }
assert.deepEqual(errors,[])
