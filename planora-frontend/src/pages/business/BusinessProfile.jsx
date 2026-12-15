
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Ruler,
  CheckCircle,
  Store,
  Building2,
  Users
} from 'lucide-react'

import {
  createBusinessProfile,
  getBusinessProfile,
  updateBusinessProfile
} from '../../services/businessProfileService'

import {
  businessTypes,
  categoriesByBusinessType,
  businessOptionsByCategory
} from '../../data/businessRequirements'

import './BusinessProfile.css'

const initialFormData = {
  businessName: '',
  businessType: 'Cafe',
  category: categoriesByBusinessType.Cafe[0],
  description: '',
  city: '',
  state: '',
  seatingCapacity: '',
  spaceSize: ''
}

const getCategoryOptions = (category) => {
  return businessOptionsByCategory[category] || {
    requirements: [],
    facilities: []
  }
}

function BusinessProfile() {
  const [formData, setFormData] = useState(initialFormData)
  const [requirements, setRequirements] = useState([])
  const [facilities, setFacilities] = useState([])
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [profileExists, setProfileExists] = useState(false)
  const [error, setError] = useState('')

  const currentCategoryOptions = getCategoryOptions(formData.category)

  // Load existing business profile
  useEffect(() => {
    let isMounted = true

    const loadBusinessProfile = async () => {
      setLoading(true)
      setError('')

      try {
        const data = await getBusinessProfile()

        if (!isMounted) return

        // Keep the latest backend profile available to other Planora modules.
        try {
          localStorage.setItem('planora_business_profile', JSON.stringify(data))
        } catch (storageError) {
          console.warn('Unable to cache the business profile locally:', storageError)
        }

        const loadedBusinessType = businessTypes.includes(data.business_type)
          ? data.business_type
          : 'Cafe'

        const availableCategories =
          categoriesByBusinessType[loadedBusinessType] ||
          categoriesByBusinessType.Other

        const loadedCategory = availableCategories.includes(data.category)
          ? data.category
          : availableCategories[0]

        setFormData({
          businessName: data.business_name || '',
          businessType: loadedBusinessType,
          category: loadedCategory,
          description: data.description || '',
          city: data.city || '',
          state: data.state || '',
          seatingCapacity: data.seating_capacity ?? '',
          spaceSize: data.space_size ?? ''
        })

        const categoryOptions = getCategoryOptions(loadedCategory)

        const savedItems = Array.isArray(data.facilities)
          ? data.facilities
          : []

        // Load saved requirements
        const validRequirements = savedItems
          .filter(
            (item) =>
              typeof item === 'string' &&
              item.startsWith('Requirement: ')
          )
          .map((item) => item.replace('Requirement: ', ''))
          .filter((item) =>
            categoryOptions.requirements.includes(item)
          )

        // Load saved facilities
        const validFacilities = savedItems
          .filter(
            (item) =>
              typeof item === 'string' &&
              item.startsWith('Facility: ')
          )
          .map((item) => item.replace('Facility: ', ''))
          .filter((item) =>
            categoryOptions.facilities.includes(item)
          )

        setRequirements(validRequirements)
        setFacilities(validFacilities)
        setProfileExists(true)

      } catch (err) {
        if (!isMounted) return

        if (err.status === 404) {
          setProfileExists(false)
        } else {
          setError(
            err.message || 'Unable to load business profile.'
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadBusinessProfile()

    return () => {
      isMounted = false
    }
  }, [])

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target

    if (name === 'businessType') {
      const nextCategories =
        categoriesByBusinessType[value] ||
        categoriesByBusinessType.Other

      setFormData((previous) => ({
        ...previous,
        businessType: value,
        category: nextCategories[0]
      }))

      setRequirements([])
      setFacilities([])

    } else if (name === 'category') {
      setFormData((previous) => ({
        ...previous,
        category: value
      }))

      setRequirements([])
      setFacilities([])

    } else {
      setFormData((previous) => ({
        ...previous,
        [name]: value
      }))
    }

    setSaved(false)
    setError('')
  }

  // Toggle requirements
  const toggleRequirement = (requirement) => {
    setRequirements((previous) =>
      previous.includes(requirement)
        ? previous.filter((item) => item !== requirement)
        : [...previous, requirement]
    )

    setSaved(false)
    setError('')
  }

  // Toggle facilities
  const toggleFacility = (facility) => {
    setFacilities((previous) =>
      previous.includes(facility)
        ? previous.filter((item) => item !== facility)
        : [...previous, facility]
    )

    setSaved(false)
    setError('')
  }

  // Save business profile
  const handleSubmit = async (e) => {
    e.preventDefault()

    setSaving(true)
    setSaved(false)
    setError('')

    const categoryOptions = getCategoryOptions(formData.category)

    const validRequirements = requirements.filter((item) =>
      categoryOptions.requirements.includes(item)
    )

    const validFacilities = facilities.filter((item) =>
      categoryOptions.facilities.includes(item)
    )

    // Store both types in the existing backend facilities array
    const savedSelections = [
      ...validRequirements.map(
        (item) => `Requirement: ${item}`
      ),
      ...validFacilities.map(
        (item) => `Facility: ${item}`
      )
    ]

    const profile = {
      business_name: formData.businessName.trim(),
      business_type: formData.businessType,
      category: formData.category,
      description: formData.description.trim(),
      city: formData.city.trim(),
      state: formData.state.trim(),

      seating_capacity: formData.seatingCapacity
        ? Number(formData.seatingCapacity)
        : null,

      space_size: formData.spaceSize
        ? Number(formData.spaceSize)
        : null,

      facilities: savedSelections
    }

    try {
      if (profileExists) {
        await updateBusinessProfile(profile)
      } else {
        await createBusinessProfile(profile)
        setProfileExists(true)
      }

      // Financial Calculator and other modules read this shared profile.
      try {
        localStorage.setItem('planora_business_profile', JSON.stringify(profile))
      } catch (storageError) {
        console.warn('Unable to cache the business profile locally:', storageError)
      }

      setRequirements(validRequirements)
      setFacilities(validFacilities)
      setSaved(true)

    } catch (err) {
      if (err.status === 404) {
        setProfileExists(false)
        setError(
          'Business profile not found. Please try saving again.'
        )
      } else {
        setError(
          err.message ||
          'Unable to save business profile. Please try again.'
        )
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="business-profile-page">

      <header className="business-profile-header">
        <Link to="/" className="business-profile-brand">
          <span className="business-brand-icon">
            <Store size={22} />
          </span>
          <span>Planora</span>
        </Link>

        <Link to="/dashboard" className="business-back-link">
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>
      </header>

      <main className="business-profile-container">

        <div className="business-profile-heading">
          <span className="business-eyebrow">BUSINESS SETUP</span>

          <h1>
            Let's build your <span>business profile.</span>
          </h1>

          <p>
            Tell us about your business idea. We'll use these details
            to help you plan your business space and requirements.
          </p>
        </div>

        <div className="business-progress">
          <div className="business-progress-step active">
            <span>01</span>
            <div>
              <strong>Business Profile</strong>
              <small>Basic information</small>
            </div>
          </div>

          <div className="business-progress-line" />

          <div className="business-progress-step">
            <span>02</span>
            <div>
              <strong>Requirements</strong>
              <small>Your business needs</small>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="business-save-success">
            Loading your business profile...
          </div>
        ) : (
          <form
            className="business-profile-form"
            onSubmit={handleSubmit}
          >

            {/* BUSINESS INFORMATION */}

            <section className="business-form-section">

              <div className="business-section-heading">
                <div className="business-section-icon">
                  <Store size={21} />
                </div>

                <div>
                  <h2>Business Information</h2>
                  <p>
                    Start with the basic details of your business.
                  </p>
                </div>
              </div>

              <div className="business-form-grid">

                <div className="business-field full-width">
                  <label htmlFor="businessName">
                    Business Name *
                  </label>

                  <input
                    id="businessName"
                    name="businessName"
                    value={formData.businessName}
                    onChange={handleChange}
                    placeholder="e.g. Planora Business"
                    required
                  />
                </div>

                <div className="business-field">
                  <label htmlFor="businessType">
                    Business Type *
                  </label>

                  <select
                    id="businessType"
                    name="businessType"
                    value={formData.businessType}
                    onChange={handleChange}
                    required
                  >
                    {businessTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="business-field">
                  <label htmlFor="category">
                    Business Category *
                  </label>

                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                  >
                    {(
                      categoriesByBusinessType[formData.businessType] ||
                      categoriesByBusinessType.Other
                    ).map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>

                  <small>
                    Categories are automatically based on the selected
                    business type.
                  </small>
                </div>

                <div className="business-field full-width">
                  <label htmlFor="description">
                    Business Description
                  </label>

                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Describe your business idea, products and services..."
                    rows="4"
                  />
                </div>

              </div>
            </section>

            {/* BUSINESS LOCATION */}

            <section className="business-form-section">

              <div className="business-section-heading">
                <div className="business-section-icon">
                  <MapPin size={21} />
                </div>

                <div>
                  <h2>Business Location</h2>
                  <p>
                    Where are you planning to establish your business?
                  </p>
                </div>
              </div>

              <div className="business-form-grid">

                <div className="business-field">
                  <label htmlFor="city">
                    City / Town *
                  </label>

                  <input
                    id="city"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="e.g. Coimbatore"
                    required
                  />
                </div>

                <div className="business-field">
                  <label htmlFor="state">
                    State *
                  </label>

                  <input
                    id="state"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    placeholder="e.g. Tamil Nadu"
                    required
                  />
                </div>

              </div>
            </section>

            {/* SPACE AND CAPACITY */}

            <section className="business-form-section">

              <div className="business-section-heading">
                <div className="business-section-icon">
                  <Ruler size={21} />
                </div>

                <div>
                  <h2>Space & Capacity</h2>
                  <p>
                    Estimate the size and capacity of your business space.
                  </p>
                </div>
              </div>

              <div className="business-form-grid">

                <div className="business-field">
                  <label htmlFor="seatingCapacity">
                    Seating Capacity
                  </label>

                  <div className="business-input-icon">
                    <Users size={18} />

                    <input
                      id="seatingCapacity"
                      name="seatingCapacity"
                      type="number"
                      min="1"
                      value={formData.seatingCapacity}
                      onChange={handleChange}
                      placeholder="e.g. 30"
                    />
                  </div>
                </div>

                <div className="business-field">
                  <label htmlFor="spaceSize">
                    Approximate Space (sq. ft.)
                  </label>

                  <div className="business-input-icon">
                    <Ruler size={18} />

                    <input
                      id="spaceSize"
                      name="spaceSize"
                      type="number"
                      min="1"
                      value={formData.spaceSize}
                      onChange={handleChange}
                      placeholder="e.g. 800"
                    />
                  </div>
                </div>

              </div>
            </section>

            {/* BUSINESS REQUIREMENTS */}

            <section className="business-form-section">

              <div className="business-section-heading">
                <div className="business-section-icon">
                  <Building2 size={21} />
                </div>

                <div>
                  <h2>Business Requirements</h2>
                  <p>
                    Select the essential equipment, spaces and
                    infrastructure required for {formData.category}.
                  </p>
                </div>
              </div>

              <p className="business-facility-selection-count">
                {requirements.length} of{' '}
                {currentCategoryOptions.requirements.length}{' '}
                requirements selected
              </p>

              <div className="business-facilities-grid">

                {currentCategoryOptions.requirements.map(
                  (requirement) => {
                    const selected = requirements.includes(requirement)

                    return (
                      <button
                        type="button"
                        key={requirement}
                        className={`business-facility-card ${
                          selected ? 'selected' : ''
                        }`}
                        onClick={() =>
                          toggleRequirement(requirement)
                        }
                      >
                        <Building2 size={22} />

                        <span>{requirement}</span>

                        {selected && (
                          <CheckCircle
                            size={18}
                            className="facility-check"
                          />
                        )}
                      </button>
                    )
                  }
                )}

              </div>
            </section>

            {/* BUSINESS FACILITIES */}

            <section className="business-form-section">

              <div className="business-section-heading">
                <div className="business-section-icon">
                  <CheckCircle size={21} />
                </div>

                <div>
                  <h2>Business Facilities</h2>
                  <p>
                    Select the additional facilities and amenities
                    needed for your {formData.category}.
                  </p>
                </div>
              </div>

              <p className="business-facility-selection-count">
                {facilities.length} of{' '}
                {currentCategoryOptions.facilities.length}{' '}
                facilities selected
              </p>

              <div className="business-facilities-grid">

                {currentCategoryOptions.facilities.map((facility) => {
                  const selected = facilities.includes(facility)

                  return (
                    <button
                      type="button"
                      key={facility}
                      className={`business-facility-card ${
                        selected ? 'selected' : ''
                      }`}
                      onClick={() => toggleFacility(facility)}
                    >
                      <Building2 size={22} />

                      <span>{facility}</span>

                      {selected && (
                        <CheckCircle
                          size={18}
                          className="facility-check"
                        />
                      )}
                    </button>
                  )
                })}

              </div>
            </section>

            {/* FORM FOOTER */}

            <div className="business-form-footer">
              <p>* Required fields</p>

              <button
                type="submit"
                className="business-submit-btn"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : profileExists
                    ? 'Update Business Profile'
                    : 'Save Business Profile'}

                <ArrowRight size={18} />
              </button>
            </div>

            {error && (
              <div className="business-save-success" role="alert">
                <div>
                  <strong>Unable to complete request</strong>
                  <p>{error}</p>
                </div>
              </div>
            )}

            {saved && (
              <>
                <div className="business-save-success">
                  <CheckCircle size={20} />

                  <div>
                    <strong>Business profile saved!</strong>
                    <p>
                      Your details are securely saved to your Planora
                      account.
                    </p>
                  </div>
                </div>

                <Link
                  to="/location-recommendation"
                  className="business-submit-btn"
                  style={{ textDecoration: 'none' }}
                >
                  Continue to Location
                  <ArrowRight size={18} />
                </Link>
              </>
            )}

          </form>
        )}

      </main>
    </div>
  )
}

export default BusinessProfile
