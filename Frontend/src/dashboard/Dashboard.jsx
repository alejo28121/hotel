import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { motion, MotionConfig, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, RefreshCw, Search } from 'lucide-react'
import Brand from '../components/Layout/Brand'
import { useAdminSession } from '../hooks/useAdminSession'
import { apiFetch } from '../services/api'
import { formatDay, formatPrice } from '../services/booking'
import './dashboard.css'

const dateFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Bogota' })
const weekday = new Intl.DateTimeFormat('es-CO', { weekday: 'short', timeZone: 'UTC' })
const statuses = { CONFIRMED: 'Confirmada', CANCELLED: 'Cancelada' }
const pageSize = 10

function ArrivalChart({ reservations, today }) {
  const reduced = useReducedMotion()
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today + 'T12:00:00Z')
    date.setUTCDate(date.getUTCDate() + index)
    const key = date.toISOString().slice(0, 10)
    return { key, label: weekday.format(date), count: reservations.filter(r => r.arrival === key).length }
  })
  const peak = Math.max(1, ...days.map(day => day.count))
  return <section className="desk-chart" aria-labelledby="arrivals-title">
    <h2 id="arrivals-title">Próximas llegadas</h2>
    <p>{formatDay(today)} – {formatDay(days[6].key)}</p>
    <ul>{days.map(day => <li key={day.key} aria-label={formatDay(day.key) + ': ' + day.count + ' llegadas'}>
      <span>{day.count}</span>
      <div className="desk-track"><motion.i initial={false} animate={{ height: (100 * day.count / peak) + '%' }} transition={{ duration: reduced ? 0 : 0.35 }} /></div>
      <small>{day.label}</small>
    </li>)}</ul>
  </section>
}

function Reception({ token }) {
  const [rows, setRows] = useState([])
  const [phase, setPhase] = useState('loading')
  const [revision, setRevision] = useState(0)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(0)
  const reduced = useReducedMotion()
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const response = await apiFetch('/dashboard/reservations', {
          signal: controller.signal, headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' },
        })
        if (!response.ok) throw new Error(String(response.status))
        const data = await response.json()
        if (!Array.isArray(data)) throw new Error('INVALID_RESPONSE')
        if (!controller.signal.aborted) { setRows(data); setPhase('ready') }
      } catch (error) {
        if (!controller.signal.aborted) setPhase(['401','403'].includes(error.message) ? 'denied' : 'error')
      }
    }
    load()
    return () => controller.abort()
  }, [token, revision])

  const today = dateFormat.format(new Date())
  const confirmed = rows.filter(r => r.status === 'CONFIRMED')
  const metrics = [
    ['Reservas confirmadas', confirmed.length],
    ['Llegadas hoy', confirmed.filter(r => r.arrival === today).length],
    ['Valor de reservas confirmadas', formatPrice(confirmed.reduce((sum, r) => sum + r.totalCop, 0)) + ' COP'],
  ]
  const term = query.trim().toLocaleLowerCase('es')
  const filtered = rows.filter(r => (!status || r.status === status) &&
    [r.guestName, r.roomNumber, r.reference].some(value => value.toLocaleLowerCase('es').includes(term)))
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const current = Math.min(page, pages - 1)
  const visible = filtered.slice(current * pageSize, (current + 1) * pageSize)
  function refresh() { setPhase('loading'); setRevision(value => value + 1) }

  return <div className="desk">
    <header className="desk-header"><div className="shell"><Brand /><Link to="/">Ver hotel <ArrowUpRight size={16}/></Link></div></header>
    <main className="shell desk-main">
      <div className="desk-heading"><div><p className="overline"><span/>Administración</p><h1>Recepción</h1></div>
        <button type="button" className="button" disabled={phase === 'loading'} onClick={refresh}><RefreshCw size={16}/>Actualizar</button>
      </div>
      {phase === 'loading' && <p role="status">Consultando reservas…</p>}
      {phase === 'denied' && <p role="alert">Tu cuenta no tiene acceso a las reservas.</p>}
      {phase === 'error' && <p role="alert">No se pudieron cargar las reservas. Pulsa Actualizar para volver a intentar.</p>}
      {phase === 'ready' && <>
        <div className="desk-summary"><dl>{metrics.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
          <ArrivalChart reservations={confirmed} today={today}/></div>
        <section className="desk-bookings"><div className="desk-tools"><h2>Reservas</h2>
          <label className="desk-search"><Search size={16}/><input aria-label="Buscar por huésped, habitación o referencia" placeholder="Huésped, habitación o referencia" value={query} onChange={e => { setQuery(e.target.value); setPage(0) }}/></label>
          <select aria-label="Filtrar por estado" value={status} onChange={e => { setStatus(e.target.value); setPage(0) }}>
            <option value="">Todos los estados</option>{Object.entries(statuses).map(([key,label]) => <option key={key} value={key}>{label}</option>)}
          </select></div>
          {visible.length ? <div className="desk-scroll" tabIndex={0} aria-label="Tabla de reservas"><table><thead><tr>
            {['Huésped y referencia','Habitación','Llegada','Salida','Total COP','Estado'].map(title => <th scope="col" key={title}>{title}</th>)}
          </tr></thead><tbody>{visible.map(r => <motion.tr key={r.reference} initial={{ opacity: reduced ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
            <td><strong>{r.guestName}</strong><small>{r.reference}</small></td><td>{r.roomNumber}</td>
            <td>{formatDay(r.arrival)}</td><td>{formatDay(r.departure)}</td><td>{formatPrice(r.totalCop)}</td>
            <td><span className={'desk-status ' + (r.status === 'CANCELLED' ? 'cancelled' : '')}>{statuses[r.status] || r.status}</span></td>
          </motion.tr>)}</tbody></table></div> : <p role="status">{rows.length ? 'Ninguna reserva coincide con los filtros.' : 'Aún no hay reservas registradas.'}</p>}
          {pages > 1 && <nav className="desk-pages" aria-label="Páginas de reservas"><button disabled={!current} onClick={() => setPage(current - 1)}>Anterior</button><span>{current + 1} / {pages}</span><button disabled={current === pages - 1} onClick={() => setPage(current + 1)}>Siguiente</button></nav>}
        </section>
      </>}
    </main>
  </div>
}

export default function Dashboard() {
  const session = useAdminSession()
  return session?.role === 'ADMIN'
    ? <MotionConfig reducedMotion="user"><Reception token={session.accessToken}/></MotionConfig>
    : <Navigate to="/login" replace/>
}
