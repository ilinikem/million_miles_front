import axios from "axios";

function resolveBaseUrl() {
  if (typeof window !== "undefined" && window.myAppConfig) {
    const cfg = window.myAppConfig;
    const host = cfg.REACT_APP_API_SERVER;
    if (!host) return "";
    return cfg.REACT_APP_ENV === "dev" ? `http://${host}` : `https://${host}`;
  }

  if (process.env.REACT_APP_API_BASE_URL) {
    return process.env.REACT_APP_API_BASE_URL.replace(/\/$/, "");
  }

  if (process.env.REACT_APP_API_SERVER) {
    const proto =
      process.env.REACT_APP_API_HTTPS === "true" ? "https" : "http";
    return `${proto}://${process.env.REACT_APP_API_SERVER}`;
  }

  return "";
}

const apiKey =
  process.env.REACT_APP_API_KEY ||
  (typeof window !== "undefined" && window.myAppConfig?.REACT_APP_API_KEY);

const axiosInstance = axios.create({
  baseURL: resolveBaseUrl(),
  headers: apiKey ? { "X-API-KEY": apiKey } : {},
});

export { axiosInstance };
