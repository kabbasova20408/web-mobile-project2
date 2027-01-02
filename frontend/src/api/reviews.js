const API_URL = (
    import.meta.env.VITE_API_URL || "http://127.0.0.1:3001/api"
  ).replace(/\/$/, "");
  
  export async function createReview(userId, transactionId, rating, comment) {
    const response = await fetch(`${API_URL}/reviews`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-User-Id": userId
      },
      body: JSON.stringify({
        transactionId,
        rating,
        comment
      })
    });
  
    const result = await response.json();
  
    if (!response.ok) {
      const error = new Error(
        result.error?.message || "Failed to submit review"
      );
  
      error.code = result.error?.code;
      throw error;
    }
  
    return result.data;
  }
  
  export async function updateReview(userId, reviewId, rating, comment) {
    const response = await fetch(`${API_URL}/reviews/${reviewId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "X-User-Id": userId
      },
      body: JSON.stringify({
        rating,
        comment
      })
    });
  
    const result = await response.json();
  
    if (!response.ok) {
      const error = new Error(
        result.error?.message || "Failed to update review"
      );
  
      error.code = result.error?.code;
      throw error;
    }
  
    return result.data;
  }
  export async function getCompletedTransactions(userId, listingId) {
    const transactions = [];
    let page = 1;
    let hasNextPage = true;
  
    while (hasNextPage) {
      const params = new URLSearchParams({
        role: "consumer",
        status: "completed",
        listingId,
        page
      });
  
      const response = await fetch(
        `${API_URL}/transactions?${params}`,
        {
          headers: {
            "X-User-Id": userId
          }
        }
      );
  
      const result = await response.json();
  
      if (!response.ok) {
        throw new Error(
          result.error?.message || "Failed to check review eligibility"
        );
      }
  
      transactions.push(...result.data);
      hasNextPage = result.pagination.hasNextPage;
      page++;
    }
  
    return transactions;
  }