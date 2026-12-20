import {build} from 'esbuild'
import {readFileSync as read, writeFileSync as write,existsSync} from 'node:fs'
const js=await build({entryPoints:['main.js'],minify:true,bundle:true,write:false,target:'es2020',legalComments:'none'})
let html=read('page.html','utf8').replace('/*APP*/',()=>js.outputFiles[0].text.replaceAll('</script','<\\/script'))
html=html.replace('<!--LICENSE-->',()=>'<\u0021-- Three.js r170\n'+read('node_modules/three/LICENSE','utf8')+'-->')
html=html.replace('/*GAME*/',()=>read('game.css','utf8')).replace('PORTRAIT_DATA','data:image/webp;base64,'+read('portraits.webp').toString('base64'))
html=html.replace('/*WING*/',()=>read('story.css','utf8'))
if(existsSync('still.jpg'))html=html.replace('STILL','data:image/jpeg;base64,'+read('still.jpg').toString('base64'))
write('../Zunyi2006.html',html)

write('../PaperFlight.html',html.replace('data-entry="roam"','data-entry="story"').replace('开学第一周 · 宁波路校园漫游','最后一架纸飞机 · 三楼有人'))

await import('./run/build.mjs')
await import('./canteen/build.mjs')
