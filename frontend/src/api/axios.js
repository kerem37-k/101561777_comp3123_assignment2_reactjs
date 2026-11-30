import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000
});

// Attach JWT to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Handle invalid or expired sessions
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || "";

    if (
      error.response?.status === 401 &&
      !url.includes("/user/login") &&
      !url.includes("/user/signup")
    ) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);

export default api;