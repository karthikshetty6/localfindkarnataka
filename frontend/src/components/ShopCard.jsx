import { Link } from 'react-router-dom'
import { FiMapPin, FiStar, FiClock, FiPhone } from 'react-icons/fi'

const CATEGORY_COLORS = {
  'Grocery': 'bg-green-100 text-green-700',
  'Restaurant': 'bg-orange-100 text-orange-700',
  'Bakery': 'bg-amber-100 text-amber-700',
  'Pharmacy': 'bg-red-100 text-red-700',
  'Electronics': 'bg-blue-100 text-blue-700',
  'Clothing': 'bg-purple-100 text-purple-700',
  'Dairy': 'bg-cyan-100 text-cyan-700',
  'Sweets & Desserts': 'bg-pink-100 text-pink-700',
}

function StarRating({ rating, count }) {
  return (
    <div className="flex items-center gap-1">
      <div className="flex">
        {[1,2,3,4,5].map(star => (
          <svg key={star} className={`w-3.5 h-3.5 ${star <= Math.round(rating) ? 'text-amber-400' : 'text-gray-200'}`}
            fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
          </svg>
        ))}
      </div>
      <span className="text-xs text-gray-500">{rating > 0 ? rating.toFixed(1) : 'New'}</span>
      {count > 0 && <span className="text-xs text-gray-400">({count})</span>}
    </div>
  )
}

export default function ShopCard({ shop }) {
  const catColor = CATEGORY_COLORS[shop.category] || 'bg-gray-100 text-gray-700'
  const coverImage = shop.images?.[0]?.url || `https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=400&q=80`

  return (
    <Link to={`/shops/${shop._id}`} className="card card-hover group block animate-fade-in">
      {/* Image */}
      <div className="relative h-44 overflow-hidden bg-gray-100">
        <img src={coverImage} alt={shop.name} onError={e => e.target.src = 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=400&q=80'}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
        {/* Status badge for pending/rejected (shopkeeper view) */}
        {shop.status !== 'approved' && (
          <div className={`absolute top-2 left-2 badge ${shop.status === 'pending' ? 'badge-pending' : 'badge-rejected'}`}>
            {shop.status}
          </div>
        )}
        <span className={`absolute top-2 right-2 badge ${catColor}`}>{shop.category}</span>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 text-base mb-1 truncate group-hover:text-primary-600 transition-colors">
          {shop.name}
        </h3>

        <StarRating rating={shop.avgRating || 0} count={shop.reviewCount || 0} />

        <div className="mt-3 space-y-1.5">
          <div className="flex items-start gap-1.5 text-xs text-gray-500">
            <FiMapPin size={12} className="mt-0.5 flex-shrink-0 text-primary-400" />
            <span className="truncate">{shop.address?.city}, {shop.address?.district}</span>
          </div>
          {shop.openingHours && (
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <FiClock size={12} className="flex-shrink-0 text-primary-400" />
              <span>{shop.openingHours} – {shop.closingHours}</span>
            </div>
          )}
          {shop.contact?.phone && (
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <FiPhone size={12} className="flex-shrink-0 text-primary-400" />
              <span>{shop.contact.phone}</span>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 pb-4">
        <div className="w-full py-2 bg-primary-50 hover:bg-primary-100 text-primary-600 text-sm font-medium rounded-lg text-center transition-colors group-hover:bg-primary-600 group-hover:text-white">
          View Details →
        </div>
      </div>
    </Link>
  )
}

export { StarRating }
