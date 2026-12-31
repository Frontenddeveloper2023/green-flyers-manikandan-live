import React, { useState, useEffect, useMemo } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus,
  faEdit,
  faSearch,
  faTimes,
  faTag,
  faNewspaper,
  faSave,
  faCalendarAlt,
  faUpload,
  faGlobe,
  faArrowUp,
  faArrowDown,
  faBullhorn,
} from "@fortawesome/free-solid-svg-icons";
import { Home, ArrowLeft, ArrowRight, Loader, Trash2, Edit as EditIcon, Eye as EyeIcon, ChevronDown, Check } from "lucide-react";
import Swal from "sweetalert2";
import { showToast } from "../../../utils/toast";
import TiptapEditor from "./TiptapEditor";
import "./AdminBlog.css";
import {
  getAdminBlogs,
  saveAdminBlog,
  deleteAdminBlog,
  reorderAdminBlogs,
  getAdminCategories,
  saveAdminCategories,
  deleteAdminCategory,
  getGreenSkiesHeader,
  saveGreenSkiesHeader,
  getBlogCtaConfig,
  saveBlogCtaConfig,
  toggleBlogStatus,
  toggleCategoryStatus,
  toggleCategorySidebar,
  getCalltoAction2,
  updateCalltoAction2,
} from "../../../Redux";

const AdminBlog = () => {
  const [activeSubTab, setActiveSubTab] = useState("categories"); // 'categories' | 'blogs'
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");
  const [categoryPage, setCategoryPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [blogs, setBlogs] = useState([]);
  const [categories, setCategories] = useState([]);

  // Green Skies Newsroom Header Config State
  const [headerConfig, setHeaderConfig] = useState({
    title: "Green Skies Newsroom",
    pageUrl: "/greenskies",
  });
  const [savingHeader, setSavingHeader] = useState(false);

  // Blog Detail CTA Banner Config State
  const [blogCtaConfig, setBlogCtaConfig] = useState({
    text: "Travelling for this? Price and offset your journey before you go.",
    button_name: "Offset my travel",
  });
  const [savingBlogCta, setSavingBlogCta] = useState(false);

  // Category State
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryOrder, setNewCategoryOrder] = useState("");
  const [editingCategoryKey, setEditingCategoryKey] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);
  const [editCategoryName, setEditCategoryName] = useState("");
  const [editCategoryOrder, setEditCategoryOrder] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  // Pagination State (20 blogs per page)
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 20;

  // Reset page when search or category filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, categoryFilter]);

  // Clear search text when switching tabs or leaving the page
  useEffect(() => {
    setSearchTerm("");
    setCategorySearch("");
    return () => {
      setSearchTerm("");
      setCategorySearch("");
    };
  }, [activeSubTab]);

  // Blog Modal / Form State
  const [showModal, setShowModal] = useState(false);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [savingBlog, setSavingBlog] = useState(false);
  const [metaTitleManuallyEdited, setMetaTitleManuallyEdited] = useState(false);

  useEffect(() => {
    if (!showModal) setShowCategoryDropdown(false);
  }, [showModal]);

  // Preview Modal State
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewPost, setPreviewPost] = useState(null);

  // Form Fields
  const [currentBlog, setCurrentBlog] = useState({
    id: null,
    title: "",
    category: "",
    summary: "",
    image: "",
    htmlContent: "",
    date: "",
    isActive: true,
    meta_title: "",
    meta_description: "",
    meta_keywords: "",
    author_name: "",
    author_designation: "",
    author_description: "",
  });

  // Fetch initial data
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [fetchedBlogs, fetchedCategories, fetchedHeader, fetchedCta] = await Promise.all([
        getAdminBlogs(),
        getAdminCategories(),
        getGreenSkiesHeader(),
        getBlogCtaConfig(),
      ]);
      setBlogs(fetchedBlogs || []);
      // Normalize categories: support strings or objects { id, name, sort_order, isActive, show_sidebar }
      const normalizedCats = (fetchedCategories || []).map((c, i) => {
        if (typeof c === "object" && c !== null) {
          return {
            id: c.id || i + 1,
            name: c.name || c.category || "",
            sort_order: c.sort_order !== undefined ? Number(c.sort_order) : (c.order !== undefined ? Number(c.order) : i + 1),
            isActive: c.isActive !== undefined ? Boolean(Number(c.isActive)) : true,
            show_sidebar: c.show_sidebar !== undefined ? Boolean(Number(c.show_sidebar)) : (c.showSidebar !== undefined ? Boolean(Number(c.showSidebar)) : true),
          };
        }
        return {
          id: i + 1,
          name: String(c),
          sort_order: i + 1,
          isActive: true,
          show_sidebar: true,
        };
      });
      setCategories(normalizedCats);
      if (fetchedHeader) {
        setHeaderConfig(fetchedHeader);
      }
      if (fetchedCta) {
        setBlogCtaConfig(fetchedCta);
      }
      if (normalizedCats?.length > 1 && (!currentBlog.category || currentBlog.category === "All")) {
        setCurrentBlog((prev) => ({
          ...prev,
          category: normalizedCats[1].name,
        }));
      }
      // If category filter is "All" and there is a valid first category, set default category filter to first category
      const nonAll = normalizedCats.filter((c) => (c.name || c) !== "All");
      if (nonAll.length > 0) {
        setCategoryFilter((prev) => (prev === "All" || !prev ? nonAll[0].name : prev));
      }
    } catch (err) {
      console.error("Error loading blog management data:", err);
      showToast.error("Failed to load blog data.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveBlogCta = async (e) => {
    e.preventDefault();
    if (!blogCtaConfig.button_name?.trim()) {
      showToast.warning("Button Name cannot be empty");
      return;
    }
    setSavingBlogCta(true);
    try {
      await saveBlogCtaConfig(blogCtaConfig);
      showToast.success("Blog CTA settings saved successfully!");
    } catch (err) {
      console.error("Save Blog CTA error:", err);
      showToast.error("Failed to save Blog CTA settings");
    } finally {
      setSavingBlogCta(false);
    }
  };

  const handleSaveHeader = async (e) => {
    e.preventDefault();
    if (!headerConfig.title.trim()) {
      showToast.warning("Page Title cannot be empty");
      return;
    }
    setSavingHeader(true);
    try {
      const savedCfg = await saveGreenSkiesHeader(headerConfig);

      // Automatically sync new pageUrl with CTA 2 & Navbar button link
      const newPath = (headerConfig.pageUrl || "/greenskies").trim();
      const formattedPath = newPath.startsWith("/") ? newPath : `/${newPath}`;

      try {
        const ctaRes = await getCalltoAction2();
        if (ctaRes?.status === 200 && ctaRes.data?.data) {
          const currentCta = ctaRes.data.data;
          const currentUrl = currentCta.button_url || currentCta.button_link || currentCta.url || currentCta.link || "/greenskies";

          // If current button URL points to root of newsroom (or begins with /greenskies), re-point it to formattedPath
          let updatedBtnUrl = formattedPath;
          if (currentUrl.includes("/")) {
            const parts = currentUrl.replace(/^\/+/, "").split("/");
            if (parts.length > 1) {
              // Keep category/post path relative to new base
              parts[0] = formattedPath.replace(/^\/+/, "");
              updatedBtnUrl = `/${parts.join("/")}`;
            }
          }

          const ctaPayload = {
            ...currentCta,
            button_url: updatedBtnUrl,
            button_link: updatedBtnUrl,
            url: updatedBtnUrl,
            link: updatedBtnUrl,
          };
          await updateCalltoAction2(ctaPayload);

          localStorage.setItem("cta2_button_url", updatedBtnUrl);
          localStorage.setItem("cta2_button_link", updatedBtnUrl);

          // Update landing content cache
          const cached = localStorage.getItem("landing_content_cache");
          if (cached) {
            const parsed = JSON.parse(cached);
            if (parsed.callToAction2) {
              parsed.callToAction2.button_url = updatedBtnUrl;
              parsed.callToAction2.button_link = updatedBtnUrl;
            }
            localStorage.setItem("landing_content_cache", JSON.stringify(parsed));
          }
        }
      } catch (ctaErr) {
        // Fallback: update local storage directly
        localStorage.setItem("cta2_button_url", formattedPath);
        localStorage.setItem("cta2_button_link", formattedPath);
      }

      showToast.success("Green Skies header & CTA 2 button URL updated successfully!");
    } catch {
      showToast.error("Failed to save header settings");
    } finally {
      setSavingHeader(false);
    }
  };

  /* ================== CATEGORY ACTIONS ================== */

  const handleAddCategory = async (e) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) {
      showToast.warning("Please enter a category name");
      return;
    }

    if (categories.some((c) => (c.name || c).toLowerCase() === trimmed.toLowerCase())) {
      showToast.warning("Category already exists");
      return;
    }

    const orderNum = newCategoryOrder !== "" ? Number(newCategoryOrder) : 1;
    const newCatItem = {
      id: Date.now(),
      name: trimmed,
      sort_order: orderNum,
      isActive: true,
      show_sidebar: true,
    };

    const shiftedExisting = categories.map((c) => {
      if ((c.name || c) === "All") return c;
      const currentOrder = Number(c.sort_order || 0);
      if (newCategoryOrder === "" || currentOrder >= orderNum) {
        return { ...c, sort_order: currentOrder + 1 };
      }
      return c;
    });

    const updated = [newCatItem, ...shiftedExisting].sort(
      (a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0)
    );

    try {
      await saveAdminCategories(updated);
      setCategories(updated);
      setCategoryPage(1);
      setNewCategoryName("");
      setNewCategoryOrder("");
      setShowCategoryModal(false);
      await loadData();
      showToast.success(`Category "${trimmed}" added!`);
    } catch (err) {
      const validationErrors = err?.response?.data?.errors;
      const firstValidationError = validationErrors
        ? Object.values(validationErrors).flat()[0]
        : null;
      showToast.error(
        err?.response?.data?.message ||
          firstValidationError ||
          err?.message ||
          "Failed to add category"
      );
    }
  };

  const handleStartEditCategory = (cat) => {
    setEditingCategoryKey(cat.id || cat.name);
    setEditingCategory(cat);
    setEditCategoryName(cat.name || cat);
    setEditCategoryOrder(cat.sort_order !== undefined ? cat.sort_order : 1);
  };

  const handleCancelEditCategory = () => {
    setEditingCategoryKey(null);
    setEditingCategory(null);
    setEditCategoryName("");
    setEditCategoryOrder("");
  };

  const getCategoryKey = (cat) => (typeof cat === "object" && cat !== null ? (cat.id ?? cat.name) : cat);

  const getCategoryIdByName = (catName) => {
    if (!catName || catName === "All") return null;
    const match = categories.find(
      (c) => (typeof c === "object" ? c.name : c) === catName
    );
    return match && typeof match === "object" ? (match.id ?? null) : null;
  };

  const handleSaveEditCategory = async (catItem) => {
    const trimmed = editCategoryName.trim();
    if (!trimmed) {
      showToast.warning("Category name cannot be empty");
      return;
    }

    const catKey = getCategoryKey(catItem);
    const nonAllCategories = categories
      .filter((c) => (c.name || c) !== "All")
      .sort((a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0));

    const duplicate = nonAllCategories.some(
      (c) => getCategoryKey(c) !== catKey && String(c.name || c).toLowerCase() === trimmed.toLowerCase()
    );
    if (duplicate) {
      showToast.warning("Another category with this name already exists");
      return;
    }

    const currentIndex = nonAllCategories.findIndex((c) => getCategoryKey(c) === catKey);
    if (currentIndex === -1) return;

    const parsedOrder = editCategoryOrder !== "" ? parseInt(editCategoryOrder, 10) : currentIndex + 1;
    const clampedOrder = isNaN(parsedOrder)
      ? currentIndex + 1
      : Math.max(1, Math.min(parsedOrder, nonAllCategories.length));

    const reordered = [...nonAllCategories];
    const [movedItem] = reordered.splice(currentIndex, 1);
    const updatedMoved = {
      ...(typeof movedItem === "object" ? movedItem : { id: catItem.id || Date.now(), isActive: true, show_sidebar: true }),
      name: trimmed,
    };
    reordered.splice(clampedOrder - 1, 0, updatedMoved);

    const updatedNonAll = reordered.map((item, idx) => ({
      ...item,
      sort_order: idx + 1,
    }));

    const allItem = categories.find((c) => (c.name || c) === "All");
    const updated = allItem ? [allItem, ...updatedNonAll] : updatedNonAll;

    try {
      await saveAdminCategories(updated);
      setCategories(updated);
      handleCancelEditCategory();
      await loadData();
      showToast.success("Category updated successfully!");
    } catch (err) {
      const validationErrors = err?.response?.data?.errors;
      const firstValidationError = validationErrors
        ? Object.values(validationErrors).flat()[0]
        : null;
      showToast.error(
        err?.response?.data?.message ||
          firstValidationError ||
          err?.message ||
          "Failed to update category"
      );
    }
  };

  const handleMoveCategoryOrder = async (catKey, direction) => {
    const nonAllCategories = categories
      .filter((c) => (c.name || c) !== "All")
      .sort((a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0));
    const currentIndex = nonAllCategories.findIndex((c) => getCategoryKey(c) === catKey);
    const targetIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;

    if (currentIndex === -1 || targetIndex < 0 || targetIndex >= nonAllCategories.length) return;

    const reordered = [...nonAllCategories];
    const [moved] = reordered.splice(currentIndex, 1);
    reordered.splice(targetIndex, 0, moved);

    const updatedNonAll = reordered.map((item, idx) => ({
      ...item,
      sort_order: idx + 1,
    }));

    const allItem = categories.find((c) => (c.name || c) === "All");
    const updated = allItem ? [allItem, ...updatedNonAll] : updatedNonAll;
    const prevCategories = categories;

    setCategories(updated);
    try {
      await saveAdminCategories(updated);
      showToast.success("Category order updated!");
    } catch (err) {
      setCategories(prevCategories);
      const validationErrors = err?.response?.data?.errors;
      const firstValidationError = validationErrors
        ? Object.values(validationErrors).flat()[0]
        : null;
      showToast.error(
        err?.response?.data?.message ||
          firstValidationError ||
          err?.message ||
          "Failed to update category order"
      );
    }
  };

  const handleToggleCategoryStatus = async (catItem) => {
    const currentStatus = catItem.isActive !== undefined ? Boolean(catItem.isActive) : true;
    const catIdOrName = catItem.id || catItem.name || catItem;
    try {
      const updatedStatus = await toggleCategoryStatus(catIdOrName, currentStatus);
      setCategories((prev) =>
        prev.map((c) => {
          const match = (c.id && c.id === catItem.id) || (c.name === (catItem.name || catItem));
          if (match) {
            return { ...c, isActive: updatedStatus };
          }
          return c;
        })
      );
      showToast.success(`Category "${catItem.name || catItem}" marked as ${updatedStatus ? "Active" : "Inactive"}`);
    } catch {
      showToast.error("Failed to update category status");
    }
  };

  const handleToggleCategorySidebar = async (catItem) => {
    const currentShow = catItem.show_sidebar !== undefined ? Boolean(catItem.show_sidebar) : true;
    const catIdOrName = catItem.id || catItem.name || catItem;
    try {
      const updatedShow = await toggleCategorySidebar(catIdOrName, currentShow);
      setCategories((prev) =>
        prev.map((c) => {
          const match = (c.id && c.id === catItem.id) || (c.name === (catItem.name || catItem));
          if (match) {
            return { ...c, show_sidebar: updatedShow, showSidebar: updatedShow };
          }
          return c;
        })
      );
      showToast.success(`Blog detail sidebar for "${catItem.name || catItem}" turned ${updatedShow ? "ON" : "OFF"}`);
    } catch {
      showToast.error("Failed to update sidebar visibility");
    }
  };

  const handleDeleteCategory = async (catToDelete) => {
    const catName = typeof catToDelete === "object" ? catToDelete.name : catToDelete;
    if (catName === "All") {
      showToast.warning('"All" is the default system category and cannot be deleted.');
      return;
    }

    // Check if category has blogs
    const postsInCat = blogs.filter((b) => b.category === catName).length;
    let confirmText = `Are you sure you want to delete the category "${catName}"?`;
    if (postsInCat > 0) {
      confirmText += ` Warning: ${postsInCat} blog post(s) currently belong to this category!`;
    }

    const result = await Swal.fire({
      title: "Delete Category?",
      text: confirmText,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, delete",
      scrollbarPadding: false,
      heightAuto: false,
    });

    if (result.isConfirmed) {
      const remaining = categories.filter((c) => (c.name || c) !== catName);
      const allItem = remaining.find((c) => (c.name || c) === "All");
      const nonAllReindexed = remaining
        .filter((c) => (c.name || c) !== "All")
        .sort((a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0))
        .map((c, idx) => ({ ...c, sort_order: idx + 1 }));
      const updated = allItem ? [allItem, ...nonAllReindexed] : nonAllReindexed;

      try {
        if (typeof catToDelete === "object" && catToDelete?.id) {
          await deleteAdminCategory(catToDelete.id);
        }
        await saveAdminCategories(updated);
        setCategories(updated);
        showToast.success("Category deleted");
      } catch (err) {
        const validationErrors = err?.response?.data?.errors;
        const firstValidationError = validationErrors
          ? Object.values(validationErrors).flat()[0]
          : null;
        showToast.error(
          err?.response?.data?.message ||
            firstValidationError ||
            err?.message ||
            "Failed to delete category"
        );
      }
    }
  };

  /* ================== BLOG ACTIONS ================== */

  // Convert legacy block array to HTML if editing old post
  const blocksToHtml = (content) => {
    if (!content) return "";
    if (typeof content === "string") return content;
    if (Array.isArray(content)) {
      return content
        .map((block) => {
          if (block.type === "heading") return `<h2>${block.text || ""}</h2>`;
          if (block.type === "image")
            return `<figure class="image"><img src="${block.url}" alt="${block.alt || block.caption || ""}" /><figcaption>${block.caption || ""}</figcaption></figure>`;
          if (block.type === "video")
            return `<div class="video-container"><iframe src="${block.embedUrl || block.url}"></iframe></div>`;
          if (block.type === "table" && block.rows) {
            let tableHtml = "<table>";
            if (block.headers) {
              tableHtml +=
                "<thead><tr>" +
                block.headers.map((h) => `<th>${h}</th>`).join("") +
                "</tr></thead>";
            }
            tableHtml += "<tbody>";
            block.rows.forEach((row) => {
              tableHtml +=
                "<tr>" + row.map((cell) => `<td>${cell}</td>`).join("") + "</tr>";
            });
            tableHtml += "</tbody></table>";
            return tableHtml;
          }
          return `<p>${block.text || ""}</p>`;
        })
        .join("");
    }
    return "";
  };

  const handleOpenPreview = (post) => {
    setPreviewPost(post);
    setShowPreviewModal(true);
  };

  const handleImageFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast.warning("Please upload a valid image file");
      e.target.value = "";
      return;
    }

    const MAX_IMAGE_SIZE = 500 * 1024; // 500KB
    if (file.size > MAX_IMAGE_SIZE) {
      showToast.warning("Image size must be 500KB or less.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setCurrentBlog((prev) => ({
        ...prev,
        image: event.target.result, // base64 data url for instant display & offline saving
        imageFile: file, // file object for FormData
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleOpenAddBlog = () => {
    setIsEditing(false);
    setMetaTitleManuallyEdited(false);
    const defaultCat = (categoryFilter && categoryFilter !== "All")
      ? categoryFilter
      : (categories.find((c) => (c.name || c) !== "All")?.name || categories.find((c) => (c.name || c) !== "All") || "Aviation Insights");
    // Determine next sort_order within selected category
    const postsInCat = blogs.filter((b) => b.category === defaultCat);
    const nextOrder = postsInCat.length + 1;

    setCurrentBlog({
      id: null,
      title: "",
      category: defaultCat,
      sort_order: nextOrder,
      summary: "",
      image: "",
      htmlContent: "",
      date: new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
      isActive: true,
      meta_title: "",
      meta_description: "",
      meta_keywords: "",
      author_name: "",
      author_designation: "",
      author_description: "",
    });
    setShowModal(true);
  };

  const handleOpenEditBlog = (post) => {
    setIsEditing(true);
    const existingTitle = post.title || "";
    const existingMetaTitle = post.meta_title || post.metaTitle || "";
    setMetaTitleManuallyEdited(
      Boolean(existingMetaTitle && existingMetaTitle !== existingTitle.slice(0, 70))
    );
    setCurrentBlog({
      id: post.id,
      title: existingTitle,
      category: post.category || categories[1] || "Aviation Insights",
      sort_order: post.sort_order !== undefined ? post.sort_order : 1,
      summary: post.summary || "",
      image: post.image || "",
      htmlContent: post.htmlContent || blocksToHtml(post.content) || "",
      date: post.date || "",
      isActive: post.isActive !== undefined ? post.isActive : true,
      meta_title: existingMetaTitle || existingTitle.slice(0, 70),
      meta_description: post.meta_description || post.metaDescription || "",
      meta_keywords: post.meta_keywords || post.metaKeywords || "",
      author_name: post.author_name || post.authorName || "",
      author_designation: post.author_designation || post.authorDesignation || "",
      author_description: post.author_description || post.authorDescription || "",
    });
    setShowModal(true);
  };

  const handleSaveBlog = async (e) => {
    e.preventDefault();

    if (!currentBlog.title.trim()) {
      showToast.warning("Please enter a title for the blog post.");
      return;
    }

    if (!currentBlog.category) {
      showToast.warning("Please select a category.");
      return;
    }

    if (!currentBlog.image && !currentBlog.imageFile) {
      showToast.warning("Please upload a cover image.");
      return;
    }

    const strippedContent = (currentBlog.htmlContent || "")
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/g, " ")
      .trim();
    if (!strippedContent) {
      showToast.warning("Please enter blog content.");
      return;
    }

    // Frontend validations for SEO Meta tags (optional, max length only if provided):
    // 'meta_title' => nullable, max:70
    // 'meta_description' => nullable, max:160
    // 'meta_keywords' => nullable, max:500
    if (currentBlog.meta_title && currentBlog.meta_title.trim().length > 70) {
      showToast.warning("Meta Title cannot exceed 70 characters.");
      return;
    }
    if (currentBlog.meta_description && currentBlog.meta_description.trim().length > 160) {
      showToast.warning("Meta Description cannot exceed 160 characters.");
      return;
    }
    if (currentBlog.meta_keywords && currentBlog.meta_keywords.trim().length > 500) {
      showToast.warning("Meta Keywords cannot exceed 500 characters.");
      return;
    }

    const otherBlogsInCat = blogs.filter(
      (b) => b.category === currentBlog.category && b.id !== currentBlog.id
    ).length;
    const maxSortOrder = Math.max(1, otherBlogsInCat + 1);
    const sortOrderNum = Number(currentBlog.sort_order);
    if (!currentBlog.sort_order || sortOrderNum < 1 || sortOrderNum > maxSortOrder) {
      showToast.warning(`Sort order must be between 1 and ${maxSortOrder}.`);
      return;
    }

    setSavingBlog(true);
    try {
      if (isEditing && currentBlog.id) {
        const existingBlog = blogs.find((b) => b.id === currentBlog.id);
        const categoryChanged = existingBlog && existingBlog.category !== currentBlog.category;
        const oldOrder = Number(existingBlog?.sort_order || 0);
        const newOrder = Number(currentBlog.sort_order || 0);
        if (categoryChanged) {
          const catBlogs = blogs.filter((b) => b.category === currentBlog.category);
          const hasConflict = catBlogs.some((b) => Number(b.sort_order || 0) === newOrder);
          if (newOrder && hasConflict) {
            const shiftedCategoryBlogs = catBlogs.map((b) => {
              const order = Number(b.sort_order || 0);
              return {
                id: b.id,
                sort_order: order >= newOrder ? order + 1 : order,
              };
            });
            await reorderAdminBlogs(shiftedCategoryBlogs, getCategoryIdByName(currentBlog.category));
          }
        } else if (oldOrder && newOrder && newOrder !== oldOrder) {
          const conflictingBlog = blogs.find(
            (b) =>
              b.id !== currentBlog.id &&
              b.category === currentBlog.category &&
              Number(b.sort_order || 0) === newOrder
          );
          if (conflictingBlog) {
            const swappedCategoryBlogs = blogs
              .filter((b) => b.category === currentBlog.category)
              .map((b) => {
                if (b.id === currentBlog.id) return { id: b.id, sort_order: newOrder };
                if (b.id === conflictingBlog.id) return { id: b.id, sort_order: oldOrder };
                return { id: b.id, sort_order: Number(b.sort_order || 0) };
              });
            await reorderAdminBlogs(swappedCategoryBlogs, getCategoryIdByName(currentBlog.category));
          }
        }
      } else if (!isEditing) {
        const newOrder = Number(currentBlog.sort_order || 0);
        const catBlogs = blogs.filter((b) => b.category === currentBlog.category);
        const hasConflict = catBlogs.some((b) => Number(b.sort_order || 0) === newOrder);
        if (newOrder && hasConflict) {
          const shiftedCategoryBlogs = catBlogs.map((b) => {
            const order = Number(b.sort_order || 0);
            return {
              id: b.id,
              sort_order: order >= newOrder ? order + 1 : order,
            };
          });
          await reorderAdminBlogs(shiftedCategoryBlogs, getCategoryIdByName(currentBlog.category));
        }
      }
      await saveAdminBlog(currentBlog);
      showToast.success(isEditing ? "Blog updated successfully!" : "New blog published!");
      setShowModal(false);
      await loadData();
    } catch (err) {
      console.error("Save blog error:", err);
      const validationErrors = err?.response?.data?.errors;
      const firstValidationError = validationErrors
        ? Object.values(validationErrors).flat()[0]
        : null;
      const errorMessage =
        err?.response?.data?.message ||
        firstValidationError ||
        err?.message ||
        "Failed to save blog post.";
      showToast.error(errorMessage);
    } finally {
      setSavingBlog(false);
    }
  };

  const handleToggleStatus = async (post) => {
    const current = post.isActive !== undefined ? post.isActive : true;
    try {
      const updatedStatus = await toggleBlogStatus(post.id, current);
      setBlogs((prev) =>
        prev.map((b) => (b.id === post.id ? { ...b, isActive: updatedStatus } : b))
      );
      showToast.success(`Blog marked as ${updatedStatus ? "Active" : "Inactive"}`);
    } catch {
      showToast.error("Failed to update status");
    }
  };

  // Move blog order up / down strictly within the active category
  const handleMoveBlogOrder = async (indexInFiltered, direction) => {
    const targetIndex = direction === "up" ? indexInFiltered - 1 : indexInFiltered + 1;
    if (targetIndex < 0 || targetIndex >= filteredBlogs.length) return;

    // Create a reordered copy of only the filtered/category blogs
    const reorderedCategoryBlogs = [...filteredBlogs];
    const [moved] = reorderedCategoryBlogs.splice(indexInFiltered, 1);
    reorderedCategoryBlogs.splice(targetIndex, 0, moved);

    // Assign sequential 1-based order within this category
    const categoryPayload = reorderedCategoryBlogs.map((b, idx) => ({
      ...b,
      sort_order: idx + 1,
    }));

    // Merge these updated category blogs into the full blogs state
    const updatedAllBlogs = blogs.map((b) => {
      const match = categoryPayload.find((cb) => cb.id === b.id);
      return match ? { ...b, sort_order: match.sort_order } : b;
    });

    try {
      // Send ONLY the category blogs in payload (e.g. 5 blogs in Aviation Insights)
      // along with category context for backend
      await reorderAdminBlogs(categoryPayload, getCategoryIdByName(categoryFilter));
      setBlogs(updatedAllBlogs);
      showToast.success("Blog order updated!");
    } catch {
      showToast.error("Failed to update blog order");
    }
  };

  // Direct inline editing of a blog's sort order number within category
  const handleUpdateBlogSortOrderDirect = async (post, newOrderVal) => {
    const num = parseInt(newOrderVal, 10);
    if (isNaN(num) || num < 1) return;
    if (Number(post.sort_order) === num) return;

    // Re-sequence category blogs placing this post at index (num - 1)
    const categoryBlogsWithoutPost = filteredBlogs.filter((b) => b.id !== post.id);
    const targetIdx = Math.max(0, Math.min(num - 1, categoryBlogsWithoutPost.length));
    categoryBlogsWithoutPost.splice(targetIdx, 0, { ...post, sort_order: num });

    const categoryPayload = categoryBlogsWithoutPost.map((b, idx) => ({
      ...b,
      sort_order: idx + 1,
    }));

    const updatedAllBlogs = blogs.map((b) => {
      const match = categoryPayload.find((cb) => cb.id === b.id);
      return match ? { ...b, sort_order: match.sort_order } : b;
    });

    try {
      await reorderAdminBlogs(categoryPayload, getCategoryIdByName(categoryFilter));
      setBlogs(updatedAllBlogs);
      showToast.success(`Sort order updated to ${num}`);
    } catch {
      showToast.error("Failed to update sort order");
    }
  };

  const handleDeleteBlog = async (post) => {
    const result = await Swal.fire({
      title: "Delete Blog Post?",
      text: `Are you sure you want to permanently delete "${post.title}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, delete it",
      scrollbarPadding: false,
      heightAuto: false,
    });

    if (result.isConfirmed) {
      try {
        await deleteAdminBlog(post.id);
        const remaining = blogs.filter((b) => b.id !== post.id);
        const categoryBlogs = remaining
          .filter((b) => b.category === post.category)
          .sort((a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0))
          .map((b, idx) => ({ ...b, sort_order: idx + 1 }));

        if (categoryBlogs.length > 0) {
          await reorderAdminBlogs(categoryBlogs, post.category_id ?? getCategoryIdByName(post.category));
        }

        const updatedAll = remaining.map((b) => {
          const match = categoryBlogs.find((cb) => cb.id === b.id);
          return match ? { ...b, sort_order: match.sort_order } : b;
        });

        setBlogs(updatedAll);
        showToast.success("Blog post deleted successfully");
      } catch {
        showToast.error("Failed to delete blog post");
      }
    }
  };

  // Filtered list: filtered by category and search keyword, sorted by sort_order
  const filteredBlogs = useMemo(() => {
    const selectedCat = categories.find(
      (c) => (typeof c === "string" ? c : c.name) === categoryFilter
    );
    const selectedCatId = typeof selectedCat === "object" ? selectedCat?.id : null;

    return blogs
      .filter((b) => {
        const matchesCategory =
          categoryFilter === "All" ||
          (selectedCatId && b.category_id
            ? Number(b.category_id) === Number(selectedCatId)
            : b.category === categoryFilter);
        const matchesSearch =
          searchTerm === "" ||
          b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (b.summary && b.summary.toLowerCase().includes(searchTerm.toLowerCase()));
        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0));
  }, [blogs, categories, categoryFilter, searchTerm]);

  // Paginated blogs (20 per page)
  const totalPages = Math.ceil(filteredBlogs.length / rowsPerPage) || 1;
  const paginatedBlogs = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return filteredBlogs.slice(start, start + rowsPerPage);
  }, [filteredBlogs, currentPage, rowsPerPage]);

  return (
    <div className="admin-hero-panel">
      {/* Dashboard Top Header matching other sections */}
      <div className="admin-dashboard-header flex justify-between items-center">
        <h1>Blogs</h1>
        <div className="flex gap-2 items-center text-[12px]">
          <Home size={17} />
          <span>Dashboard</span>
          <ArrowRight size={15} />
          <span>Manage Blogs</span>
        </div>
      </div>

      {/* Action / Controls Bar with 3 Tabs */}
      <div className="flex justify-between items-center mb-4 flex-wrap gap-3">
        {/* Tabs */}
        <div className="admin-blog-tabs !mb-0">
            <button
            className={`admin-blog-tab-btn ${activeSubTab === "categories" ? "active" : ""}`}
            onClick={() => setActiveSubTab("categories")}
          >
            <FontAwesomeIcon icon={faTag} />
            <span>Manage Blogs</span>
          </button>
        
          <button
            className={`admin-blog-tab-btn ${activeSubTab === "header" ? "active" : ""}`}
            onClick={() => setActiveSubTab("header")}
          >
            <FontAwesomeIcon icon={faGlobe} />
            <span>Page Header & URL</span>
          </button>
          <button
            className={`admin-blog-tab-btn ${activeSubTab === "cta" ? "active" : ""}`}
            onClick={() => setActiveSubTab("cta")}
          >
            <FontAwesomeIcon icon={faBullhorn} />
            <span>Blog CTA Banner</span>
          </button>
        </div>

        {activeSubTab === "blogs" && (
          <div className="flex items-center gap-2">
            <button
              onClick={handleOpenAddBlog}
              className="admin-btn-primary flex items-center gap-2 whitespace-nowrap"
            >
              <FontAwesomeIcon icon={faPlus} />
              <span>Create Blog</span>
            </button>
          </div>
        )}
      </div>

      {/* TAB 4: BLOG CTA BANNER SETTINGS */}
      {activeSubTab === "cta" && (
        <div className="admin-table-container mb-6 p-5 bg-white rounded-2xl border border-gray-200/80 shadow-xs">
          <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-gray-100">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#157347] flex items-center justify-center font-bold text-sm">
              <FontAwesomeIcon icon={faBullhorn} />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-800 m-0">
                Edit CTA
              </h2>
              <p className="text-xs text-gray-500 m-0 mt-0.5">
                Configure the call-to-action text and button name displayed below the blog image.
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveBlogCta} className="space-y-4">
            <div className="admin-form-group w-full mb-0">
              <label className="text-sm font-semibold text-gray-700 mb-1.5 block">
                CTA Description Text
              </label>
              <input
                type="text"
                value={blogCtaConfig.text}
                onChange={(e) =>
                  setBlogCtaConfig((prev) => ({ ...prev, text: e.target.value }))
                }
                placeholder="e.g. Travelling for this? Price and offset your journey before you go."
                className="admin-input w-full !text-sm"
              />
              <span className="text-[11.5px] text-gray-400 mt-1 block">
                This text will be shown on the left side of the call to action card.
              </span>
            </div>

            <div className="admin-form-group w-full mb-0">
              <label className="text-sm font-semibold text-gray-700 mb-1.5 block">
                Button Name
              </label>
              <input
                type="text"
                value={blogCtaConfig.button_name}
                onChange={(e) =>
                  setBlogCtaConfig((prev) => ({
                    ...prev,
                    button_name: e.target.value,
                  }))
                }
                placeholder="e.g. Offset my travel"
                className="admin-input w-full !text-sm"
              />
              <span className="text-[11.5px] text-gray-400 mt-1 block">
                The label displayed inside the action button.
              </span>
            </div>

         

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="admin-btn-primary whitespace-nowrap min-w-[140px] flex items-center justify-center gap-2"
                disabled={savingBlogCta}
              >
                {savingBlogCta ? (
                  <Loader size={16} className="dashboard-btn-spinner" />
                ) : (
                  <FontAwesomeIcon icon={faSave} />
                )}
                <span>Save Blog CTA</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: PAGE HEADER & URL SETTINGS */}
      {activeSubTab === "header" && (
        <div className="admin-table-container mb-4 p-4">
          <h2 className="text-base font-semibold mb-3 text-[#1e6091] flex items-center justify-between">
            <span>Edit Header & URL</span>

          </h2>
          <form onSubmit={handleSaveHeader} className="flex flex-col sm:flex-row gap-3 items-end">
            <div className="admin-form-group flex-1 w-full mb-0">
              <label className="text-sm font-medium text-gray-700 mb-1 block">
                Page Heading Title
              </label>
              <input
                type="text"
                value={headerConfig.title}
                onChange={(e) =>
                  setHeaderConfig((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="e.g. Green Skies Newsroom"
                className="admin-input w-full"
              />
            </div>

            <div className="admin-form-group flex-1 w-full mb-0">
              <label className="text-sm font-medium text-gray-700 mb-1 block">
                Page URL Path
              </label>
              <input
                type="text"
                value={headerConfig.pageUrl}
                onChange={(e) =>
                  setHeaderConfig((prev) => ({
                    ...prev,
                    pageUrl: e.target.value,
                  }))
                }
                placeholder="e.g. /greenskies"
                className="admin-input w-full"
              />
            </div>

            <button
              type="submit"
              className="admin-btn-primary whitespace-nowrap min-w-[130px]"
              disabled={savingHeader}
            >
              {savingHeader ? (
                <Loader size={16} className="dashboard-btn-spinner" />
              ) : (
                <FontAwesomeIcon icon={faSave} />
              )}
              Save Header
            </button>
          </form>
        </div>
      )}

      {/* TAB 1: CATEGORIES MANAGEMENT (Modern Premium Layout) */}
      {activeSubTab === "categories" && (
        <div className="space-y-6">


          {/* Categories Top Bar: Search + Create Category */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-72">
              <FontAwesomeIcon icon={faSearch} className="absolute !left-3.5 !top-4 text-gray-400 text-xs" />
              <input
                type="text"
                placeholder="Search categories..."
                value={categorySearch}
                onChange={(e) => {
                  setCategorySearch(e.target.value);
                  setCategoryPage(1);
                }}
                className="w-full !pl-9 pr-4 py-2 text-sm bg-gray-50/60 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 transition-all text-gray-800"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowCategoryModal(true)}
              className="admin-btn-primary flex items-center justify-center gap-2 whitespace-nowrap w-full sm:w-auto"
            >
              <FontAwesomeIcon icon={faPlus} className="text-xs" />
              <span>Create Category</span>
            </button>
          </div>

          {/* Create Category Modal */}
          {showCategoryModal && (
            <div className="!fixed !inset-0 !z-[1050] !flex !items-center !justify-center !bg-black/50 !backdrop-blur-[2px] !p-3 sm:!p-4">
              <div className="!bg-white !rounded-2xl !shadow-2xl !w-full !max-w-md !overflow-hidden !border !border-gray-200/80">
                <div className="!flex !items-center !justify-between !px-5 !py-4 !border-b !border-gray-100 !bg-gray-50/70">
                  <div className="!flex !items-center !gap-2.5">
             
                    <h3 className="!text-base sm:!text-lg !font-bold !text-gray-800 !m-0">Create Category</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCategoryModal(false)}
                    className="!w-8 !h-8 !flex !items-center !justify-center !text-gray-400 hover:!text-gray-700 hover:!bg-gray-100 !rounded-lg !border-0 !bg-transparent !cursor-pointer !transition-colors"
                    aria-label="Close modal"
                  >
                    <FontAwesomeIcon icon={faTimes} />
                  </button>
                </div>
                <form
                  onSubmit={async (e) => {
                    await handleAddCategory(e);
                  }}
                  className="!p-5 !space-y-4"
                >
                  <div>
                    <label className="!text-xs !font-semibold !text-gray-700 !mb-1.5 !block">
                      Category Name <span className="!text-red-500">*</span>
                    </label>
                    <div className="!relative">
                      <input
                        type="text"
                        placeholder="e.g. Sustainable Aviation, Blue Carbon, SAF..."
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        className="!w-full !pl-5 !pr-4 !py-2.5 !text-sm !bg-gray-50/70 !border !border-gray-200 !rounded-xl !outline-none focus:!bg-white focus:!border-emerald-600 focus:!ring-2 focus:!ring-emerald-500/20 !transition-all !font-medium !text-gray-800"
                      />
                    </div>
                  </div>
                  <div className="!flex !flex-col-reverse sm:!flex-row !items-stretch sm:!items-center !justify-end !gap-2 !pt-2">
                    <button
                      type="button"
                      onClick={() => setShowCategoryModal(false)}
                      className="!px-4 !py-2 !text-sm !font-medium !text-gray-600 !bg-gray-100 hover:!bg-gray-200 !rounded-xl !border-0 !cursor-pointer !transition-colors !text-center"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="admin-btn-primary !flex !items-center !justify-center !gap-2 !px-5 !py-2 !rounded-xl !text-sm"
                    >
                      <FontAwesomeIcon icon={faPlus} className="!text-xs" />
                      <span>Save</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Edit Category Modal */}
          {editingCategory && (
            <div
              className="!fixed !inset-0 !z-[1050] !flex !items-center !justify-center !bg-black/50 !backdrop-blur-[2px] !p-3 sm:!p-4"
              onClick={handleCancelEditCategory}
            >
              <div
                className="!bg-white !rounded-2xl !shadow-2xl !w-full !max-w-md !overflow-hidden !border !border-gray-200/80"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="!flex !items-center !justify-between !px-5 !py-4 !border-b !border-gray-100 !bg-gray-50/70">
                  <div className="!flex !items-center !gap-2.5">
                    <h3 className="!text-base sm:!text-lg !font-bold !text-gray-800 !m-0">Edit Category</h3>
                  </div>
                  <button
                    type="button"
                    onClick={handleCancelEditCategory}
                    className="!w-8 !h-8 !flex !items-center !justify-center !text-gray-400 hover:!text-gray-700 hover:!bg-gray-100 !rounded-lg !border-0 !bg-transparent !cursor-pointer !transition-colors"
                    aria-label="Close modal"
                  >
                    <FontAwesomeIcon icon={faTimes} />
                  </button>
                </div>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await handleSaveEditCategory(editingCategory);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      handleCancelEditCategory();
                    }
                  }}
                  className="!p-5 !space-y-4"
                >
                  <div>
                    <label className="!text-xs !font-semibold !text-gray-700 !mb-1.5 !block">
                      Category Name <span className="!text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Enter category name..."
                      value={editCategoryName}
                      onChange={(e) => setEditCategoryName(e.target.value)}
                      autoFocus
                      className="!w-full !px-4 !py-2.5 !text-sm !bg-gray-50/70 !border !border-gray-200 !rounded-xl !outline-none focus:!bg-white focus:!border-emerald-600 focus:!ring-2 focus:!ring-emerald-500/20 !transition-all !font-medium !text-gray-800"
                    />
                  </div>
                  <div>
                    <label className="!text-xs !font-semibold !text-gray-700 !mb-1.5 !block">
                      Order Position
                    </label>
                    <input
                      type="number"
                      min="1"
                      max={Math.max(1, categories.filter((c) => (c.name || c) !== "All").length)}
                      value={editCategoryOrder}
                      onChange={(e) => setEditCategoryOrder(e.target.value)}
                      className="!w-full !px-4 !py-2.5 !text-sm !bg-gray-50/70 !border !border-gray-200 !rounded-xl !outline-none focus:!bg-white focus:!border-emerald-600 focus:!ring-2 focus:!ring-emerald-500/20 !transition-all !font-semibold !text-gray-800"
                    />
                    <span className="!text-[11px] !text-gray-400 !mt-1 !block">
                      Enter a number between 1 and {Math.max(1, categories.filter((c) => (c.name || c) !== "All").length)}.
                    </span>
                  </div>
                  <div className="!flex !flex-col-reverse sm:!flex-row !items-stretch sm:!items-center !justify-end !gap-2 !pt-2">
                    <button
                      type="button"
                      onClick={handleCancelEditCategory}
                      className="!px-4 !py-2 !text-sm !font-medium !text-gray-600 !bg-gray-100 hover:!bg-gray-200 !rounded-xl !border-0 !cursor-pointer !transition-colors !text-center"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="admin-btn-primary !flex !items-center !justify-center !gap-2 !px-5 !py-2 !rounded-xl !text-sm"
                    >
                      <FontAwesomeIcon icon={faSave} className="!text-xs" />
                      <span>Save Changes</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Categories Table Container */}
          <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs overflow-hidden">


            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="bg-gray-50/80 border-b border-gray-200/80 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                    <th className="py-3 px-4 text-center w-28">Order</th>
                    <th className="py-3 px-4">Category Name</th>
                    <th className="py-3 px-4 text-center">Associated Blogs</th>
                    <th className="py-3 px-4 text-center w-32">Status</th>
                    <th className="py-3 px-4 text-center w-40">Sidebar in Blog Details</th>
                    <th className="py-3 px-4 text-right w-32">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(() => {
                    const nonAllCategories = categories
                      .filter((c) => (c.name || c) !== "All")
                      .sort((a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0));
                    const totalNonAll = nonAllCategories.length;

                    return nonAllCategories
                      .filter(
                        (cat) =>
                          !categorySearch.trim() ||
                          String(cat.name || cat)
                            .toLowerCase()
                            .includes(categorySearch.toLowerCase().trim())
                      )
                      .slice((categoryPage - 1) * 10, categoryPage * 10)
                      .map((cat, idx) => {
                        const catName = cat.name || cat;
                        const catKey = getCategoryKey(cat);
                        const globalIdx = nonAllCategories.findIndex(
                          (c) => getCategoryKey(c) === catKey
                        );
                        const catOrder = cat.sort_order !== undefined ? cat.sort_order : globalIdx + 1;
                        const isCatActive = cat.isActive !== undefined ? Boolean(cat.isActive) : true;
                        const isSidebarOn = cat.show_sidebar !== undefined ? Boolean(cat.show_sidebar) : true;
                        const blogCount = blogs.filter((b) =>
                          cat?.id && b.category_id
                            ? Number(b.category_id) === Number(cat.id)
                            : b.category === catName
                        ).length;

                        return (
                          <tr
                            key={cat.id || idx}
                            className="hover:bg-slate-50/70 transition-colors group"
                          >
                            {/* Order Column */}
                            <td className="py-3.5 px-4 text-center">
                              <span className="text-[13px] font-semibold text-gray-800">
                                {catOrder}
                              </span>
                            </td>

                            {/* Category Name */}
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-2.5">
                                <div>
                                  <span className="font-medium text-gray-800 text-[13.5px]">
                                    {catName}
                                  </span>
                                </div>
                              </div>
                            </td>

                            {/* Associated Blogs */}
                            <td className="py-3.5 px-4 text-center">
                              <button
                                type="button"
                                onClick={() => {
                                  setCategoryFilter(catName);
                                  setActiveSubTab("blogs");
                                }}
                                className={`!inline-flex !items-center !gap-1.5 !px-2.5 sm:!px-3.5 !py-1 sm:!py-1.5 !rounded-lg !text-[10.5px] sm:!text-xs !whitespace-nowrap !font-semibold !cursor-pointer !border-0 !shadow-xs !transition-all ${blogCount > 0
                                    ? "!bg-[#059669] hover:!bg-[#047857] !text-white"
                                    : "!bg-gray-200 hover:!bg-gray-300 !text-gray-700"
                                  }`}
                                title={`Manage blogs in ${catName}`}
                              >
                                <span>Manage Blogs ({blogCount})</span>
                              </button>
                            </td>

                            {/* Active / Inactive Status Toggle */}
                            <td className="!py-3.5 !px-4 !text-center">
                              <div
                                className="!inline-flex !items-center !justify-center !cursor-pointer !select-none"
                                onClick={() => handleToggleCategoryStatus(cat)}
                                title={isCatActive ? "Click to set Inactive" : "Click to set Active"}
                              >
                                <div
                                  className={`!w-9 !h-5 !rounded-full !p-0.5 !flex !items-center !shrink-0 !transition-colors !duration-200 !ease-in-out ${isCatActive ? "!bg-emerald-600" : "!bg-gray-300"
                                    }`}
                                >
                                  <div
                                    className={`!w-4 !h-4 !rounded-full !bg-white !shadow-sm !transform !transition-transform !duration-200 !ease-in-out ${isCatActive ? "!translate-x-4" : "!translate-x-0"
                                      }`}
                                  />
                                </div>
                              </div>
                            </td>

                            {/* Sidebar in Blog Details Toggle */}
                            <td className="py-3.5 px-4 text-center">
                              <div
                                className={`inline-flex items-center gap-2 select-none ${isCatActive ? "cursor-pointer" : "cursor-not-allowed opacity-50"}`}
                                onClick={() => isCatActive && handleToggleCategorySidebar(cat)}
                                title={!isCatActive ? "Enable category status to edit sidebar visibility" : (isSidebarOn ? "Click to hide sidebar in blog details (center blog)" : "Click to show sidebar in blog details")}
                              >
                                <div
                                  className={`w-9 h-5 !rounded-full !p-0.5 transition-colors duration-200 ease-in-out ${isCatActive && isSidebarOn ? "admin-btn-primary" : "bg-gray-300"
                                    }`}
                                >
                                  <div
                                    className={`w-4 h-4 rounded-full bg-white shadow-xs transform transition-transform duration-200 ease-in-out ${isCatActive && isSidebarOn ? "translate-x-4" : "translate-x-0"
                                      }`}
                                  />
                                </div>
                              
                              </div>
                            </td>

                            {/* Actions */}
                            <td className="py-3.5 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleStartEditCategory(cat)}
                                  className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border-0 bg-transparent cursor-pointer"
                                  title="Edit Category Name & Order"
                                >
                                  <EditIcon size={16} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteCategory(cat)}
                                  className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border-0 bg-transparent cursor-pointer"
                                  title="Delete Category"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      });
                  })()}
                </tbody>
              </table>
            </div>
            {(() => {
              const filteredCats = categories.filter(
                (cat) =>
                  (cat.name || cat) !== "All" &&
                  (!categorySearch.trim() ||
                    String(cat.name || cat)
                      .toLowerCase()
                      .includes(categorySearch.toLowerCase().trim()))
              );
              const totalCatPages = Math.ceil(filteredCats.length / 10);
              if (filteredCats.length <= 10) return null;
              const startEntry = (categoryPage - 1) * 10 + 1;
              const endEntry = Math.min(categoryPage * 10, filteredCats.length);
              return (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-gray-100 bg-gray-50/50 text-xs text-gray-600">
                  <span>
                    Showing {startEntry} to {endEntry} of {filteredCats.length} entries
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap justify-center">
                    <button
                      type="button"
                      onClick={() => setCategoryPage((p) => Math.max(1, p - 1))}
                      disabled={categoryPage === 1}
                      className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-700 font-medium hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                    >
                      Previous
                    </button>
                    {Array.from({ length: totalCatPages }, (_, i) => i + 1).map((pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => setCategoryPage(pageNum)}
                        className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer transition-colors border ${
                          categoryPage === pageNum
                            ? "admin-btn-primary border-transparent"
                            : "bg-white border-gray-200 text-gray-700 hover:bg-gray-100"
                        }`}
                      >
                        {pageNum}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setCategoryPage((p) => Math.min(totalCatPages, p + 1))}
                      disabled={categoryPage === totalCatPages}
                      className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-700 font-medium hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                    >
                      Next
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* TAB 2: BLOG LISTING */}
      {activeSubTab === "blogs" && (
        <div className="admin-card-surface !p-5">
          {/* Controls Bar */}
          <div className="admin-blog-controls flex items-center justify-between gap-3 flex-wrap">
            <div className="admin-blog-search-box">
              <FontAwesomeIcon
                icon={faSearch}
                className="absolute left-3 top-3 text-gray-400 text-xs"
              />
              <input
                type="text"
                placeholder="Search blog by title or keywords..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                >
                  <FontAwesomeIcon icon={faTimes} className="text-xs" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setCategoryFilter("All");
                setActiveSubTab("categories");
              }}
              className="group !inline-flex !items-center !gap-2 !px-3.5 !py-2 !text-xs !font-semibold !text-gray-700 !bg-white !border !border-gray-200 !rounded-lg !shadow-xs hover:!bg-blue-50 hover:!border-blue-300 hover:!text-blue-700 !transition-all !duration-200 !whitespace-nowrap !cursor-pointer"
            >
              <ArrowLeft size={14} className="transition-transform duration-200 group-hover:-translate-x-0.5" />
              <span>Back to Categories</span>
            </button>

            {/* <div className="flex items-center gap-3">
              <label className="text-xs font-semibold text-gray-600 whitespace-nowrap">
                Filter Category:
              </label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="text-xs font-medium px-3 py-2 border border-gray-300 rounded-lg outline-none bg-white text-gray-700 focus:border-[#2e7d32]"
              >
                {categories.map((c, idx) => {
                  const val = c.name || c;
                  return (
                    <option key={idx} value={val}>
                      {val}
                    </option>
                  );
                })}
              </select>
            </div> */}
          </div>

          {/* Blogs Table */}
          {loading ? (
            <div className="text-center py-16 text-gray-500">
              <Loader className="animate-spin mx-auto mb-2 text-[#2e7d32]" size={30} />
              <p className="text-sm">Loading blogs...</p>
            </div>
          ) : filteredBlogs.length === 0 ? (
            <div className="text-center py-16 text-gray-400 border border-dashed border-gray-200 rounded-xl">
              <FontAwesomeIcon icon={faNewspaper} className="text-4xl mb-3 text-gray-300" />
              <p className="text-sm font-semibold">No blogs found</p>
              <p className="text-xs text-gray-400 mt-1">Try resetting the filters or create a new blog post.</p>
            </div>
          ) : (
            <div className="admin-blog-table-container">
              <table className="admin-blog-table">
                <thead>
                  <tr>
                    <th style={{ width: "70px" }}>Image</th>
                    <th>Blog Details</th>
                    <th style={{ width: "160px" }}>Category</th>
                    <th style={{ width: "130px" }}>Date</th>
                    <th style={{ width: "130px", textAlign: "center" }}>Status</th>
                    <th style={{ width: "120px", textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedBlogs.map((post, idx) => {
                    const isPostActive = post.isActive !== undefined ? post.isActive : true;
                    const overallIndex = (currentPage - 1) * rowsPerPage + idx;
                    const postOrder = post.sort_order !== undefined ? post.sort_order : overallIndex + 1;
                    return (
                      <tr key={post.id}>
                        <td>
                          {post.image ? (
                            <img
                              src={post.image}
                              alt={post.title}
                              className="blog-thumb-mini"
                              onError={(e) => {
                                e.target.style.display = "none";
                              }}
                            />
                          ) : (
                            <span className="text-xs text-gray-400">No image</span>
                          )}
                        </td>
                        <td>
                          <div className="font-medium text-gray-800 text-[14px] line-clamp-2">
                        {post.title}
                          </div>
                        </td>
                        <td>
                          <span className="admin-status-badge admin-status-active">
                            {post.category}
                          </span>
                        </td>
                        <td className="text-xs text-gray-500 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <FontAwesomeIcon icon={faCalendarAlt} className="text-gray-400 text-[10px]" />
                            <span>{post.date || "Recent"}</span>
                          </div>
                        </td>
                        <td className="admin-table-col-status">
                          <div
                            className="blog-status-toggle-wrapper"
                            onClick={() => handleToggleStatus(post)}
                            title={isPostActive ? "Click to set Inactive" : "Click to set Active"}
                          >
                            <div className={`blog-toggle-switch ${isPostActive ? "active" : ""}`}>
                              <div className="blog-toggle-slider" />
                            </div>
                       
                          </div>
                        </td>
                        <td className="admin-table-col-actions">
                          <div className="admin-action-buttons">
                            <button
                              type="button"
                              className="admin-btn-manual"
                              onClick={() => handleOpenPreview(post)}
                              title="Instant Preview"
                            >
                              <EyeIcon size={18} />
                            </button>
                            <button
                              type="button"
                              className="admin-btn-edit"
                              onClick={() => handleOpenEditBlog(post)}
                              title="Edit Blog"
                            >
                              <EditIcon size={18} />
                            </button>
                            <button
                              type="button"
                              className="admin-btn-delete"
                              onClick={() => handleDeleteBlog(post)}
                              title="Delete Blog"
                              style={{ color: "red" }}
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Pagination Controls matching other admin tables */}
              {totalPages > 1 && (
                <div className="admin-pagination py-3 px-4 border-t border-gray-100 flex items-center justify-between">
                  <button
                    className="admin-pagination-btn"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                  >
                    Previous
                  </button>

                  <span className="admin-pagination-info text-xs font-semibold text-gray-600">
                    Page {currentPage} of {totalPages} ({filteredBlogs.length} total posts)
                  </span>

                  <button
                    className="admin-pagination-btn"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* MODAL: ADD / EDIT BLOG */}
      {showModal && (
        <div className="admin-blog-modal-backdrop">
          <div className="admin-blog-modal-content">
            <div className="admin-blog-modal-header !justify-end !py-3 !px-4">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100 transition-colors"
                title="Close"
              >
                <FontAwesomeIcon icon={faTimes} size="lg" />
              </button>
            </div>

            <form onSubmit={handleSaveBlog} className="flex flex-col flex-1 overflow-hidden">
              <div className="admin-blog-modal-body flex flex-col gap-4">
                {/* Category Dropdown (Left) & Sort Order + Blog Status Toggle (Right) */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-gray-700 uppercase whitespace-nowrap">
                      Category:
                    </span>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setShowCategoryDropdown((prev) => !prev)}
                        className={`flex items-center justify-between gap-2 min-w-[175px] !px-3 !py-1.5 text-xs !font-semibold !text-gray-800 !rounded-md border shadow-sm transition-all duration-200 cursor-pointer outline-none ${
                          showCategoryDropdown
                            ? "!bg-white !border-[#2e7d32] ring-2 ring-[#2e7d32]/15"
                            : "!bg-gray-50 !border-gray-300 hover:!bg-white hover:!border-gray-400"
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <FontAwesomeIcon
                            icon={faTag}
                            className="text-[11px] text-[#2e7d32] shrink-0"
                          />
                          <span className="truncate">
                            {currentBlog.category || "Select Category"}
                          </span>
                        </span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 text-gray-500 shrink-0 transition-transform duration-200 ${
                            showCategoryDropdown ? "rotate-180 text-[#2e7d32]" : ""
                          }`}
                        />
                      </button>

                      {showCategoryDropdown && (
                        <>
                          <div
                            className="fixed inset-0 z-40"
                            onClick={() => setShowCategoryDropdown(false)}
                          />
                          <div className="blog-category-dropdown-list absolute left-0 top-full mt-1.5 w-full min-w-[180px] bg-white border border-gray-200 rounded-md shadow-xl !p-1 z-50 max-h-48 overflow-y-auto space-y-0.5">
                            {(() => {
                              const available = categories
                                .map((c) => (typeof c === "object" ? c.name : c))
                                .filter((name) => name && name !== "All");
                              const options =
                                currentBlog.category &&
                                !available.includes(currentBlog.category)
                                  ? [currentBlog.category, ...available]
                                  : available;
                              return options.map((catName) => {
                                const isSelected = currentBlog.category === catName;
                                return (
                                  <button
                                    key={catName}
                                    type="button"
                                    onClick={() => {
                                      const existingBlog =
                                        isEditing && currentBlog.id
                                          ? blogs.find((b) => b.id === currentBlog.id)
                                          : null;
                                      const targetCatCount = blogs.filter(
                                        (b) =>
                                          b.category === catName &&
                                          b.id !== currentBlog.id
                                      ).length;
                                      const nextSortOrder =
                                        existingBlog && existingBlog.category === catName
                                          ? existingBlog.sort_order ?? 1
                                          : targetCatCount + 1;
                                      setCurrentBlog((prev) => ({
                                        ...prev,
                                        category: catName,
                                        sort_order: nextSortOrder,
                                      }));
                                      setShowCategoryDropdown(false);
                                    }}
                                    className={`w-full flex items-center justify-between gap-2 !px-2.5 !py-1.5 !rounded !border-0 text-xs text-left transition-all duration-150 cursor-pointer ${
                                      isSelected
                                        ? "!bg-[#ecfdf5] !text-[#166534] !font-semibold"
                                        : "!bg-transparent !text-gray-700 hover:!bg-gray-100 hover:!text-gray-900 !font-medium"
                                    }`}
                                  >
                                    <span className="truncate">{catName}</span>
                                    {isSelected && (
                                      <Check className="w-3.5 h-3.5 text-[#2e7d32] shrink-0" />
                                    )}
                                  </button>
                                );
                              });
                            })()}
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-bold text-gray-700 uppercase m-0 whitespace-nowrap">
                        Sort Order:
                      </label>
                      <input
                        type="number"
                        min="1"
                        max={Math.max(
                          1,
                          blogs.filter(
                            (b) => b.category === currentBlog.category && b.id !== currentBlog.id
                          ).length + 1
                        )}
                        disabled={
                          blogs.filter(
                            (b) => b.category === currentBlog.category && b.id !== currentBlog.id
                          ).length +
                            1 <=
                          1
                        }
                        placeholder="1"
                        value={currentBlog.sort_order ?? 1}
                        onChange={(e) => {
                          const maxOrder = Math.max(
                            1,
                            blogs.filter(
                              (b) => b.category === currentBlog.category && b.id !== currentBlog.id
                            ).length + 1
                          );
                          if (e.target.value === "") {
                            setCurrentBlog((prev) => ({ ...prev, sort_order: "" }));
                            return;
                          }
                          const num = Math.min(maxOrder, Math.max(1, Number(e.target.value)));
                          setCurrentBlog((prev) => ({ ...prev, sort_order: num }));
                        }}
                        className="w-16 px-2 py-1 !text-[13px] text-center border border-gray-300 rounded-lg outline-none focus:border-[#2e7d32] focus:ring-1 focus:ring-[#2e7d32] text-gray-800 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed"
                      />
                    </div>
                    <div
                      className="blog-status-toggle-wrapper"
                      onClick={() =>
                        setCurrentBlog((prev) => ({
                          ...prev,
                          isActive: !prev.isActive,
                        }))
                      }
                      title={currentBlog.isActive ? "Active" : "Inactive"}
                    >
                      <div className={`blog-toggle-switch ${currentBlog.isActive ? "active" : ""}`}>
                        <div className="blog-toggle-slider" />
                      </div>
                    </div>
                  </div>
                </div>
                {/* Title */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Blog Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter engaging blog title..."
                    value={currentBlog.title}
                    onChange={(e) => {
                      const newTitle = e.target.value;
                      setCurrentBlog((prev) => ({
                        ...prev,
                        title: newTitle,
                        meta_title: metaTitleManuallyEdited
                          ? prev.meta_title
                          : newTitle.slice(0, 70),
                      }));
                    }}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:border-[#2e7d32] focus:ring-1 focus:ring-[#2e7d32]"
                  />
                </div>

                {/* Cover Image Row */}
                <div>
                    <div className="flex items-center gap-2 mb-1">
                      <label className="block text-xs font-bold text-gray-700 uppercase">
                        Cover Image <span className="text-red-500">*</span>
                      </label>
                      <span className="text-[10.5px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                        16:9 ratio (1200×675 px)
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <label className="cursor-pointer flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#e8f5e9] text-[#1b5e20] hover:bg-[#c8e6c9] rounded-lg border border-[#a5d6a7] transition-all whitespace-nowrap">
                        <FontAwesomeIcon icon={faUpload} />
                        <span>Choose File</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleImageFileChange}
                        />
                      </label>
                      {currentBlog.image && (
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={currentBlog.image}
                            alt="Cover Preview"
                            className="w-44 h-24 object-contain bg-gray-100 rounded-lg border border-gray-300 shadow-sm flex-shrink-0"
                          />
                          <span className="text-[11px] text-gray-500 truncate">
                            Attached
                          </span>
                        </div>
                      )}
                      <p className="text-[11px] text-gray-400 italic m-0 flex-1">
                        Recommended: 16:9 ratio (e.g. 1200×675 px, max 500KB) for best display on website & social shares (LinkedIn, FB).
                      </p>
                    </div>
                  </div>

                {/* Tiptap Rich Text Area */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1 flex items-center justify-between">
                    <span>
                      Blog Body Content <span className="text-red-500">*</span>
                    </span>
                    <span className="text-[11px] font-normal text-gray-400">
                      Formatting, Tables, Images & Embeds supported
                    </span>
                  </label>
                  <TiptapEditor
                    value={currentBlog.htmlContent}
                    onChange={(data) =>
                      setCurrentBlog((prev) => ({ ...prev, htmlContent: data }))
                    }
                    placeholder="Write detailed blog paragraphs, insights, tables, or embeds here..."
                  />
                </div>

                {/* Author Information Section */}
                <div className="p-4 bg-blue-50/40 border border-blue-200/60 rounded-xl flex flex-col gap-3">
                  <div className="flex items-center justify-between border-b border-blue-100 pb-2">
                    <span className="text-xs font-bold text-blue-800 uppercase tracking-wider">
                      Author Details
                    </span>
                    <span className="text-[11px] font-semibold text-gray-400">Optional</span>
                  </div>

                  {/* Author Name */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Author Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. John Doe"
                      value={currentBlog.author_name || ""}
                      onChange={(e) =>
                        setCurrentBlog((prev) => ({ ...prev, author_name: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none bg-white focus:border-[#2e7d32] focus:ring-1 focus:ring-[#2e7d32]"
                    />
                  </div>

                  {/* Author Designation */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Author Designation
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Senior Aviation Analyst"
                      value={currentBlog.author_designation || ""}
                      onChange={(e) =>
                        setCurrentBlog((prev) => ({ ...prev, author_designation: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none bg-white focus:border-[#2e7d32] focus:ring-1 focus:ring-[#2e7d32]"
                    />
                  </div>

                  {/* Author Description */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Author Description
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Short bio or role of the author..."
                      value={currentBlog.author_description || ""}
                      onChange={(e) =>
                        setCurrentBlog((prev) => ({ ...prev, author_description: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none bg-white focus:border-[#2e7d32] focus:ring-1 focus:ring-[#2e7d32] resize-none"
                    />
                  </div>
                </div>

                {/* SEO Meta Information Section */}
                <div className="p-4 bg-emerald-50/40 border border-emerald-200/60 rounded-xl flex flex-col gap-3">
                  <div className="flex items-center justify-between border-b border-emerald-100 pb-2">
                    <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                      <FontAwesomeIcon icon={faGlobe} className="text-emerald-600" />
                      SEO Meta Tags
                    </span>
                    <span className="text-[11px] font-semibold text-gray-400">Optional</span>
                  </div>

                  {/* Meta Title */}
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <label className="text-xs font-semibold text-gray-700 m-0">
                        Meta Title
                      </label>
                      <span className={`text-[11px] font-mono ${(currentBlog.meta_title || "").length > 70 ? "text-red-500 font-bold" : "text-gray-400"}`}>
                        {(currentBlog.meta_title || "").length}/70
                      </span>
                    </div>
                    <input
                      type="text"
                      maxLength={70}
                      placeholder="e.g. Sustainable Aviation Fuel Guide | Green Flyers Club"
                      value={currentBlog.meta_title || ""}
                      onChange={(e) => {
                        setMetaTitleManuallyEdited(true);
                        setCurrentBlog((prev) => ({ ...prev, meta_title: e.target.value }));
                      }}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none bg-white focus:border-[#2e7d32] focus:ring-1 focus:ring-[#2e7d32]"
                    />
                  </div>

                  {/* Meta Description */}
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <label className="text-xs font-semibold text-gray-700 m-0">
                        Description of this post for Google Indexing.
                      </label>
                      <span className={`text-[11px] font-mono ${(currentBlog.meta_description || "").length > 160 ? "text-red-500 font-bold" : "text-gray-400"}`}>
                        {(currentBlog.meta_description || "").length}/160
                      </span>
                    </div>
                    <textarea
                      rows={2}
                      maxLength={160}
                      placeholder="Concise summary for Google search results ..."
                      value={currentBlog.meta_description || ""}
                      onChange={(e) =>
                        setCurrentBlog((prev) => ({ ...prev, meta_description: e.target.value.slice(0, 160) }))
                      }
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none bg-white focus:border-[#2e7d32] focus:ring-1 focus:ring-[#2e7d32] resize-none"
                    />
                  </div>

                  {/* Meta Keywords */}
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <label className="text-xs font-semibold text-gray-700 m-0">
                        Meta Keywords
                      </label>
                      <span className={`text-[11px] font-mono ${(currentBlog.meta_keywords || "").length > 500 ? "text-red-500 font-bold" : "text-gray-400"}`}>
                        {(currentBlog.meta_keywords || "").length}/500
                      </span>
                    </div>
                    <input
                      type="text"
                      maxLength={500}
                      placeholder="aviation, carbon offset, SAF, eco travel, net zero"
                      value={currentBlog.meta_keywords || ""}
                      onChange={(e) =>
                        setCurrentBlog((prev) => ({ ...prev, meta_keywords: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none bg-white focus:border-[#2e7d32] focus:ring-1 focus:ring-[#2e7d32]"
                    />
                  </div>
                </div>
              </div>

              <div className="admin-blog-modal-footer">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="admin-btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingBlog}
                  className="admin-btn-primary"
                >
                  {savingBlog ? (
                    <>
                      <Loader size={16} className="animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <FontAwesomeIcon icon={faSave} />
                      <span>{isEditing ? "Update Post" : "Publish"}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PREVIEW MODAL */}
      {showPreviewModal && previewPost && (
        <div className="admin-blog-modal-backdrop" onClick={() => setShowPreviewModal(false)}>
          <div
            className="blog-preview-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="blog-preview-header">
              <div className="flex items-center gap-3">
                <span className="bg-[#e8f5e9] text-[#1b5e20] text-xs font-bold px-3 py-1 rounded-full">
                  {previewPost.category || "General"}
                </span>
                <span className="text-xs text-gray-500 flex items-center gap-1.5">
                  <FontAwesomeIcon icon={faCalendarAlt} className="text-[#2e7d32]" />
                  {previewPost.date || "Recent"}
                </span>
              </div>
              <div className="flex items-center gap-3">

                <button
                  type="button"
                  onClick={() => setShowPreviewModal(false)}
                  className="text-gray-400 hover:text-gray-600 p-1 rounded-full transition-colors"
                >
                  <FontAwesomeIcon icon={faTimes} size="lg" />
                </button>
              </div>
            </div>

            <div className="blog-preview-body">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight mb-4">
                {previewPost.title}
              </h1>

              {previewPost.summary && (
                <p className="text-sm sm:text-base text-gray-600 italic bg-white p-4 rounded-xl border border-[#c8e6c9]/60 mb-6">
                  {previewPost.summary}
                </p>
              )}

              {previewPost.image && (
                <img
                  src={previewPost.image}
                  alt={previewPost.title}
                  className="blog-preview-hero-img"
                  onError={(e) => {
                    e.target.style.display = "none";
                  }}
                />
              )}

              <div className="blog-rendered-content">
                {previewPost.htmlContent ? (
                  <div
                    dangerouslySetInnerHTML={{ __html: previewPost.htmlContent }}
                  />
                ) : (
                  blocksToHtml(previewPost.content) ? (
                    <div
                      dangerouslySetInnerHTML={{
                        __html: blocksToHtml(previewPost.content),
                      }}
                    />
                  ) : (
                    <p className="text-gray-500">No content available for this post.</p>
                  )
                )}
              </div>
            </div>

            <div className="admin-blog-modal-footer">
              <button
                type="button"
                onClick={() => {
                  setShowPreviewModal(false);
                  handleOpenEditBlog(previewPost);
                }}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#2e7d32] hover:bg-[#1b5e20] rounded-lg transition-colors flex items-center gap-2"
              >
                <FontAwesomeIcon icon={faEdit} />
                <span>Edit this Post</span>
              </button>
              <button
                type="button"
                onClick={() => setShowPreviewModal(false)}
                className="px-4 py-2 text-sm font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBlog;
