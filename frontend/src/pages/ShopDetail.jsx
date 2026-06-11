import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { getShop, getMenu, getReviews, createReview, updateReview, deleteReview, addFavorite, removeFavorite } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { StarRating } from '../components/ShopCard'
import toast from 'react-hot-toast'
import { FiMapPin, FiPhone, FiClock, FiHeart, FiStar, FiExternalLink, FiEdit2, FiTrash2, FiMail, FiGlobe, FiNavigation } from 'react-icons/fi'

function ReviewForm({ shopId, existingReview, onDone }) {
  const [rating, setRating] = useState(existingReview?.rating || 0)
  const [comment, setComment] = useState(existingReview?.comment || '')
  const [hoveredStar, setHoveredStar] = useState(0)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!rating) return toast.error('Please select a rating')
    setLoading(true)
    try {
      if (existingReview) {
        await updateReview(existingReview._id, { rating, comment })
        toast.success('Review updated!')
      } else {
        await createReview({ shopId, rating, comment })
        toast.success('Review submitted!')
      }
      onDone()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to submit review')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-gray-50 rounded-2xl p-5 border border-gray-200">
      <h4 className="font-semibold mb-3">{existingReview ? 'Edit Your Review' : 'Write a Review'}</h4>
      <div className="flex gap-1 mb-3">
        {[1,2,3,4,5].map(star => (
          <button key={star} type="button"
            onMouseEnter={() => setHoveredStar(star)}
            onMouseLeave={() => setHoveredStar(0)}
            onClick={() => setRating(star)}
            className={`text-2xl transition-transform hover:scale-110 ${star <= (hoveredStar || rating) ? 'text-amber-400' : 'text-gray-300'}`}>
            ★
          </button>
        ))}
      </div>
      <textarea value={comment} onChange={e => setComment(e.target.value)}
        placeholder="Share your experience..." rows={3}
        className="input-field resize-none mb-3" required />
      <button type="submit" disabled={loading} id="submit-review-btn" className="btn-primary py-2.5 text-sm">
        {loading ? 'Submitting...' : existingReview ? 'Update Review' : 'Submit Review'}
      </button>
    </form>
  )
}

export default function ShopDetail() {
  const { id } = useParams()
  const { isAuthenticated, user, isFavorite, updateUser } = useAuth()
  const navigate = useNavigate()
  const [shop, setShop] = useState(null)
  const [menu, setMenu] = useState([])
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeImg, setActiveImg] = useState(0)
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [editingReview, setEditingReview] = useState(null)
  const [favorited, setFavorited] = useState(false)

  useEffect(() => {
    loadAll()
  }, [id])

  useEffect(() => {
    if (user && shop) setFavorited(isFavorite(shop._id))
  }, [user, shop])

  const loadAll = async () => {
    setLoading(true)
    try {
      const [shopRes, menuRes, reviewRes] = await Promise.all([
        getShop(id), getMenu(id), getReviews(id)
      ])
      setShop(shopRes.data.shop)
      setMenu(menuRes.data.items)
      setReviews(reviewRes.data.reviews)
    } catch {
      toast.error('Shop not found')
      navigate('/shops')
    } finally {
      setLoading(false)
    }
  }

  const handleFavorite = async () => {
    if (!isAuthenticated) return toast.error('Please login to save favorites')
    try {
      if (favorited) {
        await removeFavorite(shop._id)
        setFavorited(false)
        toast.success('Removed from favorites')
      } else {
        await addFavorite(shop._id)
        setFavorited(true)
        toast.success('Added to favorites!')
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed')
    }
  }

  const handleDeleteReview = async (reviewId) => {
    if (!confirm('Delete this review?')) return
    try {
      await deleteReview(reviewId)
      setReviews(prev => prev.filter(r => r._id !== reviewId))
      toast.success('Review deleted')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed')
    }
  }

  const myReview = reviews.find(r => r.user?._id === user?._id)
  const menuCategories = [...new Set(menu.map(item => item.category))]

  if (loading) return <div className="flex justify-center items-center min-h-screen pt-16"><div className="spinner" /></div>
  if (!shop) return null

  const mapsUrl = `https://www.google.com/maps?q=${shop.location?.lat},${shop.location?.lng}`
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${shop.location?.lat},${shop.location?.lng}`

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      {/* Image Gallery */}
      <div className="bg-black">
        <div className="relative h-72 md:h-96 overflow-hidden">
          {shop.images?.length > 0 ? (
            <>
              <img src={shop.images[activeImg]?.url} alt={shop.name}
                className="w-full h-full object-cover opacity-90" />
              {shop.images.length > 1 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                  {shop.images.map((_, i) => (
                    <button key={i} onClick={() => setActiveImg(i)}
                      className={`w-8 h-8 rounded-lg overflow-hidden border-2 transition-all ${i === activeImg ? 'border-white' : 'border-transparent opacity-60'}`}>
                      <img src={shop.images[i]?.url} className="w-full h-full object-cover" alt="" />
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary-800 to-primary-600 flex items-center justify-center">
              <span className="text-white text-8xl opacity-30">🏪</span>
            </div>
          )}
          {/* Badge */}
          <div className="absolute top-4 left-4">
            <span className={`badge text-sm ${shop.status === 'approved' ? 'badge-approved' : 'badge-pending'}`}>
              {shop.category}
            </span>
          </div>
        </div>
      </div>

      <div className="page-container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* ===== LEFT: Main Info ===== */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header */}
            <div className="card p-6">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">{shop.name}</h1>
                  <div className="flex items-center gap-3 flex-wrap">
                    <StarRating rating={shop.avgRating} count={shop.reviewCount} />
                    <span className="text-gray-400 text-sm">•</span>
                    <span className="text-gray-500 text-sm">{reviews.length} review{reviews.length !== 1 ? 's' : ''}</span>
                  </div>
                </div>
                <button onClick={handleFavorite} id="favorite-btn"
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl border-2 font-medium text-sm transition-all ${favorited ? 'bg-red-50 border-red-200 text-red-600' : 'border-gray-200 text-gray-600 hover:border-red-200 hover:text-red-500'}`}>
                  <FiHeart className={favorited ? 'fill-current' : ''} />
                  {favorited ? 'Saved' : 'Save'}
                </button>
              </div>
              <p className="text-gray-600 mt-4 leading-relaxed">{shop.description}</p>
            </div>

            {/* Menu */}
            {menu.length > 0 && (
              <div className="card p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-5">Menu & Items</h2>
                {menuCategories.map(cat => (
                  <div key={cat} className="mb-6 last:mb-0">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">{cat}</h3>
                    <div className="space-y-3">
                      {menu.filter(item => item.category === cat).map(item => (
                        <div key={item._id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                          {item.image?.url ? (
                            <img src={item.image.url} alt={item.name}
                              className="w-16 h-16 object-cover rounded-xl flex-shrink-0" />
                          ) : (
                            <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center flex-shrink-0">
                              <span className="text-2xl">{item.isVeg ? '🥦' : '🍖'}</span>
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className={`w-4 h-4 border-2 flex-shrink-0 rounded-sm ${item.isVeg ? 'border-green-500' : 'border-red-500'} flex items-center justify-center`}>
                                <span className={`w-2 h-2 rounded-full ${item.isVeg ? 'bg-green-500' : 'bg-red-500'}`} />
                              </span>
                              <h4 className="font-medium text-gray-900 truncate">{item.name}</h4>
                            </div>
                            {item.description && <p className="text-xs text-gray-500 mt-0.5 truncate">{item.description}</p>}
                            {!item.isAvailable && <span className="text-xs text-red-500">Currently unavailable</span>}
                          </div>
                          <div className="font-bold text-primary-700 text-sm flex-shrink-0">₹{item.price}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Reviews */}
            <div className="card p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-xl font-bold text-gray-900">
                  Reviews <span className="text-gray-400 font-normal text-base">({reviews.length})</span>
                </h2>
                {isAuthenticated && !myReview && (
                  <button onClick={() => setShowReviewForm(o => !o)} id="write-review-btn" className="btn-primary py-2 px-4 text-sm">
                    <FiStar size={14} /> Write Review
                  </button>
                )}
              </div>

              {(showReviewForm || editingReview) && (
                <div className="mb-5">
                  <ReviewForm shopId={shop._id} existingReview={editingReview}
                    onDone={() => { setShowReviewForm(false); setEditingReview(null); loadAll() }} />
                </div>
              )}

              {reviews.length === 0 ? (
                <div className="text-center py-10 text-gray-400">
                  <FiStar size={40} className="mx-auto mb-3 opacity-30" />
                  <p>No reviews yet. Be the first to review!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {reviews.map(review => (
                    <div key={review._id} className="border-b border-gray-100 pb-4 last:border-0 last:pb-0">
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center">
                            <span className="font-bold text-primary-700 text-sm">{review.user?.name?.[0]}</span>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 text-sm">{review.user?.name}</p>
                            <div className="flex items-center gap-2">
                              <StarRating rating={review.rating} count={0} />
                              <span className="text-xs text-gray-400">{new Date(review.createdAt).toLocaleDateString('en-IN')}</span>
                              {review.isEdited && <span className="text-xs text-gray-400">(edited)</span>}
                            </div>
                          </div>
                        </div>
                        {(user?._id === review.user?._id || user?.role === 'creator') && (
                          <div className="flex gap-2">
                            {user?._id === review.user?._id && (
                              <button onClick={() => { setEditingReview(review); setShowReviewForm(false) }}
                                className="text-gray-400 hover:text-primary-600 transition-colors p-1">
                                <FiEdit2 size={14} />
                              </button>
                            )}
                            <button onClick={() => handleDeleteReview(review._id)}
                              className="text-gray-400 hover:text-red-600 transition-colors p-1">
                              <FiTrash2 size={14} />
                            </button>
                          </div>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mt-2 ml-12 leading-relaxed">{review.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ===== RIGHT: Info Card ===== */}
          <div className="space-y-5">
            {/* Contact & Hours */}
            <div className="card p-5">
              <h3 className="font-semibold text-gray-800 mb-4">Shop Information</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <FiMapPin className="text-primary-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-gray-700">Address</p>
                    <p className="text-gray-500">{shop.address?.street}, {shop.address?.city}</p>
                    <p className="text-gray-500">{shop.address?.district} – {shop.address?.pincode}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <FiClock className="text-primary-500 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-gray-700">Hours</p>
                    <p className="text-gray-500">{shop.openingHours} – {shop.closingHours}</p>
                    <p className="text-gray-400 text-xs">{shop.workingDays?.join(', ')}</p>
                  </div>
                </div>
                {shop.contact?.phone && (
                  <div className="flex items-center gap-3">
                    <FiPhone className="text-primary-500 flex-shrink-0" />
                    <div>
                      <p className="font-medium text-gray-700">Phone</p>
                      <a href={`tel:${shop.contact.phone}`} className="text-primary-600 hover:underline">{shop.contact.phone}</a>
                      {shop.contact.altPhone && <p className="text-gray-500">{shop.contact.altPhone}</p>}
                    </div>
                  </div>
                )}
                {shop.contact?.email && (
                  <div className="flex items-center gap-3">
                    <FiMail className="text-primary-500 flex-shrink-0" />
                    <a href={`mailto:${shop.contact.email}`} className="text-primary-600 hover:underline text-xs truncate">{shop.contact.email}</a>
                  </div>
                )}
                {shop.contact?.website && (
                  <div className="flex items-center gap-3">
                    <FiGlobe className="text-primary-500 flex-shrink-0" />
                    <a href={shop.contact.website} target="_blank" rel="noreferrer" className="text-primary-600 hover:underline text-xs truncate">{shop.contact.website}</a>
                  </div>
                )}
              </div>

              <div className="mt-5 space-y-2">
                <a href={directionsUrl} target="_blank" rel="noreferrer" id="get-directions-btn"
                  className="btn-primary w-full justify-center text-sm py-2.5">
                  <FiNavigation size={14} /> Get Directions
                </a>
                <a href={mapsUrl} target="_blank" rel="noreferrer" id="view-map-btn"
                  className="btn-secondary w-full justify-center text-sm py-2.5">
                  <FiExternalLink size={14} /> View on Maps
                </a>
              </div>
            </div>

            {/* Embedded Map */}
            <div className="card overflow-hidden">
              <div className="h-48 bg-gray-100">
                <iframe
                  title={`${shop.name} location`}
                  src={`https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d3000!2d${shop.location?.lng}!3d${shop.location?.lat}!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sen!2sin`}
                  width="100%" height="100%" style={{border:0}} allowFullScreen loading="lazy" />
              </div>
              <div className="px-4 py-3 text-xs text-gray-500 flex items-center gap-1">
                <FiMapPin size={12} className="text-primary-400" />
                {shop.address?.fullAddress || `${shop.address?.city}, ${shop.address?.district}`}
              </div>
            </div>

            {/* Back link */}
            <Link to="/shops" className="block text-center text-sm text-primary-600 hover:underline">
              ← Back to All Shops
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
