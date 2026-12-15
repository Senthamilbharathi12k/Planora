import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  MapPin, Search, Store, SlidersHorizontal, Users, TrendingUp,
  IndianRupee, CheckCircle2, ArrowRight, ArrowLeft, Navigation,
  GitCompareArrows, Save, Target, X, LocateFixed, Wifi,
  ThumbsUp, ThumbsDown, MapPinned, ListChecks
} from 'lucide-react'
import { motion } from 'framer-motion'
import {
  MapContainer, TileLayer, Marker, Popup, Circle, useMapEvents
} from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './LocationRecommendation.css'

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api'
).replace(/\/+$/, '')

const businessTypes = [
  'Cafe', 'Retail', 'Food & Beverage', 'Healthcare', 'Education',
  'Technology', 'Manufacturing', 'Professional Services', 'Hospitality',
  'Beauty & Wellness', 'Other'
]

function normalizeLocation(item) {
  const latitude = Number(item.latitude)
  const longitude = Number(item.longitude)

  return {
    id: item.id,
    name: item.name || 'Unnamed Location',
    area: item.area || '',
    city: item.city || '',
    state: item.state || '',
    businessType: item.business_type || 'Other',
    rent: item.monthly_rent == null ? null : Number(item.monthly_rent),
    footfall: item.footfall || 'Not available',
    competition: item.competition || 'Not available',
    score: item.suitability_score == null ? null : Number(item.suitability_score),
    description: item.description || '',
    features: Array.isArray(item.features) ? item.features : [],
    reasons: Array.isArray(item.reasons) ? item.reasons : [],
    suitability: Array.isArray(item.suitable_business_types) ? item.suitable_business_types : [],
    connectivity: item.connectivity || '',
    advantages: Array.isArray(item.advantages) ? item.advantages : [],
    disadvantages: Array.isArray(item.disadvantages) ? item.disadvantages : [],
    nearbyFacilities: Array.isArray(item.nearby_facilities) ? item.nearby_facilities : [],
    position: [latitude, longitude]
  }
}

const createPinIcon = (symbol = '●', className = 'location-pin-icon') =>
  L.divIcon({
    className,
    html: `<div class="location-pin-inner">${symbol}</div>`,
    iconSize: [38, 42],
    iconAnchor: [19, 40],
    popupAnchor: [0, -38]
  })

const locationIcon = createPinIcon('●')
const facilityIcon = createPinIcon('•', 'facility-pin-icon')
const selectedIcon = createPinIcon('★', 'selected-pin-icon')

function MapClickSelector({ onSelect }) {
  useMapEvents({
    click(event) {
      onSelect([event.latlng.lat, event.latlng.lng])
    }
  })
  return null
}

function formatCurrency(value) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) return 'Not available'
  return `₹${Number(value).toLocaleString('en-IN')}`
}

function getAverage(values) {
  const valid = values.filter(Number.isFinite)
  return valid.length ? Math.round(valid.reduce((sum, value) => sum + value, 0) / valid.length) : null
}

function LocationRecommendation() {
  const [city, setCity] = useState('')
  const [businessType, setBusinessType] = useState('Other')
  const [search, setSearch] = useState('')
  const [budget, setBudget] = useState('all')
  const [locations, setLocations] = useState([])
  const [recommendationsLoading, setRecommendationsLoading] = useState(false)
  const [recommendationsError, setRecommendationsError] = useState('')
  const [selectedLocation, setSelectedLocation] = useState(null)
  const [detailLocation, setDetailLocation] = useState(null)
  const [compareIds, setCompareIds] = useState([])
  const [showFacilities, setShowFacilities] = useState(true)
  const [mapSelection, setMapSelection] = useState(null)
  const [saveMessage, setSaveMessage] = useState('')
  const [isSaved, setIsSaved] = useState(false)
  const [savingLocation, setSavingLocation] = useState(false)
  const [nearbyFacilities, setNearbyFacilities] = useState([])
  const [facilityCategory, setFacilityCategory] = useState('all')
  const [facilitiesLoading, setFacilitiesLoading] = useState(false)
  const [facilitiesError, setFacilitiesError] = useState('')
  const [mapCenterOverride, setMapCenterOverride] = useState(null)
  const [discoveryMessage, setDiscoveryMessage] = useState('')

  useEffect(() => {
  const controller = new AbortController()

  async function loadBusinessProfile() {

    try {
      const token = localStorage.getItem('planora_token')

      const response = await fetch(
        `${API_BASE_URL}/business-profile/me/`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Token ${token}` } : {})
          },
          signal: controller.signal
        }
      )

      if (!response.ok) {
        throw new Error(`Business Profile API returned HTTP ${response.status}`)
      }

      const profile = await response.json()

      setCity(profile.city || '')
      setBusinessType(
        businessTypes.includes(profile.business_type)
          ? profile.business_type
          : 'Other'
      )

    } catch {
      // Keep the page usable when no Business Profile is available.
    }
  }

  loadBusinessProfile()
  

  return () => controller.abort()
}, [])


  useEffect(() => {
    const controller = new AbortController()

    async function loadRecommendations() {
      setRecommendationsLoading(true)
      setRecommendationsError('')

      try {
        const response = await fetch(
          `${API_BASE_URL}/locations/recommendations/`,
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json'
            },
            signal: controller.signal
          }
        )

        if (!response.ok) {
          throw new Error(
            `Recommendations API returned HTTP ${response.status}`
          )
        }

        const data = await response.json()
        console.log('Locations API response:', data)

        const records = Array.isArray(data)
          ? data
          : Array.isArray(data.results)
            ? data.results
            : []

        const normalizedLocations = records
          .map(normalizeLocation)
          .filter((location) =>
            Number.isFinite(location.position[0]) &&
            Number.isFinite(location.position[1])
          )
        console.log('Normalized locations:', normalizedLocations)
        setLocations(normalizedLocations)
        console.table(
  normalizedLocations
    .filter(location => location.city.toLowerCase() === 'chennai')
    .map(location => ({
      id: location.id,
      name: location.name,
      area: location.area,
      suitability: location.suitability.join(', '),
      rent: location.rent
    }))
)

      } catch (error) {
        if (error.name !== 'AbortError') {
          setRecommendationsError(
            error.message || 'Could not load recommended locations.'
          )
          setLocations([])
        }
      } finally {
        if (!controller.signal.aborted) {
          setRecommendationsLoading(false)
        }
      }
    }

    loadRecommendations()

    return () => controller.abort()
  }, [])


  useEffect(() => {
    const cityName = city.trim()
    if (!cityName) return undefined
    const controller = new AbortController()
    async function loadFacilities() {
      setFacilitiesLoading(true)
      setFacilitiesError('')
      try {
        const response = await fetch(`${API_BASE_URL}/locations/facilities/?city=${encodeURIComponent(cityName)}`, { signal: controller.signal })
        if (!response.ok) throw new Error(`Facilities API returned HTTP ${response.status}`)
        const data = await response.json()
        setNearbyFacilities(Array.isArray(data) ? data : (data.results || []))
      } catch (error) {
        if (error.name !== 'AbortError') setFacilitiesError('Could not load saved facilities. Check that the backend is running.')
      } finally {
        if (!controller.signal.aborted) setFacilitiesLoading(false)
      }
    }
    loadFacilities()
    return () => controller.abort()
  }, [city])

  useEffect(() => {
    if (!detailLocation) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setDetailLocation(null)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [detailLocation])

  const discoverFacilities = async () => {
    const cityName = city.trim()
    if (!cityName) {
      setFacilitiesError('Please enter a business city.')
      return
    }
    setFacilitiesLoading(true)
    setFacilitiesError('')
    setDiscoveryMessage('')
    try {
      const response = await fetch(`${API_BASE_URL}/locations/discover/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ city: cityName, country: 'India', radius: 3000 })
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.details || data.error || `HTTP ${response.status}`)
      if (Number.isFinite(Number(data.latitude)) && Number.isFinite(Number(data.longitude))) {
        setMapCenterOverride([Number(data.latitude), Number(data.longitude)])
      }
      const facilitiesResponse = await fetch(`${API_BASE_URL}/locations/facilities/?city=${encodeURIComponent(cityName)}`)
      if (!facilitiesResponse.ok) throw new Error(`Facilities API returned HTTP ${facilitiesResponse.status}`)
      const savedData = await facilitiesResponse.json()
      setNearbyFacilities(Array.isArray(savedData) ? savedData : (savedData.results || []))
      setDiscoveryMessage(`${data.saved_facilities ?? data.total_facilities ?? 0} nearby facilities discovered and saved for ${cityName}.`)
    } catch (error) {
      setFacilitiesError(error.message || 'Unable to discover nearby facilities.')
    } finally {
      setFacilitiesLoading(false)
    }
  }

  const cityLocations = useMemo(() => locations.filter(
    (item) => item.city.toLowerCase() === city.trim().toLowerCase()
  ), [locations, city])

  const filteredLocations = useMemo(() => {
    const query = search.trim().toLowerCase()
    return cityLocations.filter((location) => {
      const matchesSearch = !query ||
        location.name.toLowerCase().includes(query) ||
        location.area.toLowerCase().includes(query) ||
        location.city.toLowerCase().includes(query)
      const matchesBudget = budget === 'all' ||
        (budget === 'low' && location.rent !== null && location.rent <= 16000) ||
        (budget === 'medium' && location.rent !== null && location.rent > 16000 && location.rent <= 22000) ||
        (budget === 'high' && location.rent !== null && location.rent > 22000)
      const matchesBusiness = !location.suitability.length ||
        location.suitability.some((type) => type.toLowerCase() === businessType.toLowerCase()) ||
        businessType === 'Other'
      return matchesSearch && matchesBudget && matchesBusiness
    }).sort((a, b) => (b.score ?? -1) - (a.score ?? -1))
  }, [cityLocations, search, budget, businessType])

  const bestLocation = filteredLocations.reduce((best, item) => {
    if (!best) return item
    return (item.score ?? -1) > (best.score ?? -1) ? item : best
  }, null)

  const comparedLocations = compareIds
    .map((id) => filteredLocations.find((item) => item.id === id))
    .filter(Boolean)

  const averageRent = getAverage(filteredLocations.map((item) => item.rent).filter((value) => value !== null))
  const averageScore = getAverage(filteredLocations.map((item) => item.score).filter((value) => value !== null))

  const visibleFacilities = (city.trim() ? nearbyFacilities : []).filter((facility) =>
    facilityCategory === 'all' || facility.category === facilityCategory
  ).filter((facility) =>
    Number.isFinite(Number(facility.latitude)) && Number.isFinite(Number(facility.longitude))
  )

  const facilityCategories = [...new Set(nearbyFacilities.map((item) => item.category).filter(Boolean))].sort()

  const selectLocation = (location) => {
    setSelectedLocation(location)
    setMapSelection(location.position)
    setSaveMessage('')
  }

  const toggleCompare = (locationId) => {
    setCompareIds((previous) => {
      if (previous.includes(locationId)) return previous.filter((id) => id !== locationId)
      if (previous.length >= 2) return previous
      return [...previous, locationId]
    })
  }

  
const saveSelectedLocation = async () => {
  if (savingLocation) return

  if (!selectedLocation && !mapSelection) {
    setSaveMessage('Please select a recommended location or choose a point on the map.')
    return
  }

  const token = localStorage.getItem('planora_token')

  if (!token) {
    setSaveMessage('Please login to save your location.')
    return
  }

  const locationToSave = selectedLocation
    ? {
        ...selectedLocation,
        businessType,
        reasons: recommendationReasons(selectedLocation),
        nearbyFacilities: selectedFacilitiesSummary(selectedLocation),
        connectivity: selectedLocation.connectivity || '',
        advantages: getAdvantages(selectedLocation),
        disadvantages: getDisadvantages(selectedLocation),
        savedAt: new Date().toISOString()
      }
    : {
        id: null,
        name: 'Custom Map Selection',
        area: 'User selected map point',
        city,
        businessType,
        position: mapSelection,
        rent: null,
        score: null,
        reasons: [],
        nearbyFacilities: [],
        connectivity: '',
        advantages: [],
        disadvantages: [],
        savedAt: new Date().toISOString()
      }

  setSavingLocation(true)
  setSaveMessage('')

  try {
    const [latitude, longitude] = selectedLocation
      ? selectedLocation.position
      : mapSelection

    const response = await fetch(`${API_BASE_URL}/locations/saved/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Token ${token}`
      },
      body: JSON.stringify({
        location: selectedLocation?.id ?? null,
        name: locationToSave.name,
        area: locationToSave.area,
        city: locationToSave.city,
        business_type: businessType,
        latitude,
        longitude,
        location_data: locationToSave
      })
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(
        data.detail || data.error || JSON.stringify(data)
      )
    }

    // Keep existing frontend integrations working.
    localStorage.setItem(
      'planora_saved_location',
      JSON.stringify(locationToSave)
    )

    setSaveMessage('Location successfully saved')
    setIsSaved(true)

  } catch (error) {
    setSaveMessage(
      error.message || 'Unable to save location. Please try again.'
    )
    setIsSaved(false)
  } finally {
    setSavingLocation(false)
  }
}


  const mapCenter = mapCenterOverride || bestLocation?.position || cityLocations[0]?.position || [11.0168, 76.9558]

  const recommendationReasons = (location) => {
    if (location.reasons.length) return location.reasons
    const reasons = []
    if (location.footfall !== 'Not available') reasons.push(`Recorded footfall level: ${location.footfall}.`)
    if (location.rent !== null) reasons.push(`Monthly rent is ${formatCurrency(location.rent)}.`)
    if (location.suitability.includes(businessType)) reasons.push(`This location is listed as suitable for ${businessType}.`)
    if (location.score !== null) reasons.push(`Recorded suitability score: ${location.score}%.`)
    return reasons.length ? reasons : ['No detailed recommendation reasons are available in the current dataset.']
  }

  const getAdvantages = (location) => {
    if (location.advantages.length) return location.advantages
    const items = []
    if (location.suitability.includes(businessType)) items.push(`Suitable business type: ${businessType}`)
    if (location.footfall === 'High') items.push('High footfall is recorded in the current sample data')
    if (location.competition === 'Low') items.push('Low competition is recorded in the current sample data')
    if (location.rent !== null && location.rent <= 18000) items.push('Relatively lower rent among the current sample locations')
    return items.length ? items : ['No verified advantage details are available.']
  }

  const getDisadvantages = (location) => {
    if (location.disadvantages.length) return location.disadvantages
    const items = []
    if (location.competition === 'High') items.push('High competition is recorded in the current sample data')
    if (!location.suitability.includes(businessType) && location.suitability.length) items.push(`Not specifically tagged for ${businessType}`)
    if (location.rent !== null && location.rent > 22000) items.push('Higher rent within the current sample dataset')
    return items.length ? items : ['No verified disadvantage details are available.']
  }

  const selectedFacilitiesSummary = (location) => location.nearbyFacilities || []

  const openDetails = (location) => setDetailLocation(location)

  return (
    <div className="location-app-shell">
      <main className="location-main-content">
        <div className="location-page">
          <header className="location-header">
            <div className="location-header-copy">
              <span className="location-eyebrow">SMART LOCATION ANALYSIS</span>
              <h1>Find Your Perfect <span>Location</span></h1>
              <p>Discover, analyse and compare business locations in one workspace.</p>
              <Link to="/dashboard" className="location-back-link"><ArrowLeft size={17} /> Back to Dashboard</Link>
            </div>
            <div className="location-header-icon"><MapPin size={28} /></div>
          </header>

          <div className="location-three-panel">
            <aside className="location-left-panel">
              <section className="panel-card selected-overview-card">
                <div className="panel-title-row">
                  <div className="panel-title-icon"><MapPinned size={18} /></div>
                  <div><span className="panel-kicker">YOUR CHOICE</span><h2>Selected Location</h2></div>
                </div>
                <div className="selected-count"><strong>{selectedLocation || mapSelection ? 1 : 0}</strong><span>Selected location</span></div>
                <div className="selected-location-mini">
                  {selectedLocation ? <><strong>{selectedLocation.name}</strong><span>{selectedLocation.area}, {selectedLocation.city}</span></> :
                    mapSelection ? <><strong>Custom map point</strong><span>{mapSelection[0].toFixed(5)}, {mapSelection[1].toFixed(5)}</span></> :
                      <span className="muted-text">Choose a location from the map or recommendations.</span>}
                </div>
              </section>

              <section className="panel-card summary-panel-card">
                <div className="panel-title-row">
                  <div className="panel-title-icon"><TrendingUp size={18} /></div>
                  <div><span className="panel-kicker">QUICK OVERVIEW</span><h2>Summary</h2></div>
                </div>
                <div className="summary-metric"><span className="summary-metric-icon"><MapPin size={17} /></span><div><small>Suggested Locations</small><strong>{filteredLocations.length}</strong></div></div>
                <div className="summary-metric"><span className="summary-metric-icon"><IndianRupee size={17} /></span><div><small>Average Monthly Rent</small><strong>{averageRent === null ? '—' : formatCurrency(averageRent)}</strong></div></div>
                <div className="summary-metric"><span className="summary-metric-icon"><Target size={17} /></span><div><small>Average Matching Score</small><strong>{averageScore === null ? '—' : `${averageScore}%`}</strong></div></div>
                <p className="summary-footnote">Calculated from the locations currently matching your filters.</p>
              </section>

              <section className="panel-card left-context-card">
                <span className="panel-kicker">CURRENT SEARCH</span>
                <strong>{city || 'City not entered'}</strong>
                <span>{businessType}</span>
                <span>{budget === 'all' ? 'All rental budgets' : `${budget} rent range`}</span>
              </section>
            </aside>

            <section className="location-center-panel">
              <section className="panel-card location-filter-panel">
                <div className="center-panel-heading">
                  <div><span className="panel-kicker">FIND THE RIGHT AREA</span><h2>Business Location Search</h2></div>
                  <SlidersHorizontal size={20} />
                </div>
                <div className="location-filter-grid">
                  <div className="location-control">
                    <label htmlFor="business-city">Business City</label>
                    <input id="business-city" value={city} onChange={(event) => { setCity(event.target.value); setMapCenterOverride(null) }} placeholder="Enter city" />
                  </div>
                  <div className="location-control">
                    <label htmlFor="business-type">Business Type</label>
                    <select id="business-type" value={businessType} onChange={(event) => setBusinessType(event.target.value)}>
                      {businessTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                    </select>
                  </div>
                  <div className="location-control">
                    <label htmlFor="location-search">Search Area</label>
                    <div className="location-search-box"><Search size={17} /><input id="location-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Area or location..." /></div>
                  </div>
                  <div className="location-control">
                    <label htmlFor="rental-budget">Rental Budget</label>
                    <div className="location-filter"><IndianRupee size={16} /><select id="rental-budget" value={budget} onChange={(event) => setBudget(event.target.value)}>
                      <option value="all">All Budgets</option><option value="low">Up to ₹16,000</option><option value="medium">₹16,001 – ₹22,000</option><option value="high">Above ₹22,000</option>
                    </select></div>
                  </div>
                </div>
              </section>

              <section className="panel-card center-map-card">
                <div className="center-panel-heading map-panel-heading">
                  <div><span className="panel-kicker">EXPLORE THE AREA</span><h2>Location Map</h2><p>Choose a recommended pin or click the map to mark a custom point.</p></div>
                  <span className="map-live-label"><span /> MAP VIEW</span>
                </div>
                <div className="map-toolbar">
                  <label className="facility-toggle"><input type="checkbox" checked={showFacilities} onChange={(event) => setShowFacilities(event.target.checked)} /> Nearby facilities ({nearbyFacilities.length})</label>
                  <select value={facilityCategory} onChange={(event) => setFacilityCategory(event.target.value)} aria-label="Filter facility category">
                    <option value="all">All facility types</option>{facilityCategories.map((category) => <option key={category} value={category}>{category}</option>)}
                  </select>
                  <button type="button" className="discover-facilities-btn" onClick={discoverFacilities} disabled={facilitiesLoading}><LocateFixed size={15} /> {facilitiesLoading ? 'Discovering…' : 'Discover places'}</button>
                </div>
                {facilitiesError && <div className="location-inline-message error-message" role="alert">{facilitiesError}</div>}
                {discoveryMessage && <div className="location-inline-message" role="status">{discoveryMessage}</div>}
                {recommendationsError && <div className="location-inline-message error-message" role="alert">{recommendationsError}</div>}
                <div className="location-map">
                  <MapContainer key={city} center={mapCenter} zoom={12} scrollWheelZoom className="leaflet-map">
                    <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <MapClickSelector onSelect={(position) => { setMapSelection(position); setSelectedLocation(null); setSaveMessage('') }} />
                    {filteredLocations.map((location) => (
                      <Marker key={location.id} position={location.position} icon={selectedLocation?.id === location.id ? selectedIcon : locationIcon} eventHandlers={{ click: () => selectLocation(location) }}>
                        <Popup><div className="map-popup"><strong>{location.name}</strong><p>{location.area}, {location.city}</p><p><b>Rent:</b> {formatCurrency(location.rent)}</p><p><b>Matching score:</b> {location.score == null ? 'Not available' : `${location.score}%`}</p><button type="button" onClick={() => { selectLocation(location); openDetails(location) }}>View details</button></div></Popup>
                      </Marker>
                    ))}
                    {showFacilities && visibleFacilities.map((facility) => (
                      <Marker key={facility.osm_id || facility.id} position={[Number(facility.latitude), Number(facility.longitude)]} icon={facilityIcon}>
                        <Popup><div className="map-popup"><strong>{facility.name || 'Nearby facility'}</strong><p>{facility.category} · {facility.facility_type}</p>{facility.address && <p>{facility.address}</p>}<small>OpenStreetMap data</small></div></Popup>
                      </Marker>
                    ))}
                    {mapSelection && <><Marker position={mapSelection} icon={selectedIcon} draggable eventHandlers={{ dragend: (event) => { const point = event.target.getLatLng(); setMapSelection([point.lat, point.lng]); setSelectedLocation(null); setSaveMessage('') } }}><Popup><strong>Your selected point</strong><p>Drag the marker to adjust.</p></Popup></Marker><Circle center={mapSelection} radius={180} pathOptions={{ color: '#A47D3D', fillColor: '#C6A15B', fillOpacity: 0.12 }} /></>}
                  </MapContainer>
                </div>
                <div className="map-bottom-info"><Navigation size={15} /><span>{facilitiesLoading ? 'Loading nearby facilities…' : `${visibleFacilities.length} facilities shown for ${city}.`}</span></div>
              </section>

              <section className="panel-card save-selected-panel">
                <div className="save-selected-copy">
                  <span className="panel-kicker">NEXT STEP</span><h2>Saved & Selected Location</h2>
                  <p>{selectedLocation ? `${selectedLocation.name} · ${selectedLocation.area}, ${selectedLocation.city}` : mapSelection ? 'Custom map point selected. Save it to continue.' : 'Select a recommended location or mark a point on the map.'}</p>
                </div>
                <button type="button" className="save-selected-btn" onClick={saveSelectedLocation} disabled={(!selectedLocation && !mapSelection) || savingLocation}>
                  <Save size={16} /> {savingLocation ? 'Saving…' : 'Save Selected Location'}
                </button>
                {saveMessage && (
                  <div
                    className={`location-inline-message save-message ${
                      saveMessage === 'Location successfully saved'
                        ? 'success-message'
                        : 'error-message'
                    }`}
                    role="status"
                  >
                    {saveMessage}
                  </div>
                )}
                {isSaved && (
                  <Link
                    to="/financial-calculator"
                    className="continue-finance-btn"
                  >
                    Continue to Financial Calculator
                    <ArrowRight size={16} />
                  </Link>
                )}
                
              </section>

            </section>
            

            <aside className="location-right-panel">
              <section className="panel-card recommendations-panel">
                <div className="right-top-match-label"><Target size={15} /><span>TOP MATCH FOR YOUR BUSINESS</span>{bestLocation && <strong>{bestLocation.score == null ? '—' : `${bestLocation.score}% MATCH`}</strong>}</div>
                <div className="right-panel-heading">
                  <div><span className="panel-kicker">ANALYSE YOUR OPTIONS</span><h2>Recommended Locations</h2></div>
                  <span className="recommendation-count">{filteredLocations.length}</span>
                </div>
                {recommendationsLoading && <div className="location-empty compact-empty">Loading locations…</div>}
                {!recommendationsLoading && !filteredLocations.length && <div className="location-empty compact-empty">No locations match the selected filters.</div>}
                <div className="compact-recommendation-list">
                  {filteredLocations.map((location, index) => (
                    <motion.button
                      type="button"
                      key={location.id}
                      className={`compact-location-card ${selectedLocation?.id === location.id ? 'selected' : ''}`}
                      onClick={() => openDetails(location)}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.035 }}
                    >
                      <span className="compact-location-name">{location.area || location.name}</span>
                      <span className="compact-location-score">{location.score == null ? '—' : `${location.score}%`}</span>
                    </motion.button>
                  ))}
                </div>
                <p className="compact-card-hint">Select a location card to view its complete details.</p>
              </section>

              <section className="panel-card comparison-panel">
                <div className="right-panel-heading">
                  <div><span className="panel-kicker">SIDE-BY-SIDE ANALYSIS</span><h2>Compare Locations</h2></div>
                  <span className="comparison-count">{compareIds.length}/2</span>
                </div>
                <p className="comparison-intro">Choose two locations to compare rent, matching score, suitability, facilities, connectivity and pros & cons.</p>
                <div className="comparison-selected-names">
                  {compareIds.map((id) => {
                    const location = filteredLocations.find((item) => item.id === id)
                    return location ? <div key={id}><span>{location.area || location.name}</span><button type="button" aria-label={`Remove ${location.name}`} onClick={() => toggleCompare(id)}><X size={14} /></button></div> : null
                  })}
                  {!compareIds.length && <span className="muted-text">No locations selected yet.</span>}
                </div>
                {compareIds.length === 2 && comparedLocations.length === 2 ? (
                  <div className="comparison-results">
                    <div className="comparison-table-wrap"><table className="comparison-table">
                      <thead><tr><th>Criteria</th>{comparedLocations.map((item) => <th key={item.id}>{item.area || item.name}</th>)}</tr></thead>
                      <tbody>
                        <tr><td>Monthly Rent</td>{comparedLocations.map((item) => <td key={item.id}>{formatCurrency(item.rent)}</td>)}</tr>
                        <tr><td>Matching Score</td>{comparedLocations.map((item) => <td key={item.id}>{item.score == null ? '—' : `${item.score}%`}</td>)}</tr>
                        <tr><td>Business Suitability</td>{comparedLocations.map((item) => <td key={item.id}>{item.suitability.includes(businessType) ? 'Suitable' : 'Review'}</td>)}</tr>
                        <tr><td>Footfall</td>{comparedLocations.map((item) => <td key={item.id}>{item.footfall}</td>)}</tr>
                        <tr><td>Competition</td>{comparedLocations.map((item) => <td key={item.id}>{item.competition}</td>)}</tr>
                        <tr><td>Nearby Facilities</td>{comparedLocations.map((item) => <td key={item.id}>{item.nearbyFacilities.length || 'City-level map data'}</td>)}</tr>
                        <tr><td>Connectivity</td>{comparedLocations.map((item) => <td key={item.id}>{item.connectivity || 'Not available'}</td>)}</tr>
                        <tr><td>Advantages</td>{comparedLocations.map((item) => <td key={item.id}>{getAdvantages(item).join('; ')}</td>)}</tr>
                        <tr><td>Disadvantages</td>{comparedLocations.map((item) => <td key={item.id}>{getDisadvantages(item).join('; ')}</td>)}</tr>
                      </tbody>
                    </table></div>
                    <div className="comparison-winner"><Target size={18} /><div><strong>Best match: {[...comparedLocations].sort((a, b) => (b.score ?? -1) - (a.score ?? -1))[0].area || [...comparedLocations].sort((a, b) => (b.score ?? -1) - (a.score ?? -1))[0].name}</strong><span>Based on the higher recorded matching score. Check rent and other factors before deciding.</span></div></div>
                    <button type="button" className="clear-comparison-btn" onClick={() => setCompareIds([])}><X size={14} /> Clear comparison</button>
                  </div>
                ) : <div className="comparison-placeholder"><GitCompareArrows size={23} /><strong>{compareIds.length === 0 ? 'Select two locations' : 'Select one more location'}</strong><span>Open a location card and use Compare. Maximum: two locations.</span></div>}
              </section>
            </aside>
          </div>

<div className="location-usage-guide">
  <div className="usage-guide-heading">
    <span className="panel-kicker">LOCATION PLANNING GUIDE</span>
    <h3>How to Use Location Recommendation</h3>
    <p>
      Planora helps you discover, analyse and compare business
      locations before choosing a suitable place for your business.
    </p>
  </div>

  <div className="usage-guide-steps">
    <div className="usage-guide-step">
      <span>01</span>
      <div>
        <strong>Choose Your Business City</strong>
        <p>Select the city where you plan to start your business.</p>
      </div>
    </div>

    <div className="usage-guide-step">
      <span>02</span>
      <div>
        <strong>Select Business Type</strong>
        <p>Choose your business category to view suitable locations.</p>
      </div>
    </div>

    <div className="usage-guide-step">
      <span>03</span>
      <div>
        <strong>Set Your Rental Budget</strong>
        <p>Filter locations based on your preferred monthly rent.</p>
      </div>
    </div>

    <div className="usage-guide-step">
      <span>04</span>
      <div>
        <strong>Explore the Location Map</strong>
        <p>View recommended areas and nearby facilities on the map.</p>
      </div>
    </div>

    <div className="usage-guide-step">
      <span>05</span>
      <div>
        <strong>Compare Recommended Locations</strong>
        <p>Compare rent, matching score, footfall, competition and connectivity.</p>
      </div>
    </div>

    <div className="usage-guide-step">
      <span>06</span>
      <div>
        <strong>Save and Continue</strong>
        <p>Select your preferred location, save it and continue to the Financial Calculator.</p>
      </div>
    </div>
  </div>

  <div className="usage-guide-note">
    <strong>Important Note</strong>
    <p>
      Location recommendations, rental values and suitability scores
      may contain sample data. Verify actual property details and
      rental costs before making a final decision.
    </p>
  </div>
</div>


          <p className="location-disclaimer">* OpenStreetMap facility markers may be incomplete or outdated. Rent, footfall, competition and suitability scores are sample data unless independently verified. Connectivity and location-specific facility details are shown only when supplied by the API. The selected location is saved in this browser after you click Save Selected Location.</p>
        </div>
      </main>

      {detailLocation && (
        <div className="location-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setDetailLocation(null)
        }}>
          <motion.section
            className="location-details-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="location-modal-title"
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.98 }}
          >
            <header className="location-modal-header">
              <div><span className="panel-kicker">LOCATION PROFILE</span><h2 id="location-modal-title">{detailLocation.name}</h2><p><MapPin size={14} /> {detailLocation.area}{detailLocation.city ? `, ${detailLocation.city}` : ''}</p></div>
              <div className="location-modal-header-actions">
                <span className="modal-match-score">{detailLocation.score == null ? '—' : `${detailLocation.score}% MATCH`}</span>
                <button type="button" className="location-modal-close" onClick={() => setDetailLocation(null)} aria-label="Close details"><X size={20} /></button>
              </div>
            </header>
            <div className="location-modal-body">
              {detailLocation.description && <p className="modal-description">{detailLocation.description}</p>}
              <div className="modal-facts-grid">
                <div><IndianRupee size={17} /><small>Monthly Rent</small><strong>{formatCurrency(detailLocation.rent)}</strong></div>
                <div><Store size={17} /><small>Business Fit</small><strong>{detailLocation.suitability.includes(businessType) ? 'Suitable' : detailLocation.suitability.length ? 'Review fit' : 'Not rated'}</strong></div>
                <div><Users size={17} /><small>Customer Footfall</small><strong>{detailLocation.footfall}</strong></div>
                <div><TrendingUp size={17} /><small>Competition</small><strong>{detailLocation.competition}</strong></div>
              </div>
              <div className="modal-detail-section"><h3><ListChecks size={16} /> Why this location is recommended</h3>{recommendationReasons(detailLocation).map((reason, index) => <p key={`${index}-${reason}`}><CheckCircle2 size={14} />{reason}</p>)}</div>
              <div className="modal-detail-section"><h3><MapPinned size={16} /> Nearby Facilities</h3>
                {selectedFacilitiesSummary(detailLocation).length ? <div className="detail-chip-list">{selectedFacilitiesSummary(detailLocation).map((facility, index) => <span key={index}>{typeof facility === 'string' ? facility : facility.name || facility.category || 'Facility'}</span>)}</div> : <p>Location-specific nearby facility details are not supplied by the current API. City-level facilities are displayed on the map.</p>}
              </div>
              <div className="modal-detail-section"><h3><Wifi size={16} /> Connectivity</h3><p>{detailLocation.connectivity || 'Connectivity details are not available in the current recommendation data.'}</p></div>
              <div className="modal-pros-cons">
                <div className="pros-block"><h3><ThumbsUp size={15} /> Advantages</h3>{getAdvantages(detailLocation).map((item, index) => <p key={index}>{item}</p>)}</div>
                <div className="cons-block"><h3><ThumbsDown size={15} /> Disadvantages</h3>{getDisadvantages(detailLocation).map((item, index) => <p key={index}>{item}</p>)}</div>
              </div>
            </div>
            <footer className="location-modal-footer">
              <button type="button" className={`modal-compare-btn ${compareIds.includes(detailLocation.id) ? 'active' : ''}`} onClick={() => toggleCompare(detailLocation.id)} disabled={!compareIds.includes(detailLocation.id) && compareIds.length >= 2}>
                <GitCompareArrows size={16} /> {compareIds.includes(detailLocation.id) ? 'Remove from Compare' : 'Compare'}
              </button>
              <button type="button" className="modal-select-btn" onClick={() => { selectLocation(detailLocation); setDetailLocation(null) }}>
                <CheckCircle2 size={16} /> {selectedLocation?.id === detailLocation.id ? 'Selected' : 'Select Location'}
              </button>
            </footer>
          </motion.section>
        </div>
      )}
    </div>
  )
}

export default LocationRecommendation
