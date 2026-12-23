const API_URL = "http://localhost:3001/api";

export async function getUsers() {
  const response = await fetch(`${API_URL}/users?limit=100`);

  if (!response.ok) {
    throw new Error("Failed to fetch users");
  }

  const result = await response.json();
  return result.data;
}