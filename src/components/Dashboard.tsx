import { useMemo, useState } from 'react'
import Chart from './Chart'
import { RANGES, IND, PRODUCTS, TX, cats, customers, kpis, mxn, num, series, type Range, type Metric } from '../demo'

const VIEWS = ['Resumen', 'Ventas', 'Clientes', 'Inventario'] as const
const METRICS: Metric[] = ['Ingresos', 'Pedidos', 'Conversión']
const ST: Record<string, string> = { Pagado: 'ok', Pendiente: 'wa', Reembolsado: 'er' }

export default function Dashboard() {
  const [view, setView] = useState<typeof VIEWS[number]>('Resumen')
  const [r, setR] = useState<Range>('30D')
  const [m, setM] = useState<Metric>('Ingresos')
  const [q, setQ] = useState('')
  const k = useMemo(() => kpis(r), [r]), s = useMemo(() => series(r, m), [r, m]), c = useMemo(() => cats(r), [r])
  const f = (n: number) => m === 'Ingresos' ? mxn(n) : m === 'Pedidos' ? num(n) : n.toFixed(1) + '%'
  const tx = TX.filter(t => (t[0] + t[1]).toLowerCase().includes(q.toLowerCase()))
  const table = (
    <div className="card2"><div className="l">Transacciones recientes</div><div className="scr"><table className="tb"><thead><tr><th>Pedido</th><th>Cliente</th><th>Monto</th><th>Estado</th><th>Fecha</th></tr></thead>
      <tbody>{tx.map(t => <tr key={t[0]}><td>{t[0]}</td><td>{t[1]}</td><td>{mxn(t[2])}</td><td><span className={'st ' + ST[t[3]]}>{t[3]}</span></td><td>{t[4]}</td></tr>)}{!tx.length && <tr><td colSpan={5}>Sin resultados</td></tr>}</tbody></table></div></div>
  )
  const maxC = Math.max(...c.map(x => x.v))
  return (
    <div className="dash">
      <aside className="dside"><b>Atlas BI</b>{VIEWS.map(v => <button key={v} className={'nv' + (v === view ? ' on' : '')} onClick={() => setView(v)}>{v}</button>)}</aside>
      <div className="dmain">
        <div className="top"><h3>{view}</h3>
          <input className="srch" placeholder="Buscar pedido o cliente" aria-label="Buscar" value={q} onChange={e => setQ(e.target.value)} />
          <div className="pills" role="group" aria-label="Rango de fechas">{RANGES.map(x => <button key={x} className={x === r ? 'on' : ''} onClick={() => setR(x)}>{x}</button>)}</div></div>
        {view === 'Resumen' && <>
          <div className="kp">{k.map(x => <div className="card2" key={x.l}><div className="l">{x.l}</div><div className="n">{x.n}</div><span className={'dl ' + (x.d >= 0 ? 'up' : 'dn')}>{x.d >= 0 ? '+' : ''}{x.d}%</span></div>)}</div>
          <div className="g2">
            <div className="card2"><div className="pills">{METRICS.map(x => <button key={x} className={x === m ? 'on' : ''} onClick={() => setM(x)}>{x}</button>)}</div><Chart v={s.v} labels={s.labels} fmt={f} /></div>
            <div className="card2"><div className="l">Indicadores de rendimiento</div>{IND.map(([n, p]) => <div className="ind" key={n}><span>{n}</span><b>{p}%</b><i><u style={{ width: p + '%' }} /></i></div>)}</div>
          </div>{table}</>}
        {view === 'Ventas' && <div className="g2"><div className="card2"><div className="l">Ventas por categoría · {r}</div>{c.map(x => <div className="ind" key={x.n}><span>{x.n}</span><b>{mxn(x.v)}</b><i><u style={{ width: x.v / maxC * 100 + '%' }} /></i></div>)}</div>{table}</div>}
        {view === 'Clientes' && <div className="g2"><div className="card2"><div className="l">Clientes por valor</div>{[...customers].filter(x => x.value).sort((a, b) => b.value - a.value).map(x => <div className="ind" key={x.id}><span>{x.name}</span><b>{mxn(x.value)}</b><i><u style={{ width: x.value / 64100 * 100 + '%' }} /></i></div>)}</div>
          <div className="card2"><div className="l">Resumen de clientes</div>{(['Activo', 'Lead', 'En riesgo'] as const).map(st => <div className="ind" key={st}><span>{st}</span><b>{customers.filter(x => x.status === st).length}</b><i><u style={{ width: customers.filter(x => x.status === st).length / customers.length * 100 + '%' }} /></i></div>)}</div></div>}
        {view === 'Inventario' && <div className="card2"><div className="l">Inventario</div><div className="scr"><table className="tb"><thead><tr><th>Producto</th><th>Existencias</th><th>Nivel</th><th>Estado</th></tr></thead><tbody>
          {PRODUCTS.map(([n, st, ro, mx]) => <tr key={n}><td>{n}</td><td>{st}</td><td><div className="ind"><i><u style={{ width: st / mx * 100 + '%' }} /></i></div></td><td><span className={'st ' + (st <= ro ? 'wa' : 'ok')}>{st <= ro ? 'Reordenar' : 'En stock'}</span></td></tr>)}</tbody></table></div></div>}
      </div>
    </div>
  )
}
