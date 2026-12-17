import { useEffect, type CSSProperties, type ReactNode } from 'react'

export function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver(en => en.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target) } }), { threshold: .15 })
    document.querySelectorAll('.rv').forEach(e => io.observe(e))
    return () => io.disconnect()
  }, [])
}

/** Texto que entra palabra por palabra con desenfoque (mismo lenguaje que el Hero). */
export const Words = ({ text, base = 0 }: { text: string; base?: number }) => (
  <>{text.split(' ').map((w, i) => <span className="w" key={i} style={{ '--i': i + base } as CSSProperties}>{w}&nbsp;</span>)}</>
)

export const Brackets = () => <><i className="bk tl" /><i className="bk tr" /><i className="bk bl" /><i className="bk br" /></>

export function BracketButton({ href, children, onClick, ext }: { href: string; children: ReactNode; onClick?: (e: React.MouseEvent) => void; ext?: boolean }) {
  return <a className="brb" href={href} onClick={onClick} {...(ext ? { target: '_blank', rel: 'noopener' } : {})}><Brackets /><span>{children}</span></a>
}

export const Label = ({ n, children }: { n?: string; children: ReactNode }) => <p className="lab rv">{n && <b>{n}</b>}{children}</p>

export const Win = ({ name, children }: { name: string; children: ReactNode }) => (
  <div className="win rv"><Brackets />
    <div className="wbar"><span>{name}</span><em>Demostración interactiva · datos ficticios · sin conexión a bases de datos reales</em></div>
    {children}
  </div>
)
