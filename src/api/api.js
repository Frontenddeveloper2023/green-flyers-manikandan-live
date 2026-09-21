import axios from "axios";
import { store } from "../app/store";
import { logout } from "../slices/userSlice";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  headers: {
    "X-Requested-With": "XMLHttpRequest",
    Accept: "application/json",
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {

    // 🔴 1️⃣ Handle 401 (Session expired)
    if (error.response?.status === 401) {
      store.dispatch(logout());
    }

    // 🌐 2️⃣ Handle Network Error (Server down)
    if (!error.response && !axios.isCancel(error)) {
      window.dispatchEvent(new Event("network-error"));
    }

    return Promise.reject(error);
  }
);

api.defaults.xsrfCookieName = "XSRF-TOKEN";
api.defaults.xsrfHeaderName = "X-XSRF-TOKEN";


export const bootstrapCSRF = () => {
  return axios.get(
    `${import.meta.env.VITE_BACKEND_URL}/sanctum/csrf-cookie`,
    {
      withCredentials: true,
      headers: {
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json",
      },
    }
  );
};

export default api;