import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
const srv = spawn('npx',['vite','preview','--port','4173','--strictPort'],{cwd:'/home/hatch/workspace/coding-projects/gambitra',stdio:'ignore'})
await new Promise(r=>setTimeout(r,2500))
const exe = process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell'
const browser = await chromium.launch({executablePath:exe,args:['--no-sandbox']})
const out='/home/hatch/workspace/coding-projects/gambitra-screenshots/'
for (const [name,path,w,h] of [['gambitra13-mobile-home','/',390,844],['gambitra13-mobile-play','/play?mode=ai',390,844],['gambitra13-mobile-puzzles','/puzzles',390,844],['gambitra13-desktop-home','/',1280,800]]) {
  const page = await browser.newPage({viewport:{width:w,height:h}})
  const errs=[]; page.on('pageerror',e=>errs.push(e.message))
  await page.goto('http://localhost:4173'+path,{waitUntil:'networkidle'}).catch(()=>{})
  await page.waitForTimeout(1400)
  if(name.includes('play')){ const b=page.getByRole('button',{name:/start game/i}).first(); if(await b.count()){await b.click(); await page.waitForTimeout(700); await page.evaluate(()=>scrollTo(0,0)); const e2=page.getByRole('button',{name:/^e2,/}); if(await e2.count()){await e2.click(); await page.waitForTimeout(250); await page.getByRole('button',{name:/^e4,/}).click(); await page.waitForTimeout(1100); await page.evaluate(()=>scrollTo(0,0))}} }
  const overflow = await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
  await page.screenshot({path:out+name+'.png'})
  console.log(name,'overflow',overflow,'errors',errs)
  await page.close()
}
// Stockfish self-hosted worker smoke test
const page = await browser.newPage()
await page.goto('http://localhost:4173/',{waitUntil:'domcontentloaded'})
const sf = await page.evaluate(()=>new Promise(res=>{
  const w=new Worker('/engine/stockfish.js'); const lines=[]
  const to=setTimeout(()=>res({timeout:true,lines:lines.slice(-3)}),25000)
  w.onmessage=e=>{lines.push(e.data); if(String(e.data).startsWith('bestmove')){clearTimeout(to);w.terminate();res({best:e.data,lines:lines.slice(-3)})}}
  w.onerror=e=>{clearTimeout(to);res({error:String(e.message||e)})}
  w.postMessage('uci'); w.postMessage('position fen 6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1'); w.postMessage('go depth 10')
}))
console.log('STOCKFISH',JSON.stringify(sf))
await browser.close(); srv.kill()
