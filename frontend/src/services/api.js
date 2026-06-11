import axios from 'axios'

const API = axios.create({
  baseURL: '/api',
  timeout: 30000,
})

// Attach token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('localfind_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle 401 globally
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('localfind_token')
      localStorage.removeItem('localfind_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth
export const register = (data) => API.post('/auth/register', data)
export const login = (data) => API.post('/auth/login', data)
export const getMe = () => API.get('/auth/me')
export const updateProfile = (data) => API.put('/auth/profile', data)
export const changePassword = (data) => API.put('/auth/change-password', data)
export const getNotifications = () => API.get('/auth/notifications')
export const markNotificationsRead = () => API.put('/auth/notifications/read')

// Shops
export const getShops = (params) => API.get('/shops', { params })
export const getFeaturedShops = () => API.get('/shops/featured')
export const getMyShops = () => API.get('/shops/my-shops')
export const getShop = (id) => API.get(`/shops/${id}`)
export const createShop = (data) => API.post('/shops', data, { headers: { 'Content-Type': 'multipart/form-data' } })
export const updateShop = (id, data) => API.put(`/shops/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } })
export const deleteShop = (id) => API.delete(`/shops/${id}`)
export const deleteShopImage = (id, publicId) => API.delete(`/shops/${id}/image`, { data: { publicId } })

// Menu
export const getMenu = (shopId) => API.get(`/menu/${shopId}`)
export const createMenuItem = (data) => API.post('/menu', data, { headers: { 'Content-Type': 'multipart/form-data' } })
export const updateMenuItem = (id, data) => API.put(`/menu/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } })
export const deleteMenuItem = (id) => API.delete(`/menu/${id}`)

// Reviews
export const getReviews = (shopId) => API.get(`/reviews/${shopId}`)
export const createReview = (data) => API.post('/reviews', data)
export const updateReview = (id, data) => API.put(`/reviews/${id}`, data)
export const deleteReview = (id) => API.delete(`/reviews/${id}`)

// Favorites
export const getFavorites = () => API.get('/users/favorites')
export const addFavorite = (shopId) => API.post(`/users/favorites/${shopId}`)
export const removeFavorite = (shopId) => API.delete(`/users/favorites/${shopId}`)
export const getMyReviews = () => API.get('/users/my-reviews')

// Admin
export const getAdminStats = () => API.get('/admin/stats')
export const getAdminShops = (params) => API.get('/admin/shops', { params })
export const approveShop = (id) => API.put(`/admin/shops/${id}/approve`)
export const rejectShop = (id, reason) => API.put(`/admin/shops/${id}/reject`, { reason })
export const adminDeleteShop = (id) => API.delete(`/admin/shops/${id}`)
export const featureShop = (id, isFeatured) => API.put(`/admin/shops/${id}/feature`, { isFeatured })
export const getAdminUsers = (params) => API.get('/admin/users', { params })
export const suspendUser = (id) => API.put(`/admin/users/${id}/suspend`)
export const adminDeleteUser = (id) => API.delete(`/admin/users/${id}`)
export const getAdminReviews = (params) => API.get('/admin/reviews', { params })
export const adminDeleteReview = (id) => API.delete(`/admin/reviews/${id}`)

export const CATEGORIES = [
  'Grocery','Restaurant','Bakery','Pharmacy','Electronics','Clothing',
  'Vegetables & Fruits','Dairy','Sweets & Desserts','Hardware','Stationery',
  'Salon & Spa','Medical','Bookstore','Mobile & Accessories','Jewellery',
  'Footwear','Toys','Sports','Furniture','Auto Parts','Flowers','Gifts',
  'Pet Store','Other'
]

export const KARNATAKA_DISTRICTS = [
  'Bagalkot','Ballari','Belagavi','Bengaluru Rural','Bengaluru Urban',
  'Bidar','Chamarajanagar','Chikkaballapur','Chikkamagaluru','Chitradurga',
  'Dakshina Kannada','Davanagere','Dharwad','Gadag','Hassan','Haveri',
  'Kalaburagi','Kodagu','Kolar','Koppal','Mandya','Mysuru','Raichur',
  'Ramanagara','Shivamogga','Tumakuru','Udupi','Uttara Kannada',
  'Vijayapura','Yadgir'
]

export default API
