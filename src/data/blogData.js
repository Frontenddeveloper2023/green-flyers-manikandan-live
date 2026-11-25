// src/data/blogData.js
// Only live backend data - static dummy placeholder data has been removed.

export const categories = [];

export const blogPosts = [];

// Helper to retrieve dynamic blog list from cache / live backend sync
export const getBlogList = () => {
  try {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("green_flyers_blogs");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return [...parsed].sort((a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0));
        }
      }
    }
  } catch (e) {
    console.error("Error reading blogs from storage:", e);
  }
  return [];
};

export const getBlogById = (id) => {
  const all = getBlogList();
  return all.find((post) => String(post.id) === String(id));
};

export const getCategoryList = () => {
  try {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("green_flyers_categories");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((c) => (typeof c === "object" && c !== null ? c.name || c.category || "" : String(c))).filter(Boolean);
        }
      }
    }
  } catch (e) {
    console.error("Error reading categories from storage:", e);
  }
  return [];
};
