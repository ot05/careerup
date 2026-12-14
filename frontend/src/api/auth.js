// API calls for authentication: login, register, logout and the current user.

import { apiRequest } from "./client";

// Returns { message, user, token }
export function login(email, password) {
  return apiRequest("/login", { method: "POST", body: { email, password } });
}

// data: name, email, password, role, and company_name for recruiters. Returns { message, user, token }
export function register(data) {
  return apiRequest("/register", { method: "POST", body: data });
}

export function logout() {
  return apiRequest("/logout", { method: "POST" });
}

// Returns the logged-in user with its candidate or recruiter (and company) data
export function fetchCurrentUser() {
  return apiRequest("/me");
}
