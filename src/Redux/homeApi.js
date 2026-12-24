// src/Redux/homeApi.js
import { baseApi } from "./baseApi";

const CMS_CACHE_SECONDS = 1800; // 30 min cache for landing/CMS content

export const homeApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Consolidated public landing content
    getLandingContent: builder.query({
      query: () => "/landing-content",
      keepUnusedDataFor: 3600, // 1 hour cache
      providesTags: ["Landing"],
    }),

    // Hero Carousel
    getCarousel: builder.query({
      query: () => "/admin/home-manage/carousel",
      keepUnusedDataFor: CMS_CACHE_SECONDS,
      providesTags: ["Carousel"],
    }),
    addCarousel: builder.mutation({
      query: (data) => ({
        url: "/admin/home-manage/carousel",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Carousel", "Landing"],
    }),
    updateCarousel: builder.mutation({
      query: ({ id, data }) => ({
        url: `/admin/home-manage/carousel/${id}`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Carousel", "Landing"],
    }),
    deleteCarousel: builder.mutation({
      query: (id) => ({
        url: `/admin/home-manage/carousel/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Carousel", "Landing"],
    }),

    // Cards
    getCards: builder.query({
      query: () => "/admin/home-manage/cards",
      keepUnusedDataFor: CMS_CACHE_SECONDS,
      providesTags: ["Cards"],
    }),
    addCard: builder.mutation({
      query: (data) => ({
        url: "/admin/home-manage/cards",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Cards", "Landing"],
    }),
    updateCard: builder.mutation({
      query: ({ id, data }) => ({
        url: `/admin/home-manage/cards/${id}`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Cards", "Landing"],
    }),
    deleteCard: builder.mutation({
      query: (id) => ({
        url: `/admin/home-manage/cards/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Cards", "Landing"],
    }),

    // FAQ
    getFaq: builder.query({
      query: () => "/admin/home-manage/faq",
      keepUnusedDataFor: CMS_CACHE_SECONDS,
      providesTags: ["Faq"],
    }),
    createFaq: builder.mutation({
      query: (data) => ({
        url: "/admin/home-manage/faq",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Faq", "Landing"],
    }),
    updateFaq: builder.mutation({
      query: ({ id, data }) => ({
        url: `/admin/home-manage/faq/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Faq", "Landing"],
    }),
    deleteFaq: builder.mutation({
      query: (id) => ({
        url: `/admin/home-manage/faq/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Faq", "Landing"],
    }),

    // FAQ Visual Section
    getFaqVisual: builder.query({
      query: () => "/admin/home-manage/faq/visual-section",
      keepUnusedDataFor: CMS_CACHE_SECONDS,
      providesTags: ["FaqVisual"],
    }),
    updateFaqVisual: builder.mutation({
      query: ({ id, data }) => ({
        url: `/admin/home-manage/faq/visual-section/${id}`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["FaqVisual", "Landing"],
    }),

    // Call to Action 1
    getCallToAction1: builder.query({
      query: () => "/admin/home-manage/call-to-action1",
      keepUnusedDataFor: CMS_CACHE_SECONDS,
      providesTags: ["Cta1"],
    }),
    updateCallToAction1: builder.mutation({
      query: (data) => ({
        url: "/admin/home-manage/call-to-action1",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Cta1", "Landing"],
    }),

    // Call to Action 2
    getCallToAction2: builder.query({
      query: () => "/admin/home-manage/call-to-action2",
      keepUnusedDataFor: CMS_CACHE_SECONDS,
      providesTags: ["Cta2"],
    }),
    updateCallToAction2: builder.mutation({
      query: (data) => ({
        url: "/admin/home-manage/call-to-action2",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Cta2", "Landing"],
    }),

    // Form Content
    getFormContent: builder.query({
      query: () => "/admin/home-manage/form-content",
      keepUnusedDataFor: CMS_CACHE_SECONDS,
      providesTags: ["FormContent"],
    }),
    updateFormContent: builder.mutation({
      query: (data) => ({
        url: "/admin/home-manage/form-content",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["FormContent", "Landing"],
    }),

    // Admin Login Background Image (with Laravel _method=PUT + 405 fallback)
    getBackground: builder.query({
      query: () => "/admin/home-manage/bgimage",
      keepUnusedDataFor: CMS_CACHE_SECONDS,
      providesTags: ["BgImage"],
    }),
    updateBackground: builder.mutation({
      async queryFn(data, _api, _extraOptions, baseQuery) {
        if (data instanceof FormData && !data.has("_method")) {
          data.append("_method", "PUT");
        }
        let res = await baseQuery({
          url: "/admin/home-manage/bgimage",
          method: "POST",
          body: data,
        });
        if (res.error?.status === 405) {
          res = await baseQuery({
            url: "/admin/home-manage/bgimage",
            method: "PUT",
            body: data,
          });
        }
        return res;
      },
      invalidatesTags: ["BgImage", "Landing"],
    }),

    // Terms of Service
    getTerms: builder.query({
      query: () => "/admin/home-manage/terms",
      keepUnusedDataFor: CMS_CACHE_SECONDS,
      providesTags: ["Terms"],
    }),
    createTerms: builder.mutation({
      query: (data) => ({
        url: "/admin/home-manage/terms",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Terms"],
    }),
    updateTerms: builder.mutation({
      query: ({ id, data }) => ({
        url: `/admin/home-manage/terms/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Terms"],
    }),
    deleteTerms: builder.mutation({
      query: (id) => ({
        url: `/admin/home-manage/terms/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Terms"],
    }),

    // Terms & Privacy Introduction Section
    getTopContentIntro: builder.query({
      query: (introId) =>
        `/admin/home-manage/terms-privacy-top-content/${introId}`,
      keepUnusedDataFor: CMS_CACHE_SECONDS,
      providesTags: (_res, _err, introId) => [{ type: "Terms", id: introId }],
    }),
    updateTopContentIntro: builder.mutation({
      query: ({ introId, data }) => ({
        url: `/admin/home-manage/terms-privacy-top-content/${introId}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (_res, _err, { introId }) => [
        { type: "Terms", id: introId },
      ],
    }),

    // Privacy Policy
    getPrivacy: builder.query({
      query: () => "/admin/home-manage/privacy-policy",
      keepUnusedDataFor: CMS_CACHE_SECONDS,
      providesTags: ["Privacy"],
    }),
    createPrivacy: builder.mutation({
      query: (data) => ({
        url: "/admin/home-manage/privacy-policy",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Privacy"],
    }),
    updatePrivacy: builder.mutation({
      query: ({ id, data }) => ({
        url: `/admin/home-manage/privacy-policy/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Privacy"],
    }),
    deletePrivacy: builder.mutation({
      query: (id) => ({
        url: `/admin/home-manage/privacy-policy/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Privacy"],
    }),

    // Social Meta Tags & OG Ready
    getCardMetadata: builder.query({
      query: () => "/social-meta-tags",
      keepUnusedDataFor: CMS_CACHE_SECONDS,
      providesTags: ["SocialMeta"],
    }),
    updateCardMetadata: builder.mutation({
      query: ({ id, data }) => ({
        url: `/social-meta-tags/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["SocialMeta"],
    }),
    checkOgReady: builder.query({
      query: (shareUrl) => ({
        url: "/og-ready",
        params: { url: shareUrl },
      }),
      keepUnusedDataFor: 60,
    }),

    // Home Section Content (Vendor / Card / FAQ / Login)
    getVendorContent: builder.query({
      query: () => "/admin/home-manage/vendor-content",
      keepUnusedDataFor: CMS_CACHE_SECONDS,
      providesTags: ["VendorContent"],
    }),
    updateVendorContent: builder.mutation({
      query: (data) => ({
        url: "/admin/home-manage/vendor-content",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["VendorContent", "Landing"],
    }),
    updateCardContent: builder.mutation({
      query: (data) => ({
        url: "/admin/home-manage/card-content",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["CardContent", "Landing"],
    }),
    updateFaqContent: builder.mutation({
      query: (data) => ({
        url: "/admin/home-manage/faq-content",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["FaqContent", "Landing"],
    }),
    getLoginPageContent: builder.query({
      query: () => "/admin/home-manage/loginpage-content",
      keepUnusedDataFor: CMS_CACHE_SECONDS,
      providesTags: ["LoginContent"],
    }),
    updateLoginPageContent: builder.mutation({
      query: (data) => ({
        url: "/admin/home-manage/loginpage-content",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["LoginContent", "Landing"],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetLandingContentQuery,
  useLazyGetLandingContentQuery,
  useGetCarouselQuery,
  useAddCarouselMutation,
  useUpdateCarouselMutation,
  useDeleteCarouselMutation,
  useGetCardsQuery,
  useAddCardMutation,
  useUpdateCardMutation,
  useDeleteCardMutation,
  useGetFaqQuery,
  useCreateFaqMutation,
  useUpdateFaqMutation,
  useDeleteFaqMutation,
  useGetFaqVisualQuery,
  useUpdateFaqVisualMutation,
  useGetCallToAction1Query,
  useUpdateCallToAction1Mutation,
  useGetCallToAction2Query,
  useLazyGetCallToAction2Query,
  useUpdateCallToAction2Mutation,
  useGetFormContentQuery,
  useUpdateFormContentMutation,
  useGetBackgroundQuery,
  useUpdateBackgroundMutation,
  useGetTermsQuery,
  useCreateTermsMutation,
  useUpdateTermsMutation,
  useDeleteTermsMutation,
  useGetTopContentIntroQuery,
  useUpdateTopContentIntroMutation,
  useGetPrivacyQuery,
  useCreatePrivacyMutation,
  useUpdatePrivacyMutation,
  useDeletePrivacyMutation,
  useGetCardMetadataQuery,
  useUpdateCardMetadataMutation,
  useCheckOgReadyQuery,
  useLazyCheckOgReadyQuery,
  useGetVendorContentQuery,
  useUpdateVendorContentMutation,
  useUpdateCardContentMutation,
  useUpdateFaqContentMutation,
  useGetLoginPageContentQuery,
  useUpdateLoginPageContentMutation,
} = homeApi;

