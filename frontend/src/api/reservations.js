const API_URL = (
    import.meta.env.VITE_API_URL || "http://127.0.0.1:3001/api"
  ).replace(/\/$/, "");
  
  export async function checkAvailability(
    listingId,
    availabilityId,
    quantity
  ) {
    const params = new URLSearchParams({
      availabilityId,
      quantity
    });
  
    const response = await fetch(
      `${API_URL}/listings/${listingId}/availability/check?${params}`
    );
  
    const result = await response.json();
  
    if (!response.ok) {
      throw new Error(
        result.error?.message || "Failed to check availability"
      );
    }
  
    return result.data;
  }

  export async function createReservation(
    userId,
    listingId,
    availabilityId,
    quantity
  ) {
    const response = await fetch(`${API_URL}/transactions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-User-Id": userId
      },
      body: JSON.stringify({
        listingId,
        availabilityId,
        quantity
      })
    });
  
    const result = await response.json();
  
    if (!response.ok) {
      const error = new Error(
        result.error?.message || "Failed to create reservation"
      );
  
      error.code = result.error?.code;
      error.details = result.error?.details;
  
      throw error;
    }
  
    return result.data;
  }