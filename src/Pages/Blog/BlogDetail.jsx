import React, { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowUp,
  faArrowRight,
  faShareNodes,
  faCalendarAlt,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import DynamicIcon from "../../components/DynamicIcon";
const FaFacebookF = (props) => <DynamicIcon name="fa6-brands:facebook-f" size="1em" {...props} />;
const FaWhatsapp = (props) => <DynamicIcon name="fa6-brands:whatsapp" size="1em" {...props} />;
const FaLinkedinIn = (props) => <DynamicIcon name="fa6-brands:linkedin-in" size="1em" {...props} />;

import {
  useGetGreenSkiesHeaderQuery,
  useGetBlogsQuery,
  useGetCategoriesQuery,
  useGetBlogCtaConfigQuery,
  DEFAULT_HEADER_CONFIG,
  DEFAULT_BLOG_CTA_CONFIG,
} from "../../Redux/blogApi";
import { slugify, matchBySlug } from "../../utils/slugHelper";
import { getCta1Prefix } from "../../utils/prefixHelper";
import useLandingData from "../../hooks/useLandingData";
import ErrorPage from "../../components/ErrorPage/ErrorPage";

// Check category sidebar visibility from the loaded category list
const checkCategorySidebarVisibility = (targetCatName, catList = []) => {
  if (!targetCatName) return true;
  const targetClean = String(targetCatName).toLowerCase().trim();
  const targetSlug = slugify(targetClean);

  if (Array.isArray(catList) && catList.length > 0) {
    const found = catList.find((c) => {
      const name = typeof c === "object" && c !== null ? (c.name || c.category || "") : String(c || "");
      const clean = name.toLowerCase().trim();
      return clean === targetClean || slugify(clean) === targetSlug;
    });
    if (found && typeof found === "object") {
      if (found.show_sidebar !== undefined) return Boolean(Number(found.show_sidebar));
      if (found.showSidebar !== undefined) return Boolean(Number(found.showSidebar));
    }
  }

  return true;
};

const BlogDetail = () => {
  const { categorySlug, blogSlug, slug } = useParams();
  const navigate = useNavigate();

  // Auth state from Redux
  const { isLoggedIn } = useSelector((state) => state.userData || {});

  // Landing page data to get Home Page CTA 1 button name
  const { data: landingData } = useLandingData();
  const cta1BtnName =
    landingData?.callToAction1?.button_name ||
    landingData?.callToAction1?.button_text ||
    localStorage.getItem("cta1_button_name") ||
    localStorage.getItem("cta1_button_text") ||
    "Get Started Today";

  const liveQueryOpts = {
    pollingInterval: 15000,
    skipPollingIfUnfocused: true,
    refetchOnFocus: true,
    refetchOnMountOrArgChange: true,
  };

  const [showScrollTop, setShowScrollTop] = useState(false);
  const { data: headerData } = useGetGreenSkiesHeaderQuery(undefined, liveQueryOpts);
  const { data: ctaData } = useGetBlogCtaConfigQuery(undefined, liveQueryOpts);
  const { data: backendBlogs, isLoading: blogsLoading } = useGetBlogsQuery(undefined, liveQueryOpts);
  const { data: backendCats, isLoading: catsLoading } = useGetCategoriesQuery(undefined, liveQueryOpts);

  const headerConfig = headerData || DEFAULT_HEADER_CONFIG;
  const allPosts = useMemo(() => (Array.isArray(backendBlogs) ? backendBlogs : []), [backendBlogs]);
  const categoryObjects = useMemo(() => (Array.isArray(backendCats) ? backendCats : []), [backendCats]);
  const allCategories = useMemo(() => {
    if (!Array.isArray(backendCats) || backendCats.length === 0) return ["All"];
    const sortedCats = [...backendCats]
      .filter((c) => {
        if (typeof c === "object" && c !== null && c.isActive !== undefined) {
          return Boolean(c.isActive);
        }
        return true;
      })
      .sort((a, b) => {
        const orderA = typeof a === "object" && a !== null ? (a.sort_order ?? a.order ?? 999) : 999;
        const orderB = typeof b === "object" && b !== null ? (b.sort_order ?? b.order ?? 999) : 999;
        return Number(orderA) - Number(orderB);
      });
    const stringCats = sortedCats.map((c) =>
      typeof c === "object" && c !== null ? c.name || c.category : String(c)
    );
    return stringCats.includes("All") ? stringCats : ["All", ...stringCats];
  }, [backendCats]);
  const loading = blogsLoading || catsLoading;
  const blogCta = useMemo(
    () => ({
      text: ctaData?.text || DEFAULT_BLOG_CTA_CONFIG.text,
      button_name: ctaData?.button_name || DEFAULT_BLOG_CTA_CONFIG.button_name,
    }),
    [ctaData]
  );

  // Current base path configured by admin (e.g. "/greenskies" or custom path)
  const basePath = useMemo(() => {
    let p = headerConfig?.pageUrl?.trim() || "/greenskies";
    return p.startsWith("/") ? p : `/${p}`;
  }, [headerConfig]);

  // Filter only active posts if isActive or status property is present
  const activePosts = useMemo(() => {
    return allPosts.filter((p) => {
      if (p.isActive !== undefined && p.isActive !== null) {
        return Boolean(p.isActive);
      }
      if (p.status) {
        return String(p.status).toLowerCase() === "active";
      }
      return true;
    });
  }, [allPosts]);

  // Only display categories that have at least 1 active blog
  const visibleCategories = useMemo(() => {
    return allCategories.filter((cat) => {
      const catName = typeof cat === "object" && cat !== null ? (cat.name || cat.category || "") : String(cat || "");
      if (!catName) return false;
      if (catName === "All") return true;
      return activePosts.some((p) => {
        const pCat = typeof p.category === "object" && p.category !== null ? (p.category.name || p.category.category || "") : String(p.category || "");
        return pCat.toLowerCase().trim() === catName.toLowerCase().trim();
      });
    }).map((c) => (typeof c === "object" && c !== null ? c.name || c.category || "" : String(c)));
  }, [allCategories, activePosts]);

  // Target identifier from URL params: blogSlug OR slug (id or slugified title)
  const targetSlug = blogSlug || slug;

  // Resolve the current post using its database slug, title, or ID.
  const currentPost = useMemo(() => {
    if (!activePosts || activePosts.length === 0) return null;

    if (targetSlug) {
      // 1. Match the exact database slug first.
      const matchedBySlug = activePosts.find(
        (post) =>
          String(post.slug || "").toLowerCase() ===
          String(targetSlug).toLowerCase()
      );
      if (matchedBySlug) return matchedBySlug;

      // 2. Backward-compatible match by slugified title.
      const matchedByTitle = matchBySlug(activePosts, targetSlug, "title");
      if (matchedByTitle) return matchedByTitle;

      // 3. Backward-compatible match by ID.
      const matchedById = activePosts.find(
        (post) =>
          String(post.id).toLowerCase() === String(targetSlug).toLowerCase()
      );
      if (matchedById) return matchedById;

      return null;
    }

    return activePosts[0];
  }, [activePosts, targetSlug]);

  // Keep URL category slug in sync when a post's category is changed in admin
  useEffect(() => {
    if (!currentPost || !categorySlug || !targetSlug) return;
    const targetLower = String(targetSlug).toLowerCase();
    const matchesTarget =
      String(currentPost.slug || "").toLowerCase() === targetLower ||
      slugify(currentPost.title || "") === targetLower ||
      String(currentPost.id || "").toLowerCase() === targetLower;
    if (!matchesTarget) return;

    const expectedCategorySlug = slugify(currentPost.category || "general");
    if (!expectedCategorySlug) return;
    if (String(categorySlug).toLowerCase() !== expectedCategorySlug) {
      const expectedBlogSlug =
        currentPost.slug || slugify(currentPost.title || String(currentPost.id));
      navigate(`${basePath}/${expectedCategorySlug}/${expectedBlogSlug}`, {
        replace: true,
      });
    }
  }, [currentPost, categorySlug, targetSlug, basePath, navigate]);

  useEffect(() => {
    if (currentPost) {
      //  console.log("Current Post:", currentPost);
      // console.log("Current URL:", window.location.href);
      // console.log("Current Slug:", targetSlug);
      const pageTitle = currentPost.meta_title?.trim()
        ? currentPost.meta_title
        : `${currentPost.title} | Green Flyers Club`;
      document.title = pageTitle;

      const pageDesc = currentPost.meta_description?.trim()
        ? currentPost.meta_description
        : currentPost.summary || currentPost.title;

      const pageKeywords = currentPost.meta_keywords?.trim()
        ? currentPost.meta_keywords
        : `aviation, carbon offset, ${currentPost.category || "green skies"}, sustainable flight`;

      const pageUrl = `${window.location.origin}${window.location.pathname}`;
      const pageImage = currentPost.image || "";

      // Helper function to update or insert meta tags
      const setMetaTag = (attributeName, attributeValue, contentValue) => {
        if (!contentValue) return;
        let el = document.querySelector(`meta[${attributeName}="${attributeValue}"]`);
        if (!el) {
          el = document.createElement("meta");
          el.setAttribute(attributeName, attributeValue);
          document.head.appendChild(el);
        }
        el.setAttribute("content", contentValue);
      };

      // Keep the canonical URL synchronized with the current blog route.
      let canonicalTag = document.querySelector('link[rel="canonical"]');
      if (!canonicalTag) {
        canonicalTag = document.createElement("link");
        canonicalTag.setAttribute("rel", "canonical");
        document.head.appendChild(canonicalTag);
      }
      canonicalTag.setAttribute("href", pageUrl);

      // Standard SEO Meta Tags
      setMetaTag("name", "title", pageTitle);
      setMetaTag("name", "description", pageDesc);
      setMetaTag("name", "keywords", pageKeywords);

      // Open Graph (Facebook, LinkedIn, WhatsApp preview)
      setMetaTag("property", "og:type", "article");
      setMetaTag("property", "og:title", pageTitle);
      setMetaTag("property", "og:description", pageDesc);
      setMetaTag("property", "og:url", pageUrl);
      if (pageImage) {
        setMetaTag("property", "og:image", pageImage);
        setMetaTag("property", "og:image:secure_url", pageImage);
        setMetaTag("property", "og:image:alt", currentPost.title);
      }
      setMetaTag("property", "og:site_name", "Green Flyers Club");

      // Twitter Cards
      setMetaTag("name", "twitter:card", "summary_large_image");
      setMetaTag("name", "twitter:title", pageTitle);
      setMetaTag("name", "twitter:description", pageDesc);
      if (pageImage) {
        setMetaTag("name", "twitter:image", pageImage);
      }
    }

    window.scrollTo({ top: 0, behavior: "smooth" });

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyOverflowX = document.body.style.overflowX;

    document.documentElement.style.overflow = "visible";
    document.body.style.overflow = "visible";
    document.body.style.overflowX = "visible";

    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.overflowX = prevBodyOverflowX;
      window.removeEventListener("scroll", handleScroll);
    };
  }, [currentPost, categorySlug]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const currentUrl = typeof window !== "undefined" ? window.location.href : "";

  // Dedicated backend social share URL for crawlers (Facebook, LinkedIn, Twitter, WhatsApp)
  // When crawlers hit this, the backend serves the blog's dynamic image & meta tags and redirects users to the React frontend.
  const backendShareUrl = useMemo(() => {
    if (!currentPost) return currentUrl;
    const catSlug = slugify(currentPost.category || "general");
    const blogSlug = currentPost.slug || slugify(currentPost.title || String(currentPost.id));
    const domain = (
      import.meta.env.VITE_DOMAIN_URL ||
      (typeof window !== "undefined" ? window.location.origin : "")
    ).replace(/\/+$/, "");
    const backendBase = (import.meta.env.VITE_BACKEND_URL || "").replace(/\/+$/, "");
    const rawVersion = `${currentPost.updated_at || currentPost.updatedAt || currentPost.timestamp || ""}_${currentPost.meta_title || currentPost.title || ""}_${currentPost.image || ""}`;
    let hash = 0;
    for (let i = 0; i < rawVersion.length; i++) {
      hash = (hash * 31 + rawVersion.charCodeAt(i)) | 0;
    }
    const baseUrl = `${domain}${backendBase}/greenskies/${catSlug}/${blogSlug}`;
    return `${baseUrl}?v=${Math.abs(hash)}`;
  }, [currentPost, currentUrl]);

  const shareTitle = encodeURIComponent(
    currentPost?.meta_title?.trim() || currentPost?.title || "Green Flyers Club"
  );
  const shareDesc = encodeURIComponent(
    currentPost?.meta_description?.trim() || currentPost?.summary || ""
  );

  const handleShare = (platform) => {
    let url = "";
    // Use backend sharing URL so crawlers get the blog's dynamic image and meta tags
    const targetShareUrl = currentUrl;
    const encodedUrl = encodeURIComponent(targetShareUrl);

    switch (platform) {
      case "facebook":
        // Facebook sharer scrapes Open Graph og:title, og:description, og:image from the backend share URL
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
        break;
      case "linkedin":
        // LinkedIn post inspector scrapes from the backend share URL
        url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
        break;
      case "whatsapp":
        // WhatsApp with title, description, and backend share URL
        const whatsappText = shareDesc
          ? `${shareTitle}%0A%0A${shareDesc}%0A%0A${encodedUrl}`
          : `${shareTitle}%0A%0A${encodedUrl}`;
        url = `https://api.whatsapp.com/send?text=${whatsappText}`;
        break;
      default:
        // Native Share (Mobile / Tablet / Modern Browser) supports Title, Text, and URL
        if (navigator.share) {
          navigator
            .share({
              title: currentPost?.meta_title || currentPost?.title || "Green Flyers Club",
              text: currentPost?.meta_description || currentPost?.summary || currentPost?.title,
              url: targetShareUrl,
            })
            .catch(() => { });
          return;
        } else {
          if (navigator.clipboard) {
            navigator.clipboard.writeText(targetShareUrl).catch(() => { });
          }
          return;
        }
    }
    if (url) {
      window.open(url, "_blank", "noopener,noreferrer,width=650,height=500");
    }
  };

  // Navigating to a specific blog
  const handleSelectPost = (post) => {
    const catSlug = slugify(post.category || "general");
    const postSlug = post.slug || slugify(post.title || String(post.id));
    navigate(`${basePath}/${catSlug}/${postSlug}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Navigating to category page
  const handleCategoryClick = (cat) => {
    if (!cat || cat === "All") {
      navigate(basePath);
    } else {
      navigate(`${basePath}/${slugify(cat)}`);
    }
  };

  // Related posts at the bottom (excluding current post)
  const relatedPosts = useMemo(() => {
    if (!currentPost) return [];
    const others = activePosts.filter((p) => String(p.id) !== String(currentPost.id));
    const sameCategory = others.filter((p) => p.category === currentPost.category);
    const pool = sameCategory.length >= 3 ? sameCategory : others;
    return pool.slice(0, 3);
  }, [activePosts, currentPost]);

  // Determine whether sidebar categories list is shown for the current post's category (or route category)
  const shouldShowSidebar = useMemo(() => {
    // 1. Identify category from currentPost, or fallback directly to route categorySlug
    const targetCat = currentPost?.category || categorySlug;
    return checkCategorySidebarVisibility(targetCat, categoryObjects);
  }, [currentPost?.category, categoryObjects, categorySlug]);

  // Dynamic Content Block Renderer for JSON structure
  const renderContentBlock = (block, idx) => {
    if (!block) return null;

    if (block.type === "heading") {
      if (!block.text) return null;
      return (
        <h2
          key={idx}
          className="!text-[20px] sm:!text-[22px] !font-bold !text-neutral-900 !mt-8 !mb-3 !border-l-4 !border-[#2e7d32] !pl-3.5"
        >
          {block.text}
        </h2>
      );
    }

    if (block.type === "image") {
      if (!block.url) return null;
      return (
        <figure key={idx} className="!my-8">
          <div className="!relative !w-full !overflow-hidden !rounded-2xl !border !border-[#c8e6c9]/50 !bg-neutral-100">
            <img
              src={block.url}
              alt=""
              aria-hidden="true"
              className="!absolute !inset-0 !w-full !h-full !object-cover !scale-110 !blur-2xl !opacity-60 !pointer-events-none"
              loading="lazy"
            />
            <img
              src={block.url}
              alt={block.alt || block.caption || "Blog image"}
              className="!relative !z-10 !w-full !h-auto !max-h-[460px] !object-contain !mx-auto !block"
              loading="lazy"
            />
          </div>
          {block.caption && (
            <figcaption className="!text-center !text-xs !text-neutral-500 !mt-2.5 !italic">
              {block.caption}
            </figcaption>
          )}
        </figure>
      );
    }

    if (block.type === "video") {
      if (!block.embedUrl && !block.url) return null;
      return (
        <div key={idx} className="!my-8">
          <div className="!w-full !aspect-video !rounded-2xl !overflow-hidden !border !border-[#c8e6c9]/50 !bg-black !shadow-sm">
            {block.embedUrl ? (
              <iframe
                src={block.embedUrl}
                title={block.title || "Video content"}
                className="!w-full !h-full !border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <video
                src={block.url}
                controls
                poster={block.poster}
                className="!w-full !h-full !object-cover"
              >
                Your browser does not support the video tag.
              </video>
            )}
          </div>
          {block.caption && (
            <p className="!text-center !text-xs !text-neutral-500 !mt-2.5 !italic">
              {block.caption}
            </p>
          )}
        </div>
      );
    }

    if (block.type === "table") {
      if (!block.rows || !Array.isArray(block.rows) || block.rows.length === 0) return null;
      return (
        <section key={idx} className="!my-8 !w-full !max-w-full !min-w-0">
          {block.title && (
            <h3 className="!text-[15px] sm:!text-[16px] !font-bold !text-neutral-800 !mb-3">
              {block.title}
            </h3>
          )}
          <div className="sm:!hidden !text-[11px] !text-gray-400 !mb-1.5 !text-right !select-none">
            ← Swipe to view more →
          </div>
          <div
            className="!w-full !max-w-full !overflow-x-auto !rounded-2xl !border !border-[#c8e6c9] !shadow-sm"
            style={{ maxWidth: "100%", overflowX: "auto", WebkitOverflowScrolling: "touch", touchAction: "pan-x pan-y" }}
          >
            <table className="!w-full !min-w-[600px] !text-left !border-collapse !bg-white">
              {block.headers && Array.isArray(block.headers) && block.headers.length > 0 && (
                <thead>
                  <tr className="!bg-[#e8f5e9]/70 !border-b !border-[#c8e6c9]">
                    {block.headers.map((h, hIdx) => (
                      <th
                        key={hIdx}
                        className="!p-3.5 !text-xs !font-bold !uppercase !tracking-wider !text-[#1b5e20] !whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
              )}
              <tbody className="!divide-y !divide-neutral-100">
                {block.rows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className="hover:!bg-[#f8fdf8] !transition-colors"
                  >
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className="!p-3.5 !text-[13.5px] sm:!text-[14px] !text-neutral-700"
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      );
    }

    // Paragraph
    if (!block.text) return null;
    return (
      <p
        key={idx}
        className="!mb-5 sm:!mb-6 !text-[14.5px] sm:!text-[15.5px] !leading-[1.75] !text-[#444444]"
      >
        {block.text}
      </p>
    );
  };

  if (loading) {
    return (
      <div className="!w-full !min-h-[60vh] !flex !flex-col !items-center !justify-center !gap-3 !py-12 !text-[#2e7d32]">
        <FontAwesomeIcon icon={faSpinner} spin className="!text-3xl" />
        <p className="!text-sm !font-medium !text-neutral-600 !m-0">Loading...</p>
      </div>
    );
  }

  if (!currentPost) {
    return (
      <ErrorPage
        isNotFound
        redirectTo={basePath}
        redirectLabel={`Go to ${(headerConfig.title || "Green Skies").replace(/\s*newsroom\s*$/i, "").trim() || "Green Skies"}`}
      />
    );
  }

  // Author Details section rendered below the blog article (clean editorial layout)
  const authorName = (currentPost?.author_name || currentPost?.authorName || "").trim();
  const authorDesignation = (currentPost?.author_designation || currentPost?.authorDesignation || "").trim();
  const authorDescription = (currentPost?.author_description || currentPost?.authorDescription || "").trim();
  const hasAuthorDetails = Boolean(authorName || authorDesignation || authorDescription);
  const authorInitials = authorName
    ? (authorName.match(/\b[A-Za-z0-9]/g) || ["A"])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "A";

  const renderAuthorCard = () => {
    if (!hasAuthorDetails) return null;
    return (
      <footer className="!mt-4 sm:!mt-5">
        {(authorName || authorDesignation) && (
          <div className="!mb-6 !pl-3.5 !border-l-2 !border-[#2e7d32]">
            {authorName && (
              <p className="!text-[14.5px] sm:!text-[15px] !font-semibold !text-neutral-900 !m-0 !leading-snug">
                {authorName}
              </p>
            )}
            {authorDesignation && (
              <p className={`!text-[12.5px] sm:!text-[13px] !font-normal !text-neutral-500 !m-0 !leading-snug ${authorName ? "!mt-0.5" : ""}`}>
                {authorDesignation}
              </p>
            )}
          </div>
        )}

        <div className="!pt-8 sm:!pt-9 !pb-2 !border-t !border-[#d9e5dc]">
          <div className="!flex !items-start !gap-4 sm:!gap-5">
            <div
              aria-hidden="true"
              className="!w-12 !h-12 sm:!w-[52px] sm:!h-[52px] !rounded-full !bg-gradient-to-br !from-[#2e7d32] !to-[#1b5e20] !text-white !ring-4 !ring-[#e8f5e9] !flex !items-center !justify-center !text-[14px] !font-bold !tracking-wide !shrink-0 !mt-0.5 !select-none"
            >
              {authorInitials}
            </div>
            <div className="!min-w-0 !flex-1">
              {authorName && (
                <h3 className="!text-[17px] sm:!text-[18px] !font-bold !text-neutral-900 !tracking-[-0.015em] !m-0 !leading-snug">
                  {authorName}
                </h3>
              )}
              {authorDesignation && (
                <p className={`!text-[12.5px] sm:!text-[13px] !font-medium !text-[#2e7d32] !m-0 !leading-snug ${authorName ? "!mt-0.5" : ""}`}>
                  {authorDesignation}
                </p>
              )}
              {authorDescription && (
                <p className="!text-[14px] sm:!text-[14.5px] !leading-[1.75] !text-neutral-600 !mt-2.5 !mb-0 !max-w-[66ch]">
                  {authorDescription}
                </p>
              )}
            </div>
          </div>
        </div>
      </footer>
    );
  };

  const currentCategorySlug = slugify(currentPost.category || categorySlug || "general");

  return (
    <div
      className="!w-full !max-w-[100vw] !overflow-x-clip !min-h-screen !py-8 !font-sans"
      style={{ backgroundColor: "var(--color-background, #f8fdf8)" }}
    >
      <div className="container">
        {/* Breadcrumb Navigation: Home / {title} / {Category} / {Blog Title} */}
        <nav
          aria-label="Breadcrumb"
          className="!flex !items-center !flex-wrap !gap-1.5 sm:!gap-2 !text-[12px] sm:!text-[13px] !text-neutral-500 !mb-5"
        >
          <Link
            to="/"
            className="!text-neutral-500 hover:!text-[#2e7d32] !no-underline !transition-colors"
          >
            Home
          </Link>
          <span className="!text-neutral-400">/</span>
          <Link
            to={basePath}
            className="!text-neutral-500 hover:!text-[#2e7d32] !no-underline !transition-colors"
          >
            {headerConfig.title || "Green Skies Newsroom"}
          </Link>
          {currentPost.category && (
            <>
              <span className="!text-neutral-400">/</span>
              <Link
                to={`${basePath}/${currentCategorySlug}`}
                className="!text-neutral-500 hover:!text-[#2e7d32] !no-underline !transition-colors !font-medium"
              >
                {currentPost.category}
              </Link>
            </>
          )}
          <span className="!text-neutral-400">/</span>
          <span className="!text-[#2e7d32] !font-semibold !truncate !max-w-[220px] xs:!max-w-[320px] sm:!max-w-[450px]">
            {currentPost.title}
          </span>
        </nav>

        {/* Layout: If shouldShowSidebar is true, 2-column layout (Left Blog + Right Categories); If false, Centered Single Column */}
        {shouldShowSidebar ? (
          <div className="!grid !grid-cols-1 lg:!grid-cols-12 !gap-8 !items-start">
            <main className="lg:!col-span-8 !w-full">
              <div className="!w-full !rounded-[20px] sm:!p-[30px]">
                {/* Category Badge & Date */}
                <div className="!flex !items-center !gap-3 !mb-3">
                  {currentPost.category && (
                    <Link
                      to={`${basePath}/${currentCategorySlug}`}
                      className="!bg-[#e8f5e9] !text-[#2e7d32] hover:!bg-[#c8e6c9] !no-underline !px-3 !py-1 !rounded-full !text-xs !font-bold !tracking-wider !transition-colors"
                    >
                      {currentPost.category}
                    </Link>
                  )}
                  {currentPost.date && (
                    <div className="!inline-flex !items-center !gap-1.5 !text-xs !font-semibold !text-neutral-500">
                      <FontAwesomeIcon icon={faCalendarAlt} className="!text-[#2e7d32] !text-xs" />
                      <span>{currentPost.date}</span>
                    </div>
                  )}
                </div>

                {/* Main Blog Title */}
                <h1 className="!font-[700] !leading-[1.25] !text-[var(--color-text)] !my-[var(--spacing-lg)] !text-[1rem] xs:!text-[1.1rem] sm:!text-[1.35rem] md:!text-[1.6rem]">
                  {currentPost.title}
                </h1>

                {/* Social Media Share Bar */}
                <div className="!flex !items-center !gap-1 sm:!gap-0.5 !mb-7 !pb-4 !border-b !border-[#c8e6c9]/50">
                  <span className="!text-[12px] !font-bold !tracking-wider !text-neutral-500 !mr-1">
                    Share :
                  </span>
                  <button
                    onClick={() => handleShare("facebook")}
                    className="!inline-flex !items-center !justify-center !p-1.5 !bg-transparent !text-[#1877f2] hover:!text-[#0d65d9] !border-0 !cursor-pointer !transition-all !shadow-none"
                    title="Share on Facebook"
                    aria-label="Share on Facebook"
                  >
                    <FaFacebookF className="!text-[17px] hover:!scale-115 !transition-transform" />
                  </button>
                  <button
                    onClick={() => handleShare("linkedin")}
                    className="!inline-flex !items-center !justify-center !p-1.5 !bg-transparent !text-[#0a66c2] hover:!text-[#084e96] !border-0 !cursor-pointer !transition-all !shadow-none"
                    title="Share on LinkedIn"
                    aria-label="Share on LinkedIn"
                  >
                    <FaLinkedinIn className="!text-[17px] hover:!scale-115 !transition-transform" />
                  </button>
                  <button
                    onClick={() => handleShare("whatsapp")}
                    className="!inline-flex !items-center !justify-center !p-1.5 !bg-transparent !text-[#25d366] hover:!text-[#1da851] !border-0 !cursor-pointer !transition-all !shadow-none"
                    title="Share on WhatsApp"
                    aria-label="Share on WhatsApp"
                  >
                    <FaWhatsapp className="!text-[19px] hover:!scale-115 !transition-transform" />
                  </button>

                  {/* More Share Options */}
                  <button
                    onClick={() => handleShare("more")}
                    className="!inline-flex !items-center !justify-center !p-1.5 !bg-transparent !text-[#2e7d32] hover:!text-[#1b5e20] !border-0 !cursor-pointer !transition-all !shadow-none"
                    title="More share options"
                    aria-label="More share options"
                  >
                    <FontAwesomeIcon icon={faShareNodes} className="!text-[16.5px] hover:!scale-115 !transition-transform" />
                  </button>
                </div>

                {/* Featured Hero Image */}
                {currentPost.image && (
                  <div className="!relative !w-full !overflow-hidden !bg-neutral-100 !rounded-2xl !mb-6">
                    <img
                      src={currentPost.image}
                      alt=""
                      aria-hidden="true"
                      className="!absolute !inset-0 !w-full !h-full !object-cover !scale-110 !blur-2xl !opacity-60 !pointer-events-none"
                    />
                    <img
                      src={currentPost.image}
                      alt={currentPost.title}
                      className="!relative !z-10 !w-full !h-auto !max-h-[380px] sm:!max-h-[420px] !object-contain !mx-auto !block"
                    />
                  </div>
                )}

                {/* Call To Action Banner Below Image */}
                <div className="!w-full !bg-white !rounded-2xl !border !border-[#e2e8f0] !border-l-4 !border-l-[#157347] !p-4 sm:!p-5 !mb-8 sm:!mb-10 !shadow-sm hover:!shadow-md !transition-shadow !flex !flex-col sm:!flex-row !items-start sm:!items-center !justify-between !gap-4">
                  <div className="!flex !items-center !gap-3.5">
                    <div className="!w-10 !h-10 !rounded-xl !bg-[#ecfdf5] !text-[#157347] !flex !items-center !justify-center !shrink-0 !border !border-[#a7f3d0]">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="!w-5 !h-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    </div>
                    <div>
                      <h4 className="!text-[14.5px] sm:!text-[15.5px] !font-bold !text-[#157347] !m-0 !leading-snug">
                        <span className="!font-medium !text-[#157347]">
                          {blogCta?.text || "Travelling for this? Price and offset your journey before you go."}
                        </span>
                      </h4>
                    </div>
                  </div>

                  <Link
                    to={isLoggedIn ? `/${getCta1Prefix(cta1BtnName)}/dashboard` : `/${getCta1Prefix(cta1BtnName)}/login`}
                    className="!inline-flex !items-center !justify-center !gap-2 !px-5 !py-2.5 !rounded-xl !bg-[#157347] hover:!bg-[#115c38] active:!scale-95 !text-white !font-semibold !text-[13.5px] sm:!text-[14px] !no-underline !shadow-sm hover:!shadow-md !transition-all !whitespace-nowrap !shrink-0 !w-full sm:!w-auto"
                  >
                    <span>
                      {isLoggedIn
                        ? (blogCta?.button_name || "Offset my travel")
                        : (cta1BtnName || "Get Started Today")}
                    </span>
                    <FontAwesomeIcon icon={faArrowRight} className="!text-xs" />
                  </Link>
                </div>

                {/* Dynamic Blog Content Section */}
                <article
                  className="!w-full !max-w-full !min-w-0 !overflow-x-hidden !text-[14.5px] sm:!text-[15.5px] !leading-[1.75] !text-[#333333] blog-rendered-body"
                  style={{ maxWidth: "100%", minWidth: 0, overflowX: "hidden" }}
                >
                  {currentPost.htmlContent ? (
                    <div
                      dangerouslySetInnerHTML={{
                        __html: currentPost.htmlContent
                          .replace(/<table(\b[^>]*)>/gi, '<div style="width:100%;max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y;margin:1rem 0;"><table$1>')
                          .replace(/<\/table>/gi, "</table></div>"),
                      }}
                      className="ck-content prose max-w-none !w-full !max-w-full [&_figure.table]:!block [&_figure.table]:!w-full [&_figure.table]:!max-w-full [&_figure.table]:!overflow-x-auto [&_figure.table]:!touch-pan-x [&_table]:!w-full [&_table]:!min-w-[600px] [&_table]:!border-collapse [&_table]:!bg-white [&_th]:!bg-[#f3f4f6] [&_th]:!text-gray-900 [&_th]:!font-semibold [&_th]:!border [&_th]:!border-[#d1d5db] [&_td]:!border [&_td]:!border-[#d1d5db] [&_th]:!whitespace-nowrap [&_td]:!whitespace-nowrap [&_th]:!px-3.5 [&_th]:!py-2.5 [&_td]:!px-3.5 [&_td]:!py-2.5"
                    />
                  ) : (
                    currentPost.content?.map((block, idx) =>
                      renderContentBlock(block, idx)
                    )
                  )}
                </article>

                {/* Author Details Card */}
                {renderAuthorCard()}
              </div>
            </main>

            {/* Right Column: Sticky Category Widget */}
            <aside className="lg:!col-span-4 !w-full lg:!sticky lg:!top-[120px] !space-y-6">
              <div className="!w-full !rounded-[20px]">
                <div className="!flex !items-center !justify-between !mb-5">
                  <h3 className="!text-[18px] sm:!text-[24px] !font-bold !text-neutral-900 !tracking-tight !m-0">
                    <span className="md:!hidden">Other Categories</span>
                    <span className="!hidden md:!inline">Categories</span>
                  </h3>
                  <Link
                    to={basePath}
                    className="!text-[13px] !font-semibold !text-[#0284c7] hover:!text-[#0369a1] !underline !bg-transparent !border-0 !cursor-pointer !p-0"
                  >
                    View All
                  </Link>
                </div>

                {/* Pill Tags Grid */}
                <div className="!flex !flex-wrap !gap-2">
                  {visibleCategories
                    .filter((cat) => cat === "All" || checkCategorySidebarVisibility(cat, categoryObjects))
                    .map((cat) => {
                      const isSelected =
                        cat === "All"
                          ? false
                          : slugify(cat) === currentCategorySlug;

                      return (
                        <button
                          key={cat}
                          onClick={() => handleCategoryClick(cat)}
                          className={`!px-3 !py-1.5 !rounded-xl !text-[12.5px] sm:!text-[13px] !font-medium !transition-all !duration-200 !cursor-pointer !border !shadow-xs ${isSelected
                            ? "!bg-[#2e7d32] !text-white !border-[#2e7d32] !font-semibold !shadow-sm"
                            : "!bg-[#f0f9ff] hover:!bg-[#e0f2fe] !text-[#0369a1] hover:!text-[#075985] !border-[#bae6fd] hover:!border-[#7dd3fc] hover:!-translate-y-0.5"
                            }`}
                          title={`View blogs under ${cat}`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                </div>
              </div>
            </aside>
          </div>
        ) : (
          /* Centered Single Column Layout when Sidebar is turned OFF */
          <div className="max-w-4xl mx-auto w-full">
            <main className="w-full">
              <div className="w-full rounded-[20px] sm:p-[30px]">
                {/* Category Badge & Date (Left Aligned) */}
                <div className="flex items-center justify-start gap-3 mb-3">
                  {currentPost.category && (
                    <Link
                      to={`${basePath}/${currentCategorySlug}`}
                      className="!bg-[#e8f5e9] !text-[#2e7d32] hover:!bg-[#c8e6c9] !no-underline !px-3.5 !py-1 !rounded-full !text-xs !font-bold !tracking-wider !transition-colors"
                    >
                      {currentPost.category}
                    </Link>
                  )}
                  {currentPost.date && (
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500">
                      <FontAwesomeIcon icon={faCalendarAlt} className="text-[#2e7d32] text-xs" />
                      <span>{currentPost.date}</span>
                    </div>
                  )}
                </div>

                {/* Main Blog Title (Left Aligned) */}
                <h1 className="!font-[700] !leading-[1.25] !text-left !text-[var(--color-text)] !my-[var(--spacing-lg)] !text-[1.15rem] xs:!text-[1.25rem] sm:!text-[1.65rem] md:!text-[1.95rem]">
                  {currentPost.title}
                </h1>

                {/* Social Media Share Bar (Exact duplicate of with-sidebar share bar) */}
                <div className="!flex !items-center !gap-1 sm:!gap-0.5 !mb-7 !pb-4 !border-b !border-[#c8e6c9]/50">
                  <span className="!text-[12px] !font-bold !tracking-wider !text-neutral-500 !mr-1">
                    Share :
                  </span>
                  <button
                    onClick={() => handleShare("facebook")}
                    className="!inline-flex !items-center !justify-center !p-1.5 !bg-transparent !text-[#1877f2] hover:!text-[#0d65d9] !border-0 !cursor-pointer !transition-all !shadow-none"
                    title="Share on Facebook"
                    aria-label="Share on Facebook"
                  >
                    <FaFacebookF className="!text-[17px] hover:!scale-115 !transition-transform" />
                  </button>
                  <button
                    onClick={() => handleShare("linkedin")}
                    className="!inline-flex !items-center !justify-center !p-1.5 !bg-transparent !text-[#0a66c2] hover:!text-[#084e96] !border-0 !cursor-pointer !transition-all !shadow-none"
                    title="Share on LinkedIn"
                    aria-label="Share on LinkedIn"
                  >
                    <FaLinkedinIn className="!text-[17px] hover:!scale-115 !transition-transform" />
                  </button>
                  <button
                    onClick={() => handleShare("whatsapp")}
                    className="!inline-flex !items-center !justify-center !p-1.5 !bg-transparent !text-[#25d366] hover:!text-[#1da851] !border-0 !cursor-pointer !transition-all !shadow-none"
                    title="Share on WhatsApp"
                    aria-label="Share on WhatsApp"
                  >
                    <FaWhatsapp className="!text-[19px] hover:!scale-115 !transition-transform" />
                  </button>

                  {/* More Share Options */}
                  <button
                    onClick={() => handleShare("more")}
                    className="!inline-flex !items-center !justify-center !p-1.5 !bg-transparent !text-[#2e7d32] hover:!text-[#1b5e20] !border-0 !cursor-pointer !transition-all !shadow-none"
                    title="More share options"
                    aria-label="More share options"
                  >
                    <FontAwesomeIcon icon={faShareNodes} className="!text-[16.5px] hover:!scale-115 !transition-transform" />
                  </button>
                </div>

                {/* Featured Hero Image */}
                {currentPost.image && (
                  <div className="!relative !w-full !overflow-hidden !bg-neutral-100 !rounded-2xl !mb-6 !shadow-xs">
                    <img
                      src={currentPost.image}
                      alt=""
                      aria-hidden="true"
                      className="!absolute !inset-0 !w-full !h-full !object-cover !scale-110 !blur-2xl !opacity-60 !pointer-events-none"
                    />
                    <img
                      src={currentPost.image}
                      alt={currentPost.title}
                      className="!relative !z-10 !w-full !h-auto !max-h-[460px] sm:!max-h-[500px] !object-contain !mx-auto !block"
                    />
                  </div>
                )}

                {/* Call To Action Banner Below Image */}
                <div className="!w-full !bg-white !rounded-2xl !border !border-[#e2e8f0] !border-l-4 !border-l-[#157347] !p-4 sm:!p-5 !mb-8 sm:!mb-10 !shadow-sm hover:!shadow-md !transition-shadow !flex !flex-col sm:!flex-row !items-start sm:!items-center !justify-between !gap-4">
                  <div className="!flex !items-center !gap-3.5">
                    <div className="!w-10 !h-10 !rounded-xl !bg-[#ecfdf5] !text-[#157347] !flex !items-center !justify-center !shrink-0 !border !border-[#a7f3d0]">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="!w-5 !h-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    </div>
                    <div>
                      <h4 className="!text-[14.5px] sm:!text-[15.5px] !font-bold !text-[#157347] !m-0 !leading-snug">
                        <span className="!font-medium !text-[#157347]">
                          {blogCta?.text || "Travelling for this? Price and offset your journey before you go."}
                        </span>
                      </h4>
                    </div>
                  </div>

                  <Link
                    to={isLoggedIn ? `/${getCta1Prefix(cta1BtnName)}/dashboard` : `/${getCta1Prefix(cta1BtnName)}/login`}
                    className="!inline-flex !items-center !justify-center !gap-2 !px-5 !py-2.5 !rounded-xl !bg-[#157347] hover:!bg-[#115c38] active:!scale-95 !text-white !font-semibold !text-[13.5px] sm:!text-[14px] !no-underline !shadow-sm hover:!shadow-md !transition-all !whitespace-nowrap !shrink-0 !w-full sm:!w-auto"
                  >
                    <span>
                      {isLoggedIn
                        ? (blogCta?.button_name || "Offset my travel")
                        : (cta1BtnName || "Get Started Today")}
                    </span>
                    <FontAwesomeIcon icon={faArrowRight} className="!text-xs" />
                  </Link>
                </div>

                {/* Dynamic Blog Content Section */}
                <article
                  className="!w-full !max-w-full !min-w-0 !overflow-x-hidden !text-[14.5px] sm:!text-[15.5px] !leading-[1.75] !text-[#333333] blog-rendered-body"
                  style={{ maxWidth: "100%", minWidth: 0, overflowX: "hidden" }}
                >
                  {currentPost.htmlContent ? (
                    <div
                      dangerouslySetInnerHTML={{
                        __html: currentPost.htmlContent
                          .replace(/<table(\b[^>]*)>/gi, '<div style="width:100%;max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y;margin:1rem 0;"><table$1>')
                          .replace(/<\/table>/gi, "</table></div>"),
                      }}
                      className="ck-content prose max-w-none !w-full !max-w-full [&_figure.table]:!block [&_figure.table]:!w-full [&_figure.table]:!max-w-full [&_figure.table]:!overflow-x-auto [&_figure.table]:!touch-pan-x [&_table]:!w-full [&_table]:!min-w-[600px] [&_table]:!border-collapse [&_table]:!bg-white [&_th]:!bg-[#f3f4f6] [&_th]:!text-gray-900 [&_th]:!font-semibold [&_th]:!border [&_th]:!border-[#d1d5db] [&_td]:!border [&_td]:!border-[#d1d5db] [&_th]:!whitespace-nowrap [&_td]:!whitespace-nowrap [&_th]:!px-3.5 [&_th]:!py-2.5 [&_td]:!px-3.5 [&_td]:!py-2.5"
                    />
                  ) : (
                    currentPost.content?.map((block, idx) =>
                      renderContentBlock(block, idx)
                    )
                  )}
                </article>

                {/* Author Details Card */}
                {renderAuthorCard()}
              </div>
            </main>
          </div>
        )}

        {/* Related Blogs Section at Bottom */}
        {relatedPosts.length > 0 && (
          <section className="!mt-12 sm:!mt-16 !pt-8 sm:!pt-10 !border-t !border-[#c8e6c9]">
            <div className="!flex !items-center !justify-between !mb-6 sm:!mb-8">
              <div>
                <h2 className="!text-[18px] xs:!text-[20px] sm:!text-[28px] !font-bold !text-neutral-900 !mt-1 !mb-0 !tracking-tight">
                  Related Topic
                </h2>
              </div>
              <Link
                to={basePath}
                className="!inline-flex !items-center !gap-1.5 !text-[11px] sm:!text-xs !font-bold !tracking-wider !text-[#2e7d32] hover:!text-[#1b5e20] !no-underline"
              >
                <span>View All</span>
                <FontAwesomeIcon icon={faArrowRight} className="!text-[9px] sm:!text-[10px]" />
              </Link>
            </div>

            <div className="!grid !grid-cols-1 md:!grid-cols-3 !gap-6 sm:!gap-8">
              {relatedPosts.map((post) => (
                <article
                  key={post.id}
                  onClick={() => handleSelectPost(post)}
                  className="!flex !flex-col !rounded-[20px] !overflow-hidden !border !border-[#c8e6c9]/20 hover:!border-[#2e7d32]/20 hover:-!translate-y-2 !transition-all !duration-300 group !bg-[var(--color-background)] !cursor-pointer"
                  style={{
                    backgroundColor: "var(--color-background, #f8fdf8)",
                    boxShadow: "0 10px 30px rgba(0,0,0,0.04)",
                  }}
                >
                  <div className="!p-3.5 !pb-0">
                    <div className="!relative !w-full !aspect-[16/10] !overflow-hidden !rounded-[16px] !bg-neutral-100 !flex !items-center !justify-center">
                      <img
                        src={post.image}
                        alt=""
                        aria-hidden="true"
                        className="!absolute !inset-0 !w-full !h-full !object-cover !scale-110 !blur-xl !opacity-60 !pointer-events-none"
                        loading="lazy"
                      />
                      <img
                        src={post.image}
                        alt={post.title}
                        className="!relative !z-10 !w-full !h-full !object-contain !transition-transform !duration-400 group-hover:!scale-105"
                        loading="lazy"
                      />
                    </div>
                  </div>

                  <div className="!p-4 sm:!p-5 !flex !flex-col !flex-1">
                    {post.date && (
                      <div className="!flex !items-center !text-[11.5px] !font-medium !text-neutral-500 !mb-2">
                        <span className="!inline-flex !items-center !gap-1.5">
                          <FontAwesomeIcon icon={faCalendarAlt} className="!text-neutral-400 !text-xs" />
                          <span>{post.date}</span>
                        </span>
                      </div>
                    )}

                    <h3 className="!text-[14.5px] xs:!text-[15px] sm:!text-[17px] !font-bold !leading-[1.35] !text-[#333333] group-hover:!text-[#2e7d32] !mb-2 line-clamp-2 !transition-colors">
                      {post.title}
                    </h3>

                    {post.summary && (
                      <p className="!text-[12px] sm:!text-[13px] !leading-relaxed !text-[#666666] !mb-3 sm:!mb-4 line-clamp-2 !flex-1">
                        {post.summary}
                      </p>
                    )}

                    <div className="!pt-3 !border-t !border-[#c8e6c9]/40">
                      <span className="!inline-flex !items-center !gap-1.5 !text-[11px] sm:!text-xs !font-bold !tracking-wider !text-[#2e7d32] group-hover:!translate-x-1 !transition-all">
                        <span>Read More</span>
                        <FontAwesomeIcon icon={faArrowRight} className="!text-[9px] sm:!text-[10px]" />
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Floating Back to Top Button */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="!fixed !bottom-5 !right-5 sm:!bottom-7 sm:!right-7 !w-9 !h-9 sm:!w-11 sm:!h-11 !bg-[#2e7d32] !text-white !shadow-lg !flex !items-center !justify-center !cursor-pointer !z-50 !rounded-full hover:!bg-[#1b5e20] !transition-all !text-xs sm:!text-sm active:!scale-95"
          aria-label="Back to top"
        >
          <FontAwesomeIcon icon={faArrowUp} />
        </button>
      )}
    </div>
  );
};

export default BlogDetail;
