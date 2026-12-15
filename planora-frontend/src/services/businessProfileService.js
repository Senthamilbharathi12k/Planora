
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api'

async function apiRequest(endpoint, options = {}) {
  let response

  const token = localStorage.getItem('planora_token')

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Token ${token}` } : {}),
        ...options.headers,
      },
    })
  } catch {
    throw new Error(
      'Cannot connect to Planora server. Please start the backend.'
    )
  }

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const messages = []

    if (data.message) {
      messages.push(data.message)
    }

    Object.entries(data).forEach(([key, value]) => {
      if (key === 'message') return

      if (Array.isArray(value)) {
        messages.push(...value.map(String))
      } else if (typeof value === 'string') {
        messages.push(value)
      } else if (value && typeof value === 'object') {
        Object.values(value).forEach((item) => {
          if (Array.isArray(item)) {
            messages.push(...item.map(String))
          } else if (typeof item === 'string') {
            messages.push(item)
          }
        })
      }
    })

    const error = new Error(
      messages.join(' ') || 'Something went wrong. Please try again.'
    )

    error.status = response.status
    throw error
  }

  return data
}

// Create a new business profile
export function createBusinessProfile(formData) {
  return apiRequest('/business-profile/', {
    method: 'POST',
    body: JSON.stringify(formData),
  })
}

// Get the logged-in user's business profile
export function getBusinessProfile() {
  return apiRequest('/business-profile/me/', {
    method: 'GET',
  })
}

// Update the existing business profile
export function updateBusinessProfile(formData) {
  return apiRequest('/business-profile/me/', {
    method: 'PATCH',
    body: JSON.stringify(formData),
  })
}

// Delete the existing business profile
export function deleteBusinessProfile() {
  return apiRequest('/business-profile/me/', {
    method: 'DELETE',
  })
}
