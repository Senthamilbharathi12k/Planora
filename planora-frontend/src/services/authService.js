
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api'

async function apiRequest(endpoint, options = {}) {
  let response

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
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

    throw new Error(
      messages.join(' ') || 'Something went wrong. Please try again.'
    )
  }

  return data
}

export function registerUser(formData) {
  return apiRequest('/auth/register/', {
    method: 'POST',
    body: JSON.stringify(formData),
  })
}

export function loginUser(formData) {
  return apiRequest('/auth/login/', {
    method: 'POST',
    body: JSON.stringify(formData),
  })
}

export function logoutUser(token) {
  return apiRequest('/auth/logout/', {
    method: 'POST',
    headers: {
      Authorization: `Token ${token}`,
    },
    body: JSON.stringify({}),
  })
}

export function forgotPassword(email) {
  return apiRequest('/auth/forgot-password/', {
    method: 'POST',
    body: JSON.stringify({ email }),
  })
}

export function verifyPasswordOTP(email, otp) {
  return apiRequest('/auth/verify-otp/', {
    method: 'POST',
    body: JSON.stringify({ email, otp }),
  })
}

export function resetPassword(formData) {
  return apiRequest('/auth/reset-password/', {
    method: 'POST',
    body: JSON.stringify(formData),
  })
}
