import { useState, useEffect } from 'react'
import { getAdminStats, getAdminShops, approveShop, rejectShop, adminDeleteShop, getAdminUsers, suspendUser, adminDeleteUser } from '../../services/api'
import toast from 'react-hot-toast'
import { FiUsers, FiShoppingBag, FiCheckCircle, FiXCircle, FiClock, FiStar, FiActivity, FiTrash2, FiCheck, FiX, FiShieldOff } from 'react-icons/fi'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [activeTab, setActiveTab] = useState('pending') // pending, shops, users
  const [shops, setShops] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [rejectReason, setRejectReason] = useState('')
  const [shopToReject, setShopToReject] = useState(null)

  useEffect(() => { loadStats() }, [])
  useEffect(() => {
    if (activeTab === 'pending') loadShops('pending')
    else if (activeTab === 'shops') loadShops('')
    else if (activeTab === 'users') loadUsers()
  }, [activeTab])

  const loadStats = async () => {
    try {
      const { data } = await getAdminStats()
      setStats(data.stats)
    } catch {
      toast.error('Failed to load stats')
    }
  }

  const loadShops = async (status) => {
    setLoading(true)
    try {
      const { data } = await getAdminShops({ status, limit: 50 })
      setShops(data.shops)
    } catch {
      toast.error('Failed to load shops')
    } finally {
      setLoading(false)
    }
  }

  const loadUsers = async () => {
    setLoading(true)
    try {
      const { data } = await getAdminUsers({ limit: 50 })
      setUsers(data.users)
    } catch {
      toast.error('Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (id) => {
    if (!confirm('Approve this shop?')) return
    try {
      await approveShop(id)
      toast.success('Shop approved')
      loadShops('pending')
      loadStats()
    } catch {
      toast.error('Failed to approve shop')
    }
  }

  const handleReject = async (e) => {
    e.preventDefault()
    if (!rejectReason) return toast.error('Please provide a reason')
    try {
      await rejectShop(shopToReject, rejectReason)
      toast.success('Shop rejected')
      setShopToReject(null)
      setRejectReason('')
      loadShops('pending')
      loadStats()
    } catch {
      toast.error('Failed to reject shop')
    }
  }

  const handleDeleteShop = async (id) => {
    if (!confirm('Are you sure you want to permanently delete this shop?')) return
    try {
      await adminDeleteShop(id)
      toast.success('Shop deleted')
      loadShops(activeTab === 'pending' ? 'pending' : '')
      loadStats()
    } catch {
      toast.error('Failed to delete shop')
    }
  }

  const handleSuspendUser = async (id) => {
    if (!confirm('Toggle suspension for this user?')) return
    try {
      await suspendUser(id)
      toast.success('User suspension toggled')
      loadUsers()
    } catch {
      toast.error('Failed to suspend user')
    }
  }

  const handleDeleteUser = async (id) => {
    if (!confirm('Are you sure you want to permanently delete this user and all their data?')) return
    try {
      await adminDeleteUser(id)
      toast.success('User deleted')
      loadUsers()
      loadStats()
    } catch {
      toast.error('Failed to delete user')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      {/* Header & Stats */}
      <div className="bg-primary-900 text-white pt-10 pb-20">
        <div className="page-container">
          <div className="flex items-center gap-3 mb-8">
            <FiActivity size={28} className="text-primary-400" />
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white/10 p-5 rounded-2xl border border-white/10">
              <div className="flex items-center gap-3 text-blue-200 mb-2"><FiUsers /> Total Users</div>
              <div className="text-3xl font-bold">{stats?.totalUsers || 0}</div>
            </div>
            <div className="bg-white/10 p-5 rounded-2xl border border-white/10">
              <div className="flex items-center gap-3 text-blue-200 mb-2"><FiShoppingBag /> Total Shops</div>
              <div className="text-3xl font-bold">{stats?.totalShops || 0}</div>
            </div>
            <div className="bg-white/10 p-5 rounded-2xl border border-white/10">
              <div className="flex items-center gap-3 text-yellow-200 mb-2"><FiClock /> Pending Approval</div>
              <div className="text-3xl font-bold">{stats?.pendingShops || 0}</div>
            </div>
            <div className="bg-white/10 p-5 rounded-2xl border border-white/10">
              <div className="flex items-center gap-3 text-green-200 mb-2"><FiCheckCircle /> Approved Shops</div>
              <div className="text-3xl font-bold">{stats?.approvedShops || 0}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="page-container -mt-10 pb-20">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-gray-100 overflow-x-auto">
            <button onClick={() => setActiveTab('pending')} className={`flex-1 flex items-center justify-center gap-2 py-4 px-6 text-sm font-medium whitespace-nowrap transition-colors ${activeTab === 'pending' ? 'text-primary-600 border-b-2 border-primary-600 bg-primary-50/50' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}>
              <FiClock /> Pending Approvals ({stats?.pendingShops || 0})
            </button>
            <button onClick={() => setActiveTab('shops')} className={`flex-1 flex items-center justify-center gap-2 py-4 px-6 text-sm font-medium whitespace-nowrap transition-colors ${activeTab === 'shops' ? 'text-primary-600 border-b-2 border-primary-600 bg-primary-50/50' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}>
              <FiShoppingBag /> All Shops
            </button>
            <button onClick={() => setActiveTab('users')} className={`flex-1 flex items-center justify-center gap-2 py-4 px-6 text-sm font-medium whitespace-nowrap transition-colors ${activeTab === 'users' ? 'text-primary-600 border-b-2 border-primary-600 bg-primary-50/50' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}>
              <FiUsers /> Users & Shopkeepers
            </button>
          </div>

          <div className="p-6">
            {loading ? (
              <div className="flex justify-center py-20"><div className="spinner" /></div>
            ) : (
              <div className="overflow-x-auto">
                {/* Pending & Shops Table */}
                {(activeTab === 'pending' || activeTab === 'shops') && (
                  <table className="w-full text-left text-sm whitespace-nowrap">
                    <thead className="bg-gray-50 text-gray-600 font-medium">
                      <tr>
                        <th className="px-4 py-3 rounded-l-lg">Shop Name</th>
                        <th className="px-4 py-3">Category</th>
                        <th className="px-4 py-3">Owner</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 rounded-r-lg">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {shops.length === 0 ? (
                        <tr><td colSpan="5" className="text-center py-10 text-gray-400">No shops found</td></tr>
                      ) : shops.map(shop => (
                        <tr key={shop._id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-4 font-medium text-gray-900">{shop.name}</td>
                          <td className="px-4 py-4 text-gray-600">{shop.category}</td>
                          <td className="px-4 py-4 text-gray-600">{shop.owner?.name} <br/><span className="text-xs text-gray-400">{shop.owner?.email}</span></td>
                          <td className="px-4 py-4">
                            <span className={`badge ${shop.status === 'approved' ? 'badge-approved' : shop.status === 'pending' ? 'badge-pending' : 'badge-rejected'}`}>
                              {shop.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex gap-2">
                              {shop.status === 'pending' && (
                                <>
                                  <button onClick={() => handleApprove(shop._id)} className="p-1.5 text-green-600 bg-green-50 rounded-lg hover:bg-green-100" title="Approve"><FiCheck size={16}/></button>
                                  <button onClick={() => setShopToReject(shop._id)} className="p-1.5 text-red-600 bg-red-50 rounded-lg hover:bg-red-100" title="Reject"><FiX size={16}/></button>
                                </>
                              )}
                              <button onClick={() => handleDeleteShop(shop._id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg" title="Delete"><FiTrash2 size={16}/></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {/* Users Table */}
                {activeTab === 'users' && (
                  <table className="w-full text-left text-sm whitespace-nowrap">
                    <thead className="bg-gray-50 text-gray-600 font-medium">
                      <tr>
                        <th className="px-4 py-3 rounded-l-lg">User</th>
                        <th className="px-4 py-3">Role</th>
                        <th className="px-4 py-3">Joined</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 rounded-r-lg">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {users.length === 0 ? (
                        <tr><td colSpan="5" className="text-center py-10 text-gray-400">No users found</td></tr>
                      ) : users.map(u => (
                        <tr key={u._id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-4">
                            <div className="font-medium text-gray-900">{u.name}</div>
                            <div className="text-xs text-gray-500">{u.email}</div>
                          </td>
                          <td className="px-4 py-4 uppercase text-xs font-semibold text-gray-500">{u.role}</td>
                          <td className="px-4 py-4 text-gray-600">{new Date(u.createdAt).toLocaleDateString()}</td>
                          <td className="px-4 py-4">
                            {u.isSuspended ? <span className="badge badge-rejected">SUSPENDED</span> : <span className="badge badge-approved">ACTIVE</span>}
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex gap-2">
                              <button onClick={() => handleSuspendUser(u._id)} className={`p-1.5 rounded-lg transition-colors ${u.isSuspended ? 'text-green-600 bg-green-50 hover:bg-green-100' : 'text-amber-600 bg-amber-50 hover:bg-amber-100'}`} title={u.isSuspended ? 'Unsuspend' : 'Suspend'}>
                                {u.isSuspended ? <FiCheckCircle size={16}/> : <FiShieldOff size={16}/>}
                              </button>
                              <button onClick={() => handleDeleteUser(u._id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg" title="Delete"><FiTrash2 size={16}/></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Rejection Modal */}
      {shopToReject && (
        <div className="modal-backdrop">
          <div className="modal-box p-6">
            <h3 className="text-xl font-bold mb-4">Reject Shop Request</h3>
            <form onSubmit={handleReject}>
              <label className="label">Reason for rejection</label>
              <textarea value={rejectReason} onChange={e => setRejectReason(e.target.value)}
                className="input-field mb-5" rows={3} placeholder="Does not meet our guidelines..." required />
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShopToReject(null)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-danger">Confirm Rejection</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
