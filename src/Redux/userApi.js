// src/Redux/userApi.js
import { baseApi } from "./baseApi";

export const userApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // User profile
    getProfile: builder.query({
      query: (userId) => `/users/${userId}`,
      keepUnusedDataFor: 300,
      providesTags: (_res, _err, userId) => [{ type: "User", id: userId }],
    }),

    editUser: builder.mutation({
      query: ({ id, formData }) => ({
        url: `/users/${id}`,
        method: "POST",
        body: formData,
      }),
      invalidatesTags: (_res, _err, { id }) => [
        { type: "User", id },
        "Users",
      ],
    }),

    // Notifications
    getNotificationSend: builder.query({
      query: (userId) => `/admin/notification-reminder/${userId}`,
      keepUnusedDataFor: 180,
      providesTags: (_res, _err, userId) => [
        { type: "Notifications", id: userId },
      ],
    }),

    updateNotification: builder.mutation({
      query: (id) => ({
        url: `/users/notifications/${id}`,
        method: "PUT",
      }),
      invalidatesTags: ["Notifications"],
    }),

    getLimitItineraries: builder.query({
      query: () => "/admin/notification-reminder",
      keepUnusedDataFor: 600,
      providesTags: ["Notifications"],
    }),

    // Emissions & Itineraries
    verifyEmission: builder.mutation({
      query: (data) => ({
        url: "emission/verify",
        method: "POST",
        body: data,
      }),
    }),

    storeEmission: builder.mutation({
      query: (data) => ({
        url: "emission/store",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Itineraries", "Charts", "DashboardStats"],
    }),

    addItinerary: builder.mutation({
      query: (data) => ({
        url: "/itineraries/store",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Itineraries", "Charts", "DashboardStats"],
    }),

    listItinerary: builder.query({
      query: () => "/itineraries",
      keepUnusedDataFor: 300,
      providesTags: ["Itineraries"],
    }),

    updateItinerary: builder.mutation({
      query: ({ itineraryId, data }) => ({
        url: `/itineraries/${itineraryId}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Itineraries", "Charts"],
    }),

    deleteItinerary: builder.mutation({
      query: ({ userId, itineraryId }) => ({
        url: `/itineraries/${userId}/${itineraryId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Itineraries", "DeletedItineraries", "Charts"],
    }),

    // Offsets / Certificates
    uploadCertificate: builder.mutation({
      query: (data) => {
        const formData =
          data instanceof FormData
            ? data
            : (() => {
                const fd = new FormData();
                fd.append("userId", data.userId);
                fd.append("ItineraryId", data.ItineraryId);
                fd.append("certificateFile", data.certificateFile);
                fd.append("comments", data.comments);
                fd.append("approvelStatus", data.approvelStatus);
                fd.append("projectsContributed", data.projectsContributed);
                fd.append("projectTypes", data.projectTypes);
                fd.append("treesPlanted", data.treesPlanted);
                fd.append("emissionOffset", data.emissionOffset);
                fd.append("uploadDate", data.uploadDate);
                return fd;
              })();
        return {
          url: "/singleItinerary/store",
          method: "POST",
          body: formData,
        };
      },
      invalidatesTags: ["Offsets", "Itineraries", "Charts", "DashboardStats"],
    }),

    pastOffsets: builder.query({
      query: ({ userId, itineraryId }) =>
        `/singleItinerary/${userId}/itinerary/${itineraryId}`,
      keepUnusedDataFor: 300,
      providesTags: (_res, _err, { userId, itineraryId }) => [
        { type: "Offsets", id: `${userId}-${itineraryId}` },
      ],
    }),

    deleteOffset: builder.mutation({
      query: (id) => ({
        url: `/singleItinerary/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Offsets", "Charts", "DashboardStats"],
    }),

    // Vendors & Projects
    getVendors: builder.query({
      query: () => "/vendors",
      keepUnusedDataFor: 600,
      providesTags: ["Vendors"],
    }),

    getProjectContributed: builder.query({
      query: () => "/vendors/projects_contributed",
      keepUnusedDataFor: 600,
      providesTags: ["Vendors"],
    }),

    // Tree Offset Value
    getTreeOffsets: builder.query({
      query: () => "/treeoffsetvalue",
      keepUnusedDataFor: 600,
      providesTags: ["TreeOffset"],
    }),

    // User Emissions & Offsets Chart
    getEmissionAndOffsets: builder.query({
      query: (userId) => `/users/emission-offset-chart/${userId}`,
      keepUnusedDataFor: 300,
      providesTags: (_res, _err, userId) => [{ type: "Charts", id: userId }],
    }),

    // User Shares
    createUserShare: builder.mutation({
      query: (formData) => ({
        url: "/user-shares",
        method: "POST",
        body: formData,
      }),
    }),

    // Google Travel Impact Model (TIM) Flight Emission Calculation
    computeFlightEmission: builder.mutation({
      query: ({
        origin,
        destination,
        cabinClass = "ECONOMY",
        departureDate,
      }) => ({
        url: "https://travelimpactmodel.googleapis.com/v1/flights:computeScope3FlightEmissions",
        method: "POST",
        credentials: "omit",
        params: { key: import.meta.env.VITE_GOOGLE_TIM_API_KEY },
        body: {
          flights: [
            {
              origin,
              destination,
              cabinClass,
              departureDate: {
                year: departureDate.year,
                month: departureDate.month,
                day: departureDate.day,
              },
            },
          ],
        },
      }),
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetProfileQuery,
  useLazyGetProfileQuery,
  useEditUserMutation,
  useGetNotificationSendQuery,
  useLazyGetNotificationSendQuery,
  useUpdateNotificationMutation,
  useGetLimitItinerariesQuery,
  useVerifyEmissionMutation,
  useStoreEmissionMutation,
  useAddItineraryMutation,
  useListItineraryQuery,
  useLazyListItineraryQuery,
  useUpdateItineraryMutation,
  useDeleteItineraryMutation,
  useUploadCertificateMutation,
  usePastOffsetsQuery,
  useLazyPastOffsetsQuery,
  useDeleteOffsetMutation,
  useGetVendorsQuery,
  useGetProjectContributedQuery,
  useGetTreeOffsetsQuery,
  useGetEmissionAndOffsetsQuery,
  useCreateUserShareMutation,
  useComputeFlightEmissionMutation,
} = userApi;

