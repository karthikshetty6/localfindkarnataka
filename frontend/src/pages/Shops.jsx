import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getShops, CATEGORIES, KARNATAKA_DISTRICTS } from '../services/api'
import ShopCard from '../components/ShopCard'
import { FiSearch, FiFilter, FiX, FiShoppingBag, FiChevronLeft, FiChevronRight } from 'react-icons/fi'

export default function Shops() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [shops, setShops] = useState([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    district: searchParams.get('district') || '',
    minRating: searchParams.get('minRating') || '',
    sort: searchParams.get('sort') || 'newest',
    page: parseInt(searchParams.get('page') || '1'),
  })

  useEffect(() => {
    const params = {}
    Object.entries(filters).forEach(([k, v]) => { if (v) params[k] = v })
    setSearchParams(params, { replace: true })
    fetchShops()
  }, [filters.category, filters.district, filters.minRating, filters.sort, filters.page])

  const fetchShops = async () => {
    setLoading(true)
    try {
      const { data } = await getShops(filters)
      setShops(data.shops)
      setTotal(data.pagination.total)
      setPages(data.pagination.pages)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    setFilters(f => ({ ...f, page: 1 }))
    fetchShops()
  }

  const clearFilters = () => {
    setFilters({ search: '', category: '', district: '', minRating: '', sort: 'newest', page: 1 })
  }

  const hasActiveFilters = filters.category || filters.district || filters.minRating || filters.search

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      {/* Header */}
      <div className="gradient-bg text-white py-12">
        <div className="page-container">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Browse Local Shops</h1>
          <p className="text-blue-200">Discover {total} trusted businesses across Karnataka</p>
        </div>
      </div>

      <div className="page-container py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* ===== SIDEBAR FILTERS ===== */}
          <div className="lg:w-64 flex-shrink-0">
            {/* Mobile filter toggle */}
            <button onClick={() => setFiltersOpen(o => !o)} id="filter-toggle"
              className="lg:hidden w-full flex items-center justify-between px-4 py-3 bg-white rounded-xl border border-gray-200 shadow-sm mb-4">
              <span className="flex items-center gap-2 font-medium"><FiFilter /> Filters</span>
              {hasActiveFilters && <span className="w-5 h-5 bg-primary-600 text-white text-xs rounded-full flex items-center justify-center">!</span>}
            </button>

            <div className={`${filtersOpen ? 'block' : 'hidden'} lg:block`}>
              <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm sticky top-20">
                <div className="flex justify-between items-center mb-5">
                  <h2 className="font-semibold text-gray-800">Filters</h2>
                  {hasActiveFilters && (
                    <button onClick={clearFilters} className="text-xs text-primary-600 hover:underline flex items-center gap-1">
                      <FiX size={12} /> Clear all
                    </button>
                  )}
                </div>

                {/* Category */}
                <div className="mb-5">
                  <label className="label">Category</label>
                  <select id="filter-category" value={filters.category}
                    onChange={e => setFilters(f => ({ ...f, category: e.target.value, page: 1 }))}
                    className="input-field text-sm">
                    <option value="">All Categories</option>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                {/* District */}
                <div className="mb-5">
                  <label className="label">District</label>
                  <select id="filter-district" value={filters.district}
                    onChange={e => setFilters(f => ({ ...f, district: e.target.value, page: 1 }))}
                    className="input-field text-sm">
                    <option value="">All Districts</option>
                    {KARNATAKA_DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>

                {/* Rating */}
                <div className="mb-5">
                  <label className="label">Minimum Rating</label>
                  <div className="space-y-2">
                    {['', '4', '3', '2'].map(r => (
                      <label key={r} className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="rating" value={r}
                          checked={filters.minRating === r}
                          onChange={() => setFilters(f => ({ ...f, minRating: r, page: 1 }))}
                          className="text-primary-600" />
                        <span className="text-sm text-gray-600">
                          {r ? `${r}+ ⭐ & above` : 'Any rating'}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Sort */}
                <div>
                  <label className="label">Sort By</label>
                  <select id="filter-sort" value={filters.sort}
                    onChange={e => setFilters(f => ({ ...f, sort: e.target.value, page: 1 }))}
                    className="input-field text-sm">
                    <option value="newest">Newest First</option>
                    <option value="rating">Highest Rated</option>
                    <option value="name">Name A-Z</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* ===== MAIN CONTENT ===== */}
          <div className="flex-1">
            {/* Search bar */}
            <form onSubmit={handleSearch} className="flex gap-2 mb-6">
              <div className="relative flex-1">
                <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="text" id="shops-search" placeholder="Search by shop name, category, or location..."
                  value={filters.search} onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
                  className="input-field pl-10" />
              </div>
              <button type="submit" id="shops-search-btn" className="btn-primary px-5">Search</button>
            </form>

            {/* Results count */}
            <div className="flex items-center justify-between mb-5">
              <p className="text-gray-500 text-sm">
                {loading ? 'Loading...' : `${total} shop${total !== 1 ? 's' : ''} found`}
              </p>
              {hasActiveFilters && (
                <div className="flex flex-wrap gap-2">
                  {filters.category && <span className="badge bg-primary-100 text-primary-700">{filters.category} <button onClick={() => setFilters(f => ({ ...f, category: '' }))} className="ml-1">×</button></span>}
                  {filters.district && <span className="badge bg-primary-100 text-primary-700">{filters.district} <button onClick={() => setFilters(f => ({ ...f, district: '' }))} className="ml-1">×</button></span>}
                  {filters.minRating && <span className="badge bg-primary-100 text-primary-700">{filters.minRating}+ ⭐ <button onClick={() => setFilters(f => ({ ...f, minRating: '' }))} className="ml-1">×</button></span>}
                </div>
              )}
            </div>

            {/* Shop Grid */}
            {loading ? (
              <div className="flex justify-center py-20"><div className="spinner" /></div>
            ) : shops.length === 0 ? (
              <div className="text-center py-20">
                <FiShoppingBag size={56} className="mx-auto text-gray-200 mb-4" />
                <h3 className="text-xl font-semibold text-gray-700 mb-2">No shops found</h3>
                <p className="text-gray-400 mb-6">Try adjusting your search or filters</p>
                <button onClick={clearFilters} className="btn-secondary">Clear Filters</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {shops.map(shop => <ShopCard key={shop._id} shop={shop} />)}
              </div>
            )}

            {/* Pagination */}
            {pages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-10">
                <button onClick={() => setFilters(f => ({ ...f, page: f.page - 1 }))}
                  disabled={filters.page === 1} id="prev-page"
                  className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 transition-all">
                  <FiChevronLeft />
                </button>
                {Array.from({ length: Math.min(pages, 7) }, (_, i) => i + 1).map(p => (
                  <button key={p} onClick={() => setFilters(f => ({ ...f, page: p }))}
                    className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${p === filters.page ? 'bg-primary-600 text-white' : 'border border-gray-200 hover:bg-gray-50'}`}>
                    {p}
                  </button>
                ))}
                <button onClick={() => setFilters(f => ({ ...f, page: f.page + 1 }))}
                  disabled={filters.page === pages} id="next-page"
                  className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 transition-all">
                  <FiChevronRight />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
