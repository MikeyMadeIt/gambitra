// Original WebAudio chiptune SFX + music loop. No audio assets.
let ctx=null, musicTimer=null, step=0
let master=null
const ac=()=>{ if(!ctx){ ctx=new (window.AudioContext||window.webkitAudioContext)(); const comp=ctx.createDynamicsCompressor(); comp.threshold.value=-18; master=ctx.createGain(); master.gain.value=0.9; master.connect(comp).connect(ctx.destination) } if(ctx.state==='suspended')ctx.resume(); return ctx }
function tone(f,t=0.09,type='square',vol=0.05,when=0){ try{ const a=ac(),o=a.createOscillator(),g=a.createGain(); o.type=type;o.frequency.value=f;
  g.gain.setValueAtTime(vol,a.currentTime+when); g.gain.exponentialRampToValueAtTime(0.001,a.currentTime+when+t);
  o.connect(g).connect(master||a.destination); o.start(a.currentTime+when); o.stop(a.currentTime+when+t+0.02) }catch{} }
export const sfx={
  select:()=>tone(660,.05,'square',.03),
  move:()=>{tone(220,.07,'triangle',.09);tone(440,.06,'square',.035,.03)},
  capture:()=>{tone(160,.1,'sawtooth',.07);tone(880,.08,'square',.05,.05);tone(1320,.1,'square',.04,.11)},
  check:()=>{tone(988,.1,'square',.06);tone(988,.12,'square',.06,.14)},
  win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.16,'square',.055,i*.13)),
  lose:()=>[392,330,262,196].forEach((f,i)=>tone(f,.18,'triangle',.07,i*.15)),
  start:()=>[262,392,523].forEach((f,i)=>tone(f,.1,'square',.05,i*.08)),
  castle:()=>{tone(330,.08,'triangle',.08);tone(330,.08,'triangle',.08,.12);tone(523,.12,'square',.05,.24)},
  promote:()=>[392,523,659,784,1047].forEach((f,i)=>tone(f,.14,'square',.05,i*.07)),
  illegal:()=>tone(140,.12,'sawtooth',.05),
  lowtime:()=>{tone(1175,.07,'square',.05);tone(1175,.07,'square',.05,.12)},
  puzzle:()=>[659,784,988].forEach((f,i)=>tone(f,.12,'square',.05,i*.09)),
  premove:()=>{tone(880,.05,'square',.035);tone(1175,.06,'square',.03,.05)},
  hint:()=>[1047,1319].forEach((f,i)=>tone(f,.1,'sine',.05,i*.09)),
  tick:()=>tone(1568,.04,'square',.028),
  draw:()=>[523,523].forEach((f,i)=>tone(f,.14,'triangle',.05,i*.16)),
}
const SONG=[262,0,392,0,523,0,392,0,440,0,523,0,659,0,523,0,349,0,440,0,523,0,440,0,392,0,330,0,262,0,0,0]
export function setMusic(on){ if(musicTimer){clearInterval(musicTimer);musicTimer=null}
  if(on){ musicTimer=setInterval(()=>{ const f=SONG[step++%SONG.length]; if(f)tone(f,.22,'triangle',.028) },210) } }
