import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { register } from '../services/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { FiMapPin, FiMail, FiLock, FiUser, FiPhone, FiShoppingBag, FiEye, FiEyeOff } from 'react-icons/fi'

export default function Register() {
  const { loginUser } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const defaultRole = searchParams.get('role') === 'shopkeeper' ? 'shopkeeper' : 'user'

  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', role: defaultRole })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await register(form)
      loginUser(data.token, data.user)
      toast.success('Account created successfully!')
      if (data.user.role === 'shopkeeper') navigate('/shopkeeper')
      else navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 gradient-bg items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-10 -left-10 w-96 h-96 bg-white rounded-full" />
          <div className="absolute bottom-20 right-10 w-48 h-48 bg-white rounded-full" />
        </div>
        <div className="relative text-white text-center">
          <div className="flex items-center gap-2 justify-center mb-8">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <FiMapPin size={24} />
            </div>
            <span className="text-3xl font-bold">LocalFind</span>
          </div>
          <h2 className="text-2xl font-bold mb-4">Join Our Community</h2>
          <p className="text-blue-200 leading-relaxed max-w-sm">
            Create an account to start discovering local shops or to register your own business on the platform.
          </p>
        </div>
      </div>

      {/* Right panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 bg-gray-50 py-12">
        <div className="w-full max-w-md animate-fade-in">
          {/* Mobile logo */}
          <Link to="/" className="lg:hidden flex items-center gap-2 justify-center mb-8">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <FiMapPin className="text-white text-sm" />
            </div>
            <span className="text-xl font-bold text-primary-700">LocalFind</span>
          </Link>

          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Create Account</h1>
            <p className="text-gray-500 text-sm mb-6">Join LocalFind today</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Role selector */}
              <div className="flex bg-gray-100 p-1 rounded-xl mb-6">
                <button type="button" onClick={() => setForm(f => ({ ...f, role: 'user' }))}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-lg transition-all ${form.role === 'user' ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
                  <FiUser /> Regular User
                </button>
                <button type="button" onClick={() => setForm(f => ({ ...f, role: 'shopkeeper' }))}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-lg transition-all ${form.role === 'shopkeeper' ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
                  <FiShoppingBag /> Shopkeeper
                </button>
              </div>

              <div>
                <label className="label">Full Name</label>
                <div className="relative">
                  <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="text" placeholder="John Doe"
                    value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    required className="input-field pl-10" />
                </div>
              </div>

              <div>
                <label className="label">Email Address</label>
                <div className="relative">
                  <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="email" placeholder="you@example.com"
                    value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                    required className="input-field pl-10" />
                </div>
              </div>

              <div>
                <label className="label">Phone Number (Optional)</label>
                <div className="relative">
                  <FiPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="tel" placeholder="+91 98765 43210"
                    value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                    className="input-field pl-10" />
                </div>
              </div>

              <div>
                <label className="label">Password</label>
                <div className="relative">
                  <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type={showPass ? 'text' : 'password'} placeholder="••••••••" minLength={6}
                    value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                    required className="input-field pl-10 pr-10" />
                  <button type="button" onClick={() => setShowPass(o => !o)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPass ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1.5">Must be at least 6 characters</p>
              </div>

              <button type="submit" disabled={loading} id="register-btn"
                className="btn-primary w-full justify-center py-3 mt-4">
                {loading ? 'Creating Account...' : 'Sign Up'}
              </button>
            </form>

            <p className="text-center text-sm text-gray-500 mt-6">
              Already have an account?{' '}
              <Link to="/login" className="text-primary-600 font-semibold hover:underline">Sign In</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
