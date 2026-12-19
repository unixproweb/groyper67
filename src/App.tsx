import { lazy, Suspense, useEffect, useState } from 'react'
import { NAV } from './config'
import { store } from './store'
import Hero from './components/Hero'
import Dock from './components/Dock'
import Sections from './components/Sections'
import { StageLabel } from './components/ui'

const Scene = lazy(() => import('./components/Scene'))
const hasGL = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false } }

export default function App() {
  const [cur, setCur] = useState(0)
  const [pct, setPct] = useState(0)
  const [gl] = useState(hasGL)
  const reduce = store.reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => { // loader 000 → 100
    const t = setInterval(() => setPct(p => {
      const n = Math.min(100, p + (reduce ? 100 : 4))
      if (n >= 100) { clearInterval(t); store.ready = true; store.t0 = performance.now(); document.documentElement.classList.add('ready') }
      return n
    }), 30)
    return () => clearInterval(t)
  }, [reduce])

  useEffect(() => {
    const move = (e: PointerEvent) => { store.mx = e.clientX / innerWidth * 2 - 1; store.my = -(e.clientY / innerHeight * 2 - 1) }
    const scroll = () => { store.sc = Math.min(1, scrollY / innerHeight); document.body.classList.toggle('scrolled', scrollY > innerHeight * .35) }
    addEventListener('pointermove', move); addEventListener('scroll', scroll, { passive: true })
    const io = new IntersectionObserver(en => en.forEach(x => {
      if (x.isIntersecting) { const i = NAV.findIndex(n => n[0] === x.target.id); setCur(i); store.cur = i }
    }), { rootMargin: '-45% 0px -45% 0px' })
    NAV.forEach(n => { const e = document.getElementById(n[0]); if (e) io.observe(e) })
    return () => { removeEventListener('pointermove', move); removeEventListener('scroll', scroll); io.disconnect() }
  }, [])

  const go = (i: number) => { document.getElementById(NAV[i][0])?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); setCur(i); store.cur = i }

  return (<>
    <div id="load" aria-hidden="true"><span>{String(pct).padStart(3, '0')}</span></div>
    <div className="fallback" />
    {gl && <Suspense fallback={null}><Scene /></Suspense>}
    <Hero cur={cur} go={go} />
    <Dock cur={cur} go={go} />
    {gl && <StageLabel />}
    <Sections />
  </>)
}
