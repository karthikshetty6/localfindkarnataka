import { FiMapPin, FiUsers, FiShield, FiHeart } from 'react-icons/fi'

export default function About() {
  return (
    <div className="min-h-screen pt-16">
      {/* Hero */}
      <div className="gradient-bg text-white py-20">
        <div className="page-container text-center max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">Empowering Local Businesses in Karnataka</h1>
          <p className="text-lg text-blue-100 leading-relaxed">
            LocalFind was born out of a simple idea: making it easier for people to discover the amazing local shops in their neighborhood, while giving small businesses a platform to shine.
          </p>
        </div>
      </div>

      <div className="page-container py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-20">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Mission</h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              We believe that local businesses are the heartbeat of our communities. In an era dominated by mega-corporations and giant e-commerce platforms, small neighborhood shops often struggle to get the visibility they deserve.
            </p>
            <p className="text-gray-600 leading-relaxed mb-4">
              Our mission is to bridge this gap. We provide a modern, accessible, and completely free platform for local shopkeepers across Karnataka to showcase their products, share their stories, and connect with customers in their area.
            </p>
            <p className="text-gray-600 leading-relaxed">
              Whether you're looking for fresh groceries, a hidden gem of a restaurant, or a reliable local pharmacy, LocalFind is your trusted guide.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <img src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&q=80" alt="Local grocery" className="rounded-2xl shadow-lg" />
            <img src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&q=80" alt="Restaurant" className="rounded-2xl shadow-lg mt-8" />
          </div>
        </div>

        {/* Values */}
        <div className="text-center mb-12">
          <h2 className="section-title">Our Core Values</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {[
            { icon: FiMapPin, title: 'Local First', desc: 'Prioritizing neighborhood businesses and community growth.' },
            { icon: FiUsers, title: 'Community', desc: 'Building strong connections between shopkeepers and residents.' },
            { icon: FiShield, title: 'Trust', desc: 'Verifying shops and encouraging honest customer reviews.' },
            { icon: FiHeart, title: 'Support', desc: 'Providing free tools for small businesses to succeed online.' },
          ].map(v => (
            <div key={v.title} className="text-center p-6 bg-gray-50 rounded-2xl">
              <v.icon size={32} className="mx-auto text-primary-600 mb-4" />
              <h3 className="text-lg font-bold text-gray-900 mb-2">{v.title}</h3>
              <p className="text-gray-600 text-sm">{v.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
