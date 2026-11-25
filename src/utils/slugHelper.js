// src/utils/slugHelper.js

/**
 * Converts a text string (e.g. title or category) into a clean, URL-safe slug.
 * "Aviation Insights" -> "aviation-insights"
 * "Circular Waste Oils to Clean Skies" -> "circular-waste-oils-to-clean-skies"
 */
export const slugify = (text) => {
  if (!text) return "";
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "") // Remove non-word characters except hyphen
    .replace(/[\s_-]+/g, "-") // Replace spaces and underscores with a single hyphen
    .replace(/^-+|-+$/g, ""); // Trim starting/trailing hyphens
};

/**
 * Finds a matching item by comparing slugified names or original values.
 */
export const matchBySlug = (list, slug, key = "title") => {
  if (!list || !slug) return null;
  const targetSlug = String(slug).toLowerCase().trim();
  return list.find((item) => {
    const value = typeof item === "string" ? item : item[key];
    if (!value) return false;
    return slugify(value) === targetSlug || String(value).toLowerCase().trim() === targetSlug;
  });
};
