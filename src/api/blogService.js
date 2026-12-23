// src/api/blogService.js
import api from "./api";

const defaultPosts = [];
const defaultCategories = [];

const STORAGE_KEY_POSTS = "green_flyers_blogs";
const STORAGE_KEY_CATEGORIES = "green_flyers_categories";
const STORAGE_KEY_HEADER = "green_skies_header_config";
const STORAGE_KEY_BLOG_CTA = "green_skies_blog_cta_config";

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

  // Prepend backend storage URL if it's a relative path like "blogs/xxx.webp"
  const storageBase = import.meta.env.VITE_IMAGE_API_URL || "/green-flyers-backend-testing/storage/app/public/";
  const domainUrl = (import.meta.env.VITE_DOMAIN_URL || "").replace(/\/+$/, "");
  
  const formattedStorage = storageBase.startsWith("/") ? storageBase : `/${storageBase}`;
  const formattedPath = cleanImage.startsWith("/") ? cleanImage.slice(1) : cleanImage;

  if (domainUrl) {
    return `${domainUrl}${formattedStorage}${formattedPath}`;
  }
  return `${formattedStorage}${formattedPath}`;
};

// Initializer: populate localStorage if not yet initialized
export const initializeBlogStorage = () => {
  try {
    if (!localStorage.getItem(STORAGE_KEY_HEADER)) {
      localStorage.setItem(STORAGE_KEY_HEADER, JSON.stringify(DEFAULT_HEADER_CONFIG));
    }
  } catch (e) {
    console.error("Local storage initialization failed", e);
  }
};

/* ---------------- HEADER CONFIG API ---------------- */

export const getGreenSkiesHeader = async () => {
  try {
    // 1. Try public header endpoint first
    const res = await api.get("/blogs/header").catch(() => api.get("/admin/blogs/header"));
    if (res?.data?.header) return res.data.header;
  } catch {
    // Fallback to local storage
  }
  initializeBlogStorage();
  try {
    const saved = localStorage.getItem(STORAGE_KEY_HEADER);
    return saved ? JSON.parse(saved) : DEFAULT_HEADER_CONFIG;
  } catch {
    return DEFAULT_HEADER_CONFIG;
  }
};

export const saveGreenSkiesHeader = async (headerConfig) => {
  try {
    await api.post("/admin/blogs/header", headerConfig);
  } catch {
    // Fallback
  }
  localStorage.setItem(STORAGE_KEY_HEADER, JSON.stringify(headerConfig));
  window.dispatchEvent(new Event("blog_header_changed"));
  return headerConfig;
};

/* ---------------- BLOG CTA CONFIG API ---------------- */

export const getBlogCtaConfig = async () => {
  try {
    const res = await api.get("/blogs/cta").catch(() => api.get("/admin/blogs/cta"));
    if (res?.data?.cta) return res.data.cta;
  } catch {
    // Fallback to local storage
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY_BLOG_CTA);
    return saved ? JSON.parse(saved) : DEFAULT_BLOG_CTA_CONFIG;
  } catch {
    return DEFAULT_BLOG_CTA_CONFIG;
  }
};

export const saveBlogCtaConfig = async (ctaConfig) => {
  try {
    await api.post("/admin/blogs/cta", ctaConfig);
  } catch {
    // Fallback
  }
  localStorage.setItem(STORAGE_KEY_BLOG_CTA, JSON.stringify(ctaConfig));
  window.dispatchEvent(new Event("blog_cta_changed"));
  return ctaConfig;
};

/* ---------------- CATEGORIES API ---------------- */

// Cache category sidebar lookup map directly for zero-delay (frame-0) synchronous lookups
const updateCategorySidebarCache = (categories) => {
  try {
    if (typeof window !== "undefined" && Array.isArray(categories)) {
      const map = {};
      categories.forEach((c) => {
        if (!c) return;
        const name = typeof c === "object" ? (c.name || c.category || "") : String(c);
        if (!name) return;
        const show = typeof c === "object"
          ? (c.show_sidebar !== undefined ? Boolean(Number(c.show_sidebar)) : (c.showSidebar !== undefined ? Boolean(Number(c.showSidebar)) : true))
          : true;
        map[name.toLowerCase().trim()] = show;
        map[name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")] = show;
      });
      localStorage.setItem("green_skies_category_sidebar_map", JSON.stringify(map));
    }
  } catch {
    // Ignore
  }
};

export const getAdminCategories = async () => {
  try {
    // 1. Try public categories endpoint first, fallback to admin categories
    const res = await api.get("/blogs/categories").catch(() => api.get("/admin/blogs/categories"));
    let cats = [];
    if (res?.data?.categories && Array.isArray(res.data.categories)) {
      cats = res.data.categories;
    } else if (Array.isArray(res?.data)) {
      cats = res.data;
    }
    if (cats.length > 0) {
      const mapped = cats.map((c, idx) => {
        if (typeof c === "object" && c !== null) {
          return {
            id: c.id || idx + 1,
            name: c.name || c.category || "",
            sort_order: c.sort_order !== undefined ? Number(c.sort_order) : (c.order !== undefined ? Number(c.order) : idx + 1),
            isActive: c.isActive !== undefined ? Boolean(Number(c.isActive)) : (c.status !== undefined ? c.status === "active" || c.status === 1 || c.status === "1" : true),
            show_sidebar: c.show_sidebar !== undefined ? Boolean(Number(c.show_sidebar)) : (c.showSidebar !== undefined ? Boolean(Number(c.showSidebar)) : true),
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
      updateCategorySidebarCache(mapped);
      localStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(mapped));
      return mapped;
    }
  } catch {
    // Fallback to local storage
  }
  initializeBlogStorage();
  try {
    const saved = localStorage.getItem(STORAGE_KEY_CATEGORIES);
    const parsed = saved ? JSON.parse(saved) : [];
    if (Array.isArray(parsed) && parsed.length > 0) {
      const mapped = parsed.map((c, idx) => {
        if (typeof c === "object" && c !== null) {
          return {
            id: c.id || idx + 1,
            name: c.name || c.category || "",
            sort_order: c.sort_order !== undefined ? Number(c.sort_order) : (c.order !== undefined ? Number(c.order) : idx + 1),
            isActive: c.isActive !== undefined ? Boolean(c.isActive) : true,
            show_sidebar: c.show_sidebar !== undefined ? Boolean(c.show_sidebar) : (c.showSidebar !== undefined ? Boolean(c.showSidebar) : true),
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
      updateCategorySidebarCache(mapped);
      return mapped;
    }
    return [];
  } catch {
    return [];
  }
};

export const toggleCategorySidebar = async (categoryIdOrName, currentShowSidebar) => {
  const newShowSidebar = !currentShowSidebar;
  try {
    await api.post(`/admin/blogs/categories/toggle-sidebar`, {
      id: categoryIdOrName,
      show_sidebar: newShowSidebar ? 1 : 0,
      showSidebar: newShowSidebar,
    });
  } catch {
    // Local fallback
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY_CATEGORIES);
    if (saved) {
      const parsed = JSON.parse(saved);
      const updated = parsed.map((c) => {
        const idMatches = typeof c === "object" && c.id === categoryIdOrName;
        const nameMatches = (typeof c === "object" ? c.name : c) === categoryIdOrName;
        if (idMatches || nameMatches) {
          if (typeof c === "object") {
            return { ...c, show_sidebar: newShowSidebar, showSidebar: newShowSidebar };
          }
          return { id: categoryIdOrName, name: c, show_sidebar: newShowSidebar, showSidebar: newShowSidebar };
        }
        return c;
      });
      localStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(updated));
      updateCategorySidebarCache(updated);
    }
  } catch {
    // Ignore
  }
  window.dispatchEvent(new Event("blog_data_changed"));
  return newShowSidebar;
};

export const toggleCategoryStatus = async (categoryIdOrName, currentStatus) => {
  const newStatus = !currentStatus;
  try {
    await api.post(`/admin/blogs/categories/toggle-status`, {
      id: categoryIdOrName,
      isActive: newStatus,
      status: newStatus ? "active" : "inactive",
    });
  } catch {
    // Local fallback
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY_CATEGORIES);
    if (saved) {
      const parsed = JSON.parse(saved);
      const updated = parsed.map((c) => {
        const idMatches = typeof c === "object" && c.id === categoryIdOrName;
        const nameMatches = (typeof c === "object" ? c.name : c) === categoryIdOrName;
        if (idMatches || nameMatches) {
          if (typeof c === "object") {
            return { ...c, isActive: newStatus };
          }
          return { id: categoryIdOrName, name: c, isActive: newStatus };
        }
        return c;
      });
      localStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(updated));
    }
  } catch {
    // Ignore
  }
  window.dispatchEvent(new Event("blog_data_changed"));
  return newStatus;
};

export const saveAdminCategories = async (categories) => {
  try {
    // Sends clean category array to backend
    await api.post("/admin/blogs/categories", { 
      categories,
    });
  } catch {
    // If backend endpoint isn't wired yet, we seamlessly persist to localStorage
  }
  localStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(categories));
  updateCategorySidebarCache(categories);
  window.dispatchEvent(new Event("blog_data_changed"));
  return categories;
};

export const deleteAdminCategory = async (categoryId) => {
  await api.delete(`/admin/blogs/categories/${categoryId}`);
  window.dispatchEvent(new Event("blog_data_changed"));
  return true;
};

/* ---------------- BLOG POSTS API ---------------- */

export const getAdminBlogs = async () => {
  try {
    // 1. Try public blogs endpoint first, fallback to admin blogs
    const res = await api.get("/blogs").catch(() => api.get("/admin/blogs"));
    let blogList = [];
    if (res?.data?.blogs && Array.isArray(res.data.blogs)) {
      blogList = res.data.blogs;
    } else if (Array.isArray(res?.data)) {
      blogList = res.data;
    }
    if (blogList.length > 0) {
      const normalized = blogList.map((post, idx) => {
        // Resolve date from post.date, post.created_at, post.createdAt, or fallback
        let displayDate = post.date || "";
        if (!displayDate && (post.created_at || post.createdAt)) {
          try {
            displayDate = new Date(post.created_at || post.createdAt).toLocaleDateString("en-US", {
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
          image: getBlogImageUrl(post.image),
          sort_order:
            post.sort_order !== undefined && post.sort_order !== null && post.sort_order !== "" && Number(post.sort_order) > 0
              ? Number(post.sort_order)
              : post.order !== undefined && post.order !== null && post.order !== "" && Number(post.order) > 0
                ? Number(post.order)
                : idx + 1,
          isActive: post.isActive !== undefined ? Boolean(Number(post.isActive)) : (post.status !== undefined ? post.status === "active" || post.status === 1 || post.status === "1" : true),
        };
      });
      localStorage.setItem(STORAGE_KEY_POSTS, JSON.stringify(normalized));
      return normalized;
    }
  } catch {
    // Fallback
  }
  initializeBlogStorage();
  try {
    const saved = localStorage.getItem(STORAGE_KEY_POSTS);
    const parsed = saved ? JSON.parse(saved) : [];
    if (Array.isArray(parsed) && parsed.length > 0) {
      const normalized = parsed.map((post, idx) => ({
        ...post,
        meta_title: post.meta_title || post.metaTitle || "",
        meta_description: post.meta_description || post.metaDescription || "",
        meta_keywords: post.meta_keywords || post.metaKeywords || "",
        image: getBlogImageUrl(post.image),
        sort_order: post.sort_order !== undefined ? Number(post.sort_order) : (post.order !== undefined ? Number(post.order) : idx + 1),
        isActive: post.isActive !== undefined ? Boolean(post.isActive) : true,
      }));
      return normalized;
    }
    return [];
  } catch {
    return [];
  }
};

export const reorderAdminBlogs = async (blogs, category = null) => {
  try {
    // Send only the category's blogs to backend in payload
    await api.post("/admin/blogs/reorder", { 
      blogs,
      category: category !== "All" ? category : null,
    });
  } catch {
    // Fallback to local storage
  }
  // Update localStorage by merging with existing blogs
  try {
    const saved = localStorage.getItem(STORAGE_KEY_POSTS);
    if (saved) {
      const allParsed = JSON.parse(saved);
      if (Array.isArray(allParsed)) {
        const merged = allParsed.map((b) => {
          const match = blogs.find((cb) => cb.id === b.id);
          return match ? { ...b, sort_order: match.sort_order } : b;
        });
        localStorage.setItem(STORAGE_KEY_POSTS, JSON.stringify(merged));
      } else {
        localStorage.setItem(STORAGE_KEY_POSTS, JSON.stringify(blogs));
      }
    } else {
      localStorage.setItem(STORAGE_KEY_POSTS, JSON.stringify(blogs));
    }
  } catch {
    localStorage.setItem(STORAGE_KEY_POSTS, JSON.stringify(blogs));
  }
  window.dispatchEvent(new Event("blog_data_changed"));
  return blogs;
};

export const toggleBlogStatus = async (postId, currentStatus) => {
  const newStatus = !currentStatus;
  try {
    const formData = new FormData();
    formData.append("_method", "PATCH");
    formData.append("isActive", newStatus ? "1" : "0");
    formData.append("status", newStatus ? "active" : "inactive");
    await api.post(`/admin/blogs/${postId}/status`, formData).catch(async () => {
      // Also try PUT /admin/blogs/:id
      const putData = new FormData();
      putData.append("_method", "PUT");
      putData.append("isActive", newStatus ? "1" : "0");
      putData.append("status", newStatus ? "active" : "inactive");
      await api.post(`/admin/blogs/${postId}`, putData);
    });
  } catch {
    // Seamless local fallback
  }

  initializeBlogStorage();
  let blogs = [];
  try {
    const saved = localStorage.getItem(STORAGE_KEY_POSTS);
    blogs = saved ? JSON.parse(saved) : [...defaultPosts];
  } catch {
    blogs = [...defaultPosts];
  }

  blogs = blogs.map((b) =>
    String(b.id) === String(postId)
      ? { ...b, isActive: newStatus, status: newStatus ? "active" : "inactive" }
      : b
  );

  localStorage.setItem(STORAGE_KEY_POSTS, JSON.stringify(blogs));
  window.dispatchEvent(new Event("blog_data_changed"));
  return newStatus;
};

export const saveAdminBlog = async (postData) => {
  try {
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

    // SEO Meta Fields
    formData.append("meta_title", postData.meta_title || "");
    formData.append("meta_description", postData.meta_description || "");
    formData.append("meta_keywords", postData.meta_keywords || "");

    if (postData.imageFile) {
      formData.append("image", postData.imageFile);
    } else if (postData.image) {
      formData.append("imageUrl", postData.image);
    }

    if (postData.id && !String(postData.id).startsWith("local_") && !String(postData.id).startsWith("blog_")) {
      formData.append("_method", "PUT");
      const res = await api.post(`/admin/blogs/${postData.id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (res?.data) return res.data;
    } else {
      const res = await api.post("/admin/blogs", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (res?.data) return res.data;
    }
  } catch (error) {
    if (error?.response?.status === 422 || error?.response?.status === 409) {
      throw error;
    }
    // Save to local storage cache seamlessly
  }

  initializeBlogStorage();
  let blogs = [];
  try {
    const saved = localStorage.getItem(STORAGE_KEY_POSTS);
    blogs = saved ? JSON.parse(saved) : [...defaultPosts];
  } catch {
    blogs = [...defaultPosts];
  }

  if (postData.id) {
    const index = blogs.findIndex((b) => String(b.id) === String(postData.id));
    if (index !== -1) {
      blogs[index] = { ...blogs[index], ...postData, isActive: postData.isActive !== undefined ? postData.isActive : true };
    } else {
      blogs.unshift({ ...postData, isActive: postData.isActive !== undefined ? postData.isActive : true });
    }
  } else {
    const newId = `blog_${Date.now()}`;
    const newEntry = {
      ...postData,
      id: newId,
      isActive: postData.isActive !== undefined ? postData.isActive : true,
      status: postData.isActive ? "active" : "inactive",
      timestamp: Date.now(),
      date: new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
    };
    blogs.unshift(newEntry);
  }

  localStorage.setItem(STORAGE_KEY_POSTS, JSON.stringify(blogs));
  window.dispatchEvent(new Event("blog_data_changed"));
  return postData;
};

export const deleteAdminBlog = async (postId) => {
  try {
    await api.delete(`/admin/blogs/${postId}`);
  } catch {
    // Fallback to local
  }

  initializeBlogStorage();
  let blogs = [];
  try {
    const saved = localStorage.getItem(STORAGE_KEY_POSTS);
    blogs = saved ? JSON.parse(saved) : [...defaultPosts];
  } catch {
    blogs = [...defaultPosts];
  }

  const updated = blogs.filter((b) => String(b.id) !== String(postId));
  localStorage.setItem(STORAGE_KEY_POSTS, JSON.stringify(updated));
  window.dispatchEvent(new Event("blog_data_changed"));
  return true;
};
