// src/Redux/baseApi.js
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { logout } from "../slices/userSlice";

/**
 * Safely read a cookie value by name (used for Laravel Sanctum XSRF-TOKEN).
 */
export const getCookie = (name) => {
  if (typeof document === "undefined") return null;
  const escaped = name.replace(/([.$?*|{}()[\]\\/+^])/g, "\\$1");
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
};

/**
 * Core fetchBaseQuery configured for Laravel Sanctum cookie auth.
 * NOTE: Never force "Content-Type: multipart/form-data" on FormData —
 * the browser automatically attaches the correct boundary header.
 */
const rawBaseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL,
  credentials: "include",
  prepareHeaders: (headers) => {
    headers.set("X-Requested-With", "XMLHttpRequest");
    if (!headers.has("Accept")) {
      headers.set("Accept", "application/json");
    }
    const xsrfToken = getCookie("XSRF-TOKEN");
    if (xsrfToken) {
      headers.set("X-XSRF-TOKEN", xsrfToken);
    }
    return headers;
  },
});

/**
 * Wrapper baseQuery that:
 *  - Handles 401 session expiration by dispatching logout() (no circular store import!)
 *  - Handles network failures by emitting the existing "network-error" window event
 *  - Allows optional full-URL overrides (e.g. Sanctum CSRF cookie or Google OAuth userinfo)
 */
const baseQueryWithInterceptor = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions);

  if (result.error) {
    const status = result.error.status;

    // 1. Handle 401 (Session expired)
    if (status === 401) {
      api.dispatch(logout());
    }

    // 2. Handle Network Error (Server unreachable / offline)
    if (status === "FETCH_ERROR" && typeof window !== "undefined") {
      window.dispatchEvent(new Event("network-error"));
    }
  }

  return result;
};

/**
 * Central RTK Query API instance.
 * Configured with conservative caching defaults so data is NOT reloaded/refetched
 * on every component remount, tab focus, or reconnect.
 */
export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithInterceptor,
  keepUnusedDataFor: 300, // 5 min default cache lifetime
  refetchOnMountOrArgChange: false,
  refetchOnFocus: false,
  refetchOnReconnect: false,
  tagTypes: [
    "Blogs",
    "BlogCategories",
    "BlogHeader",
    "BlogCta",
    "Landing",
    "Carousel",
    "Cards",
    "Faq",
    "FaqVisual",
    "Cta1",
    "Cta2",
    "FormContent",
    "BgImage",
    "Terms",
    "Privacy",
    "SocialMeta",
    "VendorContent",
    "CardContent",
    "FaqContent",
    "LoginContent",
    "User",
    "Users",
    "Notifications",
    "Itineraries",
    "DeletedItineraries",
    "Offsets",
    "Vendors",
    "TreeOffset",
    "Charts",
    "DashboardStats",
    "EmailTemplates",
    "Smtp",
    "SignupSetting",
    "ApiLogs",
  ],
  endpoints: () => ({}),
});

