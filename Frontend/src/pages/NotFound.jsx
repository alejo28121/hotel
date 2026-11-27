import { Link } from 'react-router-dom'

export default function NotFound() {
  return <main className="missing-page"><h1>Página no encontrada.</h1><Link to="/" className="button">Volver al hotel</Link></main>
}
