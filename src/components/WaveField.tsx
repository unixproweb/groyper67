import { useEffect, useRef } from 'react'
import { store } from '../store'

/** Superficie de puntos en perspectiva que ondula lentamente y reacciona al cursor. */
export default function WaveField() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!, ctx = c.getContext('2d')!
    let raf = 0, vis = false, W = 0, H = 0, px = .5, py = .5, sx = .5, sy = .5, rip = 0, rx = 0, rz = 0
    const dpr = Math.min(devicePixelRatio || 1, 1.5)
    const size = () => { W = c.clientWidth; H = c.clientHeight; c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); draw(performance.now()) }
    const draw = (now: number) => {
      const t = store.reduce ? 2 : now / 1000, narrow = W < 760
      const cols = narrow ? 34 : 72, rows = narrow ? 26 : 46
      sx += (px - sx) * .05; sy += (py - sy) * .05; rip *= .97
      ctx.clearRect(0, 0, W, H)
      const tilt = .9 + (sy - .5) * .25, ct = Math.cos(tilt), st = Math.sin(tilt), yaw = (sx - .5) * .5 + Math.sin(t * .15) * .08, cy_ = Math.cos(yaw), sy_ = Math.sin(yaw)
      const span = narrow ? 1.7 : 2.0, fl = 2.4, scale = Math.min(W, H * 1.5) * (narrow ? .62 : .5)
      for (let j = 0; j < rows; j++) {
        const gz = (j / (rows - 1) - .5) * 2
        for (let i = 0; i < cols; i++) {
          const gx = (i / (cols - 1) - .5) * 2, r = Math.hypot(gx * .85, gz)
          const env = Math.max(0, 1 - r * r * .9)
          let h = (Math.sin(gx * 3.2 + t * .6) * .5 + Math.cos(gz * 3.6 - t * .5) * .5 + Math.sin((gx + gz) * 5 + t * .9) * .18) * .28 * env + env * .22
          const dr = Math.hypot(gx - rx, gz - rz); h += Math.sin(dr * 14 - t * 6) * Math.exp(-dr * 3.2) * rip * .25
          let x = gx * span, z = gz * span * .8, y = h * 2.1
          const x1 = x * cy_ - z * sy_, z1 = x * sy_ + z * cy_
          const yr = y * ct - z1 * st, zr = y * st + z1 * ct
          const s = fl / (fl + zr + 1.8)
          const X = W * (narrow ? .5 : .66) + x1 * s * scale * .5, Y = H * (narrow ? .66 : .6) - yr * s * scale * .5
          if (X < -10 || X > W + 10 || Y < -10 || Y > H + 10) continue
          const b = Math.max(0, Math.min(1, .25 + h * 2.2 + env * .35)) * Math.min(1, s * 1.1)
          ctx.fillStyle = `rgba(${200 + 40 * b | 0},${205 + 38 * b | 0},${215 + 35 * b | 0},${.12 + .78 * b})`
          ctx.beginPath(); ctx.arc(X, Y, Math.max(.6, s * (narrow ? 1.7 : 2.3)), 0, 6.2832); ctx.fill()
        }
      }
    }
    const loop = (n: number) => { if (!vis) return; draw(n); raf = requestAnimationFrame(loop) }
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; cancelAnimationFrame(raf); if (vis && !store.reduce) raf = requestAnimationFrame(loop) })
    const move = (e: PointerEvent) => { const r = c.getBoundingClientRect(); px = (e.clientX - r.left) / r.width; py = (e.clientY - r.top) / r.height; rx = (px - .5) * 2.2; rz = (py - .6) * 2.4; rip = Math.min(1.2, rip + .08) }
    io.observe(c); size(); addEventListener('resize', size); addEventListener('pointermove', move)
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', size); removeEventListener('pointermove', move) }
  }, [])
  return <canvas ref={ref} className="wv" aria-hidden="true" />
}
