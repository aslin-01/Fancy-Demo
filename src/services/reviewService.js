const API_BASE = "http://localhost:5000/api";

export async function fetchProductReviews(productId, token = "") {
  if (!productId) {
    return { success: true, data: [], stats: { averageRating: 0, totalReviews: 0 }, myPendingCount: 0 };
  }
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const res = await fetch(
    `${API_BASE}/reviews/product/${encodeURIComponent(productId)}`,
    {
      headers,
      credentials: "include",
      signal: AbortSignal.timeout(30000),
    }
  );
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.message || "Failed to load reviews");
  }
  return json;
}

export async function submitProductReview({ productId, rating, title, comment }, token) {
  const res = await fetch(`${API_BASE}/reviews`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ productId, rating, title, comment }),
    signal: AbortSignal.timeout(30000),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.message || "Failed to submit review");
  }
  return json;
}
