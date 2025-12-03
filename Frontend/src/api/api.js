// src/api/api.js
import axios from "axios";

// Supports both Vite and Create React App environment variables
const API_BASE_URL = import.meta.env?.VITE_BACKEND_URL || process.env.REACT_APP_API_URL || "http://localhost:5000/api";

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 10000, // 10 seconds timeout
});

/* ------------------------------------------------------------------
   REQUEST INTERCEPTOR (Handles authentication and mock user ID)
------------------------------------------------------------------- */
api.interceptors.request.use(
  (config) => {
    try {
      // Add mock user ID for development if your backend needs it
      // This is useful if your authentication middleware is not fully set up
      config.headers['X-User-ID'] = 'user12345';
      
      let token = null;

      // 1️⃣ Check for token inside a stored user object (common pattern)
      const savedUser = localStorage.getItem("currentUser");
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        token = parsed?.token || parsed?.accessToken || parsed?.authToken;
      }

      // 2️⃣ Fallback if token is stored separately
      if (!token) {
        token = localStorage.getItem("authToken") || localStorage.getItem("token");
      }

      // 3️⃣ Attach token to the Authorization header
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.warn("Auth token error: ", error);
      // Clear any potentially corrupted auth data
      localStorage.removeItem("currentUser");
      localStorage.removeItem("token");
      localStorage.removeItem("authToken");
    }

    return config;
  },
  (error) => Promise.reject(error)
);

/* ------------------------------------------------------------------
   RESPONSE INTERCEPTOR (Handles common HTTP errors)
------------------------------------------------------------------- */
api.interceptors.response.use(
  (response) => response, // Simply return the response if it's successful

  (error) => {
    // Handle network errors (e.g., server is down)
    if (!error.response) {
      console.error("Network error:", error.message);
      return Promise.reject(error);
    }

    // Handle 401 Unauthorized errors (e.g., token is invalid or expired)
    if (error.response?.status === 401) {
      console.warn("Unauthorized request – clearing auth data and redirecting.");
      // Remove invalid/corrupt auth data
      localStorage.removeItem("currentUser");
      localStorage.removeItem("token");
      localStorage.removeItem("authToken");
      // Redirect user to the login page
      window.location.href = "/login";
    }

    // Handle 403 Forbidden errors (e.g., user doesn't have permission)
    if (error.response?.status === 403) {
      console.warn("Forbidden request – insufficient permissions");
      // You could show a notification to the user here
    }

    // Handle 500 Server errors
    if (error.response?.status >= 500) {
      console.error("Server error:", error.response?.data?.message || "Unknown server error");
      // You could show a generic "Something went wrong" notification
    }

    return Promise.reject(error);
  }
);

export default api;