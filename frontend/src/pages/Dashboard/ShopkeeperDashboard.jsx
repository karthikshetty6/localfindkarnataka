import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getMyShops, CATEGORIES, KARNATAKA_DISTRICTS, createShop } from '../../services/api'
import toast from 'react-hot-toast'
import { FiPlus, FiShoppingBag, FiMapPin, FiClock, FiUploadCloud } from 'react-icons/fi'
import ManageMenuModal from './ManageMenuModal'

export default function ShopkeeperDashboard() {
  const [shops, setShops] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [selectedShopForMenu, setSelectedShopForMenu] = useState(null)

  useEffect(() => { loadShops() }, [])

  const loadShops = async () => {
    setLoading(true)
    try {
      const { data } = await getMyShops()
      setShops(data.shops)
    } catch {
      toast.error('Failed to load your shops')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <div className="bg-primary-700 text-white pt-10 pb-20">
        <div className="page-container flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold mb-2">Shopkeeper Dashboard</h1>
            <p className="text-blue-200">Manage your businesses on LocalFind</p>
          </div>
          <button onClick={() => setShowAddForm(o => !o)} id="toggle-add-shop" className="btn-primary bg-white text-primary-700 hover:bg-blue-50">
            {showAddForm ? 'Cancel' : <><FiPlus /> Add New Shop</>}
          </button>
        </div>
      </div>

      <div className="page-container -mt-10 pb-20">
        {showAddForm ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-bold mb-6">Register a New Shop</h2>
            <ShopForm onDone={() => { setShowAddForm(false); loadShops() }} />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {loading ? (
              <div className="flex justify-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100"><div className="spinner" /></div>
            ) : shops.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 text-center py-16">
                <FiShoppingBag size={56} className="mx-auto text-gray-200 mb-4" />
                <h3 className="text-xl font-semibold text-gray-700 mb-2">No shops registered</h3>
                <p className="text-gray-400 mb-6">Register your first shop to start reaching local customers.</p>
                <button onClick={() => setShowAddForm(true)} className="btn-primary"><FiPlus /> Register Shop</button>
              </div>
            ) : (
              shops.map(shop => (
                <div key={shop._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col md:flex-row gap-6">
                  {/* Shop image & Status */}
                  <div className="w-full md:w-48 h-32 bg-gray-100 rounded-xl overflow-hidden relative flex-shrink-0">
                    <img src={shop.images?.[0]?.url || 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=400&q=80'}
                         className="w-full h-full object-cover" alt={shop.name} />
                    <div className="absolute top-2 left-2">
                      <span className={`badge ${shop.status === 'approved' ? 'badge-approved' : shop.status === 'pending' ? 'badge-pending' : 'badge-rejected'}`}>
                        {shop.status.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xl font-bold text-gray-900 mb-1">{shop.name}</h3>
                    <p className="text-sm text-primary-600 font-medium mb-3">{shop.category}</p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 text-sm text-gray-600 mb-4">
                      <div className="flex items-center gap-1.5"><FiMapPin className="text-gray-400" /> <span className="truncate">{shop.address?.district}</span></div>
                      <div className="flex items-center gap-1.5"><FiClock className="text-gray-400" /> {shop.openingHours} - {shop.closingHours}</div>
                    </div>

                    {shop.status === 'rejected' && shop.rejectionReason && (
                      <div className="bg-red-50 text-red-700 text-sm p-3 rounded-lg border border-red-100 mb-4">
                        <span className="font-semibold">Rejection Reason:</span> {shop.rejectionReason}
                      </div>
                    )}

                    <div className="flex gap-3">
                      <Link to={`/shops/${shop._id}`} className="btn-secondary py-1.5 px-4 text-sm">Preview</Link>
                      <button onClick={() => setSelectedShopForMenu(shop)} className="btn-primary py-1.5 px-4 text-sm">Manage Menu</button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {selectedShopForMenu && (
        <ManageMenuModal 
          shop={selectedShopForMenu} 
          onClose={() => setSelectedShopForMenu(null)} 
        />
      )}
    </div>
  )
}

function ShopForm({ onDone }) {
  const [form, setForm] = useState({
    name: '', category: '', description: '',
    street: '', city: '', district: '', pincode: '', fullAddress: '',
    phone: '', email: '', lat: '12.9716', lng: '77.5946',
    openingHours: '09:00', closingHours: '21:00'
  })
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => fd.append(k, v))
      Array.from(images).forEach(f => fd.append('images', f))

      await createShop(fd)
      toast.success('Shop submitted for approval!')
      onDone()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to submit shop')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div><label className="label">Shop Name</label><input type="text" className="input-field" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
        <div><label className="label">Category</label><select className="input-field" required value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}><option value="">Select Category</option>{CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
        <div className="md:col-span-2"><label className="label">Description</label><textarea className="input-field" rows={3} required value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>
        
        {/* Address */}
        <div><label className="label">Street / Area</label><input type="text" className="input-field" required value={form.street} onChange={e => setForm(f => ({ ...f, street: e.target.value }))} /></div>
        <div><label className="label">City</label><input type="text" className="input-field" required value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} /></div>
        <div><label className="label">District</label><select className="input-field" required value={form.district} onChange={e => setForm(f => ({ ...f, district: e.target.value }))}><option value="">Select District</option>{KARNATAKA_DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}</select></div>
        <div><label className="label">Pincode</label><input type="text" className="input-field" required value={form.pincode} onChange={e => setForm(f => ({ ...f, pincode: e.target.value }))} /></div>
        
        {/* Contact & Location */}
        <div><label className="label">Phone Number</label><input type="tel" className="input-field" required value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} /></div>
        <div><label className="label">Email (Optional)</label><input type="email" className="input-field" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} /></div>
        <div><label className="label">Latitude (Google Maps)</label><input type="text" className="input-field" required value={form.lat} onChange={e => setForm(f => ({ ...f, lat: e.target.value }))} /></div>
        <div><label className="label">Longitude (Google Maps)</label><input type="text" className="input-field" required value={form.lng} onChange={e => setForm(f => ({ ...f, lng: e.target.value }))} /></div>
        
        {/* Hours & Images */}
        <div><label className="label">Opening Time</label><input type="time" className="input-field" required value={form.openingHours} onChange={e => setForm(f => ({ ...f, openingHours: e.target.value }))} /></div>
        <div><label className="label">Closing Time</label><input type="time" className="input-field" required value={form.closingHours} onChange={e => setForm(f => ({ ...f, closingHours: e.target.value }))} /></div>
        <div className="md:col-span-2">
          <label className="label">Shop Images</label>
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:bg-gray-50 transition-colors">
            <input type="file" multiple accept="image/*" onChange={e => setImages(e.target.files)} className="hidden" id="shop-images" />
            <label htmlFor="shop-images" className="cursor-pointer flex flex-col items-center">
              <FiUploadCloud size={32} className="text-gray-400 mb-2" />
              <span className="text-sm font-medium text-primary-600">Click to upload images</span>
              <span className="text-xs text-gray-500 mt-1">{images.length} files selected</span>
            </label>
          </div>
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
        <button type="button" onClick={onDone} className="btn-secondary">Cancel</button>
        <button type="submit" disabled={loading} id="submit-shop-form" className="btn-primary">{loading ? 'Submitting...' : 'Submit Shop for Approval'}</button>
      </div>
    </form>
  )
}
