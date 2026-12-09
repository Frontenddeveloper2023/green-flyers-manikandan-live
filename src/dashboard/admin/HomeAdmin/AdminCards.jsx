import React, { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSave,
  faPlus,
  faTrash,
  faEdit,
  faArrowUp,
  faArrowDown,
  faEye,
  faEyeSlash,
  faImage,
} from "@fortawesome/free-solid-svg-icons";

import DynamicIcon from "../../../components/DynamicIcon";
import { Home, ArrowRight, Loader } from "lucide-react";
import Swal from "sweetalert2";
import { showToast } from "../../../utils/toast";
import {
  addCard,
  getCard,
  updateCard,
  deleteCard,
  getLandingContent,
  updateCardContent,
} from "../../../api/manageHome";

// Render icon dynamically
const renderIcon = (iconName) => {
  if (!iconName) return null;

  return <DynamicIcon name={iconName} className="info" size={22} />;
};

const AdminCards = () => {
  const [cards, setCards] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editedCard, setEditedCard] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sectionTitle, setSectionTitle] = useState("");
  const [savingTitle, setSavingTitle] = useState(false);

  useEffect(() => {
    fetchCards();
    fetchSectionTitle();
  }, []);

  const fetchSectionTitle = async () => {
    try {
      const res = await getLandingContent();
      const cardContent = res.data?.cardContent;
      if (cardContent?.title) {
        setSectionTitle(cardContent.title);
      } else {
        setSectionTitle("Reimagining Voluntary Travel Offsets using Gamification");
      }
    } catch {
      setSectionTitle("Reimagining Voluntary Travel Offsets using Gamification");
    }
  };

  const saveSectionTitle = async () => {
    if (!sectionTitle.trim()) {
      showToast.error("Title cannot be empty");
      return;
    }

    try {
      setSavingTitle(true);
      const payload = {
        title: sectionTitle.trim(),
      };

      await updateCardContent(payload);

      // Immediately update localStorage cache so landing page reflects change without delay
      try {
        const cached = localStorage.getItem("landing_content_cache");
        if (cached) {
          const parsed = JSON.parse(cached);
          parsed.cardTitle = sectionTitle.trim();
          localStorage.setItem("landing_content_cache", JSON.stringify(parsed));
        }
      } catch {}

      showToast.success("Card Section Title saved successfully!");
    } catch (err) {
      console.error(err);
      showToast.error("Failed to save Card Section Title");
    } finally {
      setSavingTitle(false);
    }
  };

  const fetchCards = async () => {
    try {
      setLoading(true);
      const res = await getCard();

      const normalized = res.data.data.map((card) => ({
        ...card,
        description: card.description || card.subtitle || "",
        subtitle: card.description || card.subtitle || "",
        isActive:
          card.isActive === true ||
          card.isActive === 1 ||
          card.isActive === "1" ||
          card.isActive === "true",
      }));

      setCards(normalized);
    } catch {
      showToast.error("Failed to load cards");
    } finally {
      setLoading(false);
    }
  };

  // Add card
  const addNewCard = () => {
    const newCard = {
      id: Date.now(),
      title: "",
      description: "",
      subtitle: "",
      image: "",
      gradient:
        "linear-gradient(135deg, var(--color-primary), var(--color-secondary))",
      order: cards.length + 1,
      isActive: true,
    };

    setEditedCard(newCard);
    setIsEditing(false);
    setShowModal(true);
  };

  // Edit card
  const editCard = (card) => {
    setEditedCard({ ...card });
    setIsEditing(true);
    setShowModal(true);
  };

  const handleDeleteCard = (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "This card will be deleted permanently!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, delete it",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteCard(id); // API call
          showToast.success("Card deleted successfully!");
          fetchCards();
        } catch {
          showToast.error("Delete failed");
        }
      }
    });
  };

  // Save card
  // const saveCard = () => {
  //     if (isEditing) {
  //         setCards(cards.map((card) =>
  //             card.id === editedCard.id ? editedCard : card
  //         ));

  //         showToast.success("Card updated successfully!", {
  //             position: "top-right",
  //             autoClose: 1500,
  //         });

  //     } else {
  //         setCards([...cards, { ...editedCard, id: Date.now() }]);

  //         showToast.success("New card added successfully!", {
  //             position: "top-right",
  //             autoClose: 1500,
  //         });
  //     }

  //     setShowModal(false);
  // };

  const saveCard = async () => {
    if (!editedCard) return;

    if (!editedCard.title?.trim()) {
      showToast.warning("Please enter a card title.");
      return;
    }

    const cardDesc = (editedCard.description ?? editedCard.subtitle ?? "").trim();
    if (!cardDesc) {
      showToast.warning("Please enter a card description.");
      return;
    }

    if (!editedCard.icon?.trim()) {
      showToast.warning("Please enter an icon name.");
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("title", editedCard.title.trim());
      formData.append("description", cardDesc);
      formData.append("subtitle", cardDesc);
      formData.append("icon", editedCard.icon.trim());
      formData.append("gradient", editedCard.gradient);
      formData.append("order", editedCard.order || cards.length + 1);
      formData.append("isActive", editedCard.isActive ? true : false);

      if (isEditing) {
        formData.append("_method", "PUT"); // Laravel
        await updateCard(editedCard.id, formData);
        showToast.success("Card updated successfully!");
      } else {
        await addCard(formData);
        showToast.success("Card added successfully!");
      }

      setShowModal(false);
      setEditedCard(null);
      fetchCards();
    } catch (err) {
      const errors = err?.response?.data?.errors;
      const firstError = errors ? Object.values(errors).flat()[0] : null;
      const message =
        firstError ||
        err?.response?.data?.message ||
        "Failed to save card. Please check your inputs and try again.";
      showToast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const moveCardUp = async (index) => {
    if (index === 0) return;

    const newCards = [...cards];
    const current = newCards[index];
    const above = newCards[index - 1];

    // Swap order values
    const tempOrder = current.order;
    current.order = above.order;
    above.order = tempOrder;

    // Swap positions in the array (optimistic UI)
    [newCards[index], newCards[index - 1]] = [
      newCards[index - 1],
      newCards[index],
    ];
    setCards(newCards);

    await updateTwoCards(current, above);
  };

  const moveCardDown = async (index) => {
    if (index === cards.length - 1) return;

    const newCards = [...cards];
    const current = newCards[index];
    const below = newCards[index + 1];

    // Swap order values
    const tempOrder = current.order;
    current.order = below.order;
    below.order = tempOrder;

    // Swap positions in the array (optimistic UI)
    [newCards[index], newCards[index + 1]] = [
      newCards[index + 1],
      newCards[index],
    ];
    setCards(newCards);

    await updateTwoCards(current, below);
  };

  const updateTwoCards = async (card1, card2) => {
    try {
      const update = (card) => {
        const fd = new FormData();
        fd.append("title", card.title);
        fd.append("subtitle", card.subtitle);
        fd.append("icon", card.icon);
        fd.append("gradient", card.gradient);
        fd.append("order", card.order);
        fd.append("isActive", card.isActive ? true : false);
        fd.append("_method", "PUT");
        return updateCard(card.id, fd);
      };

      await Promise.all([update(card1), update(card2)]);
    } catch {
      showToast.error("Order update failed");
      fetchCards(); // fallback to reload
    }
  };

  const toggleCardActive = async (card) => {
    const formData = new FormData();
    formData.append("title", card.title);
    formData.append("subtitle", card.subtitle);
    formData.append("icon", card.icon);
    formData.append("gradient", card.gradient);
    formData.append("order", card.order);
    formData.append("isActive", card.isActive ? false : true);
    formData.append("_method", "PUT");

    try {
      await updateCard(card.id, formData);
      fetchCards();
    } catch {
      showToast.error("Status update failed");
    }
  };

  // Upload card image
  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();

    reader.onload = (e) => {
      setEditedCard({ ...editedCard, image: e.target.result });
    };
    reader.readAsDataURL(file);
  };

  // Truncate description for table display
  const truncateDescription = (description, maxLength = 25) => {
    if (description.length <= maxLength) return description;
    return description.substring(0, maxLength) + "...";
  };

  return (
    <div className="admin-hero-panel">
      <div className="admin-dashboard-header flex justify-between items-center">
        <h1>Manage Cards</h1>
        <div className="flex gap-2 items-center text-[12px]">
          <Home size={17} />
          <span>Dashboard</span>
          <ArrowRight size={15} />
          <span>Manage Cards</span>
        </div>
      </div>

      {/* Edit Section Title */}
      <div className="admin-table-container mb-4 p-4">
        <h2 className="text-base font-semibold mb-3 text-[#1e6091]">
          Edit Card Section Title
        </h2>
        <div className="flex flex-col sm:flex-row gap-3 items-end">
          <div className="admin-form-group flex-1 w-full mb-0">
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              Section Title (Displayed on landing page)
            </label>
            <input
              type="text"
              value={sectionTitle}
              onChange={(e) => setSectionTitle(e.target.value)}
              placeholder="e.g. Reimagining Voluntary Travel Offsets using Gamification"
              className="admin-input w-full"
            />
          </div>
          <button
            className="admin-btn-primary whitespace-nowrap min-w-[130px]"
            onClick={saveSectionTitle}
            disabled={savingTitle}
          >
            {savingTitle ? (
              <Loader size={16} className="dashboard-btn-spinner" />
            ) : (
              <FontAwesomeIcon icon={faSave} />
            )}
            Save Title
          </button>
        </div>
      </div>

      <div className="admin-section-header">
        <button className="admin-btn-primary" onClick={addNewCard}>
          <FontAwesomeIcon icon={faPlus} /> Add New Card
        </button>
      </div>

      {/* Table */}
      <div className="admin-table-container">
        <div className="admin-table-scroll">
          <table className="admin-table">
            <thead className="admin-table-header">
              <tr>
                <th className="admin-table-col-id">No</th>
                <th className="admin-table-col-name">Title</th>
                <th className="admin-table-col-name">Icon</th>
                <th className="admin-table-col-description">Description</th>
                <th className="">Order</th>
                <th className="admin-table-col-status">Status</th>
                <th className="admin-table-col-actions">Actions</th>
              </tr>
            </thead>

            <tbody className="admin-table-body">
              {loading && (
                <tr>
                  <td colSpan="7">
                    <div className="itinerary-loader-cell">
                      <div className="spinner"></div>
                    </div>
                  </td>
                </tr>
              )}

              {!loading && cards.length === 0 && (
                <tr>
                  <td colSpan="7" className="admin-table-empty">
                    <p>No Cards</p>
                  </td>
                </tr>
              )}

              {!loading &&
                cards.map((card, index) => (
                  <tr key={card.id}>
                    <td className="admin-table-col-id">{index + 1}</td>

                    <td className="admin-table-col-name">
                      <div className="user-info">
                        <div>
                          <div className="user-name">
                            {truncateDescription(card.title)}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="admin-table-col-name icon-col py-2">
                      {card.icon && (
                        <div
                          className="step-icon"
                          style={{ background: card.gradient }}
                        >
                          {renderIcon(card.icon)}
                        </div>
                      )}
                    </td>

                    <td className="admin-table-col-description">
                      <div className="admin-vendor-description">
                        {truncateDescription(card.description || card.subtitle || "")}
                      </div>
                    </td>

                    <td className="admin-table-col-actions">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => moveCardUp(index)}
                          disabled={index === 0}
                          className="admin-btn-edit"
                        >
                          <FontAwesomeIcon icon={faArrowUp} />
                        </button>

                        <span className="order-number">{card.order}</span>

                        <button
                          className="admin-btn-edit"
                          onClick={() => moveCardDown(index)}
                          disabled={index === cards.length - 1}
                        >
                          <FontAwesomeIcon icon={faArrowDown} />
                        </button>
                      </div>
                    </td>

                    <td className="admin-table-col-status">
                      <span
                        className={`admin-status-badge ${card.isActive ? "admin-status-active" : "admin-status-inactive"}`}
                      >
                        {card.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="admin-table-col-actions">
                      <div className="admin-action-buttons">
                        <button
                          className="admin-btn-edit"
                          onClick={() => editCard(card)}
                          title="Edit"
                        >
                          <FontAwesomeIcon icon={faEdit} />
                        </button>

                        <button
                          className={`admin-btn-${card.isActive ? "warning" : "success"}`}
                          onClick={() => toggleCardActive(card)}
                          title={card.isActive ? "Deactivate" : "Activate"}
                        >
                          <FontAwesomeIcon
                            icon={card.isActive ? faEyeSlash : faEye}
                          />
                        </button>

                        <button
                          className="admin-btn-delete"
                          onClick={() => handleDeleteCard(card.id)}
                          title="Delete"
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

      {/* Modal */}
      {showModal && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-container">
            <div className="admin-modal-header">
              <h3>{isEditing ? "Edit Card" : "Add New Card"}</h3>
              <button
                className="admin-modal-close"
                onClick={() => setShowModal(false)}
              >
                ×
              </button>
            </div>

            <div className="admin-modal-content">
              <div className="admin-form-group">
                <div className="flex items-center justify-between mb-1">
                  <label className="!mb-0">
                    Title <span className="text-red-500">*</span>
                  </label>
                  <span className="text-xs text-gray-500">
                    Max. Characters up to 255 ({(editedCard?.title || "").length}/255)
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={255}
                  value={editedCard?.title || ""}
                  onChange={(e) =>
                    setEditedCard({ ...editedCard, title: e.target.value.slice(0, 255) })
                  }
                  placeholder="Enter Card title"
                  className="admin-form-input"
                />
              </div>

              <div className="admin-form-group">
                <div className="flex items-center justify-between mb-1">
                  <label className="!mb-0">
                    Description <span className="text-red-500">*</span>
                  </label>
                  <span className="text-xs text-gray-500">
                    Max. Characters up to 255 ({(editedCard?.description ?? editedCard?.subtitle ?? "").length}/255)
                  </span>
                </div>
                <textarea
                  maxLength={255}
                  value={editedCard?.description ?? editedCard?.subtitle ?? ""}
                  onChange={(e) => {
                    const val = e.target.value.slice(0, 255);
                    setEditedCard({
                      ...editedCard,
                      description: val,
                      subtitle: val,
                    });
                  }}
                  placeholder="Enter Card description"
                  rows="4"
                  className="admin-form-textarea"
                />
              </div>

              <div className="admin-form-group">
                <label>
                  Icon Name (react-icons) <span className="text-red-500">*</span> -{" "}
                  <a
                    href="https://react-icons.github.io/react-icons/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Icon Link
                  </a>
                </label>

                <div className="image-upload-section">
                  {editedCard?.icon && (
                    <div className="image-preview">
                      <div
                        className="step-icon"
                        style={{ background: editedCard.gradient }}
                      >
                        {renderIcon(editedCard.icon)}
                      </div>
                    </div>
                  )}

                  <input
                    type="text"
                    placeholder="e.g. FaLeaf, MdHome, IoAirplane"
                    value={editedCard.icon}
                    onChange={(e) =>
                      setEditedCard({
                        ...editedCard,
                        icon: e.target.value,
                      })
                    }
                    className="file-input"
                  />
                </div>
              </div>

              <div className="admin-form-group">
                <label>Background Gradient</label>
                <select
                  value={editedCard.gradient}
                  onChange={(e) =>
                    setEditedCard({ ...editedCard, gradient: e.target.value })
                  }
                >
                  <option value="linear-gradient(135deg, var(--color-secondary) 0%, #1565c0 100%)">
                    Blue Gradient
                  </option>
                  <option value="linear-gradient(135deg, red 0%, #ff0000 100%)">
                    Red Gradient
                  </option>
                  <option value="linear-gradient(135deg, #FFBF00 0%, #FFBF00 100%)">
                    Yellow Gradient
                  </option>
                  <option value="linear-gradient(135deg, var(--color-primary) 0%, #388e3c 100%)">
                    Green Gradient
                  </option>
                </select>
              </div>

              <div className="div">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={editedCard?.isActive || false}
                    onChange={(e) =>
                      setEditedCard({
                        ...editedCard,
                        isActive: e.target.checked,
                      })
                    }
                  />
                  <span className="active-slide">Active Slide</span>
                </label>
              </div>
            </div>

            <div className="admin-modal-actions">
              <button
                className="admin-btn-secondary"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>

              <button className="admin-btn-primary" onClick={saveCard}>
                {loading ? (
                  <Loader size={18} className="dashboard-btn-spinner" />
                ) : (
                  <FontAwesomeIcon icon={faSave} />
                )}
                {isEditing ? "Update" : "Add Card"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCards;
