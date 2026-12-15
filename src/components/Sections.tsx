import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { CONFIG, type Project } from '../config'

const host = (u?: string) => { try { return new URL(u!).hostname } catch { return '' } }

function fitAll(root: HTMLElement) { // cada línea ocupa el ancho de su caja; si no cabe en alto, se reduce
  root.querySelectorAll<HTMLElement>('.thumb').forEach(th => {
    const st = th.firstElementChild as HTMLElement, W = st.clientWidth, H = th.clientHeight - 24
    if (!W) return
    const ls = st.querySelectorAll<HTMLElement>('.ln')
    ls.forEach(l => { l.style.fontSize = '100px'; const w = (l.firstElementChild as HTMLElement).offsetWidth; if (w) l.style.fontSize = (60 * W / w) + 'px' })
    const h = st.offsetHeight
    if (h > H && h) ls.forEach(l => { l.style.fontSize = (parseFloat(l.style.fontSize) * H / h) + 'px' })
  })
}

function useReveal(dep?: unknown) { // las tarjetas entran con el mismo efecto de desenfoque del hero
  useEffect(() => {
    const io = new IntersectionObserver(en => en.forEach(x => { if (x.isIntersecting) x.target.classList.add('in') }), { threshold: .25 })
    document.querySelectorAll('.card:not(.in)').forEach(c => io.observe(c))
    return () => io.disconnect()
  }, [dep])
}

const Meta = ({ l, r }: { l: string; r: string }) => <div className="meta"><span>{l}</span><span>{r}</span></div>

function ProjectCard({ p }: { p: Project }) {
  const stack = <div className="stack">{(p.lines ?? p.title.split(' ')).map(w => <span className="ln" key={w}><i>{[...w].map((ch, k) => <b key={k} style={{ '--i': k } as CSSProperties}>{ch}</b>)}</i></span>)}</div>
  return (
    <div className="card">
      {p.url ? <a className="thumb" href={p.url} target="_blank" rel="noopener">{stack}</a> : <div className="thumb">{stack}</div>}
      <Meta l={p.title + '\n' + p.description} r={p.url ? host(p.url) + '\nAbrir' : 'En desarrollo'} />
    </div>
  )
}

function Work() {
  const root = useRef<HTMLDivElement>(null)
  const tags = ['Todos', ...Array.from(new Set(CONFIG.projects.flatMap(p => p.tags ?? [])))]
  const [tag, setTag] = useState('Todos')
  useReveal(tag)
  useEffect(() => {
    const f = () => root.current && fitAll(root.current)
    f(); document.fonts?.ready.then(f); addEventListener('resize', f); return () => removeEventListener('resize', f)
  }, [tag])
  return (
    <section className="sec" id="work"><div className="ax">
      <div className="ax-l" ref={root}>
        <h2 className="mh">Trabajo seleccionado</h2>
        <div className="chips">{tags.map(t => <button key={t} type="button" className={'chip' + (t === tag ? ' on' : '')} onClick={() => setTag(t)}>{t}</button>)}</div>
        {CONFIG.projects.filter(p => tag === 'Todos' || p.tags?.includes(tag)).map(p => <ProjectCard key={tag + p.title} p={p} />)}
      </div>
      <div className="ax-r"><div className="blk"><h2 className="mh">[work]</h2><p>Proyectos publicados, cada uno con su propio sitio. Filtra por categoría y abre la tarjeta para visitarlo.</p></div></div>
    </div></section>
  )
}

export default function Sections() {
  useReveal()
  return (
    <main>
      <header id="top" />
      <section className="sec" id="identity"><div className="ax">
        <div className="ax-l"><h2 className="mh">Identity</h2><div className="chips">{['Creatividad','Diseño','Desarrollo web','Tecnología','Experimentación'].map(x => <span className="chip" key={x}>{x}</span>)}</div></div>
        <div className="ax-r"><div className="blk"><h2 className="mh">[info]</h2><p>GROYPER67 es una identidad digital en construcción: un espacio para explorar diseño, desarrollo web, tecnología e inteligencia artificial a través de experiencias interactivas.</p><span className="note">Texto provisional · reemplázalo por tu presentación</span></div></div>
      </div></section>
      <Work />
      <section className="sec" id="lab"><div className="ax">
        <div className="ax-l"><h2 className="mh">Digital Lab</h2>{CONFIG.lab.map(([n, d]) => <div className="card" key={n}><Meta l={n + '\n' + d} r="Espacio libre" /></div>)}</div>
        <div className="ax-r"><div className="blk"><h2 className="mh">[exploring]</h2><ul>{CONFIG.lab.map(([n]) => <li key={n}>{n}</li>)}</ul></div></div>
      </div></section>
      <section className="sec" id="contact">
        <div className="ax"><div className="ax-l" /><div className="ax-r"><div className="blk"><h2 className="mh">[connect]</h2><p>Entra a otra dimensión.</p>
          <a href={'mailto:' + CONFIG.email}>{CONFIG.email}</a>
          {CONFIG.socials.map(s => s.url ? <a key={s.name} href={s.url} target="_blank" rel="noopener">{s.name}</a> : <span key={s.name}>{s.name}</span>)}
        </div></div></div>
        <div className="foot"><span>GROYPER67 · Digital Frontier</span><a href="#top" onClick={e => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }) }}>Volver arriba</a></div>
      </section>
    </main>
  )
}
