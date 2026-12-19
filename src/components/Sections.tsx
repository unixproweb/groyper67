import { useEffect, useState } from 'react'
import { CONFIG, SUPABASE } from '../config'
import Dashboard from './Dashboard'
import Crm from './Crm'
import WaveField from './WaveField'
import SpecimenWork from './SpecimenWork'
import { store } from '../store'
import { BracketButton, Label, Win, Words, useReveal } from './ui'

const go = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }) }

const SLIDES: [string, string, string][] = [
  ['Sitios que se ven bien,', 'sistemas que trabajan', ' para tu negocio.'],
  ['Menús digitales, tarjetas NFC,', 'sistemas de gestión y CRM', ' para operar y medir un negocio.'],
  ['Experiencias', 'interactivas y en 3D', ' que reaccionan a quien las usa.'],
]
function Manifesto() {
  const [i, setI] = useState(0)
  useEffect(() => { if (store.reduce) return; const t = setInterval(() => setI(x => (x + 1) % SLIDES.length), 6500); return () => clearInterval(t) }, [i])
  const [a, b, c] = SLIDES[i]
  return (
    <section className="man" id="manifesto">
      <WaveField />
      <div className="wrap mtop"><Label n="01">Manifesto</Label><p className="lab rv r">Estudio digital independiente</p></div>
      <div className="wrap mmid">
        <div className="mslide" aria-live="polite">
          <p className="mtxt" key={i} data-px>{a} <u>{b}</u>{c}</p>
          <div className="mdots" role="group" aria-label="Frases del manifiesto">{SLIDES.map((_, k) => <button key={k} className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={'Frase ' + (k + 1)} />)}</div>
        </div>
      </div>
      <div className="wrap mfoot rv">
        <p>GROYPER67 · Digital Frontier — sitios web, menús digitales, tarjetas NFC, sistemas de gestión y CRM.</p>
        <BracketButton href="#work" onClick={go('work')}>Ver trabajo</BracketButton>
      </div>
    </section>
  )
}

function Capabilities() {
  const glow = (e: React.PointerEvent<HTMLDivElement>) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--mx', e.clientX - r.left + 'px'); e.currentTarget.style.setProperty('--my', e.clientY - r.top + 'px') }
  return (
    <section className="cap">
      <div className="wrap">
        <Label n="02">Qué construimos</Label>
        <h2 className="hd rv" data-px><Words text="Sistemas, no solo páginas." /></h2>
        <div className="cells">
          {CONFIG.build.map(([t, d, tag]) => (
            <div className="cell rv" key={t} onPointerMove={glow}>
              <span className="tag">{tag}</span><h3>{t}</h3><p>{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Lab() {
  return (
    <>
      <section className="lb">
        <div className="wrap">
          <Label n="04">Dashboard</Label>
          <h2 className="hd rv" data-px><Words text="Claridad a través de los datos." /></h2>
          <p className="lead rv">Ventas, pedidos, clientes e inventario en un solo panel. Explora la demostración: cambia el rango, la métrica y las vistas.</p>
          <Win name="Atlas BI"><Dashboard /></Win>
        </div>
      </section>
      <section className="lb">
        <div className="wrap">
          <Label n="05">CRM</Label>
          <h2 className="hd rv" data-px><Words text="Cada interacción, un solo sistema." /></h2>
          <p className="lead rv">Clientes, prospectos, pipeline y pedidos. Busca, filtra, abre un perfil y mueve oportunidades.</p>
          <Win name="Pulse CRM"><Crm /></Win>
        </div>
      </section>
    </>
  )
}


const TOPICS = ['un sitio web', 'un menú digital', 'tarjetas NFC', 'un sistema de gestión', 'un CRM']
function Fld({ v, set, ph, label, type = 'text' }: { v: string; set: (s: string) => void; ph: string; label: string; type?: string }) {
  return <span className="fld" data-v={v || ph}><input value={v} onChange={e => set(e.target.value)} placeholder={ph} aria-label={label} type={type} autoComplete="off" /></span>
}
function ContactForm() {
  const [n, setN] = useState(''), [c, setC] = useState(''), [t, setT] = useState(''), [m, setM] = useState(''), [x, setX] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false), [ok, setOk] = useState(false), [hp, setHp] = useState('')
  const send = async (e: React.SyntheticEvent) => {
    e.preventDefault()
    if (busy) return
    if (!n.trim() || !/^\S+@\S+\.\S+$/.test(m.trim())) { setMsg('Escribe tu nombre y un correo válido.'); return }
    if (hp) { setOk(true); setMsg('¡Gracias! Recibí tu mensaje.'); return } // honeypot: los bots llenan este campo oculto
    setBusy(true); setMsg('Enviando…')
    const row = { name: n.trim(), city: c.trim() || null, topic: t.trim() || null, email: m.trim(), message: x.trim() || null }
    const toDb = fetch(`${SUPABASE.url}/rest/v1/${SUPABASE.table}`, { method: 'POST', headers: { apikey: SUPABASE.key, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(row) }).then(r => { if (!r.ok) throw new Error('db') })
    const toMail = fetch(`https://formsubmit.co/ajax/${CONFIG.email}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ _subject: `Contacto desde groyper67.com — ${row.name}`, _captcha: 'false', _template: 'table', _replyto: row.email, Nombre: row.name, Ciudad: row.city ?? '', Tema: row.topic ?? '', Correo: row.email, Mensaje: row.message ?? '' }) }).then(r => { if (!r.ok) throw new Error('mail') })
    const [a, b] = await Promise.allSettled([toDb, toMail])
    setBusy(false)
    if (a.status === 'fulfilled' || b.status === 'fulfilled') { setOk(true); setMsg('¡Mensaje enviado! Te responderé al correo que dejaste.'); setN(''); setC(''); setT(''); setM(''); setX('') }
    else setMsg('No se pudo enviar. Inténtalo de nuevo o escríbeme a ' + CONFIG.email + '.')
  }
  return (
    <form className="cform rv" onSubmit={send} noValidate>
      <p className="lab"><b>[A]</b>Cuéntame quién eres</p>
      <p className="mad">Hola GROYPER67, mi nombre es <Fld v={n} set={setN} ph="tu nombre" label="Tu nombre" /> y te escribo desde <Fld v={c} set={setC} ph="tu ciudad" label="Tu ciudad" /> sobre <Fld v={t} set={setT} ph="un proyecto" label="Tema" /> — respóndeme a <Fld v={m} set={setM} ph="tu correo" label="Tu correo" type="email" />.</p>
      <div className="chips tp">{TOPICS.map(k => <button type="button" key={k} className={'chip' + (t === k ? ' on' : '')} onClick={() => setT(k)}>{k}</button>)}</div>
      <label className="lab" htmlFor="more"><b>[B]</b>Cuéntame más (opcional)</label>
      <textarea id="more" value={x} onChange={e => setX(e.target.value)} placeholder="Idea, alcance, fechas, lo que ayude a entender el proyecto." rows={4} />
      <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={hp} onChange={e => setHp(e.target.value)} name="website" />
      <div className="frow"><BracketButton href="#" onClick={send}>{busy ? 'Enviando…' : ok ? 'Enviar otro' : 'Enviar mensaje'}</BracketButton><span className="fmsg" role="status">{msg}</span></div>
    </form>
  )
}

function Closing() {
  return (
    <>
      <section className="abt">
        <div className="wrap">
          <Label n="06">Estudio</Label>
          <p className="stmt rv" data-px><Words text="Hacemos que lo digital funcione para el negocio, y que además se vea como debe." /></p>
          <span className="note rv">Texto provisional · reemplázalo por tu presentación</span>
        </div>
      </section>
      <section className="cnt" id="contactbox">
        <div className="wrap">
          <Label n="07">Contacto</Label>
          <ContactForm />
          <a className="mail rv" data-px href={'mailto:' + CONFIG.email}>{CONFIG.email}</a>
          <div className="crow rv">
            <ul className="soc">{CONFIG.socials.map(s => <li key={s.name}>{s.url ? <a href={s.url} target="_blank" rel="noopener">{s.name}</a> : <span>{s.name}</span>}</li>)}</ul>
            <BracketButton href={'mailto:' + CONFIG.email}>Escribir</BracketButton>
          </div>
          <div className="foot"><span>GROYPER67 · Digital Frontier</span>
            <a href="#top" onClick={e => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }) }}>Volver arriba ↑</a></div>
        </div>
      </section>
    </>
  )
}

export default function Sections() {
  useReveal()
  return (
    <main>
      <header id="top" />
      <div id="identity"><Manifesto /><Capabilities /></div>
      <SpecimenWork />
      <div id="lab"><Lab /></div>
      <div id="contact"><Closing /></div>
    </main>
  )
}
