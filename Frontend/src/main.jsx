import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/site.css'
import './styles/booking.css'
import './styles/login.css'
import App from './App'

const root = document.getElementById('root')
const page = <StrictMode><BrowserRouter><App /></BrowserRouter></StrictMode>
const path = window.location.pathname.replace(/\/+$/, '') || '/'
if (root.hasChildNodes() && root.dataset.route === path) hydrateRoot(root, page)
else createRoot(root).render(page)
