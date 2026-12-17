import { useRef, useState } from 'react'
export default function Chart({ v, labels, fmt }: { v: number[]; labels: string[]; fmt: (n: number) => string }) {
  const [h, setH] = useState<number | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  const W = 800, H = 240, n = v.length, max = Math.max(...v) * 1.15
  const x = (i: number) => n === 1 ? W / 2 : i / (n - 1) * W, y = (d: number) => H - d / max * H
  const line = v.reduce((p, d, i) => i ? p + `C${(x(i - 1) + x(i)) / 2},${y(v[i - 1])} ${(x(i - 1) + x(i)) / 2},${y(d)} ${x(i)},${y(d)}` : `M${x(0)},${y(d)}`, '')
  const move = (e: React.PointerEvent) => { const r = ref.current!.getBoundingClientRect(); setH(Math.max(0, Math.min(n - 1, Math.round((e.clientX - r.left) / r.width * (n - 1))))) }
  return (
    <div className="chart" ref={ref} onPointerMove={move} onPointerLeave={() => setH(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label="Gráfica de demostración">
        {v.map((d, i) => <rect key={i} x={x(i) - W / n * .28} width={W / n * .56} y={y(d)} height={H - y(d)} className={i === h ? 'bar on' : 'bar'} />)}
        <path d={line + `L${W},${H}L0,${H}Z`} className="area" /><path d={line} className="ln2" vectorEffect="non-scaling-stroke" />
      </svg>
      {h !== null && <><i className="dot" style={{ left: x(h) / W * 100 + '%', top: y(v[h]) / H * 100 + '%' }} />
        <div className="tip" style={{ left: Math.min(80, Math.max(8, x(h) / W * 100)) + '%' }}><b>{fmt(v[h])}</b><span>{labels[h]}</span></div></>}
    </div>
  )
}
