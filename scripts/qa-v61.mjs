import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
const srv=spawn('npx',['vite','preview','--port','4177','--strictPort'],{cwd:'/home/hatch/workspace/coding-projects/gambitra',stdio:'ignore'})
await new Promise(r=>setTimeout(r,2500))
const exe=process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell'
const browser=await chromium.launch({executablePath:exe,args:['--no-sandbox']})
const out='/home/hatch/workspace/coding-projects/gambitra-screenshots/'
async function audit(page,name){
  const res=await page.evaluate(()=>{
    const bad=[]
    document.querySelectorAll('button,a').forEach(el=>{
      const r=el.getBoundingClientRect();if(!r.width||el.classList.contains('sr-only'))return
      if(el.scrollWidth>el.clientWidth+2||el.scrollHeight>el.clientHeight+2)
        bad.push((el.innerText||el.getAttribute('aria-label')||'').trim().slice(0,40))
      if(!el.closest('.chip-row')&&(r.right>innerWidth+1||r.left<-1))bad.push('past:'+(el.innerText||'').trim().slice(0,30))
    })
    return {overflow:document.documentElement.scrollWidth-innerWidth,bad}
  })
  console.log(name,res.overflow,res.bad)
}
async function shot(name,path,w,h,fn){
  const page=await browser.newPage({viewport:{width:w,height:h}})
  const errs=[];page.on('pageerror',e=>errs.push(e.message))
  await page.goto('http://localhost:4177'+path,{waitUntil:'networkidle'}).catch(()=>{})
  await page.waitForTimeout(1000); if(fn)await fn(page)
  await audit(page,name); console.log(name,'errs',errs)
  await page.screenshot({path:out+name+'.png'}); await page.close()
}
await shot('gambitra19-mobile-home','/',390,844)
await shot('gambitra19-mobile-game','/play?mode=ai',390,844,async p=>{
  await p.waitForTimeout(800);await p.getByText('Start game').first().click();await p.waitForTimeout(500)
  await p.getByRole('button',{name:/^e2,/}).click();await p.waitForTimeout(150)
  await p.getByRole('button',{name:/^e4,/}).click();await p.waitForTimeout(2400)
  await p.evaluate(()=>scrollTo(0,0))})
await shot('gambitra19-mobile-analysis','/analysis',390,844)
await shot('gambitra19-mobile-opening','/openings',390,844,async p=>{
  await p.getByRole('button',{name:/explore/i}).first().click();await p.waitForTimeout(600)
  await p.evaluate(()=>scrollTo(0,0))})
await shot('gambitra19-mobile-settings','/settings',390,844)
await shot('gambitra19-desktop-home','/',1280,900)
await shot('gambitra19-desktop-analysis','/analysis',1280,900)
await browser.close();srv.kill()
