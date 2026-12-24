// src/Redux/authApi.js
import { baseApi } from "./baseApi";

/**
 * Auth, CSRF bootstrap, Admin Auth & Google OAuth userinfo endpoints.
 */
export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Laravel Sanctum CSRF cookie (full URL outside VITE_API_URL)
    bootstrapCsrf: builder.query({
      query: () => ({
        url: `${import.meta.env.VITE_BACKEND_URL}/sanctum/csrf-cookie`,
        method: "GET",
        credentials: "include",
        // Sanctum responds with 204 No Content
        responseHandler: "text",
      }),
      keepUnusedDataFor: 0, // Never cache CSRF cookie request
    }),

    // Restore current user session
    me: builder.query({
      query: () => "/auth/me",
      keepUnusedDataFor: 0, // Always check fresh session on server
      providesTags: ["User"],
    }),

    // Social logins
    googleLogin: builder.mutation({
      query: (data) => ({
        url: "/auth/google-login",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["User"],
    }),

    facebookLogin: builder.mutation({
      query: (data) => ({
        url: "/auth/facebook-login",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["User"],
    }),

    linkedInLogin: builder.mutation({
      query: (data) => ({
        url: "/auth/linkedin-login",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["User"],
    }),

    // Google OAuth userinfo (replaces raw fetch() in Login.jsx)
    googleUserInfo: builder.query({
      query: (accessToken) => ({
        url: "https://www.googleapis.com/oauth2/v3/userinfo",
        method: "GET",
        credentials: "omit",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }),
      keepUnusedDataFor: 60,
    }),

    // OTP & email auth
    sendOtp: builder.mutation({
      query: (data) => ({
        url: "/auth/send-otp",
        method: "POST",
        body: data,
      }),
    }),

    verifyOtp: builder.mutation({
      query: (data) => ({
        url: "/auth/verify-otp",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["User"],
    }),

    loginUser: builder.mutation({
      query: (data) => ({
        url: "/auth/login",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["User"],
    }),

    registerUser: builder.mutation({
      query: (data) => ({
        url: "/auth/register",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["User"],
    }),

    logoutUser: builder.mutation({
      query: () => ({
        url: "/auth/logout",
        method: "POST",
      }),
      invalidatesTags: ["User", "Itineraries", "Offsets", "Notifications"],
    }),

    // Admin auth
    adminLogin: builder.mutation({
      query: (data) => ({
        url: "/admin/login",
        method: "POST",
        body: data,
      }),
    }),

    verifyOldPassword: builder.mutation({
      query: (data) => ({
        url: "/admin/password",
        method: "POST",
        body: data,
      }),
    }),

    passwordChange: builder.mutation({
      query: (data) => ({
        url: "/admin/passwordChange",
        method: "PUT",
        body: data,
      }),
    }),

    logoutAdmin: builder.mutation({
      query: () => ({
        url: "/admin/logout",
        method: "POST",
      }),
    }),
  }),
  overrideExisting: false,
});

export const {
  useBootstrapCsrfQuery,
  useLazyBootstrapCsrfQuery,
  useMeQuery,
  useLazyMeQuery,
  useGoogleLoginMutation,
  useFacebookLoginMutation,
  useLinkedInLoginMutation,
  useGoogleUserInfoQuery,
  useLazyGoogleUserInfoQuery,
  useSendOtpMutation,
  useVerifyOtpMutation,
  useLoginUserMutation,
  useRegisterUserMutation,
  useLogoutUserMutation,
  useAdminLoginMutation,
  useVerifyOldPasswordMutation,
  usePasswordChangeMutation,
  useLogoutAdminMutation,
} = authApi;

