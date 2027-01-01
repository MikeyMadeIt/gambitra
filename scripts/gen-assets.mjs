// Generates PWA icons + OG card PNGs at build time (pure Node, no deps).
// Pixel knight/board art comes from the same bitmaps as src/components/Piece.jsx.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const src = readFileSync(join(root, 'src/components/Piece.jsx'), 'utf8')
const bitmap = (key) => [...src.match(new RegExp(key + ': \\[(.*?)\\]', 's'))[1].matchAll(/"([^"]+)"/g)].map(m => m[1])
const PAL = { '#': [10,13,20], o: [90,107,132], s: [174,191,210], d: [255,224,138] }
const WPAL = { '#': [36,21,5], o: [255,248,226], s: [220,191,141], d: [201,143,22] }
const hex = (h) => [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)]
function canvas(w, h, bg) {
  const px = new Uint8Array(w * h * 3)
  const set = (x, y, c) => { if (x<0||y<0||x>=w||y>=h) return; const i=(y*w+x)*3; px[i]=c[0];px[i+1]=c[1];px[i+2]=c[2] }
  const rect = (x,y,rw,rh,c) => { for(let j=y;j<y+rh;j++) for(let i=x;i<x+rw;i++) set(i,j,c) }
  rect(0,0,w,h,bg)
  const piece = (key, pal, x, y, size) => {
    const rows = bitmap(key), s = size / 24
    rows.forEach((row, ry) => [...row].forEach((ch, rx) => {
      if (ch === '.') return
      rect(Math.round(x+rx*s), Math.round(y+ry*s), Math.ceil(s), Math.ceil(s), pal[ch])
    }))
  }
  return { px, w, h, set, rect, piece }
}
const CRC = (() => { const t=[]; for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0} return t })()
function crc32(buf){ let c=0xFFFFFFFF; for(const b of buf) c=CRC[(c^b)&0xFF]^(c>>>8); return (c^0xFFFFFFFF)>>>0 }
function png({px,w,h}) {
  const raw = Buffer.alloc(h*(1+w*3))
  for(let y=0;y<h;y++){ raw[y*(1+w*3)]=0; Buffer.from(px.buffer,y*w*3,w*3).copy(raw,y*(1+w*3)+1) }
  const chunk=(type,data)=>{ const len=Buffer.alloc(4); len.writeUInt32BE(data.length)
    const body=Buffer.concat([Buffer.from(type),data]); const crc=Buffer.alloc(4); crc.writeUInt32BE(crc32(body))
    return Buffer.concat([len,body,crc]) }
  const ihdr=Buffer.alloc(13); ihdr.writeUInt32BE(w,0); ihdr.writeUInt32BE(h,4); ihdr[8]=8; ihdr[9]=2
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ihdr),chunk('IDAT',deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))])
}
// 5x7 pixel font (only glyphs the OG card needs)
const FONT = {
 A:'01110 10001 10001 11111 10001 10001 10001',B:'11110 10001 10001 11110 10001 10001 11110',
 D:'11100 10010 10001 10001 10001 10010 11100',E:'11111 10000 10000 11110 10000 10000 11111',
 G:'01110 10001 10000 10111 10001 10001 01111',H:'10001 10001 10001 11111 10001 10001 10001',
 I:'01110 00100 00100 00100 00100 00100 01110',K:'10001 10010 10100 11000 10100 10010 10001',
 L:'10000 10000 10000 10000 10000 10000 11111',M:'10001 11011 10101 10101 10001 10001 10001',
 N:'10001 11001 10101 10011 10001 10001 10001',O:'01110 10001 10001 10001 10001 10001 01110',
 P:'11110 10001 10001 11110 10000 10000 10000',R:'11110 10001 10001 11110 10100 10010 10001',
 T:'11111 00100 00100 00100 00100 00100 00100',V:'10001 10001 10001 10001 10001 01010 00100',
 Y:'10001 10001 01010 00100 00100 00100 00100',Z:'11111 00001 00010 00100 01000 10000 11111',
 ' ':'00000 00000 00000 00000 00000 00000 00000','·':'00000 00000 00000 00100 00000 00000 00000'}
function text(c, str, x, y, scale, color) {
  let cx = x
  for (const ch of str.toUpperCase()) {
    const g = (FONT[ch] || FONT[' ']).split(' ')
    g.forEach((row, ry) => [...row].forEach((bit, rx) => { if (bit==='1') c.rect(cx+rx*scale, y+ry*scale, scale, scale, color) }))
    cx += 6*scale
  }
  return cx
}
function icon(size, maskable=false) {
  const c = canvas(size, size, hex('#241a10')), sq = size/8
  for(let r=0;r<8;r++) for(let f=0;f<8;f++)
    c.rect(f*sq, r*sq, sq, sq, hex((r+f)%2 ? '#5d7d4c' : '#efe6c8'))
  const pad = size*(maskable?0.2:0.1)
  c.piece('bn', PAL, pad, pad, size-2*pad)
  return png(c)
}
function og() {
  const c = canvas(1200, 630, hex('#241a10'))
  for(let r=0;r<20;r++) for(let f=0;f<40;f++) if((r+f)%2) c.rect(f*32,r*32,32,32,hex('#2e2114'))
  const bx=784, by=72, bs=60
  c.rect(bx-24,by-24,8*bs+48,8*bs+48,hex('#7a3a26'))
  for(let r=0;r<8;r++) for(let f=0;f<8;f++)
    c.rect(bx+f*bs,by+r*bs,bs,bs,hex((r+f)%2?'#5d7d4c':'#efe6c8'))
  for(const [k,p,f,r] of [['br',PAL,0,0],['bn',PAL,1,0],['bq',PAL,3,0],['bk',PAL,4,0],['bp',PAL,4,1],['wp',WPAL,4,6],['wn',WPAL,5,5],['wq',WPAL,3,7],['wk',WPAL,4,7],['wr',WPAL,7,7]])
    c.piece(k,p,bx+f*bs,by+r*bs,bs)
  c.piece('wn', WPAL, 56, 40, 216)
  text(c,'GAMBITRA',64,300,11,hex('#f7ecd0'))
  text(c,'THINK BEYOND THE MOVE',68,412,5,hex('#e8b93e'))
  c.rect(68,492,560,64,hex('#69b93e'))
  text(c,'PLAY · LEARN · ANALYZE',92,510,4,hex('#ffffff'))
  return png(c)
}
mkdirSync(join(root,'public'),{recursive:true})
writeFileSync(join(root,'public/icon-192.png'), icon(192))
writeFileSync(join(root,'public/icon-512.png'), icon(512))
writeFileSync(join(root,'public/icon-maskable-512.png'), icon(512,true))
writeFileSync(join(root,'public/apple-touch-icon.png'), icon(180))
writeFileSync(join(root,'public/og.png'), og())
console.log('assets generated: icons + og.png')
