import apiClient from "./client";

export function registerUser(email, password) {
  return apiClient.post("/auth/register", { email, password });
}

export function loginUser(email, password) {
  return apiClient.post("/auth/login", { email, password });
}

export function getCurrentUser() {
  return apiClient.get("/auth/me");
}
