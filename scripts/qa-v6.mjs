import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
const srv = spawn('npx',['vite','preview','--port','4175','--strictPort'],{cwd:'/home/hatch/workspace/coding-projects/gambitra',stdio:'ignore'})
await new Promise(r=>setTimeout(r,2500))
const exe = process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell'
const browser = await chromium.launch({executablePath:exe,args:['--no-sandbox']})
const out='/home/hatch/workspace/coding-projects/gambitra-screenshots/'
async function shot(name,path,w,h,fn){
  const page=await browser.newPage({viewport:{width:w,height:h}})
  const errs=[];page.on('pageerror',e=>errs.push(e.message))
  await page.goto('http://localhost:4175'+path,{waitUntil:'networkidle'}).catch(()=>{})
  await page.waitForTimeout(1300)
  if(fn)await fn(page)
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
  await page.screenshot({path:out+name+'.png'})
  console.log(name,'overflow',overflow,'errors',errs)
  await page.close()
}
await shot('gambitra18-mobile-lobby','/play?mode=ai',390,844)
await shot('gambitra18-mobile-game','/play?mode=ai',390,844,async(page)=>{
  await page.getByRole('button',{name:/start game/i}).first().click();await page.waitForTimeout(600)
  await page.getByRole('button',{name:/^e2,/}).click();await page.waitForTimeout(200)
  await page.getByRole('button',{name:/^e4,/}).click()
  // premove d2-d4 while CPU thinks
  await page.waitForTimeout(60)
  const d2=page.getByRole('button',{name:/^d2,/}); if(await d2.count()){await d2.click().catch(()=>{});await page.waitForTimeout(120);await page.getByRole('button',{name:/^d4,/}).click().catch(()=>{})}
  await page.waitForTimeout(2600);await page.evaluate(()=>scrollTo(0,0))
  const txt=await page.evaluate(()=>document.body.innerText.slice(0,400));console.log('GAME TEXT',txt.replace(/\n+/g,' | '))
})
await shot('gambitra18-mobile-hint','/play?mode=ai',390,844,async(page)=>{
  await page.getByRole('button',{name:/start game/i}).first().click();await page.waitForTimeout(600)
  const hint=page.getByRole('button',{name:/^Hint$/});await hint.scrollIntoViewIfNeeded();await hint.click()
  await page.waitForTimeout(6000);await page.evaluate(()=>scrollTo(0,0))
  const txt=await page.evaluate(()=>document.body.innerText);console.log('HINT?',/Hint:/.test(txt),txt.match(/Hint:[^\n]*/)?.[0])
})
await shot('gambitra18-mobile-puzzles','/puzzles',390,844)
await shot('gambitra18-desktop-game','/play?mode=ai',1280,900,async(page)=>{
  await page.getByRole('button',{name:/start game/i}).first().click();await page.waitForTimeout(600)
  await page.getByRole('button',{name:/^e2,/}).click();await page.waitForTimeout(200)
  await page.getByRole('button',{name:/^e4,/}).click();await page.waitForTimeout(2200)
  await page.evaluate(()=>scrollTo(0,0))
})
await browser.close();srv.kill()
