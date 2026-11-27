import { useEffect, useRef, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Eye, EyeOff, MapPin } from 'lucide-react'
import Brand from '../components/Layout/Brand'
import Photo from '../components/Hotel/Photo'
import { signIn } from '../services/auth'
import { startAdminSession, useAdminSession } from '../hooks/useAdminSession'

export default function Login() {
  const session = useAdminSession()
  const request = useRef(null)
  const [visible, setVisible] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => () => request.current?.abort(), [])
  if (session) return <Navigate to="/dashboard" replace />
  async function submit(event) {
    event.preventDefault()
    if (request.current) return
    const form = new FormData(event.currentTarget)
    const controller = new AbortController()
    request.current = controller
    setError('')
    setBusy(true)
    try {
      const identity = await signIn(String(form.get('email')), String(form.get('password')), controller.signal)
      if (controller.signal.aborted) return
      startAdminSession(identity)
    } catch (failure) {
      if (controller.signal.aborted) return
      const message = failure.message === 'INVALID_CREDENTIALS' ? 'El correo o la contraseña son incorrectos.'
        : failure.message === 'ACCESS_DENIED' ? 'Esta cuenta no tiene acceso al panel de administración.'
        : 'No se pudo iniciar sesión. Comprueba la conexión con el servidor e inténtalo de nuevo.'
      setError(message)
    } finally {
      request.current = null
      if (!controller.signal.aborted) setBusy(false)
    }
  }
  return <main className="login-page">
    <div className="login-visual"><Photo name="lounge" sizes="(max-width: 760px) 1px, 48vw" priority />
      <span><MapPin size={15} /> Eje Cafetero, Colombia</span>
    </div>
    <div className="login-side">
      <Link to="/" className="login-brand" aria-label="Casa Bruma, inicio"><Brand /></Link>
      <div className="login-content">
        <p className="overline"><span />Administración</p>
        <h1>Acceso del <em>personal.</em></h1>
        <p>Ingresa con tu cuenta del hotel.</p>
        <form onSubmit={submit} className="login-form">
          <label>Correo electrónico<input autoComplete="username" type="email" name="email" placeholder="nombre@hotel.com" maxLength={254} required /></label>
          <div className="form-field"><label htmlFor="admin-password">Contraseña</label><span className="password-field"><input id="admin-password" type={visible ? 'text' : 'password'} name="password" autoComplete="current-password" required />
          <button type="button" aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'} aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={18} /> : <Eye size={18} />}</button></span></div>
          {error && <p role="alert" className="form-error">{error}</p>}
          <button className="button wide" type="submit" disabled={busy}>{busy ? 'Ingresando…' : 'Iniciar sesión'}<ArrowRight size={17} /></button>
        </form>
        <Link to="/" className="back-link"><ArrowLeft size={15} /> Volver al hotel</Link>
      </div>
    </div>
  </main>
}
