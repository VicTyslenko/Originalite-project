import axios from "axios";

import { refreshToken } from "shared/utils";

const API_URI =
  process.env.NODE_ENV === "production" ? "https://originalite-server.onrender.com/api" : "http://localhost:4444/api";

export const publicInstance = axios.create({
  baseURL: API_URI,
  withCredentials: true,
});

const privateInstance = axios.create({
  baseURL: API_URI,
  // Some requests (registration, orders) send an email before responding, which can take several seconds.
  timeout: 15000,
  withCredentials: true,
});

privateInstance.interceptors.request.use(
  async config => {
    const { store } = require("../../store/index");
    const token = store.getState().auth.data?.accessToken;
    if (token && !config.headers["Authorization"]) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }

    return config;
  },
  error => Promise.reject(error),
);
privateInstance.interceptors.response.use(
  res => res,
  async error => {
    const prevRequest = error?.config;
    // The backend's passport guard answers 401 for a missing/expired access token.
    // (403 is what /customers/refresh returns when the refresh token itself is invalid.)
    if (error?.response?.status === 401 && prevRequest && !prevRequest.sent) {
      prevRequest.sent = true;

      const newToken = await refreshToken();

      // Refresh failed — the session is over; surface the original error.
      if (!newToken) return Promise.reject(error);

      prevRequest.headers["Authorization"] = `Bearer ${newToken}`;
      return privateInstance(prevRequest);
    }
    return Promise.reject(error);
  },
);

export default privateInstance;
