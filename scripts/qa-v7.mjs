import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
const srv=spawn('npx',['vite','preview','--port','4178','--strictPort','--bypass-lock'],{cwd:'/home/hatch/workspace/coding-projects/gambitra',stdio:'ignore'})
await new Promise(r=>setTimeout(r,2500))
const exe=process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell'
const browser=await chromium.launch({executablePath:exe,args:['--no-sandbox']})
const out='/home/hatch/workspace/coding-projects/gambitra-screenshots/'
async function shot(name,path,w=390,h=844){
  const page=await browser.newPage({viewport:{width:w,height:h}})
  const errs=[];page.on('pageerror',e=>errs.push(e.message))
  await page.goto('http://localhost:4178'+path,{waitUntil:'networkidle'}).catch(()=>{})
  await page.waitForTimeout(900)
  const res=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,url:location.pathname+location.search,text:document.body.innerText.slice(0,120).replace(/\n/g,' | ')}))
  console.log(name,res,'errs',errs)
  await page.screenshot({path:out+name+'.png'});await page.close()
}
await shot('gambitra20-mobile-home','/')
await shot('gambitra20-mobile-library','/library')
await shot('gambitra20-mobile-analysis','/analysis')
await shot('gambitra20-mobile-review-tab','/review')
await shot('gambitra20-mobile-stats-redirect','/statistics')
await shot('gambitra20-desktop-home','/',1280,900)
await browser.close();srv.kill()
