import { useEffect, type ReactNode } from 'react'
import { CONFIG } from '../config'
import Dashboard from './Dashboard'
import Crm from './Crm'

function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver(en => en.forEach(x => { if (x.isIntersecting) x.target.classList.add('in') }), { threshold: .12 })
    document.querySelectorAll('.rv').forEach(e => io.observe(e)); return () => io.disconnect()
  }, [])
}
const Head = ({ k, h, p }: { k: string; h: string; p?: ReactNode }) => <div className="rv"><p className="kick">{k}</p><h2 className="hd">{h}</h2>{p && <p className="lead">{p}</p>}</div>

export default function Sections() {
  useReveal()
  return (
    <main>
      <header id="top" />
      <div id="identity">
        <section className="s"><div className="wrap">
          <p className="kick rv">01 — Manifesto</p>
          <p className="man rv">Un estudio digital independiente que diseña sitios web y <span>construye software para negocios.</span></p>
        </div></section>
        <section className="s bg"><div className="wrap"><Head k="02 — What we build" h="Sistemas, no solo páginas." />
          <div className="rows">{CONFIG.build.map(([t, d], i) => <div className="row rv" key={t}><span className="ix">0{i + 1}</span><h3>{t}</h3><p>{d}</p></div>)}</div></div></section>
      </div>
      <section className="s" id="work"><div className="wrap"><Head k="03 — Selected work" h="Trabajo seleccionado." />
        <div className="rows">{CONFIG.projects.map((p, i) => {
          const body = <><span className="ix">0{i + 1}</span><h3>{p.title}</h3><p>{p.note}{p.url && <b> ↗</b>}</p></>
          return p.url ? <a className="row rv lk" key={p.title} href={p.url} target="_blank" rel="noopener">{body}</a> : <div className="row rv" key={p.title}>{body}</div>
        })}</div></div></section>
      <div id="lab">
        <section className="s bg"><div className="wrap">
          <Head k="04 — Dashboards" h="Clarity through data." p="Paneles de negocio que convierten ventas, pedidos e inventario en decisiones. Explora esta demostración." />
          <div className="win rv"><span className="demo">Datos de demostración</span><Dashboard /></div></div></section>
        <section className="s bg"><div className="wrap">
          <Head k="05 — CRM" h="Every interaction. One system." p="Clientes, prospectos, pipeline y pedidos en un solo lugar. Busca, filtra y mueve oportunidades." />
          <div className="win rv"><span className="demo">Datos de demostración</span><Crm /></div></div></section>
      </div>
      <div id="contact">
        <section className="s bg"><div className="wrap"><Head k="06 — About" h="GROYPER67." p="Estudio digital independiente: sitios web, menús digitales, tarjetas NFC, sistemas de gestión y CRM." />
          <span className="note">Texto provisional · reemplázalo por tu presentación</span></div></section>
        <section className="s bg fin"><div className="wrap"><p className="kick rv">07 — Contact</p>
          <a className="mail rv" href={'mailto:' + CONFIG.email}>{CONFIG.email}</a>
          <ul className="soc">{CONFIG.socials.map(s => <li key={s.name}>{s.url ? <a href={s.url} target="_blank" rel="noopener">{s.name}</a> : <span>{s.name}</span>}</li>)}</ul>
          <div className="foot"><span>GROYPER67 · Digital Frontier</span><a href="#top" onClick={e => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }) }}>Volver arriba</a></div></div></section>
      </div>
    </main>
  )
}
