
import {
  Lightbulb,
  ClipboardList,
  MapPin,
  Calculator,
  Box,
  Rocket
} from 'lucide-react'

import './HowItWorks.css'

const steps = [
  {
    number: '01',
    icon: Lightbulb,
    title: 'Start With Your Idea',
    description:
      'Begin with your business idea and choose the type of business you want to build.'
  },
  {
    number: '02',
    icon: ClipboardList,
    title: 'Define Your Requirements',
    description:
      'Create your business profile and specify your space, facilities and business requirements.'
  },
  {
    number: '03',
    icon: MapPin,
    title: 'Find The Right Location',
    description:
      'Explore suitable locations and analyze nearby places before making your decision.'
  },
  {
    number: '04',
    icon: Calculator,
    title: 'Plan Your Investment',
    description:
      'Calculate startup costs, monthly expenses, expected revenue and potential profit.'
  },
  {
    number: '05',
    icon: Box,
    title: 'Design Your Business',
    description:
      'Visualize your business interior with interactive 2D and 3D design tools.'
  },
  {
    number: '06',
    icon: Rocket,
    title: 'Prepare For Launch',
    description:
      'Review your business plan, track your progress and get ready to launch your business.'
  }
]

function HowItWorks() {
  return (
    <section className="how-section" id="how-it-works">

      <div className="how-container">

        {/* Section Heading */}
        <div className="how-heading">

          <span className="how-label">
            YOUR JOURNEY WITH PLANORA
          </span>

          <h2>
            From Business Idea
            <span> To Business Reality</span>
          </h2>

          <p>
            Follow a simple step-by-step process to plan,
            visualize and prepare your dream business with Planora.
          </p>

        </div>

        {/* Process Steps */}
        <div className="how-steps">

          {steps.map((step, index) => {
            const Icon = step.icon

            return (
              <article className="how-step" key={step.number}>

                <div className="how-step-visual">

                  <div className="how-step-icon">
                    <Icon size={29} strokeWidth={1.7} />
                  </div>

                  <span className="how-step-number">
                    {step.number}
                  </span>

                </div>

                <div className="how-step-content">

                  <span className="how-step-label">
                    STEP {step.number}
                  </span>

                  <h3>{step.title}</h3>

                  <p>{step.description}</p>

                </div>

                {index !== steps.length - 1 && (
                  <div className="how-step-connector" />
                )}

              </article>
            )
          })}

        </div>

        {/* Bottom Message */}
        <div className="how-bottom">

          <h3>
            Your Business Journey Starts With One Idea.
          </h3>

          <p>
            Let Planora help you turn that idea into reality.
          </p>

        </div>

      </div>

    </section>
  )
}

export default HowItWorks
