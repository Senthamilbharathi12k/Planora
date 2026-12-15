
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const pageTitles = {
  '/': 'Planora | Home',
  '/dashboard': 'Planora | Dashboard',
  '/login': 'Planora | Login',
  '/forgot-password': 'Planora | Forgot Password',
  '/business-profile': 'Planora | Your Profile',
  '/location-recommendation': 'Planora | Location Recommendation',
  '/financial-calculator': 'Planora | Finance',
  '/business-designer': 'Planora | Business Designer',
  '/reports': 'Planora | Reports',
}

function PageTitle() {
  const location = useLocation()

  useEffect(() => {
    const title =
      pageTitles[location.pathname] || 'Planora | Business Studio'

    document.title = title
  }, [location.pathname])

  return null
}

export default PageTitle
