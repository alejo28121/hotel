import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Dashboard from './dashboard/Dashboard'
import NotFound from './pages/NotFound'
import PageMetadata from './components/Layout/PageMetadata'

export default function App() {
  return <><PageMetadata /><Routes>
    <Route path="/" element={<Home />} />
    <Route path="/login" element={<Login />} />
    <Route path="/dashboard" element={<Dashboard />} />
    <Route path="*" element={<NotFound />} />
  </Routes></>
}
