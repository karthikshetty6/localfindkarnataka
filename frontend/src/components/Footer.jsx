import { Link } from 'react-router-dom'
import { FiMapPin, FiPhone, FiFacebook, FiTwitter, FiInstagram, FiYoutube } from 'react-icons/fi'

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="page-container py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <FiMapPin className="text-white text-sm" />
              </div>
              <span className="text-white font-bold text-xl">Local<span className="text-primary-400">Find</span></span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              Discover and connect with trusted local businesses across Karnataka. Supporting local entrepreneurs since 2024.
            </p>
            <div className="flex gap-3">
              {[FiFacebook, FiTwitter, FiInstagram, FiYoutube].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 bg-gray-800 hover:bg-primary-600 rounded-lg flex items-center justify-center transition-colors duration-200">
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              {[
                { to: '/', label: 'Home' },
                { to: '/shops', label: 'Browse Shops' },
                { to: '/register?role=shopkeeper', label: 'Register Your Shop' },
                { to: '/about', label: 'About Us' },
                { to: '/contact', label: 'Contact' },
              ].map(link => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-gray-400 hover:text-primary-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-white font-semibold mb-4">Popular Categories</h3>
            <ul className="space-y-2">
              {['Grocery','Restaurant','Bakery','Pharmacy','Electronics','Clothing','Dairy','Sweets & Desserts'].map(cat => (
                <li key={cat}>
                  <Link to={`/shops?category=${cat}`} className="text-sm text-gray-400 hover:text-primary-400 transition-colors">
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4">Contact Us</h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <FiMapPin className="text-primary-400 mt-0.5 flex-shrink-0" size={16} />
                <span className="text-sm text-gray-400">MG Road, Bengaluru, Karnataka 560001</span>
              </div>
              <div className="flex items-center gap-3">
                <FiPhone className="text-primary-400 flex-shrink-0" size={16} />
                <span className="text-sm text-gray-400">+91 80 1234 5678</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-primary-400 flex-shrink-0 text-sm">@</span>
                <span className="text-sm text-gray-400">support@localfind.com</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-gray-800">
        <div className="page-container py-5 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-sm text-gray-500">© {new Date().getFullYear()} LocalFind. All rights reserved.</p>
          <div className="flex gap-5 text-sm">
            <Link to="/privacy" className="text-gray-500 hover:text-primary-400 transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="text-gray-500 hover:text-primary-400 transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
