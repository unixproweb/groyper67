import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'

export function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver(en => en.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target) } }), { threshold: .15 })
    document.querySelectorAll('.rv').forEach(e => io.observe(e))
    // línea de luz que se dibuja al entrar a cada sección
    const so = new IntersectionObserver(en => en.forEach(x => { if (x.isIntersecting) { x.target.classList.add('lit'); so.unobserve(x.target) } }), { threshold: 0, rootMargin: '0px 0px -20% 0px' })
    document.querySelectorAll('main section').forEach(e => so.observe(e))
    // parallax: cada elemento [data-px] se desplaza según su distancia al centro de la pantalla
    const px = [...document.querySelectorAll<HTMLElement>('[data-px]')]; let raf = 0
    const tick = () => { raf = 0; px.forEach(e => { const r = e.getBoundingClientRect(); if (r.bottom < -100 || r.top > innerHeight + 100) return; e.style.setProperty('--p', String(Math.max(-1.5, Math.min(1.5, (r.top + r.height / 2 - innerHeight / 2) / innerHeight))) ) }) }
    const on = () => { if (!raf) raf = requestAnimationFrame(tick) }
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { addEventListener('scroll', on, { passive: true }); on() }
    return () => { io.disconnect(); so.disconnect(); removeEventListener('scroll', on); cancelAnimationFrame(raf) }
  }, [])
}

/** Texto que entra palabra por palabra con desenfoque (mismo lenguaje que el Hero). */
export const Words = ({ text, base = 0 }: { text: string; base?: number }) => (
  <>{text.split(' ').map((w, i) => <span className="w" key={i} style={{ '--i': i + base } as CSSProperties}>{w}&nbsp;</span>)}</>
)

export const Brackets = () => <><i className="bk tl" /><i className="bk tr" /><i className="bk bl" /><i className="bk br" /></>

export function BracketButton({ href, children, onClick, ext }: { href: string; children: ReactNode; onClick?: (e: React.MouseEvent) => void; ext?: boolean }) {
  const mag = (e: React.PointerEvent<HTMLAnchorElement>) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--tx', (e.clientX - r.left - r.width / 2) * .18 + 'px'); e.currentTarget.style.setProperty('--ty', (e.clientY - r.top - r.height / 2) * .3 + 'px') }
  const rst = (e: React.PointerEvent<HTMLAnchorElement>) => { e.currentTarget.style.setProperty('--tx', '0px'); e.currentTarget.style.setProperty('--ty', '0px') }
  return <a className="brb" href={href} onClick={onClick} onPointerMove={mag} onPointerLeave={rst} {...(ext ? { target: '_blank', rel: 'noopener' } : {})}><Brackets /><span>{children}</span></a>
}

export const Label = ({ n, children }: { n?: string; children: ReactNode }) => <p className="lab rv">{n && <b>{n}</b>}{children}</p>

export const Win = ({ name, children }: { name: string; children: ReactNode }) => (
  <div className="win rv"><Brackets />
    <div className="wbar"><span>{name}</span><em>Demostración interactiva · datos ficticios · sin conexión a bases de datos reales</em></div>
    {children}
  </div>
)

export function StageLabel() {
  const [n, setN] = useState('NUBE')
  useEffect(() => { const f = (e: Event) => setN((e as CustomEvent).detail); addEventListener('stage', f); return () => removeEventListener('stage', f) }, [])
  return <div className="stage" aria-hidden="true"><i />{n}</div>
}
