// src/Redux/adminApi.js
import { baseApi } from "./baseApi";

export const adminApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Contact / Email send
    emailSend: builder.mutation({
      query: (data) => ({
        url: "/email",
        method: "POST",
        body: data,
      }),
    }),

    // Vendors (admin management)
    addVendor: builder.mutation({
      query: (vendorData) => ({
        url: "/vendors",
        method: "POST",
        body: vendorData,
      }),
      invalidatesTags: ["Vendors", "DashboardStats"],
    }),
    updateVendor: builder.mutation({
      query: ({ id, data }) => ({
        url: `/vendors/${id}`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Vendors"],
    }),
    deleteVendor: builder.mutation({
      query: (id) => ({
        url: `/vendors/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Vendors", "DashboardStats"],
    }),
    bulkVendorsAdd: builder.mutation({
      query: (formData) => ({
        url: "/admin/vendors/bulk",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["Vendors", "DashboardStats"],
    }),

    // Users
    listOfUsers: builder.query({
      query: () => "/users",
      keepUnusedDataFor: 300,
      providesTags: ["Users"],
    }),
    addUser: builder.mutation({
      query: (data) => ({
        url: "/users",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Users", "DashboardStats"],
    }),
    updateUser: builder.mutation({
      query: ({ id, data }) => ({
        url: `/users/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Users", "User"],
    }),
    deleteUser: builder.mutation({
      query: (userId) => ({
        url: `/users/${userId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Users", "DashboardStats"],
    }),

    // Admin view of user itineraries
    adminItineraryList: builder.query({
      query: (userId) => `/itineraries/${userId}`,
      keepUnusedDataFor: 300,
      providesTags: (_res, _err, userId) => [
        { type: "Itineraries", id: userId },
      ],
    }),
    getDeletedItineraryDetails: builder.query({
      query: () => "/itineraries/deleted/details",
      keepUnusedDataFor: 120,
      providesTags: ["DeletedItineraries"],
    }),

    // Offsets verification
    offsetsVerification: builder.query({
      query: () => "/singleItinerary",
      keepUnusedDataFor: 300,
      providesTags: ["Offsets"],
    }),
    deleteOffsetsVerification: builder.mutation({
      query: (id) => ({
        url: `/singleItinerary/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Offsets", "DashboardStats", "Charts"],
    }),
    updateOffsets: builder.mutation({
      query: ({ id, data }) => ({
        url: `/singleItinerary/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Offsets", "DashboardStats", "Charts"],
    }),

    // Extra offsets (supports string certificate path fetched via RTK baseQuery blob!)
    extraOffsets: builder.mutation({
      async queryFn(data, _api, _extraOptions, baseQuery) {
        const formData = new FormData();
        formData.append("userId", data.userId);
        formData.append("ItineraryId", data.ItineraryId);
        formData.append("approvelStatus", data.approvelStatus);
        formData.append("treesPlanted", data.treesPlanted);
        formData.append("emissionOffset", data.emissionOffset);
        formData.append("uploadDate", data.uploadDate);
        formData.append("projectsContributed", data.projectsContributed);
        formData.append(
          "projectTypes",
          Array.isArray(data.projectTypes)
            ? data.projectTypes.join(",")
            : data.projectTypes || ""
        );

        if (data.certificateFile instanceof File) {
          formData.append("certificateFile", data.certificateFile);
        } else if (typeof data.certificateFile === "string") {
          const fileName = data.certificateFile.split("/").pop();
          if (!fileName) {
            return {
              error: { status: "CUSTOM_ERROR", error: "Certificate filename missing" },
            };
          }
          const blobRes = await baseQuery({
            url: `/admin/certificate/view/${fileName}`,
            method: "GET",
            responseHandler: (res) => res.blob(),
          });
          if (blobRes.error) return { error: blobRes.error };
          const blob = blobRes.data;
          formData.append(
            "certificateFile",
            new File([blob], fileName, { type: blob.type })
          );
        }

        formData.append("count", data.count);

        return baseQuery({
          url: "/singleItinerary/store",
          method: "POST",
          body: formData,
        });
      },
      invalidatesTags: ["Offsets", "DashboardStats", "Charts"],
    }),

    // Certificates (blob view & download)
    downloadCertificate: builder.query({
      query: (path) => `/admin/certificate/download/${path}`,
      keepUnusedDataFor: 300,
    }),
    downloadOffsetsCertificate: builder.query({
      query: (fileName) => ({
        url: `/admin/certificate/view/${fileName}`,
        method: "GET",
        responseHandler: (res) => res.blob(),
      }),
      keepUnusedDataFor: 300,
    }),

    // Notifications & Reminder Config
    notificationSend: builder.mutation({
      query: (data) => ({
        url: "/admin/notification-reminder/store",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Notifications"],
    }),
    getNotificationReminder: builder.query({
      query: () => "/admin/notification-reminder",
      keepUnusedDataFor: 600,
      providesTags: ["Notifications"],
    }),
    updateNotificationReminder: builder.mutation({
      query: (data) => ({
        url: "/admin/notification-reminder",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Notifications"],
    }),

    // Tree Offset Value
    updateTreeOffsets: builder.mutation({
      query: (data) => ({
        url: "/treeoffsetvalue",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["TreeOffset"],
    }),

    // Email Templates
    getOffsetsEmail: builder.query({
      query: () => "/admin/email-templates/offset-reminder",
      keepUnusedDataFor: 600,
      providesTags: [{ type: "EmailTemplates", id: "offset-reminder" }],
    }),
    updateOffsetsEmail: builder.mutation({
      query: (data) => ({
        url: "/admin/email-templates/offset-reminder",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: [{ type: "EmailTemplates", id: "offset-reminder" }],
    }),
    getDeleteOffsetsEmail: builder.query({
      query: () => "/admin/email-templates/deletion-notification",
      keepUnusedDataFor: 600,
      providesTags: [{ type: "EmailTemplates", id: "deletion" }],
    }),
    updateDeleteOffsetsEmail: builder.mutation({
      query: (data) => ({
        url: "/admin/email-templates/deletion-notification",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: [{ type: "EmailTemplates", id: "deletion" }],
    }),

    // SMTP Settings (admin & public paths)
    getAdminSmtp: builder.query({
      query: () => "/admin/smtp-settings",
      keepUnusedDataFor: 600,
      providesTags: [{ type: "Smtp", id: "admin" }],
    }),
    updateAdminSmtp: builder.mutation({
      query: (data) => ({
        url: "/admin/smtp-settings",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: [{ type: "Smtp", id: "admin" }],
    }),
    getSmtp: builder.query({
      query: () => "/smtp-settings",
      keepUnusedDataFor: 600,
      providesTags: [{ type: "Smtp", id: "default" }],
    }),
    updateSmtp: builder.mutation({
      query: (data) => ({
        url: "/smtp-settings",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: [{ type: "Smtp", id: "default" }],
    }),

    // Dashboard Charts & Stats
    getTotalUsersChart: builder.query({
      query: (year) => ({
        url: "/admin/dashboard/total-users-chart",
        params: year ? { year } : undefined,
      }),
      keepUnusedDataFor: 300,
      providesTags: ["Charts"],
    }),
    getUserDistributionChart: builder.query({
      query: (year) => ({
        url: "/admin/dashboard/user-distribution-chart",
        params: year ? { year } : undefined,
      }),
      keepUnusedDataFor: 300,
      providesTags: ["Charts"],
    }),
    getProjectsTypeChart: builder.query({
      query: (year) => ({
        url: "/admin/dashboard/project-types-chart",
        params: year ? { year } : undefined,
      }),
      keepUnusedDataFor: 300,
      providesTags: ["Charts"],
    }),
    getTreesPlantedChart: builder.query({
      query: (year) => ({
        url: "/admin/dashboard/total-trees-chart",
        params: year ? { year } : undefined,
      }),
      keepUnusedDataFor: 300,
      providesTags: ["Charts"],
    }),
    getOffsetsProcessChart: builder.query({
      query: (year) => ({
        url: "/admin/dashboard/carbon-offset-progress-chart",
        params: year ? { year } : undefined,
      }),
      keepUnusedDataFor: 300,
      providesTags: ["Charts"],
    }),
    getEmissionOffsetsChart: builder.query({
      query: (year) => ({
        url: "/admin/dashboard/emissions-offset-chart",
        params: year ? { year } : undefined,
      }),
      keepUnusedDataFor: 300,
      providesTags: ["Charts"],
    }),
    getDashboardStats: builder.query({
      query: () => "/admin/dashboard/stats",
      keepUnusedDataFor: 300,
      providesTags: ["DashboardStats"],
    }),
    getPendingList: builder.query({
      query: () => "/admin/dashboard/pending-verfication-offsets",
      keepUnusedDataFor: 180,
      providesTags: ["Offsets", "DashboardStats"],
    }),

    // Emission API Calls Logs
    getFreshAPIDetails: builder.query({
      query: () => "emission/api-calls/details",
      keepUnusedDataFor: 60,
      providesTags: ["ApiLogs"],
    }),
    getFreshAPIDetailsFromDB: builder.query({
      query: () => "/emission/from-db/details",
      keepUnusedDataFor: 60,
      providesTags: ["ApiLogs"],
    }),
    getFreshAPICallsStats: builder.query({
      query: () => "/emission/api-calls/stats",
      keepUnusedDataFor: 60,
      providesTags: ["ApiLogs"],
    }),

    // Global Signup Setting
    getSignupSetting: builder.query({
      query: () => "/admin/settings/toggle-signup",
      keepUnusedDataFor: 600,
      providesTags: ["SignupSetting"],
    }),
    toggleSignupSetting: builder.mutation({
      query: (data) => ({
        url: "/admin/settings/toggle-signup",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["SignupSetting"],
    }),
  }),
  overrideExisting: false,
});

export const {
  useEmailSendMutation,
  useAddVendorMutation,
  useUpdateVendorMutation,
  useDeleteVendorMutation,
  useBulkVendorsAddMutation,
  useListOfUsersQuery,
  useLazyListOfUsersQuery,
  useAddUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useAdminItineraryListQuery,
  useLazyAdminItineraryListQuery,
  useGetDeletedItineraryDetailsQuery,
  useOffsetsVerificationQuery,
  useDeleteOffsetsVerificationMutation,
  useUpdateOffsetsMutation,
  useExtraOffsetsMutation,
  useDownloadCertificateQuery,
  useLazyDownloadCertificateQuery,
  useDownloadOffsetsCertificateQuery,
  useLazyDownloadOffsetsCertificateQuery,
  useNotificationSendMutation,
  useGetNotificationReminderQuery,
  useUpdateNotificationReminderMutation,
  useUpdateTreeOffsetsMutation,
  useGetOffsetsEmailQuery,
  useUpdateOffsetsEmailMutation,
  useGetDeleteOffsetsEmailQuery,
  useUpdateDeleteOffsetsEmailMutation,
  useGetAdminSmtpQuery,
  useUpdateAdminSmtpMutation,
  useGetSmtpQuery,
  useUpdateSmtpMutation,
  useGetTotalUsersChartQuery,
  useGetUserDistributionChartQuery,
  useGetProjectsTypeChartQuery,
  useGetTreesPlantedChartQuery,
  useGetOffsetsProcessChartQuery,
  useGetEmissionOffsetsChartQuery,
  useGetDashboardStatsQuery,
  useGetPendingListQuery,
  useGetFreshAPIDetailsQuery,
  useGetFreshAPIDetailsFromDBQuery,
  useGetFreshAPICallsStatsQuery,
  useGetSignupSettingQuery,
  useToggleSignupSettingMutation,
} = adminApi;

