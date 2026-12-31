
const API_URL = "http://localhost:8081/api/accounts";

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
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.message ||
      data?.error ||
      "Something went wrong. Please try again."
    );
  }

  return data;
}

// Get saved accounts
export async function getAccounts() {
  const response = await fetch(API_URL, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  return handleResponse(response);
}

// Add new account
export async function createAccount(accountData) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(accountData),
  });

  return handleResponse(response);
}

// Delete account
export async function deleteAccount(id) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);

    throw new Error(
      data?.message ||
      data?.error ||
      "Could not delete account."
    );
  }

  return true;
}
