import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { ProtectedRoute, RoleRoute, GuestRoute } from './components/ProtectedRoute'

// Layout
import Navbar from './components/Navbar'
import Footer from './components/Footer'

// Pages
import Home from './pages/Home'
import Shops from './pages/Shops'
import ShopDetail from './pages/ShopDetail'
import Login from './pages/Login'
import Register from './pages/Register'
import About from './pages/About'
import Contact from './pages/Contact'

// Dashboards
import UserDashboard from './pages/Dashboard/UserDashboard'
import ShopkeeperDashboard from './pages/Dashboard/ShopkeeperDashboard'
import AdminDashboard from './pages/Dashboard/AdminDashboard'

function ScrollToTop() {
  const { pathname } = window.location
  import('react').then(React => {
    React.useEffect(() => {
      window.scrollTo(0, 0)
    }, [pathname])
  })
  return null
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <ScrollToTop />
        <div className="flex flex-col min-h-screen">
          <Navbar />
          
          <main className="flex-grow">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/shops" element={<Shops />} />
              <Route path="/shops/:id" element={<ShopDetail />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />

              {/* Guest Only Routes (Login/Register) */}
              <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
              <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />

              {/* Protected Dashboards */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <UserDashboard />
                </ProtectedRoute>
              } />
              
              <Route path="/shopkeeper" element={
                <RoleRoute roles={['shopkeeper', 'creator']}>
                  <ShopkeeperDashboard />
                </RoleRoute>
              } />

              <Route path="/admin" element={
                <RoleRoute roles={['creator']}>
                  <AdminDashboard />
                </RoleRoute>
              } />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          <Footer />
        </div>
        
        <Toaster 
          position="bottom-center"
          toastOptions={{
            style: {
              background: '#333',
              color: '#fff',
              borderRadius: '12px',
            },
            success: { duration: 3000, iconTheme: { primary: '#10b981', secondary: '#fff' } },
            error: { duration: 4000, iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }} 
        />
      </Router>
    </AuthProvider>
  )
}

export default App
