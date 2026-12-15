import { useEffect, useState, type CSSProperties } from 'react'
import { NAV } from '../config'

const WORD = 'GROYPER67'.split('')
const Title = ({ id, hidden }: { id: string; hidden?: boolean }) => (
  <h1 id={id} aria-label={hidden ? undefined : 'GROYPER67'} aria-hidden={hidden || undefined}>
    {WORD.map((c, i) => <span key={i} style={{ '--i': i } as CSSProperties}>{c}</span>)}
  </h1>
)

function Clock() {
  const fmt = () => new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
  const [t, setT] = useState(fmt)
  useEffect(() => { const i = setInterval(() => setT(fmt()), 30000); return () => clearInterval(i) }, [])
  return <span>{t}</span>
}

export default function Hero({ cur, go }: { cur: number; go: (i: number) => void }) {
  return (<>
    <Title id="back" /><Title id="front" hidden />
    <div className="hud tl">G67</div>
    <div className="hud tr"><Clock /> local<i /></div>
    <nav className="hud idx" aria-label="Secciones">
      {NAV.map(([id, label], i) => (
        <a key={id} href={'#' + id} className={i === cur ? 'on' : ''} onClick={e => { e.preventDefault(); go(i) }}>{label}</a>
      ))}
    </nav>
    <div className="hud bl">001/005<br />Digital frontier</div>
    <a className="cta" href="#identity" onClick={e => { e.preventDefault(); go(0) }}><b /><em>Enter the frontier</em></a>
    <svg width="0" height="0" aria-hidden="true"><filter id="goo"><feGaussianBlur in="SourceGraphic" stdDeviation="6" /><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9" /></filter></svg>
  </>)
}
