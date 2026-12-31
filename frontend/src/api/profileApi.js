
const API_BASE_URL = "http://localhost:8081/api/auth/profile";

function getAuthHeaders() {
  const token = localStorage.getItem("fintrack_token");

  if (!token) {
    throw new Error("Please log in to continue.");
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

async function handleResponse(response) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Profile request failed."
    );
  }

  return data;
}

export async function getProfile() {
  const response = await fetch(API_BASE_URL, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  return handleResponse(response);
}

export async function updateProfile(profileData) {
  const response = await fetch(API_BASE_URL, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(profileData),
  });

  return handleResponse(response);
}
