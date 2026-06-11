import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { getMe } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('localfind_token'))
  const [loading, setLoading] = useState(true)

  const fetchUser = useCallback(async () => {
    if (!token) { setLoading(false); return }
    try {
      const { data } = await getMe()
      setUser(data.user)
    } catch {
      logout()
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => { fetchUser() }, [fetchUser])

  const loginUser = (tokenVal, userData) => {
    localStorage.setItem('localfind_token', tokenVal)
    localStorage.setItem('localfind_user', JSON.stringify(userData))
    setToken(tokenVal)
    setUser(userData)
  }

  const logout = () => {
    localStorage.removeItem('localfind_token')
    localStorage.removeItem('localfind_user')
    setToken(null)
    setUser(null)
  }

  const updateUser = (updatedUser) => {
    setUser(updatedUser)
    localStorage.setItem('localfind_user', JSON.stringify(updatedUser))
  }

  const isAuthenticated = !!token && !!user
  const isUser = user?.role === 'user'
  const isShopkeeper = user?.role === 'shopkeeper'
  const isCreator = user?.role === 'creator'
  const isFavorite = (shopId) => user?.favorites?.some(f => f === shopId || f?._id === shopId)

  return (
    <AuthContext.Provider value={{
      user, token, loading,
      loginUser, logout, updateUser, fetchUser,
      isAuthenticated, isUser, isShopkeeper, isCreator, isFavorite
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
