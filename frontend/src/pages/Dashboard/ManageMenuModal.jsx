import { useState, useEffect } from 'react'
import { getMenu, createMenuItem, deleteMenuItem } from '../../services/api'
import toast from 'react-hot-toast'
import { FiX, FiTrash2, FiPlus, FiUploadCloud } from 'react-icons/fi'

export default function ManageMenuModal({ shop, onClose }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [form, setForm] = useState({ name: '', description: '', price: '', category: '', isVeg: 'true' })
  const [image, setImage] = useState(null)

  useEffect(() => { loadMenu() }, [])

  const loadMenu = async () => {
    setLoading(true)
    try {
      const { data } = await getMenu(shop._id)
      setItems(data.items)
    } catch {
      toast.error('Failed to load menu')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this item?')) return
    try {
      await deleteMenuItem(id)
      toast.success('Item deleted')
      loadMenu()
    } catch {
      toast.error('Failed to delete item')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      const fd = new FormData()
      fd.append('shopId', shop._id)
      Object.entries(form).forEach(([k, v]) => fd.append(k, v))
      if (image) fd.append('image', image)

      await createMenuItem(fd)
      toast.success('Menu item added')
      setForm({ name: '', description: '', price: '', category: '', isVeg: 'true' })
      setImage(null)
      loadMenu()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add item')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl">
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Manage Menu</h2>
            <p className="text-sm text-gray-500">{shop.name}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full text-gray-500"><FiX size={24} /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col md:flex-row gap-8">
          {/* Add Item Form */}
          <div className="w-full md:w-1/3 space-y-4">
            <h3 className="font-semibold text-gray-900">Add New Item</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Item Name</label>
                <input type="text" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="input-field py-2" />
              </div>
              <div>
                <label className="label">Price (₹)</label>
                <input type="number" required value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} className="input-field py-2" />
              </div>
              <div>
                <label className="label">Category (e.g. Starters)</label>
                <input type="text" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="input-field py-2" />
              </div>
              <div>
                <label className="label">Type</label>
                <select value={form.isVeg} onChange={e => setForm(f => ({ ...f, isVeg: e.target.value }))} className="input-field py-2">
                  <option value="true">Vegetarian</option>
                  <option value="false">Non-Vegetarian</option>
                </select>
              </div>
              <div>
                <label className="label">Description</label>
                <textarea rows={2} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="input-field py-2" />
              </div>
              <div>
                <label className="label">Image (Optional)</label>
                <input type="file" accept="image/*" onChange={e => setImage(e.target.files[0])} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
              </div>
              <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-2">
                {isSubmitting ? 'Adding...' : <><FiPlus /> Add Item</>}
              </button>
            </form>
          </div>

          {/* Item List */}
          <div className="w-full md:w-2/3 border-t md:border-t-0 md:border-l border-gray-100 md:pl-8 pt-8 md:pt-0">
            <h3 className="font-semibold text-gray-900 mb-4">Current Menu</h3>
            {loading ? (
              <div className="flex justify-center py-10"><div className="spinner" /></div>
            ) : items.length === 0 ? (
              <div className="text-center py-10 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                No items added yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {items.map(item => (
                  <div key={item._id} className="flex gap-3 bg-white border border-gray-100 p-3 rounded-xl shadow-sm">
                    <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 relative">
                      {item.image?.url ? (
                        <img src={item.image.url} className="w-full h-full object-cover" alt="" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400"><FiUploadCloud size={20} /></div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <h4 className="font-medium text-gray-900 truncate pr-2">{item.name}</h4>
                        <button onClick={() => handleDelete(item._id)} className="text-gray-400 hover:text-red-500 p-1"><FiTrash2 size={14} /></button>
                      </div>
                      <p className="text-xs text-gray-500 truncate mb-1">{item.category || 'General'}</p>
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-primary-700">₹{item.price}</span>
                        <span className={`w-3 h-3 rounded-full ${item.isVeg ? 'bg-green-500' : 'bg-red-500'}`} title={item.isVeg ? 'Veg' : 'Non-Veg'} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
