
import { Link } from 'react-router-dom'
import {
  Store,
  ArrowUp,
  Mail,
  MapPin,
  Camera,
  Users
} from 'lucide-react'

import './Footer.css'

function Footer() {
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  return (
    <footer className="footer-section">

      <div className="footer-container">

        {/* Footer Main */}
        <div className="footer-main">

          {/* Brand */}
          <div className="footer-brand">

            <Link to="/" className="footer-logo">
              <Store size={30} />
              <span>Planora</span>
            </Link>

            <p>
              Turn your business idea into reality.
              Plan, visualize and prepare your dream
              business with Planora.
            </p>

            <div className="footer-socials">
              <a href="#" aria-label="Instagram">
                <Camera size={20} />
              </a>

              <a href="#" aria-label="LinkedIn">
                <Users size={20} />
              </a>

              <a href="#" aria-label="Facebook">
                <Store size={20} />
              </a>
            </div>

          </div>

          {/* Quick Links */}
          <div className="footer-column">

            <h3>Quick Links</h3>

            <Link to="/">Home</Link>
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#about">About Us</a>

          </div>

          {/* Our Modules */}
          <div className="footer-column">

            <h3>Our Modules</h3>

            <a href="#features">Business Profile</a>
            <a href="#features">Location Analysis</a>
            <a href="#features">Financial Planning</a>
            <a href="#features">3D Business Designer</a>
            <a href="#features">Dashboard & Reports</a>

          </div>

          {/* Contact */}
          <div className="footer-column footer-contact">

            <h3>Get In Touch</h3>

            <p>
              <Mail size={17} />
              <span>Contact us through our platform</span>
            </p>

            <p>
              <MapPin size={17} />
              <span>India</span>
            </p>

          </div>

        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom">

          <p>
            © {new Date().getFullYear()} Planora.
            All rights reserved.
          </p>

          <p className="footer-tagline">
            PLAN YOUR IDEA. BUILD YOUR FUTURE.
          </p>

          <button
            className="footer-top-btn"
            onClick={scrollToTop}
            aria-label="Back to top"
          >
            <ArrowUp size={20} />
          </button>

        </div>

      </div>

    </footer>
  )
}

export default Footer
