import { useLayoutEffect, useRef, useState } from 'react'
import { NAV } from '../config'

export default function Dock({ cur, go }: { cur: number; go: (i: number) => void }) {
  const refs = useRef<(HTMLAnchorElement | null)[]>([])
  const [p, setP] = useState({ x: 0, w: 60 })
  useLayoutEffect(() => {
    const place = () => { const a = refs.current[cur]; if (a) setP({ x: a.offsetLeft, w: a.offsetWidth }) }
    place(); addEventListener('resize', place); return () => removeEventListener('resize', place)
  }, [cur])
  return (
    <nav className="dock" aria-label="Navegación principal">
      <span className="pill" style={{ width: p.w, transform: `translateX(${p.x}px)` }} />
      {NAV.map(([id, label], i) => (
        <a key={id} ref={el => { refs.current[i] = el }} href={'#' + id} className={i === cur ? 'on' : ''}
          aria-current={i === cur ? 'true' : undefined} onClick={e => { e.preventDefault(); go(i) }}>{label}</a>
      ))}
    </nav>
  )
}
