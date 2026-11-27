import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAdminSession } from '../hooks/useAdminSession'

export default function Dashboard() {
  const session = useAdminSession()
  const navigate = useNavigate()
  useEffect(() => {
    if (!session) navigate('/login', { replace: true })
  }, [session, navigate])
  return session ? <main aria-label="Panel de administración" className="dashboard" /> : null
}
