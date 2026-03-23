import { Link } from 'react-router-dom'

const features = [
  {
    title: 'Drag-and-Drop Builder',
    description:
      'Create custom dashboards by dragging and arranging widgets on a flexible grid layout. No coding required.',
  },
  {
    title: 'Rich Chart Widgets',
    description:
      'Choose from line charts, bar charts, pie charts, funnel charts, KPI cards, and data tables to visualize your data.',
  },
  {
    title: 'Live Preview',
    description:
      'See your dashboard come to life instantly as you configure widgets, adjust colors, and map data sources.',
  },
  {
    title: 'Pre-Built Templates',
    description:
      'Get started quickly with professionally designed dashboard templates for common analytics use cases.',
  },
  {
    title: 'Share Anywhere',
    description:
      'Generate shareable links to give anyone read-only access to your dashboards — no login required.',
  },
]

export default function LandingPage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-500 to-primary-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
          <img src="/logo.png" alt="InsightDash" className="h-16 w-16 mx-auto mb-6" />
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4">
            Build Beautiful Dashboards
          </h1>
          <p className="text-lg sm:text-xl text-primary-100 max-w-2xl mx-auto mb-8">
            A drag-and-drop analytics dashboard builder with live chart widgets.
            Create, customize, and share stunning dashboards in minutes.
          </p>
          <div className="flex justify-center gap-4">
            <Link
              to="/register"
              className="bg-white text-primary-600 font-semibold px-6 py-3 rounded-lg shadow hover:bg-primary-50 transition-colors"
            >
              Get Started Free
            </Link>
            <Link
              to="/login"
              className="border-2 border-white text-white font-semibold px-6 py-3 rounded-lg hover:bg-white/10 transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Everything you need to build great dashboards
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-3xl mx-auto text-center px-4">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Ready to build your first dashboard?
          </h2>
          <p className="text-gray-600 mb-8">
            Join InsightDash today and start turning your data into beautiful, shareable dashboards.
          </p>
          <Link
            to="/register"
            className="inline-block bg-primary-500 text-white font-semibold px-8 py-3 rounded-lg shadow hover:bg-primary-600 transition-colors"
          >
            Create Your Free Account
          </Link>
        </div>
      </section>
    </div>
  )
}
