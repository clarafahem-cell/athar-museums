
import axiosClient from "../api/axiosClient";

// Register
export const register = async (name, email, password) => {
  const response = await axiosClient.post("/api/auth/register", {
    name,
    email,
    password,
  });

  return response.data;
};

// Login
export const login = async (email, password) => {
  // Clear previous session before logging in
  logout();

  const response = await axiosClient.post("/api/auth/login", {
    email,
    password,
  });

  const token = response.data.token;

  if (token) {
    localStorage.setItem("token", token);
  }

  return response.data;
};

// Get Profile
export const getProfile = async () => {
  const response = await axiosClient.get("/api/auth/profile");
  return response.data;
};

// Logout
export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("athar_users");
  localStorage.removeItem("atharBooking");
  localStorage.removeItem("atharCompletedBooking");
  sessionStorage.removeItem("atharBooking");
};
