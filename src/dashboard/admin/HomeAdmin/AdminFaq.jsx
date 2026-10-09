import React, { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import AdminFaqVisualEditor from "./AdminFaqVisualEditor";
import {
  faPlus,
  faTrash,
  faEdit,
  faSave,
  faArrowUp,
  faArrowDown,
  faEye,
  faEyeSlash,
} from "@fortawesome/free-solid-svg-icons";
import { Home, ArrowRight, Loader } from "lucide-react";
import Swal from "sweetalert2";
import { showToast } from "../../../utils/toast";
import {
  getFAQ,
  createFAQ,
  updateFAQ,
  deleteFAQ,
  getLandingContent,
  updateFaqContent,
} from "../../../api/manageHome";

const AdminFaq = () => {
  const [faqList, setFaqList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isOpenEditFaqVisual, setIsOpenEditFaqVisual] = useState(false);
  const [mainLoading, SetMainLoading] = useState(false);

  const [editedFaq, setEditedFaq] = useState({
    id: null,
    question: "",
    answer: "",
  });

  const [sectionTitle, setSectionTitle] = useState("");
  const [sectionDescription, setSectionDescription] = useState("");
  const [savingHeader, setSavingHeader] = useState(false);

  useEffect(() => {
    fetchFaqs();
    fetchFaqHeader();
  }, []);

  const fetchFaqHeader = async () => {
    try {
      const res = await getLandingContent();
      const faqContent = Array.isArray(res.data?.faqContent)
        ? res.data?.faqContent[0]
        : res.data?.faqContent;

      if (faqContent?.title) {
        setSectionTitle(faqContent.title);
      } else {
        setSectionTitle("Frequently Asked Questions");
      }

      const desc = faqContent?.description ?? faqContent?.subtitle;
      if (desc !== undefined && desc !== null && desc !== "") {
        setSectionDescription(desc);
      } else {
        setSectionDescription(
          "Get answers to common questions about carbon offsetting and sustainable travel",
        );
      }
    } catch {
      setSectionTitle("Frequently Asked Questions");
      setSectionDescription(
        "Get answers to common questions about carbon offsetting and sustainable travel",
      );
    }
  };

  const saveFaqHeader = async () => {
    if (!sectionTitle.trim()) {
      showToast.error("Title cannot be empty");
      return;
    }

    try {
      setSavingHeader(true);
      const payload = {
        title: sectionTitle.trim(),
        description: sectionDescription.trim(),
      };

      await updateFaqContent(payload);

      // Immediately update localStorage cache so landing page reflects change without delay
      try {
        const cached = localStorage.getItem("landing_content_cache");
        if (cached) {
          const parsed = JSON.parse(cached);
          parsed.faqTitle = sectionTitle.trim();
          parsed.faqDescription = sectionDescription.trim();
          localStorage.setItem("landing_content_cache", JSON.stringify(parsed));
        }
      } catch {}

      showToast.success("FAQ Title & Description saved successfully!");
      fetchFaqHeader();
    } catch (err) {
      console.error(err);
      showToast.error("Failed to save FAQ Title & Description");
    } finally {
      setSavingHeader(false);
    }
  };

  const fetchFaqs = async () => {
    try {
      SetMainLoading(true);
      const res = await getFAQ();

      if (res.status === 200) {
        setFaqList(res.data.data); // ✅ backend array
      }
    } catch (err) {
      showToast.error("Failed to load FAQs");
    } finally {
      SetMainLoading(false);
    }
  };

  // Truncate description for table display
  const truncateDescription = (description, maxLength = 30) => {
    if (description.length <= maxLength) return description;
    return description.substring(0, maxLength) + "...";
  };

  // ➤ Add New FAQ
  const addNewFaq = () => {
    setEditedFaq({ id: null, question: "", answer: "" });
    setIsEditing(false);
    setShowModal(true);
  };

  // ➤ Edit FAQ
  const editFaq = (faq) => {
    setEditedFaq(faq);
    setIsEditing(true);
    setShowModal(true);
  };

  const toggleStatus = async (faq) => {
    try {
      await updateFAQ(faq.id, {
        ...faq,
        isActive: !faq.isActive,
      });

      setFaqList((prev) =>
        prev.map((f) =>
          f.id === faq.id ? { ...f, isActive: !f.isActive } : f,
        ),
      );
    } catch {
      showToast.error("Status update failed");
    }
  };

  // ➤ Move Up
  const moveUp = async (index) => {
    if (index === 0) return;

    const newFaqs = [...faqList];
    const current = newFaqs[index];
    const above = newFaqs[index - 1];

    // 🔁 Swap order values
    const tempOrder = current.order;
    current.order = above.order;
    above.order = tempOrder;

    // 🔁 Optimistic UI swap
    [newFaqs[index], newFaqs[index - 1]] = [newFaqs[index - 1], newFaqs[index]];
    setFaqList(newFaqs);

    await updateTwoFaqs(current, above);
  };

  // ➤ Move Down
  const moveDown = async (index) => {
    if (index === faqList.length - 1) return;

    const newFaqs = [...faqList];
    const current = newFaqs[index];
    const below = newFaqs[index + 1];

    // 🔁 Swap order values
    const tempOrder = current.order;
    current.order = below.order;
    below.order = tempOrder;

    // 🔁 Optimistic UI swap
    [newFaqs[index], newFaqs[index + 1]] = [newFaqs[index + 1], newFaqs[index]];
    setFaqList(newFaqs);

    await updateTwoFaqs(current, below);
  };

  const updateTwoFaqs = async (faq1, faq2) => {
    try {
      const update = (faq) => {
        return updateFAQ(faq.id, {
          question: faq.question,
          answer: faq.answer,
          order: faq.order,
          isActive: faq.isActive,
        });
      };

      await Promise.all([update(faq1), update(faq2)]);
    } catch (error) {
      showToast.error("FAQ order update failed");
      fetchFaqs(); // 🔄 rollback from server
    }
  };

  const saveFaq = async () => {
    if (!editedFaq.question.trim() || !editedFaq.answer.trim()) {
      Swal.fire({
        icon: "error",
        title: "Oops...",
        text: "Please fill all fields",
      });
      return;
    }

    try {
      setLoading(true);

      const payload = {
        question: editedFaq.question,
        answer: editedFaq.answer,
        isActive: editedFaq.isActive ?? true,
        order: editedFaq.order ?? faqList.length + 1,
      };

      if (isEditing) {
        await updateFAQ(editedFaq.id, payload);
        showToast.success("FAQ updated successfully!");
      } else {
        await createFAQ(payload);
        showToast.success("FAQ added successfully!");
      }

      setShowModal(false);
      fetchFaqs();
    } catch (err) {
      showToast.error("Failed to save FAQ");
    } finally {
      setLoading(false);
    }
  };

  const deleteFaq = async (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "This FAQ will be permanently deleted!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, delete it",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteFAQ(id);
          showToast.success("FAQ deleted successfully!");
          fetchFaqs();
        } catch (error) {
          showToast.error("Failed to delete FAQ");
        }
      }
    });
  };

  const editFaqVisual = () => {
    setIsOpenEditFaqVisual(!isOpenEditFaqVisual);
  };

  return (
    <div className="admin-hero-panel">
      <div className="admin-dashboard-header flex justify-between items-center">
        <h1>Manage FAQ</h1>
        <div className="flex gap-2 items-center text-[12px]">
          <Home size={17} />
          <span>Dashboard</span>
          <ArrowRight size={15} />
          <span>Manage FAQ</span>
        </div>
      </div>

      {/* Edit FAQ Title & Description */}
      <div className="admin-table-container mb-4 p-4">
        <h2 className="text-base font-semibold mb-3 text-[#1e6091]">
          Edit FAQ Title & Description
        </h2>
        <div className="flex flex-col gap-3">
          <div className="admin-form-group mb-0">
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              Title
            </label>
            <input
              type="text"
              value={sectionTitle}
              onChange={(e) => setSectionTitle(e.target.value)}
              placeholder="e.g. Frequently Asked Questions"
              className="admin-input w-full"
            />
          </div>
          <div className="admin-form-group mb-0">
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              Description
            </label>
            <textarea
              value={sectionDescription}
              onChange={(e) => setSectionDescription(e.target.value)}
              placeholder="e.g. Get answers to common questions about carbon offsetting and sustainable travel"
              className="admin-input w-full"
              rows="3"
            />
          </div>
          <div className="flex justify-end">
            <button
              className="admin-btn-primary whitespace-nowrap min-w-[150px]"
              onClick={saveFaqHeader}
              disabled={savingHeader}
            >
              {savingHeader ? (
                <Loader size={16} className="dashboard-btn-spinner" />
              ) : (
                <FontAwesomeIcon icon={faSave} />
              )}
              Save Title & Description
            </button>
          </div>
        </div>
      </div>

      <div className="admin-section-header">
        <button className="admin-btn-primary" onClick={addNewFaq}>
          <FontAwesomeIcon icon={faPlus} /> Add FAQ
        </button>
      </div>

      {mainLoading ? (
        <div className="itinerary-loader-cell">
          <div class="spinner"></div>
        </div>
      ) : (
        <div className="admin-table-container">
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead className="admin-table-header">
                <tr>
                  <th>Question</th>
                  <th>Answer</th>
                  <th>Order</th>
                  <th>Status</th>
                  <th className="admin-table-col-actions">Actions</th>
                </tr>
              </thead>

              <tbody className="admin-table-body">
                {faqList.map((faq, index) => (
                  <tr key={faq.id}>
                    <td>{truncateDescription(faq.question)}</td>
                    <td>{truncateDescription(faq.answer)}</td>

                    {/* ORDER COLUMN */}
                    <td>
                      <div className="flex items-center gap-2">
                        <button
                          className="admin-btn-edit"
                          disabled={index === 0}
                          onClick={() => moveUp(index)}
                        >
                          <FontAwesomeIcon icon={faArrowUp} />
                        </button>

                        <span>{index + 1}</span>

                        <button
                          className="admin-btn-edit"
                          disabled={index === faqList.length - 1}
                          onClick={() => moveDown(index)}
                        >
                          <FontAwesomeIcon icon={faArrowDown} />
                        </button>
                      </div>
                    </td>

                    {/* STATUS COLUMN */}
                    <td>
                      <span
                        className={`admin-status-badge ${
                          faq.isActive
                            ? "admin-status-active"
                            : "admin-status-inactive"
                        }`}
                      >
                        {faq.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    {/* ACTIONS */}
                    <td className="admin-table-col-actions">
                      <div className="admin-action-buttons">
                        <button
                          className="admin-btn-edit"
                          onClick={() => editFaq(faq)}
                        >
                          <FontAwesomeIcon icon={faEdit} />
                        </button>

                        <button
                          className={`admin-btn-${
                            faq.isActive ? "warning" : "success"
                          }`}
                          onClick={() => toggleStatus(faq)}
                        >
                          <FontAwesomeIcon
                            icon={faq.isActive ? faEyeSlash : faEye}
                          />
                        </button>

                        <button
                          className="admin-btn-delete"
                          onClick={() => deleteFaq(faq.id)}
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
      )}

      {!mainLoading && <AdminFaqVisualEditor />}

      {/* MODAL */}
      {showModal && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-container">
            <div className="admin-modal-header">
              <h3>{isEditing ? "Edit FAQ" : "Add New FAQ"}</h3>
              <button
                className="admin-modal-close"
                onClick={() => setShowModal(false)}
              >
                ×
              </button>
            </div>

            <div className="admin-modal-content">
              <div className="admin-form-group">
                <label>Question</label>
                <input
                  type="text"
                  value={editedFaq.question}
                  onChange={(e) =>
                    setEditedFaq({
                      ...editedFaq,
                      question: e.target.value,
                    })
                  }
                  placeholder="Enter Question"
                  className="admin-form-input"
                />
              </div>

              <div className="admin-form-group">
                <label>Answer</label>
                <textarea
                  value={editedFaq.answer}
                  onChange={(e) =>
                    setEditedFaq({
                      ...editedFaq,
                      answer: e.target.value,
                    })
                  }
                  rows="4"
                  placeholder="Enter Answer"
                  className="admin-form-textarea"
                />
              </div>
            </div>

            <div className="admin-modal-actions">
              <button
                className="admin-btn-secondary"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>

              <button className="admin-btn-primary" onClick={saveFaq}>
                {loading ? (
                  <Loader size={18} className="dashboard-btn-spinner" />
                ) : (
                  <FontAwesomeIcon icon={faSave} />
                )}
                {isEditing ? "Update FAQ" : "Add FAQ"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminFaq;
