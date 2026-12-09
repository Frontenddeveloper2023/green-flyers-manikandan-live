import React, { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Home, ArrowRight, Loader } from "lucide-react";
import Swal from "sweetalert2";
import { showToast } from "../../../utils/toast";
import {
  faSave,
  faPlus,
  faTrash,
  faEdit,
  faArrowUp,
  faArrowDown,
  faImage,
  faEye,
  faEyeSlash,
} from "@fortawesome/free-solid-svg-icons";
import {
  addCarousel,
  getCarousel,
  updateCarousel,
  deleteCarousel,
} from "../../../api/manageHome";

const AdminHero = () => {
  const [slides, setSlides] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editedSlide, setEditedSlide] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCarousel();
  }, []);

  const fetchCarousel = async () => {
    try {
      setLoading(true);
      const res = await getCarousel();

      const normalized = res.data.data.map((slide) => ({
        ...slide,
        isActive:
          slide.isActive === true ||
          slide.isActive === 1 ||
          slide.isActive === "1" ||
          slide.isActive === "true",
      }));

      setSlides(normalized);
    } catch {
      showToast.error("Failed to load slides");
    } finally {
      setLoading(false);
    }
  };

  // Add new slide
  const addNewSlide = () => {
    const newSlide = {
      id: Date.now(),
      title: "",
      subtitle: "",
      image: "",
      gradient:
        "linear-gradient(135deg, var(--color-primary), var(--color-secondary))",
      order: slides.length + 1,
      isActive: true,
    };

    setEditedSlide(newSlide);
    setIsEditing(false);
    setShowModal(true);
  };

  // Edit slide
  const editSlide = (slide) => {
    setEditedSlide({ ...slide });
    setIsEditing(true);
    setShowModal(true);
  };

  const deleteSlide = (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "This slide will be permanently deleted!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, delete",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteCarousel(id);
          showToast.success("Slide deleted successfully!");
          fetchCarousel();
        } catch {
          showToast.error("Delete failed");
        }
      }
    });
  };

  const saveSlide = async () => {
    if (!editedSlide) return;

    if (!editedSlide.title || !editedSlide.title.trim()) {
      showToast.error("Title is required!");
      return;
    }
    if (!editedSlide.subtitle || !editedSlide.subtitle.trim()) {
      showToast.error("Description is required!");
      return;
    }
    if (!editedSlide.image) {
      showToast.error("Image is required!");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("title", editedSlide.title);
      formData.append("subtitle", editedSlide.subtitle);
      formData.append("isActive", editedSlide.isActive ? true : false);
      formData.append(
        "order",
        isEditing ? editedSlide.order : slides.length + 1,
      );

      if (editedSlide.image instanceof File) {
        formData.append("image", editedSlide.image);
      }

      if (isEditing) {
        formData.append("_method", "PUT"); // 🔥 Laravel
        await updateCarousel(editedSlide.id, formData);
        showToast.success("Slide updated successfully!");
      } else {
        await addCarousel(formData);
        showToast.success("Slide added successfully!");
      }

      setShowModal(false);
      setEditedSlide(null);
      fetchCarousel();
    } catch (err) {
      showToast.error("Operation failed");
    } finally {
      setLoading(false);
    }
  };

  // Cancel editing
  const cancelEdit = () => {
    setShowModal(false);
    setEditedSlide(null);
  };

  const moveSlideUp = async (index) => {
    if (index === 0) return;

    const newSlides = [...slides];

    const current = newSlides[index];
    const above = newSlides[index - 1];

    // swap order values
    const tempOrder = current.order;
    current.order = above.order;
    above.order = tempOrder;

    // swap positions
    [newSlides[index], newSlides[index - 1]] = [
      newSlides[index - 1],
      newSlides[index],
    ];

    setSlides(newSlides); // ⚡ INSTANT UI

    await updateTwoSlides(current, above);
  };

  const moveSlideDown = async (index) => {
    if (index === slides.length - 1) return;

    const newSlides = [...slides];

    const current = newSlides[index];
    const below = newSlides[index + 1];

    const tempOrder = current.order;
    current.order = below.order;
    below.order = tempOrder;

    [newSlides[index], newSlides[index + 1]] = [
      newSlides[index + 1],
      newSlides[index],
    ];

    setSlides(newSlides); // ⚡ INSTANT UI

    await updateTwoSlides(current, below);
  };

  const toggleSlideActive = async (id) => {
    const slide = slides.find((s) => s.id === id);
    if (!slide) return;

    const formData = new FormData();
    formData.append("title", slide.title);
    formData.append("subtitle", slide.subtitle);
    formData.append("order", slide.order);
    formData.append("isActive", slide.isActive ? false : true);
    formData.append("_method", "PUT");

    try {
      setLoading(true);
      await updateCarousel(id, formData);
      fetchCarousel();
    } catch {
      showToast.error("Status update failed");
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setEditedSlide((prev) => ({
      ...prev,
      image: file, // backend
      preview: URL.createObjectURL(file), // frontend
    }));
  };

  // Truncate description for table display
  const truncateDescription = (description, maxLength = 25) => {
    if (description.length <= maxLength) return description;
    return description.substring(0, maxLength) + "...";
  };

  const updateTwoSlides = async (slide1, slide2) => {
    try {
      const update = (slide) => {
        const fd = new FormData();
        fd.append("title", slide.title);
        fd.append("subtitle", slide.subtitle);
        fd.append("order", slide.order);
        fd.append("isActive", slide.isActive ? "true" : "false");
        fd.append("_method", "PUT");

        return updateCarousel(slide.id, fd);
      };

      await Promise.all([update(slide1), update(slide2)]);
    } catch {
      showToast.error("Order update failed");
      fetchCarousel(); // fallback
    }
  };

  return (
    <div className="admin-hero-panel">
      <div className="admin-dashboard-header flex justify-between items-center">
        <h1 className="">Hero Section Management</h1>
        <div className="flex flex-wrap gap-2 items-center text-[12px]">
          <div className="icon flex gap-1 items-center">
            <Home size={17} />
            <span>Dashboard</span>
          </div>
          <ArrowRight size={15} />
          <div className="div">Hero Section</div>
        </div>
      </div>

      <div className="admin-section-header">
        <div className="admin-action-buttons">
          <button className="admin-btn-primary" onClick={addNewSlide}>
            <FontAwesomeIcon icon={faPlus} />
            Add New Slide
          </button>
        </div>
      </div>

      {/* Slides Table */}
      <div className="admin-table-container">
        <div className="admin-table-scroll">
          <table className="admin-table">
            <thead className="admin-table-header">
              <tr>
                <th className="admin-table-col-id">No</th>
                <th className="admin-table-col-name">Title</th>
                <th className="admin-table-col-name">Image</th>
                <th className="admin-table-col-description">Description</th>
                <th className="">Order</th>
                <th className="admin-table-col-status">Status</th>
                <th className="admin-table-col-actions">Actions</th>
              </tr>
            </thead>
            <tbody className="admin-table-body">
              {loading && (
                <tr>
                  <td colSpan="10">
                    <div className="itinerary-loader-cell">
                      <div class="spinner"></div>
                    </div>
                  </td>
                </tr>
              )}

              {!loading && slides.length === 0 && (
                <tr>
                  <td colSpan="7" className="admin-table-empty">
                    <p>No Slides</p>
                  </td>
                </tr>
              )}

              {!loading &&
                slides.length > 0 &&
                slides.map((slide, index) => (
                  <tr
                    key={slide.id}
                    className={!slide.isActive ? "inactive" : ""}
                  >
                    <td className="admin-table-col-id">{index + 1}</td>

                    <td className="admin-table-col-name">
                      <div className="user-name">
                        {truncateDescription(slide.title)}
                      </div>
                    </td>

                    {/* ✅ IMAGE COLUMN (FIXED) */}
                    <td className="admin-table-col-name">
                      {slide.image ? (
                        <div className="slide-preview">
                          <img
                            src={`${import.meta.env.VITE_IMAGE_API_URL}${slide.image}`}
                            alt="Preview"
                          />
                        </div>
                      ) : (
                        <span>No Image</span>
                      )}
                    </td>

                    <td className="admin-table-col-description">
                      {truncateDescription(slide.subtitle)}
                    </td>

                    <td>
                      <div className="flex items-center gap-2">
                        <button
                          className="admin-btn-edit"
                          onClick={() => moveSlideUp(index)}
                          disabled={index === 0}
                        >
                          <FontAwesomeIcon icon={faArrowUp} />
                        </button>

                        <span className="order-number">{index + 1}</span>

                        <button
                          className="admin-btn-edit"
                          onClick={() => moveSlideDown(index)}
                          disabled={index === slides.length - 1}
                        >
                          <FontAwesomeIcon icon={faArrowDown} />
                        </button>
                      </div>
                    </td>

                    <td className="admin-table-col-status">
                      <span
                        className={`admin-status-badge ${
                          slide.isActive
                            ? "admin-status-active"
                            : "admin-status-inactive"
                        }`}
                      >
                        {slide.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="admin-table-col-actions">
                      <div className="admin-action-buttons">
                        <button
                          className="admin-btn-edit"
                          onClick={() => editSlide(slide)}
                        >
                          <FontAwesomeIcon icon={faEdit} />
                        </button>

                        <button
                          className={`admin-btn-${
                            slide.isActive ? "warning" : "success"
                          }`}
                          onClick={() => toggleSlideActive(slide.id)}
                        >
                          <FontAwesomeIcon
                            icon={slide.isActive ? faEyeSlash : faEye}
                          />
                        </button>

                        <button
                          className="admin-btn-delete"
                          onClick={() => deleteSlide(slide.id)}
                        >
                          <FontAwesomeIcon icon={faTrash} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal for Add/Edit Slide */}
      {showModal && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-container">
            <div className="admin-modal-header">
              <h3>{isEditing ? "Edit Slide" : "Add New Slide"}</h3>
              <button className="admin-modal-close" onClick={cancelEdit}>
                ×
              </button>
            </div>

            <div className="admin-modal-content">
              <div className="admin-form-group">
                <div className="flex items-center justify-between mb-1">
                  <label className="!mb-0">Slide Title</label>
                  <span className="text-xs text-gray-500">
                    Max. Characters up to 255 ({(editedSlide?.title || "").length}/255)
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={255}
                  value={editedSlide?.title || ""}
                  onChange={(e) =>
                    setEditedSlide({ ...editedSlide, title: e.target.value.slice(0, 255) })
                  }
                  placeholder="Enter slide title"
                  className="admin-form-input"
                />
              </div>

              <div className="admin-form-group">
                <div className="flex items-center justify-between mb-1">
                  <label className="!mb-0">Slide Description</label>
                  <span className="text-xs text-gray-500">
                    Max. Characters up to 255 ({(editedSlide?.subtitle || "").length}/255)
                  </span>
                </div>
                <textarea
                  maxLength={255}
                  value={editedSlide?.subtitle || ""}
                  onChange={(e) =>
                    setEditedSlide({ ...editedSlide, subtitle: e.target.value.slice(0, 255) })
                  }
                  placeholder="Enter slide description"
                  rows="4"
                  className="admin-form-textarea"
                />
              </div>

              <div className="admin-form-group">
                <label>Slide Image (Max Size: 992 × 900 px)</label>
                <div className="image-upload-section">
                  {editedSlide?.image && (
                    <div className="image-preview">
                      <img
                        src={
                          editedSlide.preview
                            ? editedSlide.preview
                            : `${import.meta.env.VITE_IMAGE_API_URL}${editedSlide.image}`
                        }
                        alt="Preview"
                      />
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="file-input"
                    id="slide-image"
                  />
                </div>
              </div>

              <div className="">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={!!editedSlide?.isActive}
                    onChange={(e) =>
                      setEditedSlide((prev) => ({
                        ...prev,
                        isActive: e.target.checked, // ✅ true or false
                      }))
                    }
                  />
                  <span className="active-slide">Active Slide</span>
                </label>
              </div>
            </div>

            <div className="admin-modal-actions">
              <button className="admin-btn-secondary" onClick={cancelEdit}>
                Cancel
              </button>
              <button className="admin-btn-primary" onClick={saveSlide}>
                {loading ? (
                  <Loader size={18} className="dashboard-btn-spinner" />
                ) : (
                  <FontAwesomeIcon icon={faSave} />
                )}

                {isEditing ? "Update Slide" : "Add Slide"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminHero;
