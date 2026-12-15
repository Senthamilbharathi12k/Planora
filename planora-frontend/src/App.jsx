
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import Navbar from './components/layout/Navbar'
import Hero from './components/layout/Hero'
import Features from './components/layout/Features'
import HowItWorks from './components/layout/HowItWorks'
import About from './components/layout/About'
import Footer from './components/layout/Footer'

import Login from './pages/auth/Login'
import ForgotPassword from './pages/auth/ForgotPassword'

import BusinessProfile from './pages/business/BusinessProfile'
import LocationRecommendation from './pages/location/LocationRecommendation'
import FinancialCalculator from './pages/finance/FinancialCalculator'
import BusinessDesigner from './pages/designer/BusinessDesigner'
import Dashboard from './pages/dashboard/Dashboard'
import Reports from './pages/reports/Reports'

import PageTitle from './PageTitle'

function HomePage() {
  return (
    <>
      <Navbar />
      <Hero />
      <Features />
      <HowItWorks />
      <About />
      <Footer />
    </>
  )
}

// Authentication Guard
function ProtectedRoute({ children }) {
  const token = localStorage.getItem('planora_token')

  if (!token) {
    return <Navigate to="/login" replace />
  }

  return children
}

function App() {
  return (
    <BrowserRouter>

      {/* Dynamic Browser Tab Title */}
      <PageTitle />

      <Routes>

        {/* Public Pages */}
        <Route path="/" element={<HomePage />} />

        <Route path="/login" element={<Login />} />

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        {/* Protected Pages */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/business-profile"
          element={
            <ProtectedRoute>
              <BusinessProfile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/location-recommendation"
          element={
            <ProtectedRoute>
              <LocationRecommendation />
            </ProtectedRoute>
          }
        />

        <Route
          path="/financial-calculator"
          element={
            <ProtectedRoute>
              <FinancialCalculator />
            </ProtectedRoute>
          }
        />

        <Route
          path="/business-designer"
          element={
            <ProtectedRoute>
              <BusinessDesigner />
            </ProtectedRoute>
          }
        />

        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <Reports />
            </ProtectedRoute>
          }
        />

        {/* Unknown URL */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>

    </BrowserRouter>
  )
}

export default App
