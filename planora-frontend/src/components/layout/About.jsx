
import {
  Target,
  Lightbulb,
  Compass,
  TrendingUp,
  ArrowRight
} from 'lucide-react'

import './About.css'

const highlights = [
  {
    icon: Target,
    title: 'Clear Business Direction',
    description:
      'Organize your business idea and turn it into a structured plan.'
  },
  {
    icon: Compass,
    title: 'Smarter Decisions',
    description:
      'Explore locations and understand your business requirements.'
  },
  {
    icon: TrendingUp,
    title: 'Financial Clarity',
    description:
      'Estimate investments, expenses and expected business returns.'
  }
]

function About() {
  return (
    <section className="about-section" id="about">

      <div className="about-container">

        {/* About Visual */}
        <div className="about-visual">

          <div className="about-visual-main">

            <div className="about-visual-icon">
              <Lightbulb size={48} strokeWidth={1.4} />
            </div>

            <span className="about-visual-label">
              EVERY GREAT BUSINESS
            </span>

            <h3>
              Begins With
              <span> An Idea.</span>
            </h3>

            <p>
              Plan it. Visualize it. Build it.
            </p>

          </div>

          <div className="about-visual-badge">
            <Target size={22} />
            <span>Built Around Your Vision</span>
          </div>

        </div>

        {/* About Content */}
        <div className="about-content">

          <span className="about-label">
            ABOUT PLANORA
          </span>

          <h2>
            Your Vision Deserves
            <span> A Better Plan.</span>
          </h2>

          <p className="about-description">
            Starting a business involves many important decisions.
            Choosing the right location, planning your investment
            and designing your business space can feel overwhelming.
          </p>

          <p className="about-description">
            Planora brings these planning activities together in
            one platform, helping aspiring entrepreneurs organize
            their ideas and prepare for their business journey.
          </p>

          {/* Highlights */}
          <div className="about-highlights">

            {highlights.map((item, index) => {
              const Icon = item.icon

              return (
                <div className="about-highlight" key={index}>

                  <div className="about-highlight-icon">
                    <Icon size={22} />
                  </div>

                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>

                </div>
              )
            })}

          </div>

          <a href="#features" className="about-link">
            Explore Planora Features
            <ArrowRight size={18} />
          </a>

        </div>

      </div>

    </section>
  )
}

export default About
