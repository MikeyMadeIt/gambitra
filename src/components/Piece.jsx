// Original pixel chess pieces + avatars, code-drawn bitmaps for Gambitra (no copied art).
// Silhouette maps: '#' = body. Outline/shade/accent are derived at render.
const MAPS = {
  p: ['.....##.....','....####....','....####....','.....##.....','....####....','...######...','....####....','...######...','..########..','.##########.','############','############'],
  r: ['.##..##..##.','.##..##..##.','.##########.','..########..','...######...','...######...','...######...','..########..','.##########.','.##########.','############','############'],
  n: ['....##......','...####.....','..######....','.########...','.###.#####..','..########..','...#######..','....######..','....#####...','...######...','.##########.','############','############'],
  b: ['.....##.....','....####....','...######...','...######...','....####....','...######...','..########..','...######...','..########..','.##########.','############','############'],
  q: ['#...#..#...#','##..####..##','.##########.','..########..','...######...','....####....','...######...','..########..','.##########.','.##########.','############','############'],
  k: ['.....##.....','...######...','.....##.....','....####....','...######...','...######...','..########..','..########..','.##########.','.##########.','############','############'],
}
const DETAIL = { // accent pixels [x,y]
  p: [[5,7],[6,7]], r: [[5,5],[6,5]], n: [[4,3]], b: [[6,2],[5,3],[6,4]],
  q: [[0,0],[3,0],[8,0],[11,0],[5,5],[6,5]], k: [[5,1],[6,1],[5,5],[6,5]],
}
function runs(row) { const out=[]; let s=null; for(let i=0;i<=row.length;i++){ if(row[i]==='#'&&s===null)s=i; if(row[i]!=='#'&&s!==null){out.push([s,i-s]);s=null} } return out }
export default function Piece({ color, type, className='', style }) {
  const map = MAPS[type] || MAPS.p
  const fill = color==='w' ? '#d7e1ec' : '#414c5c'
  const shade = color==='w' ? '#93a7bc' : '#232b36'
  const hi = color==='w' ? '#ffffff' : '#6b7a8d'
  const outline = '#10151d'
  const cells=[]
  map.forEach((row,y)=>runs(row).forEach(([x,w],i)=>{
    cells.push(<rect key={`o${y}-${i}`} x={x-0.55} y={y-0.55} width={w+1.1} height={2.1} fill={outline}/>)
  }))
  map.forEach((row,y)=>runs(row).forEach(([x,w],i)=>{
    cells.push(<rect key={`f${y}-${i}`} x={x} y={y} width={w} height={1.02} fill={fill}/>)
    if(w>3) cells.push(<rect key={`s${y}-${i}`} x={x+w-2} y={y} width={2} height={1.02} fill={shade}/>)
    if(w>4&&y<map.length-2) cells.push(<rect key={`h${y}-${i}`} x={x+1} y={y} width={1} height={1.02} fill={hi}/>)
  }))
  ;(DETAIL[type]||[]).forEach(([x,y],i)=>cells.push(<rect key={`a${i}`} x={x} y={y} width={1.02} height={1.02} fill={type==='n'?'#10151d':'#e8b93e'}/>))
  return <svg viewBox={`-1 -1 14 ${map.length+2}`} className={`pointer-events-none select-none ${className}`} style={style} shapeRendering="crispEdges" aria-hidden>{cells}</svg>
}
// Original pixel avatar portraits (12x12). variant: 'hero' | 'engine' | 'guest'
const FACE = [
 '...HHHHHH...','..HHHHHHHH..','.HHHHHHHHHH.','.HHSSSSSSHH.','.HSSSSSSSSH.','..SESSSSES..','..SSSSSSSS..','...SSMMSS...','....SSSS....','..CCCCCCCC..','.CCCCCCCCCC.','CCCCCCCCCCCC']
const PALETTES = {
  hero:{H:'#3a2a4a',S:'#f2c49b',E:'#1b2430',M:'#b3543f',C:'#2f6db3'},
  engine:{H:'#141a24',S:'#9fb4c7',E:'#e8b93e',M:'#39424e',C:'#7a2430'},
  guest:{H:'#5a3a22',S:'#e8b088',E:'#1b2430',M:'#a34a38',C:'#3f7a4a'},
}
export function PixelAvatar({ variant='hero', className='' }) {
  const pal = PALETTES[variant]||PALETTES.hero
  return <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden>
    {FACE.flatMap((row,y)=>[...row].map((c,x)=>c==='.'?null:<rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={pal[c]}/>))}
  </svg>
}
