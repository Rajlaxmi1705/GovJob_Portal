import axios from "axios";

export const TOKEN_KEY = "gjp_token";
export const USER_KEY = "gjp_user";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api",
  timeout: 70000,
});

// Attach the JWT to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// A 401 while logged in means the token expired or was rejected: end the session.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      window.dispatchEvent(new Event("gjp:session-expired"));
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  if (!error?.response) {
    return "Cannot reach the server. Check that the backend is running and try again.";
  }
  return error.response.data?.message || fallback;
}

export function getFieldErrors(error) {
  return error?.response?.data?.fieldErrors || {};
}

function fileNameFrom(header, fallback) {
  if (!header) return fallback;
  const utf8 = /filename\*=UTF-8''([^;]+)/i.exec(header);
  if (utf8) return decodeURIComponent(utf8[1]);
  const plain = /filename="?([^";]+)"?/i.exec(header);
  return plain ? plain[1] : fallback;
}

/** Downloads a protected file (the JWT must be sent, so a plain <a href> would not work). */
export async function downloadFile(url, fallbackName = "document.pdf") {
  try {
    const response = await api.get(url, { responseType: "blob" });
    const name = fileNameFrom(response.headers["content-disposition"], fallbackName);
    const objectUrl = URL.createObjectURL(response.data);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
  } catch (error) {
    // Error bodies arrive as a Blob when responseType is "blob"; read the JSON message out of it.
    if (error.response?.data instanceof Blob) {
      try {
        error.response.data = JSON.parse(await error.response.data.text());
      } catch {
        /* keep the original error */
      }
    }
    throw error;
  }
}

export default api;
