import React, { useEffect, useState, useMemo } from "react";
import { Link, useParams, useNavigate, useSearchParams } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowUp,
  faArrowRight,
  faSearch,
  faTimes,
  faChevronLeft,
  faChevronRight,
  faLayerGroup,
  faCalendarAlt,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import {
  useGetGreenSkiesHeaderQuery,
  useGetPaginatedBlogsQuery,
  useGetBlogsQuery,
  useGetCategoriesQuery,
  DEFAULT_BLOG_PAGE_LIMIT,
  DEFAULT_HEADER_CONFIG,
} from "../../Redux/blogApi";
import { slugify, matchBySlug } from "../../utils/slugHelper";
import ErrorPage from "../../components/ErrorPage/ErrorPage";

const BlogList = () => {
  const { categorySlug } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchParam = searchParams.get("search");

  const postsPerPage = DEFAULT_BLOG_PAGE_LIMIT;
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState(searchParam || "");
  const [debouncedSearch, setDebouncedSearch] = useState(searchParam || "");

  // Debounce search input so typing doesn't spam the API
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const liveQueryOpts = {
    pollingInterval: 15000,
    skipPollingIfUnfocused: true,
    refetchOnFocus: true,
    refetchOnMountOrArgChange: true,
  };

  const { data: headerData } = useGetGreenSkiesHeaderQuery(undefined, liveQueryOpts);
  const { data: backendCats, isLoading: catsLoading } = useGetCategoriesQuery(undefined, liveQueryOpts);
  // Shared live-synced full blog list so empty categories (0 active blogs) stay hidden even when paginated
  const { data: allBlogsList } = useGetBlogsQuery(undefined, liveQueryOpts);

  const headerConfig = headerData || DEFAULT_HEADER_CONFIG;

  const activeCategoryObjects = useMemo(() => {
    if (!Array.isArray(backendCats)) return [];
    return [...backendCats]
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
  }, [backendCats]);

  const allCategories = useMemo(() => {
    if (activeCategoryObjects.length === 0) return ["All"];
    const stringCats = activeCategoryObjects.map((c) =>
      typeof c === "object" && c !== null ? c.name || c.category : String(c)
    );
    return stringCats.includes("All") ? stringCats : ["All", ...stringCats];
  }, [activeCategoryObjects]);

  // Resolve selected category from route param /greenskies/:categorySlug
  const selectedCategory = useMemo(() => {
    if (!categorySlug) return "All";
    const found = matchBySlug(allCategories, categorySlug);
    return found || categorySlug;
  }, [categorySlug, allCategories]);

  const selectedCategoryId = useMemo(() => {
    if (!categorySlug || selectedCategory === "All") return undefined;
    const match = activeCategoryObjects.find((c) => {
      if (typeof c !== "object" || !c) return false;
      const name = c.name || c.category || "";
      return (
        name.toLowerCase().trim() === String(selectedCategory).toLowerCase().trim() ||
        slugify(name) === String(categorySlug).toLowerCase().trim()
      );
    });
    return match?.id;
  }, [categorySlug, selectedCategory, activeCategoryObjects]);

  // Detect invalid / non-existent category slug in URL (e.g. /greenskies/sss)
  const isInvalidCategory = useMemo(() => {
    if (!categorySlug || catsLoading) return false;
    if (String(categorySlug).toLowerCase().trim() === "all") return false;
    return !matchBySlug(allCategories, categorySlug);
  }, [categorySlug, catsLoading, allCategories]);

  // Paginated blogs query (cached 1 hour per page/limit/search/category)
  const { data: paginatedData, isLoading: blogsLoading } = useGetPaginatedBlogsQuery(
    {
      page: currentPage,
      limit: postsPerPage,
      search: debouncedSearch,
      category: categorySlug ? categorySlug : "all",
      category_id: selectedCategoryId,
    },
    {
      skip: isInvalidCategory || (Boolean(categorySlug) && catsLoading),
      ...liveQueryOpts,
    }
  );

  const serverPagination = paginatedData?.pagination || null;
  const hasServerPagination = Boolean(paginatedData?.hasServerPagination);
  const allPosts = useMemo(
    () => (Array.isArray(paginatedData?.blogs) ? paginatedData.blogs : []),
    [paginatedData]
  );
  const loading = blogsLoading || catsLoading;

  // Filter active posts & sort by last updated (newest first) — ignores sort_order on public blog list
  const activePosts = useMemo(() => {
    const getLastUpdatedTime = (post) => {
      const raw =
        post?.updated_at ||
        post?.updatedAt ||
        post?.created_at ||
        post?.createdAt ||
        post?.date;
      if (!raw) return 0;
      const parsed = new Date(raw).getTime();
      return Number.isNaN(parsed) ? 0 : parsed;
    };

    return allPosts
      .filter((post) => {
        if (post.isActive !== undefined && post.isActive !== null) {
          return Boolean(post.isActive);
        }
        if (post.status) {
          return String(post.status).toLowerCase() === "active";
        }
        return true;
      })
      .sort((a, b) => {
        const diff = getLastUpdatedTime(b) - getLastUpdatedTime(a);
        if (diff !== 0) return diff;
        return Number(b.id || 0) - Number(a.id || 0);
      });
  }, [allPosts]);

  // Hide categories that have 0 active blogs
  const visibleCategories = useMemo(() => {
    const activeAllBlogs = (Array.isArray(allBlogsList) ? allBlogsList : []).filter((p) => {
      if (p.isActive !== undefined && p.isActive !== null) return Boolean(p.isActive);
      if (p.status) return String(p.status).toLowerCase() === "active";
      return true;
    });

    return allCategories.filter((cat) => {
      const catName = typeof cat === "object" && cat !== null ? (cat.name || cat.category || "") : String(cat || "");
      if (!catName) return false;
      if (catName === "All") return true;

      // Prefer backend count if provided on the category object
      const catObj = activeCategoryObjects.find((c) => {
        const name = typeof c === "object" && c !== null ? (c.name || c.category || "") : String(c || "");
        return name.toLowerCase().trim() === catName.toLowerCase().trim();
      });
      if (catObj && typeof catObj === "object") {
        const count =
          catObj.blog_count ??
          catObj.blogs_count ??
          catObj.posts_count ??
          catObj.count;
        if (count !== undefined && count !== null) {
          return Number(count) > 0;
        }
      }

      // Fallback: check against cached active blogs list (wait until loaded so tabs don't flash)
      if (!Array.isArray(allBlogsList)) return false;
      return activeAllBlogs.some((p) => {
        const pCat = typeof p.category === "object" && p.category !== null ? (p.category.name || p.category.category || "") : String(p.category || "");
        return pCat.toLowerCase().trim() === catName.toLowerCase().trim();
      });
    }).map((c) => (typeof c === "object" && c !== null ? c.name || c.category || "" : String(c)));
  }, [allCategories, activeCategoryObjects, allBlogsList]);

  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isMobileCategoryDrawerOpen, setIsMobileCategoryDrawerOpen] = useState(false);

  // Current base path configured by admin (e.g. "/greenskies" or custom path)
  const basePath = useMemo(() => {
    let p = headerConfig?.pageUrl?.trim() || "/greenskies";
    return p.startsWith("/") ? p : `/${p}`;
  }, [headerConfig]);

  // Handle category navigation with clean SEO URLs: /{basePath} or /{basePath}/:categorySlug
  const handleSelectCategory = (cat) => {
    setCurrentPage(1);
    if (!cat || cat === "All") {
      navigate(searchTerm ? `${basePath}?search=${encodeURIComponent(searchTerm)}` : basePath);
    } else {
      const catSlug = slugify(cat);
      navigate(searchTerm ? `${basePath}/${catSlug}?search=${encodeURIComponent(searchTerm)}` : `${basePath}/${catSlug}`);
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.title = selectedCategory !== "All"
      ? `${selectedCategory} | ${headerConfig.title || "Green Skies Newsroom"}`
      : `${headerConfig.title || "Green Skies Newsroom"} | Green Flyers Club`;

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
  }, [selectedCategory, headerConfig]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory]);

  // Use server-side pagination when backend returns `pagination`; fallback to client-side slice otherwise
  const filteredPosts = useMemo(() => {
    if (hasServerPagination) return activePosts;
    return activePosts.filter((post) => {
      const matchesCategory =
        selectedCategory === "All" ||
        (post.category && post.category.toLowerCase().trim() === selectedCategory.toLowerCase().trim());
      const term = debouncedSearch.toLowerCase().trim();
      const matchesSearch =
        !term ||
        (post.title && post.title.toLowerCase().includes(term)) ||
        (post.meta_keywords && post.meta_keywords.toLowerCase().includes(term));
      return matchesCategory && matchesSearch;
    });
  }, [hasServerPagination, debouncedSearch, selectedCategory, activePosts]);

  const totalPages = hasServerPagination
    ? Number(serverPagination?.last_page || 1)
    : Math.ceil(filteredPosts.length / postsPerPage);

  const paginatedPosts = useMemo(() => {
    if (hasServerPagination) return activePosts;
    const startIndex = (currentPage - 1) * postsPerPage;
    return filteredPosts.slice(startIndex, startIndex + postsPerPage);
  }, [hasServerPagination, activePosts, filteredPosts, currentPage, postsPerPage]);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 120, behavior: "smooth" });
  };

  if (isInvalidCategory) {
    return (
      <ErrorPage
        isNotFound
        redirectTo={basePath}
        redirectLabel={`Go to ${(headerConfig.title || "Green Skies").replace(/\s*newsroom\s*$/i, "").trim() || "Green Skies"}`}
      />
    );
  }

  return (
    <div
      className="!w-full !bg-gray-100/30 !min-h-screen !py-8  !font-sans"
    >
      {/* Standard Home Page Container (aligns exactly with Header, Hero, and Sections) */}
      <div className="container">
        {/* Breadcrumb Navigation: Home / Green Skies Newsroom / Category */}
        <nav
          aria-label="Breadcrumb"
          className="!flex !items-center !flex-wrap !gap-2 !text-[13px] !text-neutral-500 !mb-5"
        >
          <Link
            to="/"
            className="!text-neutral-500 hover:!text-[#2e7d32] !no-underline !transition-colors"
          >
            Home
          </Link>
          <span className="!text-neutral-400">/</span>
          {selectedCategory === "All" ? (
            <span className="!text-[#2e7d32] !font-semibold">
              {headerConfig.title || "Green Skies Newsroom"}
            </span>
          ) : (
            <>
              <Link
                to={basePath}
                className="!text-neutral-500 hover:!text-[#2e7d32] !no-underline !transition-colors"
              >
                {headerConfig.title || "Green Skies Newsroom"}
              </Link>
              <span className="!text-neutral-400">/</span>
              <span className="!text-[#2e7d32] !font-semibold">
                {selectedCategory}
              </span>
            </>
          )}
        </nav>

        {/* Section Header: Left Title + Right Search Bar Directly Beside It */}
        <div
          className="!flex !flex-col md:!flex-row md:!items-center !justify-between !gap-4 md:!gap-6 !pb-4 "
          style={{ borderColor: "#c8e6c9" }}
        >
          {/* Section Heading with Left Image */}
          <div className="!flex !items-center  !shrink-0">
            <h1 className="!text-[18px] xs:!text-[20px] sm:!text-[32px] !font-bold !tracking-tight !m-0 !leading-none !bg-gradient-to-r !from-[#2e7d32] !to-[#1565c0] !bg-clip-text !text-transparent">
              {headerConfig.title || "Green Skies Newsroom"}
            </h1>
          </div>

          {/* Search Blogs Input + Mobile Category Dropdown on Same Line */}
          <div className="!flex !items-center !gap-2 !w-full md:!w-auto md:!ml-auto">
            <div className="!relative !flex-1 md:!w-[260px] lg:!w-[280px]">
              <span className="!absolute !inset-y-0 !left-0 !flex !items-center !pl-3 !pointer-events-none !text-neutral-400">
                <FontAwesomeIcon icon={faSearch} className="!text-xs !text-[#2e7d32]" />
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearchTerm(val);
                  setSearchParams(val ? { search: val } : {});
                }}
                placeholder="Search news..."
                className="!w-full !pl-8 !pr-8 !py-1.5 !text-[13px] !bg-white !border !border-[#c8e6c9] !rounded-xl focus:!outline-none focus:!border-[#2e7d32] focus:!ring-1 focus:!ring-[#2e7d32]/30 !transition-all !text-neutral-800 placeholder:!text-neutral-400 !shadow-none"
              />
              {searchTerm && (
                <button
                  onClick={() => {
                    setSearchTerm("");
                    setSearchParams({});
                  }}
                  className="!absolute !inset-y-0 !right-0 !flex !items-center !pr-2.5 !text-neutral-400 hover:!text-neutral-700 !cursor-pointer !bg-transparent !border-0"
                  aria-label="Clear search"
                >
                  <FontAwesomeIcon icon={faTimes} className="!text-xs" />
                </button>
              )}
            </div>

            {/* Mobile ONLY: Category Dropdown on Same Line */}
            <select
              value={selectedCategory}
              onChange={(e) => handleSelectCategory(e.target.value)}
              aria-label="Select blog category"
              className="md:!hidden !w-[145px] xs:!w-[165px] !shrink-0 !py-1.5 !px-2.5 !text-[13px] !font-medium !bg-white !border !border-[#c8e6c9] !rounded-xl !text-[#0369a1] focus:!outline-none focus:!border-[#2e7d32] !cursor-pointer"
            >
              {visibleCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "All" ? "Select Category" : cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Selection: Desktop/Tablet (md+) Pills */}
        <div className="!relative mb-3  !w-full !flex !justify-start">
          {/* Desktop/Tablet (md+) Left-aligned Category Pills */}
          <div className="!hidden md:!flex !items-center !gap-2 sm:!gap-2.5 !flex-wrap !justify-start !max-w-full">
            {visibleCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => handleSelectCategory(cat)}
                className={`!px-3.5 sm:!px-4 !py-1.5 sm:!py-2 !rounded-xl !text-[13px] sm:!text-[14px] !font-medium !whitespace-nowrap !transition-all !cursor-pointer !border ${selectedCategory === cat
                    ? "!bg-[#2e7d32] !text-white !border-[#2e7d32] !font-semibold !shadow-sm"
                    : "!bg-transparent hover:!bg-[#f0f9ff] !text-[#0369a1] hover:!text-[#075985] !border-[#bae6fd]/80 hover:!border-[#7dd3fc]"
                  }`}
              >
                <span>{cat}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Mobile ONLY: Sticky Category Icon Button on Left Edge */}
        {/* <div className="md:!hidden !fixed !left-0 !top-[50%] !-translate-y-1/2 !z-[9990]">
          <button
            onClick={() => setIsMobileCategoryDrawerOpen(true)}
            className="!flex !items-center !justify-center !bg-[#2e7d32] hover:!bg-[#1b5e20] !text-white !p-1 !rounded-r-2xl !border-0 !cursor-pointer !transition-transform active:!scale-95"
            style={{
              boxShadow: "3px 0 14px rgba(46, 125, 50, 0.4)",
            }}
            aria-label="Open Categories Drawer"
            title="View All Categories"
          >
            <span className="!w-7 !h-7 !bg-white !rounded-full !flex !items-center !justify-center !text-[#2e7d32] !shadow-xs">
              <FontAwesomeIcon icon={faLayerGroup} className="!text-[14px]" />
            </span>
          </button>
        </div> */}

        {/* Mobile Sticky Left Drawer for All Categories */}
        {isMobileCategoryDrawerOpen && (
          <div className="md:!hidden !fixed !inset-0 !z-[9999] !flex">
            {/* Backdrop */}
            <div
              className="!fixed !inset-0 !bg-black/50 !backdrop-blur-xs !transition-opacity"
              onClick={() => setIsMobileCategoryDrawerOpen(false)}
            />

            {/* Left-side Drawer Panel */}
            <div className="!relative !w-[82%] !max-w-[320px] !h-full !bg-white !shadow-2xl !z-10 !flex !flex-col !animate-in !slide-in-from-left !duration-300">
              {/* Drawer Header */}
              <div className="!flex !items-center !justify-between !px-5 !py-4 !border-b !border-[#c8e6c9]/60 !bg-[#f8fdf8]">
                <div className="!flex !items-center !gap-2">
                  <h3 className="!text-[16px] !font-bold !text-[#2e7d32] !m-0 !tracking-tight">
                    All Categories
                  </h3>
                  <span className="!text-[11px] !bg-[#e8f5e9] !text-[#2e7d32] !px-2 !py-0.5 !rounded-full !font-semibold">
                    {visibleCategories.length}
                  </span>
                </div>
                <button
                  onClick={() => setIsMobileCategoryDrawerOpen(false)}
                  className="!w-8 !h-8 !rounded-full !bg-white hover:!bg-neutral-100 !text-neutral-600 !flex !items-center !justify-center !border !border-neutral-200 !cursor-pointer !transition-colors"
                  aria-label="Close categories drawer"
                >
                  <FontAwesomeIcon icon={faTimes} className="!text-xs" />
                </button>
              </div>

              {/* Drawer Categories List with Scroll */}
              <div className="!flex-1 !overflow-y-auto !p-4 !space-y-1.5 no-scrollbar">
                {visibleCategories.map((cat) => {
                  const isSelected = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => {
                        handleSelectCategory(cat);
                        setIsMobileCategoryDrawerOpen(false);
                      }}
                      className={`!w-full !flex !items-center !justify-between !px-3.5 !py-2.5 !rounded-xl !text-[13px] !font-medium !transition-all !cursor-pointer !border !text-left ${isSelected
                          ? "!bg-[#2e7d32] !text-white !border-[#2e7d32] !font-semibold !shadow-sm"
                          : "!bg-[#f0f9ff]/60 hover:!bg-[#f0f9ff] !text-[#0369a1] !border-[#bae6fd]/50"
                        }`}
                    >
                      <span>{cat}</span>
                      {isSelected && (
                        <span className="!w-2 !h-2 !rounded-full !bg-white" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Drawer Footer */}
              <div className="!p-4 !border-t !border-[#c8e6c9]/40 !bg-[#f8fdf8]">
                <button
                  onClick={() => {
                    handleSelectCategory("All");
                    setIsMobileCategoryDrawerOpen(false);
                  }}
                  className="!w-full !py-2 !text-[13px] !font-semibold !text-neutral-600 hover:!text-[#2e7d32] !bg-white !border !border-[#c8e6c9] !rounded-xl !cursor-pointer"
                >
                  Clear & View All
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Full-width Blog Grid */}
        <main className="!w-full">
          {loading ? (
            <div className="!py-20 !flex !flex-col !items-center !justify-center !gap-3 !text-[#2e7d32]">
              <FontAwesomeIcon icon={faSpinner} spin className="!text-3xl" />
              <p className="!text-sm !font-medium !text-neutral-600 !m-0">Loading news...</p>
            </div>
          ) : filteredPosts.length === 0 ? (
            <div
              className="!py-16 !text-center !rounded-[20px] !border !p-8 !bg-[var(--color-background)]"
              style={{
                backgroundColor: "var(--color-background, #f8fdf8)",
                borderColor: "var(--color-border, #c8e6c9)",
                boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
              }}
            >
              <p className="!text-base !font-semibold !text-neutral-700 !mb-2">
                No News found in this category matching your search.
              </p>
              <p className="!text-sm !font-medium !text-[#2e7d32] !m-0">
                Please visit again
              </p>
            </div>
          ) : (
            <>
              {/* Blog Post Grid: Exactly matching standard layout & rounded corners */}
              <div className="!grid !grid-cols-1 md:!grid-cols-2 lg:!grid-cols-3 !gap-8">
                {paginatedPosts.map((post) => {
                  const catSlug = slugify(post.category || "general");
                  const titleSlug = slugify(post.title || post.id);
                  const blogPath = `${basePath}/${catSlug}/${titleSlug}`;

                  return (
                    <article
                      key={post.id}
                      className="!flex !flex-col !rounded-[20px] !overflow-hidden !border !border-[#c8e6c9]/20 hover:!border-[#2e7d32]/20 hover:-!translate-y-2 !transition-all !duration-300 group !bg-[var(--color-background)]"
                      style={{
                        backgroundColor: "var(--color-background, #dffcdfff)",
                        boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
                      }}
                    >
                      {/* Image Thumbnail with Rounded Corners matching site */}
                      <div className="!p-4 !pb-0">
                        <Link
                          to={blogPath}
                          className="!relative !w-full !aspect-[16/10] !overflow-hidden !rounded-[16px] !bg-neutral-100 !flex !items-center !justify-center"
                        >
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
                        </Link>
                      </div>

                      {/* Card Content - matches HowItWorks padding (30px) */}
                      <div className="!p-[30px] !pt-5 !flex !flex-col !flex-1">
                        {/* Category Badge & Date */}
                        <div className="!flex !items-center !justify-between !text-[11px] !font-semibold !text-[#2e7d32] !mb-2.5">
                          {post.category && (
                            <span className="!bg-[#e8f5e9] !text-[#2e7d32] !px-2.5 !py-0.5 !rounded-full !font-bold">
                              {post.category}
                            </span>
                          )}
                          {post.date && (
                            <div className="!flex !items-center !gap-1.5 !text-neutral-500 !normal-case">
                              <FontAwesomeIcon icon={faCalendarAlt} className="!text-[10px] !text-neutral-400" />
                              <span>{post.date}</span>
                            </div>
                          )}
                        </div>

                        {/* Blog Title: Exact match with HowItWorks .step-title (1.5rem / 24px, #333, bold) */}
                        <h2 className="!text-[0.95rem] xs:!text-[1.05rem] sm:!text-[1.25rem] !font-[700] !leading-[1.3] !text-[#333333] !mb-4 !tracking-tight !flex-1">
                          <Link
                            to={blogPath}
                            className="!text-[#333333]/90 hover:!text-[#2e7d32] !no-underline !transition-colors"
                          >
                            {post.title}
                          </Link>
                        </h2>

                        {/* Read More Link */}
                        <div className="!pt-3 !border-t !border-[#c8e6c9]/40">
                          <Link
                            to={blogPath}
                            className="!inline-flex !items-center !gap-1.5 !text-xs !font-bold  !tracking-wider !text-[#2e7d32] hover:!text-[#1b5e20] group-hover:!translate-x-1 !transition-all !no-underline"
                          >
                            <span>Read More</span>
                            <FontAwesomeIcon
                              icon={faArrowRight}
                              className="!text-[10px]"
                            />
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="!flex !items-center !justify-center !gap-2 !mt-14 !pt-8 !border-t !border-[#c8e6c9]">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="!inline-flex !items-center !justify-center !w-10 !h-10 !border !border-[#c8e6c9] !text-neutral-600 hover:!border-[#2e7d32] hover:!text-[#2e7d32] disabled:!opacity-30 disabled:!cursor-not-allowed disabled:hover:!border-[#c8e6c9] disabled:hover:!text-neutral-600 !rounded-xl !bg-white !transition-colors !cursor-pointer !text-xs !shadow-sm"
                    aria-label="Previous Page"
                  >
                    <FontAwesomeIcon icon={faChevronLeft} />
                  </button>

                  {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                    (page) => (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`!inline-flex !items-center !justify-center !w-10 !h-10 !text-xs !font-bold !transition-all !cursor-pointer !rounded-xl !border !shadow-sm ${currentPage === page
                          ? "!bg-[#2e7d32] !text-white !border-[#2e7d32]"
                          : "!bg-white !text-neutral-700 !border-[#c8e6c9] hover:!border-[#2e7d32] hover:!text-[#2e7d32]"
                          }`}
                      >
                        {page}
                      </button>
                    )
                  )}

                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="!inline-flex !items-center !justify-center !w-10 !h-10 !border !border-[#c8e6c9] !text-neutral-600 hover:!border-[#2e7d32] hover:!text-[#2e7d32] disabled:!opacity-30 disabled:!cursor-not-allowed disabled:hover:!border-[#c8e6c9] disabled:hover:!text-neutral-600 !rounded-xl !bg-white !transition-colors !cursor-pointer !text-xs !shadow-sm"
                    aria-label="Next Page"
                  >
                    <FontAwesomeIcon icon={faChevronRight} />
                  </button>
                </div>
              )}
            </>
          )}
        </main>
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

export default BlogList;
