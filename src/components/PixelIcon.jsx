// Original 12x12 pixel icons drawn for Gambitra (technique inspired by Kenney
// CC0 pixel UI packs; no assets copied). Chars map to palette slots.
const MAPS = {
  heart:['............','.XX......XX.','XooX....XooX','XooooXXooooX','XooooooooooX','.XooooooooX.','.XooooooooX.','..XooooooX..','...XooooX...','....XooX....','.....XX.....','............'],
  star:['.....XX.....','....XooX....','....XooX....','.XXXooooXXX.','XooooooooooX','.XooooooooX.','..XooooooX..','..XooXXooX..','.XooX..XooX.','.XX......XX.','............','............'],
  trophy:['.XXXXXXXXXX.','XXooooooooXX','XoXooooooXoX','XXooooooooXX','.XooooooooX.','..XooooooX..','...XooooX...','....XooX....','....XooX....','...XooooX...','..XXXXXXXX..','............'],
  coin:['...XXXXXX...','.XXooooooXX.','XooXXXXXXooX','XoX......XoX','XoX..XX..XoX','XoX.XooX.XoX','XoX.XooX.XoX','XoX..XX..XoX','XoX......XoX','XooXXXXXXooX','.XXooooooXX.','...XXXXXX...'],
  sword:['..........XX','.........XoX','........XooX','.......XooX.','......XooX..','.XX..XooX...','XooXXooX....','.XooooX.....','..XooX......','.XooX.......','XooX........','XX..........'],
  shield:['.XXXXXXXXXX.','XooooooooooX','XooXXXXXXooX','XooXooooXooX','XooXooooXooX','XooXXXXXXooX','.XooooooooX.','.XooooooooX.','..XooooooX..','...XooooX...','....XooX....','.....XX.....'],
  potion:['.....XX.....','....XooX....','....XooX....','...XooooX...','..XooooooX..','.XooooooooX.','XooXooooXooX','XooooooooooX','XooooooooooX','.XooooooooX.','..XXXXXXXX..','............'],
  key:['..XXXX......','.XooooX.....','XooXXooX....','XoX..XoX....','XooXXooX....','.XooooX.....','..XooX......','...XooXXXX..','...XooooooX.','...XooX.....','...XooXXXX..','...XXXX.....'],
  crown:['X....XX....X','XX..XooX..XX','XoXXooooXXoX','XooooooooooX','XooXooooXooX','XooooooooooX','XXXXXXXXXXXX','XooooooooooX','XXXXXXXXXXXX','............','............','............'],
  book:['.XXXX..XXXX.','XooooXXooooX','XooXooooXooX','XooXooooXooX','XooXooooXooX','XooXooooXooX','XooXooooXooX','XooooXXooooX','.XXXX..XXXX.','............','............','............'],
  gem:['..XXXXXXXX..','.XooooooooX.','XooXXXXXXooX','XoXooooooXoX','.XooooooooX.','..XooooooX..','...XooooX...','....XooX....','.....XX.....','............','............','............'],
  flame:['.....XX.....','....XooX....','....XooXX...','...XooooX...','...XooooX..X','..XooooooXXo','..XooXXooooX','.XooXooXoooX','.XoooooooooX','..XooooooX..','...XXXXXX...','............'],
}
const COLORS = { heart:'#e5484d', star:'#e8b93e', trophy:'#e8b93e', coin:'#f5c542', sword:'#a8c4d8', shield:'#2f9fd8', potion:'#69b93e', key:'#e8b93e', crown:'#f5c542', book:'#c97b4a', gem:'#38bdf8', flame:'#f59e1b' }
export default function PixelIcon({ name, className = 'h-6 w-6' }) {
  const map = MAPS[name] || MAPS.star, fill = COLORS[name] || '#e8b93e'
  return (
    <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden>
      {map.flatMap((row, y) => [...row].map((c, x) => c === '.' ? null :
        <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={c === 'X' ? '#171008' : fill} />))}
    </svg>
  )
}
