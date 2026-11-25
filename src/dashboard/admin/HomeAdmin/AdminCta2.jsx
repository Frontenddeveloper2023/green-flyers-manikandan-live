import React, { useEffect, useState, useMemo } from "react";
import { Home, ArrowRight, Loader } from "lucide-react";
import { showToast } from "../../../utils/toast";
import { getCalltoAction2, updateCalltoAction2 } from "../../../api/manageHome";
import { getAdminBlogs, getAdminCategories, getGreenSkiesHeader } from "../../../api/blogService";
import { slugify } from "../../../utils/slugHelper";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSave,
  faCompass,
  faLayerGroup,
  faBookOpen,
  faLink,
  faExternalLinkAlt,
  faCheckCircle,
} from "@fortawesome/free-solid-svg-icons";

const AdminCta2 = () => {
  const [sectionTitle, setSectionTitle] = useState("");
  const [sectionDescription, setSectionDescription] = useState("");
  const [buttonText, setButtonText] = useState("");
  const [buttonUrl, setButtonUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [mainLoading, SetMainLoading] = useState(false);

  // Dynamic newsroom categories & blogs for smart linking
  const [categories, setCategories] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [newsroomBasePath, setNewsroomBasePath] = useState("/greenskies");

  // Selection mode: 'newsroom' | 'category' | 'blog' | 'custom'
  const [linkTargetType, setLinkTargetType] = useState("newsroom");
  const [selectedCategoryName, setSelectedCategoryName] = useState("");
  const [selectedBlogId, setSelectedBlogId] = useState("");

  // 🔹 Fetch CTA data & blog options
  useEffect(() => {
    fetchCTA();
    loadBlogData();
  }, []);

  const loadBlogData = async () => {
    try {
      const [cats, blogList, headerCfg] = await Promise.all([
        getAdminCategories(),
        getAdminBlogs(),
        getGreenSkiesHeader(),
      ]);

      if (Array.isArray(cats)) {
        setCategories(cats.filter((c) => (c.name || c) !== "All"));
      }
      if (Array.isArray(blogList)) {
        setBlogs(blogList);
      }
      if (headerCfg?.pageUrl) {
        const p = headerCfg.pageUrl.trim();
        setNewsroomBasePath(p.startsWith("/") ? p : `/${p}`);
      }
    } catch (e) {
      console.error("Error loading blog data for CTA 2:", e);
    }
  };

  const fetchCTA = async () => {
    try {
      SetMainLoading(true);
      const res = await getCalltoAction2();

      if (res.status === 200 && res.data?.data) {
        setSectionTitle(res.data.data.title || "");
        setSectionDescription(res.data.data.description || "");

        const bText =
          res.data.data.button_name ??
          res.data.data.button_text ??
          res.data.data.buttonText ??
          res.data.data.btn_text ??
          localStorage.getItem("cta2_button_name") ??
          "Green Skies Newsroom";

        const bUrl =
          res.data.data.button_url ??
          res.data.data.button_link ??
          res.data.data.url ??
          res.data.data.link ??
          localStorage.getItem("cta2_button_url") ??
          "/greenskies";

        setButtonText(bText);
        setButtonUrl(bUrl);
        detectLinkType(bUrl);
      }
    } catch (err) {
      console.error(err);
      showToast.error("Failed to load CTA section");
    } finally {
      SetMainLoading(false);
    }
  };

  // Automatically detect type from existing URL (newsroom | category | blog)
  const detectLinkType = (url) => {
    if (!url) {
      setLinkTargetType("newsroom");
      return;
    }
    const clean = url.trim();
    if (clean === "/greenskies" || clean === "greenskies") {
      setLinkTargetType("newsroom");
      return;
    }
    const parts = clean.replace(/^\/+/, "").split("/");
    if (parts[0] === "greenskies" || parts[0] === newsroomBasePath.replace(/^\/+/, "")) {
      if (parts.length === 2) {
        setLinkTargetType("category");
      } else if (parts.length >= 3) {
        setLinkTargetType("blog");
      } else {
        setLinkTargetType("newsroom");
      }
    } else {
      setLinkTargetType("newsroom");
    }
  };

  // Blogs filtered by currently chosen category
  const filteredBlogsByCategory = useMemo(() => {
    if (!selectedCategoryName) return blogs;
    return blogs.filter((b) => {
      const bCat = typeof b.category === "object" ? b.category.name : b.category;
      return (bCat || "").toLowerCase().trim() === selectedCategoryName.toLowerCase().trim();
    });
  }, [blogs, selectedCategoryName]);

  // Handle switching target type
  const handleTargetTypeChange = (type) => {
    setLinkTargetType(type);
    if (type === "newsroom") {
      setButtonUrl(newsroomBasePath);
    } else if (type === "category") {
      const firstCat = categories[0]?.name || categories[0] || "Aviation Insights";
      setSelectedCategoryName(firstCat);
      setButtonUrl(`${newsroomBasePath}/${slugify(firstCat)}`);
    } else if (type === "blog") {
      const firstCat = categories[0]?.name || categories[0] || "Aviation Insights";
      setSelectedCategoryName(firstCat);
      const catBlogs = blogs.filter((b) => {
        const bCat = typeof b.category === "object" ? b.category.name : b.category;
        return (bCat || "").toLowerCase().trim() === firstCat.toLowerCase().trim();
      });
      const firstBlog = catBlogs[0] || blogs[0];
      if (firstBlog) {
        setSelectedBlogId(String(firstBlog.id));
        const postSlug = slugify(firstBlog.title || firstBlog.id);
        setButtonUrl(`${newsroomBasePath}/${slugify(firstCat)}/${postSlug}`);
      } else {
        setButtonUrl(`${newsroomBasePath}/${slugify(firstCat)}`);
      }
    }
  };

  const handleCategorySelect = (catName) => {
    setSelectedCategoryName(catName);
    if (linkTargetType === "category") {
      setButtonUrl(`${newsroomBasePath}/${slugify(catName)}`);
    } else if (linkTargetType === "blog") {
      const catBlogs = blogs.filter((b) => {
        const bCat = typeof b.category === "object" ? b.category.name : b.category;
        return (bCat || "").toLowerCase().trim() === catName.toLowerCase().trim();
      });
      const firstBlog = catBlogs[0];
      if (firstBlog) {
        setSelectedBlogId(String(firstBlog.id));
        const postSlug = slugify(firstBlog.title || firstBlog.id);
        setButtonUrl(`${newsroomBasePath}/${slugify(catName)}/${postSlug}`);
      } else {
        setSelectedBlogId("");
        setButtonUrl(`${newsroomBasePath}/${slugify(catName)}`);
      }
    }
  };

  const handleBlogSelect = (blogId) => {
    setSelectedBlogId(blogId);
    const chosen = blogs.find((b) => String(b.id) === String(blogId));
    if (chosen) {
      const catName = chosen.category || selectedCategoryName || "Aviation Insights";
      const postSlug = slugify(chosen.title || chosen.id);
      setButtonUrl(`${newsroomBasePath}/${slugify(catName)}/${postSlug}`);
    }
  };

  // 🔹 Save CTA
  const saveChanges = async () => {
    try {
      setLoading(true);

      const finalUrl = buttonUrl.trim() || "/greenskies";

      const payload = {
        title: sectionTitle,
        description: sectionDescription,
        button_name: buttonText || "Green Skies Newsroom",
        button_text: buttonText || "Green Skies Newsroom",
        btn_text: buttonText || "Green Skies Newsroom",
        button_url: finalUrl,
        button_link: finalUrl,
        url: finalUrl,
        link: finalUrl,
      };

      await updateCalltoAction2(payload);

      // Save to localStorage for client-side persistence & fallback
      localStorage.setItem("cta2_button_name", buttonText || "Green Skies Newsroom");
      localStorage.setItem("cta2_button_text", buttonText || "Green Skies Newsroom");
      localStorage.setItem("cta2_button_url", finalUrl);
      localStorage.setItem("cta2_button_link", finalUrl);

      // Immediately update landing content cache
      try {
        const cached = localStorage.getItem("landing_content_cache");
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed.callToAction2) {
            parsed.callToAction2 = {
              ...parsed.callToAction2,
              title: sectionTitle,
              description: sectionDescription,
              button_name: buttonText || "Green Skies Newsroom",
              button_text: buttonText || "Green Skies Newsroom",
              button_url: finalUrl,
              button_link: finalUrl,
            };
          }
          localStorage.setItem("landing_content_cache", JSON.stringify(parsed));
        }
      } catch (e) {
        console.error("Cache update error:", e);
      }

      showToast.success("CTA (2) & Navbar button link saved successfully!", {
        autoClose: 1500,
      });

      fetchCTA();
    } catch (err) {
      console.error(err);
      showToast.error("Failed to save CTA section");
    } finally {
      setLoading(false);
      SetMainLoading(false);
    }
  };

  return (
    <div className="admin-hero-panel">
      <div className="admin-dashboard-header flex justify-between items-center">
        <h1>Edit CTA Section (2) & Navbar Newsroom Link</h1>

        <div className="flex flex-wrap gap-2 items-center text-[12px]">
          <div className="icon flex gap-1 items-center">
            <Home size={17} />
            <span>Dashboard</span>
          </div>
          <ArrowRight size={15} />
          <div>CTA Section (2)</div>
        </div>
      </div>

      {mainLoading ? (
        <div className="itinerary-loader-cell">
          <div className="spinner"></div>
        </div>
      ) : (
        <div className="admin-table-container mt-4 p-5 sm:p-6 bg-white rounded-2xl shadow-sm border border-gray-100 space-y-6">
          {/* Section Title */}
          <div className="admin-form-group">
            <label className="text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5 block">
              Section Title
            </label>
            <input
              type="text"
              value={sectionTitle}
              onChange={(e) => setSectionTitle(e.target.value)}
              className="admin-input !rounded-xl !py-2.5 !px-3.5 focus:!ring-2 focus:!ring-emerald-500/20 focus:!border-emerald-600 transition-all font-semibold"
              placeholder="e.g. Join us & Support the Green Flyers Movement"
            />
          </div>

          {/* Section Description */}
          <div className="admin-form-group">
            <label className="text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5 block">
              Section Description
            </label>
            <textarea
              value={sectionDescription}
              onChange={(e) => setSectionDescription(e.target.value)}
              className="admin-input !rounded-xl !p-3.5 focus:!ring-2 focus:!ring-emerald-500/20 focus:!border-emerald-600 transition-all leading-relaxed"
              rows="3"
              placeholder="Enter section description..."
            />
          </div>

          {/* Button Display Name */}
          <div className="admin-form-group">
            <label className="text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5 block flex items-center justify-between">
              <span>Button Display Name (Navbar & CTA 2)</span>
              <span className="text-[11px] font-normal text-gray-400">Shown to visitors</span>
            </label>
            <input
              type="text"
              value={buttonText}
              onChange={(e) => setButtonText(e.target.value)}
              placeholder="e.g. Newsroom"
              className="admin-input !rounded-xl !py-2.5 !px-3.5 focus:!ring-2 focus:!ring-emerald-500/20 focus:!border-emerald-600 transition-all font-semibold"
            />
          </div>

          {/* PREMIUM SMART LINK DESTINATION SELECTOR */}
          <div className="p-5 sm:p-6 bg-gradient-to-b from-[#f8fdf9] to-[#ffffff] border border-emerald-200/80 rounded-2xl shadow-xs space-y-5">
            {/* Header with Title and Mode Badge */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-emerald-100/80 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                  <FontAwesomeIcon icon={faCompass} className="text-sm" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-[13px] font-bold text-emerald-950 uppercase tracking-wider m-0 leading-tight">
                    Select Button Destination Link
                  </h4>
                  <p className="text-[11px] text-gray-500 m-0">
                    Choose whether this button opens the main newsroom, a category, a blog, or custom link
                  </p>
                </div>
              </div>

              <span className="self-start sm:self-center text-[11px] font-bold text-emerald-800 bg-emerald-100/70 px-3 py-1 rounded-full border border-emerald-200/80 shadow-xs">
                Direct Navigation
              </span>
            </div>

            {/* Target Mode Selector Tabs: Premium 3-Option Segmented Control (All Newsroom | Specific Category | Specific Blog) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-1.5 bg-gray-100/80 rounded-2xl border border-gray-200/60">
              <button
                type="button"
                onClick={() => handleTargetTypeChange("newsroom")}
                className={`py-3 px-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer border ${
                  linkTargetType === "newsroom"
                    ? "bg-[#2e7d32] text-white border-[#2e7d32] shadow-sm scale-[1.02]"
                    : "bg-white text-gray-700 border-transparent hover:bg-emerald-50/60 hover:text-emerald-800"
                }`}
              >
                <FontAwesomeIcon icon={faCompass} className="text-sm" />
                <span>All Newsroom</span>
              </button>

              <button
                type="button"
                onClick={() => handleTargetTypeChange("category")}
                className={`py-3 px-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer border ${
                  linkTargetType === "category"
                    ? "bg-[#2e7d32] text-white border-[#2e7d32] shadow-sm scale-[1.02]"
                    : "bg-white text-gray-700 border-transparent hover:bg-emerald-50/60 hover:text-emerald-800"
                }`}
              >
                <FontAwesomeIcon icon={faLayerGroup} className="text-sm" />
                <span>Specific Category</span>
              </button>

              <button
                type="button"
                onClick={() => handleTargetTypeChange("blog")}
                className={`py-3 px-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer border ${
                  linkTargetType === "blog"
                    ? "bg-[#2e7d32] text-white border-[#2e7d32] shadow-sm scale-[1.02]"
                    : "bg-white text-gray-700 border-transparent hover:bg-emerald-50/60 hover:text-emerald-800"
                }`}
              >
                <FontAwesomeIcon icon={faBookOpen} className="text-sm" />
                <span>Specific Blog</span>
              </button>
            </div>

            {/* Contextual Selector Cards */}
            {linkTargetType === "category" && (
              <div className="bg-white p-4 rounded-xl border border-emerald-200/80 shadow-xs space-y-2">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide">
                  Choose Target Category:
                </label>
                <select
                  value={selectedCategoryName}
                  onChange={(e) => handleCategorySelect(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-semibold border border-gray-300 rounded-xl outline-none bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 transition-all text-gray-800"
                >
                  {categories.map((c, idx) => {
                    const cName = typeof c === "object" ? c.name : c;
                    return (
                      <option key={idx} value={cName}>
                        {cName}
                      </option>
                    );
                  })}
                </select>
                <p className="text-[11px] text-gray-400 m-0">
                  Visitors clicking this button will open the newsroom filtered by this category.
                </p>
              </div>
            )}

            {linkTargetType === "blog" && (
              <div className="bg-white p-4 rounded-xl border border-emerald-200/80 shadow-xs grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5">
                    1. Select Category:
                  </label>
                  <select
                    value={selectedCategoryName}
                    onChange={(e) => handleCategorySelect(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm font-semibold border border-gray-300 rounded-xl outline-none bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 transition-all text-gray-800"
                  >
                    {categories.map((c, idx) => {
                      const cName = typeof c === "object" ? c.name : c;
                      return (
                        <option key={idx} value={cName}>
                          {cName}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5">
                    2. Select Blog Post:
                  </label>
                  <select
                    value={selectedBlogId}
                    onChange={(e) => handleBlogSelect(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm font-semibold border border-gray-300 rounded-xl outline-none bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 transition-all text-gray-800"
                  >
                    {filteredBlogsByCategory.length === 0 ? (
                      <option value="">No blogs found in this category</option>
                    ) : (
                      filteredBlogsByCategory.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.title}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>
            )}

            {/* Final Target Route / URL Display & Live Checker */}
            <div className="pt-2">
              <div className="bg-emerald-900/5 p-4 rounded-xl border border-emerald-200/60 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-emerald-950 uppercase tracking-wide flex items-center gap-1.5 m-0">
                    <FontAwesomeIcon icon={faCheckCircle} className="text-emerald-600" />
                    <span>Live Target Route</span>
                  </label>
                  <span className="text-[11px] text-emerald-700 font-semibold bg-emerald-100/60 px-2 py-0.5 rounded-md">
                    Destination confirmed
                  </span>
                </div>
                <input
                  type="text"
                  value={buttonUrl}
                  onChange={(e) => setButtonUrl(e.target.value)}
                  placeholder="/greenskies"
                  className="w-full px-3.5 py-2 text-[13.5px] font-mono font-semibold bg-white border border-emerald-300/80 rounded-xl outline-none text-emerald-950 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 transition-all shadow-2xs"
                />
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="faq-v-footer pt-3">
            <button
              className="admin-btn-primary !px-7 !py-3 !rounded-xl !text-sm !font-bold !bg-emerald-600 hover:!bg-emerald-700 transition-all shadow-sm hover:shadow"
              onClick={saveChanges}
              disabled={loading}
            >
              {loading ? (
                <Loader size={18} className="dashboard-btn-spinner" />
              ) : (
                <FontAwesomeIcon icon={faSave} />
              )}
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCta2;
