import React, { useState, useEffect } from "react";
import { Home, ArrowRight } from "lucide-react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { showToast } from "../../../utils/toast";
import { Loader } from "lucide-react";
import {
  createTeam,
  getTeam,
  updateTeam,
  deleteTeam,
  getTeamIntroduction,
  updateTeamIntroduction,
} from "../../../api/manageHome";
import {
  faPlus,
  faEdit,
  faTrash,
  faEye,
  faEyeSlash,
  faArrowDown,
  faArrowUp,
  faSave,
} from "@fortawesome/free-solid-svg-icons";

function AdminTermsofService() {
  const [mainLoading, SetMainLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [terms, setTerms] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [sectionContent, setSectionContent] = useState("");
  const [introId, setIntroId] = useState(1);

  const [currentSection, setCurrentSection] = useState({
    id: null,
    title: "",
    content: [""],
    isActive: true,
  });

  useEffect(() => {
    fetchTerms();
    fetchIntroduction();
  }, []);

  const fetchTerms = async () => {
    try {
      SetMainLoading(true);
      const res = await getTeam();
      const normalized = res.data.data.map((section) => ({
        ...section,
        content: Array.isArray(section.content)
          ? section.content
          : JSON.parse(section.content || "[]"),
      }));

      setTerms(normalized);
      // showToast.success("Teams of Service loaded ✅");
    } catch {
      showToast.error("Failed to load terms");
    } finally {
      SetMainLoading(false);
    }
  };

  const fetchIntroduction = async () => {
    try {
      const res = await getTeamIntroduction(introId);

      if (res?.data?.status) {
        // setIntroId(res.data.data.id);
        setSectionContent(res.data.data.content);
      }
    } catch (err) {
      console.error(err);
      showToast.error("Failed to load introduction ❌");
    }
  };

  /* ---------- HELPERS ---------- */

  const moveUp = async (index) => {
    if (index === 0) return;

    const previous = [...terms]; // 🔁 backup for rollback
    const updated = [...terms];

    const current = updated[index];
    const above = updated[index - 1];

    // swap order values
    const temp = current.order;
    current.order = above.order;
    above.order = temp;

    // optimistic UI swap
    [updated[index], updated[index - 1]] = [updated[index - 1], updated[index]];

    setTerms(updated);

    try {
      await Promise.all([
        updateTeam(current.id, current),
        updateTeam(above.id, above),
      ]);

      showToast.success("Section moved up ⬆️");
    } catch (err) {
      console.error(err);

      // 🔁 rollback UI
      setTerms(previous);

      showToast.error("Failed to reorder section ❌");
    }
  };

  const moveDown = async (index) => {
    if (index === terms.length - 1) return;

    const previous = [...terms]; // 🔁 backup for rollback
    const updated = [...terms];

    const current = updated[index];
    const below = updated[index + 1];

    const temp = current.order;
    current.order = below.order;
    below.order = temp;

    [updated[index], updated[index + 1]] = [updated[index + 1], updated[index]];

    setTerms(updated);

    try {
      await Promise.all([
        updateTeam(current.id, current),
        updateTeam(below.id, below),
      ]);

      showToast.success("Section moved down ⬇️");
    } catch (err) {
      console.error(err);

      setTerms(previous); // 🔁 rollback
      showToast.error("Failed to reorder section ❌");
    }
  };

  const toggleStatus = async (section) => {
    try {
      const newStatus = !section.isActive;

      await updateTeam(section.id, {
        ...section,
        isActive: newStatus,
      });

      setTerms((prev) =>
        prev.map((t) =>
          t.id === section.id ? { ...t, isActive: newStatus } : t,
        ),
      );

      showToast.success(
        `Section ${newStatus ? "activated" : "deactivated"} successfully ✅`,
      );
    } catch (err) {
      console.error(err);

      if (err.response?.data?.message) {
        showToast.error(err.response.data.message);
      } else {
        showToast.error("Status update failed ❌");
      }
    }
  };

  const deleteSection = async (id) => {
    try {
      await deleteTeam(id);
      setTerms((prev) => prev.filter((t) => t.id !== id));
    } catch {
      showToast.error("Delete failed");
    }
  };

  const updatePoint = (index, value) => {
    const updated = [...currentSection.content];
    updated[index] = value;
    setCurrentSection({ ...currentSection, content: updated });
  };

  const addPoint = () => {
    setCurrentSection({
      ...currentSection,
      content: [...currentSection.content, ""],
    });
  };

  const deletePoint = (index) => {
    setCurrentSection({
      ...currentSection,
      content: currentSection.content.filter((_, i) => i !== index),
    });
  };

  const openAddModal = () => {
    setIsEditing(false);
    setCurrentSection({
      id: null,
      title: "",
      content: [""],
      isActive: true,
    });
    setShowModal(true);
  };

  const openEditModal = (section) => {
    setIsEditing(true);
    setCurrentSection({
      ...section,
      content: Array.isArray(section.content)
        ? section.content
        : JSON.parse(section.content || "[]"),
    });
    setShowModal(true);
  };

  const saveSection = async () => {
    if (!currentSection.title.trim()) {
      showToast.error("Title is required");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        ...currentSection,
        content: currentSection.content, // ✅ ARRAY
      };

      if (isEditing) {
        await updateTeam(currentSection.id, payload);

        setTerms((prev) =>
          prev.map((t) => (t.id === currentSection.id ? payload : t)),
        );

        showToast.success("Section updated successfully ✅");
      } else {
        payload.order = terms.length + 1;

        const res = await createTeam(payload);
        setTerms((prev) => [...prev, res.data.data]);

        showToast.success("Section added successfully 🎉");
      }

      setShowModal(false);
    } catch (err) {
      console.error(err);

      // 🔥 Laravel validation error handling
      if (err.response?.data?.message) {
        showToast.error(err.response.data.message);
      } else {
        showToast.error("Failed to save section ❌");
      }
    } finally {
      setLoading(false);
    }
  };

  const saveIntroduction = async () => {
    if (!sectionContent.trim()) {
      showToast.error("Introduction content is required ❌");
      return;
    }

    try {
      setLoading(true);

      await updateTeamIntroduction(introId, {
        content: sectionContent,
      });

      showToast.success("Introduction updated successfully ✅");
    } catch (err) {
      console.error(err);

      showToast.error(
        err.response?.data?.message || "Failed to update introduction ❌",
      );
    } finally {
      setLoading(false);
    }
  };

  const truncate = (text, max = 50) =>
    text?.length > max ? `${text.slice(0, max)}...` : text;

  /* ---------- UI ---------- */

  return (
    <div className="admin-hero-panel p-6">
      {/* Header */}
      <div className="admin-dashboard-header flex justify-between items-center mb-6">
        <h1>Edit Terms of Service</h1>
        <div className="flex items-center gap-2 text-sm">
          <Home size={16} /> Dashboard <ArrowRight size={14} /> Terms
        </div>
      </div>

      {mainLoading ? (
        <div className="itinerary-loader-cell">
          <div className="spinner"></div>
        </div>
      ) : (
        <div>
          <div className="admin-table-container p-4 mb-4">
            <div className="admin-form-group">
              <label>Teams of Service Introduction</label>

              <textarea
                value={sectionContent}
                onChange={(e) => setSectionContent(e.target.value)}
                className="admin-input"
                rows="4"
              />
            </div>

            <div className="faq-v-footer">
              <button
                className="admin-btn-primary"
                onClick={saveIntroduction}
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
          {/* Add Section */}
          <div className="admin-section-header">
            <button className="admin-btn-primary" onClick={openAddModal}>
              <FontAwesomeIcon icon={faPlus} /> Add Teams Section
            </button>
          </div>

          <div className="admin-table-container">
            <div className="admin-table-scroll">
              <table className="admin-table">
                <thead className="admin-table-header">
                  <tr>
                    <th>Title</th>
                    <th>Content</th>
                    <th>Order</th>
                    <th>Status</th>
                    <th className="admin-table-col-actions">Actions</th>
                  </tr>
                </thead>

                <tbody className="admin-table-body">
                  {terms.map((section, index) => (
                    <tr key={section.id}>
                      {/* TITLE */}
                      <td>{section.title}</td>

                      {/* CONTENT */}
                      <td>
                        <ul className="list-disc pl-4">
                          {Array.isArray(section.content)
                            ? section.content.map((point, i) => (
                                <li key={i} title={point}>
                                  {truncate(point)}
                                </li>
                              ))
                            : null}
                        </ul>
                      </td>

                      {/* ORDER */}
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
                            disabled={index === terms.length - 1}
                            onClick={() => moveDown(index)}
                          >
                            <FontAwesomeIcon icon={faArrowDown} />
                          </button>
                        </div>
                      </td>

                      {/* STATUS */}
                      <td>
                        <span
                          className={`admin-status-badge ${
                            section.isActive
                              ? "admin-status-active"
                              : "admin-status-inactive"
                          }`}
                        >
                          {section.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      {/* ACTIONS */}
                      <td className="admin-table-col-actions">
                        <div className="admin-action-buttons">
                          <button
                            className="admin-btn-edit"
                            onClick={() => openEditModal(section)}
                          >
                            <FontAwesomeIcon icon={faEdit} />
                          </button>

                          <button
                            className={`admin-btn-${
                              section.isActive ? "warning" : "success"
                            }`}
                            onClick={() => toggleStatus(section)}
                          >
                            <FontAwesomeIcon
                              icon={section.isActive ? faEyeSlash : faEye}
                            />
                          </button>

                          <button
                            className="admin-btn-delete"
                            onClick={() => deleteSection(section.id)}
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
        </div>
      )}

      {/* MODAL */}
      {showModal && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-container">
            <div className="admin-modal-header">
              <h3>{isEditing ? "Edit Section" : "Add Section"}</h3>
              <button
                className="admin-modal-close"
                onClick={() => setShowModal(false)}
              >
                ×
              </button>
            </div>

            <div className="admin-modal-content">
              <div className="admin-form-group">
                <label>Title</label>
                <input
                  className="admin-form-input"
                  value={currentSection.title}
                  placeholder="Enter the Title"
                  onChange={(e) =>
                    setCurrentSection({
                      ...currentSection,
                      title: e.target.value,
                    })
                  }
                />
              </div>

              <div className="admin-form-group">
                <label>Content Points</label>

                {currentSection.content.map((point, i) => (
                  <div key={i} className="flex gap-2 mb-2">
                    {/* <input
                                            className="admin-form-input"
                                            value={point}
                                            placeholder="Enter the Content"
                                            onChange={(e) => updatePoint(i, e.target.value)}
                                        /> */}

                    <textarea
                      value={point}
                      onChange={(e) => updatePoint(i, e.target.value)}
                      className="admin-input"
                      placeholder="Enter the Content"
                      rows="4"
                    />

                    <div className="flex justify-center items-center">
                      <button
                        className="admin-btn-delete"
                        onClick={() => deletePoint(i)}
                      >
                        <FontAwesomeIcon icon={faTrash} />
                      </button>
                    </div>
                  </div>
                ))}

                <button className="admin-btn-primary" onClick={addPoint}>
                  + Add Point
                </button>
              </div>
            </div>

            <div className="admin-modal-actions">
              <button
                className="admin-btn-secondary"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>

              <button className="admin-btn-primary" onClick={saveSection}>
                {loading ? (
                  <Loader size={18} className="dashboard-btn-spinner" />
                ) : (
                  <FontAwesomeIcon icon={faSave} />
                )}
                {isEditing ? "Update Section" : "Add Section"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminTermsofService;
