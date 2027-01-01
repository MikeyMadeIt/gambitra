import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
const srv=spawn('npx',['vite','preview','--port','4176','--strictPort'],{cwd:'/home/hatch/workspace/coding-projects/gambitra',stdio:'ignore'})
await new Promise(r=>setTimeout(r,2500))
const exe=process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell'
const browser=await chromium.launch({executablePath:exe,args:['--no-sandbox']})
const routes=['/','/play','/play?mode=ai','/analysis','/openings','/puzzles','/academy','/review','/library','/statistics','/settings','/about','/privacy','/terms']
let bad=0
for(const w of [320,360,390,768,1280]){
 for(const route of routes){
  const page=await browser.newPage({viewport:{width:w,height:w<700?844:900}})
  const errs=[];page.on('pageerror',e=>errs.push(e.message))
  await page.goto('http://localhost:4176'+route,{waitUntil:'networkidle'}).catch(()=>{})
  await page.waitForTimeout(700)
  const res=await page.evaluate(()=>{
    const out=[]
    document.querySelectorAll('button,a').forEach(el=>{
      const r=el.getBoundingClientRect(); if(!r.width||!r.height||el.classList.contains('sr-only'))return
      const inScroll=el.closest('.chip-row')
      const cs=getComputedStyle(el)
      const label=(el.innerText||el.getAttribute('aria-label')||'').trim().replace(/\s+/g,' ').slice(0,60)
      // text wider/taller than box (clipped) — allow 2px rounding
      if(el.scrollWidth>el.clientWidth+2||el.scrollHeight>el.clientHeight+2)
        out.push({label,sw:el.scrollWidth,cw:el.clientWidth,sh:el.scrollHeight,ch:el.clientHeight,ws:cs.whiteSpace,of:cs.overflow})
      // element itself past viewport
      if(!inScroll&&(r.right>innerWidth+1||r.left<-1)) out.push({label,pastViewport:[Math.round(r.left),Math.round(r.right),innerWidth]})
    })
    return {docOverflow:document.documentElement.scrollWidth-innerWidth,items:out}
  })
  if(res.docOverflow>0||res.items.length||errs.length){bad++;console.log(w,route,'docOverflow',res.docOverflow,'errs',errs);res.items.forEach(i=>console.log('  ',JSON.stringify(i)))}
  await page.close()
 }
}
console.log('BAD PAGES',bad)
await browser.close();srv.kill()
