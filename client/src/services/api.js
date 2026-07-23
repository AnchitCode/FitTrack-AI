import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

export function getToken() {
  return localStorage.getItem("ft_token");
}

export function setToken(token) {
  if (!token) localStorage.removeItem("ft_token");
  else localStorage.setItem("ft_token", token);
}

export function getUser() {
  const raw = localStorage.getItem("ft_user");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setUser(user) {
  if (!user) localStorage.removeItem("ft_user");
  else localStorage.setItem("ft_user", JSON.stringify(user));
}

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If the error is due to 401 (unauthorized), clear the token and redirect user
    if (error.response?.status === 401) {
      if (window.location.pathname !== "/login" && window.location.pathname !== "/signup") {
        setToken(null);
        setUser(null);
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);
