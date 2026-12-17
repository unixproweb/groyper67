import { useEffect, useRef, useState } from 'react'
import { CONFIG } from '../config'
import { store } from '../store'
import { BracketButton } from './ui'

type P = { x: number; y: number; vx: number; vy: number; tx: number; ty: number }
const P_ = CONFIG.projects

/** Trabajo seleccionado: las partículas se reagrupan formando el nombre de cada proyecto mientras avanzas con el scroll. */
export default function ParticleWork() {
  const box = useRef<HTMLElement>(null), cv = useRef<HTMLCanvasElement>(null), idxRef = useRef(0)
  const [idx, setIdx] = useState(0)

  useEffect(() => {
    const sec = box.current!, c = cv.current!, ctx = c.getContext('2d')!
    let W = 0, H = 0, raf = 0, vis = false, parts: P[] = [], targets: [number, number][][] = [], mx = -999, my = -999
    const dpr = Math.min(devicePixelRatio || 1, 1.5), N = innerWidth < 760 ? 1800 : 4800

    const sample = (title: string) => {
      const o = document.createElement('canvas'); o.width = W; o.height = H
      const g = o.getContext('2d')!, maxW = W * (innerWidth < 760 ? .86 : .78)
      let fs = Math.min(W * (innerWidth < 760 ? .2 : .13), H * .26), lines: string[] = []
      for (;;) {
        g.font = `700 ${fs}px "Space Grotesk", Sora, Arial, sans-serif`; lines = []; let cur = ''
        for (const w of title.split(' ')) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w } else cur = t }
        lines.push(cur)
        if ((lines.length <= 3 && Math.max(...lines.map(l => g.measureText(l).width)) <= maxW) || fs < 24) break
        fs *= .92
      }
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'
      lines.forEach((l, i) => g.fillText(l, W / 2, H * .46 + (i - (lines.length - 1) / 2) * fs * 1.02))
      const d = g.getImageData(0, 0, W, H).data, pts: [number, number][] = [], st = Math.max(3, Math.round(fs / 34))
      for (let y = 0; y < H; y += st) for (let x = 0; x < W; x += st) if (d[(y * W + x) * 4 + 3] > 128) pts.push([x + (Math.random() - .5) * st, y + (Math.random() - .5) * st])
      return pts
    }
    const build = () => {
      W = c.clientWidth; H = c.clientHeight; c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      targets = P_.map(p => sample(p.title))
      if (!parts.length) parts = Array.from({ length: N }, () => ({ x: W / 2, y: H / 2, vx: (Math.random() - .5) * 30, vy: (Math.random() - .5) * 30, tx: W / 2, ty: H / 2 }))
      retarget(false)
    }
    const retarget = (burst: boolean) => {
      const t = targets[idxRef.current] || []
      parts.forEach((p, i) => {
        const q = t[(i * 7919) % (t.length || 1)] || [W / 2, H / 2]
        p.tx = q[0]; p.ty = q[1]
        if (burst) { p.vx += (Math.random() - .5) * 26; p.vy += (Math.random() - .5) * 26 }
        if (store.reduce) { p.x = p.tx; p.y = p.ty }
      })
    }
    const draw = () => {
      ctx.clearRect(0, 0, W, H)
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i]
        if (!store.reduce) {
          p.vx += (p.tx - p.x) * .05; p.vy += (p.ty - p.y) * .05
          const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy
          if (d2 < 9000) { const f = (1 - d2 / 9000) * 3; const d = Math.sqrt(d2) || 1; p.vx += dx / d * f; p.vy += dy / d * f }
          p.vx *= .8; p.vy *= .8; p.x += p.vx; p.y += p.vy
        }
        ctx.fillStyle = i % 9 === 0 ? 'rgba(80,130,255,.9)' : 'rgba(232,236,242,.95)'
        ctx.fillRect(p.x, p.y, 2.2, 2.2)
      }
    }
    const loop = () => { if (!vis) return; draw(); raf = requestAnimationFrame(loop) }
    const onScroll = () => {
      const r = sec.getBoundingClientRect(), len = r.height - innerHeight
      const p = Math.max(0, Math.min(.9999, -r.top / len)), i = Math.floor(p * P_.length)
      if (i !== idxRef.current) { idxRef.current = i; setIdx(i); retarget(true); if (store.reduce) draw() }
    }
    const move = (e: PointerEvent) => { const r = c.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top }
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; cancelAnimationFrame(raf); if (vis) { if (store.reduce) draw(); else raf = requestAnimationFrame(loop) } })
    const start = () => { build(); onScroll(); io.observe(sec); if (store.reduce) draw() }
    ;(document.fonts?.load ? document.fonts.load('700 100px "Space Grotesk"').catch(() => {}) : Promise.resolve()).then(start)
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('pointermove', move); addEventListener('resize', build)
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener('scroll', onScroll); removeEventListener('pointermove', move); removeEventListener('resize', build) }
  }, [])

  const jump = (i: number) => {
    const s = box.current!, len = s.offsetHeight - innerHeight
    scrollTo({ top: s.offsetTop + len * (i + .5) / P_.length, behavior: store.reduce ? 'auto' : 'smooth' })
  }
  const p = P_[idx]
  return (
    <section className="prj" id="work" ref={box} style={{ height: `calc(${P_.length} * 72vh + 100vh)` }}>
      <div className="pstick">
        <canvas ref={cv} className="pcv" aria-hidden="true" />
        <div className="ptop wrap"><p className="lab"><b>03</b>Trabajo seleccionado</p><p className="lab">{String(idx + 1).padStart(2, '0')} / {String(P_.length).padStart(2, '0')}</p></div>
        <ol className="plst wrap" aria-label="Proyectos">{P_.map((q, i) => <li key={q.title}><button className={i === idx ? 'on' : ''} onClick={() => jump(i)}>{q.title}</button></li>)}</ol>
        <h3 className="sr" aria-live="polite">{p.title}</h3>
        <div className="pbot wrap" key={idx}>
          <div><span className="tag">{p.tag}</span><p className="pnote">{p.note}</p></div>
          {p.url ? <BracketButton href={p.url} ext>Visitar</BracketButton> : <span className="pend">Sin enlace</span>}
        </div>
      </div>
    </section>
  )
}
