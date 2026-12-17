// DATOS DE DEMOSTRACIÓN: todo es ficticio y local. No hay conexión a bases de datos reales.
export type Range = '7D' | '30D' | '90D' | '1A'
export type Metric = 'Ingresos' | 'Pedidos' | 'Conversión'
export const RANGES: Range[] = ['7D', '30D', '90D', '1A']
const N: Record<Range, number> = { '7D': 7, '30D': 30, '90D': 45, '1A': 12 }
const MES = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic']
export const mxn = (n: number) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(n)
export const num = (n: number) => new Intl.NumberFormat('es-MX').format(Math.round(n))
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0)
export function series(r: Range, m: Metric) {
  const n = N[r], k = m === 'Ingresos' ? 1 : m === 'Pedidos' ? 2 : 3
  const base = m === 'Ingresos' ? (r === '1A' ? 420000 : 14000) : m === 'Pedidos' ? (r === '1A' ? 1900 : 62) : 3.1
  const v = Array.from({ length: n }, (_, i) => Math.max(0, base * (1 + Math.sin(i * .7 + k) * .18 + Math.sin(i * 1.9 + k * 2) * .09 + i * .004)))
  return { v, labels: Array.from({ length: n }, (_, i) => r === '1A' ? MES[i] : `Día ${i + 1}`) }
}
const DELTA: Record<Range, number[]> = { '7D': [4.2, 2.1, 3.4, -0.6], '30D': [12.4, 8.1, 5.2, 1.3], '90D': [18.9, 11.7, 9.4, 2.2], '1A': [27.5, 19.3, 14.1, 3.8] }
export function kpis(r: Range) {
  const rev = sum(series(r, 'Ingresos').v), ord = sum(series(r, 'Pedidos').v), conv = sum(series(r, 'Conversión').v) / N[r], d = DELTA[r]
  return [{ l: 'Ventas totales', n: mxn(rev), d: d[0] }, { l: 'Pedidos', n: num(ord), d: d[1] }, { l: 'Clientes activos', n: num(ord * .62), d: d[2] }, { l: 'Conversión', n: conv.toFixed(1) + '%', d: d[3] }]
}
export const cats = (r: Range) => { const t = sum(series(r, 'Ingresos').v); return ([['Alimentos', .34], ['Bebidas', .24], ['Postres', .17], ['Combos', .15], ['Otros', .1]] as [string, number][]).map(([n, p]) => ({ n, v: t * p })) }
export const TX: [string, string, number, string, string][] = [['#10482','Marina S.',1280,'Pagado','Hoy'],['#10481','Luis R.',640,'Pagado','Hoy'],['#10480','Café del Valle',4120,'Pendiente','Ayer'],['#10479','Andrea P.',310,'Reembolsado','Ayer'],['#10478','Distribuidora Norte',8890,'Pagado','Hace 2 días'],['#10477','Jorge M.',455,'Pendiente','Hace 2 días']]
export const PRODUCTS: [string, number, number, number][] = [['Café en grano 1 kg',46,20,120],['Pan artesanal',12,25,80],['Leche 1 L',88,40,160],['Vasos 12 oz',9,30,200],['Jarabe de vainilla',34,10,60],['Servilletas (paq.)',140,50,300]]
export const IND: [string, number][] = [['Meta mensual', 78], ['Entregas a tiempo', 94], ['Satisfacción', 88]]

export type Status = 'Lead' | 'Activo' | 'En riesgo'
export const STEPS = ['Recibido', 'Preparando', 'En camino', 'Entregado']
const raw: [string, string, Status, number, string, string][] = [['Marina Solís','Panadería La Espiga','Activo',48200,'Ana','Hoy'],['Luis Rangel','Rangel & Hijos','Activo',31500,'Diego','Ayer'],['Andrea Paz','Studio Paz','Lead',0,'Ana','Hace 3 días'],['Jorge Medina','Medina Logística','En riesgo',22800,'Sofía','Hace 21 días'],['Camila Torres','Torres Eventos','Activo',64100,'Diego','Hoy'],['Iván Duarte','Duarte Taller','Lead',0,'Sofía','Hace 5 días'],['Paola Ríos','Ríos Nutrición','Activo',18900,'Ana','Hace 2 días'],['Héctor Luna','Luna Muebles','En riesgo',12400,'Diego','Hace 34 días']]
const ACT = ['Cotización enviada', 'Llamada de seguimiento', 'Pedido confirmado', 'Reunión agendada']
export const customers = raw.map(([name, co, status, value, owner, last], i) => ({
  id: i, name, co, status, value, owner, last,
  orders: status === 'Lead' ? [] : [{ id: '#' + (1040 + i * 7), total: 1800 + i * 950, step: i % 4 }, { id: '#' + (1012 + i * 5), total: 920 + i * 410, step: 3 }],
  act: [0, 1, 2].map(k => ({ t: ['Hoy', 'Hace 3 días', 'Hace 1 semana'][k], x: ACT[(i + k) % 4] })),
}))
export const STAGES = ['Lead', 'Contacto', 'Propuesta', 'Cierre']
export const DEALS0 = [['Sitio web + menú',18000,0],['Sistema de inventario',54000,1],['CRM a la medida',72000,2],['Rediseño de sitio',26000,0],['Tarjetas NFC (50)',9500,3],['Panel de ventas',41000,1],['Menú digital',7800,2],['Integración de pagos',15500,1]].map(([n, a, s], i) => ({ id: i, n: n as string, a: a as number, s: s as number }))

export type Order = { id: string; total: number; step: number; cid: number; name: string; co: string }
export const ALL_ORDERS: Order[] = customers.flatMap(c => c.orders.map(o => ({ ...o, cid: c.id, name: c.name, co: c.co })))
