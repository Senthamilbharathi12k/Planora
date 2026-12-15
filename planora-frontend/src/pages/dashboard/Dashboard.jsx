
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Building2,
  MapPin,
  Wallet,
  Box,
  UserRound,
  ArrowUpRight,
  Calculator,
  Palette,
  Menu,
  X,
  LogOut
} from 'lucide-react'

import { logoutUser } from '../../services/authService'
import './Dashboard.css'

const quickActions = [
  {
    title: 'Business Profile',
    description: 'Add your business details and requirements.',
    icon: Building2,
    link: '/business-profile'
  },
  {
    title: 'Find Location',
    description: 'Explore suitable locations for your business.',
    icon: MapPin,
    link: '/location-recommendation'
  },
  {
    title: 'Financial Calculator',
    description: 'Estimate your business investment and expenses.',
    icon: Calculator,
    link: '/financial-calculator'
  },
  {
    title: '3D Business Designer',
    description: 'Create and customize your business space.',
    icon: Palette,
    link: '/business-designer'
  }
]

const readStorage = (key) => {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : null
  } catch (error) {
    console.error(`Unable to read ${key}:`, error)
    return null
  }
}

const formatCurrency = (value) => {
  const amount = Number(value)

  if (!Number.isFinite(amount)) return 'Not Available'

  return `₹${amount.toLocaleString('en-IN', {
    maximumFractionDigits: 2
  })}`
}

const getDashboardData = () => {
  return {
    profile: readStorage('planora_business_profile'),
    location: readStorage('planora_saved_location'),
    finance: readStorage('planora_financial_summary'),
    design: readStorage('planora_business_design')
  }
}

function Dashboard() {
  const navigate = useNavigate()

  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [isLoadingLocation, setIsLoadingLocation] = useState(true)
  const [dashboardData, setDashboardData] = useState(getDashboardData)

  // Fetch Dashboard data from backend APIs
  useEffect(() => {
    const fetchDashboardData = async () => {
      const token = localStorage.getItem('planora_token')

      if (!token) {
        setIsLoadingLocation(false)
        return
      }

      const headers = {
        Authorization: `Token ${token}`
      }

      const API_BASE = (
        import.meta.env.VITE_API_BASE_URL ||
        'http://127.0.0.1:8000/api'
      ).replace(/\/+$/, '')

      try {
        const [
          profileResponse,
          locationResponse,
          financeResponse,
          designResponse
        ] = await Promise.all([
          fetch(`${API_BASE}/business-profile/me/`, { headers }),
          fetch(`${API_BASE}/locations/saved/`, { headers }),
          fetch(`${API_BASE}/financial-calculator/`, { headers }),
          fetch(`${API_BASE}/business-designer/`, { headers })
        ])

        if (
          !profileResponse.ok ||
          !locationResponse.ok ||
          !financeResponse.ok ||
          !designResponse.ok
        ) {
          throw new Error('Unable to fetch dashboard data')
        }

        const [
          profileData,
          locationData,
          financeData,
          designData
        ] = await Promise.all([
          profileResponse.json(),
          locationResponse.json(),
          financeResponse.json(),
          designResponse.json()
        ])

        // Business Profile
        const profile = profileData
          ? {
              ...profileData,
              businessName: profileData.business_name,
              businessType: profileData.business_type
            }
          : null

        // Saved Location
        const location =
          Array.isArray(locationData) && locationData.length > 0
            ? {
                ...(locationData[0].location_data || {}),
                id: locationData[0].id,
                name: locationData[0].name,
                area: locationData[0].area,
                city: locationData[0].city,
                businessType: locationData[0].business_type,
                savedAt: locationData[0].updated_at
              }
            : null

        // Financial Plan
        const finance =
          Array.isArray(financeData) && financeData.length > 0
            ? {
                ...financeData[0],
                totalInvestment: Object.values(
                  financeData[0].initial_investment || {}
                ).reduce(
                  (total, value) => total + Number(value || 0),
                  0
                ),
                monthlyRevenue: financeData[0].monthly_revenue,
                monthlyProfit: financeData[0].monthly_profit
              }
            : null

        // Business Design
        const design =
          Array.isArray(designData) && designData.length > 0
            ? {
                ...designData[0],
                width: designData[0].room_structure?.width || 0,
                length: designData[0].room_structure?.length || 0,
                furniture: designData[0].furniture_items || []
              }
            : null

        // Update Dashboard state
        setDashboardData((previous) => ({
          ...previous,
          profile: profile || previous.profile,
          location,
          finance,
          design
        }))

      } catch (error) {
        console.error('Dashboard fetch error:', error)
      } finally {
        setIsLoadingLocation(false)
      }
    }

    fetchDashboardData()
  }, [])

  const {
    profile,
    location,
    finance,
    design
  } = dashboardData

  // Logout
  const handleLogout = async () => {
    if (isLoggingOut) return

    setIsLoggingOut(true)

    const token = localStorage.getItem('planora_token')

    try {
      if (token) {
        await logoutUser(token)
      }
    } catch (error) {
      console.error('Backend logout error:', error)
    } finally {
      localStorage.removeItem('planora_token')
      localStorage.removeItem('planora_user')
      setIsLoggingOut(false)
      navigate('/login', { replace: true })
    }
  }

  const closeSidebar = () => {
    setIsSidebarOpen(false)
  }

  // Dashboard values
  const businessName = profile?.businessName || 'Not Added Yet'
  const businessType = profile?.businessType || ''
  const businessCity = profile?.city || ''

  const totalInvestment = finance?.totalInvestment
  const monthlyRevenue = finance?.monthlyRevenue
  const monthlyProfit = finance?.monthlyProfit

  const designFurniture = Array.isArray(design?.furniture)
    ? design.furniture.length
    : 0

  return (
    <div className="dashboard-page">

      <button
        className="dashboard-mobile-menu"
        aria-label="Toggle sidebar"
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
      >
        {isSidebarOpen ? <X size={23} /> : <Menu size={23} />}
      </button>

      {isSidebarOpen && (
        <div
          className="dashboard-sidebar-overlay"
          onClick={closeSidebar}
        />
      )}

      <aside className={`dashboard-sidebar ${isSidebarOpen ? 'open' : ''}`}>

        <Link to="/" className="dashboard-brand" onClick={closeSidebar}>
          PLANORA<span>.</span>
        </Link>

        <div className="sidebar-divider" />

        <p className="sidebar-section-label">MAIN MENU</p>

        <nav className="dashboard-sidebar-links">

          <Link to="/dashboard" className="active" onClick={closeSidebar}>
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </Link>

          <Link to="/business-profile" onClick={closeSidebar}>
            <Building2 size={19} />
            <span>Business Profile</span>
          </Link>

          <Link to="/location-recommendation" onClick={closeSidebar}>
            <MapPin size={19} />
            <span>Location</span>
          </Link>

          <Link to="/financial-calculator" onClick={closeSidebar}>
            <Wallet size={19} />
            <span>Finance</span>
          </Link>

          <Link to="/business-designer" onClick={closeSidebar}>
            <Box size={19} />
            <span>Designer</span>
          </Link>

        </nav>

        <div className="sidebar-bottom">

          <p className="sidebar-section-label">ACCOUNT</p>

          <Link
            to="/business-profile"
            className="sidebar-profile-link"
            onClick={closeSidebar}
          >
            <UserRound size={19} />
            <span>My Profile</span>
          </Link>

          <button
            type="button"
            className="sidebar-logout-btn"
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            <LogOut size={19} />
            <span>
              {isLoggingOut ? 'Logging out...' : 'Logout'}
            </span>
          </button>

          <div className="sidebar-footer">
            Plan your vision.<br />
            Build your future.
          </div>

        </div>

      </aside>

      <main className="dashboard-main">

        <div className="dashboard-container">

          {/* Welcome Section */}
          <section className="dashboard-welcome">

            <div>
              <p className="dashboard-eyebrow">YOUR BUSINESS JOURNEY</p>

              <h1>Welcome to Planora!</h1>

              <p>
                Plan, design and manage your business journey
                from one place.
              </p>
            </div>

            <Link to="/business-profile" className="welcome-button">
              Get Started
              <ArrowUpRight size={17} />
            </Link>

          </section>

          {/* Business Overview */}
          <section className="dashboard-section">

            <div className="dashboard-section-heading">
              <div>
                <p className="dashboard-eyebrow">YOUR WORKSPACE</p>
                <h2>Business Overview</h2>
              </div>
            </div>

            <div className="overview-grid">

              {/* Business Profile */}
              <div className="overview-card">

                <div className="overview-icon">
                  <Building2 size={22} />
                </div>

                <p>Business Profile</p>

                <h3>{businessName}</h3>

                <span>
                  {profile
                    ? `${businessType} ${businessCity ? `• ${businessCity}` : ''}`
                    : 'Start by adding your business details'}
                </span>

                <Link to="/business-profile">
                  {profile ? 'View Profile' : 'Complete Profile'}
                  <ArrowUpRight size={15} />
                </Link>

              </div>

              {/* Investment Summary */}
              <div className="overview-card">

                <div className="overview-icon">
                  <Wallet size={22} />
                </div>

                <p>Investment Summary</p>

                <h3>
                  {totalInvestment != null
                    ? formatCurrency(totalInvestment)
                    : 'Not Calculated'}
                </h3>

                <span>
                  {finance
                    ? `Monthly Revenue: ${formatCurrency(monthlyRevenue)}`
                    : 'Your investment summary will appear here'}
                </span>

                {finance && monthlyProfit != null && (
                  <span>
                    Monthly Profit: {formatCurrency(monthlyProfit)}
                  </span>
                )}

                <Link to="/financial-calculator">
                  View Finance
                  <ArrowUpRight size={15} />
                </Link>

              </div>

              {/* Location Analysis */}
              <div className="overview-card">

                <div className="overview-icon">
                  <MapPin size={22} />
                </div>

                <p>Location Analysis</p>

                <h3>
                  {isLoadingLocation
                    ? 'Loading...'
                    : location?.name || 'Not Started'}
                </h3>

                <span>
                  {location
                    ? `${location.area || ''}${location.city ? `, ${location.city}` : ''}`
                    : 'Explore suitable business locations'}
                </span>

                {location?.score != null && (
                  <span>
                    {location.score}% Match • Rent: {formatCurrency(location.rent)}
                  </span>
                )}

                <Link to="/location-recommendation">
                  View Location
                  <ArrowUpRight size={15} />
                </Link>

              </div>

              {/* Business Design */}
              <div className="overview-card">

                <div className="overview-icon">
                  <Box size={22} />
                </div>

                <p>Business Design</p>

                <h3>
                  {design ? 'Design Saved' : 'Not Designed'}
                </h3>

                <span>
                  {design
                    ? `${design.width || 0} × ${design.length || 0} room size • ${designFurniture} furniture items`
                    : 'Your 2D and 3D designs will appear here'}
                </span>

                <Link to="/business-designer">
                  {design ? 'View Design' : 'Open Designer'}
                  <ArrowUpRight size={15} />
                </Link>

              </div>

            </div>

          </section>

          {/* Quick Actions */}
          <section className="dashboard-section">

            <div className="dashboard-section-heading">
              <div>
                <p className="dashboard-eyebrow">GET THINGS DONE</p>
                <h2>Quick Actions</h2>
              </div>
            </div>

            <div className="quick-actions-grid">

              {quickActions.map((action) => {
                const Icon = action.icon

                return (
                  <Link
                    to={action.link}
                    className="quick-action-card"
                    key={action.title}
                  >

                    <div className="quick-action-icon">
                      <Icon size={23} />
                    </div>

                    <div className="quick-action-content">
                      <h3>{action.title}</h3>
                      <p>{action.description}</p>
                    </div>

                    <ArrowUpRight
                      className="quick-action-arrow"
                      size={19}
                    />

                  </Link>
                )
              })}

            </div>

          </section>

          {/* Footer */}
          <footer className="dashboard-footer">
            <span>© {new Date().getFullYear()} Planora</span>
            <span>Plan Smart. Design Better. Grow Bigger.</span>
          </footer>

        </div>

      </main>

    </div>
  )
}

export default Dashboard
