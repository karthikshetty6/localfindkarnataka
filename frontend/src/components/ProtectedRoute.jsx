import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// Requires login
export function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()
  if (loading) return <div className="flex justify-center items-center h-64"><div className="spinner" /></div>
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />
  return children
}

// Requires specific role
export function RoleRoute({ children, roles }) {
  const { user, loading, isAuthenticated } = useAuth()
  const location = useLocation()
  if (loading) return <div className="flex justify-center items-center h-64"><div className="spinner" /></div>
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />
  if (!roles.includes(user?.role)) return <Navigate to="/" replace />
  return children
}

// Redirect if already logged in (for login/register pages)
export function GuestRoute({ children }) {
  const { isAuthenticated, user, loading } = useAuth()
  if (loading) return null
  if (isAuthenticated) {
    if (user?.role === 'creator') return <Navigate to="/admin" replace />
    if (user?.role === 'shopkeeper') return <Navigate to="/shopkeeper" replace />
    return <Navigate to="/" replace />
  }
  return children
}
