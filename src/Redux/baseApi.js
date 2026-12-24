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

const externalBaseQuery = fetchBaseQuery({
  baseUrl: "",
  credentials: "omit",
  prepareHeaders: (headers) => {
    if (!headers.has("Accept")) {
      headers.set("Accept", "application/json");
    }
    return headers;
  },
});

export const getCsrfCookieUrl = () => {
  const backendUrl = (import.meta.env.VITE_BACKEND_URL || "").replace(/\/+$/, "");
  if (/^https?:\/\//i.test(backendUrl)) {
    return `${backendUrl}/sanctum/csrf-cookie`;
  }
  const origin =
    typeof window !== "undefined" ? window.location.origin : "";
  const path = backendUrl
    ? backendUrl.startsWith("/")
      ? backendUrl
      : `/${backendUrl}`
    : "";
  return `${origin}${path}/sanctum/csrf-cookie`;
};

const isExternalRequest = (url) => {
  if (!url || !/^https?:\/\//i.test(url)) return false;
  if (typeof window !== "undefined" && url.startsWith(window.location.origin)) {
    return false;
  }
  const apiBase = import.meta.env.VITE_API_URL || "";
  const backendBase = import.meta.env.VITE_BACKEND_URL || "";
  if (apiBase && url.startsWith(apiBase)) return false;
  if (backendBase && url.startsWith(backendBase)) return false;
  return true;
};

// Shared in-flight promise so concurrent 419 responses trigger only one CSRF refresh
let csrfRefreshPromise = null;

const refreshCsrfCookie = async (api, extraOptions) => {
  if (!csrfRefreshPromise) {
    csrfRefreshPromise = Promise.resolve(
      rawBaseQuery(
        {
          url: getCsrfCookieUrl(),
          method: "GET",
          credentials: "include",
          responseHandler: "text",
        },
        api,
        extraOptions
      )
    ).finally(() => {
      csrfRefreshPromise = null;
    });
  }
  return csrfRefreshPromise;
};

/**
 * Wrapper baseQuery that:
 *  - Skips Laravel custom headers (X-Requested-With, X-XSRF-TOKEN) for external third-party URLs
 *  - Handles 419 (CSRF token expired / mismatch) by refreshing the Sanctum CSRF cookie and retrying once
 *  - Handles 401 session expiration by dispatching logout() (no circular store import!)
 *  - Handles network failures by emitting the existing "network-error" window event
 *  - Allows optional full-URL overrides (e.g. Sanctum CSRF cookie or Google OAuth userinfo)
 */
const baseQueryWithInterceptor = async (args, api, extraOptions) => {
  const requestUrl = typeof args === "string" ? args : args?.url || "";
  const isExternal = isExternalRequest(requestUrl);
  const executeQuery = isExternal ? externalBaseQuery : rawBaseQuery;

  let result = await executeQuery(args, api, extraOptions);

  const isCsrfRequest = requestUrl.includes("/sanctum/csrf-cookie");

  // 1. Handle 419 (CSRF token expired / session regenerated) -> refresh CSRF & retry once
  if (!isExternal && result.error?.status === 419 && !isCsrfRequest) {
    const csrfResult = await refreshCsrfCookie(api, extraOptions);
    if (!csrfResult.error) {
      result = await rawBaseQuery(args, api, extraOptions);
    }
  }

  if (result.error) {
    const status = result.error.status;

    // 2. Handle 401 (Session expired)
    if (!isExternal && status === 401) {
      api.dispatch(logout());
    }

    // 3. Handle Network Error (Server unreachable / offline)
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

