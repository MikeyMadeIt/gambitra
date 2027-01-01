import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { RotateCcw } from 'lucide-react'

// True-3D Gambitra board (Three.js): lathe-turned Staunton-style pieces built
// from original profiles, extruded knight, wooden frame with coordinate
// labels, soft shadows, orbit-by-drag, click-click moves with legal markers.
const FILES = 'abcdefgh'

function lathe(points, mat, seg = 40) {
  const pts = points.map(([x, y]) => new THREE.Vector2(x, y))
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, seg), mat)
  m.castShadow = true; m.receiveShadow = true
  return m
}
const BASE = [[0.001, 0], [0.34, 0], [0.35, 0.05], [0.30, 0.10], [0.24, 0.14]]
function pieceMesh(type, mat, accent) {
  const g = new THREE.Group()
  const add = (m, y = 0) => { m.position.y = y; g.add(m); return m }
  if (type === 'p') {
    add(lathe([...BASE, [0.17, 0.20], [0.15, 0.34], [0.21, 0.40], [0.21, 0.46], [0.13, 0.50]], mat))
    const head = add(new THREE.Mesh(new THREE.SphereGeometry(0.19, 32, 24), mat), 0.66)
    head.castShadow = true
  } else if (type === 'r') {
    add(lathe([...BASE, [0.20, 0.22], [0.19, 0.52], [0.27, 0.58], [0.27, 0.78], [0.20, 0.78], [0.20, 0.70], [0.001, 0.70]], mat))
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + Math.PI / 4
      const crenel = add(new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.14, 0.17), mat), 0.83)
      crenel.position.x = Math.cos(a) * 0.185; crenel.position.z = Math.sin(a) * 0.185
      crenel.rotation.y = -a; crenel.castShadow = true
    }
  } else if (type === 'n') {
    add(lathe([...BASE, [0.20, 0.20], [0.16, 0.28]], mat))
    // Original knight-head silhouette, extruded with bevel
    const s = new THREE.Shape()
    s.moveTo(-0.20, 0); s.lineTo(0.16, 0); s.lineTo(0.13, 0.18)
    s.quadraticCurveTo(0.30, 0.34, 0.27, 0.50)          // muzzle front
    s.lineTo(0.10, 0.56)                                 // nose bridge
    s.quadraticCurveTo(0.16, 0.78, 0.02, 0.92)           // forehead to ear
    s.lineTo(-0.06, 0.78)
    s.quadraticCurveTo(-0.24, 0.66, -0.25, 0.42)         // mane curve
    s.quadraticCurveTo(-0.26, 0.18, -0.20, 0)
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: true, bevelThickness: 0.045, bevelSize: 0.045, bevelSegments: 3, curveSegments: 16 })
    geo.translate(0, 0, -0.12)
    const head = add(new THREE.Mesh(geo, mat), 0.22)
    head.scale.set(1.18, 1.12, 1.1)
    head.castShadow = true
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), accent)
    eye.position.set(0.02, 0.94, 0.155); g.add(eye)
    const eye2 = eye.clone(); eye2.position.z = -0.155; g.add(eye2)
  } else if (type === 'b') {
    add(lathe([...BASE, [0.18, 0.22], [0.15, 0.44], [0.22, 0.52], [0.22, 0.58], [0.12, 0.62]], mat))
    const mitre = add(new THREE.Mesh(new THREE.SphereGeometry(0.21, 32, 24), mat), 0.86)
    mitre.scale.set(1, 1.45, 1); mitre.castShadow = true
    const tip = add(new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 16), accent), 1.20)
    tip.castShadow = true
    const slit = add(new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.34, 0.30), accent), 0.92)
    slit.rotation.z = 0.6
  } else if (type === 'q') {
    add(lathe([...BASE, [0.19, 0.24], [0.15, 0.52], [0.21, 0.62], [0.17, 0.72], [0.24, 0.88], [0.27, 1.02], [0.20, 1.04], [0.16, 0.94]], mat))
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3
      const ball = add(new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), accent), 1.10)
      ball.position.x = Math.cos(a) * 0.21; ball.position.z = Math.sin(a) * 0.21
      ball.castShadow = true
    }
    const orb = add(new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 16), mat), 1.16)
    orb.castShadow = true
  } else { // king
    add(lathe([...BASE, [0.20, 0.24], [0.16, 0.56], [0.22, 0.66], [0.18, 0.78], [0.25, 0.94], [0.26, 1.06], [0.18, 1.10], [0.10, 1.04]], mat))
    const v = add(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.30, 0.07), accent), 1.24)
    const h = add(new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.07, 0.07), accent), 1.26)
    v.castShadow = h.castShadow = true
  }
  return g
}

function labelSprite(text, color) {
  const c = document.createElement('canvas'); c.width = c.height = 128
  const ctx = c.getContext('2d')
  ctx.font = '800 72px "Plus Jakarta Sans", sans-serif'
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillStyle = color; ctx.fillText(text, 64, 68)
  const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }))
  sp.scale.set(0.42, 0.42, 1)
  return sp
}
const cssVar = (name, fb) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fb

export default function Board3D({ game, orientation = 'w', onMove, interactive = true, sizeClass = 'w-full max-w-[560px]' }) {
  const mountRef = useRef(null)
  const stateRef = useRef({})
  const [selected, setSelected] = useState(null)
  const board = game.board()
  const history = game.history({ verbose: true })
  const last = history[history.length - 1]
  const legal = useMemo(() => selected ? game.moves({ square: selected, verbose: true }) : [], [game, selected])
  const kingSq = useMemo(() => {
    if (!game.inCheck()) return null
    for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) { const p = board[r][f]; if (p?.type === 'k' && p.color === game.turn()) return p.square }
    return null
  }, [game, board])

  // scene setup once
  useEffect(() => {
    const mount = mountRef.current
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    mount.appendChild(renderer.domElement)
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.touchAction = 'none'
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100)
    scene.add(new THREE.HemisphereLight(0xfff4e0, 0x2a1a0c, 0.95))
    const sun = new THREE.DirectionalLight(0xffe9c4, 2.4)
    sun.position.set(5, 9, 4); sun.castShadow = true
    sun.shadow.mapSize.set(1024, 1024)
    sun.shadow.camera.left = -7; sun.shadow.camera.right = 7
    sun.shadow.camera.top = 7; sun.shadow.camera.bottom = -7
    sun.shadow.bias = -0.0004
    scene.add(sun)
    const fill = new THREE.DirectionalLight(0xbfd4ff, 0.5)
    fill.position.set(-6, 4, -5); scene.add(fill)
    const world = new THREE.Group(); scene.add(world)
    const S = stateRef.current
    Object.assign(S, { renderer, scene, camera, world, az: 0, pol: 0.98, dist: 14.6, pieces: new Map(), markers: new THREE.Group(), dirty: true })
    world.add(S.markers)
    const resize = () => {
      const w = mount.clientWidth, h = mount.clientHeight
      renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); S.dirty = true
    }
    resize()
    const ro = new ResizeObserver(resize); ro.observe(mount)
    let raf
    const tick = () => {
      raf = requestAnimationFrame(tick)
      let moving = false
      S.pieces.forEach(p => {
        const cur = p.group.position, tgt = p.target
        const d = cur.distanceTo(tgt)
        if (d > 0.002) {
          moving = true
          cur.lerp(tgt, 0.16)
          p.group.position.y = Math.sin(Math.min(1, d) * Math.PI) * 0.35
        } else if (cur.y !== 0) { cur.copy(tgt); p.group.position.y = 0 }
      })
      if (!moving && !S.dirty) return // render on demand: idle board costs nothing
      S.dirty = false
      camera.position.set(
        Math.sin(S.az) * Math.sin(S.pol) * S.dist,
        Math.cos(S.pol) * S.dist,
        Math.cos(S.az) * Math.sin(S.pol) * S.dist)
      camera.lookAt(0, 0.1, 0)
      renderer.render(scene, camera)
    }
    tick()
    return () => { cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); mount.removeChild(renderer.domElement) }
  }, [])

  // rebuild board + pieces when position / orientation / theme changes
  const fenKey = game.fen()
  useEffect(() => {
    const S = stateRef.current
    if (!S.world) return
    const { world } = S
    // clear static board group
    if (S.boardGroup) { world.remove(S.boardGroup) }
    const bg = new THREE.Group(); S.boardGroup = bg; world.add(bg)
    const light = new THREE.Color(cssVar('--sq-light', '#ecd9ae'))
    const dark = new THREE.Color(cssVar('--sq-dark', '#8a5a33'))
    const rail = new THREE.Color(cssVar('--rail', '#1d1206'))
    const accent = new THREE.Color(cssVar('--accent', '#c9a227'))
    const sqGeo = new THREE.BoxGeometry(1, 0.22, 1)
    const matL = new THREE.MeshStandardMaterial({ color: light, roughness: 0.55, metalness: 0.05 })
    const matD = new THREE.MeshStandardMaterial({ color: dark, roughness: 0.5, metalness: 0.08 })
    const flip = orientation === 'b'
    const pos = (f, r) => ({ x: (flip ? 7 - f : f) - 3.5, z: (flip ? 7 - r : r) - 3.5 })
    S.pos = pos; S.flip = flip
    for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
      const sq = new THREE.Mesh(sqGeo, (r + f) % 2 === 0 ? matL : matD)
      const { x, z } = pos(f, r)
      sq.position.set(x, -0.11, z); sq.receiveShadow = true
      sq.userData.square = FILES[f] + (8 - r)
      bg.add(sq)
    }
    // frame
    const frameMat = new THREE.MeshStandardMaterial({ color: rail, roughness: 0.42, metalness: 0.15 })
    const frame = new THREE.Mesh(new THREE.BoxGeometry(9.3, 0.34, 9.3), frameMat)
    frame.position.y = -0.30; frame.receiveShadow = true; frame.castShadow = true
    bg.add(frame)
    const trim = new THREE.Mesh(new THREE.BoxGeometry(9.42, 0.07, 9.42),
      new THREE.MeshStandardMaterial({ color: accent, roughness: 0.3, metalness: 0.75 }))
    trim.position.y = -0.46; bg.add(trim)
    // coordinates on frame (near + far edges)
    const labelColor = '#' + accent.getHexString()
    for (let i = 0; i < 8; i++) {
      const f = flip ? 7 - i : i, r = flip ? 7 - i : i
      const file = labelSprite(FILES[f], labelColor)
      file.position.set(i - 3.5, 0.02, 4.32); bg.add(file)
      const file2 = labelSprite(FILES[f], labelColor)
      file2.position.set(i - 3.5, 0.02, -4.32); bg.add(file2)
      const rank = labelSprite(String(8 - r), labelColor)
      rank.position.set(-4.32, 0.02, i - 3.5); bg.add(rank)
      const rank2 = labelSprite(String(8 - r), labelColor)
      rank2.position.set(4.32, 0.02, i - 3.5); bg.add(rank2)
    }
    // pieces: reuse by identity key color+type+occurrence for smooth travel
    const ivory = new THREE.MeshStandardMaterial({ color: 0xf3ead8, roughness: 0.32, metalness: 0.08 })
    const ebony = new THREE.MeshStandardMaterial({ color: 0x241611, roughness: 0.3, metalness: 0.22 })
    const gold = new THREE.MeshStandardMaterial({ color: accent, roughness: 0.28, metalness: 0.8 })
    const seen = new Map()
    const counts = {}
    for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
      const p = board[r][f]; if (!p) continue
      const base = p.color + p.type
      counts[base] = (counts[base] || 0) + 1
      const key = base + counts[base]
      seen.set(key, true)
      const { x, z } = pos(f, r)
      let entry = S.pieces.get(key)
      if (!entry) {
        const group = pieceMesh(p.type, p.color === 'w' ? ivory : ebony, gold)
        group.traverse(o => { o.userData.square = p.square })
        group.position.set(x, 0, z)
        world.add(group)
        entry = { group, target: new THREE.Vector3(x, 0, z) }
        S.pieces.set(key, entry)
      }
      entry.target.set(x, 0, z)
      entry.group.rotation.y = p.type === 'n' ? (p.color === 'w' ? (flip ? Math.PI - 0.45 : 0.45) : (flip ? -0.45 : Math.PI + 0.45)) : 0
      entry.group.traverse(o => { o.userData.square = p.square })
    }
    S.dirty = true
    S.pieces.forEach((entry, key) => {
      if (!seen.has(key)) { world.remove(entry.group); S.pieces.delete(key) }
    })
  }, [fenKey, orientation]) // eslint-disable-line react-hooks/exhaustive-deps

  // markers: selected ring, legal dots, last-move, check
  useEffect(() => {
    const S = stateRef.current
    if (!S.markers || !S.pos) return
    S.markers.clear()
    const accent = new THREE.Color(cssVar('--accent', '#c9a227'))
    const at = (sq) => S.pos(FILES.indexOf(sq[0]), 8 - Number(sq[1]))
    const disc = (sq, color, opacity, radius = 0.46) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.03, 40),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }))
      const { x, z } = at(sq); m.position.set(x, 0.02, z); S.markers.add(m)
    }
    if (last) { disc(last.from, accent, 0.35); disc(last.to, accent, 0.45) }
    if (kingSq) disc(kingSq, new THREE.Color('#d93a2b'), 0.65)
    S.dirty = true
    if (selected) {
      const { x, z } = at(selected)
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 12, 48),
        new THREE.MeshBasicMaterial({ color: accent }))
      ring.rotation.x = Math.PI / 2; ring.position.set(x, 0.05, z); S.markers.add(ring)
      legal.forEach(m => {
        if (m.captured) {
          const { x: cx, z: cz } = at(m.to)
          const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.04, 12, 48),
            new THREE.MeshBasicMaterial({ color: new THREE.Color('#d93a2b') }))
          r2.rotation.x = Math.PI / 2; r2.position.set(cx, 0.05, cz); S.markers.add(r2)
        } else disc(m.to, new THREE.Color('#1c1206'), 0.45, 0.14)
      })
    }
  }, [selected, legal, last, kingSq, fenKey, orientation])

  function pickSquare(e) {
    const S = stateRef.current
    const rect = mountRef.current.getBoundingClientRect()
    const ndc = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1)
    const ray = new THREE.Raycaster()
    ray.setFromCamera(ndc, S.camera)
    const hits = ray.intersectObjects(S.world.children, true)
    for (const h of hits) if (h.object.userData.square) return h.object.userData.square
    return null
  }
  function tryMove(from, to) {
    const cand = game.moves({ square: from, verbose: true }).filter(m => m.to === to)
    if (!cand.length) return false
    const promo = cand.find(m => m.promotion)
    onMove?.({ from, to, promotion: promo ? 'q' : undefined, needsPromo: !!promo })
    setSelected(null); return true
  }
  const dragRef = useRef(null)
  function onPointerDown(e) {
    dragRef.current = { x: e.clientX, y: e.clientY, az: stateRef.current.az, pol: stateRef.current.pol, moved: false }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function onPointerMove(e) {
    const d = dragRef.current; if (!d) return
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    if (Math.abs(dx) + Math.abs(dy) > 7) d.moved = true
    if (d.moved) {
      stateRef.current.az = THREE.MathUtils.clamp(d.az - dx * 0.006, -1.15, 1.15)
      stateRef.current.pol = THREE.MathUtils.clamp(d.pol - dy * 0.004, 0.45, 1.25)
      stateRef.current.dirty = true
    }
  }
  function onPointerUp(e) {
    const d = dragRef.current; dragRef.current = null
    if (!d || d.moved || !interactive) return
    const sq = pickSquare(e); if (!sq) { setSelected(null); return }
    if (selected && sq !== selected && tryMove(selected, sq)) return
    const piece = game.get(sq)
    if (piece && piece.color === game.turn()) setSelected(sq)
    else setSelected(null)
  }
  return (
    <div className={`${sizeClass} relative mx-auto select-none`}>
      <div ref={mountRef} role="application" aria-label="3D chessboard. Drag to orbit, tap a piece then a square to move."
        className="aspect-[4/3.4] w-full cursor-grab overflow-hidden border-2 shadow-[0_24px_60px_rgba(0,0,0,.5)] active:cursor-grabbing"
        style={{ borderColor: 'var(--rail)', background: 'radial-gradient(120% 100% at 50% 0%, color-mix(in srgb, var(--rail) 55%, var(--accent) 45%), var(--rail) 72%)' }}
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} />
      <button type="button" aria-label="Reset 3D camera"
        onClick={() => { stateRef.current.az = 0; stateRef.current.pol = 0.98; stateRef.current.dirty = true }}
        className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center border border-white/25 bg-black/40 text-white transition hover:bg-black/60">
        <RotateCcw size={16} />
      </button>
      <span className="pointer-events-none absolute bottom-2 left-2 bg-black/45 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-white/85">Drag to orbit · tap to move</span>
    </div>
  )
}
