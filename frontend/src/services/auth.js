// src/services/auth.js
import { apiPost, apiGet } from "./api";

// Register (no auth)
export async function registerUser(username, password) {
  return apiPost("/register/", { username, password }, false);
}

export async function loginUser(username, password) {
  const data = await apiPost("/api/login/", { username, password }, false);

  console.log("LOGIN RESPONSE:", data); // 👈 ADD THIS

  localStorage.setItem("token", data.access);

  console.log(
    "TOKEN AFTER SAVE:",
    localStorage.getItem("token")
  ); // 👈 ADD THIS

  return data;
}


// Logout
export function logoutUser() {
  localStorage.removeItem("token");
  localStorage.removeItem("refresh");
}

// Simple login check
export function isLoggedIn() {
  return !!localStorage.getItem("token");
}

// Profile (auth required)
export async function getProfile() {
  return apiGet("/api/profile/", true);
}
