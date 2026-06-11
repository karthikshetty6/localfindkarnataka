import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getFavorites, getMyReviews, deleteReview } from '../../services/api'
import ShopCard, { StarRating } from '../../components/ShopCard'
import toast from 'react-hot-toast'
import { FiHeart, FiStar, FiTrash2 } from 'react-icons/fi'

export default function UserDashboard() {
  const [activeTab, setActiveTab] = useState('favorites')
  const [favorites, setFavorites] = useState([])
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [favRes, revRes] = await Promise.all([getFavorites(), getMyReviews()])
      setFavorites(favRes.data.favorites || [])
      setReviews(revRes.data.reviews || [])
    } catch (err) {
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteReview = async (id) => {
    if (!confirm('Are you sure you want to delete this review?')) return
    try {
      await deleteReview(id)
      setReviews(prev => prev.filter(r => r._id !== id))
      toast.success('Review deleted')
    } catch {
      toast.error('Failed to delete review')
    }
  }

  if (loading) return <div className="flex justify-center items-center min-h-screen"><div className="spinner" /></div>

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <div className="bg-primary-700 text-white pt-10 pb-20">
        <div className="page-container">
          <h1 className="text-3xl font-bold mb-2">My Account</h1>
          <p className="text-blue-200">Manage your saved shops and reviews</p>
        </div>
      </div>

      <div className="page-container -mt-10 pb-20">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-gray-100">
            <button onClick={() => setActiveTab('favorites')}
              className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-medium transition-colors ${activeTab === 'favorites' ? 'text-primary-600 border-b-2 border-primary-600 bg-primary-50/50' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}>
              <FiHeart /> Saved Shops ({favorites.length})
            </button>
            <button onClick={() => setActiveTab('reviews')}
              className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-medium transition-colors ${activeTab === 'reviews' ? 'text-primary-600 border-b-2 border-primary-600 bg-primary-50/50' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}>
              <FiStar /> My Reviews ({reviews.length})
            </button>
          </div>

          <div className="p-6">
            {/* Favorites Tab */}
            {activeTab === 'favorites' && (
              <div>
                {favorites.length === 0 ? (
                  <div className="text-center py-12">
                    <FiHeart size={48} className="mx-auto text-gray-200 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-1">No saved shops</h3>
                    <p className="text-gray-500 mb-6">You haven't added any shops to your favorites yet.</p>
                    <Link to="/shops" className="btn-primary">Browse Shops</Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {favorites.map(shop => <ShopCard key={shop._id} shop={shop} />)}
                  </div>
                )}
              </div>
            )}

            {/* Reviews Tab */}
            {activeTab === 'reviews' && (
              <div className="space-y-4">
                {reviews.length === 0 ? (
                  <div className="text-center py-12">
                    <FiStar size={48} className="mx-auto text-gray-200 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-1">No reviews yet</h3>
                    <p className="text-gray-500 mb-6">You haven't written any reviews.</p>
                    <Link to="/shops" className="btn-primary">Find Shops to Review</Link>
                  </div>
                ) : (
                  reviews.map(review => (
                    <div key={review._id} className="border border-gray-100 rounded-xl p-5 hover:border-gray-200 hover:shadow-sm transition-all">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <Link to={`/shops/${review.shop?._id}`} className="font-semibold text-gray-900 hover:text-primary-600 transition-colors">
                            {review.shop?.name}
                          </Link>
                          <div className="flex items-center gap-3 mt-1">
                            <StarRating rating={review.rating} count={0} />
                            <span className="text-xs text-gray-400">{new Date(review.createdAt).toLocaleDateString('en-IN')}</span>
                          </div>
                        </div>
                        <button onClick={() => handleDeleteReview(review._id)} className="text-gray-400 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition-colors">
                          <FiTrash2 />
                        </button>
                      </div>
                      <p className="text-gray-600 text-sm leading-relaxed bg-gray-50 p-3 rounded-lg">{review.comment}</p>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
