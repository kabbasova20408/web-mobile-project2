const API_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:3001/api"
).replace(/\/$/, "");

export async function getUsers() {
  const response = await fetch(`${API_URL}/users?limit=100`);

  if (!response.ok) {
    throw new Error("Failed to fetch users");
  }

  const result = await response.json();
  return result.data;
}

export async function getMyProfile(userId) {
  const response = await fetch(`${API_URL}/users/me`, {
    headers: {
      "X-User-Id": userId
    }
  });

  if (!response.ok) {
    throw new Error("Failed to fetch profile");
  }

  const result = await response.json();
  return result.data;
}

export async function updateMyProfile(userId, profileData) {
  const response = await fetch(`${API_URL}/users/me`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      "X-User-Id": userId
    },
    body: JSON.stringify(profileData)
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.error?.message || "Failed to update profile"
    );
  }

  return result.data;
}

export async function getPublicProfile(userId) {
  const response = await fetch(
    `${API_URL}/users/${encodeURIComponent(userId)}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch public profile");
  }

  const result = await response.json();
  return result.data;
}