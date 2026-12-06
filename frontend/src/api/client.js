const TOKEN_KEY = "cineverse_token";

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

const API_BASE = import.meta.env.DEV
  ? "/api"
  : import.meta.env.VITE_API_URL || "/api";

export async function apiRequest(path, options = {}) {
  const { method = "GET", body, params, headers = {} } = options;

  let url = `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;

  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        searchParams.set(key, String(value));
      }
    });
    const qs = searchParams.toString();
    if (qs) {
      url += `?${qs}`;
    }
  }

  const token = getStoredToken();
  const finalHeaders = { ...headers };

  if (token && !finalHeaders.Authorization) {
    finalHeaders.Authorization = `Bearer ${token}`;
  }

  let finalBody = body;
  if (body !== undefined && !(body instanceof FormData)) {
    finalHeaders["Content-Type"] = "application/json";
    finalBody = JSON.stringify(body);
  }

  const response = await fetch(url, {
    method,
    headers: finalHeaders,
    body: finalBody,
  });

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      (typeof data === "object" && data?.message) ||
      `Request failed (${response.status})`;
    throw new ApiError(message, response.status, data);
  }

  return data;
}

export const authApi = {
  register: (payload) =>
    apiRequest("/auth/register", { method: "POST", body: payload }),
  login: (payload) =>
    apiRequest("/auth/login", { method: "POST", body: payload }),
  me: () => apiRequest("/auth/me"),
};

export const moviesApi = {
  getAll: () => apiRequest("/movies"),
  discover: (params) => apiRequest("/movies/discover", { params }),
  getById: (id) => apiRequest(`/movies/${id}`),
  create: (payload) =>
    apiRequest("/movies", { method: "POST", body: payload }),
  update: (id, payload) =>
    apiRequest(`/movies/${id}`, { method: "PUT", body: payload }),
  remove: (id) => apiRequest(`/movies/${id}`, { method: "DELETE" }),
};

export const genresApi = {
  getAll: () => apiRequest("/genres"),
  getById: (id) => apiRequest(`/genres/${id}`),
  create: (payload) =>
    apiRequest("/genres", { method: "POST", body: payload }),
  update: (id, payload) =>
    apiRequest(`/genres/${id}`, { method: "PUT", body: payload }),
  remove: (id) => apiRequest(`/genres/${id}`, { method: "DELETE" }),
};

export const ratingsApi = {
  getForMovie: (movieId) => apiRequest(`/ratings/movie/${movieId}`),
  create: (payload) =>
    apiRequest("/ratings", { method: "POST", body: payload }),
  update: (movieId, payload) =>
    apiRequest(`/ratings/${movieId}`, { method: "PUT", body: payload }),
  remove: (movieId) =>
    apiRequest(`/ratings/${movieId}`, { method: "DELETE" }),
};

export const reviewsApi = {
  getForMovie: (movieId) => apiRequest(`/reviews/movie/${movieId}`),
  getMy: () => apiRequest("/reviews/my"),
  create: (payload) =>
    apiRequest("/reviews", { method: "POST", body: payload }),
  update: (reviewId, payload) =>
    apiRequest(`/reviews/${reviewId}`, { method: "PUT", body: payload }),
  remove: (reviewId) =>
    apiRequest(`/reviews/${reviewId}`, { method: "DELETE" }),
};

export const userMoviesApi = {
  getWatchlist: () => apiRequest("/user-movies/watchlist"),
  addToWatchlist: (movieId) =>
    apiRequest("/user-movies/watchlist", { method: "POST", body: { movieId } }),
  removeFromWatchlist: (movieId) =>
    apiRequest(`/user-movies/watchlist/${movieId}`, { method: "DELETE" }),
  getWatched: () => apiRequest("/user-movies/watched"),
  markAsWatched: (movieId) =>
    apiRequest("/user-movies/watched", { method: "POST", body: { movieId } }),
  removeFromWatched: (movieId) =>
    apiRequest(`/user-movies/watched/${movieId}`, { method: "DELETE" }),
};

export const listsApi = {
  getMy: () => apiRequest("/lists/my"),
  getById: (id) => apiRequest(`/lists/${id}`),
  create: (payload) =>
    apiRequest("/lists", { method: "POST", body: payload }),
  update: (id, payload) =>
    apiRequest(`/lists/${id}`, { method: "PUT", body: payload }),
  remove: (id) => apiRequest(`/lists/${id}`, { method: "DELETE" }),
  addMovie: (listId, movieId) =>
    apiRequest(`/lists/${listId}/movies/${movieId}`, { method: "POST" }),
  removeMovie: (listId, movieId) =>
    apiRequest(`/lists/${listId}/movies/${movieId}`, { method: "DELETE" }),
};

export const usersApi = {
  getMyProfile: () => apiRequest("/users/me"),
  updateMyProfile: (payload) =>
    apiRequest("/users/me", { method: "PUT", body: payload }),
  getPublicProfile: (username) =>
    apiRequest(`/users/${encodeURIComponent(username.trim().toLowerCase())}`),
};

export const recommendationsApi = {
  get: (limit = 12) => apiRequest("/recommendations", { params: { limit } }),
};
