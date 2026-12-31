import axios from "axios";

const RAW_BASE =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE ||
  "http://localhost:5000";

export const API_BASE = RAW_BASE.replace(/\/+$/, "");

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 70000, // đủ cho lần cold start ~60s trên Render
});

let activeRequests = 0;
let wakeTimer = null;

const setWakeState = (waking) => {
  window.dispatchEvent(
    new CustomEvent("app:server-waking", { detail: { waking } })
  );
};

api.interceptors.request.use((config) => {
  activeRequests += 1;
  if (!wakeTimer) {
    wakeTimer = setTimeout(() => {
      if (activeRequests > 0) setWakeState(true);
    }, 4000);
  }
  return config;
});

const finishRequest = () => {
  activeRequests = Math.max(0, activeRequests - 1);
  if (activeRequests === 0) {
    clearTimeout(wakeTimer);
    wakeTimer = null;
    setWakeState(false);
  }
};

api.interceptors.response.use(
  (response) => {
    finishRequest();
    return response;
  },
  (error) => {
    finishRequest();
    return Promise.reject(error);
  }
);