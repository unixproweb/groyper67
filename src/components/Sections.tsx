import { CONFIG, type Project } from '../config'

function Row({ p }: { p: Project }) {
  const body = (<>
    <h3>{p.title}</h3>
    <div><p>{p.description}</p></div>
    <div><div className="tags">{p.tech.map(t => <span key={t}>{t}</span>)}</div><div className="ext">{p.url ? 'Ver proyecto' : 'En desarrollo'}</div></div>
  </>)
  return p.url ? <a className="row" href={p.url} target="_blank" rel="noopener">{body}</a> : <div className="row">{body}</div>
}

export default function Sections() {
  return (
    <main>
      <header id="top" />
      <section className="sec" id="identity"><div className="id-grid">
        <div>
          <h2>Creatividad, diseño y código en un mismo laboratorio.</h2>
          <p>GROYPER67 es una identidad digital en construcción: un espacio para explorar diseño, desarrollo web, tecnología e inteligencia artificial a través de experiencias interactivas.</p>
          <span className="note">Texto provisional · reemplázalo por tu presentación</span>
        </div>
        <div><ul className="disc">{['Creatividad','Diseño','Desarrollo web','Tecnología','Experimentación'].map(x => <li key={x}>{x}</li>)}</ul></div>
      </div></section>
      <section className="sec" id="work"><h2>Trabajo seleccionado</h2>{CONFIG.projects.map(p => <Row key={p.title} p={p} />)}</section>
      <section className="sec" id="lab"><h2>Digital Lab</h2><div className="lab">
        {CONFIG.lab.map(([n, d]) => (
          <div className="cell" key={n} onPointerMove={e => { const b = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--x', e.clientX - b.left + 'px'); e.currentTarget.style.setProperty('--y', e.clientY - b.top + 'px') }}>
            <div><h3>{n}</h3><p>{d}</p></div><small>Espacio libre</small>
          </div>))}
      </div></section>
      <section className="sec" id="contact">
        <div><h2>Entra a otra dimensión.</h2>
          <a className="mail" href={'mailto:' + CONFIG.email}>{CONFIG.email}</a>
          <ul className="soc">{CONFIG.socials.map(s => <li key={s.name}>{s.url ? <a href={s.url} target="_blank" rel="noopener">{s.name}</a> : <span title="Sin configurar">{s.name}</span>}</li>)}</ul>
        </div>
        <div className="foot"><span>GROYPER67 · Digital Frontier</span><a href="#top" onClick={e => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }) }}>Volver arriba</a></div>
      </section>
    </main>
  )
}
