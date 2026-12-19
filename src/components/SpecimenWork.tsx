import { useEffect, useRef, useState } from 'react'
import { CONFIG } from '../config'
import { store } from '../store'
import { BracketButton } from './ui'

/* Trabajo seleccionado como "gabinete de especímenes": cada proyecto es un objeto 3D de alambre
   que se puede girar, sobre un mapa de curvas de nivel que emite una onda al cambiar de pieza. */
type V = [number, number, number]
type Spec = { v: V[]; e: [number, number][] }
const box = (w: number, h: number, d: number, o: V = [0, 0, 0]): Spec => {
  const v: V[] = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) v.push([o[0] + x * w, o[1] + y * h, o[2] + z * d])
  const e: [number, number][] = []; for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) { const d2 = (i ^ j); if (d2 === 1 || d2 === 2 || d2 === 4) e.push([i, j]) }
  return { v, e }
}
const merge = (...p: Spec[]): Spec => { const v: V[] = [], e: [number, number][] = []; p.forEach(s => { const o = v.length; v.push(...s.v); s.e.forEach(([a, b]) => e.push([a + o, b + o])) }); return { v, e } }
const line = (a: V, b: V): Spec => ({ v: [a, b], e: [[0, 1]] })
const poly = (pts: V[], close = false): Spec => ({ v: pts, e: pts.slice(1).map((_, i) => [i, i + 1] as [number, number]).concat(close ? [[pts.length - 1, 0]] : []) })

const SPECS: Spec[] = [
  // Menú digital: tableta con renglones de menú
  merge(box(.95, 1.45, .06), ...[-.8, -.3, .2, .7].map(y => line([-.6, y, .09], [.6, y, .09])), poly([[-.6, 1.05, .09], [.6, 1.05, .09]])),
  // Tarjeta NFC: tarjeta + ondas
  merge(box(1.5, .95, .04), ...[.35, .62, .9].map(r => poly(Array.from({ length: 14 }, (_, i) => { const a = -1 + i / 13 * 2; return [.2 + Math.cos(a) * r, Math.sin(a) * r, .1] as V })))),
  // Sistemas: retícula de módulos
  merge(...[-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => box(.42, .42, .42, [x * .62, y * .62, z * .62]))))),
  // CRM: red de nodos
  (() => { const t = (1 + Math.sqrt(5)) / 2, raw: V[] = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]]
    const v: V[] = raw.map(p => { const l = Math.hypot(...p); return [p[0] / l * 1.5, p[1] / l * 1.5, p[2] / l * 1.5] as V }).concat([[0, 0, 0]]), e: [number, number][] = []
    for (let i = 0; i < 12; i++) { for (let j = i + 1; j < 12; j++) if (Math.hypot(v[i][0] - v[j][0], v[i][1] - v[j][1], v[i][2] - v[j][2]) < 1.65) e.push([i, j]); if (i % 3 === 0) e.push([i, 12]) }
    return { v, e } })(),
  // Experimental: nudo toroidal
  poly(Array.from({ length: 220 }, (_, i) => { const a = i / 220 * 6.2832, r = 1 + .42 * Math.cos(3 * a); return [r * Math.cos(2 * a) * .95, r * Math.sin(2 * a) * .95, .55 * Math.sin(3 * a)] as V }), true),
]
const P = CONFIG.projects

export default function SpecimenWork() {
  const [idx, setIdx] = useState(0)
  const cv = useRef<HTMLCanvasElement>(null), st = useRef({ idx: 0, yaw: 0, pitch: .45, vy: 0, vp: 0, drag: false, lx: 0, ly: 0, t0: 0, wave: 0, mx: 0, my: 0 })
  const pick = (i: number) => { if (i === st.current.idx) return; st.current.idx = i; st.current.t0 = performance.now(); st.current.wave = performance.now(); setIdx(i) }

  useEffect(() => {
    const c = cv.current!, ctx = c.getContext('2d')!, s = st.current
    let W = 0, H = 0, raf = 0, vis = false; const dpr = Math.min(devicePixelRatio || 1, 2)
    s.t0 = performance.now(); s.wave = performance.now() - 400
    const size = () => { W = c.clientWidth; H = c.clientHeight; c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); draw(performance.now()) }
    const draw = (now: number) => {
      ctx.clearRect(0, 0, W, H)
      const cx = W / 2, cy = H / 2, R = Math.min(W, H)
      // curvas de nivel
      for (let k = 1; k <= 11; k++) {
        ctx.beginPath()
        for (let i = 0; i <= 120; i++) {
          const a = i / 120 * 6.2832, r = R * (.06 + k * .042) * (1 + .13 * Math.sin(a * 3 + k * .6 + now / 4000) + .07 * Math.sin(a * 5 - k * .4))
          const x = cx + Math.cos(a) * r * 1.35, y = cy + Math.sin(a) * r * .8
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
        }
        ctx.strokeStyle = `rgba(232,236,242,${.07 + (k % 4 === 0 ? .1 : 0)})`; ctx.lineWidth = 1; ctx.stroke()
      }
      // onda al cambiar de pieza
      const wv = (now - s.wave) / 1400
      if (wv >= 0 && wv < 1) { ctx.beginPath(); ctx.ellipse(cx, cy, R * (.1 + wv * .7) * 1.35, R * (.1 + wv * .7) * .8, 0, 0, 6.2832); ctx.strokeStyle = `rgba(92,242,196,${.55 * (1 - wv)})`; ctx.lineWidth = 1.5; ctx.stroke() }
      // espécimen
      const sp = SPECS[s.idx], ap = Math.min(1, (now - s.t0) / 900), ea = 1 - Math.pow(1 - ap, 3)
      if (!s.drag && !store.reduce) { s.yaw += s.vy + .006; s.pitch += s.vp; s.vy *= .95; s.vp *= .95 }
      const yaw = s.yaw + s.mx * .35, pitch = s.pitch + s.my * .2, cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp_ = Math.sin(pitch)
      const sc = R * .24 * ea, pts = sp.v.map(([x, y, z]) => {
        const x1 = x * cyw - z * syw, z1 = x * syw + z * cyw, y2 = y * cp - z1 * sp_, z2 = y * sp_ + z1 * cp, f = 9 / (9 + z2)
        return [cx + x1 * sc * f, cy - y2 * sc * f, z2, f] as [number, number, number, number]
      })
      ctx.lineWidth = 1.4
      for (const [a, b] of sp.e) {
        const d = (pts[a][2] + pts[b][2]) / 2, al = (.6 + .4 * (1 - (d + 2) / 4)) * ea
        ctx.strokeStyle = d > 0 ? `rgba(139,92,246,${al})` : `rgba(92,242,196,${al})`
        ctx.beginPath(); ctx.moveTo(pts[a][0], pts[a][1]); ctx.lineTo(pts[b][0], pts[b][1]); ctx.stroke()
      }
      if (sp.v.length < 120) for (const p of pts) { ctx.fillStyle = `rgba(232,236,242,${.9 * ea})`; ctx.beginPath(); ctx.arc(p[0], p[1], 1.6 * p[3], 0, 6.2832); ctx.fill() }
    }
    const loop = (n: number) => { if (!vis) return; draw(n); raf = requestAnimationFrame(loop) }
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; cancelAnimationFrame(raf); if (vis) { if (store.reduce) draw(performance.now()); else raf = requestAnimationFrame(loop) } })
    const down = (e: PointerEvent) => { s.drag = true; s.lx = e.clientX; s.ly = e.clientY; c.setPointerCapture(e.pointerId) }
    const mv = (e: PointerEvent) => {
      const r = c.getBoundingClientRect(); s.mx = ((e.clientX - r.left) / r.width - .5); s.my = ((e.clientY - r.top) / r.height - .5)
      if (s.drag) { s.vy = (e.clientX - s.lx) * .008; s.vp = (e.clientY - s.ly) * .006; s.yaw += s.vy; s.pitch += s.vp; s.lx = e.clientX; s.ly = e.clientY; if (store.reduce) draw(performance.now()) }
    }
    const up = () => { s.drag = false }
    c.addEventListener('pointerdown', down); c.addEventListener('pointermove', mv); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up)
    io.observe(c); size(); addEventListener('resize', size)
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', size); c.removeEventListener('pointerdown', down); c.removeEventListener('pointermove', mv); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', up) }
  }, [])

  const p = P[idx]
  return (
    <section className="prj" id="work">
      <div className="wrap">
        <p className="lab"><b>03</b>Trabajo seleccionado</p>
        <div className="spec">
          <ol className="slist" aria-label="Proyectos">
            {P.map((q, i) => <li key={q.title}><button className={i === idx ? 'on' : ''} onClick={() => pick(i)} onMouseEnter={() => pick(i)} onFocus={() => pick(i)}><span>{String(i + 1).padStart(2, '0')}</span>{q.title}</button></li>)}
          </ol>
          <div className="sstage"><canvas ref={cv} aria-label={'Espécimen 3D: ' + p.title} role="img" /><span className="hint">Arrastra para girar</span></div>
          <div className="sinfo" key={idx}>
            <span className="tag">{p.tag}</span>
            <h3>{p.title}</h3>
            <p>{p.note}</p>
            {p.url ? <BracketButton href={p.url} ext>Visitar</BracketButton> : <span className="pend">Sin enlace</span>}
          </div>
        </div>
      </div>
    </section>
  )
}
