import { useEffect, useRef, useState } from 'react'
import { CalendarDays, ChevronDown, Minus, Plus, Search, UsersRound } from 'lucide-react'
import { emptySearch, MAX_GUESTS } from '../../Constants/hotel'
import { formatDay, localDay, nextDay, validateStay } from '../../services/booking'
import Calendar from './Calendar'

export default function SearchBar({ onSearch }) {
  const [stay, setStay] = useState(emptySearch)
  const [open, setOpen] = useState(null)
  const [message, setMessage] = useState('')
  const form = useRef(null)
  const controls = useRef({})
  const today = localDay()

  useEffect(() => {
    if (!open) return
    function dismiss(event) {
      if (!form.current?.contains(event.target)) setOpen(null)
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [open])

  function close(field) {
    setOpen(null)
    controls.current[field]?.focus()
  }
  function updateDate(field, day) {
    setMessage('')
    if (field === 'arrival') {
      setStay({ ...stay, arrival: day, departure: stay.departure > day ? stay.departure : '' })
      setOpen('departure')
      controls.current.departure?.focus()
    } else {
      setStay({ ...stay, departure: day })
      close('departure')
    }
  }
  function submit(event) {
    event.preventDefault()
    if (stay.arrival || stay.departure) {
      const error = validateStay(stay, MAX_GUESTS)
      if (error) {
        const field = !stay.arrival || stay.arrival < today ? 'arrival' : 'departure'
        setMessage(error)
        setOpen(field)
        controls.current[field]?.focus()
        return
      }
    }
    setOpen(null)
    setMessage('')
    onSearch({ ...stay })
  }
  function field(id, label, value, Icon, content) {
    return <div className="search-field">
      <button type="button" className="search-trigger" aria-expanded={open === id}
        aria-controls={open === id ? id + '-popup' : undefined}
        ref={(node) => { controls.current[id] = node }}
        onClick={() => setOpen(open === id ? null : id)}>
        <Icon className="search-icon" size={21} strokeWidth={1.5} />
        <span><small>{label}</small><strong>{value}</strong></span><ChevronDown size={15} className="field-chevron" />
      </button>
      {open === id && <div id={id + '-popup'} className="search-popover" role="group" aria-label={label}>{content}</div>}
    </div>
  }
  return <div className="shell search-wrap" id="reservar">
    <form className="booking-search" ref={form} aria-label="Buscar habitaciones" onSubmit={submit} onKeyDown={(event) => {
      if (event.key === 'Escape' && open) { event.preventDefault(); close(open) }
    }}>
      {field('arrival', 'Llegada', stay.arrival ? formatDay(stay.arrival) : 'Elegir fecha', CalendarDays,
        <Calendar key="arrival" selected={stay.arrival} minimum={today} onSelect={(day) => updateDate('arrival', day)} />)}
      {field('departure', 'Salida', stay.departure ? formatDay(stay.departure) : 'Elegir fecha', CalendarDays,
        <Calendar key="departure" selected={stay.departure} minimum={stay.arrival && stay.arrival >= today ? nextDay(stay.arrival) : nextDay(today)} arrival={stay.arrival} onSelect={(day) => updateDate('departure', day)} />)}
      {field('guests', 'Huéspedes', stay.guests + (stay.guests === 1 ? ' persona' : ' personas'), UsersRound,
        <div className="guest-menu"><span>Huéspedes</span><div className="stepper">
          <button type="button" className="icon-button" aria-label="Quitar huésped" disabled={stay.guests === 1} onClick={() => setStay({ ...stay, guests: stay.guests - 1 })}><Minus size={15} /></button>
          <output aria-live="polite">{stay.guests}</output>
          <button type="button" className="icon-button" aria-label="Añadir huésped" disabled={stay.guests === MAX_GUESTS} onClick={() => setStay({ ...stay, guests: stay.guests + 1 })}><Plus size={15} /></button>
        </div><button type="button" className="button small" onClick={() => close('guests')}>Listo</button></div>)}
      <button className="button search-submit" type="submit" aria-label="Buscar habitaciones"><Search size={18} /><span>Buscar<span className="search-extra"> habitaciones</span></span></button>
    </form>
    {message && <p className="search-error" role="alert">{message}</p>}
  </div>
}
