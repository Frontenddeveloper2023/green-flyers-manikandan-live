import React, { useEffect, useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowUp,
  faArrowLeft,
  faArrowRight,
  faShareNodes,
  faCalendarAlt,
  faLink,
  faCheck,
  faSearch,
  faTimes,
} from "@fortawesome/free-solid-svg-icons";
import {
  FaFacebookF,
  FaWhatsapp,
  FaLinkedinIn,
} from "react-icons/fa";
import { getBlogById, getBlogList, categories } from "../../data/blogData";

const BlogDetail = () => {
  const { slug } = useParams();
  const [selectedPostId, setSelectedPostId] = useState(slug || "1");
  const [activeCategoryFilter, setActiveCategoryFilter] = useState("All");
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [copied, setCopied] = useState(false);
  const [categorySearchTerm, setCategorySearchTerm] = useState("");

  const allPosts = useMemo(() => getBlogList(), []);

  // Update selected post if URL slug changes
  useEffect(() => {
    if (slug) {
      setSelectedPostId(slug);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [slug]);

  const currentPost = useMemo(() => {
    return getBlogById(selectedPostId) || allPosts[0];
  }, [selectedPostId, allPosts]);

  useEffect(() => {
    if (currentPost) {
      document.title = `${currentPost.title} | Green Flyers Club`;
    }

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
  }, [currentPost]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const currentUrl = typeof window !== "undefined" ? window.location.href : "";
  const shareTitle = encodeURIComponent(currentPost ? currentPost.title : "");

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(currentUrl);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = currentUrl;
        textArea.style.position = "fixed";
        textArea.style.opacity = "0";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error("Failed to copy link: ", err);
    }
  };

  const handleShare = (platform) => {
    let url = "";
    switch (platform) {
      case "facebook":
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`;
        break;
      case "linkedin":
        url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentUrl)}`;
        break;
      case "whatsapp":
        url = `https://api.whatsapp.com/send?text=${shareTitle}%20${encodeURIComponent(currentUrl)}`;
        break;
      default:
        if (navigator.share) {
          navigator
            .share({
              title: currentPost.title,
              text: currentPost.summary,
              url: currentUrl,
            })
            .catch(() => { });
          return;
        } else {
          handleCopyLink();
          return;
        }
    }
    if (url) {
      window.open(url, "_blank", "noopener,noreferrer,width=600,height=450");
    }
  };

  // Filtered posts for the selected category + optional search term inside category view
  const categoryPosts = useMemo(() => {
    if (activeCategoryFilter === "All") return [];
    const term = categorySearchTerm.toLowerCase().trim();
    return allPosts.filter((p) => {
      const matchCat = p.category === activeCategoryFilter;
      const matchSearch =
        !term ||
        p.title.toLowerCase().includes(term) ||
        p.summary.toLowerCase().includes(term);
      return matchCat && matchSearch;
    });
  }, [activeCategoryFilter, categorySearchTerm, allPosts]);

  // Related posts at the bottom (excluding current post)
  const relatedPosts = useMemo(() => {
    const others = allPosts.filter((p) => String(p.id) !== String(currentPost.id));
    const sameCategory = others.filter((p) => p.category === currentPost.category);
    const pool = sameCategory.length >= 3 ? sameCategory : others;
    return pool.slice(0, 3);
  }, [allPosts, currentPost]);

  // Select a post directly in-place without page redirect
  const handleSelectPost = (postId) => {
    setSelectedPostId(String(postId));
    setActiveCategoryFilter("All");
    setCategorySearchTerm("");
    window.scrollTo({ top: 120, behavior: "smooth" });
  };

  // Select a category to display matching card list directly on the left side
  const handleCategoryClick = (cat) => {
    setCategorySearchTerm("");
    if (cat === "All") {
      setActiveCategoryFilter("All");
    } else {
      setActiveCategoryFilter(cat);
      window.scrollTo({ top: 120, behavior: "smooth" });
    }
  };

  // Dynamic Content Block Renderer (handles paragraphs, tables, videos, and images with fail-safe hide)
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
          <div className="!w-full !overflow-hidden !rounded-2xl !border !border-[#c8e6c9]/50 !bg-neutral-100">
            <img
              src={block.url}
              alt={block.alt || block.caption || "Blog image"}
              className="!w-full !max-h-[460px] !object-cover !rounded-2xl"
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
        <div key={idx} className="!my-8">
          {block.title && (
            <h3 className="!text-[15px] sm:!text-[16px] !font-bold !text-neutral-800 !mb-3">
              {block.title}
            </h3>
          )}
          <div className="!overflow-x-auto !rounded-2xl !border !border-[#c8e6c9] !shadow-sm">
            <table className="!w-full !text-left !border-collapse !bg-white">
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
        </div>
      );
    }

    // Paragraph
    if (!block.text) return null;
    return (
      <p
        key={idx}
        className="!mb-6 sm:!mb-8 !leading-relaxed !text-[#444444]"
      >
        {block.text}
      </p>
    );
  };

  return (
    <div
      className="!w-full !min-h-screen !py-8 !font-sans"
      style={{ backgroundColor: "var(--color-background, #f8fdf8)" }}
    >
      <div className="container">
        {/* Breadcrumb Navigation */}
        <nav
          aria-label="Breadcrumb"
          className="!flex !items-center !gap-2 !text-[13px] !text-neutral-500 !mb-5"
        >
          <Link
            to="/"
            className="!text-neutral-500 hover:!text-[#2e7d32] !no-underline !transition-colors"
          >
            Home
          </Link>
          <span className="!text-neutral-400">/</span>
          <Link
            to="/blog"
            className="!text-neutral-500 hover:!text-[#2e7d32] !no-underline !transition-colors"
          >
            Newsroom
          </Link>
          <span className="!text-neutral-400">/</span>
          {activeCategoryFilter !== "All" ? (
            <>
              <button
                onClick={() => setActiveCategoryFilter("All")}
                className="!text-neutral-500 hover:!text-[#2e7d32] !bg-transparent !border-0 !p-0 !cursor-pointer"
              >
                {currentPost.title}
              </button>
              <span className="!text-neutral-400">/</span>
              <span className="!text-[#2e7d32] !font-semibold">
                Category: {activeCategoryFilter}
              </span>
            </>
          ) : (
            <span className="!text-[#2e7d32] !font-semibold !truncate !max-w-[260px] sm:!max-w-[400px]">
              {currentPost.title}
            </span>
          )}
        </nav>

        {/* Back Link */}
        <div className="!mb-6 !flex !items-center !gap-4">
          <Link
            to="/blog"
            className="!inline-flex !items-center !gap-2 !text-xs !font-bold !uppercase !tracking-wider !text-[#2e7d32] hover:!text-[#1b5e20] !no-underline !transition-colors"
          >
            <FontAwesomeIcon icon={faArrowLeft} />
            <span>Back to All Blogs</span>
          </Link>

         

        </div>

        {/* 2-Column Responsive Layout: Left Article / Category Cards + Right Sticky Categories */}
        <div className="!grid !grid-cols-1 lg:!grid-cols-12 !gap-8 !items-start">
          {/* Left Column: If category clicked -> show category blogs list cards; otherwise show full blog detail */}
          <main className="lg:!col-span-8 !w-full">
            {activeCategoryFilter !== "All" ? (
              /* CATEGORY BLOGS LIST VIEW (In-place on left side) */
              <div
                className="!w-full !rounded-[20px] !p-6 sm:!p-[30px] "
               
              >
                {/* Header & Search Bar for Filtered Category */}
                <div className="!flex !flex-col sm:!flex-row sm:!items-center !justify-between !gap-4 !pb-5 !mb-6 !border-b !border-[#c8e6c9]">
                  <div>
                    <h2 className="!text-[22px] sm:!text-[26px] !font-bold !text-neutral-900 !mt-1 !mb-0">
                      {activeCategoryFilter}
                    </h2>
                  </div>

                  {/* Search Bar inside Category View */}
                  <div className="!relative !w-full sm:!w-72">
                    <span className="!absolute !inset-y-0 !left-0 !flex !items-center !pl-3.5 !pointer-events-none !text-neutral-400">
                      <FontAwesomeIcon icon={faSearch} className="!text-xs !text-[#2e7d32]" />
                    </span>
                    <input
                      type="text"
                      value={categorySearchTerm}
                      onChange={(e) => setCategorySearchTerm(e.target.value)}
                      placeholder={`Search in ${activeCategoryFilter}...`}
                      className="!w-full !pl-9 !pr-8 !py-2 !text-[13px] !bg-white !border !border-[#c8e6c9] !rounded-xl focus:!outline-none focus:!border-[#2e7d32] focus:!ring-1 focus:!ring-[#2e7d32]/30 !transition-all !text-neutral-800 placeholder:!text-neutral-400 !shadow-none"
                    />
                    {categorySearchTerm && (
                      <button
                        onClick={() => setCategorySearchTerm("")}
                        className="!absolute !inset-y-0 !right-0 !flex !items-center !pr-2.5 !text-neutral-400 hover:!text-neutral-700 !cursor-pointer !bg-transparent !border-0"
                        aria-label="Clear search"
                      >
                        <FontAwesomeIcon icon={faTimes} className="!text-xs" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Cards Grid for the Selected Category */}
                {categoryPosts.length === 0 ? (
                  <div className="!py-12 !text-center">
                    <p className="!text-sm !text-neutral-600 !mb-3">
                      No blogs found currently under &quot;{activeCategoryFilter}&quot;.
                    </p>
                    <button
                      onClick={() => setActiveCategoryFilter("All")}
                      className="!text-xs !font-bold !text-[#2e7d32] !uppercase !tracking-wider !bg-transparent !border-0 !cursor-pointer hover:!underline"
                    >
                      Return to Blog
                    </button>
                  </div>
                ) : (
                  <div className="!grid !grid-cols-1 md:!grid-cols-2 !gap-6">
                    {categoryPosts.map((post) => (
                      <article
                        key={post.id}
                        onClick={() => handleSelectPost(post.id)}
                        className="!flex !flex-col !rounded-[20px] !overflow-hidden !border !border-[#c8e6c9]/60 hover:!border-[#2e7d32] hover:-!translate-y-1.5 !transition-all !duration-300 group !bg-white !cursor-pointer"
                        style={{
                          boxShadow: "0 8px 24px rgba(0,0,0,0.06)",
                        }}
                      >
                        <div className="!p-3 !pb-0">
                          <div className="!w-full !aspect-[16/10] !overflow-hidden !rounded-[14px] !bg-neutral-100">
                            <img
                              src={post.image}
                              alt={post.title}
                              className="!w-full !h-full !object-cover !rounded-[14px] !transition-transform !duration-400 group-hover:!scale-105"
                              loading="lazy"
                            />
                          </div>
                        </div>

                        <div className="!p-5 !flex !flex-col !flex-1">
                          <div className="!flex !items-center !justify-between !text-[11px] !font-semibold !text-[#2e7d32] !mb-2">
                            <span className="!bg-[#e8f5e9] !text-[#2e7d32] !px-2.5 !py-0.5 !rounded-full !font-bold">
                              {post.category}
                            </span>
                            <span className="!text-neutral-500">{post.date}</span>
                          </div>

                          <h3 className="!text-[16px] sm:!text-[17px] !font-bold !leading-[1.35] !text-[#333333] group-hover:!text-[#2e7d32] !mb-2.5 line-clamp-2 !transition-colors">
                            {post.title}
                          </h3>

                          <p className="!text-[13px] !leading-relaxed !text-[#666666] !mb-4 line-clamp-3 !flex-1">
                            {post.summary}
                          </p>

                          <div className="!pt-3 !border-t !border-[#c8e6c9]/40 !flex !items-center !justify-between">
                            <span className="!inline-flex !items-center !gap-1.5 !text-xs !font-bold !uppercase !tracking-wider !text-[#2e7d32]">
                              <span>Read Full Article</span>
                              <FontAwesomeIcon icon={faArrowRight} className="!text-[10px]" />
                            </span>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              /* FULL BLOG DETAIL VIEW */
              <div
                className="!w-full !rounded-[20px]  sm:!p-[30px] "
               
              >
                {/* Category Badge & Date */}
                <div className="!flex !items-center !gap-3 !mb-3">
                  {currentPost.category && (
                    <span className="!bg-[#e8f5e9] !text-[#2e7d32] !px-3 !py-1 !rounded-full !text-xs !font-bold !tracking-wider">
                      {currentPost.category}
                    </span>
                  )}
                  <div className="!flex !items-center !gap-1.5 !text-[12px] !font-medium !text-neutral-500">
                    <FontAwesomeIcon icon={faCalendarAlt} className="!text-xs !text-[#2e7d32]" />
                    <span>{currentPost.date}</span>
                  </div>
                </div>

                {/* Main Blog Title */}
                <h1 className="!font-[700] !leading-[1.25] !text-[var(--color-text)] !my-[var(--spacing-lg)] !text-[1.15rem] xs:!text-[1.25rem] sm:!text-[1.85rem] md:!text-[2.2rem]">
                  {currentPost.title}
                </h1>

                {/* Social Media Share Bar */}
                <div className="!flex !flex-wrap !items-center !gap-2 sm:!gap-3 !mb-7 !pb-5 !border-b !border-[#c8e6c9]/50">
                  <span className="!text-[12px] !font-bold !tracking-wider !text-neutral-500 !mr-1">
                    Share :
                  </span>
                  <button
                    onClick={() => handleShare("facebook")}
                    className="!inline-flex !items-center !justify-center !gap-2 !p-2 sm:!px-3 sm:!py-1.5 !w-8 !h-8 sm:!w-auto sm:!h-auto !bg-[#1877f2] hover:!bg-[#1567d3] !text-white !text-[12px] !font-semibold !rounded-lg !border-0 !cursor-pointer !transition-all !shadow-sm"
                    title="Share on Facebook"
                    aria-label="Share on Facebook"
                  >
                    <FaFacebookF className="!text-xs" />
                    <span className="!hidden sm:!inline">Facebook</span>
                  </button>
                  <button
                    onClick={() => handleShare("linkedin")}
                    className="!inline-flex !items-center !justify-center !gap-2 !p-2 sm:!px-3 sm:!py-1.5 !w-8 !h-8 sm:!w-auto sm:!h-auto !bg-[#0a66c2] hover:!bg-[#084e96] !text-white !text-[12px] !font-semibold !rounded-lg !border-0 !cursor-pointer !transition-all !shadow-sm"
                    title="Share on LinkedIn"
                    aria-label="Share on LinkedIn"
                  >
                    <FaLinkedinIn className="!text-xs" />
                    <span className="!hidden sm:!inline">LinkedIn</span>
                  </button>
                  <button
                    onClick={() => handleShare("whatsapp")}
                    className="!inline-flex !items-center !justify-center !gap-2 !p-2 sm:!px-3 sm:!py-1.5 !w-8 !h-8 sm:!w-auto sm:!h-auto !bg-[#25d366] hover:!bg-[#20bd5a] !text-white !text-[12px] !font-semibold !rounded-lg !border-0 !cursor-pointer !transition-all !shadow-sm"
                    title="Share on WhatsApp"
                    aria-label="Share on WhatsApp"
                  >
                    <FaWhatsapp className="!text-sm" />
                    <span className="!hidden sm:!inline">WhatsApp</span>
                  </button>

                  {/* Copy Link Option */}
                  <button
                    onClick={handleCopyLink}
                    className={`!inline-flex !items-center !justify-center !gap-2 !p-2 sm:!px-3 sm:!py-1.5 !w-8 !h-8 sm:!w-auto sm:!h-auto !text-[12px] !font-semibold !rounded-lg !border !cursor-pointer !transition-all !shadow-sm ${copied
                        ? "!bg-[#2e7d32] !border-[#2e7d32] !text-white"
                        : "!bg-white !border-[#c8e6c9] hover:!border-[#2e7d32] !text-neutral-700 hover:!text-[#2e7d32]"
                      }`}
                    title={copied ? "Link Copied!" : "Copy page link"}
                    aria-label="Copy page link"
                  >
                    <FontAwesomeIcon
                      icon={copied ? faCheck : faLink}
                      className={`!text-xs ${copied ? "!text-white" : "!text-[#2e7d32]"}`}
                    />
                    <span className="!hidden sm:!inline">{copied ? "Link Copied!" : "Copy Link"}</span>
                  </button>

                  {/* More Share Options */}
                  <button
                    onClick={() => handleShare("more")}
                    className="!inline-flex !items-center !justify-center !w-8 !h-8 !bg-white !border !border-[#c8e6c9] hover:!border-[#2e7d32] hover:!bg-neutral-50 !text-neutral-600 hover:!text-[#2e7d32] !rounded-lg !cursor-pointer !transition-all !shadow-sm"
                    title="More share options"
                    aria-label="More share options"
                  >
                    <FontAwesomeIcon icon={faShareNodes} className="!text-xs" />
                  </button>
                </div>

                {/* Featured Hero Image */}
                <div className="!w-full !max-h-[380px] sm:!max-h-[420px] !overflow-hidden !bg-neutral-100 !rounded-2xl !mb-8">
                  <img
                    src={currentPost.image}
                    alt={currentPost.title}
                    className="!w-full !h-[260px] sm:!h-[360px] md:!h-[400px] !object-cover !rounded-2xl"
                  />
                </div>

                {/* Dynamic Blog Content Section (Paragraphs, Tables, Videos, Images) */}
                <article className="!text-[16px] sm:!text-[17px] !leading-[1.9] !text-[#333333]">
                  {currentPost.content?.map((block, idx) =>
                    renderContentBlock(block, idx)
                  )}
                </article>
              </div>
            )}
          </main>

          {/* Right Column: Sticky Category Widget */}
          <aside className="lg:!col-span-4 !w-full lg:!sticky lg:!top-[20px] !space-y-6">
            <div className="!w-full !rounded-[20px] ">
              {/* Categories Header */}
              <div className="!flex !items-center !justify-between !mb-5">
                <h3 className="!text-[22px] sm:!text-[24px] !font-bold !text-neutral-900 !tracking-tight !m-0">
                  Categories
                </h3>
                {activeCategoryFilter !== "All" && (
                  <button
                    onClick={() => {
                      setActiveCategoryFilter("All");
                      setCategorySearchTerm("");
                    }}
                    className="!text-[13px] !font-semibold !text-[#0284c7] hover:!text-[#0369a1] !underline !bg-transparent !border-0 !cursor-pointer !p-0"
                  >
                    Back to Blog
                  </button>
                )}
              </div>

              {/* Pill Tags Grid: Click category -> updates left side cards without redirect */}
              <div className="!flex !flex-wrap !gap-2">
                {categories.map((cat) => {
                  const isSelected =
                    activeCategoryFilter === "All"
                      ? cat === "All"
                      : activeCategoryFilter === cat;

                  return (
                    <button
                      key={cat}
                      onClick={() => handleCategoryClick(cat)}
                      className={`!px-3 !py-1.5 !rounded-xl !text-[12.5px] sm:!text-[13px] !font-medium !transition-all !duration-200 !cursor-pointer !border !shadow-xs ${
                        isSelected
                          ? "!bg-[#2e7d32] !text-white !border-[#2e7d32] !font-semibold !shadow-sm"
                          : "!bg-[#f0f9ff] hover:!bg-[#e0f2fe] !text-[#0369a1] hover:!text-[#075985] !border-[#bae6fd] hover:!border-[#7dd3fc] hover:!-translate-y-0.5"
                      }`}
                      title={`Click to view ${cat} blogs on the left side`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>

        {/* Related Blogs Section at Bottom */}
        <section className="!mt-12 sm:!mt-16 !pt-8 sm:!pt-10 !border-t !border-[#c8e6c9]">
          <div className="!flex !items-center !justify-between !mb-6 sm:!mb-8">
            <div>
              <h2 className="!text-[18px] xs:!text-[20px] sm:!text-[28px] !font-bold !text-neutral-900 !mt-1 !mb-0 !tracking-tight">
                Related News
              </h2>
            </div>
            <Link
              to="/blog"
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
                onClick={() => handleSelectPost(post.id)}
                className="!flex !flex-col !rounded-[20px] !overflow-hidden !border !border-transparent hover:!border-[#2e7d32] hover:-!translate-y-2 !transition-all !duration-300 group !bg-[var(--color-background)] !cursor-pointer"
                style={{
                  backgroundColor: "var(--color-background, #f8fdf8)",
                  boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
                }}
              >
                <div className="!p-3.5 !pb-0">
                  <div className="!w-full !aspect-[16/10] !overflow-hidden !rounded-[16px] !bg-neutral-100 !block">
                    <img
                      src={post.image}
                      alt={post.title}
                      className="!w-full !h-full !object-cover !rounded-[16px] !transition-transform !duration-400 group-hover:!scale-105"
                      loading="lazy"
                    />
                  </div>
                </div>

                <div className="!p-4 sm:!p-5 !flex !flex-col !flex-1">
                  <div className="!flex !items-center !justify-between !text-[10.5px] sm:!text-[11px] !font-semibold !text-[#2e7d32] !mb-2">
                    <span className="!bg-[#e8f5e9] !text-[#2e7d32] !px-2.5 !py-0.5 !rounded-full !font-bold">
                      {post.category}
                    </span>
                    <span className="!text-neutral-500">{post.date}</span>
                  </div>

                  <h3 className="!text-[14.5px] xs:!text-[15px] sm:!text-[17px] !font-bold !leading-[1.35] !text-[#333333] group-hover:!text-[#2e7d32] !mb-2 line-clamp-2 !transition-colors">
                    {post.title}
                  </h3>

                  <p className="!text-[12px] sm:!text-[13px] !leading-relaxed !text-[#666666] !mb-3 sm:!mb-4 line-clamp-2 !flex-1">
                    {post.summary}
                  </p>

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
