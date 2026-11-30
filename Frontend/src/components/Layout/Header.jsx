import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import Brand from './Brand'

export default function Header() {
  const [open, setOpen] = useState(false)
  function close() { setOpen(false) }
  return <header className="site-header" onKeyDown={(event) => {
    if (event.key === 'Escape' && open) {
      close()
      event.currentTarget.querySelector('.menu-toggle')?.focus()
    }
  }}>
    <div className="shell header-inner">
      <a href="#inicio" aria-label="Casa Bruma, inicio" onClick={close}><Brand /></a>
      <nav className="desktop-nav" aria-label="Navegación principal">
        <a href="#habitaciones">Habitaciones</a>
        <a href="#hotel">El hotel</a>
      </nav>
      <div className="header-actions">
        <Link to="/login" className="staff-link">Acceso personal <ArrowUpRight size={14} /></Link>
        <a className="button header-book" href="#reservar" onClick={close}>Reservar <ArrowUpRight size={16} /></a>
        <button type="button" className="menu-toggle icon-button" aria-label={open ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </div>
    {open && <nav id="mobile-navigation" className="mobile-nav" aria-label="Navegación móvil">
      <a href="#habitaciones" onClick={close}>Habitaciones</a><a href="#hotel" onClick={close}>El hotel</a>
      <Link to="/login" onClick={close}>Acceso del personal <ArrowUpRight size={16} /></Link>
    </nav>}
  </header>
}
