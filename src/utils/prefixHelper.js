// Helper to generate dynamic route prefix from CTA 1 button name
// Rules:
// 1. Cut all spaces
// 2. Preserve exact case / capital letters as entered in Admin
// 3. Fallback to "GetStarted" if not set

export const sanitizePrefix = (rawName) => {
  if (!rawName || typeof rawName !== "string") return "";
  return rawName.replace(/\s+/g, "");
};

// Formats CTA 2 (Newsroom) link safely: ensures internal routes start with "/"
export const formatCta2Url = (rawUrl) => {
  if (!rawUrl || typeof rawUrl !== "string") {
    try {
      const headerCfg = localStorage.getItem("green_skies_header_config");
      if (headerCfg) {
        const parsed = JSON.parse(headerCfg);
        if (parsed?.pageUrl) {
          const trimmedPageUrl = parsed.pageUrl.trim();
          return trimmedPageUrl.startsWith("/") ? trimmedPageUrl : `/${trimmedPageUrl}`;
        }
      }
    } catch (e) {
      console.warn("Could not read header config:", e);
    }
    return "/greenskies";
  }
  const trimmed = rawUrl.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
};

// Returns current active blog root path (e.g. "/greenskies" or custom path set by admin)
export const getBlogRootPath = () => {
  try {
    const saved = localStorage.getItem("green_skies_header_config");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed?.pageUrl) {
        let clean = parsed.pageUrl.trim().replace(/^\/+|\/+$/g, "");
        if (clean) return clean;
      }
    }
  } catch (e) {
    console.warn("Could not read blog root path:", e);
  }
  return "greenskies";
};

export const getCta1Prefix = (customName) => {
  let name = customName;

  if (!name) {
    try {
      const cached = localStorage.getItem("landing_content_cache");
      if (cached) {
        const parsed = JSON.parse(cached);
        name =
          parsed?.callToAction1?.button_name ||
          parsed?.callToAction1?.button_text ||
          parsed?.cta1?.button_name ||
          parsed?.cta1?.button_text;
      }
    } catch (e) {
      console.warn("Could not read landing cache:", e);
    }
  }

  if (!name) {
    name =
      localStorage.getItem("cta1_button_name") ||
      localStorage.getItem("cta1_button_text");
  }

  const cleaned = sanitizePrefix(name);
  return cleaned || "GetStarted";
};

