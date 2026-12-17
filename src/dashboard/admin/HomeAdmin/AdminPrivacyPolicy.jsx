import React, { useState, useEffect } from "react";
import { Home, ArrowRight, Loader } from "lucide-react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { showToast } from "../../../utils/toast";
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

import {
  createPrivacy,
  getPrivacy,
  updatePrivacy,
  deletePrivacy,
  getPrivacyIntroduction,
  updatePrivacyIntroduction,
} from "../../../api/manageHome";


/* ---------- DEFAULT PRIVACY POLICY ---------- */

const DEFAULT_POLICY_INTRO =
  "This Privacy Policy explains how Green Flyers Club collects, uses, and protects your personal information when you use our Service.";

function AdminPrivacyPolicy() {
  const [loading, setLoading] = useState(false);
  const [sections, setSections] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [mainLoading, setMainLoading] = useState(false);

  const [policyIntroduction, setPolicyIntroduction] = useState(null);
  const [introId, setIntroId] = useState(2);

  const [currentSection, setCurrentSection] = useState({
    id: null,
    title: "",
    content: [""],
    isActive: true,
  });

  /* ---------- FETCH ---------- */

  useEffect(() => {
    fetchPolicy();
    fetchIntroduction();
  }, []);

  const fetchPolicy = async () => {
    try {
      setMainLoading(true);

      const res = await getPrivacy();

      const normalized = res.data.data.map((section) => ({
        ...section,
        content: Array.isArray(section.content)
          ? section.content
          : JSON.parse(section.content || "[]"),
      }));

      setSections(normalized);

      // showToast.success("Privacy Policy loaded ✅");
    } catch (err) {
      console.error(err);
      showToast.error("Failed to load Privacy Policy ❌");
    } finally {
      setMainLoading(false);
    }
  };

  const fetchIntroduction = async () => {
    try {
      const res = await getPrivacyIntroduction(introId);
      if (res?.data?.status) {
        setPolicyIntroduction(res.data.data.content);
      }
    } catch (err) {
      console.error(err);
      showToast.error("Failed to load introduction ❌");
    }
  };

  /* ---------- ORDER ---------- */

  const moveUp = async (index) => {
    if (index === 0) return;

    const previous = [...sections];
    const updated = [...sections];

    [updated[index - 1], updated[index]] = [updated[index], updated[index - 1]];

    setSections(updated);

    try {
      await Promise.all(
        updated.map((s, i) => updatePrivacy(s.id, { ...s, order: i + 1 })),
      );

      showToast.success("Section moved up ⬆️");
    } catch (err) {
      console.error(err);
      setSections(previous);
      showToast.error("Reordering failed ❌");
    }
  };

  const moveDown = async (index) => {
    if (index === sections.length - 1) return;

    const previous = [...sections]; // 🔁 backup for rollback
    const updated = [...sections];

    // swap
    [updated[index], updated[index + 1]] = [updated[index + 1], updated[index]];

    setSections(updated); // optimistic UI

    try {
      await Promise.all(
        updated.map((s, i) => updatePrivacy(s.id, { ...s, order: i + 1 })),
      );

      showToast.success("Section moved down ⬇️");
    } catch (err) {
      console.error(err);
      setSections(previous); // 🔙 rollback
      showToast.error("Reordering failed ❌");
    }
  };

  /* ---------- STATUS ---------- */

  const toggleStatus = async (section) => {
    try {
      const newStatus = !section.isActive;

      await updatePrivacy(section.id, {
        ...section,
        isActive: newStatus,
      });

      setSections((prev) =>
        prev.map((s) =>
          s.id === section.id ? { ...s, isActive: newStatus } : s,
        ),
      );

      showToast.success(
        `Section ${newStatus ? "activated" : "deactivated"} ✅`,
      );
    } catch (err) {
      console.error(err);
      showToast.error("Status update failed ❌");
    }
  };

  /* ---------- CRUD ---------- */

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
    setCurrentSection(JSON.parse(JSON.stringify(section)));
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
        content: currentSection.content, // ✅ array
      };

      if (isEditing) {
        await updatePrivacy(currentSection.id, payload);

        setSections((prev) =>
          prev.map((s) => (s.id === currentSection.id ? payload : s)),
        );

        showToast.success("Section updated successfully ✨");
      } else {
        payload.order = sections.length + 1;

        const res = await createPrivacy(payload);
        setSections((prev) => [...prev, res.data.data]);

        showToast.success("Section added successfully 🎉");
      }

      setShowModal(false);
    } catch (err) {
      console.error(err);
      showToast.error(err.response?.data?.message || "Save failed ❌");
    } finally {
      setLoading(false);
    }
  };

  const deleteSection = async (id) => {
    try {
      await deletePrivacy(id);
      setSections((prev) => prev.filter((s) => s.id !== id));

      showToast.success("Section deleted 🗑️");
    } catch (err) {
      console.error(err);
      showToast.error("Delete failed ❌");
    }
  };

  const saveIntroduction = async () => {
    try {
      setLoading(true);
      await updatePrivacyIntroduction(introId, {
        content: policyIntroduction,
      });
      showToast.success("Introduction updated ✅");
    } catch (err) {
      console.error(err);
      showToast.error("Failed to save introduction ❌");
    } finally {
      setLoading(false);
    }
  };

  /* ---------- CONTENT POINTS ---------- */

  const updatePoint = (i, val) => {
    const updated = [...currentSection.content];
    updated[i] = val;
    setCurrentSection({ ...currentSection, content: updated });
  };

  const addPoint = () => {
    setCurrentSection({
      ...currentSection,
      content: [...currentSection.content, ""],
    });
  };

  const deletePoint = (i) => {
    setCurrentSection({
      ...currentSection,
      content: currentSection.content.filter((_, x) => x !== i),
    });
  };

  const truncate = (text, max = 50) =>
    text?.length > max ? `${text.slice(0, max)}...` : text;

  /* ---------- UI ---------- */

  return (
    <div className="admin-hero-panel p-6">
      <div className="admin-dashboard-header flex justify-between mb-6">
        <h1>Edit Privacy Policy</h1>
        <div className="flex items-center gap-2 text-sm">
          <Home size={16} /> Dashboard <ArrowRight size={14} /> Privacy Policy
        </div>
      </div>

      {mainLoading ? (
        <div className="itinerary-loader-cell">
          <div className="spinner"></div>
        </div>
      ) : (
        <>
          {/* INTRO */}
          <div className="admin-table-container p-4 mb-4">
            <div className="admin-form-group">
              <label>Privacy Policy Introduction</label>

              <textarea
                value={policyIntroduction}
                onChange={(e) => setPolicyIntroduction(e.target.value)}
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

          {/* ADD */}
          <div className="admin-section-header">
            <button className="admin-btn-primary" onClick={openAddModal}>
              <FontAwesomeIcon icon={faPlus} /> Add Policy Section
            </button>
          </div>

          {/* TABLE */}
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
                  {sections.map((s, i) => (
                    <tr key={s.id || i}>
                      <td>{s.title}</td>
                      <td>
                        <ul className="list-disc pl-4">
                          {s.content.map((point, i) => (
                            <li key={i} title={point}>
                              {truncate(point)}
                            </li>
                          ))}
                        </ul>
                      </td>

                      <td>
                        <div className="flex items-center gap-2">
                          <button
                            className="admin-btn-edit"
                            disabled={i === 0}
                            onClick={() => moveUp(i)}
                          >
                            <FontAwesomeIcon icon={faArrowUp} />
                          </button>

                          <span>{i + 1}</span>

                          <button
                            className="admin-btn-edit"
                            disabled={i === sections.length - 1}
                            onClick={() => moveDown(i)}
                          >
                            <FontAwesomeIcon icon={faArrowDown} />
                          </button>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`admin-status-badge ${
                            s.isActive
                              ? "admin-status-active"
                              : "admin-status-inactive"
                          }`}
                        >
                          {s.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="admin-table-col-actions">
                        <div className="admin-action-buttons">
                          <button
                            className="admin-btn-edit"
                            onClick={() => openEditModal(s)}
                          >
                            <FontAwesomeIcon icon={faEdit} />
                          </button>
                          <button
                            className={`admin-btn-${
                              s.isActive ? "warning" : "success"
                            }`}
                            onClick={() => toggleStatus(s)}
                          >
                            <FontAwesomeIcon
                              icon={s.isActive ? faEyeSlash : faEye}
                            />
                          </button>
                          <button
                            className="admin-btn-delete"
                            onClick={() => deleteSection(s.id)}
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
        </>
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
                  placeholder="Enter Title"
                  value={currentSection.title}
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

export default AdminPrivacyPolicy;
