import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getNotifications, markNotificationsRead } from '../services/api'
import { FiMapPin, FiMenu, FiX, FiBell, FiUser, FiLogOut, FiSettings, FiShoppingBag } from 'react-icons/fi'

export default function Navbar() {
  const { isAuthenticated, user, logout, isCreator, isShopkeeper } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [scrolled, setScrolled] = useState(false)
  const userMenuRef = useRef(null)
  const notifRef = useRef(null)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenuOpen(false)
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    if (isAuthenticated) {
      getNotifications().then(({ data }) => setNotifications(data.notifications || []))
    }
  }, [isAuthenticated])

  const unreadCount = notifications.filter(n => !n.read).length

  const handleNotifOpen = async () => {
    setNotifOpen(o => !o)
    if (unreadCount > 0) {
      await markNotificationsRead()
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    }
  }

  const handleLogout = () => {
    logout()
    setUserMenuOpen(false)
    navigate('/')
  }

  const navLinks = [
    { to: '/', label: 'Home', exact: true },
    { to: '/shops', label: 'Shops' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
  ]

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white shadow-md' : 'bg-white/95 backdrop-blur-sm shadow-sm'}`}>
      <div className="page-container">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 font-bold text-xl text-primary-700 hover:text-primary-800 transition-colors">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <FiMapPin className="text-white text-sm" />
            </div>
            <span>Local<span className="text-primary-500">Find</span></span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map(link => (
              <NavLink key={link.to} to={link.to} end={link.exact}
                className={({ isActive }) => isActive ? 'text-primary-600 font-semibold' : 'nav-link'}>
                {link.label}
              </NavLink>
            ))}
          </div>

          {/* Actions */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <>
                {/* Notifications */}
                <div className="relative" ref={notifRef}>
                  <button onClick={handleNotifOpen} id="notif-btn"
                    className="relative p-2 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all">
                    <FiBell size={20} />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>
                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50">
                      <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                        <h3 className="font-semibold text-gray-800">Notifications</h3>
                        <span className="text-xs text-gray-400">{notifications.length} total</span>
                      </div>
                      <div className="max-h-80 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <p className="p-6 text-center text-gray-400 text-sm">No notifications yet</p>
                        ) : notifications.map((n, i) => (
                          <div key={i} className={`px-4 py-3 border-b border-gray-50 ${!n.read ? 'bg-blue-50' : ''}`}>
                            <p className="text-sm text-gray-700">{n.message}</p>
                            <p className="text-xs text-gray-400 mt-1">{new Date(n.createdAt).toLocaleDateString('en-IN')}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* User Menu */}
                <div className="relative" ref={userMenuRef}>
                  <button onClick={() => setUserMenuOpen(o => !o)} id="user-menu-btn"
                    className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-gray-100 transition-all">
                    <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                      <span className="text-primary-700 font-bold text-sm">{user?.name?.[0]?.toUpperCase()}</span>
                    </div>
                    <span className="text-sm font-medium text-gray-700 max-w-24 truncate">{user?.name}</span>
                  </button>
                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50 animate-scale-in">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-xs text-gray-400 uppercase tracking-wide">{user?.role}</p>
                        <p className="text-sm font-medium text-gray-800 truncate">{user?.email}</p>
                      </div>
                      {isCreator && <Link to="/admin" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary-600 transition-colors"><FiSettings size={15}/> Admin Panel</Link>}
                      {isShopkeeper && <Link to="/shopkeeper" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary-600 transition-colors"><FiShoppingBag size={15}/> My Shops</Link>}
                      {!isCreator && !isShopkeeper && <Link to="/dashboard" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary-600 transition-colors"><FiUser size={15}/> My Account</Link>}
                      <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors">
                        <FiLogOut size={15}/> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link to="/login" id="signin-btn" className="text-gray-600 hover:text-primary-600 font-medium transition-colors px-3 py-2 rounded-lg hover:bg-gray-50">Sign In</Link>
                <Link to="/register" id="signup-btn" className="btn-primary py-2 px-5 text-sm">Sign Up</Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button onClick={() => setMobileOpen(o => !o)} className="md:hidden p-2 rounded-lg hover:bg-gray-100" id="mobile-menu-btn">
            {mobileOpen ? <FiX size={22} /> : <FiMenu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 shadow-lg animate-fade-in">
          <div className="page-container py-4 flex flex-col gap-1">
            {navLinks.map(link => (
              <NavLink key={link.to} to={link.to} end={link.exact} onClick={() => setMobileOpen(false)}
                className={({ isActive }) => `px-4 py-3 rounded-xl font-medium transition-colors ${isActive ? 'bg-primary-50 text-primary-600' : 'text-gray-700 hover:bg-gray-50'}`}>
                {link.label}
              </NavLink>
            ))}
            <div className="border-t border-gray-100 mt-2 pt-2">
              {isAuthenticated ? (
                <>
                  {isCreator && <Link to="/admin" onClick={() => setMobileOpen(false)} className="block px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-xl">Admin Panel</Link>}
                  {isShopkeeper && <Link to="/shopkeeper" onClick={() => setMobileOpen(false)} className="block px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-xl">My Shops</Link>}
                  {!isCreator && !isShopkeeper && <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="block px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-xl">My Account</Link>}
                  <button onClick={() => { handleLogout(); setMobileOpen(false) }} className="w-full text-left px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl">Sign Out</button>
                </>
              ) : (
                <div className="flex gap-2 px-2">
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-secondary flex-1 justify-center py-2.5 text-sm">Sign In</Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary flex-1 justify-center py-2.5 text-sm">Sign Up</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}
