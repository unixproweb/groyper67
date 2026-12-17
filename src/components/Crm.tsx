import { useState } from 'react'
import { ALL_ORDERS, DEALS0, STAGES, STEPS, customers, mxn, type Status } from '../demo'

const VIEWS = ['Clientes', 'Pipeline', 'Pedidos', 'Reportes'] as const
const FILTERS: ('Todos' | Status)[] = ['Todos', 'Lead', 'Activo', 'En riesgo']
const SC: Record<string, string> = { Lead: 'bl', Activo: 'ok', 'En riesgo': 'wa' }

export default function Crm() {
  const [view, setView] = useState<typeof VIEWS[number]>('Clientes')
  const [q, setQ] = useState('')
  const [f, setF] = useState<typeof FILTERS[number]>('Todos')
  const [sel, setSel] = useState(0)
  const [deals, setDeals] = useState(DEALS0)
  const [orders, setOrders] = useState(ALL_ORDERS)
  const list = customers.filter(c => (f === 'Todos' || c.status === f) && (c.name + c.co).toLowerCase().includes(q.toLowerCase()))
  const cur = customers[sel]
  const owners = ['Ana', 'Diego', 'Sofía'].map(o => ({ o, v: customers.filter(c => c.owner === o).reduce((a, c) => a + c.value, 0) }))
  const mo = Math.max(...owners.map(x => x.v))
  const open = deals.filter(d => d.s < 3).reduce((a, d) => a + d.a, 0)
  return (
    <div className="crm">
      <aside className="cside"><b>Pulse CRM</b>{VIEWS.map(v => <button key={v} className={'nv' + (v === view ? ' on' : '')} onClick={() => setView(v)}>{v}</button>)}</aside>
      <div className="cmain">
        <div className="top"><h3>{view}</h3>{view === 'Clientes' && <input className="srch" placeholder="Buscar cliente o empresa" aria-label="Buscar cliente" value={q} onChange={e => setQ(e.target.value)} />}</div>
        {view === 'Clientes' && <div className="split">
          <div><div className="chips">{FILTERS.map(x => <button key={x} className={'chip' + (x === f ? ' on' : '')} onClick={() => setF(x)}>{x}</button>)}</div>
            <div className="scr"><table className="tb"><thead><tr><th>Cliente</th><th>Estado</th><th>Valor</th><th>Último contacto</th></tr></thead><tbody>
              {list.map(c => <tr key={c.id} className={c.id === sel ? 'sel' : ''} onClick={() => setSel(c.id)} tabIndex={0} onKeyDown={e => e.key === 'Enter' && setSel(c.id)}><td>{c.name}<small>{c.co}</small></td><td><span className={'st ' + SC[c.status]}>{c.status}</span></td><td>{c.value ? mxn(c.value) : '—'}</td><td>{c.last}</td></tr>)}
              {!list.length && <tr><td colSpan={4}>Sin resultados</td></tr>}</tbody></table></div></div>
          <aside className="det">
            <div className="av">{cur.name.split(' ').map(w => w[0]).join('')}</div><h4>{cur.name}</h4><p>{cur.co} · responsable {cur.owner}</p><span className={'st ' + SC[cur.status]}>{cur.status}</span>
            <div className="l">Pedidos</div>{orders.filter(o => o.cid === cur.id).length ? orders.filter(o => o.cid === cur.id).map(o => <div className="ord" key={o.id}><div><b>{o.id}</b><span>{mxn(o.total)}</span></div><div className="trk">{STEPS.map((s, i) => <em key={s} className={i <= o.step ? 'on' : ''} title={s} />)}</div><small>{STEPS[o.step]}</small></div>) : <p>Sin pedidos todavía.</p>}
            <div className="l">Actividad</div><ul className="act">{cur.act.map((a, i) => <li key={i}><b>{a.x}</b><span>{a.t}</span></li>)}</ul>
          </aside></div>}
        {view === 'Pipeline' && <div className="kan">{STAGES.map((st, si) => <div className="col" key={st}><div className="l">{st} · {mxn(deals.filter(d => d.s === si).reduce((a, d) => a + d.a, 0))}</div>
          {deals.filter(d => d.s === si).map(d => <div className="deal" key={d.id}><b>{d.n}</b><span>{mxn(d.a)}</span>{si < 3 && <button onClick={() => setDeals(ds => ds.map(x => x.id === d.id ? { ...x, s: si + 1 } : x))} aria-label={'Avanzar ' + d.n}>Avanzar</button>}</div>)}</div>)}</div>}
        {view === 'Pedidos' && <div className="card2"><div className="l">Gestión de pedidos</div><div className="scr"><table className="tb"><thead><tr><th>Pedido</th><th>Cliente</th><th>Total</th><th>Estado</th><th></th></tr></thead><tbody>
          {orders.map(o => <tr key={o.id}><td>{o.id}</td><td>{o.name}<small>{o.co}</small></td><td>{mxn(o.total)}</td><td><div className="trk">{STEPS.map((s, i) => <em key={s} className={i <= o.step ? 'on' : ''} title={s} />)}</div><small>{STEPS[o.step]}</small></td>
            <td>{o.step < 3 ? <button className="mini" onClick={() => setOrders(os => os.map(x => x.id === o.id ? { ...x, step: x.step + 1 } : x))} aria-label={'Avanzar pedido ' + o.id}>Avanzar</button> : <span className="st ok">Entregado</span>}</td></tr>)}</tbody></table></div></div>}
        {view === 'Reportes' && <><div className="kp3">{[['Pipeline abierto', mxn(open)], ['Tasa de cierre', Math.round(deals.filter(d => d.s === 3).length / deals.length * 100) + '%'], ['Leads', String(customers.filter(c => c.status === 'Lead').length)]].map(([l, n]) => <div className="cc" key={l}><div className="l">{l}</div><div className="n">{n}</div></div>)}</div>
          <div className="g2"><div className="cc"><div className="l">Embudo de ventas</div>{STAGES.map((st, si) => { const n = deals.filter(d => d.s >= si).length; return <div className="ind" key={st}><span>{st}</span><b>{n}</b><i><u style={{ width: n / deals.length * 100 + '%' }} /></i></div> })}</div>
          <div className="cc"><div className="l">Valor por responsable</div>{owners.map(x => <div className="ind" key={x.o}><span>{x.o}</span><b>{mxn(x.v)}</b><i><u style={{ width: x.v / mo * 100 + '%' }} /></i></div>)}</div></div></>}
      </div>
    </div>
  )
}
