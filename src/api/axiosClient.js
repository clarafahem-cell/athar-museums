import axios from "axios";

const axiosClient = axios.create({
  baseURL: "https://dodge-bouncy-dominion.ngrok-free.dev",
  headers: {
    "Content-Type": "application/json",
    "ngrok-skip-browser-warning": "true",
  },
});

axiosClient.interceptors.request.use((config) => {
  const token =
    localStorage.getItem("token") ||
    sessionStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const isLogin = error.config?.url?.includes("/api/auth/login");
    const expired =
      status === 403 &&
      error.response?.data?.message === "Invalid or expired token";

    if ((status === 401 || expired) && !isLogin) {
      localStorage.removeItem("token");
      sessionStorage.removeItem("token");
      window.location.href = "/login"; // مسار صفحة الدخول عندك
    }

    return Promise.reject(error);
  }
);

export default axiosClient;