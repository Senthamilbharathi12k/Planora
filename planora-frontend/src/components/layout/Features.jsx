
import {
  ShieldCheck,
  UserRound,
  MapPinned,
  Calculator,
  Box,
  ChartNoAxesCombined,
  ArrowUpRight
} from 'lucide-react'

import './Features.css'

const features = [
  {
    id: '01',
    icon: ShieldCheck,
    title: 'Authentication & User Management',
    description:
      'Create your account securely, manage your profile and keep your business planning journey organized.',
    tag: 'Secure Access'
  },
  {
    id: '02',
    icon: UserRound,
    title: 'Business Profile & Requirements',
    description:
      'Define your business idea, preferred business type, requirements and personal planning preferences.',
    tag: 'Your Business'
  },
  {
    id: '03',
    icon: MapPinned,
    title: 'Location Recommendation & Analysis',
    description:
      'Explore suitable business locations and understand nearby places to make smarter location decisions.',
    tag: 'Smart Location'
  },
  {
    id: '04',
    icon: Calculator,
    title: 'Investment & Financial Calculator',
    description:
      'Estimate startup investment, operating expenses, expected revenue and potential business profit.',
    tag: 'Financial Planning'
  },
  {
    id: '05',
    icon: Box,
    title: 'Interactive 2D & 3D Business Designer',
    description:
      'Visualize your business space, arrange interiors and explore your dream business design in 3D.',
    tag: 'Space Design'
  },
  {
    id: '06',
    icon: ChartNoAxesCombined,
    title: 'Business Dashboard & Reports',
    description:
      'View your business planning progress, financial summaries and important planning information in one place.',
    tag: 'Track Progress'
  }
]

function Features() {
  return (
    <section className="features-section" id="features">

      <div className="features-container">

        {/* Section Heading */}
        <div className="features-heading">

          <span className="features-label">
            WHAT PLANORA OFFERS
          </span>

          <h2>
            Everything You Need
            <span> To Build Your Business</span>
          </h2>

          <p>
            From your first business idea to the final design,
            Planora brings your entire business planning journey
            together in one platform.
          </p>

        </div>

        {/* Feature Cards */}
        <div className="features-grid">

          {features.map((feature) => {
            const Icon = feature.icon

            return (
              <article className="feature-card" key={feature.id}>

                <div className="feature-card-top">

                  <span className="feature-number">
                    {feature.id}
                  </span>

                  <div className="feature-icon">
                    <Icon size={27} strokeWidth={1.7} />
                  </div>

                  <ArrowUpRight
                    className="feature-arrow"
                    size={21}
                  />

                </div>

                <span className="feature-tag">
                  {feature.tag}
                </span>

                <h3>{feature.title}</h3>

                <p>{feature.description}</p>

                <div className="feature-card-line" />

              </article>
            )
          })}

        </div>

        {/* Bottom Message */}
        <div className="features-bottom">

          <span className="features-bottom-line" />

          <p>
            YOUR IDEA. YOUR PLAN. YOUR BUSINESS.
          </p>

          <span className="features-bottom-line" />

        </div>

      </div>

    </section>
  )
}

export default Features
