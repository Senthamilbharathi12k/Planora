
const API_BASE_URL =
  `${import.meta.env.VITE_API_BASE_URL}/business-designer/`;

const getAuthHeaders = () => {
  const token = localStorage.getItem("planora_token");

  if (!token) {
    throw new Error("Authentication required. Please login again.");
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Token ${token}`,
  };
};

const handleResponse = async (response) => {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      data.detail ||
      data.error ||
      JSON.stringify(data) ||
      "Business Designer API request failed.";

    throw new Error(message);
  }

  return data;
};

// Get all designs belonging to logged-in user
export const getBusinessDesigns = async () => {
  const response = await fetch(API_BASE_URL, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  return handleResponse(response);
};

// Create a new business design
export const createBusinessDesign = async (designData) => {
  const response = await fetch(API_BASE_URL, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(designData),
  });

  return handleResponse(response);
};

// Get a single business design
export const getBusinessDesign = async (designId) => {
  const response = await fetch(`${API_BASE_URL}${designId}/`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  return handleResponse(response);
};

// Update an existing business design
export const updateBusinessDesign = async (designId, designData) => {
  const response = await fetch(`${API_BASE_URL}${designId}/`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(designData),
  });

  return handleResponse(response);
};

// Delete a business design
export const deleteBusinessDesign = async (designId) => {
  const response = await fetch(`${API_BASE_URL}${designId}/`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    await handleResponse(response);
  }

  return true;
};
