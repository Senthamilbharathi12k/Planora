
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import './Hero.css'

function Hero() {
  return (
    <section className="hero-section">

      {/* Cinematic Story Video Background */}
      <div className="hero-video-background">
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
        >
          <source
            src="/videos/planora-hero.mp4"
            type="video/mp4"
          />
        </video>
      </div>

      {/* Dark Overlay */}
      <div className="hero-overlay" />

      {/* Gold Glow */}
      <div className="hero-gold-glow" />

      {/* Hero Content */}
      <div className="hero-content">

        <span className="hero-label">
          SMART BUSINESS PLANNING PLATFORM
        </span>

        <h1>
          Turn Your Business
          <span> Idea Into Reality</span>
        </h1>

        <p>
          Plan your business, discover the right location,
          calculate your investment and design your dream space
          with Planora.
        </p>

        <div className="hero-actions">

          <Link to="/login" className="hero-primary-btn">
            Get Started <ArrowRight size={18} />
          </Link>

          <a href="#features" className="hero-secondary-btn">
            Explore Features
          </a>

        </div>

        <div className="hero-scene-caption">
          YOUR BUSINESS JOURNEY STARTS HERE
        </div>

      </div>

      <div className="hero-bottom-glow" />

    </section>
  )
}

export default Hero
