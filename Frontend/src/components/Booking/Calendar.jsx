import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { localDay } from '../../services/booking'

const monthFormat = new Intl.DateTimeFormat('es-CO', { month: 'long', year: 'numeric' })
const fullFormat = new Intl.DateTimeFormat('es-CO', { dateStyle: 'full' })
const weekDays = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

function asLocal(day) { return new Date(day + 'T12:00:00') }

export default function Calendar({ minimum, selected, arrival, onSelect }) {
  const [month, setMonth] = useState(() => {
    const initial = asLocal(selected && selected >= minimum ? selected : minimum)
    return new Date(initial.getFullYear(), initial.getMonth(), 1, 12)
  })
  const year = month.getFullYear()
  const index = month.getMonth()
  const length = new Date(year, index + 1, 0).getDate()
  const offset = (month.getDay() + 6) % 7
  function shift(value) { setMonth(new Date(year, index + value, 1, 12)) }
  return <div className="calendar">
    <div className="calendar-heading">
      <button type="button" className="icon-button" aria-label="Mes anterior" disabled={localDay(month).slice(0, 7) <= minimum.slice(0, 7)} onClick={() => shift(-1)}><ChevronLeft size={17} /></button>
      <strong aria-live="polite">{monthFormat.format(month)}</strong>
      <button type="button" className="icon-button" aria-label="Mes siguiente" onClick={() => shift(1)}><ChevronRight size={17} /></button>
    </div>
    <div className="calendar-grid">
      {weekDays.map((day) => <span aria-hidden="true" key={day}>{day}</span>)}
      {Array.from({ length: offset }, (_, i) => <i aria-hidden="true" key={'space' + i} />)}
      {Array.from({ length }, (_, i) => {
        const date = new Date(year, index, i + 1, 12)
        const day = localDay(date)
        return <button type="button" key={day} disabled={day < minimum}
          aria-pressed={day === selected} aria-label={fullFormat.format(date)} aria-current={day === localDay() ? 'date' : undefined}
          className={(day === selected ? 'selected ' : '') + (day === arrival ? 'arrival' : '')}
          onClick={() => onSelect(day)}>{i + 1}</button>
      })}
    </div>
  </div>
}
