import { useState, useEffect } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { apiService } from './utils/api'
import Login from './pages/Login'
import Register from './pages/Register'
import UserDashboard from './pages/UserDashboard'
import AdminDashboard from './pages/AdminDashboard'

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [needsSetup, setNeedsSetup] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    checkAuth()
  }, [])

  async function checkAuth() {
    const token = localStorage.getItem('token')
    if (!token) {
      try {
        const status = await apiService.setupStatus()
        setNeedsSetup(status.needsSetup)
      } catch {
        setNeedsSetup(false)
      }
      setLoading(false)
      return
    }

    try {
      const data = await apiService.me()
      setUser(data)
      setNeedsSetup(false)
    } catch {
      localStorage.removeItem('token')
      try {
        const status = await apiService.setupStatus()
        setNeedsSetup(status.needsSetup)
      } catch {
        setNeedsSetup(false)
      }
    }
    setLoading(false)
  }

  function logout() {
    localStorage.removeItem('token')
    setUser(null)
    navigate('/login')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-primary">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-primary">
      <Routes>
        <Route path="/login" element={
          user ? <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} /> : 
          <Login onLogin={setUser} needsSetup={needsSetup} />
        } />
        <Route path="/register" element={
          user ? <Navigate to="/dashboard" /> : <Register />
        } />
        <Route path="/dashboard" element={
          user?.role === 'user' ? <UserDashboard user={user} onLogout={logout} /> : <Navigate to="/login" />
        } />
        <Route path="/admin" element={
          user?.role === 'admin' ? <AdminDashboard user={user} onLogout={logout} /> : <Navigate to="/login" />
        } />
        <Route path="/" element={<Navigate to={user ? (user.role === 'admin' ? '/admin' : '/dashboard') : '/login'} />} />
      </Routes>
    </div>
  )
}

export default App
