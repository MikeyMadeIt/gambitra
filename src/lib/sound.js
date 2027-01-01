// Original WebAudio chiptune SFX + music loop. No audio assets.
let ctx=null, musicTimer=null, step=0
const ac=()=>{ if(!ctx) ctx=new (window.AudioContext||window.webkitAudioContext)(); if(ctx.state==='suspended')ctx.resume(); return ctx }
function tone(f,t=0.09,type='square',vol=0.05,when=0){ try{ const a=ac(),o=a.createOscillator(),g=a.createGain(); o.type=type;o.frequency.value=f;
  g.gain.setValueAtTime(vol,a.currentTime+when); g.gain.exponentialRampToValueAtTime(0.001,a.currentTime+when+t);
  o.connect(g).connect(a.destination); o.start(a.currentTime+when); o.stop(a.currentTime+when+t+0.02) }catch{} }
export const sfx={
  select:()=>tone(660,.05,'square',.03),
  move:()=>{tone(220,.07,'triangle',.09);tone(440,.06,'square',.035,.03)},
  capture:()=>{tone(160,.1,'sawtooth',.07);tone(880,.08,'square',.05,.05);tone(1320,.1,'square',.04,.11)},
  check:()=>{tone(988,.1,'square',.06);tone(988,.12,'square',.06,.14)},
  win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.16,'square',.055,i*.13)),
  lose:()=>[392,330,262,196].forEach((f,i)=>tone(f,.18,'triangle',.07,i*.15)),
  start:()=>[262,392,523].forEach((f,i)=>tone(f,.1,'square',.05,i*.08)),
}
const SONG=[262,0,392,0,523,0,392,0,440,0,523,0,659,0,523,0,349,0,440,0,523,0,440,0,392,0,330,0,262,0,0,0]
export function setMusic(on){ if(musicTimer){clearInterval(musicTimer);musicTimer=null}
  if(on){ musicTimer=setInterval(()=>{ const f=SONG[step++%SONG.length]; if(f)tone(f,.22,'triangle',.028) },210) } }
