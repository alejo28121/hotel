import { Link } from 'react-router-dom'
import { ArrowUpRight, MapPin } from 'lucide-react'
import Brand from './Brand'

export default function Footer() {
  return <footer><div className="shell footer-inner">
    <a href="#inicio" aria-label="Casa Bruma, volver al inicio"><Brand /></a>
    <span className="footer-location"><MapPin size={15} /> Eje Cafetero, Colombia</span>
    <Link to="/login">Acceso del personal <ArrowUpRight size={14} /></Link>
  </div></footer>
}
