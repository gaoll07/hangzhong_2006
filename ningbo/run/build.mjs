import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
const root=new URL('.',import.meta.url)
const bundle=await build({entryPoints:[new URL('main.js',root).pathname],bundle:true,minify:true,target:'es2020',write:false})
const page=readFileSync(new URL('index.html',root),'utf8')
const game=page.replace('/*APP*/',()=>bundle.outputFiles[0].text.replaceAll('</script','<\\/script'))
for(const path of ['../../HangzhongRun.html','../../index.html'])writeFileSync(new URL(path,root),game)
