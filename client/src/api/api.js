import axios from "axios";
import { openUpgradeModal } from "../utils/upgradeBus";

const api = axios.create({
  baseURL: "http://localhost:8081", // ✅ remove last "/" (important)
  withCredentials: true,
});

// ✅ REQUEST INTERCEPTOR (JWT)
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ✅ RESPONSE INTERCEPTOR
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err?.response?.status;

    if (status === 402) openUpgradeModal();

    if (status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }

    return Promise.reject(err);
  }
);

export default api;