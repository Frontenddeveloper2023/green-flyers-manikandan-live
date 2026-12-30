// src/Redux/blogApi.js
import { baseApi } from "./baseApi";

const STORAGE_KEY_HEADER = "green_skies_header_config";
const STORAGE_KEY_BLOG_CTA = "green_skies_blog_cta_config";

export const DEFAULT_BLOG_PAGE_LIMIT =
  Number(import.meta.env.VITE_BLOG_PAGE_LIMIT) || 6;

export const DEFAULT_HEADER_CONFIG = {
  title: "Green Skies Newsroom",
  pageUrl: "/greenskies",
};

export const DEFAULT_BLOG_CTA_CONFIG = {
  text: "Travelling for this? Price and offset your journey before you go.",
  button_name: "Offset my travel",
};

/**
 * Normalizes image paths returned from the backend.
 * Handles relative paths like "blogs/xyz.webp", storage URLs, or base64/external links.
 */
export const getBlogImageUrl = (image) => {
  if (!image || typeof image !== "string") {
    return "";
  }
  const cleanImage = image.replace(/\\/g, "/").trim();
  if (
    cleanImage.startsWith("data:") ||
    cleanImage.startsWith("http://") ||
    cleanImage.startsWith("https://") ||
    cleanImage.startsWith("blob:")
  ) {
    return cleanImage;
  }

  const storageBase =
    import.meta.env.VITE_IMAGE_API_URL ||
    "/green-flyers-backend-testing/storage/app/public/";
  const domainUrl = (import.meta.env.VITE_DOMAIN_URL || "").replace(/\/+$/, "");

  const formattedStorage = storageBase.startsWith("/")
    ? storageBase
    : `/${storageBase}`;
  const formattedPath = cleanImage.startsWith("/")
    ? cleanImage.slice(1)
    : cleanImage;

  if (domainUrl) {
    return `${domainUrl}${formattedStorage}${formattedPath}`;
  }
  return `${formattedStorage}${formattedPath}`;
};

const readLocalJson = (key, fallback) => {
  try {
    if (typeof localStorage === "undefined") return fallback;
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

const writeLocalJson = (key, value) => {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Ignore storage quota errors
  }
};

const normalizeCategories = (rawData) => {
  let cats = [];
  if (rawData?.categories && Array.isArray(rawData.categories)) {
    cats = rawData.categories;
  } else if (Array.isArray(rawData)) {
    cats = rawData;
  }
  return cats.map((c, idx) => {
    if (typeof c === "object" && c !== null) {
      return {
        id: c.id || idx + 1,
        name: c.name || c.category || "",
        sort_order:
          c.sort_order !== undefined
            ? Number(c.sort_order)
            : c.order !== undefined
              ? Number(c.order)
              : idx + 1,
        isActive:
          c.isActive !== undefined
            ? Boolean(Number(c.isActive))
            : c.status !== undefined
              ? c.status === "active" || c.status === 1 || c.status === "1"
              : true,
        show_sidebar:
          c.show_sidebar !== undefined
            ? Boolean(Number(c.show_sidebar))
            : c.showSidebar !== undefined
              ? Boolean(Number(c.showSidebar))
              : true,
      };
    }
    return {
      id: idx + 1,
      name: String(c),
      sort_order: idx + 1,
      isActive: true,
      show_sidebar: true,
    };
  });
};

const normalizeBlogs = (rawData) => {
  let blogList = [];
  if (rawData?.blogs && Array.isArray(rawData.blogs)) {
    blogList = rawData.blogs;
  } else if (Array.isArray(rawData)) {
    blogList = rawData;
  }
  return blogList.map((post, idx) => {
    let displayDate = post.date || "";
    if (!displayDate && (post.created_at || post.createdAt)) {
      try {
        displayDate = new Date(
          post.created_at || post.createdAt
        ).toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        });
      } catch {
        displayDate = post.created_at || post.createdAt;
      }
    }

    return {
      ...post,
      slug: post.slug || "",
      date: displayDate,
      meta_title: post.meta_title || post.metaTitle || "",
      meta_description: post.meta_description || post.metaDescription || "",
      meta_keywords: post.meta_keywords || post.metaKeywords || "",
      author_name: post.author_name || post.authorName || "",
      author_designation: post.author_designation || post.authorDesignation || "",
      author_description: post.author_description || post.authorDescription || "",
      image: getBlogImageUrl(post.image),
      sort_order:
        post.sort_order !== undefined &&
        post.sort_order !== null &&
        post.sort_order !== "" &&
        Number(post.sort_order) > 0
          ? Number(post.sort_order)
          : post.order !== undefined &&
              post.order !== null &&
              post.order !== "" &&
              Number(post.order) > 0
            ? Number(post.order)
            : idx + 1,
      isActive:
        post.isActive !== undefined
          ? Boolean(Number(post.isActive))
          : post.status !== undefined
            ? post.status === "active" ||
              post.status === 1 ||
              post.status === "1"
            : true,
    };
  });
};

const buildBlogFormData = (postData) => {
  const formData = new FormData();
  formData.append("title", postData.title || "");
  if (postData.slug) {
    formData.append("slug", postData.slug);
  }
  formData.append("category", postData.category || "");
  formData.append("htmlContent", postData.htmlContent || "");
  formData.append("date", postData.date || "");
  formData.append("isActive", postData.isActive ? "1" : "0");
  formData.append("status", postData.isActive ? "active" : "inactive");
  if (postData.sort_order !== undefined && postData.sort_order !== "") {
    formData.append("sort_order", String(postData.sort_order));
    formData.append("order", String(postData.sort_order));
  }

  formData.append("meta_title", postData.meta_title || "");
  formData.append("meta_description", postData.meta_description || "");
  formData.append("meta_keywords", postData.meta_keywords || "");
  formData.append("author_name", postData.author_name || "");
  formData.append("author_designation", postData.author_designation || "");
  formData.append("author_description", postData.author_description || "");

  if (postData.imageFile) {
    formData.append("image", postData.imageFile);
  } else if (postData.image) {
    formData.append("imageUrl", postData.image);
  }

  return formData;
};

const BLOG_CACHE_SECONDS = 3600; // 1 hour cache for blogs, categories & configs

export const blogApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /* ---------------- HEADER CONFIG ---------------- */
    getGreenSkiesHeader: builder.query({
      keepUnusedDataFor: BLOG_CACHE_SECONDS,
      providesTags: ["BlogHeader"],
      async queryFn(_arg, _api, _extraOptions, baseQuery) {
        let res = await baseQuery("/blogs/header");
        if (res.error) {
          res = await baseQuery("/admin/blogs/header");
        }
        if (res.data?.header) {
          writeLocalJson(STORAGE_KEY_HEADER, res.data.header);
          return { data: res.data.header };
        }
        return {
          data: readLocalJson(STORAGE_KEY_HEADER, DEFAULT_HEADER_CONFIG),
        };
      },
    }),

    saveGreenSkiesHeader: builder.mutation({
      query: (headerConfig) => ({
        url: "/admin/blogs/header",
        method: "POST",
        body: headerConfig,
      }),
      async onQueryStarted(headerConfig, { dispatch, queryFulfilled }) {
        // Optimistically update cache so UI updates without refetching/reloading
        const patchResult = dispatch(
          blogApi.util.updateQueryData(
            "getGreenSkiesHeader",
            undefined,
            () => headerConfig
          )
        );
        writeLocalJson(STORAGE_KEY_HEADER, headerConfig);
        try {
          await queryFulfilled;
        } catch {
          // Keep local fallback value consistent with legacy behavior
          patchResult.undo();
          dispatch(
            blogApi.util.updateQueryData(
              "getGreenSkiesHeader",
              undefined,
              () => headerConfig
            )
          );
        }
      },
    }),

    /* ---------------- BLOG CTA CONFIG ---------------- */
    getBlogCtaConfig: builder.query({
      keepUnusedDataFor: BLOG_CACHE_SECONDS,
      providesTags: ["BlogCta"],
      async queryFn(_arg, _api, _extraOptions, baseQuery) {
        let res = await baseQuery("/blogs/cta");
        if (res.error) {
          res = await baseQuery("/admin/blogs/cta");
        }
        if (res.data?.cta) {
          writeLocalJson(STORAGE_KEY_BLOG_CTA, res.data.cta);
          return { data: res.data.cta };
        }
        return {
          data: readLocalJson(STORAGE_KEY_BLOG_CTA, DEFAULT_BLOG_CTA_CONFIG),
        };
      },
    }),

    saveBlogCtaConfig: builder.mutation({
      query: (ctaConfig) => ({
        url: "/admin/blogs/cta",
        method: "POST",
        body: ctaConfig,
      }),
      async onQueryStarted(ctaConfig, { dispatch, queryFulfilled }) {
        dispatch(
          blogApi.util.updateQueryData(
            "getBlogCtaConfig",
            undefined,
            () => ctaConfig
          )
        );
        writeLocalJson(STORAGE_KEY_BLOG_CTA, ctaConfig);
        try {
          await queryFulfilled;
        } catch {
          // Keep saved local fallback consistent with legacy behavior
        }
      },
    }),

    /* ---------------- CATEGORIES ---------------- */
    getCategories: builder.query({
      keepUnusedDataFor: BLOG_CACHE_SECONDS,
      providesTags: ["BlogCategories"],
      async queryFn(_arg, _api, _extraOptions, baseQuery) {
        let res = await baseQuery("/blogs/categories");
        if (res.error) {
          res = await baseQuery("/admin/blogs/categories");
        }
        if (res.error) {
          return { data: [] };
        }
        return { data: normalizeCategories(res.data) };
      },
    }),

    toggleCategorySidebar: builder.mutation({
      query: ({ id, currentShowSidebar }) => {
        const newShowSidebar = !currentShowSidebar;
        return {
          url: "/admin/blogs/categories/toggle-sidebar",
          method: "POST",
          body: {
            id,
            show_sidebar: newShowSidebar ? 1 : 0,
            showSidebar: newShowSidebar,
          },
        };
      },
      async onQueryStarted(
        { id, currentShowSidebar },
        { dispatch, queryFulfilled }
      ) {
        const newShowSidebar = !currentShowSidebar;
        const patch = dispatch(
          blogApi.util.updateQueryData("getCategories", undefined, (draft) => {
            const target = draft.find(
              (c) => String(c.id) === String(id) || c.name === id
            );
            if (target) target.show_sidebar = newShowSidebar;
          })
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
    }),

    toggleCategoryStatus: builder.mutation({
      query: ({ id, currentStatus }) => {
        const newStatus = !currentStatus;
        return {
          url: "/admin/blogs/categories/toggle-status",
          method: "POST",
          body: {
            id,
            isActive: newStatus,
            status: newStatus ? "active" : "inactive",
          },
        };
      },
      async onQueryStarted(
        { id, currentStatus },
        { dispatch, queryFulfilled }
      ) {
        const newStatus = !currentStatus;
        const patch = dispatch(
          blogApi.util.updateQueryData("getCategories", undefined, (draft) => {
            const target = draft.find(
              (c) => String(c.id) === String(id) || c.name === id
            );
            if (target) target.isActive = newStatus;
          })
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
    }),

    saveCategories: builder.mutation({
      query: (categories) => ({
        url: "/admin/blogs/categories",
        method: "POST",
        body: { categories },
      }),
      transformResponse: (response) => {
        if (
          response?.success === false ||
          response?.status === false ||
          response?.status === "error"
        ) {
          throw new Error(response.message || "Failed to save categories.");
        }
        return response;
      },
      invalidatesTags: ["BlogCategories"],
    }),

    deleteCategory: builder.mutation({
      query: (categoryId) => ({
        url: `/admin/blogs/categories/${categoryId}`,
        method: "DELETE",
      }),
      async onQueryStarted(categoryId, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          blogApi.util.updateQueryData("getCategories", undefined, (draft) => {
            const idx = draft.findIndex(
              (c) => String(c.id) === String(categoryId)
            );
            if (idx !== -1) draft.splice(idx, 1);
          })
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
    }),

    /* ---------------- BLOG POSTS (ALL — cached 1h) ---------------- */
    getBlogs: builder.query({
      keepUnusedDataFor: BLOG_CACHE_SECONDS,
      providesTags: ["Blogs"],
      async queryFn(_arg, _api, _extraOptions, baseQuery) {
        let res = await baseQuery("/blogs");
        if (res.error) {
          res = await baseQuery("/admin/blogs");
        }
        if (res.error) {
          return { data: [] };
        }
        return { data: normalizeBlogs(res.data) };
      },
    }),

    /* ---------------- BLOG POSTS (PAGINATED — cached 1h per query) ---------------- */
    getPaginatedBlogs: builder.query({
      keepUnusedDataFor: BLOG_CACHE_SECONDS,
      providesTags: ["Blogs"],
      async queryFn(arg = {}, _api, _extraOptions, baseQuery) {
        const params = {};
        if (arg.page !== undefined && arg.page !== null && arg.page !== "") {
          params.page = Number(arg.page);
        }
        if (arg.limit !== undefined && arg.limit !== null && arg.limit !== "") {
          params.limit = Number(arg.limit);
        }
        if (arg.search && String(arg.search).trim()) {
          params.search = String(arg.search).trim();
        }
        if (arg.category && String(arg.category).trim()) {
          params.category = String(arg.category).trim();
        }
        if (
          arg.category_id !== undefined &&
          arg.category_id !== null &&
          arg.category_id !== ""
        ) {
          params.category_id = Number(arg.category_id);
        }

        let res = await baseQuery({ url: "/blogs", params });
        if (res.error) {
          res = await baseQuery({ url: "/admin/blogs", params });
        }
        if (res.error) {
          return {
            data: {
              blogs: [],
              pagination: {
                total: 0,
                per_page: params.limit || DEFAULT_BLOG_PAGE_LIMIT,
                current_page: params.page || 1,
                last_page: 1,
              },
            },
          };
        }

        const blogs = normalizeBlogs(res.data);
        const pagination = res.data?.pagination || {
          total: blogs.length,
          per_page: params.limit || blogs.length || DEFAULT_BLOG_PAGE_LIMIT,
          current_page: params.page || 1,
          last_page: params.limit
            ? Math.max(1, Math.ceil(blogs.length / params.limit))
            : 1,
        };

        return {
          data: {
            blogs,
            pagination,
            hasServerPagination: Boolean(res.data?.pagination),
          },
        };
      },
    }),

    reorderBlogs: builder.mutation({
      query: ({ blogs, category_id = null }) => {
        const payload = { blogs };
        if (
          category_id !== null &&
          category_id !== undefined &&
          category_id !== "All"
        ) {
          payload.category_id = category_id;
        }
        return {
          url: "/admin/blogs/reorder",
          method: "POST",
          body: payload,
        };
      },
      async onQueryStarted({ blogs }, { dispatch, queryFulfilled }) {
        const orderMap = new Map(
          blogs.map((b, idx) => [
            String(b.id),
            b.sort_order !== undefined ? Number(b.sort_order) : idx + 1,
          ])
        );
        const patch = dispatch(
          blogApi.util.updateQueryData("getBlogs", undefined, (draft) => {
            draft.forEach((post) => {
              if (orderMap.has(String(post.id))) {
                post.sort_order = orderMap.get(String(post.id));
              }
            });
          })
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
    }),

    toggleBlogStatus: builder.mutation({
      async queryFn(
        { postId, currentStatus },
        _api,
        _extraOptions,
        baseQuery
      ) {
        const newStatus = !currentStatus;
        const formData = new FormData();
        formData.append("_method", "PATCH");
        formData.append("isActive", newStatus ? "1" : "0");
        formData.append("status", newStatus ? "active" : "inactive");

        let res = await baseQuery({
          url: `/admin/blogs/${postId}/status`,
          method: "POST",
          body: formData,
        });

        if (res.error) {
          const putData = new FormData();
          putData.append("_method", "PUT");
          putData.append("isActive", newStatus ? "1" : "0");
          putData.append("status", newStatus ? "active" : "inactive");
          res = await baseQuery({
            url: `/admin/blogs/${postId}`,
            method: "POST",
            body: putData,
          });
        }

        if (res.error) return { error: res.error };
        return { data: newStatus };
      },
      async onQueryStarted(
        { postId, currentStatus },
        { dispatch, queryFulfilled }
      ) {
        const newStatus = !currentStatus;
        const patch = dispatch(
          blogApi.util.updateQueryData("getBlogs", undefined, (draft) => {
            const target = draft.find((p) => String(p.id) === String(postId));
            if (target) {
              target.isActive = newStatus;
              target.status = newStatus ? "active" : "inactive";
            }
          })
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
    }),

    saveBlog: builder.mutation({
      query: (postData) => {
        const formData = buildBlogFormData(postData);
        const isUpdate =
          postData.id &&
          !String(postData.id).startsWith("local_") &&
          !String(postData.id).startsWith("blog_");

        if (isUpdate) {
          formData.append("_method", "PUT");
          return {
            url: `/admin/blogs/${postData.id}`,
            method: "POST",
            body: formData,
          };
        }
        return {
          url: "/admin/blogs",
          method: "POST",
          body: formData,
        };
      },
      invalidatesTags: ["Blogs"],
    }),

    deleteBlog: builder.mutation({
      query: (postId) => ({
        url: `/admin/blogs/${postId}`,
        method: "DELETE",
      }),
      async onQueryStarted(postId, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          blogApi.util.updateQueryData("getBlogs", undefined, (draft) => {
            const idx = draft.findIndex((p) => String(p.id) === String(postId));
            if (idx !== -1) draft.splice(idx, 1);
          })
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetGreenSkiesHeaderQuery,
  useLazyGetGreenSkiesHeaderQuery,
  useSaveGreenSkiesHeaderMutation,
  useGetBlogCtaConfigQuery,
  useLazyGetBlogCtaConfigQuery,
  useSaveBlogCtaConfigMutation,
  useGetCategoriesQuery,
  useLazyGetCategoriesQuery,
  useToggleCategorySidebarMutation,
  useToggleCategoryStatusMutation,
  useSaveCategoriesMutation,
  useDeleteCategoryMutation,
  useGetBlogsQuery,
  useLazyGetBlogsQuery,
  useGetPaginatedBlogsQuery,
  useLazyGetPaginatedBlogsQuery,
  useReorderBlogsMutation,
  useToggleBlogStatusMutation,
  useSaveBlogMutation,
  useDeleteBlogMutation,
} = blogApi;

