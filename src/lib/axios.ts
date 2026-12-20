import axios from "axios";
import { authClient } from "@/lib/auth-client";

const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL;

if (!apiBaseUrl) {
  // Fails early in misconfigured environments; set NEXT_PUBLIC_API_URL in .env.local.
  console.warn("NEXT_PUBLIC_API_URL is not set. Falling back to http://localhost:5000/api/v1");
}

export const api = axios.create({
  baseURL: apiBaseUrl || "http://localhost:5000/api/v1",
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach Better Auth JWT for protected Express API requests.
api.interceptors.request.use(async (config) => {
  const { data, error } = await authClient.token();

  if (!error && data?.token) {
    config.headers.Authorization = `Bearer ${data.token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Preserve Axios error details for callers; UI layers can map status codes.
    return Promise.reject(error);
  }
);
