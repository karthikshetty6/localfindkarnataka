import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getFeaturedShops, getShops, CATEGORIES } from '../services/api'
import ShopCard from '../components/ShopCard'
import { FiSearch, FiMapPin, FiArrowRight, FiStar, FiShoppingBag, FiUsers, FiCheck } from 'react-icons/fi'

const HERO_SHOPS = [
  'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=1200&q=80',
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&q=80',
  'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=1200&q=80',
]

const STAT_ITEMS = [
  { icon: FiShoppingBag, label: 'Local Shops', value: '500+' },
  { icon: FiUsers, label: 'Happy Users', value: '10K+' },
  { icon: FiMapPin, label: 'Districts', value: '30' },
  { icon: FiStar, label: 'Reviews', value: '25K+' },
]

export default function Home() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [featuredShops, setFeaturedShops] = useState([])
  const [loading, setLoading] = useState(true)
  const [heroIndex, setHeroIndex] = useState(0)

  useEffect(() => {
    getFeaturedShops().then(({ data }) => setFeaturedShops(data.shops || [])).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    const interval = setInterval(() => setHeroIndex(i => (i + 1) % HERO_SHOPS.length), 5000)
    return () => clearInterval(interval)
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (category) params.set('category', category)
    navigate(`/shops?${params.toString()}`)
  }

  return (
    <div className="min-h-screen">
      {/* ===== HERO ===== */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        {/* Background Images */}
        {HERO_SHOPS.map((img, i) => (
          <div key={i} className={`absolute inset-0 transition-opacity duration-1000 ${i === heroIndex ? 'opacity-100' : 'opacity-0'}`}>
            <img src={img} alt="Local shops" className="w-full h-full object-cover" />
          </div>
        ))}
        <div className="hero-overlay absolute inset-0" />

        {/* Dots */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {HERO_SHOPS.map((_, i) => (
            <button key={i} onClick={() => setHeroIndex(i)}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${i === heroIndex ? 'bg-white w-6' : 'bg-white/50'}`} />
          ))}
        </div>

        <div className="relative z-10 page-container w-full py-32 text-white">
          <div className="max-w-3xl animate-slide-up">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm border border-white/30 rounded-full px-4 py-2 text-sm font-medium mb-6">
              <FiMapPin size={14} /> Karnataka's #1 Local Business Discovery Platform
            </div>
            <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
              Find Trusted Local Shops Across <span className="text-amber-300">Karnataka</span>
            </h1>
            <p className="text-lg md:text-xl text-blue-100 mb-10 max-w-2xl">
              Discover grocery stores, restaurants, bakeries, and small businesses near you. Support local, shop smart.
            </p>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="bg-white rounded-2xl p-2 flex flex-col md:flex-row gap-2 shadow-2xl">
              <div className="flex-1 flex items-center gap-2 px-3">
                <FiSearch className="text-gray-400 flex-shrink-0" />
                <input type="text" placeholder="Search shops, restaurants, bakeries..."
                  value={search} onChange={e => setSearch(e.target.value)}
                  id="hero-search" className="flex-1 py-2.5 text-gray-800 placeholder-gray-400 focus:outline-none text-sm" />
              </div>
              <select value={category} onChange={e => setCategory(e.target.value)} id="hero-category"
                className="px-3 py-2.5 text-gray-600 focus:outline-none text-sm border-l border-gray-200 bg-transparent">
                <option value="">All Categories</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <button type="submit" id="hero-search-btn" className="btn-primary rounded-xl whitespace-nowrap">
                <FiSearch /> Search Shops
              </button>
            </form>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4 mt-6">
              <Link to="/shops" id="explore-shops-btn" className="btn-primary bg-white text-primary-700 hover:bg-blue-50 border-0">
                <FiShoppingBag /> Explore Shops
              </Link>
              <Link to="/register?role=shopkeeper" id="register-shop-btn"
                className="inline-flex items-center gap-2 px-6 py-3 bg-transparent border-2 border-white text-white font-semibold rounded-xl hover:bg-white/10 transition-all">
                Register Your Shop <FiArrowRight />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===== STATS ===== */}
      <section className="bg-primary-700 py-10">
        <div className="page-container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {STAT_ITEMS.map(({ icon: Icon, label, value }) => (
              <div key={label} className="text-center text-white">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Icon size={20} />
                </div>
                <div className="text-3xl font-bold">{value}</div>
                <div className="text-blue-200 text-sm">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FEATURED SHOPS ===== */}
      <section className="py-20 bg-gray-50">
        <div className="page-container">
          <div className="text-center mb-12">
            <p className="text-primary-600 font-semibold text-sm uppercase tracking-widest mb-2">Handpicked for you</p>
            <h2 className="section-title">Featured Shops</h2>
            <p className="section-subtitle">Top-rated local businesses trusted by the community</p>
          </div>

          {loading ? (
            <div className="flex justify-center py-16"><div className="spinner" /></div>
          ) : featuredShops.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <FiShoppingBag size={48} className="mx-auto mb-4 opacity-30" />
              <p>No shops yet. Be the first to register!</p>
              <Link to="/register?role=shopkeeper" className="btn-primary mt-4 inline-flex">Register Your Shop</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredShops.map(shop => <ShopCard key={shop._id} shop={shop} />)}
            </div>
          )}

          {featuredShops.length > 0 && (
            <div className="text-center mt-10">
              <Link to="/shops" className="btn-secondary">View All Shops <FiArrowRight /></Link>
            </div>
          )}
        </div>
      </section>

      {/* ===== CATEGORIES ===== */}
      <section className="py-20 bg-white">
        <div className="page-container">
          <div className="text-center mb-12">
            <p className="text-primary-600 font-semibold text-sm uppercase tracking-widest mb-2">Browse by type</p>
            <h2 className="section-title">Shop Categories</h2>
            <p className="section-subtitle">Find exactly what you need</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {[
              { name: 'Grocery', emoji: '🛒', bg: 'bg-green-50 hover:bg-green-100' },
              { name: 'Restaurant', emoji: '🍽️', bg: 'bg-orange-50 hover:bg-orange-100' },
              { name: 'Bakery', emoji: '🥐', bg: 'bg-amber-50 hover:bg-amber-100' },
              { name: 'Pharmacy', emoji: '💊', bg: 'bg-red-50 hover:bg-red-100' },
              { name: 'Electronics', emoji: '📱', bg: 'bg-blue-50 hover:bg-blue-100' },
              { name: 'Clothing', emoji: '👕', bg: 'bg-purple-50 hover:bg-purple-100' },
              { name: 'Dairy', emoji: '🥛', bg: 'bg-cyan-50 hover:bg-cyan-100' },
              { name: 'Sweets & Desserts', emoji: '🍰', bg: 'bg-pink-50 hover:bg-pink-100' },
              { name: 'Salon & Spa', emoji: '💆', bg: 'bg-fuchsia-50 hover:bg-fuchsia-100' },
              { name: 'Hardware', emoji: '🔧', bg: 'bg-slate-50 hover:bg-slate-100' },
              { name: 'Bookstore', emoji: '📚', bg: 'bg-teal-50 hover:bg-teal-100' },
              { name: 'Other', emoji: '🏪', bg: 'bg-gray-50 hover:bg-gray-100' },
            ].map(cat => (
              <Link key={cat.name} to={`/shops?category=${encodeURIComponent(cat.name)}`}
                className={`${cat.bg} rounded-2xl p-4 flex flex-col items-center gap-2 transition-all duration-200 hover:-translate-y-1 hover:shadow-md`}>
                <span className="text-3xl">{cat.emoji}</span>
                <span className="text-xs font-medium text-gray-700 text-center leading-tight">{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== MAP SECTION ===== */}
      <section className="py-20 bg-gray-50">
        <div className="page-container">
          <div className="text-center mb-12">
            <p className="text-primary-600 font-semibold text-sm uppercase tracking-widest mb-2">Explore on map</p>
            <h2 className="section-title">Shops Across Karnataka</h2>
            <p className="section-subtitle">Find local businesses near you anywhere in Karnataka</p>
          </div>
          <div className="rounded-3xl overflow-hidden shadow-xl border border-gray-200 h-96 bg-gray-200 relative">
            <iframe
              title="Karnataka Map"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3967619.388888889!2d74.0!3d15.3!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bbf5ba0da65eaff%3A0x2fbdb6ac69e8e7d0!2sKarnataka%2C%20India!5e0!3m2!1sen!2sin!4v1699999999999!5m2!1sen!2sin"
              width="100%" height="100%" style={{border:0}} allowFullScreen loading="lazy"
              referrerPolicy="no-referrer-when-downgrade" />
            <div className="absolute top-4 left-4 bg-white rounded-xl shadow-md px-4 py-2 text-sm font-medium text-gray-700">
              📍 Karnataka, India
            </div>
          </div>
          <div className="text-center mt-6">
            <Link to="/shops" className="btn-primary">
              <FiMapPin /> Find Shops Near Me
            </Link>
          </div>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section className="py-20 bg-white">
        <div className="page-container">
          <div className="text-center mb-12">
            <p className="text-primary-600 font-semibold text-sm uppercase tracking-widest mb-2">Simple process</p>
            <h2 className="section-title">How It Works</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Search & Discover', desc: 'Search for shops by name, category, or location across Karnataka', icon: '🔍' },
              { step: '02', title: 'View Details', desc: 'Browse shop photos, menu items with prices, hours, and read reviews', icon: '📋' },
              { step: '03', title: 'Connect & Visit', desc: 'Get directions via Google Maps, call the shop, or save to favorites', icon: '📍' },
            ].map(item => (
              <div key={item.step} className="text-center p-8 rounded-2xl border border-gray-100 hover:border-primary-200 hover:shadow-md transition-all">
                <div className="text-4xl mb-4">{item.icon}</div>
                <div className="text-xs font-bold text-primary-400 tracking-widest mb-2">{item.step}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{item.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA BANNER ===== */}
      <section className="py-20 gradient-bg text-white">
        <div className="page-container text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Own a Shop in Karnataka?</h2>
          <p className="text-blue-200 text-lg mb-8 max-w-xl mx-auto">Register your business on LocalFind and reach thousands of customers in your area.</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/register?role=shopkeeper" className="btn-primary bg-white text-primary-700 hover:bg-blue-50 border-0 text-base px-8 py-3.5">
              Register Your Shop Free
            </Link>
            <Link to="/about" className="inline-flex items-center gap-2 px-8 py-3.5 text-base font-semibold border-2 border-white/50 text-white rounded-xl hover:bg-white/10 transition-all">
              Learn More <FiArrowRight />
            </Link>
          </div>
          <div className="flex justify-center gap-6 mt-8 text-sm text-blue-200">
            {['Free to register', 'Admin reviewed', 'Reach local customers'].map(t => (
              <span key={t} className="flex items-center gap-1.5"><FiCheck className="text-green-300" /> {t}</span>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
