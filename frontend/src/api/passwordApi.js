
const API_URL = "http://localhost:8081/api/auth/change-password";

export async function changePassword(passwordData) {
  const token = localStorage.getItem("fintrack_token");

  if (!token) {
    throw new Error("Please log in to continue.");
  }

  const response = await fetch(API_URL, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(passwordData),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Could not change password."
    );
  }

  return data;
}