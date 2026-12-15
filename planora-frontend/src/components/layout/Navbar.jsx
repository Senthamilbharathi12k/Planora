
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Store, Menu, X } from 'lucide-react'
import './Navbar.css'

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  const closeMenu = () => setIsMenuOpen(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })

    handleScroll()

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  return (
    <header
      className={`navbar ${isScrolled ? 'navbar-scrolled' : ''}`}
    >
      <div className="navbar-container">

        {/* Logo */}
        <Link to="/" className="navbar-logo" onClick={closeMenu}>
          <Store size={28} />
          <span>Planora</span>
        </Link>

        {/* Navigation Links */}
        <nav className={`navbar-links ${isMenuOpen ? 'active' : ''}`}>

          <Link to="/" className="nav-link" onClick={closeMenu}>
            Home
          </Link>

          <a href="#features" className="nav-link" onClick={closeMenu}>
            Features
          </a>

          <a href="#how-it-works" className="nav-link" onClick={closeMenu}>
            How It Works
          </a>

          <a href="#about" className="nav-link" onClick={closeMenu}>
            About
          </a>

          {/* Mobile Buttons */}
          <div className="mobile-auth-buttons">

            <Link to="/login" className="mobile-login" onClick={closeMenu}>
              Login
            </Link>

            <Link
              to="/register"
              className="mobile-get-started"
              onClick={closeMenu}
            >
              Get Started
            </Link>

          </div>
        </nav>

        {/* Desktop Buttons */}
        <div className="navbar-actions">

          <Link to="/login" className="login-btn">
            Login
          </Link>

          <Link to="/register" className="get-started-btn">
            Get Started
          </Link>

        </div>

        {/* Mobile Menu */}
        <button
          className="mobile-menu-btn"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? <X size={27} /> : <Menu size={27} />}
        </button>

      </div>
    </header>
  )
}

export default Navbar
