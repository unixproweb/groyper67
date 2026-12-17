import { useEffect, useState, type CSSProperties } from 'react'
import { NAV } from '../config'
import { BracketButton } from './ui'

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
    <i className="hx guide h" aria-hidden="true" /><i className="hx guide v" aria-hidden="true" />
    <div className="hud hx para"><p>Estudio digital independiente. Sitios web, menús digitales, tarjetas NFC, sistemas de gestión y CRM.</p>
      <BracketButton href="#work" onClick={e => { e.preventDefault(); go(1) }}>Ver trabajo</BracketButton></div>
    <div className="hud hx count" aria-hidden="true"><b>{String(cur + 1).padStart(2, '0')}</b><span>/{String(NAV.length).padStart(2, '0')}</span></div>
    <nav className="hud hx tiles" aria-label="Ir a sección">
      {NAV.map(([id, label], i) => (
        <a key={id} href={'#' + id} className={i === cur ? 'on' : ''} title={label} onClick={e => { e.preventDefault(); go(i) }}>{label.slice(0, 2).toUpperCase()}</a>
      ))}
    </nav>
  </>)
}
